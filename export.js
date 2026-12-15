/*
 * Periodic UI: exports a generated theme as code people can paste.
 */
(function (root) {
  const PUI = (root.PUI = root.PUI || {});

  const ORDER = ['background', 'foreground', 'card', 'cardForeground', 'popover', 'popoverForeground', 'primary',
    'primaryForeground', 'secondary', 'secondaryForeground', 'muted', 'mutedForeground', 'accent', 'accentForeground',
    'destructive', 'destructiveForeground', 'border', 'input', 'ring', 'chart1', 'chart2', 'chart3', 'chart4', 'chart5'];
  const kebab = (k) => k.replace(/([A-Z])/g, '-$1').replace(/(\d)/, '-$1').toLowerCase();

  function header(t, extra) {
    const el = t.element;
    return `/* Periodic UI · ${el.symbol} ${el.name} (element ${el.z}) · ${t.traits.join(', ')}${extra ? '\n   ' + extra : ''} */`;
  }
  const varsBlock = (colors, indent) => ORDER.map((k) => `${indent}--${kebab(k)}: ${colors[k]};`).join('\n');
  
  function shared(t, indent) {
    return [
      `--font-display: ${t.fonts.displayStack};`,
      `--font-body: ${t.fonts.bodyStack};`,
      `--font-mono: ${t.fonts.monoStack};`,
      `--font-display-weight: ${t.fonts.displayWeight};`,
      `--heading-case: ${t.fonts.headingCase};`,
      `--heading-tracking: ${t.fonts.headingTracking};`,
      `--radius: ${t.shape.radius}px;`,
      `--radius-control: ${t.shape.control}px;`,
      `--border-width: ${t.shape.border}px;`,
      `--shadow: ${t.shape.shadowCss};`,
      `--space: ${t.space}px;`
    ].map((l) => indent + l).join('\n');
  }

  function css(t) {
    const native = t.mode, alt = native === 'dark' ? 'light' : 'dark';
    return `${header(t, `${native === t.nativeMode ? 'Native' : 'Chosen'} mode is ${native}. Add class="${alt}" to <html> for the ${alt} version.`)}
@import url("${PUI.googleFontsUrl(t)}");

:root {
  color-scheme: ${native};
${varsBlock(t[native], '  ')}
${shared(t, '  ')}
}

.${alt} {
  color-scheme: ${alt};
${varsBlock(t[alt], '  ')}
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-body);
}

h1, h2, h3 {
  font-family: var(--font-display);
  font-weight: var(--font-display-weight);
  text-transform: var(--heading-case);
  letter-spacing: var(--heading-tracking);
}
`;
  }

  function tailwind4(t) {
    const native = t.nativeMode;
    const tip = native === 'dark' ? `${t.element.name} is designed dark: add class="dark" to <html>.` : 'Add class="dark" to <html> for dark mode.';
    const colorLines = ORDER.map((k) => `  --color-${kebab(k)}: var(--${kebab(k)});`).join('\n');
    return `${header(t, `Tailwind CSS v4 + shadcn/ui globals.css. ${tip}`)}
@import url("${PUI.googleFontsUrl(t)}");
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

:root {
${varsBlock(t.light, '  ')}
  --radius: ${t.shape.radius}px;
}

.dark {
${varsBlock(t.dark, '  ')}
}

@theme inline {
${colorLines}
  --font-display: ${t.fonts.displayStack};
  --font-sans: ${t.fonts.bodyStack};
  --font-mono: ${t.fonts.monoStack};
  --radius-sm: calc(var(--radius) * 0.5);
  --radius-md: calc(var(--radius) * 0.75);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.5);
  --radius-control: ${t.shape.control}px;
  --shadow-element: ${t.shape.shadowCss};
  --spacing: ${t.space}px;
}

@layer base {
  * { @apply border-border; }
  body { @apply bg-background text-foreground font-sans; }
  h1, h2, h3 {
    font-family: var(--font-display);
    font-weight: ${t.fonts.displayWeight};
    text-transform: ${t.fonts.headingCase};
    letter-spacing: ${t.fonts.headingTracking};
  }
}
`;
  }

  function tailwind3(t) {
    const c = t.colors;
    const pairs = {
      background: `'${c.background}'`, foreground: `'${c.foreground}'`,
      card: `{ DEFAULT: '${c.card}', foreground: '${c.cardForeground}' }`,
      popover: `{ DEFAULT: '${c.popover}', foreground: '${c.popoverForeground}' }`,
      primary: `{ DEFAULT: '${c.primary}', foreground: '${c.primaryForeground}' }`,
      secondary: `{ DEFAULT: '${c.secondary}', foreground: '${c.secondaryForeground}' }`,
      muted: `{ DEFAULT: '${c.muted}', foreground: '${c.mutedForeground}' }`,
      accent: `{ DEFAULT: '${c.accent}', foreground: '${c.accentForeground}' }`,
      destructive: `{ DEFAULT: '${c.destructive}', foreground: '${c.destructiveForeground}' }`,
      border: `'${c.border}'`, input: `'${c.input}'`, ring: `'${c.ring}'`,
      chart: `{ 1: '${c.chart1}', 2: '${c.chart2}', 3: '${c.chart3}', 4: '${c.chart4}', 5: '${c.chart5}' }`
    };
    const q = (s) => s.replace(/"/g, "'").split(', ').map((p) => (p.startsWith("'") ? p : `'${p}'`)).join(', ');
    return `// Periodic UI · ${t.element.symbol} ${t.element.name} (element ${t.element.z}) · ${t.mode} · Tailwind CSS v3
// Fonts: add this to your HTML <head>
// <link rel="stylesheet" href="${PUI.googleFontsUrl(t)}">

/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
${Object.entries(pairs).map(([k, v]) => `        ${k}: ${v},`).join('\n')}
      },
      fontFamily: {
        display: [${q(t.fonts.displayStack)}],
        sans: [${q(t.fonts.bodyStack)}],
        mono: [${q(t.fonts.monoStack)}],
      },
      borderRadius: {
        lg: '${t.shape.radius}px',
        md: '${Math.round(t.shape.radius * 0.75)}px',
        sm: '${Math.round(t.shape.radius * 0.5)}px',
        control: '${t.shape.control}px',
      },
      boxShadow: {
        element: '${t.shape.shadowCss}',
      },
    },
  },
};
`;
  }

  function tokens(t) {
    const group = (colors) => Object.fromEntries(ORDER.map((k) => [kebab(k), { $type: 'color', $value: colors[k] }]));
    const doc = {
      $description: `Periodic UI · ${t.element.symbol} ${t.element.name} (element ${t.element.z}) · ${t.traits.join(', ')}`,
      mode: { native: { $type: 'string', $value: t.nativeMode } },
      color: { light: group(t.light), dark: group(t.dark) },
      font: {
        display: { $type: 'fontFamily', $value: t.fonts.display },
        body: { $type: 'fontFamily', $value: t.fonts.body },
        mono: { $type: 'fontFamily', $value: t.fonts.mono },
        'display-weight': { $type: 'fontWeight', $value: t.fonts.displayWeight },
        stylesheet: { $type: 'string', $value: PUI.googleFontsUrl(t) }
      },
      radius: {
        surface: { $type: 'dimension', $value: `${t.shape.radius}px` },
        control: { $type: 'dimension', $value: `${t.shape.control}px` }
      },
      border: { width: { $type: 'dimension', $value: `${t.shape.border}px` } },
      shadow: { element: { $type: 'string', $value: t.shape.shadowCss } },
      space: { unit: { $type: 'dimension', $value: `${t.space}px` } }
    };
    return JSON.stringify(doc, null, 2) + '\n';
  }

  PUI.EXPORTS = [
    { id: 'css', label: 'CSS variables', file: 'theme.css', make: css },
    { id: 'tw4', label: 'Tailwind v4 + shadcn', file: 'globals.css', make: tailwind4 },
    { id: 'tw3', label: 'Tailwind v3', file: 'tailwind.config.js', make: tailwind3 },
    { id: 'json', label: 'Design tokens', file: 'tokens.json', make: tokens }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
