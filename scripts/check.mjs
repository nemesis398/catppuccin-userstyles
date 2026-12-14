#!/usr/bin/env node
// Checks every style in styles/: header, compile per flavor and accent,
// palette-only colors, its README with pictures, and no private hosts.
// Exit 1 on any error.
//
//   npm run check                 all styles
//   npm run check -- claude       one style
//   npm run check -- --refresh    re-download the Catppuccin lib first

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import less from "less";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "github.com/nemesis398/catppuccin-userstyles";
const LIB_URL = "https://userstyles.catppuccin.com/lib/std/v1.less";
const LIB_CACHE = join(ROOT, ".cache/lib/std/v1.less");

const FLAVORS = ["latte", "frappe", "macchiato", "mocha"];
const ACCENTS = [
	"rosewater", "flamingo", "pink", "mauve", "red", "maroon", "peach", "yellow",
	"green", "teal", "blue", "sapphire", "sky", "lavender", "subtext0",
];

const SWITCHES = ["squareCorners", "flat"];

// Strings that must never be published: our own network and domains.
const PRIVATE = [/\b10\.69\.\d/, /\b192\.168\.\d/, /runeknowledge/i, /familieboehme/i, /\bmboehme\b/];

// The pictures of a style, see scripts/shoot.mjs.
const PICTURES = ["default.webp", "options.webp", "flavors.webp"];

// Its server didn't answer when the pictures were taken.
const NO_PICTURES = ["itech-moodle"];

// A line containing this marker may hold a literal color, e.g. a selector
// that matches the site's own inline style.
const ALLOW = "ctp-allow";

const args = process.argv.slice(2);
const refresh = args.includes("--refresh");
const only = args.filter((a) => !a.startsWith("--"));

async function libPath() {
	if (refresh || !existsSync(LIB_CACHE)) {
		const res = await fetch(LIB_URL);
		if (!res.ok) throw new Error(`fetching ${LIB_URL}: HTTP ${res.status}`);
		mkdirSync(dirname(LIB_CACHE), { recursive: true });
		writeFileSync(LIB_CACHE, await res.text());
	}
	return LIB_CACHE;
}

const URLS_SAMPLE = String.raw`host\.example\.com\:8443, 192\.0\.2\.10`;
const URLS_REGEXP = String.raw`(host\.example\.com\:8443|192\.0\.2\.10)`;

function parseHeader(src) {
	const m = src.match(/\/\* ==UserStyle==\n([\s\S]*?)\n==\/UserStyle== \*\//);
	if (!m) return null;
	const meta = {};
	const vars = {};
	for (const line of m[1].split("\n")) {
		const v = line.match(/^@var\s+(\w+)\s+([\w-]+)\s+"[^"]*"\s+(.+)$/);
		if (v) {
			vars[v[2]] = { type: v[1], value: defaultValue(v[1], v[3].trim()) };
			continue;
		}
		const kv = line.match(/^@(\w+)\s+(.+)$/);
		if (kv) meta[kv[1]] = kv[2].trim();
	}
	return { meta, vars, end: m.index + m[0].length };
}

function defaultValue(type, raw) {
	if (type === "select" || type === "dropdown") {
		const options = JSON.parse(raw);
		const starred = options.find((o) => o.endsWith("*")) ?? options[0];
		return starred.replace(/\*$/, "").split(":")[0];
	}
	if (type === "text" || type === "color") return raw.replace(/^"(.*)"$/, "$1");
	return raw; // checkbox, number, range
}

function checkHeader(slug, meta, vars, errors) {
	const expect = {
		namespace: `${REPO}/styles/${slug}`,
		homepageURL: `https://${REPO}/tree/main/styles/${slug}`,
		updateURL: `https://${REPO}/raw/main/styles/${slug}/catppuccin.user.less`,
		supportURL: `https://${REPO}/issues`,
		author: "Mika Böhme",
		license: "MIT",
		preprocessor: "less",
	};
	for (const [key, want] of Object.entries(expect)) {
		if (meta[key] !== want) errors.push(`@${key} is "${meta[key] ?? ""}", want "${want}"`);
	}
	// The two switches every style has, see docs/colors.md.
	for (const name of SWITCHES) {
		if (vars[name]?.type !== "checkbox") errors.push(`@var checkbox ${name} missing`);
		else if (vars[name].value !== "0") errors.push(`@var ${name} is on by default, want 0`);
	}
	if (!meta.name) errors.push("@name missing");
	if (!meta.description) errors.push("@description missing");
	if (!/^\d{4}\.\d{2}\.\d{2}(\.\d+)?$/.test(meta.version ?? "")) {
		errors.push(`@version "${meta.version ?? ""}" is not YYYY.MM.DD`);
	}
	for (const name of ["lightFlavor", "darkFlavor", "accentColor"]) {
		if (!vars[name]) errors.push(`@var ${name} missing`);
	}
	if (vars.darkFlavor && vars.darkFlavor.value !== "mocha") errors.push("darkFlavor must default to mocha");
	if (vars.accentColor && vars.accentColor.value !== "mauve") errors.push("accentColor must default to mauve");
}

// Body without comments, line numbers kept. `//` counts as a comment only
// at the start of a line or after whitespace, so URLs survive.
function codeLines(body) {
	const noBlock = body.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
	return noBlock.split("\n").map((l) => l.replace(/(^|\s)\/\/.*$/, "$1"));
}

function checkColors(body, bodyLine, errors) {
	const raw = body.split("\n");
	codeLines(body).forEach((line, i) => {
		if (raw[i].includes(ALLOW)) return;
		const hex = line.match(/#[0-9a-fA-F]{3,8}(?![\w-])/g)?.filter((h) => [4, 5, 7, 9].includes(h.length));
		const fn = line.match(/\b(rgba?|hsla?)\(\s*\d/g);
		for (const c of [...(hex ?? []), ...(fn ?? [])]) {
			errors.push(`line ${bodyLine + i}: literal color ${c}; use the palette or mark the line ${ALLOW}`);
		}
	});
}

// Stylus 2 hands a `//` line right above @-moz-document to that section
// instead of to Less, where it is no comment: it swallows the first rule
// (a style's whole flavor block, once). Comments go inside the block.
function checkSectionComments(body, bodyLine, errors) {
	const lines = body.split("\n");
	lines.forEach((line, i) => {
		if (!line.startsWith("@-moz-document")) return;
		let j = i - 1;
		while (j >= 0 && lines[j].trim() === "") j--;
		if (j >= 0 && /^\s*\/\//.test(lines[j])) {
			errors.push(`line ${bodyLine + j}: // comment right above @-moz-document; Stylus puts it into the section, so move it inside the block`);
		}
	});
}

// The lib's defaults add a pale ::selection and a placeholder color that
// outrank a style's own. A color scheme is one line without them.
function checkSelection(body, errors) {
	const code = codeLines(body).join("\n");
	if (code.includes("#lib.defaults()")) errors.push("calls #lib.defaults(); set color-scheme by hand and write ::selection in the accent");
	if (!code.includes("::selection")) errors.push("no ::selection; marked text is the accent");
}

// A pseudo-element inside :not() or :is() makes the whole selector invalid,
// and the browser drops the rule without a word.
function checkSelectors(output, errors) {
	const css = output.replace(/\/\*[\s\S]*?\*\//g, "");
	for (const m of css.matchAll(/:(?:not|is)\(/g)) {
		const start = m.index + m[0].length;
		let depth = 1;
		let end = start;
		while (depth && end < css.length) {
			if (css[end] === "(") depth++;
			if (css[end] === ")") depth--;
			end++;
		}
		const inside = css.slice(start, end - 1);
		if (inside.includes("::")) {
			errors.push(`pseudo-element inside ${m[0].slice(0, -1)}(): ${inside.match(/[^\s,(]*::[\w-]+/)[0]}`);
			return;
		}
	}
}

function checkPrivate(src, errors, file = "") {
	src.split("\n").forEach((line, i) => {
		for (const re of PRIVATE) if (re.test(line)) errors.push(`${file}line ${i + 1}: private string ${re}`);
	});
}

// The names of the chunks in a WebP file, or null when it is none.
function webpChunks(data) {
	if (data.toString("latin1", 0, 4) !== "RIFF" || data.toString("latin1", 8, 12) !== "WEBP") return null;
	const names = [];
	for (let at = 12; at + 8 <= data.length; ) {
		names.push(data.toString("latin1", at, at + 4).trim());
		const size = data.readUInt32LE(at + 4);
		at += 8 + size + (size % 2);
	}
	return names;
}

// A style's README has the install button and shows its pictures, and no
// picture carries metadata.
function checkReadme(slug, dir, errors) {
	const readme = join(dir, "README.md");
	if (!existsSync(readme)) return errors.push("README.md missing");
	const text = readFileSync(readme, "utf8");
	checkPrivate(text, errors, "README.md ");
	const install = `[![Install with Stylus](../../docs/install.svg)](https://${REPO}/raw/main/styles/${slug}/catppuccin.user.less)`;
	if (!text.includes(install)) errors.push("README.md has no install button that leads to this style");
	if (NO_PICTURES.includes(slug)) return;
	for (const name of PICTURES) {
		const file = join(dir, "assets", name);
		if (!existsSync(file)) {
			errors.push(`assets/${name} missing; see scripts/shoot.mjs`);
			continue;
		}
		const chunks = webpChunks(readFileSync(file));
		if (!chunks) errors.push(`assets/${name} is no WebP`);
		for (const c of chunks ?? []) if (c === "EXIF" || c === "XMP") errors.push(`assets/${name} holds ${c} metadata`);
		if (!text.includes(`](assets/${name})`)) errors.push(`README.md does not show assets/${name}`);
	}
}

// Stylus prepends one `@name: value;` line per variable, so we do too.
function prefixFor(vars, overrides) {
	const values = { ...Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v.value])), ...overrides };
	return Object.entries(values).map(([k, v]) => `@${k}: ${v};`).join("\n");
}

async function compile(file, body, vars, lib, overrides) {
	const prefix = prefixFor(vars, overrides);
	const code = `${prefix}\n${body.replace(`@import "${LIB_URL}";`, `@import "${lib}";`)}`;
	const out = await less.render(code, { filename: file });
	return out.css;
}

async function checkStyle(slug, lib) {
	const dir = join(ROOT, "styles", slug);
	const file = join(dir, "catppuccin.user.less");
	const errors = [];
	if (!existsSync(file)) return [`${file} missing`];
	checkReadme(slug, dir, errors);

	const src = readFileSync(file, "utf8");
	checkPrivate(src, errors);
	const header = parseHeader(src);
	if (!header) return [...errors, "no ==UserStyle== header"];
	checkHeader(slug, header.meta, header.vars, errors);

	const body = src.slice(header.end);
	const bodyLine = src.slice(0, header.end).split("\n").length;
	if (!body.includes(`@import "${LIB_URL}";`)) errors.push(`does not import ${LIB_URL}`);
	checkColors(body, bodyLine, errors);
	checkSectionComments(body, bodyLine, errors);
	checkSelection(body, errors);

	const runs = [
		{}, // the defaults, which the switches are compared with
		...FLAVORS.map((f) => ({ lightFlavor: f, darkFlavor: f })),
		...ACCENTS.filter((a) => a !== "mauve").map((a) => ({ accentColor: a })),
		...SWITCHES.filter((s) => s in header.vars).map((s) => ({ [s]: "1" })),
	];
	// Stylus passes a text value to Less unquoted, so a bare dot or colon
	// breaks the compile or mangles an IP address. Defaults must be escaped,
	// and a value of two escaped hosts has to land in the regexp unchanged.
	if (header.vars.urls) {
		if (/(^|[^\\])[.:]/.test(header.vars.urls.value)) errors.push("@var urls default has a dot or colon without a backslash");
		runs.push({ urls: URLS_SAMPLE });
	}
	let plain;
	for (const overrides of runs) {
		try {
			const css = await compile(file, body, header.vars, lib, overrides);
			if (!css.includes("@-moz-document")) errors.push(`${JSON.stringify(overrides)}: output has no @-moz-document`);
			for (const s of SWITCHES) if (overrides[s] && css === plain) errors.push(`${s} changes nothing`);
			plain ??= css;
			if (overrides.squareCorners || overrides.flat) checkSelectors(css, errors);
			if (overrides.urls && !css.includes(URLS_REGEXP)) errors.push(`urls "${URLS_SAMPLE}": output lacks ${URLS_REGEXP}`);
		} catch (e) {
			// Less counts lines in prefix + body; map back to the file. For an
			// error inside a mixin, Less reports the line of the mixin call.
			const prefixLines = prefixFor(header.vars, overrides).split("\n").length;
			const line = e.line ? e.line - prefixLines - 1 + bodyLine : "?";
			errors.push(`${JSON.stringify(overrides)}: ${e.message} (line ${line})`);
			break; // the same error repeats for every run
		}
	}
	return errors;
}

const lib = await libPath();
const all = readdirSync(join(ROOT, "styles"), { withFileTypes: true })
	.filter((d) => d.isDirectory())
	.map((d) => d.name)
	.sort();
const slugs = only.length ? only : all;
if (!slugs.length) {
	console.log("no styles yet");
	process.exit(0);
}

let failed = 0;
for (const slug of slugs) {
	const errors = await checkStyle(slug, lib);
	if (errors.length) {
		failed++;
		console.log(`FAIL ${slug}`);
		for (const e of errors) console.log(`  ${e}`);
	} else {
		console.log(`ok   ${slug}`);
	}
}
console.log(`\n${slugs.length - failed}/${slugs.length} styles pass`);
process.exit(failed ? 1 : 0);
