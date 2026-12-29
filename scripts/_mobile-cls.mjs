import { chromium } from 'playwright';
const base = process.argv[2];
const route = process.argv[3];
const mode = process.argv[4] || 'long'; // long | short
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
});
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send('Network.emulateNetworkConditions', {
  offline: false,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
  latency: 150,
});
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await page.addInitScript(() => {
  window.__shifts = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (e.hadRecentInput) continue;
      window.__shifts.push({
        t: Math.round(e.startTime),
        v: +e.value.toFixed(4),
        sources: (e.sources || []).slice(0, 4).map((s) => {
          const n = s.node;
          if (!n) return '?';
          return (n.nodeName || '') + (n.id ? '#' + n.id : '') + (n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\s+/)[0] : '');
        }),
      });
    }
  }).observe({ type: 'layout-shift', buffered: true });
});
await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
if (mode === 'short') {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(500);
} else {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(4000);
}
const data = await page.evaluate(() => {
  const shifts = window.__shifts || [];
  return {
    cls: +shifts.reduce((a, s) => a + s.v, 0).toFixed(4),
    ready: document.documentElement.classList.contains('veri-hazir'),
    shifts: shifts.filter((s) => s.v >= 0.01).sort((a, b) => b.v - a.v).slice(0, 8),
  };
});
console.log(JSON.stringify({ route, mode, ...data }));
await browser.close();
