import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bcv_parser } from "../esm/bcv_parser.js";
import * as lang from "../esm/lang/en.js";

describe("bcv_parser auto coverage", () => {
	it("throws a helpful error when no language object is provided", () => {
		assert.throws(() => new bcv_parser(), /please provide a language object/);
		assert.throws(() => new bcv_parser(null), /please provide a language object/);
	});

	it("covers guard returns in parser helpers", () => {
		const p = new bcv_parser(lang);
		assert.deepEqual(p.parse_entity_passages({ passages: undefined }, 0, [""], "current"), []);
		assert.deepEqual(p.snap_range({ passages: [], absolute_indices: [0, 1] }, 0).absolute_indices, [0, 1]);
		assert.doesNotThrow(() => p.snap_sequence("book", { passages: [], absolute_indices: [0, 1] }, [], 0, 0));
		assert.doesNotThrow(() => p.snap_sequence("book", { passages: [{ valid: { valid: true } }], absolute_indices: [0, 1] }, [], 0, 1));
	});

	it("covers to_osis fallback chapter defaults without non-null assertions", () => {
		const p = new bcv_parser(lang);
		const end = { b: "Gen", v: null };
		Object.defineProperty(end, "c", {
			get() { return undefined; },
			set() {}
		});
		assert.match(p.to_osis({ b: "Gen", c: 1, v: 1 }, end, "current"), /^Gen\./);
	});

	it("uses current chapters when a custom system doesn't define chapters", () => {
		const p = new bcv_parser(lang);
		p.translations.systems.incomplete = {
			order: p.translations.systems.current.order
		};
		assert.equal(p.to_osis({ b: "Matt", c: 1 }, { b: "Matt", c: 1 }, "incomplete"), "Matt.1");
	});

	it("covers fix_ps151 early returns when custom systems are incomplete", () => {
		const p = new bcv_parser(lang);
		p.translations.systems.no_ps151 = {
			chapters: {
				Ps: [6]
			},
			order: p.translations.systems.current.order
		};
		assert.doesNotThrow(() => p.fix_ps151({ b: "Ps", c: 151, v: 1 }, { b: "Prov", c: 1, v: 1 }, "no_ps151"));

		p.translations.systems.no_ps = {
			chapters: {
				Ps151: [7]
			},
			order: p.translations.systems.current.order
		};
		assert.doesNotThrow(() => p.fix_ps151({ b: "Ps", c: 1, v: 1 }, { b: "Ps", c: 151, v: 1 }, "no_ps"));
	});

	it("covers snap_range and snap_sequence fallback branches", () => {
		const p = new bcv_parser(lang);
		const snapped = p.snap_range({
			type: "b_range",
			absolute_indices: [10, 20],
			passages: [{ start: { b: "Gen" }, end: { b: "Exod" } }],
			value: [{ type: "b", absolute_indices: undefined }]
		}, 0);
		assert.deepEqual(snapped.absolute_indices, [10, 20]);

		const entity_for_next = {
			passages: [
				{ absolute_indices: [0, 1], valid: { valid: true }, type: "b" },
				{ absolute_indices: undefined, valid: { valid: true }, type: "b" }
			],
			absolute_indices: [0, 2]
		};
		assert.doesNotThrow(() => p.snap_sequence("book", entity_for_next, [], 0, 2));

		const entity_for_prev = {
			passages: [
				{ absolute_indices: undefined, valid: { valid: true }, type: "range" },
				{ absolute_indices: [5, 10], valid: { valid: true }, type: "range" }
			],
			absolute_indices: [5, 10]
		};
		p.snap_sequence("book", entity_for_prev, [], 1, 2);
		assert.equal(entity_for_prev.absolute_indices[1], 10);
	});
});
