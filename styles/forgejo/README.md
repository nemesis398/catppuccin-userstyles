# Forgejo Catppuccin

Catppuccin for self-hosted [Forgejo](https://forgejo.org) instances, without installing a theme on the server. It loads Catppuccin's own [Gitea and Forgejo theme](https://github.com/catppuccin/gitea) for your flavor and accent, and adds the colors that are specific to Forgejo: the Actions log and its terminal colors, runner status dots, danger buttons, the counter on an active tab and the checkerboard behind image diffs.

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/forgejo/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension. Enter the address of your instance afterward, see [Setup](#setup).

![Forgejo in Latte, Frappé, Macchiato and Mocha, cut diagonally: a repository](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha. The pictures show a test copy with invented data.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## Setup

Open the style's settings in Stylus and enter your instance under **URLs of your Forgejo instances**, without `https://`, for example `git\.example\.com`. Put a backslash before every dot and colon. Stylus hands the value to Less as it is, so a bare dot or colon breaks the style, which Stylus then reports as empty, and in an IP address it changes the address without an error. Separate several instances with commas, and add the port if it is not the default one (`localhost\:3000`).

codeberg.org is not matched. Use Catppuccin's [Codeberg style](https://github.com/catppuccin/userstyles/tree/main/styles/codeberg) there.

## How the flavor is chosen

The style follows your system: Dark Flavor when it is dark, Light Flavor when it is light. It replaces whichever built-in theme is selected in your Forgejo account settings, so that choice no longer matters.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). It differs from Catppuccin's theme, which puts the page on crust and menus on surface0: here the page and menus are base, menus have an accent frame, and the header, cards, code and fields are mantle.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding. Avatars, status dots, radio buttons and the knob of a switch keep their shape.
- **Flat** takes off shadows and blur. The dark layer behind a dialog stays.

## Known gaps

- In Latte, yellow and green code stays below 3:1 contrast, as low as 1.9:1 on a changed line. Those are Latte's own colors, set by the Catppuccin theme.

- The language bar on a repository's home page keeps the usual per-language colors.
- Repository labels keep the colors they were created with.

## Verified

| Date | Forgejo | Pages | Result |
|---|---|---|---|
| 2026-10-29 | 17.0.0 | dashboard, repository home, pull request and Actions lists, a commit diff, a file view, an Actions run with its log | No color outside the active flavor's palette on any visible element in Mocha, Frappé, Macchiato and Latte, apart from the language bar and the accent shades that the Catppuccin theme derives itself (checked checkboxes, the primary button's border, help text). |
| 2026-12-13 | 17.0.1 | repository home, a commit diff, a file view, an empty issue list, the menus of the header and of a button | The colors of the guide and no text below 3:1 in Mocha with both switches on. Latte on the repository home and the diff, with only the gap above. The changed rules were added to the page next to the installed style, not through Stylus. Dialogs, toasts, tooltips, message boxes and the Actions log were not looked at; Frappé and Macchiato were only compiled. |
