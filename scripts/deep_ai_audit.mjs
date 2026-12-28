import { chromium, devices } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = (process.env.TARGET_URL || 'https://tentifor.com').replace(/\/+$/, '');
const CHECK_EN = process.env.CHECK_EN !== 'false';
const GEMINI_KEY = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
const GITHUB_TOKEN = (process.env.GITHUB_TOKEN || '').trim();
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const OUT_DIR = './audit_output';
const SHOT_DIR = path.join(OUT_DIR, 'screenshots');

fs.mkdirSync(SHOT_DIR, { recursive: true });

if (!GEMINI_KEY && !GITHUB_TOKEN) {
  console.error('HATA: Ne GEMINI_API_KEY ne de GITHUB_TOKEN bulundu.');
  process.exit(1);
}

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
  activeEngine: 'pending',
  liveDataChecks: [],
  featureProbes: [],
  pages: [],
  consoleErrors: [],
  pageErrors: [],
  failedRequests: []
};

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
      visibleTextSample: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 800)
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
        } catch (_err) {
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
        } catch (_err) {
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
          } catch (_err) {
            /* ignore */
          }
        }
      });

      for (const route of ROUTES) {
        const target = `${BASE_URL}${route.path}`;
        try {
          await page.goto(target, { waitUntil: 'networkidle', timeout: 30000 });
          await page.waitForTimeout(1300);

          if (route.name === 'fan_studyo') {
            const createBtn = page.locator('text=Yeni Evren Kur').first();
            if (await createBtn.isVisible()) {
              await createBtn.click();
              await page.waitForTimeout(900);
            }
          }

          const diag = await collectDeepDomDiagnostics(page);
          const shotName = `${vp.label}_${route.name}.png`;
          await page.screenshot({ path: path.join(SHOT_DIR, shotName), fullPage: true });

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

function readSnippet(relPath, maxChars = 6500) {
  if (!fs.existsSync(relPath)) return `[YOK: ${relPath}]`;
  const txt = fs.readFileSync(relPath, 'utf8');
  return txt.length <= maxChars ? txt : `${txt.slice(0, maxChars)}\n... [KESİLDİ: toplam ${txt.length} karakter]`;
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
      '_headers': readSnippet('_headers', 2800),
      'server.js': readSnippet('server.js', 5000),
      'functions/_middleware.js': readSnippet('functions/_middleware.js', 4000),
      'worker/index.js': readSnippet('worker/index.js', 5500),
      'js/core/00-rota.js': readSnippet('js/core/00-rota.js', 4500),
      'js/arayuz/18-gezinme.js': readSnippet('js/arayuz/18-gezinme.js', 5500),
      'css/v65.css_tail': fs.existsSync('css/v65.css') ? fs.readFileSync('css/v65.css', 'utf8').slice(-5500) : '[YOK]'
    }
  };
}

function collectScreenshotItems(filterFn) {
  const highPriority = new Set(['home', 'arsiv', 'e24_detay', 'fan_studyo', 'mobile_menu_drawer', 'english_localization']);
  const items = [];
  for (const item of [...telemetry.pages, ...telemetry.featureProbes]) {
    if (!item.screenshot || !filterFn(item)) continue;
    const fullPath = path.join(OUT_DIR, item.screenshot);
    if (!fs.existsSync(fullPath)) continue;
    const key = item.route || item.probe || '';
    items.push({
      label: `${item.screenshot} (${item.viewport} / ${key})`,
      base64: fs.readFileSync(fullPath).toString('base64'),
      highDetail: highPriority.has(key)
    });
  }
  return items;
}

let geminiDisabled = false;

async function callGeminiDirect(promptText, images) {
  const isVertexExpress = GEMINI_KEY.startsWith('AQ.');
  const endpoint = isVertexExpress
    ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(GEMINI_KEY)}`
    : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(GEMINI_KEY)}`;

  const parts = [{ text: promptText }];
  for (const img of images) {
    parts.push({ text: `\n--- Görsel: ${img.label} ---` });
    parts.push({ inlineData: { mimeType: 'image/png', data: img.base64 } });
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: { temperature: 0.25, maxOutputTokens: 8192 }
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    const err = new Error(`Gemini HTTP ${res.status}: ${errText.slice(0, 300)}`);
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n').trim();
  if (!text) throw new Error('Gemini boş yanıt döndü');
  telemetry.activeEngine = `Gemini (${GEMINI_MODEL})`;
  return text;
}

async function callGitHubModels(promptText, images) {
  const candidates = ['openai/gpt-4o', 'openai/gpt-4o-mini'];
  let lastErr = null;

  for (const modelName of candidates) {
    const content = [{ type: 'text', text: promptText }];
    for (const img of images) {
      content.push({ type: 'text', text: `\n--- Görsel: ${img.label} ---` });
      content.push({
        type: 'image_url',
        image_url: {
          url: `data:image/png;base64,${img.base64}`,
          detail: img.highDetail ? 'high' : 'low'
        }
      });
    }

    const res = await fetch('https://models.github.ai/inference/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GITHUB_TOKEN}`
      },
      body: JSON.stringify({
        model: modelName,
        temperature: 0.25,
        max_tokens: 4096,
        messages: [{ role: 'user', content }]
      })
    });

    if (res.ok) {
      const data = await res.json();
      const text = data.choices?.[0]?.message?.content?.trim();
      if (text) {
        telemetry.activeEngine = `GitHub Models (${modelName})`;
        return text;
      }
    } else {
      const errText = await res.text();
      lastErr = new Error(`GitHub Models (${modelName}) HTTP ${res.status}: ${errText.slice(0, 300)}`);
      console.warn(lastErr.message);
    }
  }

  throw lastErr || new Error('GitHub Models yanıt vermedi');
}

async function callMultimodalAI(promptText, images = []) {
  if (GEMINI_KEY && !geminiDisabled) {
    try {
      return await callGeminiDirect(promptText, images);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        geminiDisabled = true;
        console.log('• Gemini anahtarı yetki/faturalandırma sınırına takıldı; ücretsiz GitHub Models Vision motoruna geçiliyor...');
      } else {
        console.warn('• Gemini çağrısı başarısız, GitHub Models yedek motoruna geçiliyor:', err.message);
      }
    }
  }

  if (!GITHUB_TOKEN) {
    throw new Error('Yedek GITHUB_TOKEN bulunamadı.');
  }
  return callGitHubModels(promptText, images);
}

async function run() {
  console.log(`1/4 Canlı site, tüm rotalar ve etkileşimli özellikler taranıyor: ${BASE_URL}`);
  await crawlLiveSite();

  console.log('2/4 Aşama 1A — Masaüstü Görünüm, Tipografi ve Arayüz analizi...');
  const desktopPrompt = `Sen ödüllü bir Dijital Ürün Tasarımcısı ve Frontend UX Mimarı olarak TentiFor (tentifor.com) kurgu evren platformunun MASAÜSTÜ (1280x800) ekran görüntülerini ve DOM metriklerini didik didik inceliyorsun.

GÖREVİN:
1. Görsel hiyerarşi, tipografi, kart yoğunluğu, boşluk (whitespace) dengesi, renk kontrastı ve bölüm geçişlerini tek tek incele.
2. DOM metriklerindeki hataları (overflow, kırık görsel, eksik alt etiketi, çift H1) ekran görüntüleriyle doğrula.
3. SADECE HATA BULMA — her bölüm için "Bunu 10/10 seviyeye çıkarmak için somut UI/UX iyileştirme önerisi" yaz (CSS/yerleşim önerisiyle birlikte).
4. Serif fontlardan hayali yazım hatası uydurma; metni telemetriden doğrula.

MASAÜSTÜ TELEMETRİ:
${JSON.stringify({
  pages: telemetry.pages.filter((p) => p.viewport === 'desktop'),
  probes: telemetry.featureProbes.filter((p) => p.viewport === 'desktop')
}, null, 2)}`;

  const desktopReport = await callMultimodalAI(
    desktopPrompt,
    collectScreenshotItems((x) => x.viewport === 'desktop')
  );

  console.log('3/4 Aşama 1B — Mobil Görünüm, Başparmak Ergonomisi ve Çekmece Menü analizi...');
  const mobilePrompt = `Sen Mobil UX Uzmanı olarak TentiFor (tentifor.com) platformunun MOBİL (Pixel 5) tam sayfa ve etkileşimli ekran görüntülerini inceliyorsun.

GÖREVİN:
1. Üst bar (TentiFor logosu kesiliyor mu, butonlar sıkışıyor mu?), alt gezinme çubuğu ve açılır çekmece menüyü incele.
2. Telemetrideki tinyTouchTargets (<34px dokunma hedefleri), tinyTexts (<11.5px yazılar) ve overflowElements listesini yorumla.
3. Tek elle mobil kullanımda (başparmak bölgesi) kullanıcıyı yoran yerleri bul ve somut mobil arayüz iyileştirme önerileri ver.

MOBİL TELEMETRİ:
${JSON.stringify({
  pages: telemetry.pages.filter((p) => p.viewport === 'mobile'),
  probes: telemetry.featureProbes.filter((p) => p.viewport === 'mobile')
}, null, 2)}`;

  const mobileReport = await callMultimodalAI(
    mobilePrompt,
    collectScreenshotItems((x) => x.viewport === 'mobile')
  );

  console.log('4/4 Aşama 2 — Gezinme, Özellikler, Kod, Performans ve Nihai İyileştirme Raporu...');
  const repoContext = collectRepoContext();
  const finalPrompt = `Sen TentiFor (tentifor.com) projesinin Baş Ürün Mimarı ve Kalite Denetçisisin. Masaüstü görsel analizini, mobil UX analizini, özellik testlerini (arama, stüdyo kurulumu, evren okuyucu, 404 terminali, İngilizce modu) ve depo kaynak kodlarını birleştirerek KAPSAMLI, DİDİK DİDİK bir Türkçe rapor hazırla.

RAPORDA MUTLAKA ŞU BAŞLIKLAR OLSUN:
## 1. Genel Sağlık Karnesi (100 Üzerinden Puanlama Tablosu)
- Görünüm & Estetik, Mobil Arayüz & Ergonomi, Gezinme & Bilgi Mimarisi, Özellik Derinliği, Performans & Hız, Güvenlik & Kanon Veri Tutarlılığı başlıklarını 100 üzerinden puanla ve 1 cümle gerekçe yaz.

## 2. Görünüm & Arayüz Bulguları ve Tasarım İyileştirme Önerileri
- Masaüstü ve mobilde tespit edilen somut arayüz sorunları + her biri için CSS/HTML seviyesinde net iyileştirme önerisi.

## 3. Gezinme & Bilgi Mimarisi İncelemesi
- 4 ana grup (Keşfet, Dünya, Oyna, Atölye & Sen), alt rotalar (#/arsiv, #/ev/site/e24, #/dunya, #/oyunlar, #/atolye, #/fan, #/sen), mobil çekmece menü ve 404 Kurtarma Terminali akışlarının değerlendirmesi ve iyileştirme fikirleri.

## 4. Özellik Bazlı İnceleme & Yeni Özellik/UX Önerileri
- Arama deneyimi, Yeni Evren Kurma Stüdyosu (#/fan), Örnek Evren Okuyucu (#/ev/site/e24), Oyunlar ve İngilizce (EN) dil desteği. Mevcut özelliklerin eksikleri + kullanıcıyı içeride tutacak yüksek etkili 5 somut ürün iyileştirme önerisi.

## 5. Teknik, Performans, SEO ve Güvenlik Denetimi (P0 / P1 / P2)
- FCP/KB boyutları, paket-1..5.js yükü, CSP/headers, Worker ve veri tutarlılığı kontrolleri.

## 6. Öncelikli Uygulama Yol Haritası (Hemen / Kısa Vade / Orta Vade)

---
MASAÜSTÜ ANALİZİ:
${desktopReport}

MOBİL ANALİZİ:
${mobileReport}

ÖZELLİK PROBLARI & HATA TELEMETRİSİ:
${JSON.stringify({
  liveDataChecks: telemetry.liveDataChecks,
  featureProbes: telemetry.featureProbes,
  consoleErrors: telemetry.consoleErrors,
  pageErrors: telemetry.pageErrors,
  failedRequests: telemetry.failedRequests
}, null, 2)}

DEPO KOD & VERİ BAĞLAMI:
${JSON.stringify(repoContext, null, 2)}`;

  const finalReport = await callMultimodalAI(finalPrompt, []);

  fs.writeFileSync(path.join(OUT_DIR, 'audit_data.json'), JSON.stringify(telemetry, null, 2));
  const header = `# TentiFor Kapsamlı UX, Arayüz, Gezinme ve Özellik Denetim Raporu\n- **Tarih:** ${telemetry.timestamp}\n- **Hedef:** ${BASE_URL}\n- **Analiz Motoru:** ${telemetry.activeEngine}\n\n---\n\n`;
  fs.writeFileSync(path.join(OUT_DIR, 'AI_DETAYLI_RAPOR.md'), header + finalReport + '\n');
  console.log('✓ Didik didik denetim tamamlandı:', telemetry.activeEngine);
}

run().catch((err) => {
  console.error('Denetim hatası:', err);
  process.exit(1);
});
