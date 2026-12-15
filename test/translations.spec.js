import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { bcv_parser } from "../esm/bcv_parser.js";
import * as lang from "../esm/lang/en.js";

describe("Setting translations", () => {
	let p = {};
	beforeEach(() => {
		p = new bcv_parser(lang);
	});
	it("should use the Vulgate system for the English LXX alias", () => {
		assert.deepEqual(p.parse("Ps 9:30 LXX").osis_and_translations(), [["Ps.9.30", "LXX"]]);
		assert.equal(p.parse("Ps 9:30").osis(), "");
	});
	it("should set and then revert a translation", () => {
		assert.deepEqual(p.parse("3 John 15").osis_and_translations(), [["3John.1.15", ""]]);
		assert.deepEqual(p.parse("3 John 15 ESV, NIV").osis_and_translations(), [["3John.1.15", "ESV,NIV"]]);
		assert.deepEqual(p.parse("3 John 15 NIV, 3 John 15").osis_and_translations(), [["3John.1.15", ""]]);
		assert.deepEqual(p.parse("3 John 15 NIV").osis_and_translations(), []);
		assert.deepEqual(p.parse("3 John 15").osis_and_translations(), [["3John.1.15", ""]]);
		assert.equal(p.translations.current_system, "default");
	});
	it("should set and then revert a translation when setting a translation", () => {
		p.set_options({ versification_system: "kjv" });
		assert.deepEqual(p.parse("3 John 15").osis_and_translations(), []);
		assert.deepEqual(p.parse("3 John 15 ESV, NIV").osis_and_translations(), [["3John.1.15", "ESV,NIV"]]);
		assert.deepEqual(p.parse("3 John 15 ESV, 3 John 14, 3 John 15").osis_and_translations(), [["3John.1.15", "ESV"], ["3John.1.14", ""]]);
		assert.deepEqual(p.parse("3 John 15 ESV").osis_and_translations(), [["3John.1.15", "ESV"]]);
		assert.deepEqual(p.parse("3 John 15").osis_and_translations(), []);
		assert.equal(p.translations.current_system, "kjv");
	});
});

describe("Adding new translations (manually)", () => {
	let p = {};
	beforeEach(() => {
		p = new bcv_parser(lang);
		p.set_options({
			book_alone_strategy: "full"
		});
		p.regexps.translations = [/\b(?:niv|comp|notrans|noalias)\b/gi];
		p.translations.aliases.comp = {
			osis: "COMP",
			system: "comp"
		};
		p.translations.aliases.notrans = {
			system: "no_translation_alias"
		};
		p.translations.systems.comp = {
			order: {
				"Matt": 1,
				"Gen": 2
			}
		};
		p.translations.systems.comp.chapters = {
			"Matt": p.translations.systems["default"].chapters.Matt,
			"Gen": p.translations.systems["default"].chapters.Gen
		};
	});
	it("should handle a nonexistent book", () => {
		assert.deepEqual(p.parse("Psalm 23 COMP").osis_and_translations(), []);
		assert.deepEqual(p.parse("Psalms NIV").osis_and_translations(), [["Ps", "NIV"]]);
		assert.deepEqual(p.parse("Psalms COMP").osis_and_translations(), []);
	});
	it("should handle reparsing when given a new translation", () => {
		assert.deepEqual(p.parse("Matt 2-Gen3 NIV").osis_and_translations(), [["Matt.2,Gen.3", "NIV"]]);
		assert.deepEqual(p.parse("Matt 2-Gen3 COMP").osis_and_translations(), [["Matt.2-Gen.3", "COMP"]]);
		assert.deepEqual(p.parse("Exodus 3, Matt 5 COMP").osis_and_translations(), [["Matt.5", "COMP"]]);
		assert.deepEqual(p.parse("Exodus 3-Matt 5 COMP").osis_and_translations(), [["Matt.5", "COMP"]]);
		assert.deepEqual(p.parse("Exodus 3-Matt 5 NOTRANS").osis_and_translations(), [["Exod.3-Matt.5", "NOTRANS"]]);
		assert.deepEqual(p.parse("Exodus 3-Matt 5 NOALIAS").osis_and_translations(), [["Exod.3-Matt.5", "NOALIAS"]]);
	});
});

describe("Adding new translations (programmatically)", () => {
	let p = {};
	const all_books = ["Gen", "Exod", "Lev", "Num", "Deut", "Josh", "Judg", "Ruth", "1Sam", "2Sam", "1Kgs", "2Kgs", "1Chr", "2Chr", "Ezra", "Neh", "Esth", "Job", "Ps", "Prov", "Eccl", "Song", "Isa", "Jer", "Lam", "Ezek", "Dan", "Hos", "Joel", "Amos", "Obad", "Jonah", "Mic", "Nah", "Hab", "Zeph", "Hag", "Zech", "Mal", "Matt", "Mark", "Luke", "John", "Acts", "Rom", "1Cor", "2Cor", "Gal", "Eph", "Phil", "Col", "1Thess", "2Thess", "1Tim", "2Tim", "Titus", "Phlm", "Heb", "Jas", "1Pet", "2Pet", "1John", "2John", "3John", "Jude", "Rev", "Tob", "Jdt", "GkEsth", "Wis", "Sir", "Bar", "PrAzar", "Sus", "Bel", "SgThree", "EpJer", "1Macc", "2Macc", "3Macc", "4Macc", "1Esd", "2Esd", "PrMan"];
	beforeEach(() => {
		p = new bcv_parser(lang);
	});
	it("should throw when given an invalid argument", () => {
		assert.throws(() => p.add_translations(), add_translations_throw_matcher);
		assert.throws(() => p.add_translations(""), add_translations_throw_matcher);
		assert.throws(() => p.add_translations({translations:[]}), add_translations_throw_matcher);
		// Missing `text` property.
		assert.throws(() => p.add_translations({translations:[{translation:"r", system: "r"}]}), add_translations_throw_matcher);
		// "r" doesn't exist as a versification system.
		assert.throws(() => p.add_translations({translations:[{text:"r", system: "r"}]}), add_translations_throw_matcher);
	});
	it("should throw when given invalid versification data", () => {
		// Don't need to check that it's null; that's handled earlier.
		assert.throws(() => p.translations_manager.add_system("ala", {}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.add_system("alb", {system: 1}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.add_system("alc", {system: "alias"}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.add_system("ald", {books: ""}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.add_system("ale", {books: []}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.add_system("alf", {chapters: ["a"]}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.add_system("alg", {chapters: {}}), add_translations_throw_matcher);
	});
	it("should throw when trying to redefine built-in systems", () => {
		assert.throws(() => p.translations_manager.add_system("default", {books: ["Rev"]}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.add_system("current", {books: ["Rev"]}), add_translations_throw_matcher);
	});
	it("should handle valid versification system data", () => {
		assert.doesNotThrow(() => p.translations_manager.add_system("1", {books: ["Gen"]}));
		// Make sure a duplicate alias isn't created.
		assert.doesNotThrow(() => p.translations_manager.add_system("1", {chapters: {"Gen": [1]}}));
		assert.doesNotThrow(() => p.translations_manager.add_system("2", {chapters: {"Gen": [1]}}));
	});
	it("should throw when given invalid normalized translation data", () => {
		assert.throws(() => p.translations_manager.normalize_sent_translation_data({}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.normalize_sent_translation_data({text: null}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.normalize_sent_translation_data({text: ""}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.normalize_sent_translation_data({text: "123"}), add_translations_throw_matcher);
	});
	it("should handle valid normalized translation data", () =>{
		assert.deepEqual(p.translations_manager.normalize_sent_translation_data({text: "KJV"}), {osis: "KJV", system: "default"});
		assert.deepEqual(p.translations_manager.normalize_sent_translation_data({text: "RVR-1960", osis: "RVR60", system: "rvr60"}), {osis: "RVR60", system: "rvr60"});
		assert.deepEqual(p.translations_manager.normalize_sent_translation_data({text: "ESV", osis: "", system: ""}), {osis: "ESV", system: "default"});
	});
	it("should throw when given invalid versification.books", () => {
		assert.doesNotThrow(() => p.translations_manager.make_system_books([])); // handled earlier in the logic.
		assert.throws(() => p.translations_manager.make_system_books([null]), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.make_system_books(["unknown book"]), add_translations_throw_matcher);
		assert.doesNotThrow(() => p.translations_manager.make_system_books(["Gen"]));
		assert.throws(() => p.translations_manager.make_system_books(["Gen", "Gen"]), add_translations_throw_matcher);
	});
	it("should fill in versification.books", () => {
		assert.equal(p.translations_manager.make_system_books(["Matt"])["Exod"], 3);
		assert.equal(Object.keys(p.translations_manager.make_system_books(["Obad", "Phlm"])).length, 84);
		assert.equal(p.translations_manager.make_system_books(all_books)["PrMan"], 84);
	});
	it("should throw when given invalid versification.chapters", () => {
		assert.throws(() => p.translations_manager.validate_system_chapters({"unknown": [1]}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.validate_system_chapters({"Lev": []}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.validate_system_chapters({"Ps": [0]}), add_translations_throw_matcher);
		assert.throws(() => p.translations_manager.validate_system_chapters({"Ps": [201]}), add_translations_throw_matcher);
	});
	it("should handle valid versification.chapters", () => {
		assert.doesNotThrow(() => p.translations_manager.validate_system_chapters({"Lev": [1]}));
		assert.doesNotThrow(() => p.translations_manager.validate_system_chapters({"Matt": [5, 6], "Mark": [1, 2, 3]}));
	});
	it("should add a new translation system", () => {
		p.add_translations({translations: [{"text": "D", system: "G"}], systems: { G: {books: ["Lam"]}}});
		assert.equal(p.translations.systems["G"].order["Lam"], 1);
		// Duplicate versification. Don't redefine the system; accept the earlier one.
		p.add_translations({translations: [{"text": "M", system: "G", versification: {books: ["Jer", "Lam"]}}]});
		assert.equal(p.translations.systems["G"].order["Lam"], 1);
		// Duplicate translation `D`.
		p.add_translations({translations: [
			{"text": "D", system: "G"},
			{"text": "F", system: "E"}
		],
		systems: {
			E: {chapters: {"Lam":[8, 3]}},
			G: {books: ["Jer", "Lam"]}
		}
		});
		assert.equal(p.translations.systems["G"].order["Lam"], 1);
		assert.equal(p.translations.systems["E"].chapters["Lam"].length, 2);
		assert.equal(p.translations.systems["E"].order, undefined);
	});
	it("shouldn't add unused systems", () => {
		p.add_translations({
			translations: [
				{"text": "F"}
			],
			systems: {
				E: { chapters: {"Lam":[8, 3]} }
			}
		});
		assert.deepEqual(p.parse("Micah 2 F").osis_and_translations(), [["Mic.2", "F"]]);
		assert.equal(p.translations.systems["F"], undefined);
	});
	it("shouldn't add systems without translations", () => {
		assert.throws(() =>
			p.add_translations({
				systems: {
					F: { chapters: {"Lam":[8, 3]} }
				}
			}), add_translations_throw_matcher);
		assert.deepEqual(p.parse("Micah 2 F").osis_and_translations(), [["Mic.2-Mic.7", ""]]);
		assert.equal(p.translations.systems["F"], undefined);
	});
	it("should handle out-of-order additions", () => {
		//p.set_options({warn_level: "warn"});

		// The `E` doesn't throw because the second one defines it.
		p.add_translations({
			translations: [
				{"text": "F", system: "default"},
				{"text": "F", system: "E"}
			],
			systems: {
				E: { chapters: {"Lam":[8, 3]} }
			}
		});
		assert.equal(p.translations.aliases["f"].system, "E");
		// Make sure "F" isn't there twice.
		assert.equal(/^\(F\)/.test(p.regexps.translations[0].source), true);

		// Here the `K` throws because it's not defined anywhere.
		assert.throws(() => {
			p.add_translations({
				translations: [
					{"text": "H", system: "N", versification: {chapters: {"Lam":[8, 3]}}},
					{"text": "I", system: "K"}
				]});
		}, add_translations_throw_matcher);

		p.add_translations(
			{translations: [
				{"text": "G", system: "E"},
				{"text": "F", system: "E", versification: {chapters: {"Lam":[8, 3]}}}
			]});
		assert.deepEqual(p.translations.aliases["g"], { osis: "G", system: "E" });
		assert.deepEqual(p.translations.aliases["f"], { osis: "F", system: "E" });
		// Also no `F`.
		assert.equal(/^\(G\)/.test(p.regexps.translations[0].source), true);
		assert.equal(p.regexps.translations.length, 3);
		// Overwrite G with known system "default"
		p.add_translations({
			translations: [
				{"text": "g", system: "default"}
			]});
		// Unknown versification system K.
		assert.throws(() => {
			p.add_translations({
				translations: [
					{"text": "M", system: "K"}
				]});
		}, add_translations_throw_matcher);
	});
	it("shouldn't let you set the system to `current`", () => {
		assert.throws(() => p.add_translations({
			translations: [
				{"text": "R", system: "current"}
			]
		}), add_translations_throw_matcher);
	});
	it("should find the added translations", () => {
		assert.deepEqual(p.parse("Luke 2 (RVR60)").osis_and_translations(), [["Luke.2", ""]]);
		p.add_translations({
			translations: [
				{
					text: "RVR60",
					system: "kjv"
				},
				{
					text: "New International Version",
					osis: "NIV",
					system: "kjv"
				}
			]
		});
		assert.deepEqual(p.parse("Luke 2 (RVR60)").osis_and_translations(), [["Luke.2", "RVR60"]]);
		assert.deepEqual(p.parse("Luke 2 (ESV, RVR60)").osis_and_translations(), [["Luke.2", "ESV,RVR60"]]);
		assert.deepEqual(p.parse("Luke 2 (New International Version)").osis_and_translations(), [["Luke.2", "NIV"]]);
		assert.deepEqual(p.parse("Luke 2 (New International Version, RVR60)").osis_and_translations(), [["Luke.2", "NIV,RVR60"]]);
		// Doesn't exist in `kjv` versification.
		assert.deepEqual(p.parse("3 John 1:15 (RVR60)").osis_and_translations(), []);
		// Arguably, these three should only be ESV. But the idea is that if it's a valid verse in one, it should be in the other, as well.
		assert.deepEqual(p.parse("3 John 1:15 (RVR60, ESV)").osis_and_translations(), [["3John.1.15", "RVR60,ESV"]]);
		assert.deepEqual(p.parse("3 John 1:15 (KJV, ESV)").osis_and_translations(), [["3John.1.15", "KJV,ESV"]]);
		assert.deepEqual(p.parse("3 John 1:15 (ESV and RVR60)").osis_and_translations(), [["3John.1.15", "ESV,RVR60"]]);
		assert.throws(() => p.add_translations({translations: [{text:"RVR1960", system:"rvr60"}]}), add_translations_throw_matcher);
		p.add_translations({
			translations: [
				{
					text: "RVR1960",
					system: "rvr1960"
				}
			],
			systems: {
				rvr1960: { chapters: { Exod: [5, 6] }}
			}
		});
		assert.deepEqual(p.parse("Exodus 1:5 (RVR1960)").osis_and_translations(), [["Exod.1.5", "RVR1960"]]);
		// These fail because the definition doesn't include these verses or chapters.
		assert.deepEqual(p.parse("Exodus 1:6 (RVR1960)").osis_and_translations(), []);
		assert.deepEqual(p.parse("Exodus 3 (RVR1960)").osis_and_translations(), []);
	});
	it("should handle potentially problematic translation strings", () => {
		p.add_translations({
			translations: [
				{ text: "FF" },
				{ text: "John" },
				{ text: "RVR60" },
				{ text: "RVR" }, // subsets
				{ text: "R60" },
				{ text: "1ST", osis: "" },
				{ text: "NIV (1984)", osis: "NIV1984" }
			]
		});
		assert.deepEqual(p.parse("Lam 1:3 (FF)").osis_and_translations(), [["Lam.1.3", "FF"]]);
		assert.deepEqual(p.parse("Lam 1:3 FF").osis_and_translations(), [["Lam.1.3", "FF"]]);
		assert.deepEqual(p.parse("Lam 1:3ff").osis_and_translations(), [["Lam.1.3", "FF"]]);
		assert.deepEqual(p.parse("Lam 1:3rvr60").osis_and_translations(), [["Lam.1.3", "RVR60"]]);
		assert.deepEqual(p.parse("Lam 1:3rvr").osis_and_translations(), [["Lam.1.3", "RVR"]]);
		assert.deepEqual(p.parse("Lam 1:3r60").osis_and_translations(), [["Lam.1.3", "R60"]]);
		// Books take precedence over translations.
		assert.deepEqual(p.parse("John 1:3John").osis_and_translations(), [["John.1.3", ""]]);
		assert.deepEqual(p.parse("John 1:3 (John)").osis_and_translations(), [["John.1.3", ""]]);
		assert.deepEqual(p.parse("John 1:3 (1ST)").osis_and_translations(), [["John.1.3", "1ST"]]);
		// Translations take precedence over chapter/verse numbers.
		assert.deepEqual(p.parse("John 1:11ST").osis_and_translations(), [["John.1.1", "1ST"]]);
		assert.deepEqual(p.parse("John 1:11 NIV (1984)").osis_and_translations(), [["John.1.11", "NIV1984"]]);
	});
	it ("should handle `insert_at`", () => {
		p.add_translations({ insert_at: "start", translations: [{text: "ATSTART"}] });
		assert.equal(/ATSTART/.test(p.regexps.translations[0].source), true);
		p.add_translations({ insert_at: "end", translations: [{text: "ATEND"}] });
		assert.equal(/ATEND/.test(p.regexps.translations[p.regexps.translations.length - 1].source), true);
		// Default to start if unknown.
		p.add_translations({ insert_at: "somewhere", translations: [{text: "SOMEWHERE"}] });
		assert.equal(/SOMEWHERE/.test(p.regexps.translations[0].source), true);
	});
	it("should keep Unicode boundaries on custom translations when case sensitivity changes", () => {
		p.add_translations({ translations: [{ text: "NIV1984", system: "kjv" }] });
		for (const case_sensitive of ["none", "translations", "books", "books,translations", "none"]) {
			p.set_options({ case_sensitive });
			for (const suffix of ["0", "a", "語", "١"]) {
				assert.deepEqual(p.parse("Mark 1 NIV1984" + suffix).osis_and_indices(), [
					{ osis: "Mark.1", translations: [""], indices: [0, 6] }
				]);
			}
			assert.deepEqual(p.parse("Mark 1 (NIV1984)").osis_and_translations(), [["Mark.1", "NIV1984"]]);
			const expected = case_sensitive.includes("translations") ? "" : "NIV1984";
			assert.deepEqual(p.parse("Mark 1 niv1984").osis_and_translations(), [["Mark.1", expected]]);
		}
	});
	it("should honor a Unicode pre_regexp with a custom post_regexp", () => {
		p.add_translations({
			translations: [{ text: "XYZ" }],
			pre_regexp: /(?<=\p{N})/u,
			post_regexp: /(?=!)/
		});
		assert.deepEqual(p.parse("Mark 1XYZ!").osis_and_translations(), [["Mark.1", "XYZ"]]);
		assert.deepEqual(p.parse("Mark 1 XYZ!").osis_and_translations(), [["Mark.1", ""]]);
	});
	it("should handle pre and post regexps", () => {
		assert.deepEqual(p.parse("Matt2AMZ3").osis_and_translations(), [["Matt.2", ""]]);
		p.add_translations({
			translations: [
				{text: "AMZ"}
			],
			pre_regexp: /(?<=2)/,
			post_regexp: /(?=3)/
		});
		assert.deepEqual(p.parse("Matt2AMZ3").osis_and_translations(), [["Matt.2", "AMZ"]]);
		assert.deepEqual(p.parse("Matt1AMZ3").osis_and_translations(), [["Matt.1", ""]]);
		assert.deepEqual(p.parse("Matt2AMZ").osis_and_translations(), [["Matt.2", ""]]);
	});
});

describe("Translation case-sensitivity", () => {
	let p = {};
	beforeEach(() => {
		p = new bcv_parser(lang);
	});
	it("should handle the default case", () => {
		assert.deepEqual(p.parse("Hosea 6 ESV").osis_and_translations(), [["Hos.6", "ESV"]]);
		assert.deepEqual(p.parse("Hosea 6 esv").osis_and_translations(), [["Hos.6", "ESV"]]);
		assert.deepEqual(p.parse("hosea 6 ESV").osis_and_translations(), [["Hos.6", "ESV"]]);
		assert.deepEqual(p.parse("hosea 6 esv").osis_and_translations(), [["Hos.6", "ESV"]]);
	});
	it("should handle `translations`", () => {
		p.set_options({"case_sensitive": "translations"});
		p.add_translations({ translations: [{text: "T1"}]});
		assert.deepEqual(p.parse("Hosea 6 T1").osis_and_translations(), [["Hos.6", "T1"]]);
		assert.deepEqual(p.parse("Hosea 6 t1").osis_and_translations(), [["Hos.6", ""]]);
		assert.deepEqual(p.parse("Hosea 6 ESV").osis_and_translations(), [["Hos.6", "ESV"]]);
		assert.deepEqual(p.parse("Hosea 6 esv").osis_and_translations(), [["Hos.6", ""]]);
		assert.deepEqual(p.parse("hosea 6 ESV").osis_and_translations(), [["Hos.6", "ESV"]]);
		assert.deepEqual(p.parse("hosea 6 esv").osis_and_translations(), [["Hos.6", ""]]);
	});
	it("should handle `books`", () => {
		p.set_options({"case_sensitive": "books"});
		p.add_translations({ translations: [{text: "T1"}]});
		assert.deepEqual(p.parse("Hosea 6 T1").osis_and_translations(), [["Hos.6", "T1"]]);
		assert.deepEqual(p.parse("Hosea 6 t1").osis_and_translations(), [["Hos.6", "T1"]]);
		assert.deepEqual(p.parse("Hosea 6 ESV").osis_and_translations(), [["Hos.6", "ESV"]]);
		assert.deepEqual(p.parse("Hosea 6 esv").osis_and_translations(), [["Hos.6", "ESV"]]);
		assert.deepEqual(p.parse("hosea 6 ESV").osis_and_translations(), []);
		assert.deepEqual(p.parse("hosea 6 esv").osis_and_translations(), []);
	});
	it("should handle `books,translations`", () => {
		p.set_options({"case_sensitive": "books,translations"});
		p.add_translations({ translations: [{text: "T1"}]});
		assert.deepEqual(p.parse("Hosea 6 T1").osis_and_translations(), [["Hos.6", "T1"]]);
		assert.deepEqual(p.parse("Hosea 6 t1").osis_and_translations(), [["Hos.6", ""]]);
		assert.deepEqual(p.parse("Hosea 6 ESV").osis_and_translations(), [["Hos.6", "ESV"]]);
		assert.deepEqual(p.parse("Hosea 6 esv").osis_and_translations(), [["Hos.6", ""]]);
		assert.deepEqual(p.parse("hosea 6 ESV").osis_and_translations(), []);
		assert.deepEqual(p.parse("hosea 6 esv").osis_and_translations(), []);
		// Should keep the last value.
		p.set_options({"case_sensitive": "unknown"});
		assert.equal(p.options.case_sensitive, "books,translations");
	});
});

function add_translations_throw_matcher(e) {
	if (e.message?.match && e.message.match(/^add_translations: /)) {
		return true;
	}
	return false;
}
