# Claude Catppuccin

Catppuccin for [Claude](https://claude.ai).

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/claude/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension.

![Claude in Latte, Frappé, Macchiato and Mocha, cut diagonally: the start page](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha. The names of the chats and projects in the pictures are invented.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## How the flavor is chosen

The style follows Claude's appearance setting (Settings, Appearance). **Dark** uses your Dark Flavor, **Light** your Light Flavor, and **System** follows your OS. Code blocks, which Claude keeps dark in both of its modes, follow the flavor too.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md): the page and menus on base, the sidebar and the message box on mantle, hovered rows on surface0, selected rows on surface1, main buttons in the accent, warnings in peach.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding. Avatars, status dots, radio buttons and the knob of a switch stay round.
- **Flat** takes off shadows and blur. The dark layer behind a dialog stays.

## Known gaps

- The canvas and the toolbars around an artifact have the colors, the artifact itself keeps its own. With **Square corners** on, shapes drawn on the canvas stay as they are.
- That part was fitted to one design canvas. Other kinds of artifacts, such as documents, use the same tokens but were not looked at.
- The standalone Claude Design (claude.ai/design) is not themed any more. Claude closes it on 2026-12-14.
- The pixel mascot on the start page of Claude Code keeps its orange and gray.
- Claude changes its design tokens often. The style was last fitted to build `2b4f74e89f` (2026-12); a newer build can leave parts in Claude's own colors until the style catches up.
- The code highlighter's colors are matched literally. A color Claude adds later shows as plain text until it is mapped.
- If you also run the official [Claude Catppuccin](https://github.com/catppuccin/userstyles/tree/main/styles/claude) style, turn one of them off. They style the same tokens.

## Verified

| Date | Claude build | Pages | Result |
|---|---|---|---|
| 2026-10-29 | `c06301b817` | new chat page, a chat with code blocks, Claude Design start page | No color outside the active flavor's palette on any visible element in Mocha, Frappé, Macchiato (dark mode) and Latte (light mode). Claude Design's muted thumbnail background and pressed links use shades mixed from the palette on purpose. |
| 2026-12-02 | `2b4f74e89f` | new chat page, a chat with code blocks, Claude Design start page | Mocha (dark mode) on all three pages and Latte on the chat page: no color outside the palette on any visible element, apart from shades the style mixes from it on purpose (tint scales, the lightest gray steps). Latte was checked by switching the page's `data-mode` in place, not through Claude's setting. Frappé and Macchiato were only compiled. |
| 2026-12-13 | not read | new chat page, projects, a project thread, the model menu, the menu of the message box, search | The colors of the guide in Mocha, and both switches on. The changed rules were added to the page next to the installed style, not through Stylus. Latte on the new chat page, by switching the page's `data-mode`: no text of Claude's own below 3:1, apart from small colored icons and a shortcut under the pointer. Frappé, Macchiato, Claude Design, Settings, Customize and Plugins were not looked at; the style compiles in all four flavors. |
| 2026-12-13 | not read | the bar and the canvas of an artifact opened on its own | The bar in Mocha on the live page. The canvas only on a test page rebuilt from its colors and classes, in Mocha and Latte with the switches on and off. |

## Credits

Structure and the code-block colors are derived from [catppuccin/userstyles](https://github.com/catppuccin/userstyles), `styles/claude` (MIT, © Catppuccin Org).
