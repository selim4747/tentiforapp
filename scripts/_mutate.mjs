import { chromium } from 'playwright';
const base = process.argv[2];
const route = process.argv[3] || '/';
const width = Number(process.argv[4] || 1350);
const throttle = process.argv[5] === 'throttle';
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width, height: width < 800 ? 844 : 940 },
  isMobile: width < 800,
  hasTouch: width < 800,
  deviceScaleFactor: width < 800 ? 2 : 1,
});
const page = await context.newPage();
if (throttle) {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.emulateNetworkConditions', { offline: false, downloadThroughput: 1.6*1024*1024/8, uploadThroughput: 750*1024/8, latency: 150 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
}
await page.addInitScript(() => {
  window.__log = [];
  const note = (msg) => window.__log.push({ t: Math.round(performance.now()), msg });
  const watch = () => {
    const hero = document.querySelector('.ana-tomye');
    const oyun = document.querySelector('#oyunlar');
    const evs = document.querySelector('#evrenSayfa');
    const obs = new MutationObserver((records) => {
      for (const r of records) {
        const t = r.target;
        const name = (t.nodeName || '') + (t.id ? '#' + t.id : '') + (t.className && typeof t.className === 'string' ? '.' + String(t.className).trim().split(/\s+/)[0] : '');
        if (r.type === 'childList' && (r.addedNodes.length || r.removedNodes.length)) {
          const added = [...r.addedNodes].slice(0, 3).map((n) => n.nodeName + (n.id ? '#' + n.id : '') + (n.className && typeof n.className === 'string' ? '.' + String(n.className).trim().split(/\s+/)[0] : '')).join(',');
          note('child ' + name + ' +' + r.addedNodes.length + ' -' + r.removedNodes.length + ' ' + added);
        } else if (r.type === 'attributes') {
          note('attr ' + name + ' ' + r.attributeName + '=' + String(t.getAttribute(r.attributeName)).slice(0, 40));
        } else if (r.type === 'characterData') {
          note('text ' + name + ' ' + String(t.textContent).slice(0, 40));
        }
      }
    });
    obs.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true, attributeFilter: ['class', 'hidden', 'style', 'data-rota'] });
  };
  if (document.documentElement) watch();
  else document.addEventListener('readystatechange', watch, { once: true });
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (!e.hadRecentInput && e.value >= 0.02) note('SHIFT ' + e.value.toFixed(3) + ' ' + (e.sources || []).slice(0, 3).map((s) => s.node && (s.node.nodeName + (s.node.id ? '#' + s.node.id : '') + (s.node.className ? '.' + String(s.node.className).trim().split(/\s+/)[0] : ''))).join(','));
    }
  }).observe({ type: 'layout-shift', buffered: true });
});
await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(throttle ? 22000 : 2500);
const log = await page.evaluate(() => window.__log);
// keep shift lines and nearby mutations
const shifts = log.filter((x) => x.msg.startsWith('SHIFT'));
console.log('SHIFTS', JSON.stringify(shifts));
for (const s of shifts) {
  const near = log.filter((x) => Math.abs(x.t - s.t) < 80 && !x.msg.startsWith('SHIFT')).slice(0, 12);
  console.log('--- around', s.t, s.msg);
  for (const n of near) console.log(n.t, n.msg);
}
await browser.close();
