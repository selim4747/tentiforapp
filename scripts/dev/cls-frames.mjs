import { chromium } from 'playwright';
const base = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1350, height: 940 } });
await page.addInitScript(() => {
  window.__frames = [];
  const take = () => {
    const hero = document.querySelector('.hero');
    const eylem = document.querySelector('.hero-eylem');
    const nav = document.querySelector('#gezinme');
    const h1 = document.querySelector('.hero-baslik');
    if (!hero) return;
    const hr = hero.getBoundingClientRect();
    window.__frames.push({
      t: Math.round(performance.now()),
      heroY: Math.round(hr.y),
      heroH: Math.round(hr.height),
      eylemH: eylem ? Math.round(eylem.getBoundingClientRect().height) : null,
      eylemY: eylem ? Math.round(eylem.getBoundingClientRect().y) : null,
      navH: nav ? Math.round(nav.getBoundingClientRect().height) : null,
      navKids: nav ? nav.children.length : null,
      h1w: h1 ? Math.round(h1.getBoundingClientRect().width) : null,
      fonts: document.fonts ? document.fonts.status : null,
      css: document.documentElement.classList.contains('css-tam'),
    });
  };
  const loop = () => { take(); if (performance.now() < 2500) requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
});
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
const frames = await page.evaluate(() => window.__frames);
// print only frames where something changed
let prev = '';
for (const f of frames) {
  const key = JSON.stringify({ ...f, t: 0 });
  if (key !== prev) { console.log(JSON.stringify(f)); prev = key; }
}
await browser.close();
