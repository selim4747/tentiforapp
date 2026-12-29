import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1350, height: 940 } });
await page.goto('https://tentifor.com/', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
const info = await page.evaluate(() => {
  const eylem = document.querySelector('.hero-eylem');
  const sheets = [...document.styleSheets].map((s) => s.href).filter(Boolean);
  return {
    cssTam: document.documentElement.classList.contains('css-tam'),
    rel: document.querySelector('#anaCss')?.rel,
    sheets: sheets.filter((h) => h.includes('style.css') || h.includes('v65')),
    dir: getComputedStyle(eylem).flexDirection,
    h: Math.round(eylem.getBoundingClientRect().height),
    heroH: Math.round(document.querySelector('.hero').getBoundingClientRect().height),
    sw: !!navigator.serviceWorker?.controller,
  };
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
