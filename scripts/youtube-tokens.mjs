// Maps YouTube's color tokens onto the Catppuccin palette and writes them
// into the YouTube style, between the lines /* ctp-tokens:start */ and
// /* ctp-tokens:end */.
//
//   node scripts/youtube-tokens.mjs --write styles/youtube/catppuccin.user.less tokens-www.json ...
//
// A dump is { site, background: { dark, light }, dark: { name: value }, light: { name: value } }:
// every custom property YouTube defines on <html> with a literal color, read
// from the live site once per theme. The style's README says how to make one.
//
// Grays go onto the ladder from crust to text by their contrast with the
// theme's background, so the background itself becomes base. Hues go to their
// palette color, every red to the accent; a tint (a hue mixed into the
// background) stays a tint of the palette color. Alpha is kept. Where
// docs/colors.md gives a part another color, its role decides (see ROLES). The
// output only names var(--ctp-*), which the style sets per flavor.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Colors that docs/colors.md sets by the job of a part, where the mapping by
// contrast and hue comes to something else. Each role lists YouTube's names
// for the job, without their prefix (--yt-sys-color-baseline--, --ytcp- and so
// on), and the hashed tokens that carry the same pair of values on the site
// (read on 2026-12-13).
const ROLES = [
	// Menus, dialogs, sheets and what else floats.
	["var(--ctp-base)", "raised-background menu-background dialog-background-color toast-background-color paper-dialog-background-color paper-listbox-background-color paper-menu-background-color", "518e925f61bdcb91 08a7c6c176cbc5c2"],
	["var(--ctp-mantle)", "card-background ytd-searchbox-background"],
	// Buttons and chips at rest, rows under the pointer, dividers.
	["var(--ctp-surface0)", "additive-background tonal-background chip-background hover-item suggested-action badge-blue outline line-divider line-divider-solid container-border-color", "7f4f2c6d54836ce0 f3fc855af2285f5f fa3475c508f5dfef"],
	// The same under the pointer, and what is selected.
	["var(--ctp-surface1)", "button-chip-background-hover mono-tonal-hover chip-background-hover selected-item suggested-action-hover", "20480717de80f555 416e5931fc464589 c87f6a7f05e65fc4"],
	["var(--ctp-surface2)", "ytd-searchbox-border-color ytd-searchbox-legacy-border-color ytd-searchbox-legacy-button-border-color ytd-searchbox-legacy-button-hover-border-color"],
	// YouTube's blue is the color of its links, of the main buttons and of what is switched on.
	["var(--ctp-accent)", "call-to-action call-to-action-hover call-to-action-inverse overlay-call-to-action overlay-call-to-action-hover radio-button-selected color-lightblue color-blue-1 slider-active-color enabled-send-button-color item-list-button-background-color viewer-engagement-message-endpoint-color primary-color light-primary-color dark-primary-color paper-checkbox-checked-color paper-checkbox-checked-ink-color paper-radio-button-checked-color paper-radio-button-checked-ink-color paper-toggle-button-checked-bar-color paper-toggle-button-checked-button-color paper-toggle-button-checked-ink-color paper-input-container-focus-color", "2d807bb79e75606d af7bd2f2e5a02772 617db776af0de196 374de7a0f7f6b6a4 b628117fc164ad87"],
	["var(--ctp-on-accent)", "item-list-button-color"],
	["var(--ctp-subtext0)", "text-secondary icon-inactive", "4a6da19e16bf221a"],
	["var(--ctp-yt-disabled)", "text-disabled icon-disabled paper-menu-disabled-color", "7e34d5baa4ea6277"],
	// States
	["var(--ctp-yt-green-ink)", "text-complete themed-green overlay-green", "4d7776c28db21122 904a88c623ca27ab 231ac42975008fa5"],
	["var(--ctp-yt-peach-ink)", "text-warning", "3f3bdb4140d3ead7"],
	["var(--ctp-peach)", "icon-warning warning-indicator"],
	["color-mix(in srgb, var(--ctp-green) 15%, var(--ctp-base))", "background-complete success-background badge-green", "4726c68ef6d7b08f"],
	["color-mix(in srgb, var(--ctp-peach) 15%, var(--ctp-base))", "background-warning warning-background badge-yellow", "f0a0d1154827847f"],
	["color-mix(in srgb, var(--ctp-red) 15%, var(--ctp-base))", "error-background-red error-background badge-red"],
];
const ROLE_OF = new Map(ROLES.flatMap(([color, names, hashed = ""]) => [...names.split(" "), ...hashed.split(" ").filter(Boolean).map((h) => `t${h}`)].map((n) => [n, color])));
const PREFIX = /^--(?:yt-sys-color-baseline--|premium-yt-spec-|yt-spec-|yt-live-chat-|ytcp-|ytmusic-)?/;

const SHADOW = /var\(--ctp-(?:crust|mantle|base|overlay2)\)/;

export const role = (name) => ROLE_OF.get(name.replace(PREFIX, ""));
// A shadow takes a color of its own, which Flat turns off.
export const tokenRole = (name, value) => role(name) ?? (/shadow/.test(name) ? value?.replace(SHADOW, "var(--ctp-yt-shadow)") : value);

// Blue that says something: a moderator, an age rating, plain information.
const SEMANTIC_BLUE = /moderator|rating|info-panel(?!-login)|alert-|AlertBanner|INFO\b|analytics|chart|verified|paid-content/;
const FLOATS = /dialog|menu|popup|dropdown|sheet|toast/i;
const ROW_STATE = /hover|active|selected|focus|thumb|icon|button|disabled|(?<!page-)menu-renderer/i;
// Latte's light hues need ink to be read as words; the style sets it per flavor.
const LIGHT_HUE = /^var\(--ctp-(peach|yellow|green|teal|sky|lavender|pink)\)$/;

// What lies over a picture or over a row's content has to stay see-through.
const OVER = /overlay|ytp-|shorts|reel|scrim|feedback|interaction|ripple|LightShape|::before|::after|thumbnail|player|ytve|iv-/i;
const TINT = /^color-mix\(in srgb, var\(--ctp-text\) (\d+)%, transparent\)$/;

// The same for a literal rule, by its selector and its property. It leaves
// its own output alone.
export function ruleRole(selector, prop, value) {
	if (prop.startsWith("--") && tokenRole(prop, value) !== value) return tokenRole(prop, value);
	const part = selector.replace(/:not\([^)]*\)/g, "");
	// A hue a little short of its solid color (#c00, #065fd4) is one shade of it.
	let v = value.replace(/color-mix\(in srgb, (var\(--ctp-(?:accent|red|blue)\)) (\d+)%, var\(--ctp-base\)\)/g, (m, hue, share) => (share >= 45 ? hue : m));
	if (!SEMANTIC_BLUE.test(selector)) v = v.replaceAll("var(--ctp-blue)", "var(--ctp-accent)");
	if (/warning/i.test(selector)) v = v.replaceAll("var(--ctp-yellow)", "var(--ctp-peach)");
	if (prop === "color" && !/icon/i.test(selector)) v = v.replace(LIGHT_HUE, "var(--ctp-yt-$1-ink)");
	// Buttons, chips, rows and captions that YouTube tints with its text color.
	const tint = Number(v.match(TINT)?.[1] ?? 100);
	if (prop === "background-color" && tint <= 30 && !OVER.test(part)) v = tint <= 10 ? "var(--ctp-surface0)" : "var(--ctp-surface1)";
	if (prop === "background-color" && v === "var(--ctp-surface0)" && FLOATS.test(selector) && !ROW_STATE.test(selector)) v = "var(--ctp-base)";
	if (/^border-.*color$/.test(prop) && tint <= 30 && /ButtonShape|SubscribeShape/.test(part) && !OVER.test(part)) v = "var(--ctp-surface2)";
	if (prop === "color" && tint >= 60 && tint <= 80 && !OVER.test(part)) v = "var(--ctp-subtext0)";
	if (prop === "color" && /disabled/i.test(part)) v = v.replace(/^var\(--ctp-overlay[01]\)$/, "var(--ctp-yt-disabled)");
	// A layer with blur is a shadow, which Flat turns off; one without is a ring.
	if (prop === "box-shadow") v = splitList(v).map((l) => (/^var\(--[\w-]*shadow,/.test(l) ? l.replace(new RegExp(SHADOW, "g"), "var(--ctp-yt-shadow)") : blurred(l) ? l.replace(SHADOW, "var(--ctp-yt-shadow)") : l)).join(", ");
	return v;
}

// The third length of a layer is its blur.
function blurred(layer) {
	const lengths = layer.replace(/[\w-]+\((?:[^()]|\([^()]*\))*\)/g, " ").match(/(?<![\w.-])-?[\d.]+(?:px)?(?![\w%])/g) ?? [];
	return Number.parseFloat(lengths[2] ?? "0") > 0 && !/\binset\b/.test(layer);
}

// The parts of a list between its outer commas: shadow layers or selectors.
function splitList(value) {
	const layers = [""];
	let depth = 0;
	for (const c of value) {
		if (c === "," && depth === 0) layers.push("");
		else layers[layers.length - 1] += c;
		depth += "([".includes(c) ? 1 : ")]".includes(c) ? -1 : 0;
	}
	return layers.map((l) => l.trim());
}

// Words on a fill of the accent or of red take the color that reads on it,
// also where one of the two lets a little of the page or the video through.
const FILL = /^(?:var\(--ctp-(?:accent|red)\)|color-mix\(in srgb, var\(--ctp-(?:accent|red)\) (\d+)%, transparent\))$/;
const WORDS = /^(?:var\(--ctp-[\w-]+\)|color-mix\(in srgb, var\(--ctp-[\w-]+\) \d+%, transparent\))$/;
export function ruleText(value, background) {
	const fill = (background ?? "").match(FILL);
	return fill && Number(fill[1] ?? 100) >= 60 && WORDS.test(value) ? "var(--ctp-on-accent)" : value;
}

// The fill behind a selector's words: its own, or that of the part they lie
// in, which is the selector without its last step (".badge yt-icon") or
// YouTube's name for a part of it (".LiveBadgeText"). The nearest one counts.
// rules: [{ selector, media, prop, value }], with palette colors.
export function fillFinder(rules) {
	const fills = new Map();
	for (const r of rules) {
		if (r.prop === "background-color") for (const part of splitList(r.selector)) fills.set(`${r.media} ${part}`, r.value);
	}
	const behind = (media, part) => {
		for (let s = part; s; s = container(s)) {
			const fill = fills.get(`${media} ${s}`) ?? fills.get(`null ${s}`);
			if (fill) return fill;
		}
	};
	return ({ selector, media }) => {
		const found = new Set(splitList(selector).map((part) => behind(media, part)));
		return found.size === 1 ? [...found][0] : undefined;
	};
}

const container = (selector) => selector.match(/^(.*[\w-])(?:Text|Icon|Label)$/)?.[1] ?? selector.match(/^(.*[^\s>+~])\s*[\s>]\s*(?:[^\s>+~()[\]]|\([^()]*\)|\[[^\]]*\])+$/)?.[1];

// Red that means live, recording, an error or a destructive action stays
// red; every other red is the brand's and takes the accent. Token names and
// selectors that say so are recognized here.
const SEMANTIC_RED = /live|error|recording|destructive|danger|alert/i;
const semantic = (mapped, name) => (mapped && SEMANTIC_RED.test(name) ? mapped.replaceAll("--ctp-accent", "--ctp-red") : mapped);

const PALETTES = {
	dark: { rosewater: "f5e0dc", flamingo: "f2cdcd", pink: "f5c2e7", mauve: "cba6f7", red: "f38ba8", maroon: "eba0ac", peach: "fab387", yellow: "f9e2af", green: "a6e3a1", teal: "94e2d5", sky: "89dceb", sapphire: "74c7ec", blue: "89b4fa", lavender: "b4befe", text: "cdd6f4", subtext1: "bac2de", subtext0: "a6adc8", overlay2: "9399b2", overlay1: "7f849c", overlay0: "6c7086", surface2: "585b70", surface1: "45475a", surface0: "313244", base: "1e1e2e", mantle: "181825", crust: "11111b" },
	light: { rosewater: "dc8a78", flamingo: "dd7878", pink: "ea76cb", mauve: "8839ef", red: "d20f39", maroon: "e64553", peach: "fe640b", yellow: "df8e1d", green: "40a02b", teal: "179299", sky: "04a5e5", sapphire: "209fb5", blue: "1e66f5", lavender: "7287fd", text: "4c4f69", subtext1: "5c5f77", subtext0: "6c6f85", overlay2: "7c7f93", overlay1: "8c8fa1", overlay0: "9ca0b0", surface2: "acb0be", surface1: "bcc0cc", surface0: "ccd0da", base: "eff1f5", mantle: "e6e9ef", crust: "dce0e8" },
};
// The grays of the other dark flavors, which have less contrast than Mocha's:
// a gray that must stay readable is checked against all of them.
const DARK_GRAYS = [
	{ text: "c6d0f5", subtext1: "b5bfe2", subtext0: "a5adce", overlay2: "949cbb", overlay1: "838ba7", overlay0: "737994", surface2: "626880", surface1: "51576d", surface0: "414559", base: "303446", mantle: "292c3c", crust: "232634" },
	{ text: "cad3f5", subtext1: "b8c0e0", subtext0: "a5adcb", overlay2: "939ab7", overlay1: "8087a2", overlay0: "6e738d", surface2: "5b6078", surface1: "494d64", surface0: "363a4f", base: "24273a", mantle: "1e2030", crust: "181926" },
];
const LADDER = ["crust", "mantle", "base", "surface0", "surface1", "surface2", "overlay0", "overlay1", "overlay2", "subtext0", "subtext1", "text"];
// Hue ranges in degrees, upper bound exclusive. Red wraps around 0.
const HUES = [[12, "accent"], [35, "peach"], [65, "yellow"], [150, "green"], [185, "teal"], [200, "sky"], [235, "blue"], [255, "lavender"], [290, "mauve"], [345, "pink"], [361, "accent"]];
const GRAY_CHROMA = 24; // max - min of the channels, 0-255
const SOLID_TINT = 0.7; // a tint with at least this share of the hue's contrast is the hue itself
// Contrast ratios YouTube keeps for readable grays: secondary and body text.
const READABLE = [3, 4.5];
// YouTube's page backgrounds, for a dump that lacks one (Music has no light theme).
const DEFAULT_BACKGROUND = { dark: "#0f0f0f", light: "#fff" };
// YouTube's own secondary and primary text per theme, the anchors that map
// onto subtext0 and text.
const ANCHORS = { dark: ["aaaaaa", "f1f1f1"], light: ["606060", "0f0f0f"] };

const hex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));

function parse(value) {
	const v = value.trim().toLowerCase();
	let m = v.match(/^#([0-9a-f]{3,8})$/);
	if (m) {
		let h = m[1];
		if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
		if (h.length !== 6 && h.length !== 8) return null;
		return [...hex(h), h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1];
	}
	m = v.match(/^(rgba?|hsla?)\(([^()]*)\)$/);
	if (!m) return null;
	const p = m[2].split(/[\s,/]+/).filter(Boolean);
	if (p.length < 3) return null;
	const num = (x, scale) => (x.endsWith("%") ? (parseFloat(x) / 100) * scale : parseFloat(x));
	const a = p[3] === undefined ? 1 : num(p[3], 1);
	if (m[1].startsWith("rgb")) return [num(p[0], 255), num(p[1], 255), num(p[2], 255), a];
	const h = parseFloat(p[0]), s = parseFloat(p[1]) / 100, l = parseFloat(p[2]) / 100;
	const f = (n) => {
		const k = (n + h / 30) % 12;
		return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
	};
	return [f(0), f(8), f(4), a];
}

function luminance([r, g, b]) {
	const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
	return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

// Log of the contrast ratio with the background, positive toward the text side.
function towardText(rgb, bg, theme) {
	const d = Math.log((luminance(rgb) + 0.05) / (luminance(bg) + 0.05));
	return theme === "dark" ? d : -d;
}

function hue([r, g, b]) {
	const max = Math.max(r, g, b), min = Math.min(r, g, b), c = max - min;
	if (c === 0) return 0;
	const h = max === r ? ((g - b) / c) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
	return (h * 60 + 360) % 360;
}

function mapOpaque(rgb, theme, bg) {
	const pal = PALETTES[theme];
	const chroma = Math.max(...rgb) - Math.min(...rgb);
	if (chroma < GRAY_CHROMA) {
		const base = hex(pal.base);
		const g = towardText(rgb, bg, theme);
		const [sec, txt] = ANCHORS[theme].map((a) => towardText(hex(a), bg, theme));
		const [S, X] = [pal.subtext0, pal.text].map((a) => towardText(hex(a), base, theme));
		const target = g <= 0 ? g : g <= sec ? (g / sec) * S : S + ((g - sec) / (txt - sec)) * (X - S);
		// A gray YouTube keeps readable (3:1, 4.5:1) stays at least as readable.
		const floor = Math.max(-Infinity, ...READABLE.filter((r) => g >= Math.log(r)).map((r) => Math.log(r)));
		let best = LADDER[0], dist = Infinity;
		for (const step of LADDER) {
			const c = towardText(hex(pal[step]), base, theme);
			const worst = theme === "dark" ? Math.min(c, ...DARK_GRAYS.map((f) => towardText(hex(f[step]), hex(f.base), theme))) : c;
			if (worst < floor) continue;
			const d = Math.abs(c - target);
			if (d < dist) [best, dist] = [step, d];
		}
		return `var(--ctp-${best})`;
	}
	const h = hue(rgb);
	const name = HUES.find(([upTo]) => h < upTo)[1];
	const solid = hex(pal[name === "accent" ? "red" : name]);
	const t = towardText(rgb, bg, theme) / towardText(solid, bg, theme);
	if (t >= SOLID_TINT) return `var(--ctp-${name})`;
	return `color-mix(in srgb, var(--ctp-${name}) ${Math.max(1, Math.round(t * 100))}%, var(--ctp-base))`;
}

export function mapColor(value, theme, background) {
	const c = parse(value), bg = parse(background);
	if (!c || !bg) return null;
	const alpha = Math.round(c[3] * 100);
	if (alpha === 0) return "transparent";
	const opaque = mapOpaque(c.slice(0, 3), theme, bg.slice(0, 3));
	return alpha === 100 ? opaque : `color-mix(in srgb, ${opaque} ${alpha}%, transparent)`;
}

// Two values YouTube treats as one color: within a few steps per channel.
function sameColor(a, b) {
	const x = parse(a), y = parse(b);
	return !!x && !!y && Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 24 && Math.abs(x[3] - y[3]) < 0.05;
}

export function renderBlock(dumps, overrides = {}) {
	const ordered = [...dumps].sort((a, b) => (b.site === "www") - (a.site === "www"));
	const lines = ["#yt-tokens {"];
	for (const theme of ["dark", "light"]) {
		// Values that named semantic tokens give red; a hashed token with one
		// of them means the same.
		const semanticValues = new Set();
		for (const dump of ordered) {
			for (const [name, value] of Object.entries(dump[theme] ?? {})) {
				if (SEMANTIC_RED.test(name) && mapColor(value, theme, dump.background[theme])?.includes("--ctp-accent")) semanticValues.add(value);
			}
		}
		const tokens = new Map();
		for (const dump of ordered) {
			for (const [name, value] of Object.entries(dump[theme] ?? {})) {
				if (tokens.has(name)) continue;
				// A value YouTube keeps (nearly) the same in both themes sits on video or artwork
				// (white text on a dark scrim); it maps as in the dark theme, so
				// it matches the player and follows the flavor.
				// A token named for one theme (--light-theme-text-color) means
				// that theme wherever it is used.
				const named = name.match(/(?:^|-)(light|dark)-theme-/)?.[1];
				const fixed = !named && theme === "light" && dump.dark?.[name] !== undefined && sameColor(dump.dark[name], value);
				const mapTheme = named ?? (fixed ? "dark" : theme);
				const source = fixed ? dump.dark[name] : value;
				const background = dump.background[mapTheme] ?? DEFAULT_BACKGROUND[mapTheme];
				const mapped = overrides[name] ?? tokenRole(name, semantic(mapToken(source, mapTheme, background), semanticValues.has(value) ? "error" : name));
				if (mapped) tokens.set(name, mapped);
			}
		}
		lines.push(`\t.${theme}() {`);
		for (const name of [...tokens.keys()].sort()) lines.push(`\t\t${name}: ${tokens.get(name)};`);
		lines.push("\t}");
	}
	lines.push("}");
	return lines.join("\n");
}

// Captions take their colors from the viewer's caption settings.
const RULES_EXCLUDE = /caption-(window|segment|visual)|captions-text/;
const COLOR_IN_VALUE = /#[0-9a-f]{3,8}\b|(?:rgba?|hsla?)\([^()]*\)|(?<![\w-])(?:white|black)(?![\w-])/gi;
const KEYWORDS = { white: "#fff", black: "#000" };

function mapValue(value, theme, background) {
	const mapped = value.replace(COLOR_IN_VALUE, (c) => mapColor(KEYWORDS[c.toLowerCase()] ?? c, theme, background) ?? c);
	// YouTube's brand gradient runs from its red into pink: all of it is brand.
	if (/gradient\(/.test(value) && mapped.includes("var(--ctp-accent)")) {
		return mapped.replace(/color-mix\(in srgb, var\(--ctp-pink\) \d+%, var\(--ctp-base\)\)|var\(--ctp-pink\)/g, "var(--ctp-accent)");
	}
	return mapped;
}

// A token's value: one color, or colors inside something else (a gradient).
function mapToken(value, theme, background) {
	if (parse(value)) return mapColor(value, theme, background);
	const mapped = mapValue(value, theme, background);
	return mapped === value ? null : mapped;
}

// A rule dump is { site, background, rules: [{ selector, media, prop, value,
// important }] }: the declarations of one stylesheet that hold a literal
// color, in the stylesheet's order. A literal is the same in both of
// YouTube's themes, like the tokens that don't change, so it maps as in the
// dark theme and follows the flavor. The output repeats the declarations with
// palette colors, as the mixin #yt-<site>.rules(). Captions keep the viewer's
// colors.
export function renderRules(dump) {
	const out = [`#yt-${dump.site} {`, "\t.rules() {"];
	let open = null;
	const close = () => {
		if (!open) return;
		out.push(open.media ? "\t\t\t}\n\t\t}" : "\t\t}");
		open = null;
	};
	const map = (r) => ruleRole(r.selector, r.prop, semantic(mapValue(r.value, "dark", dump.background), r.selector));
	const fillBehind = fillFinder(dump.rules.map((r) => ({ ...r, value: map(r) })));
	for (const r of dump.rules) {
		if (RULES_EXCLUDE.test(r.selector)) continue;
		let value = map(r);
		if (value === r.value) continue;
		if (r.prop === "color") value = ruleText(value, fillBehind(r));
		if (!open || open.selector !== r.selector || open.media !== r.media) {
			close();
			open = r;
			if (r.media) out.push(`\t\t@media ${r.media} {`, `\t\t\t${r.selector} {`);
			else out.push(`\t\t${r.selector} {`);
		}
		out.push(`${r.media ? "\t\t\t\t" : "\t\t\t"}${r.prop}: ${value}${r.important ? " !important" : ""};`);
	}
	close();
	out.push("\t}", "}");
	return out.join("\n");
}

const START = "/* ctp-tokens:start */", END = "/* ctp-tokens:end */";

function main(argv) {
	if (argv[0] !== "--write" || argv.length < 3) {
		console.error("usage: node scripts/youtube-tokens.mjs --write <style.less> <dump.json>...");
		return 2;
	}
	const [, style, ...files] = argv;
	const text = readFileSync(style, "utf8");
	const lines = text.split("\n");
	const start = lines.indexOf(START), end = lines.indexOf(END);
	if (start < 0 || end < start) {
		console.error(`${style}: markers ${START} and ${END} not found`);
		return 1;
	}
	const dumps = files.map((f) => JSON.parse(readFileSync(f, "utf8")));
	const block = [renderBlock(dumps.filter((d) => !d.rules)), ...dumps.filter((d) => d.rules).map(renderRules)].join("\n\n");
	writeFileSync(style, [...lines.slice(0, start + 1), block, ...lines.slice(end)].join("\n"));
	console.log(`${style}: ${block.split("\n").length} lines between the markers`);
	return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
