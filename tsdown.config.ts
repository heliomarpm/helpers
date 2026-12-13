import { defineConfig } from "tsdown";

export default defineConfig([
	{
		entry: ["src/index.ts"],
		format: ["esm", "cjs"],
		dts: true,
		clean: true,
		target: "es2022",
		platform: "neutral",
		fixedExtension: false,
	},
	{
		entry: ["src/index.ts"],
		format: ["iife"],
		globalName: "helpers",
		minify: true,
		clean: false,
		target: "es2022",
		platform: "browser",
		outputOptions: {
			entryFileNames: "[name].global.js",
		},
	},
]);
