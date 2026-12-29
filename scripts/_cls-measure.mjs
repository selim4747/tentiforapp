import { chromium } from 'playwright';

const base = process.argv[2];
const route = process.argv[3] || '/';
const width = Number(process.argv[4] || 1440);
const height = width < 800 ? 780 : 900;
const mobile = width < 800;
const throttle = process.argv[5] === 'throttle';

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width, height },
  isMobile: mobile,
  hasTouch: mobile,
  deviceScaleFactor: mobile ? 2 : 1,
});
const page = await context.newPage();
if (throttle) {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8, latency: 150,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
}
await page.addInitScript(() => {
  window.__shifts = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (e.hadRecentInput) continue;
      window.__shifts.push({
        t: Math.round(e.startTime),
        v: e.value,
        sources: (e.sources || []).map((s) => {
          const n = s.node;
          if (!n) return '?';
          const id = n.id ? '#' + n.id : '';
          const cls = n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\s+/).slice(0, 3).join('.') : '';
          return (n.nodeName || '') + id + cls;
        }),
      });
    }
  }).observe({ type: 'layout-shift', buffered: true });
});
const t0 = Date.now();
await page.goto(base + route, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(throttle ? 4000 : 2000);
const data = await page.evaluate(() => {
  const shifts = window.__shifts || [];
  const cls = shifts.reduce((a, s) => a + s.v, 0);
  const hero = document.querySelector('.hero');
  const fonts = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family + ' ' + f.weight);
  return {
    cls,
    shifts: shifts.filter((s) => s.v > 0.001).sort((a, b) => b.v - a.v).slice(0, 8),
    heroH: hero ? Math.round(hero.getBoundingClientRect().height) : null,
    fontsReady: document.fonts.status,
    fonts: [...new Set(fonts)].slice(0, 12),
  };
});
console.log(JSON.stringify({ base, route, width, throttle, ms: Date.now() - t0, ...data }, null, 2));
await browser.close();
