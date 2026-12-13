# Catppuccin userstyles

[Catppuccin](https://catppuccin.com) themes for the [Stylus](https://github.com/openstyles/stylus) browser extension, for sites the [official collection](https://github.com/catppuccin/userstyles) doesn't cover. Every style offers all four flavors and every accent, with Mocha and Mauve as the default.

## Styles

| Style | Sites | Install |
|---|---|---|
| [AdGuard Home](styles/adguard-home) | your instances (URLs setting) | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/adguard-home/catppuccin.user.less) |
| [Ansible Docs](styles/ansible-docs) | docs.ansible.com | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/ansible-docs/catppuccin.user.less) |
| [Apple Music](styles/apple-music) | music.apple.com, beta.music.apple.com | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/apple-music/catppuccin.user.less) |
| [Authelia](styles/authelia) | your portals (URLs setting) | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/authelia/catppuccin.user.less) |
| [Claude](styles/claude) | claude.ai, including the canvas around an artifact | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/claude/catppuccin.user.less) |
| [Element](styles/element) | app.element.io and your own instances (URLs setting) | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/element/catppuccin.user.less) |
| [Forgejo](styles/forgejo) | your instances (URLs setting), not codeberg.org | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/forgejo/catppuccin.user.less) |
| [Hostinger](styles/hostinger) | hpanel.hostinger.com | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/hostinger/catppuccin.user.less) |
| [ITECH-Kalender](styles/itech-kalender) | itech-bs14.codeberg.page/ITECH-Kalender | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/itech-kalender/catppuccin.user.less) |
| [ITECH Moodle](styles/itech-moodle) | moodle.itech-bs14.de | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/itech-moodle/catppuccin.user.less) |
| [LanguageTool](styles/languagetool) | languagetool.org | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/languagetool/catppuccin.user.less) |
| [NetBird](styles/netbird) | app.netbird.io and your own dashboards (URLs setting) | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/netbird/catppuccin.user.less) |
| [Proxmox VE](styles/proxmox-ve) | your hosts (URLs setting) | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/proxmox-ve/catppuccin.user.less) |
| [UniFi OS Server](styles/unifi-os-server) | your servers (URLs setting) | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/unifi-os-server/catppuccin.user.less) |
| [YouTube](styles/youtube) | youtube.com, Studio, Music, m.youtube.com, embeds | [Install](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/youtube/catppuccin.user.less) |

## Install

1. Install [Stylus](https://github.com/openstyles/stylus) for your browser.
2. Click a style's install link above. Stylus opens the style and offers to install it.
3. Stylus checks the link for updates, so a fixed style reaches you on its own.

## Settings

Open a style's settings in Stylus (the gear next to its name) to pick:

- **Light Flavor** and **Dark Flavor**: which flavor is used when your system, or the site's own theme switch, is light or dark. The defaults are Latte and Mocha.
- **Accent**: the color for links, buttons and highlights. The default is Mauve. Latte darkens an accent that is too pale to read.
- **Square corners** and **Flat**: no rounding, and no shadows or blur. Both are off at first.

Styles for self-hosted apps (AdGuard Home, Authelia, Element, Forgejo, NetBird, Proxmox VE, UniFi OS Server) also have a **URLs** setting. Enter the address of your instance there without `https://`, with a backslash before every dot and colon, for example `git\.example\.com` or `192\.0\.2\.10\:8006`. Separate several with commas. Stylus hands the value to Less as it is, so a bare dot or colon breaks the style or changes the address.

## Reporting a broken style

Sites change their markup, and a style can stop working overnight. Each style's README says when it was last verified and against which version of the site. If a style no longer fits, [open an issue](https://github.com/nemesis398/catppuccin-userstyles/issues) with the page, the flavor and a screenshot.

## Development

```sh
npm ci
npm run check            # every style
npm run check -- claude  # one style
```

`scripts/check.mjs` checks each style's header, compiles it once for every flavor, every accent and each of the two switches, rejects any color that doesn't come from the Catppuccin palette, and refuses private hostnames and addresses. A line that has to hold a literal color, such as a selector that matches the site's own inline style, carries a `ctp-allow` comment.

[docs/colors.md](docs/colors.md) says which color goes where, with a picture. Every style follows it.

The styles follow the layout and the template of [catppuccin/userstyles](https://github.com/catppuccin/userstyles), so any of them can move upstream with little change.

## License

[MIT](LICENSE). The palette and the `lib` the styles import are by [Catppuccin](https://github.com/catppuccin), also under MIT.
