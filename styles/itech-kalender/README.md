# ITECH-Kalender Catppuccin

Catppuccin for the class calendars of the Berufliche Schule ITECH Hamburg ([itech-bs14.codeberg.page/ITECH-Kalender](https://itech-bs14.codeberg.page/ITECH-Kalender/)): the year, month, week and day views, the event cards and the menu. Event categories keep their distinct colors, mapped onto the palette.

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/itech-kalender/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension.

![ITECH-Kalender in Latte, Frappé, Macchiato and Mocha, cut diagonally: the week view](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## How the flavor is chosen

The calendar has no dark mode of its own, so the style follows your system: Dark Flavor when it is dark, Light Flavor when it is light. Printing keeps the calendar's own light print style.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). What differs from before: the menu, dialogs and toasts are base with an accent frame, the class badge and today's marker take your accent, and the seasonal banner is a link on mantle instead of green. In Latte, category colors that carry words (titles, countdowns, badges) are mixed toward text so that they can be read.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding, pills and round buttons included. The dots of events and impulses keep their shape.
- **Flat** takes off the shadows of cards, badges, dialogs and toasts. Today's ring, the flow markers and the frames of staff tags stay.

## Known gaps

- QR codes keep a white background, so phones can still scan them.
- Event cards stay on surface0, because they sit on the mantle of their day column.
- Staff tags are tinted with their own color, so they are mixed colors, not palette colors.

## Verified

| Date | Pages | Result |
|---|---|---|
| 2026-10-29 | A class calendar: year, month, week (a holiday week and a full week) and day view, expanded event cards, the menu | No color outside the active flavor's palette on any visible element, in Mocha, Frappé, Macchiato and Latte. |
| 2026-11-13 | A class calendar, week view with empty days | The "Keine Termine" placeholder of an empty day kept the site's gray from its inline style; it now takes Subtext0. Otherwise no color outside the palette and no text under 3:1 contrast, in Mocha. |
| 2026-12-13 | A class calendar (week, month, the opened menu; event cards expanded in January) | The colors of the guide and no text below 3:1 in Mocha and in Latte, also with Latte and the yellow accent and with both switches on. The staff tags and the filled badge are mixes, as described above. Frappé and Macchiato, the year and day views, dialogs, toasts and the tooltip of a staff tag were only compiled. |
