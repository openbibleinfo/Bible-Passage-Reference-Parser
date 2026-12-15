import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { bcv_parser } from "../esm/bcv_parser.js";
import * as en from "../esm/lang/en.js";
import * as ascii from "../esm/lang/ascii.js";
import * as full from "../esm/lang/full.js";

describe("Documentation compatibility", () => {
	// The documentation uses the `bcv` variable name instead of the `p` object used in other specs.
	let bcv = {};
	beforeEach(() => {
		bcv = new bcv_parser(en);
	});
	it("should match `parse_with_context()`", () => {
		assert.equal(bcv.parse_with_context("verse 16", "John 3").osis(), "John.3.16");
		assert.equal(bcv.parse_with_context("chapter 2", "Hebrews").osis(), "Heb.2");
		assert.equal(bcv.parse_with_context("my favorite chapter is chapter 2", "Hebrews").osis(), "Isa.2");
		assert.equal(bcv.parse_with_context("verse 17", "John 3:16").osis(), "John.3.17");
		assert.deepEqual(bcv.parse_with_context("verse 16", "John 3 NIV").osis_and_translations(), [["John.3.16", ""]]);
	});
	it("should match `osis()`", () => {
		assert.equal(bcv.parse("John 1").osis(), "John.1");
		assert.equal(bcv.parse("John 3:16").osis(), "John.3.16");
		assert.equal(bcv.parse("John 3:16 NIV").osis(), "John.3.16");
		assert.equal(bcv.parse("John 3:16-17").osis(), "John.3.16-John.3.17");
		assert.equal(bcv.parse("John 3:16,18").osis(), "John.3.16,John.3.18");
		assert.equal(bcv.parse("John 3:16,18. ### Matthew 1 (NIV, ESV)").osis(), "John.3.16,John.3.18,Matt.1");
	});
	it("should match `osis_and_translations()`", () => {
		assert.deepEqual(bcv.parse("Matt 5:6 NIV").osis_and_translations(), [["Matt.5.6", "NIV"]]);
		assert.deepEqual(bcv.parse("NIV: Matt 5:6").osis_and_translations(), [["Matt.5.6", ""]]);
		assert.deepEqual(bcv.parse("John 3:16 NIV").osis_and_translations(), [["John.3.16", "NIV"]]);
		assert.deepEqual(bcv.parse("John 3:16-17").osis_and_translations(), [["John.3.16-John.3.17", ""]]);
		assert.deepEqual(bcv.parse("John 3:16,18").osis_and_translations(), [["John.3.16,John.3.18", ""]]);
		assert.deepEqual(bcv.parse("John 3:16,18. ### Matthew 1 (NIV, ESV)").osis_and_translations(), [["John.3.16,John.3.18", ""], ["Matt.1", "NIV,ESV"]]);
	});
	it("should match `osis_and_indices()`", () => {
		assert.deepEqual(bcv.parse("John 3:16 NIV").osis_and_indices(), [
			{
				"osis": "John.3.16",
				"translations": ["NIV"],
				"indices": [0, 13]
			}
		]);
		assert.deepEqual(bcv.parse("John 3:16-17").osis_and_indices(), [
			{
				"osis": "John.3.16-John.3.17",
				"translations": [""],
				"indices": [0, 12]
			}
		]);
		assert.deepEqual(bcv.parse("John 3:16,18").osis_and_indices(), [
			{
				"osis": "John.3.16,John.3.18",
				"translations": [""],
				"indices": [0, 12]
			}
		]);
		assert.deepEqual(bcv.parse("John 3:16,18. ### Matthew 1 (NIV, ESV)").osis_and_indices(), [
			{
				"osis": "John.3.16,John.3.18",
				"translations": [""],
				"indices": [0, 12]
			}, {
				"osis": "Matt.1",
				"translations": ["NIV", "ESV"],
				"indices": [18, 38]
			}
		]);
	});
	it("should match `parsed_entities()`", () => {
		bcv.set_options({
			"invalid_passage_strategy": "include",
			"invalid_sequence_strategy": "include"
		});
		assert.deepEqual(bcv.parse("John 3, 99").parsed_entities(), [
			{
				"osis": "John.3",
				"indices": [0, 10],
				"translations": [""],
				"entity_id": 0,
				"entities": [
					{
						"osis": "John.3",
						"type": "bc",
						"indices": [0, 6],
						"translations": [""],
						"start": {
							"b": "John",
							"c": 3,
							"v": 1
						},
						"end": {
							"b": "John",
							"c": 3,
							"v": 36
						},
						"enclosed_indices": [-1, -1],
						"entity_id": 0,
						"entities": [
							{
								"start": {
									"b": "John",
									"c": 3,
									"v": 1
								},
								"end": {
									"b": "John",
									"c": 3,
									"v": 36
								},
								"valid": {
									"valid": true,
									"messages": {}
								},
								"type": "bc",
								"absolute_indices": [0, 6],
								"enclosed_absolute_indices": [-1, -1]
							}
						]
					}, {
						"osis": "",
						"type": "integer",
						"indices": [8, 10],
						"translations": [""],
						"start": {
							"b": "John",
							"c": 99
						},
						"end": {
							"b": "John",
							"c": 99
						},
						"enclosed_indices": [-1, -1],
						"entity_id": 0,
						"entities": [
							{
								"start": {
									"b": "John",
									"c": 99
								},
								"end": {
									"b": "John",
									"c": 99
								},
								"valid": {
									"valid": false,
									"messages": {
										"start_chapter_not_exist": 21
									}
								},
								"type": "integer",
								"absolute_indices": [8, 10],
								"enclosed_absolute_indices": [-1, -1]
							}
						]
					}
				]
			}
		]);
		assert.notEqual(bcv.parse("Ph 2").parsed_entities()[0].entities[0].entities[0].alternates, undefined);
	});
	it("should match `include_apocrypha()`", () => {
		assert.equal(bcv.parse("Tobit 1").osis(), "");
		bcv.include_apocrypha(true);
		assert.equal(bcv.parse("Tobit 1").osis(), "Tob.1");
	});
	it("should match `set_options()`", () => {
		bcv.set_options({
			"osis_compaction_strategy": "bcv"
		});
		assert.equal(bcv.parse("Genesis 1").osis(), "Gen.1.1-Gen.1.31");
	});
	it("should handle `punctuation_strategy` examples in the documentation", () => {
		bcv.set_options({
			punctuation_strategy: "us"
		});
		assert.equal(bcv.parse("Matt 1, 2. 4").osis(), "Matt.1,Matt.2.4");
		bcv.set_options({
			punctuation_strategy: "eu"
		});
		assert.equal(bcv.parse("Matt 1, 2. 4").osis(), "Matt.1.2,Matt.1.4");
	});
	it("shouldn't handle multiple languages", () =>{
		assert.equal(bcv.parse("Matthew 2, Juan 1").osis(), "Matt.2");
	});
	it("should handle `add_books", () => {
		assert.equal(bcv.parse("Marco 1").osis(), "");
		bcv.add_books({books: [{
			osis: ["Mark"],
			regexp: /Marco|Mrc/
		}]});
		assert.equal(bcv.parse("Marco 1").osis(), "Mark.1");
		assert.equal(bcv.parse("Mrc 1").osis(), "Mark.1");
		assert.deepEqual(bcv.parse("Marco 1").osis_and_indices(), [{
			osis: "Mark.1",
			translations: [""],
			indices: [0, 7]
		}]);
		assert.deepEqual(bcv.parse("Marco 1").osis_and_translations(), [["Mark.1", ""]]);
		assert.deepEqual(bcv.parse("Marco 1, Mrc 3:2-3, Marco 8").osis_and_indices(), [{
			osis: "Mark.1,Mark.3.2-Mark.3.3,Mark.8",
			translations: [""],
			indices: [0, 27]
		}]);
	});
	it("should handle add_translations", () => {
		assert.deepEqual(bcv.parse("Mark 1 (NIV1984)").osis_and_translations(), [["Mark.1", ""]]);
		bcv.add_translations({
			translations: [{ text: "NIV1984", system: "kjv" }]
		});
		assert.deepEqual(bcv.parse("Mark 1 (NIV1984)").osis_and_translations(), [["Mark.1", "NIV1984"]]);
		assert.deepEqual(bcv.parse("3 John 15 (NIV1984)").osis_and_translations(), []);
		bcv.add_translations({
			translations: [{ text: "ONLYMATT", osis: "MATTHEWTRANSLATION", system: "custom1" }],
			systems: {
				custom1: {
					books: ["Matt"],
					chapters: {
						"Matt": [10]
					}
				}
			}
		});
		assert.deepEqual(bcv.parse("Matt 1:2 ONLYMATT").osis_and_translations(), [["Matt.1.2", "MATTHEWTRANSLATION"]]);
		assert.equal(bcv.parse("Matt 1:10 ONLYMATT").osis(), "Matt.1.10");
		assert.equal(bcv.parse("Matt 1:11 ONLYMATT").osis(), "");
		assert.equal(bcv.parse("Matt 2:1 ONLYMATT").osis(), "");
		assert.equal(bcv.parse("Matt 1:11 (ONLYMATT, ESV)").osis(), "Matt.1.11");
		assert.deepEqual(bcv.translation_info("onlymatt").books.slice(0, 3), ["Matt", "Gen", "Exod"]);
		assert.equal(bcv.parse("Matt 1:1-Gen 1:1 ONLYMATT").osis(), "Matt.1.1-Gen.1.1");
		assert.equal(bcv.parse("Matt 1:10, Gen 1:1 ONLYMATT").osis(), "Matt.1.10-Gen.1.1");
		assert.equal(bcv.parse("Matt 1:11").osis(), "Matt.1.11");
		bcv.set_options({ versification_system: "custom1" });
		assert.equal(bcv.parse("Matt 1:1-Gen 1:1").osis(), "Matt.1.1-Gen.1.1");
		assert.equal(bcv.parse("Matt 1:11").osis(), "");
	});
	it("should handle `warn_level`", () => {
		const oldWarn = console.warn;
		console.warn = (msg) => { throw msg; };
		bcv.set_options({ warn_level: "warn" });
		assert.doesNotThrow(() => bcv.set_options({ versification_system: "kjv"}));
		assert.throws(() => bcv.set_options({ versification_system: "unknown"}));
		assert.doesNotThrow(() => bcv.translation_info("kjv"));
		assert.throws(() => bcv.translation_info("unknown"));
		console.warn = oldWarn;
	});
	it("should handle `grammar`", () => {
		assert.equal(bcv.parse("John 3.16").osis(), "John.3.16");
		bcv.set_options({
			"grammar": {
				"cv_sep_us": /^:/
			}
		});
		assert.equal(bcv.parse("John 3.16").osis(), "John.3,John.16");
		bcv.set_options({
			"grammar": {
				"cv_sep_us": /^:/,
				"sequence_us": /^(?:[,;]|\s*and\s*)+/
			}
		});
		assert.equal(bcv.parse("John 3.16").osis(), "John.3");
	});
});

describe("Full BCV parser", () => {
	it("should handle multiple languages", () =>{
		const bcv = new bcv_parser(full);
		assert.equal(new Set(bcv.regexps.languages).size, 50);
		assert.equal(bcv.parse("Éxodo 1:1").osis(), "Exod.1.1");
		assert.equal(bcv.parse("Matthew 2, Juan 1").osis(), "Matt.2,John.1");
	});
});

describe("ASCII BCV parser", () => {
	it("should handle multiple languages", () =>{
		const bcv = new bcv_parser(ascii);
		assert.equal(bcv.parse("Exodo 1:1").osis(), "Exod.1.1");
		assert.equal(bcv.parse("Éxodo 1:1").osis(), "");
		assert.equal(bcv.parse("Matthew 2, Juan 1").osis(), "Matt.2,John.1");
	});
});
