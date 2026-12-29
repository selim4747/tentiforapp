import { chromium } from 'playwright';
const base = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1350, height: 940 } });
await page.addInitScript(() => {
  window.__detail = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (e.hadRecentInput || e.value < 0.01) continue;
      window.__detail.push({
        t: Math.round(e.startTime),
        v: e.value,
        sources: (e.sources || []).map((s) => ({
          node: s.node ? (s.node.nodeName + (s.node.id ? '#' + s.node.id : '') + (s.node.className ? '.' + String(s.node.className).trim().split(/\s+/)[0] : '')) : null,
          prev: s.previousRect ? [s.previousRect.x, s.previousRect.y, s.previousRect.width, s.previousRect.height] : null,
          cur: s.currentRect ? [s.currentRect.x, s.currentRect.y, s.currentRect.width, s.currentRect.height] : null,
        })),
      });
    }
  }).observe({ type: 'layout-shift', buffered: true });
});
await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(800);
const early = await page.evaluate(() => {
  const pick = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return { y: Math.round(r.y), h: Math.round(r.height), w: Math.round(r.width), display: cs.display, vis: cs.visibility, font: cs.fontFamily, size: cs.fontSize };
  };
  return {
    cssTam: document.documentElement.classList.contains('css-tam'),
    styleRel: document.querySelector('#anaCss')?.rel,
    hero: pick('.hero'),
    h1: pick('.hero-baslik'),
    kart: pick('.ana-tomye'),
    evrenler: pick('#anaEvrenler'),
    header: pick('header.ust'),
    nav: pick('#gezinme'),
  };
});
await page.waitForTimeout(1500);
const detail = await page.evaluate(() => window.__detail);
console.log(JSON.stringify({ early, detail }, null, 2));
await browser.close();
