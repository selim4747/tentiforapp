import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { approvedCanonicalUniversePages, buildLlmsTxt, fetchPublicSeoPages, publicE24Characters, publicE24Sections, publicUniverseCharacters, renderSeoNotFound, renderStandaloneAdminPage, seoMetadata, writeSeoRoutes } from './public-seo.mjs';
import { syncTerminalRoutes } from './sync-terminal-routes.mjs';
import { copyPublicAsset, isHiddenUniverseAssetPath, stripHiddenUniverseSections } from './visibility.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Uygulamaya özel katman (yalnız masaüstü/APK paketlerine girer; web çıktısına girmez).
const isUygulamaKoduPath = (relPath) => {
  const norm = String(relPath || '').replaceAll('\\', '/');
  return norm === 'js/uygulama' || norm.startsWith('js/uygulama/');
};


console.log('🚀 TentiFor paketleme başlatılıyor...');

// 1. Sürüm ve veri kontrolü. package.json tek canonical sürüm kaynağıdır.
const veriPath = path.join(ROOT_DIR, 'veri.json');
const packagePath = path.join(ROOT_DIR, 'package.json');
if (!fs.existsSync(veriPath)) {
  console.error('❌ veri.json bulunamadı!');
  process.exit(1);
}
let packageMeta;
try {
  packageMeta = JSON.parse(fs.readFileSync(packagePath, 'utf-8'));
} catch (e) {
  console.error('❌ package.json JSON ayrıştırma hatası:', e);
  process.exit(1);
}
const canonicalVersion = String(packageMeta.version || '');
if (!/^\d+\.\d+\.\d+(?:\.\d+)?$/.test(canonicalVersion)) {
  console.error('❌ package.json geçerli bir semver sürümü taşımıyor.');
  process.exit(1);
}

const veriIcerik = fs.readFileSync(veriPath, 'utf-8');
let veri;
try {
  veri = JSON.parse(veriIcerik);
  console.log(`✓ veri.json doğrulandı (Sürüm: ${veri.surum || '4.5.0'})`);
} catch (e) {
  console.error('❌ veri.json JSON ayrıştırma hatası:', e);
  process.exit(1);
}
if (veri.surum !== canonicalVersion) {
  console.error(`❌ Sürüm uyuşmazlığı: package.json=${canonicalVersion}, veri.json=${veri.surum || '(boş)'}`);
  process.exit(1);
}

// Source route handlers live in core/00-rota.js and are shipped inside paket-1.js.
// Keep the serving bundle in sync; otherwise production silently runs the stale route map.
const routeSource = fs.readFileSync(path.join(ROOT_DIR, 'js/core/00-rota.js'), 'utf8');
const routeBundlePath = path.join(ROOT_DIR, 'js/paket-1.js');
let routeBundle = fs.readFileSync(routeBundlePath, 'utf8');
const tourSource = fs.readFileSync(path.join(ROOT_DIR, 'js/arsiv/14-rol-yolu-mektuplar.js'), 'utf8');
if (!routeSource.includes("ilk === 'yonetici' || ilk === 'yönetici'") || !routeSource.includes('yonetici(?:\\/|$)') || !routeSource.includes('yonetici:') || !routeSource.includes('DOMContentLoaded') || !routeSource.includes('window.sayfaYonlendir')) {
  throw new Error('core/00-rota.js içinde yönetici route/metadata koruması bulunamadı; paket üretimi durduruldu.');
}
if (!tourSource.includes('hasAttribute("data-standalone-admin")')) {
  throw new Error('Admin sayfası için onboarding turu koruması kaynakta bulunamadı; paket üretimi durduruldu.');
}
function replaceRouteBundleFragment(bundle, current, replacement, label) {
  if (bundle.includes(replacement)) return bundle;
  const first = bundle.indexOf(current);
  if (first < 0 || bundle.indexOf(current, first + current.length) >= 0) {
    const alreadyCanonical = {
      'admin path': routeSource.includes("ilk === 'yonetici' || ilk === 'yönetici'"),
      'private route noindex': routeSource.includes('yonetici(?:\\/|$)'),
      'admin metadata': routeSource.includes('yonetici:'),
      'admin direct-route boot': routeSource.includes('window.sayfaYonlendir')
    }[label];
    if (alreadyCanonical) return bundle;
    throw new Error(`paket-1.js ${label} rota parçası beklenen biçimde değil; paket üretimi durduruldu.`);
  }
  return bundle.slice(0, first) + replacement + bundle.slice(first + current.length);
}
routeBundle = replaceRouteBundleFragment(
  routeBundle,
  "if (!parcalar.length) return '';\n  if (parcalar[0] === 'evren' && parcalar[1]) {",
  "if (!parcalar.length) return ''; const ilk = String(parcalar[0]).toLocaleLowerCase('tr-TR'); if (ilk === 'yonetici' || ilk === 'yönetici') return '#/yonetici'; if (parcalar[0] === 'evren' && parcalar[1]) {",
  'admin path'
);
routeBundle = replaceRouteBundleFragment(
  routeBundle,
  'const ROTA_KISISEL = /^#\\/(moderasyon(?:\\/|$)|sen|u\\/|ev\\/(benim|acilan)|kartpostal|fanAc|fan\\/paylasim)/;',
  'const ROTA_KISISEL = /^#\\/(moderasyon(?:\\/|$)|sen|yonetici(?:\\/|$)|u\\/|ev\\/(benim|acilan)|kartpostal|fanAc|fan\\/paylasim)/;',
  'private route noindex'
);
routeBundle = replaceRouteBundleFragment(
  routeBundle,
  "okuma: ['Okuma — TentiFor', 'TentiFor okuma alanı']",
  "okuma: ['Okuma — TentiFor', 'TentiFor okuma alanı'], yonetici: ['Yönetici paneli — TentiFor', 'TentiFor yönetim paneli. Erişim için yönetici kodu gerekir.', false]",
  'admin metadata'
);
routeBundle = replaceRouteBundleFragment(
  routeBundle,
  'rotaYolaCevir();\nrotaSon = rota();',
  "rotaYolaCevir();\nrotaSon = rota(); document.addEventListener('DOMContentLoaded',function(){if(rota()==='#/yonetici'&&typeof window.sayfaYonlendir==='function')window.sayfaYonlendir()});",
  'admin direct-route boot'
);
routeBundle = replaceRouteBundleFragment(
  routeBundle,
  'function turGerekli(){return kayitOku(TUR_ANAHTAR)!=="bitti"}function turBaslat(){turAdim=0,turCiz()}',
  'function turGerekli(){return !document.documentElement.hasAttribute("data-standalone-admin")&&kayitOku(TUR_ANAHTAR)!=="bitti"}function turBaslat(){if(document.documentElement.hasAttribute("data-standalone-admin"))return;turAdim=0,turCiz()}',
  'admin onboarding guard'
);
function functionRange(text, signature, label) {
  const start = text.indexOf(signature);
  if (start < 0 || text.indexOf(signature, start + signature.length) >= 0) {
    throw new Error(`${label} fonksiyonu tekil değil; paket üretimi durduruldu.`);
  }
  const opening = text.indexOf('{', start + signature.length);
  if (opening < 0) throw new Error(`${label} fonksiyon başlangıcı bulunamadı.`);
  let depth = 0;
  let quote = '';
  let escaped = false;
  let lineComment = false;
  let blockComment = false;
  for (let i = opening; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];
    if (lineComment) { if (char === '\n') lineComment = false; continue; }
    if (blockComment) { if (char === '*' && next === '/') { blockComment = false; i++; } continue; }
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '/' && next === '/') { lineComment = true; i++; continue; }
    if (char === '/' && next === '*') { blockComment = true; i++; continue; }
    if (char === '"' || char === "'" || char === '`') { quote = char; continue; }
    if (char === '{') depth++;
    else if (char === '}' && --depth === 0) return { start, end: i + 1 };
  }
  throw new Error(`${label} fonksiyonu kapanmıyor; paket üretimi durduruldu.`);
}
const tourFunction = 'function turCiz()';
const sourceTourRange = functionRange(tourSource, tourFunction, 'Onboarding kaynak');
const bundleTourRange = functionRange(routeBundle, tourFunction, 'Onboarding paket');
const sourceTour = tourSource.slice(sourceTourRange.start, sourceTourRange.end);
if (routeBundle.slice(bundleTourRange.start, bundleTourRange.end) !== sourceTour) {
  routeBundle = routeBundle.slice(0, bundleTourRange.start) + sourceTour + routeBundle.slice(bundleTourRange.end);
}
// Keep both path directions identical to the canonical source. The older
// fragment patch above only updated yoldanRota(), leaving rotadanYol() stale.
const routeStart = 'function yoldanRota(yol)';
const routeEnd = 'function rota()';
function routeRange(text, label) {
  const start = text.indexOf(routeStart);
  const end = text.indexOf(routeEnd, start + routeStart.length);
  if (start < 0 || end <= start || text.indexOf(routeStart, start + routeStart.length) >= 0) {
    throw new Error(`${label} içinde kanonik rota aralığı tekil değil; paket üretimi durduruldu.`);
  }
  return { start, end };
}
const sourceRouteRange = routeRange(routeSource, 'core/00-rota.js');
const bundleRouteRange = routeRange(routeBundle, 'paket-1.js');
routeBundle = routeBundle.slice(0, bundleRouteRange.start)
  + routeSource.slice(sourceRouteRange.start, sourceRouteRange.end)
  + routeBundle.slice(bundleRouteRange.end);
const routerBundleStart = routeBundle.indexOf('const ROTA_HASH_KALIR =');
const routerBundleEnd = routeBundle.indexOf('(function(){var c={};', routerBundleStart);
if (routerBundleStart < 0 || routerBundleEnd <= routerBundleStart || !routeSource.startsWith('const ROTA_HASH_KALIR =')) {
  throw new Error('paket-1.js tam router bölümü bulunamadı; paket üretimi durduruldu.');
}
routeBundle = routeBundle.slice(0, routerBundleStart)
  + routeSource.trimEnd() + '\n\n'
  + routeBundle.slice(routerBundleEnd);
const mapSource = fs.readFileSync(path.join(ROOT_DIR, 'js/arsiv/09-medya-harita.js'), 'utf8');
const mapSourceStart = mapSource.indexOf('let haritaURLVeriBekliyor=false;');
const mapSourceEnd = mapSource.indexOf('function haritaYerDurumu(', mapSourceStart);
const mapBundleStart = routeBundle.includes('let haritaURLVeriBekliyor=false;')
  ? routeBundle.indexOf('let haritaURLVeriBekliyor=false;')
  : routeBundle.indexOf('function haritaURLSeciminiYukle()');
const mapBundleEnd = routeBundle.indexOf('function haritaYerDurumu(', mapBundleStart);
const mapBundleFunctionStart = routeBundle.indexOf('function haritaURLSeciminiYukle()', mapBundleStart);
if (mapSourceStart < 0 || mapSourceEnd <= mapSourceStart || mapBundleStart < 0 || mapBundleEnd <= mapBundleStart
  || mapSource.indexOf('let haritaURLVeriBekliyor=false;', mapSourceStart + 1) >= 0
  || mapBundleFunctionStart < 0
  || routeBundle.indexOf('function haritaURLSeciminiYukle()', mapBundleFunctionStart + 1) >= 0) {
  throw new Error('Map URL hydration source/bundle boundary is not unique; build stopped.');
}
routeBundle = routeBundle.slice(0, mapBundleStart)
  + mapSource.slice(mapSourceStart, mapSourceEnd)
  + routeBundle.slice(mapBundleEnd);
const oldMapFocus = 'r&&(r.focus(),r.select())';
const newMapFocus = 'r&&(r.focus({preventScroll:!0}),r.select())';
if (routeBundle.includes(oldMapFocus)) routeBundle = routeBundle.replace(oldMapFocus, newMapFocus);
fs.writeFileSync(routeBundlePath, routeBundle, 'utf8');
const universeSource = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/44-evrenler.js'), 'utf8');
const universeBundlePath = path.join(ROOT_DIR, 'js/paket-2.js');
let universeBundle = fs.readFileSync(universeBundlePath, 'utf8');
const mobileSource = fs.readFileSync(path.join(ROOT_DIR, 'js/core/42-mobil.js'), 'utf8');
for (const sig of ['function altMenuCiz()', 'function mobilMenuCiz()', 'function apkBilgiYukle()']) {
  const sR = functionRange(mobileSource, sig, `Mobile source ${sig}`);
  const start = universeBundle.indexOf(sig);
  if (start >= 0 && universeBundle.indexOf(sig, start + sig.length) < 0) {
    const bR = functionRange(universeBundle, sig, `Mobile bundle ${sig}`);
    const sFn = mobileSource.slice(sR.start, sR.end);
    if (universeBundle.slice(bR.start, bR.end) !== sFn) universeBundle = universeBundle.slice(0, bR.start) + sFn + universeBundle.slice(bR.end);
  }
}
for (const signature of ['function evrenSayfaKur(e,n)', 'function evrenAdresiAc()', 'function evrenSayfaTemelCiz()']) {
  const sourceRange = functionRange(universeSource, signature, `Universe source ${signature}`);
  const bundleRange = functionRange(universeBundle, signature, `Universe bundle ${signature}`);
  const sourceFunction = universeSource.slice(sourceRange.start, sourceRange.end);
  if (universeBundle.slice(bundleRange.start, bundleRange.end) !== sourceFunction) {
    universeBundle = universeBundle.slice(0, bundleRange.start) + sourceFunction + universeBundle.slice(bundleRange.end);
  }
}
const oldUniverseMapFocus = 'a&&(a.focus(),a.select())';
const newUniverseMapFocus = 'a&&(a.focus({preventScroll:!0}),a.select())';
if (universeBundle.includes(oldUniverseMapFocus)) universeBundle = universeBundle.replace(oldUniverseMapFocus, newUniverseMapFocus);
const oldUniverseBoot = 'if(evrenDugmesiKur(),rota().indexOf("#/ev/")===0)';
const newUniverseBoot = 'if(evrenDugmesiKur(),rota()==="#/evren/e126"||rota().indexOf("#/ev/")===0)';
if (universeBundle.includes(oldUniverseBoot)) universeBundle = universeBundle.replace(oldUniverseBoot, newUniverseBoot);
else if (!universeBundle.includes(newUniverseBoot)) throw new Error('paket-2.js E126 cold-route bootstrap guard bulunamadı; paket üretimi durduruldu.');
if (!universeSource.includes('document.addEventListener("tf-veri-hazir",evrenAdresiAc)') || !universeBundle.includes('document.addEventListener("tf-veri-hazir",evrenAdresiAc)')) {
  throw new Error('Universe route boot must reopen after data readiness in source and paket-2.js.');
}
const customFieldSource = fs.readFileSync(path.join(ROOT_DIR, 'js/studio/40-fan-atolye.js'), 'utf8');
const customFieldSourceLabel = 'ad:"Özel alanlar · kendi alanların"';
const customFieldBundleLabel = 'ad:"Kendi alanların"';
if (!customFieldSource.includes(customFieldSourceLabel)) {
  throw new Error('Kodsuz özel alan etiketi kaynağı beklenen biçimde değil; paket üretimi durduruldu.');
}
const oldCustomFieldLabels = universeBundle.split(customFieldBundleLabel).length - 1;
const newCustomFieldLabels = universeBundle.split(customFieldSourceLabel).length - 1;
if (oldCustomFieldLabels === 1) universeBundle = universeBundle.replace(customFieldBundleLabel, customFieldSourceLabel);
else if (oldCustomFieldLabels !== 0 || newCustomFieldLabels !== 1) {
  throw new Error('paket-2.js özel alan etiketi tekil değil; paket üretimi durduruldu.');
}
for (const signature of ['function fanUuid(a)', 'function fanYeniVarlikId()', 'function fanTemizle(a)', 'function fanHaritaTemizle(a)']) {
  const sourceRange = functionRange(customFieldSource, signature, `Fan identity source ${signature}`);
  const sourceFunction = customFieldSource.slice(sourceRange.start, sourceRange.end);
  const bundleStart = universeBundle.indexOf(signature);
  if (bundleStart >= 0) {
    const bundleRange = functionRange(universeBundle, signature, `Fan identity bundle ${signature}`);
    universeBundle = universeBundle.slice(0, bundleRange.start) + sourceFunction + universeBundle.slice(bundleRange.end);
  } else if (signature === 'function fanUuid(a)' || signature === 'function fanYeniVarlikId()') {
    const anchor = universeBundle.indexOf('function fanTemizle(a)');
    if (anchor < 0) throw new Error('paket-2.js fanTemizle sınırı bulunamadı; paket üretimi durduruldu.');
    universeBundle = universeBundle.slice(0, anchor) + sourceFunction + '\n' + universeBundle.slice(anchor);
  } else {
    throw new Error(`paket-2.js içinde ${signature} bulunamadı; paket üretimi durduruldu.`);
  }
}
const oldFanAdd = 'u.alanlar.forEach(function(s){c[s[0]]=""}),(o[u.k]=o[u.k]||[]).push(c)';
const newFanAdd = 'u.alanlar.forEach(function(s){c[s[0]]=""}),["kisiler","yerler","tarih"].includes(e.fanEkle)&&(c.varlikId=fanYeniVarlikId()),(o[u.k]=o[u.k]||[]).push(c)';
if (!customFieldSource.includes(newFanAdd)) throw new Error('Fan entity creation source is not synchronized; package generation stopped.');
if (universeBundle.includes(oldFanAdd)) universeBundle = universeBundle.replace(oldFanAdd, newFanAdd);
else if (!universeBundle.includes(newFanAdd)) throw new Error('paket-2.js fan entity add handler is not synchronized; package generation stopped.');
const tabNavStartPaket2 = '/* TentiFor 4 Sekmeli Gezinme (v6.3.0) */';
const tabNavEndPaket2 = '(function tfFanSadelestir()';
const navigationSourceForTabs = fs.readFileSync(path.join(ROOT_DIR, 'js/arayuz/18-gezinme.js'), 'utf8');
if (navigationSourceForTabs.includes(tabNavStartPaket2) && navigationSourceForTabs.includes(tabNavEndPaket2) && universeBundle.includes(tabNavStartPaket2)) {
  const sourceTab = navigationSourceForTabs.slice(navigationSourceForTabs.indexOf(tabNavStartPaket2), navigationSourceForTabs.indexOf(tabNavEndPaket2));
  const bundleTabStart = universeBundle.indexOf(tabNavStartPaket2);
  const bundleTabClose = universeBundle.indexOf('})();', bundleTabStart);
  if (bundleTabStart >= 0 && bundleTabClose > bundleTabStart) {
    universeBundle = universeBundle.slice(0, bundleTabStart) + sourceTab.trimEnd() + '\n\n' + universeBundle.slice(bundleTabClose + 5).replace(/^\n+/, '');
  }
}
fs.writeFileSync(universeBundlePath, universeBundle, 'utf8');
const homepageSource = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/85-e25-ana-sayfa-evrenler.js'), 'utf8');
const homepageBundlePath = path.join(ROOT_DIR, 'js/paket-4.js');
let homepageBundle = fs.readFileSync(homepageBundlePath, 'utf8');
const homepageHelperStart = homepageSource.indexOf('let anaSayfaRastgeleEvren=null;');
const homepageRenderMarker = 'function anaEvrenlerCiz()';
const homepageHelperEnd = homepageSource.indexOf(homepageRenderMarker, homepageHelperStart);
if (homepageHelperStart < 0 || homepageHelperEnd <= homepageHelperStart) {
  throw new Error('Ana sayfa rastgele evren yardımcısı kaynak aralığı bulunamadı; paket üretimi durduruldu.');
}
const homepageHelper = homepageSource.slice(homepageHelperStart, homepageHelperEnd);
const bundledHelperStart = homepageBundle.indexOf('let anaSayfaRastgeleEvren=null;');
const bundledHelperEnd = bundledHelperStart >= 0 ? homepageBundle.indexOf(homepageRenderMarker, bundledHelperStart) : -1;
if (bundledHelperStart >= 0 && bundledHelperEnd > bundledHelperStart) {
  homepageBundle = homepageBundle.slice(0, bundledHelperStart) + homepageHelper + homepageBundle.slice(bundledHelperEnd);
} else if (bundledHelperStart < 0 && bundledHelperEnd < 0) {
  const insertAt = homepageBundle.indexOf(homepageRenderMarker);
  if (insertAt < 0 || homepageBundle.indexOf(homepageRenderMarker, insertAt + homepageRenderMarker.length) >= 0) {
    throw new Error('paket-4.js ana sayfa evren render noktası tekil değil; paket üretimi durduruldu.');
  }
  homepageBundle = homepageBundle.slice(0, insertAt) + homepageHelper + homepageBundle.slice(insertAt);
} else {
  throw new Error('paket-4.js içinde rastgele evren yardımcısı kısmi; paket üretimi durduruldu.');
}
const homepageSourceRange = functionRange(homepageSource, homepageRenderMarker, 'Homepage universe source');
const homepageBundleRange = functionRange(homepageBundle, homepageRenderMarker, 'Homepage universe bundle');
const homepageRenderer = homepageSource.slice(homepageSourceRange.start, homepageSourceRange.end);
if (homepageBundle.slice(homepageBundleRange.start, homepageBundleRange.end) !== homepageRenderer) {
  homepageBundle = homepageBundle.slice(0, homepageBundleRange.start) + homepageRenderer + homepageBundle.slice(homepageBundleRange.end);
}
const oldHomepageBoot = 'document.addEventListener("tf-veri-hazir",function(){setTimeout(anaEvrenlerCiz,0)})';
const homepageDomReady = 'document.addEventListener("DOMContentLoaded",function(){document.documentElement.classList.contains("veri-hazir")&&setTimeout(anaEvrenlerCiz,0)})';
const newHomepageBoot = 'document.documentElement.classList.contains("veri-hazir")?setTimeout(anaEvrenlerCiz,0):' + oldHomepageBoot + ',' + homepageDomReady;
if (homepageSource.includes(newHomepageBoot)) {
  const nestedHomepageBoot = /(?:document\.documentElement\.classList\.contains\("veri-hazir"\)\?setTimeout\(anaEvrenlerCiz,0\):)*document\.addEventListener\("tf-veri-hazir",function\(\)\{setTimeout\(anaEvrenlerCiz,0\)\}\)(?:,document\.addEventListener\("DOMContentLoaded",function\(\)\{document\.documentElement\.classList\.contains\("veri-hazir"\)&&setTimeout\(anaEvrenlerCiz,0\)\}\))?/g;
  homepageBundle = homepageBundle.replace(nestedHomepageBoot, newHomepageBoot);
  if (!homepageBundle.includes(newHomepageBoot)) throw new Error('paket-4.js ana sayfa açılış dinleyicisi bulunamadı; paket üretimi durduruldu.');
}
fs.writeFileSync(homepageBundlePath, homepageBundle, 'utf8');
const updateSource = fs.readFileSync(path.join(ROOT_DIR, 'js/core/46-guncelleme.js'), 'utf8');
const updateBundlePath = path.join(ROOT_DIR, 'js/paket-3.js');
let updateBundle = fs.readFileSync(updateBundlePath, 'utf8');
// Güncelleme modülü bütün olarak taşınır. Yalnızca fonksiyon kopyalamak, üst düzey
// tanımları (guncellemeUygulaniyor) ve yeni yardımcıları pakette eksik bırakıyordu.
const updateStartMarker = 'const GUNCELLEME_ARALIK';
const updateEndMarker = 'const YARATICI_ANAHTAR=';
const updateStart = updateBundle.indexOf(updateStartMarker);
const updateEnd = updateBundle.indexOf(updateEndMarker, updateStart);
if (!updateSource.startsWith(updateStartMarker) || updateStart < 0 || updateEnd <= updateStart
  || updateBundle.indexOf(updateStartMarker, updateStart + 1) >= 0) {
  throw new Error('paket-3.js güncelleme modülü sınırları bulunamadı; paket üretimi durduruldu.');
}
updateBundle = updateBundle.slice(0, updateStart) + updateSource.trimEnd() + '\n' + updateBundle.slice(updateEnd);
fs.writeFileSync(updateBundlePath, updateBundle, 'utf8');

// Custom-world visual metadata is normalized in the serving bundle as well as
// the readable source; otherwise portraits/items disappear on the next save.
const worldExtensionSource = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/45-evrengezer.js'), 'utf8');
for (const signature of ['function evrenVarlikUuidTemizle(value)', 'function evrenVarlikIdYeni()', 'function evrenVarlikAdaylari(world,includeLegacy)', 'function evrenVarlikBul(world,id,publicOnly)', 'function evrenVarlikLazyKimlikAta(worldId,token)', 'function evrenVarlikGorselTemizle(a)', 'function evrenVarliklarTemizle(a)', 'function evrenAnsiklopediTemizle(a)', 'function evrenEkTemizle(a,e)']) {
  const sourceRange = functionRange(worldExtensionSource, signature, `World visual source ${signature}`);
  const sourceFunction = worldExtensionSource.slice(sourceRange.start, sourceRange.end);
  const bundleStart = updateBundle.indexOf(signature);
  if (bundleStart >= 0) {
    const bundleRange = functionRange(updateBundle, signature, `World visual bundle ${signature}`);
    updateBundle = updateBundle.slice(0, bundleRange.start) + sourceFunction + updateBundle.slice(bundleRange.end);
  } else if (signature !== 'function evrenEkTemizle(a,e)') {
    const anchor = updateBundle.indexOf('function evrenEkTemizle(a,e)');
    if (anchor < 0) throw new Error('paket-3.js evrenEkTemizle sınırı bulunamadı; paket üretimi durduruldu.');
    updateBundle = updateBundle.slice(0, anchor) + sourceFunction + '\n' + updateBundle.slice(anchor);
  } else {
    throw new Error('paket-3.js evrenEkTemizle bulunamadı; paket üretimi durduruldu.');
  }
}
const canonicalCleanerSource = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/51-evren-oyunlari.js'), 'utf8');
const canonicalCleanerSignature = 'function evrenIcerikTemizle(a,n)';
const canonicalCleanerSourceRange = functionRange(canonicalCleanerSource, canonicalCleanerSignature, 'Canonical world-content cleaner source');
const canonicalCleanerBundleRange = functionRange(updateBundle, canonicalCleanerSignature, 'Canonical world-content cleaner package');
const canonicalCleaner = canonicalCleanerSource.slice(canonicalCleanerSourceRange.start, canonicalCleanerSourceRange.end);
if (updateBundle.slice(canonicalCleanerBundleRange.start, canonicalCleanerBundleRange.end) !== canonicalCleaner) {
  updateBundle = updateBundle.slice(0, canonicalCleanerBundleRange.start) + canonicalCleaner + updateBundle.slice(canonicalCleanerBundleRange.end);
}
const deepProfileSource = fs.readFileSync(path.join(ROOT_DIR, 'js/studio/87-yildiz-sablon-okuma.js'), 'utf8');
const deepProfileSignature = 'function evtDerinUygula(a,t)';
const deepProfileSourceRange = functionRange(deepProfileSource, deepProfileSignature, 'Deep-profile source');
const deepProfileBundleRange = functionRange(homepageBundle, deepProfileSignature, 'Deep-profile package');
const deepProfile = deepProfileSource.slice(deepProfileSourceRange.start, deepProfileSourceRange.end);
if (homepageBundle.slice(deepProfileBundleRange.start, deepProfileBundleRange.end) !== deepProfile) {
  homepageBundle = homepageBundle.slice(0, deepProfileBundleRange.start) + deepProfile + homepageBundle.slice(deepProfileBundleRange.end);
}
fs.writeFileSync(homepageBundlePath, homepageBundle, 'utf8');
const mapPresetSource = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/56-harita-araclari.js'), 'utf8');
const mapPresetSignature = 'function evtUygula(t,e)';
const mapPresetSourceRange = functionRange(mapPresetSource, mapPresetSignature, 'Map-preset source');
const mapPresetBundleRange = functionRange(updateBundle, mapPresetSignature, 'Map-preset package');
const mapPreset = mapPresetSource.slice(mapPresetSourceRange.start, mapPresetSourceRange.end);
if (updateBundle.slice(mapPresetBundleRange.start, mapPresetBundleRange.end) !== mapPreset) {
  updateBundle = updateBundle.slice(0, mapPresetBundleRange.start) + mapPreset + updateBundle.slice(mapPresetBundleRange.end);
}
const oldMapPinScroll = 'EVS.secili=EVS.secili===e.getAttribute("data-evh-yer")?null:e.getAttribute("data-evh-yer"),evrenSayfaCiz();const a=document.querySelector("#evrenSayfa .evh-bilgi");a&&a.scrollIntoView({block:"nearest",behavior:"smooth"})';
const newMapPinScroll = 'EVS.secili=EVS.secili===e.getAttribute("data-evh-yer")?null:e.getAttribute("data-evh-yer"),evrenSayfaCiz()';
if (updateBundle.includes(oldMapPinScroll)) {
  updateBundle = updateBundle.replace(oldMapPinScroll, newMapPinScroll);
}
const oldMapLineFocus = 'l&&l.focus();return}';
const newMapLineFocus = 'l&&l.focus({preventScroll:!0});return}';
if (updateBundle.includes(oldMapLineFocus)) {
  updateBundle = updateBundle.replace(oldMapLineFocus, newMapLineFocus);
}
const quickStartSource = fs.readFileSync(path.join(ROOT_DIR, 'js/studio/53-evren-kurulum.js'), 'utf8');
const quickStartSignature = 'function evkKartHtml(a,n)';
const quickStartSourceRange = functionRange(quickStartSource, quickStartSignature, 'Quick-start source profile card');
const quickStartBundleRange = functionRange(updateBundle, quickStartSignature, 'Quick-start package profile card');
const quickStartRenderer = quickStartSource.slice(quickStartSourceRange.start, quickStartSourceRange.end);
if (updateBundle.slice(quickStartBundleRange.start, quickStartBundleRange.end) !== quickStartRenderer) {
  updateBundle = updateBundle.slice(0, quickStartBundleRange.start) + quickStartRenderer + updateBundle.slice(quickStartBundleRange.end);
}
fs.writeFileSync(updateBundlePath, updateBundle, 'utf8');

// Paket-4 sonrasındaki klasik scriptleri tek statik dosyada, özgün yükleme sırasıyla birleştir.
const POST_PAKET_SCRIPTS = [
  "js/core/24-arsiv-mantigi.js",
  "js/engine/kanon-gizli-kimlikler-6314.js",
  "js/engine/user-universe-secret-identities.js",
  "js/core/93-offline-queue.js",
  "js/core/95-offline-transport.js",
  "js/core/94-cakisma.js",
  "js/engine/88-v46-yenilikler.js",
  "js/engine/89-v47-ic-evren.js",
  "js/engine/90-v472-ic-sinir.js",
  "js/engine/91-v473-uyelik.js",
  "js/engine/moderasyon-karantina.js",
  "js/engine/okuma-serisi-gorevler.js",
  "js/engine/arsivci-analitik-gizlilik.js",
  "js/engine/kesif-kisisellestirme.js",
  "js/engine/evren-kurucu-calisma-alani.js",
  "js/engine/evren-gorsel-varlik.js",
  "js/engine/evren-harita-coklu.js",
  "js/engine/evren-harita-zaman-cizelgesi.js",
  "js/engine/takip-akisi-topluluk.js",
  "js/engine/kisisel-arsiv-araclari.js",
  "js/engine/kesif-kullanici-profili.js",
  "js/engine/seo-meta.js",
  "js/engine/secure-sharing.js",
  "js/engine/free-universe-cleanup-6313.js",
  "js/engine/profile-sharing-6313.js",
  "js/admin/75-kanon-evren-yetki.js",
  "js/engine/e24-duzenlenebilir.js",
  "js/engine/92-v51-dashboard.js",
  "js/core/99-v50-mobil.js",
  "js/core/54-v54-olgunlastirma.js",
  "js/core/100-v60-native.js",
  "js/core/110-v62-platform.js",
  "js/core/120-mobil-ambiyans-uretim-aliskanlik.js",
  "js/engine/101-v61-universe.js",
  "js/engine/102-icerik-alim.js",
  "js/engine/sira-6316.js",
  "js/engine/tentifor-terminal.js",
  "js/arayuz/30-ux-iyilestirmeleri.js",
  "js/arayuz/31-ux-64.js",
  "js/arayuz/32-ux-642.js",
  "js/arayuz/33-ux-644.js",
  "js/arayuz/34-ux-645.js",
  "js/core/v65-offline-sync-center.js",
  "js/engine/v65-universe-navigation.js",
  "js/engine/v65-universe-publication-check.js",
  "js/engine/103-evren-ozel-varliklar.js",
  "js/engine/104-evren-ansiklopedi.js",
  "js/core/126-kaldgin-yer-akisi.js",
  "js/core/127-mobil-akilli-arama.js",
  "js/core/128-cevrimdisi-ve-kart-onizleme.js",
  "js/core/129-ilk-rota-ve-gorsel-iskelet.js",
  "js/core/130-bildirim-tercih-ve-okunabilirlik.js",
  "js/core/131-kanon-harita-ve-atolye.js",
  "js/core/132-dil-destegi.js",
  "js/arayuz/ux-audit-215.js",
  "js/core/yilbasi-2027.js"
];
const bundleScriptsPath = path.join(ROOT_DIR, 'js/paket-5.js');
const indexPathForScripts = path.join(ROOT_DIR, 'index.html');
let indexForScripts = fs.readFileSync(indexPathForScripts, 'utf8');
const scriptPayloads = POST_PAKET_SCRIPTS.map((relative) => {
  const sourcePath = path.join(ROOT_DIR, relative);
  if (!fs.existsSync(sourcePath)) throw new Error(`Paket script kaynağı bulunamadı: ${relative}`);
  return fs.readFileSync(sourcePath, 'utf8');
});
const bundleBody = POST_PAKET_SCRIPTS.map((relative, index) => {
  const source = scriptPayloads[index].replace(/\s+$/, '');
  return `${index ? ';\n' : ''}/* === ${relative} === */\n${source}`;
}).join('') + '\n;\n';
fs.writeFileSync(bundleScriptsPath, bundleBody, 'utf8');

function syncNamedFunction(bundleText, sourceText, signature, label) {
  const sourceRange = functionRange(sourceText, signature, `${label} source`);
  const bundleRange = functionRange(bundleText, signature, `${label} bundle`);
  const sourceFunction = sourceText.slice(sourceRange.start, sourceRange.end);
  if (bundleText.slice(bundleRange.start, bundleRange.end) === sourceFunction) return bundleText;
  return bundleText.slice(0, bundleRange.start) + sourceFunction + bundleText.slice(bundleRange.end);
}
function replaceOnce(bundleText, current, replacement, label) {
  if (bundleText.includes(replacement)) return bundleText;
  const first = bundleText.indexOf(current);
  if (first < 0 || bundleText.indexOf(current, first + current.length) >= 0) {
    throw new Error(`${label} paket parçası tekil değil; paket üretimi durduruldu.`);
  }
  return bundleText.slice(0, first) + replacement + bundleText.slice(first + current.length);
}

const paket1Path = path.join(ROOT_DIR, 'js/paket-1.js');
let paket1 = fs.readFileSync(paket1Path, 'utf8');
const tanilamaSource = fs.readFileSync(path.join(ROOT_DIR, 'js/core/01-tanilama.js'), 'utf8').trim();
const tanilamaStart = paket1.indexOf('(function(){var c={};function f(t,e,n)');
const tanilamaEnd = paket1.indexOf('window.addEventListener("unhandledrejection"', tanilamaStart);
if (tanilamaStart < 0 || tanilamaEnd < 0) throw new Error('paket-1.js tanılama bloğu bulunamadı; paket üretimi durduruldu.');
const tanilamaClose = paket1.indexOf('})();', tanilamaEnd);
if (tanilamaClose < 0) throw new Error('paket-1.js tanılama bloğu kapanmıyor; paket üretimi durduruldu.');
paket1 = paket1.slice(0, tanilamaStart) + tanilamaSource + paket1.slice(tanilamaClose + 5);
const mapSourceNow = fs.readFileSync(path.join(ROOT_DIR, 'js/arsiv/09-medya-harita.js'), 'utf8');
paket1 = syncNamedFunction(paket1, mapSourceNow, 'function katmanAcik(t)', 'katmanAcik');
paket1 = syncNamedFunction(paket1, mapSourceNow, 'function romanCiz()', 'romanCiz');
const arsivciSource = fs.readFileSync(path.join(ROOT_DIR, 'js/arsiv/13-arsivci-karti-hikaye.js'), 'utf8');
paket1 = syncNamedFunction(paket1, arsivciSource, 'function arsivciOlculeri()', 'arsivciOlculeri');
paket1 = syncNamedFunction(paket1, arsivciSource, 'function arsivciKisilik()', 'arsivciKisilik');
paket1 = syncNamedFunction(paket1, arsivciSource, 'function arsivciCiz()', 'arsivciCiz');
const galeriSource = fs.readFileSync(path.join(ROOT_DIR, 'js/arsiv/07-kisilik-ag-galeri.js'), 'utf8');
paket1 = syncNamedFunction(paket1, galeriSource, 'function galeriCiz()', 'galeriCiz');
const yoneticiSource = fs.readFileSync(path.join(ROOT_DIR, 'js/admin/22-yonetici.js'), 'utf8');
paket1 = syncNamedFunction(paket1, yoneticiSource, 'function katmanListesi()', 'katmanListesi');
const komutSourceNow = fs.readFileSync(path.join(ROOT_DIR, 'js/arayuz/21-komut-sohbet-moodboard.js'), 'utf8');
paket1 = syncNamedFunction(paket1, komutSourceNow, 'function komutTumListesi()', 'komutTumListesi');
const gezinmeSourceNow = fs.readFileSync(path.join(ROOT_DIR, 'js/arayuz/18-gezinme.js'), 'utf8');
paket1 = syncNamedFunction(paket1, gezinmeSourceNow, 'function gezinmeTemelCiz()', 'gezinmeTemelCiz');
paket1 = syncNamedFunction(paket1, gezinmeSourceNow, 'function icindekilerAc()', 'icindekilerAc');
paket1 = syncNamedFunction(paket1, gezinmeSourceNow, 'function aktifKonumEtiketi(e)', 'aktifKonumEtiketi');
if (!paket1.includes('function heroBaslikEtiketi(e)')) {
  const heroBaslikRange = functionRange(gezinmeSourceNow, 'function heroBaslikEtiketi(e)', 'heroBaslikEtiketi source');
  const sayfaGosterAt = paket1.indexOf('function sayfaGoster(e,i)');
  if (sayfaGosterAt < 0) throw new Error('paket-1.js sayfaGoster bulunamadı; paket üretimi durduruldu.');
  paket1 = paket1.slice(0, sayfaGosterAt) + gezinmeSourceNow.slice(heroBaslikRange.start, heroBaslikRange.end) + paket1.slice(sayfaGosterAt);
}
paket1 = syncNamedFunction(paket1, gezinmeSourceNow, 'function heroBaslikEtiketi(e)', 'heroBaslikEtiketi');
paket1 = syncNamedFunction(paket1, gezinmeSourceNow, 'function sayfaGoster(e,i)', 'sayfaGoster');
const tabNavStartPaket1 = '/* TentiFor 4 Sekmeli Gezinme (v6.3.0) */';
const tabNavEndPaket1 = '(function tfFanSadelestir()';
if (gezinmeSourceNow.includes(tabNavStartPaket1) && gezinmeSourceNow.includes(tabNavEndPaket1) && paket1.includes(tabNavStartPaket1)) {
  const sourceTab1 = gezinmeSourceNow.slice(gezinmeSourceNow.indexOf(tabNavStartPaket1), gezinmeSourceNow.indexOf(tabNavEndPaket1));
  const bundleTab1Start = paket1.indexOf(tabNavStartPaket1);
  const bundleTab1End = paket1.indexOf(tabNavEndPaket1, bundleTab1Start);
  if (bundleTab1Start >= 0 && bundleTab1End > bundleTab1Start) {
    paket1 = paket1.slice(0, bundleTab1Start) + sourceTab1 + paket1.slice(bundleTab1End);
  }
}
paket1 = replaceOnce(
  paket1,
  '{ id: "atolye", ad: "Atölye & Sen", hedef: "#evrenAtolye"',
  '{ id: "atolye", ad: "Atölye & Sen", hedef: "#atolye"',
  'paket-1 Atölye hedefi'
);
fs.writeFileSync(paket1Path, paket1, 'utf8');

const paket2Path = path.join(ROOT_DIR, 'js/paket-2.js');
let paket2 = fs.readFileSync(paket2Path, 'utf8');
const hesapSourceNow = fs.readFileSync(path.join(ROOT_DIR, 'js/core/28-hesap.js'), 'utf8');
paket2 = syncNamedFunction(paket2, hesapSourceNow, 'function hesapDonusAdresi(e)', 'hesapDonusAdresi');
const evrenSourceNow = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/44-evrenler.js'), 'utf8');
paket2 = syncNamedFunction(paket2, evrenSourceNow, 'function evrendeMi(e,n)', 'evrendeMi');
paket2 = syncNamedFunction(paket2, evrenSourceNow, 'function okurVitrinHtml(t)', 'okurVitrinHtml');
paket2 = syncNamedFunction(paket2, evrenSourceNow, 'function evrenSayfaVerisi()', 'evrenSayfaVerisi');
paket2 = syncNamedFunction(paket2, evrenSourceNow, 'function kanonEvrenIcerigi(e)', 'kanonEvrenIcerigi');
paket2 = syncNamedFunction(paket2, evrenSourceNow, 'function e99EpostaHtml(e)', 'e99EpostaHtml');
paket2 = syncNamedFunction(paket2, evrenSourceNow, 'function evrenBilgiIcerik(e)', 'evrenBilgiIcerik');
const fanSourceNow = fs.readFileSync(path.join(ROOT_DIR, 'js/studio/40-fan-atolye.js'), 'utf8');
paket2 = syncNamedFunction(paket2, fanSourceNow, 'function fanGonderBilgi(a)', 'fanGonderBilgi');
const fanGonderStart = fanSourceNow.indexOf("return'<div class=\"kutu-y fan-gonder\">");
const fanGonderEnd = fanSourceNow.indexOf("let fanKayitZaman=null", fanGonderStart);
if (fanGonderStart < 0 || fanGonderEnd <= fanGonderStart) throw new Error('Fan gönderim kaynağı bulunamadı; paket üretimi durduruldu.');
const fanGonderSource = fanSourceNow.slice(fanGonderStart, fanGonderEnd);
const paket2FanStart = paket2.indexOf("return'<div class=\"kutu-y fan-gonder\">");
const paket2FanEnd = paket2.indexOf("let fanKayitZaman=null", paket2FanStart);
if (paket2FanStart < 0 || paket2FanEnd <= paket2FanStart) throw new Error('paket-2.js fan gönderim bloğu bulunamadı; paket üretimi durduruldu.');
paket2 = paket2.slice(0, paket2FanStart) + fanGonderSource + paket2.slice(paket2FanEnd);
const ortamSource = fs.readFileSync(path.join(ROOT_DIR, 'js/arsiv/37-okuma-toplulugu.js'), 'utf8');
paket2 = syncNamedFunction(paket2, ortamSource, 'function ortamSesDugmesiKur()', 'ortamSesDugmesiKur');
paket2 = replaceOnce(
  paket2,
  '{ id: "atolye", ad: "Atölye & Sen", hedef: "#evrenAtolye"',
  '{ id: "atolye", ad: "Atölye & Sen", hedef: "#atolye"',
  'paket-2 Atölye hedefi'
);
paket2 = paket2.replaceAll('Yazara gönder', 'Uygulamadan gönder');
paket2 = paket2.replaceAll('yaz, dosyayı indir ve yazara gönder.', 'yaz. Taslağını Atölye’de saklayıp uygulamadan gönderebilirsin.');
paket2 = paket2.replaceAll('yazara gönder', 'uygulamadan gönder');
fs.writeFileSync(paket2Path, paket2, 'utf8');

const paket3Path = path.join(ROOT_DIR, 'js/paket-3.js');
let paket3 = fs.readFileSync(paket3Path, 'utf8');
const veriDenetimSource = fs.readFileSync(path.join(ROOT_DIR, 'js/admin/61-veri-denetim.js'), 'utf8');
paket3 = syncNamedFunction(paket3, veriDenetimSource, 'function veriDenetle(t)', 'veriDenetle');
const siraSource = fs.readFileSync(path.join(ROOT_DIR, 'js/arsiv/62-ilk-deneyim.js'), 'utf8');
if (!paket3.includes('function siraYolu(e)')) {
  const siraYoluRange = functionRange(siraSource, 'function siraYolu(e)', 'siraYolu source');
  const siraHedefiAt = paket3.indexOf('function siraHedefi(e)');
  if (siraHedefiAt < 0) throw new Error('paket-3.js siraHedefi bulunamadı; paket üretimi durduruldu.');
  paket3 = paket3.slice(0, siraHedefiAt) + siraSource.slice(siraYoluRange.start, siraYoluRange.end) + paket3.slice(siraHedefiAt);
}
paket3 = syncNamedFunction(paket3, siraSource, 'function siraHedefi(e)', 'siraHedefi');
paket3 = syncNamedFunction(paket3, siraSource, 'function siraKilitleriIsaretle(e,t)', 'siraKilitleriIsaretle');
paket3 = syncNamedFunction(paket3, siraSource, 'function siraYolu(e)', 'siraYolu');
paket3 = syncNamedFunction(paket3, siraSource, 'function siraAdimaGit(e)', 'siraAdimaGit');
if (!paket3.includes('function yuzdeEki(e)')) {
  const yuzdeEkiRange = functionRange(siraSource, 'function yuzdeEki(e)', 'yuzdeEki source');
  const kilitAt = paket3.indexOf('function kilitIlerlemesi()');
  if (kilitAt < 0) throw new Error('paket-3.js kilitIlerlemesi bulunamadı; paket üretimi durduruldu.');
  paket3 = paket3.slice(0, kilitAt) + siraSource.slice(yuzdeEkiRange.start, yuzdeEkiRange.end) + paket3.slice(kilitAt);
}
paket3 = syncNamedFunction(paket3, siraSource, 'function yuzdeEki(e)', 'yuzdeEki');
paket3 = syncNamedFunction(paket3, siraSource, 'function kilitIlerlemesi()', 'kilitIlerlemesi');
paket3 = syncNamedFunction(paket3, siraSource, 'function kilitIlerlemesiHtml()', 'kilitIlerlemesiHtml');
const cokluSource = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/68-coklu-evren.js'), 'utf8');
paket3 = syncNamedFunction(paket3, cokluSource, 'function simdikiEvren()', 'simdikiEvren');
paket3 = syncNamedFunction(paket3, cokluSource, 'function baslangicEvrenAdi()', 'baslangicEvrenAdi');
const siraClickNew = 'if(t){const g=String(t.dataset.siraGit||"");if(/^\\d+$/.test(g))siraAdimaGit(Number(g));else if(g){const yol=g.charAt(0)==="/"?g:(typeof siraYolu==="function"?siraYolu({bolum:g}):("/"+g+"/"));typeof rotaGit==="function"?rotaGit(yol):location.assign(yol)};return}';
if (!paket3.includes(siraClickNew)) {
  const siraClickOld = [
    'if(t){siraAdimaGit(Number(t.dataset.siraGit));return}',
    'if(t){const g=String(t.dataset.siraGit||"");if(/^\\d+$/.test(g))siraAdimaGit(Number(g));else if(g){typeof rotaGit==="function"?rotaGit("#/"+g):location.assign("/"+g+"/")};return}'
  ].find((candidate) => paket3.includes(candidate));
  if (!siraClickOld) throw new Error('paket-3 okuma sırası tıklaması paket parçası tekil değil; paket üretimi durduruldu.');
  paket3 = paket3.replace(siraClickOld, siraClickNew);
}
fs.writeFileSync(paket3Path, paket3, 'utf8');

const paket4Path = path.join(ROOT_DIR, 'js/paket-4.js');
let paket4 = fs.readFileSync(paket4Path, 'utf8');
const evaSource = fs.readFileSync(path.join(ROOT_DIR, 'js/studio/83-evren-atolyesi.js'), 'utf8');
if (evaSource.includes('Bu evrene karakter getirmek yalnızca senin ve izin verdiğin kişilerin işidir')) {
  paket4 = paket4.replace(
    'Kendi kurallarınla ayrı bir evren. Evrengezerleri buraya <b>yalnızca sen ve yetkililerin</b> (evren yönetici kodunu verdiklerin) getirir; istersen başkalarının hikâye yazmasını da kapatırsın.',
    'Kendi kurallarınla ayrı bir evren. Bu evrene karakter getirmek yalnızca senin ve izin verdiğin kişilerin işidir; istersen başkalarının hikâye yazmasını da kapatırsın.'
  );
  paket4 = paket4.replace(
    'Kurucu → Paylaş’ta “Kanona katılsın”ı seç ve yazara gönder. Onaylanırsa evrenin kanona girer.',
    'Evren düzenleyicide Paylaş adımında “Kanona katılsın”ı seç ve uygulamadan gönder. Onaylanırsa evrenin kanona girer.'
  );
}
paket4 = paket4.replaceAll('Yazara gönder', 'Uygulamadan gönder');
paket4 = syncNamedFunction(paket4, evaSource, 'function evaEvrengezerIzni(n)', 'evaEvrengezerIzni');
paket4 = syncNamedFunction(paket4, evaSource, 'function evaStatuNotu(n)', 'evaStatuNotu');
paket4 = syncNamedFunction(paket4, evaSource, 'function evaEylemHtml(n)', 'evaEylemHtml');
paket4 = syncNamedFunction(paket4, evaSource, 'function evaYolHtml(n)', 'evaYolHtml');
paket4 = syncNamedFunction(paket4, evaSource, 'function evrenAtolyeCiz()', 'evrenAtolyeCiz');
const homepageSourceNow = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/85-e25-ana-sayfa-evrenler.js'), 'utf8');
paket4 = syncNamedFunction(paket4, homepageSourceNow, 'function anaSayfaRastgeleEvrenCiz()', 'anaSayfaRastgeleEvrenCiz');
paket4 = syncNamedFunction(paket4, homepageSourceNow, 'function anaEvrenlerCiz()', 'anaEvrenlerCiz');

const kodStilSource = fs.readFileSync(path.join(ROOT_DIR, 'js/engine/73-evren-kod-stil.js'), 'utf8');
paket4 = syncNamedFunction(paket4, kodStilSource, 'function eksVitrinBolumu(t)', 'eksVitrinBolumu');
fs.writeFileSync(paket4Path, paket4, 'utf8');

const package4Tag = /<script(?:\s+defer)?\s+src=["']js\/paket-4\.js[^"']*["'](?:\s+defer)?><\/script>/;
const bundledNames = new Set(POST_PAKET_SCRIPTS);
function addStaticPackageReference(html, label) {
  if (!package4Tag.test(html)) throw new Error(`${label} paket-4 scripti bulunamadı; paket üretimi durduruldu.`);
  let result = html.replace(/<script\b[^>]*src=["']([^"']+)["'][^>]*><\/script>/gi, (tag, src) => {
    const clean = src.split('?')[0];
    return bundledNames.has(clean) || clean === 'js/paket-5.js' ? '' : tag;
  });
  if (!/src=["']js\/paket-5\.js(?:\?|["'])/.test(result)) {
    result = result.replace(package4Tag, (tag) => `${tag}\n<script defer src="js/paket-5.js?v=build"></script>`);
  }
  return result.replace(/\n{3,}/g, '\n\n');
}
indexForScripts = addStaticPackageReference(indexForScripts, 'index.html');
indexForScripts = indexForScripts.replace(/\n{3,}/g, '\n\n');
fs.writeFileSync(indexPathForScripts, indexForScripts, 'utf8');

// 2. Paket karması hesapla. Tarih kullanılmaz; aynı girdiler aynı cache adını üretir.
syncTerminalRoutes(ROOT_DIR);
const navigationSource = fs.readFileSync(path.join(ROOT_DIR, 'js/arayuz/18-gezinme.js'), 'utf8');
routeBundle = fs.readFileSync(routeBundlePath, 'utf8');
function balancedInitializer(text, name, opening, closing) {
  const marker = `${name}=`;
  const markerAt = text.indexOf(marker);
  if (markerAt < 0 || text.indexOf(marker, markerAt + marker.length) >= 0) {
    throw new Error(`Navigation initializer ${name} tekil değil; paket üretimi durduruldu.`);
  }
  let start = markerAt + marker.length;
  while (/\s/.test(text[start] || '')) start++;
  if (text[start] !== opening) throw new Error(`Navigation initializer ${name} beklenen ${opening} ile başlamıyor.`);
  let depth = 0;
  let quote = '';
  let escaped = false;
  for (let i = start; i < text.length; i++) {
    const char = text[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'" || char === '`') { quote = char; continue; }
    if (char === opening) depth++;
    else if (char === closing && --depth === 0) return { start, end: i + 1, value: text.slice(start, i + 1) };
  }
  throw new Error(`Navigation initializer ${name} kapanmıyor; paket üretimi durduruldu.`);
}
for (const [name, opening, closing] of [
  ['GEZINME', '[', ']'],
  ['GEZINME_ANA', '[', ']'],
  ['SAYFA_GIZLI_BOLUMLER', '{', '}'],
  ['YARDIMCI_BOLUMLER', '[', ']']
]) {
  const sourceValue = balancedInitializer(navigationSource, name, opening, closing).value;
  const bundleValue = balancedInitializer(routeBundle, name, opening, closing);
  if (bundleValue.value !== sourceValue) {
    routeBundle = routeBundle.slice(0, bundleValue.start) + sourceValue + routeBundle.slice(bundleValue.end);
  }
}
// Lock controls are part of the legacy paket-1 runtime. Keep the served copy
// in sync with their canonical sources, including the GitHub-versioned config.
function replaceSourceRange(bundle, source, sourceStart, sourceEnd, bundleStart, bundleEnd, label) {
  const a = source.indexOf(sourceStart);
  const b = source.indexOf(sourceEnd, a + sourceStart.length);
  const c = bundle.indexOf(bundleStart);
  const d = bundle.indexOf(bundleEnd, c + bundleStart.length);
  if (a < 0 || b <= a || c < 0 || d <= c) {
    throw new Error(`${label} kaynak/paket sınırları bulunamadı; paket üretimi durduruldu.`);
  }
  return bundle.slice(0, c) + source.slice(a, b) + bundle.slice(d);
}
const lockSource = fs.readFileSync(path.join(ROOT_DIR, 'js/arsiv/23-kanon-kilidi.js'), 'utf8');
const walletSource = fs.readFileSync(path.join(ROOT_DIR, 'js/core/03-cuzdan.js'), 'utf8');
const adminSource = fs.readFileSync(path.join(ROOT_DIR, 'js/admin/22-yonetici.js'), 'utf8');
const kanonStart = 'function kilitAyarlariniHazirla()';
const kanonEnd = 'const KANON_GRUPLARI=';
if (routeBundle.includes(kanonStart)) {
  routeBundle = replaceSourceRange(routeBundle, lockSource, kanonStart, kanonEnd, kanonStart, kanonEnd, 'kilit config');
} else {
  const a = lockSource.indexOf(kanonStart);
  const b = lockSource.indexOf(kanonEnd, a + kanonStart.length);
  const c = routeBundle.indexOf(kanonEnd);
  if (a < 0 || b <= a || c < 0) throw new Error('Kilit config ilk paket enjeksiyonu için sınırlar bulunamadı; paket üretimi durduruldu.');
  routeBundle = routeBundle.slice(0, c) + lockSource.slice(a, b) + routeBundle.slice(c);
}
routeBundle = replaceSourceRange(routeBundle, lockSource, 'function bolumErisimi(i)', 'const KANON_DISI_EVRENLER=', 'function bolumErisimi(i)', 'const KANON_DISI_EVRENLER=', 'page lock gate');
routeBundle = replaceSourceRange(routeBundle, walletSource, 'function kilitAcik(n)', 'function cuzdanGoster()', 'function kilitAcik(n)', 'function cuzdanGoster()', 'product lock gate');
routeBundle = replaceSourceRange(routeBundle, adminSource, 'const YONETICI_ANAHTAR=', 'function katmanListesi()', 'const YONETICI_ANAHTAR=', 'function katmanListesi()', 'admin session persistence');
const tabNavStart = '/* TentiFor 4 Sekmeli Gezinme (v6.3.0) */';
const tabNavEnd = '(function tfFanSadelestir()';
if (navigationSource.includes(tabNavStart) && navigationSource.includes(tabNavEnd) && routeBundle.includes(tabNavStart)) {
  const sourceTab = navigationSource.slice(navigationSource.indexOf(tabNavStart), navigationSource.indexOf(tabNavEnd));
  const bundleTabStart = routeBundle.indexOf(tabNavStart);
  const bundleTabClose = routeBundle.indexOf('})();', bundleTabStart);
  if (bundleTabStart >= 0 && bundleTabClose > bundleTabStart) {
    routeBundle = routeBundle.slice(0, bundleTabStart) + sourceTab.trimEnd() + '\n\n' + routeBundle.slice(bundleTabClose + 5).replace(/^\n+/, '');
  }
}
fs.writeFileSync(routeBundlePath, routeBundle, 'utf8');
const hashGirdileri = [
  'index.html', 'manifest.webmanifest', 'package.json', 'veri.json',
  'veri.en.json',
  'paylasim.png', 'favicon.ico', 'css', 'js', 'ikon', 'yazitipi', 'evrenler'
];
function hashGirdisi(relative) {
  if (isUygulamaKoduPath(relative)) return;
  const full = path.join(ROOT_DIR, relative);
  if (!fs.existsSync(full)) return;
  const stat = fs.statSync(full);
  if (stat.isDirectory()) {
    for (const child of fs.readdirSync(full).sort()) hashGirdisi(path.join(relative, child));
    return;
  }
  let content = fs.readFileSync(full);
  if (relative === 'index.html') {
    content = Buffer.from(content.toString('utf8')
      .replace(/<meta name="tentifor-paket" content="[^"]*">/, '<meta name="tentifor-paket" content="<paket>">')
      .replace(/((?:js|css)\/(?!style\.css\?v=)[^"'\s?]+\?v=)[^"'&\s]+/g, '$1<paket>'));
  }
  paketHash.update(relative).update('\0').update(content).update('\0');
}
const paketHash = crypto.createHash('md5');
hashGirdileri.forEach(hashGirdisi);
const karma = paketHash.digest('hex').substring(0, 12);
const cssPath = path.join(ROOT_DIR, 'css', 'style.css');
const cssHash = crypto.createHash('md5').update(fs.readFileSync(cssPath)).digest('hex').substring(0, 12);

console.log(`✓ Yeni paket karması: ${karma}`);
console.log(`✓ CSS cache hash’i: ${cssHash}`);

// 3. surum.json güncelle
let eskiSurum = null;
try { eskiSurum = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'surum.json'), 'utf8')); } catch {}
const surumVeri = {
  paket: karma,
  surum: veri.surum || '4.5.0',
  kuruldu: eskiSurum && eskiSurum.paket === karma && eskiSurum.kuruldu ? eskiSurum.kuruldu : new Date().toISOString()
};

fs.writeFileSync(
  path.join(ROOT_DIR, 'surum.json'),
  JSON.stringify(surumVeri, null, 2),
  'utf-8'
);
console.log('✓ surum.json güncellendi');

// 4. sw.js güncelle
const swPath = path.join(ROOT_DIR, 'sw.js');
if (fs.existsSync(swPath)) {
  let swIcerik = fs.readFileSync(swPath, 'utf-8');
  swIcerik = swIcerik.replace(
    /const ONBELLEK = ["'][^"']+["'];/,
    `const ONBELLEK = "tentiforapp-${karma}";`
  );
  swIcerik = swIcerik.replace(/css\/style\.css\?v=[^"'\s]+/g, `css/style.css?v=${cssHash}`);
  swIcerik = swIcerik.replace(/((?:js|css)\/(?!style\.css\?v=)[^"'\s?]+\?v=)[^"'&\s]+/g, `$1${karma}`);
  fs.writeFileSync(swPath, swIcerik, 'utf-8');
  console.log(`✓ sw.js önbellek anahtarı güncellendi (tentiforapp-${karma})`);
}

// 4.1 index.html meta etiketlerini güncelle (Sonsuz güncelle döngüsünü bitirir)
const indexPath = path.join(ROOT_DIR, 'index.html');
if (fs.existsSync(indexPath)) {
  let indexIcerik = fs.readFileSync(indexPath, 'utf-8');
  indexIcerik = indexIcerik.replace(
    /<meta name="tentifor-paket" content="[^"]*">/,
    `<meta name="tentifor-paket" content="${karma}">`
  );
  if (indexIcerik.includes('name="tentifor-surum"')) {
    indexIcerik = indexIcerik.replace(
      /<meta name="tentifor-surum" content="[^"]*">/,
      `<meta name="tentifor-surum" content="${veri.surum || '4.6.1'}">`
    );
  }
  indexIcerik = indexIcerik.replace(/((?:js|css)\/(?!style\.css\?v=)[^"'\s?]+\?v=)[^"'&\s]+/g, `$1${karma}`);
  indexIcerik = indexIcerik.replace(/css\/style\.css\?v=[^"']+/g, `css/style.css?v=${cssHash}`);
  fs.writeFileSync(indexPath, indexIcerik, 'utf-8');
  console.log(`✓ index.html meta paketi güncellendi (${karma})`);
}

// Service Worker'ın JS/CSS precache URL'leri index'in gerçekten yüklediği
// dosyalardan türetilir; diğer başlangıç varlıkları mevcut sırada korunur.
if (fs.existsSync(swPath) && fs.existsSync(indexPath)) {
  const indexIcerik = fs.readFileSync(indexPath, 'utf8');
  const indexAssets = [];
  for (const match of indexIcerik.matchAll(/<(script|link)\b[^>]*>/gi)) {
    const tag = match[0];
    const attr = match[1].toLowerCase() === 'script' ? 'src' : 'href';
    const url = tag.match(new RegExp(`\\b${attr}=["']([^"']+)["']`, 'i'))?.[1];
    if (!url || !/^(?:js|css)\/.+\.(?:js|css)(?:\?|$)/.test(url)) continue;
    if (!url.includes('?v=')) throw new Error(`Sürümsüz uygulama asset’i index.html içinde: ${url}`);
    indexAssets.push(url);
  }
  const assetUrls = [...new Set([...indexAssets, `css/terminal.css?v=${karma}`])];
  let swIcerik = fs.readFileSync(swPath, 'utf8');
  const ilkMatch = swIcerik.match(/const ILK\s*=\s*\[([\s\S]*?)\];/);
  if (!ilkMatch) throw new Error('sw.js ILK precache listesi bulunamadı; paket üretimi durduruldu.');
  const oldUrls = [...ilkMatch[1].matchAll(/["']([^"']+)["']/g)].map((item) => item[1]);
  const nonAssetUrls = oldUrls.filter((url) => !/^(?:js|css)\//.test(url));
  const allUrls = [...new Set([...nonAssetUrls, ...assetUrls])];
  const newList = `const ILK = [\n${allUrls.map((url) => `  ${JSON.stringify(url)},`).join('\n')}\n];`;
  swIcerik = swIcerik.replace(/const ILK\s*=\s*\[[\s\S]*?\];/, newList);
  fs.writeFileSync(swPath, swIcerik, 'utf8');
}

// 5. Capacitor kabuk için www dizinini senkronize et (APK uyumlu & şişkinliksiz)
const wwwDir = path.join(ROOT_DIR, 'uygulama', 'kabuk', 'www');
if (fs.existsSync(path.dirname(wwwDir))) {
  const hataSayfasi = path.join(wwwDir, 'hata.html');
  fs.rmSync(wwwDir, { recursive: true, force: true });
  fs.mkdirSync(wwwDir, { recursive: true });

  const dosyalarVeDizinler = [
    'index.html',
    'veri.json',
    'veri.en.json',
    'surum.json',
    'manifest.webmanifest',
    'favicon.ico',
    'sw.js',
    'css',
    'js',
    'ikon',
    'yazitipi',
    'evrenler',
    'macera',
    'evrenatolye',
    'evrenAtolye',
    'evren-atolye',
  ];

  const isApkExcludedPath = (relPath) => {
    const norm = relPath.replaceAll('\\', '/');
    if (norm === 'ikon/og' || norm.startsWith('ikon/og/')) return true;
    return isHiddenUniverseAssetPath(relPath);
  };

  for (const oge of dosyalarVeDizinler) {
    const kaynak = path.join(ROOT_DIR, oge);
    const hedef = path.join(wwwDir, oge);
    if (fs.existsSync(kaynak)) {
      const stats = fs.statSync(kaynak);
      if (stats.isDirectory()) {
        fs.cpSync(kaynak, hedef, { recursive: true, filter: (src) => !isApkExcludedPath(path.relative(ROOT_DIR, src)) });
      } else {
        copyPublicAsset(kaynak, hedef, oge);
      }
    }
  }
  fs.copyFileSync(path.join(wwwDir, "index.html"), hataSayfasi);
  // APK çıktısı da uygulamaya özel katmanı taşır; web kökü ve dist bundan etkilenmez.
  const apkEtiketTag = `<script defer src="js/uygulama/surum-etiketi.js?v=${karma}"></script>`;
  const apkTamEkranTag = `<script type="module" src="js/uygulama/harita-tam-ekran.js?v=${karma}"></script>`;
  for (const rel of ['index.html', path.join('macera', 'index.html')]) {
    const file = path.join(wwwDir, rel);
    if (!fs.existsSync(file)) continue;
    let html = fs.readFileSync(file, 'utf8');
    if (html.includes('js/uygulama/') || !html.includes('</body>')) continue;
    const ek = `${apkEtiketTag}\n${apkTamEkranTag}`;
    html = html.replace('</body>', `${ek}\n</body>`);
    fs.writeFileSync(file, html, 'utf8');
  }
  console.log('✓ uygulama/kabuk/www yerel APK varlıkları güncellendi (macera ve uygulama katmanı dahil, ikon/og hariç)');
}

// 5.1 Android Gradle versionCode/versionName ve kabuk/package.json sürümünü senkronize et
const gradleAppPath = path.join(ROOT_DIR, 'uygulama', 'kabuk', 'android', 'app', 'build.gradle');
const shellPkgPath = path.join(ROOT_DIR, 'uygulama', 'kabuk', 'package.json');
const semverParts = String(canonicalVersion || '').split('.').map(Number);
if (semverParts.length === 3 && semverParts.every((n) => Number.isInteger(n) && n >= 0)) {
  const expectedVersionCode = semverParts[0] * 1000 + semverParts[1] * 100 + semverParts[2] - 1;
  if (fs.existsSync(gradleAppPath)) {
    const gradleBefore = fs.readFileSync(gradleAppPath, 'utf8');
    const gradleAfter = gradleBefore
      .replace(/versionCode\s+\d+/, `versionCode ${expectedVersionCode}`)
      .replace(/versionName\s+"[^"]+"/, `versionName "${canonicalVersion}"`);
    if (gradleAfter !== gradleBefore) {
      fs.writeFileSync(gradleAppPath, gradleAfter, 'utf8');
      console.log(`✓ Android build.gradle sürümü senkronize edildi (${canonicalVersion} / code ${expectedVersionCode})`);
    }
  }
  if (fs.existsSync(shellPkgPath)) {
    const shellPkgRaw = fs.readFileSync(shellPkgPath, 'utf8');
    const shellPkgObj = JSON.parse(shellPkgRaw);
    if (shellPkgObj.version !== canonicalVersion) {
      shellPkgObj.version = canonicalVersion;
      fs.writeFileSync(shellPkgPath, `${JSON.stringify(shellPkgObj, null, 2)}\n`, 'utf8');
      console.log(`✓ uygulama/kabuk/package.json sürümü senkronize edildi (${canonicalVersion})`);
    }
  }
}

// 6. Cloudflare Pages uyumluluğu için dist dizinini senkronize et
const distDir = path.join(ROOT_DIR, 'dist');
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

const distDosyalarVeDizinler = [
  'index.html',
  'veri.json',
  'veri.en.json',
  'surum.json',
  'manifest.webmanifest',
  'favicon.ico',
  'sw.js',
  'robots.txt',
  'llms.txt',
  'sitemap.xml',
  'paylasim.png',
  'google-dogrulama.txt',
  'ads.txt',
  '_headers',
  '_redirects',
  'css',
  'js',
  'ikon',
  'yazitipi',
  'evrenler',
  'macera',
  'evrenatolye',
  'evrenAtolye',
  'evren-atolye',
  'u',
];

// Web-only release, sürümü farklı veya hash'i uyuşmayan eski APK'yı production
// çıktısına taşımaz. Native artifact ancak aynı canonical sürüm ve metadata
// doğrulaması birlikte sağlanırsa dağıtılır; aksi halde web build güvenle devam eder.
const apkDir = path.join(ROOT_DIR, 'uygulama', 'indir');
let nativeApkReady = false;
try {
  const apkMeta = JSON.parse(fs.readFileSync(path.join(apkDir, 'apk.json'), 'utf8'));
  const apkPath = path.join(apkDir, 'tentiforapp.apk');
  const apkHash = crypto.createHash('sha256').update(fs.readFileSync(apkPath)).digest('hex');
  nativeApkReady = apkMeta.version === canonicalVersion
    && Number(apkMeta.sizeBytes) === fs.statSync(apkPath).size
    && apkMeta.sha256 === apkHash;
} catch {}
if (nativeApkReady) {
  const kaynak = path.join(ROOT_DIR, 'uygulama/indir');
  fs.cpSync(kaynak, path.join(distDir, 'uygulama/indir'), { recursive: true });
  console.log('✓ Sürüm uyumlu APK ve metadata dist içine kopyalandı');
} else {
  console.log('⚠ Web-only build: sürümü/hash’i uyuşmayan APK dist içine kopyalanmadı');
}
// Native/Termux kaynak kodu ve bundled www production web çıktısına taşınmaz.
for (const oge of ['uygulama/ac', '.well-known']) {
  const kaynak = path.join(ROOT_DIR, oge);
  const hedef = path.join(distDir, oge);
  if (fs.existsSync(kaynak)) fs.cpSync(kaynak, hedef, { recursive: true });
}

for (const oge of distDosyalarVeDizinler) {
  const kaynak = path.join(ROOT_DIR, oge);
  const hedef = path.join(distDir, oge);
  if (fs.existsSync(kaynak)) {
    const stats = fs.statSync(kaynak);
    if (stats.isDirectory()) {
      fs.cpSync(kaynak, hedef, { recursive: true, filter: (src) => !isHiddenUniverseAssetPath(path.relative(ROOT_DIR, src)) && !isUygulamaKoduPath(path.relative(ROOT_DIR, src)) });
    } else {
      copyPublicAsset(kaynak, hedef, oge);
    }
  }
}
// Canlı siteye geçen APK bu tek modülü buradan yükler; hiçbir sayfa ve önbellek listesi ona başvurmaz.
fs.mkdirSync(path.join(distDir, 'js', 'uygulama'), { recursive: true });
fs.copyFileSync(path.join(ROOT_DIR, 'js/uygulama/harita-tam-ekran.js'), path.join(distDir, 'js/uygulama/harita-tam-ekran.js'));

const seoIndex = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
// Crawlers/social bots receive a static page snapshot. Database entries come only from the
// privacy-filtered public RPC; local universe pages require an approved registry record and a
// matching evrenler/{id}.json file. Private/draft database rows are never copied into output.
// Deneme has no runtime catalog/payload; E126's generated path currently points to the
// unsupported #/ev/site/e126 route. Exclude only these broken URLs until their routes are fixed.
const excludedUnopenableWorldSlugs = new Set(['deneme']);
const seoRouteAllowed = (item) => !(item && item.tur === 'evren' && excludedUnopenableWorldSlugs.has(String(item.slug || '').toLowerCase()));
const e24PublicSections = publicE24Sections(veri);
const e24PublicCharacters = publicE24Characters(veri);
const staticSeoPages = [
  { tur: 'sayfa', path: '/e24/', title: 'E24 — TentiFor', description: 'E24 (Tömye) arşivi: karakterler, gezegen haritası, zaman çizelgesi, roman ve okuma rotaları.', publicSections: e24PublicSections, publicCharacters: e24PublicCharacters },
  { tur: 'sayfa', path: '/fan/', title: 'Fan evrenleri — TentiFor', description: 'Okuyucuların yazdığı fan hikâyeleri ve fan evrenleri. Oku, kendi hikâyeni yaz veya dosyanı aç.' },
  { tur: 'sayfa', path: '/oyunlar/', title: 'Oyunlar — TentiFor', description: 'Nöbet, Gırı Çevirmeni, Yazı Çözme ve günlük bulmaca dahil yedi oyun; yarışlar ve arşiv avı ücretsiz.' },
  { tur: 'sayfa', path: '/atolye/', title: 'Evren Kurma Atölyesi — Ücretsiz Evren Kurma Sitesi | TentiFor', description: 'Karakter, harita, tarih, takvim ve kurallarını tek yerde tasarla. Ücretsiz Türkçe evren kurma aracı TentiFor Atölye.' },
  { tur: 'sayfa', path: '/yonetici/', title: 'Yönetici paneli — TentiFor', description: 'TentiFor yönetici paneli ve evren yönetim araçları.' },
  { tur: 'sayfa', path: '/okuma/', title: 'Okuma — TentiFor', description: 'Tömye ve Ax-24 evrenlerinden roman, olaylar, kısa hikâyeler ve okuma rotaları. Nereden başlayacağını seç.' },
  { tur: 'evren', slug: 'e24', baslik: 'E24', ozet: 'E24, evren seçilmeden gezinirken kullanılan varsayılan evrendir. Karakterler, harita ve okuma içerikleri bu evrene bağlıdır.', publicSections: e24PublicSections, publicCharacters: e24PublicCharacters },
  { tur: 'evren', slug: 'ax24', baslik: veri.kanonEvrenleri?.ax24?.ad || 'Ax-24', ozet: typeof veri.kanonEvrenleri?.ax24?.ozet === 'string' ? veri.kanonEvrenleri.ax24.ozet : '', publicCharacters: publicUniverseCharacters(ROOT_DIR, veri, 'ax24') },
  { tur: 'evren', slug: 'e25', baslik: veri.kanonEvrenleri?.e25?.ad || 'E25', ozet: typeof veri.kanonEvrenleri?.e25?.ozet === 'string' ? veri.kanonEvrenleri.e25.ozet : '', publicCharacters: publicUniverseCharacters(ROOT_DIR, veri, 'e25') },
  { tur: 'evren', slug: 'e99', baslik: veri.e99?.ad || 'E99', ozet: typeof veri.e99?.ozet === 'string' ? veri.e99.ozet : '', publicCharacters: publicUniverseCharacters(ROOT_DIR, veri, 'e99') },
  ...approvedCanonicalUniversePages(ROOT_DIR, veri)
].filter(seoRouteAllowed);
const appRoutes = [
  { path: '/sen/', title: 'Sen — TentiFor', description: 'TentiFor kullanıcı alanı, arşivci kartı, defter ve ayarlar.' },
  { path: '/moderasyon/', title: 'Moderasyon — TentiFor', description: 'TentiFor moderasyon paneli. Erişim için moderatör kodu gerekir.' },
  { path: '/baglar/', title: 'Bağlar — TentiFor', description: 'TentiFor bağlar, aile ağacı ve ilişki ağı.' },
  { path: '/dunya/', title: 'Dünya — TentiFor', description: 'TentiFor dünya haritası ve zaman çizelgesi.' },
  { path: '/harita/', title: 'Harita — TentiFor', description: 'Tömye ve Ax-24 gezegen haritaları, zaman çizelgesi ve Tömye takvimi.' },
  { path: '/e24/', title: 'E24 — TentiFor', description: 'E24 (Tömye) arşivi: karakterler, gezegen haritası, zaman çizelgesi, roman ve okuma rotaları.' },
  { path: '/belgeler/', title: 'Belgeler — TentiFor', description: 'Tömye evreninden mektuplar, günlükler, alıntılar ve belgeler.' },
  { path: '/testler/', title: 'Testler — TentiFor', description: 'Hangi Delilik Karakterisin? ve Kimlik Sınavı: Tömye evreni üzerine iki ücretsiz test. Sonucunu hemen gör.' },
  { path: '/araclar/', title: 'Araçlar — TentiFor', description: 'Kyldo yazısı, isim sistemi, karakter karşılaştırma ve Tömye takvimi gibi TentiFor araçları.' },
  { path: '/proje/', title: 'Proje — TentiFor', description: 'TentiFor proje bilgileri, basın kiti ve moodboard.' },
];
let publicSeoPages = [];
if (process.env.TF_SEO_STATIC_ONLY !== '1') {
  try {
    publicSeoPages = (await fetchPublicSeoPages(ROOT_DIR)).filter(seoRouteAllowed);
    console.log(`✓ Public SEO snapshot alındı (${publicSeoPages.length} yayınlanabilir profil/evren/okuma rotası)`);
  } catch {
    console.warn('⚠ Public SEO snapshot alınamadı; açık statik ve onaylı yerel kanon rotaları üretildi. Gizli/taslak veriler fallback’e eklenmez.');
  }
}
const routeCount = writeSeoRoutes({ indexHtml: seoIndex, distDir, items: publicSeoPages, staticPages: staticSeoPages, appRoutes });
// dist temiz kurulur; kök dizindeki önceki derleme kopyalarını da yalnızca
// SEO üreticisinin işaretli evren HTML dosyaları için güncel kayıtlarla eşitle.
const currentPublicWorldSlugs = new Set([...publicSeoPages, ...staticSeoPages]
  .filter((item) => item && item.tur === 'evren' && typeof item.slug === 'string')
  .map((item) => item.slug.toLowerCase()));
for (const root of [ROOT_DIR, wwwDir]) {
  const worldDir = path.join(root, 'evren');
  if (!fs.existsSync(worldDir)) continue;
  for (const entry of fs.readdirSync(worldDir, { withFileTypes: true })) {
    const slug = entry.isDirectory()
      ? entry.name
      : (entry.isFile() && entry.name.toLowerCase().endsWith('.html') ? entry.name.slice(0, -5) : '');
    if (!slug || currentPublicWorldSlugs.has(slug.toLowerCase())) continue;
    if (entry.isDirectory()) {
      const routeDir = path.join(worldDir, entry.name);
      const routeIndex = path.join(routeDir, 'index.html');
      if (fs.existsSync(routeIndex) && fs.readFileSync(routeIndex, 'utf8').includes('data-seo-fallback')) {
        fs.unlinkSync(routeIndex);
        try { fs.rmdirSync(routeDir); } catch { /* preserve non-generated files */ }
      }
    }
    const flatPage = path.join(worldDir, `${slug}.html`);
    if (fs.existsSync(flatPage) && fs.readFileSync(flatPage, 'utf8').includes('data-seo-fallback')) fs.unlinkSync(flatPage);
  }
}
// Yönetici paneli kendi HTML rotasında çalışır; genel SEO fallback'i içindeki
// içerik bölümlerini gizleyen stil burada kullanılmaz. Panel Sen kabuğuna girmez.
const yoneticiHtml = renderStandaloneAdminPage(seoIndex);
for (const root of [distDir, ROOT_DIR, wwwDir]) {
  if (!root || !fs.existsSync(root)) continue;
  const targets = [path.join(root, 'yonetici', 'index.html'), path.join(root, 'yonetici.html')];
  for (const target of targets) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, yoneticiHtml, 'utf8');
  }
}
// Public SEO sayfalarını yalnızca kök dizinle eşitle (APK www içine arama motoru
// kopyaları konmaz; Capacitor SPA tüm rotaları index.html üzerinden açar).
for (const route of [...staticSeoPages, ...publicSeoPages, ...appRoutes]) {
  const routePath = route.path || seoMetadata(route)?.route || '';
  const rel = routePath.replace(/^\/+|\/+$/g, '');
  if (!rel) continue;
  const distRoute = path.join(distDir, rel);
  const rootRoute = path.join(ROOT_DIR, rel);
  if (fs.existsSync(distRoute)) {
    fs.cpSync(distRoute, rootRoute, { recursive: true });
  }
  const distFlat = path.join(distDir, `${rel}.html`);
  const rootFlat = path.join(ROOT_DIR, `${rel}.html`);
  if (fs.existsSync(distFlat)) {
    fs.copyFileSync(distFlat, rootFlat);
  }
}
// Bağımsız statik evren kurma rehberi: kök ve dist içine kopyalanır.
const rehberKaynak = path.join(ROOT_DIR, 'evren-kurma-rehberi.html');
if (fs.existsSync(rehberKaynak)) {
  const rehberHtml = fs.readFileSync(rehberKaynak, 'utf8');
  for (const target of [
    path.join(distDir, 'evren-kurma-rehberi', 'index.html'),
    path.join(distDir, 'evren-kurma-rehberi.html'),
    path.join(ROOT_DIR, 'evren-kurma-rehberi', 'index.html')
  ]) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, rehberHtml, 'utf8');
  }
}
// Otomatik llms.txt: yalnızca herkese açık alanlardan, spoiler katmanları hariç üretilir.
const llmsIcerik = buildLlmsTxt(ROOT_DIR, veri);
for (const target of [path.join(ROOT_DIR, 'llms.txt'), path.join(distDir, 'llms.txt')]) {
  fs.writeFileSync(target, llmsIcerik, 'utf8');
}
// SEO ve uygulama sayfalarının sabit HTML'sinde gizli evren başlıkları kalmasın.
for (const root of [ROOT_DIR, distDir, wwwDir]) {
  if (!root || !fs.existsSync(root)) continue;
  for (const file of fs.readdirSync(root, { recursive: true })) {
    if (typeof file !== 'string' || !file.endsWith('.html')) continue;
    const full = path.join(root, file);
    if (!fs.statSync(full).isFile()) continue;
    const html = fs.readFileSync(full, 'utf8');
    const cleaned = stripHiddenUniverseSections(html);
    if (cleaned !== html) fs.writeFileSync(full, cleaned, 'utf8');
  }
}
const seo404Content = renderSeoNotFound(seoIndex);
fs.writeFileSync(path.join(distDir, '404.html'), seo404Content, 'utf8');
fs.writeFileSync(path.join(ROOT_DIR, '404.html'), seo404Content, 'utf8');
if (fs.existsSync(wwwDir)) {
  fs.writeFileSync(path.join(wwwDir, '404.html'), seo404Content, 'utf8');
}
if (fs.existsSync(path.join(distDir, 'sitemap.xml'))) {
  fs.copyFileSync(path.join(distDir, 'sitemap.xml'), path.join(ROOT_DIR, 'sitemap.xml'));
}
// Eski /tomye/ snapshot'ları ve artık üretilmeyen /u/* profilleri indexlenmesin.
const tomyeRedirectHtml = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>E24 — TentiFor</title>
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="https://tentifor.com/e24/">
<meta http-equiv="refresh" content="0; url=/e24/">
<script>location.replace('/e24/' + location.search);</script>
</head>
<body>
<p><a href="/e24/">E24 sayfasına git</a></p>
</body>
</html>
`;
const eskiRotaYonlendirmeleri = [
  { rels: ['arsiv/index.html', 'arsiv.html'], hedef: '/e24/', baslik: 'E24 — TentiFor' },
  { rels: ['topluluk/index.html', 'topluluk.html'], hedef: '/fan/', baslik: 'Fan — TentiFor' }
];
for (const root of [ROOT_DIR, distDir, wwwDir]) {
  if (!root || !fs.existsSync(root)) continue;
  for (const rel of ['tomye/index.html', 'tomye.html']) {
    const target = path.join(root, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, tomyeRedirectHtml, 'utf8');
  }
  for (const yonlendirme of eskiRotaYonlendirmeleri) {
    const html = `<!DOCTYPE html>\n<html lang="tr">\n<head>\n<meta charset="utf-8">\n<title>${yonlendirme.baslik}</title>\n<meta name="robots" content="noindex, follow">\n<link rel="canonical" href="https://tentifor.com${yonlendirme.hedef}">\n<meta http-equiv="refresh" content="0; url=${yonlendirme.hedef}">\n<script>location.replace('${yonlendirme.hedef}' + location.search);</script>\n</head>\n<body>\n<p><a href="${yonlendirme.hedef}">Yeni sayfaya git</a></p>\n</body>\n</html>\n`;
    for (const rel of yonlendirme.rels) {
      const target = path.join(root, rel);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, html, 'utf8');
    }
  }
  const profileRoot = path.join(root, 'u');
  if (!fs.existsSync(profileRoot)) continue;
  for (const file of fs.readdirSync(profileRoot, { recursive: true })) {
    if (typeof file !== 'string' || !file.endsWith('.html')) continue;
    const full = path.join(profileRoot, file);
    if (!fs.statSync(full).isFile()) continue;
    const html = fs.readFileSync(full, 'utf8');
    const next = html
      .replace(/<meta\s+name=["']robots["']\s+content=["'][^"']*["']\s*>/i, '<meta name="robots" content="noindex, follow">')
      .replace(/<meta\s+content=["'][^"']*["']\s+name=["']robots["']\s*>/i, '<meta name="robots" content="noindex, follow">');
    if (next !== html) fs.writeFileSync(full, next, 'utf8');
    else if (!/noindex,\s*follow/i.test(html)) {
      fs.writeFileSync(full, html.replace('</head>', '  <meta name="robots" content="noindex, follow">\n</head>'), 'utf8');
    }
  }
}

function deduplicateCriticalFonts(html) {
  return html.replace(/(<style\b[^>]*\bid=["']kritikCss["'][^>]*>)([\s\S]*?)(<\/style>)/gi, (_match, open, css, close) => {
    const seen = new Set();
    const cleaned = css.replace(/@font-face\s*\{[^{}]*\}/g, (face) => {
      const signature = face.replace(/\s+/g, ' ').trim();
      if (seen.has(signature)) return '';
      seen.add(signature);
      return face;
    });
    return `${open}${cleaned}${close}`;
  });
}

function collectHtmlFiles(directory, output = []) {
  if (!directory || !fs.existsSync(directory)) return output;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) collectHtmlFiles(full, output);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) output.push(full);
  }
  return output;
}

const htmlTargets = new Set([
  ...collectHtmlFiles(ROOT_DIR),
  ...collectHtmlFiles(distDir),
  ...collectHtmlFiles(wwwDir)
]);
for (const file of htmlTargets) {
  let html = fs.readFileSync(file, 'utf8');
  if (package4Tag.test(html)) html = addStaticPackageReference(html, path.relative(ROOT_DIR, file));
  html = html.replace(/<meta name="tentifor-paket" content="[^"]*">/g, `<meta name="tentifor-paket" content="${karma}">`);
  html = html.replace(/((?:js|css)\/[^"'\s?]+\?v=)[^"'&\s]+/g, `$1${karma}`);
  html = html.replace(/css\/style\.css\?v=[^"'&\s]+/g, `css/style.css?v=${cssHash}`);
  html = deduplicateCriticalFonts(html).replace(/[ \t]+$/gm, '');
  if (html !== fs.readFileSync(file, 'utf8')) fs.writeFileSync(file, html, 'utf8');
}
// 7. Masaüstü (Tauri) web çıktısı: dist kopyası + yalnız uygulamaya özel katman.
// Web çıktısı (dist) uygulama kodunu taşımaz; masaüstü paketi js/uygulama katmanını alır.
const masaustuDir = path.join(ROOT_DIR, 'uygulama', 'masaustu');
const masaustuWebDir = path.join(masaustuDir, 'web');
const uygulamaKodDir = path.join(ROOT_DIR, 'js', 'uygulama');
if (fs.existsSync(path.join(masaustuDir, 'src-tauri'))) {
  fs.rmSync(masaustuWebDir, { recursive: true, force: true });
  fs.mkdirSync(masaustuWebDir, { recursive: true });
  fs.cpSync(distDir, masaustuWebDir, { recursive: true });
  if (fs.existsSync(uygulamaKodDir)) {
    fs.cpSync(uygulamaKodDir, path.join(masaustuWebDir, 'js', 'uygulama'), { recursive: true });
  }
  const surumJson = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'surum.json'), 'utf8'));
  const masaustuSurum = String(surumJson.surum || canonicalVersion);
  const tauriConfPath = path.join(masaustuDir, 'src-tauri', 'tauri.conf.json');
  if (fs.existsSync(tauriConfPath)) {
    const conf = JSON.parse(fs.readFileSync(tauriConfPath, 'utf8'));
    if (conf.version !== masaustuSurum || conf.productName !== 'TentiFor') {
      conf.productName = 'TentiFor';
      conf.version = masaustuSurum;
      fs.writeFileSync(tauriConfPath, `${JSON.stringify(conf, null, 2)}\n`, 'utf8');
    }
  }
  const cargoPath = path.join(masaustuDir, 'src-tauri', 'Cargo.toml');
  if (fs.existsSync(cargoPath)) {
    const cargoBefore = fs.readFileSync(cargoPath, 'utf8');
    const cargoAfter = cargoBefore.replace(/^(\[package\][\s\S]*?^version\s*=\s*")[^"]*(")/m, `$1${masaustuSurum}$2`);
    if (cargoAfter !== cargoBefore) fs.writeFileSync(cargoPath, cargoAfter, 'utf8');
  }
  const appScriptTags = [
    `<script defer src="js/uygulama/surum-etiketi.js?v=${karma}"></script>`,
    `<script defer src="js/uygulama/masaustu-kopru.js?v=${karma}"></script>`
  ].join('\n');
  for (const file of collectHtmlFiles(masaustuWebDir)) {
    let html = fs.readFileSync(file, 'utf8');
    if (html.includes('js/uygulama/')) continue;
    const maceraSayfasi = file.endsWith(path.join('macera', 'index.html'));
    if (!html.includes('js/paket-4.js') && !maceraSayfasi) continue;
    if (!html.includes('</body>')) continue;
    // Tam ekran çizim yalnız uygulamada: macera sayfası ve evren atölyesi (SPA) sayfaları.
    const tamEkranTag = `\n<script type="module" src="js/uygulama/harita-tam-ekran.js?v=${karma}"></script>`;
    html = html.replace('</body>', `${appScriptTags}${tamEkranTag}\n</body>`);
    fs.writeFileSync(file, html, 'utf8');
  }
  console.log(`✓ Masaüstü web çıktısı hazırlandı (uygulama katmanı dahil, sürüm ${masaustuSurum})`);
}

console.log(`✓ ${routeCount} public SEO sayfası ve yalnızca açık rotaları içeren sitemap üretildi`);
console.log('✓ dist üretim dizini senkronize edildi (Cloudflare Pages uyumlu)');

console.log('✨ Paketleme başarıyla tamamlandı.');
process.exit(0);
