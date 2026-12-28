import { chromium, devices } from 'playwright';
import fs from 'fs';

const BASE_URL = 'https://tentifor.com';
const OUT_DIR = './audit_output';
fs.mkdirSync(`${OUT_DIR}/screenshots`, { recursive: true });

const ROUTES = [
  { name: 'home', path: '/' },
  { name: 'fan_hub', path: '/#/fan' },
  { name: 'kesfet', path: '/#/arsiv' },
  { name: 'dunya', path: '/#/dunya' },
  { name: 'oyna', path: '/#/oyunlar' },
  { name: 'atolye', path: '/#/atolye' }
];

const VIEWPORTS = [
  { label: 'desktop', options: { viewport: { width: 1280, height: 800 } } },
  { label: 'mobile', options: { ...devices['Pixel 5'] } }
];

const report = {
  timestamp: new Date().toISOString(),
  liveDataChecks: [],
  pages: [],
  failedRequests: [],
  consoleErrors: []
};

const browser = await chromium.launch();

try {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext(vp.options);
    await context.addInitScript(() => {
      try { localStorage.setItem('tentiforapp_tur', 'bitti'); } catch {}
    });
    const page = await context.newPage();

    page.on('console', msg => {
      if (msg.type() === 'error') {
        report.consoleErrors.push({ viewport: vp.label, url: page.url(), text: msg.text() });
      }
    });

    page.on('response', async res => {
      const url = res.url();
      if (res.status() >= 400) {
        report.failedRequests.push({
          viewport: vp.label,
          pageUrl: page.url(),
          resourceUrl: url,
          status: res.status()
        });
      }
      if (url.includes('veri.json') || url.includes('veri.en.json')) {
        try {
          const txt = await res.text();
          report.liveDataChecks.push({
            viewport: vp.label,
            url,
            status: res.status(),
            byteLength: txt.length
          });
        } catch {}
      }
    });

    for (const route of ROUTES) {
      const target = `${BASE_URL}${route.path}`;
      try {
        await page.goto(target, { waitUntil: 'networkidle', timeout: 25000 });
        await page.waitForTimeout(1500);

        if (route.name === 'fan_hub') {
          const createBtn = page.locator('text=Yeni Evren Kur').first();
          if (await createBtn.isVisible()) {
            await createBtn.click();
            await page.waitForTimeout(800);
          }
        }

        const hasOverflow = await page.evaluate(() =>
          document.documentElement.scrollWidth > document.documentElement.clientWidth
        );

        const metaSnapshot = await page.evaluate(() => ({
          title: document.title,
          textSample: document.body.innerText.slice(0, 1200)
        }));

        const shotPath = `screenshots/${vp.label}_${route.name}.png`;
        await page.screenshot({ path: `${OUT_DIR}/${shotPath}`, fullPage: true });

        report.pages.push({
          viewport: vp.label,
          route: route.name,
          url: page.url(),
          title: metaSnapshot.title,
          hasOverflow,
          screenshot: shotPath,
          visibleTextSample: metaSnapshot.textSample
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
console.log('Canlı tarama tamamlandı.');
