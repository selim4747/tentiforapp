import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto('http://127.0.0.1:3000/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const metrics = await page.evaluate(async () => {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const sample = 'Kurgu evrenlerini keşfet, oku, oyna ve kur. TentiFor E24';
  function measure(font) {
    ctx.font = font;
    const m = ctx.measureText(sample);
    return {
      width: +m.width.toFixed(2),
      ascent: +(m.actualBoundingBoxAscent || m.fontBoundingBoxAscent).toFixed(2),
      descent: +(m.actualBoundingBoxDescent || m.fontBoundingBoxDescent).toFixed(2),
      fontAscent: +m.fontBoundingBoxAscent.toFixed(2),
      fontDescent: +m.fontBoundingBoxDescent.toFixed(2),
    };
  }
  return {
    bodoni: measure('54px "Bodoni Moda"'),
    georgia: measure('54px Georgia'),
    times: measure('54px "Times New Roman"'),
    karla: measure('16.5px Karla'),
    system: measure('16.5px system-ui'),
    arial: measure('16.5px Arial'),
    dm: measure('11px "DM Mono"'),
    mono: measure('11px ui-monospace'),
  };
});
console.log(JSON.stringify(metrics, null, 2));
await browser.close();
