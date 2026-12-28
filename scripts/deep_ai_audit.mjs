import { chromium, devices } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = (process.env.TARGET_URL || 'https://tentifor.com').replace(/\/+$/, '');
const CHECK_EN = process.env.CHECK_EN !== 'false';
const OLLAMA_URL = (process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');
const PREFERRED_MODEL = (process.env.OLLAMA_MODEL || '').trim();
const NUM_CTX = 4096;
const NUM_CTX_WARN_RATIO = 0.85;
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
  { label: 'desktop', displayName: 'Masaüstü', options: { viewport: { width: 1280, height: 800 } } },
  { label: 'mobile', displayName: 'Mobil', options: { ...devices['Pixel 5'] } }
];

const telemetry = {
  timestamp: new Date().toISOString(),
  baseUrl: BASE_URL,
  localModel: 'pending',
  numCtx: NUM_CTX,
  pages: [],
  featureProbes: [],
  consoleErrors: [],
  pageErrors: [],
  failedRequests: [],
  modelLogs: []
};

function mdEscape(val) {
  return String(val ?? '')
    .replace(/\r?\n+/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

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
  const chosen = (PREFERRED_MODEL && models.find((m) => m === PREFERRED_MODEL || m.startsWith(PREFERRED_MODEL)))
    || models.find((m) => m.includes('qwen2.5vl'))
    || models.find((m) => m.includes('moondream'))
    || models[0];
  telemetry.localModel = chosen;
  return chosen;
}

async function askLocalOllamaOnScreenshot(model, label, prompt, viewportShotPath) {
  const images = fs.existsSync(viewportShotPath)
    ? [fs.readFileSync(viewportShotPath).toString('base64')]
    : [];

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
        num_ctx: NUM_CTX,
        num_predict: 600
      }
    })
  });

  if (!res.ok) {
    const errTxt = await res.text();
    throw new Error(`Yerel Ollama hatası HTTP ${res.status}: ${errTxt.slice(0, 300)}`);
  }

  const data = await res.json();
  const promptEvalCount = Number(data.prompt_eval_count || 0);
  const evalCount = Number(data.eval_count || 0);
  const ratio = promptEvalCount / NUM_CTX;
  const nearLimit = promptEvalCount >= Math.floor(NUM_CTX * NUM_CTX_WARN_RATIO);

  console.log(
    `   [Ollama] ${label} -> prompt_eval_count=${promptEvalCount}/${NUM_CTX} (%${Math.round(ratio * 100)}), eval_count=${evalCount}`
  );
  if (nearLimit) {
    console.warn(
      `   [UYARI] ${label}: prompt_eval_count (${promptEvalCount}) num_ctx (${NUM_CTX}) sınırına yaklaştı!`
    );
  }

  telemetry.modelLogs.push({
    target: label,
    promptEvalCount,
    evalCount,
    numCtx: NUM_CTX,
    usagePercent: Math.round(ratio * 100),
    nearCtxLimit: nearLimit
  });

  return (data.message?.content || '').trim();
}

async function createFreshPage(browser, vp) {
  const context = await browser.newContext(vp.options);
  await context.addInitScript(() => {
    try {
      localStorage.setItem('tentiforapp_tur', 'bitti');
    } catch {
      /* storage kapalıysa yoksay */
    }
  });
  const page = await context.newPage();
  return { context, page };
}

function attachPageListeners(page, routePath, vpDisplayName) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      telemetry.consoleErrors.push({
        route: routePath,
        viewport: vpDisplayName,
        url: page.url(),
        text: msg.text()
      });
    }
  });

  page.on('pageerror', (err) => {
    telemetry.pageErrors.push({
      route: routePath,
      viewport: vpDisplayName,
      url: page.url(),
      text: err.message
    });
  });

  page.on('response', (res) => {
    const status = res.status();
    if (status >= 400) {
      telemetry.failedRequests.push({
        route: routePath,
        viewport: vpDisplayName,
        pageUrl: page.url(),
        resourceUrl: res.url(),
        status
      });
    }
  });
}

async function collectDomDiagnostics(page) {
  return page.evaluate(() => {
    function isVisible(el) {
      if (!el) return false;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity || '1') === 0) {
        return false;
      }
      if (
        style.position !== 'fixed' &&
        style.position !== 'sticky' &&
        el.offsetParent === null &&
        el.tagName !== 'BODY' &&
        el.tagName !== 'HTML'
      ) {
        return false;
      }
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    }

    function describeEl(el) {
      const id = el.id ? `#${el.id}` : '';
      const cls = typeof el.className === 'string' && el.className.trim()
        ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
        : '';
      return `${el.tagName.toLowerCase()}${id}${cls}`;
    }

    const docW = document.documentElement.clientWidth;
    const scrollW = document.documentElement.scrollWidth;

    const overflowEls = [];
    for (const el of document.querySelectorAll('body *')) {
      if (!isVisible(el)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.right > docW + 2 || rect.left < -2) {
        overflowEls.push(`${describeEl(el)} (right:${Math.round(rect.right)}px / viewport:${docW}px)`);
        if (overflowEls.length >= 10) break;
      }
    }

    // Yalnızca görünür H1 öğeleri
    const visibleH1s = Array.from(document.querySelectorAll('h1')).filter((h) => isVisible(h));
    const h1Texts = visibleH1s.map((h) => (h.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean);

    // Yalnızca görünür etkileşimli öğeler — sınırsız sayılır
    const interactiveSelectors = 'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])';
    const tinyTouchTargets = [];
    for (const el of document.querySelectorAll(interactiveSelectors)) {
      if (!isVisible(el)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 36 || rect.height < 36) {
        const txt = (el.textContent || el.getAttribute('aria-label') || el.getAttribute('title') || '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 28);
        tinyTouchTargets.push({
          selector: describeEl(el),
          label: txt || '(etiketsiz)',
          width: Math.round(rect.width),
          height: Math.round(rect.height)
        });
      }
    }

    // Kırık görseller (görünür veya src tanımlı)
    const brokenImages = [];
    for (const img of document.querySelectorAll('img')) {
      const src = img.getAttribute('src') || '';
      if (src && img.complete && img.naturalWidth === 0) {
        brokenImages.push(src);
      }
    }

    // Kesilen logo kontrolü: .ust .marka ve tüm alt öğeleri
    const marka = document.querySelector('.ust .marka');
    let brandClipped = false;
    const brandClipEvidence = [];
    if (marka && isVisible(marka)) {
      const markaRect = marka.getBoundingClientRect();
      const markaTargets = [marka, ...marka.querySelectorAll('*')];
      for (const el of markaTargets) {
        if (!isVisible(el)) continue;
        const st = window.getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const horizOverflow = el.scrollWidth > el.clientWidth + 1;
        const outsideParent = r.right > markaRect.right + 1 || r.left < markaRect.left - 1;
        const ellipsisActive = st.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth;
        if (horizOverflow || outsideParent || ellipsisActive) {
          brandClipped = true;
          brandClipEvidence.push(
            `${describeEl(el)} clientWidth=${el.clientWidth}px, scrollWidth=${el.scrollWidth}px, text="${(el.textContent || '').trim()}"`
          );
        }
      }
      const brandText = (marka.textContent || '').replace(/\s+/g, '').trim();
      if (!brandClipped && brandText.length >= 6 && markaRect.width < 64) {
        brandClipped = true;
        brandClipEvidence.push(
          `a.marka genişliği çok dar: ${Math.round(markaRect.width)}px (metin: "${brandText}")`
        );
      }
    }

    // Performans metrikleri (her rota taze context'te açıldığı için temiz ölçülür)
    const nav = performance.getEntriesByType('navigation')[0] || null;
    const fcp = performance.getEntriesByName('first-contentful-paint')[0] || null;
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
      h1Count: visibleH1s.length,
      h1Texts,
      hasOverflow: scrollW > docW + 1,
      overflowElements: overflowEls,
      tinyTouchTargetsTotal: tinyTouchTargets.length,
      tinyTouchTargets,
      brokenImages,
      brandClipped,
      brandClipEvidence,
      perf: {
        fcpMs: fcp ? Math.round(fcp.startTime) : null,
        domReadyMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
        loadMs: nav ? Math.round(nav.loadEventEnd) : null,
        totalTransferKB,
        heavyResources
      }
    };
  });
}

async function auditSingleRoute(browser, vp, route) {
  const { context, page } = await createFreshPage(browser, vp);
  attachPageListeners(page, route.path, vp.displayName);

  const target = `${BASE_URL}${route.path}`;
  try {
    const response = await page.goto(target, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1100);

    const httpStatus = response ? response.status() : null;
    if (httpStatus && httpStatus >= 400) {
      telemetry.failedRequests.push({
        route: route.path,
        viewport: vp.displayName,
        pageUrl: page.url(),
        resourceUrl: target,
        status: httpStatus
      });
    }

    const diag = await collectDomDiagnostics(page);
    const viewportShot = `${vp.label}_${route.name}_viewport.png`;
    const fullShot = `${vp.label}_${route.name}_full.png`;

    await page.screenshot({ path: path.join(SHOT_DIR, viewportShot), fullPage: false });
    await page.screenshot({ path: path.join(SHOT_DIR, fullShot), fullPage: true });

    telemetry.pages.push({
      viewportKey: vp.label,
      viewport: vp.displayName,
      routeName: route.name,
      route: route.path,
      url: page.url(),
      httpStatus,
      viewportScreenshot: `screenshots/${viewportShot}`,
      fullScreenshot: `screenshots/${fullShot}`,
      ...diag
    });
  } catch (err) {
    telemetry.pages.push({
      viewportKey: vp.label,
      viewport: vp.displayName,
      routeName: route.name,
      route: route.path,
      url: target,
      error: err.message
    });
  } finally {
    await context.close();
  }
}

async function runFanStudioProbe(browser, vp) {
  const routePath = '/#/fan';
  const { context, page } = await createFreshPage(browser, vp);
  attachPageListeners(page, routePath, vp.displayName);

  try {
    await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);

    const beforeState = await page.evaluate(() => {
      function isVisible(el) {
        const s = window.getComputedStyle(el);
        if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity || '1') === 0) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      }
      const visibleInputs = Array.from(document.querySelectorAll('main input, main textarea, main select')).filter(isVisible).length;
      const kurucuEl = document.querySelector('#kurucu, [data-kurucu], .kurucu, .studyo-kurucu');
      return {
        visibleInputs,
        kurucuPanelVisible: Boolean(kurucuEl && isVisible(kurucuEl))
      };
    });

    const createBtn = page
      .locator('button:has-text("Yeni Evren Kur"), a:has-text("Yeni Evren Kur"), [role="button"]:has-text("Yeni Evren Kur")')
      .first();

    if (!(await createBtn.isVisible())) {
      const shot = `${vp.label}_fan_kurucu_probe.png`;
      await page.screenshot({ path: path.join(SHOT_DIR, shot), fullPage: false });
      telemetry.featureProbes.push({
        probe: 'Fan Stüdyosu — Yeni Evren Kur -> Kurucu',
        route: routePath,
        viewportKey: vp.label,
        viewport: vp.displayName,
        status: 'başarısız',
        ok: false,
        evidence: '"Yeni Evren Kur" düğmesi #/fan rotasında görünür bulunamadı.',
        viewportScreenshot: `screenshots/${shot}`
      });
      return;
    }

    await createBtn.click();
    await page.waitForTimeout(1000);

    const afterState = await page.evaluate(() => {
      function isVisible(el) {
        const s = window.getComputedStyle(el);
        if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity || '1') === 0) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      }
      const visibleInputs = Array.from(document.querySelectorAll('main input, main textarea, main select')).filter(isVisible).length;
      const kurucuEl = document.querySelector('#kurucu, [data-kurucu], .kurucu, .studyo-kurucu');
      const kurucuPanelVisible = Boolean(kurucuEl && isVisible(kurucuEl));
      const headings = Array.from(document.querySelectorAll('main h1, main h2, main h3, main legend, main label'))
        .filter(isVisible)
        .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      const hasKurucuWord = headings.some((t) => /kurucu|evren adı|yeni evren/i.test(t));
      return {
        hash: location.hash,
        visibleInputs,
        kurucuPanelVisible,
        hasKurucuWord,
        headingsSample: headings.slice(0, 5)
      };
    });

    const opened = afterState.kurucuPanelVisible
      || afterState.visibleInputs > beforeState.visibleInputs
      || /kurucu/i.test(afterState.hash)
      || (afterState.hasKurucuWord && afterState.visibleInputs > 0);

    const shot = `${vp.label}_fan_kurucu_probe.png`;
    await page.screenshot({ path: path.join(SHOT_DIR, shot), fullPage: false });

    telemetry.featureProbes.push({
      probe: 'Fan Stüdyosu — Yeni Evren Kur -> Kurucu',
      route: routePath,
      viewportKey: vp.label,
      viewport: vp.displayName,
      status: opened ? 'başarılı' : 'başarısız',
      ok: opened,
      evidence: opened
        ? `"Yeni Evren Kur" tıklandı -> Kurucu açıldı (görünür alan: ${beforeState.visibleInputs} -> ${afterState.visibleInputs}, başlıklar: ${afterState.headingsSample.join(' / ') || afterState.hash}).`
        : `"Yeni Evren Kur" tıklandı ancak Kurucu açılmadı (görünür alan: ${beforeState.visibleInputs} -> ${afterState.visibleInputs}, hash: ${afterState.hash}).`,
      viewportScreenshot: `screenshots/${shot}`
    });
  } catch (err) {
    telemetry.featureProbes.push({
      probe: 'Fan Stüdyosu — Yeni Evren Kur -> Kurucu',
      route: routePath,
      viewportKey: vp.label,
      viewport: vp.displayName,
      status: 'başarısız',
      ok: false,
      evidence: `Çalışma hatası: ${err.message}`
    });
  } finally {
    await context.close();
  }
}

async function runSearchProbe(browser, vp) {
  const routePath = '/#/arsiv';
  const { context, page } = await createFreshPage(browser, vp);
  attachPageListeners(page, routePath, vp.displayName);

  try {
    await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);

    let searchInput = page
      .locator('input[type="search"], input[placeholder*="Ara"], input[placeholder*="ara"], #aramaGirdi, [data-arama-girdi]')
      .first();

    if (!(await searchInput.isVisible())) {
      const openBtn = page.locator('button:has-text("Ara"), [aria-label*="Ara"], #aramaAcBtn').first();
      if (await openBtn.isVisible()) {
        await openBtn.click();
        await page.waitForTimeout(500);
      }
    }

    if (!(await searchInput.isVisible())) {
      const shot = `${vp.label}_search_probe.png`;
      await page.screenshot({ path: path.join(SHOT_DIR, shot), fullPage: false });
      telemetry.featureProbes.push({
        probe: 'Arşiv Arama ("Zafkı")',
        route: routePath,
        viewportKey: vp.label,
        viewport: vp.displayName,
        status: 'başarısız',
        ok: false,
        evidence: 'Görünür arama giriş kutusu (#/arsiv) bulunamadı.',
        viewportScreenshot: `screenshots/${shot}`
      });
      return;
    }

    await searchInput.fill('Zafkı');
    await page.waitForTimeout(850);

    const searchResultCheck = await page.evaluate(() => {
      function isVisible(el) {
        const s = window.getComputedStyle(el);
        if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity || '1') === 0) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      }

      const containerSelectors = [
        '#aramaSonuc',
        '#aramaSonuclari',
        '.arama-sonuc',
        '.arama-sonuclar',
        '.arama-liste',
        '[data-arama-sonuc]',
        '[role="listbox"]',
        '[aria-live]',
        '.arsiv-liste',
        '.kart-liste'
      ];

      const matches = [];
      let usedContainer = '';

      for (const sel of containerSelectors) {
        const containers = Array.from(document.querySelectorAll(sel)).filter(isVisible);
        for (const box of containers) {
          const items = Array.from(box.querySelectorAll('li, article, a, button, [role="option"], .kart, .sonuc-item, [data-id], div'))
            .filter((el) => {
              if (!isVisible(el)) return false;
              if (el.closest('header, nav, footer')) return false;
              if (el.matches('input, textarea') || el.querySelector('input, textarea')) return false;
              return true;
            });

          for (const item of items) {
            const txt = (item.innerText || '').replace(/\s+/g, ' ').trim();
            if (txt.length >= 4 && txt.length <= 260 && txt.toLocaleLowerCase('tr-TR').includes('zafkı')) {
              if (!matches.includes(txt)) {
                matches.push(txt);
                if (!usedContainer) usedContainer = sel;
              }
            }
          }
        }
        if (matches.length > 0) break;
      }

      // Özel sonuç kapsayıcısı yoksa <main> içinde arama kutusu dışındaki görünür sonuç kartlarını tara
      if (matches.length === 0) {
        const mainItems = Array.from(document.querySelectorAll('main li, main article, main .kart, main [data-id], main a'))
          .filter((el) => {
            if (!isVisible(el)) return false;
            if (el.closest('header, nav, footer')) return false;
            if (el.matches('input, textarea') || el.querySelector('input, textarea')) return false;
            return true;
          });
        for (const item of mainItems) {
          const txt = (item.innerText || '').replace(/\s+/g, ' ').trim();
          if (txt.length >= 4 && txt.length <= 260 && txt.toLocaleLowerCase('tr-TR').includes('zafkı')) {
            if (!matches.includes(txt)) {
              matches.push(txt);
              usedContainer = 'main (görünür sonuç öğeleri)';
            }
          }
        }
      }

      return {
        usedContainer,
        matchCount: matches.length,
        sampleMatches: matches.slice(0, 3)
      };
    });

    const shot = `${vp.label}_search_probe.png`;
    await page.screenshot({ path: path.join(SHOT_DIR, shot), fullPage: false });

    const ok = searchResultCheck.matchCount > 0;
    telemetry.featureProbes.push({
      probe: 'Arşiv Arama ("Zafkı")',
      route: routePath,
      viewportKey: vp.label,
      viewport: vp.displayName,
      status: ok ? 'başarılı' : 'başarısız',
      ok,
      evidence: ok
        ? `Görünür sonuç listesinde (${searchResultCheck.usedContainer}) ${searchResultCheck.matchCount} eşleşme bulundu: "${searchResultCheck.sampleMatches[0]}".`
        : 'Arama kutusuna "Zafkı" yazıldı ancak görünür sonuç listesinde eşleşen öğe bulunamadı.',
      viewportScreenshot: `screenshots/${shot}`
    });
  } catch (err) {
    telemetry.featureProbes.push({
      probe: 'Arşiv Arama ("Zafkı")',
      route: routePath,
      viewportKey: vp.label,
      viewport: vp.displayName,
      status: 'başarısız',
      ok: false,
      evidence: `Çalışma hatası: ${err.message}`
    });
  } finally {
    await context.close();
  }
}

async function runEnglishProbe(browser, vp) {
  const routePath = '/#/arsiv';
  if (!CHECK_EN) {
    telemetry.featureProbes.push({
      probe: 'İngilizce (EN) Dil Geçişi',
      route: routePath,
      viewportKey: vp.label,
      viewport: vp.displayName,
      status: 'test edilemedi',
      ok: null,
      evidence: 'CHECK_EN=false ile devre dışı bırakıldı.'
    });
    return;
  }

  const { context, page } = await createFreshPage(browser, vp);
  attachPageListeners(page, routePath, vp.displayName);

  try {
    await page.goto(`${BASE_URL}${routePath}`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);

    const beforeState = await page.evaluate(() => ({
      lang: (document.documentElement.lang || '').toLowerCase(),
      dilStorage: localStorage.getItem('tentifor_dil') || localStorage.getItem('tf_lang') || '',
      text: (document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 1500)
    }));

    async function findVisibleEnButton() {
      const byId = page.locator('#tfDilBtn').first();
      if (await byId.isVisible()) return byId;

      const candidates = page.locator('button, a, [role="button"]');
      const count = await candidates.count();
      for (let i = 0; i < count; i++) {
        const el = candidates.nth(i);
        if (!(await el.isVisible())) continue;
        const txt = ((await el.textContent()) || '').trim();
        if (/^EN$/i.test(txt)) return el;
      }
      return null;
    }

    let enBtn = await findVisibleEnButton();
    let openedToolsMenu = false;

    if (!enBtn) {
      const toolsBtn = page.locator('button:has-text("Araçlar"), [aria-label*="Araçlar"], [role="button"]:has-text("Araçlar")').first();
      if (await toolsBtn.isVisible()) {
        await toolsBtn.click();
        openedToolsMenu = true;
        await page.waitForTimeout(600);
        enBtn = await findVisibleEnButton();
      }
    }

    if (!enBtn) {
      const shot = `${vp.label}_en_mode.png`;
      await page.screenshot({ path: path.join(SHOT_DIR, shot), fullPage: false });
      telemetry.featureProbes.push({
        probe: 'İngilizce (EN) Dil Geçişi',
        route: routePath,
        viewportKey: vp.label,
        viewport: vp.displayName,
        status: 'test edilemedi',
        ok: null,
        evidence: `#tfDilBtn veya tam eşleşen "EN" düğmesi görünür bulunamadı (Araçlar menüsü kontrol edildi: ${openedToolsMenu ? 'evet' : 'buton yok'}).`,
        viewportScreenshot: `screenshots/${shot}`
      });
      return;
    }

    await enBtn.click();
    await page.waitForTimeout(1200);

    const afterState = await page.evaluate(() => {
      const txt = (document.body.innerText || '').replace(/\s+/g, ' ').trim();
      const trLeakCandidates = ['Keşfet', 'Dünya', 'Atölye', 'Karakterler', 'Zaman çizelgesi', 'Yeni Evren Kur', 'Örnek Evrenleri Gez'];
      const enMarkers = ['Explore', 'World', 'Play', 'Studio', 'Characters', 'Timeline', 'Library', 'Tömye'];
      return {
        lang: (document.documentElement.lang || '').toLowerCase(),
        dilStorage: localStorage.getItem('tentifor_dil') || localStorage.getItem('tf_lang') || '',
        text: txt.slice(0, 1500),
        trLeaks: trLeakCandidates.filter((w) => txt.includes(w)),
        enHits: enMarkers.filter((w) => txt.includes(w))
      };
    });

    const btnTextAfter = ((await enBtn.textContent().catch(() => '')) || '').trim();
    const langChanged = (afterState.lang.startsWith('en') && !beforeState.lang.startsWith('en'))
      || (afterState.dilStorage === 'en' && beforeState.dilStorage !== 'en')
      || /^TR$/i.test(btnTextAfter)
      || (afterState.text !== beforeState.text && afterState.enHits.length >= 2);

    const shot = `${vp.label}_en_mode.png`;
    await page.screenshot({ path: path.join(SHOT_DIR, shot), fullPage: false });

    if (!langChanged) {
      telemetry.featureProbes.push({
        probe: 'İngilizce (EN) Dil Geçişi',
        route: routePath,
        viewportKey: vp.label,
        viewport: vp.displayName,
        status: 'test edilemedi',
        ok: null,
        evidence: `"EN" düğmesine tıklandı (Araçlar açıldı: ${openedToolsMenu ? 'evet' : 'hayır'}) ancak dil değişmedi (html.lang="${afterState.lang}", storage="${afterState.dilStorage}").`,
        viewportScreenshot: `screenshots/${shot}`
      });
      return;
    }

    const cleanEn = afterState.trLeaks.length === 0;
    telemetry.featureProbes.push({
      probe: 'İngilizce (EN) Dil Geçişi',
      route: routePath,
      viewportKey: vp.label,
      viewport: vp.displayName,
      status: cleanEn ? 'başarılı' : 'kısmi (Türkçe sızıntı var)',
      ok: cleanEn,
      evidence: cleanEn
        ? `Dil EN olarak doğrulandı (html.lang="${afterState.lang}", storage="${afterState.dilStorage}", EN belirteçleri: ${afterState.enHits.join(', ')}).`
        : `Dil EN oldu ancak ekranda Türkçe terimler kaldı: ${afterState.trLeaks.join(', ')}.`,
      viewportScreenshot: `screenshots/${shot}`
    });
  } catch (err) {
    telemetry.featureProbes.push({
      probe: 'İngilizce (EN) Dil Geçişi',
      route: routePath,
      viewportKey: vp.label,
      viewport: vp.displayName,
      status: 'test edilemedi',
      ok: null,
      evidence: `Çalışma hatası: ${err.message}`
    });
  } finally {
    await context.close();
  }
}

function buildPrioritizedFindings() {
  const findings = [];

  for (const err of telemetry.pageErrors) {
    findings.push({
      priority: 'P0',
      category: 'Çalışma Zamanı Hatası (pageError)',
      route: err.route,
      viewport: err.viewport,
      evidence: err.text
    });
  }

  for (const req of telemetry.failedRequests) {
    const isP0 = req.status >= 500 || /veri(\.en)?\.json|surum\.json|paket-[1-5]\.js/.test(req.resourceUrl);
    findings.push({
      priority: isP0 ? 'P0' : 'P1',
      category: req.status === 404 ? 'HTTP 404 Bulunamadı' : `HTTP ${req.status} Ağ Hatası`,
      route: req.route,
      viewport: req.viewport,
      evidence: `${req.status} -> ${req.resourceUrl}`
    });
  }

  for (const err of telemetry.consoleErrors) {
    findings.push({
      priority: 'P1',
      category: 'Konsol Hatası (console.error)',
      route: err.route,
      viewport: err.viewport,
      evidence: err.text
    });
  }

  for (const p of telemetry.pages) {
    if (p.error) {
      findings.push({
        priority: 'P0',
        category: 'Rota Yükleme Hatası',
        route: p.route,
        viewport: p.viewport,
        evidence: p.error
      });
      continue;
    }
    if (p.brandClipped) {
      findings.push({
        priority: 'P1',
        category: 'Kesilen Marka Logosu (.ust .marka)',
        route: p.route,
        viewport: p.viewport,
        evidence: p.brandClipEvidence.join(' ; ')
      });
    }
    if (p.hasOverflow) {
      findings.push({
        priority: 'P1',
        category: 'Yatay Taşma (Horizontal Overflow)',
        route: p.route,
        viewport: p.viewport,
        evidence: p.overflowElements.join(' ; ')
      });
    }
    if (Array.isArray(p.brokenImages) && p.brokenImages.length > 0) {
      findings.push({
        priority: 'P1',
        category: 'Kırık Görsel (naturalWidth=0)',
        route: p.route,
        viewport: p.viewport,
        evidence: p.brokenImages.join(', ')
      });
    }
    if (p.h1Count > 1) {
      findings.push({
        priority: 'P1',
        category: 'Birden Fazla Görünür H1',
        route: p.route,
        viewport: p.viewport,
        evidence: `${p.h1Count} adet görünür H1: ${p.h1Texts.join(' | ')}`
      });
    }
  }

  for (const pr of telemetry.featureProbes) {
    if (pr.ok === false) {
      findings.push({
        priority: 'P1',
        category: `Özellik Testi Başarısız (${pr.probe})`,
        route: pr.route,
        viewport: pr.viewport,
        evidence: pr.evidence
      });
    }
  }

  return findings.sort((a, b) => a.priority.localeCompare(b.priority));
}

function buildMarkdownReport(modelNotes) {
  const lines = [];
  lines.push('# TentiFor Canlı UX, Arayüz ve Teknik Denetim Raporu');
  lines.push(`- **Tarih:** ${telemetry.timestamp}`);
  lines.push(`- **Hedef:** ${BASE_URL}`);
  lines.push(`- **Yerel Model:** \`${telemetry.localModel}\` (\`num_ctx=${NUM_CTX}\`)`);
  lines.push('');

  // 1) EN ÜSTTE P0 / P1 HATALAR VE 404'LER
  const findings = buildPrioritizedFindings();
  lines.push('## 1. P0 / P1 Hatalar, 404’ler ve Kanıtlı Bulgular');
  if (findings.length === 0) {
    lines.push('Tarama sırasında kanıtlanmış P0 veya P1 hatası, `pageError`, `console.error` veya `404` tespit edilmedi.');
  } else {
    lines.push('| Öncelik | Kategori | Rota | Görünüm | Kanıt |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    for (const f of findings) {
      lines.push(`| **${f.priority}** | ${mdEscape(f.category)} | \`${mdEscape(f.route)}\` | ${mdEscape(f.viewport)} | ${mdEscape(f.evidence)} |`);
    }
  }
  lines.push('');

  // 2) ROTA BAZLI PERFORMANS VE DOM ÖLÇÜMLERİ
  lines.push('## 2. Rota Bazlı Performans ve DOM Ölçüm Tablosu');
  lines.push('| Rota | Görünüm | HTTP | FCP (ms) | DOM Ready (ms) | Transfer (KB) | Görünür H1 | Yatay Taşma | Logo Kırpılma | Küçük Hedef (<36px) |');
  lines.push('| :--- | :--- | :--- | ---: | ---: | ---: | ---: | :--- | :--- | ---: |');
  for (const p of telemetry.pages) {
    if (p.error) {
      lines.push(`| \`${mdEscape(p.route)}\` | ${mdEscape(p.viewport)} | HATA | - | - | - | - | - | - | - |`);
      continue;
    }
    lines.push(
      `| \`${mdEscape(p.route)}\` | ${mdEscape(p.viewport)} | ${p.httpStatus ?? '-'} | ${p.perf?.fcpMs ?? '-'} | ${p.perf?.domReadyMs ?? '-'} | ${p.perf?.totalTransferKB ?? '-'} | ${p.h1Count} | ${p.hasOverflow ? 'Evet' : 'Hayır'} | ${p.brandClipped ? 'Evet' : 'Hayır'} | ${p.tinyTouchTargetsTotal} |`
    );
  }
  lines.push('');

  // 3) ETKİLEŞİMLİ ÖZELLİK TESTLERİ
  lines.push('## 3. Etkileşimli Özellik Testleri (Arama, Fan Stüdyosu, EN Dil)');
  lines.push('| Test | Rota | Görünüm | Durum | Kanıt |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  for (const pr of telemetry.featureProbes) {
    lines.push(
      `| ${mdEscape(pr.probe)} | \`${mdEscape(pr.route)}\` | ${mdEscape(pr.viewport)} | **${mdEscape(pr.status)}** | ${mdEscape(pr.evidence)} |`
    );
  }
  lines.push('');

  // 4) DOKUNMA HEDEFLERİ (<36x36px) — TAM SAYIM + İLK 10 ÖĞE
  lines.push('## 4. Görünür Küçük Dokunma Hedefleri (<36×36 px)');
  const pagesWithTinyTargets = telemetry.pages.filter((p) => !p.error && p.tinyTouchTargetsTotal > 0);
  if (pagesWithTinyTargets.length === 0) {
    lines.push('Tüm rotalarda görünür etkileşimli öğeler 36×36 px ve üzerindedir.');
  } else {
    for (const p of pagesWithTinyTargets) {
      lines.push(`### \`${p.route}\` (${p.viewport}) — Toplam ${p.tinyTouchTargetsTotal} öğe (İlk ${Math.min(10, p.tinyTouchTargets.length)} gösteriliyor)`);
      lines.push('| # | Seçici | Etiket | Boyut | Kanıt (Rota / Görünüm) |');
      lines.push('| ---: | :--- | :--- | :--- | :--- |');
      p.tinyTouchTargets.slice(0, 10).forEach((t, idx) => {
        lines.push(`| ${idx + 1} | \`${mdEscape(t.selector)}\` | ${mdEscape(t.label)} | ${t.width}×${t.height} px | \`${mdEscape(p.route)}\` · ${mdEscape(p.viewport)} |`);
      });
      lines.push('');
    }
  }

  // 5) YEREL OLLAMA TOKEN / NUM_CTX LOGU
  lines.push('## 5. Yerel Model Token & Bağlam (`num_ctx`) Günlüğü');
  lines.push('| Görsel | `prompt_eval_count` | `eval_count` | `num_ctx` | Doluluk | Durum |');
  lines.push('| :--- | ---: | ---: | ---: | ---: | :--- |');
  for (const m of telemetry.modelLogs) {
    const statusText = m.nearCtxLimit ? 'UYARI: num_ctx sınırına yaklaşıldı' : 'Normal';
    lines.push(`| \`${mdEscape(m.target)}\` | ${m.promptEvalCount} | ${m.evalCount} | ${m.numCtx} | %${m.usagePercent} | ${statusText} |`);
  }
  lines.push('');

  // 6) MODELİN EKRAN GÖRÜNTÜSÜ YORUMLARI (AYNEN EKLENİR)
  lines.push('## 6. Yerel Görsel Model İncelemeleri (Ekran Görüntüsü Bazlı)');
  for (const item of modelNotes) {
    lines.push(`### \`${item.route}\` — ${item.viewport} (\`${item.screenshot}\`)`);
    lines.push(item.comment);
    lines.push('');
  }

  return lines.join('\n');
}

async function run() {
  const model = await detectLocalOllamaModel();
  console.log(`1/3 Yerel Ollama modeli hazır: ${model} | Hedef: ${BASE_URL}`);

  for (const vp of VIEWPORTS) {
    for (const route of ROUTES) {
      console.log(`   -> Taranıyor: [${vp.displayName}] ${route.path}`);
      await auditSingleRoute(browserInstanceRef.browser || (browserInstanceRef.browser = await chromium.launch()), vp, route);
    }
    console.log(`   -> Özellik testleri: [${vp.displayName}]`);
    await runFanStudioProbe(browserInstanceRef.browser, vp);
    await runSearchProbe(browserInstanceRef.browser, vp);
    await runEnglishProbe(browserInstanceRef.browser, vp);
  }

  if (browserInstanceRef.browser) {
    await browserInstanceRef.browser.close();
  }

  console.log('2/3 Yerel Ollama her ekran görüntüsünü tek tek yorumluyor...');
  const shotTargets = [
    ...telemetry.pages
      .filter((p) => p.viewportScreenshot)
      .map((p) => ({
        route: p.route,
        viewport: p.viewport,
        screenshot: p.viewportScreenshot,
        facts: {
          brandClipped: p.brandClipped,
          brandClipEvidence: p.brandClipEvidence,
          hasOverflow: p.hasOverflow,
          overflowElements: p.overflowElements,
          h1Count: p.h1Count,
          tinyTouchTargetsTotal: p.tinyTouchTargetsTotal
        }
      })),
    ...telemetry.featureProbes
      .filter((pr) => pr.viewportScreenshot)
      .map((pr) => ({
        route: pr.route,
        viewport: pr.viewport,
        screenshot: pr.viewportScreenshot,
        facts: {
          probe: pr.probe,
          status: pr.status,
          evidence: pr.evidence
        }
      }))
  ];

  const modelNotes = [];
  for (const item of shotTargets) {
    const fullPath = path.join(OUT_DIR, item.screenshot);
    if (!fs.existsSync(fullPath)) continue;

    const prompt = [
      `Bu ekran görüntüsü TentiFor (tentifor.com) sitesinin "${item.route}" rotasına ve "${item.viewport}" görünümüne aittir.`,
      `Ölçülen DOM bulguları: ${JSON.stringify(item.facts)}`,
      'Kurallar:',
      '- Yalnızca bu ekran görüntüsünde gerçekten görünen yerleşim, hizalama, kırpılma veya okunabilirlik bulgularını Türkçe kısa maddelerle yaz.',
      '- Her bulguda mutlaka rota, görünüm (Masaüstü/Mobil) ve görseldeki somut öğe kanıtını belirt.',
      '- Kanıtı olmayan bulgu yazma; görüntü temizse bunu açıkça belirt.',
      '- 100 üzerinden puan verme.'
    ].join('\n');

    const comment = await askLocalOllamaOnScreenshot(model, item.screenshot, prompt, fullPath);
    modelNotes.push({
      route: item.route,
      viewport: item.viewport,
      screenshot: item.screenshot,
      comment
    });
  }

  console.log('3/3 Rapor ve JSON telemetri dosyaları yazılıyor...');
  fs.writeFileSync(path.join(OUT_DIR, 'audit_data.json'), JSON.stringify(telemetry, null, 2));
  const markdown = buildMarkdownReport(modelNotes);
  fs.writeFileSync(path.join(OUT_DIR, 'AI_DETAYLI_RAPOR.md'), markdown + '\n');
  console.log('✓ Denetim tamamlandı: audit_output/AI_DETAYLI_RAPOR.md');
}

const browserInstanceRef = { browser: null };

run().catch(async (err) => {
  if (browserInstanceRef.browser) {
    await browserInstanceRef.browser.close().catch(() => {});
  }
  console.error('Denetim hatası:', err);
  process.exit(1);
});
