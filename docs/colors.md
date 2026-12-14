# Color Guide

Which Catppuccin color goes where in these styles. One color has one meaning, on every site. The meanings come from the desktop the styles are used on, [ravnix](https://github.com/nemesis398/ravnix), so a website looks like one more window of it.

![Every color with its meaning, and a sample page in all four flavors](colors.svg)

The rules name Catppuccin's colors, so they hold for all four flavors. The picture shows all four with the default accent.

## Surfaces

| Part of the page | Background | Frame |
|---|---|---|
| Page, main content | `base` | none |
| Sidebar, header, footer, toolbar | `mantle` | none; the step in color separates them |
| A second, outer navigation (Element's column of spaces) | `crust` | none |
| Card, table head, code block | `mantle` | 1 px `surface0` if the site draws one |
| Text field, select | `mantle` | 1 px `surface2`, the accent on focus |
| Menu, dialog, popover, toast | `base` | 1 px accent; `peach` on a warning, `red` on an error |
| Tooltip | `mantle` | 1 px `surface0` |

- The page is `base` even where a site puts light cards on a darker page. Take the part's job, not the site's order of grays.
- Only what floats gets an accent frame. A card lies in the page and doesn't float.
- A site that draws no border gets none, floating parts excepted.

## Rows and buttons

| Part | Color |
|---|---|
| Hovered row | `surface0` |
| Selected row | `surface1`, with a 2 px accent marker if the site has one |
| Active tab | accent marker or accent text |
| Main button | accent, with `crust` text (`base` in Latte) |
| Other buttons | `surface0`, 1 px `surface2` if the site draws a border |
| Delete button | `red`, with the same text color as the main button |
| Marked text | accent, with the same text color as the main button |

Rows are never tinted with the accent. A list has at most one accent fill. A button that rests on `surface0` goes to `surface1` under the pointer.

My own sites, such as runeknowledge.de, fill the active tab with the accent, like the active workspace on the desktop. It's the only accent fill of the bar.

## Text

`text` is for reading, `subtext1` for labels, `subtext0` for dates and captions, `overlay1` for placeholders, `overlay0` for what is disabled. Links are the accent.

## States

| Color | Means |
|---|---|
| `peach` | a warning |
| `red` | an error, or an action that deletes |
| `yellow` | waiting |
| `green` | it worked, or it is running |
| `blue` | busy, or plain information |

A state box is its color at 15% on `base`, with `text` for the words. The other hues (`teal`, `pink`, `lavender`, `sky`, `sapphire`, `maroon`, `flamingo`, `rosewater`) carry no state. They are for categories, charts, names and code.

A site's brand color becomes the accent. The logos of other companies keep their colors.

## Latte

Latte's hues are darker than its page, but not always dark enough to read. As text on `base`, `yellow` reaches 2.3:1, `peach` 2.6:1 and `green` 3.0:1.

- Mix a light hue 45% toward `text` when it colors words. Keep it pure for icons and fills.
- Placeholders and disabled text take `overlay2` (3.5:1) instead of `overlay1` and `overlay0`.
- The same goes for the accent. Mauve, red, blue and gray stay pure. Every other accent is mixed 45% toward `text`, wherever it appears, so that `base` text on a button reaches at least 3.7:1 and not 2.3:1.
- A warning or success color that is filled and carries words is mixed the same way.

## The two switches

Every style has both, off by default. `scripts/check.mjs` fails a style without them.

- **Square corners** (`squareCorners`) takes off the rounding. Radio buttons, the knob of a switch, status dots, people's avatars and map pins stay round, because the shape says what they are.
- **Flat** (`flat`) takes off shadows and blur, and makes see-through surfaces solid. The dark layer behind a dialog stays.

Stylus can't reach into a closed shadow root. A part of a site that sits in one keeps its look, and the style's README names it.

## Changing a rule

The picture is drawn from the table in `scripts/color-guide.mjs`. Change the rule here and there, then run `node scripts/color-guide.mjs`.
