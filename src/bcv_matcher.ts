// This class handles all the interactions with the grammar and producing the matches.

import { BCVParserInterface, BCVParserOptions, BookMatchInterface, GrammarBaseInterface, PassageEntityInterface, PassageEntityArrayValue, ContextInterface, EntityCollection, GrammarMatchInterface } from "./types";

import type { IndexedBook } from "./bcv_regexps_manager";
import * as grammar from "./bcv_grammar";

type IndexedRegexps = BCVParserInterface["regexps"] & {
	book_candidates?(text: string): Set<number>;
};

export default class bcv_matcher {
private parent: BCVParserInterface;
private psalm_spans?: grammar.PsalmSpan[];

constructor(parent: BCVParserInterface, grammar_options: BCVParserOptions["grammar"]) {
	this.parent = parent;
	this.parent.options.grammar = structuredClone(grammar_options);
}

// ## Parsing-Related Functions

// Replace control characters and spaces since we replace books with a specific character pattern. The string changes, but the length stays the same so that indices remain valid. If we want to use Latin numbers rather than non-Latin ones, replace them here.
public replace_control_characters(s: string): string {
	return s.replace(this.parent.regexps.control, " ");
}

// Replace any /[^0-9]/ digits if requested so that the parser can find chapter and verse references. This replacement happens after removing books.
public replace_non_ascii_numbers(s: string): string {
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
public match_books(s: string, context?: ContextInterface): [string, BookMatchInterface[]] {
	const books: BookMatchInterface[] = [];
	// Indexed languages scan the original input once, before any replacements. Keep the filtered order so a prefix hit never changes precedence. Always try unindexed patterns, including ordinal Psalms and add_books entries.
	const regexps: IndexedRegexps = this.parent.regexps;
	const patterns: IndexedBook[] = regexps.books;
	const candidates = regexps.book_candidates?.(s);
	for (const book of patterns) {
		if (candidates && book.prefix_group !== undefined && !candidates.has(book.prefix_group)) continue;
		let has_replacement = false;
		// Using array concatenation instead of replacing text directly didn't offer performance improvements in tests of the approach.
		s = s.replace(book.regexp, function(_full: string, bk: string): string {
			has_replacement = true;
			// A shared ordinal suffix ("22–23. zsoltár") represents two Psalm placeholders. Preserve the separator for normal range parsing and the original substrings for index calculations.
			let prefix = "";
			if (book.extra === "1") {
				const range = /^(\d+)(\s*[-–—]\s*)(?=\d)/.exec(bk);
				if (range) {
					books.push({ value: range[1], parsed: book.osis, type: "book" });
					prefix = `\x1f${books.length - 1}/1\x1f${range[2]}`;
					bk = bk.slice(range[0].length);
				}
			}
			// `value` contains the raw string; `book.osis` is the osis value for the book.
			books.push({
				value: bk,
				parsed: book.osis,
				type: "book"
			});
			const extra = book.extra ? `/${book.extra}` : "";
			return `${prefix}\x1f${books.length - 1}${extra}\x1f`;
		});
		// If we've already replaced all possible books in the string, we don't need to check any further.
		if (has_replacement && /^[\s\x1f\d:.,;\-\u2013\u2014]+$/.test(s)) {
			break;
		}
	}
	// Replace translations.
	for (const translation_regexp of this.parent.regexps.translations) {
		s = s.replace(translation_regexp, function(match: string): string {
			books.push({
				value: match,
				parsed: match.toLowerCase(),
				type: "translation"
			});
			return `\x1e${books.length - 1}\x1e`;
		});
	}
	// The empty context counts as zero characters in the original input.
	if (context) {
		books.push({ value: "", parsed: "", type: "context", context });
		s = "\x1f" + (books.length - 1) + "/9\x1f" + s;
	}
	return [s, this.get_book_indices(books, s)];
}

// Get the string index for all the books / translations, adding the start index as a new key.
private get_book_indices(books: BookMatchInterface[], s: string): BookMatchInterface[] {
	let add_index = 0;
	this.psalm_spans = undefined;
	const psalm_suffix = this.parent.options.grammar.psalm_suffix;
	let open_psalm: grammar.PsalmSpan | undefined;
	// Match book or translation placeholders.
	for (const match of s.matchAll(/([\x1f\x1e])(\d+)(?:\/\d+)?\1/g)) {
		const bookIndex = parseInt(match[2], 10);
		// Keep track of the actual start index.
		const book = books[bookIndex];
		book.start_index = match.index + add_index;
		// Reuse the placeholder scan. Only a book or context can change whether a Psalm marker is valid. Translations leave it alone.
		if (psalm_suffix && match[1] === "\x1f") {
			const is_psalm = (book.context?.b ?? book.parsed[0]) === "Ps";
			if (is_psalm && !open_psalm) {
				open_psalm = [match.index, s.length];
				(this.psalm_spans ??= []).push(open_psalm);
			} else if (!is_psalm && open_psalm) {
				open_psalm[1] = match.index;
				open_psalm = undefined;
			}
		}
		// Add the difference between the real length of the book and what we replaced it with(`match[0]` is the placeholder string).
		add_index += book.value.length - match[0].length;
	}
	return books;
}

// Create an array of all the potential passage references in the string.
public match_passages(s: string): [EntityCollection[], ContextInterface] {
	let entities: PassageEntityInterface[] = [];
	let post_context: ContextInterface = {};
	let psalm = 0;
	for (const match of s.matchAll(this.parent.regexps.escaped_passage)) {
		// `full` includes any preceding boundary character, `part` excludes it, and `book_id` identifies the book.
		let [full, part, book_id] = match;
		const book_id_number = parseInt(book_id, 10);
		// Adjust the `index` to use the `part` offset rather than the `full` offset. We use it below for `captive_end_digits`.
		const original_part_length = part.length;
		match.index += full.length - original_part_length;
		// Clean up the end of the match to avoid unnecessary characters.
		part = this.clean_end_match(s, match, part);
		// If we're in a chapter-book situation, the first character won't be a book control character, which would throw off the `start_index`.
		const start_index_adjust = part.startsWith("\x1f") ? 0 : part.split("\x1f")[0].length;
		const start_index = this.parent.passage.books[book_id_number].start_index;
		// `match_books` always sets this, but skip this match if custom state left it undefined.
		if (start_index == null) {
			continue;
		}
		// Trimming the end of `part` preserves the control characters and offsets in the original match. The PEG parser gets its regexps from the grammar options.
		let parse_options: grammar.GrammarOptions = this.parent.options.grammar;
		const spans = this.psalm_spans;
		if (spans) {
			// Candidate passages arrive in order. Only the grammar can backtrack.
			while (psalm < spans.length && spans[psalm][1] <= match.index) psalm++;
			const span = spans[psalm];
			const end = match.index + part.length;
			if (span && span[0] < end) {
				const only_psalms = span[0] <= match.index + start_index_adjust && span[1] >= end;
				parse_options = { ...parse_options, psalm_spans: only_psalms ? true : spans, passage_start: match.index };
			}
		}
		const passage: GrammarBaseInterface = {
			value: grammar.parse(part, parse_options) as PassageEntityInterface[],
			type: "base",
			// The `start_index` in `this.parent.passage` always exists after being set in `match_books`.
			start_index: start_index - start_index_adjust,
			match: part,
		};
		// Check if we are looking at a single book that might be part of a range like "1-2 Sam". If so, possibly create a book range. `.parsed` here can be either an array or a string. If it's an array, it gets the first item in the array; if it's a string, it gets the first character. Either works for the /^[234]/ regexp below.
		const book_parsed = this.parent.passage.books[book_id_number].parsed[0];
		if (
			start_index_adjust === 0 &&
			this.parent.options.book_alone_strategy === "full" &&
			this.parent.options.book_range_strategy === "include" &&
			Array.isArray(passage.value) &&
			passage.value[0].type === "b" &&
			(passage.value.length === 1 ||
				(passage.value.length > 1 && passage.value[1].type === "translation_sequence")
			) &&
			/^[234]/.test(book_parsed)
		) {
			this.create_book_range(s, passage, book_id_number);
		}
		// Handle the passage object to prevent context leakage. `handle_obj` returns an array of accumulated entities and updated post_context.
		let accum: PassageEntityInterface[] = [];
		[accum, post_context] = this.parent.passage.handle_obj(passage, [], {});
		entities = entities.concat(accum);
		// Move the next RegExp iteration to start earlier if we ended up using fewer characters than initially matched.
		const regexp_index_adjust = this.adjust_regexp_end(accum, original_part_length, part.length);
		if (regexp_index_adjust > 0) {
			this.parent.regexps.escaped_passage.lastIndex -= regexp_index_adjust;
		}
	}
	return [entities as EntityCollection[], post_context];
}

// Clean up the end of a match by removing unnecessary characters.
private clean_end_match(s: string, match: RegExpMatchArray, part: string): string {
	// Remove most three+-character digits at the end; they won't match.
	if (/\s[2-9]\d\d\s*$|\s\d{4,}\s*$/.test(part)) {
		part = part.replace(/\s+\d+\s*$/, "");
	}
	// Clean up the end of the match to avoid irrelevant context.
	if (!/[\d\x1f\x1e)]$/.test(part)) {
		// Remove superfluous characters from the end of the match.
		const sub_parts = part.split(this.parent.regexps.match_end_split);
		const remove = sub_parts.pop();
		// Make sure `sub_parts` isn't the whole `part`.
		if (sub_parts.length > 0 && remove != null && remove.length > 0) {
			part = part.substring(0, part.length - remove.length);
		}
	}
	// If "captive_end_digits_strategy" is set to "delete", handle trailing digits that occur right before another word or following a translation indicator.
	if (this.parent.options.captive_end_digits_strategy === "delete") {
		// In "Matt 1, 2Text", drop the space and 2 because a word character follows. The space can also be an asterisk. `matchAll` supplies `index`, but its type allows undefined.
		const next_char_index = (match.index ?? 0) + part.length;
		if (s.length > next_char_index && /^\w/.test(s.charAt(next_char_index))) {
			part = part.replace(/[\s*]+\d+$/, "");
		}
		// If the match ends with a translation indicator, remove any numbers afterward. This situation generally occurs in cases like, "Ps 1:1 ESV 1 Blessed is...", where the final `1` is a verse number that's part of the text. Again, the asterisk is here because it happens often in real-life text from users.
		part = part.replace(/(\x1e[)\]]?)[\s*]*\d+$/, "$1");
	}
	return part;
}

// Handle the objects returned from the grammar to produce entities for further processing. We may need to adjust the `RegExp.lastIndex` if we discarded characters from the end of the match or if, after parsing, we're ignoring some of them--especially with ending parenthetical statements like "Luke 8:1-3; 24:10 (and Matthew 14:1-12 and Luke 23:7-12 for background)".
private adjust_regexp_end(accum: PassageEntityInterface[], old_length: number, new_length: number): number {
	if (accum.length > 0) {
		// The last entity has an inclusive end index. For "and Psa3", the adjustment is 4 - 3 - 1 = 0. For "and Psa3 and", it's 8 - 3 - 1 = 4 to drop the trailing " and".
		const last = accum[accum.length - 1] as GrammarMatchInterface;
		return old_length - last.indices[1] - 1;
	} else if (old_length !== new_length) {
		// If there's no `accum` but we still shortened the match, then the entire difference between old and new length was removed.
		return old_length - new_length;
	}
	return 0;
}

// If a book is on its own, check whether it's preceded by something that indicates it's a book range like "1-2 Samuel".
private create_book_range(s: string, passage: PassageEntityArrayValue, book_id: number): PassageEntityArrayValue | false {
	// We don't need a fourth here because these cases are for the starting book.
	const cases: [RegExp, RegExp, RegExp] = [
		this.parent.regexps.first,
		this.parent.regexps.second,
		this.parent.regexps.third
	];
	// Extract the first character (which is a number) from the OSIS book name. `.parsed` is either an array or a string (if the latter, the `.substring` is redundant, but it lets us get this logic all in one line).
	const limit = parseInt(this.parent.passage.books[book_id].parsed[0].substring(0, 1), 10);
	// Iterate from 1 up to (but not including) `limit` to see if a preceding number creates a range.
	for (let i = 1; i < limit; i++) {
		// `range_and` is for "also" cases, while `range_only` is for "through" cases.
		const range_regexp = (i === limit - 1)
			? this.parent.regexps.range_and
			: this.parent.regexps.range_only;
		// TODO: In a future where `range_and` and `range_only` are user-configurable, remove the `\s*` and make sure they're incorporated directly into the appropriate range regexp.
		const match_regexp = new RegExp(String.raw`${this.parent.regexps.pre_number_book.source}(${cases[i - 1].source}\s*${range_regexp.source}\s*)\x1f${book_id}\x1f`, "iu");
		const prev = s.match(match_regexp);
		// If we found a preceding pattern (like "1-2 Sam"), transform the passage into a range.
		if (prev) {
			return this.add_book_range_object(passage, prev, i);
		}
	}
	return false;
}

// Create a synthetic object that can be parsed to show the correct result.
private add_book_range_object(passage: PassageEntityArrayValue, prev: RegExpMatchArray, start_book_number: number): PassageEntityArrayValue {
	const length = prev[1].length;
	// `String.match()` should include `index`; default to 0 for malformed custom input.
	const prev_index = prev.index ?? 0;
	// `create_book_range()` only calls this function when the first value is a grammar-produced `b` node.
	const original_book = passage.value[0] as GrammarMatchInterface;
	// Insert a `b_range_pre` object in front of the current book to simulate something like "1-" before "2 Samuel".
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
	// Adjust indices of the original book object so that they reflect the new content.
	this.add_offset_to_indices(original_book.indices, length);
	// `absolute_indices` uses both `start_index` and `match`. A synthetic book object can omit `start_index`.
	if (passage.start_index != null) {
		passage.start_index -= length;
	}
	passage.match = prev[1] + passage.match;
	// Adjust offsets for any subsequent objects. If there's only one object in `passage.value`, this code never runs.
	if (!Array.isArray(passage.value)) {
		return passage;
	}
	for (let i = 1; i < passage.value.length; i++) {
		const entity = passage.value[i];
		const value = entity.value;
		if (!value) {
			continue;
		}
		// If it's an `integer` type, `passage.value[i].value` is a scalar rather than an object, so we only need to adjust the indices for the top-level object.
		const first_value = Array.isArray(value) ? value[0] : null;
		if (first_value != null && !Array.isArray(first_value) && first_value.indices != null) {
			this.add_offset_to_indices(first_value.indices, length);
		}
		// Adjust this object's own indices if present. Integers can omit them.
		if (entity.indices != null) {
			this.add_offset_to_indices(entity.indices, length);
		}
	}
	return passage;
}

private add_offset_to_indices(indices: number[], value_to_add: number): void {
	indices[0] += value_to_add;
	indices[1] += value_to_add;
}

}
