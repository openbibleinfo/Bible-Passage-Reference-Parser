import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bcv_parser } from "../esm/bcv_parser.js";
import * as full from "../esm/lang/full.js";
import * as hu from "../esm/lang/hu.js";
import * as ko from "../esm/lang/ko.js";
import * as ja from "../esm/lang/ja.js";
import * as zh from "../esm/lang/zh.js";

function spacingVariants([first, ...rest]) {
	let variants = [first];
	for (const token of rest) {
		variants = variants.flatMap(text => [text + token, text + " " + token]);
	}
	return variants;
}

describe("Postposed chapter and verse markers", () => {
	for (const [name, language, cases] of [
		["Korean", ko, [
			["시편 23편", "Ps.23"],
			["시편 23편 1절", "Ps.23.1"],
			["시편23편1절", "Ps.23.1"],
			["시편 23 편 1 절", "Ps.23.1"],
			["시편 23편 1–3절", "Ps.23.1-Ps.23.3"],
			["시편 23편 1절부터 3절", "Ps.23.1-Ps.23.3"],
			["시편 23편 1절과 3절", "Ps.23.1,Ps.23.3"],
			["시편 22편, 요한복음 3장, 시편 23 편 2절", "Ps.22,John.3,Ps.23.2"],
			["시편 22편 23 편", "Ps.22-Ps.23"],
			["요한복음 3:16 장 4 절 2", "John.3.16,John.4.2"],
			["시편 22편–23편", "Ps.22-Ps.23"],
			["시편 22–23편", "Ps.22-Ps.23"],
			["시편 23편 1절–24편 2절", "Ps.23.1-Ps.24.2"],
			["시편 23편 1절, 요한복음 3장 16절", "Ps.23.1,John.3.16"],
			["요한복음 3장 16절", "John.3.16"],
			["요한복음 장 3 절 16", "John.3.16"],
			["요한복음 3 절 16", "John.3.16"],
			["요한복음 제3장 제16절", "John.3.16"],
			["빌레몬서 6절", "Phlm.1.6"],
			["시편 23:1", "Ps.23.1"]
		]],
		["Japanese", ja, [
			["マタイ 章 3 節 16", "Matt.3.16"],
			["詩篇 23 篇 1 節", "Ps.23.1"],
			["詩編 第23編", "Ps.23"],
			["詩編 22編 23 編", "Ps.22-Ps.23"],
			["マタイ 3:16 章 4 節 2", "Matt.3.16,Matt.4.2"],
			["詩篇 第22–23篇", "Ps.22-Ps.23"],
			["詩篇第23篇第1節", "Ps.23.1"],
			["ヨハネによる福音書3章16節", "John.3.16"],
			["マタイ3章16～17節", "Matt.3.16-Matt.3.17"]
		]],
		["Chinese", zh, [
			["诗篇 23 篇 1 节", "Ps.23.1"],
			// A final spaced 篇 denotes the Psalm title in Chinese.
			["诗篇 22篇 23 篇", "Ps.22.1-Ps.23.1"],
			["Ps 3 篇, 4:2, 5:篇", "Ps.3.1,Ps.4.2,Ps.5.1"],
			["詩篇第23篇和第25篇", "Ps.23,Ps.25"],
			["诗篇第23篇", "Ps.23"],
			["詩篇第22–23篇", "Ps.22-Ps.23"],
			["詩篇23篇1節", "Ps.23.1"],
			["诗篇第23篇第1至3节", "Ps.23.1-Ps.23.3"],
			["约翰福音第3章第16节", "John.3.16"],
			["约翰福音3章16到18节", "John.3.16-John.3.18"],
			["约翰福音3：16", "John.3.16"]
		]]
	]) {
		for (const [label, module] of [[name, language], ["full with " + name, full]]) {
			it(label + " consumes the entire reference", () => {
				const parser = new bcv_parser(module);
				for (const [text, osis] of cases) {
					assert.deepEqual(parser.parse(text).osis_and_indices(), [
						{ osis, indices: [0, text.length], translations: [""] }
					], text);
				}
			});
		}
	}

	// Toggle every gap independently. Some inputs are valid even if parsing stops before the last counter, so check both OSIS and the full span.
	for (const [name, language, book, osis, chapter, verse, psalms, counter, prefix, range] of [
		["Korean", ko, "요한복음", "John", "장", "절", "시편", "편", "제", "부터"],
		["Japanese", ja, "マタイ", "Matt", "章", "節", "詩編", "編", "第", "～"],
		["Chinese", zh, "约翰福音", "John", "章", "节", "诗篇", "篇", "第", "至"]
	]) {
		for (const [label, module] of [[name, language], ["full with " + name, full]]) {
			it(label + " shares a final marker across ranges and lists in supplied context", () => {
				const parser = new bcv_parser(module);
				const context = psalms + "22" + counter;
				for (const [text, expected] of [
					["1–3", "Ps.1-Ps.3"],
					["1–3" + verse, "Ps.22.1-Ps.22.3"],
					[prefix + "1–" + prefix + "3" + verse, "Ps.22.1-Ps.22.3"],
					["1" + verse + "–" + prefix + "3", "Ps.22.1-Ps.22.3"],
					["1, 3" + verse + range + "5" + verse, "Ps.22.1,Ps.22.3-Ps.22.5"],
					["1, 3–5" + verse, "Ps.22.1,Ps.22.3-Ps.22.5"],
					["1–3, 5" + verse, "Ps.22.1-Ps.22.3,Ps.22.5"],
					["1; 3" + verse, "Ps.1,Ps.1.3"],
					["1, " + book + "3" + chapter + "5" + verse, "Ps.1," + osis + ".3.5"]
				]) {
					assert.deepEqual(parser.parse_with_context(text, context).osis_and_indices(), [
						{ osis: expected, indices: [0, text.length], translations: [""] }
					], text);
				}
				const verseContext = context + "1" + verse;
				assert.equal(parser.parse_with_context("23–24" + counter, verseContext).osis(), "Ps.23-Ps.24");
				assert.equal(parser.parse(verseContext + ", " + prefix + "23–" + prefix + "24" + counter).osis(), "Ps.22.1,Ps.23-Ps.24");
			});

			it(label + " preserves ordinal prefixes in individual verse offsets", () => {
				const parser = new bcv_parser(module);
				parser.set_options({ sequence_combination_strategy: "separate" });
				const parts = [book + "3" + chapter + " " + prefix + "1", prefix + "3", prefix + "5" + verse];
				const text = parts.join(", ");
				assert.deepEqual(parser.parse(text).osis_and_indices().map(ref => [ref.osis, text.slice(...ref.indices)]), [
					[osis + ".3.1", parts[0]], [osis + ".3.3", parts[1]], [osis + ".3.5", parts[2]]
				]);
			});

			it(label + " keeps verse parts and following verses at the end of a match", () => {
				const parser = new bcv_parser(module);
				parser.set_options({ osis_compaction_strategy: "bcvp" });
				const start = book + "3" + chapter;
				const following = osis + ".3.1-" + osis + (osis === "Matt" ? ".3.17" : ".3.36");
				for (const [tail, expected] of [
					["1a" + verse + "–3b" + verse, osis + ".3.1!a-" + osis + ".3.3!b"],
					["1a " + verse, osis + ".3.1!a"],
					["1" + verse + " ff", following],
					["1" + verse + "ff.", following]
				]) {
					const text = start + tail;
					assert.deepEqual(parser.parse(text).osis_and_indices(), [
						{ osis: expected, indices: [0, text.length], translations: [""] }
					], text);
				}
			});

			it(label + " distinguishes spaced chapter markers from verse numbers", () => {
				const parser = new bcv_parser(module);
				for (const [tokens, expected] of [
					[[book, prefix, "3", chapter, prefix, "16", verse], `${osis}.3.16`],
					[[book, "3", chapter, "4", chapter], `${osis}.3-${osis}.4`],
					[[book, "3", chapter, "4", chapter, "2", verse], `${osis}.3,${osis}.4.2`],
					[[book, "3", chapter, "16", verse, "–", "4", chapter, "2", verse], `${osis}.3.16-${osis}.4.2`],
					[[psalms, "22", counter, "23", counter, "2", verse], "Ps.22,Ps.23.2"],
					[[psalms, "22", counter, "–", "23", counter, "2", verse], "Ps.22.1-Ps.23.2"]
				]) {
					for (const text of spacingVariants(tokens)) {
						assert.deepEqual(parser.parse(text).osis_and_indices(), [
							{ osis: expected, indices: [0, text.length], translations: [""] }
						], text);
					}
				}
			});
		}
	}

	it("preserves marked ranges with translations", () => {
		const parser = new bcv_parser(ko);
		const text = "제1–제3절 (KLB)";
		assert.deepEqual(parser.parse_with_context(text, "시편 22편").osis_and_indices(), [
			{ osis: "Ps.22.1-Ps.22.3", indices: [0, text.length], translations: ["KLB"] }
		]);
		for (const translation of ["", " (KLB)"]) {
			assert.equal(parser.parse("요한복음 3장 16절 ff" + translation).osis(), "John.3.16-John.3.36");
		}
	});

	it("keeps bare verses in the current chapter before a chapter change", () => {
		const parser = new bcv_parser(ko);
		assert.equal(parser.parse("요한복음 3장 16절, 18, 4장").osis(), "John.3.16,John.3.18,John.4");
	});

	it("switches languages and normalizes full-width digits without shifting offsets", () => {
		const parser = new bcv_parser(full);
		parser.set_options({ non_latin_digits_strategy: "replace" });
		const text = "시편 제22편 제1절, ヨハネによる福音書第３章第１６～１８節, 诗篇第24篇第2节";
		assert.deepEqual(parser.parse(text).osis_and_indices(), [
			{ osis: "Ps.22.1,John.3.16-John.3.18,Ps.24.2", indices: [0, text.length], translations: [""] }
		]);
	});

	it("stops before a Korean particle and includes translations", () => {
		const parser = new bcv_parser(ko);
		assert.deepEqual(parser.parse("읽기 시편 23편 1절을 읽습니다").osis_and_indices(), [
			{ osis: "Ps.23.1", indices: [3, 12], translations: [""] }
		]);
		assert.deepEqual(parser.parse("시편 23편 1절 KLB").osis_and_translations(), [["Ps.23.1", "KLB"]]);
	});

	it("keeps Psalm markers local across books, translations, and separate parses", () => {
		const parser = new bcv_parser(ko);
		parser.add_books({ books: [{ osis: ["Ps"], regexp: /Songs/ }] });
		const mixed = "23편 2절, 요한복음 3장 16절, Songs 24편 2절";
		assert.deepEqual(parser.parse_with_context(mixed, "시편 22편").osis_and_indices(), [
			{ osis: "Ps.23.2,John.3.16,Ps.24.2", indices: [0, mixed.length], translations: [""] }
		]);
		assert.deepEqual(parser.parse("시편 22편 KLB, 23편 2절").osis_and_translations(), [
			["Ps.22", "KLB"], ["Ps.23.2", ""]
		]);
		assert.equal(parser.parse("요한복음 3편 16절").osis(), "John.3");
	});

	it("uses the correct Psalm span after prose and repeated book changes", () => {
		const parser = new bcv_parser(ko);
		const mixed = "요한복음 3장 16절, 시편 22편–23편, 요한복음 4장 2절, 시편 24편 3절, 요한복음 5";
		const text = "📖 시편 1편 읽기 " + mixed + "편 6절";
		assert.deepEqual(parser.parse(text).osis_and_indices().map(({ osis, indices }) => [osis, text.slice(...indices)]), [
			["Ps.1", "시편 1편"],
			["John.3.16,Ps.22-Ps.23,John.4.2,Ps.24.3,John.5", mixed]
		]);
	});

	it("recognizes a Psalm counter far into a mixed passage", () => {
		const parser = new bcv_parser(ko);
		const text = "요한복음 3장 16절," + " ".repeat(100000) + "시편 23 편 2 절";
		assert.deepEqual(parser.parse(text).osis_and_indices(), [
			{ osis: "John.3.16,Ps.23.2", indices: [0, text.length], translations: [""] }
		]);
	});

	it("tracks Psalm markers when prose separates candidate passages", () => {
		const parser = new bcv_parser(ko);
		const text = "시편 23편 읽기 시편 24편 2절 읽기 요한복음 3장 16절 읽기 시편 25편";
		assert.deepEqual(parser.parse(text).osis_and_indices().map(({ osis, indices }) => [osis, text.slice(...indices)]), [
			["Ps.23", "시편 23편"], ["Ps.24.2", "시편 24편 2절"],
			["John.3.16", "요한복음 3장 16절"], ["Ps.25", "시편 25편"]
		]);
	});

	it("checks Psalm markers against the current book, including supplied context", () => {
		const parser = new bcv_parser(ko);
		assert.equal(new bcv_parser(zh).parse("约翰福音3篇16节").osis(), "John.3");
		assert.equal(parser.parse_with_context("23편 2절", "시편 22편").osis(), "Ps.23.2");
		assert.equal(parser.parse_with_context("1절–3절", "시편 23편").osis(), "Ps.23.1-Ps.23.3");
		assert.equal(parser.parse_with_context("22편 23 편", "시편 21편").osis(), "Ps.22-Ps.23");
		assert.equal(parser.parse_with_context("23 편 2절", "요한복음 3장").osis(), "");
		assert.equal(parser.parse("요한복음 3편 16절").osis(), "John.3");
		assert.equal(parser.parse("시편 23편, 요한복음 3편 16절").osis(), "Ps.23,John.3");
		assert.equal(parser.parse("요한복음 3장, 시편 23편 1절").osis(), "John.3,Ps.23.1");
	});
});

describe("Ordinal Psalms", () => {
	it("uses one Hungarian suffix for a single Psalm or both ends of a range", () => {
		const parser = new bcv_parser(hu);
		for (const [text, osis] of [
			["23. zsoltár", "Ps.23"],
			["22–23. zsoltár", "Ps.22-Ps.23"],
			["22 - 23. zsoltár", "Ps.22-Ps.23"],
			["22. zsoltár–23. zsoltár", "Ps.22-Ps.23"],
			["Zsoltár 23:1", "Ps.23.1"]
		]) {
			assert.deepEqual(parser.parse("A " + text + " szövege").osis_and_indices(), [
				{ osis, indices: [2, 2 + text.length], translations: [""] }
			], text);
		}
		assert.equal(parser.parse("2023. zsoltár").osis(), "");
	});
});
