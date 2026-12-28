import { chromium, devices } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = (process.env.TARGET_URL || 'https://tentifor.com').replace(/\/+$/, '');
const CHECK_EN = process.env.CHECK_EN !== 'false';
const OLLAMA_URL = (process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');
const OUT_DIR = './audit_output';
const SHOT_DIR = path.join(OUT_DIR, 'screenshots');

fs.mkdirSync(SHOT_DIR, { recursive: true });

const ROUTES = [
  { name: 'home', path: '/' },
  { name: 'arsiv', path: '/#/arsiv' },
  { name: 'e24_detay', path: '/#/ev/site/e24' },
  { name: 'dunya', path: '/#/dunya' },
  { name: 'oyunlar', path: '/#/oyunlar' },
  { name: 'atolye', path: '/#/atolye' },
  { name: 'fan_studyo', path: '/#/fan' },
  { name: 'sen_profil', path: '/#/sen' },
  { name: 'terminal_404', path: '/#/olmayan-rota-testi' }
];

const VIEWPORTS = [
  { label: 'desktop', options: { viewport: { width: 1280, height: 800 } } },
  { label: 'mobile', options: { ...devices['Pixel 5'] } }
];

const telemetry = {
  timestamp: new Date().toISOString(),
  baseUrl: BASE_URL,
  localModel: 'pending',
  liveDataChecks: [],
  featureProbes: [],
  pages: [],
  consoleErrors: [],
  pageErrors: [],
  failedRequests: []
};

async function detectLocalOllamaModel() {
  const res = await fetch(`${OLLAMA_URL}/api/tags`);
  if (!res.ok) {
    throw new Error(`Yerel Ollama sunucusuna erişilemedi (${OLLAMA_URL}): HTTP ${res.status}`);
  }
  const data = await res.json();
  const models = (data.models || []).map((m) => m.name);
  if (models.length === 0) {
    throw new Error('Ollama içinde yüklü model bulunamadı.');
  }
  const preferred = models.find((m) => m.includes('qwen2.5vl'))
    || models.find((m) => m.includes('moondream'))
    || models[0];
  telemetry.localModel = preferred;
  return preferred;
}

async function askLocalOllama(model, prompt, imagePaths = [], maxTokens = 1100) {
  const images = imagePaths
    .filter((p) => fs.existsSync(p))
    .map((p) => fs.readFileSync(p).toString('base64'));

  const userMsg = { role: 'user', content: prompt };
  if (images.length > 0) userMsg.images = images;

  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      messages: [userMsg],
      options: {
        temperature: 0.2,
        num_ctx: images.length > 0 ? 4096 : 8192,
        num_predict: maxTokens
      }
    })
  });

  if (!res.ok) {
    const errTxt = await res.text();
    throw new Error(`Yerel Ollama hatası HTTP ${res.status}: ${errTxt.slice(0, 300)}`);
  }

  const data = await res.json();
  return (data.message?.content || '').trim();
}

async function collectDeepDomDiagnostics(page) {
  return page.evaluate(() => {
    const docW = document.documentElement.clientWidth;
    const scrollW = document.documentElement.scrollWidth;

    const overflowEls = [];
    const tinyTouchTargets = [];
    const tinyTexts = [];

    for (const el of document.querySelectorAll('body *')) {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;

      const id = el.id ? `#${el.id}` : '';
      const cls = typeof el.className === 'string' && el.className.trim()
        ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
        : '';
      const label = `${el.tagName.toLowerCase()}${id}${cls}`;

      if (rect.right > docW + 2 || rect.left < -2) {
        if (overflowEls.length < 10) {
          overflowEls.push(`${label} (right:${Math.round(rect.right)}/${docW})`);
        }
      }

      if (['A', 'BUTTON', 'INPUT', 'SELECT'].includes(el.tagName)) {
        if ((rect.width < 34 || rect.height < 34) && tinyTouchTargets.length < 10) {
          const txt = (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24);
          tinyTouchTargets.push(`${label} "${txt}" (${Math.round(rect.width)}x${Math.round(rect.height)}px)`);
        }
      }

      const fontSize = parseFloat(style.fontSize || '16');
      const directText = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent.trim())
        .join('');
      if (directText.length > 2 && fontSize < 11.5 && tinyTexts.length < 8) {
        tinyTexts.push(`${label} (${fontSize}px): "${directText.slice(0, 28)}"`);
      }
    }

    const brokenImages = [];
    const missingAltImages = [];
    for (const img of document.querySelectorAll('img')) {
      const src = img.getAttribute('src') || '';
      if (img.complete && img.naturalWidth === 0 && src) brokenImages.push(src);
      if (!img.hasAttribute('alt') && src) missingAltImages.push(src);
    }

    const marka = document.querySelector('.ust .marka');
    const brandClipped = marka ? marka.scrollWidth > marka.clientWidth + 1 : false;

    const navEntries = performance.getEntriesByType('navigation');
    const nav = navEntries && navEntries[0] ? navEntries[0] : null;
    const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
    const resources = performance.getEntriesByType('resource');
    const totalTransferKB = Math.round(
      resources.reduce((acc, r) => acc + (r.transferSize || r.encodedBodySize || 0), 0) / 1024
    );
    const heavyResources = resources
      .filter((r) => (r.transferSize || r.encodedBodySize || 0) > 180 * 1024)
      .map((r) => ({
        name: r.name.split('/').pop().split('?')[0],
        kb: Math.round((r.transferSize || r.encodedBodySize || 0) / 1024)
      }));

    return {
      title: document.title,
      h1Count: document.querySelectorAll('h1').length,
      h1Texts: Array.from(document.querySelectorAll('h1')).map((h) => h.textContent.trim()).filter(Boolean),
      hasOverflow: scrollW > docW + 1,
      overflowElements: overflowEls,
      tinyTouchTargets,
      tinyTexts,
      brokenImages,
      missingAltCount: missingAltImages.length,
      brandClipped,
      perf: {
        fcpMs: fcpEntry ? Math.round(fcpEntry.startTime) : null,
        domReadyMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
        totalTransferKB,
        heavyResources
      },
      visibleTextSample: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 750)
    };
  });
}

async function runInteractiveFeatureProbes(page, vpLabel) {
  if (vpLabel === 'mobile') {
    try {
      await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(800);
      const menuBtn = page.locator('button:has-text("Menü"), [aria-label*="Menü"], .alt-menu button').last();
      if (await menuBtn.isVisible()) {
        await menuBtn.click();
        await page.waitForTimeout(700);
        const shotName = 'mobile_nav_drawer_open.png';
        await page.screenshot({ path: path.join(SHOT_DIR, shotName), fullPage: false });
        telemetry.featureProbes.push({
          viewport: vpLabel,
          probe: 'mobile_menu_drawer',
          ok: true,
          screenshot: `screenshots/${shotName}`
        });
      } else {
        telemetry.featureProbes.push({ viewport: vpLabel, probe: 'mobile_menu_drawer', ok: false, reason: 'Menü butonu görünmedi' });
      }
    } catch (err) {
      telemetry.featureProbes.push({ viewport: vpLabel, probe: 'mobile_menu_drawer', ok: false, reason: err.message });
    }
  }

  try {
    await page.goto(`${BASE_URL}/#/arsiv`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    const searchInput = page.locator('input[type="search"], input[placeholder*="Ara"], input[placeholder*="ara"], #aramaGirdi').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('Zafkı');
      await page.waitForTimeout(800);
      const hasMatch = await page.evaluate(() => (document.body.innerText || '').includes('Zafkı'));
      const shotName = `${vpLabel}_search_probe.png`;
      await page.screenshot({ path: path.join(SHOT_DIR, shotName), fullPage: false });
      telemetry.featureProbes.push({
        viewport: vpLabel,
        probe: 'archive_search_zafki',
        ok: hasMatch,
        screenshot: `screenshots/${shotName}`
      });
    } else {
      telemetry.featureProbes.push({
        viewport: vpLabel,
        probe: 'archive_search_zafki',
        ok: false,
        reason: 'Arama kutusu ilk görünümde kapalı/bulunamadı'
      });
    }
  } catch (err) {
    telemetry.featureProbes.push({ viewport: vpLabel, probe: 'archive_search_zafki', ok: false, reason: err.message });
  }

  if (CHECK_EN) {
    try {
      await page.goto(`${BASE_URL}/#/arsiv`, { waitUntil: 'networkidle', timeout: 30000 });
      await page.evaluate(() => {
        try {
          localStorage.setItem('tentifor_dil', 'en');
          localStorage.setItem('tf_lang', 'en');
        } catch {
          /* ignore */
        }
      });
      const langBtn = page.locator('button:has-text("EN"), [data-dil="en"]').first();
      if (await langBtn.isVisible()) {
        await langBtn.click();
        await page.waitForTimeout(1100);
      } else {
        await page.reload({ waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(1100);
      }
      const turkishLeaks = await page.evaluate(() => {
        const txt = document.body.innerText || '';
        const trWords = ['Keşfet', 'Dünya', 'Atölye', 'Karakterler', 'Zaman çizelgesi', 'Yeni Evren Kur', 'Örnek Evrenleri Gez'];
        return trWords.filter((w) => txt.includes(w));
      });
      const shotName = `${vpLabel}_en_mode.png`;
      await page.screenshot({ path: path.join(SHOT_DIR, shotName), fullPage: false });
      telemetry.featureProbes.push({
        viewport: vpLabel,
        probe: 'english_localization',
        ok: turkishLeaks.length === 0,
        turkishLeaksDetected: turkishLeaks,
        screenshot: `screenshots/${shotName}`
      });
    } catch (err) {
      telemetry.featureProbes.push({ viewport: vpLabel, probe: 'english_localization', ok: false, reason: err.message });
    }
  }
}

async function crawlLiveSite() {
  const browser = await chromium.launch();
  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext(vp.options);
      await context.addInitScript(() => {
        try {
          localStorage.setItem('tentiforapp_tur', 'bitti');
        } catch {
          /* ignore */
        }
      });

      const page = await context.newPage();

      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          telemetry.consoleErrors.push({ viewport: vp.label, url: page.url(), text: msg.text() });
        }
      });

      page.on('pageerror', (err) => {
        telemetry.pageErrors.push({ viewport: vp.label, url: page.url(), text: err.message });
      });

      page.on('response', async (res) => {
        const url = res.url();
        if (res.status() >= 400) {
          telemetry.failedRequests.push({
            viewport: vp.label,
            pageUrl: page.url(),
            resourceUrl: url,
            status: res.status()
          });
        }
        if (url.includes('veri.json') || url.includes('veri.en.json') || url.includes('surum.json')) {
          try {
            const txt = await res.text();
            telemetry.liveDataChecks.push({
              viewport: vp.label,
              url,
              status: res.status(),
              byteLength: txt.length
            });
          } catch {
            /* ignore */
          }
        }
      });

      for (const route of ROUTES) {
        const target = `${BASE_URL}${route.path}`;
        try {
          await page.goto(target, { waitUntil: 'networkidle', timeout: 30000 });
          await page.waitForTimeout(1200);

          if (route.name === 'fan_studyo') {
            const createBtn = page.locator('text=Yeni Evren Kur').first();
            if (await createBtn.isVisible()) {
              await createBtn.click();
              await page.waitForTimeout(900);
            }
          }

          const diag = await collectDeepDomDiagnostics(page);
          const shotName = `${vp.label}_${route.name}.png`;
          // Yerel CPU VLM için net ve hızlı viewport görüntüsü al (DOM analizi tam sayfa çalışır)
          await page.screenshot({ path: path.join(SHOT_DIR, shotName), fullPage: false });

          telemetry.pages.push({
            viewport: vp.label,
            route: route.name,
            url: page.url(),
            screenshot: `screenshots/${shotName}`,
            ...diag
          });
        } catch (err) {
          telemetry.pages.push({
            viewport: vp.label,
            route: route.name,
            url: target,
            error: err.message
          });
        }
      }

      await runInteractiveFeatureProbes(page, vp.label);
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

function readSnippet(relPath, maxChars = 4500) {
  if (!fs.existsSync(relPath)) return `[YOK: ${relPath}]`;
  const txt = fs.readFileSync(relPath, 'utf8');
  return txt.length <= maxChars ? txt : `${txt.slice(0, maxChars)}\n... [KESİLDİ]`;
}

function collectRepoContext() {
  const pkg = fs.existsSync('package.json') ? JSON.parse(fs.readFileSync('package.json', 'utf8')) : {};
  const surum = fs.existsSync('surum.json') ? JSON.parse(fs.readFileSync('surum.json', 'utf8')) : {};
  const veri = fs.existsSync('veri.json') ? JSON.parse(fs.readFileSync('veri.json', 'utf8')) : {};
  const veriEn = fs.existsSync('veri.en.json') ? JSON.parse(fs.readFileSync('veri.en.json', 'utf8')) : {};

  return {
    versions: {
      packageJson: pkg.version || null,
      surumJson: surum.surum || null,
      veriJson: veri.surum || null,
      veriEnJson: veriEn.surum || null
    },
    counts: {
      trKarakter: Array.isArray(veri.karakterler) ? veri.karakterler.length : 0,
      enKarakter: veriEn.karakterler ? Object.keys(veriEn.karakterler).length : 0,
      trEvren: Array.isArray(veri.evren) ? veri.evren.length : 0,
      enEvren: veriEn.evren ? Object.keys(veriEn.evren).length : 0,
      trZaman: Array.isArray(veri.zamanCizelgesi) ? veri.zamanCizelgesi.length : 0,
      enZaman: veriEn.zamanCizelgesi ? Object.keys(veriEn.zamanCizelgesi).length : 0
    },
    files: {
      '_headers': readSnippet('_headers', 2400),
      'server.js': readSnippet('server.js', 3800),
      'functions/_middleware.js': readSnippet('functions/_middleware.js', 3200),
      'worker/index.js': readSnippet('worker/index.js', 4200),
      'js/core/00-rota.js': readSnippet('js/core/00-rota.js', 3500),
      'js/arayuz/18-gezinme.js': readSnippet('js/arayuz/18-gezinme.js', 4000),
      'css/v65.css_tail': fs.existsSync('css/v65.css') ? fs.readFileSync('css/v65.css', 'utf8').slice(-4000) : '[YOK]'
    }
  };
}

async function run() {
  const model = await detectLocalOllamaModel();
  console.log(`1/3 Yerel GitHub VLM modeli hazır: ${model} | Taranıyor: ${BASE_URL}`);
  await crawlLiveSite();

  console.log('2/3 Yerel VLM ile ekran görüntüleri tek tek inceleniyor...');
  const keyShots = [
    { file: 'screenshots/desktop_home.png', desc: 'Masaüstü Ana Sayfa (Hero, 4 sekme gezinme, vitrin)' },
    { file: 'screenshots/desktop_arsiv.png', desc: 'Masaüstü Keşfet / Evren Arşivi' },
    { file: 'screenshots/desktop_e24_detay.png', desc: 'Masaüstü Tömye (E24) Evren Okuyucu & Karakter Kartları' },
    { file: 'screenshots/desktop_fan_studyo.png', desc: 'Masaüstü Yeni Evren Kurma Stüdyosu (#/fan)' },
    { file: 'screenshots/mobile_home.png', desc: 'Mobil Ana Sayfa (Üst bar TentiFor logosu ve alt gezinme)' },
    { file: 'screenshots/mobile_nav_drawer_open.png', desc: 'Mobil Açılır Çekmece Menü' },
    { file: 'screenshots/mobile_dunya.png', desc: 'Mobil Dünya (Takvim ve harita)' },
    { file: 'screenshots/mobile_en_mode.png', desc: 'Mobil İngilizce (EN) Dil Görünümü' }
  ];

  const visualNotes = [];
  for (const item of keyShots) {
    const fullPath = path.join(OUT_DIR, item.file);
    if (!fs.existsSync(fullPath)) continue;
    console.log(`   -> İnceleniyor: ${item.file}`);
    const pageMetric = telemetry.pages.find((p) => p.screenshot === item.file)
      || telemetry.featureProbes.find((p) => p.screenshot === item.file)
      || {};

    const prompt = `Sen kıdemli bir UI/UX Tasarımcısısın. TentiFor (tentifor.com) kurgu evren platformunun "${item.desc}" ekran görüntüsünü inceliyorsun.
DOM Metrikleri: ${JSON.stringify({
  hasOverflow: pageMetric.hasOverflow,
  overflowElements: pageMetric.overflowElements,
  brandClipped: pageMetric.brandClipped,
  tinyTouchTargets: pageMetric.tinyTouchTargets,
  turkishLeaksDetected: pageMetric.turkishLeaksDetected
})}

Kısa ve net Türkçe maddelerle yaz:
1. Gördüğün yerleşim, hizalama, kırpılma veya kontrast sorunları (varsa).
2. Bu ekranı çok daha iyi hâle getirecek 2 somut UI/UX iyileştirme önerisi.`;

    const note = await askLocalOllama(model, prompt, [fullPath], 650);
    visualNotes.push(`### ${item.file} — ${item.desc}\n${note}`);
  }

  console.log('3/3 Yerel model tüm telemetri, kod ve görsel bulguları birleştiriyor...');
  const repoContext = collectRepoContext();
  const compactTelemetry = {
    versions: repoContext.versions,
    counts: repoContext.counts,
    consoleErrors: telemetry.consoleErrors,
    pageErrors: telemetry.pageErrors,
    failedRequests: telemetry.failedRequests,
    featureProbes: telemetry.featureProbes,
    pagesSummary: telemetry.pages.map((p) => ({
      viewport: p.viewport,
      route: p.route,
      title: p.title,
      h1Count: p.h1Count,
      hasOverflow: p.hasOverflow,
      overflowElements: p.overflowElements,
      brandClipped: p.brandClipped,
      tinyTouchTargetsCount: p.tinyTouchTargets?.length || 0,
      tinyTouchTargetsSample: p.tinyTouchTargets?.slice(0, 4) || [],
      tinyTextsCount: p.tinyTexts?.length || 0,
      brokenImages: p.brokenImages,
      missingAltCount: p.missingAltCount,
      perf: p.perf,
      error: p.error || null
    }))
  };

  const finalPrompt = `Sen TentiFor (tentifor.com) kurgu evren oluşturma ve arşiv platformunun Baş Ürün Mimarı ve Kalite Denetçisisin. Yerel VLM görsel incelemelerini, canlı DOM/performans telemetrisini ve depo kodlarını birleştirerek DİDİK DİDİK, somut önerilerle dolu Türkçe bir denetim raporu yaz.

RAPOR BAŞLIKLARI:
## 1. Genel Sağlık Karnesi (100 Üzerinden Puan Tablosu)
- Görünüm & Estetik, Mobil Arayüz & Başparmak Ergonomisi, Gezinme & Bilgi Mimarisi, Özellik Derinliği, Performans & Hız, Güvenlik & Kanon Veri Tutarlılığı başlıklarını puanla ve gerekçesini yaz.

## 2. Görünüm & Arayüz Bulguları ve Tasarım İyileştirme Önerileri
- Masaüstü ve mobil ekranlarda tespit edilen sorunlar + her biri için somut CSS/HTML iyileştirmesi.

## 3. Gezinme & Bilgi Mimarisi İncelemesi
- 4 ana grup (Keşfet, Dünya, Oyna, Atölye & Sen), alt rotalar, mobil çekmece menü ve 404 Kurtarma Terminali değerlendirmesi + iyileştirme önerileri.

## 4. Özellik Bazlı İnceleme & Yeni Ürün/UX Önerileri
- Arama, Yeni Evren Kurma Stüdyosu (#/fan), Örnek Evren Okuyucu (#/ev/site/e24), Oyunlar ve İngilizce (EN) modu incelemesi + kullanıcı deneyimini zirveye taşıyacak 5 somut iyileştirme önerisi.

## 5. Teknik, Performans, SEO ve Güvenlik Denetimi (P0 / P1 / P2)

## 6. Öncelikli Uygulama Yol Haritası (Hemen / Kısa Vade / Orta Vade)

---
YEREL GÖRSEL MODEL NOTLARI:
${visualNotes.join('\n\n')}

CANLI DOM, PERFORMANS VE ÖZELLİK TELEMETRİSİ:
${JSON.stringify(compactTelemetry, null, 2)}

DEPO KOD BAĞLAMI:
${JSON.stringify(repoContext.files, null, 2)}`;

  const finalReport = await askLocalOllama(model, finalPrompt, [], 3200);

  fs.writeFileSync(path.join(OUT_DIR, 'audit_data.json'), JSON.stringify(telemetry, null, 2));
  const header = `# TentiFor Yerel GitHub AI Kapsamlı Denetim Raporu\n- **Tarih:** ${telemetry.timestamp}\n- **Hedef:** ${BASE_URL}\n- **Yerel Model:** \`${model}\` (GitHub Runner İçi — Harici API Yok)\n\n---\n\n`;
  fs.writeFileSync(path.join(OUT_DIR, 'AI_DETAYLI_RAPOR.md'), header + finalReport + '\n');
  console.log('✓ Yerel GitHub AI denetimi tamamlandı: audit_output/AI_DETAYLI_RAPOR.md');
}

run().catch((err) => {
  console.error('Denetim hatası:', err);
  process.exit(1);
});
