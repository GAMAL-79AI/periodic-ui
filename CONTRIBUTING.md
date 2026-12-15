# Contributing to Periodic UI

Thanks for helping. Small, focused pull requests are easiest to review.

## Good first contributions

- **A better theme for one element.** If an element's theme feels wrong, change the rule in `theme.js` that causes it, not a one-off override. Say in the pull request which property drove the change.
- **A new export format.** Add an entry to `PUI.EXPORTS` in `export.js` with an `id`, `label`, `file` and `make(theme)` function. Ideas: Figma variables JSON, SCSS, Panda CSS, UnoCSS, CSS-in-JS objects.
- **Data fixes.** Element data lives in `elements.js`. Please cite a source (IUPAC, NIST or a textbook) for corrections.
- **Accessibility.** Keyboard, screen reader and contrast fixes are always welcome.

## Rules

1. Keep it static. No build step, no framework, no runtime dependencies. It must keep working from `index.html` on GitHub Pages.
2. Run `npm test` before you open a pull request. It checks contrast for all 118 elements in both modes and that every export is valid.
3. Every theme must stay distinct. The test prints how many distinct themes there are; it should stay at 118.
4. Fonts must come from Google Fonts. If you add a family, add its weights to `FONTS` in `theme.js`.

## Running locally

```bash
npx serve .
npm test
```

By contributing you agree that your work is released under the MIT licence.
