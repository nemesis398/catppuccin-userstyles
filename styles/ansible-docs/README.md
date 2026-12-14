# Ansible Docs Catppuccin

Catppuccin for [docs.ansible.com](https://docs.ansible.com). The site runs three engines under one domain, and the style covers all three:

- the Sphinx docs (the Ansible package docs, collections, module and plugin pages, most `/projects/` pages), including the Read the Docs flyout, search and notifications,
- the landing pages (`/`, users, ecosystem and the other Nikola pages),
- the MkDocs Material docs (Ansible Lint, Navigator, Molecule, the dev tools and the other MkDocs projects).

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/ansible-docs/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension.

![Ansible Docs in Latte, Frappé, Macchiato and Mocha, cut diagonally: the page of a module](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## How the flavor is chosen

- **Sphinx docs and landing pages** have no dark mode of their own, so they follow your system: Dark Flavor when it is dark, Light Flavor when it is light.
- **MkDocs docs** have their own light/dark toggle in the header, and the style follows it: Light Flavor for the light scheme, Dark Flavor for the dark one.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). What differs from before: menus and the result list of the search are base with an accent frame, rows under the pointer are surface0 and never tinted with the accent, fields are mantle with a surface2 frame, the main button is the accent with crust text (base in Latte), the sidebar header and the MkDocs footer are mantle, and a notice or admonition for a warning is peach and for success green. The strip of the Ansible network at the top of the Sphinx docs stays crust, as the second, outer navigation.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding. Radio buttons, spinners and the Material option inputs keep their shape.
- **Flat** takes off shadows and blur, and makes the hero band of the landing page solid. The dark layer behind the mobile menu stays, and so does the solid fade under the sticky titles of the MkDocs sidebar.

## Known gaps

- Diagrams and screenshots in the docs are pictures and keep their colors.
- Buttons in the Sphinx docs keep the theme's faint white bevel at the top edge, unless Flat is on.
- The Read the Docs flyout is in a closed shadow root where the site uses it, so only the colors it takes from variables follow the guide.
- On the landing page the band with the install command stays surface0, and the hero card stays base on its mantle band.

## Verified

| Date | Pages | Result |
|---|---|---|
| 2026-10-29 | Sphinx: Getting started, `ansible.builtin.copy` module; landing page `/`; MkDocs: Ansible Lint home and the `yaml` rule page, both schemes | No color outside the active flavor's palette on any visible element, in Mocha, Frappé, Macchiato and Latte. In Mocha, all 1,542 color declarations of the earlier Mocha-only style render the same. |
| 2026-12-13 | Sphinx: the Ansible documentation home; landing page `/`; MkDocs: Ansible Lint home. A test page with the classes of Read the Docs buttons, notices, a dropdown menu and a field, and one with Material's buttons | The colors of the guide in Mocha and Latte, no text below 3:1, no round corner or shadow left with both switches on apart from the exceptions above. Latte with the Yellow accent: the main buttons are readable, 3.7:1 and more as computed from the mix. The changed rules were injected by a script, not through Stylus. Frappé and Macchiato, the Sphinx dropdown and button rules on a real page, the MkDocs search popover and the pages in the dark scheme of Material were not looked at. |
