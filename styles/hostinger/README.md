# Hostinger Catppuccin

Catppuccin for [Hostinger](https://www.hostinger.com)'s control panel, hPanel: the home page, websites, domains and DNS, e-mail, VPS, the API page, the marketplace and the account settings.

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/hostinger/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension.

![Hostinger in Latte, Frappé, Macchiato and Mocha, cut diagonally: the home page](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha. The domains in the pictures are invented.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## How the flavor is chosen

The style follows hPanel's own theme setting: your Dark Flavor in dark mode, your Light Flavor in light mode.

## How it is built

hPanel draws its colors from design tokens that point at a set of primitive colors. The style sets the primitives again, one set for each mode, and maps each by its distance from that mode's background: grays onto the ladder from base to text, Hostinger's purple to the accent, the other hues to their palette color. Text on filled colors (buttons, badges) takes the palette's dark text. The rules hPanel writes with literal colors were generated from its stylesheets as of 2026-10-29.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). What differs from before: in both modes the page is base and the cards, fields, tables and the side menu are mantle (they were the other way round), the main button is the accent and the others rest on surface0, everything that floats (the popover, the toast, the action menu, the date picker and any menu, list box or dialog) is base with an accent frame, the legacy danger, success and warning colors are red, green and peach (they were pink, teal and yellow), and in Latte the warning text is mixed toward the text color.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding. Avatars, radio buttons, the knob of a switch, status dots and spinners keep their shape, found by their class names.
- **Flat** takes off blur, and the shadows of popovers, toasts, modals, dropdowns and cards. Rings drawn as a shadow stay.

## Not covered

- www.hostinger.com uses the same tokens but only has a light mode, and it puts white text on dark artwork next to white sections. Mapped by tokens, that text disappears in the dark flavors, so the website is left out.
- The login page on auth.hostinger.com was not checked.

## Known gaps

- The classes of the popover, toast, action menu, date picker, tooltip and field frame were taken from the style's existing rules, and modals, dropdowns and drawers are found by their ARIA role (`dialog`, `alertdialog`, `menu`, `listbox`), so they may miss parts of hPanel or frame a part that only carries such a role.
- Square corners and Flat look for parts by `class*=` names (avatar, toggle, modal, dropdown, toast) and may miss some or catch others.
- Promotional banners keep their artwork.
- In Latte, a few red, pink and peach labels (expiry dates, notification counts, "most popular" tags) stay between 2:1 and 3:1 contrast. That is Latte's own red, pink and peach.

## Verified

| Date | Pages | Result |
|---|---|---|
| 2026-10-29 | home, websites, domains, DNS, e-mail, VPS, API, marketplace, billing, account settings | No color outside the active flavor's palette on any visible element, apart from promotional artwork. No text below 3:1 contrast in Mocha, Frappé and Macchiato with the dark mode, and only the gaps above in Latte with the light mode. |
| 2026-11-13 | home | The referral pill's "2×" multiplier, new since the first check, was light on light in dark mode (1.4:1); its circle now takes the accent and the text the on-accent color (9.2:1 in Mocha). No other text below 3:1, in Mocha. |
| 2026-12-13 | a hand-made page with hPanel's tokens, no signed-in page | The colors of the guide and no text below 3:1 in Mocha and in Latte with the yellow accent, in the light mode, and with both switches on (the avatar stayed round). Compiled only: the dark mode, Frappé and Macchiato, and every real hPanel page. |
| 2026-12-13 (fix) | the same hand-made page, with a popover, an action menu, a dialog, a list box and a date picker | Each is base with a 1 px accent outline, in Mocha with the dark mode and in Latte with the light mode, and the outline stays with Flat on (seen in a screenshot of Mocha). Compiled only: the real hPanel classes of modals and dropdowns, and the action menu below 768px, which keeps its backdrop and gets no frame. |
| 2026-12-13 (signed in) | home, VPS, the account menu | In Mocha with Square corners, and home and VPS also in Latte: page, cards, menus and buttons have the colors of the guide after the fixes of this day. Billing was seen in Mocha with the finished style. |
| 2026-12-14 (signed in) | home | The header of the light mode was hPanel's brand purple and is mantle now, and the quiet button on a recommendation was text on text in Latte and is surface0 now. Seen in all four flavors, with the default settings and with both options on. Their color under the pointer was only compiled. |
