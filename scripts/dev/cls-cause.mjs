import { chromium } from 'playwright';
const base = process.argv[2];
const blockFonts = process.argv[3] === 'block';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1350, height: 940 } });
if (blockFonts) {
  await page.route('**/*.woff2', (route) => route.abort());
}
await page.addInitScript(() => {
  window.__marks = [];
  const snap = (label) => {
    const hero = document.querySelector('.hero');
    const h1 = document.querySelector('.hero-baslik');
    const metin = document.querySelector('.hero-metin');
    const kart = document.querySelector('.ana-tomye');
    window.__marks.push({
      label,
      t: Math.round(performance.now()),
      hero: hero ? Math.round(hero.getBoundingClientRect().height) : null,
      h1: h1 ? Math.round(h1.getBoundingClientRect().height) : null,
      h1w: h1 ? Math.round(h1.getBoundingClientRect().width) : null,
      metin: metin ? Math.round(metin.getBoundingClientRect().height) : null,
      kart: kart ? Math.round(kart.getBoundingClientRect().height) : null,
      font: h1 ? getComputedStyle(h1).fontFamily : null,
      bodyFont: getComputedStyle(document.body).fontFamily,
    });
  };
  document.addEventListener('DOMContentLoaded', () => snap('dcl'));
  window.addEventListener('load', () => snap('load'));
  if (document.fonts) document.fonts.ready.then(() => snap('fonts'));
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (!e.hadRecentInput && e.value > 0.01) snap('shift-' + e.value.toFixed(3));
    }
  }).observe({ type: 'layout-shift', buffered: true });
});
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
const marks = await page.evaluate(() => window.__marks);
const fonts = await page.evaluate(() => [...document.fonts].map((f) => f.family + ':' + f.status + ':' + f.unicodeRange).slice(0, 20));
console.log(JSON.stringify({ blockFonts, marks, fonts }, null, 2));
await browser.close();
