# Apple Music Catppuccin

Catppuccin for Apple Music on the web ([music.apple.com](https://music.apple.com) and the beta): the sidebar, browse pages, album and playlist pages, the player and the upsell banner.

| Mocha | Latte |
|---|---|
| ![Mocha](assets/mocha.jpg) | ![Latte](assets/latte.jpg) |

## How the flavor is chosen

Apple Music has no appearance setting of its own on the web, so the style follows your system: Dark Flavor when it is dark, Light Flavor when it is light.

Album and playlist pages normally take a color from the artwork. The style keeps them on the flavor instead.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). It differs from before in these places: the sidebar and the player are mantle, hovered and selected rows are surface0 and surface1 instead of a tint of the accent, links are the accent, the country banner is base with an accent frame, and context menus draw their frame in the accent. In Latte a pale accent, and the orange, yellow and green that color words, are mixed 45 % toward text, and placeholders take overlay2.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding. Pictures of people keep their shape; the class names for those were guessed (`circle`, `avatar`, `profile`) and not seen live.
- **Flat** takes off shadows and blur and makes the glass tokens solid. The player and the volume popover sit in shadow roots, so their own blur and shadow stay.

## Known gaps

- The play and "more" buttons that appear over artwork keep Apple's translucent dark overlay, and text printed on editorial artwork stays white. Both sit on pictures.
- The music video player ships its own copy of the colors inside its shadow root and is not themed.
- With the system in light mode, Apple gives albums with light artwork a light theme of their own. The style maps it like the dark one, but that case was not seen live (see below).

## Verified

| Date | Pages | Result |
|---|---|---|
| 2026-10-29 | New (`/de/new`) and an album page with dark artwork, with the system in dark mode | No color outside the active flavor's palette on any visible element except the overlays on artwork listed above, in Mocha, Frappé, Macchiato and Latte. Latte was checked by building it as both flavors; Frappé and Macchiato by swapping the palette in the Mocha build. |
| 2026-12-13 | Beta, signed out: the New page with the sidebar, the upsell and the country banner | The colors of the guide and no text below 3:1 in Mocha and Latte with the yellow accent, and with both switches on in Mocha, apart from the overlays on artwork and the disabled Continue button. Album and search pages, context menus, the signed-in player, the sheet and the Latte album theme were not looked at; Frappé and Macchiato were only compiled. |
