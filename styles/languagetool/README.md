# LanguageTool Catppuccin

Catppuccin for [languagetool.org](https://languagetool.org): the editor, its sidebar and error cards, and the in-page widgets.

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/languagetool/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension.

![LanguageTool in Latte, Frappé, Macchiato and Mocha, cut diagonally: the editor](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## How the flavor is chosen

The style follows LanguageTool's own appearance setting (Settings, Appearance). **Dark** uses your Dark Flavor, **Light** your Light Flavor, and **Default** follows your system.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). The website's own blue, green and orange buttons and links become your accent, tooltips are mantle with a quiet frame, and fields are mantle with a surface2 frame. In Latte a pale accent is mixed 45 % toward text, so the words on a button can be read.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding. The toggle switch, avatars, notification dots and the dots before a mistake keep their shape.
- **Flat** takes off shadows and blur. Cards and menus keep the 1 px frame that dark mode already draws in place of a shadow.

## Known gaps

- The mascot illustrations are pictures and keep their colors.
- The small clock icon next to the selected document in the document list stays blue. It sits on the same element as the title, so recoloring it would recolor the title too.
- The sign-in page's blue panel and the cookie dialog (a third party, Cookiebot) keep their colors, as do the small arrows beside menu links, which are pictures.
- The lines under mistakes are drawn on a canvas and keep LanguageTool's red, yellow and purple.
- Signed out, the website is always light and shows your Light Flavor. With a dark flavor there, its black icons are hard to see. Its own dark mode has white ones.
- The `lt-*` widget tokens only apply where the LanguageTool add-on puts its widgets on a languagetool.org page. None of its elements were on the pages looked at, so that part was only compiled.
- The LanguageTool browser extension on other sites is not covered.

## Verified

| Date | Site build | Pages | Result |
|---|---|---|---|
| 2026-10-29 | `app-en.js` id `d113b2aa` | editor (empty and with spelling, grammar and article errors), sidebar, error card, suggested fix | No color outside the active flavor's palette on any visible element, in Mocha, Frappé, Macchiato and Latte, light and dark mode. |
| 2026-12-13 | `app-en.js` id `1d104d4f` | the start page with the example editor, the sign-in page | The colors of the guide and no text below 3:1 in Mocha and Latte, and in Latte with the yellow accent and Mocha with both switches on, on the start page apart from the cookie dialog. The signed-in editor, the error card, dialogs and menus were not looked at; Frappé and Macchiato were only compiled. |
| 2026-12-14 | the start page with its new light background | the start page with the example text, in all four flavors, with both switches off and on | The glow at the top takes the accent. Text reaches at least 4.5:1 even on its strongest corner, calculated with the Mauve accent. The bar under the editor was light gray in the dark flavors and takes base now, and the dots before a mistake have the colors of the palette. The dark flavors were seen with LanguageTool's own dark mode switched on by hand. |
