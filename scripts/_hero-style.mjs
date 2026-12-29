import { chromium } from 'playwright';
const base = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1350, height: 940 } });
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const info = await page.evaluate(() => {
  const eylem = document.querySelector('.hero-eylem');
  const kids = [...eylem.children].map((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      tag: el.tagName, cls: el.className, text: el.textContent.trim(),
      w: Math.round(r.width), h: Math.round(r.height), y: Math.round(r.y),
      display: cs.display, width: cs.width, font: cs.fontFamily, size: cs.fontSize,
      pad: cs.padding, minH: cs.minHeight, whiteSpace: cs.whiteSpace,
    };
  });
  const cs = getComputedStyle(eylem);
  return {
    eylem: { display: cs.display, wrap: cs.flexWrap, dir: cs.flexDirection, w: Math.round(eylem.getBoundingClientRect().width), h: Math.round(eylem.getBoundingClientRect().height) },
    kartW: Math.round(document.querySelector('.ana-tomye').getBoundingClientRect().width),
    kids,
  };
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
