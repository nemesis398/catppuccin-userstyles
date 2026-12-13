# Hostinger Catppuccin

Catppuccin for [Hostinger](https://www.hostinger.com)'s control panel, hPanel: the home page, websites, domains and DNS, e-mail, VPS, the API page, the marketplace and the account settings.

## How the flavor is chosen

The style follows hPanel's own theme setting: your Dark Flavor in dark mode, your Light Flavor in light mode.

## How it is built

hPanel draws its colors from design tokens that point at a set of primitive colors. The style sets the primitives again, one set for each mode, and maps each by its distance from that mode's background: grays onto the ladder from base to text, Hostinger's purple to the accent, the other hues to their palette color. Text on filled colors (buttons, badges) takes the palette's dark text. The rules hPanel writes with literal colors were generated from its stylesheets as of 2026-10-29.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). What differs from before: in hPanel's light mode the page is now base and the cards, fields and tables are mantle (they were the other way round), the popover and the toast are base with an accent frame, the legacy danger, success and warning colors are red, green and peach (they were pink, teal and yellow), and in Latte the warning text is mixed toward the text color. The dark mode keeps its ladder, where the page is base and the card is mantle by the same mapping.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding. Avatars, radio buttons, the knob of a switch, status dots and spinners keep their shape, found by their class names.
- **Flat** takes off blur, and the shadows of popovers, toasts, modals, dropdowns and cards. Rings drawn as a shadow stay.

## Not covered

- www.hostinger.com uses the same tokens but only has a light mode, and it puts white text on dark artwork next to white sections. Mapped by tokens, that text disappears in the dark flavors, so the website is left out.
- The login page on auth.hostinger.com was not checked.

## Known gaps

- Which hPanel token is a card and which is the page was not seen on a signed-in page, which Cloudflare blocks for a headless browser. The swap in the light mode follows hPanel's usual white cards on a gray page. The classes of the popover, toast, tooltip and field frame were taken from the style's existing rules, so they may miss parts of hPanel.
- Square corners and Flat look for parts by `class*=` names (avatar, toggle, modal, dropdown, toast) and may miss some or catch others.
- Promotional banners keep their artwork.
- In Latte, a few red, pink and peach labels (expiry dates, notification counts, "most popular" tags) stay between 2:1 and 3:1 contrast. That is Latte's own red, pink and peach.

## Verified

| Date | Pages | Result |
|---|---|---|
| 2026-10-29 | home, websites, domains, DNS, e-mail, VPS, API, marketplace, billing, account settings | No color outside the active flavor's palette on any visible element, apart from promotional artwork. No text below 3:1 contrast in Mocha, Frappé and Macchiato with the dark mode, and only the gaps above in Latte with the light mode. |
| 2026-11-13 | home | The referral pill's "2×" multiplier, new since the first check, was light on light in dark mode (1.4:1); its circle now takes the accent and the text the on-accent color (9.2:1 in Mocha). No other text below 3:1, in Mocha. |
| 2026-12-13 | a hand-made page with hPanel's tokens, no signed-in page | The colors of the guide and no text below 3:1 in Mocha and in Latte with the yellow accent, in the light mode, and with both switches on (the avatar stayed round). Compiled only: the dark mode, Frappé and Macchiato, and every real hPanel page. |

No screenshots, because the account shows private domains and servers.
