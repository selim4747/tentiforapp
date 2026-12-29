import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const port = Number(process.env.TF_UI_AUDIT_PORT || 3194);
const baseURL = process.env.TF_UI_AUDIT_URL || `http://127.0.0.1:${port}`;
let server;
let browser;
let serverOutput = '';

async function ready() {
  for (let i = 0; i < 100; i += 1) {
    try {
      const response = await fetch(`${baseURL}/`);
      if (response.ok) return;
    } catch {}
    await delay(100);
  }
  throw new Error(`Local app server did not start: ${serverOutput}`);
}

async function open(width, route) {
  const page = await browser.newPage({ viewport: { width, height: 780 }, isMobile: width < 768, hasTouch: width < 768 });
  const response = await page.goto(`${baseURL}${route}`, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200, `${route} should load`);
  await page.waitForFunction(() => document.documentElement.classList.contains('css-tam'), null, { timeout: 15000 });
  await page.waitForFunction(() => document.documentElement.classList.contains('veri-hazir') || typeof window.veri !== 'undefined', null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(500);
  return page;
}

try {
  server = spawn(process.execPath, ['server.js'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  server.stdout.on('data', (chunk) => { serverOutput += chunk; });
  server.stderr.on('data', (chunk) => { serverOutput += chunk; });
  await ready();
  browser = await chromium.launch();

  for (const width of [320, 360]) {
    const page = await open(width, '/');
    const header = await page.evaluate(() => {
      const logo = document.querySelector('.marka-ad');
      const trigger = document.querySelector('.tf642-trigger');
      const before = trigger ? getComputedStyle(trigger, '::before').content : '';
      const controls = [...document.querySelectorAll('header.ust button, header.ust a')].filter((el) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0;
      }).map((el) => {
        const r = el.getBoundingClientRect();
        return { text: (el.innerText || el.getAttribute('aria-label') || '').trim(), left: r.left, right: r.right };
      });
      return {
        logoText: logo?.textContent || '',
        logoScroll: logo?.scrollWidth || 0,
        logoClient: logo?.clientWidth || 0,
        before,
        triggerText: trigger ? getComputedStyle(trigger).fontSize : '',
        controls,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    });
    assert.equal(header.logoText.replace(/\s+/g, ''), 'TentiFor');
    assert.ok(header.logoClient + 1 >= header.logoScroll, `logo must fully fit at ${width}px: ${JSON.stringify(header)}`);
    assert.match(header.before, /Aa/, `personal centre must show Aa at ${width}px`);
    for (const control of header.controls) {
      assert.ok(control.left >= -1 && control.right <= width + 1, `header control clipped at ${width}px: ${JSON.stringify(control)}`);
    }
    await page.close();
  }

  for (const route of ['/oyunlar/', '/harita/', '/evren/e24/']) {
    for (const width of [320, 360]) {
      const page = await open(width, route);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 0, `${route} must not overflow at ${width}px, got ${overflow}`);
      await page.close();
    }
  }

  {
    const page = await browser.newPage({ viewport: { width: 390, height: 780 } });
    let fails = 0;
    for (let i = 0; i < 16; i += 1) {
      await page.goto(`${baseURL}/harita/?css=${i}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(250);
      const state = await page.evaluate(() => ({
        cssTam: document.documentElement.classList.contains('css-tam'),
        rel: document.querySelector('#anaCss')?.rel,
        sheet: [...document.styleSheets].some((sheet) => (sheet.href || '').includes('style.css'))
      }));
      if (!state.cssTam || state.rel !== 'stylesheet' || !state.sheet) fails += 1;
    }
    assert.equal(fails, 0, `stylesheet must apply on repeated /harita/ loads, failures=${fails}`);
    await page.close();
  }

  {
    const page = await open(1440, '/evren/e24/');
    const nav = await page.evaluate(() => [...document.querySelectorAll('#gezinme [data-tf-gez-sekme]')].map((el) => ({
      id: el.dataset.tfGezSekme,
      current: el.getAttribute('aria-current'),
      selected: el.classList.contains('bu-sayfa')
    })));
    const selected = nav.filter((item) => item.selected || item.current === 'page');
    assert.equal(selected.length, 1, `universe page must highlight one section: ${JSON.stringify(nav)}`);
    assert.equal(selected[0].id, 'kesif', `universe page must highlight Keşfet: ${JSON.stringify(nav)}`);
    await page.close();
  }

  {
    const page = await open(390, '/');
    await page.evaluate(() => {
      const strip = document.createElement('div');
      strip.id = 'hesapHatirlat';
      strip.className = 'hesap-hatirlat tf-serit';
      strip.innerHTML = '<p>Hatırlatma</p><button type="button">Sonra</button>';
      document.body.appendChild(strip);
    });
    const cover = await page.evaluate(() => {
      const strip = document.querySelector('.hesap-hatirlat').getBoundingClientRect();
      const nav = document.querySelector('.alt-menu')?.getBoundingClientRect();
      const fab = document.querySelector('.tf-okuma-dugme, #tfDockTetik, .tf-hizli-dock')?.getBoundingClientRect();
      const main = document.querySelector('main')?.getBoundingClientRect();
      const overlaps = (a, b) => a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      return {
        nav: overlaps(strip, nav),
        fab: overlaps(strip, fab),
        coversMainTop: main ? strip.bottom > main.top && strip.top < main.top + 8 : false,
        top: strip.top
      };
    });
    assert.equal(cover.nav, false, 'account strip must not cover the bottom nav');
    assert.equal(cover.fab, false, 'account strip must not cover floating buttons');
    await page.close();
  }

  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.addInitScript(() => {
      window.__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(`${baseURL}/`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.documentElement.classList.contains('css-tam'));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    const hero = await page.evaluate(() => ({
      cls: window.__cls,
      direction: getComputedStyle(document.querySelector('.hero-eylem')).flexDirection,
      navMin: getComputedStyle(document.querySelector('#gezinme')).minHeight,
      fallback: getComputedStyle(document.querySelector('.hero-baslik')).fontFamily
    }));
    assert.equal(hero.direction, 'column', `desktop hero actions must keep the final column layout: ${JSON.stringify(hero)}`);
    assert.match(hero.fallback, /Bodoni Fallback/, 'desktop hero title must use the metric fallback');
    assert.ok(hero.cls < 0.1, `desktop homepage CLS must stay below 0.1, got ${hero.cls}`);
    await page.close();
  }

  console.log('UI audit regression checks passed.');
} finally {
  if (browser) await browser.close();
  if (server) server.kill('SIGTERM');
}
