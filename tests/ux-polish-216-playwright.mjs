import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
assert.ok(fs.existsSync(path.join(dist, 'index.html')), 'run npm run build before the UX polish browser test');

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

const server = http.createServer((request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
  catch { response.writeHead(400).end('Bad request'); return; }
  let file = path.resolve(dist, `.${pathname}`);
  if (!file.startsWith(`${dist}${path.sep}`) && file !== dist) { response.writeHead(403).end('Forbidden'); return; }
  try {
    if (pathname.endsWith('/')) file = path.join(file, 'index.html');
    else if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) throw new Error('missing');
    response.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
    fs.createReadStream(path.join(dist, '404.html')).pipe(response);
  }
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

async function waitReady(page) {
  await page.waitForFunction(() => document.documentElement.classList.contains('veri-hazir') || window.__tf4AppBootState === 'ready', null, { timeout: 20000 });
  await page.waitForTimeout(400);
}

async function homepageVisible(page) {
  const state = await page.evaluate(() => {
    const hero = document.querySelector('.hero');
    const dunya = document.querySelector('#takvim, #zaman');
    const heroVisible = !!(hero && !hero.hidden && hero.getClientRects().length);
    const dunyaVisible = !!(dunya && !dunya.hidden && dunya.getClientRects().length);
    return {
      path: location.pathname,
      heroVisible,
      dunyaVisible,
      heroText: hero ? hero.innerText : ''
    };
  });
  assert.equal(state.path, '/');
  assert.equal(state.heroVisible, true, 'homepage hero must be visible on /');
  assert.equal(state.dunyaVisible, false, 'Dünya calendar must stay hidden on /');
  assert.match(state.heroText, /Kurgu evrenlerini keşfet|Oku \(ücretsiz\)/);
}

let browser;
try {
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await context.route('https://static.cloudflareinsights.com/beacon.min.js*', (route) => route.fulfill({
    status: 200, contentType: 'application/javascript; charset=utf-8', body: ''
  }));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto(`${origin}/dunya/`, { waitUntil: 'domcontentloaded' });
  await waitReady(page);
  await page.locator('a.marka').click();
  await waitReady(page);
  await homepageVisible(page);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitReady(page);
  await homepageVisible(page);

  await page.goto(`${origin}/dunya/`, { waitUntil: 'domcontentloaded' });
  await waitReady(page);
  await page.goto(`${origin}/`, { waitUntil: 'domcontentloaded' });
  await waitReady(page);
  await homepageVisible(page);

  const gez = page.locator('[data-evren-gez]');
  await page.goto(`${origin}/okuma/`, { waitUntil: 'domcontentloaded' });
  await waitReady(page);
  await page.goto(`${origin}/`, { waitUntil: 'domcontentloaded' });
  await waitReady(page);
  if (await gez.count()) {
    await page.goto(`${origin}/harita/`, { waitUntil: 'domcontentloaded' });
    await waitReady(page);
    await page.goto(`${origin}/`, { waitUntil: 'domcontentloaded' });
    await waitReady(page);
    await gez.first().click();
    await waitReady(page);
    await homepageVisible(page);
  }

  await page.goto(`${origin}/atolye/`, { waitUntil: 'domcontentloaded' });
  await waitReady(page);
  await page.waitForSelector('#evrenAtolyeAlan .eva-kart', { timeout: 15000 });
  const atelier = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('#evrenAtolyeAlan .eva-kart-ad')].map((el) => (el.textContent || '').trim());
    const e24 = cards.filter((ad) => /^E24\b/.test(ad) || ad === 'E24');
    const text = document.querySelector('#evrenAtolyeAlan')?.innerText || '';
    return { cards, e24, text };
  });
  assert.equal(atelier.e24.length, 1, `E24 must appear once on /atolye/, got: ${atelier.e24.join(' | ')}`);
  assert.doesNotMatch(atelier.text, /Evrengezer bürosu|Fan-made|fan-made|fanmade|public evren|\bEG\b/);
  assert.doesNotMatch(atelier.text, /(?:^|\n)Kurucu(?:\n|$)/);

  await page.locator('#evrenAtolyeAlan .eva-yeni').click();
  await page.waitForSelector('#perde:not([hidden])', { timeout: 10000 });
  const nameField = page.locator('#perde input').first();
  await nameField.fill('Deneme Evreni');
  await page.locator('#perde button', { hasText: 'Evreni oluştur' }).click();
  await page.waitForSelector('#evrenSayfa', { timeout: 15000 });
  await page.waitForTimeout(400);
  const editor = await page.evaluate(() => {
    const header = document.querySelector('header.ust');
    const nav = document.querySelector('#gezinme');
    const overlay = document.querySelector('#evrenSayfa');
    const headerBox = header?.getBoundingClientRect();
    const navBox = nav?.getBoundingClientRect();
    const overlayBox = overlay?.getBoundingClientRect();
    const text = overlay?.innerText || '';
    return {
      headerVisible: !!(header && headerBox && headerBox.height > 20 && getComputedStyle(header).visibility !== 'hidden'),
      navVisible: !!(nav && navBox && navBox.height > 10 && getComputedStyle(nav).display !== 'none'),
      overlayBelowHeader: !!(overlayBox && headerBox && overlayBox.top >= headerBox.bottom - 2),
      text
    };
  });
  assert.equal(editor.headerVisible, true, 'site header must stay visible in the new-universe editor');
  assert.equal(editor.navVisible, true, 'site navigation must stay visible in the new-universe editor');
  assert.equal(editor.overlayBelowHeader, true, 'editor overlay must sit below the site header');
  assert.doesNotMatch(editor.text, /Evrengezer bürosu|Fan-made|fan-made|public evren/);
  assert.match(editor.text, /Düzenleyici|Evren düzenleyici|Temel/);

  await page.goto(`${origin}/oyunlar/`, { waitUntil: 'domcontentloaded' });
  await waitReady(page);
  await page.locator('[data-oyun-grup="galeri"]').click();
  await page.waitForTimeout(400);
  const games = await page.evaluate(() => {
    const irklar = document.querySelector('#irklar');
    const galeri = document.querySelector('#galeri');
    const visible = (el) => !!(el && !el.hidden && el.getClientRects().length);
    return {
      irklarVisible: visible(irklar),
      galeriVisible: visible(galeri),
      irklarText: irklar?.innerText || '',
      galeriText: galeri?.innerText || ''
    };
  });
  assert.equal(games.irklarVisible, true, 'Irklar section must be visible in Irklar & Galeri');
  assert.equal(games.galeriVisible, true, 'Galeri section must be visible in Irklar & Galeri');
  assert.match(games.irklarText, /Irklar/);
  assert.match(games.irklarText, /Kyldo|Gırı|Zincir|Irk/);
  assert.match(games.galeriText, /Galeri/);

  assert.deepEqual(errors, [], `browser JS errors: ${errors.join(' | ')}`);
  console.log('UX polish 216 Playwright checks: PASS');
} finally {
  if (browser) await browser.close();
  server.close();
}
