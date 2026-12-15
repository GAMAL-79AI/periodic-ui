/*
 * Periodic UI: turns an element into a design system.
 *
 * Every choice comes from a real property of the element:
 *   hue         <- the element's colour (or its category when the element is grey or white)
 *   saturation  <- electronegativity (eager electron-grabbers are vivid, soft metals are muted)
 *   light/dark  <- radioactivity, heavy period-6 metals, liquids and noble gases go dark
 *   type pair   <- category, varied by position inside the category
 *   corners     <- block and group (soft alkali metals are round, machined d-block metals are sharp)
 *   shadow      <- state (gases have none, liquids are glossy, solids are machined or brutal)
 *   density     <- period (small light atoms breathe, heavy ones are compact)
 *   texture     <- state and radioactivity (dots for gas, lattice for crystals, stripes for decay)
 */
(function (root) {
  const PUI = (root.PUI = root.PUI || {});

  /* ---------- colour maths (OKLCH <-> sRGB, WCAG contrast) ---------- */
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  }
  function rgbToHex(rgb) {
    return '#' + rgb.map((c) => Math.round(clamp(c, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
  }
  function rgbToOklch([r, g, b]) {
    const lr = toLinear(r), lg = toLinear(g), lb = toLinear(b);
    const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
    const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
    const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    const C = Math.sqrt(A * A + B * B);
    let H = (Math.atan2(B, A) * 180) / Math.PI;
    if (H < 0) H += 360;
    return [L, C, H];
  }
  function oklchToLinear([L, C, H]) {
    const h = (H * Math.PI) / 180;
    const a = C * Math.cos(h), b = C * Math.sin(h);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
    ];
  }
  const inGamut = (lin) => lin.every((c) => c >= -0.0001 && c <= 1.0001);

  // OKLCH -> sRGB hex, reducing chroma until the colour fits the sRGB gamut.
  function oklch(L, C, H) {
    L = clamp(L, 0, 1);
    let lo = 0, hi = C, lin = oklchToLinear([L, C, H]);
    if (!inGamut(lin)) {
      for (let i = 0; i < 20; i++) {
        const mid = (lo + hi) / 2;
        if (inGamut(oklchToLinear([L, mid, H]))) lo = mid; else hi = mid;
      }
      lin = oklchToLinear([L, lo, H]);
      C = lo;
    }
    return { hex: rgbToHex(lin.map(toGamma)), l: L, c: C, h: H };
  }

  function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map(toLinear);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function contrast(a, b) {
    const la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  // Moves a colour's lightness away from `against` until it reaches `ratio`.
  function ensureContrast(col, against, ratio) {
    let { l, c, h } = col;
    const dir = luminance(against) > 0.18 ? -1 : 1;
    let out = oklch(l, c, h);
    for (let i = 0; i < 60 && contrast(out.hex, against) < ratio; i++) {
      l = clamp(l + dir * 0.01, 0, 1);
      out = oklch(l, c, h);
    }
    return out;
  }
  // Picks a near-white or near-black ink for text on top of `bg`, tinted toward the hue.
  function inkOn(bgHex, h) {
    const light = oklch(0.985, 0.01, h), dark = oklch(0.18, 0.03, h);
    return contrast(light.hex, bgHex) >= contrast(dark.hex, bgHex) ? light : dark;
  }
  function rgba(hex, a) {
    const [r, g, b] = hexToRgb(hex).map((c) => Math.round(c * 255));
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  /* ---------- type ---------- */
  // Family -> weights to request from Google Fonts ('' = the family has a single weight).
  const FONTS = {
    'Fraunces': '400;700', 'Inter': '400;600;700', 'DM Sans': '400;500;700', 'DM Serif Display': '',
    'Space Grotesk': '400;500;700', 'IBM Plex Sans': '400;500;700', 'IBM Plex Mono': '400;600',
    'Playfair Display': '400;700', 'Source Sans 3': '400;600', 'Cormorant Garamond': '500;700', 'Jost': '400;500;700',
    'Syne': '400;700', 'Manrope': '400;600', 'Instrument Serif': '', 'Instrument Sans': '400;600', 'Sora': '400;700',
    'JetBrains Mono': '400;600', 'Outfit': '400;700', 'Work Sans': '400;600', 'Bebas Neue': '', 'Barlow': '400;600',
    'Josefin Sans': '400;700', 'Nunito Sans': '400;700', 'Cinzel': '400;700', 'EB Garamond': '400;600',
    'Orbitron': '400;700', 'Exo 2': '400;600', 'VT323': '', 'Unbounded': '400;700', 'Space Mono': '400;700',
    'Archivo': '400;600', 'Archivo Black': '', 'Archivo Narrow': '400;600', 'Lexend': '400;600',
    'Libre Baskerville': '400;700', 'Karla': '400;600', 'Rubik': '400;600', 'Chivo': '400;700', 'Chivo Mono': '400;600',
    'Bodoni Moda': '400;700', 'Montserrat': '400;600', 'Righteous': '', 'Familjen Grotesk': '400;600',
    'Young Serif': '', 'Figtree': '400;600', 'Red Hat Display': '400;700', 'Red Hat Text': '400;600',
    'Epilogue': '400;700', 'Newsreader': '400;600', 'Anybody': '400;700', 'Gloock': '', 'Schibsted Grotesk': '400;700',
    'Hanken Grotesk': '400;600', 'Big Shoulders Display': '400;800', 'Public Sans': '400;600', 'Silkscreen': '400;700',
    'Major Mono Display': '', 'Tektur': '400;700', 'Chakra Petch': '400;600', 'Oxanium': '400;700',
    'Spectral': '400;600', 'Literata': '400;600', 'Italiana': '', 'Marcellus': '', 'Lora': '400;600',
    'Quicksand': '400;600', 'Comfortaa': '400;700', 'Baloo 2': '400;700', 'Fredoka': '400;600', 'Tilt Neon': '',
    'Michroma': '', 'Poiret One': '', 'Audiowide': '', 'Rajdhani': '400;600', 'Russo One': '', 'Anton': '',
    'Oswald': '400;600', 'Roboto Condensed': '400;600', 'Raleway': '400;600', 'Cormorant': '500;700',
    'Pixelify Sans': '400;700', 'Lato': '400;700', 'Geist Mono': '400;600', 'DM Mono': '400;500',
    'Fira Code': '400;600', 'Martian Mono': '400;600', 'Azeret Mono': '400;600', 'Red Hat Mono': '400;600'
  };

  const SERIF = new Set(['Fraunces', 'DM Serif Display', 'Playfair Display', 'Cormorant Garamond', 'Instrument Serif',
    'Cinzel', 'EB Garamond', 'Libre Baskerville', 'Bodoni Moda', 'Young Serif', 'Newsreader', 'Gloock', 'Spectral',
    'Literata', 'Italiana', 'Marcellus', 'Lora', 'Cormorant']);
  const MONO = new Set(['IBM Plex Mono', 'JetBrains Mono', 'Space Mono', 'Chivo Mono', 'VT323', 'Major Mono Display',
    'Geist Mono', 'DM Mono', 'Fira Code', 'Martian Mono', 'Azeret Mono', 'Red Hat Mono']);

  // [display, body] pairs per category. An element takes the pair at its index inside the category.
  const PAIRS = {
    am: [['Fredoka', 'Nunito Sans'], ['Baloo 2', 'Quicksand'], ['Righteous', 'Rubik'], ['Syne', 'Manrope'],
      ['Anybody', 'Karla'], ['Comfortaa', 'Figtree']],
    ae: [['Unbounded', 'Figtree'], ['Red Hat Display', 'Red Hat Text'], ['Epilogue', 'Public Sans'],
      ['Outfit', 'Work Sans'], ['Familjen Grotesk', 'Inter'], ['Lexend', 'Karla']],
    tm: [['Space Grotesk', 'IBM Plex Sans'], ['Archivo Black', 'Archivo'], ['Chivo', 'Inter'],
      ['Schibsted Grotesk', 'IBM Plex Sans'], ['Big Shoulders Display', 'Barlow'], ['Archivo', 'Archivo Narrow'],
      ['Sora', 'Inter'], ['Familjen Grotesk', 'Public Sans'], ['Red Hat Display', 'Red Hat Text'], ['Epilogue', 'Karla']],
    pt: [['Instrument Serif', 'Instrument Sans'], ['Newsreader', 'Karla'], ['Spectral', 'Work Sans'],
      ['Libre Baskerville', 'Lato'], ['Archivo', 'Archivo Narrow'], ['Gloock', 'Hanken Grotesk']],
    md: [['Sora', 'JetBrains Mono'], ['Chakra Petch', 'IBM Plex Mono'], ['Oxanium', 'Space Mono'],
      ['Tektur', 'Chivo Mono'], ['Space Grotesk', 'Space Mono'], ['Major Mono Display', 'IBM Plex Mono']],
    nm: [['Fraunces', 'Inter'], ['Lora', 'Nunito Sans'], ['Literata', 'Figtree'], ['Young Serif', 'Manrope'],
      ['Newsreader', 'Hanken Grotesk'], ['Gloock', 'DM Sans'], ['Outfit', 'Work Sans']],
    hl: [['Bebas Neue', 'Barlow'], ['Anton', 'Roboto Condensed'], ['Archivo Black', 'Archivo'],
      ['Big Shoulders Display', 'Public Sans'], ['Oswald', 'Source Sans 3'], ['Syne', 'Inter']],
    ng: [['Tilt Neon', 'Quicksand'], ['Josefin Sans', 'Nunito Sans'], ['Michroma', 'Montserrat'],
      ['Poiret One', 'Josefin Sans'], ['Audiowide', 'Exo 2'], ['Quicksand', 'Nunito Sans'], ['Major Mono Display', 'Space Mono']],
    la: [['Cinzel', 'EB Garamond'], ['Marcellus', 'Lora'], ['Cormorant', 'Karla'], ['Italiana', 'Raleway'],
      ['Spectral', 'Hanken Grotesk'], ['Bodoni Moda', 'Figtree'], ['Young Serif', 'Lato']],
    ac: [['Orbitron', 'Exo 2'], ['Tektur', 'Chakra Petch'], ['Oxanium', 'IBM Plex Sans'], ['Audiowide', 'Rajdhani'],
      ['Michroma', 'Space Grotesk'], ['Russo One', 'Exo 2']],
    sh: [['VT323', 'IBM Plex Mono'], ['Silkscreen', 'Space Mono'], ['Major Mono Display', 'JetBrains Mono'],
      ['Pixelify Sans', 'Space Mono']]
  };
  // The precious metals get the serif treatment money usually buys.
  const PRECIOUS = {
    44: ['DM Serif Display', 'DM Sans'], 45: ['Playfair Display', 'Source Sans 3'], 46: ['Marcellus', 'Figtree'],
    47: ['Italiana', 'Hanken Grotesk'], 76: ['Young Serif', 'DM Sans'], 77: ['Gloock', 'Inter'],
    78: ['Bodoni Moda', 'Montserrat'], 79: ['Cormorant Garamond', 'Jost']
  };
  const MONOS = ['JetBrains Mono', 'IBM Plex Mono', 'Geist Mono', 'DM Mono', 'Fira Code', 'Martian Mono',
    'Azeret Mono', 'Red Hat Mono', 'Space Mono', 'Chivo Mono'];

  function fallbackFor(name) {
    if (MONO.has(name)) return 'ui-monospace, SFMono-Regular, Menlo, monospace';
    if (SERIF.has(name)) return 'Georgia, "Times New Roman", serif';
    return 'system-ui, -apple-system, "Segoe UI", sans-serif';
  }
  const stack = (name) => `"${name}", ${fallbackFor(name)}`;
  const topWeight = (name) => {
    const w = (FONTS[name] || '').split(';').filter(Boolean).map(Number);
    return w.length ? Math.max(...w) : 400;
  };

  /* ---------- per-category rules ---------- */
  const CAT_HUE = { am: 15, ae: 95, tm: 245, pt: 205, md: 170, nm: 140, hl: 110, ng: 300, la: 330, ac: 150, sh: 25 };
  const HUE_SHIFT = { am: 38, ae: 55, tm: 180, pt: -40, md: 95, nm: 120, hl: 180, ng: 65, la: -60, ac: 150, sh: 180 };

  const SHAPE = {
    am: { radius: 22, control: 999, border: 1, shadow: 'soft', heading: 'none' },
    ae: { radius: 14, control: 14, border: 1, shadow: 'soft', heading: 'none' },
    tm: { radius: 4, control: 4, border: 1, shadow: 'machined', heading: 'none' },
    pt: { radius: 8, control: 8, border: 1, shadow: 'subtle', heading: 'none' },
    md: { radius: 3, control: 3, border: 1, shadow: 'subtle', heading: 'none' },
    nm: { radius: 12, control: 10, border: 1, shadow: 'subtle', heading: 'none' },
    hl: { radius: 0, control: 0, border: 2, shadow: 'brutal', heading: 'upper' },
    ng: { radius: 24, control: 999, border: 1, shadow: 'glow', heading: 'wide' },
    la: { radius: 10, control: 6, border: 1, shadow: 'subtle', heading: 'none' },
    ac: { radius: 0, control: 0, border: 2, shadow: 'brutal', heading: 'upper' },
    sh: { radius: 0, control: 0, border: 1, shadow: 'glow', heading: 'upper' }
  };

  function categoryKey(el) {
    return el.superheavy ? 'sh' : el.category;
  }

  function indexInCategory(el) {
    const key = categoryKey(el);
    return PUI.ELEMENTS.filter((e) => categoryKey(e) === key && e.z < el.z).length;
  }

  function nativeMode(el) {
    if (el.radioactive || el.category === 'ng' || el.state === 'l') return 'dark';
    if (el.category === 'tm' && el.period >= 6) return 'dark';
    return 'light';
  }

  /* ---------- palette ---------- */
  function palette(el, mode) {
    const key = categoryKey(el);
    const src = rgbToOklch(hexToRgb(el.color));
    const idx = indexInCategory(el);
    const grey = src[1] < 0.035;
    const h = grey ? (CAT_HUE[key] + ((el.z * 37) % 41) - 20 + 360) % 360 : src[2];
    const en = el.en == null ? (key === 'ng' || key === 'sh' ? 4.2 : 2.4) : el.en;
    let c = clamp(0.035 + en * 0.04, 0.05, 0.22);
    if (!grey) c = Math.max(c, Math.min(src[1], 0.2) * 0.9);
    if (key === 'tm' && grey) c *= 0.7;
    const h2 = (h + HUE_SHIFT[key] + 360) % 360;
    const dark = mode === 'dark';

    // Background ground: s-block tinted, p-block near white, d-block steel, f-block warm paper, halogens vivid.
    let bg;
    if (dark) {
      const bl = key === 'ng' || key === 'sh' ? 0.15 : key === 'tm' ? 0.19 : 0.2;
      bg = oklch(bl - (el.period - 1) * 0.004, key === 'hl' ? 0.06 : 0.025 + (idx % 3) * 0.006, h);
    } else if (key === 'hl') bg = oklch(0.93, Math.min(0.1, c * 0.6), h);
    else if (el.block === 's') bg = oklch(0.955, 0.035, h);
    else if (el.block === 'f') bg = oklch(0.965, 0.022, (h + 30) % 360);
    else if (el.block === 'd') bg = oklch(0.97, 0.01, h);
    else bg = oklch(0.988, 0.006, h);

    const fg = ensureContrast(dark ? oklch(0.95, 0.012, h) : oklch(0.2, 0.025, h), bg.hex, 9);
    const card = dark ? oklch(bg.l + 0.04, bg.c, h) : (el.block === 's' || key === 'hl' ? oklch(0.99, 0.008, h) : oklch(1, 0, h));
    let primary = dark ? oklch(0.8 - (el.period - 1) * 0.005, c, h) : oklch(0.6 - el.period * 0.012, c, h);
    primary = ensureContrast(primary, bg.hex, 3);
    const primaryFg = inkOn(primary.hex, h);
    if (contrast(primaryFg.hex, primary.hex) < 4.5) primary = ensureContrast(primary, primaryFg.hex, 4.5);

    const secondary = dark ? oklch(0.3, 0.045, h2) : oklch(0.925, 0.04, h2);
    const secondaryFg = ensureContrast(dark ? oklch(0.92, 0.03, h2) : oklch(0.3, 0.06, h2), secondary.hex, 7);
    const accent = dark ? oklch(0.74, Math.min(c + 0.06, 0.22), h2) : oklch(0.68, Math.min(c + 0.06, 0.22), h2);
    const accentFg = inkOn(accent.hex, h2);
    const muted = dark ? oklch(bg.l + 0.07, bg.c, h) : oklch(Math.min(bg.l, 0.96) - 0.025, bg.c + 0.005, h);
    const mutedFg = ensureContrast(dark ? oklch(0.72, 0.03, h) : oklch(0.48, 0.03, h), muted.hex, 4.6);
    const border = key === 'hl' || key === 'ac'
      ? fg
      : dark ? oklch(bg.l + 0.12, bg.c + 0.01, h) : oklch(bg.l - 0.1, bg.c + 0.01, h);
    const destructive = ensureContrast(dark ? oklch(0.68, 0.19, 25) : oklch(0.56, 0.21, 27), bg.hex, 3.5);
    const destructiveFg = inkOn(destructive.hex, 25);
    const charts = [0, 1, 2, 3, 4].map((i) => oklch(dark ? 0.74 : 0.64, Math.max(c, 0.12), (h + i * 72) % 360));

    return {
      hue: h, hue2: h2, chroma: c,
      colors: {
        background: bg.hex, foreground: fg.hex, card: card.hex, cardForeground: fg.hex,
        popover: card.hex, popoverForeground: fg.hex, primary: primary.hex, primaryForeground: primaryFg.hex,
        secondary: secondary.hex, secondaryForeground: secondaryFg.hex, muted: muted.hex, mutedForeground: mutedFg.hex,
        accent: accent.hex, accentForeground: accentFg.hex, destructive: destructive.hex,
        destructiveForeground: destructiveFg.hex, border: border.hex, input: border.hex, ring: primary.hex,
        chart1: charts[0].hex, chart2: charts[1].hex, chart3: charts[2].hex, chart4: charts[3].hex, chart5: charts[4].hex
      }
    };
  }

  function shadowFor(style, colors, dark) {
    const ink = dark ? '#000000' : colors.foreground;
    switch (style) {
      case 'soft': return `0 12px 32px -12px ${rgba(colors.primary, dark ? 0.55 : 0.45)}`;
      case 'machined': return `inset 0 1px 0 ${rgba('#ffffff', dark ? 0.08 : 0.7)}, 0 1px 2px ${rgba(ink, 0.18)}, 0 10px 24px -14px ${rgba(ink, 0.35)}`;
      case 'brutal': return `4px 4px 0 ${colors.foreground}`;
      case 'glow': return `0 0 0 1px ${rgba(colors.primary, 0.45)}, 0 0 28px -6px ${rgba(colors.primary, 0.7)}`;
      case 'glossy': return `inset 0 1px 0 ${rgba('#ffffff', 0.18)}, 0 22px 48px -20px ${rgba(colors.primary, 0.6)}`;
      case 'none': return 'none';
      default: return `0 2px 10px ${rgba(ink, dark ? 0.4 : 0.08)}`;
    }
  }

  function patternFor(el, colors) {
    const ink = rgba(colors.foreground, 0.07);
    if (el.radioactive) return { name: 'decay stripes', css: `repeating-linear-gradient(135deg, ${ink} 0 2px, transparent 2px 14px)` };
    if (el.state === 'g') return { name: 'gas dots', css: `radial-gradient(${rgba(colors.foreground, 0.12)} 1px, transparent 1.5px) 0 0 / 22px 22px` };
    if (el.state === 'l') return { name: 'liquid rings', css: `repeating-radial-gradient(circle at 50% 120%, ${ink} 0 1px, transparent 1px 28px)` };
    if (el.block === 'd' || el.category === 'md') return { name: 'crystal lattice', css: `linear-gradient(${ink} 1px, transparent 1px) 0 0 / 32px 32px, linear-gradient(90deg, ${ink} 1px, transparent 1px) 0 0 / 32px 32px` };
    return { name: 'plain', css: 'none' };
  }

  function traitsOf(el, t) {
    const words = [];
    words.push(t.mode === 'dark' ? 'Dark' : 'Light');
    const d = t.fonts.display;
    words.push(SERIF.has(d) ? 'Serif' : MONO.has(d) ? 'Mono' : 'Sans');
    words.push({ soft: 'Soft', machined: 'Machined', brutal: 'Brutal', glow: 'Glowing', glossy: 'Glossy', none: 'Flat', subtle: 'Calm' }[t.shape.shadow]);
    words.push(t.shape.radius >= 20 ? 'Round' : t.shape.radius <= 3 ? 'Sharp' : 'Eased');
    words.push(t.chroma > 0.15 ? 'Vivid' : t.chroma < 0.09 ? 'Muted' : 'Balanced');
    return words;
  }

  /* ---------- the generator ---------- */
  function generate(el, modeOverride) {
    const key = categoryKey(el);
    const native = nativeMode(el);
    const mode = modeOverride || native;
    const pal = palette(el, mode);
    const other = palette(el, mode === 'dark' ? 'light' : 'dark');
    const idx = indexInCategory(el);
    const pair = PRECIOUS[el.z] || PAIRS[key][idx % PAIRS[key].length];
    const mono = MONO.has(pair[1]) ? pair[1] : MONOS[el.z % MONOS.length];

    const base = SHAPE[key];
    let radius = base.radius, control = base.control;
    if (key === 'tm') radius = control = [6, 4, 2, 0][Math.max(0, el.period - 4)] ?? 0;
    if (key === 'ae' || key === 'nm') radius = control = Math.max(6, radius + (el.period % 3) * 3 - 3);
    let shadow = base.shadow;
    if (el.state === 'l') shadow = 'glossy';
    else if (el.state === 'g' && key !== 'ng') shadow = 'none';

    const space = Math.round(4 * (1.28 - el.period * 0.05) * 100) / 100;
    const heading = base.heading;
    const t = {
      id: el.symbol.toLowerCase(), element: el, mode, nativeMode: native,
      hue: pal.hue, chroma: pal.chroma,
      colors: pal.colors,
      light: mode === 'light' ? pal.colors : other.colors,
      dark: mode === 'dark' ? pal.colors : other.colors,
      fonts: {
        display: pair[0], body: pair[1], mono,
        displayStack: stack(pair[0]), bodyStack: stack(pair[1]), monoStack: stack(mono),
        displayWeight: topWeight(pair[0]),
        headingCase: heading === 'none' ? 'none' : 'uppercase',
        headingTracking: heading === 'wide' ? '0.08em' : heading === 'upper' ? '0.01em' : '-0.015em'
      },
      shape: {
        radius, control, border: base.border, shadow,
        shadowCss: shadowFor(shadow, pal.colors, mode === 'dark')
      },
      space,
      pattern: patternFor(el, pal.colors)
    };
    t.traits = traitsOf(el, t);
    t.reasons = [
      ['Hue', `${Math.round(pal.hue)}°`, src(el)],
      ['Saturation', pal.chroma.toFixed(2), el.en == null ? 'no electronegativity, so it glows' : `electronegativity ${el.en}`],
      ['Mode', mode === native ? native : `${mode} (native: ${native})`, modeReason(el)],
      ['Type', `${pair[0]} + ${pair[1]}`, PRECIOUS[el.z] ? 'precious metal' : el.superheavy ? 'synthetic superheavy' : el.categoryName.toLowerCase()],
      ['Corners', `${radius}px`, el.block === 'd' ? `machined d-block, period ${el.period}` : `${el.block}-block ${el.categoryName.toLowerCase()}`],
      ['Shadow', shadow, `${el.stateName.toLowerCase()} at room temperature`],
      ['Density', `${space}px unit`, `period ${el.period}`],
      ['Texture', t.pattern.name, el.radioactive ? 'radioactive' : el.stateName.toLowerCase()]
    ];
    return t;
  }

  function src(el) {
    const grey = rgbToOklch(hexToRgb(el.color))[1] < 0.035;
    return grey ? `${el.name.toLowerCase()} is grey, so the ${el.categoryName.toLowerCase()} hue` : `the colour of ${el.name.toLowerCase()}`;
  }
  function modeReason(el) {
    if (el.radioactive) return 'radioactive';
    if (el.category === 'ng') return 'noble gas, lit like a sign';
    if (el.state === 'l') return 'liquid metal';
    if (el.category === 'tm' && el.period >= 6) return 'heavy period-6 metal';
    return 'stable and light enough for daylight';
  }

  function googleFontsUrl(t) {
    const fams = [...new Set([t.fonts.display, t.fonts.body, t.fonts.mono])];
    return 'https://fonts.googleapis.com/css2?' + fams.map((f) => {
      const w = FONTS[f];
      return 'family=' + f.replace(/ /g, '+') + (w ? ':wght@' + w : '');
    }).join('&') + '&display=swap';
  }

  PUI.color = { oklch, rgbToOklch, hexToRgb, contrast, luminance };
  PUI.FONTS = FONTS;
  PUI.generate = generate;
  PUI.googleFontsUrl = googleFontsUrl;
})(typeof window !== 'undefined' ? window : globalThis);
