import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bcv_parser } from "../esm/bcv_parser.js";
import * as lang from "../esm/lang/en.js";

describe("bcv_options (auto)", () => {
	it("warns on invalid punctuation_strategy when warn_level is warn", (t) => {
		const p = new bcv_parser(lang);
		const original = p.options.punctuation_strategy;
		t.mock.method(console, "warn", () => {});

		p.set_options({ warn_level: "warn" });
		// JS callers can still pass invalid runtime values.
		p.set_options({ punctuation_strategy: "invalid" });

		assert.ok(console.warn.mock.callCount() > 0);
		assert.deepEqual(p.options.punctuation_strategy, original);
	});

	it("warns on invalid testaments values when warn_level is warn", (t) => {
		const p = new bcv_parser(lang);
		t.mock.method(console, "warn", () => {});
		p.set_options({ warn_level: "warn" });

		// Out-of-order characters: only the valid ordered subset applies.
		p.set_options({ testaments: "ao" });
		assert.equal(console.warn.mock.callCount(), 1);
		assert.equal(p.options.testaments, "a");

		// Entirely invalid input doesn't change the setting.
		p.set_options({ testaments: "x" });
		assert.equal(console.warn.mock.callCount(), 2);
		assert.equal(p.options.testaments, "a");

		// Valid values don't warn.
		p.set_options({ testaments: "na" });
		assert.equal(console.warn.mock.callCount(), 2);
		assert.equal(p.options.testaments, "na");
	});

	it("does not warn on invalid testaments values when warn_level is none", (t) => {
		const p = new bcv_parser(lang);
		t.mock.method(console, "warn", () => {});

		p.set_options({ testaments: "ao" });

		assert.equal(console.warn.mock.callCount(), 0);
		assert.equal(p.options.testaments, "a");
	});
});
