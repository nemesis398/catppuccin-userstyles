import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fillFinder, mapColor, renderBlock, renderRules, ruleRole, ruleText, tokenRole } from "./youtube-tokens.mjs";

const CLI = new URL("./youtube-tokens.mjs", import.meta.url).pathname;

test("the theme's own background maps to base", () => {
	assert.equal(mapColor("#0f0f0f", "dark", "#0f0f0f"), "var(--ctp-base)");
	assert.equal(mapColor("#030303", "dark", "#030303"), "var(--ctp-base)");
	assert.equal(mapColor("#ffffff", "light", "#ffffff"), "var(--ctp-base)");
});

test("the theme's text color maps to text", () => {
	assert.equal(mapColor("#f1f1f1", "dark", "#0f0f0f"), "var(--ctp-text)");
	assert.equal(mapColor("#0f0f0f", "light", "#ffffff"), "var(--ctp-text)");
});

test("secondary text maps to a subtext, not an overlay", () => {
	assert.match(mapColor("#aaa", "dark", "#0f0f0f"), /^var\(--ctp-subtext[01]\)$/);
	assert.match(mapColor("#606060", "light", "#fff"), /^var\(--ctp-subtext[01]\)$/);
});

test("a raised surface maps to a surface", () => {
	assert.equal(mapColor("#212121", "dark", "#0f0f0f"), "var(--ctp-surface0)");
});

test("translucent grays keep their alpha", () => {
	assert.equal(mapColor("rgba(255,255,255,0.1)", "dark", "#0f0f0f"), "color-mix(in srgb, var(--ctp-text) 10%, transparent)");
	assert.equal(mapColor("rgba(0,0,0,0.05)", "light", "#ffffff"), "color-mix(in srgb, var(--ctp-text) 5%, transparent)");
});

test("hues map to their palette color, reds to the accent", () => {
	assert.equal(mapColor("#3ea6ff", "dark", "#0f0f0f"), "var(--ctp-blue)");
	assert.equal(mapColor("#ff0033", "dark", "#0f0f0f"), "var(--ctp-accent)");
	assert.equal(mapColor("hsl(206.1,79.3%,52.7%)", "dark", "#0f0f0f"), "var(--ctp-blue)");
});

test("a pale tint becomes the hue mixed into base", () => {
	assert.match(mapColor("#def1ff", "light", "#fff"), /^color-mix\(in srgb, var\(--ctp-blue\) \d+%, var\(--ctp-base\)\)$/);
	assert.match(mapColor("#263850", "dark", "#0f0f0f"), /^color-mix\(in srgb, var\(--ctp-blue\) \d+%, var\(--ctp-base\)\)$/);
});

test("values that are not colors map to null", () => {
	assert.equal(mapColor("initial", "dark", "#0f0f0f"), null);
	assert.equal(mapColor("4px", "dark", "#0f0f0f"), null);
});

const dumps = [
	{ site: "www", background: { dark: "#0f0f0f", light: "#fff" }, dark: { "--tabc": "#ff0033", "--tdark": "#212121", "--tsize": "4px" }, light: { "--tabc": "#ff0033" } },
	{ site: "studio", background: { dark: "#0f0f0f", light: "#fff" }, dark: { "--tdark": "#ffffff", "--tstudio": "#3ea6ff" }, light: {} },
];
const section = (out, name) => out.slice(out.indexOf(`.${name}()`), out.indexOf("}", out.indexOf(`.${name}()`)));

test("renderBlock applies overrides", () => {
	const out = renderBlock(dumps, { "--tabc": "var(--ctp-red)" });
	assert.match(section(out, "dark"), /--tabc: var\(--ctp-red\);/);
	assert.match(section(out, "light"), /--tabc: var\(--ctp-red\);/);
});

test("a token only in one theme appears only in that theme", () => {
	const out = renderBlock(dumps, {});
	assert.match(section(out, "dark"), /--tstudio: var\(--ctp-blue\);/);
	assert.doesNotMatch(section(out, "light"), /--tstudio/);
});

test("www wins over other sites, and non-colors are skipped without losing the rest", () => {
	const out = renderBlock(dumps, {});
	assert.match(section(out, "dark"), /--tdark: var\(--ctp-surface0\);/);
	assert.doesNotMatch(out, /--tsize/);
	assert.match(section(out, "dark"), /--tabc: var\(--ctp-accent\);/);
});

test("renderBlock writes no hex color and sorts tokens", () => {
	const out = renderBlock(dumps, {});
	assert.doesNotMatch(out, /#[0-9a-f]{3,8}\b/i);
	const names = [...section(out, "dark").matchAll(/(--t\w+):/g)].map((m) => m[1]);
	assert.deepEqual(names, [...names].sort());
});

test("the CLI replaces the block between the markers", () => {
	const dir = mkdtempSync(join(tmpdir(), "yt-tokens-"));
	try {
		const style = join(dir, "style.less"), dump = join(dir, "www.json");
		writeFileSync(dump, JSON.stringify(dumps[0]));
		writeFileSync(style, "a\n/* ctp-tokens:start */\nold\n/* ctp-tokens:end */\nb\n");
		const r = spawnSync("node", [CLI, "--write", style, dump]);
		assert.equal(r.status, 0, r.stderr.toString());
		const text = readFileSync(style, "utf8");
		assert.match(text, /^a\n\/\* ctp-tokens:start \*\/\n#yt-tokens \{/);
		assert.match(text, /\/\* ctp-tokens:end \*\/\nb\n$/);
		assert.doesNotMatch(text, /\nold\n/);
	} finally {
		rmSync(dir, { recursive: true });
	}
});

test("the CLI fails on a file without the markers", () => {
	const dir = mkdtempSync(join(tmpdir(), "yt-tokens-"));
	try {
		const style = join(dir, "style.less"), dump = join(dir, "www.json");
		writeFileSync(dump, JSON.stringify(dumps[0]));
		writeFileSync(style, "a\nb\n");
		const r = spawnSync("node", [CLI, "--write", style, dump]);
		assert.equal(r.status, 1);
		assert.equal(readFileSync(style, "utf8"), "a\nb\n");
	} finally {
		rmSync(dir, { recursive: true });
	}
});

const player = {
	site: "player", background: "#0f0f0f",
	rules: [
		{ selector: ".ytp-panel", media: null, prop: "background-color", value: "rgba(28, 28, 28, 0.9)", important: false },
		{ selector: ".ytp-panel", media: null, prop: "color", value: "rgb(238, 238, 238)", important: false },
		{ selector: ".ytp-title", media: null, prop: "text-shadow", value: "rgb(0, 0, 0) 0px 0px 2px", important: true },
		{ selector: ".ytp-gradient", media: null, prop: "background-image", value: "linear-gradient(white, rgba(0, 0, 0, 0.5))", important: false },
		{ selector: ".ytp-panel", media: "print", prop: "color", value: "black", important: false },
		{ selector: ".ytp-caption-segment", media: null, prop: "color", value: "rgb(255, 255, 255)", important: false },
	],
};

test("renderRules maps every color inside a value and keeps the rest", () => {
	const out = renderRules(player);
	assert.match(out, /\.ytp-panel \{\n\t*background-color: color-mix\(in srgb, var\(--ctp-base\) 90%, transparent\);\n\t*color: var\(--ctp-text\);/);
	assert.match(out, /text-shadow: var\(--ctp-mantle\) 0px 0px 2px !important;/);
	assert.match(out, /background-image: linear-gradient\(var\(--ctp-text\), color-mix\(in srgb, var\(--ctp-mantle\) 50%, transparent\)\);/);
	assert.doesNotMatch(out, /#[0-9a-f]{3,8}\b|rgba?\(|\bwhite\b|\bblack\b/i);
});

test("renderRules keeps media queries and leaves captions alone", () => {
	const out = renderRules(player);
	assert.match(out, /@media print \{\n\t*\.ytp-panel \{\n\t*color: var\(--ctp-mantle\);/);
	assert.doesNotMatch(out, /caption/);
});

test("the CLI writes rule dumps after the token tables", () => {
	const dir = mkdtempSync(join(tmpdir(), "yt-tokens-"));
	try {
		const style = join(dir, "style.less"), dump = join(dir, "www.json"), rules = join(dir, "player.json");
		writeFileSync(dump, JSON.stringify(dumps[0]));
		writeFileSync(rules, JSON.stringify(player));
		writeFileSync(style, "/* ctp-tokens:start */\n/* ctp-tokens:end */\n");
		const r = spawnSync("node", [CLI, "--write", style, dump, rules]);
		assert.equal(r.status, 0, r.stderr.toString());
		const text = readFileSync(style, "utf8");
		assert.ok(text.indexOf("#yt-tokens {") < text.indexOf("#yt-player {"));
	} finally {
		rmSync(dir, { recursive: true });
	}
});

test("renderRules maps a rule of the main stylesheet as in the dark theme", () => {
	const out = renderRules({ site: "desktop", background: "#0f0f0f", rules: [
		{ selector: "ytd-thumbnail-overlay-now-playing-renderer", media: null, prop: "background-color", value: "rgba(0, 0, 0, 0.6)", important: false },
	] });
	assert.match(out, /^#yt-desktop \{\n\t\.rules\(\) \{\n\t\tytd-thumbnail-overlay-now-playing-renderer \{\n\t\t\tbackground-color: color-mix\(in srgb, var\(--ctp-mantle\) 60%, transparent\);/);
});

test("reds that mean live, error or destructive stay red", () => {
	const rules = renderRules({ site: "x", background: "#0f0f0f", rules: [
		{ selector: ".ytBadgeShapeLive", media: null, prop: "background-color", value: "rgb(204, 0, 0)", important: false },
		{ selector: ".ytp-swatch-background-color", media: null, prop: "background-color", value: "rgb(255, 0, 51)", important: false },
	] });
	assert.match(rules, /\.ytBadgeShapeLive \{\n\t*background-color: (var\(--ctp-red\)|color-mix\(in srgb, var\(--ctp-red\) \d+%, var\(--ctp-base\)\));/);
	assert.match(rules, /\.ytp-swatch-background-color \{\n\t*background-color: var\(--ctp-accent\);/);
	const block = renderBlock([{ site: "www", background: { dark: "#0f0f0f", light: "#fff" }, dark: { "--yt-sys-color-baseline--error-text": "#ff4e45", "--yt-sys-color-baseline--brand": "#ff0033" }, light: {} }], {});
	assert.match(block, /--yt-sys-color-baseline--error-text: var\(--ctp-red\);/);
	assert.match(block, /--yt-sys-color-baseline--brand: var\(--ctp-accent\);/);
});

test("a hashed token with the value of a named error token stays red too", () => {
	const block = renderBlock([{ site: "studio", background: { dark: "#0f0f0f", light: "#fff" }, dark: { "--ytcp-error-red": "#f57", "--t0123456789abcdef": "#f57", "--tfedcba9876543210": "#ff0033" }, light: {} }], {});
	assert.match(block, /--t0123456789abcdef: var\(--ctp-red\);/);
	assert.match(block, /--tfedcba9876543210: var\(--ctp-accent\);/);
});

test("a gray readable on YouTube stays readable in the palette", () => {
	// #909090 on white is 3.2:1; Latte's overlay0 on base would be 2.3:1.
	assert.match(mapColor("#909090", "light", "#fff"), /^var\(--ctp-(overlay2|subtext0|subtext1|text)\)$/);
	// #717171 on #0f0f0f is 3.9:1; Frappé's overlay0 on base would be 2.9:1.
	assert.match(mapColor("#717171", "dark", "#0f0f0f"), /^var\(--ctp-(overlay[12]|subtext[01]|text)\)$/);
});

test("a token with the same value in both themes maps as it does in the dark theme", () => {
	const block = renderBlock([{ site: "www", background: { dark: "#0f0f0f", light: "#fff" }, dark: { "--tstatic": "#fff", "--tscrim": "rgba(0,0,0,0.6)", "--tbg": "#0f0f0f" }, light: { "--tstatic": "#fff", "--tscrim": "rgba(0,0,0,0.6)", "--tbg": "#fff" } }], {});
	const light = section(block, "light");
	assert.match(light, /--tstatic: var\(--ctp-text\);/);
	assert.match(light, /--tscrim: color-mix\(in srgb, var\(--ctp-mantle\) 60%, transparent\);/);
	assert.match(light, /--tbg: var\(--ctp-base\);/);
});

test("a token that barely moves between themes counts as the same", () => {
	const block = renderBlock([{ site: "www", background: { dark: "#0f0f0f", light: "#fff" }, dark: { "--tlabel": "#030303", "--tbg": "#0f0f0f" }, light: { "--tlabel": "#0f0f0f", "--tbg": "#fff" } }], {});
	assert.match(section(block, "light"), /--tlabel: var\(--ctp-(mantle|crust)\);/);
});

test("renderRules leaves color words inside token names alone", () => {
	const out = renderRules({ site: "x", background: "#0f0f0f", rules: [
		{ selector: ".a", media: null, prop: "color", value: "var(--yt-white-color, white)", important: false },
	] });
	assert.match(out, /color: var\(--yt-white-color, var\(--ctp-text\)\);/);
});

test("a token holding a gradient gets its colors mapped", () => {
	const block = renderBlock([{ site: "music", background: { dark: "#030303" }, dark: { "--ytmusic-player-overlay-gradient": "linear-gradient(rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 25%)" }, light: {} }], {});
	assert.match(block, /--ytmusic-player-overlay-gradient: linear-gradient\(color-mix\(in srgb, var\(--ctp-(base|mantle|crust)\) 60%, transparent\) 0%, transparent 25%\);/);
});

test("YouTube's brand gradient from red into pink takes the accent throughout", () => {
	const out = renderRules({ site: "x", background: "#0f0f0f", rules: [
		{ selector: ".bar", media: null, prop: "--paper-slider-active-color", value: "linear-gradient(to right,#f03 80%,#ff2791 100%)", important: false },
	] });
	assert.match(out, /--paper-slider-active-color: linear-gradient\(to right,var\(--ctp-accent\) 80%,var\(--ctp-accent\) 100%\);/);
});

test("a token named for one theme maps in that theme, in both tables", () => {
	const both = { "--light-theme-text-color": "#212121", "--light-theme-background-color": "#fff", "--dark-theme-text-color": "#fff" };
	const block = renderBlock([{ site: "studio", background: { dark: "#0f0f0f", light: "#fff" }, dark: both, light: both }], {});
	for (const theme of ["dark", "light"]) {
		const t = section(block, theme);
		assert.match(t, /--light-theme-text-color: var\(--ctp-text\);/);
		assert.match(t, /--light-theme-background-color: var\(--ctp-base\);/);
		assert.match(t, /--dark-theme-text-color: var\(--ctp-text\);/);
	}
});

test("a token takes the color of its job, by name and by hash", () => {
	const dark = { "--yt-sys-color-baseline--menu-background": "#282828", "--t518e925f61bdcb91": "#212121", "--ytcp-call-to-action": "#3ea6ff", "--yt-sys-color-baseline--text-disabled": "#717171" };
	const block = renderBlock([{ site: "www", background: { dark: "#0f0f0f", light: "#fff" }, dark, light: {} }]);
	assert.match(block, /--yt-sys-color-baseline--menu-background: var\(--ctp-base\);/);
	assert.match(block, /--t518e925f61bdcb91: var\(--ctp-base\);/);
	assert.match(block, /--ytcp-call-to-action: var\(--ctp-accent\);/);
	assert.match(block, /--yt-sys-color-baseline--text-disabled: var\(--ctp-yt-disabled\);/);
});

test("a rule's blue is the accent, except where it says something", () => {
	assert.equal(ruleRole("a.link", "color", "var(--ctp-blue)"), "var(--ctp-accent)");
	assert.equal(ruleRole(".button:hover", "background-color", "color-mix(in srgb, var(--ctp-blue) 54%, var(--ctp-base))"), "var(--ctp-accent)");
	assert.equal(ruleRole(".moderator-icon", "color", "var(--ctp-blue)"), "var(--ctp-blue)");
});

test("a floating part is base, its rows are not", () => {
	assert.equal(ruleRole("yt-confirm-dialog-renderer", "background-color", "var(--ctp-surface0)"), "var(--ctp-base)");
	assert.equal(ruleRole(".menu-item:hover", "background-color", "var(--ctp-surface0)"), "var(--ctp-surface0)");
});

test("a tint of the text color is a surface, except over a picture", () => {
	const tint = (share) => `color-mix(in srgb, var(--ctp-text) ${share}%, transparent)`;
	assert.equal(ruleRole(".button", "background-color", tint(10)), "var(--ctp-surface0)");
	assert.equal(ruleRole(".button:hover:not(.ytp-x)", "background-color", tint(20)), "var(--ctp-surface1)");
	assert.equal(ruleRole(".byline", "color", tint(70)), "var(--ctp-subtext0)");
	assert.equal(ruleRole(".overlay-button", "background-color", tint(20)), tint(20));
});

test("light hues take their ink as words and stay pure as fills", () => {
	assert.equal(ruleRole(".note", "color", "var(--ctp-green)"), "var(--ctp-yt-green-ink)");
	assert.equal(ruleRole(".note", "background-color", "var(--ctp-green)"), "var(--ctp-green)");
});

test("a shadow token takes the shadow's color", () => {
	assert.equal(tokenRole("--ytve-box-shadow-color-top", "color-mix(in srgb, var(--ctp-mantle) 14%, transparent)"), "color-mix(in srgb, var(--ctp-yt-shadow) 14%, transparent)");
});

test("only the blurred layers of a box shadow are shadows", () => {
	const mix = (c) => `color-mix(in srgb, var(--ctp-${c}) 14%, transparent)`;
	assert.equal(ruleRole(".a", "box-shadow", `${mix("mantle")} 0px 2px 2px 0px, ${mix("mantle")} 0px 0px 0px 1px`), `${mix("yt-shadow")} 0px 2px 2px 0px, ${mix("mantle")} 0px 0px 0px 1px`);
});

test("words on a fill of the accent take the color on the accent", () => {
	const out = renderRules({ site: "x", background: "#0f0f0f", rules: [
		{ selector: ".a", media: null, prop: "color", value: "#fff", important: false },
		{ selector: ".a", media: null, prop: "background-color", value: "#3ea6ff", important: false },
	] });
	assert.match(out, /color: var\(--ctp-on-accent\);\n\t*background-color: var\(--ctp-accent\);/);
});

// YouTube's own values as its stylesheets have them in the dark theme, at
// least one for every rule in ruleRole and ruleText, and what the script must
// write for each. The dumps are not kept, so this is what holds the rules down.
const SAMPLE = [
	// [selector, property, YouTube's value, the value in the block]
	[".ytSpecButtonShapeNextMono.ytSpecButtonShapeNextTonal", "background-color", "rgba(255, 255, 255, 0.1)", "var(--ctp-surface0)"],
	[".ytSpecButtonShapeNextMono.ytSpecButtonShapeNextTonal:hover", "background-color", "rgba(255, 255, 255, 0.2)", "var(--ctp-surface1)"],
	[".ytSpecButtonShapeNextMono.ytSpecButtonShapeNextOutline", "border-top-color", "rgba(255, 255, 255, 0.2)", "var(--ctp-surface2)"],
	[".ytSpecButtonShapeNextOverlay.ytSpecButtonShapeNextTonal", "background-color", "rgba(255, 255, 255, 0.1)", "color-mix(in srgb, var(--ctp-text) 10%, transparent)"],
	[".ytSpecButtonShapeNextDisabled.ytSpecButtonShapeNextFilled", "color", "#717171", "var(--ctp-yt-disabled)"],
	["#secondary-text.ytd-sponsorships-live-chat-header-renderer", "color", "rgba(255, 255, 255, 0.7)", "var(--ctp-subtext0)"],
	["a.yt-simple-endpoint", "color", "#3ea6ff", "var(--ctp-accent)"],
	[".iv-button:hover", "background-color", "#126db3", "var(--ctp-accent)"],
	[".moderator-icon.ytd-comment-view-model", "color", "#3ea6ff", "var(--ctp-blue)"],
	["yt-confirm-dialog-renderer", "background-color", "#282828", "var(--ctp-base)"],
	[".menu-item:hover", "background-color", "#282828", "var(--ctp-surface0)"],
	[".WARNING.yt-alert-renderer", "background-color", "#ffd600", "var(--ctp-peach)"],
	[".ytp-ad-overlay-link", "color", "#ffd600", "var(--ctp-yt-yellow-ink)"],
	["tp-yt-paper-toast", "box-shadow", "rgba(0, 0, 0, 0.26) 0px 2px 5px 0px", "color-mix(in srgb, var(--ctp-yt-shadow) 26%, transparent) 0px 2px 5px 0px"],
	[".dropdown-content.tp-yt-paper-menu-button", "box-shadow", "var(--paper-menu-button-content-box-shadow,0 2px 2px 0 rgba(0,0,0,.14))", "var(--paper-menu-button-content-box-shadow,0 2px 2px 0 color-mix(in srgb, var(--ctp-yt-shadow) 14%, transparent))"],
	["tp-yt-paper-dropdown-menu.yt-options-renderer", "--paper-input-container-focus-color", "#3ea6ff", "var(--ctp-accent)"],
	["tp-yt-paper-dialog", "--paper-dialog-background-color", "#212121", "var(--ctp-base)"],
	// Words on a fill: its own, see-through or not, and that of the part they lie in.
	[".ytmusicTrackInfoLiveBadge", "background-color", "rgb(225, 0, 45)", "var(--ctp-red)"],
	[".ytmusicTrackInfoLiveBadge", "color", "rgb(255, 255, 255)", "var(--ctp-on-accent)"],
	[".badge-style-type-live-now-alternate.ytd-badge-supported-renderer", "background-color", "rgba(225, 0, 45, 0.9)", "color-mix(in srgb, var(--ctp-red) 90%, transparent)"],
	[".badge-style-type-live-now-alternate.ytd-badge-supported-renderer", "color", "#fff", "var(--ctp-on-accent)"],
	[".badge-style-type-live-now-alternate.ytd-badge-supported-renderer yt-icon.ytd-badge-supported-renderer", "color", "#fff", "var(--ctp-on-accent)"],
	[".ytp-ce-live-video-duration", "color", "rgba(255, 255, 255, 0.8)", "var(--ctp-on-accent)"],
	[".ytp-ce-live-video-duration", "background-color", "rgb(204, 0, 0)", "var(--ctp-red)"],
	[".ytSpecAvatarShapeLiveBadgeText", "color", "#fff", "var(--ctp-on-accent)"],
	[".ytSpecAvatarShapeLiveBadge", "background-color", "rgb(225, 0, 45)", "var(--ctp-red)"],
	[".ytBadgeShapeStatusError", "background-color", "rgba(255, 0, 51, 0.2)", "color-mix(in srgb, var(--ctp-red) 20%, transparent)"],
	[".ytBadgeShapeStatusError", "color", "#fff", "var(--ctp-text)"],
];

test("YouTube's own rules come out with the colors of their jobs", () => {
	const rules = SAMPLE.map(([selector, prop, value]) => ({ selector, media: null, prop, value, important: false }));
	const out = declarations(renderRules({ site: "x", background: "#0f0f0f", rules }));
	assert.deepEqual(out.map((r) => [r.selector, r.prop, r.value]), SAMPLE.map(([selector, prop, , want]) => [selector, prop, want]));
});

test("words take the nearest fill behind them", () => {
	const fill = (selector, value, media = null) => ({ selector, media, prop: "background-color", value });
	const behind = fillFinder([fill(".a, .b", "red"), fill(".a .c", "blue"), fill(".d:is(.x, .y) > .e", "green"), fill(".f", "pink", "print")]);
	const of = (selector, media = null) => behind({ selector, media });
	assert.equal(of(".b"), "red");
	assert.equal(of(".a .icon .g"), "red");
	assert.equal(of(".a .c .g"), "blue");
	assert.equal(of(".d:is(.x, .y) > .e svg"), "green");
	assert.equal(of(".a, .z"), undefined);
	assert.equal(of(".f"), undefined);
	assert.equal(of(".f", "print"), "pink");
	assert.equal(of(".a", "print"), "red");
});

// The declarations of a generated mixin, each with its media query.
function declarations(text) {
	const out = [];
	let media = null, selector = null;
	for (const line of text.split("\n")) {
		const [, query] = line.match(/^\t\t@media (.+) \{$/) ?? [], [, open] = line.match(/^\t+([^\t@].*) \{$/) ?? [];
		const [, prop, value] = line.match(/^\t+([\w-]+): (.+?)(?: !important)?;$/) ?? [];
		if (query) media = query;
		else if (line === "\t\t}") media = null;
		else if (open) selector = open;
		else if (prop) out.push({ selector, media, prop, value });
	}
	return out;
}

// A change in the roles is carried over into the block by hand. This runs the
// roles over what the block already says, so it notices tokens that have
// another role now and colors that a rule would still change. It cannot
// notice a rule that gives another result for YouTube's own values: those are
// gone from the block, and the sample above stands in for them.
test("the roles have nothing left to change in the block", () => {
	const text = readFileSync(new URL("../styles/youtube/catppuccin.user.less", import.meta.url), "utf8");
	const block = text.slice(text.indexOf("/* ctp-tokens:start */"), text.indexOf("/* ctp-tokens:end */"));
	const stale = [];
	for (const site of block.split(/\n(?=#yt-)/).slice(1)) {
		const rules = declarations(site), fillBehind = fillFinder(rules);
		for (const r of rules) {
			let want = site.startsWith("#yt-tokens") ? tokenRole(r.prop, r.value) : ruleRole(r.selector, r.prop, r.value);
			if (r.prop === "color") want = ruleText(want, fillBehind(r));
			if (want !== r.value) stale.push(`${r.selector} { ${r.prop}: ${r.value} }, not ${want}`);
		}
	}
	assert.deepEqual(stale, []);
});
