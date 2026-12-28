// Renders public/og-image.png (1200×630), the picture shown when a page is shared: `npm run og-image`.
// It is the home page in miniature: the stained stem section on a clear slide, set in the site's own fonts.
// Playwright is not a project dependency; see scripts/playwright.mjs. Run `npm run stem-section` first if the artwork changed.
import fs from 'node:fs';
import sharp from 'sharp'; // comes with Astro
import { chromium } from './playwright.mjs';

const file = name => fs.readFileSync(new URL(`../public/${name}`, import.meta.url)).toString('base64');
const font = weight => `@font-face{font-family:"Alegreya Sans";font-weight:${weight};src:url(data:font/woff2;base64,${file(`fonts/alegreya-sans-latin-${weight}-normal.woff2`)}) format("woff2")}`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  ${font(500)}${font(700)}${font(800)}
  *{box-sizing:border-box;margin:0}
  body{position:relative;width:1200px;height:630px;overflow:hidden;background:#fff;color:#1f1f1f;font-family:"Alegreya Sans",sans-serif}
  .section{position:absolute;left:600px;top:-248px;width:1126px;height:1126px}
  .label{position:absolute;inset:0 auto 0 0;width:22px;background:#34206b}
  .brand{position:absolute;left:72px;top:58px;display:flex;align-items:center;gap:16px;color:#34206b;font-size:36px;font-weight:800}
  h1{position:absolute;left:72px;top:168px;width:540px;color:#34206b;font-size:82px;font-weight:800;line-height:.98;letter-spacing:-.015em}
  p{position:absolute;left:72px;top:438px;width:470px;font-size:29px;font-weight:500;line-height:1.25;font-variant-numeric:lining-nums}
  .host{position:absolute;left:72px;bottom:52px;color:#34206b;font-size:27px;font-weight:700}
</style></head><body>
<img class="section" src="data:image/webp;base64,${file('img/stem-section-1350.webp')}" alt="">
<div class="label"></div>
<div class="brand"><img src="data:image/svg+xml;base64,${file('favicon.svg')}" width="58" height="58" alt="">Biology Lab</div>
<h1>Free biology<br>virtual labs<br>and calculators</h1>
<p>3D cell, Punnett squares, DNA to protein. No account needed.</p>
<div class="host">thebiologylab.org</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const shot = await page.screenshot();
// 256 colors is plenty for stains on white and keeps the file small enough for every chat app to preview.
await sharp(shot).png({ palette: true, quality: 90, effort: 10 }).toFile(new URL('../public/og-image.png', import.meta.url).pathname);
await browser.close();
console.log('Wrote public/og-image.png (1200×630).');
