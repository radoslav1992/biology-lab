// Shared formatting, validation, and palette helpers used by calculators, diagrams, and pages.
export const fmt = (n, digits = 3) => Math.abs(n) < 1e-10 ? '0' : Number(n.toFixed(digits)).toLocaleString('en-US', { maximumFractionDigits: digits });
export const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
export const pct = (fraction, digits = 1) => fmt(fraction * 100, digits) + '%';
export const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const positive = (values, max = 1e9) => { if (values.some(n => !Number.isFinite(n) || n <= 0 || n > max)) throw new Error(`Enter positive, finite values no greater than ${max.toLocaleString('en-US')}.`); };
export const nonNegative = (values, max = 1e9) => { if (values.some(n => !Number.isFinite(n) || n < 0 || n > max)) throw new Error(`Enter values from 0 to ${max.toLocaleString('en-US')}.`); };
export const wholeNumbers = values => { if (values.some(n => !Number.isInteger(n))) throw new Error('Use whole numbers for counts.'); };
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
/** Reduce a list of counts to a simplified ratio string, e.g. [9,3,3,1] -> "9 : 3 : 3 : 1". */
export const ratio = counts => { const g = counts.reduce((acc, n) => gcd(acc, n), 0) || 1; return counts.map(n => n / g).join(' : '); };
// Diagram colors shared by every SVG. They are the stains of the site's artwork and each keeps one meaning where the
// subject allows it: violet (hematoxylin) for nuclei and DNA and for the main series of a chart, pink (eosin) for
// cytoplasm and protein, green (fast green) for plants and energy, red (safranin) for alerts, limits and recessives.
export const palette = {
  ink: '#1f1f1f', muted: '#595560', line: '#d3cae2', grid: '#e9e4f1', white: '#ffffff',
  violet: '#5b3fa3', violetDark: '#34206b', violetPale: '#b9abdd', violetWash: '#ede8f7',
  pink: '#e0568f', pinkDark: '#a92f63', pinkWash: '#fbe1ee',
  green: '#0b7f78', greenDark: '#086059', greenPale: '#9fd3cd', greenWash: '#dcefed',
  red: '#c21f3a', redDark: '#a3142d', redWash: '#fbe3e6',
  water: '#2a639c', waterPale: '#e2edf8',
};
