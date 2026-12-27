import { chromium, devices } from 'playwright';
import fs from 'fs';

const BASE_URL = 'https://tentifor.com';
const OUT_DIR = './audit_output';
fs.mkdirSync(`${OUT_DIR}/screenshots`, { recursive: true });

const ROUTES = [
  { name: 'home', path: '/' },
  { name: 'fan_hub', path: '/#/fan' },
  { name: 'kesfet', path: '/#/kesfet' },
  { name: 'dunya', path: '/#/dunya' },
  { name: 'oyna', path: '/#/oyna' },
  { name: 'atolye', path: '/#/atolye' }
];

const VIEWPORTS = [
  { label: 'desktop', options: { viewport: { width: 1280, height: 800 } } },
  { label: 'mobile', options: { ...devices['Pixel 5'] } } // Redmi Note 12 benzeri mobil oran
];

const report = {
  timestamp: new Date().toISOString(),
  pages: [],
  failedRequests: [],
  consoleErrors: []
};

const browser = await chromium.launch();

try {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext(vp.options);
    const page = await context.newPage();

    page.on('console', msg => {
      if (msg.type() === 'error') {
        report.consoleErrors.push({ viewport: vp.label, url: page.url(), text: msg.text() });
      }
    });

    page.on('response', res => {
      if (res.status() >= 400) {
        report.failedRequests.push({
          viewport: vp.label,
          pageUrl: page.url(),
          resourceUrl: res.url(),
          status: res.status()
        });
      }
    });

    for (const route of ROUTES) {
      const target = `${BASE_URL}${route.path}`;
      try {
        await page.goto(target, { waitUntil: 'networkidle', timeout: 25000 });
        await page.waitForTimeout(1500);

        if (route.name === 'fan_hub') {
          const beforeShot = `screenshots/${vp.label}_${route.name}_before.png`;
          await page.screenshot({ path: `${OUT_DIR}/${beforeShot}`, fullPage: true });
          const createBtn = page.locator('text=Yeni Evren Kur').first();
          if (await createBtn.isVisible()) {
            await createBtn.click();
            await page.waitForTimeout(800);
          }
        }

        const hasOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth;
        });

        const bodyText = await page.evaluate(() => document.body.innerText.slice(0, 1200));
        const shotPath = `screenshots/${vp.label}_${route.name}.png`;
        await page.screenshot({ path: `${OUT_DIR}/${shotPath}`, fullPage: true });

        report.pages.push({
          viewport: vp.label,
          route: route.name,
          url: page.url(),
          hasOverflow,
          screenshot: shotPath,
          visibleTextSample: bodyText
        });
      } catch (err) {
        report.pages.push({
          viewport: vp.label,
          route: route.name,
          url: target,
          error: err.message
        });
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
}

fs.writeFileSync(`${OUT_DIR}/audit_data.json`, JSON.stringify(report, null, 2));
console.log('Tarama tamamlandi. Cikti:', OUT_DIR);
