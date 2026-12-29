import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const externalPort = Number(process.env.TF_MAP_MULTILEVEL_PORT || 3214);
let baseURL = process.env.TF_MAP_MULTILEVEL_URL || 'http://127.0.0.1:3000';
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
    viewport: { width: 1280, height: 860 },
    serviceWorkers: 'block'
  });

  // Dış istekleri (AdSense, Cloudflare beacon vb.) çevrimdışı test ortamında yalıt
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

  await page.goto(`${baseURL}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof window.fanEserlerimYaz === 'function' && typeof window.EVH_COKLU === 'object' && typeof veri !== 'undefined' && veri);

  // 1) Mevcut (100×70 döneminden kalma, genislik/yukseklik alanı olmayan) haritanın otomatik 2000×1000 büyütülmesi
  await page.evaluate(() => {
    localStorage.setItem('tentiforapp_tur', 'bitti');
    const tur = document.querySelector('#turIpucu');
    if (tur) tur.remove();
    const eskiEvren = {
      bicim: 'tentifor.eser',
      surum: 1,
      tur: 'evren',
      id: 'test-coklu-evren',
      ad: 'Kuzey Küresi',
      yazar: 'Test Arşivci',
      ozet: 'Çok seviyeli dünya, şehir ve mahalle testi.',
      harita: {
        yerler: [
          { id: 'y_gumuskent', ad: 'Gümüşkent', tur: 'Şehir', not: 'Başkent limanı', x: 40, y: 50 }
        ]
      }
    };
    window.fanEserlerimYaz([eskiEvren]);
    window.location.hash = '#/ev/benim/test-coklu-evren';
  });

  await page.waitForSelector('#evrenSayfa .evh-svg');
  const ilkBoyut = await page.evaluate(() => {
    const svg = document.querySelector('#evrenSayfa .evh-svg');
    const pin = svg.querySelector('g[data-evh-yer="y_gumuskent"]');
    const text = pin.querySelector('text');
    const kayit = window.fanEserlerim().find((x) => x.id === 'test-coklu-evren');
    return {
      genislik: svg.dataset.genislik,
      yukseklik: svg.dataset.yukseklik,
      viewBox: svg.getAttribute('viewBox'),
      pinTransform: pin.getAttribute('transform'),
      fontSize: text ? parseFloat(getComputedStyle(text).fontSize) : 0,
      kayitX: kayit.harita.yerler[0].x,
      kayitY: kayit.harita.yerler[0].y
    };
  });
  assert.equal(ilkBoyut.genislik, '2000', 'mevcut harita otomatik 2000 genişliğe büyütülmeli');
  assert.equal(ilkBoyut.yukseklik, '1000', 'mevcut harita otomatik 1000 yüksekliğe büyütülmeli');
  assert.equal(ilkBoyut.viewBox, '0 0 2000.00 1000.00');
  assert.equal(ilkBoyut.pinTransform, 'translate(800.0,500.0)', '40,50 koordinatı 2000×1000 tuvalde 800,500 konumuna ölçeklenmeli');
  assert.ok(ilkBoyut.fontSize >= 18, `SVG etiket boyutu eski 3.6px kuralına ezilmemeli (ölçülen: ${ilkBoyut.fontSize})`);
  assert.equal(ilkBoyut.kayitX, 40, 'kaydedilen veri koordinatı bozulmamalı');
  assert.equal(ilkBoyut.kayitY, 50, 'kaydedilen veri koordinatı bozulmamalı');

  // 2) Yakınlaştırma (+ / − / Sığdır) ve Kaydırma (Pan)
  await page.click('#evrenSayfa [data-evh-yakin="+"]');
  await page.click('#evrenSayfa [data-evh-yakin="+"]');
  assert.equal(await page.locator('#evrenSayfa [data-evh-yakin-deger]').textContent(), '256%');
  await page.click('#evrenSayfa [data-evh-mod="gez"]');
  const kutu = await page.locator('#evrenSayfa .evh-svg').boundingBox();
  const oncekiVb = await page.locator('#evrenSayfa .evh-svg').getAttribute('viewBox');
  await page.mouse.move(kutu.x + kutu.width * 0.6, kutu.y + kutu.height * 0.6);
  await page.mouse.down();
  await page.mouse.move(kutu.x + kutu.width * 0.35, kutu.y + kutu.height * 0.4, { steps: 5 });
  await page.mouse.up();
  const sonrakiVb = await page.locator('#evrenSayfa .evh-svg').getAttribute('viewBox');
  assert.notEqual(sonrakiVb, oncekiVb, 'kaydırma modu viewBox penceresini hareket ettirmeli');
  await page.click('#evrenSayfa [data-evh-yakin="0"]');
  assert.equal(await page.locator('#evrenSayfa [data-evh-yakin-deger]').textContent(), '100%');
  await page.click('#evrenSayfa [data-evh-mod="sec"]');

  // 3) Dünya → Şehir alt harita geçidi (altGecit = { harita, yer }) oluşturma
  await page.evaluate(() => {
    EVS.secili = 'y_gumuskent';
    evrenSayfaCiz();
  });
  await page.waitForSelector('#evhAltGecitH');
  await page.selectOption('#evhAltGecitH', '__yeni:sehir');

  await page.waitForSelector('#evrenSayfa .evh-yol');
  const sehirDurum = await page.evaluate(() => {
    const svg = document.querySelector('#evrenSayfa .evh-svg');
    const kayit = window.fanEserlerim().find((x) => x.id === 'test-coklu-evren');
    const kokYer = kayit.harita.yerler[0];
    return {
      seviye: svg.dataset.seviye,
      genislik: svg.dataset.genislik,
      yukseklik: svg.dataset.yukseklik,
      yolMetni: document.querySelector('#evrenSayfa .evh-yol').innerText,
      altGecit: kokYer.altGecit,
      gecit: kokYer.gecit,
      binaAraciVar: !!document.querySelector('#evrenSayfa [data-evh-mod="bina"]'),
      sokakAraciVar: !!document.querySelector('#evrenSayfa [data-evh-mod="sokak"]'),
      kentalanAraciVar: !!document.querySelector('#evrenSayfa [data-evh-mod="kentalan"]')
    };
  });
  assert.equal(sehirDurum.seviye, 'sehir');
  assert.equal(sehirDurum.genislik, '1600');
  assert.equal(sehirDurum.yukseklik, '1000');
  assert.match(sehirDurum.yolMetni, /Gümüşkent/);
  assert.equal(typeof sehirDurum.altGecit, 'object', 'altGecit nesne ({harita, yer}) biçiminde saklanmalı');
  assert.ok(sehirDurum.altGecit.harita.startsWith('alt_'));
  assert.equal(sehirDurum.gecit, undefined, 'evrenler arası gecit alanı bozulmamalı');
  assert.ok(sehirDurum.binaAraciVar && sehirDurum.sokakAraciVar && sehirDurum.kentalanAraciVar, 'şehir seviyesinde bina, sokak ve kent alanı araçları açılmalı');

  // 4) Şehir haritasına cadde, bina ve mahalle noktası ekleme; ardından Şehir → Mahalle geçişi
  await page.click('#evrenSayfa [data-evh-mod="sokak"]');
  const sehirBox = await page.locator('#evrenSayfa .evh-svg').boundingBox();
  await page.mouse.click(sehirBox.x + sehirBox.width * 0.2, sehirBox.y + sehirBox.height * 0.5);
  await page.mouse.click(sehirBox.x + sehirBox.width * 0.8, sehirBox.y + sehirBox.height * 0.5);
  await page.click('#evrenSayfa [data-evh-sokak-bitir]');
  await page.fill('#evhKentAd', 'Liman Caddesi');

  await page.click('#evrenSayfa [data-evh-mod="bina"]');
  await page.click('#evrenSayfa [data-evh-bina-tur="han"]');
  await page.mouse.click(sehirBox.x + sehirBox.width * 0.45, sehirBox.y + sehirBox.height * 0.38);
  await page.fill('#evhKentAd', 'Gümüş Han');

  await page.click('#evrenSayfa [data-evh-mod="yer"]');
  await page.mouse.click(sehirBox.x + sehirBox.width * 0.65, sehirBox.y + sehirBox.height * 0.62);
  await page.fill('#evhAd', 'Rıhtım Mahallesi');
  await page.selectOption('#evhAltGecitH', '__yeni:mahalle');

  // Mahalle seviyesinde doğrulama + döngü koruması
  const mahalleDurum = await page.evaluate(() => {
    const svg = document.querySelector('#evrenSayfa .evh-svg');
    return {
      seviye: svg.dataset.seviye,
      genislik: svg.dataset.genislik,
      yukseklik: svg.dataset.yukseklik,
      yolSayisi: document.querySelectorAll('#evrenSayfa .evh-yol-liste li').length,
      yolMetni: document.querySelector('#evrenSayfa .evh-yol').innerText
    };
  });
  assert.equal(mahalleDurum.seviye, 'mahalle');
  assert.equal(mahalleDurum.genislik, '1200');
  assert.equal(mahalleDurum.yukseklik, '900');
  assert.equal(mahalleDurum.yolSayisi, 3, 'Dünya › Şehir › Mahalle üç kademeli yol göstermeli');
  assert.match(mahalleDurum.yolMetni, /Rıhtım Mahallesi/);

  // Mahalle içine bir ev ve meydan ekleyip üst harita seçeneklerinde ata döngüsü olmadığını doğrula
  await page.click('#evrenSayfa [data-evh-mod="yer"]');
  const mahalleBox = await page.locator('#evrenSayfa .evh-svg').boundingBox();
  await page.mouse.click(mahalleBox.x + mahalleBox.width * 0.5, mahalleBox.y + mahalleBox.height * 0.5);
  await page.fill('#evhAd', 'Çeşme Meydanı');
  const secenekDegerleri = await page.evaluate(() =>
    [...document.querySelectorAll('#evhAltGecitH option')].map((o) => o.value)
  );
  assert.ok(
    !secenekDegerleri.some((v) => v.startsWith('alt_')),
    `Ata haritalar döngü oluşmaması için hedef listesinde yer almamalı: ${JSON.stringify(secenekDegerleri)}`
  );

  // Üst haritaya ve dünyaya geri dönüş; ziyaretçi önizlemesinde alt geçit gezintisi
  await page.click('#evrenSayfa [data-evh-ust]');
  assert.equal(await page.locator('#evrenSayfa .evh-svg').getAttribute('data-seviye'), 'sehir');
  assert.equal(await page.locator('#evrenSayfa .evh-bina').count(), 1);
  assert.equal(await page.locator('#evrenSayfa .evh-sokak').count(), 1);

  await page.click('#evrenSayfa [data-evh-yol-hedef=""]');
  assert.equal(await page.locator('#evrenSayfa .evh-svg').getAttribute('data-seviye'), 'dunya');
  assert.equal(await page.locator('#evrenSayfa .evh-alt-gecit-halka').count(), 1, 'dünya haritasında alt geçit halkası görünmeli');

  // 5) fanHaritaTemizle ve veriDenetle güvenlik / döngü sözleşmeleri
  const temizlikSonucu = await page.evaluate(() => {
    const kayit = window.fanEserlerim().find((x) => x.id === 'test-coklu-evren');
    const kopya = JSON.parse(JSON.stringify(kayit.harita));
    // Bozuk alt geçit ve döngü enjekte et
    kopya.yerler.push({ id: 'y_bozuk', ad: 'Bozuk', tur: 'Şehir', x: 12.3456, y: 65.4321, altGecit: { harita: 'olmayan_alt', yer: '' } });
    kopya.altHaritalar[0].ust.harita = kopya.altHaritalar[1].id; // A <-> B döngüsü
    const temiz = window.fanHaritaTemizle(kopya);

    const sahteVeri = {
      haritalar: [{
        id: 'test-kanon',
        ad: 'Test Kanon',
        yerler: [{ id: 'ky1', ad: 'Kanon Kent', tur: 'Şehir', x: 30, y: 40, altGecit: { harita: 'yok_harita', yer: '' } }],
        altHaritalar: [
          { id: 'ka1', ad: 'Alt 1', seviye: 'sehir', ust: { harita: 'ka2', yer: 'ky1' }, yerler: [] },
          { id: 'ka2', ad: 'Alt 2', seviye: 'mahalle', ust: { harita: 'ka1', yer: '' }, yerler: [] }
        ]
      }]
    };
    const denetimOnce = window.veriDenetle(sahteVeri);
    denetimOnce.sorunlar.forEach((s) => { if (s.duzelt) s.duzelt(); });
    const denetimSonra = window.veriDenetle(sahteVeri);

    return {
      altSayisi: (temiz.altHaritalar || []).length,
      bozukAltGecit: temiz.yerler.find((y) => y.id === 'y_bozuk').altGecit,
      hassasX: temiz.yerler.find((y) => y.id === 'y_bozuk').x,
      donguKirildiMi: !(temiz.altHaritalar[0].ust.harita && temiz.altHaritalar[1].ust.harita),
      binaKorundu: (temiz.altHaritalar[0].binalar || []).length,
      sokakKorundu: (temiz.altHaritalar[0].sokaklar || []).length,
      denetimBulunanSayi: denetimOnce.sorunlar.length,
      denetimKalanSayi: denetimSonra.sorunlar.length
    };
  });
  assert.equal(temizlikSonucu.altSayisi, 2);
  assert.equal(temizlikSonucu.bozukAltGecit, undefined, 'olmayan alt haritaya giden altGecit temizlenmeli');
  assert.equal(temizlikSonucu.hassasX, 12.346, 'koordinatlar binde bir hassasiyetle korunmalı');
  assert.equal(temizlikSonucu.donguKirildiMi, true, 'altHaritalar üst döngüsü kırılmalı');
  assert.equal(temizlikSonucu.binaKorundu, 1);
  assert.equal(temizlikSonucu.sokakKorundu, 1);
  assert.ok(temizlikSonucu.denetimBulunanSayi >= 2, 'veriDenetle kopuk altGecit ve döngüyü yakalamalı');
  assert.equal(temizlikSonucu.denetimKalanSayi, 0, 'veriDenetle otomatik düzelticileri sorunları gidermeli');

  // 6) Ziyaretçi / Fan görünümünde alt haritalara iniş ve Kanon E24 haritası (2000×1000)
  await page.evaluate(() => { window.location.hash = '#/ev/onizle/test-coklu-evren'; });
  await page.waitForSelector('#evrenSayfa .evh-svg:not(.duzenle)');
  await page.click('#evrenSayfa [data-evh-alt-liste] [data-evh-alt-git]');
  assert.equal(await page.locator('#evrenSayfa .evh-svg').getAttribute('data-seviye'), 'sehir');

  await page.goto(`${baseURL}/evren/e24/?sekme=harita`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#evrenSayfa .evh-svg');
  const kanonE24 = await page.evaluate(() => {
    const svg = document.querySelector('#evrenSayfa .evh-svg');
    return {
      genislik: svg.dataset.genislik,
      yukseklik: svg.dataset.yukseklik,
      yerSayisi: svg.querySelectorAll('[data-evh-yer]').length
    };
  });
  assert.equal(kanonE24.genislik, '2000');
  assert.equal(kanonE24.yukseklik, '1000');
  assert.ok(kanonE24.yerSayisi >= 10, `E24 kanon sayfası Tömye yerlerini 2000×1000 tuvalde göstermeli (${kanonE24.yerSayisi})`);

  // 7) /harita/ tam ekran harita: ?harita=ax24 bağlantısı, yakınlaştırma sınırları, kanon altGecit ve Escape ile kapatma
  await page.goto(`${baseURL}/harita/?harita=ax24`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof haritaTamAc === 'function' && typeof aktifHarita === 'function' && aktifHarita());
  assert.equal(await page.evaluate(() => aktifHarita().id), 'ax24', '?harita=ax24 parametresi Ax-24 haritasını seçmeli');

  await page.evaluate(() => {
    const tomye = veri.haritalar.find((h) => h.id === 'tomye');
    const ilkYer = tomye.yerler.find((y) => y.tur !== 'Kıta');
    tomye.altHaritalar = [{
      id: 'alt_kanon_sehir',
      ad: `${ilkYer.ad} Merkez`,
      seviye: 'sehir',
      ust: { harita: '', yer: ilkYer.id },
      genislik: 1600,
      yukseklik: 1000,
      evren: { tur: 'sehir', donen: false },
      yerler: [{ id: 'km1', ad: 'Buz Meydanı', tur: 'Şehir', x: 50, y: 50, not: 'Kanon alt meydan' }]
    }];
    ilkYer.altGecit = { harita: 'alt_kanon_sehir', yer: 'km1' };
    haritaTamAc({ evren: 'tomye', yer: ilkYer.id });
  });
  await page.waitForSelector('#haritaTam:not([hidden]) #htBilgi:not([hidden]) [data-ht-alt-git]');
  await page.click('#haritaTam [data-ht-alt-git]');
  assert.equal(await page.evaluate(() => aktifHarita().id), 'alt_kanon_sehir', '#haritaTam içinde kanon alt haritaya inilebilmeli');
  assert.equal(await page.locator('#htAltYol').isVisible(), true);
  await page.click('#haritaTam [data-ht-alt-ust]');
  assert.equal(await page.evaluate(() => aktifHarita().id), 'tomye', 'Üst harita düğmesi kök kanon haritasına döndürmeli');

  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#haritaTam')?.hidden === true);

  const hashBaglantilar = await page.locator('a[href^="#/"]').count();
  assert.equal(hashBaglantilar, 0, 'DOM içine ham hash bağlantısı basılmamalı');
  assert.deepEqual(pageErrors, [], `Sayfa çalışma zamanı hatası olmamalı: ${pageErrors.join(' | ')}`);

  console.log('Atölye ve kanon çok seviyeli 2000×1000 harita Playwright testleri: PASS');
} finally {
  if (browser) await browser.close();
  if (server) {
    try { server.kill('SIGKILL'); } catch {}
  }
}
