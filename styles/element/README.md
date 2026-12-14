# Element Catppuccin

Catppuccin for [Element Web](https://github.com/element-hq/element-web), the Matrix client, on [app.element.io](https://app.element.io) and on your own instances.

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/element/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension. For an instance of your own, enter its address afterward, see [Setup](#setup).

![Element in Latte, Frappé, Macchiato and Mocha, cut diagonally: a room](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha. The pictures show a test server with invented people.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## Setup

app.element.io works right away. For an instance of your own, open the style's settings in Stylus and enter it under **URLs of your own Element instances**, without `https://`, for example `chat\.example\.com`. Put a backslash before every dot and colon. Stylus hands the value to Less as it is, so a bare dot or colon breaks the style, which Stylus then reports as empty, and in an IP address it changes the address without an error. Separate several instances with commas, and add the port if it is not the default one (`localhost\:8080`).

Element Desktop is not covered, because Stylus is a browser extension.

## How the flavor is chosen

The style follows Element's own theme (Settings, Appearance): your Light Flavor with the light and the high-contrast light theme, your Dark Flavor with the dark one. With **Match system theme**, Element picks light or dark from your system, and the style follows that.

The theme previews in those settings each show the flavor of their theme, so you see both before you switch.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). What is special here:

- The space panel is the outer navigation, so it is crust. The room list, the room header, the composer and the panel on the right are mantle, and messages are on base. A thread in that panel shows messages, so it is base too.
- In the bubble layout, your own messages are surface0 and everybody else's are mantle.
- Where Element draws a border around a menu or a notice, that border takes the accent. Around the rest, dialogs included, the frame is drawn without taking up room.
- A message that mentions you keeps its yellow tint, also under the pointer.
- The bar with the buttons on a message and the window of a call that floats over the page keep a gray frame, because they are tools and not menus.

## Square corners and Flat

Two settings, both off by default.

**Square corners** takes the rounding off panels, message bubbles, buttons, text fields, checkboxes, menus, dialogs, counters and the avatars of spaces. These stay round, because the shape says what they are:

- radio buttons
- the knob of a switch (its track turns square)
- presence dots, unread dots and the dot of a running recording
- the avatars of people and rooms, with the rings and badges on them
- the pin and your own position on a map

**Flat** takes off shadows and the blur behind the rim of a dialog, which becomes solid. Frames, focus rings and the marker on a selected message stay, and so does the dark layer behind a dialog. The blur on a spoiler and behind a call on hold stays too, because it hides something.

## How it is built

Element resolves its theme to a class on `<body>`, `cpd-theme-light` or `cpd-theme-dark` with an `-hc` variant of each. Its design system, Compound, sets a scale of steps per hue on that class and derives its colors for text, icons, borders and backgrounds from those. The style fills the scales per flavor and then the few roles that need another step: the panels, the fields, and the rows under the pointer.

- Compound's green is Element's brand color, so the green scale holds your accent. Where green means success or "online", it is the palette's green.
- The names of people take green, sky, pink, mauve, maroon and peach. The default avatars take the same six, as text on a tint.
- In Latte, a light hue that is used for words or carries them is mixed 45% toward text. That goes for a light accent too, so buttons and links stay readable.
- White text and icons on filled buttons take crust, or base in Latte, like all text on a filled color.
- The rest of the style repeats the rules that carry colors of their own: the sign-in page, older dialogs, code blocks and tables in messages, calls, shadows and the map's controls.

Element keeps its CSS in cascade layers. The style sits outside of them, so it wins without `!important`. Only the square corners have to beat an `!important` of Element's, and they do it from a layer of their own.

## Known gaps

- In Latte with a light accent, a link drops below 3:1 on surface0 and surface1, so in your own bubbles and on a row that is selected or under the pointer. On the page and on mantle it stays above.
- Element gives a notice that warns no class of its own, so it has the accent frame and not a peach one. Only Element's error dialog has a red frame.
- Element's logo on the sign-in page stays green. It is an image, and so are the previews of Labs features and the map itself.
- QR codes stay black on white, so every device can scan them.
- Element Call, widgets and integrations are pages of their own inside a frame. The style reaches only the bar around them.
- With a custom theme from your instance's config, the style takes your Light or Dark Flavor by the theme's `is_dark` and replaces its `compound` colors. Parts that the style leaves to Element and that use the theme's older `colors` keep those. This is read from Element's code, not tried.
- Compound's class names carry a hash that changes between releases. The style matches only the part before it, but an Element update can still rename one.
- Calls, shared locations and the image viewer are styled from Element's stylesheets. Nobody has looked at them yet.

## Verified

The first row is the state before the color guide and **Flat**. The others are the current one.

| Date | Element Web | Pages | Result |
|---|---|---|---|
| 2026-12-13 | 1.12.36 | sign-in, registration and welcome page; a room with replies, code, a table, a file, a poll and mentions, in the modern and the bubble layout; thread, message menu, emoji picker, composer, room info, members, profile, search, invite, space and home page, the dialog for a new room, all tabs of the settings, two of the room settings | No color outside the active flavor's palette on any visible element, apart from shades the style mixes from it on purpose, and no text below 3:1 contrast: Mocha with the dark theme, Latte with the light one, and Mocha with square corners. Frappé, Macchiato and Latte with the high-contrast theme passed the same check on a smaller set of pages, and with **Match system theme** a room passed on a dark and on a light system. With yellow as the accent in Latte, text on filled colors is at 2.31:1. |
| 2026-12-13 | 1.12.36 | on app.element.io: sign-in and registration. On test pages built from Element's stylesheets and class names: space panel, room list, room header, messages in both layouts, composer, right panel and thread, menus, drop-down lists, notices, tooltip, fields, buttons, alerts, a settings dialog, search and an error dialog | In Mocha, and in Latte with yellow as the accent: no color off the palette apart from the mixes, and no text below 3:1 except on a disabled button. With both switches on (Mocha) only avatars and the knob of a switch were round, and no shadow was left. Maps, calls, polls, files and the room settings are only compiled. |
| 2026-12-13 (signed in) | app.element.io | a room with messages, also under the pointer, the room info, the emoji picker, the user menu, the quick settings and the settings dialog | In Mocha with Square corners: everything has the colors of the guide, nothing had to change. |

The first row was checked on an Element Web of our own with a local test server and invented users, with the compiled style added to the page rather than through Stylus. app.element.io served the same version, 1.12.36, on that day, but nobody signed in there for this check.
