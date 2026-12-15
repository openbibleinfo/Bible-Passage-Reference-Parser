import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bcv_parser } from "../esm/bcv_parser.js";
import * as ascii from "../esm/lang/ascii.js";
import * as full from "../esm/lang/full.js";

for (const [code, lang] of [["ascii", ascii], ["full", full]]) {
	describe("Combined parser " + code, () => {
		const p = new bcv_parser(lang);
		it("accepts mixed languages and preserves English passage words", () => {
			assert.equal(p.parse("Matthew 2, Juan 1").osis(), "Matt.2,John.1");
			assert.equal(p.parse("Juan 3:16ff").osis(), "John.3.16-John.3.36");
			assert.equal(p.parse("Matt 3:4 CHAPS 6").osis(), "Matt.3.4,Matt.6");
			assert.equal(p.parse("prefixJohn 3:16").osis(), "");
			assert.equal(p.parse("J 1:1").osis(), "");
			assert.equal(p.parse("1 K 1:1").osis(), "");
		});

		it("uses the language lookup before compiling book patterns", (t) => {
			const parser = new bcv_parser(lang);
			const scan = t.mock.method(parser.regexps, "book_candidates");
			const lazy = parser.regexps.books.filter(book => book.prefix_group !== undefined);
			assert.ok(lazy.length > 0);
			const compiled = () => lazy.filter(book => !Object.getOwnPropertyDescriptor(book, "regexp").get);
			assert.equal(compiled().length, 0);
			parser.add_books({ books: [{ osis: ["Acts"], regexp: /☀/, insert_at: "end" }] });
			assert.equal(parser.parse("☀ 3:16").osis(), "Acts.3.16");
			assert.deepEqual(scan.mock.calls.map(call => call.arguments), [["☀ 3:16"]]);
			assert.equal(compiled().length, 0);
			assert.equal(parser.parse("Juan 3:16").osis(), "John.3.16");
			assert.ok(compiled().length > 0);
			assert.ok(compiled().length < lazy.length);
		});

		it("keeps matching after filtering and inserting custom books", () => {
			const parser = new bcv_parser(lang);
			assert.equal(parser.parse("ſong 1:1").osis(), "Song.1.1");
			assert.equal(parser.parse("1\t  John 2:3").osis(), "1John.2.3");
			assert.equal(parser.parse("Bel 1:1").osis(), "");
			parser.set_options({ testaments: "ona" });
			assert.equal(parser.parse("Bel 1:1").osis(), "Bel.1.1");
			assert.equal(parser.parse("Jer 11:20").osis(), "Jer.11.20");
			parser.add_books({ books: [{ osis: ["Acts"], regexp: /DemoAlpha/, insert_at: "Gen" }] });
			assert.equal(parser.parse("DemoAlpha 3:16").osis(), "Acts.3.16");
			assert.equal(parser.parse("Jer 11:20").osis(), "Jer.11.20");
			parser.set_options({ case_sensitive: "books" });
			assert.equal(parser.parse("JoHN 3:16").osis(), "");
			assert.equal(parser.parse("John 3:16").osis(), "John.3.16");
			parser.set_options({ case_sensitive: "none", testaments: "on" });
			assert.equal(parser.parse("JoHN 3:16").osis(), "John.3.16");
			assert.equal(parser.parse("Bel 1:1").osis(), "");
		});

		it("resolves ambiguous spellings without dropping the start of a book name", () => {
			for (const [name, book] of [
				["Samuel II", "2Sam"], ["Samueli I", "1Sam"], ["I Sa", "1Sam"], ["Isa", "Isa"],
				["I K", "1Kgs"], ["II K", "2Kgs"], ["Jan", "John"], ["2 Ivanova", "2John"],
				["Druga Solunjanima", "2Thess"], ["Paulus’ 1. Brev til Korintherne", "1Cor"],
				["1 Kaw", "1Kgs"], ["Mikiyaasa", "Mic"], ["Milkkiyaasa", "Mal"]
			]) {
				const text = name + " 1:1";
				assert.deepEqual(p.parse(text).osis_and_indices(), [
					{ osis: book + ".1.1", translations: [""], indices: [0, text.length] }
				], text);
			}
		});
	});
}

describe("Combined parser language coverage", () => {
	it("filters ASCII spellings after expansion, including explicit aliases", () => {
		const p = new bcv_parser(ascii);
		assert.equal(p.parse("Genesis 1:1").osis(), "Gen.1.1");
		assert.equal(p.parse("Génesis 1:1").osis(), "");
		assert.equal(p.parse("歌 1:1").osis(), "");
	});

	it("recognizes localized titles, number markers, translations and context in full", () => {
		const p = new bcv_parser(full);
		p.set_options({ testaments: "ona", non_latin_digits_strategy: "replace" });
		assert.equal(p.parse("I Sa-mu-ên 1:1").osis(), "1Sam.1.1");
		assert.equal(p.parse("《Bel》 1:1").osis(), "Bel.1.1");
		assert.equal(p.parse("歌 1:1").osis(), "Song.1.1");
		assert.equal(p.parse("Послання до Тита 1:1").osis(), "Titus.1.1");
		assert.equal(p.parse("Послання до Филипійців 1:1").osis(), "Phil.1.1");
		assert.equal(p.parse("مزمور ٢٣:١").osis(), "Ps.23.1");
		assert.equal(p.parse("22–23. zsoltár").osis(), "Ps.22-Ps.23");
		assert.equal(p.parse("Juan capítulo 3 versículo 16").osis(), "John.3.16");
		assert.deepEqual(p.parse("Juan 3:16 RVR1960").osis_and_translations(), [["John.3.16", "RVR1960"]]);
		assert.deepEqual(p.parse("시편 23편 1절 KLB").osis_and_translations(), [["Ps.23.1", "KLB"]]);
		assert.equal(p.parse_with_context("23편 2절", "시편 22편").osis(), "Ps.23.2");
	});
});
