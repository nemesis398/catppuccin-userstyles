#!/usr/bin/env node
// Draws docs/colors.svg: a small page in Mocha and in Latte, and one row per
// color with what it means on a website and where the desktop uses it.
// docs/colors.md holds the rules. Run it after a change to ROLES:
//
//   node scripts/color-guide.mjs

import { writeFileSync } from "node:fs";

const PALETTE = {
	mocha: {
		base: "#1e1e2e", mantle: "#181825", crust: "#11111b",
		surface0: "#313244", surface1: "#45475a", surface2: "#585b70",
		overlay0: "#6c7086", overlay1: "#7f849c", subtext0: "#a6adc8", subtext1: "#bac2de", text: "#cdd6f4",
		mauve: "#cba6f7", peach: "#fab387", red: "#f38ba8", yellow: "#f9e2af", green: "#a6e3a1", blue: "#89b4fa",
	},
	latte: {
		base: "#eff1f5", mantle: "#e6e9ef", crust: "#dce0e8",
		surface0: "#ccd0da", surface1: "#bcc0cc", surface2: "#acb0be",
		overlay0: "#9ca0b0", overlay1: "#8c8fa1", subtext0: "#6c6f85", subtext1: "#5c5f77", text: "#4c4f69",
		mauve: "#8839ef", peach: "#fe640b", red: "#d20f39", yellow: "#df8e1d", green: "#40a02b", blue: "#1e66f5",
	},
};

// [color, meaning, on a website, on the desktop]
const ROLES = [
	["base", "the page", "The main content, and everything that floats: menus, dialogs, toasts", "windows, terminal, launcher, notifications"],
	["mantle", "what frames the page", "Sidebar, header, footer, cards, table heads, code blocks, text fields", "the bar, rows and fields in Nextcloud"],
	["crust", "the deepest step", "Text on a filled color · as a surface, only a second, outer navigation", "text on the accent"],
	["surface0", "under the pointer", "Hovered rows, second-rank buttons, the frame of a card or a tooltip", "hover wash, tooltip frame"],
	["surface1", "the selected row", "Selected entry of a list, a menu or a sidebar", "selected row in the launcher"],
	["surface2", "lines", "Borders of fields and buttons, scrollbars", "pane frames, the idle lock ring"],
	["overlay0", "off or empty", "Disabled text and controls", "an empty workspace, a muted sink"],
	["overlay1", "not filled in yet", "Placeholder text", "placeholder text"],
	["subtext0", "second-rank text", "Dates, captions, hints", "inactive workspaces, secondary labels"],
	["subtext1", "labels", "Form labels, column titles, icons without a state", "window title, prompts"],
	["text", "what you read", "Text and headings", "text"],
	["mauve", "where you are, what you press", "Main button, active tab, focus, links, selected text, the frame of a menu", "the accent: active workspace, prompt, cursor, float frames"],
	["peach", "warning: take care", "Warnings, limits that are close", "battery, load, a critical notification"],
	["red", "failure, or it deletes", "Errors, delete buttons", "a wrong password, a lost network"],
	["yellow", "waiting", "Pending, queued, draft", "the lock ring after clearing"],
	["green", "it worked", "Success, online, running", "green in the terminal, never in the bar"],
	["blue", "busy, or plain information", "In progress, info boxes", "the lock ring while it verifies"],
];

const WIDTH = 1090;
const MARGIN = 24;
const FONT = "JetBrainsMono Nerd Font,JetBrains Mono,ui-monospace,monospace";
const CHAR = 0.6; // advance of the font per px of size
const p = PALETTE.mocha;

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const rect = (x, y, w, h, fill, frame) =>
	frame
		? `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" fill="${fill}" stroke="${frame}"/>`
		: `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;

function text(x, y, size, fill, s, { bold = false, room = WIDTH - MARGIN - x } = {}) {
	const need = s.length * size * CHAR;
	if (need > room) throw new Error(`"${s}" needs ${Math.ceil(need)} px, has ${room}`);
	return `<text x="${x}" y="${y}" font-size="${size}"${bold ? ' font-weight="700"' : ""} fill="${fill}">${escape(s)}</text>`;
}

// One page with every surface on it, 509 by 320.
function page(x, y, flavor, name) {
	const c = PALETTE[flavor];
	const on = flavor === "latte" ? c.base : c.crust;
	const t = (dx, dy, fill, s, opt) => text(x + dx, y + dy, 11, fill, s, { room: 509 - dx, ...opt });
	const states = [["peach", "Warning"], ["red", "Error"], ["yellow", "Waiting"], ["green", "Done"], ["blue", "Busy"]];
	return [
		rect(x, y, 509, 320, c.base),
		rect(x, y, 509, 36, c.mantle),
		t(14, 22, c.text, `${name}: the header is Mantle`, { bold: true }),

		rect(x, y + 36, 150, 284, c.mantle),
		t(14, 62, c.subtext0, "Sidebar: Mantle"),
		rect(x, y + 74, 150, 26, c.surface1),
		rect(x, y + 74, 2, 26, c.mauve),
		t(14, 91, c.text, "Selected"),
		rect(x, y + 100, 150, 26, c.surface0),
		t(14, 117, c.text, "Hovered"),
		t(14, 143, c.text, "Entry"),
		t(14, 169, c.overlay0, "Disabled"),

		t(170, 62, c.text, "Page: Base", { bold: true }),
		t(260, 62, c.mauve, "a link"),
		rect(x + 170, y + 74, 180, 64, c.mantle, c.surface0),
		t(184, 97, c.text, "Card: Mantle"),
		t(184, 119, c.subtext0, "second-rank text"),
		rect(x + 170, y + 150, 180, 28, c.mantle, c.surface2),
		t(184, 168, c.overlay1, "Field: placeholder"),
		rect(x + 170, y + 190, 84, 28, c.mauve),
		t(184, 208, on, "Save", { bold: true }),
		rect(x + 266, y + 190, 84, 28, c.surface0, c.surface2),
		t(280, 208, c.text, "Cancel"),
		...states.map(([color, label], i) => rect(x + 170 + i * 66, y + 240, 2, 14, c[color]) + t(176 + i * 66, 251, c.text, label)),
		rect(x + 170, y + 274, 122, 18, c.mauve),
		t(174, 287, on, "text you marked"),

		rect(x + 366, y + 74, 129, 112, c.base, c.mauve),
		t(378, 96, c.subtext0, "Menu: Base"),
		rect(x + 367, y + 106, 127, 24, c.surface0),
		t(378, 122, c.text, "Hovered"),
		t(378, 146, c.text, "Entry"),
		t(378, 170, c.red, "Delete"),
	].join("");
}

function row([name, meaning, web, desktop], y) {
	const label = name === "mauve" ? "the accent, Mauve by default" : name;
	return [
		rect(MARGIN, y + 6, 34, 34, PALETTE.mocha[name], p.surface2),
		rect(MARGIN + 34, y + 6, 34, 34, PALETTE.latte[name], p.surface2),
		text(106, y + 22, 13, p.text, meaning, { bold: true, room: 264 }),
		text(106, y + 39, 11, p.subtext0, label, { room: 264 }),
		text(380, y + 22, 13, p.text, web),
		text(380, y + 39, 11, p.subtext0, `desktop: ${desktop}`),
	].join("");
}

const PAGES = 80;
const TABLE = PAGES + 320 + 52;
const HEIGHT = TABLE + ROLES.length * 50 + 16;

writeFileSync(
	new URL("../docs/colors.svg", import.meta.url),
	[
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" font-family="${FONT}" role="img">`,
		"<title>Colors: what each one means on a website</title>",
		// Crust, so the Base of the Mocha page stands out from the canvas.
		rect(0, 0, WIDTH, HEIGHT, p.crust),
		text(MARGIN, 42, 22, p.text, "Colors: what each one means", { bold: true }),
		text(MARGIN, 62, 11, p.subtext0, "One meaning per color, the same on every website and on the desktop"),
		page(MARGIN, PAGES, "mocha", "Mocha"),
		page(MARGIN + 509 + 24, PAGES, "latte", "Latte"),
		text(MARGIN, TABLE - 8, 11, p.subtext0, "Left swatch Mocha, right swatch Latte"),
		...ROLES.map((r, i) => row(r, TABLE + i * 50)),
		"</svg>\n",
	].join("\n"),
);
