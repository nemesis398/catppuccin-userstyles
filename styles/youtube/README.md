# YouTube Catppuccin

Catppuccin for YouTube: the main site, YouTube Studio, YouTube Music, the mobile site and players embedded in other websites. Unlike the official Catppuccin YouTube style, it maps every color YouTube defines, so nothing keeps YouTube's stock grays or red.

**Turn off the official Catppuccin YouTube style** (or delete it) before you install this one. Both apply to the same pages, and whichever Stylus loads last wins rule by rule.

[![Install with Stylus](../../docs/install.svg)](https://github.com/nemesis398/catppuccin-userstyles/raw/main/styles/youtube/catppuccin.user.less)

Needs the [Stylus](https://github.com/openstyles/stylus) extension.

![YouTube in Latte, Frappé, Macchiato and Mocha, cut diagonally: the page of a channel](assets/default.webp)

The default settings, with all four flavors in one picture: Latte, Frappé, Macchiato and Mocha.

![The same page with square corners and without shadows](assets/options.webp)

The same page with both options turned on, **Square corners** and **Flat**.

![Four whole pages, one in each flavor](assets/flavors.webp)

The whole page in each flavor, with the default settings.

## How the flavor is chosen

| Site | Flavor |
|---|---|
| www.youtube.com, studio.youtube.com | YouTube's own Appearance setting: Dark Flavor when YouTube is dark, Light Flavor when it is light |
| m.youtube.com | Your device's color scheme. The mobile site doesn't mark its theme in the page, so a theme set in YouTube against the device is not seen. The page still gets one consistent flavor. |
| music.youtube.com | Always the Dark Flavor. YouTube Music has no light theme. |
| Embedded players (youtube.com and youtube-nocookie.com) | Always the Dark Flavor, whatever the page around them looks like |

## Settings

| Setting | Default | Notes |
|---|---|---|
| Light Flavor | Latte | |
| Dark Flavor | Mocha | |
| Accent | Mauve | Takes the place of YouTube's red: the logo, the progress bar, the subscribe button and selected items. Red that means something (live, recording, errors, delete) stays Red. |
| Square corners | Off | See below. |
| Flat (no shadows or blur) | Off | See below. |

Captions keep the colors you set in the player. Thumbnails, video frames and artwork are not tinted; colors YouTube derives from artwork (Mix and playlist headers, mini game cards, the Music player page) take palette surfaces instead. The ambient glow around a video keeps its colors, but shows only where it is brighter than the page.

## Colors

Which color a part gets follows the [color guide](../../docs/colors.md). Three things differ. Thumbnails and the video are content and keep their own colors. Buttons and labels on top of them sit on see-through Mantle, so that they stay readable over any picture. And a page that shows several channels has an accent Subscribe button for each of them.

## Square corners and Flat

Two settings, both off by default.

- **Square corners** takes off the rounding. Avatars, status dots, radio buttons, spinners, the knob of a switch and the handles of the player's sliders keep their shape.
- **Flat** takes off shadows and blur, and makes the top bar and the backing of the player's buttons solid. The dark layer behind a dialog stays, and so do the shadows of words that sit directly on a video or picture.

## How it is built

YouTube draws most of its colors from custom properties: hashed tokens (`--t3e41d7b17b187f69`), `--yt-sys-color-*`, `--ytmusic-*` and the older Polymer `--light-theme-*` and `--dark-theme-*`. The rest are literal colors in its stylesheets. The block between the `generated` markers in `catppuccin.user.less` maps both to `var(--ctp-*)`:

- Grays go onto the ladder from crust to text by their contrast with YouTube's background. A gray YouTube keeps readable (3:1 or 4.5:1) stays readable in every flavor.
- Hues go to their palette color; YouTube's red goes to the accent unless the token or rule is about live, errors, recording or deleting.
- What a color is for goes before its shade. The `ROLES` table in `scripts/youtube-tokens.mjs` and the rules next to it say which tokens and rules are menus, buttons, states, frames or shadows, as the color guide names them. Change a mapping there and not in the block, or the next run undoes it. `npm test` runs a small sample of YouTube's own rules through the script, at least one for each kind of rule, and compares the result with what is written down for it. In the block itself it finds only tokens whose role has changed and colors a rule would still change. So after changing a rule, carry the change over into the block or run the script on new dumps; no test notices when that is forgotten.
- Transparency is kept with `color-mix()`.
- Tokens that YouTube keeps the same in both themes, and all literal rules, are mapped as in the dark theme. They sit on video and artwork, and so they match the player and follow the flavor.

The rest is in the hand rules of `#yt.rules()`: the logo, the live badge, the player's scrims and progress bar, and colors YouTube writes inline from artwork.

### Regenerating the tokens

When YouTube changes its colors, dump them again and rerun the generator.

1. Use a browser profile with no user styles and no extensions on YouTube. With this style on, the dump reads Catppuccin's colors instead of YouTube's, and other extensions' styles would end up in the public style. The snippet skips Stylus's styles and sheets from other hosts, but not every extension marks what it injects.
2. Paste `scripts/youtube-dump.js` into the DevTools console on the site. Each function copies its dump to the clipboard; save it under the name shown.
3. Tokens, once with YouTube's Appearance set to Dark and once set to Light (the second run returns both):

   | Site | Call | File |
   |---|---|---|
   | www.youtube.com, home page | `ctpDumpTokens("www")` | `tokens-www.json` |
   | studio.youtube.com, dashboard | `ctpDumpTokens("studio")` | `tokens-studio.json` |
   | music.youtube.com, home page (Dark only) | `ctpDumpTokens("music")` | `tokens-music.json` |

4. Literal rules, with the Appearance set to Dark:

   | Site | Call | File |
   |---|---|---|
   | www.youtube.com, home page | `ctpDumpRules("desktop", { only: /ytmainappweb/ })` | `rules-desktop.json` |
   | www.youtube.com, a watch page | `ctpDumpRules("player", { only: /www-player\.css/ })` | `rules-player.json` |
   | studio.youtube.com, dashboard | `ctpDumpRules("studio")` | `rules-studio.json` |
   | music.youtube.com, home page | `ctpDumpRules("music", { withTokens: true })` | `rules-music.json` |
   | m.youtube.com, a watch page (mobile user agent, dark theme) | `ctpDumpRules("mobile", { withTokens: true })` | `rules-mobile.json` |
   | an embedded player, top-level with a `Referer` header | `ctpDumpRules("embed", { withTokens: true })` | `rules-embed.json` |

   The counts change with the modules YouTube loads on a page, so the dumps behind the current block (884 desktop declarations, for one) are not reproducible to the line. The mobile site's tokens are the same as www's and need no dump of their own.

5. Rerun the generator with all dumps, then the checks:

   ```sh
   node scripts/youtube-tokens.mjs --write styles/youtube/catppuccin.user.less \
     tokens-www.json tokens-studio.json tokens-music.json \
     rules-desktop.json rules-player.json rules-music.json rules-studio.json rules-mobile.json rules-embed.json
   npm test
   npm run check -- youtube
   ```

## Not covered

- YouTube Kids and YouTube TV (tv.youtube.com).
- The Studio page of a single video, since the test channel has no videos.
- m.youtube.com signed in. It was checked signed out, with search results standing in for a feed.
- Live chat popped out into its own window was not checked separately from the chat beside the video.

## Known gaps

- Latte's light accents are mixed with Text, as the color guide says, so every one of them is readable as a button. On the progress bar some stay under 3:1. The played part sits on the track (Surface 0) and on the loaded part (Surface 1); text on the accent is Base. These are computed values:

  | Accent in Latte | Played part on the track | On the loaded part | Text on the accent |
  |---|---|---|---|
  | Mauve (default), Red, Maroon, Teal | 3.5 to 3.7:1 | 2.9 to 3.2:1 | 4.7 to 5.1:1 |
  | Blue, Gray, Green, Peach, Sapphire, Lavender | 3.1 to 3.2:1 | 2.6 to 2.7:1 | 4.2 to 4.4:1 |
  | Flamingo, Sky | 2.9 to 3.0:1 | 2.5:1 | 4.0 to 4.1:1 |
  | Rosewater, Pink, Yellow | 2.8:1 | 2.4:1 | 3.8:1 |

  In Frappé, Red on the loaded part is 2.7:1; every other dark-flavor pair is at least 3:1.
- The membership header in live chat is Base on Green in Latte (2.96:1).
- Captions, YouTube's Ask feature and SponsorBlock's segments are left as they are.
- The YouTube Music logo is an image and stays red and white.
- On a watch page of m.youtube.com the video's ambient glow shines through the top bar and tints it.
- Some tokens that only Studio uses have names that don't say what they are for. They keep the color of the nearest shade.

## Verified

The checks injected the compiled style and swept every visible element for colors outside the active flavor's palette and for text under 3:1 against its background, including gradients and over video frames.

| Date | Site | Pages | Result |
|---|---|---|---|
| 2026-11-13 | www.youtube.com | home, watch page (player, chapters, description, comments), live chat, Shorts, search, channel, subscriptions, history, account, notifications and account menus, Save to playlist, mini player, hover, focus and selected states | 0 off-palette and 0 under 3:1 in Mocha and in Latte (YouTube's Appearance set to Light), apart from the gaps above; home and watch page also in Frappé and Macchiato. Player controls and menus at least 4.1:1 over a bright and a dark frame. Accents Mauve, Red and Gray: progress bar at least 3.2:1 against its track. |
| 2026-11-13 | studio.youtube.com | dashboard, content, Insights, Community, Create menu, upload dialog | 0 off-palette, 0 under 3:1 in Mocha and Latte |
| 2026-11-13 | music.youtube.com | home, library, search, album, playlist, now playing with the player bar and queue | 0 off-palette, 0 under 3:1 in Mocha; spot checks in Frappé and Macchiato |
| 2026-11-13 | m.youtube.com | home, watch page, search, menu (signed out, mobile user agent) | 0 off-palette, 0 under 3:1 in Mocha and Latte, and in Mocha with YouTube forced to light; watch page in Frappé and Macchiato |
| 2026-11-13 | Embedded players | youtube.com/embed and youtube-nocookie.com/embed: idle, paused with controls, settings open | 0 off-palette, 0 under 3:1 in Mocha |
| 2026-12-13 | www.youtube.com | signed out: home and watch page in Mocha, search in Latte with the accent Yellow and in Frappé with the accent Green, the player's settings menu and the sign-in popover in Mocha, the Share dialog in Latte; watch page and search also with Square corners and Flat | 0 under 3:1. Nothing off-palette but the mixed accent and an ad's see-through hover layer. With both switches on, only the parts named above are round. |
| 2026-12-13 | www.youtube.com, older parts | signed out: the menu that sorts the comments, in Mocha and Latte, with and without both switches. The live badges, the delete button and the Premium badge on a test page with YouTube's class names, in Mocha and Latte | 0 under 3:1. The menu has the accent frame and no shadow with Flat. The emoji picker, the suggestions below a text field, the dialogs of the live chat and the dropdowns in Studio got the same frame, but were only compiled. |
| 2026-12-13 | music.youtube.com | signed out: home and search in Mocha, with and without both switches; search in Macchiato | 0 under 3:1; off-palette only see-through layers and YouTube's dimmed caption text |
| 2026-12-13 | m.youtube.com | signed out, mobile user agent: watch page in Mocha, watch page with both switches in Latte, search in Latte | 0 under 3:1, 0 off-palette |
| 2026-12-13 | Embedded players | youtube.com/embed, idle, in Mocha, with and without both switches | 0 under 3:1, 0 off-palette |
| 2026-12-13 | Everything else | Studio, live chat, Shorts, channel and account pages, toasts, tooltips, the menus of YouTube Music, everything that needs an account | Compiled only, not looked at since the move to the color guide |
