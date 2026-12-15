import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { bcv_parser } from "../esm/bcv_parser.js";
import * as lang from "../esm/lang/en.js";
import * as tr from "../esm/lang/tr.js";

describe("Instantiation", () => {
	it("should load", () => {
		assert.doesNotThrow(() => new bcv_parser(lang));
	});
	it("should require a valid argument to the constructor", () => {
		assert.throws(() => new bcv_parser());
		assert.throws(() => new bcv_parser(""));
		assert.throws(() => new bcv_parser({"grammar": {}, "regexps": {}, "translations": {}}), (err) => /TypeError/.test(err));
	});
});

describe("Localized book titles", () => {
	it("supports Douay-Rheims (DRA) numbering with add_books() on one instance", () => {
		const ordinary = new bcv_parser(lang);
		const dra = new bcv_parser(lang);
		assert.equal(dra.parse("1 Kings 3:4").osis(), "1Kgs.3.4");
		dra.add_books({ books: [
			{ osis: ["1Sam"], regexp: /1\s+Kings/ },
			{ osis: ["2Sam"], regexp: /2\s+Kings/ }
		] });

		for (const [number, book] of [[1, "1Sam"], [2, "2Sam"], [3, "1Kgs"], [4, "2Kgs"]]) {
			const input = `${number} Kings 3:4`;
			assert.deepEqual(dra.parse(input).osis_and_indices(), [
				{ osis: `${book}.3.4`, translations: [""], indices: [0, input.length] }
			]);
		}
		for (const [name, book] of [["1 Samuel", "1Sam"], ["2 Samuel", "2Sam"], ["1 Kings", "1Kgs"], ["2 Kings", "2Kgs"]]) {
			assert.equal(ordinary.parse(`${name} 3:4`).osis(), `${book}.3.4`);
		}
		assert.equal(new bcv_parser(lang).parse("1 Kings 3:4").osis(), "1Kgs.3.4");
	});

	it("distinguishes Turkish Genesis from Deuteronomy", () => {
		const turkish = new bcv_parser(tr);
		assert.equal(turkish.parse("Tesniye 6:4").osis(), "Deut.6.4");
		assert.equal(turkish.parse("Tekvin 1:1").osis(), "Gen.1.1");
	});
});

describe("Pre-parsing", () => {
	let p = {};
	beforeEach(() => {
		p = new bcv_parser(lang);
	});
	it("should be defined", () => {
		assert.notEqual(p, undefined);
	});
	it("should have book regexps", () => {
		assert.deepEqual(p.regexps.books[0].osis, ["Gen"]);
		assert.notEqual(p.regexps.escaped_passage, undefined);
	});
	it("should reset itself", () => {
		p.unknown_property = "string";
		p.entities = [1];
		p.options.book_alone_strategy = "hi";
		p.reset();
		assert.equal(p.unknown_property, "string");
		assert.deepEqual(p.entities, []);
		assert.deepEqual(p.passage.books, []);
		assert.deepEqual(p.passage.indices, []);
		assert.equal(p.options.book_alone_strategy, "hi");
	});
	it("should reset itself when creating a new object", () => {
		p.unknown_property = "string";
		p.entities = [1];
		p.options.book_alone_strategy = "hi";
		p.options.nonexistent_option = "hi";
		p.passage = null;
		p = new bcv_parser(lang);
		assert.equal(p.unknown_property, undefined);
		assert.deepEqual(p.entities, []);
		assert.ok(p.passage);
		assert.notEqual(p.options.book_alone_strategy, "hi");
		assert.equal(p.options.nonexistent_option, undefined);
	});
	it("should handle resetting options", () => {
		p.options.book_alone_strategy = "hi";
		p.options.nonexistent_option = "hi";
		p = new bcv_parser(lang);
		p.set_options({
			book_alone_strategy: "hi",
			nonexistent_option: "hi"
		});
		assert.equal(p.options.book_alone_strategy, "hi");
		assert.equal(p.options.nonexistent_option, undefined);
		p = new bcv_parser(lang);
		assert.notEqual(p.options.book_alone_strategy, "hi");
		assert.equal(p.options.nonexistent_option, undefined);
	});
	it("should allow setting whether to include the Apocrypha via `set_options`", () => {
		assert.equal(p.options.testaments, "on");
		p.set_options({
			include_apocrypha: "unknown"
		});
		assert.equal(p.options.testaments, "on");
		p.set_options({
			include_apocrypha: true
		});
		assert.equal(p.options.testaments, "ona");
	});
	it("should allow setting whether to include the Apocrypha via `include_apocrypha()`", () => {
		assert.equal(p.options.testaments, "on");
		p.include_apocrypha("unknown");
		assert.equal(p.options.testaments, "on");
		p.include_apocrypha(true);
		assert.equal(p.options.testaments, "ona");
	});
	it("shouldn't allow changing to an unknown versification system", () => {
		p.set_options({versification_system: "unknown"});
		assert.equal(p.options.versification_system, "default");
	});
	it("should allow changing to the `vulgate` versification system and back again", () => {
		p.set_options({
			versification_system: "vulgate"
		});
		assert.equal(p.options.versification_system, "vulgate");
		assert.equal(p.translations.systems["current"].chapters.Ps[118], 7);
		assert.equal(p.parse("Ps 118:176").osis(), "Ps.118.176");
		assert.equal(p.parse("Ps 119:176").osis(), "");
		assert.equal(p.parse("Ps 151:1").osis(), "");
		p.set_options({
			versification_system: "default"
		});
		assert.equal(p.options.versification_system, "default");
		assert.equal(p.translations.systems["current"].chapters.Ps[118], 176);
		assert.equal(p.parse("Ps 118:176").osis(), "");
		assert.equal(p.parse("Ps 119:176").osis(), "Ps.119.176");
		assert.equal(p.parse("Ps 151:1").osis(), "");
	});
	it("should allow the `vulgate` versification system to work with the Apocrypha", () => {
		p.set_options({
			versification_system: "vulgate",
			include_apocrypha: true
		});
		assert.equal(p.options.versification_system, "vulgate");
		assert.equal(p.translations.systems["current"].chapters.Ps[118], 7);
		assert.equal(p.parse("Ps 118:176").osis(), "Ps.118.176");
		assert.equal(p.parse("Ps 119:176").osis(), "");
		assert.equal(p.parse("Ps 151:1").osis(), "Ps.151.1");
		p.set_options({
			versification_system: "default"
		});
		assert.equal(p.options.versification_system, "default");
		assert.equal(p.translations.systems["current"].chapters.Ps[118], 176);
		assert.equal(p.parse("Ps 118:176").osis(), "");
		assert.equal(p.parse("Ps 119:176").osis(), "Ps.119.176");
		assert.equal(p.parse("Ps 151:1").osis(), "Ps.151.1");
	});
	it("should handle inline alternate versification systems", () => {
		assert.deepEqual(p.parse("Matt 15 ESV, Matt 15 NIV, Matt 15").osis_and_translations(), [["Matt.15", "ESV"], ["Matt.15", "NIV"], ["Matt.15", ""]]);
		assert.deepEqual(p.parse("Third John 15 ESV, Third John 15 NIV, Third John 15").osis_and_translations(), [["3John.1.15", "ESV"], ["3John.1.15", ""]]);
		assert.deepEqual(p.parse("Third John 15 ESV, NIV, KJV").osis_and_translations(), [["3John.1.15", "ESV,NIV,KJV"]]);
		assert.deepEqual(p.parse("Third John 15 NIV, KJV, ESV, ").osis_and_translations(), [["3John.1.15", "NIV,KJV,ESV"]]);
		assert.deepEqual(p.parse("Third John 15 NIV, ESV, KJV").osis_and_translations(), [["3John.1.15", "NIV,ESV,KJV"]]);
	});
	it("should create (promote) start books based on the default translation when a translation doesn't explicitly define them", () => {
		assert.deepEqual(p.parse("Num 14-Deut 6 KJV").osis_and_translations(), [["Num.14-Deut.6", "KJV"]]);
		p.set_options({
			versification_system: "kjv"
		});
		assert.deepEqual(p.parse("Joshua 14:2-Judges 6 CEB").osis_and_translations(), [["Josh.14.2-Judg.6.40", "CEB"]]);
	});
	it("should reset versification systems properly when switching among several systems", () => {
		assert.equal(p.parse("Ps 118:176").osis(), "");
		assert.equal(p.parse("Ps 119:176").osis(), "Ps.119.176");
		assert.equal(p.parse("3 John 15").osis(), "3John.1.15");
		p.set_options({
			versification_system: "vulgate"
		});
		assert.equal(p.parse("Ps 118:176").osis(), "Ps.118.176");
		assert.equal(p.parse("Ps 119:176").osis(), "");
		assert.equal(p.parse("3 John 15").osis(), "3John.1.15");
		p.set_options({
			versification_system: "kjv"
		});
		assert.equal(p.parse("Ps 118:176").osis(), "");
		assert.equal(p.parse("Ps 119:176").osis(), "Ps.119.176");
		assert.equal(p.parse("3 John 15").osis(), "");
	});
	it("should allow adding a new versification system manually (but don't actually do it this way)", () => {
		p.translations.systems.new_system = {
			order: {
				Ps: 1,
				Matt: 2
			},
			chapters: {
				Ps: [3, 4, 5],
				Matt: [6, 7, 8]
			}
		};
		p.set_options({
			versification_system: "new_system"
		});
		assert.equal(p.options.versification_system, "new_system");
		assert.equal(p.parse("Psalm 1:3").osis(), "Ps.1.3");
		assert.equal(p.parse("Ps 1:4").osis(), "");
		assert.equal(p.parse("Ps 2ff").osis(), "Ps.2-Ps.3");
		assert.equal(p.parse("Proverbs 2:3").osis(), "");
		assert.equal(p.parse("Ps 3-Proverbs 2:3").osis(), "Ps.3");
		assert.equal(p.parse("Ps 3\u2014Matt 2:7").osis(), "Ps.3-Matt.2");
		assert.equal(p.parse("Ps 3-Matt 2:8").osis(), "Ps.3-Matt.2");
		assert.equal(p.parse("Ps 3-Matt 4").osis(), "Ps.3-Matt.3");
	});
	it("should handle two translations in a row", () => {
		assert.deepEqual(p.parse("Matt 1,4 ESV 2-3 NIV").osis_and_indices(), [
			{
				osis: "Matt.1,Matt.4",
				translations: ["ESV"],
				indices: [0, 12]
			}, {
				osis: "Matt.2-Matt.3",
				translations: ["NIV"],
				indices: [13, 20]
			}
		]);
		assert.deepEqual(p.parse("3 Jn 15 ESV 15 NIV").osis_and_indices(), [
			{
				osis: "3John.1.15",
				translations: ["ESV"],
				indices: [0, 11]
			}
		]);
		assert.deepEqual(p.parse("3 Jn 15 NIV 15 ESV").osis_and_indices(), [
			{
				osis: "3John.1.15",
				translations: ["ESV"],
				indices: [12, 18]
			}
		]);
	});
	it("should delete the previously added new versification system when creating a new object", () => {
		p.set_options({
			versification_system: "new_system"
		});
		assert.equal(p.translations.systems.new_system, undefined);
	});
	it("should handle control characters", () => {
		assert.equal(p.matcher.replace_control_characters(" hi ").length, 4);
		const test_string = " \x1ehi\x1e \r\n \x1f0\x1f\n\r\u00a0\x00\u001e\u2014\xa0\x1f\x1f";
		const match_string = "  hi  \r\n  0 \n\r\u00a0\x00 \u2014\xa0  ";
		const replaced_string = p.matcher.replace_control_characters(test_string);
		assert.deepEqual(replaced_string.length, test_string.length);
		assert.deepEqual(escape(replaced_string), escape(match_string));
	});
	it("should handle non-Latin digits when asked", () => {
		assert.equal(p.parse("2 Peter \u0662:\u0663-\u0664").osis(), "");
		p.set_options({
			non_latin_digits_strategy: "replace"
		});
		assert.equal(p.parse("2 Peter \u0662:\u0663-\u0664").osis(), "2Pet.2.3-2Pet.2.4");
	});
	it("should replace non-Latin digits in both arguments of parse_with_context", () => {
		assert.equal(p.parse_with_context("verse ١٦", "John 3").osis(), "");
		p.set_options({ non_latin_digits_strategy: "replace" });
		assert.deepEqual(p.parse_with_context("verse ١٦", "John ٣").osis_and_indices(), [
			{ osis: "John.3.16", translations: [""], indices: [0, 8] }
		]);
		assert.equal(p.parse_with_context("John ٣:١٦", "Gen 1").osis(), "John.3.16");
	});
	it("should replace Tamil zero in chapters and verses", () => {
		p.set_options({ non_latin_digits_strategy: "replace" });
		assert.equal(p.parse("John ௧௦:௧௦").osis(), "John.10.10");
	});
	it("should match basic books", () => {
		const [s, books] = p.matcher.match_books("Jeremiah, Genesisjer (NIV)");
		assert.equal(books.length, 2);
		assert.deepEqual(books[0], {
			value: "Jeremiah",
			parsed: ["Jer"],
			type: "book",
			start_index: 0
		});
		assert.deepEqual(books[1], {
			value: "NIV",
			parsed: "niv",
			type: "translation",
			start_index: 22
		});
		assert.equal(s, "\x1f0\x1f, Genesisjer (\x1e1\x1e)");
	});
	it("should match passage sequences", () => {
		const sequences = [["\x1f0\x1f", "R"], ["\x1f0\x1f 1:2, 3:4; see also 5:6-7 and compare cf. 8.9ff (\x1e1\x1e)", "R"], ["see \x1f0\x1f", "seeR"], ["see \"\x1f999\x1f\" ", "see R"], ["\x1f0\x1f and me.", "Rme."], ["my\x1f0\x1f and .", "my\x1f0\x1f and ."], [" \x1f0\x1f and . then \x1f1\x1f 2-3ff for\x1f1\x1f 3", "RthenRfor\x1f1\x1f 3"], ["1\x1f0\x1f2", "1\x1f0\x1f2"], ["\x1f0\x1f2\x1f1\x1f3", "R"], ["\x1f\x1f \x1fa\x1f 2", "\x1f\x1f \x1fa\x1f 2"]];
		for (let [s, post] of sequences) {
			s = s.replace(p.regexps.escaped_passage, () => "R");
			assert.deepEqual(s, post);
		}
	});
	it("should handle consecutive checking", () => {
		p.reset();
		assert.ok(p.is_verse_consecutive({
			b: "Gen",
			c: 1,
			v: 1
		}, {
			b: "Gen",
			c: 1,
			v: 2
		}, "default"));
		assert.ok(!p.is_verse_consecutive({
			b: "Gen",
			c: 1,
			v: 2
		}, {
			b: "Gen",
			c: 1,
			v: 1
		}, "default"));
		assert.ok(!p.is_verse_consecutive({
			b: "Gen",
			c: 1,
			v: 1
		}, {
			b: "Gen",
			c: 1,
			v: 3
		}, "default"));
		assert.ok(p.is_verse_consecutive({
			b: "Gen",
			c: 1,
			v: 31
		}, {
			b: "Gen",
			c: 2,
			v: 1
		}, "default"));
		assert.ok(!p.is_verse_consecutive({
			b: "Gen",
			c: 1,
			v: 30
		}, {
			b: "Gen",
			c: 1,
			v: 2
		}, "default"));
		assert.ok(!p.is_verse_consecutive({
			b: "Gen",
			c: 1,
			v: 31
		}, {
			b: "Gen",
			c: 1,
			v: 2
		}, "default"));
		assert.ok(!p.is_verse_consecutive({
			b: "Gen",
			c: 1,
			v: 31
		}, {
			b: "Gen",
			c: 2,
			v: 2
		}, "default"));
		assert.ok(p.is_verse_consecutive({
			b: "Gen",
			c: 50,
			v: 26
		}, {
			b: "Exod",
			c: 1,
			v: 1
		}, "default"));
		assert.ok(!p.is_verse_consecutive({
			b: "Gen",
			c: 50,
			v: 25
		}, {
			b: "Exod",
			c: 1,
			v: 1
		}, "default"));
		assert.ok(!p.is_verse_consecutive({
			b: "Gen",
			c: 50,
			v: 26
		}, {
			b: "Exod",
			c: 1,
			v: 2
		}, "default"));
	});

	it("should identify being followed by a book", () => {
		p.reset();
		assert.ok(p.starts_with_book({
			type: "bc"
		}));
		assert.ok(!p.starts_with_book({
			type: "cv"
		}));
		assert.ok(p.starts_with_book({
			type: "range",
			start: {
				type: "bcv"
			}
		}));
		assert.ok(!p.starts_with_book({
			type: "range",
			start: {
				type: "integer"
			}
		}));
	});
	it("should turn on/off the Apocrypha using `include_apocrypha`", () => {
		p.reset();
		p.include_apocrypha(true);
		assert.equal(p.translations.systems["current"].chapters["Ps"][150], 7);
		assert.equal(p.translations.systems["current"].order["Tob"], 67);
		assert.equal(p.options.testaments, "ona");
		p.include_apocrypha(false);
		assert.equal(p.translations.systems["current"].chapters["Ps"][150], undefined);
		assert.equal(p.options.testaments, "on");
	});
	it("should turn on/off the Apocrypha using `testaments`", () => {
		p.reset();
		p.set_options({testaments: "ona"});
		assert.equal(p.translations.systems["current"].chapters["Ps"][150], 7);
		assert.equal(p.translations.systems["current"].order["Tob"], 67);
		assert.equal(p.options.testaments, "ona");
		p.set_options({testaments: "oa"});
		assert.equal(p.translations.systems["current"].chapters["Ps"][150], 7);
		assert.equal(p.translations.systems["current"].order["Tob"], 67);
		assert.equal(p.options.testaments, "oa");
		p.set_options({testaments: "a"});
		assert.equal(p.translations.systems["current"].chapters["Ps"][150], 7);
		assert.equal(p.translations.systems["current"].order["Tob"], 67);
		assert.equal(p.options.testaments, "a");
		p.set_options({testaments: "o"});
		assert.equal(p.translations.systems["current"].chapters["Ps"][150], undefined);
		assert.equal(p.options.testaments, "o");
	});
	it("should handle case-sensitivity", () => {
		p.reset();
		const test_string = "heb 12, ex 3, i macc2";
		assert.equal(p.parse(test_string).osis(), "Heb.12,Exod.3");
		p.set_options({
			case_sensitive: "unknown"
		});
		assert.equal(p.parse(test_string).osis(), "Heb.12,Exod.3");
		p.set_options({
			case_sensitive: "books"
		});
		assert.equal(p.parse(test_string).osis(), "");
		p.set_options({
			case_sensitive: "books"
		});
		assert.equal(p.parse(test_string).osis(), "");
		p.set_options({
			include_apocrypha: true
		});
		assert.equal(p.parse(test_string).osis(), "");
		p.set_options({
			case_sensitive: "none"
		});
		assert.equal(p.parse(test_string).osis(), "Heb.12,Exod.3,1Macc.2");
	});
	it("should replace ends correctly with `captive_end_digits_strategy` = `delete`", () => {
		const match = { index: 0 };
		const tests = [
			["\x1f0\x1f 3b", "\x1f0\x1f 3b"],
			["\x1f0\x1f 4b.", "\x1f0\x1f 4b"],
			["\x1f0\x1f 5chapter", "\x1f0\x1f"],
			["\x1f0\x1f 6ff. ", "\x1f0\x1f 6ff."],
			["\x1f0\x1f go", "\x1f0\x1f"],
			["\x1f0\x1f 7.", "\x1f0\x1f 7"],
			["\x1f0\x1f 8 ", "\x1f0\x1f 8"],
			["(\x1e0\x1e)", "(\x1e0\x1e)"],
			["[\x1e0\x1e]", "[\x1e0\x1e]"],
		];
		for (const [input, output] of tests) {
			assert.deepEqual(p.matcher.clean_end_match(input + "w", match, input), output);
		}
	});
	it("should replace ends correctly with `captive_end_digits_strategy` = `include`", () => {
		p.set_options({captive_end_digits_strategy: "include"});
		const match = { index: 0 };
		const tests = [
			["\x1f0\x1f 3b", "\x1f0\x1f 3b"],
			["\x1f0\x1f 4b.", "\x1f0\x1f 4b"],
			["\x1f0\x1f 5chapter", "\x1f0\x1f 5"],
			["\x1f0\x1f 6ff. ", "\x1f0\x1f 6ff."],
			["\x1f0\x1f go", "\x1f0\x1f"],
			["\x1f0\x1f 7.", "\x1f0\x1f 7"],
			["\x1f0\x1f 8 ", "\x1f0\x1f 8"],
			["(\x1e0\x1e)", "(\x1e0\x1e)"],
			["[\x1e0\x1e]", "[\x1e0\x1e]"],
		];
		for (const [input, output] of tests) {
			assert.deepEqual(p.matcher.clean_end_match(input, match, input), output);
		}
		p.set_options({captive_end_digits_strategy: "delete"});
	});
	it("should pluck null passages", () => {
		p.parse("Jonah 2");
		assert.equal(p.passage.pluck("none", []), null);
		assert.equal(p.passage.pluck("none", [
			{
				type: "b"
			}
		]), null);
	});
	it("should handle `pluck_last_recursively` with various input", () => {
		p.parse("Jonah 3");
		assert.equal(p.passage.pluck_last_recursively("integer", []), null);
		assert.equal(p.passage.pluck_last_recursively("integer", [null]), null);
		assert.throws(() => {
			return p.passage.pluck_last_recursively("integer", [
				{
					type: "b"
				}
			]);
		});
		assert.throws(() => {
			return p.passage.pluck_last_recursively("integer", null);
		});
	});
});

describe("Administrative behavior", () => {
	let p = {};
	beforeEach(() => {
		p = new bcv_parser(lang);
	});
	it("should handle `translation_info` given known inputs", () => {
		const niv = p.translation_info("niv");
		assert.equal(niv.order["1Esd"], 82);
		assert.equal(niv.books[65], "Rev");
		assert.equal(niv.books.length, 84);
		assert.equal(niv.chapters["3John"][0], 14);
		assert.equal(p.options.versification_system, "default");
		assert.equal(niv.alias, "kjv");
		const esv = p.translation_info("esv");
		assert.equal(esv.order["1Esd"], 82);
		assert.equal(esv.books[65], "Rev");
		assert.equal(esv.books.length, 84);
		assert.equal(esv.chapters["3John"][0], 15);
		assert.equal(p.options.versification_system, "default");
		assert.equal(esv.alias, "default");
		const nab = p.translation_info("nabre");
		assert.equal(nab.order["1Esd"], 18);
		assert.equal(nab.books[65], "Gal");
		assert.equal(nab.books.length, 84);
		assert.equal(nab.chapters["3John"][0], 15);
		assert.equal(p.options.versification_system, "default");
		assert.equal(nab.alias, "nab");
		nab.order["Gen"] = 15;
		assert.equal(p.translations.systems.current.order["Gen"], 1);
	});
	it("should handle `translation_info` given unknown inputs", () => {
		p.set_options({
			versification_system: "nab"
		});
		const array_response = p.translation_info([]);
		const null_response = p.translation_info(null);
		assert.equal(array_response.chapters["3John"][0], 15);
		assert.equal(null_response.chapters["3John"][0], 15);
	});
	it("should tell what languages the regexps are using", () => {
		// The language modules from the Languages repo identify themselves by ISO 639-3 code, regardless of this repo's legacy filename prefix ("en").
		assert.deepEqual(p.regexps.languages, ["eng"]);
	});
});
