import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

describe("Fuzz profiler", () => {
	it("reports decimal KB/sec from UTF-8 bytes on mixed Unicode input", () => {
		const script = fileURLToPath(new URL("../bin/fuzz_lang.js", import.meta.url));
		const output = execFileSync(process.execPath, [script, "en", "200", "42", "--profile"], { encoding: "utf8" });
		const metrics = Object.fromEntries(output.trim().split("\n").map(line => line.split(": ")));
		const bytes = Number(metrics["Total UTF-8 bytes"]);
		assert.ok(bytes > Number(metrics["Total chars"]));
		const expected = bytes / 1000 * Number(metrics["Parses/sec"]) / 200;
		// The CLI rounds KB/sec to one decimal and parses/sec to two.
		assert.ok(Math.abs(Number(metrics["KB/sec"]) - expected) < 0.051);
	});
});
