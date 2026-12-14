# Proxmox VE Catppuccin

Catppuccin for the [Proxmox VE](https://www.proxmox.com/en/products/proxmox-virtual-environment/overview) web interface: the resource tree, grids, summaries, dialogs, menus, the task log and the gauges.

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/proxmox-ve/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension. Enter the address of your instance afterward, see [Setup](#setup).

![Proxmox VE in Latte, Frappé, Macchiato and Mocha, cut diagonally: the list of everything in the datacenter](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha. The names and addresses in the pictures are invented.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## Setup

Open the style's settings in Stylus and enter your hosts under **URLs of your Proxmox VE hosts**, without `https://` but with the port, for example `pve\.example\.com\:8006`. Put a backslash before every dot and colon. Stylus hands the value to Less as it is, so a bare dot or colon breaks the style, which Stylus then reports as empty, and in an IP address it changes the address without an error. Separate several hosts with commas.

## How the flavor is chosen

The style follows the theme picked in Proxmox (user menu, **Color Theme**): your Dark Flavor while **Proxmox Dark** is active, your Light Flavor with the **Light theme**. With **Auto**, Proxmox Dark is active while your system is dark, so the flavor follows the system.

## How it is built

Proxmox VE has no color variables. The style repeats every rule of Proxmox's stylesheets (the ExtJS "crisp" theme, Proxmox's own CSS and Proxmox Dark) that sets a color, with each color replaced by a palette variable: grays by lightness and use, blues by the accent and its tints, status colors by red, peach, yellow and green. It was generated from Proxmox VE 9.2.21; a later release with new rules may leave some of them stock.

The usage charts are drawn on a canvas, which CSS cannot color. The style puts an SVG filter over the canvas instead, which turns Proxmox's series colors into palette colors. Which filter a chart gets depends on the colors in its legend.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). What differs from Proxmox: the page, windows and menus are base, and the header with the logo, the resource tree, toolbars, table heads and fields are mantle. Windows, menus, lists that drop down and the loading box have an accent frame. Rows are surface0 under the pointer and surface1 when selected, where Proxmox tints them with the accent. The active tab has an accent line and accent text instead of a fill. The buttons of the toolbars rest on surface0. In the usage charts the first series is the accent, the second blue and the third teal, and pressure is yellow (some) and red (full). Checked boxes are the accent. Proxmox's blue buttons stay the accent, because the page does not tell a main button from the others.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding. Radio buttons keep their shape.
- **Flat** takes off the shadow under windows, menus and tips, and any blur. Focus rings, the accent line of the active tab and the dark layer behind a dialog stay, and so does the outline around the symbols of running guests, which keeps them readable on a row.

## Known gaps

- The filter over the usage charts knows the series colors of Proxmox VE 9.2. If a release changes them, the charts get colors between those of the palette. The areas are see-through, so they look darker than the legend, and the thin outlines in the memory chart are not colors of the palette.
- Tags with a color of your own keep it.
- The console (noVNC and xterm.js) keeps its own colors.
- The three buttons in the header (Documentation, Create VM, Create CT) and the user menu are blue buttons in Proxmox, so they are accent fills.
- The focus rings on a blue button in keyboard mode and the fill of a progress bar are still tints of the accent. The tree list that Proxmox's own navigation theme uses (`x-treelist-nav`) is not recolored by the guide, since Proxmox VE does not use it.
- Proxmox's icons are pictures tuned for its own light or dark background. With a dark flavor as the Light Flavor (or Latte as the Dark Flavor) some of them lose contrast.

## Verified

| Date | Proxmox VE | Pages | Result |
|---|---|---|---|
| 2026-10-29 | 9.2.21 | datacenter search grid, node summary, container summary, storage summary, permissions, the Create VM wizard, the task viewer, a context menu, the task list | No color outside the active flavor's palette on any visible element apart from the gaps above and the accent's hover shade, and no text below 3:1 contrast. Mocha, Frappé and Macchiato with Proxmox Dark, Latte with the Light theme. |
| 2026-12-13 | 9.2.21 | the login page, with its window, fields, buttons, the resource tree, the task tabs and the table head behind it; a menu, a tip, a message box and a loading box opened from the page, and a row, a column head and a menu item set to their hover and selected states | The colors of the guide and no text below 3:1 in Mocha and in Latte (also with the accent Yellow), and nothing round and no shadow left with both switches on. Only compiled, not seen: everything behind the login (grids with data, the node and guest summaries, wizards, the task viewer, charts, the warning and error rows, which were only tried on a made-up element), Frappé, Macchiato and Proxmox Dark with the Light Flavor, and the dialog of a warning, which has the accent frame and not peach. |
| 2026-12-13 (fix) | 9.2.21 | the login page with the real stylesheet: the header with the logo and the resource tree, with its row set to its hover state | The header and the tree are mantle and the hovered row surface0, in Mocha and in Latte, with both switches on and off. Only compiled: the selected row, and the date picker, whose hovered day is now surface0 and selected day surface1 in Proxmox Dark. |
| 2026-12-13 (signed in) | 9.2.27 | datacenter summary, node search, summary with all charts and ZFS, container summary and options, the user menu, the Create VM wizard, an edit dialog | In Mocha with Square corners: every surface and icon on the palette after the fixes of this day (charts, tags, check boxes, icons of menus and windows). The rules were tried in the page before they went into the style. Not seen: these pages in Latte, where only the login page was checked, and the warning and error rows of every list. |
| 2026-12-14 (signed in) | 9.2.27 | datacenter search | In all four flavors, with the default settings and with both options on, for the pictures: the colors of the guide, apart from a few icons of the menu (Ceph, SDN), which stay black in Latte. |
