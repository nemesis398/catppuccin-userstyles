# ITECH Moodle Catppuccin

Catppuccin for the Moodle of the Berufliche Schule ITECH Hamburg ([moodle.itech-bs14.de](https://moodle.itech-bs14.de)).

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/itech-moodle/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension.

## How the flavor is chosen

The style follows the site's own dark mode, which sets `data-bs-theme` on `<html>`. In dark mode it uses your Dark Flavor. Light mode stays the site's own unless you tick **Also theme the site's light mode** in the style's settings; then it uses your Light Flavor.

## The site's dark mode toggle is gone

Since early November 2026, the site no longer shows its dark mode toggle and never sets `data-bs-theme`, so the page stays light and the style has nothing to follow. The site's dark CSS is still there. [`dark-mode.user.js`](dark-mode.user.js) sets the attribute before the page draws:

1. Install a userscript manager such as Violentmonkey.
2. In Chromium 138 and later, open the manager's details page in the extensions settings and turn on **Allow user scripts**. Without it, no userscript runs.
3. [Install the script](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/itech-moodle/dark-mode.user.js) and reload Moodle.

To go back to light mode, turn the script off. The "Light mode" button that reappears in the top right does nothing.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). What differs from before: warnings are peach instead of yellow, plain information is blue, menus, dialogs, popovers and toasts are base with an accent frame, hovered rows are surface0 and selected rows surface1 instead of the accent, fields are mantle, marked text is the accent, and the login page is base with a mantle card. In Latte, filled state colors and state words are mixed toward text so that they can be read. The third setting, **Also theme the site's light mode**, stays.

## Square corners and Flat

Two settings, both off by default, and both only apply where the style does (dark mode, and light mode if you ticked the checkbox).

- **Square corners** takes off the rounding. People's avatars, radio buttons, the knob of a switch, spinners and the dots of the question navigation keep their shape.
- **Flat** takes off the shadows of menus, dialogs, cards, blocks and the navigation. Focus rings stay.

## Known gaps

- The video player keeps its own colors.
- The yellow of the quiz comment box and of the group event border are left as they were, because what they mean is unclear.
- The bubble of your own messages is still an accent tint.

## Verified

| Date | Pages | Result |
|---|---|---|
| 2026-10-29 | dashboard, a course page with sections, activity links and an embedded video | No color outside the active flavor's palette on any visible element, apart from the video player, in Mocha, Frappé and Macchiato (dark mode) and Latte (light mode with the checkbox ticked). |
| 2026-11-03 | dashboard, a course page | Dark mode set by `dark-mode.user.js` in Violentmonkey 2.50.0: the site's dark CSS and Mocha apply on both pages. |
| 2026-12-13 | A test page built from the classes in the style (navbar, tabs, card, buttons, badges, alerts, fields, list rows, menu, popover, toast, tooltip, dialog, table, progress) | No color outside the palette apart from tints and Latte mixes, and no text under 3:1, in Mocha and in Latte; Latte with the yellow accent and both switches on shows no leftover rounding but the exceptions, and Flat leaves the marker of the open course page. The real site was not reachable without a login (every address answers 404), so no real page was looked at: the login page, the course page, the gradebook, the editor, the quiz and the calendar were only compiled. |

No pictures yet. Every page behind the login shows a student's name and courses, and the server didn't answer when the pictures of the other styles were taken.
