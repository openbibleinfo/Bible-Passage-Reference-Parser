{{
  // The matcher records sorted, disjoint [start, end) spans in the tokenized input. Peggy can revisit earlier positions, so each lookup is independent.
  function in_psalm(spans, position) {
    let low = 0;
    let high = spans.length;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      const [start, end] = spans[mid];
      if (position < start) high = mid;
      else if (position >= end) low = mid + 1;
      else return true;
    }
    return false;
  }

  // Only the first number in "1,3–5절" needs a verse role. The rest inherit it.
  function share_suffixes(items, input) {
    let pending;
    for (let i = 1; i < items.length; i++) {
      const [previous] = items[i - 1];
      const [item] = items[i];
      if (pending && input.slice(previous.indices[1] + 1, item.indices[0]).includes(";")) pending = null;
      const group = item.type === "range" ? item.value : items[i];
      pending = item.explicit_context ? null : resolve_suffix(group, previous.type === "context", pending);
    }
  }

  function resolve_suffix(group, after_context, pending) {
    const [first, last] = group;
    // An ordinary continuation like 18 in "John 3:16, 18, 4장" keeps its role.
    if (first.type === "integer" && (after_context || first.prefix || last?.suffix)) pending ??= group;
    if (!pending) return null;

    // The first explicit role ends the list, as in both "3절–5절" and "3–5절".
    const marker = group.find(node => node.type !== "integer");
    if (!marker) return pending;
    if (marker.suffix) {
      const number = pending[0];
      pending[0] = {type: marker.type, value: [number], indices: [...number.indices]};
    }
    return null;
  }
}}

start
  = (bcv_hyphen_range / sequence / cb_range / range / next_v / ff / bcv_comma / bc_title / ps151_bcv / bcv / bcv_weak / ps151_bc / bc / cv_psalm / bv / c_psalm / b / cbv / cbv_ordinal / cb / cb_ordinal / translation_sequence_enclosed / translation_sequence / sequence_sep / c_title / integer_title / cv / cv_weak / integer / c / v / word / word_parenthesis / context)+

/* Multiples */
sequence
  = val_1:(cb_range / bcv_hyphen_range / range / next_v / ff / bcv_comma / bc_title / ps151_bcv / bcv / bcv_weak / ps151_bc / bc / cv_psalm / bv / c_psalm / b / cbv / cbv_ordinal / cb / cb_ordinal / context) val_2:(sep_val:(c_sep / sequence_sep?) seq_post:sequence_post { if (sep_val && sep_val.type && sep_val.type === "c_explicit") seq_post.explicit_context = "c"; return [seq_post] })+
    { val_2.unshift([val_1]);
      if (options.verse_suffix || options.chapter_suffix || options.psalm_spans) share_suffixes(val_2, input);
      const r = range(); return {type: "sequence", value: val_2, indices: [r.start, r.end - 1]} }

sequence_post_enclosed
  = "(" sp sep_val_1:(c_sep / sequence_sep?) val_1:(sequence_post) val_2:(sep_val:(c_sep / sequence_sep?) seq_post:sequence_post { if (sep_val && sep_val.type && sep_val.type === "c_explicit") seq_post.explicit_context = "c"; return [seq_post] })* sp ")"
    { if (typeof(val_2) === "undefined") val_2 = []; if (sep_val_1 && sep_val_1.type && sep_val_1.type === "c_explicit") val_1.explicit_context = "c"; val_2.unshift([val_1]); const r = range(); return {type: "sequence_post_enclosed", value: val_2, indices: [r.start, r.end - 1]} }

sequence_post
  = sequence_post_enclosed / cb_range / bcv_hyphen_range / range / next_v / ff / bcv_comma / bc_title / ps151_bcv / bcv / bcv_weak / ps151_bc / bc / cv_psalm / bv / c_psalm / b / cbv / cbv_ordinal / cb / cb_ordinal / c_title / integer_title / cv / cv_weak / integer / c / v

// `cv_weak` is after `integer` in `val_2` to avoid cases like "Mark 16:1-6 10". `b` is a special case to avoid oddities like "Ezekiel - 25:16". Try ordinal Psalms before plain books on both sides of a range.
range
  = val_1:(bcv_comma / bc_title / ps151_bcv / bcv / bcv_weak / ps151_bc / bc / cv_psalm / bv / c_psalm / b &(range_sep (bcv_comma / bc_title / ps151_bcv / bcv / bcv_weak / ps151_bc / bc / bv / b)) / cbv / cbv_ordinal / cb / cb_ordinal / c_title / integer_title / cv / cv_weak / integer / c / v) range_sep val_2:(next_v / ff / bcv_comma / bc_title / ps151_bcv / bcv / bcv_weak / ps151_bc / bc / cv_psalm / bv / c_psalm / b / cbv / cbv_ordinal / cb / cb_ordinal / c_title / integer_title / cv / integer / cv_weak / c / v)
    { if (val_1.length && val_1.length === 2) val_1 = val_1[0]; // for `b`, which returns [object, undefined]
      const r = range(); return {type: "range", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

/* Singles */
b
  = "\x1f" val:any_integer ("/" [1-8])? "\x1f"
    { const r = range(); return {type: "b", value: val.value, indices: [r.start, r.end - 1]} }

// `v_explicit` is OK only if we're sure it's a cv--otherwise, treat it as a bv. We allow letters here for the `c` in case it turns out to be a single-chapter book that ultimately is treated as a `bv`.
bc
  = val_1:b (v_explicit &cv / cv_sep / cv_sep_weak / range_sep / sp) val_2:c
    { const r = range(); return {type: "bc", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

// Used only in bcv_comma.
bc_comma
  = val_1:b sp "," sp val_2:c
    { const r = range(); return {type: "bc", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

// The &{} disallows letters in chapters.
bc_title
  = val_1:(ps151_bc / bc) &{ return val_1.value[1].value[0].partial == null; } val_2:title
    { const r = range(); return {type: "bc_title", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

bcv
  = val_1:(ps151_bc / bc) !("." v_explicit v / sequence_sep? v_explicit cv) ((cv_sep / sequence_sep)? v_explicit / cv_sep / &{ return val_1.value[1].suffix; } sp) val_2:v
    { const r = range(); return {type: "bcv", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

// The &{} disallows letters in chapters.
bcv_weak
  = val_1:(ps151_bc / bc) &{ return val_1.value[1].value[0].partial == null; } cv_sep_weak val_2:v !(cv_sep v)
    { const r = range(); return {type: "bcv", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

// A special case that happens with surprising frequency ("Matt, 5, 6" = "Matt 5:6"). The &{} disallows letters in chapters.
bcv_comma
  = val_1:bc_comma &{ return val_1.value[1].value[0].partial == null; } sp "," sp val_2:v !(cv_sep v)
    { const r = range(); return {type: "bcv", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

// A special case ("Matt 5-6-7") of a range that might otherwise get interpreted in a different way. The &{} disallows letters in chapters.
bcv_hyphen_range
  = val_1:b ("-" / space)? val_2:c &{ return val_2.value[0].partial == null; } "-" val_3:v "-" val_4:v
    { const r = range(); return {type: "range", value: [{type: "bcv", value: [{type: "bc", value: [val_1, val_2], indices: [val_1.indices[0], val_2.indices[1]]}, val_3], indices: [val_1.indices[0], val_3.indices[1]]}, val_4], indices: [r.start, r.end - 1]} }

// A sequence_sep is only OK if followed by an explicit verse indicator.
bv
  = val_1:b (cv_sep / cv_sep_weak / range_sep / sequence_sep &v_explicit / sp) val_2:v
    { const r = range(); return {type: "bv", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

// A spaced verse word followed by another number can still be a prefix ("3 절 16"). Otherwise the verse suffix belongs to this number.
c
  = c_explicit? number_prefix? val:plain_integer (!verse_suffix / &(space v_explicit integer_value)) suffix:chapter_suffix?
    { const r = range(); const node = {type: "c", value: [val], indices: [r.start, r.end - 1]};
      if (suffix) node.suffix = true;
      return node; }

// The &{} disallows letters in chapters.
cb
  = c_explicit val_1:c &{ return val_1.value[0].partial == null; } in_book_of? val_2:b
    { const r = range(); return {type: "bc", value: [val_2, val_1], indices: [r.start, r.end - 1]} }

// The &{} disallows letters in chapters.
cb_range
  = c_explicit val_1:c &{ return val_1.value[0].partial == null; } range_sep val_2:c in_book_of? val_3:b
    { const r = range(); return {type: "cb_range", value: [val_3, val_1, val_2], indices: [r.start, r.end - 1]} }

cbv
  = val_1:cb sequence_sep? v_explicit val_2:v
    { const r = range(); return {type: "bcv", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

cb_ordinal
  = val_1:c ordinal c_explicit in_book_of? val_2:b
    { const r = range(); return {type: "bc", value: [val_2, val_1], indices: [r.start, r.end - 1]} }

ordinal
  = "$ordinal"

cbv_ordinal
  = val_1:cb_ordinal sequence_sep? v_explicit val_2:v
    { const r = range(); return {type: "bcv", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

c_psalm
  = "\x1f" val:any_integer "/1\x1f"
    { const r = range(); return {type: "c_psalm", value: val.value, indices: [r.start, r.end - 1]} }

cv_psalm
  = val_1:c_psalm sequence_sep? v_explicit val_2:v
    { const r = range(); return {type: "cv_psalm", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

// The &{} disallows letters in chapters.
c_title
  = c_explicit val_1:c &{ return val_1.value[0].partial == null; } val_2:title
    { const r = range(); return {type: "c_title", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

// The &{} disallows letters in chapters.
cv
  = v_explicit? val_1:c &{ return val_1.value[0].partial == null; } !("." v_explicit v) (cv_sep? v_explicit / cv_sep / &{ return val_1.suffix; } sp) val_2:v
    { const r = range(); return {type: "cv", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

// The &{} disallows letters in chapters.
cv_weak
  = val_1:c &{ return val_1.value[0].partial == null; } cv_sep_weak val_2:v !(cv_sep v)
    { const r = range(); return {type: "cv", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

// No `b` or `ps151`.
ff
  = val_1:(bcv / bcv_weak / bc / bv / cv / cv_weak / integer / c / v) sp ff_value
    { const r = range(); return {type: "ff", value: [val_1], indices: [r.start, r.end - 1]} }

ff_value
  = "$ff_value"

next_v
  = val_1:(bcv / bcv_weak / bc / bv / cv / cv_weak / integer / c / v) sp next_value
    { const r = range(); return {type: "next_v", value: [val_1], indices: [r.start, r.end - 1]} }

next_value
  = "$next_value"

integer_title
  = val_1:integer val_2:title
    { const r = range(); return {type: "integer_title", value: [val_1, val_2], indices: [r.start, r.end - 1]} }

context
  = "\x1f" val:any_integer "/9\x1f"
    { const r = range(); return {type: "context", value: val.value, indices: [r.start, r.end - 1]} }

// The `ps151` rules should round-trip `Ps151.1` and `Ps151.1.\d+` OSIS references. Without these rules, `Ps151` gets interpreted as a `bc`, throwing off future verses.
ps151_b
  = "\x1f" val:any_integer "/2\x1f"
    { const r = range(); return {type: "b", value: val.value, indices: [r.start, r.end - 1]} }

// The `- 2` here accounts for the ".1".
ps151_bc
  = val:ps151_b ".1" ![0-9]
    { const r = range(); return {type: "bc", value: [val, {type: "c", value: [{type: "integer", value: 151, indices: [r.end - 2, r.end - 1]}], indices: [r.end - 2, r.end - 1]}], indices: [r.start, r.end - 1]} }

ps151_bcv
  = val_1:ps151_bc "." val_2:integer
    { const r = range(); return {type: "bcv", value: [val_1, {type: "v", value: [val_2], indices: [val_2.indices[0], val_2.indices[1]]}], indices: [r.start, r.end - 1]} }

ab
  = "$ab"

// A chapter marker still belongs to the number before it across a space ("3 장 4 장"), unless it introduces a chapter ("3:16 장 4 절 2").
v
  = v_explicit? number_prefix? val:plain_integer (!(sp chapter_suffix) / &(space c_explicit c)) suffix:verse_suffix?
    { const r = range(); const node = {type: "v", value: [val], indices: [r.start, r.end - 1]};
      if (suffix) node.suffix = true;
      return node; }

/* BCV helpers */
c_explicit
  = c_explicit_value
    { return {type: "c_explicit"} }

c_explicit_value
  = "$c_explicit_value"

c_sep
  = c_sep_value
    { return {type: "c_explicit"} }

c_sep_value
  = "$c_sep_value"

v_explicit
  = v_explicit_value
    { return {type: "v_explicit"} }

v_explicit_value
  = "$v_explicit_value"

cv_sep
  = "$cv_sep"

cv_sep_weak
  = "$cv_sep_weak"

sequence_sep
  = ( sequence_sep_value )
    { return "" }

sequence_sep_value
  = "$sequence_sep_value"

range_sep
  = "$range_sep"

title
  = (cv_sep / sequence_sep)? val:title_value
    { const r = range(); return {type:"title", value: [val], indices: [r.start, r.end - 1]} }

title_value
  = "$title_value"

in_book_of
  = "$in_book_of"

/* Translations */
// Prevents a reference entirely enclosed in parentheses from incorrectly grabbing the closing parenthesis of the reference rather than just the closing parenthesis of the translation.
translation_sequence_enclosed
  = sp [\(\[] sp val:(translation (sequence_sep translation)*) sp [\)\]]
    { const r = range(); return {type: "translation_sequence", value: val, indices: [r.start, r.end - 1]} }

translation_sequence
  = sp ("," sp)? val:(translation (sequence_sep translation)*)
    { const r = range(); return {type: "translation_sequence", value: val, indices: [r.start, r.end - 1]} }

translation
  = "\x1e" val:any_integer "\x1e"
    { const r = range(); return {type: "translation", value: val.value, indices: [r.start, r.end - 1]} }

/* Base nodes */
// An unqualified integer can inherit its type in a sequence or range. An ordinal prefix alone does not distinguish chapters from verses.
integer
  = prefix:number_prefix? val:plain_integer !chapter_suffix !verse_suffix
    { if (prefix) { val.prefix = true; val.indices[0] = range().start; }
      return val; }

number_prefix
  = &{ return options.number_prefix; } number_prefix_value

number_prefix_value
  = "$number_prefix"

verse_suffix
  = &{ return options.verse_suffix; } verse_suffix_value

verse_suffix_value
  = "$verse_suffix"

chapter_suffix
  = &{ return options.chapter_suffix; } chapter_suffix_value
  / &{ return options.psalm_spans; } psalm_suffix_value &{
      // offset() is just past the suffix. Check its last character.
      return options.psalm_spans === true || in_psalm(options.psalm_spans, options.passage_start + offset() - 1);
    }

chapter_suffix_value
  = "$chapter_suffix"

psalm_suffix_value
  = "$psalm_suffix"

plain_integer
  = val_1:integer_value val_2:( sp ab )?
    { const r = range(); return {type: "integer", value: parseInt(val_1.join(""), 10), partial: (val_2 != null) ? val_2[1].join("") : null, indices: [r.start, r.end - 1]} }

integer_value
  = "$integer_value"

any_integer
  = val:([0-9]+)
    { const r = range(); return {type: "integer", value: parseInt(val.join(""), 10), indices: [r.start, r.end - 1]} }

word
  = val:( [^\x1f\x1e\(\[]+ )
    { const r = range(); return {type: "word", value: val.join(""), indices: [r.start, r.end - 1]} }

// Don't gobble up opening parenthesis in an enclosed translation sequence--stop parsing when reaching an unmatched parenthesis.
word_parenthesis
  = val:[\(\[]
    { const r = range(); return {type: "stop", value: val, indices: [r.start, r.end - 1]} }

// Optional space.
sp
  = space?

space
  = "$space"