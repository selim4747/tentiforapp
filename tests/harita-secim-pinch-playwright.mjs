import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

// Macera ve ziyaretçi evren haritalarında gerçek fare tıklamasıyla seçim yapıldığını,
// seçimin sayfa düzenini aşağı itmediğini ve pinch zoom sonrası bilgi çekmecesinin korunduğunu doğrular.
const externalPort = Number(process.env.TF_HARITA_TEST_PORT || 3215);
let baseURL = process.env.TF_HARITA_TEST_URL || 'http://127.0.0.1:3000';
let server = null;
let browser = null;
let serverLog = '';

async function canReach(url) {
  try {
    const res = await fetch(`${url}/`);
    return res.ok;
  } catch {
    return false;
  }
}

async function ensureServer() {
  if (await canReach(baseURL)) return;
  baseURL = `http://127.0.0.1:${externalPort}`;
  server = spawn(process.execPath, ['server.js'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(externalPort) },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  server.stdout.on('data', (c) => { serverLog += c; });
  server.stderr.on('data', (c) => { serverLog += c; });
  for (let i = 0; i < 50; i += 1) {
    if (await canReach(baseURL)) return;
    await delay(100);
  }
  throw new Error(`Yerel sunucu başlatılamadı: ${serverLog}`);
}

try {
  await ensureServer();
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    serviceWorkers: 'block'
  });
  await context.addInitScript(() => {
    try { localStorage.setItem('tentiforapp_tur', 'bitti'); } catch {}
  });
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(baseURL) || url.startsWith('data:') || url.startsWith('blob:')) {
      return route.continue();
    }
    return route.fulfill({ status: 204, body: '' });
  });

  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  async function clickCenter(locator) {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    assert.ok(box && box.width > 0 && box.height > 0, 'Tıklanacak öğenin görünür kutusu olmalı');
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }

  async function documentLayout(containerSelector, sonrakiSelector) {
    return page.evaluate(([kSel, sSel]) => {
      const k = document.querySelector(kSel);
      const sonraki = (sSel ? document.querySelector(sSel) : null) || (k && k.nextElementSibling);
      const kr = k.getBoundingClientRect();
      return {
        kutuYukseklik: kr.height,
        sonrakiFark: sonraki ? sonraki.getBoundingClientRect().top - kr.top : null,
        kutuUst: kr.top,
        kutuAlt: kr.bottom
      };
    }, [containerSelector, sonrakiSelector]);
  }

  // 1) MACERA — tek seviyeli SVG düğüm haritası
  await page.goto(`${baseURL}/macera/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!document.querySelector('#svgHaritaKutu'));
  await page.evaluate(async () => {
    document.querySelectorAll('#__testHarita, #__testHarita2, #__testAlt, #__testAlt2').forEach((el) => el.remove());
    const kutu = document.createElement('div');
    kutu.id = '__testHarita';
    kutu.className = 'svg-harita-sarici';
    kutu.style.cssText = 'width:700px;max-width:100%;margin:12px auto;';
    const alt = document.createElement('div');
    alt.id = '__testAlt';
    alt.textContent = 'Haritanın altındaki içerik';
    document.body.appendChild(kutu);
    document.body.appendChild(alt);
    const mod = await import('/js/macera/macera-harita-svg.js');
    window.__maceraSecim = [];
    mod.svgHaritaCiz(kutu, {
      dugumler: [
        { id: 'a', ad: 'Alfa', aciklama: 'Başlangıç düğümü' },
        { id: 'b', ad: 'Beta', aciklama: 'İkinci düğüm' },
        { id: 'c', ad: 'Gama', aciklama: 'Üçüncü düğüm' }
      ],
      durumlar: {
        a: { durum: 'sakin', izler: [] },
        b: { durum: 'kaos', izler: ['iz1'] },
        c: { durum: 'dusman', izler: [] }
      },
      oyuncular: [{ id: 'o1', ad: 'Kael', dugumId: 'a' }],
      aktifOyuncu: { id: 'o1', ad: 'Kael', dugumId: 'a' },
      onDugumSec: (id) => window.__maceraSecim.push(id)
    });
  });
  await page.waitForSelector('#__testHarita .macera-svg-harita');

  // Pointer capture gerilemesini yakalamak için önce haritayı gerçek fareyle sürükle.
  const svgKutu = await page.locator('#__testHarita .macera-svg-harita').boundingBox();
  await page.mouse.move(svgKutu.x + svgKutu.width * 0.04, svgKutu.y + svgKutu.height * 0.85);
  await page.mouse.down();
  await page.mouse.move(svgKutu.x + svgKutu.width * 0.12, svgKutu.y + svgKutu.height * 0.7, { steps: 4 });
  await page.mouse.up();
  await delay(80);

  const maceraOnce = await documentLayout('#__testHarita', '#__testAlt');
  await clickCenter(page.locator('#__testHarita g[data-dugum-id="c"] .svg-dugum-daire'));
  await page.waitForSelector('#__testHarita .svg-harita-cekmece:not([hidden])');
  const maceraSonra = await documentLayout('#__testHarita', '#__testAlt');
  const maceraCekmece = await page.evaluate(() => {
    const k = document.querySelector('#__testHarita');
    const c = k.querySelector('.svg-harita-cekmece');
    const kr = k.getBoundingClientRect();
    const cr = c.getBoundingClientRect();
    return {
      baslik: c.querySelector('.svg-cekmece-baslik-grup strong')?.textContent || '',
      aciklama: c.querySelector('.svg-cekmece-aciklama')?.textContent || '',
      ust: cr.top,
      alt: cr.bottom,
      kutuUst: kr.top,
      kutuAlt: kr.bottom
    };
  });
  assert.equal(await page.evaluate(() => window.__maceraSecim.length), 0, 'Düğüme tıklamak ilerlemeyi hemen tetiklememeli, yalnızca seçmeli');
  assert.equal(maceraCekmece.baslik, 'Gama', 'Tıklanan düğümün bilgi çekmecesi açılmalı');
  assert.equal(maceraCekmece.aciklama, 'Üçüncü düğüm');
  assert.ok(Math.abs(maceraSonra.kutuYukseklik - maceraOnce.kutuYukseklik) < 1, `Seçim harita kutusunun yüksekliğini değiştirmemeli (${maceraOnce.kutuYukseklik} → ${maceraSonra.kutuYukseklik})`);
  assert.ok(Math.abs(maceraSonra.sonrakiFark - maceraOnce.sonrakiFark) < 1, `Seçim haritanın altındaki içeriği itmemeli (${maceraOnce.sonrakiFark} → ${maceraSonra.sonrakiFark})`);
  assert.ok(maceraCekmece.ust >= maceraCekmece.kutuUst - 1 && maceraCekmece.alt <= maceraCekmece.kutuAlt + 1, 'Bilgi çekmecesi haritanın içinde kaplama olmalı');

  // Onay düğmesi gerçek tıklamayla ilerlemeyi tetikler.
  await clickCenter(page.locator('#__testHarita .svg-cekmece-git'));
  await page.waitForFunction(() => window.__maceraSecim.length === 1);
  assert.deepEqual(await page.evaluate(() => window.__maceraSecim), ['c'], 'Buraya İlerle düğmesi seçili düğüme ilerlemeli');
  assert.equal(await page.locator('#__testHarita .svg-harita-cekmece').isVisible(), false, 'İlerlemeden sonra çekmece kapanmalı');
  const maceraIlerleSonra = await documentLayout('#__testHarita', '#__testAlt');
  assert.ok(Math.abs(maceraIlerleSonra.sonrakiFark - maceraOnce.sonrakiFark) < 1, 'Çekmece kapanınca da düzen kaymamalı');

  // Tekrar seçip kapatma düğmesiyle kapat.
  await clickCenter(page.locator('#__testHarita g[data-dugum-id="c"] .svg-dugum-daire'));
  await page.waitForSelector('#__testHarita .svg-harita-cekmece:not([hidden])');
  await clickCenter(page.locator('#__testHarita .svg-cekmece-kapat'));
  await page.waitForFunction(() => document.querySelector('#__testHarita .svg-harita-cekmece')?.hidden === true);

  // 2) MACERA — çok seviyeli harita: pin yalnızca seçer, çekmece seçimi gösterir
  await page.evaluate(async () => {
    const kutu = document.createElement('div');
    kutu.id = '__testHarita2';
    kutu.className = 'svg-harita-sarici';
    kutu.style.cssText = 'width:700px;max-width:100%;margin:12px auto;';
    const alt = document.createElement('div');
    alt.id = '__testAlt2';
    alt.textContent = 'Çok seviyeli haritanın altındaki içerik';
    document.body.appendChild(kutu);
    document.body.appendChild(alt);
    const mod = await import('/js/macera/macera-harita-baglanti.js');
    window.__cokluSecim = [];
    mod.cokluHaritaCiz(kutu, {
      haritalar: {
        h1: {
          id: 'h1', ad: 'Test Haritası', seviye: 'dunya', genislik: 1000, yukseklik: 500,
          yerler: [
            { id: 'p1', ad: 'Liman', tur: 'Şehir', x: 30, y: 50 },
            { id: 'p2', ad: 'Kale', tur: 'Şehir', x: 70, y: 50 }
          ]
        }
      },
      aktifHaritaId: 'h1',
      dugumler: [
        { id: 'p1', ad: 'Liman', aciklama: 'Başlangıç limanı' },
        { id: 'p2', ad: 'Kale', aciklama: 'Eski kale' }
      ],
      durumlar: { p1: { durum: 'sakin' }, p2: { durum: 'kaos' } },
      oyuncular: [{ id: 'o1', ad: 'Kael', dugumId: 'p1' }],
      aktifOyuncu: { id: 'o1', ad: 'Kael', dugumId: 'p1' },
      onDugumSec: (id) => window.__cokluSecim.push(id)
    });
  });
  await page.waitForSelector('#__testHarita2 .coklu-harita-svg');
  const cokluOnce = await documentLayout('#__testHarita2', '#__testAlt2');
  await clickCenter(page.locator('#__testHarita2 .coklu-pin[data-dugum-id="p2"] circle').nth(1));
  await page.waitForSelector('#__testHarita2 .coklu-harita-cekmece:not([hidden])');
  const cokluSonra = await documentLayout('#__testHarita2', '#__testAlt2');
  assert.equal(await page.evaluate(() => window.__cokluSecim.length), 0, 'Çok seviyeli haritada pin tıklaması yalnızca seçmeli');
  assert.equal(await page.locator('#__testHarita2 .coklu-pin--secili').count(), 1, 'Seçilen pin işaretlenmeli');
  assert.equal(await page.locator('#__testHarita2 .coklu-harita-cekmece strong').first().textContent(), 'Kale');
  assert.ok(Math.abs(cokluSonra.kutuYukseklik - cokluOnce.kutuYukseklik) < 1, 'Çok seviyeli haritada seçim yüksekliği değiştirmemeli');
  assert.ok(Math.abs(cokluSonra.sonrakiFark - cokluOnce.sonrakiFark) < 1, 'Çok seviyeli haritada seçim alt içeriği itmemeli');
  await clickCenter(page.locator('#__testHarita2 .coklu-harita-cekmece .svg-cekmece-git'));
  await page.waitForFunction(() => window.__cokluSecim.length === 1);
  assert.deepEqual(await page.evaluate(() => window.__cokluSecim), ['p2']);

  await page.evaluate(() => {
    document.querySelectorAll('#__testHarita, #__testHarita2, #__testAlt, #__testAlt2').forEach((el) => el.remove());
  });

  // 3) ZİYARETÇİ EVREN HARİTASI — gerçek tıklama seçimi, düzen kaymaması, pinch sonrası çekmece
  await page.goto(`${baseURL}/evren/site/tomye/`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#evrenSayfa .evh-svg:not(.duzenle) [data-evh-yer]');
  const evrenYer = page.locator('#evrenSayfa .evh-svg [data-evh-yer]').first();
  const evrenYerId = await evrenYer.getAttribute('data-evh-yer');
  const evrenOnce = await documentLayout('#evrenSayfa [data-evh-kutu]', null);
  await clickCenter(evrenYer);
  await page.waitForSelector('#evrenSayfa .evh-kutu .evh-bilgi--cekmece');
  const evrenSonra = await documentLayout('#evrenSayfa [data-evh-kutu]', null);
  const evrenCekmece = await page.evaluate(() => {
    const k = document.querySelector('#evrenSayfa [data-evh-kutu]');
    const b = k.querySelector('.evh-bilgi--cekmece');
    const kr = k.getBoundingClientRect();
    const br = b.getBoundingClientRect();
    return {
      baslik: b.querySelector('b')?.textContent || '',
      secili: document.querySelectorAll('#evrenSayfa .evh-svg .secili').length,
      evsSecili: window.EVS?.secili || null,
      ust: br.top,
      alt: br.bottom,
      kutuUst: kr.top,
      kutuAlt: kr.bottom
    };
  });
  assert.equal(evrenCekmece.evsSecili, evrenYerId, 'Gerçek tıklama yer seçimini tetiklemeli');
  assert.ok(evrenCekmece.secili >= 1, 'Seçilen yer SVG içinde işaretlenmeli');
  assert.ok(evrenCekmece.baslik.length > 0, 'Seçilen yerin bilgi çekmecesi açılmalı');
  assert.ok(Math.abs(evrenSonra.kutuYukseklik - evrenOnce.kutuYukseklik) < 1, `Seçim harita kutusunu büyütmemeli (${evrenOnce.kutuYukseklik} → ${evrenSonra.kutuYukseklik})`);
  assert.ok(Math.abs(evrenSonra.sonrakiFark - evrenOnce.sonrakiFark) < 1, `Seçim haritanın altındaki içeriği itmemeli (${evrenOnce.sonrakiFark} → ${evrenSonra.sonrakiFark})`);
  assert.ok(evrenCekmece.ust >= evrenCekmece.kutuUst - 1 && evrenCekmece.alt <= evrenCekmece.kutuAlt + 1, 'Bilgi çekmecesi harita kutusunun içinde kaplama olmalı');

  // İki parmak pinch (sentetik PointerEvent; fiziksel dokunmatik cihaz gerektirmez).
  await page.evaluate(() => {
    const svg = document.querySelector('#evrenSayfa .evh-svg');
    const r = svg.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const gonder = (type, id, x, y) => svg.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch',
      isPrimary: id === 11, clientX: x, clientY: y, button: 0
    }));
    gonder('pointerdown', 11, cx - 40, cy);
    gonder('pointerdown', 12, cx + 40, cy);
    gonder('pointermove', 11, cx - 100, cy);
    gonder('pointermove', 12, cx + 100, cy);
    gonder('pointerup', 11, cx - 100, cy);
    gonder('pointerup', 12, cx + 100, cy);
  });
  await page.waitForFunction(() => {
    const el = document.querySelector('#evrenSayfa [data-evh-yakin-deger]');
    return el && el.textContent.trim() !== '100%';
  });
  await page.waitForTimeout(150);
  assert.equal(await page.locator('#evrenSayfa .evh-kutu .evh-bilgi--cekmece').isVisible(), true, 'Pinch zoom sonrası açık bilgi çekmecesi kaybolmamalı');
  assert.equal(await page.locator('#evrenSayfa .evh-kutu .evh-bilgi--cekmece b').first().textContent(), evrenCekmece.baslik, 'Pinch sonrası çekmece aynı seçimi göstermeli');
  assert.equal(await page.locator('#evrenSayfa .evh-bilgi-kapat').isVisible(), true, 'Pinch sonrası çekmece kapatma düğmesi de korunmalı');
  const evrenPinchSonra = await documentLayout('#evrenSayfa [data-evh-kutu]', null);
  assert.ok(Math.abs(evrenPinchSonra.kutuYukseklik - evrenOnce.kutuYukseklik) < 1, 'Pinch sonrası harita kutusu büyümemeli');
  assert.ok(Math.abs(evrenPinchSonra.sonrakiFark - evrenOnce.sonrakiFark) < 1, 'Pinch sonrası alt içerik kaymamalı');

  // Pinch sonrası gerçek tıklama ile çekmeceyi kapat.
  await clickCenter(page.locator('#evrenSayfa .evh-bilgi-kapat'));
  await page.waitForFunction(() => !document.querySelector('#evrenSayfa .evh-kutu .evh-bilgi--cekmece'));
  assert.equal(await page.locator('#evrenSayfa .evh-svg .secili').count(), 0, 'Kapatma seçimi de temizlemeli');
  const evrenKapatSonra = await documentLayout('#evrenSayfa [data-evh-kutu]', null);
  assert.ok(Math.abs(evrenKapatSonra.sonrakiFark - evrenOnce.sonrakiFark) < 1, 'Çekmece kapanınca alt içerik kaymamalı');

  assert.deepEqual(pageErrors, [], `Sayfa çalışma zamanı hatası olmamalı: ${pageErrors.join(' | ')}`);
  console.log('Harita seçim, düzen kaymaması ve pinch çekmece Playwright testleri: PASS');
} finally {
  if (browser) await browser.close();
  if (server) {
    try { server.kill('SIGKILL'); } catch {}
  }
}
