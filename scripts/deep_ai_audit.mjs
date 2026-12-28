import { chromium, devices } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = (process.env.TARGET_URL || 'https://tentifor.com').replace(/\/+$/, '');
const CHECK_EN = process.env.CHECK_EN !== 'false';
const API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const OUT_DIR = './audit_output';
const SHOT_DIR = path.join(OUT_DIR, 'screenshots');

fs.mkdirSync(SHOT_DIR, { recursive: true });

if (!API_KEY) {
  console.error('HATA: GEMINI_API_KEY (veya GOOGLE_API_KEY) secret tanımlı değil.');
  console.error('GitHub Repo -> Settings -> Secrets and variables -> Actions altına GEMINI_API_KEY ekleyin.');
  process.exit(1);
}

const ROUTES = [
  { name: 'home', path: '/' },
  { name: 'fan_hub', path: '/#/fan' },
  { name: 'arsiv', path: '/#/arsiv' },
  { name: 'dunya', path: '/#/dunya' },
  { name: 'oyunlar', path: '/#/oyunlar' },
  { name: 'atolye', path: '/#/atolye' }
];

const VIEWPORTS = [
  { label: 'desktop', options: { viewport: { width: 1280, height: 800 } } },
  { label: 'mobile', options: { ...devices['Pixel 5'] } }
];

const telemetry = {
  timestamp: new Date().toISOString(),
  baseUrl: BASE_URL,
  model: MODEL,
  liveDataChecks: [],
  pages: [],
  consoleErrors: [],
  pageErrors: [],
  failedRequests: []
};

async function collectDomDiagnostics(page) {
  return page.evaluate(() => {
    const docW = document.documentElement.clientWidth;
    const scrollW = document.documentElement.scrollWidth;
    const overflowEls = [];
    for (const el of document.querySelectorAll('body *')) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && (rect.right > docW + 2 || rect.left < -2)) {
        const id = el.id ? `#${el.id}` : '';
        const cls = typeof el.className === 'string' && el.className.trim()
          ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
          : '';
        overflowEls.push(`${el.tagName.toLowerCase()}${id}${cls} (right:${Math.round(rect.right)}/${docW})`);
        if (overflowEls.length >= 8) break;
      }
    }

    const brokenImages = [];
    for (const img of document.querySelectorAll('img')) {
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) {
        brokenImages.push(img.getAttribute('src'));
      }
    }

    const marka = document.querySelector('.ust .marka');
    const markaRect = marka ? marka.getBoundingClientRect() : null;
    const brandClipped = marka ? marka.scrollWidth > marka.clientWidth + 1 : false;

    const deferredScripts = Array.from(document.querySelectorAll('script[src*="js/paket-"]')).map((s) => ({
      src: s.getAttribute('src'),
      defer: s.defer
    }));

    return {
      title: document.title,
      h1Count: document.querySelectorAll('h1').length,
      h1Texts: Array.from(document.querySelectorAll('h1')).map((h) => h.textContent.trim()).filter(Boolean),
      hasOverflow: scrollW > docW + 1,
      overflowElements: overflowEls,
      brokenImages,
      brandClipped,
      brandWidth: markaRect ? Math.round(markaRect.width) : null,
      deferredScripts,
      visibleTextSample: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 900)
    };
  });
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
          /* storage kapalıysa yoksay */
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
            /* gövde okunamazsa geç */
          }
        }
      });

      for (const route of ROUTES) {
        const target = `${BASE_URL}${route.path}`;
        try {
          await page.goto(target, { waitUntil: 'networkidle', timeout: 30000 });
          await page.waitForTimeout(1400);

          if (route.name === 'fan_hub') {
            const createBtn = page.locator('text=Yeni Evren Kur').first();
            if (await createBtn.isVisible()) {
              await createBtn.click();
              await page.waitForTimeout(900);
            }
          }

          const diag = await collectDomDiagnostics(page);
          const shotName = `${vp.label}_${route.name}.png`;
          const shotPath = path.join(SHOT_DIR, shotName);
          await page.screenshot({ path: shotPath, fullPage: true });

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
            await page.waitForTimeout(1200);
          } else {
            await page.reload({ waitUntil: 'networkidle', timeout: 30000 });
            await page.waitForTimeout(1200);
          }
          const enDiag = await collectDomDiagnostics(page);
          const shotName = `${vp.label}_en_arsiv.png`;
          await page.screenshot({ path: path.join(SHOT_DIR, shotName), fullPage: true });
          telemetry.pages.push({
            viewport: vp.label,
            route: 'en_arsiv',
            url: page.url(),
            screenshot: `screenshots/${shotName}`,
            ...enDiag
          });
        } catch (err) {
          telemetry.pages.push({
            viewport: vp.label,
            route: 'en_arsiv',
            url: `${BASE_URL}/#/arsiv`,
            error: err.message
          });
        }
      }

      await context.close();
    }
  } finally {
    await browser.close();
  }
}

function readSnippet(relPath, maxChars = 7000) {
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
      veriJsonLegacy: veri.version || null,
      veriEnJson: veriEn.surum || null
    },
    counts: {
      trKarakterSayisi: Array.isArray(veri.karakterler) ? veri.karakterler.length : 0,
      enKarakterSayisi: veriEn.karakterler ? Object.keys(veriEn.karakterler).length : 0,
      trEvrenSayisi: Array.isArray(veri.evren) ? veri.evren.length : 0,
      enEvrenSayisi: veriEn.evren ? Object.keys(veriEn.evren).length : 0,
      trZamanAdimi: Array.isArray(veri.zamanCizelgesi) ? veri.zamanCizelgesi.length : 0,
      enZamanAdimi: veriEn.zamanCizelgesi ? Object.keys(veriEn.zamanCizelgesi).length : 0
    },
    files: {
      '_headers': readSnippet('_headers', 3000),
      'server.js': readSnippet('server.js', 5500),
      'functions/_middleware.js': readSnippet('functions/_middleware.js', 4500),
      'worker/index.js': readSnippet('worker/index.js', 6500),
      'scripts/paketle.mjs_tail': fs.existsSync('scripts/paketle.mjs')
        ? fs.readFileSync('scripts/paketle.mjs', 'utf8').slice(-3500)
        : '[YOK]',
      'index.html_head_and_bottom': fs.existsSync('index.html')
        ? (() => {
            const h = fs.readFileSync('index.html', 'utf8');
            return `${h.slice(0, 4500)}\n...\n${h.slice(-3500)}`;
          })()
        : '[YOK]',
      'css/v65.css_tail': fs.existsSync('css/v65.css')
        ? fs.readFileSync('css/v65.css', 'utf8').slice(-5000)
        : '[YOK]'
    }
  };
}

async function callGemini(parts) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent?key=${encodeURIComponent(API_KEY)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 8192
      }
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 500)}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n').trim();
  if (!text) {
    throw new Error(`Gemini boş yanıt döndü: ${JSON.stringify(data).slice(0, 400)}`);
  }
  return text;
}

async function run() {
  console.log(`1/3 Canlı site taranıyor: ${BASE_URL}`);
  await crawlLiveSite();
  fs.writeFileSync(path.join(OUT_DIR, 'audit_data.json'), JSON.stringify(telemetry, null, 2));

  console.log('2/3 Görsel & UX multimodal analizi çalışıyor...');
  const visualParts = [
    {
      text: `Sen kıdemli bir Frontend UX/UI ve Erişilebilirlik denetçisisin. TentiFor (tentifor.com) kurgu evren platformunun canlı masaüstü ve mobil tam sayfa ekran görüntülerini ve DOM telemetrisini inceliyorsun.

ÖNEMLİ KURALLAR:
- Küçük görsel modellerin yaptığı gibi serif font yüzünden hayali yazım hatası uydurma; metni DOM telemetrisinden doğrula.
- Kasıtlı sola yaslı editoryal tipografiyi hata olarak yazma.
- Gerçek sorunlara odaklan: üst bar kırpılması (TentiFor logosu kesiliyor mu?), mobilde yatay taşma (overflowElements), üst üste binen öğeler, yanlış/404 ekranına düşen rotalar, çift buton kalabalığı, İngilizce modda Türkçe kalan veya bozulan kartlar, kontrast/okunabilirlik sorunları.
- Yanıtını Türkçe, maddeler hâlinde ve ekran görüntüsü dosya adlarıyla birlikte ver.

CANLI TELEMETRİ ÖZETİ:
${JSON.stringify(telemetry, null, 2)}`
    }
  ];

  for (const pageInfo of telemetry.pages) {
    if (!pageInfo.screenshot) continue;
    const fullShot = path.join(OUT_DIR, pageInfo.screenshot);
    if (!fs.existsSync(fullShot)) continue;
    visualParts.push({ text: `\n--- Ekran Görüntüsü: ${pageInfo.screenshot} (${pageInfo.viewport} / ${pageInfo.route}) ---` });
    visualParts.push({
      inlineData: {
        mimeType: 'image/png',
        data: fs.readFileSync(fullShot).toString('base64')
      }
    });
  }

  const visualFindings = await callGemini(visualParts);

  console.log('3/3 Kod, güvenlik, SEO ve kanon veri çapraz denetimi çalışıyor...');
  const repoContext = collectRepoContext();
  const finalReport = await callGemini([
    {
      text: `Sen TentiFor (tentifor.com) projesinin baş mimarı ve güvenlik/kalite denetçisisin. Az önce canlı siteden alınan görsel UX bulguları ile depo kaynak kodlarını ve veri dosyalarını çapraz denetleyerek nihai Türkçe teknik raporu hazırla.

RAPOR FORMATI:
1. **Genel Sağlık Özeti** (Sürüm tutarlılığı, canlı hata sayısı, TR/EN veri dengesi)
2. **P0 — Kritik Güvenlik / Kırılma Bulguları** (Varsa; yoksa "Temiz" yaz)
3. **P1 — Önemli UX, Görsel, SEO veya Kanon Veri Bulguları** (Dosya adı + satır/bölüm + somut çözüm)
4. **P2 — Performans & Kod Hijyeni İyileştirmeleri**
5. **Doğrulanan İyileştirmeler** (Hangi kontrollerin temiz geçtiği)

GÖRSEL VE CANLI TARAMA BULGULARI:
${visualFindings}

DEPO KOD VE VERİ BAĞLAMI:
${JSON.stringify(repoContext, null, 2)}`
    }
  ]);

  const header = `# TentiFor Derin Yapay Zeka Denetim Raporu\n- **Tarih:** ${telemetry.timestamp}\n- **Hedef:** ${BASE_URL}\n- **Model:** ${MODEL}\n\n---\n\n`;
  fs.writeFileSync(path.join(OUT_DIR, 'AI_DETAYLI_RAPOR.md'), header + finalReport + '\n');
  console.log('✓ Derin AI denetimi tamamlandı: audit_output/AI_DETAYLI_RAPOR.md');
}

run().catch((err) => {
  console.error('Denetim hatası:', err);
  process.exit(1);
});
