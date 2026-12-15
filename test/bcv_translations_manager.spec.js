import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bcv_parser } from "../esm/bcv_parser.js";
import * as lang from "../esm/lang/en.js";

describe("bcv_translations_manager auto coverage", () => {
	it("throws when trying to redefine built-in translation aliases", () => {
		const p = new bcv_parser(lang);
		assert.throws(() => p.add_translations({ translations: [{ text: "default" }] }), /Can't redefine `default` as a translation/);
		assert.throws(() => p.add_translations({ translations: [{ text: "current" }] }), /Can't redefine `current` as a translation/);
	});

	it("warns on duplicate translation aliases when warn_level is warn", (t) => {
		const p = new bcv_parser(lang);
		p.add_translations({ translations: [{ text: "T1" }] });
		p.set_options({ warn_level: "warn" });
		const warn_spy = t.mock.method(console, "warn", () => {});

		p.add_translations({ translations: [{ text: "T1" }] });

		assert.ok(warn_spy.mock.callCount() > 0);
		const first_warning = warn_spy.mock.calls[0].arguments[0];
		assert.ok(first_warning.includes("already exists"));
	});

	it("applies redefined translation aliases", () => {
		const p = new bcv_parser(lang);
		p.add_translations({ translations: [{ text: "NIV", osis: "MYNIV" }] });
		assert.deepEqual(p.parse("Matt 5:5 NIV").osis_and_translations(), [["Matt.5.5", "MYNIV"]]);
	});
});
