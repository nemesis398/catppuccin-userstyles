# UniFi OS Server Catppuccin

Catppuccin for [UniFi OS Server](https://ui.com) and its Network application: the dashboard, topology, devices and clients with their side panels, ports, AirView, insights, the system log, alarms, admins and the settings pages.

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/unifi-os-server/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension. Enter the address of your instance afterward, see [Setup](#setup).

![UniFi OS Server in Latte, Frappé, Macchiato and Mocha, cut diagonally: the dashboard of the Network application](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha. The names and addresses in the pictures are invented.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## Setup

Open the style's settings in Stylus and enter your servers under **URLs of your UniFi OS Servers**, without `https://` but with the port if it is not 443, for example `unifi\.example\.com` or `192\.0\.2\.10\:11443`. Put a backslash before every dot and colon. Stylus hands the value to Less as it is, so a bare dot or colon breaks the style, which Stylus then reports as empty, and in an IP address it changes the address without an error. Separate several servers with commas.

## How the flavor is chosen

The style follows UniFi's own theme setting (the half-moon button at the top right): your Dark Flavor with **Dark**, your Light Flavor with **Light**, and with **System** whichever your system uses.

## Colors

The colors follow the [color guide](../../docs/colors.md): the page is `base`, bars and cards are `mantle`, and menus, dialogs, drawers, popovers and toasts are `base` with a frame in the accent. A toast that warns has a `peach` frame, one that reports an error a `red` one. What differs:

- UniFi fills a selected row with a tint of its blue. Here it is `surface1`, like in every other style.
- The selected tab of a segmented control has blue words in UniFi. Here its words are `text`, and a 2 px line in the accent marks it.
- Tooltips and toasts are inverted in UniFi's light theme. Here they are not.
- The bar of symbols on the left is the outer navigation, so it is `crust`. The menu of the settings beside it and the panel that a row opens are `mantle`.
- The colors of the AirView channel map, the numbered palettes for charts, and the swatches stay tints of the palette color.

## Square corners and Flat

**Square corners** leaves round what says something by being round: avatars, status dots, radio buttons, the knobs of switches and sliders, spinners, and the markers on the map.

**Flat** removes shadows and blur and makes see-through panels solid. The accent frames, also those of drawers, the focus rings and the dark layer behind a dialog stay.

## How it is built

UniFi draws most of its colors from design tokens, and the style sets every token again, once for UniFi's light theme and once for its dark theme. A token or rule whose role is known (page, card, menu, field, row, button, words) takes the color the guide gives that role. What is left, mostly charts and numbered palettes, is mapped by its distance from the theme's background: grays onto the ladder from base to text, hues onto tints between the background, the palette color and the text.

The rest comes from UniFi's CSS modules and its CSS-in-JS, which write colors as literals. Those rules were collected from the running application in both themes and are repeated with the same selectors and the same specificity, so they win by coming later. It was generated from UniFi OS 5.1.42 with Network 10.6.109. The CSS-in-JS class names (`css-network-…`, `unifi-portal-…`) are hashes of their styles, so a component whose styles change in an update falls back to UniFi's own colors until the style is regenerated. For the large surfaces of Network 11.1, a block at the end of the style goes by the names of the parts instead, which outlast an update. A few parts have no name, such as the filter column of the devices and the framed cards of the dashboard, so an update can turn them gray again.

The style is large, about 900 KB, because it carries one rule for each of those components.

## Known gaps

- The charts on the dashboard and in the side panels and the timeline of the topology and the ports keep UniFi's colors, and so do the bars for traffic and retries. A canvas or the page's own inline colors draw them.
- The style was generated before Network 11.1. Small parts that are new in it can still be gray or blue.
- The rings around the pictures of access points keep UniFi's blue.
- User avatars keep their colors.
- UniFi's own pictures of devices are dark, so the ones under "Top Clients" are hard to see in the dark flavors.
- The picture of the servers on the login page is an image and keeps UniFi's colors.
- A dialog that warns or deletes has the accent frame, because its markup does not say how serious it is.
- With Square corners, a spinner or a round marker whose class name does not say what it is becomes square.
- In Latte, the labels on the filled bars of the dashboard (WiFi Connectivity, AP Radio TX Retries) stay at about 2.5:1 contrast. That is Latte's own green.
- Disabled controls stay faint on purpose, and so do the palest numbered text colors, which UniFi draws faint as well.
- The login page has no theme setting and is light, so it shows the Light Flavor (Latte by default) even with the system in dark mode.

## Verified

| Date | UniFi OS / Network | Pages | Result |
|---|---|---|---|
| 2026-10-29 | 5.1.42 / 10.6.109 | dashboard, topology, devices with a device panel (overview, statistics, settings and a dropdown), clients, ports, AirView, insights, system log, integrations, alarm manager, admins, settings (overview, WiFi, networks, high availability, system, control plane, identity) | No color outside the active flavor's palette on any visible element apart from the gaps above and the accent tints the style mixes itself, and no enabled text below 3:1 contrast apart from the Latte bars. Mocha, Frappé and Macchiato with the Dark theme, Latte with the Light theme. |
| 2026-12-13 | login page only | login page in Latte, in Mocha (dark theme set by hand) and in Latte with the Yellow accent and both switches on; a test page with the class names of buttons, badges, menus, dialogs, toasts, tooltips, fields, rows and tabs in both themes | Every surface on the palette, the main button (enabled by hand) readable in Mauve and Yellow, nothing round left on the login page. A second test page, in Mocha and Latte with both switches off and on, with the class names of hovered, active and selected table rows, the menu in a toast, popovers, side panel footers, drawers, date ranges and tabs: every part of a row has the color of the row, and drawers keep their frame with Flat. The pages behind the login were not looked at after the colors changed, they only compile. |
| 2026-12-13 (signed in) | 6.0.24 / 11.1.61 | dashboard, topology, devices and clients with their panels, ports, AirView, insights, system log, alarm manager, admins, settings (overview, system) | In Mocha with Square corners: the surfaces, the selected row, the panels, menus and buttons have the colors of the guide after the fixes of this day, apart from the gaps above. In Latte with UniFi's light theme, the same pages after another round of fixes (white filter columns and client panels, pale status words): no white part left, and no enabled text below 3:1 apart from the filled bars of the dashboard, the DFS chip there and colored words on a selected row. The hover colors of some rows were only compiled. |
| 2026-12-14 (signed in) | 6.0.24 / 11.1.61 | dashboard | In all four flavors, with the default settings and with both options on, for the pictures: the colors of the guide, apart from the gaps above. |
