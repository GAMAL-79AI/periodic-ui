/*
 * Periodic UI: the page.
 * Set your own links here before publishing.
 */
const LINKS = {
  repo: 'https://github.com/GAMAL-79AI/periodic-ui',
  credit: 'https://x.com/GAMAL79AI'
};

{
  const { ELEMENTS, BY_SYMBOL, generate, EXPORTS, FONTS, color } = window.PUI;
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

  const state = { el: BY_SYMBOL.au, mode: 'native', tab: 'css', playing: false, timer: 0, token: 0 };
  const cache = new Map();
  const themeFor = (el, mode) => {
    const key = el.z + ':' + mode;
    if (!cache.has(key)) cache.set(key, generate(el, mode === 'native' ? undefined : mode));
    return cache.get(key);
  };

  $('repo').href = LINKS.repo;
  $('credit').href = LINKS.credit;
  if (inFrame) $('download').hidden = true;
  if (params.has('clean')) document.body.classList.add('clean');
  if (['light', 'dark'].includes(params.get('mode'))) state.mode = params.get('mode');

  /* ---------- fonts ---------- */
  const fontPromises = new Map();
  function loadFamily(fam) {
    if (fontPromises.has(fam)) return fontPromises.get(fam);
    const p = new Promise((resolve) => {
      const w = FONTS[fam];
      const add = (withWeights) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=' + fam.replace(/ /g, '+') +
          (withWeights && w ? ':wght@' + w : '') + '&display=swap';
        link.onload = () => {
          const weight = (w || '400').split(';').pop();
          Promise.all([document.fonts.load(`400 24px "${fam}"`), document.fonts.load(`${weight} 24px "${fam}"`)])
            .then(() => resolve(true), () => resolve(false));
        };
        link.onerror = () => { link.remove(); if (withWeights && w) add(false); else resolve(false); };
        document.head.appendChild(link);
      };
      add(true);
    });
    fontPromises.set(fam, p);
    return p;
  }
  function loadFonts(t, wait) {
    const all = Promise.all([t.fonts.display, t.fonts.body, t.fonts.mono].map(loadFamily));
    return Promise.race([all, new Promise((r) => setTimeout(r, wait))]);
  }

  /* ---------- table ---------- */
  const table = $('ptable');
  const cells = new Map();
  const grid = new Map();
  table.innerHTML = ELEMENTS.map((el) => {
    const t = themeFor(el, 'native');
    grid.set(el.row + ',' + el.col, el);
    return `<button type="button" class="cell" data-z="${el.z}" style="grid-row:${el.row};grid-column:${el.col};--c-bg:${t.colors.primary};--c-fg:${t.colors.primaryForeground}" aria-label="${el.name}, element ${el.z}" title="${el.name}"><span class="z">${el.z}</span><span class="s">${el.symbol}</span></button>`;
  }).join('') +
    '<div class="placeholder" style="grid-row:6;grid-column:3">57<br>71</div>' +
    '<div class="placeholder" style="grid-row:7;grid-column:3">89<br>103</div>';
  table.querySelectorAll('.cell').forEach((c) => cells.set(Number(c.dataset.z), c));
  table.addEventListener('click', (e) => {
    const c = e.target.closest('.cell');
    if (c) { stop(); select(ELEMENTS[Number(c.dataset.z) - 1]); }
  });
  table.addEventListener('pointerover', (e) => {
    const c = e.target.closest('.cell');
    if (c) loadFonts(themeFor(ELEMENTS[Number(c.dataset.z) - 1], state.mode), 0);
  });

  /* ---------- export tabs ---------- */
  $('tabs').innerHTML = EXPORTS.map((x) =>
    `<button type="button" role="tab" id="tab-${x.id}" data-tab="${x.id}" aria-selected="${x.id === state.tab}">${x.label}</button>`).join('');
  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    state.tab = b.dataset.tab;
    renderExport(current());
  });

  /* ---------- rendering ---------- */
  const current = () => themeFor(state.el, state.mode);
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const inkFor = (hex) => (color.contrast(hex, '#000000') > color.contrast(hex, '#ffffff') ? '#000000' : '#ffffff');

  function applyVars(t) {
    const c = t.colors;
    const vars = {
      '--bg': c.background, '--fg': c.foreground, '--card': c.card, '--card-fg': c.cardForeground,
      '--primary': c.primary, '--primary-fg': c.primaryForeground, '--secondary': c.secondary,
      '--secondary-fg': c.secondaryForeground, '--muted': c.muted, '--muted-fg': c.mutedForeground,
      '--accent': c.accent, '--accent-fg': c.accentForeground, '--border': c.border,
      '--destructive': c.destructive, '--destructive-fg': c.destructiveForeground,
      '--chart1': c.chart1, '--chart2': c.chart2, '--chart3': c.chart3, '--chart4': c.chart4, '--chart5': c.chart5,
      '--font-display': t.fonts.displayStack, '--font-body': t.fonts.bodyStack, '--font-mono': t.fonts.monoStack,
      '--display-weight': t.fonts.displayWeight, '--heading-case': t.fonts.headingCase,
      '--heading-tracking': t.fonts.headingTracking, '--radius': t.shape.radius + 'px',
      '--radius-control': t.shape.control + 'px', '--border-w': t.shape.border + 'px', '--shadow': t.shape.shadowCss,
      '--space': t.space + 'px', '--pattern': t.pattern.css
    };
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, String(v));
    root.style.colorScheme = t.mode;
    document.querySelector('meta[name="theme-color"]').content = c.background;
  }

  const SWATCHES = [['Background', 'background'], ['Foreground', 'foreground'], ['Primary', 'primary'],
    ['Secondary', 'secondary'], ['Accent', 'accent'], ['Muted', 'muted'], ['Border', 'border'],
    ['Destructive', 'destructive'], ['Chart 1', 'chart1'], ['Chart 2', 'chart2'], ['Chart 3', 'chart3'],
    ['Chart 4', 'chart4'], ['Chart 5', 'chart5']];
  const SOURCES = [['Search', 42], ['Direct', 23], ['Social', 18], ['Email', 11], ['Referral', 6]];

  function renderText(t) {
    const el = t.element;
    $('btZ').textContent = el.z;
    $('btMass').textContent = el.mass;
    $('btSym').textContent = el.symbol;
    $('btName').textContent = el.name;
    $('kicker').textContent = `Element ${el.z} · ${el.superheavy ? 'Synthetic superheavy' : el.categoryName} · ${el.stateName}${el.radioactive ? ' · Radioactive' : ''}`;
    $('headline').textContent = `${el.name} is a design system.`;
    $('traits').innerHTML = t.traits.map((w) => `<span>${esc(w)}</span>`).join('');
    $('fDisplay').textContent = t.fonts.display;
    $('fBody').textContent = t.fonts.body;
    $('fMono').textContent = t.fonts.mono;
    $('sampleH').textContent = `${el.name} reads like this`;
    $('sampleP').textContent = `${t.fonts.body} carries the reading text, ${t.fonts.display} carries the headings and ${t.fonts.mono} carries the code. This paragraph sits here so you can judge the pair at a real reading size before you copy it.`;
    $('sampleC').textContent = `--font-display: "${t.fonts.display}"; --radius: ${t.shape.radius}px;`;
    $('exName').textContent = el.name;
    $('swatches').innerHTML = SWATCHES.map(([label, key]) => {
      const hex = t.colors[key];
      return `<button type="button" class="sw" data-hex="${hex}" style="--sw:${hex};--sw-fg:${inkFor(hex)}"><b>${label}</b><span>${hex}</span></button>`;
    }).join('');
    $('bars').innerHTML = SOURCES.map(([name, v], i) =>
      `<div class="bar"><span>${name}</span><i><b style="--w:${v * 2}%;--col:var(--chart${i + 1})"></b></i><em>${v}%</em></div>`).join('');
    $('why').tBodies[0].innerHTML = t.reasons.map(([k, v, why]) =>
      `<tr><th scope="row">${esc(k)}</th><td><b>${esc(v)}</b><span>from ${esc(why)}</span></td></tr>`).join('');
    cells.forEach((c, z) => c.toggleAttribute('aria-current', z === el.z));
    document.title = `${el.symbol} ${el.name} · Periodic UI`;
  }

  function renderExport(t) {
    const x = EXPORTS.find((e) => e.id === state.tab);
    $('tabs').querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === x.id)));
    $('exFile').textContent = x.file;
    $('code').textContent = x.make(t);
  }

  function paint(t) {
    applyVars(t);
    renderText(t);
    renderExport(t);
  }

  async function select(el, opts = {}) {
    state.el = el;
    const token = ++state.token;
    const t = current();
    await loadFonts(t, opts.wait ?? 450);
    if (token !== state.token) return;
    if (document.startViewTransition && !reduced && !opts.instant) {
      const vt = document.startViewTransition(() => paint(t));
      // A quick second click skips the running transition; that is expected, so keep it out of the console.
      const quiet = () => {};
      vt.ready.catch(quiet); vt.finished.catch(quiet); vt.updateCallbackDone.catch(quiet);
    } else paint(t);
    try { history.replaceState(null, '', '#' + el.symbol); } catch (e) { /* the frame may not allow it */ }
    const cell = cells.get(el.z);
    if (cell && opts.scroll) cell.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  /* ---------- play mode ---------- */
  const speed = Math.max(600, Number(params.get('speed')) || 1600);
  const nextOf = (el) => ELEMENTS[el.z % ELEMENTS.length];
  function tick() {
    const nxt = nextOf(state.el);
    loadFonts(themeFor(nextOf(nxt), state.mode), 0);
    select(nxt, { wait: speed - 200 });
    state.timer = setTimeout(tick, speed);
  }
  function play() {
    if (state.playing) return;
    state.playing = true;
    $('play').setAttribute('aria-pressed', 'true');
    $('play').textContent = 'Pause';
    loadFonts(themeFor(nextOf(state.el), state.mode), 0);
    state.timer = setTimeout(tick, 400);
  }
  function stop() {
    state.playing = false;
    clearTimeout(state.timer);
    $('play').setAttribute('aria-pressed', 'false');
    $('play').textContent = 'Play';
  }
  $('play').addEventListener('click', () => (state.playing ? stop() : play()));
  $('next').addEventListener('click', () => { stop(); select(nextOf(state.el)); });
  $('random').addEventListener('click', () => { stop(); randomPick(); });
  function randomPick() {
    let el;
    do el = ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)]; while (el === state.el);
    select(el, { scroll: true });
  }

  /* ---------- mode ---------- */
  document.querySelector('.seg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mode]');
    if (!b) return;
    state.mode = b.dataset.mode;
    syncMode();
    select(state.el);
  });
  function syncMode() {
    document.querySelectorAll('.seg [data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)));
  }

  /* ---------- copy and download ---------- */
  const toastEl = $('toast');
  let toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }
  async function copy(text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      if (!ok) { toast('Copy was blocked here. Select the code and copy it.'); return; }
    }
    toast(label);
  }
  const exportText = () => EXPORTS.find((e) => e.id === state.tab).make(current());
  $('copyCode').addEventListener('click', () => copy(exportText(), `${state.el.name} copied`));
  $('copyHero').addEventListener('click', () => copy(exportText(), `${state.el.name} copied as ${EXPORTS.find((e) => e.id === state.tab).label}`));
  $('swatches').addEventListener('click', (e) => {
    const b = e.target.closest('[data-hex]');
    if (b) copy(b.dataset.hex, `${b.dataset.hex} copied`);
  });
  $('download').addEventListener('click', () => {
    const x = EXPORTS.find((e) => e.id === state.tab);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([x.make(current())], { type: 'text/plain' }));
    a.download = `${state.el.symbol.toLowerCase()}-${x.file}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  /* ---------- keyboard ---------- */
  const ROWS = [1, 2, 3, 4, 5, 6, 7, 9, 10];
  function step(dr, dc) {
    const el = state.el;
    if (dc) {
      for (let col = el.col + dc; col >= 1 && col <= 18; col += dc) {
        const hit = grid.get(el.row + ',' + col);
        if (hit) return hit;
      }
      return ELEMENTS[(el.z - 1 + dc + ELEMENTS.length) % ELEMENTS.length];
    }
    let i = ROWS.indexOf(el.row) + dr;
    for (; i >= 0 && i < ROWS.length; i += dr) {
      for (let off = 0; off < 18; off++) {
        const hit = grid.get(ROWS[i] + ',' + (el.col + off)) || grid.get(ROWS[i] + ',' + (el.col - off));
        if (hit) return hit;
      }
    }
    return el;
  }
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const moves = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    if (moves[e.key]) {
      e.preventDefault();
      stop();
      const nxt = step(...moves[e.key]);
      select(nxt, { scroll: true, wait: 300 });
      cells.get(nxt.z)?.focus({ preventScroll: true });
    } else if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A') {
      e.preventDefault();
      state.playing ? stop() : play();
    } else if (e.key === 'r' || e.key === 'R') {
      stop(); randomPick();
    }
  });

  /* ---------- start ---------- */
  window.addEventListener('hashchange', () => {
    const el = BY_SYMBOL[location.hash.slice(1).toLowerCase()];
    if (el && el !== state.el) { stop(); select(el); }
  });
  syncMode();
  const start = BY_SYMBOL[location.hash.slice(1).toLowerCase()] || BY_SYMBOL.au;
  select(start, { instant: true, wait: 900 }).then(() => { if (params.has('play')) play(); });
}
