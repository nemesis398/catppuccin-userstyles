// Takes the pictures of a style: its page in all four flavors, with the
// default settings and with Square corners and Flat turned on.
//
//   node scripts/shoot.mjs STYLE...     the styles named, from scripts/shots.json
//
// It writes three files to styles/STYLE/assets:
//   default.webp   the four flavors in one picture, default settings
//   options.webp   the same page with both options on
//   flavors.webp   the four whole pages, default settings
//
// The addresses on 127.0.0.1 and example.test are local copies of the apps
// with invented data.
// The calendar of the ITECH wants the code of a class in place of CLASS.
// The pages behind a login (Claude, Hostinger, NetBird, Proxmox VE and UniFi)
// are not in shots.json: their pictures were taken by hand in a signed-in
// browser, with invented names put into the page first.
//
// It needs Chromium (CHROMIUM names the program), catwalk from Catppuccin and
// ImageMagick. Pages are opened signed out, in a fresh profile, and a cookie
// dialog is taken out of the page, or refused where the page waits for it.

import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import less from "less";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FLAVORS = ["latte", "frappe", "macchiato", "mocha"];
const WIDTH = 1280, HEIGHT = 800, SCALE = 1.5;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The defaults of a style's settings, one Less variable each, like Stylus
// passes them on.
function settings(src) {
	const out = {};
	for (const [, type, name, raw] of src.matchAll(/^@var\s+(\w+)\s+([\w-]+)\s+"[^"]*"\s+(.+)$/gm)) {
		if (type === "select") {
			const options = JSON.parse(raw);
			out[name] = (options.find((o) => o.endsWith("*")) ?? options[0]).replace(/\*$/, "").split(":")[0];
		} else out[name] = raw.replace(/^"(.*)"$/, "$1");
	}
	return out;
}

// Does one condition of @-moz-document fit the address?
function fits(kind, value, url) {
	const { hostname } = new URL(url);
	if (kind === "domain") return hostname === value || hostname.endsWith(`.${value}`);
	if (kind === "url-prefix") return url.startsWith(value);
	if (kind === "regexp") return new RegExp(`^(?:${value.replaceAll("\\\\", "\\")})$`).test(url);
	return url === value;
}

// The rules for one address: Chromium doesn't know @-moz-document, so the
// blocks that fit are unwrapped and the others dropped.
function rulesFor(css, url) {
	css = css.replace(/\/\*[\s\S]*?\*\//g, "");
	let out = "", i = 0;
	for (;;) {
		const at = css.indexOf("@-moz-document", i);
		if (at < 0) return out + css.slice(i);
		const open = css.indexOf("{", at);
		let end = open + 1;
		for (let depth = 1; depth; end++) {
			if (css[end] === "{") depth++;
			else if (css[end] === "}") depth--;
		}
		const conditions = css.slice(at, open).matchAll(/(domain|url-prefix|url|regexp)\((["'])([\s\S]*?)\2\)/g);
		out += css.slice(i, at);
		if ([...conditions].some(([, kind, , value]) => fits(kind, value, url))) out += css.slice(open + 1, end - 1);
		i = end;
	}
}

async function compile(slug, url, overrides) {
	const src = readFileSync(join(ROOT, "styles", slug, "catppuccin.user.less"), "utf8");
	const body = src.slice(src.indexOf("==/UserStyle== */") + 17);
	const [line, lib] = body.match(/@import "(https:[^"]+)";/);
	const all = { ...settings(src), ...overrides };
	// An app of one's own is only styled at the addresses in its setting.
	if ("urls" in all) all.urls = new URL(url).host.replace(/[.:]/g, "\\$&");
	const vars = Object.entries(all).map(([k, v]) => `@${k}: ${v};`);
	const libText = await (await fetch(lib)).text();
	return rulesFor((await less.render(`${vars.join("\n")}\n${body.replace(line, () => libText)}`)).css, url);
}

// One fresh browser per picture, ended on every way out.
async function shoot(file, shot, css, light) {
	const profile = mkdtempSync(join(tmpdir(), "shoot-"));
	const port = 20000 + Math.floor(Math.random() * 20000);
	const chromium = spawn(process.env.CHROMIUM ?? "chromium", [
		"--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--lang=en-US",
		"--password-store=basic", "--disable-background-networking",
		`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, ...(shot.flags ?? []), "about:blank",
	], { stdio: "ignore", detached: true, env: { ...process.env, LANGUAGE: "en_US", TMPDIR: profile } });
	const gone = new Promise((r) => { chromium.once("exit", r); chromium.once("error", r); });
	// The helpers of the browser write to the profile until the end, so the
	// whole group goes.
	const stop = () => {
		try {
			process.kill(-chromium.pid, "SIGKILL");
		} catch {}
		rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
	};
	process.once("exit", stop);
	let socket;
	try {
		let tabs;
		for (let i = 0; i < 60 && !tabs; i++) {
			await sleep(250);
			tabs = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).catch(() => null);
		}
		if (!tabs) throw new Error("Chromium does not answer; set CHROMIUM to its path");
		socket = new WebSocket(tabs.find((t) => t.type === "page").webSocketDebuggerUrl);
		await new Promise((r) => { socket.onopen = r; });
		let id = 0;
		const waiting = new Map();
		socket.onmessage = (m) => {
			const d = JSON.parse(m.data);
			const w = waiting.get(d.id);
			if (!w) return;
			waiting.delete(d.id);
			clearTimeout(w.timer);
			d.error ? w.no(new Error(d.error.message)) : w.ok(d.result);
		};
		const send = (method, params = {}) => new Promise((ok, no) => {
			const call = ++id;
			const timer = setTimeout(() => waiting.delete(call) && no(new Error(`${method}: no answer`)), 20000);
			waiting.set(call, { ok, no, timer });
			socket.send(JSON.stringify({ id: call, method, params }));
		});
		const js = async (expression) => {
			const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
			if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description);
			return r.result.value;
		};
		await send("Page.enable");
		await send("Page.setBypassCSP", { enabled: true });
		await send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: SCALE, mobile: false });
		await send("Emulation.setEmulatedMedia", { features: [
			{ name: "prefers-color-scheme", value: light ? "light" : "dark" },
			{ name: "prefers-reduced-motion", value: "reduce" },
		] });
		const { errorText } = await send("Page.navigate", { url: shot.url });
		if (errorText) throw new Error(`${shot.url}: ${errorText}`);
		await sleep(shot.wait ?? 4000);
		const status = await js(`performance.getEntriesByType("navigation")[0].responseStatus`);
		if (status >= 400) throw new Error(`${shot.url} answers ${status}`);
		await js(`document.querySelectorAll(${JSON.stringify((shot.remove ?? ["#none"]).join(","))}).forEach((e) => e.remove())`);
		if (shot.run) {
			await js(shot.run.replaceAll("SCHEME", light ? "light" : "dark"));
			await sleep(shot.settle ?? 1500);
		}
		await js(`{ const s = document.createElement("style"); s.textContent = ${JSON.stringify(css)}; document.documentElement.append(s); }`);
		await sleep(1500);
		writeFileSync(file, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
	} finally {
		socket?.close();
		stop();
		await gone;
		process.off("exit", stop);
		rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
	}
}
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => process.exit(1));

// Headless Chromium hangs on a page now and then. A fresh one gets through.
async function again(take) {
	for (let left = 3; ; left--) {
		try {
			return await take();
		} catch (e) {
			if (!left) throw e;
			console.error(`once more: ${e.message}`);
		}
	}
}

const shots = JSON.parse(readFileSync(join(ROOT, "scripts", "shots.json"), "utf8"));
const slugs = process.argv.slice(2);
if (!slugs.length || slugs.some((s) => !shots[s])) {
	console.error(`usage: node scripts/shoot.mjs STYLE...\nstyles: ${Object.keys(shots).join(" ")}`);
	process.exit(2);
}
for (const slug of slugs) {
	const work = mkdtempSync(join(tmpdir(), "shots-"));
	const clean = () => rmSync(work, { recursive: true, force: true });
	process.once("exit", clean);
	const assets = join(ROOT, "styles", slug, "assets");
	mkdirSync(assets, { recursive: true });
	try {
		for (const [name, options] of [["default", {}], ["options", { squareCorners: "1", flat: "1" }]]) {
			const files = [];
			for (const flavor of FLAVORS) {
				const css = await compile(slug, shots[slug].url, { lightFlavor: flavor, darkFlavor: flavor, ...options });
				files.push(join(work, `${name}-${flavor}.png`));
				await again(() => shoot(files.at(-1), shots[slug], css, flavor === "latte"));
			}
			const write = (layout, out, width) => {
				const big = join(work, `${out}.webp`);
				execFileSync("catwalk", ["-l", layout, "-o", big, ...files]);
				execFileSync("magick", [big, "-resize", `${width}x>`, "-strip", "-quality", "86", join(assets, `${out}.webp`)]);
			};
			write("composite", name, 1600);
			if (name === "default") write("grid", "flavors", 2000);
		}
		console.log(`${slug}: ok`);
	} finally {
		clean();
		process.off("exit", clean);
	}
}
