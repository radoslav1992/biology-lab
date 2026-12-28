// Stained specimens, drawn as they would look under a round coverslip: one per tool for the slide tray and one per
// organelle for the cell atlas. Each is the inside of a 100 × 100 SVG; the circle comes from CSS. Colors follow the
// site's rule: violet for nuclei and DNA, pink for cytoplasm and protein, green for plants and energy, red for alerts.
const C = { violet: '#34206b', violetMid: '#5b3fa3', violetPale: '#b9abdd', violetWash: '#e6dff3', pink: '#e0568f', pinkDark: '#a92f63', pinkPale: '#f6bcd4', pinkWash: '#fbe1ee', green: '#0b7f78', greenPale: '#9fd3cd', greenWash: '#dcefed', red: '#c21f3a' };
const n = v => +v.toFixed(1);
const random = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Closed smooth outline through points (each corner of the point polygon becomes a quadratic curve). */
const smooth = pts => { const mid = (a, b) => `${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2)}`; return `M${mid(pts[pts.length - 1], pts[0])}` + pts.map((p, i) => `Q${n(p[0])} ${n(p[1])} ${mid(p, pts[(i + 1) % pts.length])}`).join('') + 'Z'; };
/** An uneven round outline, the shape of a living cell. */
const blob = (cx, cy, rx, ry, rnd, wobble = 0.12, k = 9, turn = 0) => smooth(Array.from({ length: k }, (_, i) => { const a = turn + (i / k) * 2 * Math.PI, q = 1 + (rnd() - 0.5) * 2 * wobble; return [cx + rx * q * Math.cos(a), cy + ry * q * Math.sin(a)]; }));
const path = (d, fill = 'none', stroke = 'none', width = 1.6, extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
const circle = (x, y, r, fill, stroke = 'none', width = 1.2) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const ground = fill => `<path d="M0 0h100v100H0z" fill="${fill}"/>`;
const word = (x, y, s, size, fill = C.violet) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${fill}">${s}</text>`;
const nucleus = (x, y, r, rnd) => path(blob(x, y, r, r * 0.92, rnd, 0.06), C.violetMid, C.violet, 1.3) + circle(x + r * 0.25, y - r * 0.2, r * 0.32, C.violet);
const mito = (x, y, turn, s = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${path('M-8 0c0-3.4 2.6-4.6 8-4.6S8-3.4 8 0 5.4 4.6 0 4.6-8 3.4-8 0Z', C.pinkPale, C.pinkDark, 1.2)}${path('M-5 2.6V-1M-1.8-3V1.4M1.6 3V-1M4.8-2.4V1', 'none', C.pinkDark, 1)}</g>`;

const animalCell = rnd => ground('#fff') + path(blob(50, 51, 43, 40, rnd, 0.05, 11), C.pinkWash, C.pinkDark, 1.8)
  + [0, 1, 2].map(i => path(`M${22 - i * 1.5} ${36 - i * 6}q8 -${10 + i} 20 -${9 + i}`, 'none', C.violetPale, 1.6)).join('')
  + nucleus(41, 50, 15.5, rnd) + mito(70, 36, 38) + mito(69, 66, -24, 1.05) + mito(33, 77, 14, 0.9)
  + [0, 1, 2, 3].map(i => path(`M${66 + i * 0.6} ${47 + i * 3.1}q8 ${3 - i} 15 0`, 'none', C.green, 1.4)).join('')
  + Array.from({ length: 22 }, () => { const a = rnd() * 6.28, r = 22 + rnd() * 15; return circle(50 + r * Math.cos(a), 51 + r * 0.93 * Math.sin(a), 0.9, C.pink); }).join('');

const cheekCells = rnd => ground('#fff') + [[20, 22, 25], [62, 14, 24], [92, 48, 24], [48, 52, 27], [10, 72, 25], [78, 88, 27], [38, 96, 21]].map(([x, y, r]) => `<g>${path(blob(x, y, r, r * 0.92, rnd, 0.13, 7, rnd()), C.pinkWash, C.pink, 1.2, ' fill-opacity=".86"')}${Array.from({ length: 9 }, () => circle(x + (rnd() - 0.5) * r * 1.3, y + (rnd() - 0.5) * r * 1.2, 0.8, C.pinkPale)).join('')}${path(blob(x + 2, y - 1, 5.4, 4.6, rnd, 0.08), C.violetMid, C.violet, 1)}</g>`).join('');

const labelled = rnd => ground('#fff') + path(blob(48, 56, 34, 30, rnd, 0.05, 11), C.pinkWash, C.pinkDark, 1.7) + nucleus(41, 58, 11, rnd) + mito(64, 50, 30, 0.9) + mito(58, 73, -20, 0.8)
  + [[41, 58, 27, 17, '1'], [64, 50, 73, 18, '2'], [58, 73, 84, 76, '3']].map(([x, y, a, b, t]) => path(`M${x} ${y}L${a} ${b}`, 'none', C.violet, 1.3) + circle(x, y, 1.6, C.violet) + circle(a, b, 8.6, '#fff', C.violet, 1.4) + word(a, b + 4.4, t, 13)).join('');

const punnett = () => ground('#fff') + [[0, 0, 'AA', 1], [1, 0, 'Aa', 1], [0, 1, 'Aa', 1], [1, 1, 'aa', 0]].map(([x, y, t, on]) => `<path d="M${x * 50} ${y * 50}h50v50h-50z" fill="${on ? C.violetPale : '#fff'}"/>${word(x ? 69 : 31, y ? 75 : 37, t, 20, on ? C.violet : C.red)}`).join('') + path('M50 0V100M0 50H100', 'none', C.violet, 2.2);

const helix = () => { // right-handed: the strand in front always runs from lower left to upper right
  const at = (t, side) => [50 + side * 21 * Math.sin(t), -4 + t * 10.4];
  const run = (side, front) => { let d = '', pen = false; for (let i = 0; i <= 72; i++) { const t = (i / 72) * 10.6, on = (Math.cos(t) * side < 0) === front; if (on || pen) d += (pen ? 'L' : 'M') + at(t, side).map(n).join(' '); pen = on; } return d; };
  const strands = front => path(run(1, front), 'none', C.violet, 3.8) + path(run(-1, front), 'none', C.violetMid, 3.8);
  let pink = '', green = '';
  for (let t = 0.32; t < 10.5; t += 0.52) { const a = at(t, 1), b = at(t, -1); if (Math.abs(a[0] - b[0]) > 8) { pink += `M${a.map(n).join(' ')}H50`; green += `M50 ${n(b[1])}H${n(b[0])}`; } }
  return ground('#fff') + `<g transform="rotate(28 50 50)">${strands(false)}${path(pink, 'none', C.pink, 2.2)}${path(green, 'none', C.green, 2.2)}${strands(true)}</g>`;
};

const codonWheel = () => { // first base in the middle, third at the rim, in the order U C A G; AUG violet, the stops red
  const T = Math.PI * 2, p = (r, t) => `${n(50 + r * Math.sin(t * T))} ${n(50 - r * Math.cos(t * T))}`;
  const seg = (a, b, r0, r1) => `M${p(r0, a)}L${p(r1, a)}A${r1} ${r1} 0 0 1 ${p(r1, b)}L${p(r0, b)}A${r0} ${r0} 0 0 0 ${p(r0, a)}Z`;
  const ring = (count, r0, r1, on) => Array.from({ length: count }, (_, i) => (on(i) ? seg(i / count, (i + 1) / count, r0, r1) : '')).join('');
  const spokes = (count, r0, r1) => Array.from({ length: count }, (_, i) => `M${p(r0, i / count)}L${p(r1, i / count)}`).join('');
  return ground('#fff') + path(ring(64, 36, 52, i => i % 2), C.violetWash) + path(ring(64, 36, 52, i => [10, 11, 14].includes(i)), C.red) + path(ring(64, 36, 52, i => i === 35), C.violetMid) + path(ring(16, 22, 36, i => i % 2), C.pinkWash)
    + ['#f6bd78', '#f5afca', '#9fd3cd', '#c3b6e4'].map((fill, i) => path(seg(i / 4, (i + 1) / 4, 0, 22), fill)).join('')
    + path(spokes(64, 36, 52), 'none', C.violet, 0.45) + path(spokes(16, 22, 36), 'none', C.violet, 0.7) + path(spokes(4, 0, 22), 'none', C.violet, 1.2) + circle(50, 50, 36, 'none', C.violet, 1) + circle(50, 50, 22, 'none', C.violet, 1.2)
    + [0, 1, 2, 3].map(i => { const a = ((i + 0.5) / 4) * T; return word(n(50 + 12.5 * Math.sin(a)), n(50 - 12.5 * Math.cos(a) + 4), 'UCAG'[i], 12); }).join('');
};

const colony = rnd => { // cells filling the field from one side: an expanding population
  let cells = '', nuclei = ''; const placed = [], dot = (x, y, r) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0-${n(2 * r)} 0`;
  for (let k = 0; k < 2600; k++) { const x = rnd() * 100, y = rnd() * 100, d = Math.hypot(x - 14, y - 86), r = n(4 + rnd() * 1.8); if (rnd() > 1.15 - (d / 104) ** 1.3 || placed.some(p => Math.hypot(p[0] - x, p[1] - y) < p[2] + r - 0.6) || (d > 72 && rnd() > 0.06)) continue; placed.push([x, y, r]); cells += dot(x, y, r); nuclei += dot(x + 0.6, y, n(r * 0.4)); }
  return ground('#fff') + path(cells, C.violetWash, C.violetMid, 1.3) + path(nuclei, C.violet);
};

const gene = () => { const p = 62; return ground('#fff') + `<path d="M0 0h${p}v${p}H0z" fill="${C.violetPale}"/><path d="M${p} 0h38v${p}H${p}zM0 ${p}h${p}v38H0z" fill="${C.violetWash}"/><path d="M${p} ${p}h38v38H${p}z" fill="${C.pinkWash}"/>` + path(`M${p} 0V100M0 ${p}H100`, 'none', C.violet, 2) + word(35, 42, 'p²', 22) + word(77, 45, 'pq', 13) + word(36, 82, 'pq', 13) + word(75, 80, 'q²', 14, C.red); };

const enzyme = rnd => ground('#fff') + path('M84 34C78 13 48 6 28 18S6 58 20 76s44 20 58 6c7-7 7-15 3-20l-20-2c-6-1-8-8-5-13l22-6c5-2 7-4 6-7Z', C.pinkPale, C.pinkDark, 2.2)
  + Array.from({ length: 16 }, () => { const a = rnd() * 6.28, r = rnd() * 22; return circle(33 + r * Math.cos(a), 48 + r * 1.2 * Math.sin(a), 1.2 + rnd() * 1.4, C.pink, 'none'); }).join('')
  + [[70, 53, 8, 5], [92, 58, 40, 0], [90, 78, 20, 0], [93, 18, -20, 0]].map(([x, y, a]) => `<path transform="rotate(${a} ${x} ${y})" d="M${x - 11} ${y}l9-6.5h9v13h-9z" fill="${C.greenPale}" stroke="${C.green}" stroke-width="1.6" stroke-linejoin="round"/>`).join('');

const cubes = () => { // a 2 × 2 × 2 cube pulled apart: same volume, more surface
  const iso = (x, y, z) => [50 + (x - y) * 0.866, 52 + (x + y) * 0.5 - z], s = 17, gap = 23;
  let out = ground('#fff');
  const face = (pts, fill) => path('M' + pts.map(p => p.map(n).join(' ')).join('L') + 'Z', fill, C.violet, 1.2);
  for (let z = 0; z < 2; z++) for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) {
    const a = (x - 1) * gap + 3, b = (y - 1) * gap + 3, c = (z - 1) * gap + 3, p = (i, j, k) => iso(a + i * s, b + j * s, c + k * s);
    out += face([p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)], C.pinkWash) + face([p(1, 0, 1), p(1, 1, 1), p(1, 1, 0), p(1, 0, 0)], C.pinkPale) + face([p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0)], C.pink);
  }
  return out;
};

const graticule = rnd => ground('#fff') + [[30, 24, 16, 10, 20], [74, 26, 13, 9, -25], [24, 80, 14, 9, -12], [66, 78, 18, 11, 12]].map(([x, y, a, b, t]) => `<g transform="rotate(${t} ${x} ${y})">${path(blob(x, y, a, b, rnd, 0.05), C.pinkWash, C.pink, 1.4)}${circle(x + 3, y, 3.4, C.violetMid)}</g>`).join('')
  + path('M0 52H100', 'none', C.violet, 1.6) + Array.from({ length: 21 }, (_, i) => path(`M${i * 5} 52v-${i % 5 ? 4.5 : 9}`, 'none', C.violet, 1.2)).join('') + [1, 2, 3].map(i => word(i * 25, 63, i, 9.5)).join('');

const plasmolysis = rnd => { // plant cells losing water: the wall stays, the living part shrinks away from it
  let s = ground(C.greenWash);
  for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) {
    const x = c * 46 + (r % 2) * 23 + 3, y = r * 28 - 6, w = 42, h = 24, k = 4 + rnd() * 5;
    s += `<rect x="${n(x)}" y="${y}" width="${w}" height="${h}" rx="4" fill="#fff" stroke="${C.green}" stroke-width="2.6"/>` + path(smooth([[x + k, y + 5], [x + w * 0.5, y + 3 + rnd() * 5], [x + w - k, y + 4], [x + w - k + 1, y + h - 5], [x + w * 0.55, y + h - 3 - rnd() * 5], [x + k + 1, y + h - 4]]), C.pinkPale, C.pinkDark, 1.2) + circle(x + w * (0.35 + rnd() * 0.3), y + h / 2, 3, C.violetMid);
  }
  return s;
};

const bacilli = rnd => { let s = ground('#fff'); const placed = []; for (let k = 0; k < 900 && placed.length < 34; k++) { const x = rnd() * 100, y = rnd() * 100; if (placed.some(p => Math.hypot(p[0] - x, p[1] - y) < 13.5)) continue; const a = rnd() * 180; placed.push([x, y]); s += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${path('M-5 0H5', 'none', C.violet, 6.4)}${path('M-5 0H5', 'none', C.violetMid, 4.4)}${rnd() > 0.6 ? path('M0-2.6V2.6', 'none', C.violet, 1) : ''}</g>`; } return s; };

const pyramid = () => ground('#fff') + [[92, 72, C.green], [66, 52, '#4fa8a1'], [42, 32, C.greenPale], [20, 12, C.pinkPale]].map(([w, y, f]) => `<path d="M${50 - w / 2} ${y}h${w}v18h-${w}z" fill="${f}" stroke="${C.violet}" stroke-width="1.4"/>`).join('');

const waves = () => { const w = (amp, phase, mid) => 'M' + Array.from({ length: 41 }, (_, i) => `${n(i * 2.5)} ${n(mid - amp * Math.sin((i / 40) * Math.PI * 3.4 + phase) ** 3 - amp * 0.5 * Math.sin((i / 40) * Math.PI * 3.4 + phase))}`).join('L'); return ground('#fff') + path(w(20, 0.5, 48), 'none', C.violetMid, 4.4) + path(w(12, -0.7, 62), 'none', C.red, 4); };

const dilution = () => ground('#fff') + [[24, 30, 1], [62, 22, 0.55], [84, 55, 0.3], [58, 82, 0.15], [22, 70, 0.06]].map(([x, y, a]) => `<circle cx="${x}" cy="${y}" r="17" fill="${C.pink}" fill-opacity="${a}" stroke="${C.pinkDark}" stroke-width="1.8"/>`).join('');

const maize = rnd => { // an ear of corn: purple and yellow kernels, the classic counts to test against 3 : 1
  const kernels = { true: '', false: '' };
  for (let r = -1; r < 7; r++) for (let c = -1; c < 7; c++) kernels[rnd() < 0.75] += `M${c * 18 + (r % 2 ? 9 : 0) + 5} ${r * 17 + 1}h6q5 0 5 5v5q0 5-5 5h-6q-5 0-5-5v-5q0-5 5-5Z`;
  return ground('#efe0ae') + path(kernels.true, C.violetMid, C.violet, 1.1) + path(kernels.false, '#fff3c4', '#c4a243', 1.1);
};

// Two ideas in the concept notes that no tool covers
const metaphase = rnd => { // chromosomes lined up on the equator, pulled from both poles
  const ys = [22, 33.5, 44.5, 55.5, 66.5, 78], fibers = ys.map(y => `M12 50Q30 ${n(50 + (y - 50) * 1.15)} 49 ${y}Q70 ${n(50 + (y - 50) * 1.15)} 88 50`).join('') + 'M12 50C30 8 70 8 88 50C70 92 30 92 12 50';
  return ground('#fff') + path(blob(50, 50, 47, 44, rnd, 0.03, 12), C.pinkWash, C.pinkDark, 1.8) + path(fibers, 'none', C.pink, 1)
    + ys.map((y, i) => { const w = 5.4 + (i % 3) * 1.2; return path(`M${50 - w} ${y - 4}Q50 ${y + 0.6} ${50 + w} ${y - 4}M${50 - w} ${y + 4}Q50 ${y - 0.6} ${50 + w} ${y + 4}`, 'none', C.violet, 3.6); }).join('') + [12, 88].map(x => circle(x, 50, 2.6, C.violetMid, C.violet, 1)).join('');
};
const selection = rnd => { // the same beetles in two colors: the dark form takes over from left to right
  let s = ground(C.greenWash); const placed = [];
  for (let k = 0; k < 900 && placed.length < 24; k++) {
    const x = 6 + rnd() * 88, y = 6 + rnd() * 88; if (placed.some(p => Math.hypot(p[0] - x, p[1] - y) < 17)) continue; placed.push([x, y]);
    const dark = rnd() < 0.15 + (x / 100) * 0.95, [fill, edge] = dark ? [C.violetMid, C.violet] : [C.pinkPale, C.pinkDark];
    s += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rnd() * 360)})">${path('M-5-3.4l-3-2M-6 0h-3.4M-5 3.4l-3 2M5-3.4l3-2M6 0h3.4M5 3.4l3 2', 'none', edge, 1)}<ellipse rx="5.6" ry="7.4" fill="${fill}" stroke="${edge}" stroke-width="1.3"/>${path('M-4.6-4.2Q0-2 4.6-4.2M0-3.2V7.2', 'none', edge, 1.1)}</g>`;
  }
  return s;
};

// Organelles, for the atlas
const nucleusLarge = rnd => ground(C.pinkWash) + path(blob(50, 50, 42, 40, rnd, 0.03, 13), C.violetPale, C.violet, 1.8) + path(blob(50, 50, 38, 36, rnd, 0.03, 13), '#d9d0ec', C.violet, 1.2)
  + Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 6.283 + 0.2; return path(`M${n(50 + 36 * Math.cos(a))} ${n(50 + 34 * Math.sin(a))}L${n(50 + 43 * Math.cos(a))} ${n(50 + 41 * Math.sin(a))}`, 'none', C.pinkWash, 4.4); }).join('')
  + Array.from({ length: 15 }, () => { const a = rnd() * 6.28, r = 12 + rnd() * 18, x = 50 + r * Math.cos(a), y = 50 + r * Math.sin(a); return path(`M${n(x)} ${n(y)}q${n(rnd() * 8 - 4)} ${n(-3 - rnd() * 4)} ${n(5 + rnd() * 3)} ${n(rnd() * 4 - 2)}t${n(3 + rnd() * 3)} ${n(rnd() * 5)}`, 'none', C.violetMid, 2.2); }).join('') + path(blob(56, 46, 11, 10, rnd, 0.08), C.violet);
const mitoLarge = () => { const fold = (x, up) => `M${x} ${up ? 27 : 73}v${up ? 30 : -30}q0 ${up ? 5 : -5} 3.4 ${up ? 5 : -5}t3.4 ${up ? -5 : 5}v${up ? -30 : 30}`; return ground('#fff') + `<g transform="rotate(-24 50 50)"><rect x="6" y="20" width="88" height="60" rx="30" fill="${C.pinkPale}" stroke="${C.pinkDark}" stroke-width="2.2"/><rect x="11.5" y="25.5" width="77" height="49" rx="24.5" fill="${C.pinkWash}" stroke="${C.pinkDark}" stroke-width="1.4"/>${[24, 40, 56, 72].map((x, i) => path(fold(x - 2, i % 2 === 0), C.pinkPale, C.pinkDark, 1.8)).join('')}${[[33, 58], [50, 38], [66, 60], [20, 52], [82, 46]].map(([x, y]) => circle(x, y, 1.5, C.violetMid)).join('')}</g>`; };
const chloroplastLarge = () => { const stack = (x, y, k) => Array.from({ length: k }, (_, i) => `<rect x="${x - 7.5}" y="${n(y + (i - k / 2) * 5)}" width="15" height="4" rx="2" fill="${C.green}" stroke="${C.green}" stroke-width=".6"/>`).join(''); return ground('#fff') + `<g transform="rotate(-14 50 50)"><ellipse cx="50" cy="50" rx="45" ry="31" fill="${C.greenPale}" stroke="${C.green}" stroke-width="2.2"/><ellipse cx="50" cy="50" rx="41" ry="27.4" fill="${C.greenWash}" stroke="${C.green}" stroke-width="1.2"/>${path('M27 47H50M50 55H74M50 39L73 44M27 57L50 62', 'none', C.green, 1.6)}${stack(27, 51, 4)}${stack(50, 50, 7)}${stack(74, 50, 5)}<ellipse cx="38" cy="66" rx="5" ry="2.6" fill="#fff" stroke="${C.green}"/><ellipse cx="62" cy="34" rx="5" ry="2.6" fill="#fff" stroke="${C.green}"/></g>`; };
const ribosomeLarge = () => ground('#fff') + path('M0 69Q12 63 25 69T50 69T75 69T100 69', 'none', C.violet, 3) + Array.from({ length: 16 }, (_, i) => path(`M${4 + i * 6.2} ${n(68 + 2.6 * Math.sin(i * 1.55))}v6`, 'none', C.violetMid, 1.6)).join('') + path('M24 58C20 36 34 22 51 23S80 38 76 58C62 64 38 64 24 58Z', C.pinkPale, C.pinkDark, 2) + path('M30 73C42 69 58 69 70 73C70 87 60 91 50 91S30 87 30 73Z', C.pink, C.pinkDark, 2) + [[51, 48], [56, 40], [50, 32], [57, 25], [66, 19], [77, 17], [88, 20]].map(([x, y]) => circle(x, y, 4.4, C.green, '#fff', 1)).join('');
const erLarge = () => { let s = ground(C.pinkWash); [0, 1, 2, 3, 4].forEach(i => { const y = 10 + i * 19, d = i % 2 ? 5 : -5; const top = `M-4 ${y}C24 ${y + d} 70 ${y - d} 104 ${y}`; s += path(`${top}V${y + 9}C70 ${y + 9 - d} 24 ${y + 9 + d} -4 ${y + 9}Z`, C.violetWash, C.violetMid, 1.6); for (let x = 5; x < 100; x += 9.5) { const t = (x + 4) / 108, b = y + d * 3 * t * (1 - t) ** 2 - d * 3 * t * t * (1 - t); s += circle(x, b - 1.8, 1.8, C.violet) + circle(x + 4, b + 10.8, 1.8, C.violet); } }); return s; };
const golgiLarge = () => ground('#fff') + [0, 1, 2, 3, 4].map(i => { const w = 38 - Math.abs(i - 1.6) * 3.4, y = 28 + i * 10; return path(`M${50 - w} ${y - 7}Q50 ${y + 11} ${50 + w} ${y - 7}q4 3 0 6.6Q50 ${y + 18} ${50 - w} ${y - 0.4}q-4-3.6 0-6.6Z`, [C.pinkWash, C.pinkPale, '#efa0c2', '#e985af', C.pink][i], C.pinkDark, 1.6); }).join('') + [[20, 88, 5], [38, 90, 4], [66, 91, 5], [84, 84, 4], [9, 40, 4], [92, 42, 4.6], [30, 10, 4], [66, 9, 3.4]].map(([x, y, r]) => circle(x, y, r, C.pinkWash, C.pinkDark, 1.5)).join('');
const lysosomeLarge = rnd => ground(C.pinkWash) + path(blob(50, 50, 34, 33, rnd, 0.04, 11), '#fff', C.pinkDark, 2.4) + path(blob(50, 50, 31, 30, rnd, 0.04, 11), C.pinkPale) + Array.from({ length: 34 }, () => { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 26; return circle(50 + r * Math.cos(a), 50 + r * Math.sin(a), 1.4 + rnd() * 1.6, rnd() > 0.35 ? C.red : C.violetMid); }).join('') + path(blob(42, 56, 10, 6, rnd, 0.2), C.violetPale, C.violetMid, 1.2) + [[12, 16, 6], [90, 22, 7], [88, 86, 6], [10, 86, 5]].map(([x, y, r]) => circle(x, y, r, '#fff', C.pinkDark, 1.4)).join('');
const membraneLarge = () => { let s = ground('#fff'); const lipid = (x, y, up) => path(`M${x - 1.4} ${y}q-1.6 ${up * 6} 0 ${up * 13}M${x + 1.4} ${y}q1.6 ${up * 6} 0 ${up * 13}`, 'none', C.pink, 1.2) + circle(x, y, 3.2, C.pinkDark); for (let i = 0; i < 16; i++) { const x = 3 + i * 6.7, y = 33 + 3 * Math.sin(i * 0.5); if (i > 5 && i < 9) continue; s += lipid(x, y, 1) + lipid(x, y + 32, -1); } return s + path('M41 24C49 18 57 22 60 28C57 38 64 46 58 54C62 62 60 74 52 77C44 79 38 72 41 64C44 56 38 48 42 40C38 34 38 28 41 24Z', C.greenPale, C.green, 2) + [[20, 12], [30, 18], [74, 14], [86, 10], [50, 9], [24, 88]].map(([x, y]) => circle(x, y, 2.6, C.violetMid)).join(''); };

const SPECIMENS = {
  '/cells/3d/': animalCell, '/cells/': cheekCells, '/cells/label-the-cell/': labelled,
  '/punnett-square-calculator/': punnett, '/dna-transcription-translation/': helix, '/codon-chart/': codonWheel,
  '/population-growth-calculator/': colony, '/hardy-weinberg-calculator/': gene,
  '/tools/enzyme-kinetics/': enzyme, '/tools/cell-size/': cubes, '/tools/magnification-calculator/': graticule,
  '/tools/water-potential/': plasmolysis, '/tools/bacterial-growth/': bacilli, '/tools/energy-pyramid/': pyramid,
  '/tools/predator-prey/': waves, '/tools/dilution-calculator/': dilution, '/tools/chi-square-test/': maize,
  nucleus: nucleusLarge, mitochondrion: mitoLarge, chloroplast: chloroplastLarge, ribosome: ribosomeLarge,
  'mitosis-and-meiosis': metaphase, 'natural-selection': selection,
  'endoplasmic-reticulum': erLarge, 'golgi-apparatus': golgiLarge, lysosome: lysosomeLarge, 'cell-membrane': membraneLarge,
};
/** The specimen beside a concept note: its own, or the one for the tool or organelle it teaches. */
const NOTE_SPECIMENS = { 'dna-structure': '/dna-transcription-translation/', 'transcription-and-translation': 'ribosome', photosynthesis: 'chloroplast', 'cellular-respiration': 'mitochondrion' };
export const noteSpecimen = note => specimen(note.slug in SPECIMENS ? note.slug : NOTE_SPECIMENS[note.slug] ?? note.href);
/** Specimen for a tool route, an organelle slug or a note's own drawing, as the inside of a 100 × 100 SVG. */
export const specimen = key => (SPECIMENS[key] ? SPECIMENS[key](random([...key].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) | 0)) : '');
export const hasSpecimen = key => key in SPECIMENS;
