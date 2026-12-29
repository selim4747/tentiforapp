import { chromium } from 'playwright';
const base = process.argv[2];
const browser = await chromium.launch();
for (const width of [320, 360, 390, 768]) {
  const page = await browser.newPage({ viewport: { width, height: width === 768 ? 1024 : 780 }, isMobile: width < 768, hasTouch: true });
  await page.goto(base + '/evren/e24/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 900));
  await page.waitForTimeout(400);
  const result = await page.evaluate(() => {
    const bar = document.querySelector('#tfBasparmakBar');
    if (!bar) return { missing: true, scrollY: window.scrollY };
    const br = bar.getBoundingClientRect();
    const hits = [];
    const nodes = [...document.querySelectorAll('main a, main button, main p, main h1, main h2, .ana-evren, .kart, .kutu-y, article')];
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const overlap = !(r.right < br.left || r.left > br.right || r.bottom < br.top || r.top > br.bottom);
      if (overlap) hits.push({ tag: el.tagName, cls: String(el.className).slice(0, 40), text: (el.textContent || '').trim().slice(0, 40) });
      if (hits.length >= 6) break;
    }
    const nav = document.querySelector('.alt-menu');
    const nr = nav && getComputedStyle(nav).display !== 'none' ? nav.getBoundingClientRect() : null;
    const navOverlap = nr ? !(br.right < nr.left || br.left > nr.right || br.bottom < nr.top || br.top > nr.bottom) : false;
    const fabs = [...document.querySelectorAll('.tf-okuma-dugme, #tfDockTetik, .tf-hizli-dock, .yukari-btn')].map((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || r.width < 2) return null;
      const overlap = !(r.right < br.left || r.left > br.right || r.bottom < br.top || r.top > br.bottom);
      return { cls: el.className || el.id, overlap, top: Math.round(r.top) };
    }).filter(Boolean);
    return {
      bar: { top: Math.round(br.top), bottom: Math.round(br.bottom), left: Math.round(br.left), right: Math.round(br.right), h: Math.round(br.height) },
      hits,
      navOverlap,
      fabs,
      scrollY: window.scrollY,
    };
  });
  console.log(width, JSON.stringify(result));
  await page.close();
}
await browser.close();
