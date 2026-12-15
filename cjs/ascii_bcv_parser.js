if (typeof module === "undefined") { var module = {}; }
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// bin/build/cjs_entry_ascii.ts
var cjs_entry_ascii_exports = {};
__export(cjs_entry_ascii_exports, {
  bcv_parser: () => bcv_parser2
});
module.exports = __toCommonJS(cjs_entry_ascii_exports);

// esm/bcv_parser.js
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
  if (first.type === "integer" && (after_context || first.prefix || last?.suffix)) pending ??= group;
  if (!pending) return null;
  const marker = group.find((node) => node.type !== "integer");
  if (!marker) return pending;
  if (marker.suffix) {
    const number = pending[0];
    pending[0] = { type: marker.type, value: [number], indices: [...number.indices] };
  }
  return null;
}
var peg$SyntaxError = class extends SyntaxError {
  constructor(message, expected, found, location) {
    super(message);
    this.expected = expected;
    this.found = found;
    this.location = location;
    this.name = "SyntaxError";
  }
  format(sources) {
    let str = "Error: " + this.message;
    if (this.location) {
      let src = null;
      const st = sources.find((s2) => s2.source === this.location.source);
      if (st) {
        src = st.text.split(/\r\n|\n|\r/g);
      }
      const s = this.location.start;
      const offset_s = this.location.source && typeof this.location.source.offset === "function" ? this.location.source.offset(s) : s;
      const loc = this.location.source + ":" + offset_s.line + ":" + offset_s.column;
      if (src) {
        const e = this.location.end;
        const filler = "".padEnd(offset_s.line.toString().length, " ");
        const line = src[s.line - 1];
        const last = s.line === e.line ? e.column : line.length + 1;
        const hatLen = last - s.column || 1;
        str += "\n --> " + loc + "\n" + filler + " |\n" + offset_s.line + " | " + line + "\n" + filler + " | " + "".padEnd(s.column - 1, " ") + "".padEnd(hatLen, "^");
      } else {
        str += "\n at " + loc;
      }
    }
    return str;
  }
  static buildMessage(expected, found) {
    function hex(ch) {
      return ch.codePointAt(0).toString(16).toUpperCase();
    }
    const nonPrintable = Object.prototype.hasOwnProperty.call(RegExp.prototype, "unicode") ? new RegExp("[\\p{C}\\p{Mn}\\p{Mc}]", "gu") : null;
    function unicodeEscape(s) {
      if (nonPrintable) {
        return s.replace(nonPrintable, (ch) => "\\u{" + hex(ch) + "}");
      }
      return s;
    }
    function escape(s, special) {
      return unicodeEscape(s.replace(special, "\\$&").replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, (ch) => "\\x0" + hex(ch)).replace(/[\x10-\x1F\x7F-\x9F]/g, (ch) => "\\x" + hex(ch)));
    }
    function literalEscape(s) {
      return escape(s, /[\\"]/g);
    }
    function classEscape(s) {
      return escape(s, /[\\\]^-]/g);
    }
    const DESCRIBE_EXPECTATION_FNS = {
      literal(expectation) {
        return '"' + literalEscape(expectation.text) + '"';
      },
      class(expectation) {
        const escapedParts = expectation.parts.map(
          (part) => Array.isArray(part) ? classEscape(part[0]) + "-" + classEscape(part[1]) : classEscape(part)
        );
        return "[" + (expectation.inverted ? "^" : "") + escapedParts.join("") + "]" + (expectation.unicode ? "u" : "");
      },
      any() {
        return "any character";
      },
      end() {
        return "end of input";
      },
      other(expectation) {
        return expectation.description;
      }
    };
    function describeExpectation(expectation) {
      return DESCRIBE_EXPECTATION_FNS[expectation.type](expectation);
    }
    function describeExpected(expected2) {
      const descriptions = expected2.map(describeExpectation);
      descriptions.sort();
      if (descriptions.length > 0) {
        let j = 1;
        for (let i = 1; i < descriptions.length; i++) {
          if (descriptions[i - 1] !== descriptions[i]) {
            descriptions[j] = descriptions[i];
            j++;
          }
        }
        descriptions.length = j;
      }
      switch (descriptions.length) {
        case 1:
          return descriptions[0];
        case 2:
          return descriptions[0] + " or " + descriptions[1];
        default:
          return descriptions.slice(0, -1).join(", ") + ", or " + descriptions[descriptions.length - 1];
      }
    }
    function describeFound(found2) {
      return found2 ? '"' + literalEscape(found2) + '"' : "end of input";
    }
    return "Expected " + describeExpected(expected) + " but " + describeFound(found) + " found.";
  }
};
function peg$parse(input, options) {
  options = options !== void 0 ? options : {};
  const peg$FAILED = {};
  const peg$source = options.grammarSource;
  const peg$startRuleFunctions = {
    start: peg$parsestart
  };
  let peg$startRuleFunction = peg$parsestart;
  const peg$c0 = "(";
  const peg$c1 = ")";
  const peg$c2 = "";
  const peg$c3 = "/";
  const peg$c4 = ",";
  const peg$c5 = ".";
  const peg$c6 = "-";
  const peg$c7 = "$ordinal";
  const peg$c8 = "/1";
  const peg$c9 = "$ff_value";
  const peg$c10 = "$next_value";
  const peg$c11 = "/9";
  const peg$c12 = "/2";
  const peg$c13 = ".1";
  const peg$c14 = "$ab";
  const peg$c15 = "$c_explicit_value";
  const peg$c16 = "$c_sep_value";
  const peg$c17 = "$v_explicit_value";
  const peg$c18 = "$cv_sep";
  const peg$c19 = "$cv_sep_weak";
  const peg$c20 = "$sequence_sep_value";
  const peg$c21 = "$range_sep";
  const peg$c22 = "$title_value";
  const peg$c23 = "$in_book_of";
  const peg$c24 = "";
  const peg$c25 = "$number_prefix";
  const peg$c26 = "$verse_suffix";
  const peg$c27 = "$chapter_suffix";
  const peg$c28 = "$psalm_suffix";
  const peg$c29 = "$integer_value";
  const peg$c30 = "$space";
  const peg$e0 = peg$literalExpectation("(", false);
  const peg$e1 = peg$literalExpectation(")", false);
  const peg$e2 = peg$literalExpectation("", false);
  const peg$e3 = peg$literalExpectation("/", false);
  const peg$e4 = peg$classExpectation([["1", "8"]], false, false, false);
  const peg$e5 = peg$literalExpectation(",", false);
  const peg$e6 = peg$literalExpectation(".", false);
  const peg$e7 = peg$literalExpectation("-", false);
  const peg$e8 = peg$literalExpectation("$ordinal", false);
  const peg$e9 = peg$literalExpectation("/1", false);
  const peg$e10 = peg$literalExpectation("$ff_value", false);
  const peg$e11 = peg$literalExpectation("$next_value", false);
  const peg$e12 = peg$literalExpectation("/9", false);
  const peg$e13 = peg$literalExpectation("/2", false);
  const peg$e14 = peg$literalExpectation(".1", false);
  const peg$e15 = peg$classExpectation([["0", "9"]], false, false, false);
  const peg$e16 = peg$literalExpectation("$ab", false);
  const peg$e17 = peg$literalExpectation("$c_explicit_value", false);
  const peg$e18 = peg$literalExpectation("$c_sep_value", false);
  const peg$e19 = peg$literalExpectation("$v_explicit_value", false);
  const peg$e20 = peg$literalExpectation("$cv_sep", false);
  const peg$e21 = peg$literalExpectation("$cv_sep_weak", false);
  const peg$e22 = peg$literalExpectation("$sequence_sep_value", false);
  const peg$e23 = peg$literalExpectation("$range_sep", false);
  const peg$e24 = peg$literalExpectation("$title_value", false);
  const peg$e25 = peg$literalExpectation("$in_book_of", false);
  const peg$e26 = peg$classExpectation(["(", "["], false, false, false);
  const peg$e27 = peg$classExpectation([")", "]"], false, false, false);
  const peg$e28 = peg$literalExpectation("", false);
  const peg$e29 = peg$literalExpectation("$number_prefix", false);
  const peg$e30 = peg$literalExpectation("$verse_suffix", false);
  const peg$e31 = peg$literalExpectation("$chapter_suffix", false);
  const peg$e32 = peg$literalExpectation("$psalm_suffix", false);
  const peg$e33 = peg$literalExpectation("$integer_value", false);
  const peg$e34 = peg$classExpectation(["", "", "(", "["], true, false, false);
  const peg$e35 = peg$literalExpectation("$space", false);
  function peg$f0(val_1, sep_val, seq_post) {
    if (sep_val && sep_val.type && sep_val.type === "c_explicit") seq_post.explicit_context = "c";
    return [seq_post];
  }
  function peg$f1(val_1, val_2) {
    val_2.unshift([val_1]);
    if (options.verse_suffix || options.chapter_suffix || options.psalm_spans) share_suffixes(val_2, input);
    const r = range();
    return { type: "sequence", value: val_2, indices: [r.start, r.end - 1] };
  }
  function peg$f2(sep_val_1, val_1, sep_val, seq_post) {
    if (sep_val && sep_val.type && sep_val.type === "c_explicit") seq_post.explicit_context = "c";
    return [seq_post];
  }
  function peg$f3(sep_val_1, val_1, val_2) {
    if (typeof val_2 === "undefined") val_2 = [];
    if (sep_val_1 && sep_val_1.type && sep_val_1.type === "c_explicit") val_1.explicit_context = "c";
    val_2.unshift([val_1]);
    const r = range();
    return { type: "sequence_post_enclosed", value: val_2, indices: [r.start, r.end - 1] };
  }
  function peg$f4(val_1, val_2) {
    if (val_1.length && val_1.length === 2) val_1 = val_1[0];
    const r = range();
    return { type: "range", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f5(val) {
    const r = range();
    return { type: "b", value: val.value, indices: [r.start, r.end - 1] };
  }
  function peg$f6(val_1, val_2) {
    const r = range();
    return { type: "bc", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f7(val_1, val_2) {
    const r = range();
    return { type: "bc", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f8(val_1) {
    return val_1.value[1].value[0].partial == null;
  }
  function peg$f9(val_1, val_2) {
    const r = range();
    return { type: "bc_title", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f10(val_1) {
    return val_1.value[1].suffix;
  }
  function peg$f11(val_1, val_2) {
    const r = range();
    return { type: "bcv", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f12(val_1) {
    return val_1.value[1].value[0].partial == null;
  }
  function peg$f13(val_1, val_2) {
    const r = range();
    return { type: "bcv", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f14(val_1) {
    return val_1.value[1].value[0].partial == null;
  }
  function peg$f15(val_1, val_2) {
    const r = range();
    return { type: "bcv", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f16(val_1, val_2) {
    return val_2.value[0].partial == null;
  }
  function peg$f17(val_1, val_2, val_3, val_4) {
    const r = range();
    return { type: "range", value: [{ type: "bcv", value: [{ type: "bc", value: [val_1, val_2], indices: [val_1.indices[0], val_2.indices[1]] }, val_3], indices: [val_1.indices[0], val_3.indices[1]] }, val_4], indices: [r.start, r.end - 1] };
  }
  function peg$f18(val_1, val_2) {
    const r = range();
    return { type: "bv", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f19(val, suffix) {
    const r = range();
    const node = { type: "c", value: [val], indices: [r.start, r.end - 1] };
    if (suffix) node.suffix = true;
    return node;
  }
  function peg$f20(val_1) {
    return val_1.value[0].partial == null;
  }
  function peg$f21(val_1, val_2) {
    const r = range();
    return { type: "bc", value: [val_2, val_1], indices: [r.start, r.end - 1] };
  }
  function peg$f22(val_1) {
    return val_1.value[0].partial == null;
  }
  function peg$f23(val_1, val_2, val_3) {
    const r = range();
    return { type: "cb_range", value: [val_3, val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f24(val_1, val_2) {
    const r = range();
    return { type: "bcv", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f25(val_1, val_2) {
    const r = range();
    return { type: "bc", value: [val_2, val_1], indices: [r.start, r.end - 1] };
  }
  function peg$f26(val_1, val_2) {
    const r = range();
    return { type: "bcv", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f27(val) {
    const r = range();
    return { type: "c_psalm", value: val.value, indices: [r.start, r.end - 1] };
  }
  function peg$f28(val_1, val_2) {
    const r = range();
    return { type: "cv_psalm", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f29(val_1) {
    return val_1.value[0].partial == null;
  }
  function peg$f30(val_1, val_2) {
    const r = range();
    return { type: "c_title", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f31(val_1) {
    return val_1.value[0].partial == null;
  }
  function peg$f32(val_1) {
    return val_1.suffix;
  }
  function peg$f33(val_1, val_2) {
    const r = range();
    return { type: "cv", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f34(val_1) {
    return val_1.value[0].partial == null;
  }
  function peg$f35(val_1, val_2) {
    const r = range();
    return { type: "cv", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f36(val_1) {
    const r = range();
    return { type: "ff", value: [val_1], indices: [r.start, r.end - 1] };
  }
  function peg$f37(val_1) {
    const r = range();
    return { type: "next_v", value: [val_1], indices: [r.start, r.end - 1] };
  }
  function peg$f38(val_1, val_2) {
    const r = range();
    return { type: "integer_title", value: [val_1, val_2], indices: [r.start, r.end - 1] };
  }
  function peg$f39(val) {
    const r = range();
    return { type: "context", value: val.value, indices: [r.start, r.end - 1] };
  }
  function peg$f40(val) {
    const r = range();
    return { type: "b", value: val.value, indices: [r.start, r.end - 1] };
  }
  function peg$f41(val) {
    const r = range();
    return { type: "bc", value: [val, { type: "c", value: [{ type: "integer", value: 151, indices: [r.end - 2, r.end - 1] }], indices: [r.end - 2, r.end - 1] }], indices: [r.start, r.end - 1] };
  }
  function peg$f42(val_1, val_2) {
    const r = range();
    return { type: "bcv", value: [val_1, { type: "v", value: [val_2], indices: [val_2.indices[0], val_2.indices[1]] }], indices: [r.start, r.end - 1] };
  }
  function peg$f43(val, suffix) {
    const r = range();
    const node = { type: "v", value: [val], indices: [r.start, r.end - 1] };
    if (suffix) node.suffix = true;
    return node;
  }
  function peg$f44() {
    return { type: "c_explicit" };
  }
  function peg$f45() {
    return { type: "c_explicit" };
  }
  function peg$f46() {
    return { type: "v_explicit" };
  }
  function peg$f47() {
    return "";
  }
  function peg$f48(val) {
    const r = range();
    return { type: "title", value: [val], indices: [r.start, r.end - 1] };
  }
  function peg$f49(val) {
    const r = range();
    return { type: "translation_sequence", value: val, indices: [r.start, r.end - 1] };
  }
  function peg$f50(val) {
    const r = range();
    return { type: "translation_sequence", value: val, indices: [r.start, r.end - 1] };
  }
  function peg$f51(val) {
    const r = range();
    return { type: "translation", value: val.value, indices: [r.start, r.end - 1] };
  }
  function peg$f52(prefix, val) {
    if (prefix) {
      val.prefix = true;
      val.indices[0] = range().start;
    }
    return val;
  }
  function peg$f53() {
    return options.number_prefix;
  }
  function peg$f54() {
    return options.verse_suffix;
  }
  function peg$f55() {
    return options.chapter_suffix;
  }
  function peg$f56() {
    return options.psalm_spans;
  }
  function peg$f57() {
    return options.psalm_spans === true || in_psalm(options.psalm_spans, options.passage_start + offset() - 1);
  }
  function peg$f58(val_1, val_2) {
    const r = range();
    return { type: "integer", value: parseInt(val_1.join(""), 10), partial: val_2 != null ? val_2[1].join("") : null, indices: [r.start, r.end - 1] };
  }
  function peg$f59(val) {
    const r = range();
    return { type: "integer", value: parseInt(val.join(""), 10), indices: [r.start, r.end - 1] };
  }
  function peg$f60(val) {
    const r = range();
    return { type: "word", value: val.join(""), indices: [r.start, r.end - 1] };
  }
  function peg$f61(val) {
    const r = range();
    return { type: "stop", value: val, indices: [r.start, r.end - 1] };
  }
  let peg$currPos = options.peg$currPos | 0;
  let peg$savedPos = peg$currPos;
  const peg$posDetailsCache = [{ line: 1, column: 1 }];
  let peg$maxFailPos = peg$currPos;
  let peg$maxFailExpected = options.peg$maxFailExpected || [];
  let peg$silentFails = options.peg$silentFails | 0;
  let peg$result;
  let peg$charCode;
  if (options.startRule) {
    if (!(options.startRule in peg$startRuleFunctions)) {
      throw new Error(`Can't start parsing from rule "` + options.startRule + '".');
    }
    peg$startRuleFunction = peg$startRuleFunctions[options.startRule];
  }
  function text() {
    return input.substring(peg$savedPos, peg$currPos);
  }
  function offset() {
    return peg$savedPos;
  }
  function range() {
    return {
      source: peg$source,
      start: peg$savedPos,
      end: peg$currPos
    };
  }
  function location() {
    return peg$computeLocation(peg$savedPos, peg$currPos);
  }
  function expected(description, location2) {
    location2 = location2 !== void 0 ? location2 : peg$computeLocation(peg$savedPos, peg$currPos);
    throw peg$buildStructuredError(
      [peg$otherExpectation(description)],
      input.substring(peg$savedPos, peg$currPos),
      location2
    );
  }
  function error(message, location2) {
    location2 = location2 !== void 0 ? location2 : peg$computeLocation(peg$savedPos, peg$currPos);
    throw peg$buildSimpleError(message, location2);
  }
  function peg$getUnicode(pos = peg$currPos) {
    const cp = input.codePointAt(pos);
    if (cp === void 0) {
      return "";
    }
    return String.fromCodePoint(cp);
  }
  function peg$literalExpectation(text2, ignoreCase) {
    return { type: "literal", text: text2, ignoreCase };
  }
  function peg$classExpectation(parts, inverted, ignoreCase, unicode) {
    return { type: "class", parts, inverted, ignoreCase, unicode };
  }
  function peg$anyExpectation() {
    return { type: "any" };
  }
  function peg$endExpectation() {
    return { type: "end" };
  }
  function peg$otherExpectation(description) {
    return { type: "other", description };
  }
  function peg$computePosDetails(pos) {
    let details = peg$posDetailsCache[pos];
    let p;
    if (details) {
      return details;
    } else {
      if (pos >= peg$posDetailsCache.length) {
        p = peg$posDetailsCache.length - 1;
      } else {
        p = pos;
        while (!peg$posDetailsCache[--p]) {
        }
      }
      details = peg$posDetailsCache[p];
      details = {
        line: details.line,
        column: details.column
      };
      while (p < pos) {
        if (input.charCodeAt(p) === 10) {
          details.line++;
          details.column = 1;
        } else {
          details.column++;
        }
        p++;
      }
      peg$posDetailsCache[pos] = details;
      return details;
    }
  }
  function peg$computeLocation(startPos, endPos, offset2) {
    const startPosDetails = peg$computePosDetails(startPos);
    const endPosDetails = peg$computePosDetails(endPos);
    const res = {
      source: peg$source,
      start: {
        offset: startPos,
        line: startPosDetails.line,
        column: startPosDetails.column
      },
      end: {
        offset: endPos,
        line: endPosDetails.line,
        column: endPosDetails.column
      }
    };
    if (offset2 && peg$source && typeof peg$source.offset === "function") {
      res.start = peg$source.offset(res.start);
      res.end = peg$source.offset(res.end);
    }
    return res;
  }
  function peg$fail(expected2) {
    if (peg$currPos < peg$maxFailPos) {
      return;
    }
    if (peg$currPos > peg$maxFailPos) {
      peg$maxFailPos = peg$currPos;
      peg$maxFailExpected = [];
    }
    peg$maxFailExpected.push(expected2);
  }
  function peg$buildSimpleError(message, location2) {
    return new peg$SyntaxError(message, null, null, location2);
  }
  function peg$buildStructuredError(expected2, found, location2) {
    return new peg$SyntaxError(
      peg$SyntaxError.buildMessage(expected2, found),
      expected2,
      found,
      location2
    );
  }
  function peg$parsestart() {
    let s0, s1;
    s0 = [];
    for (; ; ) {
      s1 = peg$parsebcv_hyphen_range();
      if (s1 === peg$FAILED) {
        s1 = peg$parsesequence();
        if (s1 === peg$FAILED) {
          s1 = peg$parsecb_range();
          if (s1 === peg$FAILED) {
            s1 = peg$parserange();
            if (s1 === peg$FAILED) {
              s1 = peg$parsenext_v();
              if (s1 === peg$FAILED) {
                s1 = peg$parseff();
                if (s1 === peg$FAILED) {
                  s1 = peg$parsebcv_comma();
                  if (s1 === peg$FAILED) {
                    s1 = peg$parsebc_title();
                    if (s1 === peg$FAILED) {
                      s1 = peg$parseps151_bcv();
                      if (s1 === peg$FAILED) {
                        s1 = peg$parsebcv();
                        if (s1 === peg$FAILED) {
                          s1 = peg$parsebcv_weak();
                          if (s1 === peg$FAILED) {
                            s1 = peg$parseps151_bc();
                            if (s1 === peg$FAILED) {
                              s1 = peg$parsebc();
                              if (s1 === peg$FAILED) {
                                s1 = peg$parsecv_psalm();
                                if (s1 === peg$FAILED) {
                                  s1 = peg$parsebv();
                                  if (s1 === peg$FAILED) {
                                    s1 = peg$parsec_psalm();
                                    if (s1 === peg$FAILED) {
                                      s1 = peg$parseb();
                                      if (s1 === peg$FAILED) {
                                        s1 = peg$parsecbv();
                                        if (s1 === peg$FAILED) {
                                          s1 = peg$parsecbv_ordinal();
                                          if (s1 === peg$FAILED) {
                                            s1 = peg$parsecb();
                                            if (s1 === peg$FAILED) {
                                              s1 = peg$parsecb_ordinal();
                                              if (s1 === peg$FAILED) {
                                                s1 = peg$parsetranslation_sequence_enclosed();
                                                if (s1 === peg$FAILED) {
                                                  s1 = peg$parsetranslation_sequence();
                                                  if (s1 === peg$FAILED) {
                                                    s1 = peg$parsesequence_sep();
                                                    if (s1 === peg$FAILED) {
                                                      s1 = peg$parsec_title();
                                                      if (s1 === peg$FAILED) {
                                                        s1 = peg$parseinteger_title();
                                                        if (s1 === peg$FAILED) {
                                                          s1 = peg$parsecv();
                                                          if (s1 === peg$FAILED) {
                                                            s1 = peg$parsecv_weak();
                                                            if (s1 === peg$FAILED) {
                                                              s1 = peg$parseinteger();
                                                              if (s1 === peg$FAILED) {
                                                                s1 = peg$parsec();
                                                                if (s1 === peg$FAILED) {
                                                                  s1 = peg$parsev();
                                                                  if (s1 === peg$FAILED) {
                                                                    s1 = peg$parseword();
                                                                    if (s1 === peg$FAILED) {
                                                                      s1 = peg$parseword_parenthesis();
                                                                      if (s1 === peg$FAILED) {
                                                                        s1 = peg$parsecontext();
                                                                      }
                                                                    }
                                                                  }
                                                                }
                                                              }
                                                            }
                                                          }
                                                        }
                                                      }
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
      if (s1 === peg$FAILED) {
        break;
      }
      s0.push(s1);
    }
    if (s0.length < 1) {
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsesequence() {
    let s0, s1, s2, s3, s4, s5;
    s0 = peg$currPos;
    s1 = peg$parsecb_range();
    if (s1 === peg$FAILED) {
      s1 = peg$parsebcv_hyphen_range();
      if (s1 === peg$FAILED) {
        s1 = peg$parserange();
        if (s1 === peg$FAILED) {
          s1 = peg$parsenext_v();
          if (s1 === peg$FAILED) {
            s1 = peg$parseff();
            if (s1 === peg$FAILED) {
              s1 = peg$parsebcv_comma();
              if (s1 === peg$FAILED) {
                s1 = peg$parsebc_title();
                if (s1 === peg$FAILED) {
                  s1 = peg$parseps151_bcv();
                  if (s1 === peg$FAILED) {
                    s1 = peg$parsebcv();
                    if (s1 === peg$FAILED) {
                      s1 = peg$parsebcv_weak();
                      if (s1 === peg$FAILED) {
                        s1 = peg$parseps151_bc();
                        if (s1 === peg$FAILED) {
                          s1 = peg$parsebc();
                          if (s1 === peg$FAILED) {
                            s1 = peg$parsecv_psalm();
                            if (s1 === peg$FAILED) {
                              s1 = peg$parsebv();
                              if (s1 === peg$FAILED) {
                                s1 = peg$parsec_psalm();
                                if (s1 === peg$FAILED) {
                                  s1 = peg$parseb();
                                  if (s1 === peg$FAILED) {
                                    s1 = peg$parsecbv();
                                    if (s1 === peg$FAILED) {
                                      s1 = peg$parsecbv_ordinal();
                                      if (s1 === peg$FAILED) {
                                        s1 = peg$parsecb();
                                        if (s1 === peg$FAILED) {
                                          s1 = peg$parsecb_ordinal();
                                          if (s1 === peg$FAILED) {
                                            s1 = peg$parsecontext();
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    if (s1 !== peg$FAILED) {
      s2 = [];
      for (; ; ) {
        s3 = peg$currPos;
        s4 = peg$parsec_sep();
        if (s4 === peg$FAILED) {
          s4 = peg$parsesequence_sep();
          if (s4 === peg$FAILED) {
            s4 = null;
          }
        }
        if (s4 !== peg$FAILED) {
          s5 = peg$parsesequence_post();
          if (s5 !== peg$FAILED) {
            peg$savedPos = s3;
            s3 = peg$f0(s1, s4, s5);
          } else {
            peg$currPos = s3;
            s3 = peg$FAILED;
          }
        } else {
          peg$currPos = s3;
          s3 = peg$FAILED;
        }
        if (s3 === peg$FAILED) {
          break;
        }
        s2.push(s3);
      }
      if (s2.length < 1) {
        s2 = peg$FAILED;
      }
      if (s2 !== peg$FAILED) {
        peg$savedPos = s0;
        s0 = peg$f1(s1, s2);
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsesequence_post_enclosed() {
    let s0, s1, s2, s3, s4, s5, s6, s7, s8;
    s0 = peg$currPos;
    if (input.charCodeAt(peg$currPos) === 40) {
      s1 = peg$c0;
      peg$currPos++;
    } else {
      s1 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e0);
      }
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$parsesp();
      s3 = peg$parsec_sep();
      if (s3 === peg$FAILED) {
        s3 = peg$parsesequence_sep();
        if (s3 === peg$FAILED) {
          s3 = null;
        }
      }
      if (s3 !== peg$FAILED) {
        s4 = peg$parsesequence_post();
        if (s4 !== peg$FAILED) {
          s5 = [];
          for (; ; ) {
            s6 = peg$currPos;
            s7 = peg$parsec_sep();
            if (s7 === peg$FAILED) {
              s7 = peg$parsesequence_sep();
              if (s7 === peg$FAILED) {
                s7 = null;
              }
            }
            if (s7 !== peg$FAILED) {
              s8 = peg$parsesequence_post();
              if (s8 !== peg$FAILED) {
                peg$savedPos = s6;
                s6 = peg$f2(s3, s4, s7, s8);
              } else {
                peg$currPos = s6;
                s6 = peg$FAILED;
              }
            } else {
              peg$currPos = s6;
              s6 = peg$FAILED;
            }
            if (s6 === peg$FAILED) {
              break;
            }
            s5.push(s6);
          }
          s6 = peg$parsesp();
          if (input.charCodeAt(peg$currPos) === 41) {
            s7 = peg$c1;
            peg$currPos++;
          } else {
            s7 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e1);
            }
          }
          if (s7 !== peg$FAILED) {
            peg$savedPos = s0;
            s0 = peg$f3(s3, s4, s5);
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsesequence_post() {
    let s0;
    s0 = peg$parsesequence_post_enclosed();
    if (s0 === peg$FAILED) {
      s0 = peg$parsecb_range();
      if (s0 === peg$FAILED) {
        s0 = peg$parsebcv_hyphen_range();
        if (s0 === peg$FAILED) {
          s0 = peg$parserange();
          if (s0 === peg$FAILED) {
            s0 = peg$parsenext_v();
            if (s0 === peg$FAILED) {
              s0 = peg$parseff();
              if (s0 === peg$FAILED) {
                s0 = peg$parsebcv_comma();
                if (s0 === peg$FAILED) {
                  s0 = peg$parsebc_title();
                  if (s0 === peg$FAILED) {
                    s0 = peg$parseps151_bcv();
                    if (s0 === peg$FAILED) {
                      s0 = peg$parsebcv();
                      if (s0 === peg$FAILED) {
                        s0 = peg$parsebcv_weak();
                        if (s0 === peg$FAILED) {
                          s0 = peg$parseps151_bc();
                          if (s0 === peg$FAILED) {
                            s0 = peg$parsebc();
                            if (s0 === peg$FAILED) {
                              s0 = peg$parsecv_psalm();
                              if (s0 === peg$FAILED) {
                                s0 = peg$parsebv();
                                if (s0 === peg$FAILED) {
                                  s0 = peg$parsec_psalm();
                                  if (s0 === peg$FAILED) {
                                    s0 = peg$parseb();
                                    if (s0 === peg$FAILED) {
                                      s0 = peg$parsecbv();
                                      if (s0 === peg$FAILED) {
                                        s0 = peg$parsecbv_ordinal();
                                        if (s0 === peg$FAILED) {
                                          s0 = peg$parsecb();
                                          if (s0 === peg$FAILED) {
                                            s0 = peg$parsecb_ordinal();
                                            if (s0 === peg$FAILED) {
                                              s0 = peg$parsec_title();
                                              if (s0 === peg$FAILED) {
                                                s0 = peg$parseinteger_title();
                                                if (s0 === peg$FAILED) {
                                                  s0 = peg$parsecv();
                                                  if (s0 === peg$FAILED) {
                                                    s0 = peg$parsecv_weak();
                                                    if (s0 === peg$FAILED) {
                                                      s0 = peg$parseinteger();
                                                      if (s0 === peg$FAILED) {
                                                        s0 = peg$parsec();
                                                        if (s0 === peg$FAILED) {
                                                          s0 = peg$parsev();
                                                        }
                                                      }
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    return s0;
  }
  function peg$parserange() {
    let s0, s1, s2, s3, s4, s5, s6;
    s0 = peg$currPos;
    s1 = peg$parsebcv_comma();
    if (s1 === peg$FAILED) {
      s1 = peg$parsebc_title();
      if (s1 === peg$FAILED) {
        s1 = peg$parseps151_bcv();
        if (s1 === peg$FAILED) {
          s1 = peg$parsebcv();
          if (s1 === peg$FAILED) {
            s1 = peg$parsebcv_weak();
            if (s1 === peg$FAILED) {
              s1 = peg$parseps151_bc();
              if (s1 === peg$FAILED) {
                s1 = peg$parsebc();
                if (s1 === peg$FAILED) {
                  s1 = peg$parsecv_psalm();
                  if (s1 === peg$FAILED) {
                    s1 = peg$parsebv();
                    if (s1 === peg$FAILED) {
                      s1 = peg$parsec_psalm();
                      if (s1 === peg$FAILED) {
                        s1 = peg$currPos;
                        s2 = peg$parseb();
                        if (s2 !== peg$FAILED) {
                          s3 = peg$currPos;
                          peg$silentFails++;
                          s4 = peg$currPos;
                          s5 = peg$parserange_sep();
                          if (s5 !== peg$FAILED) {
                            s6 = peg$parsebcv_comma();
                            if (s6 === peg$FAILED) {
                              s6 = peg$parsebc_title();
                              if (s6 === peg$FAILED) {
                                s6 = peg$parseps151_bcv();
                                if (s6 === peg$FAILED) {
                                  s6 = peg$parsebcv();
                                  if (s6 === peg$FAILED) {
                                    s6 = peg$parsebcv_weak();
                                    if (s6 === peg$FAILED) {
                                      s6 = peg$parseps151_bc();
                                      if (s6 === peg$FAILED) {
                                        s6 = peg$parsebc();
                                        if (s6 === peg$FAILED) {
                                          s6 = peg$parsebv();
                                          if (s6 === peg$FAILED) {
                                            s6 = peg$parseb();
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                            if (s6 !== peg$FAILED) {
                              s5 = [s5, s6];
                              s4 = s5;
                            } else {
                              peg$currPos = s4;
                              s4 = peg$FAILED;
                            }
                          } else {
                            peg$currPos = s4;
                            s4 = peg$FAILED;
                          }
                          peg$silentFails--;
                          if (s4 !== peg$FAILED) {
                            peg$currPos = s3;
                            s3 = void 0;
                          } else {
                            s3 = peg$FAILED;
                          }
                          if (s3 !== peg$FAILED) {
                            s2 = [s2, s3];
                            s1 = s2;
                          } else {
                            peg$currPos = s1;
                            s1 = peg$FAILED;
                          }
                        } else {
                          peg$currPos = s1;
                          s1 = peg$FAILED;
                        }
                        if (s1 === peg$FAILED) {
                          s1 = peg$parsecbv();
                          if (s1 === peg$FAILED) {
                            s1 = peg$parsecbv_ordinal();
                            if (s1 === peg$FAILED) {
                              s1 = peg$parsecb();
                              if (s1 === peg$FAILED) {
                                s1 = peg$parsecb_ordinal();
                                if (s1 === peg$FAILED) {
                                  s1 = peg$parsec_title();
                                  if (s1 === peg$FAILED) {
                                    s1 = peg$parseinteger_title();
                                    if (s1 === peg$FAILED) {
                                      s1 = peg$parsecv();
                                      if (s1 === peg$FAILED) {
                                        s1 = peg$parsecv_weak();
                                        if (s1 === peg$FAILED) {
                                          s1 = peg$parseinteger();
                                          if (s1 === peg$FAILED) {
                                            s1 = peg$parsec();
                                            if (s1 === peg$FAILED) {
                                              s1 = peg$parsev();
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$parserange_sep();
      if (s2 !== peg$FAILED) {
        s3 = peg$parsenext_v();
        if (s3 === peg$FAILED) {
          s3 = peg$parseff();
          if (s3 === peg$FAILED) {
            s3 = peg$parsebcv_comma();
            if (s3 === peg$FAILED) {
              s3 = peg$parsebc_title();
              if (s3 === peg$FAILED) {
                s3 = peg$parseps151_bcv();
                if (s3 === peg$FAILED) {
                  s3 = peg$parsebcv();
                  if (s3 === peg$FAILED) {
                    s3 = peg$parsebcv_weak();
                    if (s3 === peg$FAILED) {
                      s3 = peg$parseps151_bc();
                      if (s3 === peg$FAILED) {
                        s3 = peg$parsebc();
                        if (s3 === peg$FAILED) {
                          s3 = peg$parsecv_psalm();
                          if (s3 === peg$FAILED) {
                            s3 = peg$parsebv();
                            if (s3 === peg$FAILED) {
                              s3 = peg$parsec_psalm();
                              if (s3 === peg$FAILED) {
                                s3 = peg$parseb();
                                if (s3 === peg$FAILED) {
                                  s3 = peg$parsecbv();
                                  if (s3 === peg$FAILED) {
                                    s3 = peg$parsecbv_ordinal();
                                    if (s3 === peg$FAILED) {
                                      s3 = peg$parsecb();
                                      if (s3 === peg$FAILED) {
                                        s3 = peg$parsecb_ordinal();
                                        if (s3 === peg$FAILED) {
                                          s3 = peg$parsec_title();
                                          if (s3 === peg$FAILED) {
                                            s3 = peg$parseinteger_title();
                                            if (s3 === peg$FAILED) {
                                              s3 = peg$parsecv();
                                              if (s3 === peg$FAILED) {
                                                s3 = peg$parseinteger();
                                                if (s3 === peg$FAILED) {
                                                  s3 = peg$parsecv_weak();
                                                  if (s3 === peg$FAILED) {
                                                    s3 = peg$parsec();
                                                    if (s3 === peg$FAILED) {
                                                      s3 = peg$parsev();
                                                    }
                                                  }
                                                }
                                              }
                                            }
                                          }
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
        if (s3 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f4(s1, s3);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parseb() {
    let s0, s1, s2, s3, s4, s5;
    s0 = peg$currPos;
    if (input.charCodeAt(peg$currPos) === 31) {
      s1 = peg$c2;
      peg$currPos++;
    } else {
      s1 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e2);
      }
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$parseany_integer();
      if (s2 !== peg$FAILED) {
        s3 = peg$currPos;
        if (input.charCodeAt(peg$currPos) === 47) {
          s4 = peg$c3;
          peg$currPos++;
        } else {
          s4 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e3);
          }
        }
        if (s4 !== peg$FAILED) {
          s5 = input.charAt(peg$currPos);
          if (peg$charCode = s5.charCodeAt(0), peg$charCode >= 49 && peg$charCode <= 56) {
            peg$currPos++;
          } else {
            s5 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e4);
            }
          }
          if (s5 !== peg$FAILED) {
            s4 = [s4, s5];
            s3 = s4;
          } else {
            peg$currPos = s3;
            s3 = peg$FAILED;
          }
        } else {
          peg$currPos = s3;
          s3 = peg$FAILED;
        }
        if (s3 === peg$FAILED) {
          s3 = null;
        }
        if (input.charCodeAt(peg$currPos) === 31) {
          s4 = peg$c2;
          peg$currPos++;
        } else {
          s4 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e2);
          }
        }
        if (s4 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f5(s2);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsebc() {
    let s0, s1, s2, s3, s4, s5;
    s0 = peg$currPos;
    s1 = peg$parseb();
    if (s1 !== peg$FAILED) {
      s2 = peg$currPos;
      s3 = peg$parsev_explicit();
      if (s3 !== peg$FAILED) {
        s4 = peg$currPos;
        peg$silentFails++;
        s5 = peg$parsecv();
        peg$silentFails--;
        if (s5 !== peg$FAILED) {
          peg$currPos = s4;
          s4 = void 0;
        } else {
          s4 = peg$FAILED;
        }
        if (s4 !== peg$FAILED) {
          s3 = [s3, s4];
          s2 = s3;
        } else {
          peg$currPos = s2;
          s2 = peg$FAILED;
        }
      } else {
        peg$currPos = s2;
        s2 = peg$FAILED;
      }
      if (s2 === peg$FAILED) {
        s2 = peg$parsecv_sep();
        if (s2 === peg$FAILED) {
          s2 = peg$parsecv_sep_weak();
          if (s2 === peg$FAILED) {
            s2 = peg$parserange_sep();
            if (s2 === peg$FAILED) {
              s2 = peg$parsesp();
            }
          }
        }
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$parsec();
        if (s3 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f6(s1, s3);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsebc_comma() {
    let s0, s1, s2, s3, s4, s5;
    s0 = peg$currPos;
    s1 = peg$parseb();
    if (s1 !== peg$FAILED) {
      s2 = peg$parsesp();
      if (input.charCodeAt(peg$currPos) === 44) {
        s3 = peg$c4;
        peg$currPos++;
      } else {
        s3 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e5);
        }
      }
      if (s3 !== peg$FAILED) {
        s4 = peg$parsesp();
        s5 = peg$parsec();
        if (s5 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f7(s1, s5);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsebc_title() {
    let s0, s1, s2, s3;
    s0 = peg$currPos;
    s1 = peg$parseps151_bc();
    if (s1 === peg$FAILED) {
      s1 = peg$parsebc();
    }
    if (s1 !== peg$FAILED) {
      peg$savedPos = peg$currPos;
      s2 = peg$f8(s1);
      if (s2) {
        s2 = void 0;
      } else {
        s2 = peg$FAILED;
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$parsetitle();
        if (s3 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f9(s1, s3);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsebcv() {
    let s0, s1, s2, s3, s4, s5, s6;
    s0 = peg$currPos;
    s1 = peg$parseps151_bc();
    if (s1 === peg$FAILED) {
      s1 = peg$parsebc();
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$currPos;
      peg$silentFails++;
      s3 = peg$currPos;
      if (input.charCodeAt(peg$currPos) === 46) {
        s4 = peg$c5;
        peg$currPos++;
      } else {
        s4 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e6);
        }
      }
      if (s4 !== peg$FAILED) {
        s5 = peg$parsev_explicit();
        if (s5 !== peg$FAILED) {
          s6 = peg$parsev();
          if (s6 !== peg$FAILED) {
            s4 = [s4, s5, s6];
            s3 = s4;
          } else {
            peg$currPos = s3;
            s3 = peg$FAILED;
          }
        } else {
          peg$currPos = s3;
          s3 = peg$FAILED;
        }
      } else {
        peg$currPos = s3;
        s3 = peg$FAILED;
      }
      if (s3 === peg$FAILED) {
        s3 = peg$currPos;
        s4 = peg$parsesequence_sep();
        if (s4 === peg$FAILED) {
          s4 = null;
        }
        s5 = peg$parsev_explicit();
        if (s5 !== peg$FAILED) {
          s6 = peg$parsecv();
          if (s6 !== peg$FAILED) {
            s4 = [s4, s5, s6];
            s3 = s4;
          } else {
            peg$currPos = s3;
            s3 = peg$FAILED;
          }
        } else {
          peg$currPos = s3;
          s3 = peg$FAILED;
        }
      }
      peg$silentFails--;
      if (s3 === peg$FAILED) {
        s2 = void 0;
      } else {
        peg$currPos = s2;
        s2 = peg$FAILED;
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$currPos;
        s4 = peg$parsecv_sep();
        if (s4 === peg$FAILED) {
          s4 = peg$parsesequence_sep();
        }
        if (s4 === peg$FAILED) {
          s4 = null;
        }
        s5 = peg$parsev_explicit();
        if (s5 !== peg$FAILED) {
          s4 = [s4, s5];
          s3 = s4;
        } else {
          peg$currPos = s3;
          s3 = peg$FAILED;
        }
        if (s3 === peg$FAILED) {
          s3 = peg$parsecv_sep();
          if (s3 === peg$FAILED) {
            s3 = peg$currPos;
            peg$savedPos = peg$currPos;
            s4 = peg$f10(s1);
            if (s4) {
              s4 = void 0;
            } else {
              s4 = peg$FAILED;
            }
            if (s4 !== peg$FAILED) {
              s5 = peg$parsesp();
              s4 = [s4, s5];
              s3 = s4;
            } else {
              peg$currPos = s3;
              s3 = peg$FAILED;
            }
          }
        }
        if (s3 !== peg$FAILED) {
          s4 = peg$parsev();
          if (s4 !== peg$FAILED) {
            peg$savedPos = s0;
            s0 = peg$f11(s1, s4);
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsebcv_weak() {
    let s0, s1, s2, s3, s4, s5, s6, s7, s8;
    s0 = peg$currPos;
    s1 = peg$parseps151_bc();
    if (s1 === peg$FAILED) {
      s1 = peg$parsebc();
    }
    if (s1 !== peg$FAILED) {
      peg$savedPos = peg$currPos;
      s2 = peg$f12(s1);
      if (s2) {
        s2 = void 0;
      } else {
        s2 = peg$FAILED;
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$parsecv_sep_weak();
        if (s3 !== peg$FAILED) {
          s4 = peg$parsev();
          if (s4 !== peg$FAILED) {
            s5 = peg$currPos;
            peg$silentFails++;
            s6 = peg$currPos;
            s7 = peg$parsecv_sep();
            if (s7 !== peg$FAILED) {
              s8 = peg$parsev();
              if (s8 !== peg$FAILED) {
                s7 = [s7, s8];
                s6 = s7;
              } else {
                peg$currPos = s6;
                s6 = peg$FAILED;
              }
            } else {
              peg$currPos = s6;
              s6 = peg$FAILED;
            }
            peg$silentFails--;
            if (s6 === peg$FAILED) {
              s5 = void 0;
            } else {
              peg$currPos = s5;
              s5 = peg$FAILED;
            }
            if (s5 !== peg$FAILED) {
              peg$savedPos = s0;
              s0 = peg$f13(s1, s4);
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsebcv_comma() {
    let s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10;
    s0 = peg$currPos;
    s1 = peg$parsebc_comma();
    if (s1 !== peg$FAILED) {
      peg$savedPos = peg$currPos;
      s2 = peg$f14(s1);
      if (s2) {
        s2 = void 0;
      } else {
        s2 = peg$FAILED;
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$parsesp();
        if (input.charCodeAt(peg$currPos) === 44) {
          s4 = peg$c4;
          peg$currPos++;
        } else {
          s4 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e5);
          }
        }
        if (s4 !== peg$FAILED) {
          s5 = peg$parsesp();
          s6 = peg$parsev();
          if (s6 !== peg$FAILED) {
            s7 = peg$currPos;
            peg$silentFails++;
            s8 = peg$currPos;
            s9 = peg$parsecv_sep();
            if (s9 !== peg$FAILED) {
              s10 = peg$parsev();
              if (s10 !== peg$FAILED) {
                s9 = [s9, s10];
                s8 = s9;
              } else {
                peg$currPos = s8;
                s8 = peg$FAILED;
              }
            } else {
              peg$currPos = s8;
              s8 = peg$FAILED;
            }
            peg$silentFails--;
            if (s8 === peg$FAILED) {
              s7 = void 0;
            } else {
              peg$currPos = s7;
              s7 = peg$FAILED;
            }
            if (s7 !== peg$FAILED) {
              peg$savedPos = s0;
              s0 = peg$f15(s1, s6);
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsebcv_hyphen_range() {
    let s0, s1, s2, s3, s4, s5, s6, s7, s8;
    s0 = peg$currPos;
    s1 = peg$parseb();
    if (s1 !== peg$FAILED) {
      if (input.charCodeAt(peg$currPos) === 45) {
        s2 = peg$c6;
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e7);
        }
      }
      if (s2 === peg$FAILED) {
        s2 = peg$parsespace();
      }
      if (s2 === peg$FAILED) {
        s2 = null;
      }
      s3 = peg$parsec();
      if (s3 !== peg$FAILED) {
        peg$savedPos = peg$currPos;
        s4 = peg$f16(s1, s3);
        if (s4) {
          s4 = void 0;
        } else {
          s4 = peg$FAILED;
        }
        if (s4 !== peg$FAILED) {
          if (input.charCodeAt(peg$currPos) === 45) {
            s5 = peg$c6;
            peg$currPos++;
          } else {
            s5 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e7);
            }
          }
          if (s5 !== peg$FAILED) {
            s6 = peg$parsev();
            if (s6 !== peg$FAILED) {
              if (input.charCodeAt(peg$currPos) === 45) {
                s7 = peg$c6;
                peg$currPos++;
              } else {
                s7 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e7);
                }
              }
              if (s7 !== peg$FAILED) {
                s8 = peg$parsev();
                if (s8 !== peg$FAILED) {
                  peg$savedPos = s0;
                  s0 = peg$f17(s1, s3, s6, s8);
                } else {
                  peg$currPos = s0;
                  s0 = peg$FAILED;
                }
              } else {
                peg$currPos = s0;
                s0 = peg$FAILED;
              }
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsebv() {
    let s0, s1, s2, s3, s4, s5;
    s0 = peg$currPos;
    s1 = peg$parseb();
    if (s1 !== peg$FAILED) {
      s2 = peg$parsecv_sep();
      if (s2 === peg$FAILED) {
        s2 = peg$parsecv_sep_weak();
        if (s2 === peg$FAILED) {
          s2 = peg$parserange_sep();
          if (s2 === peg$FAILED) {
            s2 = peg$currPos;
            s3 = peg$parsesequence_sep();
            if (s3 !== peg$FAILED) {
              s4 = peg$currPos;
              peg$silentFails++;
              s5 = peg$parsev_explicit();
              peg$silentFails--;
              if (s5 !== peg$FAILED) {
                peg$currPos = s4;
                s4 = void 0;
              } else {
                s4 = peg$FAILED;
              }
              if (s4 !== peg$FAILED) {
                s3 = [s3, s4];
                s2 = s3;
              } else {
                peg$currPos = s2;
                s2 = peg$FAILED;
              }
            } else {
              peg$currPos = s2;
              s2 = peg$FAILED;
            }
            if (s2 === peg$FAILED) {
              s2 = peg$parsesp();
            }
          }
        }
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$parsev();
        if (s3 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f18(s1, s3);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsec() {
    let s0, s1, s2, s3, s4, s5, s6, s7, s8;
    s0 = peg$currPos;
    s1 = peg$parsec_explicit();
    if (s1 === peg$FAILED) {
      s1 = null;
    }
    s2 = peg$parsenumber_prefix();
    if (s2 === peg$FAILED) {
      s2 = null;
    }
    s3 = peg$parseplain_integer();
    if (s3 !== peg$FAILED) {
      s4 = peg$currPos;
      peg$silentFails++;
      s5 = peg$parseverse_suffix();
      peg$silentFails--;
      if (s5 === peg$FAILED) {
        s4 = void 0;
      } else {
        peg$currPos = s4;
        s4 = peg$FAILED;
      }
      if (s4 === peg$FAILED) {
        s4 = peg$currPos;
        peg$silentFails++;
        s5 = peg$currPos;
        s6 = peg$parsespace();
        if (s6 !== peg$FAILED) {
          s7 = peg$parsev_explicit();
          if (s7 !== peg$FAILED) {
            s8 = peg$parseinteger_value();
            if (s8 !== peg$FAILED) {
              s6 = [s6, s7, s8];
              s5 = s6;
            } else {
              peg$currPos = s5;
              s5 = peg$FAILED;
            }
          } else {
            peg$currPos = s5;
            s5 = peg$FAILED;
          }
        } else {
          peg$currPos = s5;
          s5 = peg$FAILED;
        }
        peg$silentFails--;
        if (s5 !== peg$FAILED) {
          peg$currPos = s4;
          s4 = void 0;
        } else {
          s4 = peg$FAILED;
        }
      }
      if (s4 !== peg$FAILED) {
        s5 = peg$parsechapter_suffix();
        if (s5 === peg$FAILED) {
          s5 = null;
        }
        peg$savedPos = s0;
        s0 = peg$f19(s3, s5);
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsecb() {
    let s0, s1, s2, s3, s4, s5;
    s0 = peg$currPos;
    s1 = peg$parsec_explicit();
    if (s1 !== peg$FAILED) {
      s2 = peg$parsec();
      if (s2 !== peg$FAILED) {
        peg$savedPos = peg$currPos;
        s3 = peg$f20(s2);
        if (s3) {
          s3 = void 0;
        } else {
          s3 = peg$FAILED;
        }
        if (s3 !== peg$FAILED) {
          s4 = peg$parsein_book_of();
          if (s4 === peg$FAILED) {
            s4 = null;
          }
          s5 = peg$parseb();
          if (s5 !== peg$FAILED) {
            peg$savedPos = s0;
            s0 = peg$f21(s2, s5);
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsecb_range() {
    let s0, s1, s2, s3, s4, s5, s6, s7;
    s0 = peg$currPos;
    s1 = peg$parsec_explicit();
    if (s1 !== peg$FAILED) {
      s2 = peg$parsec();
      if (s2 !== peg$FAILED) {
        peg$savedPos = peg$currPos;
        s3 = peg$f22(s2);
        if (s3) {
          s3 = void 0;
        } else {
          s3 = peg$FAILED;
        }
        if (s3 !== peg$FAILED) {
          s4 = peg$parserange_sep();
          if (s4 !== peg$FAILED) {
            s5 = peg$parsec();
            if (s5 !== peg$FAILED) {
              s6 = peg$parsein_book_of();
              if (s6 === peg$FAILED) {
                s6 = null;
              }
              s7 = peg$parseb();
              if (s7 !== peg$FAILED) {
                peg$savedPos = s0;
                s0 = peg$f23(s2, s5, s7);
              } else {
                peg$currPos = s0;
                s0 = peg$FAILED;
              }
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsecbv() {
    let s0, s1, s2, s3, s4;
    s0 = peg$currPos;
    s1 = peg$parsecb();
    if (s1 !== peg$FAILED) {
      s2 = peg$parsesequence_sep();
      if (s2 === peg$FAILED) {
        s2 = null;
      }
      s3 = peg$parsev_explicit();
      if (s3 !== peg$FAILED) {
        s4 = peg$parsev();
        if (s4 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f24(s1, s4);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsecb_ordinal() {
    let s0, s1, s2, s3, s4, s5;
    s0 = peg$currPos;
    s1 = peg$parsec();
    if (s1 !== peg$FAILED) {
      s2 = peg$parseordinal();
      if (s2 !== peg$FAILED) {
        s3 = peg$parsec_explicit();
        if (s3 !== peg$FAILED) {
          s4 = peg$parsein_book_of();
          if (s4 === peg$FAILED) {
            s4 = null;
          }
          s5 = peg$parseb();
          if (s5 !== peg$FAILED) {
            peg$savedPos = s0;
            s0 = peg$f25(s1, s5);
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parseordinal() {
    let res;
    if (res = options.ordinal.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsecbv_ordinal() {
    let s0, s1, s2, s3, s4;
    s0 = peg$currPos;
    s1 = peg$parsecb_ordinal();
    if (s1 !== peg$FAILED) {
      s2 = peg$parsesequence_sep();
      if (s2 === peg$FAILED) {
        s2 = null;
      }
      s3 = peg$parsev_explicit();
      if (s3 !== peg$FAILED) {
        s4 = peg$parsev();
        if (s4 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f26(s1, s4);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsec_psalm() {
    let s0, s1, s2, s3;
    s0 = peg$currPos;
    if (input.charCodeAt(peg$currPos) === 31) {
      s1 = peg$c2;
      peg$currPos++;
    } else {
      s1 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e2);
      }
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$parseany_integer();
      if (s2 !== peg$FAILED) {
        if (input.substr(peg$currPos, 3) === peg$c8) {
          s3 = peg$c8;
          peg$currPos += 3;
        } else {
          s3 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e9);
          }
        }
        if (s3 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f27(s2);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsecv_psalm() {
    let s0, s1, s2, s3, s4;
    s0 = peg$currPos;
    s1 = peg$parsec_psalm();
    if (s1 !== peg$FAILED) {
      s2 = peg$parsesequence_sep();
      if (s2 === peg$FAILED) {
        s2 = null;
      }
      s3 = peg$parsev_explicit();
      if (s3 !== peg$FAILED) {
        s4 = peg$parsev();
        if (s4 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f28(s1, s4);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsec_title() {
    let s0, s1, s2, s3, s4;
    s0 = peg$currPos;
    s1 = peg$parsec_explicit();
    if (s1 !== peg$FAILED) {
      s2 = peg$parsec();
      if (s2 !== peg$FAILED) {
        peg$savedPos = peg$currPos;
        s3 = peg$f29(s2);
        if (s3) {
          s3 = void 0;
        } else {
          s3 = peg$FAILED;
        }
        if (s3 !== peg$FAILED) {
          s4 = peg$parsetitle();
          if (s4 !== peg$FAILED) {
            peg$savedPos = s0;
            s0 = peg$f30(s2, s4);
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsecv() {
    let s0, s1, s2, s3, s4, s5, s6, s7, s8;
    s0 = peg$currPos;
    s1 = peg$parsev_explicit();
    if (s1 === peg$FAILED) {
      s1 = null;
    }
    s2 = peg$parsec();
    if (s2 !== peg$FAILED) {
      peg$savedPos = peg$currPos;
      s3 = peg$f31(s2);
      if (s3) {
        s3 = void 0;
      } else {
        s3 = peg$FAILED;
      }
      if (s3 !== peg$FAILED) {
        s4 = peg$currPos;
        peg$silentFails++;
        s5 = peg$currPos;
        if (input.charCodeAt(peg$currPos) === 46) {
          s6 = peg$c5;
          peg$currPos++;
        } else {
          s6 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e6);
          }
        }
        if (s6 !== peg$FAILED) {
          s7 = peg$parsev_explicit();
          if (s7 !== peg$FAILED) {
            s8 = peg$parsev();
            if (s8 !== peg$FAILED) {
              s6 = [s6, s7, s8];
              s5 = s6;
            } else {
              peg$currPos = s5;
              s5 = peg$FAILED;
            }
          } else {
            peg$currPos = s5;
            s5 = peg$FAILED;
          }
        } else {
          peg$currPos = s5;
          s5 = peg$FAILED;
        }
        peg$silentFails--;
        if (s5 === peg$FAILED) {
          s4 = void 0;
        } else {
          peg$currPos = s4;
          s4 = peg$FAILED;
        }
        if (s4 !== peg$FAILED) {
          s5 = peg$currPos;
          s6 = peg$parsecv_sep();
          if (s6 === peg$FAILED) {
            s6 = null;
          }
          s7 = peg$parsev_explicit();
          if (s7 !== peg$FAILED) {
            s6 = [s6, s7];
            s5 = s6;
          } else {
            peg$currPos = s5;
            s5 = peg$FAILED;
          }
          if (s5 === peg$FAILED) {
            s5 = peg$parsecv_sep();
            if (s5 === peg$FAILED) {
              s5 = peg$currPos;
              peg$savedPos = peg$currPos;
              s6 = peg$f32(s2);
              if (s6) {
                s6 = void 0;
              } else {
                s6 = peg$FAILED;
              }
              if (s6 !== peg$FAILED) {
                s7 = peg$parsesp();
                s6 = [s6, s7];
                s5 = s6;
              } else {
                peg$currPos = s5;
                s5 = peg$FAILED;
              }
            }
          }
          if (s5 !== peg$FAILED) {
            s6 = peg$parsev();
            if (s6 !== peg$FAILED) {
              peg$savedPos = s0;
              s0 = peg$f33(s2, s6);
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsecv_weak() {
    let s0, s1, s2, s3, s4, s5, s6, s7, s8;
    s0 = peg$currPos;
    s1 = peg$parsec();
    if (s1 !== peg$FAILED) {
      peg$savedPos = peg$currPos;
      s2 = peg$f34(s1);
      if (s2) {
        s2 = void 0;
      } else {
        s2 = peg$FAILED;
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$parsecv_sep_weak();
        if (s3 !== peg$FAILED) {
          s4 = peg$parsev();
          if (s4 !== peg$FAILED) {
            s5 = peg$currPos;
            peg$silentFails++;
            s6 = peg$currPos;
            s7 = peg$parsecv_sep();
            if (s7 !== peg$FAILED) {
              s8 = peg$parsev();
              if (s8 !== peg$FAILED) {
                s7 = [s7, s8];
                s6 = s7;
              } else {
                peg$currPos = s6;
                s6 = peg$FAILED;
              }
            } else {
              peg$currPos = s6;
              s6 = peg$FAILED;
            }
            peg$silentFails--;
            if (s6 === peg$FAILED) {
              s5 = void 0;
            } else {
              peg$currPos = s5;
              s5 = peg$FAILED;
            }
            if (s5 !== peg$FAILED) {
              peg$savedPos = s0;
              s0 = peg$f35(s1, s4);
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parseff() {
    let s0, s1, s2, s3;
    s0 = peg$currPos;
    s1 = peg$parsebcv();
    if (s1 === peg$FAILED) {
      s1 = peg$parsebcv_weak();
      if (s1 === peg$FAILED) {
        s1 = peg$parsebc();
        if (s1 === peg$FAILED) {
          s1 = peg$parsebv();
          if (s1 === peg$FAILED) {
            s1 = peg$parsecv();
            if (s1 === peg$FAILED) {
              s1 = peg$parsecv_weak();
              if (s1 === peg$FAILED) {
                s1 = peg$parseinteger();
                if (s1 === peg$FAILED) {
                  s1 = peg$parsec();
                  if (s1 === peg$FAILED) {
                    s1 = peg$parsev();
                  }
                }
              }
            }
          }
        }
      }
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$parsesp();
      s3 = peg$parseff_value();
      if (s3 !== peg$FAILED) {
        peg$savedPos = s0;
        s0 = peg$f36(s1);
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parseff_value() {
    let res;
    if (res = options.ff.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsenext_v() {
    let s0, s1, s2, s3;
    s0 = peg$currPos;
    s1 = peg$parsebcv();
    if (s1 === peg$FAILED) {
      s1 = peg$parsebcv_weak();
      if (s1 === peg$FAILED) {
        s1 = peg$parsebc();
        if (s1 === peg$FAILED) {
          s1 = peg$parsebv();
          if (s1 === peg$FAILED) {
            s1 = peg$parsecv();
            if (s1 === peg$FAILED) {
              s1 = peg$parsecv_weak();
              if (s1 === peg$FAILED) {
                s1 = peg$parseinteger();
                if (s1 === peg$FAILED) {
                  s1 = peg$parsec();
                  if (s1 === peg$FAILED) {
                    s1 = peg$parsev();
                  }
                }
              }
            }
          }
        }
      }
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$parsesp();
      s3 = peg$parsenext_value();
      if (s3 !== peg$FAILED) {
        peg$savedPos = s0;
        s0 = peg$f37(s1);
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsenext_value() {
    let res;
    if (res = options.next.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parseinteger_title() {
    let s0, s1, s2;
    s0 = peg$currPos;
    s1 = peg$parseinteger();
    if (s1 !== peg$FAILED) {
      s2 = peg$parsetitle();
      if (s2 !== peg$FAILED) {
        peg$savedPos = s0;
        s0 = peg$f38(s1, s2);
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsecontext() {
    let s0, s1, s2, s3;
    s0 = peg$currPos;
    if (input.charCodeAt(peg$currPos) === 31) {
      s1 = peg$c2;
      peg$currPos++;
    } else {
      s1 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e2);
      }
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$parseany_integer();
      if (s2 !== peg$FAILED) {
        if (input.substr(peg$currPos, 3) === peg$c11) {
          s3 = peg$c11;
          peg$currPos += 3;
        } else {
          s3 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e12);
          }
        }
        if (s3 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f39(s2);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parseps151_b() {
    let s0, s1, s2, s3;
    s0 = peg$currPos;
    if (input.charCodeAt(peg$currPos) === 31) {
      s1 = peg$c2;
      peg$currPos++;
    } else {
      s1 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e2);
      }
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$parseany_integer();
      if (s2 !== peg$FAILED) {
        if (input.substr(peg$currPos, 3) === peg$c12) {
          s3 = peg$c12;
          peg$currPos += 3;
        } else {
          s3 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e13);
          }
        }
        if (s3 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f40(s2);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parseps151_bc() {
    let s0, s1, s2, s3, s4;
    s0 = peg$currPos;
    s1 = peg$parseps151_b();
    if (s1 !== peg$FAILED) {
      if (input.substr(peg$currPos, 2) === peg$c13) {
        s2 = peg$c13;
        peg$currPos += 2;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e14);
        }
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$currPos;
        peg$silentFails++;
        s4 = input.charAt(peg$currPos);
        if (peg$charCode = s4.charCodeAt(0), peg$charCode >= 48 && peg$charCode <= 57) {
          peg$currPos++;
        } else {
          s4 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e15);
          }
        }
        peg$silentFails--;
        if (s4 === peg$FAILED) {
          s3 = void 0;
        } else {
          peg$currPos = s3;
          s3 = peg$FAILED;
        }
        if (s3 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f41(s1);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parseps151_bcv() {
    let s0, s1, s2, s3;
    s0 = peg$currPos;
    s1 = peg$parseps151_bc();
    if (s1 !== peg$FAILED) {
      if (input.charCodeAt(peg$currPos) === 46) {
        s2 = peg$c5;
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e6);
        }
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$parseinteger();
        if (s3 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f42(s1, s3);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parseab() {
    let res;
    if (res = options.ab.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsev() {
    let s0, s1, s2, s3, s4, s5, s6, s7, s8;
    s0 = peg$currPos;
    s1 = peg$parsev_explicit();
    if (s1 === peg$FAILED) {
      s1 = null;
    }
    s2 = peg$parsenumber_prefix();
    if (s2 === peg$FAILED) {
      s2 = null;
    }
    s3 = peg$parseplain_integer();
    if (s3 !== peg$FAILED) {
      s4 = peg$currPos;
      peg$silentFails++;
      s5 = peg$currPos;
      s6 = peg$parsesp();
      s7 = peg$parsechapter_suffix();
      if (s7 !== peg$FAILED) {
        s6 = [s6, s7];
        s5 = s6;
      } else {
        peg$currPos = s5;
        s5 = peg$FAILED;
      }
      peg$silentFails--;
      if (s5 === peg$FAILED) {
        s4 = void 0;
      } else {
        peg$currPos = s4;
        s4 = peg$FAILED;
      }
      if (s4 === peg$FAILED) {
        s4 = peg$currPos;
        peg$silentFails++;
        s5 = peg$currPos;
        s6 = peg$parsespace();
        if (s6 !== peg$FAILED) {
          s7 = peg$parsec_explicit();
          if (s7 !== peg$FAILED) {
            s8 = peg$parsec();
            if (s8 !== peg$FAILED) {
              s6 = [s6, s7, s8];
              s5 = s6;
            } else {
              peg$currPos = s5;
              s5 = peg$FAILED;
            }
          } else {
            peg$currPos = s5;
            s5 = peg$FAILED;
          }
        } else {
          peg$currPos = s5;
          s5 = peg$FAILED;
        }
        peg$silentFails--;
        if (s5 !== peg$FAILED) {
          peg$currPos = s4;
          s4 = void 0;
        } else {
          s4 = peg$FAILED;
        }
      }
      if (s4 !== peg$FAILED) {
        s5 = peg$parseverse_suffix();
        if (s5 === peg$FAILED) {
          s5 = null;
        }
        peg$savedPos = s0;
        s0 = peg$f43(s3, s5);
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsec_explicit() {
    let s0, s1;
    s0 = peg$currPos;
    s1 = peg$parsec_explicit_value();
    if (s1 !== peg$FAILED) {
      peg$savedPos = s0;
      s1 = peg$f44();
    }
    s0 = s1;
    return s0;
  }
  function peg$parsec_explicit_value() {
    let res;
    if (res = options.c_explicit.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsec_sep() {
    let s0, s1;
    s0 = peg$currPos;
    s1 = peg$parsec_sep_value();
    if (s1 !== peg$FAILED) {
      peg$savedPos = s0;
      s1 = peg$f45();
    }
    s0 = s1;
    return s0;
  }
  function peg$parsec_sep_value() {
    let res;
    if (res = options.c_sep.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsev_explicit() {
    let s0, s1;
    s0 = peg$currPos;
    s1 = peg$parsev_explicit_value();
    if (s1 !== peg$FAILED) {
      peg$savedPos = s0;
      s1 = peg$f46();
    }
    s0 = s1;
    return s0;
  }
  function peg$parsev_explicit_value() {
    let res;
    if (res = options.v_explicit.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsecv_sep() {
    let res;
    if (res = options.cv_sep.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsecv_sep_weak() {
    let res;
    if (res = options.cv_sep_weak.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsesequence_sep() {
    let res;
    if (res = options.sequence.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsesequence_sep_value() {
    let s0;
    if (input.substr(peg$currPos, 19) === peg$c20) {
      s0 = peg$c20;
      peg$currPos += 19;
    } else {
      s0 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e22);
      }
    }
    return s0;
  }
  function peg$parserange_sep() {
    let res;
    if (res = options.range.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsetitle() {
    let s0, s1, s2;
    s0 = peg$currPos;
    s1 = peg$parsecv_sep();
    if (s1 === peg$FAILED) {
      s1 = peg$parsesequence_sep();
    }
    if (s1 === peg$FAILED) {
      s1 = null;
    }
    s2 = peg$parsetitle_value();
    if (s2 !== peg$FAILED) {
      peg$savedPos = s0;
      s0 = peg$f48(s2);
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsetitle_value() {
    let res;
    if (res = options.title.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsein_book_of() {
    let res;
    if (res = options.in_book_of.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsetranslation_sequence_enclosed() {
    let s0, s1, s2, s3, s4, s5, s6, s7, s8, s9;
    s0 = peg$currPos;
    s1 = peg$parsesp();
    s2 = input.charAt(peg$currPos);
    if (peg$charCode = s2.charCodeAt(0), peg$charCode === 40 || peg$charCode === 91) {
      peg$currPos++;
    } else {
      s2 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e26);
      }
    }
    if (s2 !== peg$FAILED) {
      s3 = peg$parsesp();
      s4 = peg$currPos;
      s5 = peg$parsetranslation();
      if (s5 !== peg$FAILED) {
        s6 = [];
        for (; ; ) {
          s7 = peg$currPos;
          s8 = peg$parsesequence_sep();
          if (s8 !== peg$FAILED) {
            s9 = peg$parsetranslation();
            if (s9 !== peg$FAILED) {
              s8 = [s8, s9];
              s7 = s8;
            } else {
              peg$currPos = s7;
              s7 = peg$FAILED;
            }
          } else {
            peg$currPos = s7;
            s7 = peg$FAILED;
          }
          if (s7 === peg$FAILED) {
            break;
          }
          s6.push(s7);
        }
        s5 = [s5, s6];
        s4 = s5;
      } else {
        peg$currPos = s4;
        s4 = peg$FAILED;
      }
      if (s4 !== peg$FAILED) {
        s5 = peg$parsesp();
        s6 = input.charAt(peg$currPos);
        if (peg$charCode = s6.charCodeAt(0), peg$charCode === 41 || peg$charCode === 93) {
          peg$currPos++;
        } else {
          s6 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e27);
          }
        }
        if (s6 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f49(s4);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsetranslation_sequence() {
    let s0, s1, s2, s3, s4, s5, s6, s7, s8;
    s0 = peg$currPos;
    s1 = peg$parsesp();
    s2 = peg$currPos;
    if (input.charCodeAt(peg$currPos) === 44) {
      s3 = peg$c4;
      peg$currPos++;
    } else {
      s3 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e5);
      }
    }
    if (s3 !== peg$FAILED) {
      s4 = peg$parsesp();
      s3 = [s3, s4];
      s2 = s3;
    } else {
      peg$currPos = s2;
      s2 = peg$FAILED;
    }
    if (s2 === peg$FAILED) {
      s2 = null;
    }
    s3 = peg$currPos;
    s4 = peg$parsetranslation();
    if (s4 !== peg$FAILED) {
      s5 = [];
      for (; ; ) {
        s6 = peg$currPos;
        s7 = peg$parsesequence_sep();
        if (s7 !== peg$FAILED) {
          s8 = peg$parsetranslation();
          if (s8 !== peg$FAILED) {
            s7 = [s7, s8];
            s6 = s7;
          } else {
            peg$currPos = s6;
            s6 = peg$FAILED;
          }
        } else {
          peg$currPos = s6;
          s6 = peg$FAILED;
        }
        if (s6 === peg$FAILED) {
          break;
        }
        s5.push(s6);
      }
      s4 = [s4, s5];
      s3 = s4;
    } else {
      peg$currPos = s3;
      s3 = peg$FAILED;
    }
    if (s3 !== peg$FAILED) {
      peg$savedPos = s0;
      s0 = peg$f50(s3);
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsetranslation() {
    let s0, s1, s2, s3;
    s0 = peg$currPos;
    if (input.charCodeAt(peg$currPos) === 30) {
      s1 = peg$c24;
      peg$currPos++;
    } else {
      s1 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e28);
      }
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$parseany_integer();
      if (s2 !== peg$FAILED) {
        if (input.charCodeAt(peg$currPos) === 30) {
          s3 = peg$c24;
          peg$currPos++;
        } else {
          s3 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e28);
          }
        }
        if (s3 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f51(s2);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parseinteger() {
    let s0, s1, s2, s3, s4, s5;
    s0 = peg$currPos;
    s1 = peg$parsenumber_prefix();
    if (s1 === peg$FAILED) {
      s1 = null;
    }
    s2 = peg$parseplain_integer();
    if (s2 !== peg$FAILED) {
      s3 = peg$currPos;
      peg$silentFails++;
      s4 = peg$parsechapter_suffix();
      peg$silentFails--;
      if (s4 === peg$FAILED) {
        s3 = void 0;
      } else {
        peg$currPos = s3;
        s3 = peg$FAILED;
      }
      if (s3 !== peg$FAILED) {
        s4 = peg$currPos;
        peg$silentFails++;
        s5 = peg$parseverse_suffix();
        peg$silentFails--;
        if (s5 === peg$FAILED) {
          s4 = void 0;
        } else {
          peg$currPos = s4;
          s4 = peg$FAILED;
        }
        if (s4 !== peg$FAILED) {
          peg$savedPos = s0;
          s0 = peg$f52(s1, s2);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsenumber_prefix() {
    let s0, s1, s2;
    s0 = peg$currPos;
    peg$savedPos = peg$currPos;
    s1 = peg$f53();
    if (s1) {
      s1 = void 0;
    } else {
      s1 = peg$FAILED;
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$parsenumber_prefix_value();
      if (s2 !== peg$FAILED) {
        s1 = [s1, s2];
        s0 = s1;
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parsenumber_prefix_value() {
    let res;
    if (res = options.number_prefix.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parseverse_suffix() {
    let s0, s1, s2;
    s0 = peg$currPos;
    peg$savedPos = peg$currPos;
    s1 = peg$f54();
    if (s1) {
      s1 = void 0;
    } else {
      s1 = peg$FAILED;
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$parseverse_suffix_value();
      if (s2 !== peg$FAILED) {
        s1 = [s1, s2];
        s0 = s1;
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parseverse_suffix_value() {
    let res;
    if (res = options.verse_suffix.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsechapter_suffix() {
    let s0, s1, s2, s3;
    s0 = peg$currPos;
    peg$savedPos = peg$currPos;
    s1 = peg$f55();
    if (s1) {
      s1 = void 0;
    } else {
      s1 = peg$FAILED;
    }
    if (s1 !== peg$FAILED) {
      s2 = peg$parsechapter_suffix_value();
      if (s2 !== peg$FAILED) {
        s1 = [s1, s2];
        s0 = s1;
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    if (s0 === peg$FAILED) {
      s0 = peg$currPos;
      peg$savedPos = peg$currPos;
      s1 = peg$f56();
      if (s1) {
        s1 = void 0;
      } else {
        s1 = peg$FAILED;
      }
      if (s1 !== peg$FAILED) {
        s2 = peg$parsepsalm_suffix_value();
        if (s2 !== peg$FAILED) {
          peg$savedPos = peg$currPos;
          s3 = peg$f57();
          if (s3) {
            s3 = void 0;
          } else {
            s3 = peg$FAILED;
          }
          if (s3 !== peg$FAILED) {
            s1 = [s1, s2, s3];
            s0 = s1;
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
    }
    return s0;
  }
  function peg$parsechapter_suffix_value() {
    let res;
    if (res = options.chapter_suffix.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parsepsalm_suffix_value() {
    let res;
    if (res = options.psalm_suffix.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parseplain_integer() {
    let s0, s1, s2, s3, s4;
    s0 = peg$currPos;
    s1 = peg$parseinteger_value();
    if (s1 !== peg$FAILED) {
      s2 = peg$currPos;
      s3 = peg$parsesp();
      s4 = peg$parseab();
      if (s4 !== peg$FAILED) {
        s3 = [s3, s4];
        s2 = s3;
      } else {
        peg$currPos = s2;
        s2 = peg$FAILED;
      }
      if (s2 === peg$FAILED) {
        s2 = null;
      }
      peg$savedPos = s0;
      s0 = peg$f58(s1, s2);
    } else {
      peg$currPos = s0;
      s0 = peg$FAILED;
    }
    return s0;
  }
  function peg$parseinteger_value() {
    let res;
    if (res = /^[0-9]{1,3}(?![0-9]|,000)/.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  function peg$parseany_integer() {
    let s0, s1, s2;
    s0 = peg$currPos;
    s1 = [];
    for (; ; ) {
      s2 = input.charAt(peg$currPos);
      if (peg$charCode = s2.charCodeAt(0), peg$charCode >= 48 && peg$charCode <= 57) {
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e15);
        }
      }
      if (s2 === peg$FAILED) {
        break;
      }
      s1.push(s2);
    }
    if (s1.length < 1) {
      s1 = peg$FAILED;
    }
    if (s1 !== peg$FAILED) {
      peg$savedPos = s0;
      s1 = peg$f59(s1);
    }
    s0 = s1;
    return s0;
  }
  function peg$parseword() {
    let s0, s1, s2;
    s0 = peg$currPos;
    s1 = [];
    for (; ; ) {
      s2 = input.charAt(peg$currPos);
      if (s2 !== "" && !(peg$charCode = s2.charCodeAt(0), peg$charCode === 31 || peg$charCode === 30 || peg$charCode === 40 || peg$charCode === 91)) {
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e34);
        }
      }
      if (s2 === peg$FAILED) {
        break;
      }
      s1.push(s2);
    }
    if (s1.length < 1) {
      s1 = peg$FAILED;
    }
    if (s1 !== peg$FAILED) {
      peg$savedPos = s0;
      s1 = peg$f60(s1);
    }
    s0 = s1;
    return s0;
  }
  function peg$parseword_parenthesis() {
    let s0, s1;
    s0 = peg$currPos;
    s1 = input.charAt(peg$currPos);
    if (peg$charCode = s1.charCodeAt(0), peg$charCode === 40 || peg$charCode === 91) {
      peg$currPos++;
    } else {
      s1 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e26);
      }
    }
    if (s1 !== peg$FAILED) {
      peg$savedPos = s0;
      s1 = peg$f61(s1);
    }
    s0 = s1;
    return s0;
  }
  function peg$parsesp() {
    let s0;
    s0 = peg$parsespace();
    if (s0 === peg$FAILED) {
      s0 = null;
    }
    return s0;
  }
  function peg$parsespace() {
    let res;
    if (res = options.space.exec(input.substring(peg$currPos))) {
      peg$savedPos = peg$currPos;
      peg$currPos += res[0].length;
      return [res[0]];
    } else {
      return peg$FAILED;
    }
  }
  peg$result = peg$startRuleFunction();
  const peg$success = peg$result !== peg$FAILED && peg$currPos === input.length;
  function peg$throw() {
    if (peg$result !== peg$FAILED && peg$currPos < input.length) {
      peg$fail(peg$endExpectation());
    }
    throw peg$buildStructuredError(
      peg$maxFailExpected,
      peg$maxFailPos < input.length ? peg$getUnicode(peg$maxFailPos) : null,
      peg$maxFailPos < input.length ? peg$computeLocation(peg$maxFailPos, peg$maxFailPos + 1) : peg$computeLocation(peg$maxFailPos, peg$maxFailPos)
    );
  }
  if (options.peg$library) {
    return (
      /** @type {any} */
      {
        peg$result,
        peg$currPos,
        peg$FAILED,
        peg$maxFailExpected,
        peg$maxFailPos,
        peg$success,
        peg$throw: peg$success ? void 0 : peg$throw
      }
    );
  }
  if (peg$success) {
    return peg$result;
  } else {
    peg$throw();
  }
}
var bcv_matcher = class {
  constructor(parent, grammar_options2) {
    this.parent = parent;
    this.parent.options.grammar = structuredClone(grammar_options2);
  }
  // ## Parsing-Related Functions
  // Replace control characters and spaces since we replace books with a specific character pattern. The string changes, but the length stays the same so that indices remain valid. If we want to use Latin numbers rather than non-Latin ones, replace them here.
  replace_control_characters(s) {
    return s.replace(this.parent.regexps.control, " ");
  }
  // Replace any /[^0-9]/ digits if requested so that the parser can find chapter and verse references. This replacement happens after removing books.
  replace_non_ascii_numbers(s) {
    if (this.parent.options.non_latin_digits_strategy === "replace") {
      s = s.replace(/[٠۰߀०০੦૦୦௦౦೦൦๐໐༠၀႐០᠐᥆᧐᪀᪐᭐᮰᱀᱐꘠꣐꤀꧐꩐꯰０]/g, "0");
      s = s.replace(/[١۱߁१১੧૧୧௧౧೧൧๑໑༡၁႑១᠑᥇᧑᪁᪑᭑᮱᱁᱑꘡꣑꤁꧑꩑꯱１]/g, "1");
      s = s.replace(/[٢۲߂२২੨૨୨௨౨೨൨๒໒༢၂႒២᠒᥈᧒᪂᪒᭒᮲᱂᱒꘢꣒꤂꧒꩒꯲２]/g, "2");
      s = s.replace(/[٣۳߃३৩੩૩୩௩౩೩൩๓໓༣၃႓៣᠓᥉᧓᪃᪓᭓᮳᱃᱓꘣꣓꤃꧓꩓꯳３]/g, "3");
      s = s.replace(/[٤۴߄४৪੪૪୪௪౪೪൪๔໔༤၄႔៤᠔᥊᧔᪄᪔᭔᮴᱄᱔꘤꣔꤄꧔꩔꯴４]/g, "4");
      s = s.replace(/[٥۵߅५৫੫૫୫௫౫೫൫๕໕༥၅႕៥᠕᥋᧕᪅᪕᭕᮵᱅᱕꘥꣕꤅꧕꩕꯵５]/g, "5");
      s = s.replace(/[٦۶߆६৬੬૬୬௬౬೬൬๖໖༦၆႖៦᠖᥌᧖᪆᪖᭖᮶᱆᱖꘦꣖꤆꧖꩖꯶６]/g, "6");
      s = s.replace(/[٧۷߇७৭੭૭୭௭౭೭൭๗໗༧၇႗៧᠗᥍᧗᪇᪗᭗᮷᱇᱗꘧꣗꤇꧗꩗꯷７]/g, "7");
      s = s.replace(/[٨۸߈८৮੮૮୮௮౮೮൮๘໘༨၈႘៨᠘᥎᧘᪈᪘᭘᮸᱈᱘꘨꣘꤈꧘꩘꯸８]/g, "8");
      s = s.replace(/[٩۹߉९৯੯૯୯௯౯೯൯๙໙༩၉႙៩᠙᥏᧙᪉᪙᭙᮹᱉᱙꘩꣙꤉꧙꩙꯹９]/g, "9");
    }
    return s;
  }
  // Find and replace instances of Bible books.
  match_books(s, context) {
    const books = [];
    const regexps2 = this.parent.regexps;
    const patterns = regexps2.books;
    const candidates = regexps2.book_candidates?.(s);
    for (const book of patterns) {
      if (candidates && book.prefix_group !== void 0 && !candidates.has(book.prefix_group)) continue;
      let has_replacement = false;
      s = s.replace(book.regexp, function(_full, bk) {
        has_replacement = true;
        let prefix = "";
        if (book.extra === "1") {
          const range = /^(\d+)(\s*[-–—]\s*)(?=\d)/.exec(bk);
          if (range) {
            books.push({ value: range[1], parsed: book.osis, type: "book" });
            prefix = `${books.length - 1}/1${range[2]}`;
            bk = bk.slice(range[0].length);
          }
        }
        books.push({
          value: bk,
          parsed: book.osis,
          type: "book"
        });
        const extra = book.extra ? `/${book.extra}` : "";
        return `${prefix}${books.length - 1}${extra}`;
      });
      if (has_replacement && /^[\s\x1f\d:.,;\-\u2013\u2014]+$/.test(s)) {
        break;
      }
    }
    for (const translation_regexp of this.parent.regexps.translations) {
      s = s.replace(translation_regexp, function(match) {
        books.push({
          value: match,
          parsed: match.toLowerCase(),
          type: "translation"
        });
        return `${books.length - 1}`;
      });
    }
    if (context) {
      books.push({ value: "", parsed: "", type: "context", context });
      s = "" + (books.length - 1) + "/9" + s;
    }
    return [s, this.get_book_indices(books, s)];
  }
  // Get the string index for all the books / translations, adding the start index as a new key.
  get_book_indices(books, s) {
    let add_index = 0;
    this.psalm_spans = void 0;
    const psalm_suffix = this.parent.options.grammar.psalm_suffix;
    let open_psalm;
    for (const match of s.matchAll(/([\x1f\x1e])(\d+)(?:\/\d+)?\1/g)) {
      const bookIndex = parseInt(match[2], 10);
      const book = books[bookIndex];
      book.start_index = match.index + add_index;
      if (psalm_suffix && match[1] === "") {
        const is_psalm = (book.context?.b ?? book.parsed[0]) === "Ps";
        if (is_psalm && !open_psalm) {
          open_psalm = [match.index, s.length];
          (this.psalm_spans ??= []).push(open_psalm);
        } else if (!is_psalm && open_psalm) {
          open_psalm[1] = match.index;
          open_psalm = void 0;
        }
      }
      add_index += book.value.length - match[0].length;
    }
    return books;
  }
  // Create an array of all the potential passage references in the string.
  match_passages(s) {
    let entities = [];
    let post_context = {};
    let psalm = 0;
    for (const match of s.matchAll(this.parent.regexps.escaped_passage)) {
      let [full, part, book_id] = match;
      const book_id_number = parseInt(book_id, 10);
      const original_part_length = part.length;
      match.index += full.length - original_part_length;
      part = this.clean_end_match(s, match, part);
      const start_index_adjust = part.startsWith("") ? 0 : part.split("")[0].length;
      const start_index = this.parent.passage.books[book_id_number].start_index;
      if (start_index == null) {
        continue;
      }
      let parse_options = this.parent.options.grammar;
      const spans = this.psalm_spans;
      if (spans) {
        while (psalm < spans.length && spans[psalm][1] <= match.index) psalm++;
        const span = spans[psalm];
        const end = match.index + part.length;
        if (span && span[0] < end) {
          const only_psalms = span[0] <= match.index + start_index_adjust && span[1] >= end;
          parse_options = { ...parse_options, psalm_spans: only_psalms ? true : spans, passage_start: match.index };
        }
      }
      const passage = {
        value: peg$parse(part, parse_options),
        type: "base",
        // The `start_index` in `this.parent.passage` always exists after being set in `match_books`.
        start_index: start_index - start_index_adjust,
        match: part
      };
      const book_parsed = this.parent.passage.books[book_id_number].parsed[0];
      if (start_index_adjust === 0 && this.parent.options.book_alone_strategy === "full" && this.parent.options.book_range_strategy === "include" && Array.isArray(passage.value) && passage.value[0].type === "b" && (passage.value.length === 1 || passage.value.length > 1 && passage.value[1].type === "translation_sequence") && /^[234]/.test(book_parsed)) {
        this.create_book_range(s, passage, book_id_number);
      }
      let accum = [];
      [accum, post_context] = this.parent.passage.handle_obj(passage, [], {});
      entities = entities.concat(accum);
      const regexp_index_adjust = this.adjust_regexp_end(accum, original_part_length, part.length);
      if (regexp_index_adjust > 0) {
        this.parent.regexps.escaped_passage.lastIndex -= regexp_index_adjust;
      }
    }
    return [entities, post_context];
  }
  // Clean up the end of a match by removing unnecessary characters.
  clean_end_match(s, match, part) {
    if (/\s[2-9]\d\d\s*$|\s\d{4,}\s*$/.test(part)) {
      part = part.replace(/\s+\d+\s*$/, "");
    }
    if (!/[\d\x1f\x1e)]$/.test(part)) {
      const sub_parts = part.split(this.parent.regexps.match_end_split);
      const remove = sub_parts.pop();
      if (sub_parts.length > 0 && remove != null && remove.length > 0) {
        part = part.substring(0, part.length - remove.length);
      }
    }
    if (this.parent.options.captive_end_digits_strategy === "delete") {
      const next_char_index = (match.index ?? 0) + part.length;
      if (s.length > next_char_index && /^\w/.test(s.charAt(next_char_index))) {
        part = part.replace(/[\s*]+\d+$/, "");
      }
      part = part.replace(/(\x1e[)\]]?)[\s*]*\d+$/, "$1");
    }
    return part;
  }
  // Handle the objects returned from the grammar to produce entities for further processing. We may need to adjust the `RegExp.lastIndex` if we discarded characters from the end of the match or if, after parsing, we're ignoring some of them--especially with ending parenthetical statements like "Luke 8:1-3; 24:10 (and Matthew 14:1-12 and Luke 23:7-12 for background)".
  adjust_regexp_end(accum, old_length, new_length) {
    if (accum.length > 0) {
      const last = accum[accum.length - 1];
      return old_length - last.indices[1] - 1;
    } else if (old_length !== new_length) {
      return old_length - new_length;
    }
    return 0;
  }
  // If a book is on its own, check whether it's preceded by something that indicates it's a book range like "1-2 Samuel".
  create_book_range(s, passage, book_id) {
    const cases = [
      this.parent.regexps.first,
      this.parent.regexps.second,
      this.parent.regexps.third
    ];
    const limit = parseInt(this.parent.passage.books[book_id].parsed[0].substring(0, 1), 10);
    for (let i = 1; i < limit; i++) {
      const range_regexp = i === limit - 1 ? this.parent.regexps.range_and : this.parent.regexps.range_only;
      const match_regexp = new RegExp(String.raw`${this.parent.regexps.pre_number_book.source}(${cases[i - 1].source}\s*${range_regexp.source}\s*)\x1f${book_id}\x1f`, "iu");
      const prev = s.match(match_regexp);
      if (prev) {
        return this.add_book_range_object(passage, prev, i);
      }
    }
    return false;
  }
  // Create a synthetic object that can be parsed to show the correct result.
  add_book_range_object(passage, prev, start_book_number) {
    const length = prev[1].length;
    const prev_index = prev.index ?? 0;
    const original_book = passage.value[0];
    passage.value[0] = {
      type: "b_range_pre",
      value: [
        {
          type: "b_pre",
          value: start_book_number.toString(),
          indices: [prev_index, prev_index + length]
        },
        original_book
      ],
      indices: [0, original_book.indices[1] + length]
    };
    this.add_offset_to_indices(original_book.indices, length);
    if (passage.start_index != null) {
      passage.start_index -= length;
    }
    passage.match = prev[1] + passage.match;
    if (!Array.isArray(passage.value)) {
      return passage;
    }
    for (let i = 1; i < passage.value.length; i++) {
      const entity = passage.value[i];
      const value = entity.value;
      if (!value) {
        continue;
      }
      const first_value = Array.isArray(value) ? value[0] : null;
      if (first_value != null && !Array.isArray(first_value) && first_value.indices != null) {
        this.add_offset_to_indices(first_value.indices, length);
      }
      if (entity.indices != null) {
        this.add_offset_to_indices(entity.indices, length);
      }
    }
    return passage;
  }
  add_offset_to_indices(indices, value_to_add) {
    indices[0] += value_to_add;
    indices[1] += value_to_add;
  }
};
var bcv_options = class {
  constructor(parent) {
    this.consecutive_combination_strategy = "combine";
    this.osis_compaction_strategy = "b";
    this.book_sequence_strategy = "ignore";
    this.invalid_sequence_strategy = "ignore";
    this.sequence_combination_strategy = "combine";
    this.invalid_passage_strategy = "ignore";
    this.non_latin_digits_strategy = "ignore";
    this.passage_existence_strategy = "bcv";
    this.book_alone_strategy = "ignore";
    this.book_range_strategy = "ignore";
    this.captive_end_digits_strategy = "delete";
    this.ps151_strategy = "c";
    this.zero_chapter_strategy = "error";
    this.zero_verse_strategy = "error";
    this.single_chapter_1_strategy = "chapter";
    this.end_range_digits_strategy = "verse";
    this.warn_level = "none";
    this.#testaments = "on";
    this.#case_sensitive = "none";
    this.#grammar = {
      // No leading space. This content is returned as-is with an `osis_compaction_strategy` that includes a `p`.
      ab: /^[a-e](?!\p{L})/iu,
      and: /^&/,
      c_explicit: /^[\s*]*(?:chapters?|cha?pts?\.?|chaps?\.?|ch[aps]?\.?)[\s*]*/i,
      c_sep_eu: /^\x1f\x1f\x1f/,
      c_sep_us: /^\x1f\x1f\x1f/,
      cv_sep_weak: /^(?:[\s*]*["'][\s*]*|[\s*])+/,
      cv_sep_eu: /^[\s*]*,+[\s*]*/,
      cv_sep_us: /^[\s*]*(?::+|\.(?!\s*\.\s*\.))[\s*]*/i,
      ff: /^\x1f\x1f\x1f/,
      in_book_of: /^\x1f\x1f\x1f/,
      next: /^\x1f\x1f\x1f/,
      ordinal: /^\x1f\x1f\x1f/,
      range: /^[\s*]*[\-\u2013\u2014][\s*]*/,
      sequence_eu: /^(?:[;/:&\-\u2013\u2014~\s*]|\.(?!\s*\.\s*\.))+/,
      sequence_us: /^(?:[,;/:&\-\u2013\u2014~\s*]|\.(?!\s*\.\s*\.))+/,
      space: /^[\s*]+/,
      title: /^[\s*]*title[\s*]*/i,
      v_explicit: /^[\s*]*(?:verses?|ver\.?|vss?\.?|vv?\.?)[\s*]*(?!\p{L})/iu,
      // Don't set these directly; we overwrite them with the `us` or `eu` equivalents based on the `punctuation_strategy` option.
      c_sep: /^\x1f\x1f\x1f/,
      cv_sep: /^\x1f\x1f\x1f/,
      sequence: /^\x1f\x1f\x1f/
    };
    this.#punctuation_strategy = "us";
    this.#psalm_title_strategy = 1;
    this.parent = parent;
    this.#grammar.cv_sep = this.#grammar.cv_sep_us;
    this.#grammar.sequence = this.#grammar.sequence_us;
  }
  #testaments;
  get testaments() {
    return this.#testaments;
  }
  set testaments(filter) {
    if (filter === this.#testaments) {
      return;
    }
    const filters = filter.split("");
    let out = "";
    if (filters[0] === "o") {
      filters.shift();
      out += "o";
    }
    if (filters.length > 0 && filters[0] === "n") {
      filters.shift();
      out += "n";
    }
    if (filters.length > 0 && filters[0] === "a") {
      out += "a";
    }
    if ((out !== filter || filter.length === 0) && this.warn_level === "warn") {
      console.warn(`testaments should be some combination of "o", "n", and "a" (in that order), not: "${filter}". Using "${out.length > 0 ? out : this.#testaments}" instead.`);
    }
    if (out.length > 0 && out !== this.#testaments) {
      const new_apocrypha = out.indexOf("a") >= 0;
      const old_apocrypha = this.#testaments.indexOf("a") >= 0;
      this.#testaments = out;
      if (new_apocrypha !== old_apocrypha) {
        this.set_apocrypha(new_apocrypha);
      } else {
        this.parent.regexps_manager.filter_books(this.#testaments, this.case_sensitive);
      }
    }
  }
  // Whether to use books and abbreviations from the Apocrypha. This function makes sure books from the Apocrypha are available as options and adjusts the Psalms to include Psalm 151. It takes a boolean argument: `true` to include the Apocrypha and `false` to not. Defaults to `false`.
  set_apocrypha(include_apocrypha) {
    this.parent.regexps_manager.filter_books(this.#testaments, this.case_sensitive);
    const default_ps_chapters = this.parent.translations.systems.default.chapters?.["Ps"];
    if (default_ps_chapters == null) {
      return;
    }
    for (const translation of Object.keys(this.parent.translations.systems)) {
      this.parent.translations.systems[translation].chapters ??= {};
      this.parent.translations.systems[translation].chapters["Ps"] ??= [...default_ps_chapters];
      if (include_apocrypha === true) {
        this.parent.translations.systems[translation].chapters["Ps"][150] = this.parent.translations.systems[translation].chapters["Ps151"]?.[0] ?? this.parent.translations.systems.current.chapters["Ps151"][0];
      } else if (this.parent.translations.systems[translation].chapters?.["Ps"].length === 151) {
        this.parent.translations.systems[translation].chapters["Ps"].pop();
      }
    }
  }
  get versification_system() {
    return this.parent.translations.current_system;
  }
  // Use an alternate versification system. Takes a string argument; the built-in options are: `default` to use ESV-style versification and `vulgate` to use the Vulgate (Greek) Psalm numbering. English offers several other versification systems; see the Readme for details.
  set versification_system(system) {
    const alias_system = this.parent.translations.aliases[system]?.system;
    if (alias_system) {
      system = alias_system;
    }
    if (!this.parent.translations.systems[system]) {
      if (this.warn_level === "warn") {
        console.warn(`Unknown versification system ("${system}"). Using default instead.`);
      }
      system = "default";
    }
    if (system === this.parent.translations.current_system) {
      return;
    }
    if (this.parent.translations.current_system !== "default") {
      this.parent.translations.systems.current = structuredClone(this.parent.translations.systems.default);
    }
    this.parent.translations.current_system = system;
    if (system === "default") {
      return;
    }
    if (this.parent.translations.systems[system].order) {
      this.parent.translations.systems.current.order = { ...this.parent.translations.systems[system].order };
    }
    if (this.parent.translations.systems[system].chapters) {
      this.parent.translations.systems.current.chapters = { ...structuredClone(this.parent.translations.systems.default.chapters), ...structuredClone(this.parent.translations.systems[system].chapters) };
    }
    if (this.#testaments.includes("a")) {
      this.set_apocrypha(true);
    }
  }
  #case_sensitive;
  get case_sensitive() {
    return this.#case_sensitive;
  }
  // Whether to treat books as case-sensitive. Valid values are `none` and `books`.
  set case_sensitive(arg) {
    if (arg === this.#case_sensitive || arg !== "none" && arg !== "books" && arg !== "translations" && arg !== "books,translations") {
      return;
    }
    this.#case_sensitive = arg;
    this.parent.regexps_manager.filter_books(this.testaments, arg);
    this.parent.translations_manager.apply_case_sensitive(arg);
  }
  #grammar;
  get grammar() {
    return this.#grammar;
  }
  // Merges existing grammar options with new ones.
  set grammar(arg) {
    this.#grammar = { ...this.#grammar, ...arg };
    this.punctuation_strategy = this.punctuation_strategy;
  }
  #punctuation_strategy;
  get punctuation_strategy() {
    return this.#punctuation_strategy;
  }
  set punctuation_strategy(arg) {
    if (arg !== "us" && arg !== "eu") {
      if (this.warn_level === "warn") {
        console.warn(`punctuation_strategy should be set to "us" or "eu", not: ${arg}`);
      }
      return;
    }
    this.#punctuation_strategy = arg;
    const c_sep_key = `c_sep_${arg}`;
    const cv_sep_key = `cv_sep_${arg}`;
    const sequence_key = `sequence_${arg}`;
    this.#grammar.c_sep = this.#grammar[c_sep_key];
    this.#grammar.cv_sep = this.#grammar[cv_sep_key];
    this.#grammar.sequence = this.#grammar[sequence_key];
  }
  #psalm_title_strategy;
  get psalm_title_strategy() {
    return this.#psalm_title_strategy;
  }
  // The value becomes a verse number, so it has to be an actual integer. Accept the string forms too, since options often come from JSON or query strings.
  set psalm_title_strategy(arg) {
    const value = String(arg);
    if (value !== "0" && value !== "1") {
      if (this.warn_level === "warn") {
        console.warn(`psalm_title_strategy should be set to 0 or 1, not: ${arg}`);
      }
      return;
    }
    this.#psalm_title_strategy = value === "0" ? 0 : 1;
  }
};
var bcv_validators = class {
  constructor(options, translations2) {
    this.options = options;
    this.translations = translations2;
  }
  // Given a start and optional end bcv object, validate that the verse exists and is valid. It returns a `true` value for `valid` if any of the translations is valid.
  validate_ref(translations2, start, end = null) {
    if (!translations2 || translations2.length === 0 || !Array.isArray(translations2)) {
      translations2 = [{
        osis: "",
        translation: "current",
        system: "current"
      }];
    }
    let valid = false;
    const messages = {};
    for (const translation of translations2) {
      if (!translation.system) {
        messages.translation_invalid ??= [];
        messages.translation_invalid.push(translation);
        continue;
      }
      if (!Object.prototype.hasOwnProperty.call(this.translations.systems, translation.system)) {
        translation.system = "current";
        messages.translation_unknown ??= [];
        messages.translation_unknown.push(translation);
      }
      let [temp_valid] = this.validate_start_ref(translation.system, start, messages);
      if (end) {
        [temp_valid] = this.validate_end_ref(translation.system, start, end, temp_valid, messages);
      }
      if (temp_valid === true) {
        valid = true;
      }
    }
    return { valid, messages };
  }
  // The end ref pretty much just has to be after the start ref; beyond the book, we don't require the chapter or verse to exist. This approach is useful when people get end verses wrong.
  validate_end_ref(system, start, end, valid, messages) {
    const order = this.translations.systems[system]?.order || this.translations.systems.current.order;
    if (end.c === 0) {
      messages.end_chapter_is_zero = 1;
      if (this.options.zero_chapter_strategy === "error") {
        valid = false;
      } else {
        end.c = 1;
      }
    }
    if (end.v === 0 && !this.is_psalm_title(end)) {
      messages.end_verse_is_zero = 1;
      if (this.options.zero_verse_strategy === "error") {
        valid = false;
      } else if (this.options.zero_verse_strategy === "upgrade") {
        end.v = 1;
      }
    }
    if (end.b && order[end.b] != null) {
      valid = this.validate_known_end_book(system, order, start, end, valid, messages);
    } else {
      valid = false;
      messages.end_book_not_exist = true;
    }
    return [valid, messages];
  }
  // Validate when the end book is known to exist. This function makes `validate_end_ref` easier to follow.
  validate_known_end_book(system, order, start, end, valid, messages) {
    const chapter_array = this.translations.systems[system]?.chapters?.[end.b] || this.translations.systems.current.chapters[end.b];
    if (end.c == null && chapter_array.length === 1) {
      end.c = 1;
    }
    if (order[start.b] != null && order[start.b] > order[end.b]) {
      if (this.options.passage_existence_strategy.indexOf("b") >= 0) {
        valid = false;
      }
      messages.end_book_before_start = true;
    }
    if (start.b === end.b && end.c != null) {
      start.c ??= 1;
      if (start.c > end.c) {
        valid = false;
        messages.end_chapter_before_start = true;
      } else if (start.c === end.c && end.v != null) {
        start.v ??= 1;
        if (start.v > end.v) {
          valid = false;
          messages.end_verse_before_start = true;
        }
      }
    }
    if (end.c != null && chapter_array[end.c - 1] == null) {
      if (chapter_array.length === 1) {
        messages.end_chapter_not_exist_in_single_chapter_book = 1;
      } else if (end.c > 0 && this.options.passage_existence_strategy.indexOf("c") >= 0) {
        messages.end_chapter_not_exist = chapter_array.length;
      }
    }
    if (end.v != null) {
      end.c ??= chapter_array.length;
      if (end.v > chapter_array[end.c - 1] && this.options.passage_existence_strategy.indexOf("v") >= 0) {
        messages.end_verse_not_exist = chapter_array[end.c - 1];
      }
    }
    return valid;
  }
  // When Psalm titles are verse 0, Psalm verse 0 is the title--a real verse, so `zero_verse_strategy` doesn't apply to it.
  is_psalm_title(ref) {
    return ref.b === "Ps" && ref.v === 0 && this.options.psalm_title_strategy === 0;
  }
  // Validate and apply options when we know the start book is valid. This function makes `validate_start_ref` easier to follow.
  validate_known_start_book(system, start, messages) {
    let valid = true;
    start.c ??= 1;
    const chapter_array = this.translations.systems[system]?.chapters?.[start.b] || this.translations.systems.current.chapters[start.b];
    if (start.c === 0) {
      messages.start_chapter_is_zero = 1;
      if (this.options.zero_chapter_strategy === "error") {
        valid = false;
      } else {
        start.c = 1;
      }
    }
    if (start.v === 0 && !this.is_psalm_title(start)) {
      messages.start_verse_is_zero = 1;
      if (this.options.zero_verse_strategy === "error") {
        valid = false;
      } else if (this.options.zero_verse_strategy === "upgrade") {
        start.v = 1;
      }
    }
    if (start.c > 0 && chapter_array[start.c - 1] != null) {
      if (start.v != null) {
        if (start.v > chapter_array[start.c - 1] && this.options.passage_existence_strategy.indexOf("v") >= 0) {
          valid = false;
          messages.start_verse_not_exist = chapter_array[start.c - 1];
        }
      } else if (start.c === 1 && chapter_array.length === 1) {
        if (this.options.single_chapter_1_strategy === "verse") {
          messages.start_verse_1 = 1;
        } else {
          messages.start_chapter_1 = 1;
        }
      }
    } else {
      const chapter_array_length = chapter_array.length;
      if (start.c !== 1 && chapter_array_length === 1) {
        valid = false;
        messages.start_chapter_not_exist_in_single_chapter_book = 1;
      } else if (start.c > 0 && this.options.passage_existence_strategy.indexOf("c") >= 0) {
        valid = false;
        messages.start_chapter_not_exist = chapter_array_length;
      }
    }
    return valid;
  }
  // Make sure that the start ref exists in the given translation.
  validate_start_ref(system, start, messages) {
    let valid = true;
    const order = this.translations.systems[system]?.order || this.translations.systems.current.order;
    if (!start.b) {
      valid = false;
      messages.start_book_not_defined = true;
    } else if (order[start.b] != null) {
      valid = this.validate_known_start_book(system, start, messages);
    } else {
      if (this.options.passage_existence_strategy.indexOf("b") >= 0) {
        valid = false;
      }
      messages.start_book_not_exist = true;
    }
    return [valid, messages];
  }
};
var bcv_passage = class {
  constructor(options, translations2) {
    this.books = [];
    this.indices = [];
    this.options = options;
    this.translations = translations2;
    this.validators = new bcv_validators(options, translations2);
  }
  // ## Public
  // Loop through the parsed passages.
  handle_array(passages, accum = [], context = {}) {
    for (const passage of passages) {
      if (passage == null) {
        continue;
      }
      [accum, context] = this.handle_obj(passage, accum, context);
    }
    return [accum, context];
  }
  handle_obj(passage, accum, context) {
    const type = passage.type;
    const handler = this[type];
    if (typeof handler === "function") {
      return handler.call(this, passage, accum, context);
    }
    return [accum, context];
  }
  // ## Types Returned from the Peggy Grammar
  // These functions correspond to `type` attributes returned from the grammar. They're designed to be called multiple times if necessary.
  // Handle a book on its own ("Gen").
  b(passage, accum, context) {
    passage.start_context = structuredClone(context);
    passage.passages = [];
    const alternates = [];
    for (const b of this.books[passage.value].parsed) {
      const valid = this.validate_ref(passage.start_context.translations, { b });
      const obj = {
        start: { b },
        end: { b },
        valid
      };
      if (passage.passages.length === 0 && valid.valid) {
        passage.passages.push(obj);
      } else {
        alternates.push(obj);
      }
    }
    this.normalize_passage_and_alternates(passage, alternates);
    accum.push(passage);
    context = { b: passage.passages[0].start.b };
    if (passage.start_context.translations) {
      context.translations = structuredClone(passage.start_context.translations);
    }
    return [accum, context];
  }
  // Handle book-only ranges ("Gen-Exod").
  b_range(passage, accum, context) {
    return this.range(passage, accum, context);
  }
  // Handle book-only ranges like "1-2 Samuel". It doesn't support multiple ambiguous ranges (like "1-2C"), which it probably shouldn't, anyway.
  b_range_pre(passage, accum, context) {
    passage.start_context = structuredClone(context);
    passage.passages = [];
    const book = this.pluck("b", passage.value);
    let end;
    [[end], context] = this.b(book, [], context);
    passage.absolute_indices ??= this.get_absolute_indices(passage.indices);
    passage.passages = [{
      start: {
        b: passage.value[0].value + end.passages[0].start.b.substring(1),
        type: "b"
      },
      end: end.passages[0].end,
      valid: end.passages[0].valid
    }];
    if (passage.start_context.translations) {
      passage.passages[0].translations = structuredClone(passage.start_context.translations);
    }
    accum.push(passage);
    return [accum, context];
  }
  // Handle ranges with a book as the start of the range ("Gen-Exod 2").
  b_range_start(passage, accum, context) {
    return this.range(passage, accum, context);
  }
  // The base (root) object in the grammar controls the base indices.
  base(passage, accum, context) {
    this.indices = this.calculate_indices(passage.match, passage.start_index);
    return this.handle_array(passage.value, accum, context);
  }
  // Handle book-chapter ("Gen 1").
  bc(passage, accum, context) {
    passage.start_context = structuredClone(context);
    passage.passages = [];
    this.reset_context(context, ["b", "c", "v"]);
    const chapter_integer = this.pluck_integer("c", passage.value);
    const c = chapter_integer.value;
    const partial = this.get_partial_verse(chapter_integer);
    let adjust_end_index_by = 0;
    const alternates = [];
    for (const b of this.books[this.pluck("b", passage.value).value].parsed) {
      let context_key = "c";
      const valid = this.validate_ref(passage.start_context.translations, { b, c });
      const obj = {
        start: { b },
        end: { b },
        valid
      };
      if (valid.messages?.start_chapter_not_exist_in_single_chapter_book || valid.messages?.start_verse_1 || partial != null && valid.messages?.start_chapter_1) {
        obj.valid = this.validate_ref(passage.start_context.translations, { b, v: c });
        if (valid.messages?.start_chapter_not_exist_in_single_chapter_book) {
          obj.valid.messages ??= {};
          obj.valid.messages.start_chapter_not_exist_in_single_chapter_book = 1;
        }
        obj.start.c = 1;
        obj.end.c = 1;
        context_key = "v";
      }
      obj.start[context_key] = c;
      [obj.start.c, obj.start.v] = this.fix_start_zeroes(obj.valid, obj.start.c, obj.start.v);
      if (obj.start.v == null) {
        delete obj.start.v;
      }
      obj.end[context_key] = obj.start[context_key];
      if (partial != null) {
        const key = context_key === "v" ? "p" : "p_if_verse";
        obj.start[key] = partial;
        obj.end[key] = partial;
      }
      if (passage.passages.length === 0 && obj.valid.valid) {
        if (context_key === "c" && partial != null) {
          adjust_end_index_by = partial.length * -1;
        }
        passage.passages.push(obj);
      } else {
        alternates.push(obj);
      }
    }
    this.normalize_passage_and_alternates(passage, alternates, adjust_end_index_by);
    this.set_context_from_object(context, ["b", "c", "v"], passage.passages[0].start);
    accum.push(passage);
    return [accum, context];
  }
  // Handle "Ps 3 title".
  bc_title(passage, accum, context) {
    passage.start_context = structuredClone(context);
    const bc_pluck = this.pluck("bc", passage.value);
    let bc;
    [[bc], context] = this.bc(bc_pluck, [], context);
    if (bc.passages[0].start.b.substring(0, 2) !== "Ps" && bc.passages[0].alternates) {
      for (const alternate of bc.passages[0].alternates) {
        if (alternate.start.b.substring(0, 2) === "Ps") {
          bc.passages[0] = structuredClone(alternate);
          break;
        }
      }
    }
    if (bc.passages[0].start.b.substring(0, 2) !== "Ps") {
      accum.push(bc);
      return [accum, context];
    }
    this.books[this.pluck("b", bc.value).value].parsed = ["Ps"];
    let title = this.pluck("title", passage.value);
    if (!title) {
      title = this.pluck_integer("v", passage.value);
    }
    passage.value[1] = {
      type: "v",
      // Let us discover later that this was originally a `title`.
      original_type: "title",
      value: [{ type: "integer", value: this.options.psalm_title_strategy, indices: title.indices }],
      indices: title.indices
    };
    passage.type = "bcv";
    return this.bcv(passage, accum, passage.start_context);
  }
  // Handle book chapter:verse ("Gen 1:1").
  bcv(passage, accum, context) {
    passage.start_context = structuredClone(context);
    passage.passages = [];
    this.reset_context(context, ["b", "c", "v"]);
    const bc = this.pluck("bc", passage.value);
    let c = this.pluck_integer("c", bc.value).value;
    const verse_integer = this.pluck_integer("v", passage.value);
    let v = verse_integer.value;
    const partial = this.get_partial_verse(verse_integer);
    const alternates = [];
    for (const b of this.books[this.pluck("b", bc.value).value].parsed) {
      const valid = this.validate_ref(passage.start_context.translations, { b, c, v });
      [c, v] = this.fix_start_zeroes(valid, c, v);
      const obj = {
        start: { b, c, v },
        end: { b, c, v },
        valid
      };
      if (partial != null) {
        obj.start.p = partial;
        obj.end.p = partial;
      }
      if (passage.passages.length === 0 && valid.valid) {
        passage.passages.push(obj);
      } else {
        alternates.push(obj);
      }
    }
    this.normalize_passage_and_alternates(passage, alternates);
    this.set_context_from_object(context, ["b", "c", "v"], passage.passages[0].start);
    accum.push(passage);
    return [accum, context];
  }
  // Handle "Philemon verse 6." This is unusual.
  bv(passage, accum, context) {
    passage.start_context = structuredClone(context);
    const [b, v] = passage.value;
    let bcv = {
      indices: passage.indices,
      value: [
        {
          type: "bc",
          value: [b, { type: "c", value: [{ type: "integer", value: 1 }] }]
        },
        v
      ]
    };
    [[bcv], context] = this.bcv(bcv, [], context);
    passage.passages = bcv.passages;
    passage.absolute_indices ??= this.get_absolute_indices(passage.indices);
    accum.push(passage);
    return [accum, context];
  }
  // Handle a chapter.
  c(passage, accum, context) {
    passage.start_context = structuredClone(context);
    const chapter_integer = passage.type === "integer" ? passage : this.pluck("integer", passage.value);
    let c = chapter_integer.value;
    const partial = this.get_partial_verse(chapter_integer);
    const valid = this.validate_ref(passage.start_context.translations, { b: context.b, c });
    if (!valid.valid && valid.messages?.start_chapter_not_exist_in_single_chapter_book) {
      return this.v(passage, accum, context);
    }
    [c] = this.fix_start_zeroes(valid, c);
    passage.passages = [{
      start: { b: context.b, c },
      end: { b: context.b, c },
      valid
    }];
    if (passage.start_context.translations) {
      passage.passages[0].translations = passage.start_context.translations;
    }
    if (partial != null) {
      passage.passages[0].start.p_if_verse = partial;
      passage.passages[0].end.p_if_verse = partial;
    }
    accum.push(passage);
    context.c = c;
    this.reset_context(context, ["v"]);
    if (passage.absolute_indices == null) {
      passage.absolute_indices = this.get_absolute_indices(passage.indices);
    }
    return [accum, context];
  }
  // Handle "23rd Psalm" by recasting it as a `bc`.
  c_psalm(passage, accum, context) {
    passage.type = "bc";
    const book_index = passage.value;
    const c = parseInt(this.books[book_index].value.match(/^\d+/)[0], 10);
    passage.value = [
      {
        type: "b",
        value: book_index,
        indices: passage.indices
      },
      {
        type: "c",
        value: [{ type: "integer", value: c, indices: passage.indices }],
        indices: passage.indices
      }
    ];
    return this.bc(passage, accum, context);
  }
  // Handle "Ps 3, ch 4:title"
  c_title(passage, accum, context) {
    passage.start_context = structuredClone(context);
    if (context.b !== "Ps") {
      return this.c(passage.value[0], accum, context);
    }
    const title = this.pluck("title", passage.value);
    passage.value[1] = {
      type: "v",
      // Preserve the title type in case we want it later.
      original_type: "title",
      value: [{ type: "integer", value: this.options.psalm_title_strategy, indices: title.indices }],
      indices: title.indices
    };
    passage.type = "cv";
    return this.cv(passage, accum, passage.start_context);
  }
  // Handle "Chapters 1-2 from Daniel".
  cb_range(passage, accum, context) {
    passage.type = "range";
    const [b, start_c, end_c] = passage.value;
    passage.value = [{ type: "bc", value: [b, start_c], indices: passage.indices }, end_c];
    end_c.indices[1] = passage.indices[1];
    return this.range(passage, accum, context);
  }
  // Use an object to establish context for later objects but don't otherwise use it.
  context(passage, accum, context) {
    passage.start_context = structuredClone(context);
    passage.passages = [];
    context = Object.assign(context, this.books[passage.value].context);
    accum.push(passage);
    return [accum, context];
  }
  // Handle a chapter:verse.
  cv(passage, accum, context) {
    passage.start_context = structuredClone(context);
    let c = this.pluck_integer("c", passage.value).value;
    const verse_integer = this.pluck_integer("v", passage.value);
    let v = verse_integer.value;
    const partial = this.get_partial_verse(verse_integer);
    const valid = this.validate_ref(passage.start_context.translations, { b: context.b, c, v });
    [c, v] = this.fix_start_zeroes(valid, c, v);
    passage.passages = [{
      start: { b: context.b, c, v },
      end: { b: context.b, c, v },
      valid
    }];
    if (partial != null) {
      passage.passages[0].start.p = partial;
      passage.passages[0].end.p = partial;
    }
    if (passage.start_context.translations) {
      passage.passages[0].translations = passage.start_context.translations;
    }
    passage.absolute_indices ??= this.get_absolute_indices(passage.indices);
    context.c = c;
    context.v = v;
    accum.push(passage);
    return [accum, context];
  }
  // Handle "23rd Psalm verse 1" by recasting it as a `bcv`.
  cv_psalm(passage, accum, context) {
    passage.start_context = structuredClone(context);
    passage.type = "bcv";
    const [c_psalm, v] = passage.value;
    const [[bc]] = this.c_psalm(c_psalm, [], passage.start_context);
    passage.value = [bc, v];
    return this.bcv(passage, accum, context);
  }
  // Handle "and following" (e.g., "Matt 1:1ff") by assuming it means to continue to the end of the current context (end of chapter if a verse is given, end of book if a chapter is given).
  ff(passage, accum, context) {
    passage.start_context = structuredClone(context);
    passage.value.push({
      type: "integer",
      indices: structuredClone(passage.indices),
      value: 999
    });
    [[passage], context] = this.range(passage, [], passage.start_context);
    passage.value[0].indices = passage.value[1].indices;
    passage.value[0].absolute_indices = passage.value[1].absolute_indices;
    passage.value.pop();
    for (const key of ["end_verse_not_exist", "end_chapter_not_exist"]) {
      delete passage.passages[0].valid.messages[key];
    }
    accum.push(passage);
    return [accum, context];
  }
  // Pass the integer off to whichever handler is relevant.
  integer(passage, accum, context) {
    if (context.v == null) {
      return this.c(passage, accum, context);
    }
    return this.v(passage, accum, context);
  }
  // Handle "Ps 3-4:title" or "Acts 2:22-27. Title"
  integer_title(passage, accum, context) {
    passage.start_context = structuredClone(context);
    if (context.b !== "Ps") {
      return this.integer(passage.value[0], accum, context);
    }
    passage.value[0] = {
      type: "c",
      value: [passage.value[0]],
      indices: structuredClone(passage.value[0].indices)
    };
    passage.value[1].type = "v";
    passage.value[1].original_type = "title";
    passage.value[1].value = [{
      type: "integer",
      value: this.options.psalm_title_strategy,
      indices: structuredClone(passage.value[1].indices)
    }];
    passage.type = "cv";
    return this.cv(passage, accum, passage.start_context);
  }
  // Handle "next verse" (e.g., in Polish, "Matt 1:1n" should be treated as "Matt 1:1-2"). It crosses chapter boundaries but not book boundaries. When given a whole chapter, it assumes the next chapter (again, not crossing book boundaries). The logic here is similar to that of `this.ff`.
  next_v(passage, accum, context) {
    passage.start_context = structuredClone(context);
    const prev_integer = this.pluck_last_recursively("integer", passage.value) ?? { value: 1 };
    passage.value.push({
      type: "integer",
      indices: passage.indices,
      value: prev_integer.value + 1
    });
    let psg;
    [[psg], context] = this.range(passage, [], passage.start_context);
    if (psg.passages[0].valid.messages.end_verse_not_exist && !psg.passages[0].valid.messages.start_verse_not_exist && !psg.passages[0].valid.messages.start_chapter_not_exist && context.c != null) {
      passage.value.pop();
      passage.value.push({
        type: "cv",
        indices: passage.indices,
        value: [
          {
            type: "c",
            value: [{
              type: "integer",
              value: context.c + 1,
              indices: passage.indices
            }],
            indices: passage.indices
          },
          {
            type: "v",
            value: [{
              type: "integer",
              value: 1,
              indices: passage.indices
            }],
            indices: passage.indices
          }
        ]
      });
      [[psg], context] = this.range(passage, [], passage.start_context);
    }
    psg.value[0].indices = psg.value[1].indices;
    psg.value[0].absolute_indices = psg.value[1].absolute_indices;
    psg.value.pop();
    for (const key of ["end_verse_not_exist", "end_chapter_not_exist"]) {
      delete passage.passages[0].valid.messages[key];
    }
    accum.push(psg);
    return [accum, context];
  }
  // Handle a sequence of references. This is the only function that can return more than one object in the `passage.passages` array.
  sequence(passage, accum, context) {
    passage.start_context = structuredClone(context);
    passage.passages = [];
    for (const obj of passage.value) {
      let psg;
      if (typeof obj[0].explicit_context === "string" && obj[0].explicit_context === "c") {
        delete context.v;
      }
      [[psg], context] = this.handle_array(obj, [], context);
      for (const sub_psg of psg.passages) {
        sub_psg.type ??= psg.type;
        sub_psg.absolute_indices ??= psg.absolute_indices;
        if (psg.start_context.translations) {
          sub_psg.translations = psg.start_context.translations;
        }
        sub_psg.enclosed_absolute_indices = psg.type === "sequence_post_enclosed" ? [...psg.absolute_indices] : [-1, -1];
        passage.passages.push(sub_psg);
      }
    }
    if (!passage.absolute_indices) {
      if (passage.passages.length > 0 && passage.type === "sequence") {
        passage.absolute_indices = [
          passage.passages[0].absolute_indices[0],
          passage.passages[passage.passages.length - 1].absolute_indices[1]
        ];
      } else {
        passage.absolute_indices = this.get_absolute_indices(passage.indices);
      }
    }
    accum.push(passage);
    return [accum, context];
  }
  // Handle a sequence like "Ps 119 (118)," with parentheses. We want to include the closing parenthesis in the indices if `sequence_combination_strategy` is `combine` or if there's a consecutive.
  sequence_post_enclosed(passage, accum, context) {
    return this.sequence(passage, accum, context);
  }
  // Handle a verse, either as part of a sequence or because someone explicitly wrote "verse".
  v(passage, accum, context) {
    passage.start_context = structuredClone(context);
    const verse_integer = passage.type === "integer" ? passage : this.pluck("integer", passage.value);
    let v = verse_integer.value;
    const partial = this.get_partial_verse(verse_integer);
    const c = context.c != null ? context.c : 1;
    const valid = this.validate_ref(passage.start_context.translations, { b: context.b, c, v });
    const [, fixed_v] = this.fix_start_zeroes(valid, 0, v);
    passage.passages = [{
      start: { b: context.b, c, v: fixed_v },
      end: { b: context.b, c, v: fixed_v },
      valid
    }];
    if (passage.start_context.translations) {
      passage.passages[0].translations = structuredClone(passage.start_context.translations);
    }
    if (partial != null) {
      passage.passages[0].start.p = partial;
      passage.passages[0].end.p = partial;
    }
    passage.absolute_indices ??= this.get_absolute_indices(passage.indices);
    accum.push(passage);
    context.v = fixed_v;
    return [accum, context];
  }
  // ## Ranges
  // Handle any type of start and end range. It doesn't directly return multiple passages, but if there's an error parsing the range, we may convert it into a sequence.
  range(passage, accum, context) {
    passage.start_context = structuredClone(context);
    let [start, end] = passage.value;
    [[start], context] = this.handle_obj(start, [], context);
    if (end.type === "v" && this.options.end_range_digits_strategy === "verse" && (start.type === "bc" && !start.passages?.[0]?.valid?.messages?.start_chapter_not_exist_in_single_chapter_book || start.type === "c")) {
      passage.value[0] = start;
      return this.range_change_integer_end(passage, accum);
    }
    [[end], context] = this.handle_obj(end, [], context);
    passage.value = [start, end];
    passage.indices = [start.indices[0], end.indices[1]];
    delete passage.absolute_indices;
    const start_passage = start.passages[0];
    const end_passage = end.passages[0];
    const start_obj = {
      b: start_passage.start.b,
      c: start_passage.start.c,
      v: start_passage.start.v,
      type: start.type
    };
    if (start_passage.start.p != null) {
      start_obj.p = start_passage.start.p;
    }
    if (start_passage.start.p_if_verse != null) {
      start_obj.p_if_verse = start_passage.start.p_if_verse;
    }
    const end_obj = {
      b: end_passage.end.b,
      c: end_passage.end.c,
      v: end_passage.end.v,
      type: end.type
    };
    if (end_passage.end.p != null) {
      end_obj.p = end_passage.end.p;
    }
    if (end_passage.end.p_if_verse != null) {
      end_obj.p_if_verse = end_passage.end.p_if_verse;
    }
    if (end_passage.valid.messages.start_chapter_is_zero) {
      end_obj.c = 0;
    }
    if (end_passage.valid.messages.start_verse_is_zero) {
      end_obj.v = 0;
    }
    const valid = this.validate_ref(passage.start_context.translations, start_obj, end_obj);
    if (valid.valid) {
      const [return_now, return_value] = this.range_handle_valid(valid, passage, start, start_obj, end, end_obj, accum);
      if (return_now) {
        if (return_value != null) {
          return return_value;
        }
        return [accum, context];
      }
    } else {
      return this.range_handle_invalid(valid, passage, start, start_obj, end, end_obj, accum);
    }
    passage.absolute_indices ??= this.get_absolute_indices(passage.indices);
    passage.passages = [{
      start: start_obj,
      end: end_obj,
      valid
    }];
    if (passage.start_context.translations) {
      passage.passages[0].translations = structuredClone(passage.start_context.translations);
    }
    if (start_obj.type === "b") {
      passage.type = end_obj.type === "b" ? "b_range" : "b_range_start";
    } else if (end_obj.type === "b") {
      passage.type = "range_end_b";
    }
    accum.push(passage);
    return [accum, context];
  }
  // For Ps 122-23, treat the 23 as 123.
  range_change_end(passage, accum, new_end) {
    const [start, end] = passage.value;
    if (end.type === "integer") {
      end.value = new_end;
    } else if (end.type === "v") {
      const new_obj = this.pluck("integer", end.value);
      new_obj.value = new_end;
    } else if (end.type === "cv") {
      const new_obj = this.pluck_integer("c", end.value);
      new_obj.value = new_end;
    }
    return this.handle_obj(passage, accum, passage.start_context);
  }
  // For "Jer 33-11", treat the "11" as a verse.
  range_change_integer_end(passage, accum) {
    const [start, end] = passage.value;
    passage.original_type ??= passage.type;
    passage.original_value ??= [start, end];
    passage.type = start.type === "bc" ? "bcv" : "cv";
    if (start.type === "integer") {
      passage.value[0] = {
        type: "c",
        value: [start],
        indices: start.indices
      };
    }
    if (end.type === "integer") {
      passage.value[1] = {
        type: "v",
        value: [end],
        indices: end.indices
      };
    }
    return this.handle_obj(passage, accum, passage.start_context);
  }
  // If a new end chapter/verse in a range may be necessary, calculate it.
  range_check_new_end(translations2, start_obj, end_obj, valid) {
    let new_end = 0;
    let type;
    if (valid.messages?.end_chapter_before_start) {
      type = "c";
    } else if (valid.messages?.end_verse_before_start) {
      type = "v";
    } else {
      return new_end;
    }
    new_end = this.range_get_new_end_value(start_obj, end_obj, valid, type);
    if (new_end > 0) {
      const obj_to_validate = {
        b: end_obj.b,
        c: end_obj.c,
        v: end_obj.v
      };
      obj_to_validate[type] = new_end;
      if (!this.validate_ref(translations2, obj_to_validate).valid) {
        new_end = 0;
      }
    }
    return new_end;
  }
  // Handle ranges with a book as the end of the range ("Gen 2-Exod"). It's not `b_range_end` because only objects that start with an explicit book name should start with `b`.
  range_end_b(passage, accum, context) {
    return this.range(passage, accum, context);
  }
  // If a sequence has an end chapter/verse that's before the start, check to see whether it can be salvaged: Gen 28-9 = Gen 28-29; Ps 101-24 = Ps 101-124. The `key` parameter is either `c` (for chapter) or `v` (for verse).
  range_get_new_end_value(start_obj, end_obj, valid, key) {
    let new_end = 0;
    if (key === "c" && valid.messages?.end_chapter_is_zero || key === "v" && valid.messages?.end_verse_is_zero) {
      return new_end;
    }
    const start_value = start_obj[key];
    const end_value = end_obj[key];
    if (start_value >= 10 && end_value < 10 && start_value - 10 * Math.floor(start_value / 10) < end_value) {
      new_end = end_value + 10 * Math.floor(start_value / 10);
    } else if (start_value >= 100 && end_value < 100 && start_value - 100 < end_value) {
      new_end = end_value + 100;
    }
    return new_end;
  }
  // The range doesn't look valid, but maybe we can fix it. If not, convert it to a sequence.
  range_handle_invalid(valid, passage, start, start_obj, end, end_obj, accum) {
    if (valid.valid === false && (valid.messages?.end_chapter_before_start || valid.messages?.end_verse_before_start) && (end.type === "integer" || end.type === "v") || valid.valid === false && valid.messages?.end_chapter_before_start && end.type === "cv") {
      const new_end = this.range_check_new_end(passage.start_context.translations, start_obj, end_obj, valid);
      if (new_end > 0) {
        return this.range_change_end(passage, accum, new_end);
      }
    }
    if (this.options.end_range_digits_strategy === "verse" && start_obj.v == null && end.type === "integer" && passage.type !== "ff" && passage.type !== "next_v") {
      const temp_value = end.value;
      const temp_valid = this.validate_ref(passage.start_context.translations, {
        b: start_obj.b,
        c: start_obj.c,
        v: temp_value
      });
      if (temp_valid.valid) {
        return this.range_change_integer_end(passage, accum);
      }
    }
    passage.original_type ??= passage.type;
    passage.type = "sequence";
    const sequence_passage = passage;
    sequence_passage.original_value = [start, end];
    sequence_passage.value = [[start], [end]];
    return this.sequence(sequence_passage, accum, structuredClone(passage.start_context));
  }
  // The range looks valid, but we should check for some special cases.
  range_handle_valid(valid, passage, start, start_obj, end, end_obj, accum) {
    if (valid.messages?.end_chapter_not_exist && this.options.end_range_digits_strategy === "verse" && !start_obj.v && end.type === "integer" && passage.type !== "ff" && passage.type !== "next_v" && this.options.passage_existence_strategy.indexOf("v") >= 0) {
      const temp_value = end.value;
      const temp_valid = this.validate_ref(passage.start_context.translations, {
        b: start_obj.b,
        c: start_obj.c,
        v: temp_value
      });
      if (temp_valid.valid) {
        return [true, this.range_change_integer_end(passage, accum)];
      }
    }
    this.range_validate(valid, start_obj, end_obj, passage);
    return [false, null];
  }
  // If the end object goes past the end of the book or chapter, snap it back to a verse that exists.
  range_validate(valid, start_obj, end_obj, passage) {
    if (valid.messages?.end_chapter_not_exist || valid.messages?.end_chapter_not_exist_in_single_chapter_book) {
      end_obj.c = valid.messages.end_chapter_not_exist ?? valid.messages.end_chapter_not_exist_in_single_chapter_book;
      if (end_obj.v != null) {
        end_obj.v = this.validate_ref(passage.start_context.translations, {
          b: end_obj.b,
          c: end_obj.c,
          v: 999
        }).messages.end_verse_not_exist;
        delete valid.messages.end_verse_is_zero;
      }
    } else if (valid.messages?.end_verse_not_exist) {
      end_obj.v = valid.messages.end_verse_not_exist;
      delete end_obj.p;
    }
    if (valid.messages?.end_verse_is_zero && this.options.zero_verse_strategy !== "allow") {
      end_obj.v = valid.messages.end_verse_is_zero;
    }
    if (valid.messages?.end_chapter_is_zero) {
      end_obj.c = valid.messages.end_chapter_is_zero;
    }
    [start_obj.c, start_obj.v] = this.fix_start_zeroes(valid, start_obj.c, start_obj.v);
  }
  // ## Stop Token
  // Include it in `accum` so that it can stop backpropagation for translations. No context goes forward or backward past a `stop` token.
  stop(passage, accum, context) {
    passage.start_context = {};
    accum.push(passage);
    return [accum, {}];
  }
  // ## Translations
  // Even a single translation ("NIV") appears as part of a translation sequence. Here we handle the sequence and apply the translations to any previous passages lacking an explicit translation: in "Matt 1, 5 ESV," both `Matt 1` and `5` get applied, but in "Matt 1 NIV, 5 ESV," NIV only applies to Matt 1, and ESV only applies to Matt 5.
  translation_sequence(passage, accum, context) {
    passage.start_context = structuredClone(context);
    const translations2 = [];
    if (!Array.isArray(passage.value) || passage.value.length < 2) {
      accum.push(passage);
      this.reset_context(context, ["translations"]);
      return [accum, context];
    }
    const value = passage.value;
    const first_book_index = value[0].value;
    if (typeof first_book_index === "number") {
      const first_parsed = this.books[first_book_index]?.parsed;
      if (typeof first_parsed === "string" && first_parsed.length > 0) {
        translations2.push({
          translation: first_parsed,
          system: "default",
          osis: ""
        });
      }
    }
    for (const val of value[1]) {
      const translation_obj = this.pluck("translation", val);
      if (translation_obj == null || typeof translation_obj.value !== "number") {
        continue;
      }
      const translation = this.books[translation_obj.value]?.parsed;
      if (typeof translation === "string" && translation.length > 0) {
        translations2.push({
          translation,
          system: "default",
          osis: ""
        });
      }
    }
    for (const translation of translations2) {
      if (this.translations.aliases[translation.translation]) {
        translation.system = this.translations.aliases[translation.translation].system;
        translation.osis = this.translations.aliases[translation.translation].osis || translation.translation.toUpperCase();
      } else {
        translation.osis = translation.translation.toUpperCase();
      }
    }
    if (accum.length > 0) {
      context = this.translation_sequence_apply(accum, translations2);
    }
    passage.absolute_indices = this.get_absolute_indices(passage.indices);
    accum.push(passage);
    this.reset_context(context, ["translations"]);
    return [accum, context];
  }
  // Go back and find the earliest already-parsed passage without a translation. We start with 0 because the below loop will never yield a 0.
  translation_sequence_apply(accum, translations2) {
    let use_i = 0;
    for (let i = accum.length - 1; i >= 0; i--) {
      if (accum[i].original_type) {
        accum[i].type = accum[i].original_type;
      }
      if (accum[i].original_value) {
        accum[i].value = accum[i].original_value;
      }
      if (accum[i].type === "translation_sequence" || accum[i].type === "stop") {
        use_i = i + 1;
        break;
      }
    }
    let context;
    if (use_i < accum.length) {
      accum[use_i].start_context.translations = translations2;
      [, context] = this.handle_array(accum.slice(use_i), [], accum[use_i].start_context);
    } else {
      context = structuredClone(accum[accum.length - 1].start_context);
    }
    return context;
  }
  // ## Word
  // It doesn't need to be preserved in `accum` since it has no effect on parsing and we don't do anything with it.
  word(passage, accum, context) {
    return [accum, context];
  }
  pluck(type, passages) {
    for (const passage of passages) {
      if (passage && passage.type && passage.type === type) {
        return passage;
      }
    }
    return null;
  }
  pluck_integer(type, passages) {
    const outer = this.pluck(type, passages);
    if (outer == null || !Array.isArray(outer.value)) {
      return null;
    }
    return this.pluck("integer", outer.value);
  }
  // Pluck the last object or value matching a type, descending as needed into objects.
  pluck_last_recursively(type, passages) {
    for (let i = passages.length - 1; i >= 0; i--) {
      const passage = passages[i];
      if (!passage || !passage.type) {
        continue;
      }
      if (passage.type === type) {
        return this.pluck(type, [passage]);
      }
      const value = this.pluck_last_recursively(type, passage.value);
      if (value != null) {
        return value;
      }
    }
    return null;
  }
  // Set available context keys.
  set_context_from_object(context, keys, obj) {
    for (const key of keys) {
      if (obj[key] == null) {
        continue;
      }
      Reflect.set(context, key, obj[key]);
    }
  }
  // Delete existing context keys if, for example, starting with a new book. Which keys are deleted depends on the caller.
  reset_context(context, keys) {
    for (const key of keys) {
      delete context[key];
    }
  }
  get_partial_verse(object_with_partial) {
    if (object_with_partial.type !== "integer") {
      object_with_partial = this.pluck("integer", object_with_partial.value);
    }
    if (typeof object_with_partial.partial === "string") {
      return object_with_partial.partial;
    }
    return null;
  }
  fix_start_zeroes(valid, c, v = void 0) {
    if (valid.messages?.start_chapter_is_zero && this.options.zero_chapter_strategy === "upgrade") {
      c = valid.messages.start_chapter_is_zero;
    }
    if (valid.messages?.start_verse_is_zero && this.options.zero_verse_strategy === "upgrade") {
      v = valid.messages.start_verse_is_zero;
    }
    return [c, v];
  }
  // Given a string and initial index, calculate indices for parts of the string. For example, a string that starts at index 10 might have a book that pushes it to index 12 starting at its third character.
  calculate_indices(match, adjust) {
    let switch_type = "book";
    const indices = [];
    let match_index = 0;
    if (typeof adjust !== "number") {
      adjust = parseInt(adjust, 10);
    }
    for (let part of match.split(/[\x1e\x1f]/)) {
      switch_type = switch_type === "book" ? "rest" : "book";
      const part_length = part.length;
      if (part_length === 0) {
        continue;
      }
      if (switch_type === "book") {
        const part_i = parseInt(part.replace(/\/\d+$/, ""), 10);
        const end_index = match_index + part_length;
        if (indices.length > 0 && indices[indices.length - 1].index === adjust) {
          indices[indices.length - 1].end = end_index;
        } else {
          indices.push({
            start: match_index,
            end: end_index,
            index: adjust
          });
        }
        match_index += part_length + 2;
        const book = this.books[part_i];
        if (book?.start_index == null) {
          continue;
        }
        adjust = book.start_index + book.value.length - match_index;
        indices.push({
          start: end_index + 1,
          end: end_index + 1,
          index: adjust
        });
      } else {
        const end_index = match_index + part_length - 1;
        if (indices.length > 0 && indices[indices.length - 1].index === adjust) {
          indices[indices.length - 1].end = end_index;
        } else {
          indices.push({
            start: match_index,
            end: end_index,
            index: adjust
          });
        }
        match_index += part_length;
      }
    }
    return indices;
  }
  // Find the absolute string indices of start and end points.
  get_absolute_indices(indices) {
    const [start, end] = indices;
    let start_out = null;
    let end_out = null;
    for (const index of this.indices) {
      if (start_out === null && index.start <= start && start <= index.end) {
        start_out = start + index.index;
      }
      if (index.start <= end && end <= index.end) {
        end_out = end + index.index + 1;
        break;
      }
    }
    return [start_out, end_out];
  }
  // ## Validators
  // Delegate to the validators object for validation. These methods are public for testing.
  validate_ref(...args) {
    return this.validators.validate_ref(...args);
  }
  validate_start_ref(...args) {
    return this.validators.validate_start_ref(...args);
  }
  validate_end_ref(...args) {
    return this.validators.validate_end_ref(...args);
  }
  // Apply common transformations at the end of handling a passage object with a book.
  normalize_passage_and_alternates(passage, alternates, adjust_end_index_by = 0) {
    if (passage.passages.length === 0) {
      passage.passages.push(alternates.shift());
    }
    if (alternates.length > 0) {
      passage.passages[0].alternates = alternates;
    }
    if (passage.start_context.translations) {
      passage.passages[0].translations = passage.start_context.translations;
    }
    if (passage.absolute_indices == null || adjust_end_index_by !== 0) {
      passage.absolute_indices = this.get_absolute_indices(passage.indices);
      if (adjust_end_index_by !== 0) {
        passage.absolute_indices[1] += adjust_end_index_by;
      }
    }
  }
};
var TESTAMENT_ORDER = ["o", "n", "a"];
var bcv_regexps_manager = class {
  constructor(parent) {
    this.filtered_books_flags = "";
    this.parent = parent;
    this.filter_books("on", "none");
  }
  filter_books(testaments, case_sensitive) {
    const filtered_books_flags = testaments + "/" + case_sensitive;
    if (filtered_books_flags === this.filtered_books_flags) {
      return;
    }
    this.filtered_books_flags = filtered_books_flags;
    if (testaments === "ona" && case_sensitive === "none") {
      this.parent.regexps.books = this.parent.regexps.all_books;
      return;
    }
    const sensitive = case_sensitive.includes("books");
    this.parent.regexps.books = this.parent.regexps.all_books.reduce((accum, book) => {
      let osis = book.osis;
      if (testaments !== "ona" && testaments.indexOf(book.testament) === -1) {
        if (book.testament.length === 1 || book.testament_books == null) {
          return accum;
        } else if (!this.has_testament_overlap(testaments, book.testament)) {
          return accum;
        } else {
          const new_osis = this.get_testament_overlap(testaments, book);
          if (new_osis.length > 0) {
            osis = new_osis;
          } else {
            return accum;
          }
        }
      }
      accum.push(sensitive || osis !== book.osis ? this.filtered_book(book, osis, sensitive) : book);
      return accum;
    }, []);
  }
  filtered_book(book, osis, sensitive) {
    if (book.prefix_group === void 0) {
      const copy2 = structuredClone(book);
      if (osis !== book.osis) copy2.osis = osis;
      if (sensitive) copy2.regexp = new RegExp(book.regexp.source, book.regexp.flags.replace("i", ""));
      return copy2;
    }
    const copy = {
      osis: [...osis],
      testament: book.testament,
      prefix_group: book.prefix_group,
      get regexp() {
        const { source, flags } = book.regexp;
        const value = new RegExp(source, sensitive ? flags.replace("i", "") : flags);
        Object.defineProperty(this, "regexp", { value, writable: true });
        return value;
      }
    };
    if (book.testament_books) copy.testament_books = { ...book.testament_books };
    if (book.extra) copy.extra = book.extra;
    return copy;
  }
  has_testament_overlap(testaments, book_testament) {
    const components = new Set((testaments + book_testament).split(""));
    if (components.size < testaments.length + book_testament.length) {
      return true;
    }
    return false;
  }
  // Filter the `osis` array on the `book` object to include only the books that are in the relevant testaments.
  get_testament_overlap(testaments, book) {
    const new_osis = book.osis.filter((osis) => {
      return this.has_testament_overlap(testaments, book.testament_books[osis]);
    });
    return new_osis;
  }
  // Runtime pattern changes to allow adding books without regenerating the whole module.
  add_books(books) {
    if (books == null || !Array.isArray(books.books)) {
      throw new Error("add_books: The argument to `add_books` should be an object with an array in `books`");
    }
    const starts = [];
    const ends = [];
    for (const pattern of books.books) {
      if (pattern == null || !(pattern.regexp instanceof RegExp)) {
        throw new Error("add_books: The `regexp` property of each pattern should be a RegExp");
      }
      const book_data = this.get_book_testaments(pattern);
      const regexps2 = this.get_book_pattern_regexps(pattern, book_data);
      const regexp = new RegExp(regexps2.pre_regexp.source + "(" + regexps2.regexp.source + ")" + regexps2.post_regexp.source, "giu");
      const position = typeof pattern.insert_at === "string" ? pattern.insert_at : "start";
      const insert_object = {
        osis: pattern.osis,
        testament: book_data.testament,
        regexp
      };
      if (book_data.testament.length > 1) {
        insert_object.testament_books = book_data.testament_books;
      }
      if (position === "start") {
        starts.push(insert_object);
      } else if (position === "end") {
        ends.push(insert_object);
      } else {
        let has_inserted = false;
        for (const [i, book] of this.parent.regexps.all_books.entries()) {
          if (book.osis.join(",") === position) {
            this.parent.regexps.all_books.splice(i, 0, insert_object);
            has_inserted = true;
            break;
          }
        }
        if (has_inserted === false) {
          ends.push(insert_object);
        }
      }
    }
    if (starts.length > 0 || ends.length > 0) {
      this.parent.regexps.all_books = [...starts, ...this.parent.regexps.all_books, ...ends];
    }
    this.filtered_books_flags = "";
    this.filter_books(this.parent.options.testaments, this.parent.options.case_sensitive);
  }
  // Make the regexps that will be fed back to the pattern. Ultimately we want to know what will go before and after the provided pattern.
  get_book_pattern_regexps(pattern, book_data) {
    let regexps2 = {
      pre_regexp: new RegExp(""),
      regexp: pattern.regexp,
      post_regexp: new RegExp("")
    };
    for (const regexp_type of ["pre_regexp", "post_regexp"]) {
      if (pattern[regexp_type] == null) {
        let regexp_key = regexp_type === "pre_regexp" ? "pre_book" : "post_book";
        if (book_data.has_number_book && regexp_key === "pre_book") {
          regexp_key = "pre_number_book";
        }
        regexps2[regexp_type] = this.parent.regexps[regexp_key];
      } else {
        if (pattern[regexp_type] instanceof RegExp) {
          regexps2[regexp_type] = pattern[regexp_type];
        } else {
          throw new Error("add_books: The `" + regexp_type + "` property of each pattern should be a RegExp");
        }
      }
    }
    return regexps2;
  }
  // Get data about the testaments the books are in to create RegExps for them.
  get_book_testaments(pattern) {
    const books = pattern.osis;
    if (!Array.isArray(books) || books.length === 0) {
      throw new Error("add_books: The `osis` property of each pattern should be a non-empty array");
    }
    const out = {
      testament_books: {},
      has_number_book: false,
      // Always overwritten below.
      testament: "ona"
    };
    const testaments = /* @__PURE__ */ new Set();
    for (const book of books) {
      if (typeof book !== "string" || this.parent.translations.systems.default.order[book] == null) {
        throw new Error("add_books: Unknown book in pattern: " + book);
      }
      if (book in out.testament_books) {
        throw new Error("add_books: Every provided book should be unique. Duplicate: " + book);
      }
      let testament = "o";
      if (book === "Ps") {
        out.testament_books[book] = "oa";
        testaments.add("o");
        testaments.add("a");
      } else {
        const canonical_order = this.parent.translations.systems.default.order[book];
        if (canonical_order >= 40) {
          testament = canonical_order <= 66 ? "n" : "a";
        }
        if (/^\d/.test(book) && /\d/.test(pattern.regexp.source)) {
          out.has_number_book = true;
        }
        out.testament_books[book] = testament;
        testaments.add(testament);
      }
    }
    if (testaments.size === 1) {
      out.testament = testaments.values().next().value;
    } else {
      out.testament = TESTAMENT_ORDER.filter((testament) => testaments.has(testament)).join("");
    }
    return out;
  }
};
var DEFAULT_SYSTEM = "default";
var CURRENT_SYSTEM = "current";
var bcv_translations_manager = class {
  constructor(parent) {
    this.parent = parent;
  }
  translation_info(system = DEFAULT_SYSTEM) {
    if (typeof system !== "string" || !system) {
      system = DEFAULT_SYSTEM;
    }
    const alias_system = this.parent.translations.aliases[system]?.system;
    if (alias_system) {
      system = alias_system;
    }
    if (this.parent.translations.systems[system] == null) {
      if (this.parent.options.warn_level === "warn") {
        console.warn("Unknown translation `" + system + "` in translation_info(). Using default instead.");
      }
      system = DEFAULT_SYSTEM;
    }
    const old_system = this.parent.options.versification_system;
    this.parent.options.versification_system = system;
    const out = {
      alias: system,
      books: [],
      chapters: structuredClone(this.parent.translations.systems.current.chapters),
      order: structuredClone(this.parent.translations.systems.current.order),
      system
    };
    for (const [book, id] of Object.entries(out.order)) {
      out.books[id - 1] = book;
    }
    if (system !== old_system) {
      this.parent.options.versification_system = old_system;
    }
    return out;
  }
  add_translations(new_translations) {
    if (new_translations?.translations == null || !Array.isArray(new_translations.translations) || new_translations.translations.length === 0) {
      throw new Error("add_translations: The `translations` key should be an array with at least one object");
    }
    const normalized_translations = {};
    const texts_for_regexp = [];
    for (const translation of new_translations.translations) {
      const normalized_translation = this.normalize_sent_translation_data(translation);
      const insert_key = translation.text.toLowerCase();
      if (insert_key === DEFAULT_SYSTEM || insert_key === CURRENT_SYSTEM) {
        throw new Error("add_translations: Can't redefine `" + insert_key + "` as a translation. This built-in translation can't be redefined");
      }
      const system = normalized_translation.system;
      if (system !== DEFAULT_SYSTEM && this.parent.translations.systems[normalized_translation.system] == null) {
        if (new_translations.systems != null && new_translations.systems[system] != null) {
          this.add_system(normalized_translation.system, new_translations.systems[system]);
        } else {
          let valid_systems = Object.keys(this.parent.translations.systems);
          valid_systems = valid_systems.filter((system2) => system2 !== CURRENT_SYSTEM);
          throw new Error("add_translations: Unknown translation `system`: `" + system + "`. Valid `system`s are: `" + valid_systems.join("`, `") + "`. You may want to check that you included this system in `systems`");
        }
      } else if (system === CURRENT_SYSTEM) {
        throw new Error("add_translations: Can't use `" + system + "` as a versification system for a new translation");
      }
      if (normalized_translations[insert_key] != null || this.parent.translations.aliases[insert_key] != null) {
        if (this.parent.options.warn_level === "warn") {
          console.warn("add_translations: `" + translation.text + "` already exists. You probably only want to do this if the old definition was wrong");
        }
      } else {
        texts_for_regexp.push(translation.text);
      }
      normalized_translations[insert_key] = normalized_translation;
    }
    if (texts_for_regexp.length > 0) {
      this.add_new_translations_regexp(texts_for_regexp, new_translations);
    }
    this.parent.translations.aliases = { ...this.parent.translations.aliases, ...normalized_translations };
  }
  apply_case_sensitive(case_sensitive) {
    for (const [i, translation] of this.parent.regexps.translations.entries()) {
      const flags = this.get_translation_regexp_flags(translation.unicode, case_sensitive);
      this.parent.regexps.translations[i] = new RegExp(translation.source, flags);
    }
  }
  // Normalizes the translation data and ensures it's valid.
  normalize_sent_translation_data(translation) {
    const text = translation.text;
    if (text == null || typeof text !== "string" || text.length === 0) {
      throw new Error('add_translations: Each translation object should contain a string `text` key with a value like "KJV"');
    }
    if (text.match(/^\p{N}+$/u)) {
      throw new Error("add_translations: A translation.text (`" + text + "`) can't be all numbers because then it would conflict with chapter and verse references.");
    }
    const osis = typeof translation.osis === "string" && translation.osis !== "" ? translation.osis : translation.text.toUpperCase();
    const system = typeof translation.system === "string" && translation.system.length > 0 ? translation.system : DEFAULT_SYSTEM;
    return {
      osis,
      system
    };
  }
  // Create the new translation definition.
  add_system(system, new_system) {
    if (system === DEFAULT_SYSTEM || system === CURRENT_SYSTEM) {
      throw new Error("add_translations: Can't use `" + system + "` as a versification system. This built-in system can't be redefined");
    }
    if (new_system == null || new_system.books == null && new_system.chapters == null) {
      throw new Error("add_translations: The system object should contain `books` key, a `chapters` key or both");
    }
    if (this.parent.translations.systems[system] != null) {
      return;
    }
    const out = {};
    if (new_system.books != null) {
      if (!Array.isArray(new_system.books) || new_system.books.length === 0) {
        throw new Error("add_translations: The `books` key in each `system` object should be an array with at least one string in it");
      }
      out.order = this.make_system_books(new_system.books);
    }
    if (new_system.chapters != null) {
      if (typeof new_system.chapters !== "object" || Object.keys(new_system.chapters).length === 0) {
        throw new Error("add_translations: The `chapters` key in the each `system` object should be an object with at least one key");
      }
      this.validate_system_chapters(new_system.chapters);
      out.chapters = structuredClone(new_system.chapters);
    }
    this.parent.translations.systems[system] = out;
  }
  make_system_books(books) {
    const all_books = structuredClone(this.parent.translations.systems.default.order);
    const new_books = {};
    let book_i = 1;
    for (const book of books) {
      if (typeof book !== "string" || all_books[book] == null) {
        throw new Error("add_translations: Got an unexpected OSIS value in `books` (also check for any duplicates): " + book);
      }
      delete all_books[book];
      new_books[book] = book_i;
      book_i++;
    }
    const remaining_books = Object.keys(all_books).sort((a, b) => all_books[a] - all_books[b]);
    for (const book of remaining_books) {
      new_books[book] = book_i;
      book_i++;
    }
    return new_books;
  }
  validate_system_chapters(chapters) {
    const all_books = this.parent.translations.systems.default.order;
    for (const [book, chapter_lengths] of Object.entries(chapters)) {
      if (all_books[book] == null) {
        throw new Error("add_translations: Unexpected book: " + book);
      }
      if (!Array.isArray(chapter_lengths) || chapter_lengths.length === 0) {
        throw new Error("add_translations: Each value in `chapters` should be an array with at least one entry containing the number of verses in each chapter. Check `" + book + "`");
      }
      for (const verse_count of chapter_lengths) {
        if (!(typeof verse_count === "number" && verse_count >= 1 && verse_count <= 200)) {
          throw new Error("add_translations: Unexpected value in `chapters`: `" + verse_count + "`. It should be a number between 1 and 200");
        }
      }
    }
  }
  add_new_translations_regexp(texts_for_regexp, new_translations) {
    if (texts_for_regexp.length > 1) {
      texts_for_regexp = texts_for_regexp.sort((a, b) => b.length - a.length);
    }
    const insert_at = new_translations.insert_at === "end" ? "end" : "start";
    const pre_regexp = new_translations?.pre_regexp instanceof RegExp ? new_translations?.pre_regexp : { source: "" };
    const post_regexp = new_translations?.post_regexp instanceof RegExp ? new_translations?.post_regexp : /(?![\p{L}\p{N}])/u;
    const flags = this.get_translation_regexp_flags(post_regexp.unicode || new_translations.pre_regexp?.unicode === true);
    const regexp = new RegExp(pre_regexp.source + "(" + texts_for_regexp.map((translation) => translation.replace(/([$\\.*+?()\[\]{}|^])/g, "\\$1")).join("|") + ")" + post_regexp.source, flags);
    if (insert_at === "start") {
      this.parent.regexps.translations.unshift(regexp);
    } else {
      this.parent.regexps.translations.push(regexp);
    }
  }
  // Keep translation regexp flag behavior consistent in one place.
  get_translation_regexp_flags(unicode, case_sensitive = this.parent.options.case_sensitive) {
    const flags = case_sensitive.includes("translations") ? "g" : "gi";
    return unicode ? flags + "u" : flags;
  }
};
var bcv_parser = class {
  constructor(lang) {
    this.entities = [];
    if (lang == null) {
      throw new Error(`When creating a new bcv_parser object using ES Modules, please provide a language object. For example, here's how to provide English:
import * as lang from "esm/lang/en.js";
const bcv = new bcv_parser(lang);`);
    }
    this.options = new bcv_options(this);
    this.matcher = new bcv_matcher(this, lang.grammar_options);
    this.regexps = new lang.regexps();
    this.translations = new lang.translations();
    this.passage = new bcv_passage(this.options, this.translations);
    this.regexps_manager = new bcv_regexps_manager(this);
    this.translations_manager = new bcv_translations_manager(this);
  }
  // ## Parse-Related Functions
  // Parse a string and prepare the object for further interrogation, depending on what's needed.
  parse(string_to_parse) {
    string_to_parse = this.prepare_input(string_to_parse);
    [this.entities] = this.matcher.match_passages(string_to_parse);
    return this;
  }
  // Parse a string and prepare the object for further interrogation, depending on what's needed. The second argument is a string that serves as the context for the first argument. If there's a valid partial match at the beginning of the first argument, then it will parse it using the supplied `context`. For example, `parse_string_with_context("verse 2", "Genesis 3").osis()` = `Gen.3.2`. You'd use this when you have some text that looks like it's a partial reference, and you already know the context.
  parse_with_context(string_to_parse, context_string) {
    context_string = this.prepare_input(context_string);
    const [, context] = this.matcher.match_passages(context_string);
    string_to_parse = this.prepare_input(string_to_parse, context);
    [this.entities] = this.matcher.match_passages(string_to_parse);
    return this;
  }
  // Match book names in their original script before converting chapter and verse digits.
  prepare_input(input, context) {
    this.reset();
    input = this.matcher.replace_control_characters(input);
    [input, this.passage.books] = this.matcher.match_books(input, context);
    return this.matcher.replace_non_ascii_numbers(input);
  }
  reset() {
    this.entities = [];
    this.passage.books = [];
    this.passage.indices = [];
  }
  // ## Options-Related Functions
  // Override default options.
  set_options(options) {
    if (options.include_apocrypha != null) {
      this.include_apocrypha(options.include_apocrypha);
      delete options.include_apocrypha;
    }
    for (const [key, value] of Object.entries(options)) {
      if (key in this.options) {
        Reflect.set(this.options, key, value);
      }
    }
    return this;
  }
  // Legacy way to indicate that the Apocrypha should be included in the list of books.
  include_apocrypha(arg) {
    const old_value = this.options.testaments;
    let new_value = old_value;
    if (arg === true && old_value.indexOf("a") === -1) {
      new_value = new_value + "a";
    } else if (arg === false && old_value.indexOf("a") >= 1) {
      new_value = new_value.slice(0, -1);
    }
    if (new_value !== old_value) {
      this.options.testaments = new_value;
    }
    return this;
  }
  // ## Administrative Functions
  // Return translation information so that we don't have to reach into semi-private objects to grab the data we need.
  translation_info(translation = "default") {
    return this.translations_manager.translation_info(translation);
  }
  // ## Output-Related Functions
  // Return a single OSIS string (comma-separated) for all the references in the whole input string.
  osis() {
    const out = [];
    for (const osis of this.parsed_entities()) {
      if (osis.osis.length > 0) {
        out.push(osis.osis);
      }
    }
    return out.join(",");
  }
  // Return an array of `[OSIS, TRANSLATIONS]` for each reference (combined according to various options).
  osis_and_translations() {
    const out = [];
    for (const osis of this.parsed_entities()) {
      if (osis.osis.length > 0) {
        out.push([osis.osis, osis.translations.join(",")]);
      }
    }
    return out;
  }
  // Return an array of `{osis: OSIS, indices:[START, END], translations: [TRANSLATIONS]}` objects for each reference (combined according to `options`).
  osis_and_indices() {
    const out = [];
    for (const osis of this.parsed_entities()) {
      if (osis.osis.length > 0) {
        out.push({
          osis: osis.osis,
          translations: osis.translations,
          indices: osis.indices
        });
      }
    }
    return out;
  }
  // Return all objects, probably for additional processing.
  parsed_entities() {
    let out = [];
    const entities = structuredClone(this.entities);
    entities.forEach((entity, entity_id) => {
      if (entity.type && entity.type === "translation_sequence" && out.length > 0 && entity_id === out[out.length - 1].entity_id + 1) {
        out[out.length - 1].indices[1] = entity.absolute_indices[1];
      }
      if (entity.passages == null) {
        return;
      }
      if (entity.type === "b" && this.options.book_alone_strategy === "ignore" || entity.type === "b_range" && this.options.book_range_strategy === "ignore" || entity.type === "context") {
        return;
      }
      let translations2 = [];
      let system = "";
      if (entity.passages[0].translations) {
        for (const translation of entity.passages[0].translations) {
          const translation_osis = translation.osis && translation.osis.length > 0 ? translation.osis : "";
          if (system === "") {
            system = translation.system;
          }
          translations2.push(translation_osis);
        }
      } else {
        translations2 = [""];
        system = "current";
      }
      let osises = this.parse_entity_passages(entity, entity_id, translations2, system);
      if (osises.length === 0) {
        return;
      }
      if (osises.length > 1 && this.options.consecutive_combination_strategy === "combine") {
        osises = this.combine_consecutive_passages(osises, system);
      }
      if (this.options.sequence_combination_strategy === "separate") {
        out = out.concat(osises);
      } else {
        const strings = [];
        const last_i = osises.length - 1;
        if (osises[last_i].enclosed_indices && osises[last_i].enclosed_indices[1] >= 0) {
          entity.absolute_indices[1] = osises[last_i].enclosed_indices[1];
        }
        for (const osis of osises) {
          if (osis.osis.length > 0) {
            strings.push(osis.osis);
          }
        }
        out.push({
          osis: strings.join(","),
          indices: entity.absolute_indices,
          translations: translations2,
          entity_id,
          entities: osises
        });
      }
    });
    return out;
  }
  parse_entity_passages(entity, entity_id, translations2, system) {
    const osises = [];
    const passages = entity.passages;
    if (passages == null || passages.length === 0) {
      return osises;
    }
    const length = passages.length;
    const include_old_testament = this.options.testaments.indexOf("o") >= 0;
    passages.forEach((passage, i) => {
      if (!passage.type) {
        passage.type = entity.type;
      }
      if (passage.valid.valid === false) {
        if (this.options.invalid_sequence_strategy === "ignore" && entity.type === "sequence") {
          this.snap_sequence("ignore", entity, osises, i, length);
        }
        if (this.options.invalid_passage_strategy === "ignore") {
          return;
        }
      }
      if ((passage.type === "b" || passage.type === "b_range") && this.options.book_sequence_strategy === "ignore" && entity.type === "sequence") {
        this.snap_sequence("book", entity, osises, i, length);
        return;
      }
      if ((passage.type === "b_range_start" || passage.type === "range_end_b") && this.options.book_range_strategy === "ignore") {
        this.snap_range(entity, i);
      }
      if (include_old_testament === false && (passage.start.b === "Ps" && (passage.start.c != null && passage.start.c < 151) && passage.end.b === "Ps" && (passage.end.c != null && passage.end.c < 151))) {
        return;
      }
      if (!passage.absolute_indices) {
        passage.absolute_indices = [...entity.absolute_indices];
      }
      osises.push({
        osis: passage.valid.valid ? this.to_osis(passage.start, passage.end, system) : "",
        type: passage.type,
        indices: passage.absolute_indices,
        translations: translations2,
        start: passage.start,
        end: passage.end,
        enclosed_indices: passage.enclosed_absolute_indices,
        entity_id,
        entities: [passage]
      });
    });
    return osises;
  }
  // Takes OSIS objects and converts them to OSIS strings based on compaction preferences. It manipulates the original `start` and `end` objects. Only valid passages get here (via the `passage.valid.valid` gate or the consecutive-combination logic), so the books are always defined.
  to_osis(start, end, translation) {
    if (end.c == null && end.v == null && start.c == null && start.v == null && start.b === end.b && this.options.book_alone_strategy === "first_chapter") {
      end.c = 1;
    }
    const osis = { start: "", end: "" };
    if (start.c == null) {
      start.c = 1;
    }
    if (start.v == null) {
      start.v = 1;
    }
    if (this.options.versification_system.includes("a") && this.options.ps151_strategy === "b" && (start.c === 151 && start.b === "Ps" || end.c === 151 && end.b === "Ps")) {
      this.fix_ps151(start, end, translation);
    }
    const chapter_array = this.passage.translations.systems[translation]?.chapters?.[end.b] || this.passage.translations.systems.current.chapters[end.b];
    const compaction_strategy = this.options.osis_compaction_strategy;
    const existence_strategy = this.options.passage_existence_strategy;
    if (end.c == null) {
      if (existence_strategy.includes("c") || chapter_array && chapter_array.length === 1) {
        end.c = chapter_array.length;
      } else {
        end.c = 999;
      }
    }
    if (end.v == null) {
      const end_chapter2 = end.c ?? 1;
      if (chapter_array && chapter_array[end_chapter2 - 1] && existence_strategy.includes("v")) {
        end.v = chapter_array[end_chapter2 - 1];
      } else {
        end.v = 999;
      }
    }
    const end_chapter = end.c ?? 1;
    const end_chapter_verse_count = chapter_array?.[end_chapter - 1];
    const get_partial = compaction_strategy.includes("p") && (start.p != null || end.p != null);
    if ((compaction_strategy === "b" || compaction_strategy === "bp") && start.c === 1 && start.v === 1 && get_partial === false && (end.c === 999 && end.v === 999 || end.c === chapter_array?.length && existence_strategy.includes("c") && (end.v === 999 || end.v === end_chapter_verse_count && existence_strategy.includes("v")))) {
      osis.start = start.b;
      osis.end = end.b;
    } else if (start.v === 1 && get_partial === false && compaction_strategy.includes("v") === false && (end.v === 999 || end.v === end_chapter_verse_count && existence_strategy.includes("v"))) {
      osis.start = start.b + "." + start.c;
      osis.end = end.b + "." + end.c;
    } else {
      osis.start = start.b + "." + start.c + "." + start.v;
      osis.end = end.b + "." + end.c + "." + end.v;
      if (get_partial) {
        if (start.p != null) {
          osis.start += "!" + start.p;
        }
        if (end.p != null) {
          osis.end += "!" + end.p;
        }
      }
    }
    let out = "";
    if (osis.start === osis.end) {
      out = osis.start;
    } else {
      out = osis.start + "-" + osis.end;
    }
    if (start.extra) {
      out = start.extra + "," + out;
    }
    if (end.extra) {
      out += "," + end.extra;
    }
    return out;
  }
  // If we want to treat Ps151 as a book rather than a chapter, we have to do some gymnastics to make sure it returns properly.
  fix_ps151(start, end, translation) {
    const old_system = this.options.versification_system;
    this.options.versification_system = translation;
    const new_system = this.options.versification_system;
    if (start.c === 151 && start.b === "Ps") {
      if (end.c === 151 && end.b === "Ps") {
        start.b = "Ps151";
        start.c = 1;
        end.b = "Ps151";
        end.c = 1;
      } else {
        start.extra = this.to_osis(
          { b: "Ps151", c: 1, v: start.v },
          { b: "Ps151", c: 1, v: this.translations.systems.current.chapters["Ps151"][0] },
          translation
        );
        start.b = "Prov";
        start.c = 1;
        start.v = 1;
      }
    } else {
      end.extra = this.to_osis(
        { b: "Ps151", c: 1, v: 1 },
        { b: "Ps151", c: 1, v: end.v },
        translation
      );
      end.c = 150;
      end.v = this.translations.systems.current.chapters["Ps"][149];
    }
    if (old_system !== new_system) {
      this.options.versification_system = old_system;
    }
  }
  // If we have the correct `option` set (checked before calling this function), merge passages that refer to sequential verses: Gen 1, 2 -> Gen 1-2. It works for any combination of books, chapters, and verses.
  combine_consecutive_passages(osises, translation) {
    const out = [];
    let prev = {};
    const last_i = osises.length - 1;
    let enclosed_sequence_start = -1;
    let has_enclosed = false;
    osises.forEach((osis, i) => {
      if (osis.osis.length > 0) {
        const prev_i = out.length - 1;
        let is_enclosed_last = false;
        if (osis.enclosed_indices[0] !== enclosed_sequence_start) {
          enclosed_sequence_start = osis.enclosed_indices[0];
        }
        if (enclosed_sequence_start >= 0 && (i === last_i || osises[i + 1].enclosed_indices[0] !== osis.enclosed_indices[0])) {
          is_enclosed_last = true;
          has_enclosed = true;
        }
        if (this.is_verse_consecutive(prev, osis.start, translation)) {
          const previous_osis = out[prev_i];
          if (previous_osis == null || previous_osis.start == null || previous_osis.enclosed_indices == null) {
            out.push(osis);
            prev = { b: osis.end.b, c: osis.end.c, v: osis.end.v };
            return;
          }
          out[prev_i].end = osis.end;
          out[prev_i].is_enclosed_last = is_enclosed_last;
          out[prev_i].indices[1] = osis.indices[1];
          out[prev_i].enclosed_indices[1] = osis.enclosed_indices[1];
          out[prev_i].osis = this.to_osis(out[prev_i].start, osis.end, translation);
        } else {
          out.push(osis);
        }
        prev = { b: osis.end.b, c: osis.end.c, v: osis.end.v };
      } else {
        out.push(osis);
        prev = {};
      }
    });
    if (has_enclosed) {
      this.snap_enclosed_indices(out);
    }
    return out;
  }
  // If there's an enclosed reference--e.g., Ps 1 (2)--and we've combined consecutive passages in such a way that the enclosed reference is fully inside the sequence (i.e., if it starts before the enclosed sequence), then make sure the end index for the passage includes the necessary closing punctuation.
  snap_enclosed_indices(osises) {
    for (const osis of osises) {
      if (osis.is_enclosed_last != null && osis.enclosed_indices != null) {
        if (osis.enclosed_indices[0] < 0 && osis.is_enclosed_last) {
          osis.indices[1] = osis.enclosed_indices[1];
        }
        delete osis.is_enclosed_last;
      }
    }
    return osises;
  }
  /* Given two fully specified objects (complete bcvs), find whether they're sequential.
  * Same book, same chapter, and next verse (e.g., Gen.1.1 followed by Gen.1.2)
  * Same book, next chapter, and first verse if the previous chapter ended properly (e.g., Gen.1.31 followed by Gen.2.1)
  * Next book, first chapter, and first verse if the previous book ended properly (e.g., Mal.4.6 followed by Matt.1.1)
  */
  is_verse_consecutive(prev, check, translation) {
    if (!prev.b || prev.c == null || prev.v == null || check.c == null || check.v == null) {
      return false;
    }
    const translation_order = this.passage.translations.systems[translation]?.order || this.passage.translations.systems.current.order;
    const chapter_array = this.passage.translations.systems[translation]?.chapters?.[prev.b] || this.passage.translations.systems.current.chapters[prev.b];
    if (prev.b === check.b) {
      if (prev.c === check.c) {
        return prev.v === check.v - 1;
      } else if (this.is_first_verse(check) && prev.c === check.c - 1) {
        const prev_chapter_verse_count = chapter_array[prev.c - 1];
        return prev.v === prev_chapter_verse_count;
      }
    } else if (check.c === 1 && this.is_first_verse(check) && // `check.b` may be undefined for an invalid passage; the resulting `NaN` comparison is correctly false.
    translation_order[prev.b] === translation_order[check.b] - 1) {
      return prev.c === chapter_array.length && prev.v === chapter_array[prev.c - 1];
    }
    return false;
  }
  // Whether a verse starts its chapter. When Psalm titles are verse 0, verse 0 starts a Psalm: "Ps 3, 4 title" -> "Ps.3.1-Ps.4.0".
  is_first_verse(check) {
    return check.v === 1 || check.v === 0 && check.b === "Ps" && this.options.psalm_title_strategy === 0;
  }
  // Snap the start/end index of the range when it includes a book on its own and `this.options.book_range_strategy` is `ignore`.
  snap_range(entity, passage_i) {
    const passages = entity.passages;
    if (passages == null || passages.length === 0) {
      return entity;
    }
    let entity_i = 0;
    let source_entity = "start";
    let type = "range_end_b";
    if (entity.type === "b_range_start" || entity.type === "sequence" && passages[passage_i].type === "b_range_start") {
      entity_i = 1;
      source_entity = "end";
      type = "b_range_start";
    }
    const target_entity = source_entity === "end" ? "start" : "end";
    passages[passage_i][target_entity] = structuredClone(passages[passage_i][source_entity]);
    if (entity.type === "sequence") {
      if (passage_i >= entity.value.length) {
        passage_i = entity.value.length - 1;
      }
      const pluck = this.passage.pluck(type, entity.value[passage_i]);
      if (pluck != null) {
        const temp = this.snap_range(pluck, 0);
        if (passage_i === 0) {
          entity.absolute_indices[0] = temp.absolute_indices[0];
        } else {
          entity.absolute_indices[1] = temp.absolute_indices[1];
        }
      }
    } else {
      const target_value = entity.value[entity_i];
      const absolute_indices = target_value.absolute_indices ?? entity.absolute_indices;
      entity.original_type = entity.type;
      entity.type = target_value.type;
      entity.absolute_indices = [
        absolute_indices[0],
        absolute_indices[1]
      ];
    }
    return entity;
  }
  // Snap the start/end index of the entity or surrounding passages when there's a lone book or invalid item in a sequence.
  snap_sequence(type, entity, osises, i, length) {
    const passages = entity.passages;
    if (passages == null || passages.length === 0) {
      return;
    }
    const passage = passages[i];
    if (passage == null || passage.absolute_indices == null) {
      return;
    }
    if (passage.absolute_indices[0] === entity.absolute_indices[0] && i < length - 1 && this.get_snap_sequence_i(passages, i, length) !== i) {
      const next_absolute_indices = passages[i + 1]?.absolute_indices;
      if (next_absolute_indices == null) {
        return;
      }
      entity.absolute_indices[0] = next_absolute_indices[0];
      this.remove_absolute_indices(passages, i + 1);
    } else if (passage.absolute_indices[1] === entity.absolute_indices[1] && i > 0) {
      const previous_absolute_indices = passages[i - 1]?.absolute_indices;
      entity.absolute_indices[1] = osises.length > 0 ? osises[osises.length - 1].indices[1] : previous_absolute_indices?.[1] ?? entity.absolute_indices[1];
    } else if (type === "book" && i < length - 1 && !this.starts_with_book(passages[i + 1])) {
      const next_absolute_indices = passages[i + 1].absolute_indices;
      if (next_absolute_indices != null) {
        next_absolute_indices[0] = passage.absolute_indices[0];
      }
    }
  }
  // Identify whether there are any valid items between the current item and the next book.
  get_snap_sequence_i(passages, passage_i, length) {
    for (let i = passage_i + 1; i < length; i++) {
      if (this.starts_with_book(passages[i])) {
        return i;
      }
      if (passages[i].valid.valid) {
        return passage_i;
      }
    }
    return passage_i;
  }
  // Given a passage, does it start with a book? It never takes a sequence as an argument.
  starts_with_book(passage) {
    if (passage.type?.substring(0, 1) === "b") {
      return true;
    }
    if ((passage.type === "range" || passage.type === "ff") && passage.start && passage.start.type && passage.start.type.substring(0, 1) === "b") {
      return true;
    }
    return false;
  }
  // Remove absolute indices from the given passage to the end of the sequence. We do this when we don't want to include the end of a sequence in the sequence (most likely because it's invalid or a book on its own).
  remove_absolute_indices(passages, passage_i) {
    const enclosed_indices = passages[passage_i]?.enclosed_absolute_indices;
    if (enclosed_indices == null || enclosed_indices[0] < 0) {
      return;
    }
    const [start, end] = enclosed_indices;
    for (const passage of passages.slice(passage_i)) {
      const passage_enclosed = passage.enclosed_absolute_indices;
      if (passage_enclosed != null && passage_enclosed[0] === start && passage_enclosed[1] === end) {
        passage.enclosed_absolute_indices = [-1, -1];
      } else {
        break;
      }
    }
  }
  add_books(books) {
    this.regexps_manager.add_books(books);
  }
  add_translations(translations2) {
    this.translations_manager.add_translations(translations2);
  }
};

// esm/lang/ascii.js
var ascii_exports = {};
__export(ascii_exports, {
  grammar_options: () => grammar_options,
  regexps: () => regexps,
  translations: () => translations
});
var bookPrefixes = { "DRUG": [1, 2, 7, 8, 26, 28, 62, 77, 116, 120, 154, 178, 197, 199, 222, 226, 237, 249, 251, 256, 282, 284, 305, 309, 320, 321, 324, 327, 331, 344, 379, 391, 410, 415, 419, 422, 427, 428, 438], "II.K": [1, 2, 8, 62, 72, 77, 116, 120, 151, 154, 178, 197, 199, 237, 249, 251, 284, 305, 309, 321, 324, 331, 379, 419, 428, 464], "IIKS": [1, 2, 8, 62, 77, 116, 120, 178, 197, 199, 284, 305, 309, 331, 379], "2.KS": [2, 7, 28, 116, 154, 197, 199, 256, 282, 284, 379, 391, 427, 428, 603], "2KSI": [2, 7, 28, 116, 154, 197, 199, 256, 282, 284, 379, 391, 427, 428], "KS.M": [3, 43, 279], "KSIE": [3, 10, 15, 38, 43, 49, 52, 74, 86, 126, 130, 142, 143, 145, 146, 149, 155, 165, 166, 170, 173, 185, 195, 200, 213, 227, 240, 241, 243, 254, 263, 264, 265, 266, 267, 269, 271, 279, 280, 300, 302, 335, 339, 365, 387, 391, 398, 404], "KSMA": [3, 279], "1.KS": [4, 9, 32, 127, 157, 196, 206, 264, 281, 283, 380, 385, 426, 429, 602], "1KSI": [4, 9, 32, 127, 157, 196, 206, 264, 281, 283, 380, 385, 426, 429], "I.KS": [4, 9, 32, 127, 157, 196, 206, 264, 281, 283, 380, 385, 426, 429, 602], "IKSI": [4, 9, 32, 127, 157, 196, 206, 264, 281, 283, 380, 385, 426, 429], "PIER": [4, 9, 27, 32, 127, 157, 196, 206, 225, 264, 281, 283, 308, 319, 326, 330, 334, 345, 348, 357, 380, 385, 414, 418, 421, 426, 429, 437], "IISA": [5, 8, 28, 62, 116, 136, 158, 197], "LIBE": [5, 16, 26, 35, 53, 56, 58, 76, 77, 97, 99, 119, 122, 146, 147, 157, 180, 200, 213, 218, 220, 229, 232, 252, 255, 256, 264, 268, 297, 300, 328, 330, 335, 338, 388, 425, 432], "MALA": [6, 30, 68, 130, 350, 430], "2KS.": [7, 282, 379, 391, 427, 428], "2KSE": 7, "II.E": [7, 26, 59, 123, 208, 299], "IIEZ": [7, 26, 59, 123, 208], "1KS.": [9, 281, 380, 385, 426, 429], "1KSE": 9, "IKS.": [9, 281, 380, 385, 426, 429], "IKSE": 9, "KS.J": [10, 143, 165, 243, 263, 339], "KSJE": 10, "(GAL": 11, "GALA": [11, 29, 44, 64, 91, 133, 156, 234, 235, 302, 322, 416], "(2CO": 12, "2COR": [12, 37, 72, 151, 237, 249, 309, 321, 415], "II.C": [12, 37, 72, 77, 151, 154, 237, 249, 284, 309, 321, 415, 428], "IICO": [12, 37, 72, 151, 154, 237, 249, 321, 415], "QORI": [12, 20], "III.": [13, 27, 48, 58, 60, 76, 79, 88, 119, 132, 141, 147, 206, 211, 223, 239, 278, 283, 318, 337, 412], "IIIM": [13, 48, 88, 141, 147, 211, 239, 278, 283, 284, 337, 379], "ANGL": 14, "LACA": 14, "LIST": [14, 64, 73, 81, 133, 134, 135, 171, 174, 202, 234, 238, 244, 245, 261, 262, 292, 295, 304, 323, 325, 333], "THEE": 14, "THEL": 14, "ISAM": [16, 32, 61, 127, 196], "JERE": [17, 39, 44, 47, 63, 129, 156, 171, 220, 346, 396], "LAME": [17, 44, 91, 235, 302], "TREN": [17, 364], "FOUR": [18, 89, 175, 268, 284, 338], "EPIS": [19, 24, 29, 47, 57, 69, 81, 87, 104, 106, 110, 132, 133, 134, 135, 138, 151, 162, 167, 171, 174, 187, 190, 222, 226, 244, 245, 248, 250, 251, 258, 276, 304, 318, 319, 320, 321, 323, 324, 326, 327, 333, 344, 345, 348, 357, 360], "(1CO": 20, "1COR": [20, 36, 150, 248, 253, 308, 348, 414], "II.P": [21, 31, 69, 136, 154, 199, 226, 237, 309, 327, 422, 428, 513], "IIPE": [21, 31, 69, 136, 226, 327, 422], "THEG": [22, 40, 67, 105, 124, 131, 144, 191, 198, 216, 231, 273, 291, 317, 332, 352, 376, 409, 413], "PROV": [23, 35, 74, 121, 201, 287], "(PHI": [24, 81], "PILI": [24, 28, 62, 116, 123, 136, 162, 197, 222, 282, 284, 293, 320, 321, 324, 327, 331, 344, 382, 415, 428, 438, 510, 524, 528], "ISAI": [25, 56, 115, 195], "YESH": [25, 195, 349, 368], "2.EZ": [26, 59, 123, 208, 299], "2EZD": [26, 59, 123, 299], "2K.E": [26, 59], "2KEZ": [26, 59], "DRUH": [26, 59, 97, 116, 120, 136, 154, 158, 197, 199, 222, 226, 237, 251, 282, 284, 305, 309, 320, 321, 324, 327, 331, 344, 379, 390, 391, 410, 415, 419, 422, 427, 428, 438], "EZDR": [26, 58, 66, 122, 209, 285], "1.EZ": [27, 58, 125, 210, 298], "1EZD": [27, 58, 125, 298], "1K.E": [27, 58], "1KEZ": [27, 58], "I.EZ": [27, 58, 125, 210, 298], "IEZD": [27, 58, 125, 298], "IIIE": [27, 58, 223], "PRVA": [27, 58, 138, 196, 225, 246, 248, 250, 253, 258, 281, 283, 308, 319, 326, 330, 334, 345, 348, 357], "PRVN": [27, 32, 50, 60, 61, 78, 100, 119, 127, 150, 157, 163, 169, 176, 190, 196, 206, 225, 246, 248, 250, 253, 264, 281, 319, 326, 330, 345, 348, 357], "PRVY": [27, 58, 225, 246, 281, 283, 308, 319, 326, 330, 334, 345, 348, 357], "2ISA": 28, "II.S": [28, 62, 116, 152, 197, 222, 251, 282, 320, 327, 344, 390, 487], "SECO": [28, 37, 72, 84, 116, 120, 123, 136, 151, 152, 154, 197, 199, 208, 222, 226, 229, 237, 249, 251, 259, 282, 284, 299, 309, 320, 321, 324, 327, 331, 344, 379, 390, 400, 410, 415, 419, 422, 427, 428, 438, 464, 487, 501, 504, 507, 513, 518, 524, 528], "BARU": [29, 73, 81, 118, 135, 161, 255, 262, 304, 318, 319, 320, 345, 348, 354, 357, 360, 415, 419, 420, 421, 422, 423, 438, 445], "LIVM": [30, 140], "PROP": [30, 75, 149, 214, 215, 221, 230, 233, 240, 241, 242, 243, 257, 267, 269, 300], "2.PE": [31, 69, 136, 226, 327, 422, 513], "2PET": [31, 69, 136, 226, 327, 422], "1ISA": 32, "FYRR": [32, 157, 283, 348, 357, 380, 414, 418, 421], "PRIM": [32, 125, 150, 163, 210, 228, 246, 250, 281, 283, 308, 319, 326, 330, 345, 369, 380, 411, 414, 418, 421, 426, 429, 437], "ADRO": 33, "S.PA": [33, 64, 73, 81, 87, 161, 259, 304, 353, 418, 437, 438, 504, 505], "ADPH": [34, 51], "PHIL": [34, 73, 81, 134, 153, 203, 204, 293, 294, 382], "1.CO": [36, 150, 248, 253, 308, 348, 414, 505], "1.KO": [36, 150, 196, 206, 248, 283, 348, 380, 414, 465], "1KOR": [36, 150, 248, 348, 414], "1ST.": [36, 83, 119, 125, 127, 138, 150, 157, 163, 190, 196, 206, 225, 228, 246, 248, 250, 253, 258, 281, 283, 298, 308, 319, 326, 330, 345, 348, 357, 369, 380, 399, 411, 414, 418, 421, 426, 429, 437, 465, 486, 500, 505, 508, 512, 521, 525, 529], "1STC": [36, 150, 157, 248, 253, 308, 348, 414, 429, 505, 525], "FIRS": [36, 83, 119, 125, 127, 138, 150, 157, 163, 190, 196, 206, 225, 228, 246, 248, 250, 253, 258, 281, 283, 298, 308, 319, 326, 330, 345, 348, 357, 369, 380, 399, 411, 414, 418, 421, 426, 429, 437, 465, 486, 500, 505, 508, 512, 521, 525, 529], "I.CO": [36, 150, 248, 253, 308, 348, 414, 505], "ICOR": [36, 150, 248, 253, 308, 348, 414], "2.CO": [37, 72, 151, 237, 249, 309, 321, 415, 504], "2.KO": [37, 72, 151, 197, 199, 249, 284, 321, 379, 415, 464], "2KOR": [37, 72, 151, 249, 321, 415], "2ND.": [37, 72, 84, 123, 151, 152, 154, 197, 199, 226, 229, 237, 249, 251, 259, 282, 284, 299, 309, 320, 321, 324, 327, 331, 344, 379, 400, 410, 415, 419, 422, 427, 428, 438, 464, 487, 501, 504, 507, 513, 518, 524, 528, 546, 572, 603, 608, 610], "2NDC": [37, 72, 151, 154, 237, 249, 309, 321, 415, 428, 504, 524], "KS.E": [38, 155, 300], "KSEZ": 38, "AKLA": [39, 364], "LIVJ": [39, 236, 242, 397, 432], "SULA": [39, 57, 64, 80, 105, 131, 134, 161, 174, 191, 234, 262, 293, 323, 353], "YIRM": [39, 63, 129, 220, 346, 396], "EW.M": [40, 216], "EWAN": [40, 216, 352], "EWMA": [40, 216, 376, 409], "GOSP": [40, 67, 124, 131, 198, 216, 231, 273, 291, 317, 332, 352, 376, 377, 409, 413, 457, 499, 503], "1MAC": [41, 83, 163, 228, 330, 426], "2MAC": [42, 84, 229, 331, 427], "II.M": [42, 84, 229, 256, 305, 309, 331, 344, 379, 391, 415, 427, 428], "IIMA": [42, 84, 229, 331, 427, 428], "KSMI": 43, "DEKL": 44, "KLAG": [44, 235, 302, 364], "PLAC": [44, 156, 364], "1I.K": [45, 78, 150, 348], "1IKR": [45, 78], "2I.K": [46, 77, 151, 321], "2IKR": [46, 77], "CART": [47, 61, 62, 128, 227, 235, 253, 279, 296, 363, 369, 379, 380, 390, 428, 441], "EP.O": 47, "EPOF": 47, "LET.": 47, "LETO": 47, "LETT": [47, 57, 81, 82, 133, 134, 135, 174, 244, 245, 304, 333, 360, 389], "LIHA": 47, "THIR": [48, 88, 147, 223, 239, 318, 337, 380, 412, 434], "KS.S": [49, 266], "KSSO": 49, "SOPH": [49, 240, 289, 374, 455], "TSEP": [49, 289], "1.PE": [50, 138, 225, 326, 421, 512], "1PET": [50, 138, 225, 326, 421], "I.PE": [50, 138, 225, 326, 421, 512], "IPET": [50, 138, 225, 326, 421], "KIRJ": [51, 64, 73, 118, 161, 174, 205, 238], "PAVL": [51, 73, 87, 106, 133, 161, 202, 238, 248, 250, 258, 321, 324, 344], "KS.Z": 52, "KSZA": 52, "QOHE": [53, 300, 372], "II.T": [54, 90, 104, 152, 162, 251, 259, 309, 324, 344, 419, 428, 438, 507, 528], "IITH": [54, 104, 152, 251, 324, 344, 438, 528], "ELCA": [55, 113, 184, 194], "ELHI": [55, 113, 194], "(ROM": 57, "ROMA": [57, 118, 202, 292], "ROMI": [57, 202, 292], "1.ES": [58, 125, 210, 298, 399, 484], "1ESD": [58, 66, 125, 210, 298, 399], "3.ES": [58, 125, 210, 298], "3ESD": [58, 125, 210], "ELSO": [58, 250, 281, 298, 308, 319, 326, 330, 334, 345, 348, 357, 369, 380, 414, 418, 426, 429, 437, 465, 486, 500, 505, 508, 512], "2.ES": [59, 107, 123, 208, 299, 400, 485], "2ESD": [59, 107, 123, 208, 299, 400], "4.ES": [59, 123, 208, 299], "4ESD": [59, 123, 208], "IIES": [59, 123, 208, 299], "MASO": [59, 251, 282, 299, 305, 309, 320, 321, 324, 327, 331, 344, 379, 390, 398, 415, 419, 427, 428, 438, 464, 487, 501, 504, 507, 513], "IIIK": [60, 76, 119, 206, 211, 239], "IIIR": [60, 119], "1.SA": [61, 127, 196, 281, 319, 369, 411, 421, 486], "1SAM": [61, 127, 196, 281, 369], "I.SA": [61, 127, 196, 281, 319, 369, 411, 421, 486], "2.SA": [62, 116, 197, 282, 320, 390, 410, 422, 487], "2SAM": [62, 116, 197, 282, 390], "II.R": [62, 116, 120, 197, 199, 284], "IIRE": [62, 116, 120, 197, 199, 284], "SAMU": [62, 116, 160, 196, 197, 281, 282, 369, 390], "ERM'": [63, 129, 220, 346], "ERM’": [63, 129, 220, 346], "ADGA": 64, "BREV": [64, 81, 135, 153, 238], "KEHI": [64, 73, 245, 251, 262, 292, 321, 345, 414], "LAYA": [64, 134, 135, 202, 245, 262, 333, 420], "PALL": [64, 73, 81, 109, 118, 161, 174, 353, 466], "PAUL": [64, 106, 118, 134, 153, 161, 238, 249, 251, 259, 321, 324, 344, 345, 348, 357], "WAGA": 64, "MICH": [65, 140, 221, 315, 405], "LIVE": [66, 137, 311, 349, 447], "DASE": [67, 80, 105, 273], "MATE": [67, 131, 224, 231, 301, 332, 409], "SAIN": [67, 131, 198, 231, 291, 317, 332, 352, 376, 377, 409, 413, 457, 499, 503], "ST.M": [67, 131, 231, 317, 332, 376, 409, 457, 499], "STMA": [67, 131, 231, 317, 332, 376, 409], "MAL’": [68, 350, 430], "JONA": [70, 143, 242, 303, 433], "PROR": [71, 130, 233, 255, 303, 340, 342, 347, 356], "SOFO": [71, 148, 240, 289, 374], "ZEPH": [71, 148, 240, 289], "IIKO": [72, 151, 199, 249, 284, 321, 379], "BREF": [73, 82, 133, 134, 153, 238, 245, 262, 292, 353], "FILI": [73, 134, 153, 203, 204, 293, 294, 382], "MGAT": [73, 118, 133, 161, 174, 203, 262, 322, 323], "WARA": [73, 81, 118, 135, 161, 202, 262, 304, 318, 319, 320, 345, 348, 357, 415, 419, 420, 421, 422, 438], "KS.P": [74, 200, 265, 398], "KSPR": 74, "MISH": [74, 121, 201, 287], "EZEC": [75, 137, 207, 288], "HEZE": 75, "IEZE": 75, "LAWI": [76, 141, 211, 278], "LEVI": [76, 141, 211, 278], "WAYY": 76, "2.KR": [77, 154, 199, 237, 284, 309, 379, 428, 464], "2CRO": [77, 154, 237, 309, 428], "2KRO": [77, 154, 199, 237, 284, 309, 428], "DIBR": [77, 78], "IICH": [77, 154, 237, 249, 309, 321, 428], "IICR": [77, 154, 237, 309], "IIKR": [77, 120, 154, 199, 237, 284, 309, 379], "1.KR": [78, 157, 206, 253, 283, 308, 380, 429, 465], "1CRO": [78, 157, 253, 308, 429], "1KRO": [78, 157, 206, 253, 283, 308, 429], "IIIJ": [79, 132, 223, 318, 412], "IIIS": [79, 237], "IIIY": [79, 132, 223], "EBAN": [80, 105, 124, 131, 144, 191, 231, 352, 392, 413], "ELEV": [80, 105, 131, 231, 291, 352], "MABU": [80, 105, 124, 131, 144, 231, 352, 392, 413], "MARC": [80, 144, 216, 317, 376], "FILE": [81, 153, 204, 294, 383], "PILE": [81, 294], "POSL": [81, 134, 135, 174, 234, 245, 292, 295, 304, 323, 333, 353, 371, 378, 382, 383, 416, 420, 431], "BRIE": 82, "EP.J": [82, 441], "EPIT": 82, "EPJE": [82, 441], "1.MA": [83, 163, 228, 330, 426, 521, 525], "1STM": [83, 163, 228, 330, 426, 521], "I.MA": [83, 163, 228, 330, 426, 521, 525], "IMAC": [83, 163, 228, 330, 426, 521], "2.MA": [84, 229, 331, 427, 518, 524], "2NDM": [84, 229, 331, 427, 518], "ZACH": [85, 149, 212, 290], "ZAKA": [85, 149, 212, 290], "ZEKA": [85, 212, 290], "KS.A": [86, 126, 241, 271], "KSAB": 86, "OBAD": [86, 139, 230, 342, 404], "(HEB": 87, "HEBR": [87, 135, 205, 295], "IB`R": 87, "MGAH": [87, 135, 205, 388], "3.MA": [88, 147, 239, 337, 434, 519], "3MAC": [88, 147, 239, 337, 434, 519], "3RD.": [88, 147, 239, 318, 337, 412, 434, 465, 502, 519], "3RDM": [88, 147, 239, 337, 434, 519], "4.MA": [89, 175, 268, 338, 435, 520], "4MAC": [89, 175, 268, 338, 435, 520], "4TH.": [89, 175, 268, 338, 435, 464, 520], "4THM": [89, 175, 268, 338, 435, 520], "IV.M": [89, 175, 247, 268, 335, 338, 394, 435, 464, 520], "IVMA": [89, 175, 268, 338, 435, 520], "2.TI": [90, 162, 259, 324, 419, 507], "2TIM": [90, 162, 259, 324, 419], "IITI": [90, 162, 259, 324, 419], "KITA": [91, 129, 147, 164, 192, 195, 196, 197, 206, 207, 208, 209, 210, 212, 214, 229, 232, 233, 240, 247, 254, 255, 257, 264, 268, 280, 281, 283, 300, 305, 306, 308, 315, 330, 336, 339, 340, 341, 342, 350, 351, 355, 358, 362, 379, 385, 387, 390, 391, 394, 398, 408, 425, 428, 433], "KLAA": [91, 302, 364], "LASE": 91, "MARA": [91, 156, 235, 302, 364, 376], "PSAL": [92, 128, 200, 286, 381], "SALM": [92, 128, 200, 274, 286, 381], "ECCL": [93, 99, 164, 173, 217, 269, 296, 300, 372], "NAHU": [94, 145, 233, 316, 406], "HAGG": [95, 126, 215, 347, 408], "TOBI": [96, 146, 227, 328, 424], "THEP": [98, 189, 272, 274], "ELEC": 99, "K.SI": [99, 164], "KNIH": [99, 164, 186, 201, 218, 255, 263, 286, 296, 300, 306, 354, 364, 385, 432, 479], "KSIR": [99, 164], "THEW": [99, 108, 186, 218], "WIJS": [99, 164, 279, 363], "1.TI": [100, 169, 258, 357, 418, 508], "1TIM": [100, 169, 258, 357, 418], "KISA": [101, 117], "HABA": [102, 170, 257, 356, 407], "THES": [103, 184, 194, 250, 251, 270, 275, 345, 392, 437], "(2TH": 104, "2.TH": [104, 152, 251, 344, 419, 438, 528, 608], "2THE": [104, 152, 251, 344, 438, 528], "IITE": [104, 152, 251, 344, 438, 528], "TAS`": [104, 112], "EVAN": [105, 124, 131, 144, 198, 216, 231, 273, 332, 352, 503], "(COL": 106, "COLO": [106, 174, 262, 353, 444], "QOLA": [106, 444], "(EPH": 110, "EPH`": 110, "ESTE": [111, 155, 159, 219, 232, 310, 311, 401], "KREI": [111, 125, 159], "(1TH": 112, "1.TH": [112, 190, 250, 345, 418, 437, 529, 607], "1THE": [112, 190, 250, 345, 437, 529], "I.TH": [112, 190, 250, 345, 418, 437, 529, 607], "ITHE": [112, 190, 250, 345, 437, 529], "CANT": [113, 194, 270, 274, 275, 313, 359, 384, 477], "HIMN": [113, 194, 275, 359], "SONG": [113, 184, 270, 275, 313, 359, 384], "APOC": [114, 181, 271, 306, 365], "ISAA": [115, 195], "ISAH": [115, 195], "ISAY": [115, 195], "KNJI": [115, 129, 137, 148, 173, 186, 212, 213, 241, 285, 296, 297, 303, 305, 314, 315, 316, 340, 342, 347, 350, 356, 358, 385, 388, 394, 401, 432, 440, 488], "2.RE": [116, 197, 199, 282, 284, 379], "2I.S": [116, 438], "2REG": [116, 197, 199, 284], "ANDR": [116, 123, 136, 178, 197, 226, 249, 251, 256, 259, 282, 284, 299, 305, 320, 321, 324, 327, 331, 344, 379, 390, 391, 410, 415, 419, 422, 427, 428, 438, 480, 518], "IIKI": [116, 120, 199, 249, 251, 259, 284, 379], "TOIN": [116, 197, 222, 299, 305, 320, 344, 379, 391, 410, 415, 419, 422, 427, 464, 507, 513, 524], "A'MA": [117, 224, 301, 392, 474], "AMAL": [117, 224, 301, 392], "A’MA": [117, 224, 301, 392, 474], "FAPT": [117, 224, 301, 392], "LOSH": [117, 224], "1REY": [119, 206, 283], "1STK": [119, 127, 206, 283, 380, 465], "TRZE": [119, 141, 206, 211, 223, 278, 283, 318, 337], "2REY": [120, 199, 284], "DESP": [121, 201], "ORDS": [121, 201, 287, 371], "PREV": [121, 201, 287], "PRVB": [121, 201, 287], "PRVE": [121, 201, 287], "PRZY": [121, 201, 287], "EZSD": [122, 209, 285], "2.O.": [123, 282, 320, 344, 379, 410, 415, 422, 427, 428, 438, 507, 518], "2.OE": 123, "2A.E": 123, "2AES": 123, "2D.E": 123, "2DE.": [123, 251, 282, 379, 410, 415, 419, 422, 427, 428, 438], "2DEE": 123, "2DES": [123, 282], "2E.E": [123, 208], "2EES": 123, "2EME": [123, 251, 282, 379, 410, 415, 419, 422, 427, 428, 438], "2NDE": [123, 299, 400], "2O.E": 123, "2OES": 123, "4.EZ": [123, 208], "4EZD": 123, "ANDE": [123, 197, 222, 226, 282, 320, 321, 324, 327, 344, 379, 390, 391, 410, 415, 419, 427, 428, 438, 464, 480, 487, 504, 507, 513], "DEUX": [123, 251, 282, 344, 379, 410, 415, 419, 422, 427, 428, 438], "ESDR": [123, 125, 209, 210, 285, 370], "FJER": [123, 299, 335, 338, 379, 394, 435], "IKAL": [123, 208, 229, 282, 284, 309, 320, 321, 324, 327, 331, 344], "IV.E": [123, 208], "IVES": [123, 208], "IVEZ": [123, 208, 351], "SEGU": [123, 197, 282, 320, 344, 379, 390, 410, 415, 419, 422, 427, 428, 438, 507, 518], "TWEE": [123, 208, 249, 251, 282, 284, 305, 309, 320, 321, 324, 327, 331, 344, 379, 390, 410, 415, 419, 422, 427, 428, 438, 464, 487, 504, 507, 513, 528], "VIER": [123, 208, 335, 338, 394, 435], "AZOR": [124, 317, 332, 352], "HETE": [124, 131, 144, 231, 281, 352, 380, 429], "INJI": [124, 144, 198, 216, 231, 273, 332, 352], "LUKA": [124, 198, 291], "LUQA": [124, 198, 291], "S.LU": [124, 198, 291], "SANL": 124, "1.O.": [125, 281, 319, 345, 380, 411, 414, 421, 426, 429, 437, 508, 521], "1.OE": 125, "1A.E": 125, "1AES": 125, "1E.E": [125, 210], "1EES": 125, "1ER.": [125, 250, 281, 380, 411, 414, 418, 421, 426, 429, 437], "1ERE": [125, 250, 281, 380, 411, 414, 418, 421, 426, 429, 437], "1O.E": 125, "1OES": 125, "1RE.": [125, 250, 281, 283, 308, 319, 326, 330, 345, 348, 357], "1REE": [125, 206, 283], "1STE": [125, 298, 399], "3.EZ": [125, 210], "3E.E": [125, 210, 298], "3EES": [125, 298], "3EZD": 125, "DERD": [125, 210, 278, 318, 337, 412, 434], "EERS": [125, 196, 210, 246, 248, 258, 283, 308, 326, 330, 334, 345, 348, 369, 380, 411, 414, 418, 421, 426, 429, 437, 465, 486, 505, 508, 512, 529], "I.ES": [125, 210, 298, 399], "IESD": [125, 210, 298, 399], "PREM": [125, 250, 281, 283, 308, 319, 326, 330, 345, 348, 357, 369, 380, 411, 414, 418, 421, 426, 429, 437], "TRED": [125, 132, 211, 223, 278, 298, 318, 337, 362, 380, 412, 434], "UNA.": [125, 210, 281, 308, 411, 414, 421, 426, 429, 437, 465, 505, 508, 521], "UNAE": [125, 210], "UNAN": [125, 210, 281, 308, 411, 414, 421, 426, 429, 437, 465, 505, 508, 521], "AGGE": [126, 215, 347, 408], "CHAG": 126, "KSAG": 126, "1.RE": [127, 196, 206, 281, 283, 380], "1I.S": [127, 437], "1REG": [127, 196, 206, 283], "ENSI": [127, 196, 246, 298, 319, 334, 345, 380, 385, 414, 418, 421, 426, 465, 508, 512, 525], "I.RE": [127, 196, 206, 281, 283, 380], "IREG": [127, 196, 206, 283], "LIBR": 128, "PLAS": [128, 200, 286, 381], "PLSS": [128, 200, 286, 381], "PSAM": [128, 200, 286, 381], "PSMA": [128, 200, 286, 381], "TEHI": [128, 381, 466], "AERM": [129, 220, 346], "ERME": [129, 220, 346], "ERMI": [129, 220, 346], "IERE": [129, 220, 346, 396], "JERM": [129, 346], "YRM'": [129, 220, 346, 396], "YRM’": [129, 220, 346, 396], "(MAT": 131, "MATT": [131, 231, 332, 409], "S.MA": [131, 144, 231, 317], "3.JO": [132, 223, 318, 412, 502], "3JOH": [132, 223, 318, 412], "HEEZ": 132, "HEZZ": 132, "IIIG": [132, 318], "IIIL": [132, 223], "JANO": [132, 222, 306, 318, 319, 320, 352, 413], "TRET": [132, 147, 206, 211, 223, 278, 318, 337, 362, 380, 412, 434], "YOHA": [132, 222, 223, 246, 273, 318, 319, 320, 352, 413], "DEBR": [133, 134, 135, 153, 174, 202, 203, 205, 238, 244, 245, 261, 262], "PHLI": [134, 203, 293, 294], "TAGA": [134, 202, 234, 245, 262, 293, 417], "WAFI": 134, "ADHE": 135, "AZSI": 135, "EBRA": [135, 205, 295], "EBRE": [135, 205, 295], "IBRA": [135, 205, 295], "(2PE": 136, "2PIE": [136, 226, 327, 422], "KEPH": [136, 138], "EZEK": [137, 207, 288], "EZEQ": [137, 207, 288], "HESE": [137, 207, 288, 373], "HIZQ": [137, 207, 288], "YEHE": [137, 288, 373], "(1PE": 138, "1PIE": [138, 225, 326, 421], "1STP": [138, 225, 308, 326, 421, 512], "ABDI": [139, 230, 342, 404], "MIIK": [140, 221, 315, 405], "3MOS": [141, 211, 278, 362], "MAMB": [141, 428, 525], "MOZE": [141, 247, 256, 278, 305, 334, 335, 336], "HOOS": [142, 214, 314, 395], "HOSE": [142, 214, 314, 395], "HOSH": [142, 214, 314, 395], "HOZI": [142, 214, 314, 395], "KS.O": [142, 365], "KSOZ": 142, "JOON": [143, 242, 303, 433, 503], "KSJO": [143, 165, 243, 339], "MARK": [144, 216, 317, 376], "SANM": [144, 231], "KS.N": [145, 185], "KSNA": 145, "KS.T": [146, 227], "KSTO": [146, 227], "MACH": [147, 229, 268, 330], "TERC": [147, 239, 318, 337, 380, 412, 434], "TERZ": [147, 210, 223, 318, 434], "LIVS": [148, 286], "SZEF": 148, "TZEF": [148, 240], "ZEFA": [148, 240, 289], "LIVZ": 149, "ZACC": [149, 212, 290], "ZECH": [149, 212, 290], "1IKO": [150, 348], "AVVA": [150, 190, 225, 246, 248, 250, 258, 281, 283, 319, 326, 345, 348, 357, 369, 380, 411, 414, 418, 421, 429, 437, 465, 486, 505, 512, 525], "I.KO": [150, 248, 283, 348, 380, 414, 465], "IKOR": [150, 248, 348, 414], "2IKO": [151, 321], "2.TE": [152, 251, 344, 438, 507, 528, 608], "2NDT": [152, 251, 259, 324, 344, 419, 438, 507, 528], "2TES": [152, 251, 344, 438, 528], "ADTH": [152, 250], "DOTH": [152, 251, 344, 438], "DOVO": [152, 222, 226, 249, 251, 282, 284, 320, 321, 324, 327, 344, 379, 390, 410, 415, 419, 422, 438, 464, 487, 504, 507, 513, 524], "IISO": [152, 251, 344], "KANG": [153, 304], "KAYF": 153, "TILL": 153, "2.CH": [154, 237, 309, 321, 415, 428, 524], "2.CR": [154, 237, 309, 428], "2CHR": [154, 237, 309, 428, 524], "II.L": [154, 222, 229, 237, 251, 320, 321, 324, 327, 344, 419], "IILJ": 154, "IIPA": [154, 199, 237, 309, 428], "ESTA": [155, 232, 311, 401], "KSES": 155, "EKAH": 156, "NUDU": 156, "PLAN": [156, 235, 302, 364], "SIRA": [156, 164, 217, 235, 296, 302, 386], "1.CH": [157, 253, 308, 348, 414, 429, 525], "1.CR": [157, 253, 308, 429], "1CHR": [157, 253, 308, 429, 525], "I.CH": [157, 253, 308, 348, 414, 429, 525], "I.CR": [157, 253, 308, 429], "I.KR": [157, 206, 253, 283, 308, 380, 429, 465], "ICHR": [157, 253, 308, 429, 525], "ICRO": [157, 253, 308, 429], "IKRO": [157, 253, 283, 308, 429], "2.JO": [158, 222, 320, 410, 501], "2JOH": [158, 222, 320, 410], "II.J": [158, 222, 320, 410, 501], "II.Y": [158, 222, 320], "IIJA": [158, 222, 320], "IIJO": [158, 222, 320, 410], "IIYO": [158, 222, 320], "NAA7": [158, 415, 419, 422, 438], "ESTH": [159, 219, 310, 311, 401], "THEA": [159, 224, 301], "ADEP": 161, "EPHE": [161, 245, 323, 417], "(2TI": 162, "TIMO": [162, 169, 324, 418, 419, 507, 508], "JESU": [164, 217, 296], "JEZU": 164, "LASA": [164, 279], "LESI": 164, "ORAT": [164, 272, 276, 312, 366, 372], "SAPI": [164, 218, 279, 363], "WISD": [164, 186, 218, 279], "JOOS": [165, 236, 297, 387], "JOZS": [165, 236, 297], "YEHO": [165, 236, 423, 514], "KS.B": 166, "KSBA": 166, "TITU": [167, 238, 304, 431], "RICH": [168, 266, 351, 388, 468], "(1TI": 169, "I.TI": [169, 258, 357, 418, 508], "ITIM": [169, 258, 357, 418], "KS.H": [170, 254], "KSHA": 170, "LETJ": 171, "LLYT": 171, "PISM": 171, "DASG": [172, 272, 312], "PRMA": [172, 272, 307], "ECLE": [173, 217, 269, 300], "PRED": [173, 269, 300, 372], "SAAR": [173, 269, 300, 372, 491], "ADCO": [174, 249, 348], "KOLO": [174, 262, 353, 444], "QUAR": [175, 208, 379, 435], "1.JO": [176, 246, 319, 411, 500], "1JOH": [176, 246, 319, 411], "KOIR": [176, 414, 418, 421, 437], "1MOS": [177, 264, 334, 385], "FORS": [177, 196, 264, 298, 319, 326, 345, 348, 357, 380, 385, 429, 479, 521], "2MOS": [178, 256, 305, 391], "4MOS": [179, 247, 335, 394], "BEMI": [179, 394], "IV.K": [179, 199, 335, 379, 435, 464], "IVKS": [179, 199, 335, 379, 435], "5MOS": [180, 265, 336, 398], "DEBA": 180, "DEUT": [180, 265, 336, 398], "SHAR": [180, 476], "(REV": 181, "APOK": [181, 271, 306, 365], "ELAP": [181, 271, 306], "HAZO": 181, "JOHA": [181, 222, 223, 271, 306, 318, 319, 320, 352, 413], "MAKA": [181, 271, 306, 365], "REVE": [181, 271, 306], "THER": [181, 219], "JUDA": [182, 261, 333, 423], "JOEL": [183, 243, 340, 397], "ANGA": [184, 270, 313, 384, 477], "SHIR": [184, 313, 384], "KSNE": 185, "NAHE": [185, 252, 355, 440], "ANGK": [186, 217, 218], "SALO": [186, 201, 218, 279, 363], "VIIS": [186, 279], "VISH": [186, 218, 279], "WEIS": [186, 218, 279], "JAKO": [187, 244, 325, 420], "DANI": [188, 260, 267, 358, 361, 442], "ANGP": [189, 272, 402], "LAPR": [189, 272], "1.TE": [190, 250, 345, 437, 508, 529, 607], "1STT": [190, 250, 258, 345, 357, 418, 437, 508, 529], "1TES": [190, 250, 345, 437, 529], "I.TE": [190, 250, 345, 437, 529, 607], "ITES": [190, 250, 345, 437, 529], "YEKT": [190, 250, 345, 357, 418, 437, 508, 525], "ZSUZ": [193, 260, 343, 436], "ESAI": [195, 349, 368], "EZSA": [195, 349], "ISAJ": 195, "ISHA": [195, 349], "JESA": [195, 349, 368], "KS.I": [195, 339], "KSIZ": 195, "1E.S": [196, 281, 437, 486], "1ESA": [196, 281, 369], "1KON": [196, 206, 283, 380], "1RES": [196, 283], "1STS": [196, 281, 369, 486], "IKIN": [196, 206, 283, 380], "KWAN": [196, 210, 250, 281, 308, 319, 326, 345, 348, 357, 369, 380, 411, 414, 418, 421, 426, 429, 437], "SHEM": [196, 197, 256, 391, 480], "2E.S": [197, 282, 438, 487], "2ESA": [197, 282, 390], "2KON": [197, 199, 284, 379], "2NDK": [197, 199, 284, 379, 464, 603], "2NDS": [197, 282, 487, 546], "IIKN": [197, 199, 284, 305, 309, 379], "IISM": [197, 282], "(LUK": 198, "LLUK": 198, "LUCA": [198, 291], "LUUK": [198, 291, 377], "ST.L": [198, 291, 377], "STLU": [198, 291, 377], "UNGJ": [198, 216, 231, 352], "VANG": [198, 216, 231, 273], "2KOE": [199, 284, 379], "2KRA": [199, 284, 379], "2RAJ": [199, 284, 379], "2REE": [199, 284], "2RYE": [199, 284], "4.KS": [199, 247, 379, 394, 435], "4KSI": [199, 247, 379, 394, 435], "CZWA": [199, 247, 335, 379, 394, 435], "IIBR": 199, "MELA": [199, 206, 283, 284, 379, 380, 430], "KSPS": 200, "MAZA": [200, 286, 381], "MAZM": [200, 286, 381], "MGAS": 200, "PASL": [200, 286], "PLAM": [200, 286], "PLSA": [200, 286, 381], "PSAU": [200, 286, 381], "PSLA": [200, 286, 381], "PSLM": [200, 286], "ZABU": [200, 286], "ZSOL": [200, 286, 381], "AMSA": [201, 287, 371], "AMTH": [201, 287, 371], "K.PR": 201, "KPRI": 201, "MUDR": [201, 218, 279, 523], "PRIS": [201, 287, 371], "ROME": [202, 292], "ROMK": [202, 292], "ROOM": [202, 292, 378], "WARO": 202, "MGAF": 203, "PHLP": [203, 293], "PHLM": [204, 294], "CIBR": 205, "EBRI": [205, 295], "HEEB": 205, "HIBR": [205, 295], "HWEB": 205, "IBRI": [205, 295], "MGAE": [205, 245, 417], "WAEB": 205, "ZSID": [205, 295, 389, 475], "1KOE": [206, 283, 380], "1KRA": [206, 283, 380], "1RAJ": [206, 283, 380], "1RYE": [206, 283], "3.KS": [206, 211, 362, 380, 434], "3KSI": [206, 211, 362, 380, 434], "IKRA": [206, 283, 380], "REGU": [206, 284, 380], "HIZK": [207, 288], "JEZE": 207, "2EEZ": 208, "2EZR": 208, "4EZR": 208, "EZRA": [208, 209, 210, 285], "ZWEI": [208, 282, 299, 305, 320, 324, 331, 344, 379, 391, 415, 422, 427, 428, 464, 480, 504], "'EZR": 209, "ESRA": [209, 285, 370], "IZIR": [209, 285, 370], "IZRA": [209, 285], "JEZD": 209, "’EZR": 209, "1EEZ": 210, "1EZR": 210, "3EEZ": 210, "3EZR": 210, "3RDE": 210, "ERST": [210, 281, 298, 319, 330, 334, 345, 357, 380, 385, 414, 421, 426, 429, 465, 479, 505], "IEZR": 210, "3.MO": [211, 278, 362, 447, 598], "3MOJ": [211, 278, 362], "3MOO": [211, 278, 362], "LAVI": [211, 278, 362], "WALA": 211, "SAKA": [212, 290, 375], "ZACA": [212, 290], "ZAHA": [212, 290], "ZAKH": [212, 290], "ZAKK": [212, 290], "KS.R": [213, 264, 280], "KSRU": [213, 280], "RUTA": [213, 280], "RUTH": [213, 280], "RUTS": [213, 280], "RUUT": [213, 280, 367], "URUT": [213, 280], "HOZE": 214, "OSEE": [214, 473], "OZEA": [214, 314], "JEVA": [216, 291, 409, 503], "MARQ": [216, 317, 376], "BENS": [217, 296], "EKLE": [217, 269, 296, 300], "KARU": [217, 218, 279, 363], "MADR": [217, 279, 523], "SAGE": [217, 279, 523], "DEWI": 218, "KAAL": [218, 300], "MOUD": [218, 279], "SALA": [218, 313, 402], "SPEK": 218, "VISD": [218, 279, 363], "ADDI": 219, "DARN": 219, "DENG": 219, "ESZT": [219, 311, 401, 489], "GRAE": 219, "GREC": 219, "GREE": [219, 310, 439], "GRES": [219, 310], "YRYC": 219, "ARMI": [220, 346, 396], "IRME": [220, 346, 396], "IRMI": [220, 346, 396], "YERM": 220, "YRME": [220, 346, 396], "YRMI": [220, 346, 396], "MICA": [221, 315, 405], "MIKA": [221, 271, 315, 405], "MIKE": [221, 315, 405], "MIKH": [221, 315, 405], "(2JO": 222, "2.JA": [222, 320, 410], "2.YO": [222, 320, 410], "2JAN": [222, 320, 410], "2STJ": 222, "2YOH": [222, 320, 410], "2YOO": [222, 320], "DETW": [222, 226, 249, 251, 259], "DOYO": [222, 320], "II.G": [222, 410], "IIGI": [222, 410], "IILI": [222, 251, 320, 321, 324, 327, 344, 419], "YOOX": [222, 223, 246, 352, 413], "(3JO": 223, "3.JA": [223, 318, 412], "3.YO": [223, 318, 412], "3E.J": [223, 318, 412], "3EJO": [223, 318, 412], "3JAN": [223, 318, 412], "3STJ": 223, "3YOH": [223, 318, 412], "3YOO": [223, 318], "DEDE": 223, "IIII": [223, 318, 412], "IOAN": [223, 317, 320, 411, 503, 564], "JOAN": [223, 320, 411, 503], "KOLM": [223, 275, 278, 318, 359, 362, 434, 443], "SEHY": [223, 318, 412], "SEVO": [223, 318, 412], "SEYO": [223, 318], "YOCH": [223, 320, 411, 413, 503], "ACTA": [224, 301, 392], "ACTS": [224, 301, 392], "AZAP": [224, 301], "DEHA": 224, "DZIE": [224, 301, 392], "HECH": [224, 301, 392], "KARH": [224, 301, 392], "MGAG": [224, 301, 392], "TRAV": [224, 301, 392], "YRAC": 224, "1PAT": [225, 326, 421], "1PED": [225, 326, 421], "DEEE": [225, 246, 248, 250, 258], "ISAN": [225, 246], "YEKP": [225, 283, 326, 421, 465, 512], "2NDP": [226, 309, 327, 422, 513, 572], "2PAT": [226, 327, 422], "2PED": [226, 327, 422], "DOPA": [226, 284, 327, 422, 464], "DOPE": [226, 327, 422, 513], "II.B": [226, 284, 379, 428, 464, 513], "IIBU": [226, 513], "IIPI": [226, 327, 422], "PETE": [226, 326, 327, 421], "1MAK": [228, 330, 426], "IMAK": [228, 330, 426], "2MAK": [229, 331, 427], "COBA": [230, 342], "OOBA": 230, "MATH": [231, 332, 409], "AEST": 232, "BARO": [235, 302, 364], "ERMM": [235, 346], "LAMA": [235, 302], "LAMI": [235, 302], "SOUG": [235, 302, 364, 448], "JOSV": [236, 297, 387], "JOZU": [236, 297], "Y'HO": 236, "YAHO": [236, 297, 333, 387, 423, 514], "Y’HO": 236, "2.LJ": 237, "2.PA": [237, 284, 309, 422, 428, 524], "2CHO": [237, 309, 321, 415], "2E.K": [237, 249, 284, 309, 321, 379, 415, 428, 464], "2EKR": [237, 309, 428], "2LJE": [237, 524], "2PAR": [237, 284, 309, 428], "IILE": 237, "PARA": [237, 308, 388, 392, 429], "(TIT": 238, "ADTI": [238, 259, 357], "TITO": [238, 304, 431], "3MAK": [239, 337, 434], "IIIW": 239, "MAKK": [239, 331, 338, 426], "WAMA": [239, 331, 338, 426], "SEFA": [240, 289, 374], "ZEFE": [240, 289], "AAMO": [241, 341, 403], "AMOS": [241, 341, 403], "KSAM": 241, "YONA": [242, 303, 433], "YOON": [242, 303, 433], "(JAM": 244, "DEAL": [244, 261], "IACO": [244, 325, 420], "JACO": [244, 420], "JAKU": [244, 325, 420], "SANT": [244, 511], "STJA": 244, "YA‛A": 244, "AFIS": [245, 323, 417], "EFES": [245, 323, 417], "EFEZ": [245, 323, 417], "EPHS": [245, 323, 417], "WAEF": 245, "(1JO": 246, "1.JA": [246, 319, 411], "1.YO": [246, 319, 411], "1JAN": [246, 319, 411], "1STJ": [246, 319, 411, 500], "1YOH": [246, 319, 411], "1YOO": [246, 319], "I.JA": [246, 319, 411], "I.JO": [246, 319, 411, 500], "I.YO": [246, 319, 411], "IJAN": [246, 319, 411], "IJOH": [246, 319, 411], "IYOH": [246, 319, 411], "IYOO": [246, 319], "YEKY": [246, 319, 411], "4.MO": [247, 335, 394, 471, 541], "4MOJ": [247, 335, 394], "4MOO": [247, 335, 394], "IVMO": [247, 335, 394, 471], "LIVR": [247, 367], "MGAN": [247, 335], "NUMB": [247, 335, 394], "1E.K": [248, 253, 283, 308, 348, 380, 414, 429, 465], "1EKO": [248, 283, 348, 380, 414, 465], "YEKC": [248, 348, 414, 505], "2EKO": [249, 284, 321, 379, 415, 464], "DOCO": [249, 321, 415, 504], "1.SO": [250, 345, 437], "1ERT": [250, 345, 418], "1RET": [250, 345, 357], "1SOL": [250, 345, 437], "I.SO": [250, 345, 437], "ISOL": [250, 345, 437], "2.SO": [251, 344, 438], "2D.T": [251, 419, 438], "2DET": [251, 419, 438], "2DTH": [251, 438], "2E.T": [251, 324, 344, 419, 438, 507, 528], "2ETH": [251, 344, 438], "2SOL": [251, 344, 438], "DOTE": [251, 344, 438], "NAHI": [252, 355, 440], "NEEM": [252, 355, 440, 488], "NEHE": [252, 355, 440], "1.LJ": 253, "1.PA": [253, 283, 308, 421, 429, 525], "1CHO": [253, 308, 348, 414], "1EKR": [253, 308, 429], "1LJE": [253, 525], "1PAR": [253, 283, 308, 429], "HANI": [253, 524], "I.LJ": 253, "I.PA": [253, 283, 308, 429, 525], "ICHO": [253, 308, 348, 414], "ILJE": 253, "IPAR": [253, 283, 308, 429], "JOBI": [254, 339, 432], "KSHI": 254, "2.MO": [256, 305, 391, 480, 540], "2MOJ": [256, 305, 391], "2MOO": [256, 305, 391], "IIMO": [256, 305, 391], "KHOR": [256, 305, 391, 480], "CHAB": 257, "1I.T": [258, 345], "1ITI": [258, 308, 429], "2I.T": [259, 344], "2ITI": [259, 309, 428], "HIST": [260, 343, 446], "SHOS": 260, "SUZA": [260, 343], "SANJ": [261, 413], "MGAK": [262, 371, 444], "JUDI": [263, 329, 333, 388, 423, 425], "K.JU": 263, "KJUD": 263, "KSJU": 263, "1.MO": [264, 334, 385, 479, 539], "1MOJ": [264, 334, 385], "1MOO": [264, 334, 385], "BERE": [264, 334], "FYRS": [264, 319, 385, 426], "KSRO": 264, "UTPA": [264, 334, 385, 479], "5.KS": [265, 398], "5.MO": [265, 336, 398, 476, 543], "5KSI": [265, 398], "5MOJ": [265, 336, 398], "5MOO": [265, 336, 398], "FIMM": [265, 476], "KSPO": [265, 398], "LIGJ": 265, "PIAT": [265, 336, 398], "V.KS": [265, 398], "VKSI": [265, 398], "DOMM": [266, 351, 388, 468], "JUDE": [266, 351, 423], "KSSE": 266, "SHOP": 266, "KS.D": 267, "KSDA": 267, "4MAK": [268, 338, 435], "ANGM": [269, 301, 392], "APRE": 269, "DEPR": 269, "EKLI": [269, 296], "KAZN": [269, 300, 372], "KS.K": [269, 300], "KSKA": 269, "UPAD": [269, 300, 372], "YPRE": 269, "AWIT": [270, 313, 359, 384, 443, 530, 536], "GHAZ": [270, 313, 384], "HETH": 270, "HOGA": [270, 384, 477], "PISE": [270, 275, 313], "VELP": [270, 313, 477], "AJEL": 271, "DEOP": 271, "ILME": [271, 306], "KSAP": 271, "OBJA": [271, 306, 365], "REVA": [271, 306], "REVL": [271, 306], "REVO": [271, 306], "ZJAV": [271, 306, 365], "ZJEV": [271, 306, 365], "GEBE": [272, 307, 402], "GWED": [272, 307, 535], "LAOR": 272, "ORAZ": [272, 307, 402, 535], "AZAR": [274, 312, 402], "MODL": [274, 307], "ORAC": [274, 307], "PANA": [274, 307, 364, 448], "PIES": [274, 313, 359, 384, 477], "PRAY": [274, 307, 312], "PRIE": [274, 307], "PROF": [274, 307, 312], "GESA": [275, 359, 443], "WIMB": [275, 384], "ISA": [277, 368], "3E.M": [278, 337, 362, 380, 434, 447, 519], "3EMO": [278, 362, 447], "3MOZ": [278, 362], "DRIT": [278, 318, 337, 362, 434], "HARM": [278, 318, 337, 412, 434], "IMAM": [278, 362, 525], "LAAW": [278, 362], "LAVY": [278, 362], "LAWA": 278, "LAWE": 278, "LAWY": 278, "LEBI": 278, "LEFI": 278, "LEVE": [278, 295], "LEVY": 278, "LIVP": [278, 287], "VAYI": [278, 362, 447], "BOLC": [279, 363], "DOET": [279, 363], "HEKI": [279, 363], "HETB": 279, "INTE": 279, "KEBI": [279, 363], "SABE": [279, 363], "WISO": 279, "ROOT": [280, 367], "RUT(": 280, "RUTE": 280, "RUTI": 280, "1.KI": [281, 283, 345, 380, 414, 418, 465, 602], "1.KN": [281, 283, 369, 380, 385, 429, 465, 525, 602], "1.OS": [281, 319, 411, 421], "1A.S": 281, "1ASA": 281, "1ERS": 281, "1K.S": [281, 437], "1KIN": [281, 283, 380, 465], "1KNI": [281, 380, 385, 429], "1KSA": 281, "1KSS": 281, "1O.S": [281, 319, 411, 421], "1OSA": [281, 319, 411, 421], "1REI": [281, 283], "I.KI": [281, 283, 345, 380, 414, 418, 465, 602], "I.KN": [281, 380, 385, 429, 465, 602], "IKNI": [281, 380, 385, 429], "IKSS": 281, "IREI": [281, 283], "ISMA": 281, "SAME": [281, 282], "SH'M": [281, 390, 391], "SHMU": [281, 390, 486], "SH’M": [281, 390, 391], "UNAS": [281, 414], "YEKS": [281, 369, 486], "2.KI": [282, 284, 344, 379, 415, 419, 464, 603], "2.KN": [282, 284, 379, 390, 391, 428, 464, 524, 603], "2.OS": [282, 320, 410, 422], "2A.S": 282, "2ASA": 282, "2D.S": 282, "2DSA": 282, "2K.S": [282, 438], "2KIN": [282, 284, 379, 464], "2KNI": [282, 379, 391, 428], "2KSA": 282, "2KSS": 282, "2O.S": [282, 320, 410, 422], "2OSA": [282, 320, 410, 422], "2REI": [282, 284], "DOSA": [282, 390, 487], "HETT": [282, 379, 428], "II.D": [282, 284, 309], "1BRE": [283, 380], "1IMP": [283, 380, 465], "1KIS": 283, "1PAD": [283, 380], "1RER": 283, "1RYS": 283, "3.RE": [283, 380], "3REG": [283, 380], "BOQO": [283, 379], "IBRE": 283, "IKIG": [283, 380], "IKIR": [283, 345, 348, 357, 380], "IKIS": 283, "IKNG": [283, 380], "IKON": [283, 380], "IREY": 283, "M'LA": [283, 379], "M’LA": [283, 379], "2BRE": [284, 379], "2IMP": [284, 379, 464], "2KIS": 284, "2PAD": [284, 379], "2RES": 284, "2RYS": 284, "4.RE": [284, 379], "4REG": [284, 379], "II.F": 284, "II.I": [284, 309, 320, 379, 410, 501], "II.W": [284, 321, 331, 344, 415, 464], "IIAI": [284, 428], "IICA": 284, "IIFA": 284, "IIKG": [284, 379], "IIKU": [284, 379], "IIRO": 284, "IIWA": [284, 321, 331, 344, 379, 415, 464], "IV.R": [284, 379], "IVRE": [284, 379], "WAFA": [284, 380], "CESR": [285, 370], "K.ZA": 286, "KZAL": 286, "MEZA": [286, 381], "MEZM": [286, 381], "MIZA": [286, 381], "PLAA": [286, 381], "PLMS": 286, "PLSM": [286, 381], "PSAA": [286, 381], "PSML": [286, 381], "SABU": [286, 381], "ZABO": 286, "ZALM": [286, 381], "APEL": 287, "HITO": [287, 371], "IZRE": 287, "LEEM": [287, 371], "MGAP": [287, 302, 364, 382], "MITH": [287, 371], "PILD": 287, "PRIC": 287, "PROB": 287, "SANA": [287, 371, 451], "SPRE": 287, "SPRI": 287, "SPRU": 287, "SURA": [287, 360], "ESEK": [288, 373, 531], "EXII": [288, 373], "EZEE": 288, "EZEI": 288, "EZII": [288, 373], "YECH": 288, "SEFF": [289, 374], "SZOF": [289, 374], "TZ'F": 289, "TZ’F": 289, "ZAFA": [289, 374], "ZAPH": [289, 374], "ZEF-": 289, "ZEFI": 289, "ZEPA": 289, "ZOFE": [289, 374], "ZOFO": [289, 374], "Z'KH": 290, "ZEKH": 290, "Z’KH": 290, "LOOQ": [291, 377, 458], "LUKE": 291, "LUKI": 291, "RMNS": 292, "ROEM": [292, 378], "ROMS": 292, "ROMY": 292, "RUMI": 292, "RZYM": [292, 378], "WARU": 292, "FILM": 294, "FLMN": 294, "PHLE": 294, "PILM": 294, "EPIR": 295, "HBRE": 295, "HEBE": [295, 389], "HEBO": [295, 389], "HEBW": [295, 389], "HEPR": [295, 389], "IBRN": 295, "JEES": 296, "K.EK": 296, "KEKL": 296, "SYRA": 296, "YOSH": [296, 297, 387], "GIOS": 297, "IOSU": [297, 387], "JOSH": [297, 387], "JOSU": [297, 387], "JOZY": 297, "1ESR": [298, 399], "3ESR": 298, "IESR": 298, "2ESR": [299, 400], "4ESR": 299, "FJAR": [299, 394, 471, 520], "ECLI": 300, "ERAN": [300, 372], "FORK": [300, 372, 491], "JAM'": [300, 372], "JAM3": [300, 372], "JAMA": [300, 372], "JAM’": [300, 372], "JURU": 300, "K.KA": 300, "KKAZ": 300, "KOHE": [300, 372], "KSEK": 300, "KSKO": 300, "LIVF": 300, "MANG": [300, 372], "PREG": [300, 307, 312, 372], "(ACT": 301, "ACTE": [301, 392], "ACTO": [301, 392], "ACTU": [301, 392], "AKSY": 301, "AMAA": [301, 392, 474], "APOS": [301, 392], "DIJA": 301, "DJEL": [301, 392], "FALI": [301, 392], "FATT": 301, "GEVU": [301, 392], "GWEI": [301, 392], "HAND": [301, 392, 474], "KISP": 301, "KISR": 301, "LELA": 301, "MA`A": 301, "PRES": 301, "VEPR": [301, 392], "CHAN": [302, 313, 477], "EIKH": [302, 448], "ERMZ": 302, "KS.L": [302, 335], "KSLA": 302, "MAOM": [302, 364], "MGAL": 302, "PULA": 302, "RATA": [302, 364], "YARM": [302, 346, 396], "ZALO": [302, 364], "IONA": [303, 433, 494], "JONI": [303, 433], "JOUN": [303, 433, 494], "YONU": [303, 433], "YOUN": [303, 433, 494], "YUNI": [303, 433], "KAYT": 304, "TITA": [304, 431], "TITI": [304, 431], "2E.M": [305, 331, 379, 427], "2EMO": 305, "2MOZ": [305, 391], "EGZO": [305, 391], "EXOD": [305, 391], "IESI": 305, "IZLA": 305, "AABE": 306, "APEN": [306, 365], "DATG": [306, 365], "GIPA": [306, 365], "JELE": [306, 365], "MUKA": [306, 365, 449, 581], "OPEN": [306, 365, 449], "OPIN": [306, 365], "OTKR": [306, 365], "UFUN": [306, 365], "ZBUL": 306, "DALA": 307, "DASA": 307, "DOAM": [307, 366], "MANA": [307, 366], "PR.M": [307, 366], "PREC": 307, "RUGA": [307, 312], "1.IT": [308, 429], "1.LE": 308, "1AIK": [308, 429, 525], "1IST": [308, 429], "1K.P": [308, 421], "1KPA": 308, "1LET": 308, "1MGA": [308, 429, 437, 465, 505, 521], "1REC": [308, 348], "CHOR": [308, 414, 429, 505], "CHRO": [308, 429], "CORO": [308, 429], "CRON": [308, 429], "DIVR": [308, 309, 428, 429], "I.LE": 308, "IIST": 308, "ILET": 308, "LJET": [308, 309], "TAAR": [308, 428, 429], "UNAC": [308, 429, 505], "2.IT": [309, 428], "2.LE": 309, "2AIK": [309, 428, 524], "2IST": [309, 428], "2K.P": [309, 422], "2KPA": 309, "2LET": 309, "2MGA": [309, 428, 438, 464, 504, 518], "II.H": [309, 379], "IIHR": 309, "IIKW": [309, 428], "IIMG": [309, 344, 379, 415, 427], "IITA": [309, 428, 524], "KRON": [309, 429], "ESTG": [310, 439], "ESTY": [310, 439], "GKES": [310, 439], "KRES": 310, "DOAA": [312, 402, 535], "PRAZ": [312, 402], "CANI": [313, 477], "GABA": [313, 384], "HOHE": [313, 384, 477], "HOOG": [313, 384], "PISN": 313, "RESH": 313, "HOSI": [314, 395], "HUSH": [314, 395, 473], "HUZA": [314, 395], "LIVO": 314, "MIKI": [315, 405], "LIVN": [316, 440], "NACH": [316, 406, 496], "NAHO": [316, 406], "(MAR": 317, "MRCO": 317, "STMR": [317, 376], "3.GI": [318, 502], "3.GJ": 318, "3.LI": [318, 412], "3.O.": [318, 412, 434, 519], "3.OS": [318, 412], "3.SA": [318, 412], "3E.G": 318, "3EGJ": 318, "3GIO": 318, "3GJO": 318, "3I.G": 318, "3IGJ": 318, "3JON": 318, "3JOV": [318, 443], "3LIS": [318, 412], "3O.S": [318, 412], "3OSA": [318, 412], "3RDJ": [318, 412, 502], "3SAN": [318, 412], "3YOC": [318, 412], "3YUH": [318, 412], "SEYU": [318, 412], "TATU": [318, 412, 434], "TREC": [318, 412, 434], "YUHA": [318, 410, 411, 413, 503], "1.GI": [319, 500], "1.GJ": 319, "1.LI": [319, 345, 411, 414, 418, 421, 437], "1E.G": 319, "1E.J": [319, 411], "1EGJ": 319, "1EJO": [319, 411], "1GIO": 319, "1GJO": 319, "1I.G": 319, "1IGJ": 319, "1JON": 319, "1JOV": 319, "1LIS": [319, 345, 411, 414, 418, 421, 437], "1REJ": 319, "1SAN": [319, 411, 421], "1YOC": [319, 411], "1YUH": [319, 411], "I.GI": [319, 500], "I.LI": [319, 330, 345, 411, 414, 418, 421, 437], "IEPI": 319, "IGIO": 319, "IJON": 319, "ILIS": [319, 345, 411, 414, 418, 421, 437], "2.GI": [320, 501], "2.GJ": 320, "2.LI": [320, 344, 410, 415, 419, 422, 438], "2E.G": 320, "2E.J": [320, 410], "2EGJ": 320, "2EJO": [320, 410], "2GIO": 320, "2GJO": 320, "2I.G": 320, "2IGJ": 320, "2JON": 320, "2JOV": 320, "2LIS": [320, 344, 410, 415, 419, 422, 438], "2NDJ": [320, 410, 501], "2SAN": [320, 410, 422], "2YOC": [320, 410], "2YUH": [320, 410], "DOYU": [320, 410], "IIEP": [320, 327], "IIIO": [320, 410], "IIIV": [320, 410], "IIJE": 320, "IIJH": [320, 410], "IIJP": 320, "IIJU": 320, "2E.C": [321, 415, 428, 504], "2ECO": [321, 415, 504], "2QRN": [321, 415], "CORI": [321, 348, 414, 505], "PALM": [321, 324, 344, 381], "WAKO": [321, 353, 414], "GHAL": [322, 416], "AFES": [323, 417, 506], "AFSI": [323, 506], "EFIS": [323, 417], "EHPI": 323, "EPHI": [323, 417], "IAFI": 323, "2ETI": [324, 419, 507], "DOTI": [324, 419, 507], "DOVV": [324, 422, 438, 501, 524, 546, 572], "IITY": 324, "GIAC": 325, "JAAK": [325, 420, 511], "JACQ": [325, 420], "JAKA": [325, 375, 420], "JAME": [325, 420], "TIAG": 325, "YACQ": [325, 420], "YAKO": [325, 420, 511], "YAKU": [325, 420, 511], "1.BU": [326, 479, 571], "1.PI": [326, 421, 512], "1BUT": [326, 571], "1E.P": [326, 421, 512], "1EPE": [326, 421, 512], "1PHI": [326, 421], "1PIO": [326, 421], "1PJE": [326, 421], "1PTR": [326, 421], "1REP": 326, "BUTR": [326, 327], "I.BU": [326, 571], "I.PI": [326, 421, 512], "IBUT": [326, 571], "IPED": [326, 421], "IPIE": [326, 421, 512], "IPIO": [326, 421], "PETR": [326, 327, 421, 422], "2.BU": [327, 480, 572], "2.PI": [327, 422, 513], "2BUT": [327, 572], "2E.P": [327, 422, 513], "2EPE": [327, 422, 513], "2PHI": [327, 422], "2PIO": [327, 422], "2PJE": [327, 422], "2PTR": [327, 422], "DOPT": [327, 422], "IIPH": 327, "IIPT": [327, 422], "JUDT": [329, 425], "JUDY": [329, 423], "YUDI": [329, 425, 516], "1E.M": [330, 334, 380, 426], "1EMA": [330, 426], "1ERM": 330, "1REM": 330, "2EMA": [331, 427], "MAT'": [332, 409], "MATA": [332, 409], "MATO": [332, 409], "MATU": [332, 409], "MAT’": [332, 409], "(JUD": 333, "JUDO": [333, 423], "JUUD": [333, 423, 514], "STJU": 333, "YAHU": [333, 423, 514], "YEHU": [333, 389, 423, 514], "1EMO": 334, "1MOZ": [334, 385], "B'RE": 334, "B’RE": 334, "GENE": [334, 385], "GENI": [334, 385], "GENN": [334, 385], "I.MO": [334, 385, 479], "IMOJ": [334, 385, 479], "IMOO": [334, 385], "IMOZ": 334, "LIVK": 334, "PEDA": [334, 385], "PIDA": [334, 385], "RODZ": [334, 385], "ZANA": 334, "4MOZ": [335, 394], "BILA": [335, 394], "GANT": [335, 394], "IVKN": 335, "KSLI": 335, "MGAB": [335, 392], "NELJ": [335, 394, 435], "NOMB": [335, 394], "NUME": [335, 394], "NVME": 335, "RESA": 335, "SZAM": [335, 394], "5MOZ": [336, 398], "FEMT": [336, 398, 476], "KUMB": [336, 398, 476], "PONO": 336, "POVT": 336, "POWT": [336, 398], "TESN": [336, 398, 476], "TESS": [336, 398, 476], "V.MO": [336, 398, 476], "VIID": [336, 398], "VIJF": 336, "VMOJ": [336, 398, 543], "VMOO": [336, 398], "VMOZ": 336, "3EMA": [337, 434, 519], "CTVR": [338, 394, 435], "CUAR": [338, 435], "AYUB": [339, 432], "AYYU": [339, 432, 490], "HIOB": [339, 432], "IYOB": [339, 432], "IYYO": [339, 432], "JOBS": [339, 432], "KSIJ": 339, "GIOE": [340, 397], "YOEL": [340, 397], "YO’E": [340, 454], "'AMO": 341, "AMOX": [341, 403], "CAAM": [341, 403], "LIVA": [341, 342, 356, 408], "’AMO": 341, "OUBA": [342, 404, 493], "UUBA": [342, 404], "FORT": 343, "ISTO": [343, 361], "OPOW": [343, 446], "SISU": 343, "SIZA": 343, "STOR": 343, "SUSA": [343, 436], "ZUZA": 343, "2.OT": [344, 438, 507], "2A.T": [344, 507], "2ATE": 344, "2ETE": [344, 438, 528], "2ITH": 344, "2KIR": [344, 379, 415, 419, 464], "2O.T": [344, 438, 507], "2OTE": [344, 438], "2THA": 344, "2THS": [344, 438, 528], "2TSA": [344, 438], "2TSL": [344, 438], "DEZY": [344, 379, 390, 398, 410, 415, 419, 422, 428, 438], "DOTS": [344, 438], "WATH": [344, 437], "1.OT": [345, 437, 508], "1A.T": [345, 508], "1ATE": 345, "1E.T": [345, 357, 418, 437, 508, 529], "1ETE": [345, 437, 529], "1ETH": [345, 437], "1ITH": 345, "1KIR": [345, 380, 414, 418, 465], "1O.T": [345, 437, 508], "1OTE": [345, 437], "1THA": 345, "1THS": [345, 437, 529], "1TSA": [345, 437], "1TSL": [345, 437], "ITHS": [345, 437, 529], "PALE": [345, 348, 357], "AARM": [346, 396], "HIRE": 346, "IRM'": [346, 396], "IRM’": [346, 396], "JERA": [346, 396], "HAGA": [347, 408], "HAGY": [347, 408], "XAGG": [347, 408], "1E.C": [348, 414, 505], "1ECO": [348, 414, 505], "1QRN": [348, 414], "IKA-": [348, 415], "IKA1": 348, "ESAJ": [349, 368], "ISIA": [349, 368], "ISII": [349, 368], "ISIY": [349, 368], "IZAJ": [349, 368], "YESA": 349, "MAAL": [350, 430], "MAL'": [350, 430], "MALC": [350, 430], "MILK": [350, 430], "ABIR": 351, "BARN": [351, 388], "DOMA": [351, 388], "HAK-": [351, 388], "HAK.": [351, 388], "JUDG": [351, 388], "JUEC": [351, 388], "JUIZ": [351, 388], "K.SU": 351, "KSUD": 351, "MGAM": 351, "NYAY": [351, 388], "RECH": [351, 388], "SEDZ": [351, 388], "SUDC": [351, 388], "TUOM": [351, 388, 544], "WAAM": [351, 388], "(JOH": 352, "EW.J": 352, "EWJA": [352, 413], "JOVA": [352, 413], "S.JO": 352, "ST.J": [352, 413, 503], "STJO": [352, 413], "YOOH": [352, 413], "KALA": [353, 444], "KOLU": [353, 444], "MGAC": [353, 444], "BAAR": [354, 445], "NEHA": [355, 440], "NEHI": [355, 440], "NEHM": [355, 440], "ABAK": [356, 407, 497], "HABB": [356, 407], "1ETI": [357, 418, 508], "DANY": [358, 442], "LIVD": [358, 391], "GEZA": 359, "HARO": 359, "HYMN": [359, 443], "TRES": 359, "BELO": [361, 446], "DEWA": [361, 446, 476], "SIBE": [361, 446], "3.KN": 362, "3K.M": [362, 434], "3KMO": 362, "3KNI": 362, "3KS.": [362, 380, 434], "3KSM": [362, 434], "KAIM": 362, "KAPL": 362, "KPL": 362, "LAAI": 362, "LAVA": 362, "LAVV": 362, "LAW": 362, "LEB": 362, "LEF": 362, "LEV": 362, "LEWI": 362, "LIVI": [362, 447], "VAJI": 362, "WAJI": 362, "HIKM": [363, 371, 451], "KAWI": [363, 451, 523], "KLMS": 363, "SABI": 363, "SAJE": 363, "SOLO": 363, "SSAL": 363, "URTI": 363, "WIS": 363, "HLJ": 364, "K.NA": 364, "KIDU": [364, 384, 477], "KLGL": 364, "KNAR": 364, "LAM": 364, "NARE": 364, "NOOH": [364, 448], "PAGB": 364, "PLEN": 364, "SOGH": [364, 448], "TUZA": 364, "TUZB": 364, "VALI": [364, 448], "VILA": 364, "WILA": [364, 394], "ABEN": 365, "DADG": [365, 449], "GWEL": 365, "HISG": 365, "ILM": 365, "JOHS": 365, "KSOB": 365, "MAKH": 365, "MAKS": 365, "OB'J": 365, "OB’J": 365, "OFFE": 365, "PAHA": [365, 449], "PRAK": 365, "REBE": 365, "REV": 365, "RIVE": 365, "UPPE": 365, "WAHY": [365, 449], "ZBU": 365, "ZJV": 365, "GEBM": 366, "MANR": 366, "OR.M": 366, "ORMA": 366, "PRM": 366, "RTH": 367, "RUT": 367, "RUUD": 367, "URU": 367, "ESAY": 368, "ESHA": [368, 472], "EYSH": [368, 472], "EZAY": 368, "EZS": 368, "I-SA": [368, 472, 545], "ISH": 368, "ISIH": 368, "ISSA": 368, "IYSH": [368, 472], "IZAI": 368, "YASH": [368, 387, 483], "1.SH": 369, "1.SM": [369, 486], "1A.R": [369, 380], "1ARE": [369, 380], "1O.R": [369, 380], "1ORE": [369, 380], "1SHA": 369, "1SMA": 369, "1SMU": 369, "I.DE": [369, 380, 429], "I.SM": [369, 486], "ISM": 369, "SEMU": [369, 487], "AEJR": 370, "EDZR": 370, "EZD": 370, "EZR": 370, "DIAR": [371, 451], "DIHA": 371, "FJAL": 371, "IZR": 371, "LEM": 371, "MAAH": [371, 451], "METH": [371, 451], "NITI": 371, "OROV": 371, "PANU": 371, "PELD": [371, 451], "PORV": 371, "POVE": [371, 451], "PRO": 371, "PRV": 371, "PRYP": 371, "PRZ": 371, "PWOV": [371, 451], "SPR": 371, "WULA": 371, "ALKH": 372, "COEL": 372, "ECL": 372, "EKKL": [372, 386], "EKL": 372, "FILO": 372, "KAZA": 372, "MAGW": 372, "MHUB": 372, "PRAD": 372, "QOEL": 372, "SABH": 372, "WACD": 372, "ESEC": [373, 531], "EXEE": [373, 531], "EXEI": 373, "EXEK": [373, 531], "EXIE": [373, 531], "EXIK": 373, "EZE": 373, "EZIE": 373, "EZIK": 373, "EZIQ": 373, "EZK": 373, "EZQ": 373, "HIZ": 373, "YAHE": 373, "YEXE": 373, "YEZ": 373, "DHOF": [374, 455], "SAPA": 374, "SEPA": [374, 455], "SEPH": 374, "TEFA": 374, "ZEF": 374, "ZEP": 374, "ZOF-": 374, "ZOFA": 374, "ZOFI": 374, "ZPH": 374, "SACH": [375, 456], "SECH": [375, 456], "SEKA": 375, "XA-C": [375, 456], "ZAC": 375, "ZAH": 375, "ZAK": 375, "ZCH": 375, "ZEC": 375, "ZEK": 375, "MARE": 376, "MRC": 376, "MRK": 376, "LLU": 377, "LOKA": [377, 458], "LOQA": [377, 458], "LU-C": 377, "LUC": 377, "LUK": 377, "LUQ": 377, "LUWC": 377, "STLK": 377, "RHUF": [378, 459], "RIMA": 378, "RIML": 378, "RIMS": 378, "RMN": 378, "RMS": 378, "ROAM": 378, "ROM": 378, "ROS": 378, "RPMA": 378, "RUM": 378, "RUUE": 378, "WOME": [378, 459], "2.BR": 379, "2.CA": 379, "2.FA": 379, "2.IM": [379, 464], "2.KG": [379, 603], "2.KU": [379, 415, 464], "2.MB": 379, "2.OR": 379, "2.RA": [379, 464], "2.RO": 379, "2.WA": [379, 415, 427, 438, 504, 603], "2A.R": [379, 390], "2ARE": [379, 390], "2CAR": 379, "2D.R": 379, "2DER": 379, "2DRO": 379, "2E.R": 379, "2EMB": 379, "2ERO": 379, "2FAL": 379, "2HAR": 379, "2I.M": 379, "2IMB": 379, "2KGS": 379, "2KIG": [379, 464], "2KNG": [379, 464], "2KRL": 379, "2KSK": [379, 428], "2KUN": [379, 464, 603], "2MBR": 379, "2O.R": [379, 390], "2ORE": [379, 390], "2RE": 379, "2RJ": 379, "2ROI": 379, "2RS": 379, "2RY": 379, "2WAF": 379, "4.KO": 379, "4.MB": 379, "4A.R": 379, "4ARE": 379, "4E.M": [379, 435], "4EMB": 379, "4I.M": 379, "4IMB": 379, "4KIN": [379, 464], "4KON": 379, "4KS.": [379, 394, 435], "4KSK": 379, "4MBR": 379, "4O.R": 379, "4ORE": 379, "4REI": 379, "IIBO": [379, 464], "IIHA": 379, "IIRA": 379, "KIRA": [379, 465], "STVR": [379, 394, 435], "1.BR": 380, "1.CA": 380, "1.FA": 380, "1.IM": [380, 465], "1.KG": [380, 602], "1.KU": [380, 414, 465], "1.MB": 380, "1.OR": 380, "1.RA": [380, 465], "1.RO": 380, "1.WA": [380, 414, 426, 437, 505, 602], "1CAR": 380, "1EMB": 380, "1ERR": 380, "1FAL": 380, "1HAR": 380, "1I.M": 380, "1IMB": 380, "1KGS": 380, "1KIG": [380, 465], "1KNG": [380, 465], "1KRL": 380, "1KSK": [380, 429], "1KUN": [380, 465, 602], "1MBR": 380, "1RE": 380, "1RJ": 380, "1ROI": 380, "1RS": 380, "1RY": 380, "1WAF": 380, "3.KO": 380, "3.MB": 380, "3A.R": 380, "3ARE": 380, "3EMB": 380, "3I.M": 380, "3IMB": 380, "3KIN": [380, 465], "3KON": 380, "3KSK": 380, "3MBR": 380, "3O.R": 380, "3ORE": 380, "3REI": 380, "AKIR": [380, 464], "I.BR": 380, "I.CA": 380, "I.FA": 380, "I.IM": [380, 465], "I.KG": [380, 602], "I.KU": [380, 465], "I.RO": 380, "I.WA": [380, 414, 426, 437, 505, 602], "IAIM": 380, "ICAR": 380, "IFAL": 380, "IIMP": [380, 465], "IKGS": 380, "IKNS": 380, "IKSK": [380, 429], "IKUN": [380, 465], "IRE": 380, "IROI": 380, "IWAF": 380, "KAWO": [380, 464], "RAJA": [380, 464], "UNAH": 380, "BHJA": 381, "MIZM": 381, "PALS": [381, 466], "PAML": 381, "PAMS": 381, "PASM": [381, 536], "PSMM": 381, "PSSM": 381, "SLM": 381, "SOMY": 381, "STOT": 381, "ZAB": 381, "ZALT": 381, "FLIP": 382, "FLP": 382, "FLM": 383, "PHMN": 383, "PHYL": 383, "PLM": 383, "A.NG": [384, 477], "AWNI": 384, "ENEK": [384, 477], "GITR": 384, "HLD": 384, "KANT": [384, 477, 553], "KIDA": [384, 477], "KORK": 384, "LAUL": 384, "LJL": 384, "MUST": 384, "PESM": 384, "PIS": 384, "PJES": 384, "SANG": 384, "SIIQ": 384, "SOFS": 384, "SYIR": 384, "1K.M": [385, 426], "1KMO": 385, "1KSM": [385, 426], "BILO": 385, "FACE": 385, "GENS": 385, "HENE": 385, "IKSM": [385, 426], "IMOS": [385, 479], "JENE": 385, "K.ST": 385, "KONM": 385, "KSTV": 385, "PEDY": 385, "POST": [385, 392, 479], "RDZ": 385, "TERE": 385, "ZAN": 385, "ECCS": 386, "SIIR": [386, 482], "SYR": 386, "IOSV": 387, "ISUS": 387, "JOZ": 387, "YAAS": [387, 483], "YOSU": 387, "BIRA": 388, "DAAN": [388, 442, 453], "DANA": 388, "DAVA": [388, 468], "GIUD": [388, 423, 425], "GJYQ": 388, "HAKI": 388, "JDGS": 388, "JIJY": 388, "JUGE": 388, "KNYH": 388, "MAGH": 388, "SAST": 388, "SDZ": 388, "SHOF": [388, 468], "SUDI": 388, "XAAK": [388, 468], "ABRA": 389, "EBR": 389, "EVRE": 389, "HBR": 389, "HEWB": 389, "HWBR": 389, "HWWB": 389, "IBR": 389, "JEVR": 389, "MESS": 389, "ZIDO": 389, "ZIDU": 389, "ZYDO": 389, "2.SH": 390, "2.SM": [390, 487], "2SHA": 390, "2SMA": 390, "2SMU": 390, "IIS": 390, "2K.M": [391, 427], "2KMO": 391, "2KSM": [391, 427], "BAXN": 391, "DALJ": 391, "ECSO": 391, "EKSO": [391, 480], "IZL": 391, "KELR": 391, "KELU": 391, "KESS": [391, 480], "KHAR": 391, "KHRO": 391, "KIVO": 391, "KS.W": 391, "KSWY": 391, "NIRG": [391, 480], "ONNU": [391, 427, 480], "PANG": [391, 398], "AKDE": 392, "APCS": 392, "ATOS": [392, 474], "ATTI": [392, 474], "BUHA": 392, "CSEL": 392, "DEED": 392, "DELA": 392, "DZAP": 392, "F.AP": [392, 474], "FAP.": 392, "GAWA": [392, 474], "GERN": 392, "KIS": 392, "PRAE": 392, "PRER": 392, "SKUT": [392, 474], "YESU": 392, "PHL": 393, "4.KN": 394, "4K.M": [394, 435], "4KMO": 394, "4KNI": 394, "4KSM": [394, 435], "ADAD": [394, 471], "B'MI": 394, "BAMI": 394, "BROJ": 394, "B’MI": 394, "CYSL": 394, "EADA": 394, "HESA": 394, "LICZ": 394, "NUMR": 394, "RES": 394, "TIRI": 394, "HOSA": 395, "HOS’": 395, "HOZA": 395, "HUZI": [395, 473], "OSEA": [395, 473], "OSEI": [395, 473], "OZE": 395, "ARME": 396, "ERM": 396, "GERE": 396, "HERE": 396, "HERI": 396, "HIRI": 396, "JERI": 396, "YERE": 396, "IOEL": [397, 454], "JOEA": 397, "JOEI": 397, "YOEI": 397, "YOLE": 397, "YOO'": 397, "YOOA": 397, "YOOE": 397, "YOOI": 397, "YOOL": 397, "YOO’": 397, "YUU7": 397, "5.KN": 398, "5K.M": 398, "5KMO": 398, "5KNI": 398, "5KS.": 398, "5KSM": 398, "ANDH": 398, "D'VA": 398, "DEET": 398, "DETE": 398, "DEVA": 398, "DEVT": 398, "DEYU": 398, "DIYU": 398, "DTRN": 398, "DUET": [398, 476], "DUUT": 398, "DYUT": 398, "D’VA": 398, "MTOR": 398, "PATA": 398, "TSN-": 398, "TSNI": 398, "ULAN": 398, "V.KN": 398, "VKNI": 398, "VKS.": 398, "VKSM": 398, "VMOS": [398, 476], "VYAV": 398, "ZAAR": 398, "ZARW": 398, "ASTA": 401, "ASTT": 401, "ESTR": 401, "JEST": 401, "ASAR": [402, 535], "OR.A": 402, "PR.A": 402, "AMOO": 403, "AMOU": 403, "'OVA": 404, "ABDD": 404, "ABDY": 404, "OBAJ": 404, "OBED": [404, 493], "OUBE": 404, "OVAD": [404, 493, 558], "UBAD": [404, 493], "’OVA": 404, "MIHE": 405, "MIQU": 405, "MYKA": [405, 495], "NAH-": 406, "NAHV": 406, "NAUM": [406, 496], "NAWO": 406, "NAXU": 406, "HABC": 407, "HABK": 407, "HAVA": 407, "IRMB": 407, "XABA": 407, "AGEU": [408, 498], "AGGA": 408, "HA-G": 408, "HAG-": 408, "HAGE": 408, "HAGI": 408, "HAG’": 408, "HAJJ": [408, 498], "MAAT": [409, 499], "MATI": 409, "MATY": 409, "MITT": 409, "2.IO": [410, 501], "2.IV": [410, 501], "2.JE": 410, "2.JH": [410, 501], "2.JP": 410, "2.JU": 410, "2.OJ": 410, "2.YU": 410, "2A.J": 410, "2AJO": 410, "2D.J": 410, "2DEJ": 410, "2DJE": 410, "2EJE": 410, "2IOA": [410, 501], "2IVA": [410, 501], "2JAA": 410, "2JAU": 410, "2JEA": 410, "2JHH": 410, "2JHN": 410, "2JHO": 410, "2JOA": 410, "2JOO": 410, "2JOP": 410, "2JPH": 410, "2JUA": 410, "2JUU": 410, "2K.J": 410, "2KJA": 410, "2O.J": 410, "2OJA": 410, "2OJO": 410, "2OJU": 410, "2YOK": 410, "IIJN": 410, "1.IO": [411, 500], "1.IV": [411, 500], "1.JE": 411, "1.JH": [411, 500], "1.JP": 411, "1.JU": 411, "1.OJ": 411, "1.YU": 411, "1A.J": 411, "1AJO": 411, "1ERJ": 411, "1IOA": [411, 500], "1IVA": [411, 500], "1JAA": 411, "1JAU": 411, "1JEA": 411, "1JHH": 411, "1JHN": 411, "1JHO": 411, "1JOA": 411, "1JOO": 411, "1JOP": 411, "1JPH": 411, "1JUA": 411, "1JUU": 411, "1K.J": 411, "1KJA": 411, "1O.J": 411, "1OJA": 411, "1OJO": 411, "1OJU": 411, "1YOK": 411, "I.IO": [411, 500], "I.IV": [411, 500], "I.JE": 411, "I.JH": [411, 500], "I.JP": 411, "I.JU": 411, "IIOA": [411, 500], "IIVA": [411, 500], "IJAA": 411, "IJAU": 411, "IJEA": 411, "IJHH": 411, "IJHN": 411, "IJHO": 411, "IJOA": 411, "IJOO": 411, "IJOP": 411, "IJPH": 411, "IJUA": 411, "IJUU": 411, "IYOK": 411, "PERS": [411, 414, 418, 421, 437], "UNAJ": 411, "3.IO": [412, 502], "3.IV": [412, 502], "3.JE": 412, "3.JH": [412, 502], "3.JP": 412, "3.JU": 412, "3.OJ": 412, "3.YU": 412, "3A.J": 412, "3AJO": 412, "3DEJ": 412, "3EJE": 412, "3EME": [412, 434], "3IOA": [412, 502], "3IVA": [412, 502], "3JAA": 412, "3JAU": 412, "3JEA": 412, "3JHH": 412, "3JHN": 412, "3JHO": 412, "3JOA": 412, "3JOO": 412, "3JOP": 412, "3JPH": 412, "3JUA": 412, "3JUU": 412, "3K.J": 412, "3KJA": 412, "3O.J": 412, "3OJA": 412, "3OJO": 412, "3OJU": 412, "3YOK": 412, "IKAT": [412, 434, 465, 519], "TROI": [412, 434], "GIOA": 413, "GIOV": 413, "GJON": 413, "JANA": 413, "JOHM": 413, "JOHN": 413, "JONH": 413, "S.JU": 413, "STJH": [413, 503], "STJP": 413, "YOHS": 413, "1.OC": [414, 429], "1.SU": 414, "1A.C": [414, 429], "1ACO": 414, "1ERC": [414, 429], "1K.K": [414, 429, 465, 505], "1KKO": [414, 505], "1KUR": 414, "1O.C": [414, 429], "1OCO": 414, "1QOR": [414, 505], "1SUL": 414, "1WAK": [414, 505], "CORN": [414, 505], "CORR": [414, 505], "I.SU": 414, "ISUL": 414, "IWAK": [414, 505], "YEKK": [414, 505], "YEKQ": [414, 505], "2.OC": [415, 428], "2A.C": [415, 428], "2ACO": 415, "2D.C": [415, 428], "2DCO": 415, "2DEC": [415, 428], "2K.K": [415, 428, 464, 504], "2KKO": [415, 504], "2KUR": 415, "2O.C": [415, 428], "2OCO": 415, "2QOR": [415, 504], "2WAK": [415, 504], "DOKO": [415, 504], "DOQO": [415, 504], "IKA2": 415, "KORI": [415, 504, 505], "GA-L": 416, "GALL": 416, "EFFE": 417, "EPEH": 417, "EPES": [417, 506], "ESPH": 417, "1.TY": [418, 609], "1K.T": [418, 437, 508], "1KTI": [418, 508], "1THI": 418, "1TYM": [418, 609], "I.TY": [418, 609], "ITHI": 418, "ITYM": [418, 609], "2.TY": 419, "2DTI": 419, "2K.T": [419, 438, 507], "2KTI": [419, 507], "2THI": 419, "2TYM": [419, 610], "IIKA": 419, "IAGO": 420, "YA'A": [420, 511], "YAAK": [420, 511], "YAAQ": [420, 511, 570], "YAQO": [420, 511], "YAQU": [420, 511], "YA’A": [420, 511], "1.OP": 421, "1.PH": 421, "1.PJ": 421, "1.PT": [421, 512], "1A.P": 421, "1APE": 421, "1DEP": 421, "1EPJ": 421, "1ERP": 421, "1I.P": 421, "1IPJ": 421, "1KEF": [421, 512], "1KPE": 421, "1O.P": 421, "1OPE": 421, "1PER": 421, "I.PH": 421, "I.PT": [421, 512], "IPER": 421, "IPHI": 421, "IPTR": 421, "PATR": [421, 422], "UNAP": [421, 429], "2.OP": 422, "2.PH": 422, "2.PJ": 422, "2.PT": [422, 513], "2A.P": 422, "2APE": 422, "2D.P": 422, "2DEP": 422, "2DPI": 422, "2EPI": 422, "2EPJ": 422, "2I.P": 422, "2IPJ": 422, "2KEF": [422, 513], "2KPE": 422, "2O.P": 422, "2OPE": 422, "2PER": 422, "IIPY": 422, "KEFA": [422, 512], "IUDA": [423, 514], "JUDU": 423, "Y'HU": 423, "YAAH": [423, 514], "YUDA": [423, 514], "Y’HU": 423, "TOBT": 424, "JDIT": [425, 516], "JDTH": 425, "1.OM": [426, 521], "1KMA": 426, "1MCB": 426, "1MCH": 426, "1O.M": [426, 521], "1OMA": [426, 521], "1WAM": 426, "IWAM": 426, "UNAM": [426, 429, 437, 465, 505, 521], "2.OM": [427, 518], "2D.M": 427, "2DEM": 427, "2DMA": 427, "2KMA": 427, "2MCB": 427, "2MCH": 427, "2O.M": [427, 518], "2OMA": [427, 518], "2WAM": 427, "2.HR": 428, "2.IS": 428, "2.MG": [428, 438, 464, 504, 518], "2.TA": [428, 438, 504, 524], "2ACR": 428, "2DCH": 428, "2ECH": 428, "2HAN": 428, "2HRO": 428, "2KKR": [428, 464], "2KRN": 428, "2MAM": 428, "2OCR": 428, "2TAA": [428, 524], "AKRO": [428, 429], "II.A": 428, "IIBA": 428, "1.HR": 429, "1.IS": 429, "1.MG": [429, 437, 465, 505, 521], "1.TA": [429, 437, 505, 525], "1ACR": 429, "1HAN": 429, "1HRO": 429, "1KKR": [429, 465], "1KRN": 429, "1MAM": 429, "1OCR": 429, "1TAA": [429, 525], "I.HR": 429, "I.IS": 429, "I.MG": [429, 437, 465, 505, 521], "I.TA": [429, 525], "IHRO": 429, "IKWO": [429, 525], "IMGA": [429, 437, 465, 505, 521], "ITAA": [429, 525], "ITIH": 429, "TAWA": [429, 524], "UNAK": [429, 505, 508], "MA-L": 430, "MALE": 430, "MALI": 430, "MILA": 430, "TAIT": [431, 569], "TAYT": [431, 509], "TIIT": [431, 509], "TITE": 431, "TYTU": [431, 509], "AIYO": 432, "AYOB": 432, "AYUU": 432, "AYYO": [432, 490], "EIYO": 432, "GIOB": 432, "IJOB": 432, "IOB.": 432, "IYOV": [432, 490], "JOBA": 432, "JOBK": 432, "K.JO": 432, "KJOB": 432, "YOBU": 432, "GION": 433, "YONE": 433, "YONI": 433, "YUNA": [433, 494], "YUNU": [433, 494], "3.OM": [434, 519], "3.WA": 434, "3KMA": 434, "3MCB": 434, "3MCH": 434, "3O.M": [434, 519], "3OMA": [434, 519], "3WAM": 434, "4.O.": [435, 520], "4.OM": [435, 520], "4.WA": 435, "4EMA": 435, "4EME": 435, "4KMA": 435, "4MCB": 435, "4MCH": 435, "4O.M": [435, 520], "4OMA": [435, 520], "4WAM": 435, "IKAA": [435, 464, 520], "IV.W": 435, "IVWA": 435, "NNE.": 435, "NNEM": 435, "NNEW": 435, "QUAT": 435, "1.SE": 437, "1ESE": 437, "1ISE": 437, "1KSO": 437, "1KTE": 437, "1SEL": 437, "1TAG": [437, 505], "1WAT": 437, "IWAT": 437, "SOLU": [437, 438], "TESO": [437, 438], "UNAT": [437, 508], "2.SE": 438, "2ESE": 438, "2ISE": 438, "2KSO": 438, "2KTE": 438, "2SEL": 438, "2TAG": [438, 504], "2WAT": 438, "EST(": 439, "EST.": 439, "GR.E": 439, "KR.E": 439, "NECH": [440, 488], "NEXE": 440, "BJER": 441, "BRJE": 441, "JERB": 441, "LET-": 441, "LIHJ": 441, "LINI": 441, "OR.I": 441, "ORIE": 441, "SULJ": 441, "SURY": 441, "DANE": 442, "CANY": 443, "CT3J": 443, "DETR": 443, "LAGP": 443, "LAGU": 443, "LIED": 443, "S.OF": [443, 606], "S.TH": [443, 606], "SGTH": [443, 530], "SNGT": 443, "SOF3": 443, "SOFI": 443, "SOFT": 443, "STHC": [443, 530], "STHR": 443, "THET": 443, "TRAJ": 443, "TREI": 443, "TRIM": 443, "CALA": 444, "CALL": [444, 470], "COLA": 444, "COLL": 444, "COLU": 444, "KULU": 444, "BARI": 445, "BARV": 445, "BAAL": 446, "BEL&": 446, "BELA": 446, "BELD": 446, "BELE": 446, "BELJ": 446, "BELS": 446, "BELU": 446, "BELY": 446, "3.BU": 447, "3BUC": 447, "3MO": 447, "3MZ": 447, "IMT": 447, "LE": 447, "LV": 447, "WAL": 447, "WOGA": 447, "EICH": 448, "EKHA": 448, "KL": 448, "LA": 448, "LM": 448, "MAO": 448, "NAR": 448, "NOUH": 448, "PAG": 448, "PL": 448, "RAT": 448, "TR": 448, "TUZ": 448, "VAJT": 448, "AJJU": 449, "AJU": 449, "APC": 449, "APK": 449, "APO": 449, "DAT": 449, "JEL": 449, "MUKS": 449, "MUUJ": [449, 581], "OBJ": 449, "OPB": 449, "PAME": 449, "PINA": 449, "RE": 449, "RIV": 449, "RV": 449, "UFU": 449, "ZB": 449, "ZJ": 449, "RIT": 450, "RT": 450, "RU": 450, "MIT": 451, "NEET": 451, "ORD": 451, "PR": 451, "SNL": 451, "GER": 452, "GR": 452, "IER": 452, "JER": 452, "JR": 452, "YER": 452, "YR": 452, "DAN": 453, "DHAN": 453, "DL": 453, "IOIL": 454, "JL": 454, "JO'E": 454, "JOAE": 454, "JOE": 454, "JOIL": 454, "JOOE": 454, "JOWE": 454, "JO’E": 454, 'Y"OE': 454, "YL": 454, "YO'E": 454, "YOAE": 454, "YOE": 454, "YUOI": 454, "SEF": 455, "SOF": 455, "TEF": 455, "ZOF": 455, "ZP": 455, "SACA": 456, "ZA": 456, "ZC": 456, "MAK": 457, "MAR": 457, "MR": 457, "STMK": 457, "LC": 458, "LIK": 458, "LK": 458, "LOOK": 458, "LU": 458, "RIM": 459, "RM": 459, "RO": 459, "RZ": 459, "GAL": 460, "GL": 460, "BAR": 461, "BR": 461, "EZ": 462, "ZE": 463, "2.BO": [464, 603], "2.HA": 464, "2BOQ": [464, 603], "2HA": 464, "2KAW": 464, "2KNS": 464, "2KO": 464, "2KR": 464, "2MB": 464, "2R": 464, "4.KI": 464, "4.KR": 464, "4.MG": [464, 520], "4K.K": 464, "4KKR": 464, "4KRA": 464, "4MGA": [464, 520], "4THK": 464, "II.V": 464, "IIVU": 464, "IVKI": 464, "IVKR": 464, "IVMG": [464, 520], "KRAL": [464, 465], "1.BO": [465, 602], "1.HA": 465, "1BOQ": [465, 602], "1HA": 465, "1KAW": 465, "1KNS": 465, "1KO": 465, "1KR": 465, "1MB": 465, "1R": 465, "3.KI": 465, "3.KR": 465, "3.MG": [465, 519], "3K.K": 465, "3KKR": 465, "3KRA": 465, "3MGA": [465, 519], "3RDK": 465, "I.BO": [465, 602], "I.HA": 465, "IBOQ": [465, 602], "IHAR": 465, "IKG": 465, "IKI": 465, "IKN": 465, "IKO": 465, "IKR": 465, "IKS": 465, "IRAJ": 465, "IWAY": 465, "KGS": 465, "KING": 465, "KNGS": 465, "JABU": 466, "MASM": 466, "MAZ": 466, "MGAA": 466, "MZM": 466, "PASS": 466, "PSA": 466, "PSM": 466, "PSS": 466, "SAL": 466, "SL": 466, "SOM": 466, "THI": 466, "ZL": 466, "MAL": 467, "ML": 467, "AMU": 468, "BIR": 468, "DAVO": 468, "DAVR": 468, "DAWA": 468, "DAWO": 468, "GDC": 468, "HAK": 468, "HUKO": 468, "IUDI": [468, 516], "JDG": 468, "JGS": 468, "JIJ": 468, "JUE": 468, "JUG": 468, "JZ": 468, "LIVC": 468, "MAG": 468, "SDC": 468, "SOUD": 468, "SUCI": 468, "SUD": 468, "FL": 469, "PHI": 469, "PHP": 469, "PILP": 469, "CALO": 470, "CL": 470, "COL": 470, "KALO": 470, "KOL": 470, "QOL": 470, "4.BU": 471, "4BUC": 471, "4MO": 471, "4MZ": 471, "A'DA": 471, "A'ED": 471, "AEDA": 471, "A’DA": 471, "A’ED": 471, "BIL": 471, "BLG": 471, "E'DA": 471, "E'ED": 471, "E’DA": 471, "E’ED": 471, "GANA": 471, "GINA": 471, "LB": 471, "NOM": 471, "NONB": 471, "NUM": 471, "QOD": 471, "QOOD": 471, "TIR": 471, "ASHA": 472, "AYSH": 472, "ESA": 472, "ESEI": 472, "ESH'": 472, "ESHE": 472, "ESH’": 472, "IZ": 472, "JES": 472, "YASA": 472, "YES": 472, "HOS": 473, "OSIJ": 473, "OZ": 473, "ACT": 474, "AP.C": 474, "AP.G": 474, "AP.T": 474, "APG": 474, "APT": 474, "BINU": 474, "DZ": 474, "F.A.": 474, "FA.": 474, "FAL": 474, "FAP": 474, "HCH": 474, "HEC": 474, "OOS": 474, "OSU": 474, "VEP": 474, "EVR": 475, "HEB": 475, "ZD": 475, "ZID": 475, "ZYD": 475, "5.BU": 476, "5BUC": 476, "5MO": 476, "5MZ": 476, "ANUW": 476, "DET": 476, "DEU": 476, "DT-I": 476, "DTN": 476, "FUNF": 476, "LIP": 476, "PNZ": 476, "PWT": 476, "TSN": 476, "UL": 476, "GAB": 477, "HL": 477, "HOJS": 477, "KENG": 477, "SGS": 477, "SIQ": 477, "SNGS": 477, "SOL": 477, "SON": 477, "SOS": 477, "VLP": 477, "WIM": 477, "IS": [478, 545], "1BUC": 479, "1MO": 479, "1MZ": 479, "BUTT": 479, "DOOM": 479, "GEN": 479, "HEN": 479, "JEN": 479, "KEJA": 479, "KEJD": 479, "MWAN": 479, "PURW": 479, "TER": 479, "2BUC": 480, "2MO": 480, "2MZ": 480, "ANNE": 480, "BAX": 480, "DAL": 480, "DELI": 480, "ECS": 480, "EGZ": 480, "ESOD": 480, "EXD": 480, "EXO": 480, "KEL": 480, "KHRA": 480, "KUTO": 480, "SJEM": 480, "VYHI": 480, "WYJS": 480, "BEL": 481, "CHIR": 482, "SIR": 482, "GSUA": 483, "IOS": 483, "JOS": 483, "JOUS": 483, "JSH": 483, "YOS": 483, "YOWS": 483, "YUSA": 483, "YUSH": [483, 589], "1ES": 484, "2ES": 485, "1SA": 486, "1SM": 486, "2SA": 487, "2SM": 487, "NEH": 488, "NEX": 488, "NEYE": 488, "NIHE": 488, "AST": 489, "EST": 489, "AYB": 490, "AYOU": 490, "AYU": 490, "IOB": 490, "IYOU": 490, "JOB": 490, "JOV": 490, "YOB": 490, "ECC": 491, "ERA": 491, "KAZ": 491, "KOH": 491, "KUVE": 491, "PENG": [491, 552], "PKHB": 491, "PKHT": 491, "QOH": 491, "WAC": 491, "AAM": 492, "AMO": 492, "AMS": 492, "ABD": 493, "COB": 493, "OBA": 493, "OBD": 493, "OBID": 493, "OVDI": 493, "UBED": 493, "GIO": 494, "JNH": 494, "JNS": 494, "JON": 494, "YON": 494, "YUNE": 494, "MI-C": 495, "MIC": 495, "MIH": 495, "MIK": 495, "MIQ": 495, "MKH": 495, "MYHE": 495, "NA-H": 496, "NAAH": 496, "NAH": 496, "NAW": 496, "NAX": 496, "ABAC": 497, "ABK": 497, "AVAC": 497, "AVAK": 497, "CHAV": 497, "HAB": 497, "HBK": 497, "IMBA": 497, "IMBB": 497, "XAB": 497, "A-GA": 498, "AGAI": 498, "AGEE": 498, "AGEJ": 498, "AGEO": 498, "AGG": 498, "AGHE": 498, "AJE": 498, "HAG": 498, "HAJA": 498, "HAJI": 498, "HGG": 498, "OHIJ": 498, "XAG": 498, "MAT": 499, "METT": 499, "MTH": 499, "MTT": 499, "STMT": 499, "1.JN": 500, "1GG": 500, "1GI": 500, "1GV": 500, "1JH": 500, "1JN": 500, "1JO": 500, "1YAH": 500, "1YO": 500, "AVVL": 500, "I.JN": 500, "IGI": 500, "IJH": 500, "IJN": 500, "IJO": 500, "IVAN": [500, 501, 502, 564], "2.JN": 501, "2GG": 501, "2GI": 501, "2GV": 501, "2JH": 501, "2JN": 501, "2JO": 501, "2YAH": 501, "2YO": 501, "IIIN": 501, "IIJ": 501, "3.JN": 502, "3GG": 502, "3GI": 502, "3GV": 502, "3JH": 502, "3JN": 502, "3JO": 502, "3YAH": 502, "3YO": 502, "SEVV": 502, "GJO": 503, "JAAN": 503, "JAN": 503, "JAUN": 503, "JEAN": 503, "JHHN": 503, "JHN": 503, "JHON": 503, "JOAO": 503, "JOH": 503, "JOPH": 503, "JPHN": 503, "JUAN": 503, "JUUN": 503, "S.IO": 503, "STJN": 503, "YOH": 503, "YOKA": 503, "2CO": 504, "2QR": 504, "1CO": 505, "1QR": 505, "ICO": 505, "AFSO": 506, "AFSS": 506, "EFE": 506, "EFF": 506, "EFS": 506, "EHPE": 506, "EPH": 506, "2.KA": 507, "2ATI": 507, "2KAN": 507, "2KAY": 507, "2OTI": 507, "2TEE": 507, "2TI": 507, "2XIM": 507, "IITM": 507, "IITO": 507, "1.KA": 508, "1ATI": 508, "1KAN": 508, "1KAY": 508, "1OTI": 508, "1TEE": 508, "1TI": 508, "1XIM": 508, "I.KA": 508, "IKAY": 508, "ITI": 508, "TEET": 509, "TIT": 509, "TYTO": 509, "TYTW": 509, "FMN": 510, "PHM": 510, "GIA": 511, "IAC": 511, "IAG": 511, "JAC": 511, "JAK": 511, "JAM": 511, "JAQU": 511, "JAS": 511, "JMS": 511, "STG": 511, "YAC": 511, "1.PY": 512, "1PD": 512, "1PE": 512, "1PHE": 512, "1PI": 512, "1PJ": 512, "1PT": 512, "1PYE": 512, "I.PY": 512, "IPE": 512, "IPT": 512, "IPYE": 512, "2.PY": 513, "2PD": 513, "2PE": 513, "2PHE": 513, "2PI": 513, "2PJ": 513, "2PT": 513, "2PYE": 513, "IIP": 513, "GIU": 514, "HUDA": 514, "IUWD": 514, "IWDA": 514, "JDAS": 514, "JDE": 514, "JWDA": 514, "YIHU": [514, 596], "YUUD": [514, 596], "THO": 515, "TOB": 515, "GDT": 516, "IDT": 516, "IVDI": 516, "JDT": 516, "JIDI": 516, "YDT": 516, "YUDT": 516, "SUS": 517, "SUZ": 517, "SWSA": 517, "ZUZ": 517, "2A.M": 518, "2AMA": 518, "2MA": 518, "2MC": 518, "3A.M": 519, "3AMA": 519, "3MC": 519, "4A.M": 520, "4AMA": 520, "4MC": 520, "1A.M": 521, "1AMA": 521, "1MA": 521, "1MC": 521, "MACC": 521, "JUD": 522, "HEK": 523, "KAR": 523, "KEB": 523, "MDR": 523, "SAB": 523, "SAP": 523, "2.AI": 524, "2.BA": 524, "2.DN": 524, "2.KW": 524, "2BAB": 524, "2CR": 524, "2KWO": 524, "2PA": 524, "2TAW": [524, 604], "2TOA": 524, "2TOW": [524, 604], "DOTA": 524, "DOTO": 524, "II.N": 524, "IINY": 524, "1.AI": 525, "1.BA": 525, "1.DN": 525, "1.KW": 525, "1BAB": 525, "1CR": 525, "1KWO": 525, "1PA": 525, "1TAW": [525, 605], "1TOA": 525, "1TOW": [525, 605], "I.AI": 525, "I.BA": 525, "I.KW": 525, "IAIK": 525, "IBAB": 525, "IPA": 525, "CES": 526, "ESD": 526, "ESR": 526, "FIL": 527, "2TS": 528, "1TS": 529, "3PEM": 530, "3TIN": 530, "AWNG": 530, "C3J": 530, "CT3E": 530, "L3J": 530, "STH.": 530, "STHY": 530, "TATL": 530, "TIGA": 530, "ESK": 531, "HAZQ": 531, "HES": 531, "YEX": 531, "MAN": 532, "YOO": 533, "IIK": 534, "GEBA": 535, "PS": 536, "Z": 536, "L": 537, "R": 538, "WOM": 538, "GE": 539, "GN": 539, "K.PO": 539, "KEJ": 539, "KPOV": 539, "MWA": 539, "EKS": 540, "EX": 540, "KIV": 540, "KUT": 540, "WJ": 540, "WYJ": 540, "NB": 541, "NM": 541, "NO": 541, "NU": 541, "MUD": 542, "SB": 542, "WS": 542, "5M": 543, "DE": 543, "DT": 543, "KUM": 543, "TASN": 543, "TS": 543, "DOM": 544, "GJY": 544, "HKM": 544, "HUK": 544, "IUD": 544, "JC": 544, "JG": 544, "QUAN": 544, "SD": 544, "IA": 545, "Y-SA": 545, "YS": 545, "2.S": 546, "2S": 546, "1.S": 547, "1S": 547, "I.S": 547, "NE": 548, "ES": 549, "ET": 549, "AIOU": 550, "AIUB": 550, "AY": 550, "EIOU": 550, "EYUB": 550, "EYYU": 550, "GB": 550, "HI": 550, "IOV": 550, "JB": 550, "KAW": 551, "OKV": 551, "PAN": 551, "PV": 551, "PW": 551, "EC": 552, "MHU": 552, "PKH": 552, "QO": 552, "CAN": 553, "CNT": 553, "CT": 553, "KID": 553, "PJ": 553, "PNP": 553, "SG": 553, "SNG": 553, "SO": 553, "SS": 553, "JE": 554, "DA": 555, "DN": 555, "HO": 556, "HS": 556, "HUSA": 556, "OS": 556, "AM": 557, "AB": 558, "AVDI": 558, "OB": 558, "MEEK": 559, "MI": 559, "MQ": 559, "MYCA": 559, "NA": 560, "NH": 560, "AG": 561, "HG": 561, "MT": 562, "MC": 563, "MK": 563, "GG": 564, "GI": 564, "GV": 564, "JH": 564, "JN": 564, "YAHY": 564, "YO": 564, "A'M": 565, "AC": 565, "AT": 565, "A’M": 565, "BIN": 565, "BUH": 565, "DJ": 565, "F.A": 565, "FA": 565, "GW": 565, "HC": 565, "HND": 565, "MDO": 565, "SK": 565, "TEOT": 565, "CO": 566, "KO": 566, "GA": 567, "AFS": 568, "EF": 568, "EHP": 568, "EP": 568, "TI": 569, "TT": 569, "TYT": 569, "GC": 570, "GM": 570, "JA": 570, "JK": 570, "JM": 570, "SAN": 570, "ST": 570, "TG": 570, "YAK": 570, "YAQ": 570, "YK": 570, "1.P": 571, "1P": 571, "I.P": 571, "IP": 571, "2.P": 572, "2P": 572, "TB": 573, "HA": 574, "HB": 575, "JO": 576, "JD": 577, "JU": 577, "MA": 578, "PH": 579, "SI": 580, "YBS": 580, "AP": 581, "MEKA": 581, "OFFB": 581, "OP": 581, "OTK": 581, "PAH": 581, "UF": 581, "UPP": 581, "WAH": 581, "WHY": 581, "SF": 582, "2M": 583, "3M": 584, "4M": 585, "1M": 586, "CIB": 587, "EB": 587, "HE": 587, "BA": 588, "GS": 589, "JS": 589, "YAS": 589, "ED": 590, "1.IN": 591, "1.J": 591, "1GJ": 591, "1IN": 591, "1IV": 591, "1J": 591, "1YHN": 591, "I.IN": 591, "I.J": 591, "IIN": 591, "IJ": 591, "2.IN": 592, "2.J": 592, "2GJ": 592, "2IN": 592, "2IV": 592, "2J": 592, "2YHN": 592, "3.IN": 593, "3.J": 593, "3GJ": 593, "3IN": 593, "3IV": 593, "3J": 593, "3YHN": 593, "FP": 594, "FI": 595, "FM": 595, "GD": 596, "JID": 596, "JWD": 596, "YDS": 596, "YUD": 596, "SU": 597, "IM": 598, "WOG": 598, "YN": 599, "YUN": 599, "SAK": 600, "SEK": 600, "XA": 600, "IK": 601, "1.VU": 602, "1KG": 602, "1KI": 602, "1KN": 602, "1KS": 602, "1VUA": 602, "1WA": 602, "I.VU": 602, "IVUA": 602, "IWA": 602, "KIN": 602, "2.VU": 603, "2KG": 603, "2KI": 603, "2KN": 603, "2KS": 603, "2VUA": 603, "2WA": 603, "2.NY": 604, "2CH": 604, "2NYA": 604, "1.NY": 605, "1CH": 605, "1NYA": 605, "I.NY": 605, "INYA": 605, "ITAW": 605, "S.3.": 606, "S.3C": 606, "S.3Y": 606, "S3.C": 606, "S3.Y": 606, "S3CH": 606, "S3Y": 606, "1TAS": 607, "1TE": 607, "1TH": 607, "ITE": 607, "ITH": 607, "2TAS": 608, "2TE": 608, "2TH": 608, "1.TM": 609, "1.TO": 609, "1TM": 609, "1TOM": 609, "I.TM": 609, "I.TO": 609, "ITM": 609, "ITOM": 609, "2.TM": 610, "2.TO": 610, "2TM": 610, "2TOM": 610, "JTH": 611, "YEH": 612, "BMN": 613, "AICA": 614, "OMB": 614, "VAJ": 614, "YU7E": 615 };
function lazyBook(book, source, flags) {
  return Object.defineProperty(book, "regexp", {
    enumerable: true,
    configurable: true,
    get() {
      const value = new RegExp(source, flags);
      Object.defineProperty(this, "regexp", { value, writable: true });
      return value;
    }
  });
}
var bcv_regexps = class {
  constructor() {
    this.books = [];
    this.languages = ["ar", "bg", "ceb", "cs", "cy", "da", "de", "el", "en", "es", "fa", "fi", "fr", "he", "hi", "hr", "ht", "hu", "id", "is", "it", "ja", "jv", "ko", "la", "mk", "mr", "ne", "nl", "no", "or", "pa", "pl", "pt", "ro", "ru", "sk", "so", "sq", "sr", "sv", "sw", "ta", "th", "tl", "uk", "ur", "vi", "wal", "zh"];
    this.translations = [/(?<![\p{L}\p{M}])(?:(?:N(?:RSVUE|ABRE|ASB|IV|[EL]T)|N(?:RSV|A[BS])|HCSB|(?:N(?:IR|KJ)|AS|E[RS]|KJ|RS)V|TNIV|AMP|CE[BV]|LXX|MSG|CSB))(?![\p{L}\p{M}\p{N}_])/giu];
    this.first = /(?:First\.?\s*|1st\.?\s*|1\.?\s*|I\.?\s*)/;
    this.second = /(?:Second\.?\s*|2nd\.?\s*|II\.?\s*|2\.?\s*)/;
    this.third = /(?:Third\.?\s*|3rd\.?\s*|III\.?\s*|3\.?\s*)/;
    this.range_and = /(?:[&\u2013\u2014-]|(?:see\s*also|compare|also|and|cf|see|cf)\.?\s*(?:(?![\p{L}\p{M}]))|(?:through|thru|to)\.?\s*(?:(?![\p{L}\p{M}])))/u;
    this.range_only = /(?:[\u2013\u2014-]|(?:through|thru|to)\.?\s*(?:(?![\p{L}\p{M}])))/u;
    this.match_end_split = /\d\W*(?:title(?:(?![\p{L}\p{M}])))|\d\W*(?:(?:ff?(?![a-z0-9])(?:(?![\p{L}\p{M}]))))(?:[\s*]*\.)?|\d[\s*]*(?:(?:[a-e](?!\w)(?:(?![\p{L}\p{M}]))))|\x1e(?:[\s*]*[)\]\uff09])?|[\d\x1f]/giu;
    this.control = /[\x1e\x1f]/g;
    this.escaped_passage = /(?:^|[^\x1e\x1f\p{L}\p{N}])((?:(?:ch(?:apters?|a?pts?\.?|a?p?s?\.?)?\s*\d+\s*(?:[\u2013\u2014\-]|through|thru|to)\s*\d+\s*(?:from|of|in)(?:\s+the\s+book\s+of)?\s*)|(?:ch(?:apters?|a?pts?\.?|a?p?s?\.?)?\s*\d+\s*(?:from|of|in)(?:\s+the\s+book\s+of)?\s*)|(?:\d+(?:th|nd|st)\s*ch(?:apter|a?pt\.?|a?p?\.?)?\s*(?:from|of|in)(?:\s+the\s+book\s+of)?\s*))?\x1f(\d+)(?:\/\d+)?\x1f(?:\/\d+\x1f|[\d\s\.?:,;\x1e\x1f&\(\)（）\[\]\/"’'\*=~\-–—]|title\.?\s*(?:(?![\p{L}\p{M}]))(?![a-z])|(?:(?:ch(?:ap(?:t(?:er)?s|s)|a(?:p(?:t(?:er)?)?)?|pts|p|s)?\.?\s*(?:(?![\p{L}\p{M}])))|(?:v(?:er(?:ses?)?|ss?|v)?\.?\s*(?:(?![\p{L}\p{M}])))|(?:ff?\.?\s*(?![a-z0-9])(?:(?![\p{L}\p{M}])))|(?:(?:see(?:\s*also)?|c(?:ompare|f)|also|and)\.?\s*(?:(?![\p{L}\p{M}])))|(?:t(?:hr(?:ough|u)|o)\.?\s*(?:(?![\p{L}\p{M}]))))|(?:[a-e]\.?\s*(?!\w)(?:(?![\p{L}\p{M}])))(?!\w)|$)+)/giu;
    this.pre_book = /(?:^|(?<=[^\p{L}]))/gu;
    this.pre_number_book = /(?:^|(?<=[^\p{L}\p{N}])(?<!\d:(?=\d)))/gu;
    this.post_book = /(?:(?=[\d\s\.?:,;\x1e\x1f&\(\)（）\[\]\/"’'\*=~\-–—])|$)/gu;
    this.all_books = [
      {
        osis: ["Ps"],
        testament: "a",
        extra: "2",
        regexp: /\b(Ps151)(?=\.1\b)/g
      },
      lazyBook({
        osis: ["2Esd"],
        testament: "a",
        prefix_group: 1
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*Ksiegi(?:\\s*Ezdrasza|\\.\\s*Ezdrasza)|\\.\\s*Ksiegi(?:\\s*Ezdrasza|\\.\\s*Ezdrasza))|Drugi\\s*Ksiegi(?:\\s*Ezdrasza|\\.\\s*Ezdrasza)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Esd"],
        testament: "a",
        prefix_group: 2
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*Ks(?:\\s*Ezdrasza|\\.\\s*Ezdrasza|iega(?:\\s*Ezdrasza|\\.\\s*Ezdrasza))|\\.\\s*Ks(?:\\s*Ezdrasza|\\.\\s*Ezdrasza|iega(?:\\s*Ezdrasza|\\.\\s*Ezdrasza)))|Drug(?:i\\s*Ks(?:\\s*Ezdrasza|\\.\\s*Ezdrasza|iega(?:\\s*Ezdrasza|\\.\\s*Ezdrasza))|a\\s*Ksiegi(?:\\s*Ezdrasza|\\.\\s*Ezdrasza))|2(?:\\s*Ksiegi(?:\\s*Ezdrasza|\\.\\s*Ezdrasza)|\\.\\s*Ksiegi(?:\\s*Ezdrasza|\\.\\s*Ezdrasza))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mal"],
        testament: "o",
        prefix_group: 3
      }, `(?:^|(?<=[^\\p{L}]))(Ks(?:\\s*Malachiasza|\\.\\s*Malachiasza|ieg[ai](?:\\s*Malachiasza|\\.\\s*Malachiasza)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Esd"],
        testament: "a",
        prefix_group: 4
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:[1I](?:\\s*Ksiegi(?:\\s*Ezdrasza|\\.\\s*Ezdrasza)|\\.\\s*Ksiegi(?:\\s*Ezdrasza|\\.\\s*Ezdrasza))|Pierwsz[aey]\\s*Ksiegi(?:\\s*Ezdrasza|\\.\\s*Ezdrasza)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Sam"],
        testament: "o",
        prefix_group: 5
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II\\s*Samuelin\\s*kirja|Liber\\s*II\\s*Samuelis))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mal"],
        testament: "o",
        prefix_group: 6
      }, `(?:^|(?<=[^\\p{L}]))(Malachias(?:\\.|\\s*\\(Malachi\\)|za))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Esd"],
        testament: "a",
        prefix_group: 7
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*Ezdras(?:za|ova)|\\.\\s*Ezdras(?:za|ova))|2(?:\\s*Ks(?:\\s*Ezdrasza|\\.\\s*Ezdrasza|iega(?:\\s*Ezdrasza|\\.\\s*Ezdrasza))|\\.\\s*Ks(?:\\s*Ezdrasza|\\.\\s*Ezdrasza|iega(?:\\s*Ezdrasza|\\.\\s*Ezdrasza)))|Drug(?:i(?:\\s*Ezdrasza|\\.\\s*Ezdrasza)|a\\s*Ks(?:\\s*Ezdrasza|\\.\\s*Ezdrasza|iega(?:\\s*Ezdrasza|\\.\\s*Ezdrasza)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Sam"],
        testament: "o",
        prefix_group: 8
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*(?:Samueli[ns]|Ksiegi\\s*Samuel(?:a|owa))|\\.\\s*Ksiegi\\s*Samuel(?:a|owa))|Drugi\\s*Ksiegi\\s*Samuel(?:a|owa)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Esd"],
        testament: "a",
        prefix_group: 9
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:[1I](?:\\s*Ks(?:\\s*Ezdrasza|\\.\\s*Ezdrasza|iega(?:\\s*Ezdrasza|\\.\\s*Ezdrasza))|\\.\\s*Ks(?:\\s*Ezdrasza|\\.\\s*Ezdrasza|iega(?:\\s*Ezdrasza|\\.\\s*Ezdrasza)))|Pierwsz[aey]\\s*Ks(?:\\s*Ezdrasza|\\.\\s*Ezdrasza|iega(?:\\s*Ezdrasza|\\.\\s*Ezdrasza))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jer"],
        testament: "o",
        prefix_group: 10
      }, `(?:^|(?<=[^\\p{L}]))(Ks(?:\\s*Jeremiasza|\\.\\s*Jeremiasza|ieg[ai](?:\\s*Jeremiasza|\\.\\s*Jeremiasza)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gal"],
        testament: "n",
        prefix_group: 11
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(Galatians\\)\\s*Small\\s*Man\\s*to\\s*the\\s*Sacred\\s*Families\\s*in\\s*Land\\s*of\\s*Pale\\s*Skins|Galati(?:anians|yim\\s*\\(Galatians\\))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Cor"],
        testament: "n",
        prefix_group: 12
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:\\(2\\s*Corinthians\\)\\s*Second\\s*Letter\\s*from\\s*Small\\s*Man\\s*to\\s*the\\s*Sacred\\s*Family\\s*in\\s*Village\\s*of\\s*Pleasure|II(?:\\s*Corinthi(?:an(?:s|[ao]s)|ers)|\\.\\s*Corinthi(?:an(?:s|[ao]s)|ers))|2\\s*Corinthians\\s*letter|Qorintiyim\\s*Bet\\s*\\(2\\s*Corinthians\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3Macc"],
        testament: "a",
        prefix_group: 13
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(III(?:\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es])|\\.\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es])))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["EpJer"],
        testament: "a",
        prefix_group: 14
      }, `(?:^|(?<=[^\\p{L}]))((?:L(?:ist\\s*Jeremiasza|a\\s*Carta\\s*de\\s*Jeremias)|The\\s*(?:Ep(?:\\s*of\\s*Jeremiah|\\.\\s*of\\s*Jeremiah|istle\\s*of\\s*Jeremiah)|Let(?:\\s*of\\s*Jeremiah|\\.\\s*of\\s*Jeremiah|ter\\s*of\\s*Jeremiah))|Ang\\s*Liham\\s*ni\\s*Jeremias))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezra"],
        testament: "o",
        prefix_group: 15
      }, `(?:^|(?<=[^\\p{L}]))(Ksiegi(?:\\s*Ezdrasza|\\.\\s*Ezdrasza))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Sam"],
        testament: "o",
        prefix_group: 16
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I\\s*Samuelin\\s*kirja|Liber\\s*I\\s*Samuelis))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lam"],
        testament: "o",
        prefix_group: 17
      }, `(?:^|(?<=[^\\p{L}]))((?:Treny\\s*Jeremiasza|Jeremias\\s*siralmai|Lamentacje\\s*Jeremiasza))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["4Macc"],
        testament: "a",
        prefix_group: 18
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(Fourth(?:\\s*Macc(?:abeees|cabee[es])|\\.\\s*Macc(?:abeees|cabee[es])))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rom"],
        testament: "n",
        prefix_group: 19
      }, `(?:^|(?<=[^\\p{L}]))(Epistula\\s*ad\\s*Romanos)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Cor"],
        testament: "n",
        prefix_group: 20
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:\\(1\\s*Corinthians\\)\\s*First\\s*Letter\\s*from\\s*Small\\s*Man\\s*to\\s*the\\s*Sacred\\s*Family\\s*in\\s*Village\\s*of\\s*Pleasure|1\\s*Corinthians\\s*letter|Qorintiyim\\s*Aleph\\s*\\(1\\s*Corinthians\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Pet"],
        testament: "n",
        prefix_group: 21
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(II(?:\\s*Petrova\\s*Poslanica|\\.\\s*Petrova\\s*Poslanica))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Matt"],
        testament: "n",
        prefix_group: 22
      }, `(?:^|(?<=[^\\p{L}]))(The\\s*Gospel\\s*(?:of\\s*S(?:t(?:\\s*Matt(?:iew|hiew)|\\.\\s*Matt(?:iew|hiew))|aint(?:\\s*Matt(?:iew|hiew)|\\.\\s*Matt(?:iew|hiew)))|according\\s*to\\s*S(?:t(?:\\s*Matt(?:iew|hiew)|\\.\\s*Matt(?:iew|hiew))|aint(?:\\s*Matt(?:iew|hiew)|\\.\\s*Matt(?:iew|hiew)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phlm"],
        testament: "n",
        prefix_group: 19
      }, `(?:^|(?<=[^\\p{L}]))(Epistula(?:\\s*ad\\s*Philemonem|m\\s*ad\\s*Philemonem))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Prov"],
        testament: "o",
        prefix_group: 23
      }, `(?:^|(?<=[^\\p{L}]))(Proverbios\\.\\s*de\\s*Salomon\\.)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phil"],
        testament: "n",
        prefix_group: 24
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(Philippians\\)\\s*Small\\s*Man\\s*to\\s*the\\s*Sacred\\s*Family\\s*in\\s*Village\\s*of\\s*Horses|Pilipiyim\\s*\\(Philippians\\)|Epistula\\s*ad\\s*Philippenses))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Isa"],
        testament: "o",
        prefix_group: 25
      }, `(?:^|(?<=[^\\p{L}]))((?:Isaia(?:ha|[ai]ha|s\\s*\\(Isaiah\\))|Yeshayah\\s*\\(Isaiah\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Esd"],
        testament: "a",
        prefix_group: 26
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*Ezdras|\\.\\s*Ezdras)|Ezdras\\s*II|2(?:\\s*(?:Ezdras(?:za|ova)|k(?:\\s*Ezdrasova|\\.\\s*Ezdrasova))|\\.\\s*Ezdras(?:za|ova))|Dru(?:ga(?:\\s*Ezdrasza|\\.\\s*Ezdrasza)|h(?:a(?:\\s*(?:Ezdrasova|kniha(?:\\s*Ezdrasova|\\.\\s*Ezdrasova))|\\.\\s*Ezdrasova)|y(?:\\s*(?:Ezdrasova|list(?:\\s*Ezdrasova|\\.\\s*Ezdrasova))|\\.\\s*Ezdrasova)))|Liber\\s*(?:Esdrae\\s*II|II\\s*Esdrae)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Esd"],
        testament: "a",
        prefix_group: 27
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:\\s*Ezdras(?:za|ova)|\\.\\s*Ezdras(?:za|ova)|II(?:\\s*E(?:zdra|sdras)|\\.\\s*E(?:zdra|sdras)))|1(?:\\s*(?:Ezdras(?:za|ova)|k(?:\\s*Ezdrasova|\\.\\s*Ezdrasova))|\\.\\s*Ezdras(?:za|ova))|P(?:rv(?:ni(?:\\s*Ezdras|\\.\\s*Ezdras)|a(?:\\s*(?:Ezdrasova|kniha(?:\\s*Ezdrasova|\\.\\s*Ezdrasova))|\\.\\s*Ezdrasova)|y(?:\\s*(?:Ezdrasova|list(?:\\s*Ezdrasova|\\.\\s*Ezdrasova))|\\.\\s*Ezdrasova))|ierwsz[aey](?:\\s*Ezdrasza|\\.\\s*Ezdrasza))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Sam"],
        testament: "o",
        prefix_group: 28
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*Samu(?:al[ls]|el(?:[lsaei]|o[wv]a))|\\.\\s*Samuelin\\s*kirja)|2(?:\\s*(?:i\\s*Samuelit|Ksiegi\\s*Samuel(?:a|owa))|\\.\\s*Ksiegi\\s*Samuel(?:a|owa))|Pili\\s*Samueli|Drug(?:i\\s*Samuelowa|a\\s*Ksiegi\\s*Samuel(?:a|owa))|Secondo\\s*libro\\s*di\\s*Samuele))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gal"],
        testament: "n",
        prefix_group: 29
      }, `(?:^|(?<=[^\\p{L}]))((?:Galati(?:an(?:s|as|i(?:s|an)|un)|yan(?:s|ians))|Epistula\\s*ad\\s*Galatas|Barua\\s*kwa\\s*Wagalatia))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mal"],
        testament: "o",
        prefix_group: 30
      }, `(?:^|(?<=[^\\p{L}]))((?:Malachias|Liv\\s*Malachi\\s*a|Prophetia\\s*Malachiae))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Pet"],
        testament: "n",
        prefix_group: 31
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*Petrova|\\.\\s*Petrova)|2(?:\\s*Petrova\\s*Poslanica|\\.\\s*Petrova\\s*Poslanica)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Sam"],
        testament: "o",
        prefix_group: 32
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:\\s*(?:Samueli[ns]|Ksiegi\\s*Samuel(?:a|owa))|\\.\\s*Ksiegi\\s*Samuel(?:a|owa))|1(?:\\s*(?:i\\s*Samuelit|Ksiegi\\s*Samuel(?:a|owa))|\\.\\s*Ksiegi\\s*Samuel(?:a|owa))|P(?:r(?:vni\\s*Samuelova|imo\\s*libro\\s*di\\s*Samuele)|ierwsz[aey]\\s*Ksiegi\\s*Samuel(?:a|owa))|Fyrri\\s*Samuelsbok))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rom"],
        testament: "n",
        prefix_group: 33
      }, `(?:^|(?<=[^\\p{L}]))((?:ad\\s*Romanos|S\\.\\s*Pavlo\\s*a\\s*los\\s*Romanos\\.))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phil"],
        testament: "n",
        prefix_group: 34
      }, `(?:^|(?<=[^\\p{L}]))((?:Philip(?:ians|p(?:ans|i(?:ns|ans)|eans|pians))|ad\\s*Philippenses))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Prov"],
        testament: "o",
        prefix_group: 35
      }, `(?:^|(?<=[^\\p{L}]))((?:Proverb(?:ios|ele\\s*lui\\s*Solomon)|Liber\\s*Proverbiorum))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Cor"],
        testament: "n",
        prefix_group: 36
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:Corint(?:i(?:o(?:s|ns)|ers)|hi(?:an(?:s|[ao]s)|ers))|Korintherbrevet)|\\.\\s*(?:Corinthi(?:an(?:s|[ao]s)|ers)|Korintherbrevet)|Corinthians|st(?:\\s*Corinthian(?:s|[ao]s)|\\.\\s*Corinthian(?:s|[ao]s)))|I(?:\\s*Corinthi(?:an(?:s|[ao]s)|ers)|\\.\\s*Corinthi(?:an(?:s|[ao]s)|ers))|First(?:\\s*Corinthian(?:s|[ao]s)|\\.\\s*Corinthian(?:s|[ao]s))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Cor"],
        testament: "n",
        prefix_group: 37
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:Corint(?:i(?:o(?:s|ns)|ers)|hi(?:an(?:s|[ao]s)|ers))|Korintherbrevet)|\\.\\s*(?:Corinthi(?:an(?:s|[ao]s)|ers)|Korintherbrevet)|Corinthians|nd(?:\\s*Corinthian(?:s|[ao]s)|\\.\\s*Corinthian(?:s|[ao]s)))|II(?:\\s*Corint(?:h(?:e|a(?:ns|i(?:ns|ans))|i(?:a(?:n|i(?:d|ns)|ans)|n(?:s|as)|e(?:r|ns)|o(?:s|ns)|ians)|o(?:ans|ians))|i(?:o(?:s|ns)|ers))|\\.\\s*Corint(?:h(?:e|a(?:ns|i(?:ns|ans))|i(?:a(?:n|i(?:d|ns)|ans)|n(?:s|as)|e(?:r|ns)|o(?:s|ns)|ians)|o(?:ans|ians))|i(?:o(?:s|ns)|ers)))|Second(?:\\s*Corinthian(?:s|[ao]s)|\\.\\s*Corinthian(?:s|[ao]s))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezra"],
        testament: "o",
        prefix_group: 38
      }, `(?:^|(?<=[^\\p{L}]))(Ks(?:\\s*Ezdrasza|\\.\\s*Ezdrasza|iega(?:\\s*Ezdrasza|\\.\\s*Ezdrasza)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jer"],
        testament: "o",
        prefix_group: 39
      }, `(?:^|(?<=[^\\p{L}]))((?:Jeremia(?:s(?:\\s*(?:\\(Jeremiah\\)|bok|profeta\\s*konyve)|'\\s*Bog|’\\s*Bog|za)|n\\s*kirja)|Liv\\s*Jeremi\\s*an|Aklat\\s*ni\\s*Jeremia[hs]|Sulat\\s*ni\\s*Jeremias|Yirmeyahu\\s*\\(Jeremiah\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Matt"],
        testament: "n",
        prefix_group: 40
      }, `(?:^|(?<=[^\\p{L}]))((?:Ew(?:\\s*Mateusza|\\.\\s*Mateusza|angelia\\s*(?:Mateusza|wg\\s*sw(?:\\s*Mateusza|\\.\\s*Mateusza)))|Gospel\\s*(?:of\\s*S(?:t(?:\\s*Matt(?:iew|hiew)|\\.\\s*Matt(?:iew|hiew))|aint(?:\\s*Matt(?:iew|hiew)|\\.\\s*Matt(?:iew|hiew)))|according\\s*to\\s*S(?:t(?:\\s*Matt(?:iew|hiew)|\\.\\s*Matt(?:iew|hiew))|aint(?:\\s*Matt(?:iew|hiew)|\\.\\s*Matt(?:iew|hiew))))|The\\s*Gospel\\s*(?:of(?:\\s*(?:Matt(?:iew|hiew)|S(?:t(?:\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew))))|aint(?:\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew))))))|\\.\\s*Matt(?:iew|hiew))|according\\s*to(?:\\s*(?:Matt(?:iew|hiew)|S(?:t(?:\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew))))|aint(?:\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew))))))|\\.\\s*Matt(?:iew|hiew)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Macc"],
        testament: "a",
        prefix_group: 41
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(1\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es]))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Macc"],
        testament: "a",
        prefix_group: 42
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es])|II(?:\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es])|\\.\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es]))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezek"],
        testament: "o",
        prefix_group: 38
      }, `(?:^|(?<=[^\\p{L}]))(Ks(?:\\s*Ezechiela|\\.\\s*Ezechiela|ieg[ai](?:\\s*Ezechiela|\\.\\s*Ezechiela)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mic"],
        testament: "o",
        prefix_group: 43
      }, `(?:^|(?<=[^\\p{L}]))(Ks(?:\\s*Micheasza|\\.\\s*Micheasza|ieg[ai](?:\\s*Micheasza|\\.\\s*Micheasza)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lam"],
        testament: "o",
        prefix_group: 44
      }, `(?:^|(?<=[^\\p{L}]))((?:Jeremias(?:\\s*sir|ov\\s*Plac)|Plac\\s*Jeremias[uo]v|Galarnad\\s*Jeremiah|Klagelieder\\s*Jeremias|Lamentacoes\\s*de\\s*Jeremias|De\\s*Klaagliederen\\s*van\\s*Jeremia))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Chr"],
        testament: "o",
        prefix_group: 45
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(1\\s*i(?:\\s*Kronikave|\\.\\s*Kronikave))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Chr"],
        testament: "o",
        prefix_group: 46
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(2\\s*i(?:\\s*Kronikave|\\.\\s*Kronikave))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["EpJer"],
        testament: "a",
        prefix_group: 47
      }, `(?:^|(?<=[^\\p{L}]))((?:Ep(?:\\s*of\\s*Jeremiah|\\.\\s*of\\s*Jeremiah|istle\\s*of\\s*Jeremiah)|Jeremia(?:s(?:\\s*(?:brev|levele)|'\\s*Brev|’\\s*Brev|ov\\s*list)|n\\s*kirje)|L(?:et(?:\\s*of\\s*Jeremiah|\\.\\s*of\\s*Jeremiah|ter\\s*of\\s*Jeremiah)|iham\\s*ni\\s*Jeremias)|Carta\\s*(?:Jeremias|de\\s*Jeremias)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3Macc"],
        testament: "a",
        prefix_group: 48
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:III(?:\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s))|\\.\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s)))|Third(?:\\s*Macc(?:abeees|cabee[es])|\\.\\s*Macc(?:abeees|cabee[es]))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zeph"],
        testament: "o",
        prefix_group: 49
      }, `(?:^|(?<=[^\\p{L}]))((?:Ks(?:\\s*Sofoniasza|\\.\\s*Sofoniasza|ieg[ai](?:\\s*Sofoniasza|\\.\\s*Sofoniasza))|Sophonias\\s*\\(Zephaniah\\)|Tsephanyah\\s*\\(Zephaniah\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Pet"],
        testament: "n",
        prefix_group: 50
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Prvni(?:\\s*Petrova|\\.\\s*Petrova)|[1I](?:\\s*Petrova\\s*Poslanica|\\.\\s*Petrova\\s*Poslanica)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phlm"],
        testament: "n",
        prefix_group: 51
      }, `(?:^|(?<=[^\\p{L}]))((?:ad\\s*Philemonem|Kirje\\s*Filemonille|Pavlova\\s*poslanica\\s*Filemonu))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zech"],
        testament: "o",
        prefix_group: 52
      }, `(?:^|(?<=[^\\p{L}]))(Ks(?:\\s*Zachariasza|\\.\\s*Zachariasza|ieg[ai](?:\\s*Zachariasza|\\.\\s*Zachariasza)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["4Macc"],
        testament: "a",
        prefix_group: 18
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(Fourth(?:\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))|\\.\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eccl"],
        testament: "o",
        prefix_group: 53
      }, `(?:^|(?<=[^\\p{L}]))((?:Liber\\s*Ecclesiastes|Qoheleth\\s*\\(Ecclesiastes\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Thess"],
        testament: "n",
        prefix_group: 54
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(II(?:\\s*Thesszalonikaiakhoz|\\.\\s*Thesszalonikaiakhoz))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["SgThree"],
        testament: "a",
        prefix_group: 55
      }, `(?:^|(?<=[^\\p{L}]))(El\\s*(?:Canto\\s*de\\s*los\\s*(?:3\\s*Jovenes\\s*Hebreos|Tres\\s*Jovenes\\s*Hebreos)|Himno\\s*de\\s*los\\s*3\\s*Jovenes\\s*Hebreos))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Isa"],
        testament: "o",
        prefix_group: 56
      }, `(?:^|(?<=[^\\p{L}]))((?:Isai(?:a(?:[hs]|[ai]h)|ha|i(?:ha|[ai]ha)|sha)|Liber\\s*Isaiae))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rom"],
        testament: "n",
        prefix_group: 57
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(Romans\\)\\s*Small\\s*Man\\s*to\\s*the\\s*Sacred\\s*Family\\s*in\\s*Village\\s*of\\s*Iron|Rom(?:an(?:os|s\\s*letter)|iyim\\s*\\(Romans\\))|Lettera\\s*ai\\s*Romani|Sulat\\s*sa\\s*mga\\s*Romano|Epistol(?:a\\s*di\\s*S\\.\\s*Paolo\\s*a(?:'\\s*Romani|’\\s*Romani)|e\\s*di\\s*S\\.\\s*Paolo\\s*ai\\s*Romani)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Esd"],
        testament: "a",
        prefix_group: 58
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:E(?:zdras|sdrasbog)|k(?:\\s*Ezdras|\\.\\s*Ezdras))|\\.\\s*E(?:zdras|sdrasbog))|I(?:\\s*Ezdras|\\.\\s*Ezdras|II(?:\\s*E(?:zra|sdra)|\\.\\s*E(?:zra|sdra)))|E(?:zdras\\s*I|lso(?:\\s*Ezdras|\\.\\s*Ezdras))|Prv(?:a(?:\\s*(?:Ezdras|kniha(?:\\s*Ezdras|\\.\\s*Ezdras))|\\.\\s*Ezdras)|y(?:\\s*(?:Ezdras|list(?:\\s*Ezdras|\\.\\s*Ezdras))|\\.\\s*Ezdras))|3(?:\\s*Esdrasbog|\\.\\s*Esdrasbog)|Liber\\s*(?:Esdrae\\s*I|I\\s*Esdrae)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Esd"],
        testament: "a",
        prefix_group: 59
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:E(?:zdras|sdrasbog)|k(?:\\s*Ezdras|\\.\\s*Ezdras))|\\.\\s*E(?:zdras|sdrasbog))|II(?:\\s*E(?:zdra|sdra[se])|\\.\\s*E(?:zdra|sdra[se]))|4(?:\\s*Esdrasbog|\\.\\s*Esdrasbog)|Druh(?:a(?:\\s*(?:Ezdras|kniha(?:\\s*Ezdras|\\.\\s*Ezdras))|\\.\\s*Ezdras)|y(?:\\s*(?:Ezdras|list(?:\\s*Ezdras|\\.\\s*Ezdras))|\\.\\s*Ezdras))|Masodik(?:\\s*Ezdras|\\.\\s*Ezdras)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Kgs"],
        testament: "o",
        prefix_group: 60
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:III(?:\\s*(?:Reg(?:i|norum)|K(?:ingdoms|siegi(?:\\s*Krolewska|\\.\\s*Krolewska)))|\\.\\s*(?:Reg(?:i|norum)|Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska)))|Prvni(?:\\s*Kralovska|\\.\\s*Kralovska)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Sam"],
        testament: "o",
        prefix_group: 61
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:\\s*Samu(?:al[ls]|el(?:[lsaei]|o[wv]a))|\\.\\s*Samuelin\\s*kirja)|Prvni(?:\\s*Samuel|\\.\\s*Samuelova)|1(?:\\s*Samuel(?:sboken|in\\s*kirja)|\\.\\s*Samuel(?:sboken|in\\s*kirja))|Cartea\\s*I\\s*a\\s*lui\\s*Samuel))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Sam"],
        testament: "o",
        prefix_group: 62
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*(?:Sam(?:u(?:[aei]l|u(?:'eel|’eel))|yel|weli)|Regilor|Ksiegi\\.\\s*Samuelowa)|\\.\\s*(?:Regilor|Samueli[ns]|Ksiegi\\.\\s*Samuelowa))|Samueli\\s*II|Pili\\s*Samweli|2(?:\\s*Samuel(?:sboken|in\\s*kirja)|\\.\\s*Samuel(?:sboken|in\\s*kirja))|Cartea\\s*II\\s*a\\s*lui\\s*Samuel|Drugi\\s*Ksiegi\\.\\s*Samuelowa))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jer"],
        testament: "o",
        prefix_group: 63
      }, `(?:^|(?<=[^\\p{L}]))((?:Jeremi(?:a[hsn]|ha)|Erm(?:'yaaha|’yaaha)|yirmiyaah-ha-ha))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gal"],
        testament: "n",
        prefix_group: 64
      }, `(?:^|(?<=[^\\p{L}]))((?:Galat(?:i(?:a(?:[ns]|i(?:d|ns)|ans)|y(?:an|unians))|a(?:sve|laiskirje))|ad\\s*Galatas|Wagalatia|L(?:ist\\s*Galatanom|ayang\\s*Paulus\\s*Galatia)|K(?:ehillah\\s*in\\s*Galatia|irje\\s*galatalaisille)|galati(?:karams\\s*patra|harulai\\s*patra)|Brevet\\s*til\\s*Galaterne|S(?:\\.\\s*Pavlo\\s*a\\s*los\\s*Galatas\\.|ulat\\s*sa\\s*mga\\s*taga\\s*Galacia)|Pa(?:l\\s*levele\\s*a\\s*galatakhoz|ulus(?:'\\s*Brev\\s*til\\s*Galaterne|’\\s*(?:Brev\\s*til\\s*Galaterne|brev\\s*til\\s*galaterne)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mic"],
        testament: "o",
        prefix_group: 65
      }, `(?:^|(?<=[^\\p{L}]))(Micheas(?:\\.|\\s*\\(Micah\\)|za))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezra"],
        testament: "o",
        prefix_group: 66
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Ezdrasza|Liv\\s*Esdras\\s*la|1\\s*Esdras\\s*\\(Ezra\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Matt"],
        testament: "n",
        prefix_group: 67
      }, `(?:^|(?<=[^\\p{L}]))((?:Mateusza|S(?:t(?:\\s*Matt(?:iew|hiew)|\\.\\s*Matt(?:iew|hiew))|aint(?:\\s*Matt(?:iew|hie[wu])|\\.\\s*Matt(?:iew|hiew)))|Gospel\\s*(?:of(?:\\s*(?:Matt(?:iew|hiew)|S(?:t(?:\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew))))|aint(?:\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew))))))|\\.\\s*Matt(?:iew|hiew))|according\\s*to(?:\\s*(?:Matt(?:iew|hiew)|S(?:t(?:\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew))))|aint(?:\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew))))))|\\.\\s*Matt(?:iew|hiew)))|The\\s*Gospel\\s*(?:of(?:\\s*(?:Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|S(?:t(?:\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew)))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))|aint(?:\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew)))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew))))|according\\s*to(?:\\s*(?:Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|S(?:t(?:\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew)))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))|aint(?:\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew)))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))))|Das\\s*Evangelium\\s*nach(?:\\s*Mattha(?:us|eus)|\\.\\s*Mattha(?:us|eus))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mal"],
        testament: "o",
        prefix_group: 68
      }, `(?:^|(?<=[^\\p{L}]))(Mal(?:’aki\\s*\\(Malachi\\)|a(?:chi[ae]|kia(?:s(?:’\\s*Bog|'\\s*Bog|\\s*profeta\\s*konyve)|n\\s*kirja))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Pet"],
        testament: "n",
        prefix_group: 50
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*Pet(?:r(?:ova|usbrevet)|ersbrev)|\\.\\s*Pet(?:r(?:ova|usbrevet)|ersbrev))|I(?:\\s*Petrova|\\.\\s*Petrova)|Prvni(?:\\s*Petruv|\\.\\s*Petruv)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Pet"],
        testament: "n",
        prefix_group: 69
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*Pet(?:r(?:ova|usbrevet)|ersbrev)|\\.\\s*Pet(?:r(?:ova|usbrevet)|ersbrev))|II(?:\\s*Petr(?:u[vs]|ov)|\\.\\s*Petr(?:u[vs]|ov))|Epistula\\s*II\\s*Petri))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jonah"],
        testament: "o",
        prefix_group: 70
      }, `(?:^|(?<=[^\\p{L}]))(Jonasse(?:-[iy]|h))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zeph"],
        testament: "o",
        prefix_group: 71
      }, `(?:^|(?<=[^\\p{L}]))((?:Zephan(?:ia[hs]|aiah)|Sofoniasza|Proroctwo\\s*Sofoniaszowe))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Cor"],
        testament: "n",
        prefix_group: 72
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*(?:Cor(?:int(?:[ho]|i(?:o|e(?:r|ni)|ans)|eni)|thians)|Korint(?:os|usi|anom|iers|h(?:iers|usiakhoz)))|\\.\\s*(?:Cor(?:int(?:[ho]|i(?:o|e(?:r|ni)|ans)|eni)|thians)|Korint(?:os|usi|anom|iers|h(?:iers|usiakhoz))))|2(?:\\s*(?:Corint(?:i(?:o|e(?:r|ni)|ans)|h(?:e|a(?:ns|i(?:ns|ans))|i(?:a(?:n|i(?:d|ns)|ans)|n(?:s|as)|e(?:r|ns)|o(?:s|ns)|ians)|o(?:ans|ians)))|Korint(?:herbrev|erbrevet))|\\.\\s*(?:Corint(?:h(?:e|a(?:ns|i(?:ns|ans))|i(?:a(?:n|i(?:d|ns)|ans)|n(?:s|as)|e(?:r|it|ns)|o(?:s|ns)|ians)|o(?:ans|ians))|i(?:o(?:s|ns)|ers))|Korint(?:herbrev|erbrevet))|Corint(?:hian|ians)|nd(?:\\s*Corinth(?:a(?:ns|i(?:ns|ans))|i(?:a(?:n|[ai]ns)|n(?:s|as)|ons|ians)|o(?:ans|ians))|\\.\\s*Corinth(?:a(?:ns|i(?:ns|ans))|i(?:a(?:n|[ai]ns)|n(?:s|as)|ons|ians)|o(?:ans|ians))))|Second(?:\\s*Corinth(?:a(?:ns|i(?:ns|ans))|i(?:a(?:n|[ai]ns)|n(?:s|as)|ons|ians)|o(?:ans|ians))|\\.\\s*Corinth(?:a(?:ns|i(?:ns|ans))|i(?:a(?:n|[ai]ns)|n(?:s|as)|ons|ians)|o(?:ans|ians)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phil"],
        testament: "n",
        prefix_group: 73
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:hil(?:ip(?:a(?:ns|ins)|i(?:a(?:n|id)|ns|un|ens|ians)|p(?:a(?:n|i(?:ns|ans))|i(?:n|a(?:n|i(?:d|ns)|ans)|e(?:ns|it)|ians|beliekhez)|e(?:r|an|nses)|pian))|lip(?:a(?:ns|ins)|[ei]ans|p[ei]ans)|ppians)|a(?:l\\s*levele\\s*a\\s*filippiekhez|vlova\\s*poslanica\\s*Filipljanima))|Filipi(?:an(?:s|eve)|yanians)|List\\s*do\\s*Filip(?:ian|pian)|Mga\\s*Taga(?:\\s*Filipos|-(?:\\s*Filipos|Filipos))|B(?:arua\\s*kwa\\s*Wafilipi|ref\\s*Pals\\s*til\\s*Filippimanna)|Waraka\\s*kwa\\s*Wafilipi|K(?:ehillah\\s*in\\s*Philippi|irje\\s*filippilaisille)|S\\.\\s*Pavlo\\s*a\\s*los\\s*Philipp\\.))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Prov"],
        testament: "o",
        prefix_group: 74
      }, `(?:^|(?<=[^\\p{L}]))((?:Proverb(?:i[oa]|e(?:s|le))|Mishle\\s*\\(Proverbs\\)|Ks(?:\\s*Przypowiesci\\s*Salomona|\\.\\s*Przypowiesci\\s*Salomona|ieg[ai](?:\\s*Przypowiesci\\s*Salomona|\\.\\s*Przypowiesci\\s*Salomona))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezek"],
        testament: "o",
        prefix_group: 75
      }, `(?:^|(?<=[^\\p{L}]))((?:Ezechiel(?:\\.|\\s*\\(Ezekiel\\)|[ae])|[HI]ezechiel|Prophetia\\s*Ezechielis))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lev"],
        testament: "o",
        prefix_group: 76
      }, `(?:^|(?<=[^\\p{L}]))((?:L(?:eviti(?:kus|c(?:os|usi))|awiyan-haa|iber\\s*Leviticus)|Wayyiqra\\s*\\(Leviticus\\)|III(?:\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)|\\.\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Chr"],
        testament: "o",
        prefix_group: 77
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*(?:K(?:ronik(?:a|el)|siegi(?:\\s*Kronik|\\.\\s*Kronik))|C(?:ronicles|hron[io]cles))|\\.\\s*(?:K(?:ronik(?:a|el)|siegi(?:\\s*Kronik|\\.\\s*Kronik))|C(?:ronicles|hron[io]cles)))|2(?:\\s*(?:i(?:\\s*Kronika|\\.\\s*Kronika)|Cronicles|Kronikave)|\\.\\s*Kronikave|Kronikak)|D(?:rugi\\s*Ksiegi(?:\\s*Kronik|\\.\\s*Kronik)|ibre\\s*haYamim\\s*Bet\\s*\\(2\\s*Chronicles\\))|Liber\\s*II\\s*Paralipomenon))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Chr"],
        testament: "o",
        prefix_group: 78
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:i(?:\\s*Kronika|\\.\\s*Kronika)|Cronicles|Kronikave)|\\.\\s*Kronikave|Kronikak)|Prvni(?:\\s*Kronik|\\.\\s*Kronik)|Dibre\\s*haYamim\\s*Aleph\\s*\\(1\\s*Chronicles\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3John"],
        testament: "n",
        prefix_group: 79
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(III(?:\\s*(?:J(?:anova|ohanneksen\\s*kirje)|San\\s*J(?:a[au]n|u[ua]n)|Yo(?:hanes|oxanaa))|\\.\\s*(?:J(?:anova|ohanneksen\\s*kirje)|Yo(?:hanes|oxanaa))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Cor"],
        testament: "n",
        prefix_group: 36
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:Corint(?:i(?:o|e(?:r|ni)|ans)|h(?:e|a(?:ns|i(?:ns|ans))|i(?:a(?:n|i(?:d|ns)|ans)|n(?:s|as)|e(?:r|ns)|o(?:s|ns)|ians)|o(?:ans|ians)))|Korint(?:herbrev|erbrevet))|\\.\\s*(?:Corint(?:h(?:e|a(?:ns|i(?:ns|ans))|i(?:a(?:n|i(?:d|ns)|ans)|n(?:s|as)|e(?:r|it|ns)|o(?:s|ns)|ians)|o(?:ans|ians))|i(?:o(?:s|ns)|ers))|Korint(?:herbrev|erbrevet))|Corint(?:hian|ians)|st(?:\\s*Corinth(?:a(?:ns|i(?:ns|ans))|i(?:a(?:n|[ai]ns)|n(?:s|as)|ons|ians)|o(?:ans|ians))|\\.\\s*Corinth(?:a(?:ns|i(?:ns|ans))|i(?:a(?:n|[ai]ns)|n(?:s|as)|ons|ians)|o(?:ans|ians))))|I(?:\\s*Corint(?:h(?:e|a(?:ns|i(?:ns|ans))|i(?:a(?:n|i(?:d|ns)|ans)|n(?:s|as)|e(?:r|ns)|o(?:s|ns)|ians)|o(?:ans|ians))|i(?:o(?:s|ns)|ers))|\\.\\s*Corint(?:h(?:e|a(?:ns|i(?:ns|ans))|i(?:a(?:n|i(?:d|ns)|ans)|n(?:s|as)|e(?:r|ns)|o(?:s|ns)|ians)|o(?:ans|ians))|i(?:o(?:s|ns)|ers)))|First(?:\\s*Corinth(?:a(?:ns|i(?:ns|ans))|i(?:a(?:n|[ai]ns)|n(?:s|as)|ons|ians)|o(?:ans|ians))|\\.\\s*Corinth(?:a(?:ns|i(?:ns|ans))|i(?:a(?:n|[ai]ns)|n(?:s|as)|ons|ians)|o(?:ans|ians)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mark"],
        testament: "n",
        prefix_group: 80
      }, `(?:^|(?<=[^\\p{L}]))((?:Ma(?:rcoosee|buting\\s*Balita\\s*ayon\\s*kay\\s*San\\s*Marcos)|Sulat\\s*ni\\s*San\\s*Marcos|E(?:l\\s*Evangelio(?:\\s*de\\s*Marcos|\\.\\s*segvn\\s*S\\.\\s*Marcos\\.)|banghelyo\\s*ni\\s*San\\s*Marcos)|Das\\s*Evangelium\\s*nach(?:\\s*Markus|\\.\\s*Markus)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phlm"],
        testament: "n",
        prefix_group: 81
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(Philemon\\)\\s*Small\\s*Man\\s*to\\s*He\\s*Shows\\s*Kindness|P(?:hilemon(?:\\s*letter|[ain]|em|hoz|brief)|oslanica\\s*Filemonu|ileymon\\s*\\(Philemon\\)|al\\s*levele\\s*Filemonhoz)|Filemoni(?:t|lle)|L(?:ist\\s*(?:do\\s*Filemona|Filemonovi)|ettera\\s*a\\s*Filemone)|B(?:arua\\s*kwa\\s*Filemoni|revet\\s*till\\s*Filemon)|S\\.\\s*Pavlo\\s*a\\s*Philemon\\.|Waraka\\s*kwa\\s*Filemoni|Epistol[ae]\\s*di\\s*S\\.\\s*Paolo\\s*a\\s*Filemone))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["EpJer"],
        testament: "a",
        prefix_group: 82
      }, `(?:^|(?<=[^\\p{L}]))((?:Ep(?:\\s*Jeremie|\\.\\s*Jeremie|itre\\s*de\\s*Jeremie)|Br(?:ef\\s*Jeremia|ief\\s*(?:des\\s*Jeremia|van\\s*Jeremia))|Lettre\\s*de\\s*Jeremie))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Macc"],
        testament: "a",
        prefix_group: 83
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s))|\\.\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es])|st(?:\\s*Macc(?:abeees|cabee[es])|\\.\\s*Macc(?:abeees|cabee[es])))|I(?:\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es])|\\.\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es]))|First(?:\\s*Macc(?:abeees|cabee[es])|\\.\\s*Macc(?:abeees|cabee[es]))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Macc"],
        testament: "a",
        prefix_group: 84
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s))|\\.\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es])|nd(?:\\s*Macc(?:abeees|cabee[es])|\\.\\s*Macc(?:abeees|cabee[es])))|II(?:\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s))|\\.\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s)))|Second(?:\\s*Macc(?:abeees|cabee[es])|\\.\\s*Macc(?:abeees|cabee[es]))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zech"],
        testament: "o",
        prefix_group: 85
      }, `(?:^|(?<=[^\\p{L}]))(Z(?:a(?:charias(?:\\.|\\s*\\(Zechariah\\)|za)|karias(?:'\\s*Bog|’\\s*Bog|\\s*profeta\\s*konyve))|ekaryah\\s*\\(Zechariah\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Obad"],
        testament: "o",
        prefix_group: 86
      }, `(?:^|(?<=[^\\p{L}]))((?:Ks(?:\\s*Abdiasza|\\.\\s*Abdiasza|ieg[ai](?:\\s*Abdiasza|\\.\\s*Abdiasza))|Obadja(?:s\\s*bok|n\\s*kirja)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Heb"],
        testament: "n",
        prefix_group: 87
      }, "(?:^|(?<=[^\\p{L}]))((?:\\(Hebrews\\)\\s*To\\s*the\\s*People\\s*of\\s*the\\s*Tribes\\s*of\\s*Wrestles\\s*with\\s*Creator|Hebraniyan|Mga\\s*Hebreohanon|Ib`rim\\s*\\(Hebrews\\)|Epistula\\s*ad\\s*Hebraeos|S\\.\\s*Pavlo\\s*a\\s*los\\s*Hebreos\\.|Pavlova\\s*poslanica\\s*Hebrejima))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/\"’'\\*=~\\-–—])|$)", "giu"),
      lazyBook({
        osis: ["3Macc"],
        testament: "a",
        prefix_group: 88
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:3(?:\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es])|\\.\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es])|rd(?:\\s*Macc(?:abeees|cabee[es])|\\.\\s*Macc(?:abeees|cabee[es])))|III(?:\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:abejska|kabe(?:een|usok)))|makkabilaiskirja)|\\.\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:abejska|kabe(?:een|usok)))|makkabilaiskirja))|Third(?:\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))|\\.\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["4Macc"],
        testament: "a",
        prefix_group: 89
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:4(?:\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es])|\\.\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es])|th(?:\\s*Macc(?:abeees|cabee[es])|\\.\\s*Macc(?:abeees|cabee[es])))|IV(?:\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es])|\\.\\s*Macc(?:ab(?:ee[eo]s|beeos)|cabee[es]))|Fourth(?:\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be))))|\\.\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be)))))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Tim"],
        testament: "n",
        prefix_group: 90
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*Timot(?:e(?:ovi|us(?:hoz|nak|kirje)|ju\\s*Poslanica)|heosz)|\\.\\s*Timot(?:e(?:ovi|us(?:hoz|nak|kirje)|ju\\s*Poslanica)|heosz))|2(?:\\s*Timoteusbrevet|\\.\\s*Timoteusbrevet)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lam"],
        testament: "o",
        prefix_group: 91
      }, `(?:^|(?<=[^\\p{L}]))((?:Marathi(?:\\s*Er(?:ya(?:ah|ha|iyah)|m(?:'yaah|’yaah))|[ey]yah)|Galarnad\\s*Ieremia|K(?:itab\\s*Nudub\\s*Yermia|laagliederen\\s*van\\s*Jeremia)|La(?:mentations\\s*de\\s*Jeremie|s\\s*Endechas\\.\\s*de\\s*Ieremias\\.)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      {
        osis: ["Ps"],
        testament: "oa",
        testament_books: { Ps: "oa" },
        extra: "1",
        regexp: /(?:^|(?<=[^\p{L}]))((?:(?:(?:(?:15|2)|3))?1\s*st|(?:1(?:1[0-9]|50|[6-9])|2[04-9]|3[04-9])\s*th|(?:1[02-4]|[4-9])(?:1\s*st|2\s*nd|3\s*rd|[04-9]\s*th|\s*th)|(?:[23])?2\s*nd|[23]3\s*rd|1[15]\s*th|3\s*rd)\s*Psalm)(?:(?=[\d\s\.?:,;\x1e\x1f&\(\)（）\[\]\/"’'\*=~\-–—])|$)/giu
      },
      lazyBook({
        osis: ["Ps"],
        testament: "oa",
        testament_books: { Ps: "oa" },
        prefix_group: 92
      }, `(?:^|(?<=[^\\p{L}]))((?:Salmenes\\s*bok|Psalmien\\s*kirja))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eccl"],
        testament: "o",
        prefix_group: 93
      }, `(?:^|(?<=[^\\p{L}]))(Ecclesiaste(?:\\.\\s*de\\s*Salomon\\.|s))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Nah"],
        testament: "o",
        prefix_group: 94
      }, `(?:^|(?<=[^\\p{L}]))(Nahumin\\s*kirja)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hag"],
        testament: "o",
        prefix_group: 95
      }, `(?:^|(?<=[^\\p{L}]))(Haggain\\s*kirja)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Tob"],
        testament: "a",
        prefix_group: 96
      }, `(?:^|(?<=[^\\p{L}]))(Tobitin\\s*kirja)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Kgs"],
        testament: "o",
        prefix_group: 97
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Liber\\s*II\\s*Regum|Druh[ay](?:\\s*Kralovska|\\.\\s*Kralovska)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["PrMan"],
        testament: "a",
        prefix_group: 98
      }, `(?:^|(?<=[^\\p{L}]))(The\\s*Pr\\s*Manasseh)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sir"],
        testament: "a",
        prefix_group: 99
      }, `(?:^|(?<=[^\\p{L}]))((?:K(?:\\s*Sirachovcova|\\.\\s*Sirachovcova|niha(?:\\s*Sirachovcova|\\.\\s*Sirachovcova))|E(?:l\\s*Ecclesiastico\\.|cclesiasticus\\s*\\(Sirach\\))|Liber\\s*Ecclesiasticus|Wijsheid\\s*van\\s*Jezus\\s*Sirach|The\\s*Wisdom\\s*of\\s*Jesus(?:\\s*(?:ben\\s*Sirach|Son\\s*of\\s*Sirach)|,\\s*Son\\s*of\\s*Sirach)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Tim"],
        testament: "n",
        prefix_group: 100
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Prvni(?:\\s*Timoteovi|\\.\\s*Timoteovi)|1(?:\\s*Timoteusbrevet|\\.\\s*Timoteusbrevet)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Acts"],
        testament: "n",
        prefix_group: 101
      }, `(?:^|(?<=[^\\p{L}]))(Kisah\\s*(?:Para\\s*Rasul|Rasul-rasul))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hab"],
        testament: "o",
        prefix_group: 102
      }, `(?:^|(?<=[^\\p{L}]))(Habakukin\\s*kirja)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Song"],
        testament: "o",
        prefix_group: 103
      }, `(?:^|(?<=[^\\p{L}]))(The\\s*Songs\\s*of\\s*S(?:o(?:ngs|lom[ao]ns)|alom[ao]ns))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Thess"],
        testament: "n",
        prefix_group: 104
      }, "(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:\\(2\\s*Thessalonians\\)\\s*Second\\s*Letter\\s*from\\s*Small\\s*Man\\s*to\\s*the\\s*Sacred\\s*Family\\s*in\\s*Village\\s*of\\s*False\\s*Victory|II(?:\\s*T(?:hess(?:alon(?:ains|i[ao]ns)|[eo]lonians|zalonika)|esszalonikaiakhoz)|\\.\\s*T(?:hess(?:alon(?:ains|i[ao]ns)|[eo]lonians|zalonika)|esszalonikaiakhoz))|2(?:\\s*Thess(?:aloni(?:ans\\s*letter|kerbrevet)|zalonikaiakhoz)|\\.\\s*Thesszalonikaiakhoz)|Epistula\\s*ad\\s*Thessalonicenses\\s*II|Tas`loniqim\\s*Bet\\s*\\(2\\s*Thessalonians\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/\"’'\\*=~\\-–—])|$)", "giu"),
      lazyBook({
        osis: ["Luke"],
        testament: "n",
        prefix_group: 105
      }, `(?:^|(?<=[^\\p{L}]))((?:Sulat\\s*ni\\s*San\\s*Lucas|The\\s*Gospel\\s*(?:of\\s*S(?:t(?:\\s*Luke|\\.\\s*Luke)|aint(?:\\s*Luke|\\.\\s*Luke))|according\\s*to\\s*S(?:t(?:\\s*Luke|\\.\\s*Luke)|aint(?:\\s*Luke|\\.\\s*Luke)))|E(?:l\\s*Evangelio\\s*de\\s*Lucas|banghelyo\\s*(?:ni\\s*San\\s*Lucas|ayon\\s*kay\\s*San\\s*Lucas)|vanjelium\\s*Podla\\s*Lukasa)|Das\\s*Evangelium\\s*nach(?:\\s*Lukas|\\.\\s*Lukas)|Mabuting\\s*Balita\\s*ayon\\s*kay\\s*San\\s*Lucas))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Col"],
        testament: "n",
        prefix_group: 106
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(Colossians\\)\\s*Small\\s*Man\\s*to\\s*the\\s*Sacred\\s*Family\\s*in\\s*Village\\s*of\\s*Giants|Colossians\\s*letter|Qolasim\\s*\\(Colossians\\)|Epistula\\s*ad\\s*Colossenses|Pa(?:ulus(?:’\\s*(?:brev\\s*til\\s*kolosserne|Brev\\s*til\\s*Kolossenserne)|'\\s*Brev\\s*til\\s*Kolossenserne)|vlova\\s*poslanica\\s*Kolosanima)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Neh"],
        testament: "o",
        prefix_group: 107
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(2(?:\\s*Esdras\\s*\\(Nehemias\\)|\\.Esdras\\s*neu\\s*Nehemias))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Wis"],
        testament: "a",
        prefix_group: 108
      }, `(?:^|(?<=[^\\p{L}]))(The\\s*Wisdom\\s*of\\s*Solomon)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Titus"],
        testament: "n",
        prefix_group: 109
      }, `(?:^|(?<=[^\\p{L}]))(Pal\\s*levele\\s*Tituszhoz)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eph"],
        testament: "n",
        prefix_group: 110
      }, "(?:^|(?<=[^\\p{L}]))((?:\\(Ephesians\\)\\s*Small\\s*Man\\s*to\\s*the\\s*Sacred\\s*Family\\s*in\\s*Village\\s*of\\s*Desire|Ep(?:istula\\s*ad\\s*Ephesios|h`siyim\\s*\\(Ephesians\\))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/\"’'\\*=~\\-–—])|$)", "giu"),
      lazyBook({
        osis: ["GkEsth"],
        testament: "a",
        prefix_group: 111
      }, `(?:^|(?<=[^\\p{L}]))((?:Esterarbok\\s*hin\\s*griska|Kreikkalainen\\s*Esterin\\s*kirja))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Thess"],
        testament: "n",
        prefix_group: 112
      }, "(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:\\(1\\s*Thessalonians\\)\\s*First\\s*Letter\\s*from\\s*Small\\s*Man\\s*to\\s*the\\s*Sacred\\s*Family\\s*in\\s*Village\\s*of\\s*False\\s*Victory|1(?:\\s*Thess(?:aloni(?:ans\\s*letter|kerbrevet)|zalonikaiakhoz)|\\.\\s*Thesszalonikaiakhoz)|I(?:\\s*Thesszalonikaiakhoz|\\.\\s*Thesszalonikaiakhoz)|Tas`loniqim\\s*Aleph\\s*\\(1\\s*Thessalonians\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/\"’'\\*=~\\-–—])|$)", "giu"),
      lazyBook({
        osis: ["SgThree"],
        testament: "a",
        prefix_group: 113
      }, `(?:^|(?<=[^\\p{L}]))((?:Song\\s*of\\s*the\\s*Three\\s*Hebrews|Canto\\s*de\\s*los\\s*(?:3\\s*Jovenes\\s*Hebreos|Tres\\s*Jovenes\\s*Hebreos)|Himno\\s*de\\s*los\\s*3\\s*Jovenes\\s*Hebreos|El\\s*(?:Canto\\s*de\\s*los\\s*Tres\\s*Jovenes\\s*Judios|Himno\\s*de\\s*los\\s*Tres\\s*Jovenes\\s*(?:Judios|Hebreos))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rev"],
        testament: "n",
        prefix_group: 114
      }, `(?:^|(?<=[^\\p{L}]))(Apocalyps(?:is\\s*Ioannis\\s*Apostoli|e\\s*\\(Revelations\\)\\s*of\\s*John))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Isa"],
        testament: "o",
        prefix_group: 115
      }, `(?:^|(?<=[^\\p{L}]))((?:Isa(?:ha|i(?:[hae]|i(?:h|[ai]h)|sh|ja)|a(?:ha|[ai](?:ha|[ai]ha))|yas\\.)|Knjiga\\s*proroka\\s*Isaije))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Sam"],
        testament: "o",
        prefix_group: 116
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*(?:Sam|K(?:ingdoms|siegi\\.\\s*Samuela)|Regnorum)|\\.\\s*(?:Samu(?:al[ls]|el(?:[lsei]|o[wv]a))|Regnorum|Ksiegi\\.\\s*Samuela))|Pili(?:\\s*Sam|\\.\\s*Samueli)|2(?:\\s*(?:Regilor|Samuel(?:i[nst]|sbo[gk])|i\\.\\s*Samuelit|Ksiegi\\.\\s*Samuelowa)|\\.\\s*(?:Regilor|Samuel(?:i[nst]|sbo[gk])|Ksiegi\\.\\s*Samuelowa))|S(?:amuelis\\s*II|econd(?:\\s*Kingdoms|\\.\\s*Kingdoms))|Dru(?:h[ay](?:\\s*Samuelova|\\.\\s*Samuelova)|g(?:i(?:\\.\\s*Samuelowa|\\s*Ksiegi\\.\\s*Samuela)|a\\s*Ksiegi\\.\\s*Samuelowa))|Andre\\s*Samuelsbok|Toinen(?:\\s*Samuelin\\s*kirja|\\.\\s*Samuelin\\s*kirja)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Acts"],
        testament: "n",
        prefix_group: 117
      }, `(?:^|(?<=[^\\p{L}]))((?:Kisah|A(?:'mal\\s*e\\s*Rusul(?:an|een)|’mal\\s*e\\s*Rusul(?:an|een)|mal\\s*e\\s*Rusul(?:an|een))|Faptele\\s*Apostolilor|Los\\s*Hechos\\s*de\\s*los\\s*Apostoles))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rom"],
        testament: "n",
        prefix_group: 118
      }, `(?:^|(?<=[^\\p{L}]))((?:Roman(?:[soi]|ds)|Mga\\s*Taga(?:\\s*Roma|-(?:\\s*Roma|Roma))|Barua\\s*kwa\\s*Waroma|Waraka\\s*kwa\\s*Waroma|Kirje\\s*roomalaisille|Pa(?:l\\s*levele\\s*a\\s*romaiakhoz|ulus(?:'\\s*Brev\\s*til\\s*Romerne|’\\s*(?:Brev\\s*til\\s*Romerne|brev\\s*til\\s*romerne)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Kgs"],
        testament: "o",
        prefix_group: 119
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*Reyes|st(?:\\s*Kings|\\.\\s*Kings))|III(?:\\s*(?:Reinos|Kralov)|\\.\\s*(?:Reinos|K(?:ralov|ingdoms)))|Prvni(?:\\s*Kral|\\.\\s*Kral)|First(?:\\s*Kings|\\.\\s*Kings)|Liber\\s*I\\s*Regum|Trzeci\\s*Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Kgs"],
        testament: "o",
        prefix_group: 120
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2\\s*Reyes|II(?:\\s*(?:Reg(?:i|um)|K(?:ings|ralovska|siegi(?:\\s*Krolewska|\\.\\s*Krolewska)))|\\.\\s*(?:Reg(?:i|um)|K(?:ralovska|siegi(?:\\s*Krolewska|\\.\\s*Krolewska))))|Second(?:\\s*Kings|\\.\\s*Kings)|Dru(?:h[ay](?:\\s*Kralov|\\.\\s*Kralov)|gi\\s*Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Prov"],
        testament: "o",
        prefix_group: 121
      }, `(?:^|(?<=[^\\p{L}]))((?:Pr(?:v(?:bos|erbios)|overb[sie]|everbios|zypowiesci\\s*Salomon(?:a|owych))|Mishlei\\s*\\(Pro\\)|Ordsprogenes\\s*Bog|De\\s*Spreuken\\s*van\\s*Salomo))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezra"],
        testament: "o",
        prefix_group: 122
      }, `(?:^|(?<=[^\\p{L}]))((?:Ez(?:dras|sdras\\s*konyve)|Liber\\s*Esdrae))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Esd"],
        testament: "a",
        prefix_group: 123
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:I(?:\\s*E(?:zra|sdra)|\\.\\s*E(?:zra|sdra))|V(?:\\s*E(?:zdra|sdras)|\\.\\s*E(?:zdra|sdras))|kalawang(?:\\s*Esdras|\\.\\s*Esdras))|4(?:\\s*E(?:zdra|sdras)|\\.(?:\\s*E(?:zdra|sdras)|Esdras))|2(?:\\s*E(?:zdra|sdra[se])|\\.(?:\\s*E(?:zdra|sdra[se])|o(?:\\s*Esdras|\\.\\s*Esdras))|[oa](?:\\s*Esdras|\\.\\s*Esdras)|e(?:\\s*Esdras|\\.\\s*Esdras|me(?:\\s*Esdras|\\.\\s*Esdras))|d(?:\\s*Esdras|\\.\\s*Esdras|e(?:\\s*Esdras|\\.\\s*Esdras))|nd(?:\\s*Esdras|\\.\\s*Esdras))|Pili(?:\\s*Ezra|\\.\\s*Ezra)|Esdras\\s*Latin|And(?:re(?:\\s*Esdras|\\.\\s*Esdras)|en(?:\\s*Esdrasbog|\\.\\s*Esdrasbog))|Se(?:cond(?:\\s*Esdras|\\.\\s*Esdras|[oa](?:\\s*Esdras|\\.\\s*Esdras))|gund[oa](?:\\s*Esdras|\\.\\s*Esdras))|Vierde(?:\\s*Esdras|\\.\\s*Esdras)|Tweede(?:\\s*Esdras|\\.\\s*Esdras)|Deuxieme(?:\\s*Esdras|\\.\\s*Esdras|s(?:\\s*Esdras|\\.\\s*Esdras))|Fjerde(?:\\s*Esdrasbog|\\.\\s*Esdrasbog)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Luke"],
        testament: "n",
        prefix_group: 124
      }, `(?:^|(?<=[^\\p{L}]))((?:Lu(?:ka(?:s(?:\\s*evangelium|a|evangeli(?:um|et)|ovo\\s*evangelium)|cs\\s*evangeliuma)|qaa(?:t|sa))|S(?:\\.\\s*Lucas|an\\s*Lucas)|Injil\\s*Lukas|Gospel\\s*(?:of\\s*S(?:t(?:\\s*Luke|\\.\\s*Luke)|aint(?:\\s*Luke|\\.\\s*Luke))|according\\s*to\\s*S(?:t(?:\\s*Luke|\\.\\s*Luke)|aint(?:\\s*Luke|\\.\\s*Luke)))|The\\s*Gospel\\s*(?:of(?:\\s*(?:Luke|S(?:t(?:\\s*Luk|\\.\\s*Luk)|aint(?:\\s*Luk|\\.\\s*Luk)))|\\.\\s*Luke)|according\\s*to(?:\\s*(?:Luke|S(?:t(?:\\s*Luk|\\.\\s*Luk)|aint(?:\\s*Luk|\\.\\s*Luk)))|\\.\\s*Luke))|E(?:vangeli(?:o\\s*de\\s*Lucas|um\\s*(?:nach(?:\\s*Lukas|\\.\\s*Lukas)|podle\\s*Lukase)|e(?:\\s*volgens\\s*Lu[ck]as|t\\s*etter\\s*Lukas))|banghelyo\\s*(?:ni\\s*San\\s*Lukas|ayon\\s*kay\\s*(?:Lu[ck]as|San\\s*Lukas)))|Het\\s*(?:Evangelie\\s*(?:van\\s*Lukas|naar\\s*Lukas)|evangelie\\s*naar\\s*Lucas)|Az\\s*oromhir\\s*Lukacs\\s*szerint|Mabuting\\s*Balita\\s*ayon\\s*kay\\s*(?:Lu[ck]as|San\\s*Lukas)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Esd"],
        testament: "a",
        prefix_group: 125
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*E(?:zdra|sdra[se])|\\.(?:\\s*E(?:zdra|sdra[se])|o(?:\\s*Esdras|\\.\\s*Esdras))|[oa](?:\\s*Esdras|\\.\\s*Esdras)|e(?:\\s*Esdras|\\.\\s*Esdras|r(?:\\s*Esdras|\\.\\s*Esdras|e(?:\\s*Esdras|\\.\\s*Esdras)))|st(?:\\s*Esdras|\\.\\s*Esdras)|re(?:\\s*Esdras|\\.\\s*Esdras))|I(?:\\s*E(?:zdra|sdra[se])|\\.\\s*E(?:zdra|sdra[se]))|3(?:\\s*E(?:zdra|sdras)|\\.(?:\\s*E(?:zdra|sdras)|Esdras)|e(?:\\s*Esdras|\\.\\s*Esdras))|Una(?:\\s*Esdras|\\.\\s*Esdras|ng(?:\\s*Esdras|\\.\\s*Esdras))|First(?:\\s*Esdras|\\.\\s*Esdras)|Pr(?:im(?:[oa](?:\\s*Esdras|\\.\\s*Esdras)|e(?:r(?:\\s*Esdras|\\.\\s*Esdras|o(?:\\s*Esdras|\\.\\s*Esdras))|ir[ao](?:\\s*Esdras|\\.\\s*Esdras)))|emier(?:\\s*Esdras|\\.\\s*Esdras|e(?:\\s*Esdras|\\.\\s*Esdras|s(?:\\s*Esdras|\\.\\s*Esdras))|s(?:\\s*Esdras|\\.\\s*Esdras)))|Derde(?:\\s*Esdras|\\.\\s*Esdras)|E(?:sdras\\s*Yunani|erste(?:\\s*Esdras|\\.\\s*Esdras))|Tredje(?:\\s*Esdrasbog|\\.\\s*Esdrasbog)|Kreikkalainen\\s*Esran\\s*kirja))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hag"],
        testament: "o",
        prefix_group: 126
      }, `(?:^|(?<=[^\\p{L}]))((?:Chaggai|Hagg(?:a(?:i(?:-(?:i|ya)|’y|[in]|ya|s\\s*bok)|y-ya|js\\s*Bog)|eus\\s*profeta\\s*konyve)|Ks(?:\\s*Aggeusza|\\.\\s*Aggeusza|ieg[ai](?:\\s*Aggeusza|\\.\\s*Aggeusza))|Aggeus\\s*\\(Haggai\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Sam"],
        testament: "o",
        prefix_group: 127
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:\\s*(?:Sam(?:u(?:[aei]l|u(?:'eel|’eel))|yel|weli)|Regilor|Ksiegi\\.\\s*Samuelowa)|\\.\\s*(?:Regilor|Samueli[ns]|Ksiegi\\.\\s*Samuelowa))|P(?:rvni(?:\\s*Sam|\\.\\s*Samuel)|ierwsz[aey]\\s*Ksiegi\\.\\s*Samuelowa)|1(?:\\s*(?:Regilor|Samuel(?:i[nst]|sbo[gk])|i\\.\\s*Samuelit|Ksiegi\\.\\s*Samuelowa)|\\.\\s*(?:Regilor|Samuel(?:i[nst]|sbo[gk])|Ksiegi\\.\\s*Samuelowa)|st(?:\\s*Kingdoms|\\.\\s*Kingdoms))|First(?:\\s*Kingdoms|\\.\\s*Kingdoms)|Ensimmainen(?:\\s*Samuelin\\s*kirja|\\.\\s*Samuelin\\s*kirja)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ps"],
        testament: "oa",
        testament_books: { Ps: "oa" },
        prefix_group: 128
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:l(?:asmas|sssss)|s(?:a(?:l(?:ams|m(?:a[seu]|[lm]s|e[nt]|i(?:[ti]|en)))|mlms)|malms))|Salme(?:nes|rnes\\s*Bog)|Libri\\s*i\\s*Psalmeve|Cartea\\s*Psalmilor|Tehillim\\s*\\(Psalms\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jer"],
        testament: "o",
        prefix_group: 129
      }, `(?:^|(?<=[^\\p{L}]))((?:Jer(?:emi(?:[aeh]|ih|ja)|miah)|Erm(?:'yaah|’yaah|i(?:a(?:ah|ha)|yaah)|eya[ah]h)|Aermiyaa|Ieremias\\.|Y(?:rm(?:'yaaha|’yaaha)|irme(?:yahu\\s*\\(Jer\\)|iaah-ha-ha))|yirmiyaah-ha|K(?:itab\\s*Nabi\\s*Yermia|njiga\\s*proroka\\s*Jeremije)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mal"],
        testament: "o",
        prefix_group: 130
      }, `(?:^|(?<=[^\\p{L}]))((?:Mala(?:chi|kia[sn])|Ksiega\\s*Malachjasza|Proroctwo\\s*Malachyaszowe))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Matt"],
        testament: "n",
        prefix_group: 131
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(Matthew\\)\\s*Gift\\s*from\\s*Creator\\s*Tells\\s*the\\s*Good\\s*Story|Ma(?:t(?:t(?:i(?:ew|t(?:yahu\\s*\\(Mat\\)|hyahu\\s*\\(Matthew\\)))|h(?:ie[wu]|e(?:ei|w\\s*Lefi)|a(?:usevangelium|eusevangelium)))|eusz)|buting\\s*Balita\\s*ayon\\s*kay\\s*San\\s*Mateo)|S(?:\\.\\s*Matthew|t(?:\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew))))|aint(?:\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew))))|ulat\\s*ni\\s*San\\s*Mateo)|Gospel\\s*(?:of(?:\\s*(?:Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|S(?:t(?:\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew)))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))|aint(?:\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew)))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew))))|according\\s*to(?:\\s*(?:Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))|S(?:t(?:\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew)))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))|aint(?:\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew)))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))))|\\.\\s*Mat(?:hiew|th(?:ew|we|[ht](?:ew|iew)))))|The\\s*Gospel\\s*(?:of(?:\\s*(?:S(?:t(?:\\s*Matt|\\.\\s*Matt)|aint(?:\\s*Matt|\\.\\s*Matt))|Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))|according\\s*to(?:\\s*(?:S(?:t(?:\\s*Matt|\\.\\s*Matt)|aint(?:\\s*Matt|\\.\\s*Matt))|Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew)))))|E(?:l\\s*Evangelio\\s*de\\s*Mateo|banghelyo\\s*ni\\s*San\\s*Mateo|vangelium\\s*nach(?:\\s*Mattha(?:us|eus)|\\.\\s*Mattha(?:us|eus)))|Het\\s*Evangelie\\s*van\\s*Mattheus))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3John"],
        testament: "n",
        prefix_group: 132
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:III(?:\\s*(?:J(?:o(?:h(?:[mn]|anne(?:s|ksen))|nh)|an(?:a|o[sv]|uv))|Yo(?:ox|han[ae])|Gio(?:an|vanni)|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana)))|\\.\\s*(?:J(?:o(?:h(?:[mn]|anne(?:s|ksen))|nh)|an(?:a|o[sv]|uv))|Yo(?:ox|han[ae])|Gio(?:an|vanni)|San\\s*Juan|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana))))|Janos\\s*III|Yohane\\s*III|Tre(?:ti(?:\\s*Janov(?:\\s*list|a)|\\.\\s*Janova)|dje(?:\\s*Johannesbrevet|\\.\\s*Johannesbrevet))|3(?:\\s*Johannesbrevet|\\.\\s*Johannesbrevet)|Epistula\\s*I(?:II\\s*Ioannis|oannis\\s*III)|He(?:zzantto\\s*Yohaannisa|ezzantto\\s*Yohaannisa)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gal"],
        testament: "n",
        prefix_group: 133
      }, `(?:^|(?<=[^\\p{L}]))((?:Galat(?:a(?:s|n(?:s|om)|[ao]ns|i(?:ns|[ao]ns)|khoz|lais(?:ille|kirj))|i(?:a|n(?:s|a(?:s|ns))|o(?:s|n(?:s|[an]s)|ans)|ma|un|y(?:a|[uo]n)|i(?:ns|[ao]ns)|eit)|yon|e(?:n(?:i|brief)|r(?:ne|br(?:ief|e(?:vet|fvet)))))|galati(?:karams|harulai)|L(?:ist\\s*(?:do\\s*Galatow|Galatskym)|ettera\\s*ai\\s*Galati)|Mga\\s*Taga(?:\\s*Galacia|-(?:\\s*Galacia|Galacia))|Bref\\s*Pals\\s*til\\s*Galatamanna|Epistol(?:a\\s*di\\s*S\\.\\s*Paolo\\s*a(?:'\\s*Galati|’\\s*Galati)|e\\s*di\\s*S\\.\\s*Paolo\\s*ai\\s*Galati)|Pavlova\\s*poslanica\\s*Galacanima|De\\s*(?:brief\\s*van\\s*Paulus\\s*aan\\s*de\\s*Galaten|Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*de\\s*Galaten)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phil"],
        testament: "n",
        prefix_group: 134
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:h(?:il(?:ip(?:[pi]|a(?:n|i(?:n|ans))|e(?:s|ns|ans))|lip(?:a(?:n|i(?:n|ans))|ean|i(?:a(?:n|[ai]ns)|ns|e(?:ns|ans)|ians)|p(?:a(?:ns|ins)|ean|i(?:a(?:n|ins)|ns|[ei]ans)|pians))|p(?:ians|p(?:i(?:an|ians)|pians)))|lippians)|oslanica\\s*Filipljanima|aulus(?:'\\s*Brev\\s*til\\s*Filipperne|’\\s*(?:Brev\\s*til\\s*Filipperne|brev\\s*til\\s*filipperne)))|Filip(?:i(?:an|y[aou]n)|pi(?:an|ekhez|lais(?:ille|kirje))|y(?:en\\s*Yo|unians))|Wafilipi|Taga(?:\\s*Filipos|-(?:\\s*Filipos|Filipos))|L(?:ist\\s*Filip(?:skym|anom)|ettera\\s*ai\\s*Filippesi|ayang\\s*Paulus\\s*Filipi)|Sulat\\s*sa\\s*mga\\s*Filipense|Bref\\s*Pals\\s*til\\s*Filippimann|Epistol(?:a\\s*di\\s*S\\.\\s*Paolo\\s*a(?:'\\s*Filippesi|’\\s*Filippesi)|e\\s*di\\s*S\\.\\s*Paolo\\s*ai\\s*Filippesi)|De\\s*brief\\s*van\\s*Paulus\\s*aan\\s*de\\s*Filippenzen))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Heb"],
        testament: "n",
        prefix_group: 135
      }, `(?:^|(?<=[^\\p{L}]))((?:Hebr(?:e(?:w(?:s|ws)|o(?:s|hanon))|a(?:nian|anian|erbrief))|Ibranian|Mga\\s*Hebreo|E(?:br(?:a(?:niya(?:n|an)|anians)|eeanian)|pistola\\s*agli\\s*Ebrei)|ad\\s*Hebraeos|L(?:ist\\s*(?:Hebrej[uo]m|do\\s*Hebrajczykow)|ayang\\s*Ibrani|ettera\\s*agli\\s*Ebrei)|B(?:arua\\s*kwa\\s*Waebrania|revet\\s*til\\s*hebreerne)|A\\s*zsidokhoz\\s*irt\\s*level|Poslanica\\s*Hebrejima|Waraka\\s*kwa\\s*Waebrania|De\\s*brief\\s*aan\\s*de\\s*Hebreeen))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Pet"],
        testament: "n",
        prefix_group: 136
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:\\(2\\s*Peter\\)\\s*Second\\s*Letter\\s*from\\s*Stands\\s*on\\s*the\\s*Rock|II(?:\\s*(?:Pet(?:er|r[iuo])|San\\s*Pedro)|\\.\\s*Pet(?:er|r[iuo]))|2(?:\\s*(?:P(?:et(?:r(?:u[sv]|ov)|er(?:\\s*letter|s))|ietarin\\s*kirje)|petracem)|\\.\\s*Pet(?:r(?:u[sv]|ov)|ers)|Peters)|Pili(?:\\s*Petro|\\.\\s*Petro)|Second(?:\\s*Peter|\\.\\s*Peter|Pet(?:er|ros))|Druh(?:a(?:\\s*Petrova|\\.\\s*Petrova)|y(?:\\s*Petrov(?:\\s*list|a)|\\.\\s*Petrova))|Andre(?:\\s*Petersbrev|\\.\\s*Petersbrev)|Kepha\\s*Bet\\s*\\(2\\s*Peter\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezek"],
        testament: "o",
        prefix_group: 137
      }, `(?:^|(?<=[^\\p{L}]))((?:Eze(?:qu(?:el|i[ea]l)|chiel|kiel(?:\\s*profeta\\s*konyve|i|s(?:\\s*Bog|’\\s*Bog)))|H(?:izqiyalha|esekielin\\s*kirja)|Liv\\s*Ezekyel\\s*la|Yehezqel\\s*\\(Ezekiel\\)|Knjiga\\s*proroka\\s*Jezekilja))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Pet"],
        testament: "n",
        prefix_group: 138
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:\\(1\\s*Peter\\)\\s*First\\s*Letter\\s*from\\s*Stands\\s*on\\s*the\\s*Rock|1(?:\\s*(?:P(?:et(?:r(?:u[sv]|ov)|er(?:\\s*letter|s))|ietarin\\s*kirje)|petracem)|\\.\\s*Pet(?:r(?:u[sv]|ov)|ers)|Peters|st(?:\\s*Peter|\\.\\s*Peter|Pet(?:er|ros)))|I(?:\\s*Petr(?:u[vs]|ov)|\\.\\s*Petr(?:u[vs]|ov))|First(?:\\s*Peter|\\.\\s*Peter)|Epistula\\s*I\\s*Petri|Kepha\\s*Aleph\\s*\\(1\\s*Peter\\)|Prva(?:\\s*Petrova\\s*[Pp]oslanica|\\.\\s*Petrova\\s*Poslanica)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Obad"],
        testament: "o",
        prefix_group: 139
      }, `(?:^|(?<=[^\\p{L}]))((?:Obad(?:ja[sn]|ias(?:'\\s*Bog|’\\s*Bog)|yah\\s*\\(Obadiah\\))|Abdias(?:\\s*(?:\\(Obadiah\\)|profeta\\s*konyve)|za)|obad-ya-ye))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mic"],
        testament: "o",
        prefix_group: 140
      }, `(?:^|(?<=[^\\p{L}]))((?:Mi(?:cheas|ikan\\s*kirja)|Liv\\s*Miche\\s*a))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lev"],
        testament: "o",
        prefix_group: 141
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:L(?:awiyan|evit(?:i(?:c(?:o|u[sl])|k(?:\\s*Yo|u|et))|ski\\s*[zZ]akonik))|III(?:\\s*Mo(?:zes|jz(?:isova|eszowa)|oseksen\\s*kirja)|\\.\\s*Mo(?:zes|jz(?:isova|eszowa)|oseksen\\s*kirja))|M(?:ozes\\s*III|ambo\\s*ya\\s*Walawi)|3\\s*Moseboken|leviharuko\\s*pustak|Trzeci\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hos"],
        testament: "o",
        prefix_group: 142
      }, `(?:^|(?<=[^\\p{L}]))((?:Ho(?:s(?:h(?:ea(?:\\s*\\(Hos(?:\\)|ea\\))|h)|a(?:-i-ya|eah))|e(?:as(?:\\s*(?:bok|profeta\\s*konyve)|’\\s*Bog|'\\s*Bog)|ya-ha))|ziah-haa|osean\\s*kirja)|Ks(?:\\s*Ozeasza|\\.\\s*Ozeasza|ieg[ai](?:\\s*Ozeasza|\\.\\s*Ozeasza))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jonah"],
        testament: "o",
        prefix_group: 143
      }, `(?:^|(?<=[^\\p{L}]))((?:Jo(?:nass[ei]|onass(?:ah|e-[iy]))|Ks(?:\\s*Jonasza|\\.\\s*Jonasza|ieg[ai](?:\\s*Jonasza|\\.\\s*Jonasza))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mark"],
        testament: "n",
        prefix_group: 144
      }, `(?:^|(?<=[^\\p{L}]))((?:Ma(?:r(?:c(?:use|oose)|ku(?:s(?:\\s*evangelium|s|evangeli(?:um|et))|ksen\\s*evankeliumi))|buting\\s*Balita\\s*ayon\\s*kay\\s*(?:Mar[ck]os|San\\s*Markos))|S(?:\\.\\s*Marcos|an\\s*Marcos)|markusle|Injil\\s*Markus|The\\s*Gospel\\s*(?:of\\s*S(?:t(?:\\s*M(?:rk|ark)|\\.\\s*M(?:rk|ark))|aint(?:\\s*M(?:rk|ark)|\\.\\s*M(?:rk|ark)))|according\\s*to\\s*S(?:t(?:\\s*M(?:rk|ark)|\\.\\s*M(?:rk|ark))|aint(?:\\s*M(?:rk|ark)|\\.\\s*M(?:rk|ark))))|E(?:van(?:geli(?:o\\s*de\\s*Marcos|um\\s*nach(?:\\s*Markus|\\.\\s*Markus)|e(?:\\s*volgens\\s*Mar[ck]us|t\\s*etter\\s*Markus))|keliumi\\s*Markuksen\\s*mukaan)|banghelyo\\s*(?:ni\\s*(?:Mar[ck]os|San\\s*Markos)|ayon\\s*kay\\s*Marcos))|Het\\s*(?:Evangelie\\s*(?:van\\s*Markus|naar\\s*Markus)|evangelie\\s*naar\\s*Marcus)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Nah"],
        testament: "o",
        prefix_group: 145
      }, `(?:^|(?<=[^\\p{L}]))((?:Nahumin|Ks(?:\\s*Nahuma|\\.\\s*Nahuma|ieg[ai](?:\\s*Nahuma|\\.\\s*Nahuma))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Tob"],
        testament: "a",
        prefix_group: 146
      }, `(?:^|(?<=[^\\p{L}]))((?:Tobi(?:tin|a(?:s(?:'\\s*bok|’\\s*bok|\\s*\\(Tobit\\))|n\\s*kirja|an\\s*kirja))|Ks(?:\\s*Tobiasza|\\.\\s*Tobiasza|ieg[ai](?:\\s*Tobiasza|\\.\\s*Tobiasza))|Liber\\s*Tobiae))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3Macc"],
        testament: "a",
        prefix_group: 147
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:III(?:\\s*Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|habaeorum))|\\.\\s*Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|habaeorum)))|3(?:\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s))|\\.\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s))|rd(?:\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))|\\.\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))))|T(?:hird(?:\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be))))|\\.\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be)))))|er(?:cero\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|zo\\s*libro\\s*dei\\s*Maccabei)|reti(?:\\s*Makabejska|\\.\\s*Makabejska))|Machabaeorum\\s*III|Liber\\s*(?:III\\s*Maccabaeorum|Maccabaeorum\\s*III)|Kitabu\\s*cha\\s*Wamakabayo\\s*III))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zeph"],
        testament: "o",
        prefix_group: 148
      }, `(?:^|(?<=[^\\p{L}]))((?:Ze(?:phan(?:[ij]a|a[iy]a)|fanias’\\s*Bog)|S(?:ofonias|zefanias)|Tzefaniah|Liv\\s*Sofoni\\s*an|Knjiga\\s*proroka\\s*Sofonije))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zech"],
        testament: "o",
        prefix_group: 149
      }, `(?:^|(?<=[^\\p{L}]))((?:Z(?:a(?:karia[hs]|c(?:h(?:aria[hs]|eriah)|charie))|ech[ae]riah)|Liv\\s*Zakari\\s*a|Ksiega\\s*Zacharjasza|Prophetia\\s*Zachariae))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Cor"],
        testament: "n",
        prefix_group: 150
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:Cor(?:in(?:t(?:[hio]|eni)|ith(?:a(?:ns|ins)|i(?:ans|nas)))|thians)|Korint(?:os|h(?:er|ier(?:s|brevet)|usiakhoz)|usi|a(?:nom|sve)|ier(?:s|ne|brevet)|er(?:ne|brev))|i(?:\\s*Korintasve|\\.\\s*Korintasve)|korinterbrev)|\\.\\s*(?:Cor(?:int(?:[ho]|i(?:o|e(?:r|ni)|ans)|eni)|thians)|Korint(?:os|h(?:er|ier(?:s|brevet)|usiakhoz)|usi|a(?:nom|sve)|ier(?:s|ne|brevet)|er(?:ne|brev))|korinterbrev)|Corinth|st(?:\\s*Cor(?:int(?:h|i[ao]ns)|thians)|\\.\\s*Cor(?:int(?:h|i[ao]ns)|thians)))|I(?:\\s*(?:Cor(?:int(?:[ho]|i(?:o|e(?:r|ni)|ans)|eni)|thians)|Korint(?:os|usi|anom|iers|h(?:iers|usiakhoz)))|\\.\\s*(?:Cor(?:int(?:[ho]|i(?:o|e(?:r|ni)|ans)|eni)|thians)|Korint(?:os|usi|anom|iers|h(?:iers|usiakhoz))))|First(?:\\s*Cor(?:int(?:h|i[ao]ns)|thians)|\\.\\s*Cor(?:int(?:h|i[ao]ns)|thians))|Pr(?:vni(?:\\s*Korintskym|\\.\\s*Korintskym)|ima\\s*lettera\\s*ai\\s*Corinzi)|Avval(?:\\s*Corinthians|Corinthians)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Cor"],
        testament: "n",
        prefix_group: 151
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:Cor(?:in(?:t(?:[hio]|eni)|ith(?:a(?:ns|ins)|i(?:ans|nas)))|thians)|Korint(?:os|h(?:er|ier(?:s|brevet)|usiakhoz)|usi|a(?:nom|sve)|ier(?:s|ne|brevet)|er(?:ne|brev))|i(?:\\s*Korintasve|\\.\\s*Korintasve)|korinterbrev)|\\.\\s*(?:Cor(?:int(?:[ho]|i(?:o|e(?:r|ni)|ans)|eni)|thians)|Korint(?:os|h(?:er|ier(?:s|brevet)|usiakhoz)|usi|a(?:nom|sve)|ier(?:s|ne|brevet)|er(?:ne|brev))|korinterbrev)|Corinth|nd(?:\\s*Cor(?:int(?:h|i[ao]ns)|thians)|\\.\\s*Cor(?:int(?:h|i[ao]ns)|thians)))|II(?:\\s*(?:Cor(?:in(?:t|zi|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian)|Kor(?:in(?:t(?:[oa]|i(?:o|er)|h(?:e|us|ier)|us|skym|t(?:ilaisille|olaiskirje))|canima\\s*Poslanica)|entyen\\s*Yo))|\\.\\s*(?:Cor(?:in(?:t|zi|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian)|Korin(?:t(?:[oa]|i(?:o|er)|h(?:e|us|ier)|us|skym|t(?:ilaisille|olaiskirje))|canima\\s*Poslanica)))|Second(?:\\s*Cor(?:int(?:h|i[ao]ns)|thians)|\\.\\s*Cor(?:int(?:h|i[ao]ns)|thians)|a\\s*lettera\\s*ai\\s*Corinzi)|Epistula\\s*ad\\s*Corinthios\\s*II))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Thess"],
        testament: "n",
        prefix_group: 152
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*(?:T(?:hes(?:s(?:[sz]|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:a(?:n|id|ans)|ns|o(?:n|ans)|ens|c(?:ans|i[ae]ns|en(?:zen|ses))|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians)|esszalonika)|Solunjanima\\s*Poslanica)|\\.\\s*(?:T(?:hes(?:s(?:[sz]|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:a(?:n|id|ans)|ns|o(?:n|ans)|ens|c(?:ans|i[ae]ns|en(?:zen|ses))|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians)|esszalonika)|Solunjanima\\s*Poslanica))|2(?:\\s*T(?:hess(?:alon(?:ains|i(?:[ao]ns|k(?:an|erbreve)|ci[ae]ns))|[eo]lonians|zalonika)|ess(?:zalonikaiakhoz|alonikerbrevet))|\\.\\s*T(?:hess(?:alon(?:ains|i(?:[ao]ns|cherbrief|kerbrevet))|[eo]lonians|zalonika)|ess(?:zalonikaiakhoz|alonikerbrevet))|Thessaloni(?:ans|kan|cians)|nd(?:\\s*Thess(?:alon(?:ains|i[ao]ns)|[eo]lonians)|\\.\\s*Thess(?:alon(?:ains|i[ao]ns)|[eo]lonians)))|Do(?:\\s*Thessalonians|Thessalonians|vom(?:\\s*Thessalonians|Thessalonians))|Second(?:\\s*Thess(?:alon(?:ains|i[ao]ns)|[eo]lonians)|\\.\\s*Thess(?:alon(?:ains|i[ao]ns)|[eo]lonians))|ad\\s*Thessalonicenses\\s*II))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phlm"],
        testament: "n",
        prefix_group: 153
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:hilem(?:o(?:n|[ou]n)|aan)|aulus(?:'\\s*Brev\\s*til\\s*Filemon|’\\s*[Bb]rev\\s*til\\s*Filemon))|Fil(?:imo(?:n[euain]|onn|unt)|emon(?:[aeui]|hoz|ovi|kirje|brevet))|Ka(?:y\\s*Filemon|ng\\s*Filemon)|Till\\s*Filemon|Bre(?:vet\\s*til\\s*Filemon|f\\s*Pals\\s*til\\s*Filemons)|De\\s*(?:brief\\s*van\\s*Paulus\\s*aan\\s*Filemon|Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*Filemon)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Chr"],
        testament: "o",
        prefix_group: 154
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*(?:Kroni(?:k|cka|eken)|C(?:ron(?:ic(?:le|as|ilor)|ocles)|h(?:ron(?:i(?:c(?:le|als)|ques)|ocle)|oron[io]cles)|oron[io]cles)|Ljetopisa|Paralipomenon)|\\.\\s*(?:Kroni(?:k|cka|eken)|C(?:ron(?:ic(?:le|as|ilor)|ocles)|h(?:ron(?:i(?:c(?:le|als)|ques)|ocle)|oron[io]cles)|oron[io]cles)|Ljetopisa|Paralipomenon))|2(?:\\s*(?:K(?:ronik(?:a|e(?:l|boken))|siegi(?:\\s*Kronik|\\.\\s*Kronik))|C(?:ron(?:ic(?:le|as|ilor)|ocles)|hron[io]cles))|\\.\\s*(?:K(?:ronik(?:a|e(?:l|boken))|siegi(?:\\s*Kronik|\\.\\s*Kronik))|C(?:hron(?:i(?:ka|cles)|ocles)|ronicles))|nd(?:\\s*Chron[io]cles|\\.\\s*Chron[io]cles))|Dru(?:g(?:i(?:\\s*Kronik|\\.\\s*Kronik)|a\\s*Ksiegi(?:\\s*Kronik|\\.\\s*Kronik))|h[ay](?:\\s*Kroni(?:k|cka)|\\.\\s*Kroni(?:k|cka)))|Second(?:\\s*Chron[io]cles|\\.\\s*Chron[io]cles)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Esth"],
        testament: "o",
        prefix_group: 155
      }, `(?:^|(?<=[^\\p{L}]))((?:Ks(?:\\s*Estery|\\.\\s*Estery|ieg[ai](?:\\s*Estery|\\.\\s*Estery))|Ester(?:s\\s*(?:bok|Bog)|arbok|in\\s*kirja)|estarko\\s*pustak))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lam"],
        testament: "o",
        prefix_group: 156
      }, `(?:^|(?<=[^\\p{L}]))((?:Siralmak|Marathi(?:\\s*Er(?:y(?:a(?:[ah]|iya)|iaah)|m(?:i(?:aa|yah)|eyah))|eya|y(?:a(?:h|ah)|eh|ya))|Pla(?:c\\s*Jerem(?:i(?:i|jin)|jasuv)|ngerile\\s*(?:lui\\s*Ieremia|profetului\\s*Ieremia))|Nudub\\s*Yermia|Galarnad\\s*Ieremi|Ekah\\s*\\(Lamentations\\)|Jeremijine\\s*tuzaljke))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Chr"],
        testament: "o",
        prefix_group: 157
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:K(?:ronik(?:a|e(?:l|boken))|siegi(?:\\s*Kronik|\\.\\s*Kronik))|C(?:ron(?:ic(?:le|as|ilor)|ocles)|hron[io]cles))|\\.\\s*(?:K(?:ronik(?:a|e(?:l|boken))|siegi(?:\\s*Kronik|\\.\\s*Kronik))|C(?:hron(?:i(?:ka|cles)|ocles)|ronicles))|st(?:\\s*Chron[io]cles|\\.\\s*Chron[io]cles))|I(?:\\s*(?:K(?:ronik(?:a|el)|siegi(?:\\s*Kronik|\\.\\s*Kronik))|C(?:ronicles|hron[io]cles))|\\.\\s*(?:K(?:ronik(?:a|el)|siegi(?:\\s*Kronik|\\.\\s*Kronik))|C(?:ronicles|hron[io]cles)))|P(?:rvni(?:\\s*(?:Kron|Paralipomenon)|\\.\\s*(?:Kron|Paralipomenon))|ierwsz[aey]\\s*Ksiegi(?:\\s*Kronik|\\.\\s*Kronik))|F(?:irst(?:\\s*Chron[io]cles|\\.\\s*Chron[io]cles)|yrri\\s*[Kk]ronikubok)|Liber\\s*I\\s*Paralipomenon))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2John"],
        testament: "n",
        prefix_group: 158
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*(?:J(?:anova|ohanneksen\\s*kirje)|San\\s*J(?:a[au]n|u[ua]n)|Yo(?:hanes|oxanaa))|\\.\\s*(?:J(?:anova|ohanneksen\\s*kirje)|Yo(?:hanes|oxanaa)))|Druh(?:a(?:\\s*Janova|\\.\\s*Janova)|y(?:\\s*Janov(?:\\s*list|a)|\\.\\s*Janova))|2(?:\\s*Johannesbrevet|\\.\\s*Johannesbrevet)|Naa77antto(?:\\s*Yohaannisa|\\.\\s*Yohaannisa)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["GkEsth"],
        testament: "a",
        prefix_group: 159
      }, `(?:^|(?<=[^\\p{L}]))((?:Est(?:er(?:\\s*(?:gr(?:\\.|e(?:ga|co)|iego)|Gr(?:i(?:k|ego|yego)|eg[ao]|yego)|Yunani)|a\\s*\\(Gr\\))|her\\s*(?:Grec|gr(?:ec|aeca)))|The\\s*Additions\\s*to\\s*Esther|Kreikkalainen\\s*Esterin))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Sam"],
        testament: "o",
        prefix_group: 160
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(samueli\\s+i)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eph"],
        testament: "n",
        prefix_group: 161
      }, `(?:^|(?<=[^\\p{L}]))((?:Ephes(?:ian[sd]|ains|erbrief)|ad\\s*Ephesios|Mga\\s*Taga(?:\\s*Efes(?:o|io)|-(?:\\s*Efes(?:o|io)|Efeso))|S(?:\\.\\s*Pavlo\\s*a\\s*los\\s*Ephesios\\.|ulat\\s*sa\\s*mga\\s*Efes(?:o|io))|Barua\\s*kwa\\s*Waefeso|Waraka\\s*kwa\\s*Waefeso|Kirje\\s*efesolaisille|Pa(?:ulus(?:'\\s*Brev\\s*til\\s*Efeserne|’\\s*(?:Brev\\s*til\\s*Efeserne|brev\\s*til\\s*efeserne))|l\\s*(?:levele\\s*az\\s*efezusiakhoz|Leve\\s*levele\\s*az\\s*Efezusiakhoz)|vlova\\s*poslanica\\s*Efezanima)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Tim"],
        testament: "n",
        prefix_group: 162
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:\\(2\\s*Timothy\\)\\s*Second\\s*Letter\\s*from\\s*Small\\s*Man\\s*to\\s*He\\s*Gives\\s*Honor|II(?:\\s*Timot(?:h(?:y|e(?:[eo]|u[sm]))|e(?:[oi]|u(?:s|kselle)|j(?:u|ovi)|yos))|\\.\\s*Timot(?:h(?:y|e(?:[eo]|u[sm]))|e(?:[oi]|u(?:s|kselle)|j(?:u|ovi)|yos)))|2(?:\\s*Timot(?:e(?:ovi|us(?:hoz|nak|brev|kirje)|ju\\s*Poslanica)|h(?:e(?:os(?:z|brevet)|usbrev)|y\\s*letter))|\\.\\s*Timot(?:e(?:ovi|us(?:hoz|nak|brev|kirje)|ju\\s*Poslanica)|he(?:os(?:z|brevet)|usbrev))|Timoteo(?:s|us))|Pili(?:\\s*Timotheo|\\.\\s*Timotheo)|Epistula\\s*ad\\s*Timotheum\\s*II|Timotiyos\\s*Bet\\s*\\(2\\s*Timothy\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Macc"],
        testament: "a",
        prefix_group: 163
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*Mac(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be)))|habees\\s*\\(Maccabees\\))|\\.\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s))|st(?:\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))|\\.\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))))|I(?:\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s))|\\.\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s)))|First(?:\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))|\\.\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees)))|Pr(?:im(?:ero\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|o\\s*libro\\s*dei\\s*Maccabei)|vni(?:\\s*Makabejska|\\.\\s*Makabejska))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Macc"],
        testament: "a",
        prefix_group: 84
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*Mac(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be)))|habees\\s*\\(Maccabees\\))|\\.\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s))|nd(?:\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))|\\.\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))))|II(?:\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os|iad)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:abej(?:ska|cov)|kabe(?:een|usok)))|makkabilaiskirja)|\\.\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:abej(?:ska|cov)|kabe(?:een|usok)))|makkabilaiskirja))|Second(?:\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))|\\.\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))|o\\s*libro\\s*dei\\s*Maccabei)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sir"],
        testament: "a",
        prefix_group: 164
      }, `(?:^|(?<=[^\\p{L}]))((?:S(?:ira(?:c(?:id[ea]s|hov(?:ec|cova))|ki(?:d[ae]s|n\\s*kirja))|apienza\\s*di\\s*Sirac(?:h|ide))|L(?:e\\s*Siracide|a\\s*Sagesse\\s*de\\s*Ben\\s*Sira)|Je[sz]us\\s*Sirach|K(?:\\s*Sirachov(?:ca|ho\\s*syna)|\\.\\s*Sirachov(?:ca|ho\\s*syna)|niha(?:\\s*Sirachov(?:ca|ho\\s*syna)|\\.\\s*Sirachov(?:ca|ho\\s*syna))|itab\\s*Yesus\\s*bin\\s*Sirakh)|Ecclesiasti(?:c(?:o|u[sl])|que)|Wi(?:sdom\\s*of\\s*(?:Ben\\s*Sira|Jesus(?:\\s*(?:ben\\s*Sirach|Son\\s*of\\s*Sirach)|,\\s*Son\\s*of\\s*Sirach))|jsheid\\s*van\\s*(?:Ben\\s*Sirach|Jozua\\s*Ben\\s*Sirach))|Oratio\\s*Iesu\\s*filii\\s*Sirach))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Josh"],
        testament: "o",
        prefix_group: 165
      }, `(?:^|(?<=[^\\p{L}]))((?:Ks(?:\\s*Jozuego|\\.\\s*Jozuego|ieg[ai](?:\\s*Jozuego|\\.\\s*Jozuego))|Jo(?:zsue\\s*konyve|osuan\\s*kirja)|Yehoshua\\s*\\(Joshua\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Bar"],
        testament: "a",
        prefix_group: 166
      }, `(?:^|(?<=[^\\p{L}]))(Ks(?:\\s*Barucha|\\.\\s*Barucha|ieg[ai](?:\\s*Barucha|\\.\\s*Barucha)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Titus"],
        testament: "n",
        prefix_group: 167
      }, `(?:^|(?<=[^\\p{L}]))((?:Tituszhoz|Epistula\\s*ad\\s*Titum))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Judg"],
        testament: "o",
        prefix_group: 168
      }, `(?:^|(?<=[^\\p{L}]))(Richteren)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Tim"],
        testament: "n",
        prefix_group: 169
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:\\(1\\s*Timothy\\)\\s*First\\s*Letter\\s*from\\s*Small\\s*Man\\s*to\\s*He\\s*Gives\\s*Honor|1(?:\\s*Timot(?:e(?:ovi|us(?:hoz|nak|brev|kirje)|ju\\s*Poslanica)|h(?:e(?:os(?:z|brevet)|usbrev)|y\\s*letter))|\\.\\s*Timot(?:e(?:ovi|us(?:hoz|nak|brev|kirje)|ju\\s*Poslanica)|he(?:os(?:z|brevet)|usbrev))|Timoteo(?:s|us))|I(?:\\s*Timot(?:e(?:ovi|us(?:hoz|nak|kirje)|ju\\s*Poslanica)|heosz)|\\.\\s*Timot(?:e(?:ovi|us(?:hoz|nak|kirje)|ju\\s*Poslanica)|heosz))|Prvni(?:\\s*Timote(?:us|jovi)|\\.\\s*Timote(?:us|jovi))|Timotiyos\\s*Aleph\\s*\\(1\\s*Timothy\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hab"],
        testament: "o",
        prefix_group: 170
      }, `(?:^|(?<=[^\\p{L}]))((?:Habakukin|Ks(?:\\s*Habakuka|\\.\\s*Habakuka|ieg[ai](?:\\s*Habakuka|\\.\\s*Habakuka))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["EpJer"],
        testament: "a",
        prefix_group: 171
      }, `(?:^|(?<=[^\\p{L}]))((?:L(?:et\\s*Jeremi|ist\\s*Jeremjasuv|lythyr\\s*Jeremeia)|Epistol\\s*Jeremi|Jeremijino\\s*pismo|Pismo\\s*Jeremije\\s*proroka))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["PrMan"],
        testament: "a",
        prefix_group: 172
      }, `(?:^|(?<=[^\\p{L}]))((?:Pr\\s*Manasseh|Das\\s*Gebet\\s*Manasses))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eccl"],
        testament: "o",
        prefix_group: 173
      }, `(?:^|(?<=[^\\p{L}]))((?:Ec(?:les(?:[ia][ai](?:tes|stes)|s[ia][ai](?:tes|stes))|cles(?:a[ia](?:tes|stes)|i(?:a(?:st(?:e|ul|i(?:es|ces))|tes)|i(?:tes|stes))|s[ia][ai](?:tes|stes)))|Predikerens|Saarnaajan\\s*kirja|K(?:njiga\\s*propovednikova|siega\\s*Kaznodziei\\s*Salomona)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Col"],
        testament: "n",
        prefix_group: 174
      }, `(?:^|(?<=[^\\p{L}]))((?:Colossians|K(?:olos(?:se(?:r(?:ne|br(?:ief|evet))|nserne)|i(?:yan(?:un|ian)|aneve))|irje\\s*kolossalaisille)|L(?:ist\\s*Kolosan[uo]m|ettera\\s*ai\\s*Colossesi)|ad\\s*Colossenses|Mga\\s*Taga(?:\\s*Colosas|-(?:\\s*Colosas|Colosas))|Sulat\\s*sa\\s*mga\\s*Kolosense|P(?:oslanica\\s*Kolosanima|al\\s*levele\\s*a\\s*kolosseiakhoz)|Epistol(?:a\\s*di\\s*S\\.\\s*Paolo\\s*a(?:'\\s*Colossesi|’\\s*Colossesi)|e\\s*di\\s*S\\.\\s*Paolo\\s*ai\\s*Colossesi)|De\\s*brief\\s*van\\s*Paulus\\s*aan\\s*de\\s*Kolossenzen))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["4Macc"],
        testament: "a",
        prefix_group: 175
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:4(?:\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s))|\\.\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s))|th(?:\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))|\\.\\s*Mac(?:c(?:ab(?:ee[se]|bee[es])|cab(?:e[es]|be[es]))|ab(?:eees|beees))))|IV(?:\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s))|\\.\\s*Mac(?:c(?:ab(?:e(?:e[seo]|os)|be(?:e[eso]|os))|cab(?:e[es]|be[es]))|ab(?:ee[eo]s|bee[eo]s)))|Fourth(?:\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es])))|\\.\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es]))))|Quarto\\s*libro\\s*dei\\s*Maccabei))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1John"],
        testament: "n",
        prefix_group: 176
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Prvni(?:\\s*Jan(?:uv|ova)|\\.\\s*Jan(?:uv|ova))|1(?:\\s*Johannesbrevet|\\.\\s*Johannesbrevet)|Koiro(?:\\s*Yohaannisa|\\.\\s*Yohaannisa)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gen"],
        testament: "o",
        prefix_group: 177
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1\\s*Moseboken|Forsta\\s*Moseboken))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Exod"],
        testament: "o",
        prefix_group: 178
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2\\s*Moseboken|Andra\\s*Moseboken|II(?:\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)|\\.\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|Drugi\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Num"],
        testament: "o",
        prefix_group: 179
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:4\\s*Moseboken|Bemidbar\\s*\\(Numbers\\)|IV(?:\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)|\\.\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Deut"],
        testament: "o",
        prefix_group: 180
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:5\\s*Moseboken|De(?:uteronom(?:i(?:[oa]|um|y[ao])|ya)|barim\\s*\\(Deuteronomy\\))|Liber\\s*Deuteronomii|Sharciga\\s*Kunoqoshadiisa))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rev"],
        testament: "n",
        prefix_group: 181
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(Revelation\\)\\s*Book\\s*of\\s*the\\s*Great\\s*Revealing|Revelation(?:\\s*of\\s*Yeshua\\s*to\\s*Yochanan\\s*\\(Rev\\)|s)|maka(?:ashfehi|shefiah)|The\\s*Revelation|Apo(?:kalips(?:a\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana)|Swietego\\s*Jana)|is\\s*ni\\s*Juan)|calyps(?:e\\s*de\\s*Jean|is\\s*Ioannis))|Hazon\\s*\\(Revelation\\)|El\\s*Apocalipsis\\s*de\\s*Juan|Johannesapokalypsen))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jude"],
        testament: "n",
        prefix_group: 182
      }, `(?:^|(?<=[^\\p{L}]))(Judasbrevet)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Joel"],
        testament: "o",
        prefix_group: 183
      }, `(?:^|(?<=[^\\p{L}]))(Joelin\\s*kirja)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Song"],
        testament: "o",
        prefix_group: 184
      }, `(?:^|(?<=[^\\p{L}]))((?:S(?:ongs\\s*of\\s*S(?:o(?:ngs|lom[ao]ns)|alom[ao]ns)|hir\\s*haShirim\\s*\\(Song\\s*of\\s*Songs\\))|The\\s*Song(?:\\s*of\\s*S(?:o(?:ngs|lom[ao]ns)|alom[ao]ns)|s\\s*of\\s*S(?:o(?:ng|lom[ao]n)|alom[ao]n))|Ang\\s*Awit\\s*ni\\s*Salomon|El\\s*Cantar\\s*de\\s*los\\s*Cantares))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Neh"],
        testament: "o",
        prefix_group: 185
      }, `(?:^|(?<=[^\\p{L}]))((?:Ks(?:\\s*Nehemiasza|\\.\\s*Nehemiasza|ieg[ai](?:\\s*Nehemiasza|\\.\\s*Nehemiasza))|nahemyahko\\s*pustak))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Wis"],
        testament: "a",
        prefix_group: 186
      }, `(?:^|(?<=[^\\p{L}]))((?:Vi(?:shetens\\s*bok|isauden\\s*kirja)|Kn(?:iha\\s*mudrosti|jiga\\s*Mudrosti)|Salomon\\s*viisaus|W(?:isdom\\s*of\\s*Solomon|eisheit\\s*Salomos)|The\\s*Wisd\\s*of\\s*Solomon|Ang\\s*Karunungan\\s*ni\\s*Salomon))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jas"],
        testament: "n",
        prefix_group: 187
      }, `(?:^|(?<=[^\\p{L}]))((?:Jakobsbrevet|Epistula\\s*Iacobi))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Dan"],
        testament: "o",
        prefix_group: 188
      }, `(?:^|(?<=[^\\p{L}]))(Danielin\\s*kirja)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["PrAzar"],
        testament: "a",
        prefix_group: 189
      }, `(?:^|(?<=[^\\p{L}]))((?:The\\s*Pr(?:\\s*of\\s*Azariah|ayer(?:\\s*of\\s*Azariah|s\\s*of\\s*Azariah))|La\\s*Priere\\s*d(?:'Azaria[hs]|’Azaria[hs])|Ang\\s*Panalangin\\s*ni\\s*Azarias))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Thess"],
        testament: "n",
        prefix_group: 190
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*T(?:hess(?:alon(?:ains|i(?:[ao]ns|k(?:an|erbreve)|ci[ae]ns))|[eo]lonians|zalonika)|ess(?:zalonikaiakhoz|alonikerbrevet))|\\.\\s*T(?:hess(?:alon(?:ains|i(?:[ao]ns|cherbrief|kerbrevet))|[eo]lonians|zalonika)|ess(?:zalonikaiakhoz|alonikerbrevet))|Thessaloni(?:ans|kan|cians)|st(?:\\s*Thess(?:alon(?:ains|i[ao]ns)|[eo]lonians)|\\.\\s*Thess(?:alon(?:ains|i[ao]ns)|[eo]lonians)))|I(?:\\s*T(?:hess(?:alon(?:ains|i[ao]ns)|[eo]lonians|zalonika)|esszalonikaiakhoz)|\\.\\s*T(?:hess(?:alon(?:ains|i[ao]ns)|[eo]lonians|zalonika)|esszalonikaiakhoz))|Prvni(?:\\s*Solunskym|\\.\\s*Solunskym)|Yek(?:\\s*Thessalonians|Thessalonians)|First(?:\\s*Thess(?:alon(?:ains|i[ao]ns)|[eo]lonians)|\\.\\s*Thess(?:alon(?:ains|i[ao]ns)|[eo]lonians))|Avval(?:\\s*Thessalonians|Thessalonians)|Epistula\\s*ad\\s*Thessalonicenses\\s*I))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["John"],
        testament: "n",
        prefix_group: 191
      }, `(?:^|(?<=[^\\p{L}]))((?:Sulat\\s*ni\\s*San\\s*Juan|The\\s*Gospel\\s*(?:of\\s*S(?:t(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh))|aint(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh)))|according\\s*to\\s*S(?:t(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh))|aint(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh))))|Ebanghelyo\\s*ni\\s*San\\s*Juan))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ruth"],
        testament: "o",
        prefix_group: 192
      }, `(?:^|(?<=[^\\p{L}]))(Kitabu\\s*cha\\s*Ruth[iu])(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sus"],
        testament: "a",
        prefix_group: 193
      }, `(?:^|(?<=[^\\p{L}]))(Zsuzsanna\\s*es\\s*a\\s*venek)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["SgThree"],
        testament: "a",
        prefix_group: 194
      }, `(?:^|(?<=[^\\p{L}]))((?:The\\s*Song\\s*of\\s*(?:Three\\s*(?:Jews|You(?:ths|ng\\s*Men)|Holy\\s*Children)|the\\s*Three\\s*(?:Jews|You(?:ths|ng\\s*Men)|Holy\\s*Children))|El\\s*(?:Canto\\s*de\\s*los\\s*3\\s*Jovenes\\s*Judios|Himno\\s*de\\s*los\\s*3\\s*Jovenes\\s*Judios)|Canto\\s*de\\s*los\\s*Tres\\s*Jovenes\\s*Judios|Himno\\s*de\\s*los\\s*Tres\\s*Jovenes\\s*Judios))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Bel"],
        testament: "a",
        prefix_group: 188
      }, `(?:^|(?<=[^\\p{L}]))(Danieli\\s*na\\s*Makuhani\\s*wa\\s*Beli)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Isa"],
        testament: "o",
        prefix_group: 195
      }, `(?:^|(?<=[^\\p{L}]))((?:Is(?:a(?:[hi]|a(?:h|[ai](?:h|[ai]h))|[jy]a)|hayaa)|K(?:s(?:\\s*Izajasza|\\.\\s*Izajasza|ieg[ai](?:\\s*Izajasza|\\.\\s*Izajasza))|itab\\s*Nabi\\s*Yesaya)|E(?:saias(?:'\\s*bok|’\\s*bok)|zsaias\\s*profeta\\s*konyve)|Jesajan\\s*kirja|Yesha\\s*(?:'yahu\\s*\\(Isa\\)|’yahu\\s*\\(Isa\\))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Sam"],
        testament: "o",
        prefix_group: 196
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:\\s*(?:Sam|K(?:ingdoms|siegi\\.\\s*Samuela)|Regnorum)|\\.\\s*(?:Samu(?:al[ls]|el(?:[lsei]|o[wv]a))|Regnorum|Ksiegi\\.\\s*Samuela))|1(?:\\s*(?:Samu(?:al[ls]|el(?:[lsaei]|o[wv]a))|Regnorum|samuelko|e(?:\\s*Samuelit|\\.\\s*Samuelit)|K(?:siegi\\.\\s*Samuela|ongerigernes\\s*Bog))|\\.\\s*(?:Samu(?:al[ls]|el(?:[lsei]|o[wv]a))|Regnorum|samuelko|K(?:siegi\\.\\s*Samuela|ongerigernes\\s*Bog))|re\\s*Samuel|st(?:\\s*Samu[ae]l[ls]|\\.\\s*Samu[ae]l[ls]))|P(?:rv(?:ni(?:\\.\\s*(?:Sam|kniha\\s*Samuelova)|\\s*kniha\\s*Samuelova)|a\\s*Samuelova\\s*knjiga)|ierwsz[aey]\\s*Ksiegi\\.\\s*Samuela)|S(?:amuelis\\s*I|hemu’el\\s*Aleph\\s*\\(1\\s*Samuel\\))|F(?:irst(?:\\s*Samu[ae]l[ls]|\\.\\s*Samu[ae]l[ls])|orsta(?:\\s*Samuelsboken|\\.\\s*Samuelsboken))|E(?:erste(?:\\s*Samuel|\\.\\s*Samuel)|nsimmainen(?:\\s*Samuelin|\\.\\s*Samuelin))|K(?:wanza(?:\\s*Samueli|\\.\\s*Samueli)|itabu\\s*cha\\s*Kwanza\\s*cha\\s*Samueli)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Sam"],
        testament: "o",
        prefix_group: 197
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*(?:S(?:a|ma)|Reinos|Ks(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)|iega(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)))|kniha\\s*Samuelova)|\\.\\s*(?:Sam(?:u(?:[aei]l|u(?:'eel|’eel))|yel|weli)|Reinos|K(?:ingdoms|s(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)|iega(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa))))|kniha\\s*Samuelova))|2(?:\\s*(?:Samu(?:al[ls]|el(?:[lsaei]|o[wv]a))|Regnorum|samuelko|e(?:\\s*Samuelit|\\.\\s*Samuelit)|K(?:siegi\\.\\s*Samuela|ongerigernes\\s*Bog))|\\.\\s*(?:Samu(?:al[ls]|el(?:[lsei]|o[wv]a))|Regnorum|samuelko|K(?:siegi\\.\\s*Samuela|ongerigernes\\s*Bog))|nd(?:\\s*(?:Samu[ae]l[ls]|Kingdoms)|\\.\\s*(?:Samu[ae]l[ls]|Kingdoms)))|S(?:amuel\\s*II|e(?:cond(?:\\s*Samu[ae]l[ls]|\\.\\s*Samu[ae]l[ls]|o\\s*Samuele)|gundo\\s*Samuel)|hemu’el\\s*Bet\\s*\\(2\\s*Samuel\\))|Dru(?:h[ay](?:\\s*Samuel|\\.\\s*Samuel)|g(?:i\\s*Ks(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)|iega(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)))|a\\s*(?:Ksiegi\\.\\s*Samuela|Samuelova\\s*knjiga)))|And(?:r(?:e(?:\\s*Samuel|\\.\\s*Samuelsbok)|a(?:\\s*Samuelsboken|\\.\\s*Samuelsboken))|en(?:\\s*Samuelsbog|\\.\\s*Samuelsbog))|Pili\\.\\s*Samweli|Toinen(?:\\s*Samuelin|\\.\\s*Samuelin)|Kitabu\\s*cha\\s*Pili\\s*cha\\s*Samueli))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Luke"],
        testament: "n",
        prefix_group: 198
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(Luke\\)\\s*Shining\\s*Light\\s*Tells\\s*the\\s*Good\\s*Story|L(?:u(?:ka(?:s|cs|ah)|cas|qa(?:[ah]|s\\s*\\(Luke\\))|ukkaan\\s*evankeliumi)|luka)|S(?:\\.\\s*Luke|t(?:\\s*Luke|\\.\\s*Luke)|aint(?:\\s*Luke|\\.\\s*Luke))|luka[nl]e|Gospel\\s*(?:of(?:\\s*(?:Luke|S(?:t(?:\\s*Luk|\\.\\s*Luk)|aint(?:\\s*Luk|\\.\\s*Luk)))|\\.\\s*Luke)|according\\s*to(?:\\s*(?:Luke|S(?:t(?:\\s*Luk|\\.\\s*Luk)|aint(?:\\s*Luk|\\.\\s*Luk)))|\\.\\s*Luke))|Injili\\s*ya\\s*Luka|Vangelo\\s*(?:di(?:\\s*(?:Luca|San(?:\\s*Luca|\\.\\s*Luca))|\\.\\s*Luca)|secondo\\s*Luca)|The\\s*Gospel\\s*(?:of(?:\\s*(?:Luk|S(?:t(?:\\s*L[ku]|\\.\\s*L[ku])|aint(?:\\s*L[ku]|\\.\\s*L[ku])))|\\.\\s*Luk)|according\\s*to(?:\\s*(?:Luk|S(?:t(?:\\s*L[ku]|\\.\\s*L[ku])|aint(?:\\s*L[ku]|\\.\\s*L[ku])))|\\.\\s*Luk))|Ungjilli\\s*i\\s*Lukes|Evan(?:gel(?:o\\s*di\\s*S\\.\\s*Luca|ium\\s*secundum\\s*Lucam)|keliumi\\s*Luukkaan\\s*mukaan)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Kgs"],
        testament: "o",
        prefix_group: 199
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:I(?:\\s*(?:K(?:i(?:s|gs|n[gs]|ralyok)|ngs|r(?:al(?:ov|jevima)|olewska)|oningen|siegi(?:\\s*Krolow|\\.\\s*Krolow))|Re(?:g|is|yes)|Para\\s*Raja|Bren(?:inoedd|hinoedd))|\\.\\s*(?:K(?:i(?:s|ngs)|r(?:al(?:ov|jevima)|olewska)|oningen|siegi(?:\\s*Krolow|\\.\\s*Krolow))|Re(?:g|is|yes)|Para\\s*Raja))|V(?:\\s*Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska)|\\.\\s*Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska)))|2(?:\\s*(?:R(?:yes|e(?:es|y[se]|g(?:i|um))|aja-raja)|K(?:o(?:enige|ngebo[gk])|r(?:olewska|alovska)|siegi(?:\\s*Krolewska|\\.\\s*Krolewska)))|\\.\\s*(?:Reg(?:i|um)|K(?:o(?:enige|ngebo[gk])|ralovska|siegi(?:\\s*Krolewska|\\.\\s*Krolewska)))|nd(?:\\s*Kings|\\.\\s*Kings))|Dru(?:h(?:a(?:\\s*(?:Kral|kniha\\s*kralovska)|\\.\\s*Kral)|y(?:\\s*Kral|\\.\\s*Kral))|g(?:i(?:\\s*K(?:rolewska|siegi(?:\\s*Krolow|\\.\\s*Krolow))|\\.\\s*Krolewska)|a\\s*Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska)))|Second(?:\\s*K(?:ngs|i(?:gs|n[gs]))|\\.\\s*K(?:ngs|i(?:gs|n[gs])))|4(?:\\s*Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska)|\\.\\s*Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska))|Melakim\\s*Bet\\s*\\(2\\s*Kings\\)|Czwarta\\s*Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ps"],
        testament: "oa",
        testament_books: { Ps: "oa" },
        prefix_group: 200
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:l(?:a(?:m(?:s|as)|sm[as])|s(?:ams|sss))|s(?:l(?:m(?:[ms]|as)|a(?:ms|lms))|a(?:l(?:a[ms]|m(?:[almsyei]|u[sl])|lms)|m(?:l[ams]|ms)|umes)|mal[ms])|aslms)|Salm(?:os|e(?:ne|rne))|Z(?:aburi|soltarok)|M(?:az(?:m(?:o(?:re|or[ae]h)|ur(?:e|ah))|amure\\s*Maxaafaa)|ga\\s*Salmo)|Ks(?:\\s*Psalmow|\\.\\s*Psalmow|ieg[ai](?:\\s*Psalmow|\\.\\s*Psalmow))|Liber\\s*Psalmorum))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Prov"],
        testament: "o",
        prefix_group: 201
      }, `(?:^|(?<=[^\\p{L}]))((?:Pr(?:v(?:b[so]|erb(?:s|io))|zyp|ove(?:b(?:s|ios)|rb)|everb(?:s|io)|islovi(?:\\s*Salomounova|a))|M(?:ishlei|udre\\s*izreke)|Am(?:thale(?:-haa|h)|sale-haa)|K(?:\\s*prislovi|\\.\\s*prislovi|niha(?:\\s*prislovi|\\.\\s*prislovi))|De\\s*Spreuken|Ordspr(?:ogene|ak(?:ene|sboken))|Salomos\\s*Ordspr(?:og|ak)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rom"],
        testament: "n",
        prefix_group: 202
      }, `(?:^|(?<=[^\\p{L}]))((?:Ro(?:m(?:a(?:n|sn|i(?:ns|akhoz)|keve|rbrevet)|e(?:r(?:ne|br(?:ief|evet))|inenbrief))|om(?:ean|alais(?:ille|kirje)))|War(?:oma|aka\\s*kwa\\s*Warumi)|Taga(?:\\s*Roma|-\\s*Roma)|L(?:ist\\s*do\\s*Rzymian|ayang\\s*Paulus\\s*Roma)|rom(?:karams\\s*patra|iharulai\\s*patra)|Pavlova\\s*poslanica\\s*Rimljanima|De\\s*(?:brief\\s*van\\s*Paulus\\s*aan\\s*de\\s*Romeinen|Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*de\\s*Romeinen)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phil"],
        testament: "n",
        prefix_group: 203
      }, `(?:^|(?<=[^\\p{L}]))((?:Ph(?:l(?:pp|ip(?:p|ians))|il(?:ip|p(?:p|a(?:n|ins)|i(?:an|ns)|eans)|l(?:ip|p(?:ians|pians)|lipians)))|Filip(?:i|p(?:i|e(?:si|r(?:ne|brevet)|n(?:zen|serne))|aiyon)|os|y(?:[oue]n|ans)|en(?:i|s(?:es|ow|kym))|skym|anom|ljanima)|Mga\\s*(?:Filipense|Taga(?:\\s*Pilipos|-\\s*Pilipos))|De\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*de\\s*Filippensen))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phlm"],
        testament: "n",
        prefix_group: 204
      }, `(?:^|(?<=[^\\p{L}]))((?:Ph(?:lm(?:n|oun)|il(?:em|imon))|Fil(?:emo[nm]|im(?:o(?:n|[ou]n)|un|a(?:ni|ani)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Heb"],
        testament: "n",
        prefix_group: 205
      }, `(?:^|(?<=[^\\p{L}]))((?:H(?:e(?:br(?:s|e(?:[swo]|e(?:s|en|r(?:ne|brevet))|rs|u[sx]|j(?:[uo]m|ima)|aid|njve)|w(?:s|es)|o(?:s|[eor]s)|r(?:s|[weor]s)|a(?:e(?:r|er|os)|jczykow))|ebrew(?:s|ws))|webrew(?:s|ws))|Ebr(?:e(?:\\s*Yo|i|ean)|a(?:n(?:i(?:a(?:n|an)|[ou]n|y(?:a|[ou]n|yan)|ean)|eean)|an(?:i(?:[aeo]n|y(?:un|aan))|yan))|ianian)|Ibra(?:ni|a(?:we|n(?:yan|i(?:ans|ya(?:n|an)))|aniyon))|Mga\\s*(?:Ebreo|Hebrohanon)|Waebrania|Cibraaniyada|ibri\\s*lokams\\s*patra|Zsidokhoz\\s*irt\\s*level|Kirje\\s*he[bp]realaisille|hibruharuko\\s*nimti\\s*patra|De\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*de\\s*Hebreen))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Kgs"],
        testament: "o",
        prefix_group: 206
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:R(?:yes|e(?:es|y[se]|g(?:i|um))|aja-raja)|K(?:o(?:enige|ngebo[gk])|r(?:olewska|alovska)|siegi(?:\\s*Krolewska|\\.\\s*Krolewska)))|\\.\\s*(?:Reg(?:i|um)|K(?:o(?:enige|ngebo[gk])|ralovska|siegi(?:\\s*Krolewska|\\.\\s*Krolewska)))|st(?:\\s*K(?:ngs|i(?:gs|n[gs]))|\\.\\s*K(?:ngs|i(?:gs|n[gs]))))|I(?:\\s*(?:Reg(?:i|um)|K(?:ings|ralovska|siegi(?:\\s*Krolewska|\\.\\s*Krolewska)))|\\.\\s*(?:Reg(?:i|um)|K(?:ralovska|siegi(?:\\s*Krolewska|\\.\\s*Krolewska)))|II(?:\\s*Ks(?:\\s*Krolewska|\\.\\s*Krolewska|iega(?:\\s*Krolewska|\\.\\s*Krolewska))|\\.\\s*Ks(?:\\s*Krolewska|\\.\\s*Krolewska|iega(?:\\s*Krolewska|\\.\\s*Krolewska))))|P(?:rvni(?:\\s*(?:Kr|kniha\\s*kralovska)|\\.\\s*(?:Kr|kniha\\s*kralovska))|ierwsz[aey]\\s*Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska))|Regum\\s*III|First(?:\\s*K(?:ngs|i(?:gs|n[gs]))|\\.\\s*K(?:ngs|i(?:gs|n[gs])))|Tr(?:eti(?:\\s*Kralov|\\.\\s*Kralov)|zecia\\s*Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska))|3(?:\\s*Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska)|\\.\\s*Ksiegi(?:\\s*Krolewska|\\.\\s*Krolewska))|Melakim\\s*Aleph\\s*\\(1\\s*Kings\\)|Kitabu\\s*cha\\s*Kwanza\\s*cha\\s*Wafalme))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezek"],
        testament: "o",
        prefix_group: 207
      }, `(?:^|(?<=[^\\p{L}]))((?:Eze(?:qu|c(?:h|iel)|k(?:el|i(?:[ae]l|jel)|yel))|Jezeki(?:lj|il(?:'|’))|H(?:iz(?:kiya(?:lh|[ei]lh)|qiya(?:lh|[aei]lh))|esekiel(?:in|s\\s*bok))|Kitab\\s*Nabi\\s*Yehezkiel))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Esd"],
        testament: "a",
        prefix_group: 208
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:I(?:\\s*E(?:zd|s(?:dr|ra))|\\.\\s*E(?:zd|s(?:dr|ra)))|V(?:\\s*E(?:zra|sdra)|\\.\\s*E(?:zra|sdra))|kalawang(?:\\s*Ezra|\\.\\s*Ezra))|2(?:\\s*E(?:zra|sdra)|\\.\\s*E(?:zra|sdra)|e(?:\\s*Ezra|\\.\\s*Ezra))|4(?:\\s*E(?:zra|sdra)|\\.\\s*E(?:zra|sdra))|Ezra\\s*Latin|Vierde(?:\\s*Ezra|\\.\\s*Ezra)|Tweede(?:\\s*Ezra|\\.\\s*Ezra)|Zweite(?:\\s*Esdra|\\.\\s*Esdra|[nrs](?:\\s*Esdra|\\.\\s*Esdra))|Quart[oa](?:\\s*Esdra|\\.\\s*Esdra)|Second[oa](?:\\s*Esdra|\\.\\s*Esdra)|Kitabu\\s*cha\\s*Pili\\s*cha\\s*Ezra))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezra"],
        testament: "o",
        prefix_group: 209
      }, `(?:^|(?<=[^\\p{L}]))((?:'Ezra\\s*\\(Ezr\\)|’Ezra\\s*\\(Ezr\\)|E(?:z(?:dra|ra(?:\\s*[ah]|[ah]|s\\s*Bog)|sdras)|s(?:dra[se]|ra(?:s\\s*bok|n\\s*kirja)))|Iz(?:ra(?:\\s*[ah]|[ah])|ira\\s*Maxaafaa)|Jezdrina|Kitab\\s*Ezra))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Esd"],
        testament: "a",
        prefix_group: 210
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*E(?:zra|sdra)|\\.\\s*E(?:zra|sdra)|e(?:\\s*Ezra|\\.\\s*Ezra))|I(?:\\s*E(?:zra|sdra)|\\.\\s*E(?:zra|sdra))|3(?:\\s*E(?:zra|sdra)|\\.\\s*E(?:zra|sdra)|e(?:\\s*Ezra|\\.\\s*Ezra)|rd\\s*Ezra)|Una(?:\\s*Ezra|\\.\\s*Ezra|ng(?:\\s*Ezra|\\.\\s*Ezra))|Derde(?:\\s*Ezra|\\.\\s*Ezra)|E(?:rste(?:\\s*Esdra|\\.\\s*Esdra|[nrs](?:\\s*Esdra|\\.\\s*Esdra))|sdra\\s*greco|zra\\s*Yunani|erste(?:\\s*Ezra|\\.\\s*Ezra))|Prim[oa](?:\\s*Esdra|\\.\\s*Esdra)|Terz[oa](?:\\s*Esdra|\\.\\s*Esdra)|K(?:wanza(?:\\s*Ezra|\\.\\s*Ezra)|itabu\\s*cha\\s*Kwanza\\s*cha\\s*Ezra)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lev"],
        testament: "o",
        prefix_group: 211
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:l(?:awiy|evi(?:y|haruko))|L(?:a(?:wian|viyan-haa)|evit(?:ak|i(?:[kc]|que)|cus|ecus|ski\\s*zakon))|Walawi|III(?:\\s*(?:Mo(?:jz|sebok|oseksen)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzesz(?:a|owa)|\\.\\s*Mojzeszowa))|kniha\\s*Mojzisova)|\\.\\s*(?:Mo(?:jz|sebok|oseksen)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|kniha\\s*Mojzisova))|3(?:\\s*(?:Mo(?:sebo[kg]|jz(?:isova|eszowa)|oseksen\\s*kirja)|Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|\\.\\s*(?:Moseboken|Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|Tr(?:e(?:ti(?:\\s*Mojzisova|\\.\\s*Mojzisova)|dje(?:\\s*Moseboken|\\.\\s*Moseboken))|zeci(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|a(?:\\s*(?:Mojzeszowa|Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|\\.\\s*Mojzeszowa)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zech"],
        testament: "o",
        prefix_group: 212
      }, `(?:^|(?<=[^\\p{L}]))((?:Z(?:a(?:c(?:c(?:h|aria)|h(?:ar(?:a(?:h|[ai]h)|i(?:[hae]|ih)|jas)|er(?:a(?:h|[ai]h)|i(?:[ha]|ih)))|arias)|k(?:ar(?:i(?:[ae]|y(?:a|ya))|ayah)|hariah|kaariyaasa)|harija)|e(?:ch(?:ar(?:a(?:h|[ai]h)|i(?:[ha]|ih)|yah)|er(?:a(?:h|[ai]h)|i(?:[ha]|ih)))|kariah))|Sakarjan\\s*kirja|K(?:itab\\s*Nabi\\s*Zakharia|njiga\\s*proroka\\s*Zaharije)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ruth"],
        testament: "o",
        prefix_group: 213
      }, `(?:^|(?<=[^\\p{L}]))((?:Ru(?:t(?:h(?:\\s*konyve|[iu]|s\\s*Bog)|s\\s*bok|arbok)|utin\\s*kirja)|K(?:s(?:\\s*Ruthy|\\.\\s*Ruthy|ieg[ai](?:\\s*Ruthy|\\.\\s*Ruthy))|njiga\\s*o\\s*Ruti)|Liber\\s*Ruth|Uruti\\s*Maxaafaa))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hos"],
        testament: "o",
        prefix_group: 214
      }, `(?:^|(?<=[^\\p{L}]))((?:Ho(?:s(?:h(?:ea|a(?:-(?:i|y-ya)|’y|e|y-ya))|e(?:a(?:’y|s)|ya|ia[sh]))|z(?:eas|i(?:a(?:-ya|h-ha)|yah-ha))|os(?:ean|heeca))|O(?:zeasza|see\\s*\\(Hosea\\))|hosh(?:'ai|’ai)|Prophetia\\s*Osee|Kitab\\s*Nabi\\s*Hosea))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hag"],
        testament: "o",
        prefix_group: 215
      }, `(?:^|(?<=[^\\p{L}]))((?:Hagg(?:a(?:[ijy]|ai)|e(?:o|us)|i(?:-i|a[hi]|ya))|haggay|Aggeusza|Prophetia\\s*Aggaei))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mark"],
        testament: "n",
        prefix_group: 216
      }, `(?:^|(?<=[^\\p{L}]))((?:Mar(?:k(?:o(?:s|os|vo\\s*evangelium)|u(?:s|ksen))|c(?:o(?:s|[ou]s)|us)|q(?:o(?:s(?:\\s*\\(Mark\\)|e)|osee)|uss))|mark(?:us|ane)|E(?:w(?:\\s*Marka|\\.\\s*Marka|angelia\\s*(?:Marka|wg\\s*sw(?:\\s*Marka|\\.\\s*Marka)))|van(?:gel(?:o\\s*di\\s*S\\.\\s*Marco|ium\\s*(?:podle\\s*Marka|secundum\\s*Marcum))|jelium\\s*Podla\\s*Marka))|Gospel\\s*(?:of\\s*S(?:t(?:\\s*M(?:rk|ark)|\\.\\s*M(?:rk|ark))|aint(?:\\s*M(?:rk|ark)|\\.\\s*M(?:rk|ark)))|according\\s*to\\s*S(?:t(?:\\s*M(?:rk|ark)|\\.\\s*M(?:rk|ark))|aint(?:\\s*M(?:rk|ark)|\\.\\s*M(?:rk|ark))))|Injili\\s*ya\\s*Marko|The\\s*Gospel\\s*(?:of(?:\\s*(?:M(?:rk|ark)|S(?:t(?:\\s*M(?:r|ar)|\\.\\s*M(?:r|ar))|aint(?:\\s*M(?:r|ar)|\\.\\s*M(?:r|ar))))|\\.\\s*M(?:rk|ark))|according\\s*to(?:\\s*(?:M(?:rk|ark)|S(?:t(?:\\s*M(?:r|ar)|\\.\\s*M(?:r|ar))|aint(?:\\s*M(?:r|ar)|\\.\\s*M(?:r|ar))))|\\.\\s*M(?:rk|ark)))|Vangelo\\s*(?:di(?:\\s*(?:Marco|San(?:\\s*Marco|\\.\\s*Marco))|\\.\\s*Marco)|secondo\\s*Marco)|Ungjilli\\s*i\\s*Markut|Jevanhelije\\s*vid\\s*Marka))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sir"],
        testament: "a",
        prefix_group: 217
      }, `(?:^|(?<=[^\\p{L}]))((?:S(?:ira(?:c(?:h|id[ae])|k(?:\\s*(?:fia|bolcsessege)|[hu]|i(?:n|d[ae])|s(?:\\s*(?:Bog|bok)|bok)))|agesse\\s*de\\s*Ben\\s*Sira)|Ben\\s*Sirah|E(?:c(?:le(?:ziastic|siastico)|clusiasticus)|klezjastyka)|Madrosc\\s*Syracha|Jesus\\s*Syraks\\s*vishet|Karunungan\\s*ng\\s*Anak\\s*ni\\s*Sirac|Ang\\s*Karunungan\\s*ni\\s*Jesus(?:\\s*Anak\\s*ni\\s*Sirac|,\\s*Anak\\s*ni\\s*Sirac)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Wis"],
        testament: "a",
        prefix_group: 218
      }, `(?:^|(?<=[^\\p{L}]))((?:W(?:isd(?:\\s*(?:Sol|of\\s*Solomon)|\\.\\s*Sol|om)|eisheit)|Vis(?:heten|dommens\\s*(?:Bog|bok))|M(?:udrosti|oudrost\\s*Salomounova)|S(?:a(?:l(?:omos\\s*vishet|amon\\s*bolcsessege)|pien(?:za\\s*di\\s*Salomone|tia\\s*Salomonis))|peki\\s*Salomons)|K(?:niha\\s*[Mm]oudrosti|a(?:alam\\s*ni\\s*Solomon|runungan\\s*ni\\s*Salomon))|The\\s*Wis(?:\\s*of\\s*Solomon|om\\s*of\\s*Solomon)|Liber\\s*Sapientiae|De\\s*wijsheid\\s*van\\s*Salomo|Ang\\s*Karunungan\\s*ni\\s*Solomon))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["GkEsth"],
        testament: "a",
        prefix_group: 219
      }, `(?:^|(?<=[^\\p{L}]))((?:Gr(?:\\s*Esth|e(?:ek\\s*Esther|cke\\s*casti\\s*knihy\\s*Ester)|aeca\\s*Esther)|Es(?:t(?:her(?:\\.|\\s*(?:\\((?:Gre(?:c\\)|ek\\))|grec\\)|Additions\\)|Y\\s*Rhan\\s*Arall\\))|[Gg]r))|er\\s*(?:\\((?:dc\\)|gr(?:\\)|\\.\\)|e(?:ga\\)|co\\))|iego\\))|Gr(?:\\)|\\.\\)|eg[ao]\\)|i(?:e(?:go\\)|ks\\)|chisch\\))|yego\\))|yego\\))|recke\\s*(?:casti\\)|dodatky\\))|versione\\s*greca\\))|gr|recke\\s*(?:casti|dodatky)|enligt\\s*den\\s*grekiska\\s*texten))|zter\\s*konyvenek\\s*kiegeszitese)|The\\s*Rest\\s*of\\s*Esther|D(?:arn\\s*o\\s*lyfr\\s*Esther|en\\s*greske\\s*Ester-bok(?:a|en))|Additions\\s*to\\s*Esther|Yr\\s*ychwanegiadau\\s*at\\s*Esther))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jer"],
        testament: "o",
        prefix_group: 220
      }, `(?:^|(?<=[^\\p{L}]))((?:Jerem(?:i|a(?:h|i(?:h|ah))|jas|eia)|Y(?:ermia|rm(?:'yaah|’yaah|ia(?:ah|ha)|eya[ah]h)|irm(?:e(?:yah|iaah-ha)|iyahu))|Erm(?:'yaa|’yaa|i(?:a(?:'h|’h|[ah])|ya[ah])|eya[ah])|I(?:rm(?:ia(?:ah|ha)|e(?:ya[ah]h|iyaah-ha-ha))|eremias)|A(?:ermiiyah|rmiaah-ha-ha)|yirmi(?:yaah|iyaah)|Liber\\s*Ieremiae))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mic"],
        testament: "o",
        prefix_group: 221
      }, `(?:^|(?<=[^\\p{L}]))((?:Mi(?:c(?:h(?:a(?:h|as|e(?:s|as))|e[ae])|aha)|ika(?:n|ah)|k(?:a(?:aha|h(?:\\s*\\(Micah\\)|ah)|s\\s*(?:bok|Bog))|hah\\s*\\(Mic\\)|eas\\s*profeta\\s*konyve))|Prophetia\\s*Michaeae))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mal"],
        testament: "o",
        prefix_group: 6
      }, `(?:^|(?<=[^\\p{L}]))(Mala(?:c[hi]|ki(?:[eia]|s\\s*bok)|aki[ei]|quias))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2John"],
        testament: "n",
        prefix_group: 222
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:\\(2\\s*John\\)\\s*Second\\s*Letter\\s*from\\s*He\\s*Shows\\s*Goodwill|II(?:\\s*(?:J(?:o(?:h(?:[mn]|anne(?:s|ksen))|nh)|an(?:a|o[sv]|uv))|Yo(?:ox|han[ae])|Gio(?:an|vanni)|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana)))|\\.\\s*(?:J(?:o(?:h(?:[mn]|anne(?:s|ksen))|nh)|an(?:a|o[sv]|uv))|Yo(?:ox|han[ae])|Gio(?:an|vanni)|San\\s*Juan|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana))))|2(?:\\s*(?:St\\s*John|J(?:anova|oh(?:n\\s*letter|anne(?:s(?:'\\s*Brev|’\\s*Brev|brev)|ksen\\s*kirje)))|Yo(?:han(?:es|[an]ah)|o(?:xanaa|hanaah))|yohanacem)|\\.\\s*(?:J(?:anova|ohanne(?:s(?:'\\s*Brev|’\\s*Brev|brev)|ksen\\s*kirje))|Yo(?:hanes|oxanaa))|Yo(?:han[an]ah|ohanaah))|J(?:anos\\s*II|ohannes’\\s*andre\\s*brev)|Yo(?:han(?:e\\s*II|an\\s*Bet\\s*\\(2\\s*John\\))|oxanaa\\s*Labaad)|D(?:ru(?:gi(?:\\s*(?:Jana|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana)))|\\.\\s*(?:Jana|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana))))|h[ay](?:\\s*Jan[uo]v|\\.\\s*Jan[uo]v))|o(?:\\s*Yo(?:han[an]ah|ohanaah)|Yo(?:han[an]ah|ohanaah)|vom(?:\\s*Yo(?:han[an]ah|ohanaah)|Yo(?:han[an]ah|ohanaah)))|e\\s*(?:tweede\\s*brief\\s*van\\s*Johannes|Tweede\\s*Algemene\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Johannes))|Pili(?:\\s*Yohan[ae]|\\.\\s*Yohan[ae])|Anden(?:\\s*Johannes(?:'\\s*Brev|’\\s*Brev|brev)|\\.\\s*Johannes(?:'\\s*Brev|’\\s*Brev|brev))|Epistula\\s*I(?:I\\s*Ioannis|oannis\\s*II)|Toinen(?:\\s*Johanneksen\\s*kirje|\\.\\s*Johanneksen\\s*kirje)|Seconda\\s*lettera\\s*di\\s*Giovanni))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3John"],
        testament: "n",
        prefix_group: 223
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:\\(3\\s*John\\)\\s*Third\\s*Letter\\s*from\\s*He\\s*Shows\\s*Goodwill|I(?:II(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|ao|phn)|a(?:n|[au]n)|phn|u[au]n|ean)|Yo(?:h|kanan)|I(?:oannis|vanova\\s*Poslanica)|list\\s*Januv|Episto\\.\\s*de\\s*S\\.\\s*Ioan\\.)|\\.\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|ao|phn)|a(?:n|[au]n)|phn|u[au]n|ean)|Yo(?:h|kanan)|San\\s*J(?:a[au]n|uun)|I(?:oannis|vanova\\s*Poslanica)|list\\s*Januv))|oannis\\s*III)|3(?:\\s*(?:St\\s*John|J(?:anova|oh(?:n\\s*letter|anne(?:s(?:'\\s*Brev|’\\s*Brev|brev)|ksen\\s*kirje)))|Yo(?:han(?:es|[an]ah)|o(?:xanaa|hanaah))|yohanacem)|\\.\\s*(?:J(?:anova|ohanne(?:s(?:'\\s*Brev|’\\s*Brev|brev)|ksen\\s*kirje))|Yo(?:hanes|oxanaa))|Yo(?:han[an]ah|ohanaah)|e(?:\\s*Johannesbrevet|\\.\\s*Johannesbrevet))|T(?:hird(?:\\s*Joh[mn]|\\.\\s*Joh[mn])|r(?:zeci(?:\\s*(?:Jana|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana)))|\\.\\s*(?:Jana|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana))))|e(?:ti(?:\\s*Jan[uo]v|\\.\\s*Jan[uo]v)|dje(?:\\s*Johannes(?:'\\s*Brev|’\\s*Brev|brev)|\\.\\s*Johannes(?:'\\s*Brev|’\\s*Brev|brev))))|erza\\s*lettera\\s*di\\s*Giovanni)|Se(?:\\s*Yo(?:han[an]ah|ohanaah)|Yo(?:han[an]ah|ohanaah)|h(?:\\s*Yo(?:han[an]ah|ohanaah)|Yo(?:han[an]ah|ohanaah))|vom(?:\\s*Yo(?:han[an]ah|ohanaah)|Yo(?:han[an]ah|ohanaah)))|Jo(?:annis\\s*III|hannes(?:\\s*tredje\\s*brev|'\\s*Tredje\\s*Brev|’\\s*(?:Tredje\\s*Brev|tredje\\s*brev)))|Yo(?:chanan\\s*III|oxanaa\\s*Saddexaad|hanan\\s*Gimel\\s*\\(3\\s*John\\))|Kolmas(?:\\s*Johanneksen\\s*kirje|\\.\\s*Johanneksen\\s*kirje)|De\\s*(?:derde\\s*brief\\s*van\\s*Johannes|Derde\\s*Algemene\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Johannes)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Acts"],
        testament: "n",
        prefix_group: 224
      }, `(?:^|(?<=[^\\p{L}]))((?:A(?:'mal(?:\\s*e\\s*Rusul|-e-Rusul(?:an|een))|’mal(?:\\s*e\\s*Rusul|-e-Rusul(?:an|een))|ct(?:sss|au(?:'r\\s*Apostolion|’r\\s*Apostolion))|mal(?:\\s*e\\s*Rusul|-e-Rusul(?:an|een))|z\\s*apostolok\\s*cselekedetei)|Yr\\s*Actau|Fapte(?:\\s*Apostolilor|le)|Los\\s*Hechos|D(?:zieje\\s*Apost(?:\\.|ol(?:kie|skie))|e\\s*Handelingen\\s*der\\s*Apostelen)|T(?:ravay\\s*apot\\s*yo|he\\s*Acts\\s*of\\s*the\\s*Apostles)|M(?:atendo\\s*ya\\s*Mitume|ga\\s*Gawa\\s*ng\\s*mga\\s*Apostoles)|Karhaye\\s*Rasulanha|Hechos\\s*de\\s*los\\s*Apostoles))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Pet"],
        testament: "n",
        prefix_group: 225
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*P(?:e(?:t(?:er|r[aiuo])|dro)|iet(?:ro|arin)|atrissi)|\\.\\s*Pet(?:er|r[iuo])|P(?:eter|atrissi)|st(?:\\s*Pet[er]|\\.\\s*Pet[er]))|I(?:\\s*(?:Pet(?:er|r[iuo])|San\\s*Pedro)|\\.\\s*Pet(?:er|r[iuo]))|P(?:rv(?:ni(?:\\s*P(?:t|etr)|\\.\\s*P(?:t|etr))|a(?:\\s*Petrova|\\.\\s*Petrova)|y\\s*Petrov\\s*list)|ierwsze\\s*Piotra)|First(?:\\s*Pet[er]|\\.\\s*Pet[er])|Yek(?:\\s*p(?:eters|atrissi)|Peters|p(?:eters|atrissi))|Avval(?:\\s*[Pp](?:eters|atrissi)|P(?:et(?:ers|rosi)|atrissi)|p(?:eters|atrissi))|De\\s*(?:eerste\\s*brief\\s*van\\s*Petrus|Eerste\\s*Algemene\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Petrus)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Pet"],
        testament: "n",
        prefix_group: 226
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*P(?:e(?:t(?:er|r[aiuo])|dro)|iet(?:ro|arin)|atrissi)|\\.\\s*Pet(?:er|r[iuo])|P(?:eter|atrissi)|nd(?:\\s*Peter|\\.\\s*Peter|Pet(?:er|ros)))|II(?:\\s*(?:P(?:e(?:t[er]|dro)|i(?:otra|etarin\\s*kirje))|Butros)|\\.\\s*(?:P(?:e(?:t[er]|dro)|i(?:otra|etarin\\s*kirje))|Butros))|D(?:o(?:\\s*p(?:eters|atrissi)|Peters|p(?:eters|atrissi)|vom(?:\\s*[Pp](?:eters|atrissi)|[Pp](?:eters|atrissi)))|ru(?:gi(?:\\s*Piotra|\\.\\s*Piotra)|h[ay](?:\\s*Petr[uo]v|\\.\\s*Petr[uo]v))|e\\s*(?:tweede\\s*brief\\s*van\\s*Petrus|Tweede\\s*Algemene\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Petrus))|Second(?:\\s*Pet[er]|\\.\\s*Pet[er])|And(?:re(?:\\s*Peters|\\.\\s*Peters)|en(?:\\s*Petersbrev|\\.\\s*Petersbrev))|Epistula\\s*Petri\\s*II|Peters\\s*andre\\s*brev))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Tob"],
        testament: "a",
        prefix_group: 227
      }, `(?:^|(?<=[^\\p{L}]))((?:Tobi(?:a(?:[sne]|an)|t(?:i|s(?:\\s*(?:bok|Bog)|bok))|jas)|Ks(?:\\s*Tobita|\\.\\s*Tobita|ieg[ai](?:\\s*Tobita|\\.\\s*Tobita))|Cartea\\s*lui\\s*Tobit))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Macc"],
        testament: "a",
        prefix_group: 228
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:Ma(?:c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es]))|hab(?:e(?:es|jcov)|aeorum)|kabeerboken)|k(?:kab(?:ae(?:r|er)|e(?:e(?:en|rbok)|usok))|abe(?:jska|njve)))|makkabilaiskirja)|\\.\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:kab(?:ae(?:r|er)|e(?:e(?:en|rbok)|usok))|abejska))|makkabilaiskirja)|st(?:\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be))))|\\.\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be))))))|I(?:\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os|iad)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:abejska|kabe(?:een|usok)))|makkabilaiskirja)|\\.\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:abejska|kabe(?:een|usok)))|makkabilaiskirja))|First(?:\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be))))|\\.\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be)))))|Prime(?:r(?:\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|o\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo))))|iro\\s*Macabeus)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Macc"],
        testament: "a",
        prefix_group: 229
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:Ma(?:c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es]))|hab(?:e(?:es|jcov)|aeorum)|kabeerboken)|k(?:kab(?:ae(?:r|er)|e(?:e(?:en|rbok)|usok))|abe(?:j(?:ska|cov)|njve)))|makkabilaiskirja)|\\.\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:kab(?:ae(?:r|er)|e(?:e(?:en|rbok)|usok))|abej(?:ska|cov)))|makkabilaiskirja)|nd(?:\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be))))|\\.\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be))))))|I(?:I(?:\\s*Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|habaeorum))|\\.\\s*(?:Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|habaeorum))|Libro\\.\\s*de\\s*los\\s*Machab\\.))|kalawang(?:\\s*Macabeos|\\.\\s*Macabeos))|Second(?:\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be))))|\\.\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be)))))|Machabaeorum\\s*II|Liber\\s*(?:II\\s*Maccabaeorum|Maccabaeorum\\s*II)|Kitabu\\s*cha\\s*Wamakabayo\\s*II))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Obad"],
        testament: "o",
        prefix_group: 230
      }, `(?:^|(?<=[^\\p{L}]))((?:Abdias|O(?:bad(?:-yah|ja|i(?:a[hs]|ya(?:’i|h))|ya(?:’i|h)|eyah)|obad[iy]a)|obad(?:-ya-(?:y|ha)|iyah)|Cobadyaah|Prophetia\\s*Abdiae))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Matt"],
        testament: "n",
        prefix_group: 231
      }, `(?:^|(?<=[^\\p{L}]))((?:Ma(?:t(?:e(?:us|ju)|t(?:h(?:[iy]|e(?:[waei]|us)|we|a(?:w|us|eus)|[ht](?:ew|iew))|i(?:[ei]|tyahu)|eu(?:s(?:\\s*Evangelium|evangeliet)|ksen\\s*evankeliumi))|hiew)|buting\\s*Balita\\s*ayon\\s*kay\\s*Mateo)|S(?:\\.\\s*Mateo|t(?:\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew)))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))|a(?:n\\s*Mateo|int(?:\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew)))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))))|mattile|Gospel\\s*(?:of(?:\\s*(?:S(?:t(?:\\s*Matt|\\.\\s*Matt)|aint(?:\\s*Matt|\\.\\s*Matt))|Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))|according\\s*to(?:\\s*(?:S(?:t(?:\\s*Matt|\\.\\s*Matt)|aint(?:\\s*Matt|\\.\\s*Matt))|Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew))))|\\.\\s*Mat(?:h(?:ew|[ht](?:ew|[ht](?:ew|iew)|iew))|t(?:ew|we|t(?:ew|h(?:ew|iew)|iew)))))|The\\s*Gospel\\s*(?:of(?:\\s*(?:Matt|S(?:t(?:\\s*Mat|\\.\\s*Mat)|aint(?:\\s*Mat|\\.\\s*Mat)))|\\.\\s*Matt)|according\\s*to(?:\\s*(?:Matt|S(?:t(?:\\s*Mat|\\.\\s*Mat)|aint(?:\\s*Mat|\\.\\s*Mat)))|\\.\\s*Matt))|Vangelo\\s*(?:di(?:\\s*(?:Matteo|San(?:\\s*Matteo|\\.\\s*Matteo))|\\.\\s*Matteo)|secondo\\s*Matteo)|Ungjilli\\s*i\\s*Mateut|Injili\\s*ya\\s*Mathayo|E(?:van(?:gel(?:i(?:o\\s*de\\s*Mateo|e(?:\\s*volgens\\s*Matteus|t\\s*etter\\s*Matteus)|um\\s*secundum\\s*Matthaeum)|o\\s*di\\s*S\\.\\s*Matteo)|jelium\\s*Podla\\s*Matusa|keliumi\\s*Matteuksen\\s*mukaan)|banghelyo\\s*(?:ni\\s*Mateo|ayon\\s*kay\\s*Mateo)|l\\s*Evangelio\\.\\s*segvn\\s*S\\.\\s*Mattheo\\.)|Het\\s*evangelie\\s*naar\\s*Matteus))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Esth"],
        testament: "o",
        prefix_group: 232
      }, `(?:^|(?<=[^\\p{L}]))((?:Ester(?:\\s*\\(Est(?:\\)|her\\))|[yas]|in|ei)|est(?:erh|arko)|Aester|Kitab\\s*Ester|Liber\\s*Esther))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Nah"],
        testament: "o",
        prefix_group: 233
      }, `(?:^|(?<=[^\\p{L}]))((?:Nahum(?:\\s*(?:\\(Nahum\\)|profeta\\s*konyve)|[aiu]|me|s\\s*(?:Bog|bok))|Kitab\\s*Nabi\\s*Nahum|Pro(?:phetia\\s*Nahum|roctwo\\s*Nahumowe)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gal"],
        testament: "n",
        prefix_group: 234
      }, `(?:^|(?<=[^\\p{L}]))((?:Gala(?:t(?:\\s*Yo|[ia]|ns|e[rns]|o(?:w|ns|ans)|zia|yan|skym|hiaid)|sia)|Taga(?:\\s*Galacia|-(?:\\s*Galacia|Galacia))|List\\s*do\\s*Galacjan|Sulat\\s*sa\\s*mga\\s*Galacia|Poslanica\\s*Galacanima))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lam"],
        testament: "o",
        prefix_group: 235
      }, `(?:^|(?<=[^\\p{L}]))((?:S(?:iralm|oug-nameh(?:-haa|a-ha))|Galarnad|Marathi(?:\\s*(?:Er(?:y(?:a|eia|ia(?:a|ha))|m(?:'ya|’ya|i(?:a|ya)|e[iy]a))|Irm(?:'yaah|’yaah|i(?:aa|yah)|eyah))|ah|e[hy]|y(?:'a|’a|[aey]))|Plangerile|Lam(?:enta(?:tion(?:s|es)|ciones|rile\\s*lui\\s*Ieremia)|inta(?:tions|ciones)|antasyon\\s*Yo)|Klagesangene|Cartea\\s*Plangerilor|Ermmaasa\\s*Zilaassaa|Baroorashadii\\s*Yeremyaah))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Josh"],
        testament: "o",
        prefix_group: 236
      }, `(?:^|(?<=[^\\p{L}]))((?:Jo(?:z(?:sue|ue(?:u|go|hu))|osuan|sva(?:s\\s*(?:Bog|bok)|bogen))|Y(?:'hoshua\\s*\\(Jos\\)|’hoshua\\s*\\(Jos\\)|ehoshua|ahoshoo)|Liv\\s*Jozye\\s*a))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Chr"],
        testament: "o",
        prefix_group: 237
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*(?:Kron|C(?:h(?:ron|oron[io]cle)|ron(?:ic(?:[ali]|he)|ocle|ache)|oron[io]cle)|Istwa|Letopisu|Paralipomen[oa])|\\.\\s*(?:Kron|C(?:h(?:ron|oron[io]cle)|ron(?:ic[ali]|ocle|ache)|oron[io]cle)|Letopisu|Paralipomen[oa]))|2(?:\\s*(?:Kroni(?:k|c(?:a|ka)|eken)|C(?:h(?:ron(?:i(?:k|c(?:le|als)|ques)|ocle)|oron[io]cles)|ron(?:i(?:c[ali]|ka)|ocle|ache)|oron[io]cles)|Ljetopisa|e(?:\\s*Kronikave|\\.\\s*Kronikave)|Paralipomenon)|\\.\\s*(?:Kroni(?:k|c(?:a|ka)|eken)|C(?:h(?:ron(?:i(?:k|c(?:le|als)|ques)|ocle)|oron[io]cles)|ron(?:ic(?:le|as|ilor)|ocles)|oron[io]cles)|Ljetopisa|Paralipomenon)|nd(?:\\s*C(?:h(?:ron(?:ic(?:le|als)|ocle)|oron[io]cles)|ron[io]cles|oron[io]cles)|\\.\\s*C(?:h(?:ron(?:ic(?:le|als)|ocle)|oron[io]cles)|ron[io]cles|oron[io]cles)))|Dru(?:h[ay](?:\\s*(?:Kron|Paralipomenon)|\\.\\s*(?:Kron|Paralipomenon))|ga(?:\\s*(?:Ljetopisa|knjiga\\s*Ljetopisa)|\\.\\s*Ljetopisa))|Second(?:\\s*C(?:h(?:ron(?:ic(?:le|als)|ocle)|oron[io]cles)|ron[io]cles|oron[io]cles)|\\.\\s*C(?:h(?:ron(?:ic(?:le|als)|ocle)|oron[io]cles)|ron[io]cles|oron[io]cles))|Paralipomenon\\s*II))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Titus"],
        testament: "n",
        prefix_group: 238
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(Titus\\)\\s*Small\\s*Man\\s*to\\s*Big\\s*Man|Tit(?:us(?:\\s*letter|z|hoz|ian|br(?:ief|evet)|kirje|arbref)|os\\s*\\(Titus\\))|ad\\s*Titum|List\\s*Titovi|Bre(?:vet\\s*til(?:\\s*Titus|l\\s*Titus)|f\\s*Pals\\s*til\\s*Titusar)|Kirje\\s*Titukselle|Pa(?:ulus(?:'\\s*Brev\\s*til\\s*Titus|’\\s*[Bb]rev\\s*til\\s*Titus)|vlova\\s*poslanica\\s*Titu)|De\\s*(?:brief\\s*van\\s*Paulus\\s*aan\\s*Titus|Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*Titus)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3Macc"],
        testament: "a",
        prefix_group: 239
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:III(?:\\s*(?:Ma(?:k|c(?:c|ab(?:e|b(?:e|be))|habejcov))|Wamakabayo|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|\\.\\s*(?:Ma(?:k|c(?:c|ab(?:e|b(?:e|be))|habejcov))|Wamakabayo|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska))))|3(?:\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:kab(?:ae(?:r|er)|e(?:e(?:en|rbok)|usok))|abe(?:jska|njve)))|makkabilaiskirja)|\\.\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:kab(?:ae(?:r|er)|e(?:e(?:en|rbok)|usok))|abejska))|makkabilaiskirja)|rd(?:\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be))))|\\.\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be))))))|T(?:hird(?:\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es])))|\\.\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es]))))|erce(?:r(?:\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|o\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo))))|iro\\s*Macabeus))|Wamakabayo\\s*III|Makkabeusok\\s*III))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zeph"],
        testament: "o",
        prefix_group: 240
      }, `(?:^|(?<=[^\\p{L}]))((?:Ze(?:phan|f(?:ania[hs]|eniyah))|S(?:o(?:foni(?:[ae]|j[ae])|phonias\\.)|efan(?:ias(?:'\\s*Bog|’\\s*Bog)|jan\\s*kirja))|Tzefanyah|K(?:siega\\s*Sofonjasza|itab\\s*Nabi\\s*Zefanya)|Prophetia\\s*Sophoniae))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Amos"],
        testament: "o",
        prefix_group: 241
      }, `(?:^|(?<=[^\\p{L}]))((?:A(?:amo(?:s[es]|oose)|mosz\\s*profeta\\s*konyve)|K(?:s(?:\\s*Amosa|\\.\\s*Amosa|ieg[ai](?:\\s*Amosa|\\.\\s*Amosa))|njiga\\s*proroka\\s*Amosa)|Prophetia\\s*Amos))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jonah"],
        testament: "o",
        prefix_group: 242
      }, `(?:^|(?<=[^\\p{L}]))((?:Jo(?:na(?:hs|s(?:\\s*(?:\\(Jonah\\)|bok|profeta\\s*konyve)|'\\s*Bog|’\\s*Bog|[eis]|za|ah))|ona(?:s[es]|n\\s*kirja))|Yo(?:on(?:[ae]ss|isi|us(?:-[iy]|[is]))|nah\\s*\\(Jon(?:\\)|ah\\)))|Liv\\s*Jonas\\s*la|Prophetia\\s*Ionae))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Joel"],
        testament: "o",
        prefix_group: 243
      }, `(?:^|(?<=[^\\p{L}]))((?:Joelin|Ks(?:\\s*Joela|\\.\\s*Joela|ieg[ai](?:\\s*Joela|\\.\\s*Joela))|Prophetia\\s*Ioel))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jas"],
        testament: "n",
        prefix_group: 244
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(James\\)\\s*He\\s*Leads\\s*the\\s*Way\\s*to\\s*the\\s*Scattered\\s*Tribes|Iacobi|S(?:t\\s*James|antiago)|Ja(?:k(?:ob(?:it|s\\s*(?:[bB]rev|epistel)|usbrief)|ubov\\s*List)|cob\\s*\\(James\\))|L(?:ist\\s*(?:Jakub(?:a|uv)|sw(?:\\s*Jakuba|\\.\\s*Jakuba))|ettera\\s*di\\s*Giacomo)|Ya‛aqob\\s*\\(James\\)|Episto(?:\\.\\s*de\\s*S\\.\\s*Tiago\\.|la\\s*di\\s*S\\.\\s*Giacomo)|De\\s*(?:brief\\s*van\\s*Jakobus|Algemene\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Jakobus)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eph"],
        testament: "n",
        prefix_group: 245
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:fe(?:s(?:o(?:s|lais(?:ille|kirje))|ios|e(?:ni|r(?:ne|brevet)))|z(?:yen\\s*Yo|usiakhoz))|p(?:h(?:es(?:er|i(?:a(?:n|id)|o(?:s|ns)|e(?:it|ns))|ain|zosziakhoz)|sians)|istole\\s*di\\s*S\\.\\s*Paolo\\s*agli\\s*Efesini))|Waefeso|Mga\\s*Efes(?:o|io)|Taga(?:\\s*Efes(?:o|io)|-(?:\\s*Efes(?:o|io)|Efeso))|Afisiy(?:ani|unians)|L(?:ist\\s*(?:Efez(?:skym|anom)|do\\s*Efezjan)|ettera\\s*a(?:i\\s*Efesini|gli\\s*Efesini)|ayang\\s*Paulus\\s*Efesus)|Kehillah\\s*in\\s*Ephesus|Poslanica\\s*Efezanima|Bref\\s*Pals\\s*til\\s*Efesusmanna|De\\s*(?:brief\\s*van\\s*Paulus\\s*aan\\s*de\\s*Efeziers|Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*die\\s*van\\s*Efeze)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1John"],
        testament: "n",
        prefix_group: 246
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:\\(1\\s*John\\)\\s*First\\s*Letter\\s*from\\s*He\\s*Shows\\s*Goodwill|1(?:\\s*(?:St\\s*John|J(?:anova|oh(?:n\\s*letter|anne(?:s(?:'\\s*Brev|’\\s*Brev|brev)|ksen\\s*kirje)))|Yo(?:han(?:es|[an]ah)|o(?:xanaa|hanaah))|yohanacem)|\\.\\s*(?:J(?:anova|ohanne(?:s(?:'\\s*Brev|’\\s*Brev|brev)|ksen\\s*kirje))|Yo(?:hanes|oxanaa))|st(?:\\s*Jo(?:h[nm]|nh)|\\.\\s*Jo(?:h[mn]|nh))|Yo(?:han[an]ah|ohanaah))|I(?:\\s*(?:J(?:anova|ohanneksen\\s*kirje)|San\\s*J(?:a[au]n|u[ua]n)|Yo(?:hanes|oxanaa))|\\.\\s*(?:J(?:anova|ohanneksen\\s*kirje)|Yo(?:hanes|oxanaa)))|Pr(?:v(?:ni(?:\\s*Jan|\\.\\s*Jan)|y\\s*Janov\\s*list|a(?:\\s*Ivanova\\s*[Pp]oslanica|\\.\\s*Ivanova\\s*Poslanica))|ima\\s*lettera\\s*di\\s*Giovanni)|First(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh))|Y(?:ek(?:\\s*Yo(?:han[an]ah|ohanaah)|Yo(?:han[an]ah|ohanaah))|o(?:oxanaa\\s*Kowaad|hanan\\s*Aleph\\s*\\(1\\s*John\\)))|Avval(?:\\s*Yo(?:han[an]ah|ohanaah)|Yo(?:han[an]ah|ohanaah))|E(?:erste(?:\\s*Johannes|\\.\\s*Johannes)|nsimmainen(?:\\s*Johanneksen\\s*kirje|\\.\\s*Johanneksen\\s*kirje))|De\\s*(?:eerste\\s*brief\\s*van\\s*Johannes|Eerste\\s*Algemene\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Johannes)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Num"],
        testament: "o",
        prefix_group: 247
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Number[si]|IV(?:\\s*Mo(?:zes|jz(?:isova|eszowa)|oseksen\\s*kirja)|\\.\\s*Mo(?:zes|jz(?:isova|eszowa)|oseksen\\s*kirja))|M(?:ozes\\s*IV|ga\\s*Numeros)|4(?:\\s*(?:Mo(?:sebo[kg]|jz(?:isova|eszowa)|oseksen\\s*kirja)|Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|\\.\\s*(?:Moseboken|Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|Kitab\\s*Bilangan|liv\\s*Resansman\\s*an|Czwarta\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Cor"],
        testament: "n",
        prefix_group: 248
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:Cor(?:in(?:[ti]|zi|[an]thians)|thian)|Kor(?:in(?:t(?:[oa]|i(?:o|er|an|yarukku)|us|h(?:e|us|i(?:er|an))|er|skym|t(?:ilaisille|olaiskirje))|canima\\s*Poslanica)|entyen))|\\.\\s*(?:Cor(?:in(?:t|zi|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian)|Korin(?:t(?:[oa]|i(?:o|er)|us|h(?:e|us|ier)|er|skym|t(?:ilais(?:ille|kirje)|olaiskirje))|canima\\s*Poslanica))|st(?:\\s*Cor(?:in(?:t|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian)|\\.\\s*Cor(?:in(?:t|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian))|Korint(?:ian|hian)|e(?:\\s*Korint(?:iers|hiers)|\\.\\s*Korint(?:iers|hiers)))|I(?:\\s*(?:Cor(?:in(?:t|zi|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian)|Kor(?:in(?:t(?:[oa]|i(?:o|er)|h(?:e|us|ier)|us|skym|t(?:ilaisille|olaiskirje))|canima\\s*Poslanica)|entyen\\s*Yo))|\\.\\s*(?:Cor(?:in(?:t|zi|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian)|Korin(?:t(?:[oa]|i(?:o|er)|h(?:e|us|ier)|us|skym|t(?:ilaisille|olaiskirje))|canima\\s*Poslanica)))|P(?:rv(?:ni(?:\\s*Kor|\\.\\s*Kor)|a(?:\\s*Korincanima\\s*Poslanica|\\.\\s*Korincanima\\s*Poslanica))|avlova\\s*prva\\s*poslanica\\s*Korincanima)|First(?:\\s*Cor(?:in(?:t|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian)|\\.\\s*Cor(?:in(?:t|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian))|Yek(?:\\s*Corinthians|Corinthians)|Avval(?:\\s*Corinthian|Corinthian)|E(?:erste(?:\\s*Korint(?:iers|hiers)|\\.\\s*Korint(?:iers|hiers))|pistula\\s*ad\\s*Corinthios\\s*I)|De\\s*(?:eerste\\s*brief\\s*van\\s*Paulus\\s*aan\\s*de\\s*Korintiers|Eerste\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*die\\s*van\\s*Korinthe)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Cor"],
        testament: "n",
        prefix_group: 249
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:Cor(?:in(?:[ti]|zi|[an]thians)|thian)|Kor(?:in(?:t(?:[oa]|i(?:o|er|an|yarukku)|us|h(?:e|us|i(?:er|an))|er|skym|t(?:ilaisille|olaiskirje))|canima\\s*Poslanica)|entyen))|\\.\\s*(?:Cor(?:in(?:t|zi|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian)|Korin(?:t(?:[oa]|i(?:o|er)|us|h(?:e|us|ier)|er|skym|t(?:ilais(?:ille|kirje)|olaiskirje))|canima\\s*Poslanica))|nd(?:\\s*Cor(?:in(?:t|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian)|\\.\\s*Cor(?:in(?:t|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian))|Korint(?:ian|hian)|e(?:\\s*Korint(?:iers|hiers)|\\.\\s*Korint(?:iers|hiers)))|II(?:\\s*(?:C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|K(?:or(?:in(?:t|canima)|ynt(?:ow|ian)|entyen)|irje\\s*korinttilaisille))|\\.\\s*(?:C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|Kor(?:in(?:t|canima)|ynt(?:ow|ian)|entyen)))|Second(?:\\s*Cor(?:in(?:t|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian)|\\.\\s*Cor(?:in(?:t|ith(?:a(?:ns|ins)|i(?:ans|nas))|[an]thians)|thian))|D(?:rugi(?:\\s*Korynt(?:ow|ian)|\\.\\s*Korynt(?:ow|ian))|o(?:\\s*Corinthians|Corinthians|vom(?:\\s*Corinthians|Corinthians))|e\\s*(?:tweede\\s*brief\\s*van\\s*Paulus\\s*aan\\s*de\\s*Korintiers|Tweede\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*die\\s*van\\s*Korinthe))|ad\\s*Corinthios\\s*II|Tweede(?:\\s*Korint(?:iers|hiers)|\\.\\s*Korint(?:iers|hiers))|Andre(?:\\s*korinterbrev|\\.\\s*korinterbrev)|Paulus’\\s*andre\\s*brev\\s*til\\s*korinterne))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Thess"],
        testament: "n",
        prefix_group: 250
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:T(?:hes(?:s(?:[sz]|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:a(?:n|id|ans)|ns|o(?:n|ans)|k(?:a|e(?:ans|rbrev)|ians)|c(?:i|ans|her|en(?:zen|ses))|ens|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians)|ess(?:zalonika|alonik(?:a(?:n|lais(?:ille|kirje))|erne|ians)))|tessalonikerbrev|Solunjanima\\s*Poslanica)|\\.\\s*(?:T(?:hes(?:s(?:[sz]|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:a(?:n|id|ans)|ns|o(?:n|ans)|e(?:ns|it)|c(?:ans|her|i[ae]ns|en(?:zen|ses))|ions|kerbrev)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians)|ess(?:zalonika|alonikerne))|tessalonikerbrev|Solunjanima\\s*Poslanica)|st(?:\\s*Th(?:sss|es(?:s(?:s|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:[ao](?:n|ans)|ns|ens|c(?:ans|i[ae]ns)|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians))|\\.\\s*Th(?:sss|es(?:s(?:s|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:[ao](?:n|ans)|ns|ens|c(?:ans|i[ae]ns)|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians)))|T(?:hessaloni(?:k(?:a|[ei]ans)|ci)|essalonik(?:an|ians))|re(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens)|er(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens|e(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens)))|I(?:\\s*(?:T(?:hes(?:s(?:[sz]|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:a(?:n|id|ans)|ns|o(?:n|ans)|ens|c(?:ans|i[ae]ns|en(?:zen|ses))|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians)|esszalonika)|Solunjanima\\s*Poslanica)|\\.\\s*(?:T(?:hes(?:s(?:[sz]|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:a(?:n|id|ans)|ns|o(?:n|ans)|ens|c(?:ans|i[ae]ns|en(?:zen|ses))|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians)|esszalonika)|Solunjanima\\s*Poslanica))|P(?:r(?:v(?:ni(?:\\s*(?:Sol|Tes(?:alonickym|salonicenskym))|\\.\\s*(?:Sol|Tes(?:alonickym|salonicenskym)))|a(?:\\s*Solunjanima\\s*Poslanica|\\.\\s*Solunjanima\\s*Poslanica))|emier(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens|e(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens|s(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens))|s(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens))|ima\\s*lettera\\s*ai\\s*Tessalonicesi)|avlova\\s*prva\\s*poslanica\\s*Solunjanima)|First(?:\\s*Th(?:sss|es(?:s(?:s|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:[ao](?:n|ans)|ns|ens|c(?:ans|i[ae]ns)|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians))|\\.\\s*Th(?:sss|es(?:s(?:s|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:[ao](?:n|ans)|ns|ens|c(?:ans|i[ae]ns)|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians)))|Kwanza(?:\\s*Thes|\\.\\s*Thes)|Thessalon(?:ains|i[ao]ns)|Yek(?:\\s*T(?:essalonik(?:an|ians)|hessaloni(?:kan|cians))|T(?:essalonik(?:an|ians)|hessaloni(?:kan|cians)))|Avval(?:\\s*T(?:salonikian|essalonik(?:an|ians)|hessaloni(?:kan|cians))|T(?:salonikian|essalonik(?:an|ians)|hessaloni(?:kan|cians)))|ad\\s*Thessalonicenses\\s*I|E(?:lso(?:\\s*T(?:esszalonikaiakhoz|hesszalonikaiakhoz)|\\.\\s*T(?:esszalonikaiakhoz|hesszalonikaiakhoz))|pistole\\s*di\\s*S\\.\\s*Paolo\\s*I\\s*ai\\s*Tessalonicesi)|De\\s*(?:eerste\\s*brief\\s*van\\s*Paulus\\s*aan\\s*de\\s*Tessalonicenzen|Eerste\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*de\\s*Thessalonicensen)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Thess"],
        testament: "n",
        prefix_group: 251
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:T(?:hes(?:s(?:[sz]|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:a(?:n|id|ans)|ns|o(?:n|ans)|k(?:a|e(?:ans|rbrev)|ians)|c(?:i|ans|her|en(?:zen|ses))|ens|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians)|ess(?:zalonika|alonik(?:a(?:n|lais(?:ille|kirje))|erne|ians)))|tessalonikerbrev|Solunjanima\\s*Poslanica)|\\.\\s*(?:T(?:hes(?:s(?:[sz]|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:a(?:n|id|ans)|ns|o(?:n|ans)|e(?:ns|it)|c(?:ans|her|i[ae]ns|en(?:zen|ses))|ions|kerbrev)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians)|ess(?:zalonika|alonikerne))|tessalonikerbrev|Solunjanima\\s*Poslanica)|nd(?:\\s*Th(?:sss|es(?:s(?:s|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:[ao](?:n|ans)|ns|ens|c(?:ans|i[ae]ns)|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians))|\\.\\s*Thes(?:s(?:s|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:[ao](?:n|ans)|ns|ens|c(?:ans|i[ae]ns)|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians))|T(?:hessaloni(?:k(?:a|[ei]ans)|ci)|essalonik(?:an|ians))|e(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens|me(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens))|d(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens|e(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens)))|II(?:\\s*(?:T(?:h(?:es(?:s|al(?:oni(?:a(?:n|id)|ns|ons|c(?:ans|iens)|ians)|lonians)|elon(?:ian|ains)|olonian)|sss)|es(?:s(?:z|aloni(?:ce(?:si|n(?:s(?:es|kym)|zen))|kalais(?:ille|kirje)))|aloni(?:k(?:a|yen)|c(?:zan|anom|enses)|senses)))|Solun(?:skym|canom|janima)|List\\s*do\\s*Tesaloniczan|Kirje\\s*tessalonikalaisille)|\\.\\s*(?:T(?:h(?:es(?:s|al(?:oni(?:a(?:n|id)|ns|ons|c(?:ans|iens)|ians)|lonians)|elon(?:ian|ains)|olonian)|sss)|es(?:s(?:z|aloni(?:ce(?:si|n(?:s(?:es|kym)|zen))|kalais(?:ille|kirje)))|aloni(?:k(?:a|yen)|c(?:zan|anom|enses)|senses)))|Solun(?:skym|canom|janima)|List\\s*do\\s*Tesaloniczan|Kirje\\s*tessalonikalaisille))|Second(?:\\s*Th(?:sss|es(?:s(?:s|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:[ao](?:n|ans)|ns|ens|c(?:ans|i[ae]ns)|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians))|\\.\\s*Th(?:sss|es(?:s(?:s|al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:[ao](?:n|ans)|ns|ens|c(?:ans|i[ae]ns)|ions)|eans|o(?:ans|ians)|ciens)|lonians)|elon(?:ian|ains)|oloni(?:an|ns))|[aeo]lonians))|a\\s*lettera\\s*ai\\s*Tessalonicesi)|D(?:ru(?:h[ay](?:\\s*Solun(?:skym|canom)|\\.\\s*Solun(?:skym|canom))|gi(?:\\s*(?:Tesaloniczan|List\\s*do\\s*Tesaloniczan)|\\.\\s*(?:Tesaloniczan|List\\s*do\\s*Tesaloniczan)))|o(?:\\s*T(?:essalonik(?:an|ians)|hessaloni(?:kan|cians))|T(?:essalonik(?:an|ians)|hessaloni(?:kan|cians))|vom(?:\\s*T(?:essalonik(?:an|ians)|hessaloni(?:kan|cians))|T(?:essalonik(?:an|ians)|hessaloni(?:kan|cians))))|e(?:\\s*(?:tweede\\s*brief\\s*van\\s*Paulus\\s*aan\\s*de\\s*Tessalonicenzen|Tweede\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*de\\s*Thessalonicensen)|uxieme(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens|s(?:\\s*Thessaloniciens|\\.\\s*Thessaloniciens))))|T(?:hessalonicenses\\s*II|weede\\s*Tessalonicenzen)|Andre(?:\\s*(?:Tessalonikerne|tessalonikerbrev)|\\.\\s*(?:Tessalonikerne|tessalonikerbrev))|Kehillah\\s*in\\s*Thessalonika\\s*II|Masodik(?:\\s*T(?:esszalonikaiakhoz|hesszalonikaiakhoz)|\\.\\s*T(?:esszalonikaiakhoz|hesszalonikaiakhoz))|Paulus’\\s*andre\\s*brev\\s*til\\s*tessalonikerne|Epistole\\s*di\\s*S\\.\\s*Paolo\\s*II\\s*ai\\s*Tessalonicesi))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Neh"],
        testament: "o",
        prefix_group: 252
      }, `(?:^|(?<=[^\\p{L}]))((?:N(?:e(?:emias|hem(?:ia(?:s(?:’\\s*Bog|'\\s*Bog|\\s*konyve|za)|h-ya|n\\s*kirja)|jas\\s*bok|yah\\s*\\(Nehemiah\\)))|ahimiyaa\\s*Maxaafaa)|nahemyahko|Liber\\s*Nehemiae))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Chr"],
        testament: "o",
        prefix_group: 253
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:Kroni(?:k|c(?:a|ka)|eken)|C(?:h(?:ron(?:i(?:k|c(?:le|als)|ques)|ocle)|oron[io]cles)|ron(?:i(?:c[ali]|ka)|ocle|ache)|oron[io]cles)|Ljetopisa|e(?:\\s*Kronikave|\\.\\s*Kronikave)|Paralipomenon)|\\.\\s*(?:Kroni(?:k|c(?:a|ka)|eken)|C(?:h(?:ron(?:i(?:k|c(?:le|als)|ques)|ocle)|oron[io]cles)|ron(?:ic(?:le|as|ilor)|ocles)|oron[io]cles)|Ljetopisa|Paralipomenon)|st(?:\\s*C(?:h(?:ron(?:ic(?:le|als)|ocle)|oron[io]cles)|ron[io]cles|oron[io]cles)|\\.\\s*C(?:h(?:ron(?:ic(?:le|als)|ocle)|oron[io]cles)|ron[io]cles|oron[io]cles)))|I(?:\\s*(?:Kroni(?:k|cka|eken)|C(?:ron(?:ic(?:le|as|ilor)|ocles)|h(?:ron(?:i(?:c(?:le|als)|ques)|ocle)|oron[io]cles)|oron[io]cles)|Ljetopisa|Paralipomenon)|\\.\\s*(?:Kroni(?:k|cka|eken)|C(?:ron(?:ic(?:le|as|ilor)|ocles)|h(?:ron(?:i(?:c(?:le|als)|ques)|ocle)|oron[io]cles)|oron[io]cles)|Ljetopisa|Paralipomenon))|Prv(?:ni(?:\\s*(?:Pa|Letopisu|kniha\\s*kronik)|\\.\\s*(?:Pa|Letopisu|kniha\\s*kronik))|a(?:\\s*(?:Ljetopisa|knjiga\\s*Ljetopisa)|\\.\\s*Ljetopisa))|First(?:\\s*C(?:h(?:ron(?:ic(?:le|als)|ocle)|oron[io]cles)|ron[io]cles|oron[io]cles)|\\.\\s*C(?:h(?:ron(?:ic(?:le|als)|ocle)|oron[io]cles)|ron[io]cles|oron[io]cles))|Cartea\\s*intai\\s*Paralipomena|Hanidabaa\\s*Odiya(?:\\s*Koiro\\s*Maxaafaa|a\\s*Koiro\\s*Maxaafaa)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Job"],
        testament: "o",
        prefix_group: 254
      }, `(?:^|(?<=[^\\p{L}]))((?:K(?:s(?:\\s*Hioba|\\.\\s*Hioba|ieg[ai](?:\\s*Hioba|\\.\\s*Hioba))|itabu\\s*cha\\s*Ayubu)|Jobin\\s*kirja))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Bar"],
        testament: "a",
        prefix_group: 255
      }, `(?:^|(?<=[^\\p{L}]))((?:Baru(?:cha|kin\\s*kirja)|K(?:itab\\s*Barukh|niha\\s*Baruchova)|Liber\\s*Baruch|Proroctvo\\s*Baruchovo))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Exod"],
        testament: "o",
        prefix_group: 256
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*Mo(?:zes|jz(?:isova|eszowa)|oseksen\\s*kirja)|\\.\\s*Mo(?:zes|jz(?:isova|eszowa)|oseksen\\s*kirja))|Mozes\\s*II|2(?:\\s*(?:Mo(?:sebo[kg]|jz(?:isova|eszowa)|oseksen\\s*kirja)|Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|\\.\\s*(?:Moseboken|Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|Khorojeh|Liber\\s*Exodus|Andra\\s*Mosebok|Shemoth\\s*\\(Exodus\\)|Drug(?:i(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)|a\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hab"],
        testament: "o",
        prefix_group: 257
      }, `(?:^|(?<=[^\\p{L}]))((?:Chabakuk|Haba(?:k(?:akk|uk(?:\\s*profeta\\s*konyve|[kaui])|k(?:akk|uk(?:k|s\\s*(?:Bog|bok))))|cuc\\s*\\(Habakkuk\\)|qquq\\s*\\(Habakkuk\\))|Kitab\\s*Nabi\\s*Habakuk|Prophetia\\s*Habacuc))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Tim"],
        testament: "n",
        prefix_group: 258
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:Timot(?:h(?:y|e(?:[eo]|u[sm]))|e(?:[oi]|u(?:[st]|kselle)|j(?:u|ovi)|yos))|i(?:\\s*Timoteut|\\.\\s*Timoteut))|\\.\\s*Timot(?:h(?:y|e(?:[eo]|u[sm]))|e(?:[oi]|u(?:[st]|kselle)|j(?:u|ovi)|yos))|Timot(?:h(?:y|eus|a(?:os|eus|ios))|e(?:o|us))|st(?:\\s*Timothy|\\.\\s*Timothy|Timothy))|I(?:\\s*Timot(?:h(?:y|e(?:[eo]|u[sm]))|e(?:[oi]|u(?:s|kselle)|j(?:u|ovi)|yos))|\\.\\s*Timot(?:h(?:y|e(?:[eo]|u[sm]))|e(?:[oi]|u(?:s|kselle)|j(?:u|ovi)|yos)))|First(?:\\s*Timothy|\\.\\s*Timothy)|AvvalTimoteo(?:s|us)|E(?:erste(?:\\s*Timotheus|\\.\\s*Timotheus)|pistula\\s*ad\\s*Timotheum\\s*I)|P(?:rva(?:\\s*Timoteju\\s*Poslanica|\\.\\s*Timoteju\\s*Poslanica)|avlova\\s*prva\\s*poslanica\\s*Timoteju)|De\\s*(?:eerste\\s*brief\\s*van\\s*Paulus\\s*aan\\s*Timoteus|Eerste\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*Timotheus)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Tim"],
        testament: "n",
        prefix_group: 259
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:Timot(?:h(?:y|e(?:[eo]|u[sm]))|e(?:[oi]|u(?:[st]|kselle)|j(?:u|ovi)|yos))|i(?:\\s*Timoteut|\\.\\s*Timoteut))|\\.\\s*Timot(?:h(?:y|e(?:[eo]|u[sm]))|e(?:[oi]|u(?:[st]|kselle)|j(?:u|ovi)|yos))|Timot(?:h(?:y|eus|a(?:os|eus|ios))|e(?:o|us))|nd(?:\\s*Timothy|\\.\\s*Timothy|Timothy))|II(?:\\s*(?:Timot(?:[hye]|ius)|Kirje\\s*Timoteukselle)|\\.\\s*Timot(?:[hye]|ius))|S(?:\\.\\s*Pavlo\\s*a\\s*Timotheo\\s*II\\.|econd(?:\\s*Timothy|\\.\\s*Timothy))|ad\\s*Timotheum\\s*II|Andre(?:\\s*Timoteusbrev|\\.\\s*Timoteusbrev)|Paulus’\\s*andre\\s*brev\\s*til\\s*Timoteus|De\\s*(?:tweede\\s*brief\\s*van\\s*Paulus\\s*aan\\s*Timoteus|Tweede\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*Timotheus)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sus"],
        testament: "a",
        prefix_group: 260
      }, `(?:^|(?<=[^\\p{L}]))((?:S(?:hoshana|uzanne\\s*(?:au\\s*bain|et\\s*les\\s*(?:vieillards|deux\\s*vieillards)))|Zsuzsanna|Daniel\\s*and\\s*Susana|Historia\\s*Susannae))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jude"],
        testament: "n",
        prefix_group: 261
      }, `(?:^|(?<=[^\\p{L}]))((?:San\\s*Judas|Judas(?:\\s*(?:brev|levele|epistel)|'\\s*Brev|’\\s*[Bb]rev|arbref)|List\\s*Judasa|De\\s*(?:brief\\s*van\\s*Judas|Algemene\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Judas)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Col"],
        testament: "n",
        prefix_group: 262
      }, `(?:^|(?<=[^\\p{L}]))((?:K(?:olos(?:s(?:e(?:r|n(?:zen|s(?:kym|er(?:n|brevet)))|iakhoz)|alais(?:ille|kirje))|i(?:an|y(?:[au]n|oon))|an(?:[uo]m|ima)|ens(?:ow|kym)|yen\\s*Yo)|ehillah\\s*in\\s*Colossae)|Coloss(?:ans|i(?:a(?:n|id)|ons|e(?:it|ns)|y(?:un|ans))|e(?:si|n(?:ses|zen)))|Taga(?:\\s*Colosas|-(?:\\s*Colosas|Colosas))|L(?:ist\\s*(?:Koloskym|do\\s*Kolosan)|ayang\\s*Paulus\\s*Kolose)|Mga\\s*(?:Kolosense|Taga(?:\\s*Kolosas|-\\s*Kolosas))|B(?:arua\\s*kwa\\s*Wakolosai|ref\\s*Pals\\s*til\\s*Kolossumanna)|Waraka\\s*kwa\\s*Wakolosai|Sulat\\s*sa\\s*mga\\s*Colosense|De\\s*Brief\\s*van\\s*den\\s*Apostel\\s*Paulus\\s*aan\\s*de\\s*Kolossensen))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jdt"],
        testament: "a",
        prefix_group: 263
      }, `(?:^|(?<=[^\\p{L}]))((?:K(?:\\s*Juditina|\\.\\s*Juditina|s(?:\\s*Judyty|\\.\\s*Judyty|ieg[ai](?:\\s*Judyty|\\.\\s*Judyty))|niha(?:\\s*Juditina|\\.\\s*Juditina))|Judit(?:arbok|in\\s*kirja)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gen"],
        testament: "o",
        prefix_group: 264
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:Mo(?:sebo[kg]|jz(?:isova|eszowa)|oseksen\\s*kirja)|Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|\\.\\s*(?:Moseboken|Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|K(?:s(?:\\s*Rodzaju|\\.\\s*Rodzaju|ieg[ai](?:\\s*Rodzaju|\\.\\s*Rodzaju))|itabu\\s*cha\\s*Kwanza\\s*cha\\s*Musa)|Liber\\s*Genesis|F[oy]rsta\\s*Mosebok|P(?:rvni(?:\\s*(?:Mojzisova|kniha\\s*Mojzisova)|\\.\\s*(?:Mojzisova|kniha\\s*Mojzisova))|ierwsz(?:a\\s*(?:Mojzeszowa|Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|[ey]\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|utpattiko\\s*pustak|I(?:\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)|\\.\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|Bereshith\\s*\\(Genesis\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Deut"],
        testament: "o",
        prefix_group: 265
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:5(?:\\s*(?:Mo(?:sebo[kg]|jz(?:isova|eszowa)|oseksen\\s*kirja)|Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|\\.\\s*(?:Moseboken|Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|Deuteronom(?:[yaie]|ul)|Fimmta\\s*Mosebok|Ligji\\s*i\\s*[Pp]erterire|V(?:\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)|\\.\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|Ks(?:\\s*Powtorzonego\\s*Prawa|\\.\\s*Powtorzonego\\s*Prawa|ieg[ai](?:\\s*Powtorzonego\\s*Prawa|\\.\\s*Powtorzonego\\s*Prawa))|Piata\\s*Ksiegi(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Judg"],
        testament: "o",
        prefix_group: 266
      }, `(?:^|(?<=[^\\p{L}]))((?:Richter[es]|Ks(?:\\s*Sedziow|\\.\\s*Sedziow|ieg[ai](?:\\s*Sedziow|\\.\\s*Sedziow))|Judecatorii|Dommernes\\s*bok|Shophetim\\s*\\(Judges\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Dan"],
        testament: "o",
        prefix_group: 267
      }, `(?:^|(?<=[^\\p{L}]))((?:Danielin|Ks(?:\\s*Daniela|\\.\\s*Daniela|ieg[ai](?:\\s*Daniela|\\.\\s*Daniela))|daniyalko\\s*pustak|Prophetia\\s*Danielis))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["4Macc"],
        testament: "a",
        prefix_group: 268
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:4(?:\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:kab(?:ae(?:r|er)|e(?:e(?:en|rbok)|usok))|abejska))|makkabilaiskirja)|\\.\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:kab(?:ae(?:r|er)|e(?:e(?:en|rbok)|usok))|abejska))|makkabilaiskirja)|th(?:\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be))))|\\.\\s*Mac(?:ab(?:ee[es]|b(?:ee[es]|bee[es]))|c(?:ab(?:e[es]|b(?:e[es]|be[es]))|cab(?:e|b(?:e|be))))))|IV(?:\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:abejska|kabe(?:een|usok)))|makkabilaiskirja)|\\.\\s*(?:Ma(?:c(?:ab(?:e(?:e[eso]|os)|b(?:e(?:e[eso]|os)|bee[es]))|c(?:ab(?:e[esoi]|b(?:e[eso]|be[es]))|cab(?:e|b(?:e|be))))|k(?:abejska|kabe(?:een|usok)))|makkabilaiskirja))|Fourth(?:\\s*Mac(?:c|ab(?:e|b(?:e|be)))|\\.\\s*Mac(?:c|ab(?:e|b(?:e|be))))|Machabaeorum\\s*IV|Liber\\s*Maccabaeorum\\s*IV|Kitabu\\s*cha\\s*Wamakabayo\\s*IV))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eccl"],
        testament: "o",
        prefix_group: 269
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:c(?:le(?:s(?:a[ai](?:te|ste)|i(?:a(?:te|st(?:e|ul|i(?:es|ces))|iastes)|i(?:te|ste)|stes)|s[ai][ai](?:te|ste)|yastes)|ziastul)|cles(?:i(?:a(?:st|te|a(?:tes|stes)|i(?:stes|astes))|tes|i(?:te|ste|astes)|stes)|a(?:a(?:te|ste)|i(?:te|ste|astes)|stes)|s[ai][ai](?:te|ste)))|kl(?:is[iy]astes|ezyas\\s*-\\s*Liv\\s*Filozof\\s*la))|De\\s*Prediker|Y\\s*Pregethwr|Saarnaajan|Pr(?:edik(?:eren|arens\\s*bok)|opov(?:ednik|jednik))|A(?:\\s*predikator\\s*konyve|ng\\s*Mangangaral)|K(?:s(?:\\s*Kaznodziei\\s*Salomona|\\.\\s*Kaznodziei\\s*Salomona|ieg(?:a(?:\\s*Kaznod(?:ziei|iei\\s*Salomona)|\\.\\s*Kaznodziei\\s*Salomona)|i(?:\\s*Kaznodziei\\s*Salomona|\\.\\s*Kaznodziei\\s*Salomona)))|aznodziei\\s*Salomonowego)|upadesakko\\s*pustak))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Song"],
        testament: "o",
        prefix_group: 270
      }, `(?:^|(?<=[^\\p{L}]))((?:H(?:oga\\s*[vV]isan|et\\s*Hooglied\\s*van\\s*Salomo)|Pisen\\s*(?:pisni|Salamounova)|Song(?:\\s*of\\s*S(?:o(?:ngs|lom[ao]ns)|alom[ao]ns)|s\\s*of\\s*S(?:o(?:ng|lom[ao]n)|alom[ao]n))|The\\s*Song\\s*of\\s*S(?:o(?:ng|lom[ao]n)|alom[ao]n)|A(?:wit\\s*ni\\s*Salomon|ng\\s*Awit\\s*ni\\s*Solomon)|Ghaz(?:l\\s*Ghazalhaaa|al\\s*Ghazalhaaa)|Cant(?:ar(?:\\s*de\\s*los\\s*Cantares|e(?:\\s*de\\s*los\\s*Cantares|s(?:\\s*de\\s*Salom(?:on|ao)|\\.\\s*de\\s*Salomon\\.)))|i(?:c(?:o(?:\\s*(?:d(?:i\\s*Salomone|os\\s*Canticos)|Superlativo)|s\\s*dos\\s*Canticos)|le\\s*of\\s*Canticles\\s*\\(Song\\s*of\\s*Solomon\\))|que\\s*des\\s*[Cc]antiques))|Velpiesen\\s*Salamunova))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rev"],
        testament: "n",
        prefix_group: 271
      }, `(?:^|(?<=[^\\p{L}]))((?:M(?:ikashefe|aka(?:ashf(?:a[ah]|[ei]y)|shef(?:a[ah]|e[hiy]|iy)))|Rev(?:ela(?:ti(?:a|on)|syon)|lations|[ao]lations)|A(?:\\s*jelenesek\\s*konyve|po(?:cal(?:yps(?:e|is)|i(?:ps(?:e\\s*de\\s*(?:Joao|Sao\\s*Joao)|is\\s*ni\\s*Juan|a\\s*lui\\s*Ioan)|sse\\s*di\\s*Giovanni))|kal(?:ips(?:a|is|zis)|yps(?:a|en))))|maka(?:shef(?:ah|i[aei])|ashfe(?:[ah]|vo))|Ks(?:\\s*Apokalipsy|\\.\\s*Apokalipsy|ieg[ai](?:\\s*Apokalipsy|\\.\\s*Apokalipsy))|Zj(?:avenie\\s*(?:Jana|svateho\\s*Jana|Apostola\\s*Jana)|eveni\\s*Janovo)|El\\s*Apocalipsis|Ilmestyskirja|Johanne(?:s\\s*apokalyps|ksen\\s*ilmestys)|De\\s*Openbaring\\s*van\\s*Johannes|Objawienie\\s*spisane\\s*przez\\s*Jana))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["PrMan"],
        testament: "a",
        prefix_group: 272
      }, `(?:^|(?<=[^\\p{L}]))((?:Pr\\s*Manasse|G(?:ebet\\s*Manasses|weddi\\s*Manasses)|The\\s*Pr(?:\\s*of\\s*Manasseh|ayer(?:\\s*(?:Manasseh|of\\s*Manasseh)|s\\s*(?:Manasseh|of\\s*Manasseh)))|La\\s*(?:Priere\\s*de\\s*Manasse|Oracion\\s*de\\s*Manases)|Das\\s*Gebet\\s*des\\s*Manasse|Ora(?:tio\\s*regis\\s*Manassae|zione\\s*di\\s*Manasse\\s*Re\\s*di\\s*Giuda)|Ang\\s*Panalangin\\s*ni\\s*Manases))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["John"],
        testament: "n",
        prefix_group: 273
      }, `(?:^|(?<=[^\\p{L}]))((?:Yohaannisa|Injil\\s*Yohanes|Gospel\\s*(?:of\\s*S(?:t(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh))|aint(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh)))|according\\s*to\\s*S(?:t(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh))|aint(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh))))|The\\s*Gospel\\s*(?:of(?:\\s*(?:Jo(?:h[mn]|nh)|S(?:t(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))|aint(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))))|\\.\\s*Jo(?:h[mn]|nh))|according\\s*to(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h[mn]|nh))|S(?:t(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))|aint(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))))|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h[mn]|nh))))|Vangelo\\s*(?:di(?:\\s*(?:Giovanni|San(?:\\s*Giovanni|\\.\\s*Giovanni))|\\.\\s*Giovanni)|secondo\\s*Giovanni)|Das\\s*Evangelium\\s*nach(?:\\s*Johannes|\\.\\s*Johannes)|Evankeliumi\\s*Johanneksen\\s*mukaan))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["PrAzar"],
        testament: "a",
        prefix_group: 274
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:r(?:\\s*of\\s*Azariah|ayer(?:\\s*of\\s*Azariah|s\\s*of\\s*Azariah)|iere\\s*d(?:'Azaria[hs]|’Azaria[hs]))|iesn\\s*Azariasza|analangin\\s*ni\\s*Azarias)|Azarias\\s*ima(?:ja|dsaga)|The\\s*Pr(?:\\s*of\\s*Azaria|ayer(?:\\s*of\\s*Azaria|s\\s*of\\s*Azaria))|Salmo\\s*de\\s*Azarias|Cantico\\s*de\\s*Azarias|Oracion\\s*de\\s*Azarias|Modlitwa\\s*Azariasza))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["SgThree"],
        testament: "a",
        prefix_group: 275
      }, `(?:^|(?<=[^\\p{L}]))((?:The\\s*Song\\s*of\\s*(?:3\\s*(?:Jews|You(?:ths|ng\\s*Men)|Holy\\s*Children)|the\\s*3\\s*(?:Jews|You(?:ths|ng\\s*Men)|Holy\\s*Children))|Song\\s*of\\s*(?:Three\\s*(?:Jews|You(?:ths|ng\\s*Men)|Holy\\s*Children)|the\\s*Three\\s*(?:Jews|You(?:ths|ng\\s*Men)|Holy\\s*Children))|Wimbo\\s*wa\\s*Vijana\\s*Watatu|Canto\\s*de\\s*los\\s*(?:Tres\\s*Jovenes|3\\s*Jovenes\\s*Judios)|Himno\\s*de\\s*los\\s*(?:Tres\\s*Jovenes|3\\s*Jovenes\\s*Judios)|Pisen\\s*mladencu\\s*v\\s*horici\\s*peci|Gesang\\s*der\\s*drei\\s*Ma(?:nner\\s*im\\s*Feuerofen|enner\\s*im\\s*Feuerofen)|Kolmen\\s*miehen\\s*kiitosvirsi\\s*tulessa))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["EpJer"],
        testament: "a",
        prefix_group: 276
      }, `(?:^|(?<=[^\\p{L}]))((?:Oratio\\s*Ieremiae|Epist(?:le\\s*of\\s*Jeremy|ola\\s*lui\\s*Ieremia)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Sam"],
        testament: "o",
        prefix_group: 277
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(i\\s+sa)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lev"],
        testament: "o",
        prefix_group: 278
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:L(?:e(?:v(?:i|yt|et(?:cus|[ei]cus))|biti(?:co|k(?:o|us))|fiticus)|a(?:v(?:ian|y(?:an|yan))|awi(?:an|y(?:an|iintii))|w(?:[ae]yan|yaan)))|l(?:a(?:wi|viyan)|iv\\s*Prensip\\s*lavi\\s*nan\\s*Bondye)|3(?:\\s*Mo(?:se|jz|zes|oseksen)|\\.\\s*Mo(?:zes|sebo[kg]|jz(?:isova|eszowa)|oseksen\\s*kirja)|e(?:\\s*Mozes|\\.\\s*Mozes))|I(?:II(?:\\s*Mo[js]|\\.\\s*Mos)|mamat\\s*Orang\\s*Lewi)|Tr(?:zeci(?:\\s*(?:Mojz|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|\\.\\s*Mojz|a(?:\\s*(?:Mojz|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|\\.\\s*Mojz))|e(?:dje(?:\\s*Mosebo[kg]|\\.\\s*Mosebo[kg])|ti(?:\\s*kniha\\s*Mojzisova|\\.\\s*kniha\\s*Mojzisova)))|D(?:erde(?:\\s*Mozes|\\.\\s*Mozes)|ritter\\s*Mose)|Vayikra\\s*\\(Lev\\)|Harmadik(?:\\s*Mozes|\\.\\s*Mozes)|Mozes\\s*harmadik\\s*konyve|Kolmas(?:\\s*Mooseksen\\s*kirja|\\.\\s*Mooseksen\\s*kirja)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Wis"],
        testament: "a",
        prefix_group: 279
      }, `(?:^|(?<=[^\\p{L}]))((?:W(?:i(?:s(?:\\s*of\\s*Solomon|d|om\\s*of\\s*Solomon)|jsheid\\s*van\\s*Salomo)|eish)|Vi(?:s(?:h|dommen)|is)|M(?:udrost|oudrost|adrosc\\s*Salomona)|Sa(?:pientia|lomos\\s*Visdom|gesse\\s*de\\s*Salomon|bedoria\\s*de\\s*Salomao)|K(?:s(?:\\s*Madrosci|\\.\\s*Madrosci|ieg[ai](?:\\s*Madrosci|\\.\\s*Madrosci))|arunungan\\s*ni\\s*Solomon|ebijaksanaan\\s*Salomo)|Bolcsesseg|Doethineb\\s*Solomon|He(?:kima\\s*ya\\s*Solomoni|t\\s*boek\\s*der\\s*wijsheid)|La\\s*Sabidvria\\.\\s*de\\s*Salomon\\.|Intelepciunea\\s*lui\\s*Solomon|Cartea\\s*intelepciunii\\s*lui\\s*Solomon))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ruth"],
        testament: "o",
        prefix_group: 280
      }, `(?:^|(?<=[^\\p{L}]))((?:R(?:u(?:t(?:\\s*\\(Rut\\)|[heais])|utin)|oot[eh])|K(?:s(?:\\s*Rut|\\.\\s*Rut|ieg[ai](?:\\s*Rut|\\.\\s*Rut))|itab\\s*Rut)|Uruto))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Sam"],
        testament: "o",
        prefix_group: 281
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Samuel\\s*1(?![\\s*]*[:.][\\s*]*\\d)|(?:I(?:\\s*(?:Sma|Reinos|Ks(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)|iega(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)))|kniha\\s*Samuelova)|\\.\\s*(?:Sam(?:u(?:[aei]l|u(?:'eel|’eel))|yel|weli)|Reinos|K(?:ingdoms|s(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)|iega(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa))))|kniha\\s*Samuelova))|P(?:r(?:v(?:ni(?:\\s*S|\\.\\s*S)|a(?:\\s*(?:Samuelova|kn(?:jiga\\s*o\\s*Samuelu|iha(?:\\s*Samuelova|\\.\\s*Samuelova)))|\\.\\s*Samuelova)|y(?:\\s*(?:Samuelova|list(?:\\s*Samuelova|\\.\\s*Samuelova))|\\.\\s*Samuelova))|im(?:e(?:r(?:\\s*Samuel|\\.\\s*Samuel|o(?:\\s*Samuel|\\.\\s*Samuel))|ir[ao](?:\\s*Samuel|\\.\\s*Samuel))|[oa](?:\\s*Samuele|\\.\\s*Samuele))|emier(?:\\s*Samuel|\\.\\s*Samuel|e(?:\\s*Samuel|\\.\\s*Samuel|s(?:\\s*Samuel|\\.\\s*Samuel))|s(?:\\s*Samuel|\\.\\s*Samuel)))|ierwsz[aey](?:\\s*(?:Ks(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)|iega(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)))|Samuelowa)|\\.\\s*Samuelowa))|1(?:\\s*(?:Sam(?:u(?:'il|’il|[aei]l|wil|u(?:'eel|’eel))|yel|o(?:eil|uel|w(?:il|eyl))|w(?:e(?:il|li)|iil))|Reinos|samuwel|K(?:ingdoms|s(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)|iega(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa))))|k(?:\\s*Samuelova|\\.\\s*Samuelova|niha\\s*Samuelova))|\\.(?:\\s*(?:Sam(?:u(?:[aei]l|u(?:'eel|’eel))|yel|weli)|Reinos|K(?:ingdoms|s(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)|iega(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa))))|kniha\\s*Samuelova)|o(?:\\s*Samuel|\\.\\s*Samuel))|Sam(?:u(?:'il|’il|[ei]l|wil)|o(?:eil|uel|w(?:il|eyl))|w[ei]il)|[oa](?:\\s*Samuel|\\.\\s*Samuel)|e(?:\\s*Samuel|\\.\\s*Samuel|r(?:\\s*Samuel|\\.\\s*Samuel|e(?:\\s*Samuel|\\.\\s*Samuel)))|st(?:\\s*Samu[ae]l|\\.\\s*Samu[ae]l)|re\\.\\s*Samuel)|S(?:am(?:u(?:al[ls]|el(?:\\s*(?:I|elso\\s*konyve)|[ls]))|eela\\s*Maxaafaa\\s*Koiruwaa)|h(?:'mu(?:'el\\s*Alef\\s*\\(1\\s*Sa\\)|’el\\s*Alef\\s*\\(1\\s*Sa\\))|’mu(?:'el\\s*Alef\\s*\\(1\\s*Sa\\)|’el\\s*Alef\\s*\\(1\\s*Sa\\))|muel\\s*Alef))|Una(?:\\s*Samuel|\\.\\s*Samuel|ng(?:\\s*Samuel|\\.\\s*Samuel))|Yek(?:\\s*samuel|samuel)|E(?:lso(?:\\s*Samuel|\\.\\s*Samuel)|rste(?:\\s*Samuel|\\.\\s*Samuel|[nrs](?:\\s*Samuel|\\.\\s*Samuel)))|First(?:\\s*Samu[ae]l|\\.\\s*Samu[ae]l)|Avval(?:\\s*[Ss]am(?:u(?:'il|’il|[ei]l|wil)|o(?:eil|uel|w(?:il|eyl))|w[ei]il)|[Ss]am(?:u(?:'il|’il|[ei]l|wil)|o(?:eil|uel|w(?:il|eyl))|w[ei]il))|K(?:wanza(?:\\s*Samweli|\\.\\s*Samweli)|itab\\s*Semuel\\s*Yang\\s*Pertama)|samuelko\\s*pustak|Het\\s*(?:eerste\\s*boek\\s*Samuel|Eerste\\s*Boek\\s*van\\s*Samuel))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Sam"],
        testament: "o",
        prefix_group: 282
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Samuel\\s*2(?![\\s*]*[:.][\\s*]*\\d)|(?:I(?:I(?:\\s*Sm|\\.\\s*(?:S(?:am|ma)|de\\s*Samvel\\.))|kalawang(?:\\s*Samuel|\\.\\s*Samuel))|2(?:\\s*(?:Sam(?:u(?:'il|’il|[aei]l|wil|u(?:'eel|’eel))|yel|o(?:eil|uel|w(?:il|eyl))|w(?:e(?:il|li)|iil))|Reinos|samuwel|K(?:ingdoms|s(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)|iega(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa))))|k(?:\\s*Samuelova|\\.\\s*Samuelova|niha\\s*Samuelova))|\\.(?:\\s*(?:Sam(?:u(?:[aei]l|u(?:'eel|’eel))|yel|weli)|Reinos|K(?:ingdoms|s(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)|iega(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa))))|kniha\\s*Samuelova)|o(?:\\s*Samuel|\\.\\s*Samuel))|Sam(?:u(?:'il|’il|[ei]l|wil)|o(?:eil|uel|w(?:il|eyl))|w[ei]il)|[oa](?:\\s*Samuel|\\.\\s*Samuel)|e(?:\\s*Samuel|\\.\\s*Samuel|me(?:\\s*Samuel|\\.\\s*Samuel))|d(?:\\s*Samuel|\\.\\s*Samuel|e(?:\\s*Samuel|\\.\\s*Samuel))|nd(?:\\s*Samu[ae]l|\\.\\s*Samu[ae]l))|D(?:ru(?:h(?:a(?:\\s*(?:Sam|kniha(?:\\s*Samuelova|\\.\\s*Samuelova))|\\.\\s*(?:Sam|kniha\\s*Samuelova))|y(?:\\s*(?:Sam|list(?:\\s*Samuelova|\\.\\s*Samuelova)|kniha\\s*Samuelova)|\\.\\s*(?:Sam|kniha\\s*Samuelova)))|ga(?:\\s*(?:Ks(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)|iega(?:\\s*Samuel(?:a|owa)|\\.\\s*Samuel(?:a|owa)))|Samuelo[wv]a|knjiga\\s*o\\s*Samuelu)|\\.\\s*Samuelo[wv]a))|o(?:\\s*samuel|samuel|vom(?:\\s*[Ss]amuel|[Ss]amuel))|euxieme(?:\\s*Samuel|\\.\\s*Samuel|s(?:\\s*Samuel|\\.\\s*Samuel)))|And(?:re(?:\\s*Sam|\\.\\s*Samuel)|en(?:\\s*Samuel|\\.\\s*Samuel))|Pili\\.\\s*Sam|S(?:e(?:cond(?:\\s*Samu[ae]l|\\.\\s*Samu[ae]l|a(?:\\s*Samuele|\\.\\s*Samuele)|o\\.\\s*Samuele)|gund(?:a(?:\\s*Samuel|\\.\\s*Samuel)|o\\.\\s*Samuel))|am(?:uel\\s*masodik\\s*konyve|eela\\s*Maxaafaa\\s*Naa77anttuwaa))|Zweite(?:\\s*Samuel|\\.\\s*Samuel|[nrs](?:\\s*Samuel|\\.\\s*Samuel))|Tweede(?:\\s*Samuel|\\.\\s*Samuel)|Masodik(?:\\s*Samuel|\\.\\s*Samuel)|Het\\s*(?:tweede\\s*boek\\s*Samuel|Tweede\\s*Boek\\s*van\\s*Samuel))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Kgs"],
        testament: "o",
        prefix_group: 283
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:K(?:i(?:s|ngs)|o(?:en|n(?:g|i(?:ge|ngen)|ungaboken))|r(?:ol|al(?:ov|jevima))|siegi(?:\\s*Krolow|\\.\\s*Krolow))|R(?:e(?:[seyg]|is)|y[se]|aja)|Pa(?:ra\\s*Raja|dishahan)|Bren(?:inoedd|hinoedd)|Imparatilor)|\\.\\s*(?:K(?:i(?:s|ngs)|o(?:en|n(?:g|i(?:ge|ngen)|ungaboken))|r(?:al(?:ov|jevima)|olewska)|siegi(?:\\s*Krolow|\\.\\s*Krolow)|njiga\\s*o\\s*carevima)|Re(?:g|is|yes)|Para\\s*Raja)|st(?:\\s*K(?:gs|i[nsg]|n[gs])|\\.\\s*K(?:gs|i[nsg]|n[gs]))|re(?:\\s*Rois|\\.\\s*Rois)|e(?:\\s*Koningen|\\.\\s*Koningen)|Padishahan)|I(?:\\s*(?:K(?:i(?:s|gs|n[gs]|ralyok)|ngs|r(?:al(?:ov|jevima)|olewska)|oningen|siegi(?:\\s*Krolow|\\.\\s*Krolow))|Re(?:g|is|yes)|Para\\s*Raja|Bren(?:inoedd|hinoedd))|\\.\\s*(?:K(?:i(?:s|ngs)|r(?:al(?:ov|jevima)|olewska)|oningen|siegi(?:\\s*Krolow|\\.\\s*Krolow))|Re(?:g|is|yes)|Para\\s*Raja)|II(?:\\s*Mga\\s*Hari|\\.\\s*Mga\\s*Hari))|F(?:irst(?:\\s*K(?:gs|i[nsg]|n[gs])|\\.\\s*K(?:gs|i[nsg]|n[gs]))|yrri\\s*[Kk]onungabok)|3(?:\\s*Regnorum|\\.\\s*Regnorum)|P(?:r(?:v(?:a(?:\\s*(?:Kral(?:ov|jevima)|kn(?:iha(?:\\s*Kralov|\\.\\s*Kralov)|jiga\\s*o\\s*Kraljevima))|\\.\\s*Kral(?:ov|jevima))|y(?:\\s*(?:Kralov|list(?:\\s*Kralov|\\.\\s*Kralov))|\\.\\s*Kralov))|emieres(?:\\s*Rois|\\.\\s*Rois)|imo\\s*libro\\s*dei\\s*Re)|ierwsz(?:[ae]\\s*K(?:s(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)|ieg(?:a(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska))|i(?:\\s*Krolow|\\.\\s*Krolow)))|rolewska)|y\\s*Ksiegi(?:\\s*Krolow|\\.\\s*Krolow)))|M(?:'lakhim\\s*Alef\\s*\\(1\\s*Ki\\)|’lakhim\\s*Alef\\s*\\(1\\s*Ki\\)|elachim\\s*Alef)|Yek(?:\\s*padishahan|padishahan)|Eerste(?:\\s*Koningen|\\.\\s*Koningen)|Avval(?:\\s*[Pp]adishahan|[Pp]adishahan)|Boqorradii\\s*Kowaad|Trzeci(?:\\s*Ks(?:\\s*Krolewska|\\.\\s*Krolewska|iega(?:\\s*Krolewska|\\.\\s*Krolewska))|a\\s*Ks(?:\\s*Krolewska|\\.\\s*Krolewska|iega(?:\\s*Krolewska|\\.\\s*Krolewska)))|Kitab\\s*Raja-Raja\\s*Yang\\s*Pertama))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Kgs"],
        testament: "o",
        prefix_group: 284
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:K(?:i(?:s|ngs)|o(?:en|n(?:g|i(?:ge|ngen)|ungaboken))|r(?:ol|al(?:ov|jevima))|siegi(?:\\s*Krolow|\\.\\s*Krolow))|R(?:e(?:[seyg]|is)|y[se]|aja)|Pa(?:ra\\s*Raja|dishahan)|Bren(?:inoedd|hinoedd)|Imparatilor)|\\.\\s*(?:K(?:i(?:s|ngs)|o(?:en|n(?:g|i(?:ge|ngen)|ungaboken))|r(?:al(?:ov|jevima)|olewska)|siegi(?:\\s*Krolow|\\.\\s*Krolow)|njiga\\s*o\\s*carevima)|Re(?:g|is|yes)|Para\\s*Raja)|nd(?:\\s*K(?:i(?:s|gs|n[gs])|ngs)|\\.\\s*K(?:i(?:s|gs|n[gs])|ngs))|e(?:\\s*Koningen|\\.\\s*Koningen)|Padishahan)|I(?:I(?:\\s*(?:R(?:e|ois)|K(?:gs|i[ngr]|n[gs]|on|ral|s(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)|iega(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)))|uninkaiden\\s*kirja)|Fal|Cariv|Wafalme|Imparati|a\\s*Imparatilor|kniha\\s*kralovska)|\\.\\s*(?:R(?:e|ois)|K(?:gs|on|ngs|i(?:gs|n[gs]|ralyok)|ral|s(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)|iega(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)))|uninkaiden\\s*kirja)|Fal|Cariv|Wafalme|Imparati|Bren(?:inoedd|hinoedd)|de\\s*los\\s*Reyes\\.|kniha\\s*kralovska))|V(?:\\s*Regnorum|\\.\\s*Regnorum)|kalawang(?:\\s*(?:Hari|Mga\\s*Hari)|\\.\\s*(?:Hari|Mga\\s*Hari)))|D(?:ru(?:h(?:a(?:\\s*(?:Kr|kniha(?:\\s*Kralov|\\.\\s*Kralov))|\\.\\s*(?:Kr|kniha\\s*kralovska))|y(?:\\s*(?:Kr|kniha\\s*kralovska)|\\.\\s*(?:Kr|kniha\\s*kralovska)))|g(?:i\\s*Ks(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)|iega(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)))|a\\s*Ksiegi(?:\\s*Krolow|\\.\\s*Krolow)))|o(?:\\s*padishahan|padishahan|vom(?:\\s*[Pp]adishahan|[Pp]adishahan)))|Regum\\s*I[IV]|Pili(?:\\s*(?:Fal|Wafalme)|\\.\\s*(?:Fal|Wafalme))|Second(?:\\s*K(?:gs|i[nsg]|n[gs])|\\.\\s*K(?:gs|i[nsg]|n[gs])|o\\s*libro\\s*dei\\s*Re)|4(?:\\s*Regnorum|\\.\\s*Regnorum)|Wafalme\\s*II|Mela[ck]him\\s*II|Andre(?:\\s*Kongebok|\\.\\s*Kongebok)|Fourth(?:\\s*Kingdoms|\\.\\s*Kingdoms)|Tweede(?:\\s*Koningen|\\.\\s*Koningen)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezra"],
        testament: "o",
        prefix_group: 285
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:z(?:ra|dr|sd)|s(?:dra|ra(?:[ns]|bok)))|Iz(?:ra|ira)|Cesraa|Knjiga\\s*Ezrina))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ps"],
        testament: "oa",
        testament_books: { Ps: "oa" },
        prefix_group: 286
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:l(?:a(?:m|as|s[ms])|ms|s(?:am|[ms]s))|s(?:l(?:m|a(?:m|lm))|a(?:l(?:[ams]|lm|taren)|m(?:[lms]|as)|ume|alms)|m(?:al|ls))|aslm)|Sa(?:lm(?:[soie]|a(?:u|rnir)|ur)|buurrad(?:a|ii))|Z(?:a(?:lmy|bur)|soltar)|M(?:az(?:\\s*mo(?:r|or)|m(?:u(?:'r|’r|r|[hou]r)|o(?:r|or|ure))|am(?:o(?:re|orah)|ur(?:e|ah)|ir[ae]h))|ez(?:amireh|moorah)|izam(?:ireh|oorah))|zaboor|K(?:\\s*zalmov|\\.\\s*zalmov|niha(?:\\s*zalm(?:u|ov)|\\.\\s*zalmov))|Liv\\s*Som\\s*yo))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Prov"],
        testament: "o",
        prefix_group: 287
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:r(?:o(?:v|b(?:erb(?:s|ios)|verb(?:s|ios)))|v(?:b|erb)|zy|everb|i(?:slovi|ce\\s*Solomonove))|ildele\\s*lui\\s*Solomon)|Ordsp|M(?:i(?:shle|thali)|ga\\s*Panultihon)|Izreke|A(?:\\s*peldabeszedek\\s*konyve|m(?:\\s*(?:sale|thal[es])|thal(?:-ha|[esl]|a(?:-haa|h))))|S(?:pr(?:u(?:che|eche)|euken|ichwo(?:rter|erter))|urat\\s*Amsal\\s*Sulaiman|ananlaskujen\\s*kirja)|L(?:iv\\s*Pwoveb\\s*yo|eemiso\\s*Maxaafaa)|hitopadesko\\s*pustak))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezek"],
        testament: "o",
        prefix_group: 288
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:z(?:e(?:[kqc]|[ei](?:k(?:el|iel)|qu(?:el|iel)))|iikiel)|xiikiel|sekiels\\s*bok)|H(?:esekiel|iz(?:kiya(?:l|[ei]l)|q(?:eya(?:l|[ei]l)|iy(?:'a(?:l|al)|’a(?:l|al)|a(?:'l|’l|l|[aei]l|h(?:l|al))|el)|qeela)))|Ye(?:chez(?:k(?:'el\\s*\\(Ezk\\)|’el\\s*\\(Ezk\\)|el)|qel)|hezkiel)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zeph"],
        testament: "o",
        prefix_group: 289
      }, `(?:^|(?<=[^\\p{L}]))((?:Z(?:e(?:p(?:h|anias)|f(?:-nia|an(?:i(?:a|yah)|[jy]a|aya)|en(?:ya|iya)|inya))|a(?:faniah|phaniah)|of(?:eniyah|onias\\s*profeta\\s*konyve))|S(?:o(?:fon(?:i|jas|aasa)|phonias)|ef(?:an(?:ias|ja(?:n|s\\s*bok))|faneia)|zofonias)|T(?:sephaniah|z(?:'fanyah\\s*\\(Zep\\)|’fanyah\\s*\\(Zep\\)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zech"],
        testament: "o",
        prefix_group: 290
      }, `(?:^|(?<=[^\\p{L}]))((?:Z(?:'kharyah\\s*\\(Zec\\)|’kharyah\\s*\\(Zec\\)|a(?:c(?:[hc]|ar)|k(?:k|ar(?:i|a(?:ya|iya))|hari(?:a|ya))|hari[ja])|e(?:ch|k(?:ari(?:a|ya)|hariah)))|Sakar(?:ja(?:n|s\\s*bok|boken)|ias)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Luke"],
        testament: "n",
        prefix_group: 291
      }, `(?:^|(?<=[^\\p{L}]))((?:L(?:u(?:k[eai]|[cq]a|uk(?:[ao]s|kaan))|ooqaat)|S(?:\\.\\s*Luc|t(?:\\s*Luk|\\.\\s*Luk)|aint(?:\\s*Luk|\\.\\s*Luk))|Gospel\\s*(?:of(?:\\s*(?:Luk|S(?:t(?:\\s*L[ku]|\\.\\s*L[ku])|aint(?:\\s*L[ku]|\\.\\s*L[ku])))|\\.\\s*Luk)|according\\s*to(?:\\s*(?:Luk|S(?:t(?:\\s*L[ku]|\\.\\s*L[ku])|aint(?:\\s*L[ku]|\\.\\s*L[ku])))|\\.\\s*Luk))|The\\s*Gospel\\s*(?:of(?:\\s*L[ku]|\\.\\s*L[ku])|according\\s*to(?:\\s*L[ku]|\\.\\s*L[ku]))|Jevanhelije\\s*vid\\s*Luky|El\\s*Evangelio\\.\\s*segvn\\s*S\\.\\s*Lvcas\\.))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rom"],
        testament: "n",
        prefix_group: 292
      }, `(?:^|(?<=[^\\p{L}]))((?:R(?:mns|o(?:m(?:[sa]|e(?:[rn]|inen)|i(?:[au]n|yon)|yan)|om(?:[ae]|i(?:[au]n|yan))|emer)|umi(?:[au]n|yan)|zymian)|Warumi|rom(?:karams|iharulai)|List\\s*Riman[uo]m|Kehillah\\s*in\\s*Rome|Poslanica\\s*Rimljanima|Bref\\s*Pals\\s*til\\s*Romverja))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phil"],
        testament: "n",
        prefix_group: 293
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:h(?:l(?:p|ip)|il(?:[ip]|l(?:i|p(?:ans|i(?:an|ens)|pian)|l(?:ip(?:i(?:an|ians)|pians)|p(?:ians|pians)))))|iliphphisiyuusa)|Fili(?:p|boy)|Taga(?:\\s*Pilipos|-\\s*Pilipos)|Sulat\\s*sa\\s*mga\\s*Pilip(?:yano|ense)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phlm"],
        testament: "n",
        prefix_group: 294
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:h(?:l(?:m|[ei]mon)|il(?:e|m(?:un|oun)))|il(?:m|emon))|F(?:lmn|il(?:m|[ei]m))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Heb"],
        testament: "n",
        prefix_group: 295
      }, `(?:^|(?<=[^\\p{L}]))((?:H(?:e(?:b(?:r|wres|er(?:\\s*level|[eo]s)|or[eo]s)|prealais(?:ille|kirje))|brew(?:s|ws))|Ibr[na]|ebri|E(?:br(?:e|a(?:n|an|ieit))|pireyarukku)|Zsidokhoz|L(?:ist\\s*(?:Zidum|do\\s*Zydow)|evel\\s*a\\s*Heberekhez)|ibri\\s*lokams|hibruharuko\\s*nimti|Poslannja\\s*do\\s*jevreiv))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sir"],
        testament: "a",
        prefix_group: 296
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:kl(?:i|e(?:zjastyk|s[iy]astik(?:o|us)))|cclus)|S(?:ira[ck]|yra(?:k|cha))|Ben\\s*Sira|Yoshua\\s*bin\\s*Sira|K(?:\\s*Ekleziastikus|\\.\\s*Ekleziastikus|n(?:jiga\\s*Sirahova|iha(?:\\s*Ekleziastikus|\\.\\s*Ekleziastikus)))|Je(?:sus\\s*Siirakin\\s*kirja|esus\\s*Siirakin\\s*kirja)|Cartea\\s*intelepciunii\\s*lui\\s*Isus,\\s*fiul\\s*lui\\s*Sirah))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Josh"],
        testament: "o",
        prefix_group: 297
      }, `(?:^|(?<=[^\\p{L}]))((?:Jo(?:z(?:s|u(?:[ea]|ova)|ye)|s(?:hua|ua(?:h|bok)|va(?:s|bog))|osua)|Giosue|Iosua(?:\\s*Navi|h)|Yoshuah|Liber\\s*Iosue|yahosuko\\s*pustak|Knjiga\\s*Isusa\\s*Navina))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Esd"],
        testament: "a",
        prefix_group: 298
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*E(?:zd|s(?:dr|ra))|\\.\\s*E(?:zd|s(?:dr|ra))|st(?:\\s*Esdr|\\.\\s*Esdr))|I(?:\\s*E(?:zd|s(?:dr|ra))|\\.\\s*E(?:zd|s(?:dr|ra)))|3(?:\\s*Esra|\\.\\s*Esra|e(?:\\s*Esra|\\.\\s*Esra))|E(?:lso(?:\\s*Ezd|\\.\\s*Ezd)|rste(?:\\s*Esra|\\.\\s*Esra|[nrs](?:\\s*Esra|\\.\\s*Esra))|nsimmainen(?:\\s*Esra|\\.\\s*Esra))|F(?:irst(?:\\s*Esdr|\\.\\s*Esdr)|orsta(?:\\s*Esra|\\.\\s*Esra))|Tredje(?:\\s*Esra|\\.\\s*Esra)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Esd"],
        testament: "a",
        prefix_group: 299
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*E(?:zd|s(?:dr|ra))|\\.\\s*E(?:zd|s(?:dr|ra))|nd(?:\\s*Esdr|\\.\\s*Esdr))|II(?:\\s*Esd|\\.\\s*Esd)|4(?:\\s*Esra|\\.\\s*Esra)|Andr[ae](?:\\s*Esra|\\.\\s*Esra)|Second(?:\\s*Esdr|\\.\\s*Esdr)|Zweite(?:\\s*Esra|\\.\\s*Esra|[nrs](?:\\s*Esra|\\.\\s*Esra))|Masodik(?:\\s*Ezd|\\.\\s*Ezd)|Fj[ae]rde(?:\\s*Esra|\\.\\s*Esra)|Toinen(?:\\s*Esra|\\.\\s*Esra)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eccl"],
        testament: "o",
        prefix_group: 300
      }, `(?:^|(?<=[^\\p{L}]))((?:Pr(?:op|e(?:di(?:ger|k(?:er|a(?:tor|r(?:en|inn|boken)|ntens\\s*bok)|uesi))|geth(?:-wr|wr)))|E(?:c(?:l(?:e(?:s|ziast)|is[iy]astes)|cles)|kle(?:z(?:yas|iastes)|s[iy]astes)|ranchchaa\\s*Maxaafaa)|K(?:\\s*kazatelova|\\.\\s*kazatelova|a(?:alam|znodziei)|ohelet(?:\\s*(?:\\(Ecc\\)|—\\s*Kazatel)|h)|s(?:\\s*(?:Koheleta|Eklezjastesa)|\\.\\s*(?:Koheleta|Eklezjastesa)|ieg[ai](?:\\s*(?:Koheleta|Eklezjastesa)|\\.\\s*(?:Koheleta|Eklezjastesa)))|itab\\s*Alkhatib|niha(?:\\s*kazatelova|\\.\\s*kazatelova))|J(?:am(?:\\s*aeh|'a[ht]|’a[ht]|3ah|a(?:'a[ht]|’a[ht]|ah))|uru\\s*Kotbah)|Qoheleth|Saarnaaja|upadesakko|Mangangaral|Li(?:ber\\s*Qoelet|v\\s*Filozof\\s*la)|Forkynnerens\\s*bok))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Acts"],
        testament: "n",
        prefix_group: 301
      }, "(?:^|(?<=[^\\p{L}]))((?:\\(Acts\\)\\s*The\\s*Good\\s*Story\\s*Continues|K(?:is(?:\\s*Para\\s*Rasul|R)|arhay(?:\\s*(?:R(?:usulha|asulan(?:-haa|ha))|e\\s*R[au]sulan)|e\\s*R[au]sulan))|A(?:'mal(?:-e-Rusul|e)|’mal(?:-e-Rusul|e)|ct(?:s(?:\\s*of\\s*(?:the\\s*Apostles|Emissaries\\s*of\\s*Yeshua\\s*\\(Act\\))|s)|au|es\\s*des\\s*Apotres|us\\s*Apostolorum|os\\s*de\\s*los\\s*Apostoles\\.)|ma(?:l(?:-e-Rusul|[ei])|al\\s*e\\s*Rusul(?:an|een))|z\\s*ApCsel|ng\\s*Mga\\s*Gawa|ksyon\\s*apot\\s*yo|post(?:lenes\\s*Gerninger|olok\\s*cselekedetei))|Fa(?:pte|tti\\s*degli\\s*Apostoli|limaha\\s*Rasuullada)|H(?:echos|andelingen\\s*(?:der\\s*apostelen|van\\s*de\\s*apostelen))|T(?:ravay|he\\s*Acts)|M(?:a(?:`asei\\s*\\(Acts\\)|tendo)|ga\\s*Gawa(?:\\s*ng\\s*mga\\s*A(?:lagad|postol)|in))|D(?:zieje\\s*Apost|jela\\s*apostolska|ijannja\\s*svjatyh\\s*apostoliv)|Veprat\\s*e\\s*[Aa]postujve|Lelakone\\s*Para\\s*Rasul|presitamcim\\s*krtyem|G(?:evurot\\s*Meyruach\\s*Hakodesh|weithredoedd\\s*yr\\s*Apostolion)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/\"’'\\*=~\\-–—])|$)", "giu"),
      lazyBook({
        osis: ["Lam"],
        testament: "o",
        prefix_group: 302
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:rmZ|ikhah\\s*\\(Lam\\))|S(?:iral|oug(?:-na(?:meh(?:-(?:y|ha)|a)|ameha)|naameh(?:-(?:y|ha)|a)))|Galar|K(?:la(?:g(?:e(?:s|lieder)|ovisorna)|agliederen)|s(?:\\s*Lamentacji|\\.\\s*Lamentacji|ieg[ai](?:\\s*Lamentacji|\\.\\s*Lamentacji)))|Ratapan|M(?:a(?:rath(?:'iya|’iya|i(?:'(?:i|ya)|’(?:i|ya)|\\s*Irm(?:'ya|’ya|i(?:a|ya)|e[iy]a)|[aey]))|ombolezo\\s*ya\\s*Yeremia)|ga\\s*(?:Pa(?:naghoy|gbangotan)|Lamentasyon))|P(?:langeri|ulampal)|Zalospevy|Lam(?:enta(?:c(?:je|oes|i(?:je|one))|ti(?:on|uni)|zioni)|inta(?:tion|cione)|antasyon)|Baroorashadii|yarmiyako\\s*vilap|Chante\\s*pou\\s*plenn\\s*So\\s*lavil\\s*Jerizalem))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jonah"],
        testament: "o",
        prefix_group: 303
      }, `(?:^|(?<=[^\\p{L}]))((?:Y(?:o(?:n(?:a(?:h|s(?:-[iy]|s|ah))|us[is])|on(?:a(?:s|asa)|[eiu]s|oss)|un(?:isi|asse))|unisi)|Jo(?:n(?:a(?:\\s*bok|[hsi])|iss)|ona[sn]|unisse)|Ionas\\.|Knjiga\\s*proroka\\s*Jone|Proroctwo\\s*Ionaszowe))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Titus"],
        testament: "n",
        prefix_group: 304
      }, `(?:^|(?<=[^\\p{L}]))((?:Tit(?:o(?:s|vi|os)|u(?:[sm]|kselle)|it)|Ka(?:y\\s*Tito|ng\\s*Tito)|tita(?:la\\s*patra|slai\\s*patra)|L(?:ist\\s*do\\s*Tytusa|ettera\\s*a\\s*Tito)|Barua\\s*kwa\\s*Tito|S\\.\\s*Pavlo\\s*a\\s*Tito\\.|Poslanica\\s*Titu|Waraka\\s*kwa\\s*Tito|Epistol[ae]\\s*di\\s*S\\.\\s*Paolo\\s*a\\s*Tito))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Exod"],
        testament: "o",
        prefix_group: 305
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:E(?:xod(?:[eso]|is|u[sl])|gzodus)|2(?:\\s*Mo(?:se|jz|zes|oseksen)|\\.\\s*Mo(?:zes|sebo[kg]|jz(?:isova|eszowa)|oseksen\\s*kirja)|e(?:\\s*Mozes|\\.\\s*Mozes))|I(?:I(?:\\s*(?:Mo(?:jz|sebok|oseksen)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzesz(?:a|owa)|\\.\\s*Mojzeszowa))|kniha\\s*Mojzisova)|\\.\\s*(?:Mo(?:jz|sebok|oseksen)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|kniha\\s*Mojzisova))|zlazak|esirea)|K(?:horoj[ey]|njiga\\s*Izlaska|itab\\s*Keluaran)|Dru(?:g(?:i(?:\\s*(?:Mojz|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|\\.\\s*Mojz)|a(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|h(?:a(?:\\s*kniha(?:\\s*Mojzisova|\\.\\s*Mojzisova)|\\.\\s*kniha\\s*Mojzisova)|y(?:\\s*kniha\\s*Mojzisova|\\.\\s*kniha\\s*Mojzisova)))|Zweiter\\s*Mose|T(?:weede(?:\\s*Mozes|\\.\\s*Mozes)|oinen(?:\\s*Mooseksen\\s*kirja|\\.\\s*Mooseksen\\s*kirja))|M(?:asodik(?:\\s*Mozes|\\.\\s*Mozes)|ozes\\s*masodik\\s*konyve)|Andre(?:\\s*Mosebok|\\.\\s*Mosebok)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rev"],
        testament: "n",
        prefix_group: 306
      }, `(?:^|(?<=[^\\p{L}]))((?:Rev(?:el|lation|[ao]lation)|Z(?:bulesa|j(?:avenie|eveni\\s*svateho\\s*Jana))|Ilmestys|A(?:p(?:o(?:cal(?:yps|i(?:ps(?:[ea]|is|ul)|sse))|kal[yi]ps)|enbaring(?:en|sboken))|abenbaringen)|Gipadayag|Maka(?:ashf[aei]|shef[aeiy])|m(?:aka(?:ashfa|sh(?:ef[aeio]|fe(?:[ai]|ha)))|ukashefiah)|Datguddiad|K(?:itab\\s*Wahyu|niha\\s*Zjeveni)|O(?:p(?:enbaring(?:\\s*van\\s*Johannes|en)|inberun(?:\\s*Johannesar|arbok\\s*Johannesar))|bjawienie\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana))|tkrivenje\\s*Ivanovo)|J(?:anos\\s*jelenesei|elenesek\\s*konyve|ohannes(?:'\\s*(?:Abenbaring|apenbaring)|’\\s*(?:Abenbaring|apenbaring)|\\s*Uppenbarelse))|Ufunu(?:a\\s*wa\\s*Yohana|o\\s*wa\\s*Yohan[ae])|El\\s*Apocaly\\.\\s*de\\s*S\\.\\s*Ioan\\.))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["PrMan"],
        testament: "a",
        prefix_group: 307
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:r(?:\\s*(?:Man|of\\s*Manasseh)|\\.\\s*Manasse|Man|ayer(?:\\s*(?:Manasseh|of\\s*Manasse[sh])|s\\s*(?:Manasseh|of\\s*Manasseh))|e(?:ce\\s*de\\s*Manasses|ghiera\\s*di\\s*Manasse)|iere\\s*de\\s*Manasse)|analangin\\s*ni\\s*Manases)|M(?:anas(?:se(?:\\s*(?:bon|imadsaga)|s(?:\\s*bon|’\\s*bon)|n\\s*rukou(?:s|ksen))|esova\\s*modlitba)|odlit(?:bu\\s*Manasse|wa\\s*Manassesa))|D(?:oa\\s*Manasye|a(?:sal\\s*ni\\s*Manases|langin\\s*ni\\s*Manases))|G(?:ebet\\s*(?:Manasse|des\\s*Manasse)|weddi\\s*Manasse)|Ora(?:cion\\s*de\\s*Manases|zione\\s*di\\s*Manasse)|Rugaciunea\\s*(?:lui\\s*Manase|regelui\\s*Manase)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Chr"],
        testament: "o",
        prefix_group: 308
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:C(?:ron|h(?:ron|oron[io]cle)|oron[io]cle)|Kron|Istwa|Letopisu|itihasko|e(?:\\s*Kronika|\\.\\s*Kronika)|Aikakirja|Mga\\s*Cronicas|Paralipomen[oa]|k(?:\\s*Paralipomenon|\\.\\s*Paralipomenon))|\\.\\s*(?:Kron|C(?:h(?:ron|oron[io]cle)|ron(?:i(?:c[ali]|ka)|ocle|ache)|oron[io]cle)|Letopisu|itihasko|Paralipomen[oa])|st(?:\\s*(?:C(?:h(?:ron|oron[io]cle)|ron[io]cle|oron[io]cle)|Paralipomenon)|\\.\\s*(?:C(?:h(?:ron|oron[io]cle)|ron[io]cle|oron[io]cle)|Paralipomenon))|e(?:\\s*Kronieken|\\.\\s*Kronieken)|re(?:\\s*Chroniques|\\.\\s*Chroniques))|I(?:\\s*(?:Kron|C(?:h(?:ron|oron[io]cle)|ron(?:ic(?:[ali]|he)|ocle|ache)|oron[io]cle)|Istwa|Letopisu|Paralipomen[oa])|\\.\\s*(?:Kron|C(?:h(?:ron|oron[io]cle)|ron(?:ic[ali]|ocle|ache)|oron[io]cle)|Letopisu|Paralipomen[oa]))|C(?:ron[io]cles|h(?:ron[io]cles|oron[io]cles)|oron[io]cles)|K(?:wanza\\s*Nya|itab\\s*Tawarikh\\s*Yang\\s*Pertama)|First(?:\\s*(?:C(?:h(?:ron|oron[io]cle)|ron[io]cle|oron[io]cle)|Paralipomenon)|\\.\\s*(?:C(?:h(?:ron|oron[io]cle)|ron[io]cle|oron[io]cle)|Paralipomenon))|Ljetopisi\\s*1|P(?:r(?:v(?:a(?:\\s*(?:Kroni(?:k|cka)|kniha(?:\\s*(?:Kroni(?:k|cka)|Paralipomenon)|\\.\\s*(?:Kroni(?:k|cka)|Paralipomenon))|Paralipomenon)|\\.\\s*(?:Kroni(?:k|cka)|Paralipomenon))|y(?:\\s*(?:Kroni(?:k|cka)|list(?:\\s*(?:Kroni(?:k|cka)|Paralipomenon)|\\.\\s*(?:Kroni(?:k|cka)|Paralipomenon))|Paralipomenon)|\\.\\s*(?:Kroni(?:k|cka)|Paralipomenon)))|emieres(?:\\s*Chroniques|\\.\\s*Chroniques)|imo\\s*libro\\s*delle\\s*Cronache)|ierwsz[ae]\\s*K(?:ronik|s(?:\\s*Kronik|\\.\\s*Kronik|iega(?:\\s*Kronik|\\.\\s*Kronik)))|aralipomenon\\s*I)|E(?:lso(?:\\s*Kronika|\\.\\s*Kronika)|erste(?:\\s*Kronieken|\\.\\s*Kronieken))|Una(?:\\s*Chronicle|\\.\\s*Chronicle|ng(?:\\s*Chronicle|\\.\\s*Chronicle))|Divre(?:y\\s*Hayamim\\s*Alef|i-HamYamim\\s*Alef\\s*\\(1\\s*Ch\\))|Taariikhdii\\s*Kowaad))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Chr"],
        testament: "o",
        prefix_group: 309
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:C(?:ron|h(?:ron|oron[io]cle)|oron[io]cle)|Kron|Istwa|Letopisu|itihasko|e(?:\\s*Kronika|\\.\\s*Kronika)|Aikakirja|Mga\\s*Cronicas|Paralipomen[oa]|k(?:\\s*Paralipomenon|\\.\\s*Paralipomenon))|\\.\\s*(?:Kron|C(?:h(?:ron|oron[io]cle)|ron(?:i(?:c[ali]|ka)|ocle|ache)|oron[io]cle)|Letopisu|itihasko|Paralipomen[oa])|nd(?:\\s*(?:C(?:h(?:ron|oron[io]cle)|ron[io]cle|oron[io]cle)|Paralipomenon)|\\.\\s*(?:C(?:h(?:ron|oron[io]cle)|ron[io]cle|oron[io]cle)|Paralipomenon))|e(?:\\s*Kronieken|\\.\\s*Kronieken))|I(?:I(?:\\s*(?:K(?:ro|s(?:\\s*Kronik|\\.\\s*Kronik|iega(?:\\s*Kronik|\\.\\s*Kronik))|wonik\\s*Yo)|Par|C(?:hr[no]|ron)|Hroniky|Mga\\s*(?:Cronica|Kronika)|kniha\\s*kronik|Taariikhdii)|\\.\\s*(?:K(?:ro|s(?:\\s*Kronik|\\.\\s*Kronik|iega(?:\\s*Kronik|\\.\\s*Kronik)))|Par|C(?:hr[no]|ron)|Istwa|Hroniky|Mga\\s*(?:Cronica|Kronika)|kniha\\s*kronik|Taariikhdii|de\\s*las\\s*Chronicas\\.))|kalawang(?:\\s*(?:C(?:ronica|hronicle)|Kronik(?:a|el)|Mga\\s*(?:Cronica|Kronika)|Paralipomeno)|\\.\\s*(?:C(?:ronica|hronicle)|Kronik(?:a|el)|Mga\\s*(?:Cronica|Kronika)|Paralipomeno)))|D(?:ru(?:h(?:a(?:\\s*(?:Pa|Letopisu|kniha(?:\\s*(?:kronik|Kroni(?:k|cka)|Paralipomenon)|\\.\\s*(?:Kroni(?:k|cka)|Paralipomenon)))|\\.\\s*(?:Pa|Letopisu|kniha\\s*kronik))|y(?:\\s*(?:Pa|Letopisu|kniha\\s*kronik|list(?:\\s*Paralipomenon|\\.\\s*Paralipomenon))|\\.\\s*(?:Pa|Letopisu|kniha\\s*kronik)))|gi\\s*Ks(?:\\s*Kronik|\\.\\s*Kronik|iega(?:\\s*Kronik|\\.\\s*Kronik)))|ivrei\\s*Hayamim\\s*II)|Kronikak\\s*II|Ljetopisi\\s*2|Second(?:\\s*(?:C(?:h(?:ron|oron[io]cle)|ron[io]cle|oron[io]cle)|Paralipomenon)|\\.\\s*(?:C(?:h(?:ron|oron[io]cle)|ron[io]cle|oron[io]cle)|Paralipomenon)|o\\s*libro\\s*delle\\s*Cronache)|Masodik(?:\\s*Kronika|\\.\\s*Kronika)|Tweede(?:\\s*Kronieken|\\.\\s*Kronieken)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["GkEsth"],
        testament: "a",
        prefix_group: 310
      }, `(?:^|(?<=[^\\p{L}]))((?:G(?:r(?:\\s*Est|Est|eek\\s*Esth)|k(?:\\s*Esth|Esth))|Est(?:\\s*(?:[Gg]r|Yunani)|h\\s*[Gg]r|e\\s*\\(Grek\\))|Kr\\s*Est))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Esth"],
        testament: "o",
        prefix_group: 311
      }, `(?:^|(?<=[^\\p{L}]))((?:Es(?:t(?:e(?:r|[he]r)|h(?:r|er)|ar)|zter\\s*konyve)|ester|Liv\\s*Este\\s*a))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["PrAzar"],
        testament: "a",
        prefix_group: 312
      }, `(?:^|(?<=[^\\p{L}]))((?:Pr(?:\\s*(?:Azar|of\\s*Azaria)|Az(?:r|ar)|ayer(?:\\s*of\\s*Azaria|s\\s*of\\s*Azaria)|eghiera\\s*di\\s*Azaria)|Azaria[hs]|D(?:oa\\s*Azarya|as\\s*Gebet\\s*(?:Asarjas|des\\s*Asarja))|Oratio\\s*Azariae|Rugaciunea\\s*lui\\s*Azaria))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Song"],
        testament: "o",
        prefix_group: 313
      }, `(?:^|(?<=[^\\p{L}]))((?:S(?:ong(?:\\s*of\\s*S(?:o(?:ng|lom[ao]n)|alom[ao]n)|s)|alamon\\s*eneke|hir-HaShirim\\s*\\(Sng\\))|Pi(?:s(?:en|nja\\s*nad\\s*pisnjamy)|es(?:en\\s*(?:piesni|Salamunova)|n\\s*Salomona))|C(?:an(?:t(?:are(?:s|a\\s*(?:lui\\s*Solomon|[cC]antarilor))|i(?:c(?:o(?:\\s*de(?:\\s*Salomao|'\\s*Cantici|’\\s*Cantici|i\\s*[Cc]antici)|s)|um\\s*[cC]anticorum)|ques))|iad(?:\\s*Solomon|au\\s*Salomon))|hante\\s*Salomon)|Ho(?:oglied|he(?:slied\\s*Salomo(?:s|nis)|lied\\s*Salomonis))|Velpiesen|Reshthageet|A(?:wit\\s*ni\\s*Solomon|ng\\s*Awit\\s*ng\\s*mga\\s*Awit)|G(?:haz(?:l(?:\\s*Ghazal(?:_haa|haa)|_Ghazalhaa|Ghazalhaa)|al(?:\\s*Ghazal(?:_haa|-Ha-Haa|haa)|_Ghazalhaa|Ghazal[Hh]aa))|abaygii\\s*Sulaymaan)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hos"],
        testament: "o",
        prefix_group: 314
      }, `(?:^|(?<=[^\\p{L}]))((?:H(?:o(?:s(?:e(?:a|ia|e-ya)|h(?:[aeuo]|i(?:a|yah))|iyah)|os(?:h|e(?:a|7a))|zi(?:a(?:-y|’y|[ah])|yah))|ush(?:a(?:-i-ya|eh)|eah|i(?:a-y|yah)))|Ozeas|h(?:os(?:ey|h(?:'a|’a))|uzaiy)|Liv\\s*Oze\\s*a|Knjiga\\s*proroka\\s*Osije))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mic"],
        testament: "o",
        prefix_group: 315
      }, `(?:^|(?<=[^\\p{L}]))((?:Mi(?:c(?:h(?:[ae]|oh)|a[hs])|k(?:a(?:[hs]|ah)|eas|hah|i(?:eas|yaasa))|ika)|K(?:itab\\s*Nabi\\s*Mikha|njiga\\s*proroka\\s*Miheja)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Nah"],
        testament: "o",
        prefix_group: 316
      }, `(?:^|(?<=[^\\p{L}]))((?:Na(?:h(?:u(?:m|um)|o(?:m|[uo]m))|chum\\s*\\(Nam\\))|nahum|Liv\\s*Nawoum\\s*lan|Knjiga\\s*proroka\\s*Nauma))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mark"],
        testament: "n",
        prefix_group: 317
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(Mark\\)\\s*War\\s*Club\\s*Tells\\s*the\\s*Good\\s*Story|S(?:\\.\\s*Mar[kc]|t(?:\\s*M(?:rk|ark)|\\.\\s*M(?:rk|ark))|aint(?:\\s*M(?:rk|ark)|\\.\\s*M(?:rk|ark)))|M(?:rcos|ar(?:k(?:\\s*evangeliuma|[aou])|c[ou]|q(?:o(?:s|[ou]s)|u(?:s|os)|qoosa)))|Ioan\\s*Marc|Gospel\\s*(?:of(?:\\s*(?:M(?:rk|ark)|S(?:t(?:\\s*M(?:r|ar)|\\.\\s*M(?:r|ar))|aint(?:\\s*M(?:r|ar)|\\.\\s*M(?:r|ar))))|\\.\\s*M(?:rk|ark))|according\\s*to(?:\\s*(?:M(?:rk|ark)|S(?:t(?:\\s*M(?:r|ar)|\\.\\s*M(?:r|ar))|aint(?:\\s*M(?:r|ar)|\\.\\s*M(?:r|ar))))|\\.\\s*M(?:rk|ark)))|The\\s*Gospel\\s*(?:of(?:\\s*(?:M(?:r|ar)|S(?:t(?:\\s*Mk|\\.\\s*Mk)|aint(?:\\s*Mk|\\.\\s*Mk)))|\\.\\s*M(?:r|ar))|according\\s*to(?:\\s*(?:M(?:[rk]|ar)|S(?:t(?:\\s*Mk|\\.\\s*Mk)|aint(?:\\s*Mk|\\.\\s*Mk)))|\\.\\s*M(?:[rk]|ar)))|Az\\s*Orohir\\s*Mark\\s*szerint))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3John"],
        testament: "n",
        prefix_group: 318
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:III(?:\\s*(?:J[ohn]|Gi|I(?:oan|vanova))|\\.\\s*(?:J[ohn]|Gi|I(?:oan|vanova)))|3(?:\\s*(?:J(?:o(?:h(?:[nm]|anne(?:s|ksen))|nh|vanova)|an(?:a|o[sv]|uv))|Y(?:o(?:o(?:x|han(?:a|na))|han(?:[ae]|na)|chanan\\s*\\(3\\s*Jo\\))|uhan[an]ah)|G(?:io(?:an|vanni)|jonit)|San\\s*Juan|[ie](?:\\s*Gjonit|\\.\\s*Gjonit)|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana))|yuhannako)|\\.(?:\\s*(?:J(?:o(?:h(?:[mn]|anne(?:s|ksen))|nh|vanova)|an(?:a|o[sv]|uv))|Yo(?:o(?:x|hanna)|han[ae])|G(?:io(?:an|vanni)|jonit)|San\\s*Juan|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana)))|o(?:\\s*San\\s*Juan|\\.\\s*San\\s*Juan))|[Jy]ohn|rd(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh))|Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)|o(?:\\s*San\\s*Juan|\\.\\s*San\\s*Juan)|e(?:\\s*Johannes|\\.\\s*Johannes))|T(?:hird(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|nh|on|phn))|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|nh|on|phn)))|r(?:e(?:ti(?:\\s*(?:Jan|list\\s*Januv)|\\.\\s*(?:Jan|list\\s*Januv))|dje(?:\\s*Johannes|\\.\\s*Johannes)|ca(?:\\s*Ivanova\\s*[Pp]oslanica|\\.\\s*Ivanova\\s*Poslanica))|zecia(?:\\s*(?:Jana|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana)))|\\.\\s*(?:Jana|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana)))))|atu(?:\\s*Yohan[ae]|\\.\\s*Yohan[ae])|er(?:cer(?:\\s*San\\s*Juan|\\.\\s*San\\s*Juan|o(?:\\s*San\\s*J(?:a[au]n|u[ua]n)|\\.\\s*San\\s*Juan))|z[oa](?:\\s*Giovanni|\\.\\s*Giovanni)))|Se(?:\\s*Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)|Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)|h(?:\\s*Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)|Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah))|vom(?:\\s*Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)|Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)))|Harmadik(?:\\s*Janos|\\.\\s*Janos)|D(?:erde(?:\\s*Johannes|\\.\\s*Johannes)|ritte(?:\\s*Johannes|\\.\\s*Johannes|[nrs](?:\\s*Johannes|\\.\\s*Johannes)))|J(?:ohannes(?:'\\s*3(?:\\s*Brev|\\.\\s*Brev)|’\\s*3(?:\\s*Brev|\\.\\s*Brev))|anos\\s*harmadik\\s*levele)|Kolmas(?:\\s*Johanneksen|\\.\\s*Johanneksen)|y(?:ohanacem\\s*tisre\\s*patra|uhannako\\s*testro\\s*patra)|Barua\\s*ya\\s*Tatu\\s*ya\\s*Yohane|Waraka\\s*wa\\s*Tatu\\s*wa\\s*Yohane|Epistola\\s*III\\s*di\\s*S\\.\\s*Giovanni))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1John"],
        testament: "n",
        prefix_group: 319
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:J(?:o(?:h(?:[nm]|anne(?:s|ksen))|nh|vanova)|an(?:a|o[sv]|uv))|Y(?:o(?:o(?:x|han(?:a|na))|han(?:[ae]|na)|chanan\\s*\\(1\\s*Jo\\))|uhan[an]ah)|G(?:io(?:an|vanni)|jonit)|San\\s*Juan|[ie](?:\\s*Gjonit|\\.\\s*Gjonit)|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana))|yuhannako)|\\.(?:\\s*(?:J(?:o(?:h(?:[mn]|anne(?:s|ksen))|nh|vanova)|an(?:a|o[sv]|uv))|Yo(?:o(?:x|hanna)|han[ae])|G(?:io(?:an|vanni)|jonit)|San\\s*Juan|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana)))|o(?:\\s*San\\s*Juan|\\.\\s*San\\s*Juan))|[Jy]ohn|st(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))|Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)|re(?:\\s*Jean|\\.\\s*Jean)|o(?:\\s*San\\s*Juan|\\.\\s*San\\s*Juan)|e(?:\\s*Johannes|\\.\\s*Johannes))|I(?:\\s*(?:J(?:o(?:h(?:[mn]|anne(?:s|ksen))|nh)|an(?:a|o[sv]|uv))|Yo(?:ox|han[ae])|Gio(?:an|vanni)|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana))|Epist\\.\\s*de\\s*S\\.\\s*Ioan\\.)|\\.\\s*(?:J(?:o(?:h(?:[mn]|anne(?:s|ksen))|nh)|an(?:a|o[sv]|uv))|Yo(?:ox|han[ae])|Gio(?:an|vanni)|San\\s*Juan|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana))))|J(?:anos\\s*(?:I|elso\\s*levele)|ohannes(?:'\\s*1(?:\\s*Brev|\\.\\s*Brev)|’\\s*1(?:\\s*Brev|\\.\\s*Brev)|\\s*forsta\\s*brev))|P(?:r(?:v(?:ni(?:\\s*(?:J|list\\s*Januv)|\\.\\s*(?:J|list\\s*Januv))|a(?:\\s*(?:Janov|Ivanova|kniha(?:\\s*Janov|\\.\\s*Janov))|\\.\\s*(?:Janov|Ivanova))|y(?:\\s*(?:Janov|list(?:\\s*Janov|\\.\\s*Janov))|\\.\\s*Janov))|im(?:er(?:\\s*San\\s*Juan|\\.\\s*San\\s*Juan|o(?:\\s*San\\s*J(?:a[au]n|u[ua]n)|\\.\\s*San\\s*Juan))|[oa](?:\\s*Giovanni|\\.\\s*Giovanni))|emieres(?:\\s*Jean|\\.\\s*Jean))|ierwsz[aey](?:\\s*(?:Jana|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana)))|\\.\\s*(?:Jana|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana)))))|Y(?:ohane\\s*I|ek(?:\\s*Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)|Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)))|F(?:irst(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))|orsta(?:\\s*Johannesbrevet|\\.\\s*Johannesbrevet)|yrsta\\s*(?:bref\\s*Johannesar|Johannesarbref))|E(?:lso(?:\\s*Janos|\\.\\s*Janos)|rste(?:\\s*Johannes|\\.\\s*Johannes|[nrs](?:\\s*Johannes|\\.\\s*Johannes))|pist(?:ula\\s*I(?:\\s*Ioannis|oannis\\s*I)|ola\\s*I\\s*di\\s*S\\.\\s*Giovanni)|nsimmainen(?:\\s*Johanneksen|\\.\\s*Johanneksen))|Avval(?:\\s*Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)|John|Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah))|Kwanza(?:\\s*Yohan[ae]|\\.\\s*Yohan[ae])|yohanacem\\s*pahile\\s*patra|Barua\\s*ya\\s*Kwanza\\s*ya\\s*Yohane|Waraka\\s*wa\\s*Kwanza\\s*wa\\s*Yohane))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2John"],
        testament: "n",
        prefix_group: 320
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:J(?:o(?:h(?:[nm]|anne(?:s|ksen))|nh|vanova)|an(?:a|o[sv]|uv))|Y(?:o(?:o(?:x|han(?:a|na))|han(?:[ae]|na)|chanan\\s*\\(2\\s*Jo\\))|uhan[an]ah)|G(?:io(?:an|vanni)|jonit)|San\\s*Juan|[ie](?:\\s*Gjonit|\\.\\s*Gjonit)|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana))|yuhannako)|\\.(?:\\s*(?:J(?:o(?:h(?:[mn]|anne(?:s|ksen))|nh|vanova)|an(?:a|o[sv]|uv))|Yo(?:o(?:x|hanna)|han[ae])|G(?:io(?:an|vanni)|jonit)|San\\s*Juan|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana)))|o(?:\\s*San\\s*Juan|\\.\\s*San\\s*Juan))|[Jy]ohn|nd(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh))|Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)|o(?:\\s*San\\s*Juan|\\.\\s*San\\s*Juan)|e(?:\\s*Johannes|\\.\\s*Johannes))|I(?:I(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|ao|phn)|a(?:n|[au]n)|phn|u[au]n|ean)|Yo(?:h|kanan)|I(?:oannis|vanova\\s*Poslanica)|list\\s*Januv|Episto\\.\\s*de\\s*S\\.\\s*Ioan\\.)|\\.\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|ao|phn)|a(?:n|[au]n)|phn|u[au]n|ean)|Yo(?:h|kanan)|San\\s*J(?:a[au]n|uun)|I(?:oannis|vanova\\s*Poslanica)|list\\s*Januv))|oannis\\s*II|kalawang(?:\\s*Juan|\\.\\s*Juan))|Pili(?:\\s*Yoh|\\.\\s*Yoh)|D(?:ru(?:h(?:a(?:\\s*(?:Jan|kniha(?:\\s*Janov|\\.\\s*Janov))|\\.\\s*Jan)|y(?:\\s*Jan|\\.\\s*Jan))|ga(?:\\s*(?:Jana|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana))|Ivanova\\s*[Pp]oslanica)|\\.\\s*(?:Jana|List\\s*(?:Jana|sw(?:\\s*Jana|\\.\\s*Jana))|Ivanova\\s*Poslanica)))|o(?:\\s*Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)|Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)|vom(?:\\s*Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah)|John|Y(?:o(?:han(?:a|na)|ohan(?:a|na))|uhan[an]ah))))|J(?:o(?:annis\\s*II|hannes(?:'\\s*(?:2(?:\\s*Brev|\\.\\s*Brev)|Andet\\s*Brev)|’\\s*(?:2(?:\\s*Brev|\\.\\s*Brev)|Andet\\s*Brev)|\\s*andra\\s*brev))|anos\\s*masodik\\s*levele)|Se(?:cond(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh)|[oa](?:\\s*Giovanni|\\.\\s*Giovanni))|gundo(?:\\s*San\\s*Juan|\\.\\s*San\\s*Juan))|Yochanan\\s*II|Masodik(?:\\s*Janos|\\.\\s*Janos)|And(?:e(?:n(?:\\s*Johannes|\\.\\s*Johannes)|t\\s*Johannesbrev)|r(?:e(?:\\s*Johannes|\\.\\s*Johannes)|a(?:\\s*Johannesbrevet|\\.\\s*Johannesbrevet)))|Zweite(?:\\s*Johannes|\\.\\s*Johannes|[nrs](?:\\s*Johannes|\\.\\s*Johannes))|T(?:weede(?:\\s*Johannes|\\.\\s*Johannes)|oinen(?:\\s*Johanneksen|\\.\\s*Johanneksen))|yohanacem\\s*dusre\\s*patra|Barua\\s*ya\\s*Pili\\s*ya\\s*Yohane|Waraka\\s*wa\\s*Pili\\s*wa\\s*Yohane|Epistola\\s*II\\s*di\\s*S\\.\\s*Giovanni))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Cor"],
        testament: "n",
        prefix_group: 321
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:I(?:\\s*(?:C(?:or|horinthains)|Kor|Wakorintho|list\\s*(?:Korin(?:skym|tskym)|do\\s*Koryntian))|\\.\\s*(?:C(?:or|horinthains)|K(?:or|irje\\s*korinttilaisille)|Wakorintho|list\\s*(?:Korin(?:skym|tskym)|do\\s*Koryntian)))|kalawang(?:\\s*(?:[CK]orint(?:o|io)|Mga\\s*Taga(?:\\s*Corinto|-\\s*Corinto))|\\.\\s*(?:[CK]orint(?:o|io)|Mga\\s*Taga(?:\\s*Corinto|-\\s*Corinto))))|2(?:\\s*(?:C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|Kor(?:i(?:n(?:t|canima)|tasve)|ent|ynt(?:ow|ian))|i(?:\\s*Koritasve|\\.\\s*Koritasve)|e(?:\\s*Kori(?:tasve|ntasve)|\\.\\s*Kori(?:tasve|ntasve)))|\\.\\s*(?:C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|Kor(?:i(?:n(?:t|canima)|tasve)|ynt(?:ow|ian)|entyen))|qrnt|nd(?:\\s*C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|\\.\\s*C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians)))|e(?:\\s*(?:Korint(?:h(?:e|ier)|ier)|Corint(?:iers|hiers))|\\.\\s*(?:Korint(?:h(?:e|ier)|ier)|Corint(?:iers|hiers))))|P(?:ili(?:\\s*(?:Kor|Wakorintho)|\\.\\s*(?:Kor|Wakorintho))|a(?:ulus(?:'\\s*(?:2(?:\\s*Brev\\s*til\\s*Korintherne|\\.\\s*Brev\\s*til\\s*Korintherne)|Andet\\s*Brev\\s*til\\s*Korintherne)|’\\s*(?:2(?:\\s*Brev\\s*til\\s*Korintherne|\\.\\s*Brev\\s*til\\s*Korintherne)|Andet\\s*Brev\\s*til\\s*Korintherne))|l\\s*masodik\\s*levele\\s*a\\s*(?:Korintusiakhoz|korinthusiakhoz)|vlova\\s*druga\\s*poslanica\\s*Korincanima))|Second(?:\\s*C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|\\.\\s*C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians)))|D(?:o(?:\\s*Corinthian|Corinthian|vom(?:\\s*Corinthian|Corinthian))|ru(?:h(?:a(?:\\s*(?:Korint(?:skym|anom)|kniha(?:\\s*Korint(?:skym|anom)|\\.\\s*Korint(?:skym|anom)))|\\.\\s*Korint(?:skym|anom))|y(?:\\s*Korint(?:skym|anom)|\\.\\s*Korint(?:skym|anom)))|g(?:i(?:\\s*list\\s*do\\s*Koryntian|\\.\\s*list\\s*do\\s*Koryntian)|a(?:\\s*Korincanima\\s*Poslanica|\\.\\s*Korincanima\\s*Poslanica))))|Corinthios\\s*II|Wakorintho\\s*II|And(?:r(?:e(?:\\s*Korint(?:er|ierne)|\\.\\s*Korint(?:er|ierne))|a(?:\\s*Korint(?:erbrevet|ierbrevet|h(?:erbrevet|ierbrevet))|\\.\\s*Korint(?:erbrevet|ierbrevet|h(?:erbrevet|ierbrevet))))|e(?:n(?:\\s*Korint(?:erbrev|herbrev)|\\.\\s*Korint(?:erbrev|herbrev))|t\\s*Korintherbrev))|Tweede(?:\\s*(?:Korint(?:h(?:e|ier)|ier)|Corint(?:iers|hiers))|\\.\\s*(?:Korint(?:h(?:e|ier)|ier)|Corint(?:iers|hiers)))|Kehillah\\s*in\\s*Corinth\\s*II|Masodik(?:\\s*Korinthusiakhoz|\\.\\s*Korinthusiakhoz)|Epist(?:ula\\s*II\\s*ad\\s*Corinthios|ola\\s*di\\s*S\\.\\s*Paolo\\s*II\\s*a(?:'\\s*Corinti|’\\s*Corinti))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gal"],
        testament: "n",
        prefix_group: 322
      }, `(?:^|(?<=[^\\p{L}]))((?:G(?:ala(?:t|s(?:i|y(?:en|ano))|c(?:ia|jan|anima)|atiyaa)|halatians)|Mga\\s*Taga(?:\\s*Galasya|-\\s*Galasya)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eph"],
        testament: "n",
        prefix_group: 323
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:p(?:h(?:es|sian|isians)|istola\\s*di\\s*S\\.\\s*Paolo\\s*agli\\s*Efesi)|f(?:e(?:s(?:[oe]|i(?:o|ni|er(?:s|brevet)|aneve)|us|kym|cima)|z(?:e|ow|us|jan|yen|skym|an(?:om|ima)|iers))|isoona)|hpisians)|Af(?:is(?:i(?:y(?:[au]n|yun)|siy(?:un|anians))|yoon|siyunians)|siyoon|esi(?:yoon|s(?:iyan|yani)))|Iafisiyon|List\\s*Efezanum|Mga\\s*Taga(?:\\s*Epes(?:o|io)|-\\s*Epes(?:o|io))|Sulat\\s*sa\\s*mga\\s*Epes(?:o|io)|Poslannja\\s*apostola\\s*Pavla\\s*do\\s*efesjan))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Tim"],
        testament: "n",
        prefix_group: 324
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:I(?:\\s*(?:T(?:im|himot(?:y|hy)|ymoteusza)|list\\s*Timote(?:ovi|jovi)|List\\s*do\\s*Tymoteusza)|\\.\\s*(?:T(?:im|himot(?:y|hy)|ymoteusza)|list\\s*Timote(?:ovi|jovi)|List\\s*do\\s*Tymoteusza|Kirje\\s*Timoteukselle))|kalawang(?:\\s*(?:Timoteo|Kay\\s*Timoteo)|\\.\\s*(?:Timoteo|Kay\\s*Timoteo)))|2(?:\\s*Timot(?:[hye]|i(?:us|yos))|\\.\\s*Timot(?:[hye]|ius)|nd(?:\\s*Timot[hy]|\\.\\s*Timot[hy])|Timota(?:os|ios)|e(?:\\s*Timotheus|\\.\\s*Timotheus))|P(?:ili(?:\\s*Tim|\\.\\s*Tim)|a(?:ulus(?:'\\s*(?:2(?:\\s*Brev\\s*til\\s*Timotheus|\\.\\s*Brev\\s*til\\s*Timotheus)|Andet\\s*Brev\\s*til\\s*Timotheus)|’\\s*(?:2(?:\\s*Brev\\s*til\\s*Timotheus|\\.\\s*Brev\\s*til\\s*Timotheus)|Andet\\s*Brev\\s*til\\s*Timotheus))|l\\s*masodik\\s*levele\\s*Timoteushoz|vlova\\s*druga\\s*poslanica\\s*Timoteju))|D(?:o(?:Timoth(?:y|eus)|v(?:omTimot(?:h(?:y|e[ou]s)|eo(?:s|us))|vomTimoth(?:y|eos)))|ru(?:h(?:a(?:\\s*(?:Timote(?:us|ovi|jovi)|kniha(?:\\s*Timote(?:ovi|jovi)|\\.\\s*Timote(?:ovi|jovi)))|\\.\\s*Timote(?:us|ovi|jovi))|y(?:\\s*Timote(?:us|ovi|jovi)|\\.\\s*Timote(?:us|ovi|jovi)))|g(?:i(?:\\s*(?:Tymoteusza|List\\s*do\\s*Tymoteusza)|\\.\\s*(?:Tymoteusza|List\\s*do\\s*Tymoteusza))|a(?:\\s*Timoteju\\s*Poslanica|\\.\\s*Timoteju\\s*Poslanica))))|T(?:imot(?:he(?:o\\s*II|um\\s*II)|iyos\\s*II)|weede(?:\\s*Timot(?:eus|heus)|\\.\\s*Timotheus))|Second(?:\\s*Timot[hy]|\\.\\s*Timot[hy])|And(?:r(?:e(?:\\s*Timoteus|\\.\\s*Timoteus)|a(?:\\s*Timot(?:eusbrevet|heosbrevet)|\\.\\s*Timot(?:eusbrevet|heosbrevet)))|e(?:n(?:\\s*Timot(?:eusbrev|heusbrev)|\\.\\s*Timot(?:eusbrev|heusbrev))|t\\s*Timotheusbrev))|Zweite(?:\\s*Timotheus|\\.\\s*Timotheus|[nrs](?:\\s*Timotheus|\\.\\s*Timotheus))|Masodik(?:\\s*Timot(?:heosz|eus(?:hoz|nak))|\\.\\s*Timot(?:heosz|eus(?:hoz|nak)))|Epist(?:ula\\s*II\\s*ad\\s*Timotheum|ol[ae]\\s*di\\s*S\\.\\s*Paolo\\s*II\\s*a\\s*Timoteo)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jas"],
        testament: "n",
        prefix_group: 325
      }, `(?:^|(?<=[^\\p{L}]))((?:Ja(?:mes|k(?:ub(?:a|[uo]v)|o(?:b(?:[si]|us)|vljeva\\s*poslanica)|ab\\s*levele)|cques|akobin\\s*kirje)|Tiago|Iaco[bv]|Giacomo|Yacquub|List\\s*Jakoba|yak(?:ubko\\s*patra|obacem\\s*patra)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Pet"],
        testament: "n",
        prefix_group: 326
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:P(?:e(?:t[er]|dr)|i(?:e(?:t|rre)|otra)|hia|atr(?:asa|iss)|jetrit)|Butros|patrusko)|\\.\\s*(?:P(?:e(?:t[er]|dro)|i(?:otra|etarin\\s*kirje))|Butros)|st(?:\\s*P(?:e[rt]|tr)|\\.\\s*P(?:e[rt]|tr))|ptrus|e(?:\\s*Petrus|\\.\\s*Petrus)|Patr(?:asa|iss)|re(?:\\s*Pierre|\\.\\s*Pierre))|I(?:\\s*(?:P(?:e(?:t[er]|dro)|i(?:otra|etarin\\s*kirje))|Butros)|\\.\\s*(?:P(?:e(?:t[er]|dro)|i(?:otra|etarin\\s*kirje))|Butros))|P(?:r(?:v(?:ni(?:\\s*(?:P|list\\s*Petruv)|\\.\\s*(?:P|list\\s*Petruv))|a(?:\\s*(?:Petrov|kniha(?:\\s*Petrov|\\.\\s*Petrov))|\\.\\s*Petrov)|y(?:\\s*(?:Petrov|list(?:\\s*Petrov|\\.\\s*Petrov))|\\.\\s*Petrov))|im(?:ero\\s*San\\s*Pedro|a\\s*lettera\\s*di\\s*Pietro)|emieres(?:\\s*Pierre|\\.\\s*Pierre))|et(?:er(?:\\s*elso\\s*levele|s\\s*1(?:\\s*Brev|\\.\\s*Brev))|rus\\s*forsta\\s*brev)|ierwsz(?:e(?:\\s*Piotr|\\.\\s*Piotra)|[ay](?:\\s*Piotra|\\.\\s*Piotra)))|F(?:irst(?:\\s*P(?:e[rt]|tr)|\\.\\s*P(?:e[rt]|tr))|orsta(?:\\s*Petrusbrevet|\\.\\s*Petrusbrevet))|Yek(?:\\s*p(?:eter|atr(?:asa|iss))|Pet(?:er|r(?:os|asi))|p(?:eter|atr(?:asa|iss)))|E(?:lso(?:\\s*Peter|\\.\\s*Peter)|erste(?:\\s*Petrus|\\.\\s*Petrus)|pist(?:ula\\s*Petri\\s*I|ola\\s*I\\s*di\\s*S\\.\\s*Pietro))|Avval(?:\\s*[Pp](?:eter|atr(?:asa|iss))|P(?:et(?:er|r(?:os|asi))|atr(?:os|asa|iss))|p(?:eter|atr(?:asa|iss)))|Kwanza(?:\\s*Petro|\\.\\s*Petro)|Butros\\s*Kowaad))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Pet"],
        testament: "n",
        prefix_group: 327
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:P(?:e(?:t[er]|dr)|i(?:e(?:t|rre)|otra)|hia|atr(?:asa|iss)|jetrit)|Butros|patrusko)|\\.(?:\\s*(?:P(?:e(?:t[er]|dro)|i(?:otra|etarin\\s*kirje))|Butros)|Petr)|ptrus|nd(?:\\s*Pet[er]|\\.\\s*Pet[er])|e(?:\\s*Petrus|\\.\\s*Petrus)|Patr(?:asa|iss))|I(?:I(?:\\s*(?:P(?:e(?:[rt]|dr)|tr|hia|i(?:otr|e(?:t(?:ro|arin)|rre)))|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra))|list\\s*Petruv|Epist\\.de\\s*S\\.\\s*Pedro\\.)|\\.\\s*(?:P(?:e(?:[rt]|dr)|tr|hia|i(?:otr|e(?:t(?:ro|arin)|rre)))|San\\s*Pedro|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra))|list\\s*Petruv))|kalawang(?:\\s*Pedro|\\.\\s*Pedro))|D(?:ru(?:h(?:a(?:\\s*(?:P(?:t|etr)|kniha(?:\\s*Petrov|\\.\\s*Petrov))|\\.\\s*P(?:t|etr))|y(?:\\s*P(?:t|etr)|\\.\\s*P(?:t|etr)))|g(?:i(?:\\s*(?:Piotr|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra)))|\\.\\s*(?:Piotr|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra))))|a(?:\\s*P(?:iotra|etrova\\s*[Pp]oslanica)|\\.\\s*P(?:iotra|etrova\\s*Poslanica))))|o(?:\\s*p(?:eter|atr(?:asa|iss))|P(?:et(?:er|ros)|trus|atros)|p(?:eter|atr(?:asa|iss))|vom(?:\\s*[Pp](?:eter|atr(?:asa|iss))|P(?:et(?:er|ros)|atr(?:os|asa|iss))|p(?:eter|atr(?:asa|iss)))))|P(?:et(?:r(?:[io]\\s*II|us\\s*andra\\s*brev)|er(?:\\s*masodik\\s*levele|s\\s*(?:2(?:\\s*Brev|\\.\\s*Brev)|Andet\\s*Brev)))|ili(?:\\s*Pet|\\.\\s*Pet))|Second(?:\\s*P(?:e[rt]|tr)|\\.\\s*P(?:e[rt]|tr)|a\\s*lettera\\s*di\\s*Pietro)|And(?:e(?:n(?:\\s*Peter|\\.\\s*Peter)|t\\s*Petersbrev)|r(?:e(?:\\s*Peter|\\.\\s*Peter)|a(?:\\s*Petrusbrevet|\\.\\s*Petrusbrevet)))|Masodik(?:\\s*Peter|\\.\\s*Peter)|Tweede(?:\\s*Petrus|\\.\\s*Petrus)|Butros\\s*Labaad|Epistola\\s*II\\s*di\\s*S\\.\\s*Pietro))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Tob"],
        testament: "a",
        prefix_group: 328
      }, `(?:^|(?<=[^\\p{L}]))((?:Tobi(?:[tae]|ja|olo)|Liber\\s*Thobis))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jdt"],
        testament: "a",
        prefix_group: 329
      }, `(?:^|(?<=[^\\p{L}]))((?:Jud(?:th|it(?:[hea]|in|s\\s*(?:Bog|bok))|yty)|Yudithi))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Macc"],
        testament: "a",
        prefix_group: 330
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:Ma(?:c(?:[chk]|ab(?:e|b(?:e|be)|aeorum))|k(?:k|abe))|makk)|\\.\\s*Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|habaeorum))|Macc|st(?:\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es])))|\\.\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es]))))|e(?:\\s*Makkabeeen|\\.\\s*Makkabeeen|r\\s*Maccabees)|re(?:\\s*Maccabees|\\.\\s*Maccabees))|I(?:\\s*Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|habaeorum))|\\.\\s*(?:Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|habaeorum))|Libro\\.\\s*de\\s*los\\s*Machab\\.))|P(?:r(?:v(?:ni(?:\\s*Mak|\\.\\s*Mak)|a(?:\\s*(?:Ma(?:kabejcov|chabejcov)|kn(?:iha(?:\\s*Machabejcov|\\.\\s*Machabejcov)|jiga\\s*o\\s*Makabejcima))|\\.\\s*Machabejcov)|y(?:\\s*(?:Machabejcov|list(?:\\s*Machabejcov|\\.\\s*Machabejcov))|\\.\\s*Machabejcov))|imer(?:\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|o\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos))))|emier(?:\\s*Maccabees|es(?:\\s*Maccabees|\\.\\s*Maccabees)))|ierwsz[ae]\\s*Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|First(?:\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es])))|\\.\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es]))))|Machabaeorum\\s*I|E(?:rster\\s*Makkabae(?:r|er)|lso(?:\\s*Makkabeusok|\\.\\s*Makkabeusok)|erste(?:\\s*Makkabeeen|\\.\\s*Makkabeeen))|Liber\\s*(?:I\\s*Maccabaeorum|Maccabaeorum\\s*I)|Kitabu\\s*cha\\s*Wamakabayo\\s*I))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Macc"],
        testament: "a",
        prefix_group: 331
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:Ma(?:c(?:[chk]|ab(?:e|b(?:e|be)|aeorum))|k(?:k|abe))|makk)|\\.\\s*Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|habaeorum))|Macc|nd(?:\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es])))|\\.\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es]))))|e(?:\\s*Makkabeeen|\\.\\s*Makkabeeen))|I(?:I(?:\\s*(?:Ma(?:k|c(?:c|ab(?:e|b(?:e|be))|habejcov))|Wamakabayo|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|\\.\\s*(?:Ma(?:k|c(?:c|ab(?:e|b(?:e|be))|habejcov))|Wamakabayo|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska))))|kalawang(?:\\s*M(?:acabeo|ga\\s*Macabeo)|\\.\\s*M(?:acabeo|ga\\s*Macabeo)))|Pili(?:\\s*(?:Mak|Wamakabayo)|\\.\\s*(?:Mak|Wamakabayo))|Second(?:\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es])))|\\.\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es]))))|Wamakabayo\\s*II|Ma(?:kkabeusok\\s*II|sodik(?:\\s*Makkabeusok|\\.\\s*Makkabeusok))|Dru(?:h(?:a(?:\\s*(?:Makabej(?:ska|cov)|kniha(?:\\s*Ma(?:kabejcov|chabejcov)|\\.\\s*Ma(?:kabejcov|chabejcov)))|\\.\\s*Makabej(?:ska|cov))|y(?:\\s*Makabej(?:ska|cov)|\\.\\s*Makabej(?:ska|cov)))|gi\\s*Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|Zweiter\\s*Makkabae(?:r|er)|Tweede(?:\\s*Makkabeeen|\\.\\s*Makkabeeen)|Andre(?:\\s*Makkabeerbok|\\.\\s*Makkabeerbok)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Matt"],
        testament: "n",
        prefix_group: 332
      }, `(?:^|(?<=[^\\p{L}]))((?:Mat(?:'thiya|’thiya|e(?:\\s*evangeliuma|[ojiu])|t(?:[hiy]|e(?:[woey]|u(?:s|ksen)|i\\s*evangelium)|we|t(?:ew|h(?:ew|iew)|iew))|h(?:[iy]|ew|[ht](?:ew|[ht](?:ew|iew)|iew)|ayo)|usa|ayos|ousovo\\s*evangelium)|S(?:t(?:\\s*Matt|\\.\\s*Matt)|aint(?:\\s*Matt|\\.\\s*Matt))|mattayane|Injil\\s*Matius|Gospel\\s*(?:of(?:\\s*(?:Matt|S(?:t(?:\\s*Mat|\\.\\s*Mat)|aint(?:\\s*Mat|\\.\\s*Mat)))|\\.\\s*Matt)|according\\s*to(?:\\s*(?:Matt|S(?:t(?:\\s*Mat|\\.\\s*Mat)|aint(?:\\s*Mat|\\.\\s*Mat)))|\\.\\s*Matt))|The\\s*Gospel\\s*(?:of(?:\\s*(?:Mat|S(?:t(?:\\s*Mt|\\.\\s*Mt)|aint(?:\\s*Mt|\\.\\s*Mt)))|\\.\\s*Mat)|according\\s*to(?:\\s*(?:M(?:t|at)|S(?:t(?:\\s*Mt|\\.\\s*Mt)|aint(?:\\s*Mt|\\.\\s*Mt)))|\\.\\s*M(?:t|at)))|Az\\s*Orohir\\s*Mate\\s*szerint|Evangelium\\s*podle\\s*Matouse))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jude"],
        testament: "n",
        prefix_group: 333
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(Jude\\)\\s*Strong\\s*of\\s*Heart|Ju(?:d(?:a(?:s|h\\s*\\(Jude\\))|ov(?:\\s*List|a)|ina\\s*poslanica)|udaksen\\s*kirje)|St\\s*Jude|L(?:ist\\s*(?:Jud(?:y|uv)|sw(?:\\s*Judy|\\.\\s*Judy))|ayang\\s*Yudas|ettera\\s*di\\s*Giuda)|Y(?:ah(?:udaah|oodaa-ye)|ehuda(?:ah|h(?:\\s*\\(Jude\\)|'s\\s*letter|’s\\s*letter)))|Epist(?:ula\\s*Iudae|ola\\s*di\\s*S\\.\\s*Giuda)|yahuda(?:ko\\s*patra|cem\\s*patra)|Poslan(?:nja\\s*apostola\\s*Judy|ica\\s*Jude\\s*apostola)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gen"],
        testament: "o",
        prefix_group: 334
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*Mo(?:se|jz|zes|oseksen)|\\.\\s*Mo(?:zes|sebo[kg]|jz(?:isova|eszowa)|oseksen\\s*kirja)|e(?:\\s*Mozes|\\.\\s*Mozes))|I(?:\\s*Mo(?:zes|jz(?:isova|eszowa)|oseksen\\s*kirja)|\\.\\s*Mo(?:zes|jz(?:isova|eszowa)|oseksen\\s*kirja))|Mozes\\s*(?:I|elso\\s*konyve)|Gen(?:e(?:s[ei]s|is[eiu]s)|iis[eiu]s|n[ei]is[eiu]s)|Rodzaju|P(?:edai(?:sh|y(?:eshh|ishe))|i(?:da(?:i(?:sh|yish)|ayishe)|erwsz(?:a(?:\\s*(?:Mojz|Ks(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe)|ieg(?:a(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe))|i(?:\\s*Moyzeszowe|\\.\\s*Moyzeszowe))))|\\.\\s*Mojzeszowa)|e(?:\\s*(?:Mojzeszowa|Ks(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe)|ieg(?:a(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe))|i(?:\\s*Moyzeszowe|\\.\\s*Moyzeszowe))))|\\.\\s*Mojzeszowa)|y(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|rv(?:a(?:\\s*(?:Mojzisova|kniha(?:\\s*Mojzisova|\\.\\s*Mojzisova))|\\.\\s*Mojzisova)|y(?:\\s*(?:Mojzisova|list(?:\\s*Mojzisova|\\.\\s*Mojzisova))|\\.\\s*Mojzisova)))|B(?:'resheet\\s*\\(Gen\\)|’resheet\\s*\\(Gen\\)|ere(?:s(?:hi[st]|jiet)|ishith))|E(?:lso(?:\\s*Mozes|\\.\\s*Mozes)|rster\\s*Mose|erste(?:\\s*Mozes|\\.\\s*Mozes)|nsimmainen(?:\\s*Mooseksen\\s*kirja|\\.\\s*Mooseksen\\s*kirja))|utpattiko|Zanafilla|liv\\s*Konmansman\\s*an))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Num"],
        testament: "o",
        prefix_group: 335
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:4(?:\\s*Mo(?:se|jz|zes|oseksen)|\\.\\s*Mo(?:zes|sebo[kg]|jz(?:isova|eszowa)|oseksen\\s*kirja))|N(?:um(?:ber|er(?:os|ii))|ombres|vmeros\\.|eljas(?:\\s*Mooseksen\\s*kirja|\\.\\s*Mooseksen\\s*kirja))|IV(?:\\s*(?:Mo(?:jz|sebok|oseksen)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzesz(?:a|owa)|\\.\\s*Mojzeszowa))|kniha\\s*Mojzisova)|\\.\\s*(?:Mo(?:jz|sebok|oseksen)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|kniha\\s*Mojzisova))|Szamok|Ks(?:\\s*Liczb|\\.\\s*Liczb|ieg[ai](?:\\s*Liczb|\\.\\s*Liczb))|Bilangan|M(?:ga\\s*(?:Bilang|Numero)|ozes\\s*negyedik\\s*konyve)|Resansman|Vierde(?:\\s*Mozes|\\.\\s*Mozes)|Liber\\s*Numeri|Fjerde(?:\\s*Mosebo[gk]|\\.\\s*Mosebo[gk])|gantiko\\s*pustak|Czwarta(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Deut"],
        testament: "o",
        prefix_group: 336
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:5(?:\\s*Mo(?:se|jz|zes|oseksen)|\\.\\s*Mo(?:zes|sebo[kg]|jz(?:isova|eszowa)|oseksen\\s*kirja))|Mozes\\s*(?:V|otodik\\s*konyve)|V(?:\\s*Mo(?:zes|jz(?:isova|eszowa)|oseksen\\s*kirja)|\\.\\s*Mo(?:zes|jz(?:isova|eszowa)|oseksen\\s*kirja)|i(?:jfde(?:\\s*Mozes|\\.\\s*Mozes)|ides(?:\\s*Mooseksen\\s*kirja|\\.\\s*Mooseksen\\s*kirja)))|Tes(?:sn(?:i(?:e|yeh)|yh)|niyeh)|Deut(?:-ieh|ron(?:m(?:y|io)|om(?:y|io))|eron(?:m(?:y|io)|om)|oron(?:m(?:y|io)|om(?:y|io)))|K(?:itab\\s*Ulangan|umbukumbu\\s*la\\s*(?:Sheria|Torati))|Femte(?:\\s*Moseboken|\\.\\s*Moseboken)|P(?:iata(?:\\s*Mojz(?:isova|eszowa)|\\.\\s*Mojz(?:isova|eszowa))|o(?:novljeni\\s*[zZ]akon|wtorzonego\\s*Prawa|vtorennja\\s*Zakonu))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3Macc"],
        testament: "a",
        prefix_group: 337
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:3(?:\\s*(?:Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|hab(?:ejcov|aeorum)|kabeerboken))|makk)|\\.\\s*Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|habaeorum))|rd(?:\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es])))|\\.\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es]))))|e(?:\\s*Makkabeeen|\\.\\s*Makkabeeen))|III(?:\\s*M(?:ac|ga\\s*Macabeo)|\\.\\s*M(?:ac|ga\\s*Macabeo))|T(?:r(?:e(?:ti(?:\\s*Ma(?:k|chabejcov)|\\.\\s*Ma(?:k|chabejcov))|dje(?:\\s*Makkabeerbok|\\.\\s*Makkabeerbok))|zeci(?:\\s*Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska))|a\\s*Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska))))|hird(?:\\s*Mac(?:c|ab(?:e|b(?:e|be)))|\\.\\s*Mac(?:c|ab(?:e|b(?:e|be))))|ercer(?:\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|o\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))))|D(?:erde(?:\\s*Makkabeeen|\\.\\s*Makkabeeen)|ritter\\s*Makkabae(?:r|er))|Harmadik(?:\\s*Makkabeusok|\\.\\s*Makkabeusok)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["4Macc"],
        testament: "a",
        prefix_group: 338
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:4(?:\\s*(?:Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|hab(?:ejcov|aeorum)|kabeerboken))|makk)|\\.\\s*Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|habaeorum))|th(?:\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es])))|\\.\\s*Mac(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e[es]|b(?:e[es]|be[es])))))|IV(?:\\s*Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|habaeorum))|\\.\\s*Ma(?:k(?:k|abe)|c(?:c(?:c|ab(?:e|b(?:e|be)))|ab(?:e(?:[esoi]|us|aid)|b(?:e[eso]|be[es])|aeorum)|habaeorum)))|F(?:ourth(?:\\s*Mac|\\.\\s*Mac)|jerde(?:\\s*Makkabeerbok|\\.\\s*Makkabeerbok))|Wamakabayo\\s*IV|Makkabeusok\\s*IV|C(?:uarto(?:\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos))))|tvrta(?:\\s*Makabejska|\\.\\s*Makabejska))|Vierde(?:\\s*Makkabeeen|\\.\\s*Makkabeeen)|Liber\\s*IV\\s*Maccabaeorum))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Job"],
        testament: "o",
        prefix_group: 339
      }, `(?:^|(?<=[^\\p{L}]))((?:Hiob[ai]|Job(?:in|s(?:\\s*(?:bok|Bog)|bok))|Ayubu|K(?:s(?:\\s*(?:Joba|Ijoba)|\\.\\s*(?:Joba|Ijoba)|ieg[ai](?:\\s*(?:Joba|Ijoba)|\\.\\s*(?:Joba|Ijoba)))|itab(?:\\s*Ayub|u\\s*cha\\s*Yobu))|Iy(?:ob\\s*\\(Job\\)|yooba\\s*Maxaafaa)|ayyubko\\s*pustak))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Joel"],
        testament: "o",
        prefix_group: 340
      }, `(?:^|(?<=[^\\p{L}]))((?:Joel(?:\\s*profeta\\s*konyve|[ai]|s\\s*(?:bok|Bog))|Yo(?:’el\\s*\\(Joel\\)|eli)|Gioele|K(?:itab\\s*Nabi\\s*Yoel|njiga\\s*proroka\\s*Joila)|Proroctwo\\s*Ioelowe))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Amos"],
        testament: "o",
        prefix_group: 341
      }, `(?:^|(?<=[^\\p{L}]))((?:'Amos\\s*\\(Amo\\)|’Amos\\s*\\(Amo\\)|A(?:mo(?:s(?:'\\s*(?:Bog|bok)|’\\s*(?:Bog|bok)|[azei])|xa)|amo(?:s|o(?:os|se)|use|ksen\\s*kirja))|Caamoos|Liv\\s*Amos\\s*la|Kitab\\s*Nabi\\s*Amos))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Obad"],
        testament: "o",
        prefix_group: 342
      }, `(?:^|(?<=[^\\p{L}]))((?:Abdi(?:a|jas)|O(?:bad(?:-(?:ya|iya)|j|i(?:a|ja|y(?:a|eh))|ya|e(?:ia|y(?:a|eh))|hah)|uba(?:-diyah|d(?:yah|iyah)))|Cobad|obad(?:-(?:ya|iya)|iya)|Uubadiyah|Liv\\s*Abdyas\\s*la|K(?:itab\\s*Nabi\\s*Obaja|njiga\\s*proroka\\s*Avdije)|Proroctwo\\s*Abdyaszowe))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sus"],
        testament: "a",
        prefix_group: 343
      }, `(?:^|(?<=[^\\p{L}]))((?:Z(?:suzs|uzan(?:[ae]|na))|S(?:i(?:\\s*Susana|zan)|u(?:zan(?:a|ne)|sann(?:a(?:\\s*(?:i\\s*badet|ja\\s*vanhimmat)|[he])|e\\s*(?:au\\s*bain|et\\s*les\\s*(?:vieillards|deux\\s*vieillards))))|toria\\s*di\\s*Susanna)|Istoria\\s*Susanei|Historia\\s*de\\s*Susana|Opowiadaniem\\s*o\\s*Zuzannie|Fortellingen\\s*om\\s*Susanna))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Thess"],
        testament: "n",
        prefix_group: 344
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:I(?:\\s*(?:Sol|T(?:h[es]s|es(?:s|aloni(?:k|c(?:a|kym|en(?:i|s(?:e|ow)))|ika|s(?:ense|yen\\s*Yo))))|list\\s*(?:Solunskym|Tesalonickym)|Wathesalonike|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-\\s*Tesaloni[ck]a)))|\\.\\s*(?:Sol|T(?:h[es]s|es(?:s|aloni(?:k|c(?:a|kym|en(?:i|s(?:e|ow)))|ika|sense)))|list\\s*(?:Solunskym|Tesalonickym)|Wathesalonike|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-\\s*Tesaloni[ck]a))))|kalawang(?:\\s*(?:Tesaloni(?:c(?:a|ense)|ka|sense)|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-\\s*Tesaloni[ck]a)))|\\.\\s*(?:Tesaloni(?:c(?:a|ense)|ka|sense)|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-\\s*Tesaloni[ck]a)))))|2(?:\\s*(?:T(?:h(?:es(?:s|al(?:oni(?:a(?:n|id)|ns|ons|c(?:ans|iens)|ians|k(?:ian|asve))|lonians)|elon(?:ian|ains)|olonian)|sss|aissaluneekiyon)|es(?:s(?:z|aloni(?:c(?:i|e(?:si|n(?:s(?:es|kym)|ces|zen))|yan)|k(?:a|e(?:[er]|ans)|[iy]an)|ans))|aloni(?:k(?:a|ian|yen)|c(?:zan|anom|enses)|senses))|salonikian)|Solun(?:skym|canom|janima)|i(?:\\s*Thesalonikasve|\\.\\s*Thesalonikasve)|List\\s*do\\s*Tesaloniczan|Kirje\\s*tessalonikalaisille)|\\.(?:\\s*(?:T(?:h(?:es(?:s|al(?:oni(?:a(?:n|id)|ns|ons|c(?:ans|iens)|ians|kasve)|lonians)|elon(?:ian|ains)|olonian)|sss|aissaluneekiyon)|es(?:s(?:z|aloni(?:k(?:er|alais(?:ille|kirje))|ce(?:si|n(?:s(?:es|kym)|zen))))|aloni(?:k(?:a|yen)|c(?:zan|anom|enses)|senses)))|Solun(?:skym|canom|janima)|List\\s*do\\s*Tesaloniczan|Kirje\\s*tessalonikalaisille)|o(?:\\s*Tesaloni[cs]enses|\\.\\s*Tesaloni[cs]enses))|tsln|T(?:hes(?:s|alonikian)|es(?:saloni(?:c(?:i|yan)|k(?:a|e(?:e|ans)|[iy]an)|ans)|alonikian)|salonikian)|nd(?:\\s*Th(?:ss|es(?:s|al(?:oni(?:an|ns|ons|[ci]ans)|lonians)|elon(?:ian|ains)|olonian))|\\.\\s*Th(?:es(?:s|al(?:oni(?:an|ns|ons|[ci]ans)|lonians)|elon(?:ian|ains)|olonian)|sss))|o(?:\\s*Tes(?:aloni[cs]enses|salonicenses)|\\.\\s*Tes(?:aloni[cs]enses|salonicenses))|a(?:\\s*Tessalonicenses|\\.\\s*Tessalonicenses)|e(?:\\s*T(?:essalonicenzen|hessalonicenzen)|\\.\\s*T(?:essalonicenzen|hessalonicenzen)))|D(?:ru(?:h(?:a(?:\\s*(?:Sol|Tes(?:alonic(?:kym|anom)|salonicenskym)|kniha(?:\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom))|\\.\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom))))|\\.\\s*(?:Sol|Tes(?:alonic(?:kym|anom)|salonicenskym)))|y(?:\\s*(?:Sol|Tes(?:alonic(?:kym|anom)|salonicenskym))|\\.\\s*(?:Sol|Tes(?:alonic(?:kym|anom)|salonicenskym))))|g(?:a(?:\\s*(?:Tesaloniczan|List\\s*do\\s*Tesaloniczan|Solunjanima\\s*Poslanica)|\\.\\s*(?:Tesaloniczan|List\\s*do\\s*Tesaloniczan|Solunjanima\\s*Poslanica))|i(?:\\s*Tesalonicensow|\\.\\s*Tesalonicensow)))|o(?:\\s*(?:T(?:essaloni(?:ci|k(?:a|e(?:e|ans)|ian)|ans)|salonikian|hessaloni(?:ci|k(?:a|[ei]ans)))|tessalonik[iy]an)|T(?:essaloni(?:ci|k(?:a|e(?:e|ans)|ian)|ans)|salonikian|hessaloni(?:ci|k(?:a|[ei]ans)))|tessalonik[iy]an|vom(?:\\s*(?:T(?:essaloni(?:c(?:i|yan)|k(?:a|e(?:e|ans)|[iy]an)|ans)|salonikian|hessaloni(?:ci|k(?:a|[ei]ans)))|tessalonik[iy]an)|T(?:essaloni(?:c(?:i|yan)|k(?:a|e(?:e|ans)|[iy]an)|ans)|salonikian|hessaloni(?:ci|k(?:a|[ei]ans)))|tessalonik[iy]an))|e(?:zyem(?:\\s*Tesalonikyen|\\.\\s*Tesalonikyen)|uxiemes\\s*Thesaloniciens))|P(?:ili(?:\\s*(?:Thes|Wathesalonike)|\\.\\s*(?:Thes|Wathesalonike))|a(?:ulus(?:'\\s*(?:2(?:\\s*Brev\\s*til\\s*Thessalonikerne|\\.\\s*Brev\\s*til\\s*Thessalonikerne)|Andet\\s*Brev\\s*til\\s*Thessalonikerne)|’\\s*(?:2(?:\\s*Brev\\s*til\\s*Thessalonikerne|\\.\\s*Brev\\s*til\\s*Thessalonikerne)|Andet\\s*Brev\\s*til\\s*Thessalonikerne))|vlova\\s*druga\\s*poslanica\\s*Solunjanima|l\\s*masodik\\s*levele\\s*a\\s*(?:Tesszalonikaiakhoz|thesszalonikaiakhoz)))|Se(?:cond(?:\\s*Th(?:ss|es(?:s|al(?:oni(?:an|ns|ons|[ci]ans)|lonians)|elon(?:ian|ains)|olonian))|\\.\\s*Th(?:ss|es(?:s|al(?:oni(?:an|ns|ons|[ci]ans)|lonians)|elon(?:ian|ains)|olonian))|[oa](?:\\s*Tessalonicesi|\\.\\s*Tessalonicesi))|gund(?:o(?:\\s*Tes(?:aloni[cs]enses|salonicenses)|\\.\\s*Tes(?:aloni[cs]enses|salonicenses))|a(?:\\s*Tessalonicenses|\\.\\s*Tessalonicenses)))|T(?:weede(?:\\s*T(?:ess|hessalonicenzen)|\\.\\s*T(?:essalonicenzen|hessalonicenzen))|oinen(?:\\s*(?:Tessalonikalais(?:ille|kirje)|Kirje\\s*tessalonikalaisille)|\\.\\s*(?:Tessalonikalais(?:ille|kirje)|Kirje\\s*tessalonikalaisille)))|Wathesalonike\\s*II|And(?:r(?:e(?:\\s*Tessaloniker|\\.\\s*Tessaloniker)|a(?:\\s*T(?:essalonikerbrevet|hessalonikerbrevet)|\\.\\s*T(?:essalonikerbrevet|hessalonikerbrevet)))|e(?:n(?:\\s*T(?:essalonikerne|hessalonikerbrev)|\\.\\s*T(?:essalonikerne|hessalonikerbrev))|t\\s*Thessalonikerbrev))|Masodik(?:\\s*T(?:esszalonika|hesszalonika)|\\.\\s*T(?:esszalonika|hesszalonika))|Zweite(?:\\s*Thessalonicher|\\.\\s*Thessalonicher|[nrs](?:\\s*Thessalonicher|\\.\\s*Thessalonicher))|Epist(?:ula\\s*II\\s*ad\\s*Thessalonicenses|ola\\s*di\\s*S\\.\\s*Paolo\\s*II\\s*a(?:'\\s*Tessalonicesi|’\\s*Tessalonicesi))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Thess"],
        testament: "n",
        prefix_group: 345
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:T(?:h(?:es(?:s|al(?:oni(?:a(?:n|id)|ns|ons|c(?:ans|iens)|ians|k(?:ian|asve))|lonians)|elon(?:ian|ains)|olonian)|sss|aissaluneekiyon)|es(?:s(?:z|aloni(?:c(?:i|e(?:si|n(?:s(?:es|kym)|zen))|yan)|k(?:a|e(?:[er]|ans)|[iy]an)|ans))|aloni(?:k(?:a|ian|yen)|c(?:zan|anom|enses)|senses))|salonikian)|Solun(?:skym|canom|janima)|i(?:\\s*Thesalonikasve|\\.\\s*Thesalonikasve)|List\\s*do\\s*Tesaloniczan|Kirje\\s*tessalonikalaisille)|\\.(?:\\s*(?:T(?:h(?:es(?:s|al(?:oni(?:a(?:n|id)|ns|ons|c(?:ans|iens)|ians|kasve)|lonians)|elon(?:ian|ains)|olonian)|sss|aissaluneekiyon)|es(?:s(?:z|aloni(?:k(?:er|alais(?:ille|kirje))|ce(?:si|n(?:s(?:es|kym)|zen))))|aloni(?:k(?:a|yen)|c(?:zan|anom|enses)|senses)))|Solun(?:skym|canom|janima)|List\\s*do\\s*Tesaloniczan|Kirje\\s*tessalonikalaisille)|o(?:\\s*Tesaloni[cs]enses|\\.\\s*Tesaloni[cs]enses))|tsln|T(?:hes(?:s|alonikian)|es(?:saloni(?:c(?:i|yan)|k(?:a|e(?:e|ans)|[iy]an)|ans)|alonikian)|salonikian)|st(?:\\s*Th(?:ss|es(?:s|al(?:oni(?:an|ns|ons|[ci]ans)|lonians)|elon(?:ian|ains)|olonian))|\\.\\s*Th(?:ss|es(?:s|al(?:oni(?:an|ns|ons|[ci]ans)|lonians)|elon(?:ian|ains)|olonian)))|o(?:\\s*Tes(?:aloni[cs]enses|salonicenses)|\\.\\s*Tes(?:aloni[cs]enses|salonicenses))|a(?:\\s*Tessalonicenses|\\.\\s*Tessalonicenses)|e(?:\\s*T(?:essalonicenzen|hessalonicenzen)|\\.\\s*T(?:essalonicenzen|hessalonicenzen)|r\\s*Thesaloniciens)|re(?:\\s*Thesaloniciens|\\.\\s*Thesaloniciens))|I(?:\\s*(?:T(?:h(?:es(?:s|al(?:oni(?:a(?:n|id)|ns|ons|c(?:ans|iens)|ians)|lonians)|elon(?:ian|ains)|olonian)|sss)|es(?:s(?:z|aloni(?:ce(?:si|n(?:s(?:es|kym)|zen))|kalais(?:ille|kirje)))|aloni(?:k(?:a|yen)|c(?:zan|anom|enses)|senses)))|Solun(?:skym|canom|janima)|List\\s*do\\s*Tesaloniczan|Kirje\\s*tessalonikalaisille)|\\.\\s*(?:T(?:h(?:es(?:s|al(?:oni(?:a(?:n|id)|ns|ons|c(?:ans|iens)|ians)|lonians)|elon(?:ian|ains)|olonian)|sss)|es(?:s(?:z|aloni(?:ce(?:si|n(?:s(?:es|kym)|zen))|kalais(?:ille|kirje)))|aloni(?:k(?:a|yen)|c(?:zan|anom|enses)|senses)))|Solun(?:skym|canom|janima)|List\\s*do\\s*Tesaloniczan|Kirje\\s*tessalonikalaisille))|P(?:r(?:v(?:ni(?:\\s*(?:Te|list\\s*(?:Solunskym|Tesalonickym))|\\.\\s*(?:Te|list\\s*(?:Solunskym|Tesalonickym)))|a(?:\\s*(?:Solun(?:skym|canom|janima)|Tesalonic(?:kym|anom)|kniha(?:\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom))|\\.\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom)))|poslanica\\s*Solunjanima)|\\.\\s*(?:Solun(?:skym|canom|janima)|Tesalonic(?:kym|anom)))|y(?:\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom)|list(?:\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom))|\\.\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom))))|\\.\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom))))|im(?:[oa](?:\\s*Tessalonicesi|\\.\\s*Tessalonicesi)|e(?:r(?:\\s*Tesaloni[cs]enses|\\.\\s*Tesaloni[cs]enses|o(?:\\s*Tesaloni[cs]enses|\\.\\s*Tesaloni[cs]enses))|ir[ao](?:\\s*Tessalonicenses|\\.\\s*Tessalonicenses)))|em(?:ye(?:\\s*Tesalonikyen|\\.\\s*Tesalonikyen)|ier(?:\\s*Thesaloniciens|es(?:\\s*Thesaloniciens|\\.\\s*Thesaloniciens))))|ierwsz[aey](?:\\s*(?:Tesaloniczan|List\\s*do\\s*Tesaloniczan)|\\.\\s*(?:Tesaloniczan|List\\s*do\\s*Tesaloniczan))|a(?:ulus(?:'\\s*1(?:\\s*Brev\\s*til\\s*Thessalonikerne|\\.\\s*Brev\\s*til\\s*Thessalonikerne)|’\\s*1(?:\\s*Brev\\s*til\\s*Thessalonikerne|\\.\\s*Brev\\s*til\\s*Thessalonikerne))|l\\s*elso\\s*levele\\s*a\\s*(?:Tesszalonikaiakhoz|thesszalonikaiakhoz)))|F(?:irst(?:\\s*Th(?:ss|es(?:s|al(?:oni(?:an|ns|ons|[ci]ans)|lonians)|elon(?:ian|ains)|olonian))|\\.\\s*Th(?:ss|es(?:s|al(?:oni(?:an|ns|ons|[ci]ans)|lonians)|elon(?:ian|ains)|olonian)))|orsta(?:\\s*T(?:essalonikerbrevet|hessalonikerbrevet)|\\.\\s*T(?:essalonikerbrevet|hessalonikerbrevet)))|K(?:wanza(?:\\s*The|\\.\\s*The)|ehillah\\s*in\\s*Thessalonika\\s*I)|Thes(?:[aeo]lonians|s(?:al(?:on(?:a(?:i(?:n|ans)|ns)|i(?:[ao](?:n|ans)|ns|c(?:ans|i[ae]ns|enses\\s*I)|ions)|eans|o(?:ans|ians)|ciens)|lonians)|[eo]lonians))|Avval(?:\\s*(?:T(?:saloni(?:k(?:i|ee)|cians)|essaloni(?:c(?:i|yan)|k(?:a|e(?:e|ans)|[iy]an)|ans)|hessaloni(?:ci|k(?:a|[ei]ans)))|tessalonik[iy]an)|T(?:saloni(?:k(?:i|ee)|cians)|essaloni(?:c(?:i|yan)|k(?:a|e(?:e|ans)|[iy]an)|ans)|hessaloni(?:ci|k(?:a|[ei]ans)))|tessalonik[iy]an)|Yek(?:\\s*(?:T(?:essaloni(?:ci|k(?:a|e(?:e|ans)|ian)|ans)|salonikian|hessaloni(?:ci|k(?:a|[ei]ans)))|tessalonik[iy]an)|T(?:essaloni(?:ci|k(?:a|e(?:e|ans)|ian)|ans)|salonikian|hessaloni(?:ci|k(?:a|[ei]ans)))|tessalonik[iy]an)|E(?:lso(?:\\s*T(?:esszalonika|hesszalonika)|\\.\\s*T(?:esszalonika|hesszalonika))|rste(?:\\s*Thessalonicher|\\.\\s*Thessalonicher|[nrs](?:\\s*Thessalonicher|\\.\\s*Thessalonicher))|erste(?:\\s*T(?:essalonicenzen|hessalonicenzen)|\\.\\s*T(?:essalonicenzen|hessalonicenzen))|pist(?:ula\\s*I\\s*ad\\s*Thessalonicenses|ola\\s*di\\s*S\\.\\s*Paolo\\s*I\\s*a(?:'\\s*Tessalonicesi|’\\s*Tessalonicesi))|nsimmainen(?:\\s*(?:Tessalonikalais(?:ille|kirje)|Kirje\\s*tessalonikalaisille)|\\.\\s*(?:Tessalonikalais(?:ille|kirje)|Kirje\\s*tessalonikalaisille)))|Barua\\s*ya\\s*Kwanza\\s*kwa\\s*Wathesalonike|Waraka\\s*wa\\s*Kwanza\\s*kwa\\s*Wathesalonik[ei]))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jer"],
        testament: "o",
        prefix_group: 346
      }, `(?:^|(?<=[^\\p{L}]))((?:Erm(?:'(?:ya|iah)|’(?:ya|iah)|i(?:a|ya|iya(?:h|ah))|e(?:i(?:a|yah)|y(?:a|ia(?:ah|h(?:-ha|a))))|maasa)|Jer(?:em|mmah|ami(?:ah|ha))|I(?:rm(?:'yaaha|’yaaha|i(?:a(?:'h|’h|[ah])|ya(?:h|ah))|e(?:ya[ah]|iyaah-ha))|eremia)|Y(?:rm(?:'yaa|’yaa|i(?:a(?:'h|’h|[ah])|yah|iyaah)|eya[ah])|irm(?:ayah|eiaah))|Hirem[iy]as|A(?:armi(?:yaa|iyah)|ermiiaah|rmiaah-ha)|y(?:irmiiyaa|armiyako\\s*pustak)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hag"],
        testament: "o",
        prefix_group: 347
      }, `(?:^|(?<=[^\\p{L}]))((?:Hag(?:g[iyea]|ya|ai\\s*\\(Hag\\))|Agge(?:o\\.|us)|Xaggay|Knjiga\\s*proroka\\s*Ageja|Proroctwo\\s*Aggieuszowe))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Cor"],
        testament: "n",
        prefix_group: 348
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|Kor(?:i(?:n(?:t|canima)|tasve)|ent|ynt(?:ow|ian))|i(?:\\s*Koritasve|\\.\\s*Koritasve)|e(?:\\s*Kori(?:tasve|ntasve)|\\.\\s*Kori(?:tasve|ntasve)))|\\.\\s*(?:C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|Kor(?:i(?:n(?:t|canima)|tasve)|ynt(?:ow|ian)|entyen))|qrnt|st(?:\\s*C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|\\.\\s*C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians)))|e(?:\\s*(?:Korint(?:h(?:e|ier)|ier)|Corint(?:iers|hiers))|\\.\\s*(?:Korint(?:h(?:e|ier)|ier)|Corint(?:iers|hiers)))|re(?:\\s*Corinthiens|\\.\\s*Corinthiens))|I(?:\\s*(?:C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|K(?:or(?:in(?:t|canima)|ynt(?:ow|ian)|entyen)|irje\\s*korinttilaisille))|\\.\\s*(?:C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|Kor(?:in(?:t|canima)|ynt(?:ow|ian)|entyen))|ka(?:\\s*1\\s*Sulat\\s*sa\\s*mga\\s*Corint(?:o|io)|-\\s*1\\s*Sulat\\s*sa\\s*mga\\s*Corint(?:o|io)))|P(?:r(?:v(?:ni(?:\\s*(?:K|list\\s*Korin(?:skym|tskym))|\\.\\s*(?:K|list\\s*Korin(?:skym|tskym)))|a(?:\\s*(?:Korin(?:t(?:skym|anom)|canima)|kniha(?:\\s*Korint(?:skym|anom)|\\.\\s*Korint(?:skym|anom))|poslanica\\s*Korincanima)|\\.\\s*Korin(?:t(?:skym|anom)|canima))|y(?:\\s*(?:Korint(?:skym|anom)|list(?:\\s*Korint(?:skym|anom)|\\.\\s*Korint(?:skym|anom)))|\\.\\s*Korint(?:skym|anom)))|emieres(?:\\s*Corinthiens|\\.\\s*Corinthiens))|ierwsz[ae]\\s*Korynt(?:ow|ian)|a(?:ulus(?:'\\s*1(?:\\s*Brev\\s*til\\s*Korintherne|\\.\\s*Brev\\s*til\\s*Korintherne)|’\\s*1(?:\\s*Brev\\s*til\\s*Korintherne|\\.\\s*Brev\\s*til\\s*Korintherne))|l\\s*elso\\s*levele\\s*a\\s*(?:Korintusiakhoz|korinthusiakhoz)))|Kwanza\\s*Kor|F(?:irst(?:\\s*C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|\\.\\s*C(?:or(?:i(?:n|th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|inthi(?:ans|ians))|th|n(?:th(?:i(?:ns|ans|ians)|ains)|i(?:th(?:a(?:ns|i(?:ns|ans))|ians)|nth(?:a(?:ns|ins)|ians)))|ri(?:th(?:ains|ians)|nth(?:ains|ians))|anthians)|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians)))|orsta(?:\\s*Korint(?:erbrevet|ierbrevet|h(?:erbrevet|ierbrevet))|\\.\\s*Korint(?:erbrevet|ierbrevet|h(?:erbrevet|ierbrevet)))|yrra\\s*bref\\s*Pals\\s*til\\s*Korintumanna)|Corinthian(?:s|[ao]s)|Avval(?:\\s*Corint(?:h|ians)|Corint(?:h|ians))|Yek(?:\\s*Corinthian|Corinthian)|ad\\s*Corinthios\\s*I|E(?:erste(?:\\s*(?:Korint(?:h(?:e|ier)|ier)|Corint(?:iers|hiers))|\\.\\s*(?:Korint(?:h(?:e|ier)|ier)|Corint(?:iers|hiers)))|lso(?:\\s*Korinthusiakhoz|\\.\\s*Korinthusiakhoz)|pist(?:ula\\s*I\\s*ad\\s*Corinthios|ola\\s*di\\s*S\\.\\s*Paolo\\s*I\\s*a(?:'\\s*Corinti|’\\s*Corinti)))|Barua\\s*ya\\s*Kwanza\\s*kwa\\s*Wakorintho|Waraka\\s*wa\\s*Kwanza\\s*kwa\\s*Wakorint(?:o|ho)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Isa"],
        testament: "o",
        prefix_group: 349
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:sa(?:i(?:e|as)|jas(?:'\\s*Bog|’\\s*Bog))|zsaias)|I(?:s(?:i(?:[ai](?:ha|[ai](?:ha|[ai]ha))|yaasa)|ha(?:'ya|’ya|ya|iyah|cyaah))|zajasza)|Yes(?:aya|hayahu)|Jesa(?:ia|ja(?:n|s\\s*bok|bok(?:a|en)))|Liv\\s*Ezayi\\s*a))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mal"],
        testament: "o",
        prefix_group: 350
      }, `(?:^|(?<=[^\\p{L}]))((?:M(?:a(?:l(?:'a(?:aki|khi\\s*\\(Mal\\))|’a(?:aki|khi\\s*\\(Mal\\))|ch|a(?:c|qu|k(?:i|e[ey])|aki|hi(?:a|ja)))|alaki[ei])|ilkkiyaasa)|malaki|K(?:itab\\s*Nabi\\s*Maleakhi|njiga\\s*proroka\\s*Malahije)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Judg"],
        testament: "o",
        prefix_group: 351
      }, `(?:^|(?<=[^\\p{L}]))((?:Ju(?:d(?:ges|ecatori)|eces|izes)|Ivezes\\.|R(?:ichter|echters)|S(?:edziow|udcovia)|K(?:\\s*sudcov|\\.\\s*sudcov|itab\\s*Hakim-Hakim)|Barn(?:-wyr|wyr)|Waamuzi|Hak(?:-hak\\.|\\.-hak\\.)|Dom(?:mernes|arabokin)|A\\s*birak\\s*konyve|Mga\\s*Maghuhukom|Tuomarien\\s*kirja|nyayakarttaharuko\\s*pustak))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["John"],
        testament: "n",
        prefix_group: 352
      }, `(?:^|(?<=[^\\p{L}]))((?:\\(John\\)\\s*He\\s*Shows\\s*Goodwill\\s*Tells\\s*the\\s*Good\\s*Story|S(?:\\.\\s*John|t(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh))|aint(?:\\s*Jo(?:h[mn]|nh)|\\.\\s*Jo(?:h[mn]|nh)))|E(?:w(?:\\s*Jana|\\.\\s*Jana|angelia\\s*(?:Jana|wg\\s*sw(?:\\s*Jana|\\.\\s*Jana)))|l\\s*Evangelio\\s*de\\s*J[au][au]n|van(?:geli(?:um\\s*(?:podle\\s*Jana|nach(?:\\s*Johannes|\\.\\s*Johannes))|e(?:\\s*volgens\\s*Johannes|t\\s*etter\\s*Johannes))|jelium\\s*Podla\\s*Jana)|VANGELO\\s*DI\\s*S\\.\\s*GIOVANNI|L\\s*EVANGELIO\\.\\s*SEGVN\\s*S\\.\\s*IOAN\\.|banghelyo\\s*ayon\\s*kay\\s*San\\s*Juan)|J(?:o(?:vanu|hanne(?:s(?:\\s*Evangelium|evangeli(?:um|et))|ksen\\s*evankeliumi))|anos\\s*evangeliuma)|Yo(?:han(?:es|a(?:ah|n\\s*\\(John\\))|nah)|o(?:xanaa|hanaah))|yohanane|Gospel\\s*(?:of(?:\\s*(?:Jo(?:h[mn]|nh)|S(?:t(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))|aint(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))))|\\.\\s*Jo(?:h[mn]|nh))|according\\s*to(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h[mn]|nh))|S(?:t(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))|aint(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))))|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h[mn]|nh))))|The\\s*Gospel\\s*(?:of(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|S(?:t(?:\\s*J[hn]|\\.\\s*J[hn])|aint(?:\\s*J[hn]|\\.\\s*J[hn])))|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))|according\\s*to(?:\\s*(?:J(?:[hn]|o(?:h|on|phn)|phn)|S(?:t(?:\\s*J[hn]|\\.\\s*J[hn])|aint(?:\\s*J[hn]|\\.\\s*J[hn])))|\\.\\s*J(?:[hn]|o(?:h|on|phn)|phn)))|Injili\\s*ya\\s*Yohan[ae]|Ungjilli\\s*i\\s*Gjonit|AZ\\s*OROMHIR\\s*JANOS\\s*SZERINT|Het\\s*(?:Evangelie\\s*van\\s*Johannes|evangelie\\s*naar\\s*Johannes)|Mabuting\\s*Balita\\s*ayon\\s*kay\\s*San\\s*Juan))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Col"],
        testament: "n",
        prefix_group: 353
      }, `(?:^|(?<=[^\\p{L}]))((?:Colos(?:s|as|en(?:i|ses)|i(?:a(?:ns|id)|ons))|Kol(?:os(?:e|s(?:[ae]|i(?:y|anian)|ze(?:ieknek|beliekhez))|a[nsy]|i[ay]|kym|yen)|usi(?:ans|y(?:an(?:s|un|ians)|unians)))|Wakolosai|Mga\\s*Colosense|S(?:\\.\\s*Pavlo\\s*a\\s*los\\s*Colos\\.|ulat\\s*sa\\s*mga\\s*[CK]olonsense)|kalass(?:aikarams\\s*patra|iharulai\\s*patra)|Bref\\s*Pals\\s*til\\s*Kolossumann|P(?:al\\s*levele\\s*a\\s*Kolosszeiakhoz|oslannja\\s*apostola\\s*Pavla\\s*do\\s*kolosjan)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Bar"],
        testament: "a",
        prefix_group: 354
      }, `(?:^|(?<=[^\\p{L}]))((?:Ba(?:ru(?:ch|k(?:[hu]|in|s(?:\\s*(?:bok|Bog)|bok)))|arukin\\s*kirja)|Kniha\\s*Barukova))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Neh"],
        testament: "o",
        prefix_group: 355
      }, `(?:^|(?<=[^\\p{L}]))((?:N(?:e(?:emi(?:a|ja)|h(?:mya|amiah|em(?:ia(?:-ya|[hsne]|[ai]h|bok)|jas|yah)|imia(?:h|[ai]h)))|ah(?:emyah|imiyaa))|Kitab\\s*Nehemya))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hab"],
        testament: "o",
        prefix_group: 356
      }, `(?:^|(?<=[^\\p{L}]))((?:Hab(?:a(?:k(?:ak|u[kc]|k(?:ak|u[kc]|ook)|ook)|c(?:ac|u(?:c|que)|vc\\.|kuk|cuc|ook)|quq)|bak(?:[au]kk|k[au]kk))|habak(?:uk|kuk)|Abakuka|Liv\\s*Abakik\\s*la|Proroctwo\\s*Abakukowe|Knjiga\\s*proroka\\s*Avakuma))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Tim"],
        testament: "n",
        prefix_group: 357
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*Timot(?:[hye]|i(?:us|yos))|\\.\\s*Timot(?:[hye]|ius)|st(?:\\s*Timot[hy]|\\.\\s*Timot[hy])|Timota(?:os|ios)|e(?:\\s*Timotheus|\\.\\s*Timotheus)|re(?:\\s*Timothee|\\.\\s*Timothee))|I(?:\\s*(?:Timot(?:[hye]|ius)|Kirje\\s*Timoteukselle)|\\.\\s*Timot(?:[hye]|ius))|P(?:r(?:v(?:ni(?:\\s*(?:T(?:m|im)|list\\s*Tim(?:ote(?:ovi|jovi)|eteovi))|\\.\\s*(?:T(?:m|im)|list\\s*Tim(?:ote(?:ovi|jovi)|eteovi)))|a(?:\\s*(?:Timote(?:j(?:u|ovi)|ovi)|kniha(?:\\s*Timote(?:ovi|jovi)|\\.\\s*Timote(?:ovi|jovi))|poslanica\\s*Timoteju)|\\.\\s*Timote(?:j(?:u|ovi)|ovi))|y(?:\\s*(?:Timote(?:ovi|jovi)|list(?:\\s*Timote(?:ovi|jovi)|\\.\\s*Timote(?:ovi|jovi)))|\\.\\s*Timote(?:ovi|jovi)))|emieres(?:\\s*Timothee|\\.\\s*Timothee))|ierwsz[aey](?:\\s*Tymoteusza|\\.\\s*Tymoteusza)|a(?:l\\s*elso\\s*levele\\s*Timoteushoz|ulus(?:'\\s*1(?:\\s*Brev\\s*til\\s*Timotheus|\\.\\s*Brev\\s*til\\s*Timotheus)|’\\s*1(?:\\s*Brev\\s*til\\s*Timotheus|\\.\\s*Brev\\s*til\\s*Timotheus))))|YekTimoth(?:y|e[ou]s)|F(?:irst(?:\\s*Timot[hy]|\\.\\s*Timot[hy])|orsta(?:\\s*Timot(?:eusbrevet|heosbrevet)|\\.\\s*Timot(?:eusbrevet|heosbrevet))|yrra\\s*bref\\s*Pals\\s*til\\s*Timoteusar)|Avval(?:Timot(?:e(?:o|us)|h(?:y|a(?:os|eus|ios)|e[ou]s)|a(?:os|ios))|stTimothy)|ad\\s*Timotheum\\s*I|E(?:rste(?:\\s*Timotheus|\\.\\s*Timotheus|[nrs](?:\\s*Timotheus|\\.\\s*Timotheus))|lso(?:\\s*Timot(?:heosz|eus(?:hoz|nak))|\\.\\s*Timot(?:heosz|eus(?:hoz|nak)))|pist(?:ula\\s*I\\s*ad\\s*Timotheum|ol[ae]\\s*di\\s*S\\.\\s*Paolo\\s*I\\s*a\\s*Timoteo))|Kwanza(?:\\s*Timotheo|\\.\\s*Timotheo)|Barua\\s*ya\\s*Kwanza\\s*kwa\\s*Timotheo|Waraka\\s*wa\\s*Kwanza\\s*kwa\\s*Timotheo))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Dan"],
        testament: "o",
        prefix_group: 358
      }, `(?:^|(?<=[^\\p{L}]))((?:Dan(?:i(?:’el\\s*\\(Daniel\\)|el(?:\\s*profeta\\s*konyve|[aei]|s\\s*(?:bok|Bog))|ya[ei]lh)|ya[ei]lh)|daniyalko|Liv\\s*Danyel\\s*la|K(?:itab\\s*Nabi\\s*Daniel|njiga\\s*proroka\\s*Danila)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["SgThree"],
        testament: "a",
        prefix_group: 359
      }, `(?:^|(?<=[^\\p{L}]))((?:Song\\s*(?:Three|of\\s*(?:Three|3\\s*(?:Jews|You(?:ths|ng\\s*Men)|Holy\\s*Children)|the\\s*(?:Three|3\\s*(?:Jews|You(?:ths|ng\\s*Men)|Holy\\s*Children))))|Tres\\s*Jovenes|Cant(?:i(?:co\\s*d(?:os\\s*(?:3\\s*Jovens|Tres\\s*Jovens)|ei\\s*tre\\s*(?:fanciulli|giovani\\s*nella\\s*fornace))|que\\s*des\\s*(?:3\\s*Enfants|Trois\\s*Enfants))|o\\s*de\\s*los\\s*3\\s*Jovenes|area\\s*celor\\s*trei\\s*(?:evrei|tineri))|H(?:imno\\s*de\\s*los\\s*3\\s*Jovenes|ymnus\\s*trium\\s*puerorum|arom\\s*fiatalember\\s*eneke)|Ge(?:sang\\s*der\\s*drei\\s*(?:Ma(?:nner|enner)|im\\s*Feuerofen)|zang\\s*der\\s*drie\\s*mannen\\s*in\\s*het\\s*vuur)|Kolmen\\s*(?:miehen\\s*kiitosvirsi|nuoren\\s*miehen\\s*ollessa\\s*tulisessa\\s*patsissa)|Awit\\s*ng\\s*Tatlong\\s*Kabataang\\s*Banal|Piesen\\s*mladencov\\s*v\\s*ohnivej\\s*peci))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["EpJer"],
        testament: "a",
        prefix_group: 360
      }, `(?:^|(?<=[^\\p{L}]))((?:Surat\\s*Yeremia|Barua\\s*ya\\s*Yeremia|Lettera\\s*di\\s*Geremia|Epistola\\s*Dedicatoria))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Bel"],
        testament: "a",
        prefix_group: 361
      }, `(?:^|(?<=[^\\p{L}]))((?:Si\\s*Bel\\s*at\\s*ang\\s*Dragon|Istoria\\s*(?:Balaurului|omorarii\\s*balaurului\\s*si\\s*a\\s*sfaramarii\\s*lui\\s*Bel)|D(?:ewa\\s*Bel\\s*dan\\s*Naga\\s*Babel|aniel,\\s*Bel,\\s*and\\s*the\\s*Snake)|Bel\\s*og\\s*dragen\\s*i\\s*Babylon))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lev"],
        testament: "o",
        prefix_group: 362
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:L(?:e[vbf]|a(?:w|v(?:[iy]|ayan|v(?:ian|yian))|a(?:w|ivyavyavastha))|iviticus)|K(?:pl|a(?:pl|imaman)|olmas(?:\\s*Mooseksen|\\.\\s*Mooseksen)|itabu\\s*cha\\s*Tatu\\s*cha\\s*Musa)|l(?:aw|ewiy)|3(?:\\s*(?:Mo(?:[sjz]|os)|k(?:\\s*Mojzisova|\\.\\s*Mojzisova|niha\\s*Mojzisova)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|\\.\\s*(?:Mo(?:se|jz|oseksen)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|kniha\\s*Mojzisova)|Mos|e(?:\\s*Moseboken|\\.\\s*Moseboken))|Imamat|Va[yj]ikra|Wajikra|Tre(?:dje(?:\\s*Mos|\\.\\s*Mos)|tia(?:\\s*(?:Mojzisova|kniha(?:\\s*Mojzisova|\\.\\s*Mojzisova))|\\.\\s*Mojzisova))|Dritte(?:\\s*(?:Mose|Buch\\s*Mose)|\\.\\s*(?:Mose|Buch\\s*Mose)|[ns](?:\\s*(?:Mose|Buch\\s*Mose)|\\.\\s*(?:Mose|Buch\\s*Mose))|r(?:\\.\\s*(?:Mose|Buch\\s*Mose)|\\s*Buch\\s*Mose))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Wis"],
        testament: "a",
        prefix_group: 363
      }, `(?:^|(?<=[^\\p{L}]))((?:Wi(?:s|jsheid)|S(?:Sal|a(?:jes|lomon|pien(?:t|za)|b(?:iduria|edoria))|olomon)|Visd|Bolcs|Urtia|K(?:lm\\s*Sol|a(?:runungan|wicaksanan\\s*Salomo)|ebij(?:\\s*Salomo|aksanaan))|H(?:ekima|ikmat\\s*Salomo)|Doethineb|Cartea\\s*Intelepciunii))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lam"],
        testament: "o",
        prefix_group: 364
      }, `(?:^|(?<=[^\\p{L}]))((?:Lam|Hlj|K(?:\\s*narekov|\\.\\s*narekov|l(?:a(?:g|agl)|gl)|niha(?:\\s*nar(?:ku|ekov)|\\.\\s*narekov)|idung\\s*Pa(?:sambat|ngadhuh))|P(?:l(?:a(?:c|ng)|enn)|a(?:naghoy|gbangotan))|T(?:reny|uz(?:aljke|balice))|Ratap|N(?:areky|ooha-ha)|Zalosp|Baroor|M(?:a(?:rath(?:'iy|’iy|i)|ombolezo)|ga\\s*Pagbangutan)|wilapgit|So(?:ug(?:-na(?:ame|me(?:-(?:y|ee|ha)|[eh]))|naame(?:-ee|h))|gh-naameh)|V(?:ilapageet|alitusvirret)|Aklat\\s*ng\\s*Pa(?:gtaghoy|nanaghoy)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rev"],
        testament: "n",
        prefix_group: 365
      }, `(?:^|(?<=[^\\p{L}]))((?:R(?:e(?:v|belasyon)|ivelazione)|Z(?:j(?:v|av|eveni)|bu)|Ilm|A(?:p(?:o[ck]|enbaring)|benbaring(?:en|sbogen))|G(?:ipa|weledig(?:eth|aeth\\s*Ioan))|Wahyu|U(?:funuo|ppenbarelseboken)|Da(?:tgudd|dguddiad\\s*Ioan)|Hisgalus|Maka(?:ashf|she(?:f|phi))|m(?:ak(?:a(?:sh(?:fe|a(?:f(?:[io]|eh)|afi)|eef|hfe)|hshfe|a(?:ashfe|shefa))|hsafe|sha(?:f(?:e|ah)|afe))|ukashef(?:e|ah|i[aei]))|J(?:elenesek|ohs(?:\\s*Abenbaring|\\.\\s*Abenbaring))|O(?:b(?:'javlennja\\s*Ivana\\s*Bohoslova|’javlennja\\s*Ivana\\s*Bohoslova|jawienie)|tkrivenje|p(?:enbaring|inberunarbokin)|ffenbarung)|Ks(?:\\s*Objawienia|\\.\\s*Objawienia|ieg[ai](?:\\s*Objawienia|\\.\\s*Objawienia))|prakatikaran|P(?:ahayag\\s*kay\\s*Juan|rakashaitavakya)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["PrMan"],
        testament: "a",
        prefix_group: 366
      }, `(?:^|(?<=[^\\p{L}]))((?:Pr(?:\\.\\s*Man|M)|Or(?:\\s*Man|\\.\\s*Man|atio\\s*Manassae)|Man(?:\\s*ru|as(?:e|ye|s(?:e|ze\\s*imaja)))|Geb\\s*Man|Doa(?:\\s*Man|Man)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ruth"],
        testament: "o",
        prefix_group: 367
      }, `(?:^|(?<=[^\\p{L}]))((?:R(?:th|u(?:t|u[td])|oot)|Uru|Liv\\s*Rit\\s*la))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Isa"],
        testament: "o",
        prefix_group: 368
      }, `(?:^|(?<=[^\\p{L}]))((?:I(?:-sa-gia|s(?:[ah]|i(?:y|[ai](?:h|[ai](?:h|[ai]h))|ha)|sah)|za(?:jas|i(?:as|ja))|yshayaa)|E(?:z(?:s|ayi)|s(?:a(?:[iy]|jas)|ha(?:'yaa|’yaa|y(?:aa|yah)|iyah))|ysha(?:'yaa|’yaa|y(?:aa|yah)|iyah))|Jesaja|Yeshayah|yashaayaah))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Sam"],
        testament: "o",
        prefix_group: 369
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:\\s*Sm|\\.\\s*(?:S(?:am|ma)|de\\s*Samvel\\.))|1(?:\\s*S(?:am|ma|hamooael)|\\.\\s*(?:S(?:am|ma|hamooael)|Knjiga\\s*Samuilova)|Sam|s(?:mu|t(?:\\s*S(?:am|ma)|\\.\\s*S(?:am|ma)))|e\\s*Sam|[ao](?:\\s*Reinos|\\.\\s*Reinos))|S(?:amu(?:[ae]l|u(?:'eel\\s*Kowaad|’eel\\s*Kowaad))|emuel\\s*Yang\\s*Pertama)|E(?:lso\\s*Sam|erste\\s*Sam)|First(?:\\s*S(?:am|ma)|\\.\\s*S(?:am|ma))|AvvalSam|Yek(?:\\s*sam(?:u(?:'il|’il|il|wil)|o(?:eil|uel|w(?:il|eyl)))|sam(?:u(?:'il|’il|il|wil)|o(?:eil|uel|w(?:il|eyl))))|Kwanza(?:\\s*Sam|\\.\\s*Sam)|Pr(?:emye(?:\\s*(?:Samyel|liv\\s*Samyel\\s*la)|\\.\\s*Samyel)|imeir[ao](?:\\s*Reinos|\\.\\s*Reinos))|Cartea\\s*(?:I\\s*a\\s*Regilor|intai\\s*a\\s*Regilor)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezra"],
        testament: "o",
        prefix_group: 370
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:z[rd]|s(?:ra|dr))|e(?:zr|dzra)|Cesr|Izir|Aejra))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Prov"],
        testament: "o",
        prefix_group: 371
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:r(?:[ovz]|is|ypovisti)|o(?:rverb(?:s|ios)|verbios|slovice)|woveb\\s*Yo|anultihon|eldabeszedek)|S(?:pr|ananlasku(?:t|jen))|Izr|Le(?:m|emiso)|Or(?:ds|overbs)|M(?:ith|ethali|ga\\s*Kawikaan|aahmaahyadii)|Am(?:\\s*(?:sal|thal)|sa(?:l|al)|th(?:a(?:l|[ae]l)|el))|Hikmatah|Di(?:ar(?:ebion|hebion)|harebion)|nitisutre|hi(?:kmata-ha|topadesko)|Fjalet\\s*e\\s*urta|Wulang\\s*Bebasan))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eccl"],
        testament: "o",
        prefix_group: 372
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:c(?:l|cl)|k(?:l|kle(?:zijast|siastes))|ranchchaa)|Pr(?:e[dg]|ad)|K(?:az(?:n|atel)|ohelet)|M(?:a(?:nga|gwawali)|hubiri)|Jam(?:\\s*ae|'a|’a|3a|a(?:'a|’a|a|ih))|Sa(?:arn|bhopadeshak)|Coelet|Qo(?:elet|helet)|F(?:ilozof|orkynneren)|Alkhatib|upadesak|Oratorul|Wacdiyah(?:a|ii)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezek"],
        testament: "o",
        prefix_group: 373
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:z(?:[ekq]|i(?:k(?:el|iel)|e(?:k(?:el|iel)|qu(?:el|iel))|i(?:kel|qu(?:el|iel))|qu(?:el|iel)))|x(?:e(?:kel|ekel|ik(?:el|iel))|i(?:k(?:el|iel)|[ei]kel))|se(?:k[iy]el|ciel))|Y(?:e(?:z|heskiel|xesqeel)|ahejakel)|H(?:iz|esek)|yahedzkel))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zeph"],
        testament: "o",
        prefix_group: 374
      }, `(?:^|(?<=[^\\p{L}]))((?:Z(?:ph|e[pf]|a(?:fania|phania)|of(?:-nia|ani(?:a|yah)|en(?:ya|iya)|in[iy]a|onias))|S(?:zof|e(?:f(?:f|an(?:i(?:a|ja)|ja|yaah))|p(?:h|anias))|o(?:fo|phoni[ae])|apanyah)|Tefania|sapanyah|Dhofeniyah))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zech"],
        testament: "o",
        prefix_group: 375
      }, `(?:^|(?<=[^\\p{L}]))((?:Z(?:a[ckh]|ch|e[ck])|S(?:a(?:kar[ij]a|charja)|e(?:chareia|karyaah))|Jakaryah|jakariya|Xa-cha-ri-a))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mark"],
        testament: "n",
        prefix_group: 376
      }, `(?:^|(?<=[^\\p{L}]))((?:M(?:r[kc]|ar(?:[kcq]|ek|akus))|S(?:t(?:\\s*M(?:r|ar)|\\.\\s*M(?:r|ar))|aint(?:\\s*M(?:r|ar)|\\.\\s*M(?:r|ar)))|Ew\\s*Mar|Gospel\\s*(?:of(?:\\s*(?:M(?:r|ar)|S(?:t(?:\\s*Mk|\\.\\s*Mk)|aint(?:\\s*Mk|\\.\\s*Mk)))|\\.\\s*M(?:r|ar))|according\\s*to(?:\\s*(?:M(?:[rk]|ar)|S(?:t(?:\\s*Mk|\\.\\s*Mk)|aint(?:\\s*Mk|\\.\\s*Mk)))|\\.\\s*M(?:[rk]|ar)))|The\\s*Gospel\\s*of(?:\\s*Mk|\\.\\s*Mk)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Luke"],
        testament: "n",
        prefix_group: 377
      }, `(?:^|(?<=[^\\p{L}]))((?:L(?:u(?:-ca|[kcq]|wc|uk)|lu|o(?:[kq]aa[ht]|oqa[ah]))|S(?:t(?:\\s*L[ku]|\\.\\s*L[ku])|aint(?:\\s*L[ku]|\\.\\s*L[ku]))|Gospel\\s*(?:of(?:\\s*L[ku]|\\.\\s*L[ku])|according\\s*to(?:\\s*L[ku]|\\.\\s*L[ku]))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rom"],
        testament: "n",
        prefix_group: 378
      }, `(?:^|(?<=[^\\p{L}]))((?:R(?:m[ns]|o(?:[ms]|[eo]m|amns)|u(?:m|ueinieit)|zym|pmans|im(?:an[uo]m|skym|ljanima)|hufeiniaid)|Women\\s*Yo|Poslannja\\s*apostola\\s*Pavla\\s*do\\s*rymljan))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Kgs"],
        testament: "o",
        prefix_group: 379
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:R(?:[sey]|aj|ois)|K(?:gs|o[en]|r(?:l|al)|ngs|i(?:gs|n[gs]|ralyok)|s(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)|iega(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)))|un(?:gaboken|inkaiden\\s*kirja))|Fal|Hari|Bren|Cariv|Wafalme|Imparati|Pad(?:shah[ao]n|eshah(?:[ao]n|nan))|Mbreterve|[ie](?:\\s*Mbreterve|\\.\\s*Mbreterve)|kniha\\s*kralovska)|\\.(?:\\s*(?:R(?:e|ois|aja-raja)|K(?:gs|o[en]|ngs|i(?:gs|n[gs]|ralyok)|ral|s(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)|iega(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)))|un(?:gaboken|in(?:gasten\\s*kirja|kaiden\\s*kirja)))|Fal|Cariv|Wafalme|Imparati|Mbreterve|Bren(?:inoedd|hinoedd)|kniha\\s*kralovska)|o(?:\\s*Reyes|\\.\\s*Reyes))|R(?:j|aj)|Kgs|e(?:\\s*(?:Kon|Rois)|\\.\\s*(?:Kon|Rois)|me(?:\\s*Rois|\\.\\s*Rois))|nd(?:\\s*K(?:gs|i[ng]|n[gs])|\\.\\s*K(?:gs|i[ng]|n[gs]))|a(?:\\s*Reis|\\.\\s*Reis)|o(?:\\s*Re(?:is|yes)|\\.\\s*Re(?:is|yes))|d(?:\\s*Rois|\\.\\s*Rois|e(?:\\s*Rois|\\.\\s*Rois))|Pad(?:shah[ao]n|eshah(?:[ao]n|nan)))|I(?:I(?:\\s*(?:K(?:[ginsro]|uninkaiden)|Raj|Imp|Hari|Wa\\s*Yo|Mga\\s*Hari|Boqorradii)|\\.\\s*(?:K(?:[ro]|i[ngr]|n[gs]|uninkaiden)|Imp|Hari|Mga\\s*Hari|Boqorradii))|V(?:\\s*(?:Re(?:gi|inos)|Ks(?:\\s*Krolewska|\\.\\s*Krolewska|iega(?:\\s*Krolewska|\\.\\s*Krolewska)))|\\.\\s*(?:Re(?:gi|inos)|Ks(?:\\s*Krolewska|\\.\\s*Krolewska|iega(?:\\s*Krolewska|\\.\\s*Krolewska)))))|4(?:\\s*(?:Re(?:gi|inos)|K(?:ings|s(?:\\s*Krolewska|\\.\\s*Krolewska|iega(?:\\s*Krolewska|\\.\\s*Krolewska))|ongerigernes\\s*Bog)|Mbreterve|[ie](?:\\s*Mbreterve|\\.\\s*Mbreterve))|\\.\\s*(?:Re(?:gi|inos)|Mbreterve|K(?:s(?:\\s*Krolewska|\\.\\s*Krolewska|iega(?:\\s*Krolewska|\\.\\s*Krolewska))|ongerigernes\\s*Bog))|[ao](?:\\s*Reinos|\\.\\s*Reinos))|S(?:e(?:cond(?:\\s*K[gins]|\\.\\s*K[gins]|[oa](?:\\s*Re|\\.\\s*Re))|gund(?:a(?:\\s*Reis|\\.\\s*Reis)|o(?:\\s*Re(?:is|yes)|\\.\\s*Re(?:is|yes))))|tvrta(?:\\s*(?:Kralov|kniha(?:\\s*Kralov|\\.\\s*Kralov))|\\.\\s*Kralov))|D(?:ovomKgs|e(?:zyem(?:\\s*(?:Wa|liv\\s*Wa\\s*yo)|\\.\\s*Wa)|uxieme(?:\\s*Rois|\\.\\s*Rois|s(?:\\s*Rois|\\.\\s*Rois)))|ru(?:ga(?:\\s*(?:K(?:s(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)|iega(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)))|r(?:olewska|aljevima))|knjiga\\s*o\\s*Kraljevima)|\\.\\s*Kr(?:olewska|aljevima))|hy\\s*list(?:\\s*Kralov|\\.\\s*Kralov)))|T(?:weede(?:\\s*Kon|\\.\\s*Kon)|oinen(?:\\s*Kuninkaiden\\s*kirja|\\.\\s*Kuninkaiden\\s*kirja))|And(?:r(?:e(?:\\s*Kong|\\.\\s*Kong)|a(?:\\s*K(?:ungaboken|onungaboken)|\\.\\s*K(?:ungaboken|onungaboken)))|en(?:\\s*Kongebog|\\.\\s*Kongebog))|Ki(?:ralyok\\s*II|tab(?:\\s*Raja-Raja\\s*Yang\\s*Kedua|u\\s*cha\\s*Pili\\s*cha\\s*Wafalme))|M(?:'lakhim\\s*Bet\\s*\\(2\\s*Ki\\)|’lakhim\\s*Bet\\s*\\(2\\s*Ki\\)|elachim\\s*Bais|asodik(?:\\s*Kiralyok|\\.\\s*Kiralyok))|Quart[ao](?:\\s*Reinos|\\.\\s*Reinos)|Zweite[rs](?:\\s*Ko(?:nige|enige)|\\.\\s*Ko(?:nige|enige))|C(?:artea\\s*(?:IV\\s*a\\s*Regilor|a\\s*patra\\s*a\\s*Regilor)|zwarta\\s*Ks(?:\\s*Krolewska|\\.\\s*Krolewska|iega(?:\\s*Krolewska|\\.\\s*Krolewska)))|Boqorradii\\s*Labaad|Fjerde(?:\\s*Kongerigernes\\s*Bog|\\.\\s*Kongerigernes\\s*Bog)|Het\\s*Tweede\\s*Boek\\s*der\\s*Koningen))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Kgs"],
        testament: "o",
        prefix_group: 380
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:R(?:[sey]|aj|ois)|K(?:gs|o[en]|r(?:l|al)|ngs|i(?:gs|n[gs]|ralyok)|s(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)|iega(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)))|un(?:gaboken|inkaiden\\s*kirja))|Fal|Hari|Bren|Cariv|Wafalme|Imparati|Pad(?:shah[ao]n|eshah(?:[ao]n|nan))|Mbreterve|[ie](?:\\s*Mbreterve|\\.\\s*Mbreterve)|kniha\\s*kralovska)|\\.(?:\\s*(?:R(?:e|ois|aja-raja)|K(?:gs|o[en]|ngs|i(?:gs|n[gs]|ralyok)|ral|s(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)|iega(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)))|un(?:gaboken|in(?:gasten\\s*kirja|kaiden\\s*kirja)))|Fal|Cariv|Wafalme|Imparati|Mbreterve|Bren(?:inoedd|hinoedd)|kniha\\s*kralovska)|o(?:\\s*Reyes|\\.\\s*Reyes))|R(?:j|aj)|Kgs|st(?:\\s*K[gins]|\\.\\s*K[gins])|e(?:\\s*Kon|\\.\\s*Kon|r(?:\\s*Rois|\\.\\s*Rois|e(?:\\s*Rois|\\.\\s*Rois)))|a(?:\\s*Reis|\\.\\s*Reis)|o(?:\\s*Re(?:is|yes)|\\.\\s*Re(?:is|yes))|Pad(?:shah[ao]n|eshah(?:[ao]n|nan)))|I(?:\\s*(?:R(?:e|ois)|K(?:gs|i[ngr]|n[gs]|on|ral|s(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)|iega(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)))|uninkaiden\\s*kirja)|Fal|Cariv|Wafalme|Imparati|a\\s*Imparatilor|kniha\\s*kralovska)|\\.\\s*(?:R(?:e|ois)|K(?:gs|on|ngs|i(?:gs|n[gs]|ralyok)|ral|s(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)|iega(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)))|uninkaiden\\s*kirja)|Fal|Cariv|Wafalme|Imparati|Bren(?:inoedd|hinoedd)|de\\s*los\\s*Reyes\\.|kniha\\s*kralovska))|3(?:\\s*(?:Re(?:gi|inos)|K(?:ings|s(?:\\s*Krolewska|\\.\\s*Krolewska|iega(?:\\s*Krolewska|\\.\\s*Krolewska))|ongerigernes\\s*Bog)|Mbreterve|[ie](?:\\s*Mbreterve|\\.\\s*Mbreterve))|\\.\\s*(?:Re(?:gi|inos)|Mbreterve|K(?:s(?:\\s*Krolewska|\\.\\s*Krolewska|iega(?:\\s*Krolewska|\\.\\s*Krolewska))|ongerigernes\\s*Bog))|[ao](?:\\s*Reinos|\\.\\s*Reinos))|R(?:egum\\s*I|aja-raja\\s*Yang\\s*Pertama)|F(?:irst(?:\\s*K[gins]|\\.\\s*K[gins])|orsta(?:\\s*K(?:ungaboken|onungaboken)|\\.\\s*K(?:ungaboken|onungaboken))|yrri\\s*bok\\s*konunganna)|P(?:r(?:im(?:[oa](?:\\s*Re|\\.\\s*Re)|e(?:r(?:\\s*Reyes|\\.\\s*Reyes|o(?:\\s*Reyes|\\.\\s*Reyes))|ir[ao](?:\\s*Reis|\\.\\s*Reis)))|em(?:ye(?:\\s*(?:Wa|liv\\s*Wa\\s*yo)|\\.\\s*Wa)|ier(?:\\s*Rois|\\.\\s*Rois|[es](?:\\s*Rois|\\.\\s*Rois))))|ierwsz(?:y(?:\\s*K(?:s(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)|iega(?:\\s*Krol(?:ow|ewska)|\\.\\s*Krol(?:ow|ewska)))|rolewska)|\\.\\s*Krolewska)|[ae]\\.\\s*Krolewska))|Una\\s*Hari|A(?:\\s*kiralyok\\s*elso\\s*konyve|vvalKgs)|Wafalme\\s*I|E(?:erste(?:\\s*Kon|\\.\\s*Kon)|rste(?:r(?:\\s*Ko(?:nige|enige)|\\.\\s*Ko(?:nige|enige))|s\\s*Ko(?:nige|enige))|lso(?:\\s*Kiralyok|\\.\\s*Kiralyok)|nsimmainen(?:\\s*Kuninkaiden\\s*kirja|\\.\\s*Kuninkaiden\\s*kirja))|Mela[ck]him\\s*I|K(?:wanza(?:\\s*(?:Fal|Wafalme)|\\.\\s*(?:Fal|Wafalme))|awotu\\s*Maxaafaa\\s*Koiruwaa)|T(?:re(?:tia(?:\\s*(?:Kralov|kniha(?:\\s*Kralov|\\.\\s*Kralov))|\\.\\s*Kralov)|dje(?:\\s*Kongerigernes\\s*Bog|\\.\\s*Kongerigernes\\s*Bog))|hird(?:\\s*Kingdoms|\\.\\s*Kingdoms)|erceir[ao](?:\\s*Reinos|\\.\\s*Reinos))|Cartea\\s*(?:III\\s*a\\s*Regilor|a\\s*treia\\s*a\\s*Regilor)|Het\\s*Eerste\\s*Boek\\s*der\\s*Koningen))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ps"],
        testament: "oa",
        testament_books: { Ps: "oa" },
        prefix_group: 381
      }, `(?:^|(?<=[^\\p{L}]))((?:S(?:lm|a(?:lm|buur)|om\\s*yo)|Z(?:a(?:b|l(?:m|tar))|solt)|P(?:l(?:a[as]|s[ams])|s(?:a(?:[lmu]|a(?:a|lm|ms))|la|m[alm]|sm)|a(?:l(?:ms|sms)|m[ls]s|smls))|mazm|Bhjan|M(?:ez(?:\\s*moor|m(?:ur|oo’r)|am(?:ur|i(?:’r|hr)))|iz(?:\\s*moor|m(?:ur|oor)|am(?:ur|i(?:’r|hr)|oo(?:’r|r)))|azam(?:i(?:'r|’r|r|hr)|o(?:r|o(?:’r|r)|ure)|u(?:'r|’r|r|[hou]r)))|Tehillim\\s*\\(Psa\\)|stotrasamhita))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phil"],
        testament: "n",
        prefix_group: 382
      }, `(?:^|(?<=[^\\p{L}]))((?:F(?:l(?:p|ippiekhez)|ili)|P(?:hil|ilip(?:i|os|piyarukku)|oslannja\\s*apostola\\s*Pavla\\s*do\\s*fylyp(?:'jan|’jan))|Mga\\s*Pilip(?:yano|ense)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phlm"],
        testament: "n",
        prefix_group: 383
      }, `(?:^|(?<=[^\\p{L}]))((?:F(?:lm|ile)|P(?:lm|h(?:mn|ylomenes)|oslannja\\s*apostola\\s*Pavla\\s*do\\s*Fylymona)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Song"],
        testament: "o",
        prefix_group: 384
      }, `(?:^|(?<=[^\\p{L}]))((?:H(?:ld|o(?:ga(?:\\s*[vV]|v)|ogl|he(?:s(?:\\s*Lied|lied)|lied\\s*Salomos)))|P(?:i(?:s|es(?:en|n(?:\\s*nad\\s*Piesniami|i\\s*nad\\s*piesniami)))|esma\\s*nad\\s*pesmama|jesma\\s*nad\\s*pjesmama)|L(?:jl|aul(?:\\s*l|\\.\\s*l|ujen\\s*laulu))|S(?:\\s*of\\s*S|ong|hir(?:\\s*Ha(?:-Shirim|shirim)|-HaShirim)|angernas\\s*Sang|iiquwaa\\s*Sabaa|yirul-asyar\\s*Sulaiman)|A(?:\\s*ng\\s*A\\.|\\.\\s*ng\\s*A\\.|w(?:\\s*ni\\s*S|it\\s*(?:ng\\s*mga\\s*Awit|sa\\s*mga\\s*Awit)))|K(?:id(?:\\s*Ag|ung\\s*Agung)|anti(?:k(?:\\s*A\\s*Kantik\\s*Yo|o|u(?:\\s*i\\s*Kantikeve|lo))|d\\s*de\\s*Kantik)|orkea\\s*veisu)|Cant(?:\\s*Cantic|\\.\\s*Cantic|i(?:c(?:o|le\\s*of\\s*Canticles)|que)|ari|ecul\\s*Cantecelor)|gitratna|G(?:abaygii|haz(?:l(?:\\s*Ghazal(?:-ha|_ha|ha)|-Ghazal(?:-ha|ha)|_Ghazal(?:-ha|_haa|ha)|Ghazal(?:-[Hh]a|_ha|ha))|al(?:\\s*Ghazal(?:\\s*ha|-ha|_ha|’ha|ha)|-Ghazal(?:-ha|’ha|ha)|_Ghazal(?:-ha|_haa|ha)|Ghazal(?:\\s*ha|-ha|_ha|ha))))|Wimbo\\s*(?:Bora|Ulio\\s*Bora)|Enekek\\s*eneke|Musthikaning\\s*Kidung))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gen"],
        testament: "o",
        prefix_group: 385
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:R(?:dz|odz)|Zan|1(?:\\s*(?:Mo(?:[sjz]|os)|k(?:\\s*Mojzisova|\\.\\s*Mojzisova|niha\\s*Mojzisova)|Ks(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe)|ieg(?:a(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe))|i(?:\\s*Moyzeszowe|\\.\\s*Moyzeszowe))))|\\.\\s*(?:Mo(?:se|jz|oseksen)|Ks(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe)|ieg(?:a(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe))|i(?:\\s*Moyzeszowe|\\.\\s*Moyzeszowe)))|kniha\\s*Mojzisova)|Mos)|I(?:\\s*(?:Mo(?:jz|sebok|oseksen)|Ks(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe)|ieg(?:a(?:\\s*Mo(?:jzesz(?:a|owa)|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe))|i(?:\\s*Moyzeszowe|\\.\\s*Moyzeszowe)))|kniha\\s*Mojzisova)|\\.\\s*(?:Mo(?:jz|sebok|oseksen)|Ks(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe)|ieg(?:a(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe))|i(?:\\s*Moyzeszowe|\\.\\s*Moyzeszowe)))|kniha\\s*Mojzisova))|Jenez|Gen(?:e(?:is|s(?:[eia]|us)|z(?:a|is)|es[eiu]s)|sis|i(?:s[eiu]s|es[eiu]s)|n(?:e(?:is|s[eiu]s|es[eiu]s)|sis|i(?:s[eiu]s|es[eiu]s)))|Henesis|P(?:ed(?:yesh|a[ai]yesh)|ostanak|i(?:da(?:yesh|[ai]yesh)|erwsz(?:e(?:\\s*Mojz|\\.\\s*Mojz)|y(?:\\s*(?:Mojz|Ks(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe)|ieg(?:a(?:\\s*Mo(?:jzeszowa|yzeszowe)|\\.\\s*Mo(?:jzeszowa|yzeszowe))|i(?:\\s*Moyzeszowe|\\.\\s*Moyzeszowe))))|\\.\\s*Mojz)|a\\.\\s*Mojz)))|utpatti|F(?:acerea|yrsta\\s*bok\\s*Mose|orsta\\.\\s*Moseboken)|Teremtes|Bilowgii|K(?:\\s*stvorenia|\\.\\s*stvorenia|onmansman|n(?:iha(?:\\s*(?:povodu|stvorenia)|\\.\\s*stvorenia)|jiga\\s*Postanka)|itab\\s*Kejadian)|E(?:rster(?:\\.\\s*(?:Mose|Buch\\s*Mose)|\\s*Buch\\s*Mose)|nsimmainen(?:\\s*Mooseksen|\\.\\s*Mooseksen))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sir"],
        testament: "a",
        prefix_group: 386
      }, `(?:^|(?<=[^\\p{L}]))((?:S(?:yr|i(?:ra|irakin\\s*kirja))|E(?:ccs|kkle(?:ziastik|s[iy]astik(?:o|us)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Josh"],
        testament: "o",
        prefix_group: 387
      }, `(?:^|(?<=[^\\p{L}]))((?:Jo(?:z|s(?:h|u(?:[ea]|ova)|va)|os)|I(?:os(?:u[ae]|ve\\.)|sus\\s*Nav[yi]n)|Y(?:os(?:ua|h(?:'ua|’ua|a|u(?:'a|’a|a)))|a(?:shu(?:a|uca)|asu\\s*Maxaafaa))|yahos(?:awa|uko)|K(?:itab\\s*Yusak|siega\\s*Jezusa\\s*syna\\s*Nuna)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Judg"],
        testament: "o",
        prefix_group: 388
      }, `(?:^|(?<=[^\\p{L}]))((?:S(?:dz|edz|ud(?:cov|ije)|hof(?:'tim\\s*\\(Jdg\\)|’tim\\s*\\(Jdg\\)))|J(?:dgs|u(?:d(?:g|icum)|ec|iz|ges)|ij\\s*Yo)|B(?:arn|irak)|Waam|D(?:a(?:na|varan(?:e|an)|annat(?:a|u\\s*Maxaafaa))|om(?:mer(?:ne|bogen)|ar(?:abok|boken)))|R[ei]cht|saste|G(?:iudici|jyqtaret)|Hak(?:-hak|\\.-hak|im-hakim)|M(?:ga\\s*Hukom|aghuhukom)|Nyayiyon|Tuomarien|Para\\s*Hakim|Xaakinnada|Kn(?:yha\\s*Suddiv|jiga\\s*o\\s*(?:Sucima|sudijama))|Liber\\s*Iudicum|nyayakarttaharuko))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Heb"],
        testament: "n",
        prefix_group: 389
      }, `(?:^|(?<=[^\\p{L}]))((?:H(?:br|e(?:pr|b(?:e(?:s|[eo](?:s|[eor]s)|r(?:s|[wr]s)|w[erw]s)|o(?:s|[eo](?:s|[eor]s)|r(?:s|rs))|wers)|wbrew(?:s|ws))|w(?:brew(?:s|ws)|wbrew(?:s|ws)))|E(?:br|vrei)|[eI]br|Z(?:ydow|id[uo]m|sidok)|Jevrejima|Abraan(?:i(?:[ao]n|yaan)|yan)|letter\\s*to\\s*the\\s*Jews|Yehudim\\s*in\\s*Moshiach|Messianic\\s*Jews\\s*\\(Heb\\)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Sam"],
        testament: "o",
        prefix_group: 390
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*S|\\.\\s*S[am])|2(?:\\s*S(?:am|ma|hamooael)|\\.\\s*(?:S(?:am|ma|hamooael)|Knjiga\\s*Samuilova)|Sam|smu|e\\s*Sam|[ao](?:\\s*Reinos|\\.\\s*Reinos))|D(?:ruh[ay](?:\\s*S|\\.\\s*S)|o(?:\\s*sam(?:u(?:'il|’il|il|wil)|o(?:eil|uel|w(?:il|eyl)))|sam(?:u(?:'il|’il|il|wil)|o(?:eil|uel|w(?:il|eyl)))|vom(?:\\s*[Ss]am(?:u(?:'il|’il|il|wil)|o(?:eil|uel|w(?:il|eyl))|w[ei]il)|[Ss]am(?:u(?:'il|’il|il|wil)|o(?:eil|uel|w(?:il|eyl))|w[ei]il)))|ezyem(?:\\s*(?:Samyel|liv\\s*Samyel\\s*la)|\\.\\s*Samyel))|S(?:h(?:'mu(?:'el\\s*Bet\\s*\\(2\\s*Sa\\)|’el\\s*Bet\\s*\\(2\\s*Sa\\))|’mu(?:'el\\s*Bet\\s*\\(2\\s*Sa\\)|’el\\s*Bet\\s*\\(2\\s*Sa\\))|muel\\s*(?:II|Bais))|e(?:cond(?:\\s*S(?:am|ma)|\\.\\s*S(?:am|ma))|gund[ao](?:\\s*Reinos|\\.\\s*Reinos))|amuu(?:'eel\\s*Labaad|’eel\\s*Labaad))|Tweede\\s*Sam|And(?:re\\.\\s*Sam|en(?:\\s*Kongerigernes\\s*Bog|\\.\\s*Kongerigernes\\s*Bog))|Masodik\\s*Sam|Cartea\\s*(?:II\\s*a\\s*Regilor|a\\s*doua\\s*a\\s*Regilor)|Kitab\\s*Semuel\\s*Yang\\s*Kedua))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Exod"],
        testament: "o",
        prefix_group: 391
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:I(?:zl|I(?:\\s*Mo[js]|\\.\\s*Mos))|E(?:xod|gzod|ksod[oi]|csodus)|2(?:\\s*(?:Mo(?:[sjz]|os)|k(?:\\s*Mojzisova|\\.\\s*Mojzisova|niha\\s*Mojzisova)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|\\.\\s*(?:Mo(?:se|jz|oseksen)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|kniha\\s*Mojzisova)|Mos)|K(?:e(?:l(?:r|uaran)|ssaabaa)|h(?:or(?:o(?:j|o(?:j|uj))|uj)|ro[ou]j|arooj)|s(?:\\s*Wyjscia|\\.\\s*Wyjscia|ieg[ai](?:\\s*Wyjscia|\\.\\s*Wyjscia))|i(?:vonulas|tabu\\s*cha\\s*Pili\\s*cha\\s*Musa))|D(?:alja|ru(?:ga(?:\\s*(?:Mojz|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|\\.\\s*Mojz)|h(?:a(?:\\s*Mojzisova|\\.\\s*Mojzisova)|y(?:\\s*(?:Mojzisova|list(?:\\s*Mojzisova|\\.\\s*Mojzisova))|\\.\\s*Mojzisova))))|khor(?:oj|ro)|Sh(?:'mot\\s*\\(Exo\\)|’mot\\s*\\(Exo\\)|emoth)|Nirgaman|And(?:r(?:e(?:\\s*Mos|\\.\\s*Mos)|a\\.\\s*Moseboken)|en(?:\\s*Mosebog|\\.\\s*Mosebog))|Baxniintii|Zweite(?:s(?:\\s*(?:Mose|Buch\\s*Mose)|\\.\\s*(?:Mose|Buch\\s*Mose))|r(?:\\.\\s*(?:Mose|Buch\\s*Mose)|\\s*Buch\\s*Mose))|Pangentasan|Onnur\\s*Mosebok|Toinen(?:\\s*Mooseksen|\\.\\s*Mooseksen)|liv\\s*delivrans\\s*lan))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Acts"],
        testament: "n",
        prefix_group: 392
      }, `(?:^|(?<=[^\\p{L}]))((?:K(?:is|arha(?:\\s*e\\s*Ras(?:ool|ulan)|-e-Ras(?:ool|ulan)|y(?:\\s*(?:R(?:us(?:ul|ool)|as(?:ool|ulan))|e\\s*Rasoolan)|-e-R(?:as(?:ulan|oolan)|usulan)|e\\s*R(?:as(?:ul|ool(?:an|ha))|usul))))|A(?:'ma(?:l|al(?:\\s*e\\s*Rusul|-e-Rusul))|’ma(?:l|al(?:\\s*e\\s*Rusul|-e-Rusul))|ct(?:[sa]|[oeu]s)|ma(?:l|al(?:\\s*Rusul(?:an|een)|-e-Rusul(?:an|een)|e))|p(?:\\s*Csel|Csel|ost(?:ol(?:ok|ien\\s*teot)|elg(?:eschichte|jerningene)|l(?:agarningarna|enes(?:\\s*gjerninger|-gjerninge))))|kdezapot|ng\\s*Mga\\s*Binuhatan|t(?:os\\s*dos\\s*Apostolos|ti\\s*degli\\s*Apostoli))|H(?:ech|andelingen)|D(?:z(?:\\s*Ap|iej(?:e|ach\\s*Apostolskich))|jela|e(?:la\\s*apostolska|eds\\s*\\(Act\\)\\s*of\\s*Apostles))|Trav|F(?:\\s*Ap\\.|\\.\\s*Ap\\.|a(?:pt|limaha))|Veprat|M(?:ga\\s*(?:Gawa|Buhat)|abuting\\s*Balita\\s*(?:ng\\s*Espiritu\\s*Santo|ayon\\s*sa\\s*Espiritu\\s*Santo))|G(?:e(?:vurot|rninger)|weithredoedd|awa\\s*ng\\s*(?:Apostoles|mga\\s*Apostol))|P(?:ara\\s*Rasul|ostulasagan|raeriton\\s*Ke\\s*Kam)|Cselekedetek|Skutky\\s*apostol(?:u|ov|ske)|preritharuka\\s*kam|the\\s*Shlichim\\s*history|Buhat\\s*sa\\s*mga\\s*Apostoles|Ebanghelyo\\s*ng\\s*Espiritu\\s*Santo|Yesuusi\\s*Kiittidoogeetu\\s*Oosuwaa))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phil", "Phlm"],
        testament: "n",
        prefix_group: 393
      }, `(?:^|(?<=[^\\p{L}]))(Phl)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Num"],
        testament: "o",
        prefix_group: 394
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Res|N(?:um(?:b|er[io]|rat)|omb|eljas(?:\\s*Mooseksen|\\.\\s*Mooseksen))|4(?:\\s*(?:Mo(?:[sjz]|os)|k(?:\\s*Mojzisova|\\.\\s*Mojzisova|niha\\s*Mojzisova)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|\\.\\s*(?:Mo(?:se|jz|oseksen)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|kniha\\s*Mojzisova)|Mos)|S(?:zam|tvrta(?:\\s*(?:Mojzisova|kniha(?:\\s*Mojzisova|\\.\\s*Mojzisova))|\\.\\s*Mojzisova))|Liczb|C(?:ysla|zwarta(?:\\s*(?:Mojz|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|\\.\\s*Mojz)|tvrta(?:\\s*(?:Mojzisova|kniha\\s*Mojzisova)|\\.\\s*(?:Mojzisova|kniha\\s*Mojzisova)))|Eadad|adadi|IV(?:\\s*Mos|\\.\\s*Mos)|B(?:'midbar\\s*\\(Num\\)|’midbar\\s*\\(Num\\)|ilang|rojevi|[ae]midbar)|Hesabu|gantiko|Wilangan|Tirintii|Fj(?:erde(?:\\s*Mos|\\.\\s*Mos)|arde(?:\\s*Moseboken|\\.\\s*Moseboken))|Vierte(?:\\s*(?:Mose|Buch\\s*Mose)|\\.\\s*(?:Mose|Buch\\s*Mose)|[ns](?:\\s*(?:Mose|Buch\\s*Mose)|\\.\\s*(?:Mose|Buch\\s*Mose)))|K(?:njiga\\s*Brojeva|itabu\\s*cha\\s*Nne\\s*cha\\s*Musa)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hos"],
        testament: "o",
        prefix_group: 395
      }, `(?:^|(?<=[^\\p{L}]))((?:O(?:ze|se(?:a[sh]|ia[sh]))|h(?:os[he]|u(?:z(?:ai|ia[ah])|shai(?:a|ya)))|H(?:o(?:os|z(?:i(?:a|ya)|a(?:i(?:ah|yah)|yah))|s(?:’iyaa|aya|i(?:ya|a(?:’y|-ya))))|u(?:sh(?:a(?:-(?:i|y-ya)|’y|e)|ea|i(?:a|ya))|zayah))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jer"],
        testament: "o",
        prefix_group: 396
      }, `(?:^|(?<=[^\\p{L}]))((?:Erm|Jer(?:e|a(?:iah|m(?:a(?:h|ih)|i(?:[ah]|ih)))|im(?:ah|i(?:h|[ai]h)))|I(?:rm(?:'(?:ya|iah)|’(?:ya|iah)|i(?:a|ya|iya[ah])|e(?:i(?:a|ya(?:h|ah))|ya))|eremi)|Y(?:rm(?:'(?:ya|iah)|’(?:ya|iah)|i(?:a|ya|iya[ah])|e(?:i(?:a|yah)|ya))|erem(?:ia|yaah)|irmyah)|y(?:irm(?:i(?:y|iya)|aya)|armiyako)|Geremia|A(?:rm(?:eya[ah]|i(?:aah|yaa|iyah))|armiiaah)|H(?:er[ei]m[iy]as|irim[iy]as)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Joel"],
        testament: "o",
        prefix_group: 397
      }, `(?:^|(?<=[^\\p{L}]))((?:Y(?:o(?:e(?:l|il)|le|o(?:'(?:e(?:l|[ie]l)|i[ei]l)|’(?:e(?:l|[ie]l)|i[ei]l)|l|e(?:l|[ai]l)|il|ael))|uu7(?:eela|7eela))|yoel|Joe(?:l|[ai]l)|Gioe|Ioel\\.|Liv\\s*Jowel\\s*la))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Deut"],
        testament: "o",
        prefix_group: 398
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:D(?:'varim\\s*\\(Deu\\)|’varim\\s*\\(Deu\\)|e(?:ut|v(?:arim|teronomio\\.)|et(?:ron(?:my|omy)|[eo]ron(?:my|omy))|te[rw]onom|yuteronomyo|zyem\\s*liv\\s*Lalwa\\s*a)|trnmy|u(?:et(?:ron(?:my|omy)|eron(?:my|om(?:y|io))|oron(?:my|omy))|ut(?:ron(?:my|omy)|[eo]ron(?:my|omy)))|yuteronomyo|iyuteronomyo)|5(?:\\s*(?:Mo(?:[sjz]|os)|k(?:\\s*Mojzisova|\\.\\s*Mojzisova|niha\\s*Mojzisova)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa)))|\\.\\s*(?:Mo(?:se|jz|oseksen)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|kniha\\s*Mojzisova)|Mos)|Za(?:rW|arettido\\s*Wogaa)|V(?:\\s*(?:Mo(?:jz|sebok|oseksen)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzesz(?:a|owa)|\\.\\s*Mojzeszowa))|kniha\\s*Mojzisova)|\\.\\s*(?:Mo(?:jz|sebok|oseksen)|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|kniha\\s*Mojzisova)|iides(?:\\s*Mooseksen|\\.\\s*Mooseksen)|yavasthaavivaran)|M(?:Torv|asodik\\s*torvenykonyv)|T(?:es(?:s(?:n|i[ey]h)|n(?:-(?:ha|ie)|ah|i(?:[ae]h|ye)|yeh))|sn-(?:ha|ieh))|Ulangan|tsniyeh|P(?:iata(?:\\s*(?:Mojz|Ks(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa|iega(?:\\s*Mojzeszowa|\\.\\s*Mojzeszowa))|kniha(?:\\s*Mojzisova|\\.\\s*Mojzisova))|\\.\\s*Mojz)|owtorzonego|a(?:ta(?:\\s*(?:Mojzisova|kniha\\s*Mojzisova)|\\.\\s*(?:Mojzisova|kniha\\s*Mojzisova))|ngandharing\\s*Toret))|K(?:umbukumbu|s(?:\\s*Powt\\s*Prawa|\\.\\s*Powt\\s*Prawa|ieg[ai](?:\\s*Powt\\s*Prawa|\\.\\s*Powt\\s*Prawa))|itabu\\s*cha\\s*Tano\\s*cha\\s*Musa)|Femte(?:\\s*Mosebo[kg]|\\.\\s*Mosebo[kg])|Andharaning\\s*Toret))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Esd"],
        testament: "a",
        prefix_group: 399
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*Es[dr]|\\.\\s*Es[dr]|Esd|st(?:\\s*Esd|\\.\\s*Esd))|I(?:\\s*Esd|\\.\\s*Esd)|First(?:\\s*Esd|\\.\\s*Esd)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Esd"],
        testament: "a",
        prefix_group: 400
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*Es[dr]|\\.\\s*Es[dr]|Esd|nd(?:\\s*Esd|\\.\\s*Esd))|Second(?:\\s*Esd|\\.\\s*Esd)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Esth"],
        testament: "o",
        prefix_group: 401
      }, `(?:^|(?<=[^\\p{L}]))((?:Es(?:t[hrea]|zter)|astar|Jestira|Asttir(?:o|i\\s*Maxaafaa)|Knjiga\\s*o\\s*Jestiri))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["PrAzar"],
        testament: "a",
        prefix_group: 402
      }, `(?:^|(?<=[^\\p{L}]))((?:Pr(?:\\.\\s*Azar|Az)|A(?:zar(?:[iy]a|jasova\\s*modlitba)|sar(?:\\s*ru|ja(?:s(?:\\s*bon|’\\s*bon)|n\\s*rukous))|ng\\s*Pag-ampo\\s*ni\\s*Asarias)|Or(?:\\s*Azar|\\.\\s*Azar)|Sal\\s*Azar|Doa\\s*Azar|Gebe(?:t\\s*(?:Asarjas|des\\s*Asarja)|d\\s*van\\s*Azarja)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Amos"],
        testament: "o",
        prefix_group: 403
      }, `(?:^|(?<=[^\\p{L}]))((?:A(?:mo(?:[sx]|us|o(?:os|se))|amo(?:[eo]s|ksen))|amos|Caam))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Obad"],
        testament: "o",
        prefix_group: 404
      }, `(?:^|(?<=[^\\p{L}]))((?:'Ovadyah\\s*\\(Oba\\)|’Ovadyah\\s*\\(Oba\\)|O(?:b(?:a(?:d|ja)|edias)|ub(?:a(?:-di(?:a|ya)|d(?:i(?:a|y(?:a|eh))|ya))|edia)|vadiah)|Abd(?:i|yas|diyyu)|U(?:bad(?:-(?:yah|diyah|iya-i)|yah|iyah)|ubadiya)|Ksiega\\s*Abdjasza))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mic"],
        testament: "o",
        prefix_group: 405
      }, `(?:^|(?<=[^\\p{L}]))((?:M(?:i(?:c[ah]|k(?:[ai]|ha|e(?:a|yas))|ik|he(?:j|ia)|que(?:as|ias))|ykaha)|mika))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Nah"],
        testament: "o",
        prefix_group: 406
      }, `(?:^|(?<=[^\\p{L}]))(Na(?:h(?:-(?:um|oum)|[uo]|vm\\.)|umi|chum|wou[mn]|xuum))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hab"],
        testament: "o",
        prefix_group: 407
      }, `(?:^|(?<=[^\\p{L}]))((?:Ha(?:b(?:[kc]|a[ck]|ba(?:k(?:ak|u[kc]|k(?:ak|u[kc])|ook)|c(?:[au]c|ook)))|vakuk\\s*\\(Hab\\))|habaq|Abak(?:[ui]k|ouk)|Xabaquuq|Irmbbaaqooma))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hag"],
        testament: "o",
        prefix_group: 408
      }, `(?:^|(?<=[^\\p{L}]))((?:Ha(?:-gai|g(?:-(?:i|ya)|’ya|[giy]|a[ijy]|e[oj])|jjay-(?:i|ya))|Xagg|Ag(?:g(?:e[oeu]|aeus)|eus)|Liv\\s*Aje\\s*a|Kitab\\s*Nabi\\s*Hajai))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Matt"],
        testament: "n",
        prefix_group: 409
      }, `(?:^|(?<=[^\\p{L}]))((?:M(?:a(?:t(?:'(?:t(?:[iy]|ee|hi)|yi)|’(?:t(?:[iy]|ee|hi)|yi)|[teh]|us|a(?:i|yo)|ye|[oi]us)|at(?:ti|iyoosa))|itt(?:i|hy))|S(?:t(?:\\s*Mat|\\.\\s*Mat)|aint(?:\\s*Ma(?:t|itthieu)|\\.\\s*Mat))|Ew\\s*Mat|Gospel\\s*(?:of(?:\\s*(?:Mat|S(?:t(?:\\s*Mt|\\.\\s*Mt)|aint(?:\\s*Mt|\\.\\s*Mt)))|\\.\\s*Mat)|according\\s*to(?:\\s*(?:M(?:t|at)|S(?:t(?:\\s*Mt|\\.\\s*Mt)|aint(?:\\s*Mt|\\.\\s*Mt)))|\\.\\s*M(?:t|at)))|The\\s*Gospel\\s*of(?:\\s*Mt|\\.\\s*Mt)|Jevanhelije\\s*vid\\s*Matvija))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2John"],
        testament: "n",
        prefix_group: 410
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:II(?:\\s*(?:J[ohn]|Gi|I(?:oan|vanova))|\\.\\s*(?:J[ohn]|Gi|I(?:oan|vanova)))|2(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|ao|phn)|a(?:n|[au]n)|phn|u[au]n|ean)|Y(?:o(?:h|kanan|chanan)|uhan(?:a|na))|de\\s*Juan|k(?:\\s*Janov|\\.\\s*Janov)|San\\s*J(?:a[au]n|uun)|I(?:oannis|vanova\\s*Poslanica)|list\\s*Januv)|\\.(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|ao|phn)|a(?:n|[au]n)|phn|u[au]n|ean)|Yo(?:h|kanan)|San\\s*J(?:a[au]n|uun)|I(?:oannis|vanova\\s*Poslanica)|list\\s*Januv|yuhannako)|o(?:\\s*(?:J[au][au]n|San\\s*J(?:a[au]n|uun))|\\.\\s*(?:J[au][au]n|San\\s*J(?:a[au]n|uun))))|Y(?:oh|uhan(?:a|na))|yoh|e(?:\\s*J(?:oh|ean)|\\.\\s*J(?:oh|ean)|me(?:\\s*Jean|\\.\\s*Jean))|nd(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))|o(?:\\s*(?:J(?:[au][au]n|oao)|San\\s*J(?:a[au]n|uun))|\\.\\s*(?:J(?:[au][au]n|oao)|San\\s*J(?:a[au]n|uun)))|a(?:\\s*Joao|\\.\\s*Joao)|d(?:\\s*Jean|\\.\\s*Jean|e(?:\\s*Jean|\\.\\s*Jean)))|D(?:ru(?:h(?:a(?:\\s*(?:J|list\\s*Januv)|\\.\\s*(?:J|list\\s*Januv))|y(?:\\s*(?:J|list(?:\\s*Jan[uo]v|\\.\\s*Janov))|\\.\\s*(?:J|list\\s*Januv))|e\\s*poslannja\\s*apostola\\s*Ivana)|ga(?:\\s*Ivanova|\\.\\s*Ivanova))|o(?:\\s*Yuhan(?:a|na)|Yuhan(?:a|na)|vom(?:\\s*Yuhan(?:a|na)|Yuhan(?:a|na)))|e(?:zyem(?:\\s*Jan|\\.\\s*Jan)|uxieme(?:\\s*Jean|\\.\\s*Jean|s(?:\\s*Jean|\\.\\s*Jean))))|And(?:en(?:\\s*Joh|\\.\\s*Joh)|re(?:\\s*Joh|\\.\\s*Joh))|Se(?:cond(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))|gund(?:o(?:\\s*(?:J(?:[au][au]n|oao)|San\\s*J(?:a[au]n|uun))|\\.\\s*(?:J(?:[au][au]n|oao)|San\\s*J(?:a[au]n|uun)))|a(?:\\s*Joao|\\.\\s*Joao)))|T(?:weede(?:\\s*Joh|\\.\\s*Joh)|oinen(?:\\s*Joh|\\.\\s*Joh))|yuhannako\\s*dostro\\s*patra))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1John"],
        testament: "n",
        prefix_group: 411
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|ao|phn)|a(?:n|[au]n)|phn|u[au]n|ean)|Y(?:o(?:h|kanan|chanan)|uhan(?:a|na))|k(?:\\s*Janov|\\.\\s*Janov)|San\\s*J(?:a[au]n|uun)|I(?:oannis|vanova\\s*Poslanica)|list\\s*Januv)|\\.(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|ao|phn)|a(?:n|[au]n)|phn|u[au]n|ean)|Yo(?:h|kanan)|San\\s*J(?:a[au]n|uun)|I(?:oannis|vanova\\s*Poslanica)|list\\s*Januv|yuhannako)|o(?:\\s*(?:J[au][au]n|San\\s*J(?:a[au]n|uun))|\\.\\s*(?:J[au][au]n|San\\s*J(?:a[au]n|uun))))|Y(?:oh|uhan(?:a|na))|yoh|st(?:\\s*J[hn]|\\.\\s*J[hn])|e(?:\\s*Joh|\\.\\s*Joh|r(?:\\s*Jean|\\.\\s*Jean|e(?:\\s*Jean|\\.\\s*Jean)))|o(?:\\s*(?:J(?:[au][au]n|oao)|San\\s*J(?:a[au]n|uun))|\\.\\s*(?:J(?:[au][au]n|oao)|San\\s*J(?:a[au]n|uun)))|a(?:\\s*Joao|\\.\\s*Joao))|I(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|ao|phn)|a(?:n|[au]n)|phn|u[au]n|ean)|Yo(?:h|kanan)|I(?:oannis|vanova\\s*Poslanica)|list\\s*Januv)|\\.\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|ao|phn)|a(?:n|[au]n)|phn|u[au]n|ean)|Yo(?:h|kanan)|San\\s*J(?:a[au]n|uun)|I(?:oannis|vanova\\s*Poslanica)|list\\s*Januv)|oannis\\s*I)|First(?:\\s*J[hn]|\\.\\s*J[hn])|Una(?:\\s*Juan|\\.\\s*Juan|ng(?:\\s*Juan|\\.\\s*Juan))|Joannis\\s*I|Eerste(?:\\s*Joh|\\.\\s*Joh)|Y(?:ek(?:\\s*Yuhan(?:a|na)|Yuhan(?:a|na))|ochanan\\s*I)|P(?:r(?:em(?:ye(?:\\s*Jan|\\.\\s*Jan)|ier(?:\\s*Jean|\\.\\s*Jean|[es](?:\\s*Jean|\\.\\s*Jean)))|ime(?:r(?:\\s*(?:J[au][au]n|San\\s*J(?:a[au]n|uun))|\\.\\s*(?:J[au][au]n|San\\s*J(?:a[au]n|uun))|o(?:\\s*J[au][au]n|\\.\\s*(?:J[au][au]n|San\\s*J(?:a[au]n|uun))))|ir[ao](?:\\s*Joao|\\.\\s*Joao)))|erse\\s*poslannja\\s*apostola\\s*Ivana)|Kwanza(?:\\s*Yoh|\\.\\s*Yoh)|Avval(?:\\s*Yuhan(?:a|na)|Yuhan(?:a|na))|yuhannako\\s*pahilo\\s*patra))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3John"],
        testament: "n",
        prefix_group: 412
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:3(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|ao|phn)|a(?:n|[au]n)|phn|u[au]n|ean)|Y(?:o(?:h|kanan|chanan)|uhan(?:a|na))|de\\s*Juan|k(?:\\s*Janov|\\.\\s*Janov)|San\\s*J(?:a[au]n|uun)|I(?:oannis|vanova\\s*Poslanica)|list\\s*Januv)|\\.(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|ao|phn)|a(?:n|[au]n)|phn|u[au]n|ean)|Yo(?:h|kanan)|San\\s*J(?:a[au]n|uun)|I(?:oannis|vanova\\s*Poslanica)|list\\s*Januv|yuhannako)|o(?:\\s*(?:J[au][au]n|San\\s*J(?:a[au]n|uun))|\\.\\s*(?:J[au][au]n|San\\s*J(?:a[au]n|uun))))|Y(?:oh|uhan(?:a|na))|yoh|e(?:\\s*J(?:oh|ean)|\\.\\s*J(?:oh|ean)|me(?:\\s*Jean|\\.\\s*Jean))|rd(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))|o(?:\\s*(?:J(?:[au][au]n|oao)|San\\s*J(?:a[au]n|uun))|\\.\\s*(?:J(?:[au][au]n|oao)|San\\s*J(?:a[au]n|uun)))|a(?:\\s*Joao|\\.\\s*Joao))|I(?:II(?:\\s*(?:J|In)|\\.\\s*(?:J|In))|katlong(?:\\s*Juan|\\.\\s*Juan))|T(?:r(?:e(?:t(?:i(?:\\s*J|\\.\\s*J|a(?:\\s*(?:Janov|kniha(?:\\s*Janov|\\.\\s*Janov))|\\.\\s*Janov))|je\\s*poslannja\\s*apostola\\s*Ivana)|dje(?:\\s*Joh|\\.\\s*Joh)|ca(?:\\s*Ivanova|\\.\\s*Ivanova))|oisieme(?:\\s*Jean|\\.\\s*Jean|s(?:\\s*Jean|\\.\\s*Jean)))|hird(?:\\s*J(?:[ohn]|phn)|\\.\\s*J(?:[ohn]|phn))|atu(?:\\s*Yoh|\\.\\s*Yoh)|erce(?:r(?:\\s*(?:J[au][au]n|San\\s*J(?:a[au]n|uun))|\\.\\s*(?:J[au][au]n|San\\s*J(?:a[au]n|uun))|o(?:\\s*J[au][au]n|\\.\\s*(?:J[au][au]n|San\\s*J(?:a[au]n|uun))))|ir[ao](?:\\s*Joao|\\.\\s*Joao)))|Derde(?:\\s*Joh|\\.\\s*Joh)|Se(?:\\s*Yuhan(?:a|na)|Yuhan(?:a|na)|h(?:\\s*Yuhan(?:a|na)|Yuhan(?:a|na))|vom(?:\\s*Yuhan(?:a|na)|Yuhan(?:a|na)))|Harmadik(?:\\s*Jn|\\.\\s*Jn)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["John"],
        testament: "n",
        prefix_group: 413
      }, `(?:^|(?<=[^\\p{L}]))((?:J(?:o(?:h(?:[mn]|ann(?:e(?:s|ksen)|is\\s*evangelium))|nh|van)|an(?:a|o(?:s|vo\\s*evangelium)))|Y(?:o(?:h(?:s|an(?:[ae]|na))|o(?:x|han(?:a|na))|chanan\\s*\\(Jhn\\))|uhan[an]ah)|S(?:\\.\\s*Juan|t(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))|a(?:n\\s*Juan|int(?:\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))))|E(?:w\\s*Jan|banghelyo\\s*ayon\\s*kay\\s*Juan)|G(?:joni|io(?:an|vanni)|ospel\\s*(?:of(?:\\s*(?:J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn)|S(?:t(?:\\s*J[hn]|\\.\\s*J[hn])|aint(?:\\s*J[hn]|\\.\\s*J[hn])))|\\.\\s*J(?:h(?:n|[ho]n)|o(?:h|on|phn)|phn))|according\\s*to(?:\\s*(?:J(?:[hn]|o(?:h|on|phn)|phn)|S(?:t(?:\\s*J[hn]|\\.\\s*J[hn])|aint(?:\\s*J[hn]|\\.\\s*J[hn])))|\\.\\s*J(?:[hn]|o(?:h|on|phn)|phn))))|yuhannale|The\\s*Gospel\\s*of(?:\\s*J[hn]|\\.\\s*J[hn])|Mabuting\\s*Balita\\s*ayon\\s*kay\\s*Juan))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Cor"],
        testament: "n",
        prefix_group: 414
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:C(?:or|horinthains)|K(?:or|urinthiayon|irje\\s*korinttilaisille)|Qorint(?:i(?:an|yan)|yun|h(?:i(?:an|yan)|yun))|Wakorintho|k(?:\\s*Korintanom|\\.\\s*Korintanom)|list\\s*(?:Korin(?:skym|tskym)|do\\s*Koryntian)|Sulat\\s*sa\\s*mga\\s*Corint(?:o|io))|\\.(?:\\s*(?:C(?:or|horinthains)|K(?:or|urinthiayon|irje\\s*korinttilaisille)|Wakorintho|list\\s*(?:Korin(?:skym|tskym)|do\\s*Koryntian)|Sulat\\s*sa\\s*mga\\s*Corint(?:o|io))|o(?:\\s*Corintios|\\.\\s*Corintios))|[CK]or|qrn|e(?:\\s*(?:Kor|Corint(?:ier|hier))|\\.\\s*(?:Kor|Corint(?:ier|hier))|r(?:\\s*Corinthiens|\\.\\s*Corinthiens|e(?:\\s*Corinthiens|\\.\\s*Corinthiens)))|st(?:\\s*C(?:or|horinthains)|\\.\\s*C(?:or|horinthains))|Qorint(?:i(?:an|yan)|yun|h(?:i(?:an|yan)|yun))|[oa](?:\\s*Corintios|\\.\\s*Corintios))|I(?:\\s*(?:C(?:or|horinthains)|Kor|Wakorintho|list\\s*(?:Korin(?:skym|tskym)|do\\s*Koryntian)|Sulat\\s*sa\\s*mga\\s*Corint(?:o|io))|\\.\\s*(?:C(?:or|horinthains)|K(?:or|irje\\s*korinttilaisille)|Wakorintho|list\\s*(?:Korin(?:skym|tskym)|do\\s*Koryntian)|Sulat\\s*sa\\s*mga\\s*Corint(?:o|io)))|F(?:irst(?:\\s*C(?:or|horinthains)|\\.\\s*C(?:or|horinthains))|yrra\\s*(?:Korintubref|bref\\s*Pals\\s*til\\s*Korin))|Avval(?:\\s*(?:Korint(?:ian|hian)|Qorinthi(?:an|yan))|Cor|Korint(?:ian|hian)|Qorinthi(?:an|yan))|C(?:or(?:i(?:th(?:a(?:ns|ins)|i(?:ns|ans|ians)|oans)|n(?:th(?:i(?:a(?:n|[ai]ns)|n(?:s|as)|o(?:ns|s\\s*I)|ians)|o(?:ans|ians))|[an]thians|ithi(?:ans|nas))|inthi(?:ans|ians))|n(?:thi(?:ns|ans|ians)|i(?:thians|nthians))|ri(?:th(?:ains|ians)|nthians))|hor(?:i(?:nthi(?:ns|ans)|thians)|nthians|anthians))|E(?:erste(?:\\s*(?:Kor|Corint(?:ier|hier))|\\.\\s*(?:Kor|Corint(?:ier|hier)))|lso(?:\\s*Korint(?:hus|usi)|\\.\\s*Korint(?:hus|usi))|rste(?:r(?:\\s*Korinther|\\.\\s*Korinther)|s\\s*Korinther)|nsimmainen(?:\\s*K(?:orintt(?:ilaisille|olaiskirje)|irje\\s*korinttilaisille)|\\.\\s*K(?:orintt(?:ilaisille|olaiskirje)|irje\\s*korinttilaisille)))|K(?:wanza(?:\\.\\s*(?:Kor|Wakorint(?:o|ho))|\\s*Wakorint(?:o|ho))|oiro(?:\\s*Qoronttoosa|\\.\\s*Qoronttoosa)|ehillah\\s*in\\s*Corinth\\s*I)|Wakorintho\\s*I|P(?:r(?:im(?:[oa](?:\\s*Corinzi|\\.\\s*Corinzi)|e(?:r(?:\\s*Corintios|\\.\\s*Corintios|o(?:\\s*Corintios|\\.\\s*Corintios))|ir[ao](?:\\s*Corintios|\\.\\s*Corintios)))|em(?:ye(?:\\s*Kor(?:int|entyen)|\\.\\s*Kor(?:int|entyen))|ier(?:\\s*Corinthiens|\\.\\s*Corinthiens|[es](?:\\s*Corinthiens|\\.\\s*Corinthiens))))|ierwsz(?:y(?:\\s*(?:Korynt(?:ow|ian)|list\\s*do\\s*Koryntian)|\\.\\s*(?:Korynt(?:ow|ian)|list\\s*do\\s*Koryntian))|[ae](?:\\.\\s*(?:Korynt(?:ow|ian)|list\\s*do\\s*Koryntian)|\\s*list\\s*do\\s*Koryntian))|erse\\s*poslannja\\s*apostola\\s*Pavla\\s*do\\s*korynfjan)|Yek(?:\\s*(?:Corintians|Korinthian|Qorinthi(?:an|yan))|Corintians|Korinthian|Qorinthi(?:an|yan))|Una(?:\\s*Sulat\\s*sa\\s*mga\\s*Corint(?:o|io)|\\.\\s*Sulat\\s*sa\\s*mga\\s*Corint(?:o|io)|ng(?:\\s*Sulat\\s*sa\\s*mga\\s*Corint(?:o|io)|\\.\\s*Sulat\\s*sa\\s*mga\\s*Corint(?:o|io)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Cor"],
        testament: "n",
        prefix_group: 415
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:C(?:or|horinthains)|K(?:or|urinthiayon|irje\\s*korinttilaisille)|Qorint(?:i(?:an|yan)|yun|h(?:i(?:an|yan)|yun))|Wakorintho|k(?:\\s*Korintanom|\\.\\s*Korintanom)|list\\s*(?:Korin(?:skym|tskym)|do\\s*Koryntian))|\\.(?:\\s*(?:C(?:or|horinthains)|K(?:or|urinthiayon|irje\\s*korinttilaisille)|Wakorintho|list\\s*(?:Korin(?:skym|tskym)|do\\s*Koryntian))|o(?:\\s*Corintios|\\.\\s*Corintios))|[CK]or|qrn|e(?:\\s*(?:Kor|Corint(?:ier|hie(?:r|ns)))|\\.\\s*(?:Kor|Corint(?:ier|hie(?:r|ns)))|me(?:\\s*Corinthiens|\\.\\s*Corinthiens))|nd(?:\\s*C(?:or|horinthains)|\\.\\s*C(?:or|horinthains))|Qorint(?:i(?:an|yan)|yun|h(?:i(?:an|yan)|yun))|[oa](?:\\s*Corintios|\\.\\s*Corintios)|d(?:\\s*Corinthiens|\\.\\s*Corinthiens|e(?:\\s*Corinthiens|\\.\\s*Corinthiens)))|I(?:I(?:\\s*(?:Co|Wakorinto|Mga\\s*Taga(?:\\s*Corinto|-\\s*Corinto))|\\.\\s*(?:Co|Wakorinto|Mga\\s*Taga(?:\\s*Corinto|-\\s*Corinto)))|ka(?:\\s*2\\s*Sulat\\s*sa\\s*mga\\s*Corint(?:o|io)|-\\s*2\\s*Sulat\\s*sa\\s*mga\\s*Corint(?:o|io)))|D(?:ru(?:h(?:a(?:\\s*(?:K|list\\s*Korin(?:skym|tskym))|\\.\\s*(?:K|list\\s*Korin(?:skym|tskym)))|y(?:\\s*(?:K|list(?:\\s*Korin(?:skym|t(?:skym|anom))|\\.\\s*Korint(?:skym|anom)))|\\.\\s*(?:K|list\\s*Korin(?:skym|tskym)))|e\\s*poslannja\\s*apostola\\s*Pavla\\s*do\\s*korynfjan)|ga(?:\\s*(?:Kor(?:ynt(?:ow|ian)|incanima)|list\\s*do\\s*Koryntian|poslanica\\s*Korincanima)|\\.\\s*(?:Kor(?:ynt(?:ow|ian)|incanima)|list\\s*do\\s*Koryntian)))|o(?:\\s*(?:Corintians|Korinthian|Qorinthi(?:an|yan))|Corintians|Korinthian|Qorinthi(?:an|yan)|vom(?:\\s*(?:Corint(?:h|ians)|Korinthian|Qorinthi(?:an|yan))|Corint(?:h|ians)|Korinthian|Qorinthi(?:an|yan)))|e(?:zyem(?:\\s*Kor(?:int|entyen)|\\.\\s*Kor(?:int|entyen))|uxieme(?:\\s*Corinthiens|\\.\\s*Corinthiens|s(?:\\s*Corinthiens|\\.\\s*Corinthiens))))|And(?:re(?:\\s*Kor|\\.\\s*Kor)|en(?:\\s*Korinterne|\\.\\s*Korinterne))|S(?:e(?:cond(?:\\s*C(?:or|horinthains)|\\.\\s*C(?:or|horinthains))|gund[oa](?:\\s*Corintios|\\.\\s*Corintios))|ECOND\\s*Sulat\\s*sa\\s*mga\\s*Corint(?:o|io))|T(?:weede(?:\\s*(?:Kor|Corint(?:ier|hier))|\\.\\s*(?:Kor|Corint(?:ier|hier)))|oinen(?:\\s*K(?:orintt(?:ilaisille|olaiskirje)|irje\\s*korinttilaisille)|\\.\\s*K(?:orintt(?:ilaisille|olaiskirje)|irje\\s*korinttilaisille)))|Pili(?:\\s*Wakorinto|\\.\\s*Wakorinto)|Korintos\\s*Labaad|Zweite[rs](?:\\s*Korinther|\\.\\s*Korinther)|Masodik(?:\\s*Korint(?:hus|usi)|\\.\\s*Korint(?:hus|usi))|Naa77antto(?:\\s*Qoronttoosa|\\.\\s*Qoronttoosa)|Barua\\s*ya\\s*Pili\\s*kwa\\s*Wakorintho|Waraka\\s*wa\\s*Pili\\s*kwa\\s*Wakorint(?:o|ho)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gal"],
        testament: "n",
        prefix_group: 416
      }, `(?:^|(?<=[^\\p{L}]))((?:G(?:a(?:-la-ti|l(?:a|lati(?:ns|[ao]ns)))|halat(?:i(?:[au]n|y[au]n)|y[ao]n))|Poslannja\\s*apostola\\s*Pavla\\s*do\\s*halativ))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eph"],
        testament: "n",
        prefix_group: 417
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:p(?:h(?:[es]|isian)|e(?:sus|hesians))|f(?:e[sz]|is|fesiaid)|sphesians)|Af(?:is(?:i(?:an|s(?:ian|y(?:un|ani)))|si(?:an|y[au]n)|yani)|es(?:i(?:sy[au]n|yanian)|si(?:yon|sian)))|Mga\\s*Epes(?:o|io)|Taga(?:\\s*Epes(?:o|io)|-\\s*Epes(?:o|io))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Tim"],
        testament: "n",
        prefix_group: 418
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:T(?:im|himot(?:y|hy)|ymot(?:hiws|eusza))|e(?:\\s*Timoteut|\\.\\s*Timoteut)|k(?:\\s*Timotejovi|\\.\\s*Timotejovi)|list\\s*Tim(?:ote(?:ovi|jovi)|eteovi)|List\\s*do\\s*Tymoteusza|Kirje\\s*Timoteukselle)|\\.\\s*(?:T(?:im|himot(?:y|hy)|ymoteusza)|list\\s*Tim(?:ote(?:ovi|jovi)|eteovi)|List\\s*do\\s*Tymoteusza|Kirje\\s*Timoteukselle)|Tim|st(?:\\s*T(?:im|himot(?:y|hy))|\\.\\s*T(?:im|himot(?:y|hy)))|e(?:\\s*Timoteus|\\.\\s*Timoteus|r(?:\\s*Timothee|\\.\\s*Timothee|e(?:\\s*Timothee|\\.\\s*Timothee))))|I(?:\\s*(?:T(?:im|himot(?:y|hy)|ymoteusza)|list\\s*Tim(?:ote(?:ovi|jovi)|eteovi)|List\\s*do\\s*Tymoteusza)|\\.\\s*(?:T(?:im|himot(?:y|hy)|ymoteusza)|list\\s*Tim(?:ote(?:ovi|jovi)|eteovi)|List\\s*do\\s*Tymoteusza|Kirje\\s*Timoteukselle))|Timot(?:h(?:y|e(?:o(?:\\s*I|s)|u(?:s|m\\s*I)))|iyos\\s*I|eyos\\s*Kowaad)|F(?:irst(?:\\s*T(?:im|himot(?:y|hy))|\\.\\s*T(?:im|himot(?:y|hy)))|yrra\\s*(?:Timoteusarbref|bref\\s*Pals\\s*til\\s*Timot))|AvvalTim|K(?:wanza(?:\\s*Tim|\\.\\s*Tim)|oiro(?:\\s*Ximootiyoosa|\\.\\s*Ximootiyoosa))|P(?:ierwsz[aey](?:\\s*(?:Tym|List\\s*do\\s*Tymoteusza)|\\.\\s*(?:Tym|List\\s*do\\s*Tymoteusza))|r(?:im(?:o(?:\\s*Timoteo|\\.\\s*Timoteo)|a(?:\\s*(?:Timoteo|lettera\\s*a\\s*Timoteo)|\\.\\s*Timoteo)|e(?:r(?:\\s*Timoteo|\\.\\s*Timoteo|o(?:\\s*Timoteo|\\.\\s*Timoteo))|ir[ao](?:\\s*Timoteo|\\.\\s*Timoteo)))|em(?:ye(?:\\s*Timote|\\.\\s*Timote)|ier(?:\\s*Timothee|\\.\\s*Timothee|[es](?:\\s*Timothee|\\.\\s*Timothee))))|erse\\s*poslannja\\s*apostola\\s*Pavla\\s*do\\s*Tymofija)|YekTimot(?:aos|e(?:o(?:s|us)|us)|ha(?:os|eus))|E(?:lso(?:\\s*Timoteus|\\.\\s*Timoteus)|erste(?:\\s*Timoteus|\\.\\s*Timoteus)|nsimmainen(?:\\s*(?:Timoteukselle|Kirje\\s*Timoteukselle)|\\.\\s*(?:Timoteukselle|Kirje\\s*Timoteukselle)))|S\\.\\s*Pavlo\\s*a\\s*Timotheo\\.\\s*I\\.))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Tim"],
        testament: "n",
        prefix_group: 419
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:T(?:im|himot(?:y|hy)|ymot(?:hiws|eusza))|e(?:\\s*Timoteut|\\.\\s*Timoteut)|k(?:\\s*Timotejovi|\\.\\s*Timotejovi)|list\\s*Tim(?:ote(?:ovi|jovi)|etejovi)|List\\s*do\\s*Tymoteusza|Kirje\\s*Timoteukselle)|\\.\\s*(?:T(?:im|himot(?:y|hy)|ymoteusza)|list\\s*Tim(?:ote(?:ovi|jovi)|etejovi)|List\\s*do\\s*Tymoteusza|Kirje\\s*Timoteukselle)|Tim|nd(?:\\s*T(?:im|himot(?:y|hy))|\\.\\s*T(?:im|himot(?:y|hy)))|e(?:\\s*Timot(?:eus|hee)|\\.\\s*Timot(?:eus|hee)|me(?:\\s*Timothee|\\.\\s*Timothee))|d(?:\\s*Timothee|\\.\\s*Timothee|e(?:\\s*Timothee|\\.\\s*Timothee)))|II(?:\\s*(?:Ti|Kay\\s*Timoteo|list\\s*Timetejovi)|\\.\\s*(?:Ti|Kay\\s*Timoteo|list\\s*Timetejovi))|D(?:ru(?:h(?:a(?:\\s*(?:T(?:m|im)|list\\s*Tim(?:ote(?:ovi|jovi)|etejovi))|\\.\\s*(?:T(?:m|im)|list\\s*Tim(?:ote(?:ovi|jovi)|etejovi)))|y(?:\\s*(?:T(?:m|im)|list(?:\\s*Tim(?:ote(?:ovi|jovi)|etejovi)|\\.\\s*Timote(?:ovi|jovi)))|\\.\\s*(?:T(?:m|im)|list\\s*Tim(?:ote(?:ovi|jovi)|etejovi)))|e\\s*poslannja\\s*apostola\\s*Pavla\\s*do\\s*Tymofija)|ga(?:\\s*(?:T(?:imoteju|ymoteusza)|List\\s*do\\s*Tymoteusza|poslanica\\s*Timoteju)|\\.\\s*(?:T(?:imoteju|ymoteusza)|List\\s*do\\s*Tymoteusza)))|o(?:Timotha(?:os|eus)|vomTimot(?:e(?:o|us)|a(?:os|ios)|ha(?:os|eus|ios)))|e(?:zyem(?:\\s*Timote|\\.\\s*Timote)|uxieme(?:\\s*Timothee|\\.\\s*Timothee|s(?:\\s*Timothee|\\.\\s*Timothee))))|And(?:re(?:\\s*Tim|\\.\\s*Tim)|en(?:\\s*Timoteus|\\.\\s*Timoteus))|Se(?:cond(?:\\s*T(?:im|himot(?:y|hy))|\\.\\s*T(?:im|himot(?:y|hy))|a\\s*(?:Timoteo|lettera\\s*a\\s*Timoteo))|gunda\\s*Timoteo)|T(?:weede(?:\\s*Tim|\\.\\s*Timoteus)|imoteyos\\s*Labaad|oinen(?:\\s*(?:Timoteukselle|Kirje\\s*Timoteukselle)|\\.\\s*(?:Timoteukselle|Kirje\\s*Timoteukselle)))|Masodik(?:\\s*Timoteus|\\.\\s*Timoteus)|Barua\\s*ya\\s*Pili\\s*kwa\\s*Timotheo|Naa77antto(?:\\s*Ximootiyoosa|\\.\\s*Ximootiyoosa)|Waraka\\s*wa\\s*Pili\\s*kwa\\s*Timotheo))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jas"],
        testament: "n",
        prefix_group: 420
      }, `(?:^|(?<=[^\\p{L}]))((?:Ja(?:me|c(?:q|ob(?:[oi]|us))|k(?:[ua]b|o(?:b|vljeva))|akobin)|Ia[gc]o|Ya(?:'akov\\s*\\(Jas\\)|’akov\\s*\\(Jas\\)|cq|q(?:ub(?:i|e[eh])|oob(?:i|e[ehy]))|a(?:qoob(?:[ia]|ey)|kov\\s*letter))|yak(?:ubko|obacem)|Layang\\s*Yakobus|Barua\\s*ya\\s*Yakobo|Waraka\\s*wa\\s*Yakobo|Poslannja\\s*apostola\\s*Jakova))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Pet"],
        testament: "n",
        prefix_group: 421
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Petrova\\s*1(?![\\s*]*[:.][\\s*]*\\d)|(?:1(?:\\s*(?:P(?:e[rtd]|tr|i(?:e|otr)|je|at(?:r[aiu]s|ar[ia]s))|patras|de\\s*Pedro|k(?:\\s*Petrov|\\.\\s*Petrov)|San\\s*Pedro|[ie](?:\\s*Pjetrit|\\.\\s*Pjetrit)|Kefa\\s*\\(1\\s*Pe\\)|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra))|list\\s*Petruv)|\\.(?:\\s*(?:P(?:e(?:[rt]|dr)|tr|hia|i(?:otr|e(?:t(?:ro|arin)|rre))|ataras|jetrit)|San\\s*Pedro|patrusko|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra))|list\\s*Petruv)|o(?:\\s*(?:Pedro|San\\s*Pedro)|\\.\\s*(?:Pedro|San\\s*Pedro)))|P(?:et|hi|at(?:r[aiu]s|aris))|ptr|st(?:\\s*P[et]|\\.\\s*P[et])|e(?:\\s*Petr|\\.\\s*Petr|r(?:\\s*Pierre|\\.\\s*Pierre|e(?:\\s*Pierre|\\.\\s*Pierre)))|o(?:\\s*(?:Pedro|San\\s*Pedro)|\\.\\s*(?:Pedro|San\\s*Pedro))|a(?:\\s*Pedro|\\.\\s*Pedro))|I(?:\\s*(?:P(?:e(?:[rt]|dr)|tr|hia|i(?:otr|e(?:t(?:ro|arin)|rre)))|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra))|list\\s*Petruv)|\\.\\s*(?:P(?:e(?:[rt]|dr)|tr|hia|i(?:otr|e(?:t(?:ro|arin)|rre)))|San\\s*Pedro|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra))|list\\s*Petruv))|P(?:e(?:t(?:er|r[io]\\s*I)|rse\\s*poslannja\\s*apostola\\s*Petra)|r(?:em(?:ye(?:\\s*P[iy]e|\\.\\s*P[iy]e)|ier(?:\\s*Pierre|\\.\\s*Pierre|[es](?:\\s*Pierre|\\.\\s*Pierre)))|im(?:e(?:r(?:\\s*(?:Pedro|San\\s*Pedro)|\\.\\s*(?:Pedro|San\\s*Pedro)|o(?:\\s*Pedro|\\.\\s*(?:Pedro|San\\s*Pedro)))|ir[ao](?:\\s*Pedro|\\.\\s*Pedro))|[oa](?:\\s*Pietro|\\.\\s*Pietro)))|ierwsz(?:[ay](?:\\s*(?:Piotr|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra)))|\\.\\s*(?:Piotr|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra))))|e(?:\\.\\s*(?:Piotr|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra)))|\\s*List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra)))))|Yek(?:\\s*pat(?:r[aiu]s|aris)|P(?:tr|etr[au]s)|pat(?:r[aiu]s|aris))|F(?:irst(?:\\s*P[et]|\\.\\s*P[et])|yrra\\s*(?:Petursbref|almenna\\s*bref\\s*Peturs))|Una(?:\\s*Pedro|\\.\\s*Pedro|ng(?:\\s*Pedro|\\.\\s*Pedro))|Avval(?:\\s*[Pp]at(?:r[aiu]s|aris)|P(?:tr|at(?:r[aiu]s|aris)|etr[ua]s)|pat(?:r[aiu]s|aris))|K(?:wanza(?:\\s*Pet|\\.\\s*Pet)|oiro(?:\\s*Pheexiroosa|\\.\\s*Pheexiroosa))|E(?:erste(?:\\s*Petr|\\.\\s*Petr)|rste(?:\\s*Petrus|\\.\\s*Petrus|[nrs](?:\\s*Petrus|\\.\\s*Petrus))|nsimmainen(?:\\s*Pietarin\\s*kirje|\\.\\s*Pietarin\\s*kirje))|avval\\s*petrus|p(?:etracem\\s*pahile\\s*patra|atrusko\\s*pahilo\\s*patra)|Barua\\s*ya\\s*Kwanza\\s*ya\\s*Petro|Waraka\\s*wa\\s*Kwanza\\s*wa\\s*Petro)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Pet"],
        testament: "n",
        prefix_group: 422
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Petrova\\s*2(?![\\s*]*[:.][\\s*]*\\d)|(?:2(?:\\s*(?:P(?:e[rtd]|tr|i(?:e|otr)|je|at(?:r[aiu]s|ar[ia]s))|patras|de\\s*Pedro|k(?:\\s*Petrov|\\.\\s*Petrov)|San\\s*Pedro|[ie](?:\\s*Pjetrit|\\.\\s*Pjetrit)|Kefa\\s*\\(2\\s*Pe\\)|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra))|list\\s*Petruv)|\\.(?:\\s*(?:P(?:e(?:[rt]|dr)|tr|hia|i(?:otr|e(?:t(?:ro|arin)|rre))|ataras|jetrit)|San\\s*Pedro|patrusko|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra))|list\\s*Petruv)|o(?:\\s*(?:Pedro|San\\s*Pedro)|\\.\\s*(?:Pedro|San\\s*Pedro)))|P(?:et|hi|at(?:r[aiu]s|aris))|ptr|nd(?:\\s*P(?:e[rt]|tr)|\\.\\s*P(?:e[rt]|tr))|e(?:\\s*P(?:etr|ierre)|\\.\\s*P(?:etr|ierre)|me(?:\\s*Pierre|\\.\\s*Pierre))|o(?:\\s*(?:Pedro|San\\s*Pedro)|\\.\\s*(?:Pedro|San\\s*Pedro))|a(?:\\s*Pedro|\\.\\s*Pedro)|d(?:\\s*Pierre|\\.\\s*Pierre|e(?:\\s*Pierre|\\.\\s*Pierre)))|II(?:\\s*P(?:[et]|[iy]e)|\\.\\s*P(?:[et]|[iy]e))|D(?:o(?:\\s*pat(?:r[aiu]s|aris)|P(?:tr|atras|etr[au]s)|pat(?:r[aiu]s|aris)|vom(?:\\s*[Pp]at(?:r[aiu]s|aris)|P(?:tr|at(?:r[aiu]s|aris)|etr[au]s)|pat(?:r[aiu]s|aris)))|ru(?:h(?:a(?:\\s*(?:P|list\\s*Petruv)|\\.\\s*(?:P|list\\s*Petruv))|y(?:\\s*(?:P|list(?:\\s*Petr[uo]v|\\.\\s*Petrov))|\\.\\s*(?:P|list\\s*Petruv))|e\\s*poslannja\\s*apostola\\s*Petra)|ga(?:\\s*(?:P(?:iotr|etrova)|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra)))|\\.\\s*(?:P(?:iotr|etrova)|List\\s*(?:Piotra|sw(?:\\s*Piotra|\\.\\s*Piotra)))))|e(?:zyem(?:\\s*P[iy]e|\\.\\s*P[iy]e)|uxieme(?:\\s*Pierre|\\.\\s*Pierre|s(?:\\s*Pierre|\\.\\s*Pierre))))|Kefa\\s*II|Se(?:cond(?:\\s*P[et]|\\.\\s*P[et]|[oa](?:\\s*Pietro|\\.\\s*Pietro))|gund(?:o(?:\\s*(?:Pedro|San\\s*Pedro)|\\.\\s*(?:Pedro|San\\s*Pedro))|a(?:\\s*Pedro|\\.\\s*Pedro)))|Andre(?:\\s*Pet|\\.\\s*Pet)|T(?:weede(?:\\s*Petr|\\.\\s*Petr)|oinen(?:\\s*Pietarin\\s*kirje|\\.\\s*Pietarin\\s*kirje))|Zweite(?:\\s*Petrus|\\.\\s*Petrus|[nrs](?:\\s*Petrus|\\.\\s*Petrus))|dovvom\\s*petrus|p(?:etracem\\s*dusre\\s*patra|atrusko\\s*dostro\\s*patra)|Barua\\s*ya\\s*Pili\\s*ya\\s*Petro|Waraka\\s*wa\\s*Pili\\s*wa\\s*Petro|Naa77antto(?:\\s*Pheexiroosa|\\.\\s*Pheexiroosa))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jude"],
        testament: "n",
        prefix_group: 423
      }, `(?:^|(?<=[^\\p{L}]))((?:Ju(?:d(?:[eya]|[uo]v|ina)|udaksen)|Giuda|Y(?:'hudah\\s*\\(Jud\\)|’hudah\\s*\\(Jud\\)|udas|a(?:h(?:uda[ahi]|ooda[ah])|ahudah)|eh(?:uda[ah]|oo(?:da[ahi]|zda)))|Iuda[se]|yahuda(?:ko|cem)|Barua\\s*ya\\s*Yuda))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Tob"],
        testament: "a",
        prefix_group: 424
      }, `(?:^|(?<=[^\\p{L}]))(Tob[it])(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jdt"],
        testament: "a",
        prefix_group: 425
      }, `(?:^|(?<=[^\\p{L}]))((?:J(?:d(?:th|ith)|ud(?:t|it))|Yudit[hi]|Giuditta|Kitab\\s*Yudit|Liber\\s*Iudith))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Macc"],
        testament: "a",
        prefix_group: 426
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:M(?:a[ck]|c[hb])|Wamakabayo|k(?:\\s*Machabejcov|\\.\\s*Machabejcov)|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|\\.(?:\\s*(?:Ma(?:k|c(?:c|ab(?:e|b(?:e|be))|habejcov|kabeerboken))|Wamakabayo|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|o(?:\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))))|e(?:\\s*Mak|\\.\\s*Mak|r(?:\\.\\s*Maccabees|e(?:\\s*Maccabees|\\.\\s*Maccabees)))|st(?:\\s*Mac(?:c|ab(?:e|b(?:e|be)))|\\.\\s*Mac(?:c|ab(?:e|b(?:e|be))))|o(?:\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))))|I(?:\\s*(?:Ma(?:k|c(?:c|ab(?:e|b(?:e|be))|habejcov))|Wamakabayo|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|\\.\\s*(?:Ma(?:k|c(?:c|ab(?:e|b(?:e|be))|habejcov))|Wamakabayo|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska))))|E(?:lso(?:\\s*Mak|\\.\\s*Mak)|erste(?:\\s*Mak|\\.\\s*Mak)|rste(?:\\s*Makkabae(?:r|er)|\\.\\s*Makkabae(?:r|er)|[ns](?:\\s*Makkabae(?:r|er)|\\.\\s*Makkabae(?:r|er))|r\\.\\s*Makkabae(?:r|er))|nsimmainen(?:\\s*makkabilaiskirja|\\.\\s*makkabilaiskirja))|F(?:irst(?:\\s*Mac(?:c|ab(?:e|b(?:e|be)))|\\.\\s*Mac(?:c|ab(?:e|b(?:e|be))))|yrsta\\s*Makkabeabok)|Kwanza(?:\\s*(?:Mak|Wamakabayo)|\\.\\s*(?:Mak|Wamakabayo))|Una(?:\\s*Macabeos|\\.\\s*Macabeos|ng(?:\\s*Macabeos|\\.\\s*Macabeos))|Wamakabayo\\s*I|Makkabeusok\\s*I|P(?:r(?:im(?:[oa](?:\\s*Maccabei|\\.\\s*Maccabei)|e(?:r(?:\\.\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|o\\.\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo))))|ir(?:a(?:\\s*Macabeus|\\.\\s*Macabeus)|o\\.\\s*Macabeus)))|emier(?:\\.\\s*Maccabees|\\s*livre\\s*des\\s*Maccabees|[es](?:\\s*Maccabees|\\.\\s*Maccabees)))|ierwszy\\s*Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Macc"],
        testament: "a",
        prefix_group: 427
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:M(?:a[ck]|c[hb])|Wamakabayo|k(?:\\s*Ma(?:kabejcov|chabejcov)|\\.\\s*Ma(?:kabejcov|chabejcov))|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|\\.(?:\\s*(?:Ma(?:k|c(?:c|ab(?:e|b(?:e|be))|habejcov|kabeerboken))|Wamakabayo|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|o(?:\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))))|e(?:\\s*Ma(?:k|ccabees)|\\.\\s*Ma(?:k|ccabees)|me(?:\\s*Maccabees|\\.\\s*Maccabees))|nd(?:\\s*Mac(?:c|ab(?:e|b(?:e|be)))|\\.\\s*Mac(?:c|ab(?:e|b(?:e|be))))|o(?:\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos))))|d(?:\\s*Maccabees|\\.\\s*Maccabees|e(?:\\s*Maccabees|\\.\\s*Maccabees)))|II(?:\\s*M(?:ac|ga\\s*Macabeo)|\\.\\s*M(?:ac|ga\\s*Macabeo))|D(?:ru(?:h(?:a(?:\\s*Ma(?:k|chabejcov)|\\.\\s*Ma(?:k|chabejcov))|y(?:\\s*(?:Ma(?:k|chabejcov)|list(?:\\s*Ma(?:kabejcov|chabejcov)|\\.\\s*Ma(?:kabejcov|chabejcov)))|\\.\\s*Ma(?:k|chabejcov)))|ga\\s*(?:Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska))|knjiga\\s*o\\s*Makabejcima))|euxieme(?:\\s*(?:Maccabees|livre\\s*des\\s*Maccabees)|\\.\\s*Maccabees|s(?:\\s*Maccabees|\\.\\s*Maccabees)))|T(?:weede(?:\\s*Mak|\\.\\s*Mak)|oinen(?:\\s*makkabilaiskirja|\\.\\s*makkabilaiskirja))|And(?:en(?:\\s*Makk|\\.\\s*Makk)|re(?:\\s*Makk|\\.\\s*Makk))|Se(?:cond(?:\\s*Mac(?:c|ab(?:e|b(?:e|be)))|\\.\\s*Mac(?:c|ab(?:e|b(?:e|be))))|gundo(?:\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))))|Masodik(?:\\s*Mak|\\.\\s*Mak)|Zweite(?:\\s*Makkabae(?:r|er)|\\.\\s*Makkabae(?:r|er)|[ns](?:\\s*Makkabae(?:r|er)|\\.\\s*Makkabae(?:r|er))|r\\.\\s*Makkabae(?:r|er))|Onnur\\s*Makkabeabok))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Chr"],
        testament: "o",
        prefix_group: 428
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:C(?:ro|hr[no])|K(?:r[no]|s(?:\\s*Kronik|\\.\\s*Kronik|iega(?:\\s*Kronik|\\.\\s*Kronik)))|I(?:st|tihas)|Par|H(?:anO|roniky)|Aikak|itihas|k(?:\\s*Kroni(?:k|cka)|\\.\\s*Kroni(?:k|cka)|niha\\s*kronik)|M(?:ga\\s*(?:Croni[ck]a|Kroni[kc]a)|ambo\\s*ya\\s*Nyakati)|Taariikhdii)|\\.(?:\\s*(?:K(?:ro|s(?:\\s*Kronik|\\.\\s*Kronik|iega(?:\\s*Kronik|\\.\\s*Kronik)))|Par|C(?:hr[no]|ron)|I(?:stwa|tihas)|Hroniky|Mga\\s*(?:Croni[ck]a|Kroni[kc]a)|kniha\\s*kronik|Taariikhdii)|o(?:\\s*Cronicas|\\.\\s*Cronicas))|HanO|e(?:\\s*(?:Kron|Chroniques)|\\.\\s*(?:Kron|Chroniques)|me(?:\\s*Chroniques|\\.\\s*Chroniques))|nd(?:\\s*C(?:hr[no]|ron)|\\.\\s*C(?:hr[no]|ron))|[oa](?:\\s*Cronicas|\\.\\s*Cronicas)|d(?:\\s*Chroniques|\\.\\s*Chroniques|e(?:\\s*Chroniques|\\.\\s*Chroniques)))|II(?:\\s*(?:Pa|Chr|Taar|Babad|Kwonik|Aikakirja|Mambo\\s*ya\\s*Nyakati)|\\.\\s*(?:Pa|Chr|Taar|Babad|Kwonik|Aikakirja|Mambo\\s*ya\\s*Nyakati))|A(?:\\s*kronikak\\s*masodik\\s*konyve|nd(?:en(?:\\s*Kron|\\.\\s*Kron)|ra(?:\\s*Kronikeboken|\\.\\s*Kronikeboken)))|Se(?:cond(?:\\s*C(?:hr[no]|ron)|\\.\\s*C(?:hr[no]|ron)|[oa](?:\\s*Cronache|\\.\\s*Cronache))|gund[oa](?:\\s*Cronicas|\\.\\s*Cronicas))|T(?:weede(?:\\s*Kron|\\.\\s*Kron)|aariikhdii\\s*Labaad)|D(?:ru(?:ga(?:\\s*K(?:ronik|s(?:\\s*Kronik|\\.\\s*Kronik|iega(?:\\s*Kronik|\\.\\s*Kronik)))|\\.\\s*Kronik)|hy\\s*list(?:\\s*Kroni(?:k|cka)|\\.\\s*Kroni(?:k|cka)))|e(?:zyem(?:\\s*(?:Istwa|Kwonik|liv\\s*Kwonik\\s*la)|\\.\\s*(?:Istwa|Kwonik))|uxieme(?:\\s*Chroniques|\\.\\s*Chroniques|s(?:\\s*Chroniques|\\.\\s*Chroniques)))|ivre(?:y\\s*Hayamim\\s*Bais|i-HamYamim\\s*Bet\\s*\\(2\\s*Ch\\)))|Ma(?:sodik(?:\\s*Kron|\\.\\s*Kron)|mbo\\s*ya\\s*Nyakati\\s*II)|Zweite(?:\\s*Chronik|\\.\\s*Chronik|[nrs](?:\\s*Chronik|\\.\\s*Chronik))|Pili(?:\\s*Mambo\\s*ya\\s*Nyakati|\\.\\s*Mambo\\s*ya\\s*Nyakati)|Kitab\\s*Tawarikh\\s*Yang\\s*Kedua|Cartea\\s*a\\s*doua\\s*Paralipomena|Het\\s*Tweede\\s*Boek\\s*der\\s*Kronieken))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Chr"],
        testament: "o",
        prefix_group: 429
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:C(?:ro|hr[no])|K(?:r[no]|s(?:\\s*Kronik|\\.\\s*Kronik|iega(?:\\s*Kronik|\\.\\s*Kronik)))|I(?:st|tihas)|Par|H(?:anO|roniky)|Aikak|itihas|k(?:\\s*Kroni(?:k|cka)|\\.\\s*Kroni(?:k|cka)|niha\\s*kronik)|M(?:ga\\s*(?:Croni[ck]a|Kroni[kc]a)|ambo\\s*ya\\s*Nyakati)|Taariikhdii)|\\.(?:\\s*(?:K(?:ro|s(?:\\s*Kronik|\\.\\s*Kronik|iega(?:\\s*Kronik|\\.\\s*Kronik)))|Par|C(?:hr[no]|ron)|I(?:stwa|tihas)|Hroniky|Mga\\s*(?:Croni[ck]a|Kroni[kc]a)|kniha\\s*kronik|Taariikhdii)|o(?:\\s*Cronicas|\\.\\s*Cronicas))|HanO|e(?:\\s*Kron|\\.\\s*Kron|r(?:\\s*Chroniques|\\.\\s*Chroniques|e(?:\\s*Chroniques|\\.\\s*Chroniques)))|st(?:\\s*C(?:hr[no]|ron)|\\.\\s*C(?:hr[no]|ron))|[oa](?:\\s*Cronicas|\\.\\s*Cronicas))|I(?:\\s*(?:K(?:ro|s(?:\\s*Kronik|\\.\\s*Kronik|iega(?:\\s*Kronik|\\.\\s*Kronik))|wonik\\s*Yo)|Par|C(?:hr[no]|ron)|Hroniky|Mga\\s*(?:Cronica|Kronika)|kniha\\s*kronik|Taariikhdii)|\\.\\s*(?:K(?:ro|s(?:\\s*Kronik|\\.\\s*Kronik|iega(?:\\s*Kronik|\\.\\s*Kronik)))|Par|C(?:hr[no]|ron)|Istwa|Hroniky|Mga\\s*(?:Cronica|Kronika)|kniha\\s*kronik|Taariikhdii|de\\s*las\\s*Chronicas\\.))|C(?:ron[io]cle|h(?:ron(?:ic(?:le|als)|ocle)|oron[io]cle)|oron[io]cle)|E(?:lso(?:\\s*Kron|\\.\\s*Kron)|erste(?:\\s*Kron|\\.\\s*Kron)|rste(?:\\s*Chronik|\\.\\s*Chronik|[nrs](?:\\s*Chronik|\\.\\s*Chronik)))|A(?:\\s*kronikak\\s*elso\\s*konyve|vval(?:\\s*[Tt](?:o(?:arikh|w(?:rikh|ar[iy]kh))|awarikh)|Chr|[Tt](?:o(?:arikh|w(?:rikh|ar[iy]kh))|awarikh)))|F(?:irst(?:\\s*C(?:hr[no]|ron)|\\.\\s*C(?:hr[no]|ron))|orsta(?:\\s*Kronikeboken|\\.\\s*Kronikeboken))|K(?:ronikak\\s*I|wanza(?:\\.\\s*(?:Nya|Mambo\\s*ya\\s*Nyakati)|\\s*Mambo\\s*ya\\s*Nyakati))|Una(?:\\s*(?:Cronica|Kronik(?:a|el)|Mga\\s*(?:Cronica|Kronika)|Paralipomeno)|\\.\\s*(?:Cronica|Kronik(?:a|el)|Mga\\s*(?:Cronica|Kronika)|Paralipomeno)|ng(?:\\s*(?:Cronica|Kronik(?:a|el)|Mga\\s*(?:Cronica|Kronika)|Paralipomeno)|\\.\\s*(?:Cronica|Kronik(?:a|el)|Mga\\s*(?:Cronica|Kronika)|Paralipomeno)))|P(?:r(?:em(?:ye(?:\\s*(?:Istwa|Kwonik|liv\\s*Kwonik\\s*la)|\\.\\s*(?:Istwa|Kwonik))|ier(?:\\s*Chroniques|\\.\\s*Chroniques|[es](?:\\s*Chroniques|\\.\\s*Chroniques)))|im(?:[oa](?:\\s*Cronache|\\.\\s*Cronache)|e(?:r(?:\\s*Cronicas|\\.\\s*Cronicas|o(?:\\s*Cronicas|\\.\\s*Cronicas))|ir[ao](?:\\s*Cronicas|\\.\\s*Cronicas))))|aralipomenon|ierwsz(?:y(?:\\s*K(?:ronik|s(?:\\s*Kronik|\\.\\s*Kronik|iega(?:\\s*Kronik|\\.\\s*Kronik)))|\\.\\s*Kronik)|[ae]\\.\\s*Kronik))|Divrei\\s*Hayamim\\s*I|itihasko\\s*pustak|Ta(?:ariikhda\\s*Kowaad|warikh\\s*Yang\\s*Pertama)|Het\\s*Eerste\\s*Boek\\s*der\\s*Kronieken))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mal"],
        testament: "o",
        prefix_group: 430
      }, `(?:^|(?<=[^\\p{L}]))((?:M(?:a(?:-la-(?:ki|chi)|l(?:[ac]|ichi|ea(?:k(?:i|hi)|hi|chi))|alaki)|il(?:k|aki)|elaki)|mal(?:'a|’a)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Titus"],
        testament: "n",
        prefix_group: 431
      }, `(?:^|(?<=[^\\p{L}]))((?:T(?:i(?:t[ouei]|it(?:u|os))|ytusa|a[iy]toos)|tita(?:la|slai)|Poslannja\\s*apostola\\s*Pavla\\s*do\\s*Tyta))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Job"],
        testament: "o",
        prefix_group: 432
      }, `(?:^|(?<=[^\\p{L}]))((?:I(?:ob\\.|job|y(?:o(?:b|v\\s*\\(Job\\))|yooba))|Hiob|Job(?:\\s*konyve|[asi])|A(?:y(?:u(?:b|ub)|obe|yoob)|iyoob)|iyob|Yobu|Giobbe|Eiyoob|K(?:\\s*Jobova|\\.\\s*Jobova|n(?:jiga\\s*o\\s*Jo[bv]u|iha(?:\\s*Jobova|\\.\\s*Jobova)))|ayyubko|Li(?:v\\s*Job\\s*la|ber\\s*Iob)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jonah"],
        testament: "o",
        prefix_group: 433
      }, `(?:^|(?<=[^\\p{L}]))((?:Jo(?:n(?:a|is)|on(?:a|is)|un(?:is|asi))|Y(?:o(?:n(?:a|us|ese|isi)|on|un(?:is|as(?:-[iy]|s)|esi|us[is]))|un(?:is|as(?:s|ah)|us(?:-[iy]|[eis])))|yona|Giona|Ionas|Kitab\\s*Nabi\\s*Yunus))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3Macc"],
        testament: "a",
        prefix_group: 434
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:3(?:\\s*(?:M(?:c[hb]|a(?:k|c(?:[chk]|ab(?:e|b(?:e|be)))))|Wamakabayo|k(?:\\s*Machabejcov|\\.\\s*Machabejcov)|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|\\.(?:\\s*(?:Ma(?:k|c(?:c|ab(?:e|b(?:e|be))|habejcov|kabeerboken))|Wamakabayo|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|o(?:\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))))|Macc|e(?:\\s*Ma(?:k|ccabees)|\\.\\s*Ma(?:k|ccabees)|me(?:\\s*Maccabees|\\.\\s*Maccabees))|rd(?:\\s*Mac(?:c|ab(?:e|b(?:e|be)))|\\.\\s*Mac(?:c|ab(?:e|b(?:e|be))))|o(?:\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))))|T(?:atu(?:\\s*(?:Mak|Wamakabayo)|\\.\\s*(?:Mak|Wamakabayo))|hird(?:\\s*Mac|\\.\\s*Mac)|r(?:e(?:dje(?:\\s*Ma(?:kk|ckabeerboken)|\\.\\s*Ma(?:kk|ckabeerboken))|tia(?:\\s*(?:Machabejcov|kniha(?:\\s*Machabejcov|\\.\\s*Machabejcov))|\\.\\s*Machabejcov)|ca\\s*knjiga\\s*o\\s*Makabejcima)|oisieme(?:\\s*Maccabees|\\.\\s*Maccabees|s(?:\\s*Maccabees|\\.\\s*Maccabees)))|er(?:z[oa](?:\\s*Maccabei|\\.\\s*Maccabei)|ce(?:r(?:\\.\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|o\\.\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo))))|ir(?:a(?:\\s*Macabeus|\\.\\s*Macabeus)|o\\.\\s*Macabeus))))|D(?:erde(?:\\s*Mak|\\.\\s*Mak)|ritte(?:\\s*Makkabae(?:r|er)|\\.\\s*Makkabae(?:r|er)|[ns](?:\\s*Makkabae(?:r|er)|\\.\\s*Makkabae(?:r|er))|r\\.\\s*Makkabae(?:r|er)))|Harmadik(?:\\s*Mak|\\.\\s*Mak)|Ikatlong(?:\\s*Macabeos|\\.\\s*Macabeos)|Kolmas(?:\\s*makkabilaiskirja|\\.\\s*makkabilaiskirja)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["4Macc"],
        testament: "a",
        prefix_group: 435
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:4(?:\\s*(?:M(?:c[hb]|a(?:k|c(?:[chk]|ab(?:e|b(?:e|be)))))|Wamakabayo|k(?:\\s*Machabejcov|\\.\\s*Machabejcov)|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|\\.(?:\\s*(?:Ma(?:k|c(?:c|ab(?:e|b(?:e|be))|habejcov|kabeerboken))|Wamakabayo|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|o(?:\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))))|Macc|th(?:\\s*Mac(?:c|ab(?:e|b(?:e|be)))|\\.\\s*Mac(?:c|ab(?:e|b(?:e|be))))|o(?:\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos)))|\\.\\s*Mac(?:ab(?:e(?:os|eos)|be(?:os|eos))|cab(?:e(?:os|eos)|be(?:os|eos))))|e(?:\\s*Maccabees|\\.\\s*Maccabees|me(?:\\s*Maccabees|\\.\\s*Maccabees)))|I(?:V(?:\\s*(?:Ma(?:k|c(?:c|ab(?:e|b(?:e|be))|habejcov))|Wamakabayo|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|\\.\\s*(?:Ma(?:k|c(?:c|ab(?:e|b(?:e|be))|habejcov))|Wamakabayo|Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska))))|kaapat(?:\\s*Macabeos|\\.\\s*Macabeos))|N(?:ne(?:\\s*(?:Mak|Wamakabayo)|\\.\\s*(?:Mak|Wamakabayo))|eljas(?:\\s*makkabilaiskirja|\\.\\s*makkabilaiskirja))|C(?:tvrta(?:\\s*Mak|\\.\\s*Mak)|uarto(?:\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|\\.\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo))))|zwarta\\s*Ks(?:\\s*Machabejska|\\.\\s*Machabejska|ieg[ai](?:\\s*Machabejska|\\.\\s*Machabejska)))|Vier(?:de(?:\\s*Mak|\\.\\s*Mak)|te(?:\\s*Makkabae(?:r|er)|\\.\\s*Makkabae(?:r|er)|[ns](?:\\s*Makkabae(?:r|er)|\\.\\s*Makkabae(?:r|er))))|Fjerde(?:\\s*Makk|\\.\\s*Makk)|Qua(?:rt[ao](?:\\s*Mac(?:abeus|cabei)|\\.\\s*Mac(?:abeus|cabei))|trieme(?:\\s*Maccabees|\\.\\s*Maccabees|s(?:\\s*Maccabees|\\.\\s*Maccabees)))|Stvrta(?:\\s*(?:Machabejcov|kniha(?:\\s*Machabejcov|\\.\\s*Machabejcov))|\\.\\s*Machabejcov)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sus"],
        testament: "a",
        prefix_group: 436
      }, `(?:^|(?<=[^\\p{L}]))((?:Zsuz|Susan(?:a|n[ae]|ei)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Thess"],
        testament: "n",
        prefix_group: 437
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Solunjanima\\s*1(?![\\s*]*[:.][\\s*]*\\d)|(?:1(?:\\s*(?:S(?:ol|elanikasve)|T(?:h[es]s|es(?:[sl]|aloni(?:k|c(?:a|kym|en(?:i|s(?:e|ow))|ieni)|ika|s(?:yen|ense)))|saloni(?:k(?:i|ee)|cians)|aga-Tesaloni[ck]a)|k(?:\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom))|\\.\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom)))|i(?:\\s*Selanikasve|\\.\\s*Selanikasve)|e(?:\\s*(?:Selanikasve|Thesalonikasve)|\\.\\s*(?:Selanikasve|Thesalonikasve))|list\\s*(?:Solunskym|Tesalonickym)|Wathesalonike|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-(?:\\s*Tesaloni[ck]a|Tesaloni[ck]a))))|\\.(?:\\s*(?:S(?:ol|elanikasve)|T(?:h[es]s|es(?:s|aloni(?:k|c(?:a|kym|en(?:i|s(?:e|ow)))|ika|sense))|aga-Tesaloni[ck]a)|list\\s*(?:Solunskym|Tesalonickym)|Wathesalonike|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-(?:\\s*Tesaloni[ck]a|Tesaloni[ck]a))))|o(?:\\s*Tesaloni[cs]ense|\\.\\s*Tesaloni[cs]ense))|tsl|st(?:\\s*Th(?:s|es)|\\.\\s*Th(?:s|es))|e(?:\\s*T(?:ess|hess)|\\.\\s*T(?:ess|hess)|r(?:\\.\\s*Thesaloniciens|e(?:\\s*Thesaloniciens|\\.\\s*Thesaloniciens)))|Tsaloni(?:k(?:i|ee)|cians)|o(?:\\s*Tesaloni[cs]ense|\\.\\s*Tesaloni[cs]ense))|I(?:\\s*(?:Sol|T(?:h[es]s|es(?:s|aloni(?:k|c(?:a|kym|en(?:i|s(?:e|ow)))|ika|s(?:ense|yen\\s*Yo))))|list\\s*(?:Solunskym|Tesalonickym)|Wathesalonike|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-\\s*Tesaloni[ck]a)))|\\.\\s*(?:Sol|T(?:h[es]s|es(?:s|aloni(?:k|c(?:a|kym|en(?:i|s(?:e|ow)))|ika|sense)))|list\\s*(?:Solunskym|Tesalonickym)|Wathesalonike|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-\\s*Tesaloni[ck]a))))|avvalts|First(?:\\s*Th(?:s|es)|\\.\\s*Th(?:s|es))|K(?:wanza(?:\\s*(?:Th|Wathesalonike)|\\.\\s*(?:Th|Wathesalonike))|oiro(?:\\s*Tasalonqqe|\\.\\s*Tasalonqqe))|E(?:lso(?:\\s*T(?:essz|hessz)|\\.\\s*T(?:essz|hessz))|erste(?:\\s*T(?:ess|hess)|\\.\\s*T(?:ess|hess)))|Avval(?:\\s*T(?:esalonikian|hesalonikian)|T(?:hes(?:s|alonikian)|esalonikian))|T(?:hes(?:al(?:oni(?:an|ns|ons|[ci]ans)|lonians)|elon(?:ian|ains)|olonian|s(?:elon(?:ian|ains)|oloni(?:an|ns)))|esoloniika\\s*Kowaad)|Yek(?:\\s*T(?:saloni(?:k(?:i|ee)|cians)|esalonikian|hesalonikian)|T(?:saloni(?:k(?:i|ee)|cians)|esalonikian|hesalonikian))|Una(?:\\s*(?:Tesaloni(?:c(?:a|ense)|ka|sense)|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-\\s*Tesaloni[ck]a)))|\\.\\s*(?:Tesaloni(?:c(?:a|ense)|ka|sense)|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-\\s*Tesaloni[ck]a)))|ng(?:\\s*(?:Tesaloni(?:c(?:a|ense)|ka|sense)|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-\\s*Tesaloni[ck]a)))|\\.\\s*(?:Tesaloni(?:c(?:a|ense)|ka|sense)|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-\\s*Tesaloni[ck]a)))))|Wathesalonike\\s*I|P(?:r(?:em(?:ye(?:\\s*Tesalonik|\\.\\s*Tesalonik)|ier(?:\\.\\s*Thesaloniciens|[es](?:\\s*Thesaloniciens|\\.\\s*Thesaloniciens)))|imer(?:\\s*Tesaloni[cs]ense|\\.\\s*Tesaloni[cs]ense|o(?:\\s*Tesaloni[cs]ense|\\.\\s*Tesaloni[cs]ense)))|ierwsz[aey](?:\\s*Tesalonicensow|\\.\\s*Tesalonicensow)|erse\\s*poslannja\\s*apostola\\s*Pavla\\s*do\\s*solunjan)|S\\.\\s*Pavlo\\s*a\\s*los\\s*Thess\\.\\s*I\\.)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Thess"],
        testament: "n",
        prefix_group: 438
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Solunjanima\\s*2(?![\\s*]*[:.][\\s*]*\\d)|(?:2(?:\\s*(?:S(?:ol|elanikasve)|T(?:h[es]s|es(?:[sl]|aloni(?:k|c(?:a|kym|en(?:i|s(?:e|ow)))|ika|s(?:yen|ense)))|saloni(?:k(?:i|ee)|cians)|aga-Tesaloni[ck]a)|k(?:\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom))|\\.\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom)))|i(?:\\s*Selanikasve|\\.\\s*Selanikasve)|e(?:\\s*(?:Selanikasve|Thesalonikasve)|\\.\\s*(?:Selanikasve|Thesalonikasve))|list\\s*(?:Solunskym|Tesalonickym)|Wathesalonike|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-(?:\\s*Tesaloni[ck]a|Tesaloni[ck]a))))|\\.(?:\\s*(?:S(?:ol|elanikasve)|T(?:h[es]s|es(?:s|aloni(?:k|c(?:a|kym|en(?:i|s(?:e|ow)))|ika|sense))|aga-Tesaloni[ck]a)|list\\s*(?:Solunskym|Tesalonickym)|Wathesalonike|Mga\\s*T(?:esaloni[cs]ense|aga(?:\\s*Tesaloni[ck]a|-(?:\\s*Tesaloni[ck]a|Tesaloni[ck]a))))|o(?:\\s*Tesaloni[cs]ense|\\.\\s*Tesaloni[cs]ense))|tsl|nd(?:\\s*Th(?:s|es)|\\.\\s*Th[es]s)|e(?:\\s*T(?:ess|hes(?:s|aloniciens))|\\.\\s*T(?:ess|hes(?:s|aloniciens))|me(?:\\s*Thesaloniciens|\\.\\s*Thesaloniciens))|Tsaloni(?:k(?:i|ee)|cians)|o(?:\\s*Tesaloni[cs]ense|\\.\\s*Tesaloni[cs]ense)|d(?:\\s*Thesaloniciens|\\.\\s*Thesaloniciens|e(?:\\s*Thesaloniciens|\\.\\s*Thesaloniciens)))|II(?:\\s*T(?:h[se]|es)|\\.\\s*T(?:h[se]|es))|D(?:ru(?:h(?:a(?:\\s*(?:Te|list\\s*(?:Solunskym|Tesalonickym))|\\.\\s*(?:Te|list\\s*(?:Solunskym|Tesalonickym)))|y(?:\\s*(?:Te|list(?:\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom))|\\.\\s*(?:Solun(?:skym|canom)|Tesalonic(?:kym|anom))))|\\.\\s*(?:Te|list\\s*(?:Solunskym|Tesalonickym)))|e\\s*poslannja\\s*apostola\\s*Pavla\\s*do\\s*solunjan)|ga(?:\\s*(?:Solunjanima|Tesalonicensow|poslanica\\s*Solunjanima)|\\.\\s*(?:Solunjanima|Tesalonicensow)))|o(?:\\s*T(?:saloni(?:k(?:i|ee)|cians)|esalonikian|hesalonikian)|vom(?:\\s*T(?:saloni(?:k(?:i|ee)|cians)|esalonikian|hesalonikian)|T(?:hes(?:s|alonikian)|saloni(?:k(?:i|ee)|cians)|esalonikian))|T(?:saloni(?:k(?:i|ee)|cians)|esalonikian|hesalonikian))|e(?:zyem(?:\\s*Tesalonik|\\.\\s*Tesalonik)|uxieme(?:\\s*Thesaloniciens|\\.\\s*Thesaloniciens|s\\.\\s*Thesaloniciens)))|Pili(?:\\s*The|\\.\\s*The)|dovvomts|S(?:\\.\\s*Pavlo\\s*a\\s*los\\s*Thess\\.\\s*II\\.|e(?:cond(?:\\s*Th(?:s|es)|\\.\\s*Th(?:s|es))|gundo(?:\\s*Tesaloni[cs]ense|\\.\\s*Tesaloni[cs]ense)))|T(?:weede(?:\\s*T(?:es|hess)|\\.\\s*T(?:ess|hess))|esoloniika\\s*Labaad)|And(?:re(?:\\s*Tess|\\.\\s*Tess)|en(?:\\s*Thess|\\.\\s*Thess))|Masodik(?:\\s*T(?:essz|hessz)|\\.\\s*T(?:essz|hessz))|Naa77antto(?:\\s*Tasalonqqe|\\.\\s*Tasalonqqe)|Barua\\s*ya\\s*Pili\\s*kwa\\s*Wathesalonike|Waraka\\s*wa\\s*Pili\\s*kwa\\s*Wathesalonik[ei])))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["GkEsth"],
        testament: "a",
        prefix_group: 439
      }, `(?:^|(?<=[^\\p{L}]))((?:Est(?:\\s*(?:\\(Gr\\)|Yun)|\\.\\s*Yunani|g|Yun)|G(?:k\\s*Est|r(?:\\.\\s*Est|eek\\s*Est))|Kr\\.\\s*Est))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Neh"],
        testament: "o",
        prefix_group: 440
      }, `(?:^|(?<=[^\\p{L}]))((?:N(?:e(?:h(?:m|amia|e(?:m(?:-yah|a(?:h|[ai](?:h|[ai]h))|i(?:[ahe]|i(?:h|[ai]h)|ja)|[jy]a|eia)|em[iy]a)|im(?:a(?:h|[ai](?:h|[ai]h))|i(?:[ah]|i(?:h|[ai]h))|ya))|emi|xemyaah|chemyah\\s*\\(Neh\\))|ahi)|nahemya|Liv\\s*Neyemi\\s*an|Knjiga\\s*Nehemijina))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["EpJer"],
        testament: "a",
        prefix_group: 441
      }, `(?:^|(?<=[^\\p{L}]))((?:B(?:Jer|r\\s*Jer)|Ep(?:\\s*Jer|\\.\\s*Jer|Jer)|Jer(?:\\s*br|br)|Or(?:\\s*Ier|\\.\\s*Ier)|L(?:i(?:\\s*ni\\s*Jer|h\\s*Jer)|et-ger)|Su(?:r(?:\\s*Yer|Yer)|l\\s*Jer)|Cart(?:\\s*Jer|\\.\\s*Jer|a\\s*(?:Jer|de\\s*Jer))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Dan"],
        testament: "o",
        prefix_group: 442
      }, `(?:^|(?<=[^\\p{L}]))((?:Da(?:n(?:e|i(?:'el\\s*\\(Dan\\)|’el\\s*\\(Dan\\)|[ae]l|lo|jel|y(?:a(?:l|[ehi]l)|el))|y(?:[ie]l|a(?:l|[ehi]l)))|an(?:yeel|eela|iyyel))|daniel))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["SgThree"],
        testament: "a",
        prefix_group: 443
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:S(?:\\s*(?:of\\s*(?:3(?:\\s*(?:Y|Ch)|\\.\\s*(?:Y|Ch))|Th(?:\\s*(?:Y|Ch)|\\.\\s*(?:Y|Ch)|ree(?:\\s*(?:Y|Ch)|\\.\\s*(?:Y|Ch)))|III\\s*Ch)|Th(?:\\s*Ch|ree(?:\\s*(?:Y|Ch)|\\.\\s*(?:Y|Ch))))|\\.\\s*(?:Th(?:\\s*Ch|ree(?:\\s*(?:Y|Ch)|\\.\\s*(?:Y|Ch)))|of\\s*Th(?:\\s*Ch|ree(?:\\s*(?:Y|Ch)|\\.\\s*(?:Y|Ch))))|g(?:\\s*Three|Three)|ng\\s*Three)|C(?:t\\s*3\\s*Jo|an\\s*y\\s*(?:Tri\\s*L(?:anc|lanc)|tri\\s*llangc))|L(?:ag(?:Puj|u\\s*(?:P(?:emuda|ujian\\s*Ketiga\\s*Pemuda)|3\\s*Pemuda))|ied\\s*van\\s*de\\s*drie\\s*jongemannen)|3\\s*Jovenes|T(?:r(?:ei\\s*tineri|i\\s*muzi\\s*v\\s*rozpalene\\s*peci|aja\\s*mladenci\\s*v\\s*rozpalenej\\s*peci)|he\\s*Three\\s*Holy\\s*Children)|Kolmen\\s*(?:miehen|nuoren\\s*miehen)|Gesang\\s*der\\s*[dD]rei|De\\s*tre\\s*m(?:enns\\s*sang|annens\\s*lovsang)|Awit\\s*(?:ng\\s*Tatlong\\s*Kabataan|sa\\s*Tulo\\s*ka\\s*Batan-ong\\s*Lalaki)|Hymn\\s*of\\s*the\\s*Three\\s*Young\\s*Men))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Col"],
        testament: "n",
        prefix_group: 444
      }, `(?:^|(?<=[^\\p{L}]))((?:C(?:ol(?:os|usi(?:an|yan)|as(?:i[ao]ns|si[ao]ns)|l[ao]si[ao]ns)|al(?:as(?:i[ao]ns|si[ao]ns)|lasi[ao]ns))|K(?:ol(?:os|us(?:i(?:an|y[au]n)|yans|siyan))|ulus(?:iy|saiyon))|Qolasiyaasa|Mga\\s*[CK]olonsense|kalass(?:aikarams|iharulai)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Bar"],
        testament: "a",
        prefix_group: 445
      }, `(?:^|(?<=[^\\p{L}]))(Ba(?:r(?:u(?:[ckh]|que)|ik|vch\\.)|arukin))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Bel"],
        testament: "a",
        prefix_group: 446
      }, `(?:^|(?<=[^\\p{L}]))((?:Dewa\\s*Bel|B(?:el(?:\\s*(?:&\\s*(?:S(?:nake|erpent)|Dragon|the\\s*(?:S(?:nake|erpent)|Dragon))|a(?:\\s*drak|'r\\s*Ddraig|’r\\s*Ddraig|nd\\s*(?:S(?:nake|erpent)|Dragon|the\\s*(?:S(?:nake|erpent)|Dragon))|t\\s*ang\\s*Dragon)|dan\\s*Naga|e(?:\\s*(?:o\\s*[Dd]ragao|il\\s*Drago)|n\\s*de\\s*draak|s\\s*a\\s*sarkany|t\\s*(?:le\\s*(?:[Dd]ragon|[Ss]erpent)|draconis))|o(?:g\\s*(?:Dragen|dr(?:aken|ekinn))|ch\\s*Ormguden)|y\\s*el\\s*(?:Dragon|Serpiente)|und\\s*(?:Drache|der\\s*Drache|Vom\\s*Drachen)|si\\s*dragonul|ja\\s*lohikaarme)|a\\s*i\\s*weza)|aal\\s*es\\s*a\\s*sarkany)|Si\\s*Bel\\s*ug\\s*ang\\s*Dragon|Histoia\\s*Beli\\s*et\\s*draconis|Opowiadaniem\\s*o\\s*Belu\\s*i\\s*wezu))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lev"],
        testament: "o",
        prefix_group: 447
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:L(?:[ev]|iv(?:et(?:cus|[ei]cus)|it(?:cus|ecus)))|3(?:\\s*(?:M[oz]|Buch\\s*Mose)|\\.\\s*(?:Mo(?:s|jsijeva)|Buch\\s*Mose)|e(?:\\s*Mosebok|\\.\\s*Mosebok))|Imt|W(?:al|ogaabaa)|Vayiqra))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lam"],
        testament: "o",
        prefix_group: 448
      }, `(?:^|(?<=[^\\p{L}]))((?:L[am]|T(?:r|uz)|P(?:l|a(?:g|nag))|Kl|N(?:ar|o(?:oha|uhe))|Rat|Mao|E(?:khah|i[ck]hah)|Va(?:lit|jtimet)|So(?:gh(?:-name|nama)|ug-name)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rev"],
        testament: "n",
        prefix_group: 449
      }, `(?:^|(?<=[^\\p{L}]))((?:R(?:[ev]|iv)|Z[jb]|A(?:p[cko]|j(?:u|juutaa))|O(?:bj|p(?:b|enb))|Jel|Da(?:t|dguddiad)|Ufu|Wahy|P(?:a(?:hayag|medaran)|inadayag)|muk(?:shaf(?:e|ah)|a(?:ash(?:f(?:a|ehi)|efa)|sh(?:a(?:f(?:o|eh)|afi)|ef[ai]|fe(?:a|ha))))|Muujintii))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ruth"],
        testament: "o",
        prefix_group: 450
      }, `(?:^|(?<=[^\\p{L}]))(R(?:[ut]|it))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Prov"],
        testament: "o",
        prefix_group: 451
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:r|eld|woveb|overbs)|Ord|S(?:nl|ananl)|M(?:it|aah|eth)|Diar|hikm|Kawikaan|Neetivachan))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jer"],
        testament: "o",
        prefix_group: 452
      }, `(?:^|(?<=[^\\p{L}]))((?:[JGY](?:r|er)|Ier))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Dan"],
        testament: "o",
        prefix_group: 453
      }, `(?:^|(?<=[^\\p{L}]))(D(?:l|a(?:n|an)|haniel))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Joel"],
        testament: "o",
        prefix_group: 454
      }, `(?:^|(?<=[^\\p{L}]))((?:J(?:l|o(?:'el|’el|e|il|[aow]el))|Y(?:"oel|l|o(?:'el\\(Jol\\)|’el\\(Jol\\)|e|ael)|uoil)|Io[ei]l))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zeph"],
        testament: "o",
        prefix_group: 455
      }, `(?:^|(?<=[^\\p{L}]))((?:Zp|S(?:o(?:f|ph)|e(?:f|pania))|zof|Tef|Dhof(?:-nia|ani(?:a|yah)|en(?:ya|iya)|in[iy]a)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zech"],
        testament: "o",
        prefix_group: 456
      }, `(?:^|(?<=[^\\p{L}]))((?:Z[ca]|S(?:ac(?:h|arias)|ech)|Xa-cha-ri))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mark"],
        testament: "n",
        prefix_group: 457
      }, `(?:^|(?<=[^\\p{L}]))((?:M(?:r|a[rk])|S(?:t(?:\\s*Mk|\\.\\s*Mk)|aint(?:\\s*Mk|\\.\\s*Mk))|Gospel\\s*of(?:\\s*Mk|\\.\\s*Mk)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Luke"],
        testament: "n",
        prefix_group: 458
      }, `(?:^|(?<=[^\\p{L}]))(L(?:[kuc]|ik|o(?:[kq]a|o[qk]a)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rom"],
        testament: "n",
        prefix_group: 459
      }, `(?:^|(?<=[^\\p{L}]))((?:R(?:[moz]|im|huf)|Women))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gal"],
        testament: "n",
        prefix_group: 460
      }, `(?:^|(?<=[^\\p{L}]))(G(?:l|al))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Bar"],
        testament: "a",
        prefix_group: 461
      }, `(?:^|(?<=[^\\p{L}]))(B(?:r|ar))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezek", "Ezra"],
        testament: "o",
        prefix_group: 462
      }, `(?:^|(?<=[^\\p{L}]))(Ez)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zeph", "Zech"],
        testament: "o",
        prefix_group: 463
      }, `(?:^|(?<=[^\\p{L}]))(Ze)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Kgs"],
        testament: "o",
        prefix_group: 464
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:R|K(?:[or]|i[ngr]|n[gs]|aw|un(?:g|inkaiden))|Ha|M(?:b|ga\\s*Hari)|Imp|k(?:\\s*Kralov|\\.\\s*Kralov)|Boqorradii)|\\.\\s*(?:K(?:[or]|i[ngr]|n[gs]|uninkaiden)|Imp|Hari|Raja|Mga\\s*Hari|Boqorradii)|e(?:\\s*Ko|\\.\\s*Ko)|Kaw|nd(?:\\s*K[gins]|\\.\\s*K[gins]))|I(?:I(?:\\s*(?:Wa|Boq|Vua)|\\.\\s*(?:K[gins]|Wa|Boq|Vua))|V(?:\\s*(?:K(?:ralov|ingdoms)|Mga\\s*Hari)|\\.\\s*(?:K(?:ralov|ingdoms)|Mga\\s*Hari))|kaapat(?:\\s*Mga\\s*Hari|\\.\\s*Mga\\s*Hari))|Second(?:\\s*K|\\.\\s*K)|4(?:\\s*(?:K(?:ralov|ingdoms)|Mga\\s*Hari|k(?:\\s*Kralov|\\.\\s*Kralov))|\\.\\s*(?:K(?:ralov|ingdoms)|Mga\\s*Hari)|th(?:\\s*Kingdoms|\\.\\s*Kingdoms))|T(?:weede(?:\\s*Ko|\\.\\s*Ko)|oinen(?:\\s*Kuninkaiden|\\.\\s*Kuninkaiden))|K(?:raljevi\\s*2|awotu\\s*Maxaafaa\\s*Naa77anttuwaa)|A(?:\\s*kiralyok\\s*masodik\\s*konyve|nden(?:\\s*Kong|\\.\\s*Kong))|Masodik(?:\\s*Kir|\\.\\s*Kir)|Do(?:\\s*pad(?:shah[ao]n|eshah(?:[ao]n|nan))|pad(?:shah[ao]n|eshah(?:[ao]n|nan))|vom(?:\\s*[Pp]ad(?:shah[ao]n|eshah(?:[ao]n|nan))|[Pp]ad(?:shah[ao]n|eshah(?:[ao]n|nan))))|Zweite(?:\\s*Ko(?:nige|enige)|\\.\\s*Ko(?:nige|enige)|n(?:\\s*Ko(?:nige|enige)|\\.\\s*Ko(?:nige|enige)))|Raja-raja\\s*Yang\\s*Kedua))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Kgs"],
        testament: "o",
        prefix_group: 465
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:R|K(?:[or]|i[ngr]|n[gs]|aw|un(?:g|inkaiden))|Ha|M(?:b|ga\\s*Hari)|Imp|k(?:\\s*Kralov|\\.\\s*Kralov)|Boqorradii)|\\.\\s*(?:K(?:[or]|i[ngr]|n[gs]|uninkaiden)|Imp|Hari|Raja|Mga\\s*Hari|Boqorradii)|st(?:\\s*K|\\.\\s*K)|e(?:\\s*Ko|\\.\\s*Ko)|Kaw)|K(?:gs|ngs|i(?:ngs|ralyok\\s*I)|raljevi\\s*1)|I(?:\\s*(?:K(?:[ginsro]|uninkaiden)|Raj|Imp|Hari|Wa\\s*Yo|Mga\\s*Hari|Boqorradii)|\\.\\s*(?:K(?:[ro]|i[ngr]|n[gs]|uninkaiden)|Imp|Hari|Mga\\s*Hari|Boqorradii)|katlong(?:\\s*Mga\\s*Hari|\\.\\s*Mga\\s*Hari))|First(?:\\s*K|\\.\\s*K)|E(?:lso(?:\\s*Kir|\\.\\s*Kir)|erste(?:\\s*Ko|\\.\\s*Ko)|rste(?:\\s*Ko(?:nige|enige)|\\.\\s*Ko(?:nige|enige)|n(?:\\s*Ko(?:nige|enige)|\\.\\s*Ko(?:nige|enige))|s\\.\\s*Ko(?:nige|enige))|nsimmainen(?:\\s*Kuninkaiden|\\.\\s*Kuninkaiden))|3(?:\\s*(?:K(?:ralov|ingdoms)|Mga\\s*Hari|k(?:\\s*Kralov|\\.\\s*Kralov))|\\.\\s*(?:K(?:ralov|ingdoms)|Mga\\s*Hari)|rd(?:\\s*Kingdoms|\\.\\s*Kingdoms))|Una(?:\\.\\s*(?:Hari|Mga\\s*Hari)|\\s*Mga\\s*Hari|ng(?:\\s*(?:Hari|Mga\\s*Hari)|\\.\\s*(?:Hari|Mga\\s*Hari)))|Yek(?:\\s*pad(?:shah[ao]n|eshah(?:[ao]n|nan))|pad(?:shah[ao]n|eshah(?:[ao]n|nan)))|Avval(?:\\s*[Pp]ad(?:shah[ao]n|eshah(?:[ao]n|nan))|[Pp]ad(?:shah[ao]n|eshah(?:[ao]n|nan)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ps"],
        testament: "oa",
        testament_books: { Ps: "oa" },
        prefix_group: 466
      }, `(?:^|(?<=[^\\p{L}]))((?:S(?:l|al|om)|Zl|P(?:s[ams]|a(?:l(?:ls|sm)|sss))|M(?:zm|a(?:z|smur)|ga\\s*Awit)|T(?:hi|ehillim)|Jabur))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mal"],
        testament: "o",
        prefix_group: 467
      }, `(?:^|(?<=[^\\p{L}]))(M(?:l|al))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Judg"],
        testament: "o",
        prefix_group: 468
      }, `(?:^|(?<=[^\\p{L}]))((?:J(?:z|dg|gs|u[eg]|ij)|Gdc|Bir|S(?:dc|u(?:d|ci)|oudcu|hof(?:tim|etim))|H(?:ak|ukom)|Mag|Amu|Rich|Xaak|D(?:ommer|a(?:v(?:ran|aran|ooran)|w(?:aran|ooran)))|Iudicum|Liv\\s*Chef\\s*yo))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phil"],
        testament: "n",
        prefix_group: 469
      }, `(?:^|(?<=[^\\p{L}]))((?:Fl|P(?:h[ip]|ilp)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Col"],
        testament: "n",
        prefix_group: 470
      }, `(?:^|(?<=[^\\p{L}]))((?:C(?:l|ol|al(?:os(?:i[ao]ns|si[ao]ns)|los(?:i[ao]ns|sians)))|K(?:ol|alossiyan)|Qol))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Num"],
        testament: "o",
        prefix_group: 471
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Lb|N(?:um|o(?:m|nb))|4(?:\\s*(?:M[oz]|Buch\\s*Mose)|\\.\\s*(?:Mo(?:s|jsijeva)|Buch\\s*Mose))|B(?:il|lg)|Tir|Qo(?:d|odaabaa)|A(?:'(?:da(?:d|ad)|edaad)|’(?:da(?:d|ad)|edaad)|dad|eda(?:ad|d[ad]))|adad|IV\\s*Moj|E(?:'(?:daad|edaad)|’(?:daad|edaad))|ganana|Ginatee|Fjarde(?:\\s*Mosebok|\\.\\s*Mosebok)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Isa"],
        testament: "o",
        prefix_group: 472
      }, `(?:^|(?<=[^\\p{L}]))((?:I(?:-sai-a|z|ysha(?:'ya|’ya|ya|iyah))|[JY]es|E(?:s(?:a|eia|h(?:'ya|’ya|a(?:'(?:ya|iya)|’(?:ya|iya)|y(?:a|ya)|i(?:ah|ya)|aya)|eya(?:'a|’a|a)))|ysh(?:'ya|’ya|a(?:'(?:ya|iya)|’(?:ya|iya)|y(?:a|ya)|[ai]ya)|eya(?:'a|’a|a)))|esh(?:'a|’a)|A(?:sha(?:ya|iya)|ysha(?:ya|iya))|yasaya))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hos"],
        testament: "o",
        prefix_group: 473
      }, `(?:^|(?<=[^\\p{L}]))((?:O(?:z|s(?:e(?:[ae]|ia)|ija))|H(?:os|u(?:sh[aei]|zia))|huzia))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Acts"],
        testament: "n",
        prefix_group: 474
      }, `(?:^|(?<=[^\\p{L}]))((?:Dz|A(?:'maal|’maal|ct|p(?:\\s*t|\\.(?:\\s*(?:t|Csel)|[Gt])|[gGt])|t(?:os|ti)|maal)|H(?:ch|ec|and)|F(?:\\s*Ap|\\.(?:\\s*Ap|A\\.)|a[pl]|A\\.)|Vep|O(?:os|su)|Gawa|Skutky|Binuhatan))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Heb"],
        testament: "n",
        prefix_group: 475
      }, `(?:^|(?<=[^\\p{L}]))((?:Z(?:d|[yi]d|sid)|Heb|Evr))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Deut"],
        testament: "o",
        prefix_group: 476
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Ul|D(?:e(?:[ut]|wariem)|t(?:-ie|n)|uet)|5(?:\\s*(?:M[oz]|Buch\\s*Mose)|\\.\\s*(?:Mo(?:s|jsijeva)|Buch\\s*Mose))|P(?:wt|nz)|T(?:sn|es[ns])|tsn|LiP|V(?:\\s*Mos|\\.\\s*Mos)|Kumb|anuwad|Sharci|F(?:emte(?:\\s*Mos|\\.\\s*Mos)|unftes(?:\\s*(?:Mose|Buch\\s*Mose)|\\.\\s*(?:Mose|Buch\\s*Mose))|immta\\s*bok\\s*Mose)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Song"],
        testament: "o",
        prefix_group: 477
      }, `(?:^|(?<=[^\\p{L}]))((?:H(?:l|o(?:ga|js|helied))|S(?:gs|o[Sln]|iq|ngs)|V(?:lp|elp)|Gab|Wim|C(?:an(?:t|iadau)|hante)|A(?:\\s*ng\\s*A|\\.\\s*ng\\s*A)|Pies|K(?:id(?:A|ung)|antik|enga\\s*e\\s*kengeve)|Enekek))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Sam"],
        testament: "o",
        prefix_group: 478
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(i\\s+s)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gen"],
        testament: "o",
        prefix_group: 479
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:[GHJ]en|1(?:\\s*(?:M[oz]|Buch\\s*Mose)|\\.\\s*(?:Mo(?:s|jsijeva)|Buch\\s*Mose))|Ter|I(?:\\s*Mo[js]|\\.\\s*Mos)|P(?:ost|urwaning\\s*Dumadi)|K(?:ej(?:d|adian)|niha\\.\\s*povodu)|utpat|Buttja|Mwanzo|Utpaati|Erste(?:\\s*(?:Mose|Buch\\s*Mose)|\\.\\s*(?:Mose|Buch\\s*Mose)|[ns](?:\\s*(?:Mose|Buch\\s*Mose)|\\.\\s*(?:Mose|Buch\\s*Mose)))|Doomettaabaa|Forsta\\.\\s*Mosebok))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Exod"],
        testament: "o",
        prefix_group: 480
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:E(?:x[do]|cs|gz|kso|sodo)|2(?:\\s*(?:M[oz]|Buch\\s*Mose)|\\.\\s*(?:Mo(?:s|jsijeva)|Buch\\s*Mose))|K(?:e(?:l|ss)|hrawj|utoka)|Bax|D(?:al|elivrans)|Vyhid|khor[jr]|S[hj]emot|nirgam|Wyjscia|An(?:d(?:en(?:\\s*Mos|\\.\\s*Mos)|ra\\.\\s*Mosebok)|nen\\s*Mosebok)|Zweite(?:\\s*(?:Mose|Buch\\s*Mose)|\\.\\s*(?:Mose|Buch\\s*Mose)|n(?:\\s*(?:Mose|Buch\\s*Mose)|\\.\\s*(?:Mose|Buch\\s*Mose)))|Onnur\\s*bok\\s*Mose))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Bel"],
        testament: "a",
        prefix_group: 481
      }, `(?:^|(?<=[^\\p{L}]))(Bel)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sir"],
        testament: "a",
        prefix_group: 482
      }, `(?:^|(?<=[^\\p{L}]))((?:Si(?:r|irakin)|Chirasid))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Josh"],
        testament: "o",
        prefix_group: 483
      }, `(?:^|(?<=[^\\p{L}]))((?:J(?:o(?:s|us(?:ua|hua))|sh)|Y(?:o(?:s|wshua)|a(?:sh|asu)|us(?:ak|ha))|Ios|Gsua))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Esd"],
        testament: "a",
        prefix_group: 484
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(1(?:\\s*Es|\\.\\s*Es|Es))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Esd"],
        testament: "a",
        prefix_group: 485
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(2(?:\\s*Es|\\.\\s*Es|Es))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Sam"],
        testament: "o",
        prefix_group: 486
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*S[am]|\\.\\s*S[am]|Sa|s(?:m|t(?:\\s*S[am]|\\.\\s*S[am]))|e\\.\\s*Sam)|I\\.\\s*S[am]|avvals|First(?:\\s*S[am]|\\.\\s*S[am])|Shmuel\\s*I|E(?:lso\\.\\s*Sam|erste\\.\\s*Sam)|Yek(?:\\s*samw[ei]il|samw[ei]il)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Sam"],
        testament: "o",
        prefix_group: 487
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*S[am]|\\.\\s*S[am]|Sa|sm|nd(?:\\s*S(?:am|ma)|\\.\\s*S(?:am|ma))|e\\.\\s*Sam)|II\\.\\s*S|Se(?:cond(?:\\s*S[am]|\\.\\s*S[am])|muel\\s*Yang\\s*Kedua)|Anden(?:\\s*Sam|\\.\\s*Sam)|Do(?:\\s*samw[ei]il|vomSam|samw[ei]il)|Tweede\\.\\s*Sam|Masodik\\.\\s*Sam))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Neh"],
        testament: "o",
        prefix_group: 488
      }, `(?:^|(?<=[^\\p{L}]))((?:N(?:e(?:[hx]|em|yemi|chem[yi]ah)|ihemia)|Knjiga\\s*Nemijina))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Esth"],
        testament: "o",
        prefix_group: 489
      }, `(?:^|(?<=[^\\p{L}]))((?:Es(?:t|zt)|ast))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Job"],
        testament: "o",
        prefix_group: 490
      }, `(?:^|(?<=[^\\p{L}]))((?:Jo[bv]|Ay(?:[bu]|oub|y(?:ub|oub))|I(?:ob|yo(?:v|ub))|Yob))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eccl"],
        testament: "o",
        prefix_group: 491
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:cc|ra)|Qoh|K(?:oh|az|uvendari)|Wac|P(?:kh(?:b|th)|engkhotbah)|Saar|Fork))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Amos"],
        testament: "o",
        prefix_group: 492
      }, `(?:^|(?<=[^\\p{L}]))(A(?:m[os]|am))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Obad"],
        testament: "o",
        prefix_group: 493
      }, `(?:^|(?<=[^\\p{L}]))((?:O(?:b(?:[ad]|idah|edia)|v(?:dij|adi(?:a|ja))|uba(?:-d(?:i|ya)|di))|[oA]bd|Cob|Ub(?:ad(?:-(?:ya|iy(?:a|eh)|diya)|i(?:a|y(?:a|eh))|ya)|edia)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jonah"],
        testament: "o",
        prefix_group: 494
      }, `(?:^|(?<=[^\\p{L}]))((?:J(?:n[hs]|o(?:n|unas))|Gio|Y(?:o(?:n|un[aeu]s)|un(?:[ua]s|ese))|Iona))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mic"],
        testament: "o",
        prefix_group: 495
      }, `(?:^|(?<=[^\\p{L}]))(M(?:i(?:-ca|[cqkh])|kh|y(?:hej|kah)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Nah"],
        testament: "o",
        prefix_group: 496
      }, `(?:^|(?<=[^\\p{L}]))(Na(?:-hum|[hwx]|um|ch|ah(?:o(?:m|um|oma)|um)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hab"],
        testament: "o",
        prefix_group: 497
      }, `(?:^|(?<=[^\\p{L}]))((?:H(?:ab|bk)|A(?:b(?:k|a(?:k|cuc))|va[kc]um)|Xab|Imb(?:a|baaqooma)|Chava(?:kuk|qquq)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hag"],
        testament: "o",
        prefix_group: 498
      }, `(?:^|(?<=[^\\p{L}]))((?:H(?:gg|a(?:g|j(?:ai|j(?:a[iy]|iy)|iya[hy])))|A(?:-gai|g(?:g|e[ouje]|ai|heu)|je)|Xag|Ohij))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Matt"],
        testament: "n",
        prefix_group: 499
      }, `(?:^|(?<=[^\\p{L}]))((?:M(?:a(?:t|at(?:hai|tey))|t[th]|ett(?:y|ie))|S(?:t(?:\\s*Mt|\\.\\s*Mt)|aint(?:\\s*Mt|\\.\\s*Mt))|Gospel\\s*of(?:\\s*Mt|\\.\\s*Mt)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1John"],
        testament: "n",
        prefix_group: 500
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Ivanova\\s*1(?![\\s*]*[:.][\\s*]*\\d)|(?:1(?:\\s*(?:J[onh]|G[vi]|I(?:oan|vanova)|Yahya)|\\.\\s*(?:J[ohn]|Gi|I(?:oan|vanova))|yo|Gg|st(?:\\s*Jo|\\.\\s*Jo))|I(?:\\s*(?:J[ohn]|Gi|I(?:oan|vanova))|\\.\\s*(?:J[ohn]|Gi|I(?:oan|vanova)))|Elso(?:\\s*Jn|\\.\\s*Jn)|avvlyo|First(?:\\s*Jo|\\.\\s*Jo))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2John"],
        testament: "n",
        prefix_group: 501
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Ivanova\\s*2(?![\\s*]*[:.][\\s*]*\\d)|(?:2(?:\\s*(?:J[onh]|G[vi]|I(?:oan|vanova)|Yahya)|\\.\\s*(?:J[ohn]|Gi|I(?:oan|vanova))|yo|Gg|nd(?:\\s*J[ohn]|\\.\\s*J[ohn]))|II(?:\\s*(?:J|In)|\\.\\s*(?:J|In))|Second(?:\\s*J[ohn]|\\.\\s*J[ohn])|dovvomyo|Masodik(?:\\s*Jn|\\.\\s*Jn))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3John"],
        testament: "n",
        prefix_group: 502
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Ivanova\\s*3(?![\\s*]*[:.][\\s*]*\\d)|(?:3(?:\\s*(?:J[onh]|G[vi]|I(?:oan|vanova)|Yahya)|\\.\\s*(?:J[ohn]|Gi|I(?:oan|vanova))|yo|Gg|rd(?:\\s*J[ohn]|\\.\\s*J[ohn]))|sevvomyo)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["John"],
        testament: "n",
        prefix_group: 503
      }, `(?:^|(?<=[^\\p{L}]))((?:J(?:h(?:n|[ho]n)|o(?:h|on|a(?:o|nnes)|phn)|a(?:n|[au]n)|phn|u[au]n|e(?:an|vanhelije\\s*vid\\s*Ivana))|Y(?:o(?:h|kanan|chanan)|uhan(?:a|na))|G(?:jo|ospel\\s*of(?:\\s*J[hn]|\\.\\s*J[hn]))|S(?:\\.\\s*Ioan|t(?:\\s*J[hn]|\\.\\s*J[hn])|aint(?:\\s*J[hn]|\\.\\s*J[hn]))|Ioannes|Evangelium\\s*secundum\\s*Ioannem))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Cor"],
        testament: "n",
        prefix_group: 504
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Korincanima\\s*2(?![\\s*]*[:.][\\s*]*\\d)|(?:2(?:\\s*(?:Co|Qor|Wakorinto|k(?:\\s*Korintskym|\\.\\s*Korintskym)|Taga-Corinto|Mga\\s*Taga(?:\\s*Corinto|-(?:\\s*Corinto|Corinto)))|\\.\\s*(?:Co|Wakorinto|Taga-Corinto|Mga\\s*Taga(?:\\s*Corinto|-(?:\\s*Corinto|Corinto)))|qr|Qor|nd(?:\\s*Co|\\.\\s*Co)|e(?:\\s*Corinthe|\\.\\s*Corinthe))|S(?:\\.\\s*Pavlo\\s*a\\s*los\\s*Corint\\.\\s*II\\.|econd(?:\\s*Co|\\.\\s*Co|[oa](?:\\s*Corinzi|\\.\\s*Corinzi)))|Anden(?:\\s*Kor|\\.\\s*Kor)|Do(?:\\s*(?:Corinth|Korintian|Qorint(?:i(?:an|yan)|yun|hyun))|vom(?:\\s*(?:Korintian|Qorint(?:i(?:an|yan)|yun|hyun))|Cor|Korintian|Qorint(?:i(?:an|yan)|yun|hyun))|Corinth|Korintian|Qorint(?:i(?:an|yan)|yun|hyun))|Masodik(?:\\s*Kor|\\.\\s*Kor)|Tweede(?:\\s*Corinthe|\\.\\s*Corinthe)|Zweite(?:\\s*Korinther|\\.\\s*Korinther|n(?:\\s*Korinther|\\.\\s*Korinther)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Cor"],
        testament: "n",
        prefix_group: 505
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Korincanima\\s*1(?![\\s*]*[:.][\\s*]*\\d)|(?:1(?:\\s*(?:Co|Qor|Wakorinto|k(?:\\s*Korintskym|\\.\\s*Korintskym)|Taga-Corinto|Mga\\s*Taga(?:\\s*Corinto|-(?:\\s*Corinto|Corinto)))|\\.\\s*(?:Co|Wakorinto|Taga-Corinto|Mga\\s*Taga(?:\\s*Corinto|-(?:\\s*Corinto|Corinto)))|qr|Qor|st(?:\\s*Co|\\.\\s*Co)|e(?:\\s*Corinthe|\\.\\s*Corinthe))|I(?:\\s*(?:Co|Wakorinto|Mga\\s*Taga(?:\\s*Corinto|-\\s*Corinto))|\\.\\s*(?:Co|Wakorinto|Mga\\s*Taga(?:\\s*Corinto|-\\s*Corinto)))|First(?:\\s*Co|\\.\\s*Co)|E(?:lso(?:\\s*Kor|\\.\\s*Kor)|rste(?:\\s*Korinther|\\.\\s*Korinther|n(?:\\s*Korinther|\\.\\s*Korinther)|s\\.\\s*Korinther)|erste(?:\\s*Corinthe|\\.\\s*Corinthe))|C(?:or(?:in(?:t(?:ha(?:ns|i(?:ns|ans))|i[ao]ns)|itha(?:ns|ins))|n(?:i(?:tha(?:ns|i(?:ns|ans))|ntha(?:ns|ins))|thains)|rinthains)|horinthains)|Una(?:\\s*(?:[CK]orint(?:o|io)|Mga\\s*Taga(?:\\s*Corinto|-\\s*Corinto))|\\.\\s*(?:[CK]orint(?:o|io)|Mga\\s*Taga(?:\\s*Corinto|-\\s*Corinto))|ng(?:\\s*(?:[CK]orint(?:o|io)|Mga\\s*Taga(?:\\s*Corinto|-\\s*Corinto))|\\.\\s*(?:[CK]orint(?:o|io)|Mga\\s*Taga(?:\\s*Corinto|-\\s*Corinto))))|Yek(?:\\s*(?:Corinth|Korintian|Qorint(?:i(?:an|yan)|yun|hyun))|Corinth|Korintian|Qorint(?:i(?:an|yan)|yun|hyun))|Avval(?:\\s*Qorint(?:i(?:an|yan)|yun|hyun)|Qorint(?:i(?:an|yan)|yun|hyun))|Korintos\\s*Kowaad|S\\.\\s*Pavlo\\s*a\\s*los\\s*Corint\\.\\s*I\\.)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eph"],
        testament: "n",
        prefix_group: 506
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:p(?:h|es(?:o|i(?:o|ans)))|f[sfe]|hpesians)|Af(?:s(?:o|iyan|siyan)|es(?:i(?:an|y(?:[au]n|yan))|yan|siy[au]n))|afso))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Tim"],
        testament: "n",
        prefix_group: 507
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Timoteju\\s*2(?![\\s*]*[:.][\\s*]*\\d)|(?:2(?:\\s*(?:T(?:i|eemuathaiyus)|Xim|Ka(?:y\\s*Timoteo|ng\\s*Timoteo)|k(?:\\s*Timoteovi|\\.\\s*Timoteovi))|\\.(?:\\s*(?:T(?:i|eemuathaiyus)|Ka(?:y\\s*Timoteo|ng\\s*Timoteo))|o(?:\\s*Timoteo|\\.\\s*Timoteo))|Ti|Xim|nd(?:\\s*T(?:[mi]|omothy)|\\.\\s*Ti)|e(?:\\s*Tim|\\.\\s*Tim)|[oa](?:\\s*Timoteo|\\.\\s*Timoteo))|II(?:\\s*T(?:m|omothy)|\\.\\s*T(?:m|omothy))|Se(?:cond(?:\\s*T(?:[mi]|omothy)|\\.\\s*T(?:[mi]|omothy)|o(?:\\s*Timoteo|\\.\\s*Timoteo)|a\\.\\s*Timoteo)|gund(?:o(?:\\s*Timoteo|\\.\\s*Timoteo)|a\\.\\s*Timoteo))|Anden(?:\\s*Tim|\\.\\s*Tim)|Do(?:vomTim|Timote[ou]s)|Masodik(?:\\s*Tim|\\.\\s*Tim)|T(?:weede\\.\\s*Tim|oinen(?:\\s*Timoteuskirje|\\.\\s*Timoteuskirje)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Tim"],
        testament: "n",
        prefix_group: 508
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Timoteju\\s*1(?![\\s*]*[:.][\\s*]*\\d)|(?:1(?:\\s*(?:T(?:i|eemuathaiyus)|Xim|Ka(?:y\\s*Timoteo|ng\\s*Timoteo)|k(?:\\s*Timoteovi|\\.\\s*Timoteovi))|\\.(?:\\s*(?:T(?:i|eemuathaiyus)|Ka(?:y\\s*Timoteo|ng\\s*Timoteo))|o(?:\\s*Timoteo|\\.\\s*Timoteo))|Ti|Xim|st(?:\\s*T(?:[mi]|omothy)|\\.\\s*T(?:[mi]|omothy))|e(?:\\s*Tim|\\.\\s*Tim)|[oa](?:\\s*Timoteo|\\.\\s*Timoteo))|I(?:\\s*(?:Ti|Kay\\s*Timoteo)|\\.\\s*(?:Ti|Kay\\s*Timoteo))|Timot(?:h|eous)|YekTim|First(?:\\s*T(?:[mi]|omothy)|\\.\\s*T(?:[mi]|omothy))|E(?:lso(?:\\s*Tim|\\.\\s*Tim)|erste(?:\\s*Tim|\\.\\s*Tim)|nsimmainen(?:\\s*Timoteuskirje|\\.\\s*Timoteuskirje))|Una(?:\\s*(?:Timoteo|Kay\\s*Timoteo)|\\.\\s*(?:Timoteo|Kay\\s*Timoteo)|ng(?:\\s*(?:Timoteo|Kay\\s*Timoteo)|\\.\\s*(?:Timoteo|Kay\\s*Timoteo))))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Titus"],
        testament: "n",
        prefix_group: 509
      }, `(?:^|(?<=[^\\p{L}]))(T(?:i(?:t|it)|yt(?:[wu]s|ous)|ayt(?:us|ous)|eetus))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phlm"],
        testament: "n",
        prefix_group: 510
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:hm|ilimoona)|Fmn))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jas"],
        testament: "n",
        prefix_group: 511
      }, `(?:^|(?<=[^\\p{L}]))((?:J(?:a(?:[mskc]|ak|ques)|ms)|S(?:tg|ant)|Ia[gc]|Ya(?:'akov|’akov|c|k(?:ub|o(?:ob|b(?:o|us)))|q(?:ub|o[ou]b)|a(?:kov|q(?:oob|ubi)))|Gia))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Pet"],
        testament: "n",
        prefix_group: 512
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:P(?:[etdij]|[yH]e)|Kefa)|\\.\\s*P(?:[et]|[iy]e)|pt|st(?:\\s*P|\\.\\s*P)|Phe|e(?:\\s*Pet|\\.\\s*Pet))|I(?:\\s*P(?:[et]|[iy]e)|\\.\\s*P(?:[et]|[iy]e))|Kefa\\s*I|First(?:\\s*P|\\.\\s*P)|YekPet|E(?:lso(?:\\s*Pet|\\.\\s*Pet)|erste(?:\\s*Pet|\\.\\s*Pet)|nsimmainen(?:\\s*Pietarin|\\.\\s*Pietarin))|avvalpt|AvvalPet))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Pet"],
        testament: "n",
        prefix_group: 513
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:P(?:[etdij]|[yH]e)|Kefa)|\\.\\s*P(?:[et]|[iy]e)|pt|Phe|nd(?:\\s*P[et]|\\.\\s*P[et])|e(?:\\s*Pet|\\.\\s*Pet))|II(?:\\s*(?:P|But)|\\.\\s*(?:P|But))|Do(?:Pet|vomPet)|Second(?:\\s*P|\\.\\s*P)|Anden(?:\\s*Pet|\\.\\s*Pet)|T(?:weede(?:\\s*Pet|\\.\\s*Pet)|oinen(?:\\s*Pietarin|\\.\\s*Pietarin))|Masodik(?:\\s*Pet|\\.\\s*Pet)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jude"],
        testament: "n",
        prefix_group: 514
      }, `(?:^|(?<=[^\\p{L}]))((?:J(?:d(?:e|as)|uud|wdas)|Giu|I(?:u(?:da|wdas)|wdas)|Y(?:u(?:da|udas)|eh(?:uda|ood(?:a|eh))|a(?:h(?:uda|ooda)|ahuda)|ihudaa)|Hudas))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Tob"],
        testament: "a",
        prefix_group: 515
      }, `(?:^|(?<=[^\\p{L}]))(T(?:ob|ho))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jdt"],
        testament: "a",
        prefix_group: 516
      }, `(?:^|(?<=[^\\p{L}]))((?:J(?:d(?:t|it)|idit)|Gdt|Y(?:dt|ud(?:t|it))|I(?:dt|udit[ha]|vdith\\.)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sus"],
        testament: "a",
        prefix_group: 517
      }, `(?:^|(?<=[^\\p{L}]))((?:S(?:u[sz]|wsanna)|Zuz))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Macc"],
        testament: "a",
        prefix_group: 518
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*M(?:[ac]|ga\\s*Macabeo)|\\.(?:\\s*M(?:ac|ga\\s*Macabeo)|o(?:\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|\\.\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))))|nd(?:\\s*Mac|\\.\\s*Mac)|o(?:\\s*Mac(?:ab(?:e(?:o|eo|us)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|\\.\\s*Mac(?:ab(?:e(?:o|eo|us)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo))))|a(?:\\s*Macabeus|\\.\\s*Macabeus))|Se(?:cond(?:\\s*Mac|\\.\\s*Mac|[oa](?:\\s*Maccabei|\\.\\s*Maccabei))|gund(?:o(?:\\s*Mac(?:ab(?:e(?:o|eo|us)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|\\.\\s*Mac(?:ab(?:e(?:o|eo|us)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo))))|a(?:\\s*Macabeus|\\.\\s*Macabeus)))|Andra(?:\\s*Mackabeerboken|\\.\\s*Mackabeerboken)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3Macc"],
        testament: "a",
        prefix_group: 519
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:3(?:\\s*M(?:c|ac|ga\\s*Macabeo)|\\.(?:\\s*M(?:ac|ga\\s*Macabeo)|o(?:\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|\\.\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))))|rd(?:\\s*Mac|\\.\\s*Mac)|o(?:\\s*Mac(?:ab(?:e(?:o|eo|us)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|\\.\\s*Mac(?:ab(?:e(?:o|eo|us)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo))))|a(?:\\s*Macabeus|\\.\\s*Macabeus)|e(?:\\s*Mackabeerboken|\\.\\s*Mackabeerboken))|Ikatlong(?:\\s*M(?:acabeo|ga\\s*Macabeo)|\\.\\s*M(?:acabeo|ga\\s*Macabeo))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["4Macc"],
        testament: "a",
        prefix_group: 520
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:4(?:\\s*M(?:c|ac|ga\\s*Macabeo)|\\.(?:\\s*M(?:ac|ga\\s*Macabeo)|o(?:\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|\\.\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))))|th(?:\\s*Mac|\\.\\s*Mac)|o(?:\\s*Mac(?:ab(?:e(?:o|eo|us)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|\\.\\s*Mac(?:ab(?:e(?:o|eo|us)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo))))|a(?:\\s*Macabeus|\\.\\s*Macabeus))|I(?:V(?:\\s*M(?:ac|ga\\s*Macabeo)|\\.\\s*M(?:ac|ga\\s*Macabeo))|kaapat(?:\\s*M(?:acabeo|ga\\s*Macabeo)|\\.\\s*M(?:acabeo|ga\\s*Macabeo)))|Fjarde(?:\\s*Mackabeerboken|\\.\\s*Mackabeerboken)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Macc"],
        testament: "a",
        prefix_group: 521
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*M(?:[ac]|ga\\s*Macabeo)|\\.(?:\\s*M(?:ac|ga\\s*Macabeo)|o(?:\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|\\.\\s*Mac(?:ab(?:e(?:o|eo)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))))|st(?:\\s*Mac|\\.\\s*Mac)|o(?:\\s*Mac(?:ab(?:e(?:o|eo|us)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo)))|\\.\\s*Mac(?:ab(?:e(?:o|eo|us)|be(?:o|eo))|cab(?:e(?:o|eo)|be(?:o|eo))))|a(?:\\s*Macabeus|\\.\\s*Macabeus))|I(?:\\s*M(?:ac|ga\\s*Macabeo)|\\.\\s*M(?:ac|ga\\s*Macabeo))|F(?:irst(?:\\s*Mac|\\.\\s*Mac)|orsta(?:\\s*Mackabeerboken|\\.\\s*Mackabeerboken))|Maccabees|Una(?:\\s*M(?:acabeo|ga\\s*Macabeo)|\\.\\s*M(?:acabeo|ga\\s*Macabeo)|ng(?:\\s*M(?:acabeo|ga\\s*Macabeo)|\\.\\s*M(?:acabeo|ga\\s*Macabeo)))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jude", "Judg"],
        testament: "no",
        testament_books: { Jude: "n", Judg: "o" },
        prefix_group: 522
      }, `(?:^|(?<=[^\\p{L}]))(Jud)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Wis"],
        testament: "a",
        prefix_group: 523
      }, `(?:^|(?<=[^\\p{L}]))((?:Sa(?:[bp]|gesse)|M(?:dr|[au]dr)|K(?:a(?:r|wicaksanan)|eb)|Hek))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Chr"],
        testament: "o",
        prefix_group: 524
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:C(?:r|hr)|Pa|Aik|Ljet|T(?:a(?:w(?:h|arikh)|ar)|o(?:arikh|w(?:rikh|ar[iy]kh)))|Babad|Kwonik)|\\.\\s*(?:Pa|Chr|Ta(?:ar|warikh)|Babad|K(?:wonik|njiga\\s*dnevnika)|Dnevnika|Aikakirja|Mambo\\s*ya\\s*Nyakati)|Chr|nd(?:\\s*Chr|\\.\\s*Chr)|T(?:o(?:arikh|w(?:rikh|ar[iy]kh))|awarikh))|II(?:\\s*(?:Taw|Nya)|\\.\\s*Nya)|dovvomt|Pili(?:\\s*Nya|\\.\\s*Nya)|Do(?:\\s*t(?:o(?:arikh|w(?:rikh|ar[iy]kh))|awarikh)|vom(?:\\s*[Tt](?:o(?:arikh|w(?:rikh|ar[iy]kh))|awarikh)|Chr|T(?:o(?:arikh|w(?:rikh|ar[iy]kh))|awarikh))|T(?:o(?:arikh|w(?:rikh|ar[iy]kh))|awarikh))|Second(?:\\s*Chr|\\.\\s*Chr)|T(?:oinen(?:\\s*Aikakirja|\\.\\s*Aikakirja)|awarikh\\s*Yang\\s*Kedua)|Hanidabaa\\s*Odiya\\s*Naa77antto\\s*Maxaafaa))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Chr"],
        testament: "o",
        prefix_group: 525
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:C(?:r|hr)|Pa|Aik|Ljet|T(?:a(?:w(?:h|arikh)|ar)|o(?:arikh|w(?:rikh|ar[iy]kh)))|Babad|Kwonik)|\\.\\s*(?:Pa|Ch(?:r|onik)|Ta(?:ar|warikh)|Babad|K(?:wonik|njiga\\s*dnevnika)|Dnevnika|Aikakirja|Mambo\\s*ya\\s*Nyakati)|Chr|st(?:\\s*Chr|\\.\\s*Chr)|T(?:o(?:arikh|w(?:rikh|ar[iy]kh))|awarikh))|I(?:\\s*(?:Pa|Chr|Taar|Babad|Kwonik|Aikakirja|Mambo\\s*ya\\s*Nyakati)|\\.\\s*(?:Pa|Chr|Taar|Babad|Kwonik|Aikakirja|Mambo\\s*ya\\s*Nyakati))|avvalt|First(?:\\s*Chr|\\.\\s*Chr)|Yek(?:\\s*t(?:o(?:arikh|w(?:rikh|ar[iy]kh))|awarikh)|t(?:o(?:arikh|w(?:rikh|ar[iy]kh))|awarikh))|Mambo\\s*ya\\s*Nyakati\\s*I|Ensimmainen(?:\\s*Aikakirja|\\.\\s*Aikakirja)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezra"],
        testament: "o",
        prefix_group: 526
      }, `(?:^|(?<=[^\\p{L}]))((?:Es[dr]|Ces))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phil", "Phlm"],
        testament: "n",
        prefix_group: 527
      }, `(?:^|(?<=[^\\p{L}]))(Fil)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Thess"],
        testament: "n",
        prefix_group: 528
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*T(?:s|h[se]|es)|\\.\\s*T(?:h[se]|es)|ts|nd(?:\\s*Th|\\.\\s*Ths)|e(?:\\s*Tes|\\.\\s*Tes))|II(?:\\s*T[he]|\\.\\s*T[he])|Pili(?:\\s*Th|\\.\\s*Th)|Second(?:\\s*Th|\\.\\s*Th)|Tweede\\.\\s*Tes))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Thess"],
        testament: "n",
        prefix_group: 529
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*T(?:s|h[se]|es)|\\.\\s*T(?:h[se]|es)|ts|st(?:\\s*Th|\\.\\s*Th)|e(?:\\s*Tes|\\.\\s*Tes))|I(?:\\s*T(?:h[se]|es)|\\.\\s*T(?:h[se]|es))|First(?:\\s*Th|\\.\\s*Th)|Eerste(?:\\s*Tes|\\.\\s*Tes)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["SgThree"],
        testament: "a",
        prefix_group: 530
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:L3J|C(?:3J|t\\s*3\\s*E)|S(?:\\s*Th(?:\\s*Y|\\.\\s*(?:Y|Ch))|THC|g\\s*Thr)|3\\s*(?:Pemuda|tineri)|Aw(?:\\s*ng\\s*3\\s*Kab|it\\s*(?:sa\\s*3|ng\\s*(?:3\\s*Kabataan|Tatlong\\s*B(?:inata|anal\\s*na\\s*Kabataan))))|T(?:iga\\s*Pemuda|atlong\\s*Kabataan)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezek"],
        testament: "o",
        prefix_group: 531
      }, `(?:^|(?<=[^\\p{L}]))((?:Hes|E(?:s(?:k|e[ck])|x(?:e(?:kiel|ekiel)|iekiel))|Yex|hazq))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["PrMan"],
        testament: "a",
        prefix_group: 532
      }, `(?:^|(?<=[^\\p{L}]))(Man)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jonah", "Joel"],
        testament: "o",
        prefix_group: 533
      }, `(?:^|(?<=[^\\p{L}]))(Yoo)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Kgs"],
        testament: "o",
        prefix_group: 534
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(ii\\s+k)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["PrAzar"],
        testament: "a",
        prefix_group: 535
      }, `(?:^|(?<=[^\\p{L}]))((?:Or\\s*Az|G(?:eb\\s*As|weddi\\s*Asarias)|Doa(?:\\s*Az|Az)|Asarias(?:\\s*bon|’\\s*bon)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ps"],
        testament: "oa",
        testament_books: { Ps: "oa" },
        prefix_group: 536
      }, `(?:^|(?<=[^\\p{L}]))((?:Z|P(?:s|asms)|Awit))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Luke"],
        testament: "n",
        prefix_group: 537
      }, `(?:^|(?<=[^\\p{L}]))(L)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rom"],
        testament: "n",
        prefix_group: 538
      }, `(?:^|(?<=[^\\p{L}]))((?:R|Wom))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gen"],
        testament: "o",
        prefix_group: 539
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:G[en]|K(?:\\s*povodu|\\.\\s*povodu|ej)|Mwa|1\\.\\s*Mo))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Exod"],
        testament: "o",
        prefix_group: 540
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:E(?:x|ks)|W(?:j|yj)|K(?:iv|ut)|2\\.\\s*Mo))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Num"],
        testament: "o",
        prefix_group: 541
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:N[mubo]|4\\.\\s*Mo))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Wis"],
        testament: "a",
        prefix_group: 542
      }, `(?:^|(?<=[^\\p{L}]))((?:WS|Sb|Mud))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Deut"],
        testament: "o",
        prefix_group: 543
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:D[te]|5(?:\\s*M|\\.\\s*Mo)|ts|Kum|V\\s*Moj|Tasnieh))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Judg"],
        testament: "o",
        prefix_group: 544
      }, `(?:^|(?<=[^\\p{L}]))((?:J[gc]|Sd|H(?:uk|km)|Dom|Iud|Gjy|Tuom|Quan))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Isa"],
        testament: "o",
        prefix_group: 545
      }, `(?:^|(?<=[^\\p{L}]))((?:I(?:-sa|[as])|Y(?:-sai|s)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Sam"],
        testament: "o",
        prefix_group: 546
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*S|\\.\\s*S|nd(?:\\s*S[am]|\\.\\s*S[am]))|dovvoms))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Sam"],
        testament: "o",
        prefix_group: 547
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*S|\\.\\s*S)|I\\.\\s*S))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Neh"],
        testament: "o",
        prefix_group: 548
      }, `(?:^|(?<=[^\\p{L}]))(Ne)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Esth"],
        testament: "o",
        prefix_group: 549
      }, `(?:^|(?<=[^\\p{L}]))(E[st])(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Job"],
        testament: "o",
        prefix_group: 550
      }, `(?:^|(?<=[^\\p{L}]))((?:[JG]b|Hi|A(?:y|i(?:ub|oub))|Iov|E(?:y(?:ub|yub)|ioub)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Prov"],
        testament: "o",
        prefix_group: 551
      }, `(?:^|(?<=[^\\p{L}]))((?:P(?:[vw]|an)|Kaw|Okv))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eccl"],
        testament: "o",
        prefix_group: 552
      }, `(?:^|(?<=[^\\p{L}]))((?:Ec|Qo|P(?:kh|engkh)|Mhu))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Song"],
        testament: "o",
        prefix_group: 553
      }, `(?:^|(?<=[^\\p{L}]))((?:S(?:[Sgo]|ng)|C(?:t|an|nt)|P(?:j|NP|np)|K(?:id|ant)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jer"],
        testament: "o",
        prefix_group: 554
      }, `(?:^|(?<=[^\\p{L}]))(Je)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Dan"],
        testament: "o",
        prefix_group: 555
      }, `(?:^|(?<=[^\\p{L}]))(D[an])(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hos"],
        testament: "o",
        prefix_group: 556
      }, `(?:^|(?<=[^\\p{L}]))((?:H(?:[os]|usaiyah)|Os))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Amos"],
        testament: "o",
        prefix_group: 557
      }, `(?:^|(?<=[^\\p{L}]))(Am)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Obad"],
        testament: "o",
        prefix_group: 558
      }, `(?:^|(?<=[^\\p{L}]))((?:O(?:b|vadyah)|A(?:b|vdie)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mic"],
        testament: "o",
        prefix_group: 559
      }, `(?:^|(?<=[^\\p{L}]))(M(?:[iq]|ycah|eeka))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Nah"],
        testament: "o",
        prefix_group: 560
      }, `(?:^|(?<=[^\\p{L}]))(N[ah])(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hag"],
        testament: "o",
        prefix_group: 561
      }, `(?:^|(?<=[^\\p{L}]))([HA]g)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Matt"],
        testament: "n",
        prefix_group: 562
      }, `(?:^|(?<=[^\\p{L}]))(Mt)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Mark"],
        testament: "n",
        prefix_group: 563
      }, `(?:^|(?<=[^\\p{L}]))(M[kc])(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["John"],
        testament: "n",
        prefix_group: 564
      }, `(?:^|(?<=[^\\p{L}]))((?:J[hn]|G[vig]|yo|I[vo]an|Yahya))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Acts"],
        testament: "n",
        prefix_group: 565
      }, `(?:^|(?<=[^\\p{L}]))((?:A[ct]|H(?:c|nd)|Sk|Gw|Dj|F(?:\\.A|A)|B(?:in|uh)|a(?:'m|’m)|Mdo|Teot))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Col"],
        testament: "n",
        prefix_group: 566
      }, `(?:^|(?<=[^\\p{L}]))([CK]o)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Gal"],
        testament: "n",
        prefix_group: 567
      }, `(?:^|(?<=[^\\p{L}]))(Ga)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Eph"],
        testament: "n",
        prefix_group: 568
      }, `(?:^|(?<=[^\\p{L}]))((?:E(?:[pf]|hp)|afs))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Titus"],
        testament: "n",
        prefix_group: 569
      }, `(?:^|(?<=[^\\p{L}]))(T(?:[it]|yt|ait(?:us|ous)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jas"],
        testament: "n",
        prefix_group: 570
      }, `(?:^|(?<=[^\\p{L}]))((?:J[amk]|S(?:t|an)|Tg|G[cm]|Y(?:k|a(?:[kq]|aqub))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Pet"],
        testament: "n",
        prefix_group: 571
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))([1I](?:\\s*(?:P|But)|\\.\\s*(?:P|But)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Pet"],
        testament: "n",
        prefix_group: 572
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:2(?:\\s*(?:P|But)|\\.\\s*(?:P|But)|nd(?:\\s*P|\\.\\s*P))|dovvompt))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Tob"],
        testament: "a",
        prefix_group: 573
      }, `(?:^|(?<=[^\\p{L}]))(Tb)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Hab", "Hag"],
        testament: "o",
        prefix_group: 574
      }, `(?:^|(?<=[^\\p{L}]))(Ha)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Heb", "Hab"],
        testament: "no",
        testament_books: { Heb: "n", Hab: "o" },
        prefix_group: 575
      }, `(?:^|(?<=[^\\p{L}]))(Hb)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["John", "Jonah", "Job", "Josh", "Joel"],
        testament: "no",
        testament_books: {
          John: "n",
          Jonah: "o",
          Job: "o",
          Josh: "o",
          Joel: "o"
        },
        prefix_group: 576
      }, `(?:^|(?<=[^\\p{L}]))(Jo)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jude", "Judg"],
        testament: "no",
        testament_books: { Jude: "n", Judg: "o" },
        prefix_group: 577
      }, `(?:^|(?<=[^\\p{L}]))(J[du])(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Matt", "Mark", "Mal"],
        testament: "no",
        testament_books: {
          Matt: "n",
          Mark: "n",
          Mal: "o"
        },
        prefix_group: 578
      }, `(?:^|(?<=[^\\p{L}]))(Ma)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phil", "Phlm"],
        testament: "n",
        prefix_group: 579
      }, `(?:^|(?<=[^\\p{L}]))(Ph)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sir"],
        testament: "a",
        prefix_group: 580
      }, `(?:^|(?<=[^\\p{L}]))((?:Si|YbS))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Rev"],
        testament: "n",
        prefix_group: 581
      }, `(?:^|(?<=[^\\p{L}]))((?:Ap|O(?:p|tk|ffb)|U(?:f|pp)|Pah|W(?:ah|hy)|M(?:uuj|ekaashfe)|muka(?:shfe|ashfe(?:[ah]|vo))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zeph"],
        testament: "o",
        prefix_group: 582
      }, `(?:^|(?<=[^\\p{L}]))(Sf)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Macc"],
        testament: "a",
        prefix_group: 583
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(2\\s*M)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3Macc"],
        testament: "a",
        prefix_group: 584
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(3\\s*M)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["4Macc"],
        testament: "a",
        prefix_group: 585
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(4\\s*M)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Macc"],
        testament: "a",
        prefix_group: 586
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(1\\s*M)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Heb"],
        testament: "n",
        prefix_group: 587
      }, `(?:^|(?<=[^\\p{L}]))((?:He|Eb|Cib))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Bar"],
        testament: "a",
        prefix_group: 588
      }, `(?:^|(?<=[^\\p{L}]))(Ba)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Josh"],
        testament: "o",
        prefix_group: 589
      }, `(?:^|(?<=[^\\p{L}]))((?:[JG]s|Y(?:as|ushua)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezra"],
        testament: "o",
        prefix_group: 590
      }, `(?:^|(?<=[^\\p{L}]))(Ed)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1John"],
        testament: "n",
        prefix_group: 591
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:J|I[vn]|Gj|Yhn)|\\.\\s*(?:J|In))|I(?:\\s*(?:J|In)|\\.\\s*(?:J|In))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2John"],
        testament: "n",
        prefix_group: 592
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(2(?:\\s*(?:J|I[vn]|Gj|Yhn)|\\.\\s*(?:J|In)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["3John"],
        testament: "n",
        prefix_group: 593
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(3(?:\\s*(?:J|I[vn]|Gj|Yhn)|\\.\\s*(?:J|In)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phil"],
        testament: "n",
        prefix_group: 594
      }, `(?:^|(?<=[^\\p{L}]))(Fp)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Phlm"],
        testament: "n",
        prefix_group: 595
      }, `(?:^|(?<=[^\\p{L}]))(F[mi])(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jude"],
        testament: "n",
        prefix_group: 596
      }, `(?:^|(?<=[^\\p{L}]))((?:Gd|Y(?:ds|u(?:d|ud)|ihu)|J[wi]d))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Sus"],
        testament: "a",
        prefix_group: 597
      }, `(?:^|(?<=[^\\p{L}]))(Su)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lev"],
        testament: "o",
        prefix_group: 598
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Im|Wog|3\\.\\s*Mo))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jonah"],
        testament: "o",
        prefix_group: 599
      }, `(?:^|(?<=[^\\p{L}]))(Y(?:n|un))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Zech"],
        testament: "o",
        prefix_group: 600
      }, `(?:^|(?<=[^\\p{L}]))((?:Xa|S[ae]k))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Kgs"],
        testament: "o",
        prefix_group: 601
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(i\\s+k)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Kgs"],
        testament: "o",
        prefix_group: 602
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:Kin|1(?:\\s*(?:K(?:[gins]|un)|Wa|Boq|Vua)|\\.\\s*(?:K[gins]|Wa|Boq|Vua))|I(?:\\s*(?:Wa|Boq|Vua)|\\.\\s*(?:K[gins]|Wa|Boq|Vua))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Kgs"],
        testament: "o",
        prefix_group: 603
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(2(?:\\s*(?:K(?:[gins]|un)|Wa|Boq|Vua)|\\.\\s*(?:K[gins]|Wa|Boq|Vua)|nd(?:\\s*K|\\.\\s*K)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Chr"],
        testament: "o",
        prefix_group: 604
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(2(?:\\s*(?:Ch|Taw|Nya)|\\.\\s*Nya|Taw|tow))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Chr"],
        testament: "o",
        prefix_group: 605
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*(?:Ch|Taw|Nya)|\\.\\s*Nya|Taw|tow)|I(?:\\s*(?:Taw|Nya)|\\.\\s*Nya)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["SgThree"],
        testament: "a",
        prefix_group: 606
      }, `(?:^|(?<=[^\\p{L}]))(S(?:\\s*3(?:\\s*(?:Y|Ch)|\\.\\s*(?:Y|Ch))|\\.\\s*(?:3(?:\\s*(?:Y|Ch)|\\.\\s*(?:Y|Ch))|Th(?:\\s*Y|\\.\\s*(?:Y|Ch))|of\\s*(?:3(?:\\s*(?:Y|Ch)|\\.\\s*(?:Y|Ch))|Th(?:\\s*Y|\\.\\s*(?:Y|Ch))))))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Thess"],
        testament: "n",
        prefix_group: 607
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))((?:1(?:\\s*T(?:[he]|as)|\\.\\s*T[he]|Tas)|I(?:\\s*T[he]|\\.\\s*T[he])))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Thess"],
        testament: "n",
        prefix_group: 608
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(2(?:\\s*T(?:[he]|as)|\\.\\s*T[he]|Tas|nd\\.\\s*Th))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["1Tim"],
        testament: "n",
        prefix_group: 609
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))([1I](?:\\s*T(?:m|ym|omothy)|\\.\\s*T(?:m|ym|omothy)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["2Tim"],
        testament: "n",
        prefix_group: 610
      }, `(?:^|(?<=[^\\p{L}\\p{N}])(?<!\\d:(?=\\d)))(2(?:\\s*T(?:m|ym|omothy)|\\.\\s*T(?:m|omothy)|nd\\.\\s*T(?:m|omothy)))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Jdt"],
        testament: "a",
        prefix_group: 611
      }, `(?:^|(?<=[^\\p{L}]))(Jth)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Ezek"],
        testament: "o",
        prefix_group: 612
      }, `(?:^|(?<=[^\\p{L}]))(Yeh)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["PrMan"],
        testament: "a",
        prefix_group: 613
      }, `(?:^|(?<=[^\\p{L}]))(BMn)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Lam"],
        testament: "o",
        prefix_group: 614
      }, `(?:^|(?<=[^\\p{L}]))((?:Vaj|Omb|Ai\\s*Ca))(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu"),
      lazyBook({
        osis: ["Joel"],
        testament: "o",
        prefix_group: 615
      }, `(?:^|(?<=[^\\p{L}]))(Yu7e)(?:(?=[\\d\\s\\.?:,;\\x1e\\x1f&\\(\\)（）\\[\\]\\/"’'\\*=~\\-–—])|$)`, "giu")
    ];
  }
  // Scan every offset for prefixes, including short names like "Jn".
  // Fold case and remove spaces just as the builder does ("1 John" -> "1JOH").
  // A hit only selects patterns to try. The original regexps still decide
  // case, spacing, boundaries and precedence on the unmodified input.
  book_candidates(text) {
    const found = /* @__PURE__ */ new Set();
    const compact = text.replace(/\s+/gu, "").toLowerCase().toUpperCase();
    for (let i = 0; i < compact.length; i++) {
      for (let n = 1; n <= 4 && i + n <= compact.length; n++) {
        const groups = bookPrefixes[compact.slice(i, i + n)];
        if (typeof groups === "number") found.add(groups);
        else if (Array.isArray(groups)) for (const group of groups) found.add(group);
      }
    }
    return found;
  }
};
var bcv_translations = class {
  constructor() {
    this.aliases = {
      asv: { system: "kjv" },
      ceb: { system: "ceb" },
      csb: { system: "csb" },
      hcsb: { system: "csb" },
      kjv: { system: "kjv" },
      lxx: { system: "vulgate" },
      nab: { system: "nab" },
      nabre: { system: "nab" },
      nas: { system: "default", osis: "NASB" },
      net: { system: "csb" },
      nirv: { system: "kjv" },
      niv: { system: "kjv" },
      nkjv: { system: "kjv" },
      nlt: { system: "nlt" },
      nrsv: { system: "nrsv" },
      nrsvue: { system: "nrsvue" },
      tniv: { system: "kjv" },
      current: { system: "current", osis: "" },
      default: { system: "default", osis: "" }
    };
    this.current_system = "default";
    this.systems = {
      current: {},
      default: {
        order: {
          Gen: 1,
          Exod: 2,
          Lev: 3,
          Num: 4,
          Deut: 5,
          Josh: 6,
          Judg: 7,
          Ruth: 8,
          "1Sam": 9,
          "2Sam": 10,
          "1Kgs": 11,
          "2Kgs": 12,
          "1Chr": 13,
          "2Chr": 14,
          Ezra: 15,
          Neh: 16,
          Esth: 17,
          Job: 18,
          Ps: 19,
          Prov: 20,
          Eccl: 21,
          Song: 22,
          Isa: 23,
          Jer: 24,
          Lam: 25,
          Ezek: 26,
          Dan: 27,
          Hos: 28,
          Joel: 29,
          Amos: 30,
          Obad: 31,
          Jonah: 32,
          Mic: 33,
          Nah: 34,
          Hab: 35,
          Zeph: 36,
          Hag: 37,
          Zech: 38,
          Mal: 39,
          Matt: 40,
          Mark: 41,
          Luke: 42,
          John: 43,
          Acts: 44,
          Rom: 45,
          "1Cor": 46,
          "2Cor": 47,
          Gal: 48,
          Eph: 49,
          Phil: 50,
          Col: 51,
          "1Thess": 52,
          "2Thess": 53,
          "1Tim": 54,
          "2Tim": 55,
          Titus: 56,
          Phlm: 57,
          Heb: 58,
          Jas: 59,
          "1Pet": 60,
          "2Pet": 61,
          "1John": 62,
          "2John": 63,
          "3John": 64,
          Jude: 65,
          Rev: 66,
          Tob: 67,
          Jdt: 68,
          GkEsth: 69,
          Wis: 70,
          Sir: 71,
          Bar: 72,
          PrAzar: 73,
          Sus: 74,
          Bel: 75,
          SgThree: 76,
          EpJer: 77,
          "1Macc": 78,
          "2Macc": 79,
          "3Macc": 80,
          "4Macc": 81,
          "1Esd": 82,
          "2Esd": 83,
          PrMan: 84
        },
        chapters: {
          Gen: [31, 25, 24, 26, 32, 22, 24, 22, 29, 32, 32, 20, 18, 24, 21, 16, 27, 33, 38, 18, 34, 24, 20, 67, 34, 35, 46, 22, 35, 43, 55, 32, 20, 31, 29, 43, 36, 30, 23, 23, 57, 38, 34, 34, 28, 34, 31, 22, 33, 26],
          Exod: [22, 25, 22, 31, 23, 30, 25, 32, 35, 29, 10, 51, 22, 31, 27, 36, 16, 27, 25, 26, 36, 31, 33, 18, 40, 37, 21, 43, 46, 38, 18, 35, 23, 35, 35, 38, 29, 31, 43, 38],
          Lev: [17, 16, 17, 35, 19, 30, 38, 36, 24, 20, 47, 8, 59, 57, 33, 34, 16, 30, 37, 27, 24, 33, 44, 23, 55, 46, 34],
          Num: [54, 34, 51, 49, 31, 27, 89, 26, 23, 36, 35, 16, 33, 45, 41, 50, 13, 32, 22, 29, 35, 41, 30, 25, 18, 65, 23, 31, 40, 16, 54, 42, 56, 29, 34, 13],
          Deut: [46, 37, 29, 49, 33, 25, 26, 20, 29, 22, 32, 32, 18, 29, 23, 22, 20, 22, 21, 20, 23, 30, 25, 22, 19, 19, 26, 68, 29, 20, 30, 52, 29, 12],
          Josh: [18, 24, 17, 24, 15, 27, 26, 35, 27, 43, 23, 24, 33, 15, 63, 10, 18, 28, 51, 9, 45, 34, 16, 33],
          Judg: [36, 23, 31, 24, 31, 40, 25, 35, 57, 18, 40, 15, 25, 20, 20, 31, 13, 31, 30, 48, 25],
          Ruth: [22, 23, 18, 22],
          "1Sam": [28, 36, 21, 22, 12, 21, 17, 22, 27, 27, 15, 25, 23, 52, 35, 23, 58, 30, 24, 42, 15, 23, 29, 22, 44, 25, 12, 25, 11, 31, 13],
          "2Sam": [27, 32, 39, 12, 25, 23, 29, 18, 13, 19, 27, 31, 39, 33, 37, 23, 29, 33, 43, 26, 22, 51, 39, 25],
          "1Kgs": [53, 46, 28, 34, 18, 38, 51, 66, 28, 29, 43, 33, 34, 31, 34, 34, 24, 46, 21, 43, 29, 53],
          "2Kgs": [18, 25, 27, 44, 27, 33, 20, 29, 37, 36, 21, 21, 25, 29, 38, 20, 41, 37, 37, 21, 26, 20, 37, 20, 30],
          "1Chr": [54, 55, 24, 43, 26, 81, 40, 40, 44, 14, 47, 40, 14, 17, 29, 43, 27, 17, 19, 8, 30, 19, 32, 31, 31, 32, 34, 21, 30],
          "2Chr": [17, 18, 17, 22, 14, 42, 22, 18, 31, 19, 23, 16, 22, 15, 19, 14, 19, 34, 11, 37, 20, 12, 21, 27, 28, 23, 9, 27, 36, 27, 21, 33, 25, 33, 27, 23],
          Ezra: [11, 70, 13, 24, 17, 22, 28, 36, 15, 44],
          Neh: [11, 20, 32, 23, 19, 19, 73, 18, 38, 39, 36, 47, 31],
          Esth: [22, 23, 15, 17, 14, 14, 10, 17, 32, 3],
          Job: [22, 13, 26, 21, 27, 30, 21, 22, 35, 22, 20, 25, 28, 22, 35, 22, 16, 21, 29, 29, 34, 30, 17, 25, 6, 14, 23, 28, 25, 31, 40, 22, 33, 37, 16, 33, 24, 41, 30, 24, 34, 17],
          Ps: [6, 12, 8, 8, 12, 10, 17, 9, 20, 18, 7, 8, 6, 7, 5, 11, 15, 50, 14, 9, 13, 31, 6, 10, 22, 12, 14, 9, 11, 12, 24, 11, 22, 22, 28, 12, 40, 22, 13, 17, 13, 11, 5, 26, 17, 11, 9, 14, 20, 23, 19, 9, 6, 7, 23, 13, 11, 11, 17, 12, 8, 12, 11, 10, 13, 20, 7, 35, 36, 5, 24, 20, 28, 23, 10, 12, 20, 72, 13, 19, 16, 8, 18, 12, 13, 17, 7, 18, 52, 17, 16, 15, 5, 23, 11, 13, 12, 9, 9, 5, 8, 28, 22, 35, 45, 48, 43, 13, 31, 7, 10, 10, 9, 8, 18, 19, 2, 29, 176, 7, 8, 9, 4, 8, 5, 6, 5, 6, 8, 8, 3, 18, 3, 3, 21, 26, 9, 8, 24, 13, 10, 7, 12, 15, 21, 10, 20, 14, 9, 6],
          Prov: [33, 22, 35, 27, 23, 35, 27, 36, 18, 32, 31, 28, 25, 35, 33, 33, 28, 24, 29, 30, 31, 29, 35, 34, 28, 28, 27, 28, 27, 33, 31],
          Eccl: [18, 26, 22, 16, 20, 12, 29, 17, 18, 20, 10, 14],
          Song: [17, 17, 11, 16, 16, 13, 13, 14],
          Isa: [31, 22, 26, 6, 30, 13, 25, 22, 21, 34, 16, 6, 22, 32, 9, 14, 14, 7, 25, 6, 17, 25, 18, 23, 12, 21, 13, 29, 24, 33, 9, 20, 24, 17, 10, 22, 38, 22, 8, 31, 29, 25, 28, 28, 25, 13, 15, 22, 26, 11, 23, 15, 12, 17, 13, 12, 21, 14, 21, 22, 11, 12, 19, 12, 25, 24],
          Jer: [19, 37, 25, 31, 31, 30, 34, 22, 26, 25, 23, 17, 27, 22, 21, 21, 27, 23, 15, 18, 14, 30, 40, 10, 38, 24, 22, 17, 32, 24, 40, 44, 26, 22, 19, 32, 21, 28, 18, 16, 18, 22, 13, 30, 5, 28, 7, 47, 39, 46, 64, 34],
          Lam: [22, 22, 66, 22, 22],
          Ezek: [28, 10, 27, 17, 17, 14, 27, 18, 11, 22, 25, 28, 23, 23, 8, 63, 24, 32, 14, 49, 32, 31, 49, 27, 17, 21, 36, 26, 21, 26, 18, 32, 33, 31, 15, 38, 28, 23, 29, 49, 26, 20, 27, 31, 25, 24, 23, 35],
          Dan: [21, 49, 30, 37, 31, 28, 28, 27, 27, 21, 45, 13],
          Hos: [11, 23, 5, 19, 15, 11, 16, 14, 17, 15, 12, 14, 16, 9],
          Joel: [20, 32, 21],
          Amos: [15, 16, 15, 13, 27, 14, 17, 14, 15],
          Obad: [21],
          Jonah: [17, 10, 10, 11],
          Mic: [16, 13, 12, 13, 15, 16, 20],
          Nah: [15, 13, 19],
          Hab: [17, 20, 19],
          Zeph: [18, 15, 20],
          Hag: [15, 23],
          Zech: [21, 13, 10, 14, 11, 15, 14, 23, 17, 12, 17, 14, 9, 21],
          Mal: [14, 17, 18, 6],
          Matt: [25, 23, 17, 25, 48, 34, 29, 34, 38, 42, 30, 50, 58, 36, 39, 28, 27, 35, 30, 34, 46, 46, 39, 51, 46, 75, 66, 20],
          Mark: [45, 28, 35, 41, 43, 56, 37, 38, 50, 52, 33, 44, 37, 72, 47, 20],
          Luke: [80, 52, 38, 44, 39, 49, 50, 56, 62, 42, 54, 59, 35, 35, 32, 31, 37, 43, 48, 47, 38, 71, 56, 53],
          John: [51, 25, 36, 54, 47, 71, 53, 59, 41, 42, 57, 50, 38, 31, 27, 33, 26, 40, 42, 31, 25],
          Acts: [26, 47, 26, 37, 42, 15, 60, 40, 43, 48, 30, 25, 52, 28, 41, 40, 34, 28, 41, 38, 40, 30, 35, 27, 27, 32, 44, 31],
          Rom: [32, 29, 31, 25, 21, 23, 25, 39, 33, 21, 36, 21, 14, 23, 33, 27],
          "1Cor": [31, 16, 23, 21, 13, 20, 40, 13, 27, 33, 34, 31, 13, 40, 58, 24],
          "2Cor": [24, 17, 18, 18, 21, 18, 16, 24, 15, 18, 33, 21, 14],
          Gal: [24, 21, 29, 31, 26, 18],
          Eph: [23, 22, 21, 32, 33, 24],
          Phil: [30, 30, 21, 23],
          Col: [29, 23, 25, 18],
          "1Thess": [10, 20, 13, 18, 28],
          "2Thess": [12, 17, 18],
          "1Tim": [20, 15, 16, 16, 25, 21],
          "2Tim": [18, 26, 17, 22],
          Titus: [16, 15, 15],
          Phlm: [25],
          Heb: [14, 18, 19, 16, 14, 20, 28, 13, 28, 39, 40, 29, 25],
          Jas: [27, 26, 18, 17, 20],
          "1Pet": [25, 25, 22, 19, 14],
          "2Pet": [21, 22, 18],
          "1John": [10, 29, 24, 21, 21],
          "2John": [13],
          "3John": [15],
          Jude: [25],
          Rev: [20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 17, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21],
          Tob: [22, 14, 17, 21, 22, 18, 16, 21, 6, 13, 18, 22, 17, 15],
          Jdt: [16, 28, 10, 15, 24, 21, 32, 36, 14, 23, 23, 20, 20, 19, 14, 25],
          GkEsth: [22, 23, 15, 17, 14, 14, 10, 17, 32, 13, 12, 6, 18, 19, 16, 24],
          Wis: [16, 24, 19, 20, 23, 25, 30, 21, 18, 21, 26, 27, 19, 31, 19, 29, 21, 25, 22],
          Sir: [30, 18, 31, 31, 15, 37, 36, 19, 18, 31, 34, 18, 26, 27, 20, 30, 32, 33, 30, 31, 28, 27, 27, 34, 26, 29, 30, 26, 28, 25, 31, 24, 33, 31, 26, 31, 31, 34, 35, 30, 22, 25, 33, 23, 26, 20, 25, 25, 16, 29, 30],
          Bar: [22, 35, 37, 37, 9],
          PrAzar: [68],
          Sus: [64],
          Bel: [42],
          SgThree: [39],
          EpJer: [73],
          "1Macc": [64, 70, 60, 61, 68, 63, 50, 32, 73, 89, 74, 53, 53, 49, 41, 24],
          "2Macc": [36, 32, 40, 50, 27, 31, 42, 36, 29, 38, 38, 45, 26, 46, 39],
          "3Macc": [29, 33, 30, 21, 51, 41, 23],
          "4Macc": [35, 24, 21, 26, 38, 35, 23, 29, 32, 21, 27, 19, 27, 20, 32, 25, 24, 24],
          "1Esd": [58, 30, 24, 63, 73, 34, 15, 96, 55],
          "2Esd": [40, 48, 36, 52, 56, 59, 70, 63, 47, 59, 46, 51, 58, 48, 63, 78],
          PrMan: [15],
          Ps151: [7]
        }
      },
      kjv: { chapters: { "3John": [14] } },
      ceb: {
        chapters: {
          "2Cor": [24, 17, 18, 18, 21, 18, 16, 24, 15, 18, 33, 21, 13],
          Rev: [20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 18, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21],
          Tob: [22, 14, 17, 21, 22, 18, 16, 21, 6, 13, 18, 22, 18, 15],
          PrAzar: [67],
          EpJer: [72],
          "1Esd": [55, 26, 24, 63, 71, 33, 15, 92, 55],
          "2Esd": [40, 48, 36, 52, 56, 59, 140, 63, 47, 60, 46, 51, 58, 48, 63, 78]
        }
      },
      csb: { chapters: { "2Cor": [24, 17, 18, 18, 21, 18, 16, 24, 15, 18, 33, 21, 13], Rev: [20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 18, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21] } },
      vulgate: {
        chapters: {
          Gen: [31, 25, 24, 26, 32, 22, 24, 22, 29, 32, 32, 20, 18, 24, 21, 16, 27, 33, 38, 18, 34, 24, 20, 67, 34, 35, 46, 22, 35, 43, 55, 32, 20, 31, 29, 43, 36, 30, 23, 23, 57, 38, 34, 34, 28, 34, 31, 22, 32, 25],
          Exod: [22, 25, 22, 31, 23, 30, 25, 32, 35, 29, 10, 51, 22, 31, 27, 36, 16, 27, 25, 26, 36, 31, 33, 18, 40, 37, 21, 43, 46, 38, 18, 35, 23, 35, 35, 38, 29, 31, 43, 36],
          Lev: [17, 16, 17, 35, 19, 30, 38, 36, 24, 20, 47, 8, 59, 57, 33, 34, 16, 30, 37, 27, 24, 33, 44, 23, 55, 45, 34],
          Num: [54, 34, 51, 49, 31, 27, 89, 26, 23, 36, 34, 15, 34, 45, 41, 50, 13, 32, 22, 30, 35, 41, 30, 25, 18, 65, 23, 31, 39, 17, 54, 42, 56, 29, 34, 13],
          Josh: [18, 24, 17, 25, 16, 27, 26, 35, 27, 44, 23, 24, 33, 15, 63, 10, 18, 28, 51, 9, 43, 34, 16, 33],
          Judg: [36, 23, 31, 24, 32, 40, 25, 35, 57, 18, 40, 15, 25, 20, 20, 31, 13, 31, 30, 48, 24],
          "1Sam": [28, 36, 21, 22, 12, 21, 17, 22, 27, 27, 15, 25, 23, 52, 35, 23, 58, 30, 24, 43, 15, 23, 28, 23, 44, 25, 12, 25, 11, 31, 13],
          "1Kgs": [53, 46, 28, 34, 18, 38, 51, 66, 28, 29, 43, 33, 34, 31, 34, 34, 24, 46, 21, 43, 29, 54],
          "1Chr": [54, 55, 24, 43, 26, 81, 40, 40, 44, 14, 46, 40, 14, 17, 29, 43, 27, 17, 19, 7, 30, 19, 32, 31, 31, 32, 34, 21, 30],
          Neh: [11, 20, 31, 23, 19, 19, 73, 18, 38, 39, 36, 46, 31],
          Job: [22, 13, 26, 21, 27, 30, 21, 22, 35, 22, 20, 25, 28, 22, 35, 23, 16, 21, 29, 29, 34, 30, 17, 25, 6, 14, 23, 28, 25, 31, 40, 22, 33, 37, 16, 33, 24, 41, 35, 28, 25, 16],
          Ps: [6, 13, 9, 10, 13, 11, 18, 10, 39, 8, 9, 6, 7, 5, 10, 15, 51, 15, 10, 14, 32, 6, 10, 22, 12, 14, 9, 11, 13, 25, 11, 22, 23, 28, 13, 40, 23, 14, 18, 14, 12, 5, 26, 18, 12, 10, 15, 21, 23, 21, 11, 7, 9, 24, 13, 12, 12, 18, 14, 9, 13, 12, 11, 14, 20, 8, 36, 37, 6, 24, 20, 28, 23, 11, 13, 21, 72, 13, 20, 17, 8, 19, 13, 14, 17, 7, 19, 53, 17, 16, 16, 5, 23, 11, 13, 12, 9, 9, 5, 8, 29, 22, 35, 45, 48, 43, 14, 31, 7, 10, 10, 9, 26, 9, 10, 2, 29, 176, 7, 8, 9, 4, 8, 5, 6, 5, 6, 8, 8, 3, 18, 3, 3, 21, 26, 9, 8, 24, 14, 10, 8, 12, 15, 21, 10, 11, 9, 14, 9, 6],
          Eccl: [18, 26, 22, 17, 19, 11, 30, 17, 18, 20, 10, 14],
          Song: [16, 17, 11, 16, 17, 12, 13, 14],
          Jer: [19, 37, 25, 31, 31, 30, 34, 22, 26, 25, 23, 17, 27, 22, 21, 21, 27, 23, 15, 18, 14, 30, 40, 10, 38, 24, 22, 17, 32, 24, 40, 44, 26, 22, 19, 32, 20, 28, 18, 16, 18, 22, 13, 30, 5, 28, 7, 47, 39, 46, 64, 34],
          Ezek: [28, 9, 27, 17, 17, 14, 27, 18, 11, 22, 25, 28, 23, 23, 8, 63, 24, 32, 14, 49, 32, 31, 49, 27, 17, 21, 36, 26, 21, 26, 18, 32, 33, 31, 15, 38, 28, 23, 29, 49, 26, 20, 27, 31, 25, 24, 23, 35],
          Dan: [21, 49, 100, 34, 31, 28, 28, 27, 27, 21, 45, 13, 65, 42],
          Hos: [11, 24, 5, 19, 15, 11, 16, 14, 17, 15, 12, 14, 15, 10],
          Amos: [15, 16, 15, 13, 27, 15, 17, 14, 14],
          Jonah: [16, 11, 10, 11],
          Mic: [16, 13, 12, 13, 14, 16, 20],
          Hag: [14, 24],
          Matt: [25, 23, 17, 25, 48, 34, 29, 34, 38, 42, 30, 50, 58, 36, 39, 28, 26, 35, 30, 34, 46, 46, 39, 51, 46, 75, 66, 20],
          Mark: [45, 28, 35, 40, 43, 56, 37, 39, 49, 52, 33, 44, 37, 72, 47, 20],
          John: [51, 25, 36, 54, 47, 72, 53, 59, 41, 42, 57, 50, 38, 31, 27, 33, 26, 40, 42, 31, 25],
          Acts: [26, 47, 26, 37, 42, 15, 59, 40, 43, 48, 30, 25, 52, 27, 41, 40, 34, 28, 40, 38, 40, 30, 35, 27, 27, 32, 44, 31],
          "2Cor": [24, 17, 18, 18, 21, 18, 16, 24, 15, 18, 33, 21, 13],
          Rev: [20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 18, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21],
          Tob: [25, 23, 25, 23, 28, 22, 20, 24, 12, 13, 21, 22, 23, 17],
          Jdt: [12, 18, 15, 17, 29, 21, 25, 34, 19, 20, 21, 20, 31, 18, 15, 31],
          Wis: [16, 25, 19, 20, 24, 27, 30, 21, 19, 21, 27, 27, 19, 31, 19, 29, 20, 25, 20],
          Sir: [40, 23, 34, 36, 18, 37, 40, 22, 25, 34, 36, 19, 32, 27, 22, 31, 31, 33, 28, 33, 31, 33, 38, 47, 36, 28, 33, 30, 35, 27, 42, 28, 33, 31, 26, 28, 34, 39, 41, 32, 28, 26, 37, 27, 31, 23, 31, 28, 19, 31, 38, 13],
          Bar: [22, 35, 38, 37, 9, 72],
          "1Macc": [67, 70, 60, 61, 68, 63, 50, 32, 73, 89, 74, 54, 54, 49, 41, 24],
          "2Macc": [36, 33, 40, 50, 27, 31, 42, 36, 29, 38, 38, 46, 26, 46, 40]
        }
      },
      nab: {
        order: {
          Gen: 1,
          Exod: 2,
          Lev: 3,
          Num: 4,
          Deut: 5,
          Josh: 6,
          Judg: 7,
          Ruth: 8,
          "1Sam": 9,
          "2Sam": 10,
          "1Kgs": 11,
          "2Kgs": 12,
          "1Chr": 13,
          "2Chr": 14,
          PrMan: 15,
          Ezra: 16,
          Neh: 17,
          "1Esd": 18,
          "2Esd": 19,
          Tob: 20,
          Jdt: 21,
          Esth: 22,
          GkEsth: 23,
          "1Macc": 24,
          "2Macc": 25,
          "3Macc": 26,
          "4Macc": 27,
          Job: 28,
          Ps: 29,
          Prov: 30,
          Eccl: 31,
          Song: 32,
          Wis: 33,
          Sir: 34,
          Isa: 35,
          Jer: 36,
          Lam: 37,
          Bar: 38,
          EpJer: 39,
          Ezek: 40,
          Dan: 41,
          PrAzar: 42,
          Sus: 43,
          Bel: 44,
          SgThree: 45,
          Hos: 46,
          Joel: 47,
          Amos: 48,
          Obad: 49,
          Jonah: 50,
          Mic: 51,
          Nah: 52,
          Hab: 53,
          Zeph: 54,
          Hag: 55,
          Zech: 56,
          Mal: 57,
          Matt: 58,
          Mark: 59,
          Luke: 60,
          John: 61,
          Acts: 62,
          Rom: 63,
          "1Cor": 64,
          "2Cor": 65,
          Gal: 66,
          Eph: 67,
          Phil: 68,
          Col: 69,
          "1Thess": 70,
          "2Thess": 71,
          "1Tim": 72,
          "2Tim": 73,
          Titus: 74,
          Phlm: 75,
          Heb: 76,
          Jas: 77,
          "1Pet": 78,
          "2Pet": 79,
          "1John": 80,
          "2John": 81,
          "3John": 82,
          Jude: 83,
          Rev: 84
        },
        chapters: {
          Gen: [31, 25, 24, 26, 32, 22, 24, 22, 29, 32, 32, 20, 18, 24, 21, 16, 27, 33, 38, 18, 34, 24, 20, 67, 34, 35, 46, 22, 35, 43, 54, 33, 20, 31, 29, 43, 36, 30, 23, 23, 57, 38, 34, 34, 28, 34, 31, 22, 33, 26],
          Exod: [22, 25, 22, 31, 23, 30, 29, 28, 35, 29, 10, 51, 22, 31, 27, 36, 16, 27, 25, 26, 37, 30, 33, 18, 40, 37, 21, 43, 46, 38, 18, 35, 23, 35, 35, 38, 29, 31, 43, 38],
          Lev: [17, 16, 17, 35, 26, 23, 38, 36, 24, 20, 47, 8, 59, 57, 33, 34, 16, 30, 37, 27, 24, 33, 44, 23, 55, 46, 34],
          Num: [54, 34, 51, 49, 31, 27, 89, 26, 23, 36, 35, 16, 33, 45, 41, 35, 28, 32, 22, 29, 35, 41, 30, 25, 19, 65, 23, 31, 39, 17, 54, 42, 56, 29, 34, 13],
          Deut: [46, 37, 29, 49, 33, 25, 26, 20, 29, 22, 32, 31, 19, 29, 23, 22, 20, 22, 21, 20, 23, 29, 26, 22, 19, 19, 26, 69, 28, 20, 30, 52, 29, 12],
          "1Sam": [28, 36, 21, 22, 12, 21, 17, 22, 27, 27, 15, 25, 23, 52, 35, 23, 58, 30, 24, 42, 16, 23, 28, 23, 44, 25, 12, 25, 11, 31, 13],
          "2Sam": [27, 32, 39, 12, 25, 23, 29, 18, 13, 19, 27, 31, 39, 33, 37, 23, 29, 32, 44, 26, 22, 51, 39, 25],
          "1Kgs": [53, 46, 28, 20, 32, 38, 51, 66, 28, 29, 43, 33, 34, 31, 34, 34, 24, 46, 21, 43, 29, 54],
          "2Kgs": [18, 25, 27, 44, 27, 33, 20, 29, 37, 36, 20, 22, 25, 29, 38, 20, 41, 37, 37, 21, 26, 20, 37, 20, 30],
          "1Chr": [54, 55, 24, 43, 41, 66, 40, 40, 44, 14, 47, 41, 14, 17, 29, 43, 27, 17, 19, 8, 30, 19, 32, 31, 31, 32, 34, 21, 30],
          "2Chr": [18, 17, 17, 22, 14, 42, 22, 18, 31, 19, 23, 16, 23, 14, 19, 14, 19, 34, 11, 37, 20, 12, 21, 27, 28, 23, 9, 27, 36, 27, 21, 33, 25, 33, 27, 23],
          Neh: [11, 20, 38, 17, 19, 19, 72, 18, 37, 40, 36, 47, 31],
          Job: [22, 13, 26, 21, 27, 30, 21, 22, 35, 22, 20, 25, 28, 22, 35, 22, 16, 21, 29, 29, 34, 30, 17, 25, 6, 14, 23, 28, 25, 31, 40, 22, 33, 37, 16, 33, 24, 41, 30, 32, 26, 17],
          Ps: [6, 11, 9, 9, 13, 11, 18, 10, 21, 18, 7, 9, 6, 7, 5, 11, 15, 51, 15, 10, 14, 32, 6, 10, 22, 12, 14, 9, 11, 13, 25, 11, 22, 23, 28, 13, 40, 23, 14, 18, 14, 12, 5, 27, 18, 12, 10, 15, 21, 23, 21, 11, 7, 9, 24, 14, 12, 12, 18, 14, 9, 13, 12, 11, 14, 20, 8, 36, 37, 6, 24, 20, 28, 23, 11, 13, 21, 72, 13, 20, 17, 8, 19, 13, 14, 17, 7, 19, 53, 17, 16, 16, 5, 23, 11, 13, 12, 9, 9, 5, 8, 29, 22, 35, 45, 48, 43, 14, 31, 7, 10, 10, 9, 8, 18, 19, 2, 29, 176, 7, 8, 9, 4, 8, 5, 6, 5, 6, 8, 8, 3, 18, 3, 3, 21, 26, 9, 8, 24, 14, 10, 8, 12, 15, 21, 10, 20, 14, 9, 6],
          Eccl: [18, 26, 22, 17, 19, 12, 29, 17, 18, 20, 10, 14],
          Song: [17, 17, 11, 16, 16, 12, 14, 14],
          Isa: [31, 22, 26, 6, 30, 13, 25, 23, 20, 34, 16, 6, 22, 32, 9, 14, 14, 7, 25, 6, 17, 25, 18, 23, 12, 21, 13, 29, 24, 33, 9, 20, 24, 17, 10, 22, 38, 22, 8, 31, 29, 25, 28, 28, 25, 13, 15, 22, 26, 11, 23, 15, 12, 17, 13, 12, 21, 14, 21, 22, 11, 12, 19, 11, 25, 24],
          Jer: [19, 37, 25, 31, 31, 30, 34, 23, 25, 25, 23, 17, 27, 22, 21, 21, 27, 23, 15, 18, 14, 30, 40, 10, 38, 24, 22, 17, 32, 24, 40, 44, 26, 22, 19, 32, 21, 28, 18, 16, 18, 22, 13, 30, 5, 28, 7, 47, 39, 46, 64, 34],
          Ezek: [28, 10, 27, 17, 17, 14, 27, 18, 11, 22, 25, 28, 23, 23, 8, 63, 24, 32, 14, 44, 37, 31, 49, 27, 17, 21, 36, 26, 21, 26, 18, 32, 33, 31, 15, 38, 28, 23, 29, 49, 26, 20, 27, 31, 25, 24, 23, 35],
          Dan: [21, 49, 100, 34, 30, 29, 28, 27, 27, 21, 45, 13, 64, 42],
          Hos: [9, 25, 5, 19, 15, 11, 16, 14, 17, 15, 11, 15, 15, 10],
          Joel: [20, 27, 5, 21],
          Jonah: [16, 11, 10, 11],
          Mic: [16, 13, 12, 14, 14, 16, 20],
          Nah: [14, 14, 19],
          Zech: [17, 17, 10, 14, 11, 15, 14, 23, 17, 12, 17, 14, 9, 21],
          Mal: [14, 17, 24],
          Acts: [26, 47, 26, 37, 42, 15, 60, 40, 43, 49, 30, 25, 52, 28, 41, 40, 34, 28, 40, 38, 40, 30, 35, 27, 27, 32, 44, 31],
          "2Cor": [24, 17, 18, 18, 21, 18, 16, 24, 15, 18, 33, 21, 13],
          Rev: [20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 18, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21],
          Tob: [22, 14, 17, 21, 22, 18, 17, 21, 6, 13, 18, 22, 18, 15],
          Sir: [30, 18, 31, 31, 15, 37, 36, 19, 18, 31, 34, 18, 26, 27, 20, 30, 32, 33, 30, 31, 28, 27, 27, 33, 26, 29, 30, 26, 28, 25, 31, 24, 33, 31, 26, 31, 31, 34, 35, 30, 22, 25, 33, 23, 26, 20, 25, 25, 16, 29, 30],
          Bar: [22, 35, 38, 37, 9, 72],
          "2Macc": [36, 32, 40, 50, 27, 31, 42, 36, 29, 38, 38, 46, 26, 46, 39]
        }
      },
      nlt: { chapters: { Rev: [20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 18, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21] } },
      nrsv: { chapters: { "2Cor": [24, 17, 18, 18, 21, 18, 16, 24, 15, 18, 33, 21, 13], Rev: [20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 18, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21] } },
      nrsvue: {
        chapters: {
          "2Cor": [24, 17, 18, 18, 21, 18, 16, 24, 15, 18, 33, 21, 13],
          Rev: [20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 18, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21],
          Tob: [22, 14, 17, 21, 22, 18, 16, 21, 6, 13, 18, 22, 18, 15],
          Bar: [22, 35, 38, 37, 9],
          PrAzar: [67],
          EpJer: [72],
          "1Esd": [55, 25, 23, 63, 70, 33, 15, 92, 55]
        }
      }
    };
    this.systems.current = structuredClone(this.systems.default);
  }
};
var bcv_grammar_options_default = {
  ab: /^(?:(?:a|b|c|d|e))(?!\p{L})/iu,
  and: /^(?:(?:(?:(?:see(?:\s+also)?|c(?:ompare|f)|also|and)\.?\s*(?:(?![\p{L}\p{M}])))|&))/iu,
  c_explicit: /^[\s*]*(?:(?:ch(?:ap(?:t(?:er)?s|s)|a(?:p(?:t(?:er)?)?)?|pts|p|s)?\.?\s*(?:(?![\p{L}\p{M}]))))[\s*]*/iu,
  c_sep_eu: /^\x1f\x1f\x1f/i,
  c_sep_us: /^\x1f\x1f\x1f/i,
  cv_sep_weak: /^(?:[\s*]*["'][\s*]*|[\s*])+/i,
  cv_sep_eu: /^[\s*]*,+[\s*]*/i,
  cv_sep_us: /^[\s*]*(?::+|\.(?!\s*\.\s*\.))[\s*]*/i,
  ff: /^[\s*]*(?:(?:ff?\.?\s*(?![a-z0-9])(?:(?![\p{L}\p{M}]))))(?![\p{L}\p{N}])(?:\.(?!\s*\.))?/iu,
  in_book_of: /^[\s*]*(?:from|of|in)[\s*]*(?:the[\s*]*book[\s*]*of[\s*]*)?/i,
  next: /^(?:\x1f\x1f\x1f)/i,
  ordinal: /^(?:th|st|nd|rd)/i,
  range: /^[\s*]*(?:[\-–—]|(?:t(?:hr(?:ough|u)|o)\.?\s*(?:(?![\p{L}\p{M}]))))+[\s*]*/iu,
  sequence_eu: /^(?:[;/:&\-–—~\s*]|\.(?!\s*\.\s*\.)|(?:(?:see(?:\s+also)?|c(?:ompare|f)|also|and)\.?\s*(?:(?![\p{L}\p{M}]))))+/iu,
  sequence_us: /^(?:[,;/:&\-–—~\s*]|\.(?!\s*\.\s*\.)|(?:(?:see(?:\s+also)?|c(?:ompare|f)|also|and)\.?\s*(?:(?![\p{L}\p{M}]))))+/iu,
  space: /^[\s*]+/,
  title: /^[\s*]*(?:(?:title\.?\s*(?:(?![\p{L}\p{M}]))))(?!\p{L})[\s*]*/iu,
  v_explicit: /^[\s*]*(?:(?:v(?:er(?:ses?)?|ss?|v)?\.?\s*(?:(?![\p{L}\p{M}]))))[\s*]*(?!\p{L})/iu
};
var regexps = bcv_regexps;
var translations = bcv_translations;
var grammar_options = bcv_grammar_options_default;

// bin/build/cjs_entry_ascii.ts
var bcv_parser2 = class extends bcv_parser {
  constructor() {
    super(ascii_exports);
  }
};
if (typeof self !== "undefined") { self.bcv_parser = module.exports.bcv_parser; }
