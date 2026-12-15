# Periodic UI

**Every element is a design system.** Click any of the 118 elements and the whole page re-themes with that element's palette, type pair, corners, shadows and texture. Then copy it as CSS variables, Tailwind or shadcn/ui tokens.

![Periodic UI demo](demo.gif)

**Live:** https://gamal-79ai.github.io/periodic-ui/

## Why

Theme generators usually start from a random colour. Periodic UI starts from chemistry, so every theme has a reason. Gold is dark, serif and machined. Neon glows. Chlorine is loud and sharp. Uranium is brutal. No two of the 118 themes are the same.

![Gold, the theme that opens first](screenshot.png)

## How an element becomes a theme

| Decision | Comes from |
| --- | --- |
| Hue | The element's colour (Jmol convention, real colour for gold, copper, caesium, sulfur, neon and fluorine to iodine). Grey and white elements take their category's hue. |
| Saturation | Electronegativity. Elements that pull electrons hard are vivid, soft metals are muted. Noble gases have none, so they glow. |
| Light or dark | Radioactive elements, liquids, noble gases and heavy period-6 metals are dark. Everything else is daylight. |
| Type pair | The element's category, varied by its place in that category. Precious metals get serifs. Halogens get condensed display type. Synthetic superheavies get pixel and mono faces. |
| Corners | Block and group. Soft alkali metals are round, machined d-block metals get sharper with each period, halogens and actinides are square. |
| Shadow | State at room temperature. Gases are flat, liquids are glossy, solids are machined, soft, calm or brutal. |
| Density | Period. Light atoms breathe, heavy atoms are compact. |
| Texture | State and radioactivity: dots for gases, rings for liquids, a lattice for crystals, stripes for decay. |

Every colour pair is checked for readable contrast (body text at least 7:1, buttons and muted text at least 4.5:1) in both light and dark modes.

## Export formats

- **CSS variables**: `:root` in the mode you are previewing, plus the other mode as a class.
- **Tailwind v4 + shadcn/ui**: a drop-in `globals.css` with `:root`, `.dark` and `@theme inline`, using shadcn's token names (`--background`, `--primary`, `--chart-1` and the rest).
- **Tailwind v3**: a `tailwind.config.js` `theme.extend` block.
- **Design tokens**: JSON in the W3C design tokens format, both modes included.

Every export includes the Google Fonts stylesheet for the theme's fonts.

## Use it

No build step and no dependencies. Open `index.html`, or serve the folder:

```bash
npx serve .
```

Link straight to an element with its symbol: `index.html#Au`, `index.html#Ne`.

| Key | Does |
| --- | --- |
| Arrow keys | Move through the table |
| Space | Play through the elements |
| R | Random element |

URL options: `?mode=light` or `?mode=dark` to force a mode, `?play` to start playing, `?speed=1200` to set milliseconds per element, `?clean` to hide the controls.

## Record a demo

Open `index.html?play&clean&speed=1400#H`, set the browser zoom so the hero and the table fit on one screen, and screen-record 15 to 20 seconds. That clip is what goes on X.

## Deploy on GitHub Pages

Push the repo, then go to **Settings → Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`. The site is static, so that is all it needs.

## Develop

- `elements.js`: the 118 elements and their properties.
- `theme.js`: the rules that turn an element into a theme.
- `export.js`: the export formats.
- `app.js`: the page.
- `style.css`: the page styles, all driven by the theme's CSS variables.
- `npm test` checks every theme for contrast and every export for valid output (needs Node 18+).

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

Made by [79 Elements](https://x.com/GAMAL79AI). Gold is element 79.

Element colours follow the Jmol/CPK convention. Elements 110 to 118 have no agreed colour, so they continue its ramp. Fonts come from Google Fonts and are under the SIL Open Font License.

## Licence

MIT. See [LICENSE](LICENSE).
