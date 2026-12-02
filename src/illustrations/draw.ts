// @ts-nocheck — procedural SVG drawing code (ported from design/illustrations.js)
  const C = {
    gold: '#b8925a', goldL: '#d8bd8a', goldD: '#8f6d3c',
    navy: '#1f2a4a', forest: '#1f3a2e', forestL: '#3f6b3a', burgundy: '#6e1423',
    porcelain: '#fbf8f0', porcelainS: '#efe7d6', ink: '#3a2414',
    dough: '#f0dcae', crimp: '#d9b77c', brown: '#c98a3a', brownD: '#9c5f24',
    beet: '#8b1a2b', beetL: '#b3263c', cream: '#f3ead6', dill: '#5c7d3a',
    carrot: '#e07b2a', poppy: '#2b2530', mandarin: '#e8892b', silver: '#b9c3c8', silverD: '#5c6e7a',
  };

  // deterministic RNG
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const f = (n) => Math.round(n * 10) / 10;
  const svg = (inner) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  const shadow = (cx, cy, rx, ry = rx) => `<ellipse cx="${cx + 2}" cy="${cy + 3}" rx="${rx}" ry="${ry}" fill="${C.ink}" opacity=".2"/>`;

  // ---------- vessels ----------
  function rimStyle(style) {
    if (style === 'navy') return { rim: C.navy, ring: C.goldL, well: C.porcelain };
    if (style === 'green') return { rim: C.forest, ring: C.goldL, well: C.porcelain };
    if (style === 'red') return { rim: C.burgundy, ring: C.goldL, well: C.porcelain };
    return { rim: C.porcelain, ring: C.gold, well: C.porcelain };
  }
  function plate(cx, cy, r, style = 'white') {
    const s = rimStyle(style);
    return shadow(cx, cy, r) +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${s.rim}" stroke="${C.goldD}" stroke-width="1.1"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${f(r * .9)}" fill="none" stroke="${s.ring}" stroke-width=".7" stroke-dasharray="${style === 'white' ? '0' : '1 1.6'}"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${f(r * .76)}" fill="${s.well}" stroke="${C.goldL}" stroke-width=".7"/>`;
  }
  function bowl(cx, cy, r, style, food) {
    const s = rimStyle(style);
    const ir = f(r * .78);
    return shadow(cx, cy, r) +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${s.rim}" stroke="${C.goldD}" stroke-width="1.1"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${f(r * .9)}" fill="none" stroke="${s.ring}" stroke-width=".7" stroke-dasharray="${style === 'white' ? '0' : '1 1.6'}"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${ir}" fill="${food}"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${f(ir - 1.4)}" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="2.8"/>` +
      `<path d="M${f(cx - ir * .6)} ${f(cy - ir * .55)} A${ir * .8} ${ir * .8} 0 0 1 ${f(cx + ir * .2)} ${f(cy - ir * .78)}" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  }
  function oval(cx, cy, rx, ry, style = 'white') {
    const s = rimStyle(style);
    return shadow(cx, cy, rx, ry) +
      `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${s.rim}" stroke="${C.goldD}" stroke-width="1.1"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="${f(rx * .92)}" ry="${f(ry * .88)}" fill="none" stroke="${s.ring}" stroke-width=".7" stroke-dasharray="${style === 'white' ? '0' : '1 1.6'}"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="${f(rx * .8)}" ry="${f(ry * .72)}" fill="${s.well}" stroke="${C.goldL}" stroke-width=".7"/>`;
  }
  function rectDish(x, y, w, h, food, style = 'white') {
    const s = rimStyle(style);
    return `<rect x="${x + 2}" y="${y + 3}" width="${w}" height="${h}" rx="7" fill="${C.ink}" opacity=".2"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${s.rim}" stroke="${C.goldD}" stroke-width="1.1"/>` +
      `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="4" fill="${food}"/>` +
      `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="4" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2.4"/>`;
  }
  function board(x, y, w, h) {
    let g = `<rect x="${x + 2}" y="${y + 3}" width="${w}" height="${h}" rx="9" fill="${C.ink}" opacity=".2"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#a8743f" stroke="#7a5128" stroke-width="1"/>`;
    for (let i = 1; i < 6; i++) g += `<path d="M${x + 6} ${f(y + i * h / 6)} q${w / 3} ${i % 2 ? 2 : -2} ${w - 12} 0" stroke="#8d5f31" stroke-width=".5" fill="none" opacity=".7"/>`;
    return g;
  }

  // ---------- texture helpers ----------
  function scatter(seed, n, cx, cy, R, draw, ry) {
    const r = rng(seed); let out = '';
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R;
      out += draw(f(cx + Math.cos(a) * d), f(cy + Math.sin(a) * d * (ry ? ry / R : 1)), r, i);
    }
    return out;
  }
  const dot = (col, rmin, rmax, op = 1) => (x, y, r) => `<circle cx="${x}" cy="${y}" r="${f(rmin + r() * (rmax - rmin))}" fill="${col}" opacity="${op}"/>`;
  const dash = (col, len, w = .9) => (x, y, r) => { const a = r() * Math.PI; return `<path d="M${x} ${y} l${f(Math.cos(a) * len)} ${f(Math.sin(a) * len)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; };
  const strand = (col, len, w = 1.1) => (x, y, r) => { const a = r() * Math.PI * 2; const dx = f(Math.cos(a) * len), dy = f(Math.sin(a) * len); return `<path d="M${x} ${y} q${f(dx / 2 + (r() - .5) * 4)} ${f(dy / 2 + (r() - .5) * 4)} ${dx} ${dy}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`; };

  function holly(x, y, s = 1, rot = 0) {
    const leaf = 'M0 0 L4 -3 L5.5 -1 L9 -4.5 L10.5 -1.5 L14 -4 L15 -1 L19 -2.5 L21 0 L19 2.5 L15 1 L14 4 L10.5 1.5 L9 4.5 L5.5 1 L4 3 Z';
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
      `<path d="${leaf}" fill="${C.forestL}" transform="rotate(-25)"/><path d="${leaf}" fill="#2f5233" transform="rotate(205)"/>` +
      `<path d="M0 0 L18 -8" stroke="#24402a" stroke-width=".5" transform="rotate(-2)"/>` +
      `<circle cx="-1" cy="1.5" r="2.6" fill="#b3263c"/><circle cx="2.5" cy="-1" r="2.4" fill="#9c1e31"/><circle cx="1.5" cy="3.4" r="2.2" fill="#c43348"/>` +
      `<circle cx="-1.8" cy=".8" r=".7" fill="#fff" opacity=".6"/></g>`;
  }
  function dillSprig(x, y, rot = 0, s = 1) {
    let g = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0 L10 0" stroke="${C.dill}" stroke-width=".7"/>`;
    for (let i = 1; i < 6; i++) g += `<path d="M${i * 1.8} 0 l1.5 -2.5 M${i * 1.8} 0 l1.5 2.5" stroke="${C.dill}" stroke-width=".55"/>`;
    return g + '</g>';
  }
  function lemon(x, y, r = 6) {
    let g = `<circle cx="${x}" cy="${y}" r="${r}" fill="#f2d25a" stroke="#d9b232" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="${f(r * .78)}" fill="#f8e590"/>`;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g += `<path d="M${x} ${y} L${f(x + Math.cos(a) * r * .74)} ${f(y + Math.sin(a) * r * .74)}" stroke="#e9cd5c" stroke-width=".6"/>`; }
    return g;
  }
  function fish(x, y, len, rot, body = C.silver, back = C.silverD) {
    const s = len / 64;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${f(s)})">` +
      `<path d="M-32 0 C-20 -13 14 -13 22 -2 L34 -11 L31 0 L34 11 L22 2 C14 13 -20 13 -32 0Z" fill="${body}" stroke="${back}" stroke-width="1"/>` +
      `<path d="M-26 -3 C-12 -10 10 -9 20 -2" stroke="${back}" stroke-width="3" fill="none" opacity=".45"/>` +
      `<path d="M-15 -7 Q-11 0 -15 7" stroke="${back}" stroke-width=".9" fill="none"/>` +
      Array.from({ length: 5 }, (_, i) => `<path d="M${-8 + i * 5} -6 q2 6 0 12" stroke="${back}" stroke-width=".5" fill="none" opacity=".6"/>`).join('') +
      `<path d="M-2 -10 l6 -5 l4 4" fill="${back}" opacity=".6"/>` +
      `<circle cx="-23" cy="-2" r="1.9" fill="#fff"/><circle cx="-23" cy="-2" r="1" fill="#1a1a1a"/></g>`;
  }
  function pierog(x, y, rot, s = 1, fried = false) {
    const fill = fried ? '#e6bf7c' : C.dough;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
      `<path d="M-13 4 A13 13 0 0 1 13 4 Z" fill="${fill}" stroke="${C.crimp}" stroke-width=".9"/>` +
      `<path d="M-11 3 A11 11 0 0 1 11 3" fill="none" stroke="${C.crimp}" stroke-width="1.6" stroke-dasharray="1.2 1.4"/>` +
      `<path d="M-6 -2 q6 -4 12 0" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" fill="none"/>` +
      (fried ? `<ellipse cx="2" cy="-1" rx="4" ry="2" fill="#c98a3a" opacity=".45"/>` : '') + `</g>`;
  }
  function uszko(x, y, rot, s = 1) {
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
      `<path d="M-7 2.5 C-8 -7 8 -7 7 2.5 C4.5 0 2.5 4.5 0 4.5 C-2.5 4.5 -4.5 0 -7 2.5Z" fill="${C.dough}" stroke="${C.crimp}" stroke-width=".8"/>` +
      `<path d="M-3.5 -1.5 C-1.5 -3.5 1.5 -3.5 3.5 -1.5" stroke="${C.crimp}" fill="none" stroke-width=".8"/></g>`;
  }
  function spiralSlice(x, y, r) {
    let d = ''; const turns = 3.2, n = 80;
    for (let i = 0; i <= n; i++) {
      const t = i / n * turns * Math.PI * 2, rr = (i / n) * r * .82;
      d += (i ? 'L' : 'M') + f(x + Math.cos(t) * rr) + ' ' + f(y + Math.sin(t) * rr);
    }
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#b9783a" stroke="#8d5524" stroke-width=".8"/>` +
      `<circle cx="${x}" cy="${y}" r="${f(r * .88)}" fill="${C.poppy}"/>` +
      `<path d="${d}" stroke="${C.dough}" stroke-width="${f(r * .14)}" fill="none" stroke-linecap="round"/>`;
  }
  function mandarin(x, y, r = 7, leaf = true) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.mandarin}" stroke="#c46c1c" stroke-width=".7"/>` +
      `<circle cx="${f(x - r * .3)}" cy="${f(y - r * .35)}" r="${f(r * .3)}" fill="#fff" opacity=".25"/>` +
      `<circle cx="${x}" cy="${y}" r=".9" fill="#7a5a2a"/>` +
      (leaf ? `<path d="M${x} ${y} q5 -8 11 -6 q-4 6 -11 6Z" fill="${C.forestL}"/>` : '');
  }
  function candle(x, y, r = 5) {
    return `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="#ffd27a" opacity=".22"/>` +
      `<circle cx="${x}" cy="${y}" r="${r + 2}" fill="${C.gold}" stroke="${C.goldD}" stroke-width=".7"/>` +
      `<circle cx="${x}" cy="${y}" r="${r}" fill="#f8f1e0" stroke="#e5dac3" stroke-width=".6"/>` +
      `<circle cx="${x}" cy="${y}" r="1.6" fill="#ffb648"/><circle cx="${x}" cy="${y}" r=".7" fill="#fff6d8"/>`;
  }

  // ---------- dishes ----------
  const I = {};
  const meta = [];
  function add(key, label, cat, inner) { I[key] = svg(inner); meta.push({ key, label, cat }); }

  add('barszcz', 'Barszcz czerwony', 'zupy',
    bowl(50, 50, 40, 'navy', C.beet) +
    `<path d="M33 48 C40 38 58 40 66 50" stroke="${C.beetL}" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>` +
    `<path d="M62 30 L88 8" stroke="${C.gold}" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="58" cy="35" rx="9" ry="7" fill="${C.gold}" stroke="${C.goldD}" stroke-width=".8"/><ellipse cx="58" cy="35" rx="6.5" ry="4.8" fill="${C.beet}"/>`);

  add('barszcz_kubki', 'Barszcz w filiżankach', 'zupy',
    [[30, 32], [70, 34], [50, 70]].map(([x, y]) =>
      shadow(x, y, 17) + `<circle cx="${x}" cy="${y}" r="17" fill="${C.porcelain}" stroke="${C.goldD}" stroke-width="1"/>` +
      `<circle cx="${x}" cy="${y}" r="11" fill="${C.porcelain}" stroke="${C.gold}" stroke-width="1.2"/>` +
      `<circle cx="${x}" cy="${y}" r="9" fill="${C.beet}"/><path d="M${x + 11} ${y - 3} q6 3 0 7" stroke="${C.gold}" stroke-width="2" fill="none"/>` +
      `<circle cx="${x - 3}" cy="${y - 3}" r="2" fill="#fff" opacity=".25"/>`).join(''));

  add('grzybowa', 'Zupa grzybowa', 'zupy',
    bowl(50, 50, 40, 'white', '#9a7448') +
    scatter(11, 9, 50, 50, 22, (x, y, r) => { const a = f(r() * 360); return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-5 0 a5 4 0 0 1 10 0 Z" fill="#e8d2ac" stroke="#7a5530" stroke-width=".6"/><rect x="-1.6" y="0" width="3.2" height="4" fill="#e8d2ac" stroke="#7a5530" stroke-width=".5"/></g>`; }) +
    scatter(12, 22, 50, 50, 26, dot(C.dill, .5, 1)) +
    `<path d="M40 40 q10 -6 22 2" stroke="#f3e3c5" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"/>`);

  add('uszka', 'Uszka z grzybami', 'pierogi',
    plate(50, 50, 42, 'red') +
    [[50, 50, 0], [36, 40, 40], [62, 37, -30], [64, 58, 70], [44, 64, 150], [32, 54, 110], [52, 30, 20], [72, 47, 200], [42, 26, -60], [58, 70, 120], [28, 40, 80]]
      .map(([x, y, r]) => uszko(x, y, r, 1.1)).join(''));

  add('pierogi', 'Pierogi z kapustą i grzybami', 'pierogi',
    plate(50, 50, 42, 'white') +
    [[38, 38, -20], [62, 36, 25], [36, 60, 200], [62, 62, 160], [50, 49, 90]].map(([x, y, r]) => pierog(x, y, r, 1.05, true)).join('') +
    scatter(13, 16, 50, 50, 24, dot('#a8672a', .8, 1.6, .85)) + scatter(14, 10, 50, 50, 24, dot(C.dill, .5, .9)));

  add('pierogi_ruskie', 'Pierogi ruskie', 'pierogi',
    plate(50, 50, 42, 'green') +
    [[38, 40, -10], [62, 40, 15], [50, 62, 180], [36, 58, 210], [64, 60, 150]].map(([x, y, r]) => pierog(x, y, r, 1)).join('') +
    scatter(15, 18, 50, 50, 22, dot('#d9a85b', .8, 1.5)));

  add('karp_smazony', 'Karp smażony', 'ryby',
    oval(50, 50, 46, 34, 'white') +
    [[36, 44, -15], [56, 40, 10], [44, 60, 5], [64, 58, -10]].map(([x, y, r]) =>
      `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-11" y="-7" width="22" height="14" rx="5" fill="${C.brown}" stroke="${C.brownD}" stroke-width=".9"/>` +
      `<path d="M-7 -3 l14 0 M-7 1 l14 0" stroke="${C.brownD}" stroke-width=".6" opacity=".6"/><ellipse cx="-3" cy="-3" rx="4" ry="1.5" fill="#e3b470" opacity=".7"/></g>`).join('') +
    lemon(76, 44, 6) + lemon(24, 56, 5.5) + dillSprig(70, 64, 30) + dillSprig(22, 40, -30));

  add('karp_galareta', 'Karp w galarecie', 'ryby',
    oval(50, 50, 46, 34, 'navy') +
    `<ellipse cx="50" cy="50" rx="34" ry="22" fill="#e9c77a" opacity=".55"/>` +
    [[38, 46], [58, 44], [48, 58]].map(([x, y]) => `<rect x="${x - 9}" y="${y - 6}" width="18" height="12" rx="4" fill="#f1ead8" stroke="#b9a988" stroke-width=".7"/>`).join('') +
    [[30, 52], [44, 38], [62, 56], [70, 46], [52, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.carrot}" stroke="#c4621a" stroke-width=".5"/><circle cx="${x}" cy="${y}" r="1.2" fill="#f3a35c"/>`).join('') +
    scatter(16, 10, 50, 50, 24, dot(C.dill, .6, 1.1), 16) +
    `<ellipse cx="50" cy="50" rx="34" ry="22" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/>`);

  add('ryba_pieczona', 'Ryba pieczona', 'ryby',
    oval(50, 50, 47, 32, 'white') + fish(50, 50, 70, -8, '#c9c2a8', '#7d7259') +
    lemon(34, 66, 4.5) + lemon(44, 68, 4.5) + lemon(56, 34, 4.5) + dillSprig(66, 62, 10, 1.2) + dillSprig(24, 38, -20, 1.1));

  add('sledzie_olej', 'Śledzie w oleju', 'przystawki',
    rectDish(10, 22, 80, 56, '#e6d590', 'white') +
    [0, 1, 2, 3].map(i => `<g transform="translate(${26 + i * 16} 50) rotate(${-8 + i * 5})"><rect x="-5.5" y="-20" width="11" height="40" rx="5.5" fill="${C.silver}" stroke="${C.silverD}" stroke-width=".8"/><rect x="-5.5" y="-20" width="4" height="40" rx="2" fill="${C.silverD}" opacity=".6"/></g>`).join('') +
    [[30, 38], [52, 62], [68, 40], [44, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="none" stroke="#d6bfd8" stroke-width="1.5"/>`).join('') +
    scatter(17, 10, 50, 50, 30, dot(C.dill, .5, 1), 20));

  add('sledzie_smietana', 'Śledzie w śmietanie', 'przystawki',
    bowl(50, 50, 40, 'green', '#f4ede0') +
    scatter(18, 9, 50, 50, 20, (x, y, r) => `<rect x="${x - 4}" y="${y - 2.5}" width="8" height="5" rx="2" fill="${C.silver}" stroke="${C.silverD}" stroke-width=".5" transform="rotate(${f(r() * 180)} ${x} ${y})"/>`) +
    scatter(19, 8, 50, 50, 22, (x, y) => `<rect x="${x - 2}" y="${y - 2}" width="4" height="4" fill="#eef2c4" stroke="#c8cf86" stroke-width=".4"/>`) +
    scatter(20, 20, 50, 50, 24, dot(C.dill, .5, 1)));

  add('jajka', 'Jajka faszerowane', 'przystawki',
    plate(50, 50, 42, 'white') +
    [[36, 38, 20], [62, 36, -20], [34, 62, -15], [62, 62, 15], [50, 50, 90]].map(([x, y, r]) =>
      `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="11" ry="8" fill="#fffdf6" stroke="#ddd3bd" stroke-width=".7"/>` +
      `<path d="M-5 0 l1.5 -3 l2 2 l1.5 -3 l2 3 l1.5 -2 l1.5 3 l-1.5 3 l-2 -2 l-1.5 3 l-2 -3 l-1.5 2Z" fill="#f2c94c" stroke="#d9a72a" stroke-width=".4"/></g>`).join('') +
    scatter(21, 18, 50, 50, 26, dash('#4e7a34', 2.2, .8)));

  add('ryba_po_grecku', 'Ryba po grecku', 'ryby',
    rectDish(8, 18, 84, 64, '#e3743a', 'white') +
    scatter(22, 70, 50, 50, 30, strand('#f39a4a', 7, 1.4), 22) + scatter(23, 30, 50, 50, 30, strand('#f6d08a', 6, 1.1), 22) +
    scatter(24, 12, 50, 50, 28, dot(C.dill, .6, 1.1), 20));

  add('kapusta_groch', 'Kapusta z grochem', 'dodatki',
    bowl(50, 50, 40, 'navy', '#c4b779') +
    scatter(25, 60, 50, 50, 26, strand('#a89a52', 6, 1.2)) + scatter(26, 26, 50, 50, 25, dot('#d4ad45', 1.6, 2.4)) +
    scatter(27, 12, 50, 50, 25, dot('#e9cf7a', 1, 1.6)));

  add('kapusta_grzyby', 'Kapusta z grzybami', 'dodatki',
    bowl(50, 50, 40, 'white', '#9c8a55') +
    scatter(28, 60, 50, 50, 26, strand('#7a6a36', 6, 1.2)) +
    scatter(29, 7, 50, 50, 22, (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${f(r() * 360)})"><path d="M-4 0 a4 3.2 0 0 1 8 0 Z" fill="#5e3f22"/><rect x="-1.2" y="0" width="2.4" height="3" fill="#8a6a44"/></g>`));

  add('ziemniaki', 'Ziemniaki z koperkiem', 'dodatki',
    bowl(50, 50, 40, 'green', '#efe3c4') +
    [[40, 40, 20], [58, 38, -30], [36, 56, 70], [52, 54, 10], [64, 56, -60], [48, 66, 40], [50, 30, 80]].map(([x, y, r]) =>
      `<ellipse cx="${x}" cy="${y}" rx="8.5" ry="6.5" fill="#ebc96b" stroke="#c9a347" stroke-width=".7" transform="rotate(${r} ${x} ${y})"/><ellipse cx="${x - 2}" cy="${y - 2}" rx="3" ry="1.6" fill="#fff" opacity=".35"/>`).join('') +
    scatter(30, 40, 50, 50, 26, dash(C.dill, 2, .7)) + `<rect x="54" y="44" width="8" height="6" rx="1.5" fill="#fff2b6" opacity=".9"/>`);

  add('kasza', 'Kasza', 'dodatki',
    bowl(50, 50, 40, 'white', '#b98a4e') + scatter(31, 260, 50, 50, 28, dot('#d8ad6a', .7, 1.2)) + scatter(32, 60, 50, 50, 28, dot('#8f6230', .6, 1)));

  add('salatka_jarzynowa', 'Sałatka jarzynowa', 'salatki',
    bowl(50, 50, 40, 'red', '#f1e6c3') +
    scatter(33, 46, 50, 50, 26, (x, y, r) => { const cols = ['#e07b2a', '#8fae4a', '#d9c06a', '#f4f0e2', '#6f8f3a', '#e6b14a']; return `<rect x="${x - 1.8}" y="${y - 1.8}" width="3.6" height="3.6" rx=".6" fill="${cols[Math.floor(r() * cols.length)]}" transform="rotate(${f(r() * 90)} ${x} ${y})"/>`; }) +
    scatter(34, 14, 50, 50, 26, dot('#79a33f', 1.1, 1.6)) + holly(58, 40, .55, -20));

  add('salatka_zielona', 'Sałatka zielona', 'salatki',
    bowl(50, 50, 40, 'white', '#cfe0a3') +
    scatter(35, 14, 50, 50, 22, (x, y, r) => `<path d="M${x} ${y} c4 -8 12 -6 11 2 c-2 6 -9 6 -11 -2Z" fill="${r() > .5 ? '#7ea94a' : '#5e8f3a'}" stroke="#3f6b2a" stroke-width=".5" transform="rotate(${f(r() * 360)} ${x} ${y})"/>`) +
    [[40, 42], [60, 56], [56, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#d63a33"/><path d="M${x - 2} ${y} h4" stroke="#f3a19a" stroke-width=".8"/>`).join('') +
    [[44, 60], [62, 44], [34, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#e9f0c8" stroke="#5e8f3a" stroke-width="1.2"/>`).join(''));

  add('sos', 'Sos', 'sosy',
    shadow(52, 52, 30, 20) +
    `<path d="M14 52 C14 30 44 26 64 38 L90 48 L64 60 C44 76 14 72 14 52Z" fill="${C.porcelain}" stroke="${C.goldD}" stroke-width="1.1"/>` +
    `<path d="M20 52 C20 36 44 33 60 42 L76 48 L60 56 C44 68 20 66 20 52Z" fill="#d9c08a"/>` +
    `<path d="M26 48 C32 40 46 40 54 44" stroke="#fff" stroke-opacity=".45" stroke-width="1.8" fill="none" stroke-linecap="round"/>` +
    `<path d="M14 46 C2 44 2 60 14 58" stroke="${C.gold}" stroke-width="3" fill="none"/>` + dillSprig(36, 54, -10, .9));

  add('cwikla', 'Ćwikła / chrzan', 'sosy',
    bowl(50, 50, 34, 'navy', '#a3214a') + scatter(36, 50, 50, 50, 20, strand('#c9457a', 5, .9)) +
    shadow(80, 78, 12) + `<circle cx="80" cy="78" r="12" fill="${C.porcelain}" stroke="${C.goldD}" stroke-width=".9"/><circle cx="80" cy="78" r="8" fill="#f6f1e3"/>` + scatter(37, 12, 80, 78, 6, dash('#d8ccb0', 2, .6)));

  add('warzywa', 'Warzywa pieczone', 'warzywa',
    oval(50, 50, 46, 34, 'navy') +
    [[30, 42, 15, '#e07b2a'], [44, 38, -5, '#e8892b'], [58, 44, 10, '#d96a22'], [36, 58, -10, '#efe0b8'], [62, 60, 20, '#efe0b8']].map(([x, y, r, c]) =>
      `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-14 -2.6 Q0 -4 14 -.5 Q0 4 -14 2.6Z" fill="${c}" stroke="#00000030" stroke-width=".6"/><path d="M-14 -1.5 l-5 -3 M-14 0 l-6 0 M-14 1.5 l-5 3" stroke="${C.forestL}" stroke-width="1.1" stroke-linecap="round"/></g>`).join('') +
    [[74, 46], [72, 60], [50, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#7a1f3d"/><path d="M${x - 5.5} ${y} a5.5 5.5 0 0 0 11 0" fill="#9a2f52"/>`).join('') +
    scatter(38, 18, 50, 50, 28, dot('#3f6b3a', .5, 1), 20));

  add('chleb', 'Chleb', 'pieczywo',
    board(10, 16, 80, 68) + shadow(50, 50, 30) +
    `<circle cx="50" cy="50" r="30" fill="#b9783a" stroke="#8d5524" stroke-width="1"/><circle cx="46" cy="45" r="20" fill="#c98a48" opacity=".7"/>` +
    `<path d="M32 38 Q50 30 68 38 M30 50 Q50 42 70 50 M32 62 Q50 54 68 62" stroke="#e8c48c" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
    scatter(39, 40, 50, 50, 28, dot('#fff', .4, .9, .55)));

  add('chalka', 'Chałka', 'pieczywo',
    board(6, 24, 88, 52) + shadow(50, 50, 38, 16) +
    Array.from({ length: 7 }, (_, i) => `<ellipse cx="${18 + i * 10.5}" cy="${i % 2 ? 46 : 54}" rx="8" ry="${i === 0 || i === 6 ? 7 : 9}" fill="${i % 2 ? '#c9802f' : '#b86f24'}" stroke="#8d5524" stroke-width=".7" transform="rotate(${i % 2 ? -30 : 30} ${18 + i * 10.5} ${i % 2 ? 46 : 54})"/>`).join('') +
    Array.from({ length: 7 }, (_, i) => `<ellipse cx="${16 + i * 10.5}" cy="${i % 2 ? 44 : 52}" rx="3" ry="1.6" fill="#f2c07a" opacity=".55"/>`).join('') +
    scatter(40, 26, 50, 50, 34, dot('#f6ead0', .5, .8), 10));

  add('oplatek', 'Opłatek', 'pieczywo',
    plate(50, 50, 42, 'red') + scatter(41, 26, 50, 50, 30, strand('#d9b866', 12, .8)) +
    `<rect x="30" y="36" width="40" height="28" rx="1" fill="#fffdf6" stroke="#e7dfcd" stroke-width=".8" transform="rotate(-6 50 50)"/>` +
    `<g transform="rotate(-6 50 50)" stroke="#e2d8c2" fill="none" stroke-width=".7"><rect x="33" y="39" width="34" height="22"/><path d="M50 42 l2 5 l5 0 l-4 3 l2 5 l-5 -3 l-5 3 l2 -5 l-4 -3 l5 0Z"/></g>` +
    holly(70, 68, .6, 30));

  add('makowiec', 'Makowiec', 'desery',
    oval(50, 50, 47, 34, 'white') +
    `<rect x="16" y="42" width="44" height="22" rx="10" fill="#b9783a" stroke="#8d5524" stroke-width=".8" transform="rotate(-8 38 53)"/>` +
    `<path d="M20 50 l6 -5 l5 6 l6 -6 l5 6 l6 -6 l5 6 l5 -5" stroke="#fffaf0" stroke-width="2.4" fill="none" stroke-linecap="round" transform="rotate(-8 38 53)"/>` +
    scatter(42, 8, 38, 52, 14, dot('#e8892b', .8, 1.3), 6) +
    spiralSlice(66, 40, 10) + spiralSlice(72, 60, 9.5));

  add('sernik', 'Sernik', 'desery',
    plate(50, 50, 42, 'navy') +
    [[38, 38], [62, 38], [38, 62], [62, 62]].map(([x, y]) => `<rect x="${x - 10}" y="${y - 10}" width="20" height="20" rx="2" fill="#f2dda6" stroke="#c9a04f" stroke-width="1"/><rect x="${x - 10}" y="${y - 10}" width="20" height="20" rx="2" fill="none" stroke="#d9a458" stroke-width="2.2" opacity=".7"/>`).join('') +
    scatter(43, 14, 50, 50, 20, dot('#6e3a1c', .7, 1.1)));

  add('piernik', 'Piernik', 'desery',
    board(8, 22, 84, 56) + `<rect x="18" y="32" width="64" height="36" rx="4" fill="#4a2a1c" stroke="#2f1a10" stroke-width="1"/>` +
    `<path d="M22 38 q20 -3 56 0" stroke="#6b4030" stroke-width="2" fill="none" opacity=".7"/>` +
    [[28, 42], [40, 50], [52, 42], [64, 50], [34, 60], [58, 60], [72, 40]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2" fill="#efdcb6" stroke="#c8a774" stroke-width=".5" transform="rotate(30 ${x} ${y})"/>`).join('') +
    `<path d="M46 56 l2 -3 l2 3 l-2 3Z" fill="${C.gold}"/>`);

  add('kutia', 'Kutia', 'desery',
    bowl(50, 50, 40, 'navy', '#c9ab7a') + scatter(44, 220, 50, 50, 27, dot(C.poppy, .5, .9)) +
    scatter(45, 9, 50, 50, 22, (x, y, r) => `<path d="M${x - 3} ${y} q1 -4 3 -2 q2 -3 3 2 q-1 3 -3 2 q-2 2 -3 -2Z" fill="#b0773e" stroke="#7a5128" stroke-width=".4" transform="rotate(${f(r() * 360)} ${x} ${y})"/>`) +
    scatter(46, 12, 50, 50, 24, dot('#6e3a5a', .9, 1.4)) +
    `<path d="M32 44 C40 52 52 40 66 50" stroke="#e0a43a" stroke-width="2.2" fill="none" opacity=".85" stroke-linecap="round"/>`);

  add('pierniczki', 'Pierniczki', 'desery',
    plate(50, 50, 42, 'green') +
    [[38, 38, 0], [62, 40, 20], [50, 62, -10]].map(([x, y, r]) => {
      const pts = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? 4.6 : 11; return f(x + Math.cos(a) * rr) + ' ' + f(y + Math.sin(a) * rr); }).join(' L');
      return `<path d="M${pts}Z" fill="#b8733a" stroke="#8a4e22" stroke-width=".7" transform="rotate(${r} ${x} ${y})"/><path d="M${pts}Z" fill="none" stroke="#fff" stroke-width=".7" stroke-dasharray="1.2 1" transform="rotate(${r} ${x} ${y}) translate(${f(x * .22)} ${f(y * .22)}) scale(.78)"/>`;
    }).join('') +
    [[34, 60], [66, 62]].map(([x, y]) => `<path d="M${x} ${y + 7} C${x - 12} ${y - 2} ${x - 6} ${y - 10} ${x} ${y - 4} C${x + 6} ${y - 10} ${x + 12} ${y - 2} ${x} ${y + 7}Z" fill="#a8652f" stroke="#7a451c" stroke-width=".7"/><path d="M${x - 4} ${y - 1} q4 4 8 0" stroke="#fff" stroke-width=".9" fill="none"/>`).join(''));

  add('kompot', 'Kompot z suszu', 'napoje',
    shadow(46, 52, 32) +
    `<path d="M76 40 L94 50 L76 60Z" fill="${C.porcelain}" stroke="${C.goldD}" stroke-width="1"/>` +
    `<path d="M14 40 C2 40 2 64 14 64" stroke="${C.porcelain}" stroke-width="5" fill="none"/><path d="M14 40 C2 40 2 64 14 64" stroke="${C.goldD}" stroke-width="1" fill="none" opacity=".6"/>` +
    `<circle cx="46" cy="52" r="32" fill="${C.porcelain}" stroke="${C.goldD}" stroke-width="1.1"/><circle cx="46" cy="52" r="26" fill="#9b5a24"/>` +
    `<circle cx="46" cy="52" r="24.5" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="2.6"/>` +
    scatter(47, 8, 46, 52, 16, (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2.6" fill="${r() > .5 ? '#3e1f22' : '#c2843e'}" transform="rotate(${f(r() * 180)} ${x} ${y})"/>`) +
    `<path d="M30 40 q10 -8 24 -4" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/>`);

  add('wino', 'Wino', 'napoje',
    `<g transform="rotate(-35 50 50)"><rect x="10" y="40" width="52" height="20" rx="9" fill="${C.ink}" opacity=".2" transform="translate(2 3)"/>` +
    `<path d="M14 40 h34 q8 0 12 6 h18 v8 h-18 q-4 6 -12 6 h-34 q-6 0 -6 -10 q0 -10 6 -10Z" fill="#1f2e24" stroke="#0f1a13" stroke-width=".8"/>` +
    `<rect x="78" y="45" width="6" height="10" rx="1.5" fill="${C.burgundy}"/><rect x="18" y="42.5" width="22" height="15" rx="1" fill="#f3ead6" stroke="${C.gold}" stroke-width=".8"/>` +
    `<path d="M22 47 h14 M22 50 h10 M22 53 h14" stroke="${C.burgundy}" stroke-width=".8"/><path d="M14 43 h40" stroke="#fff" stroke-opacity=".25" stroke-width="1.6"/></g>` +
    shadow(74, 72, 13) + `<circle cx="74" cy="72" r="13" fill="#fff" fill-opacity=".55" stroke="#c9c2b0" stroke-width="1"/><circle cx="74" cy="72" r="9" fill="${C.burgundy}" opacity=".85"/><circle cx="71" cy="69" r="2.5" fill="#fff" opacity=".4"/>`);

  add('soki', 'Soki i woda', 'napoje',
    shadow(40, 46, 24) + `<circle cx="40" cy="46" r="24" fill="#fff" fill-opacity=".6" stroke="#c9c2b0" stroke-width="1.2"/><circle cx="40" cy="46" r="19" fill="#f0a640" opacity=".85"/>` +
    `<circle cx="40" cy="46" r="10" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>` + lemon(46, 40, 5) +
    [[76, 34, '#f0a640'], [72, 70, '#e8eef0'], [44, 80, '#b3263c']].map(([x, y, c]) => shadow(x, y, 10) + `<circle cx="${x}" cy="${y}" r="10" fill="#fff" fill-opacity=".6" stroke="#c9c2b0" stroke-width="1"/><circle cx="${x}" cy="${y}" r="7" fill="${c}" opacity=".85"/>`).join(''));

  add('mandarynki', 'Mandarynki', 'desery',
    bowl(50, 50, 40, 'white', '#efe3c4') +
    [[40, 40], [60, 40], [50, 56], [36, 58], [64, 60], [50, 30]].map(([x, y]) => mandarin(x, y, 9, false)).join('') +
    `<path d="M58 34 q12 -12 22 -6 q-8 10 -22 6Z" fill="${C.forestL}"/><path d="M42 66 q-14 6 -18 -2 q10 -6 18 2Z" fill="#2f5233"/>`);

  add('swieca', 'Świece i dekoracje', 'inne',
    scatter(48, 40, 50, 54, 30, strand('#d9b866', 16, .9), 22) + candle(50, 50, 10) + holly(26, 30, .9, -20) + holly(72, 72, .9, 150) +
    `<path d="M70 26 l3 6 l6 1 l-4.5 4 l1 6 l-5.5 -3 l-5.5 3 l1 -6 l-4.5 -4 l6 -1Z" fill="${C.gold}" stroke="${C.goldD}" stroke-width=".6"/>`);

  add('przystawki', 'Przekąski (deska)', 'przystawki',
    board(8, 18, 84, 64) +
    [[28, 36, '#f3e0a0'], [50, 32, '#f6edd0'], [72, 38, '#e9c46a']].map(([x, y, c]) => `<path d="M${x - 10} ${y + 8} L${x} ${y - 9} L${x + 10} ${y + 8}Z" fill="${c}" stroke="#c9a34f" stroke-width=".7"/>`).join('') +
    [[30, 62], [40, 66], [50, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#6b8f3a" stroke="#3f6b2a" stroke-width=".6"/>`).join('') +
    mandarin(68, 62, 7, true) + scatter(49, 12, 50, 50, 30, dot('#8b1a2b', 1, 1.6), 24));

  // fallback per category
  const CATEGORY_FALLBACK = {
    przystawki: 'przystawki', zupy: 'barszcz', pierogi: 'pierogi', ryby: 'ryba_pieczona',
    dodatki: 'ziemniaki', salatki: 'salatka_jarzynowa', sosy: 'sos', warzywa: 'warzywa',
    pieczywo: 'chleb', desery: 'makowiec', napoje: 'kompot', inne: 'swieca',
  };

  // keyword → illustration
  const KEYWORDS = [
    [/filiżan|kubk/, 'barszcz_kubki'], [/barszcz/, 'barszcz'], [/grzybow/, 'grzybowa'], [/uszk/, 'uszka'],
    [/ruski/, 'pierogi_ruskie'], [/pierog|pieróg/, 'pierogi'], [/po grecku/, 'ryba_po_grecku'], [/galar/, 'karp_galareta'],
    [/karp/, 'karp_smazony'], [/śmietan/, 'sledzie_smietana'], [/śled/, 'sledzie_olej'], [/jaj/, 'jajka'],
    [/łoso|dorsz|pstrąg|ryb/, 'ryba_pieczona'], [/kapust.*(groch)|groch/, 'kapusta_groch'], [/kapust/, 'kapusta_grzyby'],
    [/ziemniak|pyr/, 'ziemniaki'], [/kasz/, 'kasza'], [/jarzynow|warzywn.*sałat/, 'salatka_jarzynowa'], [/sałat|surówk/, 'salatka_zielona'],
    [/ćwik|chrzan/, 'cwikla'], [/sos|dip/, 'sos'], [/marchew|burak|warzyw|pietrusz/, 'warzywa'], [/chałk/, 'chalka'],
    [/opłat/, 'oplatek'], [/chleb|bułk|pieczyw/, 'chleb'], [/makow|strucl/, 'makowiec'], [/sernik/, 'sernik'],
    [/pierniczk|ciastecz/, 'pierniczki'], [/piernik/, 'piernik'], [/kuti/, 'kutia'], [/kompot/, 'kompot'],
    [/win|szampan|nalew|prosecc/, 'wino'], [/sok|wod|lemoniad/, 'soki'], [/mandaryn|pomarańcz|owoc/, 'mandarynki'],
    [/świec|dekor|siank/, 'swieca'], [/deska|przekąsk|zakąsk|ser/, 'przystawki'],
  ];
  function match(name, cat) {
    const n = (name || '').toLowerCase();
    for (const [re, key] of KEYWORDS) if (re.test(n)) return key;
    return CATEGORY_FALLBACK[cat] || 'swieca';
  }


export const ILLU: Record<string, string> = I;
export const ILLU_META: { key: string; label: string; cat: string }[] = meta;
export const CATEGORY_ILLUSTRATION: Record<string, string> = CATEGORY_FALLBACK;
export const matchIllustration: (name: string, category: string) => string = match;
export const parts = { holly, candle, mandarin, rng, C };
