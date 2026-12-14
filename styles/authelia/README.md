# Authelia Catppuccin

Catppuccin for the [Authelia](https://www.authelia.com) portal: the sign-in page, the second-factor pages and the user settings with their security and two-factor sections.

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/authelia/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension. Enter the address of your instance afterward, see [Setup](#setup).

![Authelia in Latte, Frappé, Macchiato and Mocha, cut diagonally: the sign-in page](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha. The pictures show a test copy with invented data.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## Setup

Open the style's settings in Stylus and enter your portals under **URLs of your Authelia portals**, without `https://`, for example `auth\.example\.com`. Put a backslash before every dot and colon. Stylus hands the value to Less as it is, so a bare dot or colon breaks the style, which Stylus then reports as empty, and in an IP address it changes the address without an error. Separate several portals with commas, and add the port if it is not the default one (`localhost\:9091`).

## How the flavor is chosen

The style follows Authelia's `theme` setting: your Light Flavor with `light`, your Dark Flavor with `dark`, `grey` and `oled`. With `auto`, Authelia picks light or dark from your system, and the style follows that.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). It differs from the stock mapping in these places: fields are mantle with a surface2 frame, Logout and the other secondary buttons rest on surface0, dialogs and toasts are base with an accent frame (peach on a warning, red on an error), tooltips are mantle, and warnings are peach instead of yellow. In Latte a pale accent, and the green and peach of success and warning buttons, are mixed 45 % toward text, so the words on them can be read.

## How it is built

Since 4.39 the portal has been built with Tailwind, and Authelia sets its colors as variables per theme on the `data-theme` attribute of both `<html>` and `<body>`. The style sets those variables per flavor: the page and menus in base, cards in mantle, their borders in surface0, buttons and focus rings in your accent. Authelia's pink-red secondary color (the Logout and Methods buttons) becomes maroon, because Latte's pink stays below 3:1 on the page. Success, warning, error and info take green, peach, red and blue.

Some colors bypass those variables and are set by hand:

- The status icons derive their colors with `oklch(from ...)`, which leaves the palette. They take the palette color directly.
- Toasts derive theirs the same way. They are set by hand: base, a frame by level, text in the text color, and the icon in the color of its level.
- The password strength bar sets its colors inline, from weak to strong: red, peach, yellow, teal, green.
- The one-time password countdown dial is an SVG with fixed colors.
- The security key hand and the push notification phone draw black, because they have no fill of their own. They take the text color.
- White text and icons on filled buttons take crust, or base in Latte, like all text on a filled color.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding. The switch keeps its shape. The QR code, the icons and the countdown dial are SVG and are not rounded to begin with.
- **Flat** takes off shadows and blur. The focus ring and the dark layer behind a dialog stay.

## Known gaps

- The QR code for registering a one-time password stays black on white, so every authenticator app can still scan it. Its loading spinner stays white.
- Some of Authelia's green and amber text follows your system's dark mode rather than the portal's theme. With the `light` theme on a dark system it shows in the Dark Flavor's green and yellow on Latte. Authelia itself does the same.
- The hover state of the filled buttons is the button's color at 70 % over the page, which Authelia sets itself. It is a blend, not a palette color.

## Verified

| Date | Authelia | Pages | Result |
|---|---|---|---|
| 2026-11-14 | 4.39.28 | sign-in, one-time password, settings, security, two-factor settings | No color outside the active flavor's palette on any visible element, and no text below 3:1 contrast, in Mocha, Frappé and Macchiato with the `dark` theme and Latte with `light`. Toasts, the strength bar, the countdown dial, the security key and push icons and the legacy security key notice were checked on a test page built from Authelia's own stylesheets and class names, not on the live portal. |
| 2026-12-13 | 4.39 | the sign-in page, live | The colors of the guide and no text below 3:1 in Mocha, Latte, and Latte with the yellow accent, with both switches on. Dialog, toast, tooltip, secondary and outlined buttons, the delete and success buttons, the switch and a card were checked on a test page built from Authelia's own stylesheet and class names, in Mocha and Latte. The second-factor pages, settings and the other pages were not looked at; Frappé and Macchiato were only compiled. |
