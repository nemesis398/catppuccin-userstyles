# NetBird Catppuccin

Catppuccin for the [NetBird](https://netbird.io) dashboard, on app.netbird.io and on self-hosted instances: the Control Center graph, peers, access control, network routing, DNS, team, activity and settings.

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/netbird/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension. For an instance of your own, enter its address afterward, see [Setup](#setup).

![NetBird in Latte, Frappé, Macchiato and Mocha, cut diagonally: the list of peers](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha. The names and addresses in the pictures are invented.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## Setup

app.netbird.io works without setup. For a self-hosted dashboard, open the style's settings in Stylus and enter it under **URLs of your self-hosted NetBird dashboards**, without `https://`, for example `netbird\.example\.com`. Put a backslash before every dot and colon. Stylus hands the value to Less as it is, so a bare dot or colon breaks the style, which Stylus then reports as empty, and in an IP address it changes the address without an error. Separate several dashboards with commas, and add the port if it is not the default one (`localhost\:8080`).

## How the flavor is chosen

NetBird's dashboard has only a dark theme, so the style follows your system: Dark Flavor when it is dark, Light Flavor when it is light.

## How it is built

The dashboard is styled with Tailwind, which writes its colors as literals. Every rule of its stylesheets that sets a color is repeated in its original order with a palette variable: grays by their distance from the page background onto the ladder from base to text, NetBird's orange to the accent, the other hues to their palette color. Tailwind's opacity variables keep working. The logo's white wordmark is redrawn in the flavor's text color. It was generated from dashboard v2.95.0. Since v2.97 the dashboard is built with Tailwind 4, which reads its colors from variables, so the style sets those as well.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). What differs from before: toasts, dialogs, menus and lists are base with an accent frame (peach on a warning, red on an error), fields are mantle with a surface2 frame, the header, the side menu, table heads and cards are mantle, other buttons go to surface1 under the pointer, selected rows are surface1, and the brand tints are the accent instead of red. In Latte, a pale accent and the hues used as words are mixed toward the text color so that they can be read.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding. Pills and avatars (`rounded-full`), radio buttons, the knob of a switch, spinners and the handles of the Control Center graph keep their shape.
- **Flat** takes off shadows and blur, and makes the header solid. Focus rings and frames stay.

## Known gaps

- In Latte, the yellow initials on user avatars, the "Ctrl+K" hint in the search field and the "You" badge stay below 3:1 contrast. That is Latte's own yellow and sky.
- The yellow text that NetBird sets inline stays yellow.
- With the yellow accent in Latte, accent text on surface0 (the initials on an avatar) stays under 3:1.
- Disabled text is overlay0, as the guide says, and reads under 3:1 on surface0.
- The small logo on narrow screens keeps NetBird's orange.
- On the sign-in page of a self-hosted instance (`/oauth2/…`), the logos of identity providers keep their colors.

## Verified

| Date | Dashboard | Pages | Result |
|---|---|---|---|
| 2026-10-29 | v2.95.0 (management v0.81.4) | Control Center, peers, policies, groups, posture checks, networks, routes, nameservers, zones, users, audit events, settings | No color outside the active flavor's palette on any visible element in Mocha, Frappé, Macchiato and Latte, and no text below 3:1 contrast in the dark flavors. In Latte, the gaps above. |
| 2026-12-13 | app.netbird.io, scripts of the sign-in page | No signed-in page. Only the colors compiled for all flavors and accents; a hand-made page with NetBird's own class names (header, buttons, field, dialog, menu, tooltip, toast, badge) in Mocha, Frappé and Latte with the yellow accent, and with both switches on. | The colors of the guide, and no text below 3:1 apart from the gaps above. Which part of the real dashboard uses which class was read from its scripts, not seen: the table head, cards and the sidebar were not checked. Selected and hovered rows were only compiled. |
| 2026-12-13 (signed in) | v2.97.0 (management v0.83.1) | peers, access control, settings and the menus on a self-hosted instance; its sign-in page | The dashboard in Mocha with Square corners: the colors of the guide after the fixes of this day (header, side menu, table heads, cards, banner, selected entries). The peers and the settings were looked at again with the finished style installed. The sign-in page in Mocha and Latte with both switches on: every color on the palette, no text below 3:1. |
| 2026-12-14 (signed in) | v2.97.0 (management v0.83.1) | peers | In all four flavors, with the default settings and with both options on, for the pictures: the colors of the guide, nothing had to change. |

The first row was checked on a self-hosted instance.
