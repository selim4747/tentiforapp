import { chromium } from 'playwright';
const route = process.argv[2];
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send('Network.emulateNetworkConditions', { offline: false, downloadThroughput: 1.6*1024*1024/8, uploadThroughput: 750*1024/8, latency: 150 });
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await page.addInitScript(() => {
  window.__g = [];
  const snap = () => {
    const hero = document.querySelector('.hero');
    const oyun = document.querySelector('#oyunlar');
    const evs = document.querySelector('#evrenSayfa');
    const main = document.querySelector('main');
    const hs = hero ? getComputedStyle(hero) : null;
    window.__g.push({
      t: Math.round(performance.now()),
      ready: document.documentElement.classList.contains('veri-hazir'),
      css: document.documentElement.classList.contains('css-tam'),
      heroDisp: hs ? hs.display : null,
      heroH: hero ? Math.round(hero.getBoundingClientRect().height) : null,
      oyunH: oyun ? Math.round(oyun.getBoundingClientRect().height) : null,
      oyunDisp: oyun ? getComputedStyle(oyun).display : null,
      evsH: evs ? Math.round(evs.getBoundingClientRect().height) : null,
      evsDisp: evs ? getComputedStyle(evs).display : null,
      mainH: main ? Math.round(main.getBoundingClientRect().height) : null,
      h1: document.querySelectorAll('h1').length,
    });
  };
  const loop = () => { snap(); if (performance.now() < 22000) requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
});
await page.goto('http://127.0.0.1:3000' + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(22000);
const g = await page.evaluate(() => window.__g);
let prev = '';
for (const row of g) {
  const key = JSON.stringify({ ...row, t: 0 });
  if (key !== prev) { console.log(JSON.stringify(row)); prev = key; }
}
await browser.close();
