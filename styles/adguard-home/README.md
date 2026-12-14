# AdGuard Home Catppuccin

Catppuccin for the [AdGuard Home](https://github.com/AdguardTeam/AdGuardHome) web interface: the dashboard with its statistics cards and charts, the query log, filters, settings, clients and the setup guide.

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/adguard-home/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension. Enter the address of your instance afterward, see [Setup](#setup).

![AdGuard Home in Latte, Frappé, Macchiato and Mocha, cut diagonally: the dashboard](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha. The pictures show a test copy with invented data.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## Setup

Open the style's settings in Stylus and enter your instances under **URLs of your AdGuard Home instances**, without `http://` but with the port if it is not 80, for example `dns\.example\.com` or `192\.0\.2\.53\:3000`. Put a backslash before every dot and colon. Stylus hands the value to Less as it is, so a bare dot or colon breaks the style, which Stylus then reports as empty, and in an IP address it changes the address without an error. Separate several instances with commas.

## How the flavor is chosen

The style follows AdGuard Home's own theme setting (at the bottom of every page): your Dark Flavor with **Dark**, your Light Flavor with **Light**, and with **Auto** whichever your system uses.

## How it is built

AdGuard Home keeps most of its colors in variables, and the style sets them per flavor. The rest comes from the Tabler and Bootstrap CSS underneath, which writes colors as literals: every rule of AdGuard's stylesheet that sets a color is repeated in its original order, with each literal replaced by a palette variable. It was generated from AdGuard Home v0.107.79.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). It differs from AdGuard's own look, which puts the page on a darker step than its cards: here the page is base, and cards, fields, the header and the footer are mantle. Menus, dialogs and popovers are base with an accent frame, and a toast is base framed in red (an error) or the accent. AdGuard's green is its brand, so it is the accent: the active tab (also under the pointer), the "Save" and "Add" buttons (`btn-success`). The page field and the page-size select under a table are mantle with a surface2 frame and the accent on focus, like every field. Other buttons, the gray and the outlined ones too, rest on surface0 and go to surface1 under the pointer. The brightness filters AdGuard's dark theme puts on buttons, tabs and icons are off, because they would shift the palette. Warnings are peach and information is blue. In Latte, a pale accent and the light hues that color words are mixed 45% toward text.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding. Avatars with their status dot, status and unread dots, radio buttons, the knob of a switch and the spinner of a button keep their shape.
- **Flat** takes off shadows and blur and makes the "no data" panel of a table solid. Frames, focus rings, the sort marker in a table head and the dark layer behind a dialog stay.

## Known gaps

- `btn-primary` and `btn-success` are both the accent now. Where a page has both, only the label tells them apart.
- The yellow of a query log row (`logs__row--yellow`) stays yellow, because it was not possible to see what it marks. The colored hues of Tabler's utility classes (`bg-yellow`, `text-green`) keep their hue.
- A hue used as a word in Latte is mixed toward text, so it reads, and no longer looks like the pure color of the palette.

## Verified

| Date | AdGuard Home | Pages | Result |
|---|---|---|---|
| 2026-10-29 | v0.107.79 | dashboard, query log, filters, settings, DNS settings, clients, setup guide | No color outside the active flavor's palette on any visible element, and no text below 3:1 contrast apart from the gap above. Mocha, Frappé and Macchiato with the Dark theme, Latte with the Light theme. |
| 2026-12-13 | v0.107.79 style, login page of a running instance | the login page with the real stylesheet, in Mocha and in Latte (also with the yellow accent and with both switches on), and a test page built from the classes of this style: header with tabs, cards, buttons, fields, alerts, a table, pagination, list group, menus, popover, dialog, toasts and tooltips | The colors of the guide and no text below 3:1 in Mocha and Latte. With both switches on only radio buttons and the knob of a switch stay round. Behind the login, the dashboard, query log, settings and the real dialogs were not seen, only compiled. Frappé and Macchiato were only compiled. The accent frame of toasts, tooltips, the nested menu and the tool's own outlines were read from computed styles, not from a real page. |
| 2026-12-13 (fix) | v0.107.79 | the same login page, with a test page of the active tab and the table's page field and select | The active tab in the accent and the page field and select in mantle with a surface2 frame, in Mocha and in Latte, with both switches on and off, no text below 3:1. The tab under the pointer and the focus frame of the field were not tried, only compiled. |
| 2026-12-13 (signed in) | v0.107.79 | dashboard, query log with a row's menu and the details of an answer, settings, clients, setup guide | In Mocha with Square corners, and the settings and clients also in Latte: the colors of the guide after the fixes of this day (quiet buttons, checked boxes, the filters of the dark theme). The frame of the menu that pauses the protection was only compiled. |
