import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bcv_parser } from "../esm/bcv_parser.js";
import * as lang from "../esm/lang/en.js";

describe("bcv_matcher auto coverage", () => {
	it("skips a book with no starting position in custom match data", () => {
		const p = new bcv_parser(lang);
		const [text, books] = p.matcher.match_books("John 3:16");
		delete books[0].start_index;
		p.passage.books = books;
		assert.deepEqual(p.matcher.match_passages(text), [[], {}]);
	});

	it("checks for a trailing word from offset zero when the match has no index", () => {
		const p = new bcv_parser(lang);
		const part = "Matt 1, 2";
		assert.equal(p.matcher.clean_end_match(part + "Text", [part], part), "Matt 1,");
		assert.equal(p.matcher.clean_end_match(part + " Text", [part], part), part);
	});

	it("starts a range prefix at zero when its match has no index", () => {
		const p = new bcv_parser(lang);
		const passage = {
			type: "base",
			match: "\x1f0\x1f",
			start_index: 2,
			value: [{ type: "b", indices: [0, 2], value: "2Sam" }]
		};
		const result = p.matcher.add_book_range_object(passage, ["1-", "1-"], 1);
		const [prefix, book] = result.value[0].value;
		assert.deepEqual(prefix.indices, [0, 2]);
		assert.deepEqual(book.indices, [2, 4]);
		assert.equal(result.start_index, 0);
	});

	it("covers add_book_range_object early return for non-array passage.value", () => {
		const p = new bcv_parser(lang);
		const passage = {
			type: "base",
			match: "\x1f0\x1f",
			start_index: 10,
			value: {
				0: {
					type: "b",
					indices: [0, 3],
					value: "2Sam"
				},
				length: 1
			}
		};
		const prev = "1-".match(/(1-)/);
		const result = p.matcher.add_book_range_object(passage, prev, 1);

		assert.equal(result, passage);
		assert.equal(passage.match, "1-\x1f0\x1f");
	});
});
