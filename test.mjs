// Checks every element's theme for readable contrast and valid exports.
// Run: node test.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const ctx = vm.createContext({});
for (const f of ['elements.js', 'theme.js', 'export.js']) vm.runInContext(readFileSync(path.join(dir, f), 'utf8'), ctx);
const { PUI } = ctx;
const { contrast } = PUI.color;

const pairs = [
  ['foreground', 'background', 7], ['cardForeground', 'card', 4.5], ['primaryForeground', 'primary', 4.5],
  ['secondaryForeground', 'secondary', 4.5], ['mutedForeground', 'muted', 4.5], ['mutedForeground', 'background', 4.5],
  ['accentForeground', 'accent', 4.5], ['primary', 'background', 3]
];
let failures = 0;
const signatures = new Set();
for (const el of PUI.ELEMENTS) {
  for (const mode of ['light', 'dark']) {
    const t = PUI.generate(el, mode);
    for (const [a, b, min] of pairs) {
      const r = contrast(t.colors[a], t.colors[b]);
      if (r < min) { failures++; console.log(`${el.symbol} ${mode}: ${a} on ${b} = ${r.toFixed(2)} (needs ${min})`); }
    }
    for (const ex of PUI.EXPORTS) {
      const out = ex.make(t);
      if (out.includes('undefined') || out.includes('NaN')) { failures++; console.log(`${el.symbol} ${mode}: ${ex.id} export has undefined/NaN`); }
      if (ex.id === 'json') JSON.parse(out);
    }
  }
  const t = PUI.generate(el);
  signatures.add([t.colors.primary, t.colors.background, t.fonts.display, t.fonts.body, t.shape.radius, t.shape.shadow].join('|'));
}
console.log(`${PUI.ELEMENTS.length} elements, ${signatures.size} distinct native themes, ${failures} problems`);
process.exit(failures ? 1 : 0);
