/* Illustrated top-down table. Vertical on phones, horizontal on wide screens.
   Geometry is computed in (u = along the table, v = across) and mapped to x/y. */
(function () {
  const { holly, candle, mandarin, rng, C } = window.ILLU_PARTS;
  const AVATAR = ['#6e1423', '#1f3a2e', '#1b2440', '#8f6d3c'];
  const avatarColor = (name) => AVATAR[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR.length];

  // ---- place setting (diner at the bottom of the 96×72 box) ----
  function settingSVG(isMe) {
    const tartan = `<pattern id="tt" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#8a1a2c"/><rect x="0" width="3" height="8" fill="#14261d" opacity=".55"/><rect y="0" width="8" height="3" fill="#14261d" opacity=".55"/><rect x="5" width=".6" height="8" fill="#d8bd8a" opacity=".7"/><rect y="5" width="8" height=".6" fill="#d8bd8a" opacity=".7"/></pattern>`;
    let beads = '';
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; beads += `<circle cx="${(48 + Math.cos(a) * 24.5).toFixed(1)}" cy="${(40 + Math.sin(a) * 24.5).toFixed(1)}" r=".9" fill="#e9d3a2"/>`; }
    return `<svg viewBox="0 0 96 72" xmlns="http://www.w3.org/2000/svg"><defs>${tartan}</defs>` +
      (isMe ? `<circle cx="48" cy="40" r="33" fill="#ffd98a" opacity=".35"/><circle cx="48" cy="40" r="30.5" fill="none" stroke="${C.gold}" stroke-width="1.2" stroke-dasharray="2 2"/>` : '') +
      `<ellipse cx="50" cy="43" rx="27" ry="27" fill="${C.ink}" opacity=".16"/>` +
      `<circle cx="48" cy="40" r="27" fill="#c49a5a" stroke="#8f6d3c" stroke-width="1"/>${beads}` +
      `<circle cx="48" cy="40" r="21" fill="${C.porcelain}" stroke="#d8bd8a" stroke-width="1"/><circle cx="48" cy="40" r="15" fill="none" stroke="#e6d6b4" stroke-width=".8"/>` +
      `<g transform="rotate(-38 48 40)"><rect x="41" y="27" width="14" height="26" rx="1.5" fill="url(#tt)" stroke="#5a0f1c" stroke-width=".5"/><path d="M41 31 h14" stroke="#5a0f1c" stroke-width=".4" opacity=".6"/></g>` +
      holly(50, 38, .42, 20) +
      // fork
      `<g fill="${C.gold}" stroke="${C.goldD}" stroke-width=".3"><rect x="13.2" y="26" width="1.8" height="32" rx=".9"/><rect x="10" y="17" width="1" height="10"/><rect x="12" y="17" width="1" height="10"/><rect x="14" y="17" width="1" height="10"/><rect x="16" y="17" width="1" height="10"/><rect x="10" y="25" width="7" height="3" rx="1.2"/></g>` +
      // knife & spoon
      `<g fill="${C.gold}" stroke="${C.goldD}" stroke-width=".3"><path d="M80 17 q3.5 6 0 18 v23 h-2 v-41z"/><ellipse cx="88" cy="21" rx="2.8" ry="4.2"/><rect x="87.2" y="24" width="1.6" height="34" rx=".8"/></g>` +
      // glass
      `<circle cx="78" cy="8" r="6.5" fill="#fff" fill-opacity=".55" stroke="#cfc6b2" stroke-width=".8"/><circle cx="76.5" cy="6.5" r="1.6" fill="#fff" opacity=".8"/>` +
      `</svg>`;
  }

  // ---- wreath (centre piece) ----
  function wreathSVG() {
    const r = rng(7); let g = '';
    for (let i = 0; i < 230; i++) {
      const a = r() * Math.PI * 2, rad = 40 + r() * 20, len = 6 + r() * 6;
      const t = a + Math.PI / 2 + (r() - .5) * 1.2;
      const x = 80 + Math.cos(a) * rad, y = 80 + Math.sin(a) * rad;
      g += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.cos(t) * len).toFixed(1)} ${(Math.sin(t) * len).toFixed(1)}" stroke="${['#1f3a2e', '#2e5141', '#3f6b3a', '#173024'][i % 4]}" stroke-width="${(1.4 + r()).toFixed(1)}" stroke-linecap="round"/>`;
    }
    for (let i = 0; i < 6; i++) { // pine cones
      const a = i / 6 * Math.PI * 2 + .3, x = 80 + Math.cos(a) * 50, y = 80 + Math.sin(a) * 50;
      g += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 57).toFixed(0)})"><ellipse rx="7" ry="4.6" fill="#7a5128"/><path d="M-5 -2 l2 2 l-2 2 M-1 -3 l2 3 l-2 3 M3 -2.5 l2 2.5 l-2 2.5" stroke="#4e3218" stroke-width=".8" fill="none"/></g>`;
    }
    for (let i = 0; i < 10; i++) { // berries
      const a = i / 10 * Math.PI * 2 + .8, x = 80 + Math.cos(a) * (46 + (i % 3) * 5), y = 80 + Math.sin(a) * (46 + (i % 3) * 5);
      g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#b3263c"/><circle cx="${(x + 3).toFixed(1)}" cy="${(y + 2).toFixed(1)}" r="2.2" fill="#9c1e31"/>`;
    }
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4; g += candle(80 + Math.cos(a) * 50, 80 + Math.sin(a) * 50, 6); }
    g += `<path d="M80 128 q-14 -10 -20 2 q6 10 20 -2 q14 -10 20 2 q-6 10 -20 -2 M80 128 l-8 18 M80 128 l8 18" stroke="${C.gold}" stroke-width="3" fill="${C.goldL}" stroke-linejoin="round"/>`;
    g += `<text x="80" y="76" text-anchor="middle" font-family="Pinyon Script, cursive" font-size="17" fill="${C.burgundy}">Wesołych</text><text x="80" y="95" text-anchor="middle" font-family="Pinyon Script, cursive" font-size="17" fill="${C.burgundy}">Świąt</text>`;
    return `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg"><circle cx="80" cy="80" r="34" fill="#f5efe2" opacity=".92"/><circle cx="80" cy="80" r="31" fill="none" stroke="${C.gold}" stroke-width=".8"/>${g}</svg>`;
  }

  function decorSVG(kind) {
    if (kind === 0) return `<svg viewBox="-12 -12 24 24">${holly(-4, 0, .7, 10)}</svg>`;
    if (kind === 1) return `<svg viewBox="-12 -12 24 24">${mandarin(0, 1, 7, true)}</svg>`;
    if (kind === 2) { // star anise
      let p = ''; for (let i = 0; i < 8; i++) p += `<ellipse cx="0" cy="-5" rx="2" ry="5" fill="#7a4a24" transform="rotate(${i * 45})"/>`;
      return `<svg viewBox="-12 -12 24 24">${p}<circle r="1.5" fill="#4e2c14"/></svg>`;
    }
    return `<svg viewBox="-12 -12 24 24"><rect x="-10" y="-2.4" width="20" height="2.4" rx="1.2" fill="#9c5f24" transform="rotate(-30)"/><rect x="-10" y=".4" width="20" height="2.4" rx="1.2" fill="#b8733a" transform="rotate(-30)"/></svg>`;
  }

  function render(el, opts) {
    const { dishes, cats, people, me, newId } = opts;
    const W = el.clientWidth;
    const horizontal = W >= 820;
    const S = horizontal ? 86 : 74;       // setting zone depth
    const gap = horizontal ? 10 : 4;
    const pad = horizontal ? 40 : 34;
    const cell = horizontal ? 96 : 88;

    // items: dishes in category order + ghosts for empty categories
    const items = [];
    cats.forEach(c => {
      const ds = dishes.filter(d => d.cat === c.id);
      if (ds.length) ds.forEach(d => items.push({ type: 'dish', d }));
      else if (c.id !== 'inne') items.push({ type: 'ghost', c });
    });

    let T, L, lanes, pitch, wreathLen, rowsBefore, rows;
    if (!horizontal) {
      T = W; L = 0;
      const runnerW = T - 2 * (S + gap);
      lanes = Math.max(2, Math.floor(runnerW / cell));
      rows = Math.ceil(items.length / lanes);
      wreathLen = 168;
      const settingsLen = 8 * 110 + 2 * pad;
      L = Math.max(rows * 100 + wreathLen + 2 * pad, settingsLen);
      pitch = rows ? Math.min(140, (L - wreathLen - 2 * pad) / rows) : 0;
      L = Math.max(settingsLen, rows * pitch + wreathLen + 2 * pad);
    } else {
      L = W;
      wreathLen = 190;
      const avail = L - wreathLen - 2 * pad;
      lanes = Math.max(2, Math.ceil(items.length * 92 / avail));
      rows = Math.ceil(items.length / lanes);
      pitch = rows ? avail / rows : 0;
      T = 2 * (S + gap) + Math.max(lanes * 104, 200);
    }
    rowsBefore = Math.ceil(rows / 2);
    const v0 = S + gap, runnerW = T - 2 * v0;
    const extra = L - 2 * pad - wreathLen - rows * pitch;
    const xy = (u, v) => horizontal ? [u, v] : [v, u];

    el.style.height = (horizontal ? T : L) + 'px';
    el.classList.toggle('is-h', horizontal);
    let html = '';

    // runner
    const [rx, ry] = xy(10, v0 + 6);
    const [rw, rh] = horizontal ? [L - 20, runnerW - 12] : [runnerW - 12, L - 20];
    html += `<div class="runner tartan-red" style="left:${rx}px;top:${ry}px;width:${rw}px;height:${rh}px"></div>`;

    // settings
    const r = rng(3);
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i < 8; i++) {
        const name = people[side * 8 + i];
        const u = pad + (i + .5) * (L - 2 * pad) / 8;
        const v = side === 0 ? S / 2 : T - S / 2;
        const [x, y] = xy(u, v);
        const rot = horizontal ? (side === 0 ? 180 : 0) : (side === 0 ? 90 : -90);
        const isMe = name === me;
        html += `<div class="setting${isMe ? ' me' : ''}" style="left:${x}px;top:${y}px"><div class="setting-art" style="transform:translate(-50%,-50%) rotate(${rot}deg)">${settingSVG(isMe)}</div>` +
          `<div class="placecard">${name}</div></div>`;
        if (i < 7) { // decor between settings
          const [dx, dy] = xy(pad + (i + 1) * (L - 2 * pad) / 8, side === 0 ? 12 : T - 12);
          html += `<div class="decor" style="left:${dx}px;top:${dy}px;transform:translate(-50%,-50%) rotate(${Math.round(r() * 360)}deg)">${decorSVG((i + side) % 4)}</div>`;
        }
      }
    }

    // items
    items.forEach((it, idx) => {
      const row = Math.floor(idx / lanes), lane = idx % lanes;
      const lanesInRow = Math.min(lanes, items.length - row * lanes);
      let u = pad + extra / 2 + (row + .5) * pitch + (row >= rowsBefore ? wreathLen : 0);
      const laneW = runnerW / lanes;
      let v = v0 + (lane + .5) * laneW + (lanes - lanesInRow) * laneW / 2;
      v += (row % 2 ? 1 : -1) * (horizontal ? 0 : 5);
      u += (lane % 2 ? 1 : -1) * (horizontal ? 10 : 6);
      const [x, y] = xy(u, v);
      if (it.type === 'dish') {
        const d = it.d;
        const key = window.ILLU_MATCH(d.name, d.cat);
        const tilt = Math.round((r() - .5) * 16);
        html += `<button class="ontable${d.id === newId ? ' is-new' : ''}" style="left:${x}px;top:${y}px;--s:${cell}px" data-id="${d.id}">` +
          `<span class="ontable-art" style="transform:rotate(${tilt}deg)">${window.ILLU[key]}</span>` +
          `<span class="ontable-cook" style="background:${avatarColor(d.cook)}">${d.cook[0]}</span>` +
          `<span class="ontable-label">${d.name}</span></button>`;
      } else {
        html += `<button class="ghost" style="left:${x}px;top:${y}px;--s:${cell}px"><span class="ghost-plate"><span class="ghost-t">${it.c.label.split(' ')[0]}</span><span class="ghost-s">brakuje</span><span class="ghost-plus">+</span></span></button>`;
      }
    });

    // wreath
    const [wx, wy] = xy(pad + extra / 2 + rowsBefore * pitch + wreathLen / 2, T / 2);
    const wsize = horizontal ? 180 : Math.min(160, runnerW + 10);
    html += `<div class="wreath" style="left:${wx}px;top:${wy}px;width:${wsize}px;height:${wsize}px">${wreathSVG()}</div>`;

    el.innerHTML = html;
  }

  window.renderTable = render;
  window.avatarColor = avatarColor;
})();
