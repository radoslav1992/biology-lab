// Draws the home page's artwork: a dicot stem in cross-section, stained with safranin and fast green, as WebP files in
// public/img/. `npm run stem-section`. Every cell is a seed in a power diagram (a Voronoi diagram whose cells have sizes),
// relaxed until the cells sit against each other the way tissue does. Size, wall thickness and stain come from the tissue:
// epidermis, collenchyma, cortex, then a ring of vascular bundles (fibers, phloem, cambium, xylem) around the pith.
// The random numbers are seeded, so the picture is the same on every run. Needs Playwright, like scripts/og-image.mjs.
import fs from 'node:fs';
import { chromium } from './playwright.mjs';

let seed = 20417;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rr = (a, b) => a + rnd() * (b - a);
const R = 640, NB = 15, RB = 458; // ring radius = cambium
// outline: not a perfect circle
const wob = a => 1 + 0.012 * Math.sin(3 * a + 0.6) + 0.008 * Math.sin(5 * a + 2.1) + 0.004 * Math.sin(11 * a);
const bundles = [];
for (let i = 0; i < NB; i++) {
  const big = i % 2 === 0;
  bundles.push({ a: Math.PI + 0.06 + (i / NB) * 2 * Math.PI + rr(-0.035, 0.035), s: big ? rr(1.14, 1.26) : rr(0.78, 0.96), id: i });
}
// bundle outline in local coords (u tangential, v outward from cambium), unit scale
const halfWidth = v => {
  if (v < -98 || v > 78) return 0;
  if (v < 0) return 13 + (41 - 13) * Math.pow((v + 98) / 98, 0.75);          // xylem wedge
  if (v < 34) return 41 - 4 * (v / 34) ** 2;                                  // phloem
  const t = (v - 34) / 44; return 37 * Math.sqrt(Math.max(0, 1 - t * t));      // fibre cap
};
const local = (x, y) => {
  const r = Math.hypot(x, y), a = Math.atan2(y, x);
  let best = null, bd = 9;
  for (const b of bundles) { let d = a - b.a; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < bd) { bd = Math.abs(d); best = { b, d }; } }
  const u = best.d * RB, v = r - RB;
  return { r, a, b: best.b, u: u / best.b.s, v: v / best.b.s, rawV: v, rawU: u };
};
const tissueAt = (x, y) => {
  const L = local(x, y), rn = L.r / wob(L.a);
  if (rn > R) return null;
  if (rn > R - 13) return { t: 'epidermis', L, rn };
  const hw = halfWidth(L.v);
  if (Math.abs(L.u) < hw) {
    if (L.v > 44 - 16 * (L.u / 38) ** 2) return { t: 'fibre', L, rn };
    if (L.v > 9) return { t: 'phloem', L, rn };
    if (L.v > -3) return { t: 'cambium', L, rn };
    return { t: 'xylem', L, rn };
  }
  if (rn > R - 46) return { t: 'collenchyma', L, rn };
  if (L.rawV > 42) return { t: 'cortex', L, rn };
  if (L.rawV > -4 && L.rawV < 8) return { t: 'cambium', L, rn };
  if (L.rawV > -66) return { t: 'ray', L, rn };
  return { t: 'pith', L, rn };
};
const target = ({ t, L, rn }) => {
  switch (t) {
    case 'collenchyma': return 5.2 + 2.6 * (R - 13 - rn) / 33;
    case 'cortex': return 9 + 5.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, (rn - 495) / 100)));
    case 'fibre': return 4.1; case 'phloem': return 3.9; case 'xylem': return 4.0; case 'cambium': return 3.6;
    case 'ray': return 7.5; case 'pith': return 10 + 13 * Math.min(1, Math.max(0, (386 - rn) / 150));
  }
  return 5;
};
const seeds = [];
const cell = 24, grid = new Map(), key = (x, y) => Math.floor(x / cell) + ',' + Math.floor(y / cell);
const add = s => { seeds.push(s); const k = key(s.x, s.y); (grid.get(k) || grid.set(k, []).get(k)).push(s); };
const clash = (x, y, r, f) => {
  const n = 3, cx = Math.floor(x / cell), cy = Math.floor(y / cell);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const s of grid.get((cx + i) + ',' + (cy + j)) || []) {
    const d = Math.hypot(s.x - x, s.y - y); if (d < f * (r + s.r)) return true;
  }
  return false;
};
// epidermis: one row of box-shaped cells
{ let a = 0; while (a < 2 * Math.PI - 0.012) { const w = rr(11, 14.5); a += w / R; const q = (R - 6.6) * wob(a); add({ x: q * Math.cos(a), y: q * Math.sin(a), r: 6.3, t: 'epidermis', fix: 0.12 }); } }
// a ghost ring outside closes the epidermal cells
const ghosts = []; for (let a = 0; a < 2 * Math.PI; a += 9 / R) { const q = (R + 6.4) * wob(a); ghosts.push({ x: q * Math.cos(a), y: q * Math.sin(a), r: 6.3, t: 'ghost', fix: 1 }); } ghosts.forEach(add);
// vessels: radial files, widest next to the cambium
for (const b of bundles) {
  const files = b.s > 1 ? 5 : 4;
  for (let f = 0; f < files; f++) {
    const spread = (f - (files - 1) / 2);
    let v = -11 - rnd() * 7, k = 0;
    while (v > -94) {
      const w = halfWidth(v), fr = Math.max(0, 1 + v / 100);
      const r = (3.6 + 7.6 * Math.pow(fr, 0.8)) * rr(0.86, 1.14) * (b.s > 1 ? 1.06 : 1);
      const u = spread * (w * 2 / files) * 0.93 + rr(-1.5, 1.5);
      const rad = RB + v * b.s, ang = b.a + u * b.s / RB, x = rad * Math.cos(ang), y = rad * Math.sin(ang);
      if (Math.abs(u) < w - r * 0.55 && !clash(x, y, r, 0.93)) add({ x, y, r, t: 'vessel', fix: 0.25 });
      v -= (r * 2 + rr(1.5, 7)) / b.s; k++;
    }
  }
}
// cambium: flat cells stacked in radial rows
for (let row = 0; row < 3; row++) for (let a = 0; a < 2 * Math.PI; a += 9.4 / RB) {
  const L = RB - 0.5 + row * 4.6 + rr(-.5, .5), aa = a + rr(-1.5, 1.5) / RB, x = L * Math.cos(aa), y = L * Math.sin(aa);
  const T = tissueAt(x, y); if (T && T.t === 'cambium' && (Math.abs(T.L.u) < 46 || row < 2)) add({ x, y, r: 3.2, t: Math.abs(T.L.u) < 46 ? 'cambium' : 'inter', fix: 0.1 });
}
// everything else by dart throwing, big cells first
for (const pass of [['pith'], ['cortex', 'ray'], ['collenchyma'], ['fibre', 'phloem', 'xylem']]) {
  let miss = 0; const lim = pass[0] === 'fibre' ? 60000 : 22000;
  while (miss < lim) {
    let x, y;
    if (pass[0] === 'fibre') { const b = bundles[Math.floor(rnd() * NB)], v = rr(-98, 78), u = rr(-42, 42), rad = RB + v * b.s, ang = b.a + u * b.s / RB; x = rad * Math.cos(ang); y = rad * Math.sin(ang); }
    else { const a = rnd() * 2 * Math.PI, q = Math.sqrt(rnd()) * R; x = q * Math.cos(a); y = q * Math.sin(a); }
    const T = tissueAt(x, y); if (!T || !pass.includes(T.t)) { miss += 0.2; continue; }
    const r = target(T) * rr(0.86, 1.16);
    if (clash(x, y, r, 0.86)) { miss++; continue; }
    miss = 0; add({ x, y, r, t: T.t, fix: 0.5, L: T.L });
  }
}
for (let k = 0; k < 90000; k++) {
  const b = bundles[Math.floor(rnd() * NB)], v = rr(-98, 78), u = rr(-44, 44), rad = RB + v * b.s, ang = b.a + u * b.s / RB, x = rad * Math.cos(ang), y = rad * Math.sin(ang), T = tissueAt(x, y);
  if (T && ['fibre', 'phloem', 'xylem'].includes(T.t) && !clash(x, y, 2.9, 0.86)) add({ x, y, r: 2.9, t: T.t, fix: 0.5 });
}
console.log(`${seeds.length - ghosts.length} cells`);
// power diagram by half-plane clipping
function clipCell(i, near) {
  const s = seeds[i], B = Math.max(40, s.r * 3.2);
  let P = [[s.x - B, s.y - B], [s.x + B, s.y - B], [s.x + B, s.y + B], [s.x - B, s.y + B]];
  for (const j of near) {
    const o = seeds[j], dx = o.x - s.x, dy = o.y - s.y, d2 = dx * dx + dy * dy, m = (d2 + s.r * s.r - o.r * o.r) / 2;
    const f = p => (p[0] - s.x) * dx + (p[1] - s.y) * dy - m;
    const Q = [];
    for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length], a = f(p), b = f(q); if (a <= 0) Q.push(p); if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const t = a / (a - b); Q.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
    P = Q; if (P.length < 3) return null;
  }
  if (['fibre', 'phloem', 'xylem', 'vessel', 'ray', 'cortex', 'pith'].includes(s.t)) {
    const reach = s.r * (s.t === 'vessel' ? 1.12 : 1.34) + .6;
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.2832, nx = Math.cos(a), ny = Math.sin(a), f = p => (p[0] - s.x) * nx + (p[1] - s.y) * ny - reach, Q = [];
      for (let q = 0; q < P.length; q++) { const p = P[q], e = P[(q + 1) % P.length], A = f(p), B = f(e); if (A <= 0) Q.push(p); if ((A < 0 && B > 0) || (A > 0 && B < 0)) { const t = A / (A - B); Q.push([p[0] + (e[0] - p[0]) * t, p[1] + (e[1] - p[1]) * t]); } }
      P = Q; if (P.length < 3) return null; }
  }
  return P;
}
const area = P => { let a = 0; for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
const centroid = P => { let a = 0, x = 0, y = 0; for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; } return [x / (3 * a), y / (3 * a)]; };
function diagram() {
  const G = new Map(); seeds.forEach((s, i) => { const k = key(s.x, s.y); (G.get(k) || G.set(k, []).get(k)).push(i); });
  return seeds.map((s, i) => {
    if (s.t === 'ghost') return null;
    const n = Math.ceil((s.r + 26) * 1.7 / cell), cx = Math.floor(s.x / cell), cy = Math.floor(s.y / cell), near = [];
    for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const j of G.get((cx + a) + ',' + (cy + b)) || []) if (j !== i) near.push(j);
    near.sort((p, q) => Math.hypot(seeds[p].x - s.x, seeds[p].y - s.y) - Math.hypot(seeds[q].x - s.x, seeds[q].y - s.y));
    return clipCell(i, near.slice(0, 60));
  });
}
let polys;
for (let it = 0; it < 14; it++) {
  polys = diagram();
  seeds.forEach((s, i) => { if (!polys[i] || s.t === 'ghost') return; const [cx, cy] = centroid(polys[i]); s.x += (cx - s.x) * s.fix * 1.3; s.y += (cy - s.y) * s.fix * 1.3; });
}
polys = diagram();
const cells = seeds.map((s, i) => polys[i] && { t: s.t, x: s.x, y: s.y, r: s.r, p: polys[i], rv: rnd() }).filter(Boolean);

// ---- painting, in the browser's canvas --------------------------------------------------------------------------
const paint = (cells, o) => {
  let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const c = document.createElement('canvas'); c.width = o.w * o.scale; c.height = o.h * o.scale;
  const g = c.getContext('2d'); g.scale(o.scale, o.scale); g.translate(-o.x0, -o.y0);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const inset = (P, d) => { // move each edge inwards by d
    const n = P.length; let a = 0; for (let k = 0; k < n; k++) { const p = P[k], q = P[(k + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } const sg = a > 0 ? 1 : -1;
    let out = P;
    for (let k = 0; k < n; k++) { const p = P[k], q = P[(k + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1e-3) continue; const nx = -(q[1] - p[1]) / L * sg, ny = (q[0] - p[0]) / L * sg, m = nx * p[0] + ny * p[1] + d; const f = z => nx * z[0] + ny * z[1] - m; const Q = [];
      for (let i = 0; i < out.length; i++) { const u = out[i], v = out[(i + 1) % out.length], A = f(u), B = f(v); if (A >= 0) Q.push(u); if ((A < 0 && B > 0) || (A > 0 && B < 0)) { const t = A / (A - B); Q.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]); } } out = Q; if (out.length < 3) return null; }
    return out; };
  const soft = (P, k) => { // rounded corners: each corner becomes a quadratic between points k along its edges
    const n = P.length; g.beginPath();
    for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], d = P[(i + 1) % n]; const s = [b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k], e = [b[0] + (d[0] - b[0]) * k, b[1] + (d[1] - b[1]) * k]; if (i === 0) g.moveTo(...s); else g.lineTo(...s); g.quadraticCurveTo(b[0], b[1], ...e); } g.closePath(); };
  const T = {
    epidermis: { gap: '#9c3f7d', wall: '#c4568f', in: ['#fbdcea', '#f7c9de'], w: 1.5, k: .34 },
    collenchyma: { gap: '#0b7f78', wall: '#2f9c94', in: ['#f3fbfa', '#e2f3f1'], w: 1.9, k: .5 },
    cortex: { gap: '#eaf4f5', wall: '#4d9da0', in: ['#fdf6fa', '#eff7f7'], w: .95, k: .3 },
    fibre: { gap: '#7d1030', wall: '#c21f3a', in: ['#f9d3da', '#fbe6ea'], w: 1.75, k: .5 },
    phloem: { gap: '#075c59', wall: '#0b7f78', in: ['#c5e6e2', '#9fd3cd'], w: .75, k: .4 },
    cambium: { gap: '#51408c', wall: '#7a6bb0', in: ['#efeaf8', '#e2dbf2'], w: .6, k: .25 },
    vessel: { gap: '#7d1030', wall: '#c21f3a', in: ['#ffffff', '#fffafb'], w: 1.7, k: .46 },
    xylem: { gap: '#7d1030', wall: '#cf3f58', in: ['#f6c3cd', '#f3aebb'], w: 1.05, k: .45 },
    inter: { gap: '#8b7cba', wall: '#a295cc', in: ['#f7f3fb', '#efe9f7'], w: .55, k: .25 },
    ray: { gap: '#f6ecf5', wall: '#a06aa9', in: ['#fdf3f8', '#f7e9f3'], w: .9, k: .3 },
    pith: { gap: '#f7eef6', wall: '#b182b8', in: ['#fffcfe', '#fdf4f9'], w: 1.05, k: .3 },
  };
  g.lineJoin = 'round';
  // ground: pale stain in the spaces between cells, and the cuticle as a darker outer line
  const rim = cells.filter(s => s.t === 'epidermis').map(s => [Math.atan2(s.y, s.x), Math.hypot(s.x, s.y)]).sort((a, b) => a[0] - b[0]);
  g.beginPath(); rim.forEach(([a, r], i) => g[i ? 'lineTo' : 'moveTo']((r + 4) * Math.cos(a), (r + 4) * Math.sin(a))); g.closePath(); g.fillStyle = '#f3e6f1'; g.fill();
  for (const s of cells) { const st = T[s.t]; soft(s.p, .02); g.fillStyle = st.gap; g.strokeStyle = st.gap; g.lineWidth = .7; g.fill(); g.stroke(); }
  for (const s of cells) {
    const st = T[s.t], shade = s.rv;
    const open = s.t === 'pith' || s.t === 'cortex' || s.t === 'ray';
    const outer = open ? inset(s.p, .18) : inset(s.p, .22); if (!outer) continue;
    // stain is never even: neighboring walls take it up differently
    const wall = mix(st.wall, shade > .5 ? '#ffffff' : '#34206b', Math.abs(shade - .5) * (open ? .42 : .34));
    soft(outer, open ? st.k : .14); g.fillStyle = wall; g.fill();
    let w = st.w * (0.86 + .3 * shade); if (s.t === 'fibre') w = Math.min(w, s.r * .5);
    const inn = inset(s.p, .2 + w); if (!inn) continue;
    soft(inn, st.k); g.fillStyle = mix(st.in[0], st.in[1], rnd()); g.fill();
    if (s.t === 'phloem' && shade > .72) { g.fillStyle = mix('#0b7f78', '#34206b', .35); g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; }
    if (s.t === 'xylem' && shade > .8) { g.fillStyle = '#c21f3a'; g.globalAlpha = .4; g.fill(); g.globalAlpha = 1; }
    if (s.t === 'epidermis') { const a = Math.atan2(s.y, s.x), o = s.p.map(q => [q, Math.hypot(...q)]).sort((u, v) => v[1] - u[1]).slice(0, 2).map(q => q[0]).sort((u, v) => Math.atan2(u[1], u[0]) - Math.atan2(v[1], v[0])); if (Math.abs(Math.atan2(o[0][1], o[0][0]) - Math.atan2(o[1][1], o[1][0])) < 1) { g.strokeStyle = '#c21f3a'; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(...o[0]); g.quadraticCurveTo(o[0][0] / 2 + o[1][0] / 2 + Math.cos(a) * 1.8, o[0][1] / 2 + o[1][1] / 2 + Math.sin(a) * 1.8, ...o[1]); g.stroke(); } }
    if (s.t === 'vessel') { g.strokeStyle = '#8c1430'; g.lineWidth = .45; g.stroke(); }
    // thin film of cytoplasm and a nucleus pressed against the wall, only where the section caught it
    if (open && s.r > 7) {
      g.save(); g.clip();
      if (shade > .32) { g.strokeStyle = '#e0568f'; g.globalAlpha = .13 + .1 * rnd(); g.lineWidth = 1.6 + 2 * rnd(); soft(inn, st.k); g.stroke(); }
      if ((s.t === 'cortex' && shade > .8) || (s.t === 'pith' && shade > .84) || (s.t === 'ray' && shade > .8)) {
        const q = inn[Math.floor(rnd() * inn.length)], m = .34, nx = q[0] + (s.x - q[0]) * m, ny = q[1] + (s.y - q[1]) * m, a = rnd() * 3, z = 2.1 + 1.1 * rnd();
        g.globalAlpha = .86; g.fillStyle = '#5a3f9c'; g.beginPath(); g.ellipse(nx, ny, z * 1.25, z, a, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#34206b'; g.beginPath(); g.arc(nx + .5, ny - .3, z * .36, 0, 7); g.fill();
      }
      g.restore(); g.globalAlpha = 1;
    }
  }
  // slight unevenness of the stain and the mountant, multiplied over the section
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 46; i++) { const a = rnd() * 6.283, q = Math.sqrt(rnd()) * 380, x = q * Math.cos(a), y = q * Math.sin(a), r = 60 + rnd() * 150, G = g.createRadialGradient(x, y, 0, x, y, r), col = rnd() > .45 ? '224,86,143' : '255,255,255'; const al = col[0] === '2' && col[1] === '5' ? .16 : .05; G.addColorStop(0, `rgba(${col},${al})`); G.addColorStop(1, `rgba(${col},0)`); g.fillStyle = G; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  return c;
};

// The left side of the stem with a strip of clear glass beside it, at 1× and 1.5×. src/components/StemSection.astro places labels in the same coordinates.
const VIEW = { x0: -664, y0: -400, w: 900, h: 800 };
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<!doctype html>');
for (const [scale, quality] of [[1, 0.62], [1.5, 0.36]]) {
  const url = await page.evaluate(([source, list, o, q]) => {
    const section = new Function(`${source}; return paint;`)()(list, o);
    const out = Object.assign(document.createElement('canvas'), { width: section.width, height: section.height }), g = out.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, out.width, out.height); g.drawImage(section, 0, 0);
    return out.toDataURL('image/webp', q);
  }, [`const paint = ${paint}`, cells, { ...VIEW, scale }, quality]);
  const file = new URL(`../public/img/stem-section-${VIEW.w * scale}.webp`, import.meta.url), data = Buffer.from(url.split(',')[1], 'base64');
  fs.mkdirSync(new URL('.', file), { recursive: true });
  fs.writeFileSync(file, data);
  console.log(`${file.pathname.split('/').pop()}: ${Math.round(data.length / 1024)} KB`);
}
await browser.close();
