import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1350, height: 940 } });
// delay full stylesheet so first paint uses critical CSS only
await page.route('**/css/style.css*', async (route) => {
  await new Promise((r) => setTimeout(r, 1500));
  await route.continue();
});
await page.addInitScript(() => {
  window.__marks = [];
  const snap = (label) => {
    const eylem = document.querySelector('.hero-eylem');
    const hero = document.querySelector('.hero');
    if (!eylem || !hero) return;
    window.__marks.push({
      label,
      t: Math.round(performance.now()),
      dir: getComputedStyle(eylem).flexDirection,
      eylemH: Math.round(eylem.getBoundingClientRect().height),
      heroH: Math.round(hero.getBoundingClientRect().height),
      heroY: Math.round(hero.getBoundingClientRect().y),
      css: document.documentElement.classList.contains('css-tam'),
      rel: document.querySelector('#anaCss')?.rel,
    });
  };
  const loop = () => { snap('f'); if (performance.now() < 2500) requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) if (!e.hadRecentInput && e.value > 0.02) snap('shift-' + e.value.toFixed(3));
  }).observe({ type: 'layout-shift', buffered: true });
});
await page.goto('http://127.0.0.1:3000/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2800);
const marks = await page.evaluate(() => window.__marks);
let prev = '';
for (const m of marks) {
  const key = JSON.stringify({ ...m, t: 0, label: '' });
  if (key !== prev || String(m.label).startsWith('shift')) { console.log(JSON.stringify(m)); prev = key; }
}
await browser.close();
