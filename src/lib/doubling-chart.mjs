// The quick doubling calculator's picture: one column for now and one per doubling, each twice as tall as the one before,
// with the population at time t marked in red when t falls between two doublings.
import { palette, fmt } from './format.mjs';
import { line, rect, text } from './svg.mjs';
const short = v => (v >= 1e15 ? v.toExponential(2).replace('e+', ' × 10^') : v >= 1e12 ? `${fmt(v / 1e12, 2)} trillion` : v >= 1e9 ? `${fmt(v / 1e9, 2)} billion` : v >= 1e6 ? `${fmt(v / 1e6, 2)} million` : fmt(v, v < 100 ? 1 : 0));

/** @param {number} n0 population now @param {number} td doubling time @param {number} t time from now @param {boolean} [narrow] draw for a 400-unit phone box instead of 720 */
export function doublingChart(n0, td, t, narrow = false) {
  const doublings = t / td, whole = Math.floor(doublings + 1e-9), partial = doublings - whole > 1e-9;
  // Up to seven columns (five on a phone): with more doublings than that, the last ones show the shape and the axis labels say which they are.
  const width = narrow ? 384 : 660, left = narrow ? 8 : 30;
  const first = Math.max(0, whole - (narrow ? 4 : 6) + (partial ? 1 : 0));
  const bars = Array.from({ length: whole - first + 1 }, (_, i) => ({ k: first + i, at: (first + i) * td, last: !partial && first + i === whole }));
  if (partial) bars.push({ k: doublings, at: t, last: true, between: true });
  const top = bars[bars.length - 1].k, base = 246, H = 190, slot = width / bars.length, w = Math.min(92, slot * 0.72);
  let s = line(left, base, left + width, base, { color: palette.ink, width: 1.5 });
  bars.forEach((b, i) => {
    const h = Math.max(3, 2 ** (b.k - top) * H), x = left + slot * (i + 0.5);
    s += rect(x - w / 2, base - h, w, h, { fill: b.last ? palette.violet : palette.violetPale, stroke: 'none', width: 0 });
    s += text(x, base - h - 9, short(n0 * 2 ** b.k), { size: narrow || bars.length > 5 ? 13 : 15, weight: 700, color: b.last ? palette.violetDark : palette.ink });
    s += text(x, base + 20, b.at === 0 ? 'Now' : `t = ${fmt(b.at, 2)}`, { size: 12.5, color: palette.ink });
    s += text(x, base + 38, b.k === 0 ? '' : b.between ? narrow ? 'partial' : 'part of a doubling' : `${b.k} doubling${b.k === 1 ? '' : 's'}`, { size: 12 });
  });
  return s;
}
