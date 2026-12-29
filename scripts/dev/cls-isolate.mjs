import { chromium } from 'playwright';
const mode = process.argv[2]; // none | nojs | nofont | nocsslate
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1350, height: 940 } });
if (mode === 'nojs') await page.route('**/*.js', (r) => r.abort());
if (mode === 'nofont') await page.route('**/*.woff2', (r) => r.abort());
await page.addInitScript(() => {
  window.__cls = 0;
  window.__shifts = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (e.hadRecentInput) continue;
      window.__cls += e.value;
      if (e.value > 0.01) window.__shifts.push({ t: Math.round(e.startTime), v: +e.value.toFixed(4), src: (e.sources||[]).slice(0,2).map(s => s.node && (s.node.nodeName + (s.node.className?'.'+String(s.node.className).split(' ')[0]:''))) });
    }
  }).observe({ type: 'layout-shift', buffered: true });
});
await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
const data = await page.evaluate(() => ({ cls: +window.__cls.toFixed(4), shifts: window.__shifts, heroH: Math.round(document.querySelector('.hero')?.getBoundingClientRect().height || 0), eylem: getComputedStyle(document.querySelector('.hero-eylem')).flexDirection, css: document.documentElement.classList.contains('css-tam') }));
console.log(mode, JSON.stringify(data));
await browser.close();
