// 賞状メーカー：枠のデザイン
// 紙の短い辺を 1000 とした座標で描く（縦向き 1000×1414、横向き 1414×1000）
(function () {
  const r1 = n => Math.round(n * 10) / 10;
  const K = 1.35; // 絵の大きさの倍率
  const G = (x, y, size, rot, inner, flip) =>
    `<g transform="translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${r1(rot)})` : ''} scale(${r1((flip ? -1 : 1) * size * K / 100 * 1000) / 1000} ${r1(size * K / 100 * 1000) / 1000})">${inner}</g>`;
  const box = (W, H, i, stroke, sw, rx = 0, extra = '') =>
    `<rect x="${i}" y="${i}" width="${W - 2 * i}" height="${H - 2 * i}" rx="${rx}" fill="none" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
  const band = (W, H, o, i, fill, extra = '') =>
    `<path fill-rule="evenodd" fill="${fill}" ${extra} d="M${o} ${o}H${W - o}V${H - o}H${o}Z M${i} ${i}H${W - i}V${H - i}H${i}Z"/>`;
  // 四角の周りに等間隔で点をとる
  function edge(W, H, inset, sp, fn) {
    const x0 = inset, y0 = inset, x1 = W - inset, y1 = H - inset;
    const sides = [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]];
    const out = []; let i = 0;
    sides.forEach(([ax, ay, bx, by], s) => {
      const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / (sp * 1.3)));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        out.push(fn({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, a: s * 90, side: s, corner: k === 0, k, n }, i++));
      }
    });
    return out.join('');
  }
  // 1辺だけに等間隔で点をとる（両端はのぞく）
  function line(ax, ay, bx, by, n, fn) {
    let s = ''; n = Math.max(1, Math.round(n / 1.3));
    for (let k = 1; k <= n; k++) { const t = k / (n + 1); s += fn(ax + (bx - ax) * t, ay + (by - ay) * t, k - 1); }
    return s;
  }
  const corners = (W, H, i, fn) =>
    [[i, i, 0], [W - i, i, 1], [W - i, H - i, 2], [i, H - i, 3]].map(([x, y, k]) => fn(x, y, k)).join('');
  function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const pick = (arr, i) => arr[i % arr.length];
  const grad = (id, stops, x2 = 1, y2 = 1) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const GOLD = ['#8a6a1c', '#e9cf72', '#b8902e', '#f4e19a', '#9c7623'];
  const SILVER = ['#7c8590', '#eef1f4', '#a7aeb6', '#ffffff', '#858d97'];

  // ---------- 小さな絵（-50〜50 の大きさで描く） ----------
  const M = {
    sakura: (c = '#f7b6c8', cc = '#e0607e') => {
      let p = ''; for (let k = 0; k < 5; k++) p += `<path transform="rotate(${k * 72})" d="M0 0C-20-14-25-38-11-48L0-40L11-48C25-38 20-14 0 0Z" fill="${c}"/>`;
      return p + `<circle r="8" fill="${cc}"/>` + [0, 1, 2, 3, 4].map(k => `<circle transform="rotate(${k * 72 + 36})" cy="-14" r="2.6" fill="${cc}"/>`).join('');
    },
    petal: (c = '#f7b6c8') => `<path d="M0 30C-24 10-20-30 -6-40L0-32L6-40C20-30 24 10 0 30Z" fill="${c}"/>`,
    flower: (c = '#ff9ec4', cc = '#ffd84d') => {
      let p = ''; for (let k = 0; k < 5; k++) p += `<circle transform="rotate(${k * 72})" cy="-26" r="22" fill="${c}"/>`;
      return p + `<circle r="15" fill="${cc}"/>`;
    },
    ume: (c = '#e8445a', cc = '#ffe28a') => {
      let p = ''; for (let k = 0; k < 5; k++) p += `<circle transform="rotate(${k * 72})" cy="-24" r="22" fill="${c}"/>`;
      p += `<circle r="13" fill="${cc}"/>`;
      for (let k = 0; k < 10; k++) p += `<g transform="rotate(${k * 36})"><line y1="-6" y2="-20" stroke="${cc}" stroke-width="2"/><circle cy="-21" r="3" fill="${cc}"/></g>`;
      return p;
    },
    daisy: (c = '#fff', cc = '#ffcf3d', st = '#e6b8c8') => {
      let p = ''; for (let k = 0; k < 12; k++) p += `<ellipse transform="rotate(${k * 30})" cy="-28" rx="9" ry="22" fill="${c}" stroke="${st}" stroke-width="2"/>`;
      return p + `<circle r="16" fill="${cc}"/>`;
    },
    kiku: (c = '#f2c230', c2 = '#f8dc6a', cc = '#d79a12') => {
      let p = ''; for (let k = 0; k < 20; k++) p += `<ellipse transform="rotate(${k * 18})" cy="-30" rx="6.5" ry="20" fill="${c}" stroke="${cc}" stroke-width="1.5"/>`;
      for (let k = 0; k < 14; k++) p += `<ellipse transform="rotate(${k * 25.7 + 10})" cy="-17" rx="5" ry="13" fill="${c2}" stroke="${cc}" stroke-width="1.2"/>`;
      return p + `<circle r="9" fill="${cc}"/>`;
    },
    star: (c = '#ffd23f', st = 'none') => {
      let pts = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 20 : 50, a = (-90 + 36 * k) * Math.PI / 180; pts.push(r1(r * Math.cos(a)) + ',' + r1(r * Math.sin(a))); }
      return `<polygon points="${pts.join(' ')}" fill="${c}" stroke="${st}" stroke-width="4" stroke-linejoin="round"/>`;
    },
    twinkle: (c = '#ffd23f') => `<path d="M0-50C4-10 10-4 50 0C10 4 4 10 0 50C-4 10-10 4-50 0C-10-4-4-10 0-50Z" fill="${c}"/>`,
    heart: (c = '#ff6f91') => `<path d="M0 42C-62 0-44-50 0-20C44-50 62 0 0 42Z" fill="${c}"/>`,
    leaf: (c = '#5b8c3a', v = 'rgba(255,255,255,.5)') => `<path d="M0-50C26-26 26 26 0 50C-26 26-26-26 0-50Z" fill="${c}"/><line y1="-40" y2="44" stroke="${v}" stroke-width="3"/>`,
    clover: (c = '#4caf50', four = true) => {
      const h = `<path d="M0 0C-30-20-30-50-12-50C-4-50 0-42 0-36C0-42 4-50 12-50C30-50 30-20 0 0Z" fill="${c}"/>`;
      let p = ''; for (let k = 0; k < (four ? 4 : 3); k++) p += `<g transform="rotate(${k * (four ? 90 : 120) + 45})">${h}</g>`;
      return p + `<path d="M0 0Q10 30 25 48" stroke="${c}" stroke-width="5" fill="none"/>`;
    },
    note: (c = '#5b6ee1') => `<ellipse cx="-14" cy="30" rx="18" ry="13" transform="rotate(-20 -14 30)" fill="${c}"/><rect x="0" y="-44" width="6" height="76" fill="${c}"/><path d="M3-44C20-34 34-24 26-2C30-20 20-26 3-26Z" fill="${c}"/>`,
    note2: (c = '#e15b8c') => `<ellipse cx="-26" cy="30" rx="16" ry="11" transform="rotate(-20 -26 30)" fill="${c}"/><ellipse cx="22" cy="20" rx="16" ry="11" transform="rotate(-20 22 20)" fill="${c}"/><rect x="-14" y="-40" width="5" height="70" fill="${c}"/><rect x="34" y="-50" width="5" height="70" fill="${c}"/><polygon points="-14,-40 39,-50 39,-38 -14,-28" fill="${c}"/>`,
    balloon: (c = '#ff6b6b') => `<path d="M0 26Q-10 40 4 52" stroke="#888" stroke-width="2" fill="none"/><ellipse cy="-14" rx="30" ry="38" fill="${c}"/><polygon points="-6,26 6,26 0,20" fill="${c}"/><ellipse cx="-12" cy="-30" rx="7" ry="12" fill="rgba(255,255,255,.55)"/>`,
    crown: (c = '#f3c537', gem = '#e8445a') => `<path d="M-44 30L-48-22L-24 2L0-36L24 2L48-22L44 30Z" fill="${c}" stroke="#b8902e" stroke-width="3" stroke-linejoin="round"/><rect x="-44" y="26" width="88" height="14" rx="4" fill="${c}" stroke="#b8902e" stroke-width="3"/><circle cx="0" cy="12" r="7" fill="${gem}"/><circle cx="-26" cy="18" r="5" fill="#4aa3df"/><circle cx="26" cy="18" r="5" fill="#4aa3df"/><circle cx="-48" cy="-24" r="5" fill="${c}"/><circle cx="48" cy="-24" r="5" fill="${c}"/><circle cy="-38" r="6" fill="${c}"/>`,
    candy: (c = '#ff7eb6') => `<polygon points="-22,0 -48,-18 -48,18" fill="${c}"/><polygon points="22,0 48,-18 48,18" fill="${c}"/><circle r="24" fill="${c}"/><path d="M0 0m-16 0a16 16 0 1 1 16 16a10 10 0 1 1 -10-10a5 5 0 1 1 5 5" stroke="#fff" stroke-width="4" fill="none"/>`,
    paw: (c = '#8d6e63') => `<ellipse cy="14" rx="22" ry="18" fill="${c}"/><ellipse cx="-26" cy="-10" rx="8" ry="11" fill="${c}"/><ellipse cx="-10" cy="-26" rx="8" ry="11" fill="${c}"/><ellipse cx="10" cy="-26" rx="8" ry="11" fill="${c}"/><ellipse cx="26" cy="-10" rx="8" ry="11" fill="${c}"/>`,
    butterfly: (c = '#ffb74d', c2 = '#ff8a65') => `<ellipse cx="-22" cy="-14" rx="22" ry="26" transform="rotate(-25 -22 -14)" fill="${c}"/><ellipse cx="22" cy="-14" rx="22" ry="26" transform="rotate(25 22 -14)" fill="${c}"/><ellipse cx="-16" cy="20" rx="14" ry="18" transform="rotate(30 -16 20)" fill="${c2}"/><ellipse cx="16" cy="20" rx="14" ry="18" transform="rotate(-30 16 20)" fill="${c2}"/><ellipse rx="5" ry="26" fill="#5d4037"/><path d="M-2-24Q-10-42-18-46M2-24Q10-42 18-46" stroke="#5d4037" stroke-width="2.5" fill="none"/><circle cx="-22" cy="-16" r="6" fill="#fff" opacity=".7"/><circle cx="22" cy="-16" r="6" fill="#fff" opacity=".7"/>`,
    cloud: (c = '#fff', st = '#9ec9e8') => `<path d="M-42 22A18 18 0 0 1-36-12A24 24 0 0 1 4-28A22 22 0 0 1 38-8A16 16 0 0 1 40 22Z" fill="${c}" stroke="${st}" stroke-width="4" stroke-linejoin="round"/>`,
    sun: (c = '#ffb300', c2 = '#ffd54f') => {
      let p = ''; for (let k = 0; k < 12; k++) p += `<polygon transform="rotate(${k * 30})" points="-7,-32 7,-32 0,-50" fill="${c}"/>`;
      return p + `<circle r="28" fill="${c2}" stroke="${c}" stroke-width="4"/>`;
    },
    snow: (c = '#7fb8e6') => {
      let p = ''; for (let k = 0; k < 6; k++) p += `<g transform="rotate(${k * 60})"><line y2="-48" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M0-30L-12-42M0-30L12-42M0-16L-9-25M0-16L9-25" stroke="${c}" stroke-width="4" stroke-linecap="round"/></g>`;
      return p + `<circle r="6" fill="${c}"/>`;
    },
    maple: (c = '#e64a19') => {
      const pts = []; const tips = [[-90, 50], [-18, 46], [-162, 46], [42, 34], [-222, 34]].sort((a, b) => a[0] - b[0]);
      tips.forEach(([a, R]) => {
        for (const [da, rr] of [[-30, .38], [-14, .66], [-8, .58], [0, 1], [8, .58], [14, .66]]) {
          const t = (a + da) * Math.PI / 180, r = R * rr; pts.push(r1(r * Math.cos(t)) + ',' + r1(r * Math.sin(t)));
        }
      });
      return `<line x1="0" y1="8" x2="6" y2="48" stroke="${c}" stroke-width="5" stroke-linecap="round"/><polygon points="${pts.join(' ')}" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;
    },
    ginkgo: (c = '#f5c400') => `<path d="M0 40L0 6C-30 8-46-14-42-40C-20-50 20-50 42-40C46-14 30 8 0 6" fill="${c}"/><path d="M0 40V0" stroke="#c49b00" stroke-width="4"/><path d="M0-46L-3-30L0-24L3-30Z" fill="#fff" opacity=".9"/>`,
    acorn: (c = '#a0612f', cap = '#6d4c2f') => `<ellipse cy="12" rx="22" ry="30" fill="${c}"/><ellipse cx="-7" cy="6" rx="5" ry="12" fill="rgba(255,255,255,.3)"/><path d="M-27-6C-27-26 27-26 27-6Z" fill="${cap}"/><path d="M-20-12h40M-24-6h48M-14-18h28" stroke="#4e342e" stroke-width="2"/><rect x="-2" y="-34" width="4" height="12" fill="${cap}"/>`,
    tulip: (c = '#ef5350') => `<path d="M0 0Q2 30 0 50" stroke="#4caf50" stroke-width="5" fill="none"/><path d="M0 44C-30 30-30 10-24 0C-14 14-6 26 0 44Z" fill="#66bb6a"/><path d="M-24-36L-12-24L0-40L12-24L24-36C28-6 14 6 0 6C-14 6-28-6-24-36Z" fill="${c}"/>`,
    sunflower: () => {
      let p = ''; for (let k = 0; k < 18; k++) p += `<ellipse transform="rotate(${k * 20})" cy="-33" rx="9" ry="18" fill="#ffca28" stroke="#f9a825" stroke-width="1.5"/>`;
      p += `<circle r="22" fill="#6d4c2f"/>`;
      for (let k = 0; k < 10; k++) p += `<circle transform="rotate(${k * 36})" cy="-12" r="2.5" fill="#a1887f"/>`;
      return p;
    },
    asagao: (c = '#5c6bc0') => {
      let p = `<circle r="44" fill="${c}"/><circle r="30" fill="#fff" opacity=".35"/>`;
      for (let k = 0; k < 5; k++) p += `<line transform="rotate(${k * 72})" y1="-8" y2="-42" stroke="#fff" stroke-width="3"/>`;
      return p + `<circle r="8" fill="#fffde7"/>`;
    },
    ajisai: (c = '#7986cb', c2 = '#b39ddb') => {
      let p = `<circle r="40" fill="${c2}" opacity=".35"/>`; const R = rng(7);
      const pos = [[0, 0], [-24, -14], [24, -14], [-24, 14], [24, 14], [0, -28], [0, 28], [-36, 0], [36, 0], [-14, -32], [14, 32]];
      pos.forEach(([x, y], i) => {
        const col = i % 2 ? c : c2; let f = `<g transform="translate(${x} ${y}) rotate(${Math.round(R() * 90)})">`;
        for (let k = 0; k < 4; k++) f += `<ellipse transform="rotate(${k * 90})" cy="-7" rx="6" ry="8" fill="${col}"/>`;
        p += f + `<circle r="2.5" fill="#fff"/></g>`;
      });
      return p;
    },
    drop: (c = '#64b5f6') => `<path d="M0-44C14-20 26-4 26 12A26 26 0 0 1-26 12C-26-4-14-20 0-44Z" fill="${c}"/><ellipse cx="-9" cy="10" rx="5" ry="9" fill="#fff" opacity=".6"/>`,
    holly: () => {
      const lf = `<path d="M0 0C6-8 4-14 12-18C14-12 20-12 24-16C24-8 30-6 36-4C30 0 32 6 32 10C26 8 20 12 18 18C14 12 6 10 0 0Z" fill="#2e7d32"/>`;
      return `<g transform="scale(1.4)"><g transform="rotate(-160)">${lf}</g><g transform="rotate(-20)">${lf}</g></g><circle cx="-6" cy="4" r="8" fill="#d32f2f"/><circle cx="7" cy="6" r="8" fill="#d32f2f"/><circle cx="0" cy="-7" r="8" fill="#e53935"/>`;
    },
    tree: () => `<rect x="-7" y="30" width="14" height="16" fill="#795548"/><polygon points="0,-34 -26,0 26,0" fill="#2e7d32"/><polygon points="0,-18 -34,18 34,18" fill="#388e3c"/><polygon points="0,-2 -42,34 42,34" fill="#43a047"/><g transform="translate(0 -40) scale(.28)">${'%STAR%'}</g><circle cx="-12" cy="10" r="4" fill="#e53935"/><circle cx="14" cy="24" r="4" fill="#fdd835"/><circle cx="6" cy="0" r="4" fill="#42a5f5"/><circle cx="-20" cy="28" r="4" fill="#ff7043"/>`,
    pine: (c = '#2e7d32') => `<path d="M0 48V-10" stroke="#6d4c2f" stroke-width="8"/><path d="M-46-14Q0-50 46-14Q0-26-46-14Z" fill="${c}"/><path d="M-40 10Q0-24 40 10Q0-2-40 10Z" fill="${c}"/><path d="M-30 32Q0 8 30 32Q0 22-30 32Z" fill="${c}"/>`,
    bamboo: (c = '#7cb342') => `<rect x="-20" y="-50" width="14" height="100" rx="3" fill="${c}"/><rect x="4" y="-40" width="14" height="90" rx="3" fill="#8bc34a"/><path d="M-22-20h18M-22 16h18M2-6h18M2 28h18" stroke="#558b2f" stroke-width="3"/><path d="M-6-20C10-36 28-38 44-34C30-26 14-22-6-20Z" fill="#689f38"/><path d="M-20 16C-34 4-44 2-50 4C-42 14-32 18-20 16Z" fill="#689f38"/>`,
    koi: (c = '#e53935', c2 = '#fff') => `<path d="M-50-18H30L50-26L42 0L50 26L30 18H-50Z" fill="${c}"/><circle cx="-38" cy="-4" r="9" fill="#fff"/><circle cx="-38" cy="-4" r="5" fill="#222"/><path d="M-20-12A8 8 0 0 1-20 4M-6-12A8 8 0 0 1-6 4M8-12A8 8 0 0 1 8 4M-13-4A8 8 0 0 1-13 12M1-4A8 8 0 0 1 1 12M15-4A8 8 0 0 1 15 12" stroke="${c2}" stroke-width="3" fill="none"/>`,
    tanzaku: (c = '#ef9a9a') => `<line y1="-50" y2="-30" stroke="#999" stroke-width="2"/><rect x="-10" y="-30" width="20" height="74" fill="${c}"/>`,
    shell: (c = '#ffab91') => `<path d="M0 40L-40-4A42 42 0 0 1 40-4Z" fill="${c}"/>${[-30, -15, 0, 15, 30].map(x => `<line x1="0" y1="40" x2="${x}" y2="-30" stroke="#fff" stroke-width="3"/>`).join('')}<rect x="-12" y="36" width="24" height="10" rx="3" fill="${c}"/>`,
    starfish: (c = '#ffb74d') => { let pts = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 18 : 48, a = (-90 + 36 * k) * Math.PI / 180; pts.push(r1(r * Math.cos(a)) + ',' + r1(r * Math.sin(a))); } return `<polygon points="${pts.join(' ')}" fill="${c}" stroke="${c}" stroke-width="10" stroke-linejoin="round"/>`; },
    fish: (c = '#4fc3f7') => `<path d="M-40 0C-20-26 20-26 30 0C20 26-20 26-40 0Z" fill="${c}"/><path d="M26 0L50-20V20Z" fill="${c}"/><circle cx="-22" cy="-4" r="5" fill="#222"/>`,
    gull: (c = '#607d8b') => `<path d="M-48 0Q-24-24 0 0Q24-24 48 0Q24-12 0 6Q-24-12-48 0Z" fill="${c}"/>`,
    firework: (c = '#ff5252', c2 = '#ffd740') => {
      let p = ''; for (let k = 0; k < 16; k++) p += `<g transform="rotate(${k * 22.5})"><line y1="-14" y2="-40" stroke="${k % 2 ? c2 : c}" stroke-width="4" stroke-linecap="round"/><circle cy="-47" r="3.5" fill="${k % 2 ? c : c2}"/></g>`;
      return p + `<circle r="5" fill="${c2}"/>`;
    },
    moon: () => `<circle r="46" fill="#ffe082"/><circle cx="-14" cy="-10" r="8" fill="#ffd54f"/><circle cx="12" cy="14" r="11" fill="#ffd54f"/><circle cx="18" cy="-18" r="5" fill="#ffd54f"/>`,
    dango: () => `<path d="M-40 46H40L30 34H-30Z" fill="#8d6e63"/><rect x="-30" y="26" width="60" height="8" fill="#a1887f"/>${[[-18, 14], [0, 14], [18, 14], [-9, -2], [9, -2], [0, -18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#fffde7" stroke="#d7ccc8" stroke-width="2"/>`).join('')}`,
    susuki: (c = '#bfa46a') => `<path d="M0 50Q-4 0 -22-46M0 50Q4 0 18-40M0 50Q2 10 -2-50" stroke="#8d7a4a" stroke-width="3" fill="none"/>${[[-22, -46, -30], [18, -40, 25], [-2, -50, 0]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y + 12}" rx="7" ry="18" transform="rotate(${r} ${x} ${y + 12})" fill="${c}" opacity=".85"/>`).join('')}`,
    hina: (robe = '#c62828', robe2 = '#f48fb1', male = false) => `<path d="M0-20L-36 46H36Z" fill="${robe}"/><path d="M0-12L-18 46H18Z" fill="${robe2}"/><circle cy="-30" r="15" fill="#fff3e0" stroke="#e0c3a0" stroke-width="2"/>${male ? '<path d="M-8-50h16l-4-14h-8Z" fill="#222"/><path d="M-15-34a15 15 0 0 1 30 0" fill="#222"/>' : '<path d="M-17-30a17 17 0 0 1 34 0L17-14L13-28Q0-40-13-28L-17-14Z" fill="#222"/><path d="M-10-46l10-8 10 8" stroke="#f6c343" stroke-width="3" fill="none"/>'}<circle cx="-5" cy="-29" r="1.6" fill="#222"/><circle cx="5" cy="-29" r="1.6" fill="#222"/>`,
    hishimochi: () => `<path d="M-40 -18L0-30L40-18L0-6Z" fill="#f48fb1"/><path d="M-40-18L0-6L40-18V-8L0 4L-40-8Z" fill="#f8bbd0"/><path d="M-40-8L0 4L40-8V2L0 14L-40 2Z" fill="#fff"/><path d="M-40 2L0 14L40 2V12L0 24L-40 12Z" fill="#81c784"/><path d="M-34 14L0 24L34 14L28 40H-28Z" fill="#8d6e63"/>`,
    pencil: (c = '#ffca28') => `<rect x="-40" y="-9" width="70" height="18" fill="${c}"/><rect x="-40" y="-9" width="70" height="6" fill="rgba(255,255,255,.35)"/><polygon points="30,-9 50,0 30,9" fill="#ffe0b2"/><polygon points="44,-3 50,0 44,3" fill="#424242"/><rect x="-50" y="-9" width="10" height="18" rx="2" fill="#f48fb1"/><rect x="-42" y="-9" width="4" height="18" fill="#bdbdbd"/>`,
    book: (c = '#42a5f5') => `<path d="M0-30C-14-38-34-40-48-34V34C-34 28-14 30 0 38C14 30 34 28 48 34V-34C34-40 14-38 0-30Z" fill="${c}"/><path d="M0-26C-12-32-30-34-42-30V28C-30 24-12 26 0 32C12 26 30 24 42 28V-30C30-34 12-32 0-26Z" fill="#fff"/><path d="M0-26V32" stroke="${c}" stroke-width="2"/><path d="M-34-18h26M-34-8h26M-34 2h26M-34 12h20M8-18h26M8-8h26M8 2h26M8 12h20" stroke="#bbb" stroke-width="2"/>`,
    palette: () => `<path d="M-6-44C30-46 52-20 46 6C42 24 22 20 16 30C10 42 22 48 2 48C-30 48-50 24-48-4C-46-28-30-42-6-44Z" fill="#f3d9b1" stroke="#c9a46a" stroke-width="3"/><circle cx="20" cy="34" r="8" fill="#fff"/>${[[-26, -14, '#e53935'], [-6, -28, '#fdd835'], [18, -24, '#43a047'], [30, -4, '#1e88e5'], [-30, 12, '#8e24aa'], [-12, 28, '#fb8c00']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}"/>`).join('')}`,
    brush: (c = '#e53935') => `<rect x="-4" y="-50" width="8" height="66" rx="3" fill="#a1887f"/><rect x="-6" y="14" width="12" height="12" fill="#bdbdbd"/><path d="M-6 26C-8 38-4 46 0 50C4 46 8 38 6 26Z" fill="${c}"/>`,
    splash: (c = '#42a5f5', seed = 1) => {
      const R = rng(seed * 97 + 3); let d = ''; const n = 12;
      for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, r = (k % 2 ? 22 : 34) + R() * 10; d += (k ? 'L' : 'M') + r1(r * Math.cos(a)) + ' ' + r1(r * Math.sin(a)); }
      return `<path d="${d}Z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round" opacity=".85"/><circle cx="42" cy="-30" r="6" fill="${c}"/><circle cx="-40" cy="36" r="5" fill="${c}"/>`;
    },
    globe: () => `<path d="M-42 34A54 54 0 0 0 42 34" stroke="#8d6e63" stroke-width="5" fill="none"/><rect x="-4" y="38" width="8" height="8" fill="#8d6e63"/><rect x="-22" y="44" width="44" height="6" rx="3" fill="#8d6e63"/><circle cy="-4" r="38" fill="#4fc3f7"/><path d="M-26-24C-14-30-6-20-12-10C-18 0-8 8-16 16C-24 10-34 0-32-12ZM6-34C18-36 28-22 24-12C16-14 10-6 4-14C2-22 0-28 6-34ZM8 4C18 0 28 6 26 18C18 26 10 22 8 14Z" fill="#81c784"/><ellipse cy="-4" rx="16" ry="38" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><path d="M-38-4H38" stroke="#fff" stroke-width="2" opacity=".7"/>`,
    school: () => `<rect x="-48" y="-6" width="96" height="52" fill="#fff3e0" stroke="#a1887f" stroke-width="3"/><polygon points="-52,-6 0,-30 52,-6" fill="#ef6c00"/><rect x="-14" y="-46" width="28" height="30" fill="#fff3e0" stroke="#a1887f" stroke-width="3"/><circle cy="-32" r="9" fill="#fff" stroke="#5d4037" stroke-width="2.5"/><path d="M0-38V-32H5" stroke="#5d4037" stroke-width="2" fill="none"/>${[-38, -24, 14, 28].map(x => `<rect x="${x}" y="4" width="10" height="10" fill="#90caf9"/><rect x="${x}" y="22" width="10" height="10" fill="#90caf9"/>`).join('')}<rect x="-8" y="22" width="16" height="24" fill="#8d6e63"/>`,
    soccer: () => `<circle r="44" fill="#fff" stroke="#333" stroke-width="4"/><polygon points="0,-14 13,-4 8,12 -8,12 -13,-4" fill="#333"/>${[0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a})"><line y1="-14" y2="-30" stroke="#333" stroke-width="3"/><path d="M-10-36L0-44L10-36L6-28H-6Z" fill="#333"/></g>`).join('')}`,
    baseball: () => `<circle r="44" fill="#fff" stroke="#bbb" stroke-width="3"/><path d="M-26-34C-12-14-12 14-26 34M26-34C12-14 12 14 26 34" stroke="#e53935" stroke-width="3" fill="none" stroke-dasharray="4 4"/>`,
    basket: () => `<circle r="44" fill="#fb8c00" stroke="#5d4037" stroke-width="3"/><path d="M-44 0H44M0-44V44M-30-32C-14-12-14 12-30 32M30-32C14-12 14 12 30 32" stroke="#5d4037" stroke-width="3" fill="none"/>`,
    volley: () => `<circle r="44" fill="#fff" stroke="#1e88e5" stroke-width="4"/><path d="M0 0C-10-20-6-36 10-43M0 0C22 2 34 14 34 30M0 0C-14 16-30 20-44 12" stroke="#1e88e5" stroke-width="4" fill="none"/><path d="M0 0C-10-20-6-36 10-43C-20-40-40-20-44 12C-30 20-14 16 0 0Z" fill="#fdd835" opacity=".7"/>`,
    trophy: () => `<path d="M-26-40H26C26-6 16 10 0 12C-16 10-26-6-26-40Z" fill="#f3c537" stroke="#b8902e" stroke-width="3"/><path d="M-26-32C-46-32-46-6-20-2M26-32C46-32 46-6 20-2" stroke="#b8902e" stroke-width="5" fill="none"/><rect x="-5" y="12" width="10" height="16" fill="#e0b22e"/><rect x="-22" y="28" width="44" height="16" rx="3" fill="#8d6e63"/><g transform="translate(0 -20) scale(.3)">%STAR_W%</g>`,
    medal: (c = '#f3c537') => `<polygon points="-24,-50 -6,-50 10,-4 -8,-4" fill="#e53935"/><polygon points="24,-50 6,-50 -10,-4 8,-4" fill="#1e88e5"/><circle cy="16" r="28" fill="${c}" stroke="#b8902e" stroke-width="4"/><circle cy="16" r="19" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/><g transform="translate(0 16) scale(.3)">%STAR_W%</g>`,
    crane: () => `<path d="M-50 10C-30 0-14-4 0 0L30-30L36-46L42-28L18 8C6 22-20 24-50 10Z" fill="#fff" stroke="#9e9e9e" stroke-width="2"/><path d="M-6 0L-30-40L-4-30L16-6Z" fill="#fff" stroke="#9e9e9e" stroke-width="2"/><path d="M-30-40L-22-44L-12-34L-4-30Z" fill="#222"/><path d="M-50 10L-58 14L-46 16Z" fill="#222"/><circle cx="37" cy="-44" r="4" fill="#e53935"/><path d="M42-40L54-34" stroke="#555" stroke-width="2"/>`,
    zuiun: (c = '#d9a93a', fill = '#fff6dc') => `<path d="M-46 14C-52 0-40-12-28-8C-26-24-6-30 6-20C14-34 38-30 40-12C54-10 54 12 40 14Z" fill="${fill}" stroke="${c}" stroke-width="4"/><path d="M-28-8C-22-2-24 6-32 6M6-20C10-10 4-2-4-4M40-12C36-4 28-2 24-8" stroke="${c}" stroke-width="3" fill="none"/><path d="M40 14C52 14 60 22 58 32C56 40 46 40 44 34" stroke="${c}" stroke-width="4" fill="none"/>`,
    cat: (c = '#ffb74d') => `<path d="M-40-4L-38-46L-14-26H14L38-46L40-4C40 26 22 40 0 40C-22 40-40 26-40-4Z" fill="${c}"/><path d="M-34-36L-30-14L-18-24ZM34-36L30-14L18-24Z" fill="#ffccbc"/><ellipse cx="-14" cy="0" rx="5" ry="7" fill="#333"/><ellipse cx="14" cy="0" rx="5" ry="7" fill="#333"/><path d="M-5 12L5 12L0 17Z" fill="#e57373"/><path d="M0 17Q-6 24-12 20M0 17Q6 24 12 20" stroke="#333" stroke-width="2" fill="none"/><path d="M-20 12L-46 8M-20 16L-46 18M20 12L46 8M20 16L46 18" stroke="#333" stroke-width="1.6"/>`,
    bow: (c = '#f06292') => `<path d="M0 0C-20-30-50-30-48 0C-46 24-20 16 0 0Z" fill="${c}"/><path d="M0 0C20-30 50-30 48 0C46 24 20 16 0 0Z" fill="${c}"/><path d="M-4 4L-26 46L-14 40L-6 50ZM4 4L26 46L14 40L6 50Z" fill="${c}"/><circle r="10" fill="${c}" stroke="#fff" stroke-width="2"/>`,
    pennant: (c = '#e53935') => `<polygon points="-22,0 22,0 0,40" fill="${c}"/>`,
    mathsym: (sym = '+', c = '#1e88e5') => `<circle r="42" fill="${c}"/><text y="18" text-anchor="middle" font-size="56" font-weight="bold" fill="#fff" font-family="Arial, sans-serif">${sym}</text>`
  };
  const STAR_Y = M.star('#ffd23f');
  M.tree = ((f) => () => f().replace('%STAR%', STAR_Y))(M.tree);
  M.trophy = ((f) => () => f().replace('%STAR_W%', M.star('#fff')))(M.trophy);
  M.medal = ((f) => (c) => f(c).replace('%STAR_W%', M.star('#fff')))(M.medal);

  // 枝
  const branch = (d, c = '#6d4c2f', w = 7) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;

  // ---------- 枠のデザイン ----------
  // f(W, H, id) → svgの中身。pad：文字を書く場所の余白
  const F = [];
  const add = (genre, key, name, f, pad = 150) => F.push({ genre, key, name, f, pad });

  // ===== きちんと系 =====
  add('kichin', 'houou', '鳳凰', null, (W, H) => W < H ? [215, 150, 175, 150] : [200, 160, 160, 160]);

  const metal = (stops) => (W, H, id) => {
    let s = `<defs>${grad(id + 'g', stops)}</defs>`;
    s += box(W, H, 40, `url(#${id}g)`, 24);
    s += box(W, H, 70, `url(#${id}g)`, 3);
    s += box(W, H, 84, `url(#${id}g)`, 7);
    s += corners(W, H, 77, (x, y) => `<rect x="${x - 22}" y="${y - 22}" width="44" height="44" transform="rotate(45 ${x} ${y})" fill="url(#${id}g)"/><rect x="${x - 10}" y="${y - 10}" width="20" height="20" transform="rotate(45 ${x} ${y})" fill="#fff"/>`);
    s += [[W / 2, 77], [W / 2, H - 77], [77, H / 2], [W - 77, H / 2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="url(#${id}g)"/><circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`).join('');
    return s;
  };
  add('kichin', 'kin', '金の二重線', metal(GOLD));
  add('kichin', 'gin', '銀の二重線', metal(SILVER));

  add('kichin', 'kongaku', '紺と金の額縁', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}</defs>`;
    s += band(W, H, 30, 96, '#1f2f5c');
    s += box(W, H, 38, `url(#${id}g)`, 4) + box(W, H, 88, `url(#${id}g)`, 4) + box(W, H, 112, `url(#${id}g)`, 2);
    s += corners(W, H, 63, (x, y) => `<rect x="${x - 30}" y="${y - 30}" width="60" height="60" fill="url(#${id}g)"/><rect x="${x - 20}" y="${y - 20}" width="40" height="40" fill="#1f2f5c"/><circle cx="${x}" cy="${y}" r="9" fill="url(#${id}g)"/>`);
    s += edge(W, H, 63, 70, (p) => p.corner ? '' : `<circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="4" fill="#e9cf72"/>`);
    return s;
  });

  add('kichin', 'sakura', '桜', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}</defs>` + box(W, H, 46, `url(#${id}g)`, 6) + box(W, H, 62, `url(#${id}g)`, 2);
    const cluster = (x, y, k) => {
      const rot = k * 90; let c = `<g transform="translate(${x} ${y}) rotate(${rot})">`;
      c += branch('M-20-20C40 0 90 10 200 6M40 2C60 30 70 50 72 90', '#7a5536', 7);
      [[30, 0, 54], [100, 12, 46], [160, 0, 38], [70, 70, 42], [0, 50, 40], [200, 14, 26]].forEach(([px, py, sz], i) => c += G(px, py, sz, i * 23, M.sakura(i % 2 ? '#f9c6d4' : '#f4a9bf')));
      return c + '</g>';
    };
    s += cluster(46, 46, 0) + cluster(W - 46, H - 46, 2);
    s += G(W - 70, 70, 34, 10, M.sakura()) + G(W - 110, 60, 22, 40, M.sakura('#f9c6d4')) + G(70, H - 70, 34, 30, M.sakura()) + G(110, H - 62, 22, 0, M.sakura('#f9c6d4'));
    return s;
  }, 160);

  add('kichin', 'kiku', '菊', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}</defs>` + box(W, H, 44, '#6a3d7a', 10) + box(W, H, 60, `url(#${id}g)`, 3) + box(W, H, 96, `url(#${id}g)`, 2);
    s += corners(W, H, 66, (x, y, k) => G(x, y, 96, k * 15, M.kiku()) + G(x + (k == 0 || k == 3 ? 62 : -62), y + (k < 2 ? 18 : -18), 40, k * 90 + 60, M.leaf('#4f7f3a')) + G(x + (k == 0 || k == 3 ? 18 : -18), y + (k < 2 ? 62 : -62), 40, k * 90 + 30, M.leaf('#4f7f3a')));
    return s;
  }, 160);

  add('kichin', 'gekkei', '月桂樹', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}</defs>`;
    s += box(W, H, 62, '#4e7d34', 3);
    s += edge(W, H, 62, 30, (p, i) => {
      const side = i % 2 ? 1 : -1;
      return G(p.x, p.y, 34, p.a + 90 + side * 50, M.leaf(i % 3 ? '#5b8c3a' : '#6fa14b', 'rgba(255,255,255,.4)'));
    });
    s += box(W, H, 104, `url(#${id}g)`, 4);
    s += corners(W, H, 62, (x, y) => `<circle cx="${x}" cy="${y}" r="16" fill="url(#${id}g)"/>`);
    return s;
  });

  add('kichin', 'karakusa', '唐草', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}<pattern id="${id}p" patternUnits="userSpaceOnUse" width="56" height="56"><rect width="56" height="56" fill="#2f6e4a"/><path d="M0 28C10 10 24 10 28 20C31 28 22 32 18 26C15 21 22 18 24 22M28 28C38 46 52 46 56 36C58 28 50 26 47 31C45 35 50 37 52 34M28 28C38 10 52 10 56 20M0 28C10 46 24 46 28 36" stroke="#e8f2e9" stroke-width="3.5" fill="none" stroke-linecap="round"/></pattern></defs>`;
    s += band(W, H, 34, 100, `url(#${id}p)`) + box(W, H, 34, `url(#${id}g)`, 5) + box(W, H, 100, `url(#${id}g)`, 5) + box(W, H, 116, '#2f6e4a', 2);
    return s;
  });

  add('kichin', 'zuiun', '瑞雲', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}</defs>` + box(W, H, 50, `url(#${id}g)`, 8) + box(W, H, 66, `url(#${id}g)`, 2);
    s += corners(W, H, 72, (x, y, k) => G(x + (k == 0 || k == 3 ? 40 : -40), y + (k < 2 ? 6 : -6), 120, 0, M.zuiun(), k == 1 || k == 2));
    s += [[W / 2, 58], [W / 2, H - 58]].map(([x, y]) => G(x, y, 90, 0, M.zuiun('#c9443a', '#fff1ec'))).join('');
    s += [[58, H / 2], [W - 58, H / 2]].map(([x, y], i) => G(x, y, 80, i ? 90 : -90, M.zuiun())).join('');
    return s;
  }, 160);

  add('kichin', 'tsuru', '鶴', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}</defs>` + box(W, H, 44, `url(#${id}g)`, 10) + box(W, H, 64, `url(#${id}g)`, 2);
    s += `<circle cx="${W - 120}" cy="120" r="46" fill="#d84339"/>`;
    s += G(140, 130, 150, -10, M.crane()) + G(W - 150, H - 120, 130, 8, M.crane(), true);
    s += G(W - 220, 96, 70, 0, M.zuiun()) + G(110, H - 96, 80, 0, M.zuiun()) + G(220, H - 76, 50, 0, M.zuiun(), true);
    return s;
  }, 165);

  add('kichin', 'kouhaku', '紅白', (W, H, id) => {
    let s = `<defs><pattern id="${id}p" patternUnits="userSpaceOnUse" width="80" height="80"><rect width="80" height="80" fill="#fff"/><rect width="40" height="80" fill="#d32f2f"/></pattern></defs>`;
    s += `<rect x="36" y="36" width="${W - 72}" height="54" fill="url(#${id}p)" stroke="#b71c1c" stroke-width="3"/>`;
    s += `<rect x="36" y="${H - 90}" width="${W - 72}" height="54" fill="url(#${id}p)" stroke="#b71c1c" stroke-width="3"/>`;
    s += `<path d="M36 90V${H - 90}M${W - 36} 90V${H - 90}" stroke="#d32f2f" stroke-width="10"/><path d="M54 90V${H - 90}M${W - 54} 90V${H - 90}" stroke="#d32f2f" stroke-width="3"/>`;
    s += [[W / 2, 63], [W / 2, H - 63]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" fill="#fff" stroke="#b71c1c" stroke-width="3"/><circle cx="${x}" cy="${y}" r="12" fill="#d32f2f"/>`).join('');
    s += box(W, H, 104, '#d32f2f', 2);
    return s;
  });

  add('kichin', 'seigaiha', '青海波', (W, H, id) => {
    const wave = (x, y) => `<g transform="translate(${x} ${y})"><circle r="20" fill="#1d4e89"/><circle r="15.5" fill="none" stroke="#fff" stroke-width="2.4"/><circle r="10.5" fill="none" stroke="#fff" stroke-width="2.4"/><circle r="5.5" fill="none" stroke="#fff" stroke-width="2.4"/></g>`;
    let s = `<defs>${grad(id + 'g', GOLD)}<pattern id="${id}p" patternUnits="userSpaceOnUse" width="40" height="20">${wave(0, 0) + wave(40, 0) + wave(20, 10) + wave(0, 20) + wave(40, 20)}</pattern></defs>`;
    s += band(W, H, 34, 100, `url(#${id}p)`) + box(W, H, 34, `url(#${id}g)`, 5) + box(W, H, 100, `url(#${id}g)`, 5) + box(W, H, 116, '#1d4e89', 2);
    return s;
  });

  add('kichin', 'kikkou', '亀甲', (W, H, id) => {
    const r = 18, w = r * Math.sqrt(3), h = 3 * r;
    const hex = (cx, cy, rr) => { let p = []; for (let k = 0; k < 6; k++) { const a = (60 * k - 90) * Math.PI / 180; p.push(r1(cx + rr * Math.cos(a)) + ',' + r1(cy + rr * Math.sin(a))); } return p.join(' '); };
    let cells = '';
    [[w / 2, r], [0, -r / 2], [w, -r / 2], [0, 2.5 * r], [w, 2.5 * r], [w / 2, 4 * r]].forEach(([x, y]) => cells += `<polygon points="${hex(x, y, r)}" fill="none" stroke="#e9cf72" stroke-width="2.5"/><polygon points="${hex(x, y, r * .62)}" fill="none" stroke="#e9cf72" stroke-width="1.5"/>`);
    let s = `<defs>${grad(id + 'g', GOLD)}<pattern id="${id}p" patternUnits="userSpaceOnUse" width="${r1(w)}" height="${h}"><rect width="${r1(w)}" height="${h}" fill="#7a1f2b"/>${cells}</pattern></defs>`;
    s += band(W, H, 34, 100, `url(#${id}p)`) + box(W, H, 34, `url(#${id}g)`, 5) + box(W, H, 100, `url(#${id}g)`, 5) + box(W, H, 116, '#7a1f2b', 2);
    return s;
  });

  add('kichin', 'shippou', '七宝', (W, H, id) => {
    const r = 18, w = 2 * r;
    const cs = [[0, 0], [w, 0], [0, w], [w, w], [r, r]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r * 1.414}" fill="none" stroke="#e9cf72" stroke-width="2.5"/>`).join('');
    let s = `<defs>${grad(id + 'g', GOLD)}<pattern id="${id}p" patternUnits="userSpaceOnUse" width="${w}" height="${w}"><rect width="${w}" height="${w}" fill="#4b2f7a"/>${cs}</pattern></defs>`;
    s += band(W, H, 34, 100, `url(#${id}p)`) + box(W, H, 34, `url(#${id}g)`, 5) + box(W, H, 100, `url(#${id}g)`, 5) + box(W, H, 116, '#4b2f7a', 2);
    return s;
  });

  add('kichin', 'ichimatsu', '市松もよう', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}<pattern id="${id}p" patternUnits="userSpaceOnUse" width="44" height="44"><rect width="44" height="44" fill="#e9eef5"/><rect width="22" height="22" fill="#24406e"/><rect x="22" y="22" width="22" height="22" fill="#24406e"/></pattern></defs>`;
    s += band(W, H, 34, 100, `url(#${id}p)`) + box(W, H, 34, `url(#${id}g)`, 5) + box(W, H, 100, `url(#${id}g)`, 5) + box(W, H, 116, '#24406e', 2);
    return s;
  });

  // ===== かわいい系 =====
  const PAS = ['#ff8fb3', '#ffc94d', '#7cc6f2', '#ff9f68', '#b39ddb', '#80d8a6'];
  add('kawaii', 'hana', 'お花いっぱい', (W, H) => {
    let s = box(W, H, 70, '#ffb3c9', 4, 30, 'stroke-dasharray="2 12" stroke-linecap="round"');
    s += edge(W, H, 70, 52, (p, i) => i % 2 ? G(p.x, p.y, 30, p.a + 45, M.leaf('#8bc98b')) : G(p.x, p.y, i % 4 ? 52 : 64, i * 17, M.flower(pick(PAS, i / 2 | 0))));
    return s;
  }, 160);

  add('kawaii', 'hoshi', '星きらきら', (W, H) => {
    let s = box(W, H, 64, '#9fd3f7', 4, 24) + box(W, H, 104, '#ffe08a', 3, 16, 'stroke-dasharray="1 10" stroke-linecap="round"');
    const C = ['#ffcc33', '#ff9f68', '#7cc6f2', '#ff8fb3', '#b39ddb'];
    s += edge(W, H, 64, 64, (p, i) => G(p.x, p.y, i % 2 ? 36 : 56, i * 13, i % 3 == 2 ? M.twinkle(pick(C, i)) : M.star(pick(C, i), '#fff')));
    return s;
  }, 160);

  add('kawaii', 'niji', 'にじ', (W, H) => {
    const C = ['#ef5350', '#ff9800', '#ffd600', '#66bb6a', '#29b6f6', '#3f51b5', '#9c27b0'];
    let s = C.map((c, i) => box(W, H, 36 + i * 9, c, 9, 50 - i * 4)).join('');
    s += corners(W, H, 70, (x, y, k) => G(x, y, 110, 0, M.cloud('#fff', '#b3d9f2'), k % 2 == 1));
    return s;
  });

  add('kawaii', 'ashiato', '動物の足あと', (W, H) => {
    let s = box(W, H, 56, '#c9a27e', 4, 20, 'stroke-dasharray="14 10"');
    const trail = (ax, ay, bx, by, n, c) => line(ax, ay, bx, by, n, (x, y, k) => {
      const ang = Math.atan2(by - ay, bx - ax) * 180 / Math.PI + 90, off = k % 2 ? 14 : -14;
      const nx = Math.cos((ang) * Math.PI / 180) * off, ny = Math.sin(ang * Math.PI / 180) * off;
      return G(x + nx, y + ny, 34, ang, M.paw(c));
    });
    s += trail(40, 92, W - 40, 92, Math.round(W / 70), '#a1887f') + trail(W - 40, H - 92, 40, H - 92, Math.round(W / 70), '#ffab91');
    s += trail(92, H - 110, 92, 110, Math.round(H / 90), '#ffcc80') + trail(W - 92, 110, W - 92, H - 110, Math.round(H / 90), '#bcaaa4');
    return s;
  }, 160);

  add('kawaii', 'heart', 'ハート', (W, H) => {
    let s = box(W, H, 104, '#ffb3c9', 3, 20);
    const C = ['#ff6f91', '#ffa3bf', '#ff8a80', '#f48fb1'];
    s += edge(W, H, 62, 46, (p, i) => G(p.x, p.y, i % 2 ? 34 : 48, (i % 3 - 1) * 16, M.heart(pick(C, i))));
    return s;
  });

  add('kawaii', 'mizutama', '水玉', (W, H, id) => {
    let s = `<defs><pattern id="${id}p" patternUnits="userSpaceOnUse" width="40" height="40"><rect width="40" height="40" fill="#ffd1dc"/><circle cx="10" cy="10" r="7" fill="#fff"/><circle cx="30" cy="30" r="7" fill="#fff"/></pattern></defs>`;
    s += `<rect x="30" y="30" width="${W - 60}" height="${H - 60}" rx="40" fill="url(#${id}p)"/><rect x="100" y="100" width="${W - 200}" height="${H - 200}" rx="20" fill="#fff"/>`;
    s += box(W, H, 112, '#ff8fb3', 3, 14, 'stroke-dasharray="10 8"');
    return s;
  });

  add('kawaii', 'ribbon', 'リボン', (W, H) => {
    let s = box(W, H, 50, '#f48fb1', 10, 30) + box(W, H, 74, '#f8bbd0', 3, 20);
    s += edge(W, H, 62, 40, (p) => `<circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="3" fill="#fff"/>`);
    s += G(W / 2, 56, 120, 0, M.bow('#ec407a'));
    s += corners(W, H, 58, (x, y, k) => G(x, y, 64, 0, M.bow(pick(['#ba68c8', '#4fc3f7', '#ba68c8', '#4fc3f7'], k))));
    return s;
  }, 160);

  add('kawaii', 'chocho', 'ちょうちょ', (W, H) => {
    let s = box(W, H, 60, '#c5e1a5', 4, 30) + box(W, H, 96, '#fff59d', 3, 20, 'stroke-dasharray="1 9" stroke-linecap="round"');
    const C = [['#ffb74d', '#ff8a65'], ['#ba68c8', '#f48fb1'], ['#4fc3f7', '#81d4fa'], ['#fdd835', '#aed581']];
    s += edge(W, H, 60, 90, (p, i) => G(p.x, p.y, i % 2 ? 50 : 68, (i % 3 - 1) * 20, M.butterfly(...pick(C, i))));
    return s;
  }, 160);

  add('kawaii', 'onpu', '音符', (W, H) => {
    let s = '';
    const staff = (y0) => [0, 1, 2, 3, 4].map(k => `<line x1="40" x2="${W - 40}" y1="${y0 + k * 10}" y2="${y0 + k * 10}" stroke="#90a4ae" stroke-width="2"/>`).join('');
    s += staff(44) + staff(H - 84);
    s += `<path d="M40 44V${H - 44}M${W - 40} 44V${H - 44}" stroke="#90a4ae" stroke-width="3"/><path d="M56 84V${H - 84}M${W - 56} 84V${H - 84}" stroke="#90a4ae" stroke-width="2"/>`;
    const C = ['#5b6ee1', '#e15b8c', '#26a69a', '#ff9800', '#8e24aa'];
    const n = Math.round(W / 110);
    s += line(40, 0, W - 40, 0, n, (x, y, k) => G(x, 52 + (k % 3) * 8, 44, 0, k % 2 ? M.note2(pick(C, k)) : M.note(pick(C, k))));
    s += line(40, 0, W - 40, 0, n, (x, y, k) => G(x, H - 76 + (k % 3) * 8, 44, 0, k % 2 ? M.note(pick(C, k + 2)) : M.note2(pick(C, k + 2))));
    s += line(0, 100, 0, H - 100, Math.round(H / 200), (x, y, k) => G(48, y, 34, 0, M.note(pick(C, k + 1))) + G(W - 48, y, 34, 0, M.note2(pick(C, k + 3))));
    return s;
  }, 150);

  add('kawaii', 'fusen', '風船', (W, H) => {
    let s = box(W, H, 50, '#b3e5fc', 4, 30, 'stroke-dasharray="16 10"');
    const C = ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#ff8fb3', '#b39ddb'];
    const cl = (x, y, flip, seed) => [[0, 0], [52, 18], [-6, 62], [40, 76]].map(([dx, dy], i) => G(x + (flip ? -dx : dx), y + dy, 62 - i * 4, (flip ? 1 : -1) * (i * 8 - 10), M.balloon(pick(C, i + seed)))).join('');
    s += cl(76, 70, false, 0) + cl(W - 76, 70, true, 2) + cl(76, H - 170, false, 4) + cl(W - 76, H - 170, true, 1);
    return s;
  }, 160);

  add('kawaii', 'oukan', '王冠', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}</defs>` + box(W, H, 50, `url(#${id}g)`, 6, 24) + box(W, H, 70, `url(#${id}g)`, 2, 16);
    s += edge(W, H, 60, 34, (p) => `<circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="5" fill="#f3c537"/>`);
    s += `<rect x="${W / 2 - 70}" y="30" width="140" height="60" fill="#fff"/>` + G(W / 2, 58, 110, 0, M.crown());
    s += corners(W, H, 60, (x, y, k) => G(x, y, 50, k * 20, M.star(pick(['#ff8fb3', '#7cc6f2'], k), '#fff')));
    return s;
  }, 160);

  add('kawaii', 'clover', 'クローバー', (W, H) => {
    let s = box(W, H, 100, '#a5d6a7', 3, 20, 'stroke-dasharray="1 9" stroke-linecap="round"');
    const C = ['#43a047', '#66bb6a', '#2e7d32', '#81c784'];
    s += edge(W, H, 60, 58, (p, i) => G(p.x, p.y, i % 2 ? 40 : 54, i * 31, M.clover(pick(C, i), i % 3 == 0)));
    return s;
  });

  add('kawaii', 'taiyou', '太陽と雲', (W, H) => {
    let s = box(W, H, 48, '#90caf9', 8, 40) + box(W, H, 66, '#e3f2fd', 4, 30);
    s += G(110, 110, 150, 0, M.sun());
    s += G(W - 140, 90, 130, 0, M.cloud()) + G(W - 260, 66, 70, 0, M.cloud());
    s += G(150, H - 80, 120, 0, M.cloud()) + G(W - 130, H - 90, 140, 0, M.cloud(), true) + G(W - 260, H - 66, 70, 0, M.cloud());
    s += line(0, 220, 0, H - 200, Math.round(H / 250), (x, y, k) => G(W - 60, y, 30, 20, M.twinkle('#ffd54f')) + G(60, y + 60, 26, 0, M.twinkle('#90caf9')));
    return s;
  }, 160);

  add('kawaii', 'candy', 'キャンディ', (W, H) => {
    let s = box(W, H, 100, '#ffccdd', 4, 20);
    const C = ['#ff7eb6', '#7cc6f2', '#ffc94d', '#9ccc65', '#b39ddb', '#ff9f68'];
    s += edge(W, H, 62, 64, (p, i) => G(p.x, p.y, 54, p.a + (i % 2 ? 30 : -30), M.candy(pick(C, i))));
    return s;
  });

  add('kawaii', 'neko', 'ねこ', (W, H) => {
    let s = box(W, H, 66, '#ffcc80', 5, 30);
    s += edge(W, H, 66, 70, (p, i) => p.corner ? '' : G(p.x, p.y, 28, p.a + 90, M.paw('#ffb74d')));
    s += corners(W, H, 70, (x, y, k) => `<circle cx="${x}" cy="${y}" r="58" fill="#fff"/>` + G(x, y, 100, 0, M.cat(pick(['#ffb74d', '#bdbdbd', '#8d6e63', '#ffcc80'], k))));
    return s;
  }, 160);

  // ===== 季節 =====
  add('kisetsu', 'haru', '春（桜・ちょうちょ）', (W, H) => {
    let s = box(W, H, 90, '#f8bbd0', 3, 20);
    s += edge(W, H, 56, 60, (p, i) => i % 5 == 2 ? G(p.x, p.y, 52, (i % 3 - 1) * 20, M.butterfly('#fff176', '#ffcc80')) : G(p.x, p.y, i % 2 ? 38 : 52, i * 29, i % 4 == 3 ? M.petal('#f9c6d4') : M.sakura(i % 2 ? '#f9c6d4' : '#f4a9bf')));
    return s;
  });

  add('kisetsu', 'tulip', 'チューリップ', (W, H) => {
    let s = `<rect x="30" y="${H - 80}" width="${W - 60}" height="50" rx="16" fill="#aed581"/>` + box(W, H, 56, '#c5e1a5', 4, 24);
    const C = ['#ef5350', '#ffca28', '#f48fb1', '#ab47bc', '#ff7043'];
    s += line(30, H - 120, W - 30, H - 120, Math.round(W / 70), (x, y, k) => G(x, y + (k % 2) * 8, 80, 0, M.tulip(pick(C, k))));
    s += line(40, 56, W - 40, 56, Math.round(W / 90), (x, y, k) => G(x, y, 36, k * 20, M.flower(pick(['#fff59d', '#f8bbd0', '#b3e5fc'], k), '#fff')));
    return s;
  }, 160);

  add('kisetsu', 'hina', 'ひなまつり', (W, H, id) => {
    let s = box(W, H, 44, '#e53935', 10) + box(W, H, 62, '#f8bbd0', 3);
    s += edge(W, H, 53, 64, (p, i) => p.side == 2 && p.k > 0 && p.k < p.n - 1 ? '' : G(p.x, p.y, 40, i * 23, M.ume(i % 2 ? '#f48fb1' : '#f06292', '#fff')));
    s += `<rect x="70" y="${H - 168}" width="${W - 140}" height="22" rx="4" fill="#e53935"/>`;
    s += G(130, H - 210, 90, 0, M.hina('#283593', '#5c6bc0', true)) + G(W - 130, H - 210, 90, 0, M.hina('#c62828', '#f48fb1'));
    s += G(240, H - 196, 60, 0, M.hishimochi()) + G(W - 240, H - 196, 60, 0, M.hishimochi());
    return s;
  }, 160);

  add('kisetsu', 'ume', '梅', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}</defs>` + box(W, H, 46, `url(#${id}g)`, 5) + box(W, H, 60, `url(#${id}g)`, 2);
    const br = (x, y, k) => {
      let c = `<g transform="translate(${x} ${y}) rotate(${k * 90})">` + branch('M-20 10C40 20 90 0 180 30M60 16C80-10 100-14 130-30M20 14C30 50 40 70 30 120', '#4e342e', 8);
      [[40, 16, 40, '#e8445a'], [110, 14, 34, '#f8a5b8'], [170, 30, 30, '#e8445a'], [130, -30, 26, '#f48fb1'], [34, 90, 34, '#f8a5b8'], [30, 124, 24, '#e8445a']].forEach(([px, py, sz, col], i) => c += G(px, py, sz, i * 20, M.ume(col, col == '#f8a5b8' ? '#f9a825' : '#ffe28a')));
      return c + '</g>';
    };
    s += br(46, 46, 0) + br(W - 46, H - 46, 2);
    return s;
  }, 160);

  add('kisetsu', 'koinobori', 'こいのぼり', (W, H) => {
    let s = box(W, H, 56, '#90caf9', 5, 20);
    s += `<path d="M90 40V${H - 60}" stroke="#8d6e63" stroke-width="12" stroke-linecap="round"/><circle cx="90" cy="40" r="14" fill="#fdd835"/>`;
    [['#263238', '#90a4ae'], ['#e53935', '#ffcdd2'], ['#1e88e5', '#bbdefb']].forEach(([c, c2], i) => s += `<line x1="90" y1="${70 + i * 60}" x2="${100 + i * 6}" y2="${70 + i * 60}" stroke="#8d6e63" stroke-width="3"/>` + G(190 - i * 10, 70 + i * 60, 180 - i * 30, -4, M.koi(c, c2)));
    s += G(W - 140, 90, 110, 0, M.cloud()) + G(W - 110, H - 90, 100, 0, M.cloud()) + G(W - 250, H - 70, 60, 0, M.cloud());
    return s;
  }, 160);

  add('kisetsu', 'ajisai', 'あじさい', (W, H) => {
    let s = box(W, H, 60, '#b39ddb', 3, 20);
    s += line(40, 60, W - 40, 60, Math.round(W / 60), (x, y, k) => G(x, y + (k % 2) * 16, 22, 0, M.drop(pick(['#64b5f6', '#9fa8da'], k))));
    s += line(40, H - 60, W - 40, H - 60, Math.round(W / 60), (x, y, k) => G(x, y - (k % 2) * 16, 22, 0, M.drop(pick(['#9fa8da', '#64b5f6'], k))));
    s += corners(W, H, 80, (x, y, k) => G(x + (k == 0 || k == 3 ? 44 : -44), y + (k < 2 ? 50 : -50), 60, k * 90 + 40, M.leaf('#558b2f')) + G(x, y, 120, k * 20, M.ajisai(...pick([['#7986cb', '#b39ddb'], ['#4fc3f7', '#81d4fa'], ['#ba68c8', '#f48fb1'], ['#5c6bc0', '#9fa8da']], k))));
    return s;
  }, 160);

  add('kisetsu', 'natsu', '夏（ひまわり・朝顔）', (W, H) => {
    let s = box(W, H, 60, '#81c784', 3, 20);
    const vine = (x0, y0, x1, y1) => `<path d="M${x0} ${y0}Q${x0 - 20} ${(y0 + y1) / 2} ${x1} ${y1}" stroke="#66bb6a" stroke-width="4" fill="none"/>`;
    s += vine(60, 120, 60, H - 160) + vine(W - 60, 120, W - 60, H - 160);
    s += line(60, 120, 60, H - 160, Math.round(H / 180), (x, y, k) => G(x, y, 34, 30, M.leaf('#66bb6a')) + G(W - x, y + 60, 34, -30, M.leaf('#66bb6a')));
    s += G(90, 90, 100, 0, M.asagao('#5c6bc0')) + G(170, 60, 60, 0, M.asagao('#ec407a')) + G(W - 90, 90, 100, 0, M.asagao('#ec407a')) + G(W - 170, 60, 60, 0, M.asagao('#7e57c2'));
    s += G(100, H - 100, 130, 0, M.sunflower()) + G(W - 100, H - 100, 130, 0, M.sunflower()) + G(210, H - 64, 70, 0, M.sunflower()) + G(W - 210, H - 64, 70, 0, M.sunflower());
    return s;
  }, 160);

  add('kisetsu', 'tanabata', 'たなばた', (W, H) => {
    let s = box(W, H, 50, '#1a237e', 6, 10) + box(W, H, 66, '#ffd54f', 2, 6);
    s += `<path d="M84 ${H - 40}V40M${W - 84} ${H - 40}V40" stroke="#7cb342" stroke-width="12"/>`;
    s += line(84, 50, 84, H - 50, Math.round(H / 90), (x, y, k) => G(x + (k % 2 ? 26 : -26), y, 44, k % 2 ? 60 : -60, M.leaf('#7cb342')) + G(W - x + (k % 2 ? -26 : 26), y + 30, 44, k % 2 ? -60 : 60, M.leaf('#7cb342')));
    const C = ['#ef9a9a', '#fff59d', '#a5d6a7', '#90caf9', '#ce93d8'];
    s += line(120, 60, W - 120, 60, Math.round(W / 70), (x, y, k) => k % 3 == 1 ? G(x, y + 20, 36, 0, M.star('#ffd54f')) : G(x, y + 20, 70, (k % 2 ? 6 : -6), M.tanzaku(pick(C, k))));
    s += line(120, H - 60, W - 120, H - 60, Math.round(W / 60), (x, y, k) => G(x, y, k % 2 ? 22 : 32, 0, M.star(pick(['#ffd54f', '#fff59d', '#90caf9'], k))));
    return s;
  }, 160);

  add('kisetsu', 'umi', '海', (W, H) => {
    let s = box(W, H, 50, '#4fc3f7', 4, 24);
    let wv = `M30 ${H - 40}`; for (let x = 30; x < W - 30; x += 60) wv += `q15-26 30 0t30 0`;
    s += `<path d="${wv}V${H - 30}H30Z" fill="#81d4fa"/><path d="${wv.replace(`M30 ${H - 40}`, `M30 ${H - 64}`)}" stroke="#29b6f6" stroke-width="5" fill="none"/>`;
    s += G(110, H - 110, 70, -15, M.shell()) + G(W - 110, H - 110, 70, 15, M.starfish()) + G(240, H - 100, 50, 0, M.fish('#ffb74d')) + G(W - 240, H - 104, 50, 0, M.fish('#4dd0e1'), true);
    s += G(W - 120, 100, 120, 0, M.sun('#ff9800', '#ffcc80')) + G(150, 90, 60, 0, M.gull()) + G(230, 120, 44, 0, M.gull()) + G(W - 260, 80, 44, 0, M.gull());
    s += line(0, 200, 0, H - 200, Math.round(H / 200), (x, y, k) => `<circle cx="56" cy="${y}" r="7" fill="none" stroke="#81d4fa" stroke-width="3"/><circle cx="${W - 56}" cy="${y + 50}" r="9" fill="none" stroke="#81d4fa" stroke-width="3"/>`);
    return s;
  }, 160);

  add('kisetsu', 'hanabi', '花火', (W, H, id) => {
    let s = `<rect x="30" y="30" width="${W - 60}" height="${H - 60}" rx="16" fill="#1a237e"/><rect x="104" y="104" width="${W - 208}" height="${H - 208}" rx="10" fill="#fff"/>`;
    const C = [['#ff5252', '#ffd740'], ['#40c4ff', '#ffffff'], ['#69f0ae', '#ffd740'], ['#ff80ab', '#ea80fc'], ['#ffab40', '#ffff8d']];
    const R = rng(11);
    s += edge(W, H, 67, 90, (p, i) => G(p.x + (R() - .5) * 16, p.y + (R() - .5) * 16, 60 + R() * 22, R() * 40, M.firework(...pick(C, i))));
    s += box(W, H, 104, '#ffd740', 2, 10);
    return s;
  }, 150);

  add('kisetsu', 'aki', '秋（もみじ・どんぐり）', (W, H) => {
    let s = box(W, H, 96, '#ffcc80', 3, 16);
    const C = ['#e64a19', '#f57c00', '#fbc02d', '#d84315', '#c62828'];
    s += edge(W, H, 60, 56, (p, i) => i % 4 == 1 ? G(p.x, p.y, 44, i * 25, M.acorn()) : i % 4 == 3 ? G(p.x, p.y, 44, i * 35, M.ginkgo()) : G(p.x, p.y, 54, i * 40 - 30, M.maple(pick(C, i))));
    return s;
  });

  add('kisetsu', 'tsukimi', 'お月見', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}</defs>` + box(W, H, 44, '#283593', 10) + box(W, H, 60, `url(#${id}g)`, 2);
    s += G(W - 130, 130, 150, 0, M.moon());
    s += G(110, H - 130, 160, -8, M.susuki()) + G(170, H - 110, 120, 10, M.susuki()) + G(W - 110, H - 110, 110, 0, M.dango());
    s += line(80, 70, W - 260, 70, 5, (x, y, k) => G(x, y + (k % 2) * 16, 22, 0, M.twinkle('#ffd54f')));
    return s;
  }, 160);

  add('kisetsu', 'fuyu', '冬（雪の結晶・ひいらぎ）', (W, H) => {
    let s = box(W, H, 96, '#b3e5fc', 3, 16);
    s += edge(W, H, 60, 60, (p, i) => p.corner ? '' : G(p.x, p.y, i % 2 ? 34 : 48, i * 10, M.snow(pick(['#7fb8e6', '#4fc3f7', '#9fa8da'], i))));
    s += corners(W, H, 64, (x, y, k) => G(x, y, 90, k * 90 - 20, M.holly()));
    return s;
  });

  add('kisetsu', 'xmas', 'クリスマス', (W, H, id) => {
    let s = `<defs><pattern id="${id}p" patternUnits="userSpaceOnUse" width="28" height="28" patternTransform="rotate(45)"><rect width="28" height="28" fill="#fff"/><rect width="14" height="28" fill="#d32f2f"/></pattern></defs>`;
    s += band(W, H, 36, 54, `url(#${id}p)`) + box(W, H, 66, '#2e7d32', 3);
    s += G(110, H - 130, 150, 0, M.tree()) + G(W - 110, H - 130, 150, 0, M.tree()) + G(220, H - 100, 90, 0, M.tree());
    s += G(100, 100, 100, -20, M.holly()) + G(W - 100, 100, 100, 200, M.holly());
    s += line(170, 70, W - 170, 70, Math.round(W / 110), (x, y, k) => G(x, y + (k % 2) * 14, 30, 0, M.star('#fbc02d')));
    s += line(0, 200, 0, H - 250, Math.round(H / 180), (x, y, k) => G(80, y, 30, 0, M.snow('#90caf9')) + G(W - 80, y + 40, 30, 0, M.snow('#90caf9')));
    return s;
  }, 160);

  add('kisetsu', 'shougatsu', 'お正月（松竹梅）', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}</defs>` + box(W, H, 40, '#c62828', 12) + box(W, H, 60, `url(#${id}g)`, 4) + box(W, H, 72, `url(#${id}g)`, 1.5);
    const set = (x, y, k) => {
      let c = `<g transform="translate(${x} ${y}) rotate(${k * 90})">`;
      c += G(70, 110, 140, 0, M.bamboo()) + G(150, 60, 140, 0, M.pine()) + G(54, 50, 54, 0, M.ume()) + G(230, 40, 40, 20, M.ume('#f8a5b8', '#f9a825')) + G(30, 190, 40, 40, M.ume());
      return c + '</g>';
    };
    s += set(72, 72, 0) + set(W - 72, H - 72, 2);
    return s;
  }, 165);

  // ===== 学校系 =====
  add('gakkou', 'enpitsu', 'えんぴつ・ノート', (W, H, id) => {
    let s = `<defs><pattern id="${id}p" patternUnits="userSpaceOnUse" width="20" height="24"><rect width="20" height="24" fill="#fff"/><line x1="0" x2="20" y1="23" y2="23" stroke="#bbdefb" stroke-width="2"/></pattern></defs>`;
    s += band(W, H, 30, 100, `url(#${id}p)`) + box(W, H, 100, '#ef9a9a', 2);
    const C = ['#ffca28', '#ef5350', '#42a5f5', '#66bb6a', '#ab47bc', '#ff7043'];
    const row = (ax, ay, bx, by, rot, off) => line(ax, ay, bx, by, Math.round(Math.hypot(bx - ax, by - ay) / 150), (x, y, k) => G(x, y, 130, rot, M.pencil(pick(C, k + off))));
    s += row(80, 64, W - 80, 64, 0, 0) + row(80, H - 64, W - 80, H - 64, 180, 2) + row(64, 110, 64, H - 110, -90, 4) + row(W - 64, 110, W - 64, H - 110, 90, 1);
    return s;
  });

  add('gakkou', 'kokuban', '黒板', (W, H) => {
    let s = `<rect x="22" y="22" width="${W - 44}" height="${H - 44}" fill="#8d6e63"/><rect x="38" y="38" width="${W - 76}" height="${H - 76}" fill="#2e5d3a"/><rect x="108" y="108" width="${W - 216}" height="${H - 216}" fill="#fff"/>`;
    const C = ['#ffffff', '#fff59d', '#f8bbd0', '#b3e5fc'];
    const doodle = [M.star, M.heart, M.twinkle, (c) => M.flower(c, '#2e5d3a')];
    s += edge(W, H, 73, 76, (p, i) => G(p.x, p.y, 34, (i % 5 - 2) * 10, pick(doodle, i)(pick(C, i))).replace(/fill="(#[0-9a-f]{6})"/g, 'fill="none" stroke="$1" stroke-width="5"'));
    s += `<rect x="${W / 2 - 100}" y="${H - 34}" width="200" height="14" rx="3" fill="#6d4c41"/><rect x="${W / 2 - 60}" y="${H - 44}" width="40" height="10" rx="3" fill="#fff"/><rect x="${W / 2 + 10}" y="${H - 44}" width="40" height="10" rx="3" fill="#f48fb1"/>`;
    return s;
  }, 150);

  add('gakkou', 'hon', '本（読書）', (W, H) => {
    let s = box(W, H, 50, '#a1887f', 5, 12) + box(W, H, 64, '#d7ccc8', 2, 8);
    const C = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28', '#ab47bc', '#ff7043', '#26a69a'];
    const R = rng(5); let x = 70;
    while (x < W - 90) { const w = 20 + R() * 16, h = 60 + R() * 40, c = pick(C, Math.floor(R() * 7)); s += `<rect x="${r1(x)}" y="${r1(H - 70 - h)}" width="${r1(w)}" height="${r1(h)}" rx="3" fill="${c}"/><rect x="${r1(x + 3)}" y="${r1(H - 70 - h + 10)}" width="${r1(w - 6)}" height="5" fill="#fff" opacity=".7"/>`; x += w + 3; }
    s += `<rect x="60" y="${H - 72}" width="${W - 120}" height="10" fill="#8d6e63"/>`;
    s += G(120, 110, 110, -10, M.book('#42a5f5')) + G(W - 120, 110, 110, 10, M.book('#ef5350'));
    return s;
  }, 160);

  add('gakkou', 'enogu', '絵の具・パレット', (W, H) => {
    const C = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#fb8c00'];
    let s = C.map((c, i) => `<rect x="${36 + i * 4}" y="${36 + i * 4}" width="${W - 72 - i * 8}" height="${H - 72 - i * 8}" rx="18" fill="none" stroke="${c}" stroke-width="4"/>`).join('');
    s += edge(W, H, 90, 120, (p, i) => p.corner ? '' : G(p.x, p.y, 34, 0, M.splash(pick(C, i), i)));
    s += G(W - 120, H - 120, 140, -20, M.palette()) + G(110, 120, 110, -40, M.brush('#1e88e5')) + G(150, 120, 100, -20, M.brush('#e53935'));
    s += G(W - 110, 110, 70, 0, M.splash('#fdd835', 3)) + G(110, H - 110, 70, 0, M.splash('#43a047', 5));
    return s;
  }, 160);

  add('gakkou', 'sansu', '算数の記号', (W, H, id) => {
    let s = `<defs><pattern id="${id}p" patternUnits="userSpaceOnUse" width="20" height="20"><rect width="20" height="20" fill="#f4faff"/><path d="M20 0V20H0" stroke="#bbdefb" stroke-width="1.5" fill="none"/></pattern></defs>`;
    s += band(W, H, 30, 100, `url(#${id}p)`) + box(W, H, 30, '#90caf9', 3) + box(W, H, 100, '#90caf9', 3);
    const SY = ['+', '−', '×', '÷', '=', '1', '2', '3', '%', '△', '○', '□'];
    const C = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00897b'];
    s += edge(W, H, 65, 74, (p, i) => G(p.x, p.y, 44, 0, M.mathsym(pick(SY, i), pick(C, i))));
    return s;
  });

  add('gakkou', 'chikyuugi', '地球儀', (W, H) => {
    let s = box(W, H, 50, '#29b6f6', 6, 16) + box(W, H, 66, '#81d4fa', 2, 10);
    s += `<path d="M120 50C${W * .3} 110 ${W * .7} 20 ${W - 50} 120" stroke="#b3e5fc" stroke-width="3" fill="none" stroke-dasharray="10 8"/>`;
    s += G(120, 130, 150, 0, M.globe()) + G(W - 120, H - 130, 150, 0, M.globe());
    s += [[W - 100, 90], [W - 180, 140], [90, H - 90], [180, H - 130], [W / 2, 70]].map(([x, y], i) => G(x, y, i % 2 ? 26 : 38, 0, M.star(pick(['#ffd54f', '#81d4fa'], i)))).join('');
    return s;
  }, 160);

  add('gakkou', 'kousha', '校舎', (W, H) => {
    let s = box(W, H, 50, '#a5d6a7', 6, 16) + `<rect x="30" y="${H - 70}" width="${W - 60}" height="40" rx="10" fill="#c5e1a5"/>`;
    s += G(140, H - 150, 190, 0, M.school());
    const treeS = (x, y) => `<rect x="${x - 6}" y="${y}" width="12" height="40" fill="#8d6e63"/><circle cx="${x}" cy="${y - 10}" r="38" fill="#f8bbd0"/>` + G(x - 14, y - 20, 22, 0, M.sakura()) + G(x + 16, y - 4, 18, 30, M.sakura());
    s += treeS(W - 120, H - 120) + treeS(W - 220, H - 110);
    s += G(W - 110, 110, 110, 0, M.sun()) + G(140, 90, 90, 0, M.cloud()) + G(260, 70, 50, 0, M.cloud());
    return s;
  }, 165);

  add('gakkou', 'bankokki', '運動会の万国旗', (W, H) => {
    let s = box(W, H, 50, '#ffcc80', 4, 16);
    const C = ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00acc1', '#f06292'];
    const garland = (y0, sag, flip) => {
      const n = Math.round(W / 64); let s2 = `<path d="M40 ${y0}Q${W / 2} ${y0 + sag * 2} ${W - 40} ${y0}" stroke="#795548" stroke-width="3" fill="none"/>`;
      for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = 40 + (W - 80) * t, y = y0 + sag * 4 * t * (1 - t); s2 += G(x, y, 70, flip ? 180 : 0, M.pennant(pick(C, k))); }
      return s2;
    };
    s += garland(40, 40, false) + garland(H - 40, -40, true);
    s += line(0, 160, 0, H - 160, Math.round(H / 160), (x, y, k) => `<circle cx="64" cy="${y}" r="10" fill="${pick(C, k)}"/><circle cx="${W - 64}" cy="${y}" r="10" fill="${pick(C, k + 3)}"/>`);
    return s;
  }, 160);

  add('gakkou', 'sports', 'ボール・スポーツ', (W, H) => {
    let s = box(W, H, 96, '#90caf9', 3, 16) + box(W, H, 30, '#e3f2fd', 6, 24);
    const B = [M.soccer, M.baseball, M.basket, M.volley];
    s += edge(W, H, 62, 76, (p, i) => G(p.x, p.y, i % 2 ? 46 : 58, i * 25, pick(B, i)()));
    return s;
  });

  add('gakkou', 'trophy', 'トロフィー・メダル', (W, H, id) => {
    let s = `<defs>${grad(id + 'g', GOLD)}</defs>` + box(W, H, 44, `url(#${id}g)`, 8, 12) + box(W, H, 62, `url(#${id}g)`, 2, 6);
    s += G(110, 120, 130, 0, M.trophy()) + G(W - 110, 120, 130, 0, M.trophy());
    s += G(100, H - 110, 100, -10, M.medal('#f3c537')) + G(W - 100, H - 110, 100, 10, M.medal('#cfd8dc')) + G(200, H - 90, 70, -4, M.medal('#d7a46b'));
    s += edge(W, H, 53, 60, (p, i) => p.corner || i % 2 ? '' : G(p.x, p.y, 18, 0, M.star('#f3c537')));
    return s;
  }, 165);

  window.SHOJO_FRAMES = F;
  window.SHOJO_GENRES = [['kichin', 'きちんと系'], ['kawaii', 'かわいい系'], ['kisetsu', '季節'], ['gakkou', '学校系']];
})();
