import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import vm from "node:vm";

function assertHelpersApi(mod, label) {
	assert.ok(mod.Format, `${label}: Format should be defined`);
	assert.ok(mod.Is, `${label}: Is should be defined`);
	assert.ok(mod.To, `${label}: To should be defined`);
	assert.ok(mod.Utils, `${label}: Utils should be defined`);

	assert.equal(mod.Format.ptBr.cpf("12345678901"), "123.456.789-01", `${label}: Format.ptBr.cpf failed`);
	assert.equal(mod.Is.cpf("111.222.333-00"), false, `${label}: Is.cpf failed`);
	assert.equal(mod.To.boolean("1"), true, `${label}: To.boolean failed`);
	assert.equal(mod.Utils.getNestedValue({ a: { b: 1 } }, "a.b"), 1, `${label}: Utils.getNestedValue failed`);
}

// 1. ESM
const esmEntry = pathToFileURL(resolve("dist/index.js")).href;
const esmMod = await import(esmEntry);
assertHelpersApi(esmMod, "ESM");

// 2. CJS
const require = createRequire(import.meta.url);
const cjsMod = require(resolve("dist/index.cjs"));
assertHelpersApi(cjsMod, "CJS");

// 3. IIFE / Browser Global (no `process`)
const iifeCode = readFileSync(resolve("dist/index.global.js"), "utf8");
const sandbox = {
	console,
	crypto: webcrypto,
	Uint8Array,
	TextEncoder,
	TextDecoder,
};
sandbox.globalThis = sandbox;
sandbox.window = sandbox;

vm.runInNewContext(iifeCode, sandbox, { filename: "dist/index.global.js" });
assert.ok(sandbox.helpers, "IIFE: global `helpers` should be defined");
assertHelpersApi(sandbox.helpers, "IIFE");
assert.equal(sandbox.helpers.Is.platform.windowsOS, false, "IIFE: Is.platform.windowsOS should be false without process");

process.stdout.write("Smoke tests passed for ESM, CJS, and IIFE (global `helpers`).\n");
