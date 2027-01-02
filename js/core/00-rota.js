const ROTA_HASH_KALIR = /^#\/(kartpostal\/|fan\/paylasim|evren\/e126(?:\/|$))/;
const TF4_PUBLIC_ORIGIN = 'https://tentifor.com';
const ROTA_STATIK_DOSYA = /\.(?:js|mjs|css|json|png|jpe?g|gif|webp|svg|ico|woff2?|ttf|apk|xml|txt|webmanifest|map|html)$/i;

function yoldanRota(yol) {
  const parcalar = String(yol || '').split('/').filter((parca) => parca && parca !== 'index.html').map((parca) => {
    try { return decodeURIComponent(parca); } catch { return parca; }
  });
  if (!parcalar.length) return '';
  const ilk = String(parcalar[0]).toLocaleLowerCase('tr-TR');
  if (ilk === 'yonetici' || ilk === 'yönetici') return '#/yonetici';
  if (ilk === 'kesfet' || ilk === 'keşfet') return '#/arsiv';
  if (ilk === 'oyna') return '#/oyunlar';
  if (ilk === 'tomye' || ilk === 'e24') return parcalar.length === 1 ? '#/tomye' : '#/' + parcalar.join('/');
  if (ilk === 'evrenatolye' || ilk === 'evren-atolye') return '#/atolye';
  if (parcalar[0] === 'evren' && parcalar[1]) {
    if (['benim', 'acilan', 'fan', 'site', 'onizle'].includes(parcalar[1])) return '#/ev/' + parcalar.slice(1).join('/');
    if (parcalar[1] === 'e126') return '#/evren/e126';
    if (parcalar[1] === 'e99') return '#/ev/e99';
    if (parcalar[1] === 'e24') return '#/ev/site/e24';
    if (parcalar[1] === 'ax24') return '#/ev/site/ax24';
    if (parcalar[1] === 'e25') return '#/ev/site/e25';
    if (parcalar[1] === 'e26') return '#/ev/site/e26';
    if (/^e\d+$/.test(parcalar[1])) return '#/ev/' + parcalar[1];
    return '#/ev/fan/' + parcalar[1];
  }
  return '#/' + parcalar.join('/');
}

function rotadanYol(rotaMetni) {
  const parcalar = String(rotaMetni || '').replace(/^#\/?/, '').split('/').filter(Boolean);
  if (!parcalar.length || (parcalar.length === 1 && parcalar[0] === 'arsiv')) return '/';
  const yol = (bolumler) => '/' + bolumler.map(encodeURIComponent).join('/') + '/';
  if (parcalar[0] === 'tomye' && parcalar.length === 1) return '/e24/';
  if (parcalar[0] === 'evrenatolye' || parcalar[0] === 'evrenAtolye') return '/atolye/';
  if (parcalar[0] === 'evren' && parcalar[1] === 'e126' && parcalar.length === 2) return yol(['evren', 'e126']);
  if (parcalar[0] === 'yonetici' || parcalar[0] === 'yönetici') return '/yonetici/';
  if (parcalar[0] === 'macera') return '/macera/';
  if (parcalar[0] === 'ev') {
    if (parcalar[1] === 'e99' && parcalar.length === 2) return '/evren/e99/';
    if (parcalar.length === 2 && /^e\d+$/.test(parcalar[1])) return yol(['evren', parcalar[1]]);
    if (parcalar[1] === 'site' && parcalar[2] && (/^e\d+$/.test(parcalar[2]) || parcalar[2] === 'ax24') && parcalar[2] !== 'e99') return yol(['evren', parcalar[2]]);
    if (parcalar[1] === 'fan' && parcalar[2] && (!/^e\d+$/.test(parcalar[2]) || !['e25', 'e99'].includes(parcalar[2])) && !['benim', 'acilan', 'fan', 'site'].includes(parcalar[2])) return yol(['evren', parcalar[2]]);
    return yol(['evren'].concat(parcalar.slice(1)));
  }
  return yol(parcalar);
}

function rotaHashDuzelt(hash) {
  const h = String(hash || '');
  if (h === '#/kesfet' || h === '#/keşfet') return '#/arsiv';
  if (h === '#/oyna') return '#/oyunlar';
  if (h === '#/tomye') return '#/tomye';
  return h;
}

function testFanEvrenRota(rotaMetni) {
  const match = /^#\/ev\/fan\/([^/]+)$/.exec(String(rotaMetni || ''));
  if (!match || typeof veri === 'undefined' || !veri) return null;
  let id;
  try { id = decodeURIComponent(match[1]); } catch { id = match[1]; }
  const evrenler = veri.fanEserleri && veri.fanEserleri.evrenler;
  if (!Array.isArray(evrenler)) return null;
  return evrenler.find((evren) => evren && evren.test === true && String(evren.id || '') === id) || null;
}

function rotaHashKalir(rotaMetni) {
  return false && (ROTA_HASH_KALIR.test(String(rotaMetni || '')) || /^#\/ev\/(benim|acilan)(\/|$)/.test(String(rotaMetni || '')) || !!testFanEvrenRota(rotaMetni));
}

function rota() {
  const hash = rotaHashDuzelt(location.hash);
  if (hash && hash.indexOf('#/') === 0) return hash;
  return yoldanRota(location.pathname);
}

function rotaAdresi(rotaMetni) {
  return location.protocol.indexOf('http') !== 0
    ? location.href.split('#')[0]
    : location.origin + rotadanYol(rotaMetni);
}

function rotaHedefYol(hedef) {
  const ham = String(hedef || '');
  if (!ham || ham === '/' || ham === '#/' || ham === '#/arsiv' || ham === '#') return '/';
  if (ham.charAt(0) === '/') return rotadanYol(yoldanRota(ham.split('?')[0]));
  if (ham.indexOf('#/') === 0) return rotadanYol(rotaHashDuzelt(ham));
  if (ham.charAt(0) === '#') return rotadanYol('#/' + ham.slice(1));
  return rotadanYol('#/' + ham);
}

function rotaBildir() {
  try { window.dispatchEvent(new HashChangeEvent('hashchange')); } catch { window.dispatchEvent(new Event('hashchange')); }
}

function rotaGit(hedef, replace) {
  const ham = String(hedef || '').trim();
  if (ham === '/macera' || ham === '/macera/' || ham === '#/macera' || ham === '#macera') {
    location.assign('/macera/');
    return '/macera/';
  }
  const yol = rotaHedefYol(hedef);
  const url = yol + location.search;
  const simdiki = location.pathname + location.search;
  try {
    if (replace || simdiki === url) history.replaceState({ tfRota: yoldanRota(yol) }, '', url);
    else history.pushState({ tfRota: yoldanRota(yol) }, '', url);
  } catch {
    location.assign(url);
    return yol;
  }
  rotaSon = rota();
  rotaBildir();
  return yol;
}

function rotaYolaCevir() {
  const hash = location.hash;
  if (hash && hash.indexOf('#/') === 0) {
    const yol = rotadanYol(rotaHashDuzelt(hash));
    try { history.replaceState(history.state, '', yol + location.search); } catch {}
    return;
  }
  if (hash && /^#[A-Za-z][\w:-]*$/.test(hash) && hash !== '#tepe') {
    const yol = rotadanYol('#/' + hash.slice(1));
    try { history.replaceState(history.state, '', yol + location.search); } catch {}
    return;
  }
  if (location.pathname === '/tomye' || location.pathname === '/tomye/') {
    try { history.replaceState(history.state, '', '/e24/' + location.search); } catch {}
  }
}

function rotaUygulamaYoluMu(href) {
  try {
    const url = new URL(href, location.origin);
    if (url.origin !== location.origin) return false;
    if (ROTA_STATIK_DOSYA.test(url.pathname)) return false;
    if (url.pathname === '/macera' || url.pathname.indexOf('/macera/') === 0) return false;
    if (url.pathname === '/evren-kurma-rehberi' || url.pathname === '/evren-kurma-rehberi.html' || url.pathname.indexOf('/evren-kurma-rehberi/') === 0) return false;
    if (url.pathname.indexOf('/css/') === 0 || url.pathname.indexOf('/js/') === 0 || url.pathname.indexOf('/ikon/') === 0) return false;
    if (url.pathname.indexOf('/yazitipi/') === 0 || url.pathname.indexOf('/evrenler/') === 0) return false;
    if (url.pathname.indexOf('/uygulama/') === 0 || url.pathname.indexOf('/.well-known/') === 0) return false;
    return true;
  } catch {
    return false;
  }
}

function rotaBaglantilariYaz(kok) {
  const kapsam = kok && kok.querySelectorAll ? kok : document;
  kapsam.querySelectorAll('a[href]').forEach(function (link) {
    const href = link.getAttribute('href');
    if (!href) return;
    if (href === '#tepe') {
      link.setAttribute('href', '/');
      link.setAttribute('data-tf-skip', 'tepe');
      return;
    }
    if (href.charAt(0) === '#' && href !== '#') {
      const yol = rotaHedefYol(href);
      if (yol) link.setAttribute('href', yol);
    }
  });
}

let rotaSon = '';
const ROTA_KISISEL = /^#\/(moderasyon(?:\/|$)|sen|yonetici(?:\/|$)|u\/|ev\/(benim|acilan)|kartpostal|fanAc|fan\/paylasim)/;
function rotaRobotlar() {
  const robots = document.querySelector('meta[name="robots"]');
  if (document.body && document.body.hasAttribute('data-seo-not-found')) {
    robots && robots.setAttribute('content', 'noindex, follow');
    return;
  }
  const aktifRota = rota();
  robots && robots.setAttribute('content', ROTA_KISISEL.test(aktifRota) || testFanEvrenRota(aktifRota) ? 'noindex, follow' : 'index, follow');
}

window.addEventListener('hashchange', rotaRobotlar);
document.addEventListener('DOMContentLoaded', rotaRobotlar);
window.addEventListener('hashchange', function () {
  if (location.hash && (location.hash.indexOf('#/') === 0 || /^#[A-Za-z][\w:-]*$/.test(location.hash))) {
    rotaYolaCevir();
    rotaSon = rota();
    // replaceState clears the hash without a second native event. Re-notify after
    // this turn so listeners that read the settled path still open the route.
    setTimeout(rotaBildir, 0);
  }
});
window.addEventListener('popstate', function () {
  const guncel = rota();
  if (guncel !== rotaSon) {
    rotaSon = guncel;
    rotaBildir();
  }
});
document.addEventListener('click', function (event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest && event.target.closest('a[href]');
  if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
  if (link.hasAttribute('data-tf-skip')) {
    event.preventDefault();
    const hedef = document.getElementById('tepe');
    if (hedef) {
      hedef.setAttribute('tabindex', '-1');
      hedef.focus();
    }
    return;
  }
  const hedef = link.getAttribute('href');
  if (!hedef || hedef === '#') return;
  if (hedef.charAt(0) === '#' && hedef.indexOf('#/') !== 0) {
    let fragmentId = hedef.slice(1);
    try { fragmentId = decodeURIComponent(fragmentId); } catch {}
    if (document.getElementById(fragmentId) && !/^(kesif|harita|oyunlar|evrenAtolye)$/.test(fragmentId)) return;
  }
  const rotaBaglantisi = hedef.indexOf('#/') === 0 || hedef.charAt(0) === '#' || (hedef.charAt(0) === '/' && rotaUygulamaYoluMu(hedef));
  if (!rotaBaglantisi) return;
  event.preventDefault();
  const yol = rotaHedefYol(hedef);
  if (yol + location.search !== location.pathname + location.search) rotaGit(hedef);
  else if (typeof window.sayfaYonlendir === 'function') window.sayfaYonlendir();
}, true);

rotaYolaCevir();
rotaSon = rota();
if (typeof MutationObserver === 'function' && document.documentElement) {
  const gozlem = new MutationObserver(function () { rotaBaglantilariYaz(document); });
  const baslat = function () {
    rotaBaglantilariYaz(document);
    if (document.body) gozlem.observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) baslat();
  else document.addEventListener('DOMContentLoaded', baslat, { once: true });
}
document.addEventListener('DOMContentLoaded', function () {
  rotaBaglantilariYaz(document);
  if (rota() === '#/yonetici' && typeof window.sayfaYonlendir === 'function') window.sayfaYonlendir();
});

window.rotaGit = rotaGit;
window.rotadanYol = rotadanYol;
window.yoldanRota = yoldanRota;

/* Public route metadata: keeps title/canonical/OG in sync after SPA navigation. */
(function () {
  const map = {
    arsiv: ['TentiFor — Ücretsiz Türkçe Evren Kurma Sitesi ve Kurgu Platformu', 'Ücretsiz Türkçe evren kurma sitesi: karakter, harita, zaman çizelgesi ve takvim oluştur; kurgu evrenlerini keşfet, oku ve oyna.', true],
    '': ['TentiFor — Ücretsiz Türkçe Evren Kurma Sitesi ve Kurgu Platformu', 'Ücretsiz Türkçe evren kurma sitesi: karakter, harita, zaman çizelgesi ve takvim oluştur; kurgu evrenlerini keşfet, oku ve oyna.', true],
    tomye: ['E24 — TentiFor', 'E24 varsayılan evren arşivi: karakterler, harita ve okuma içerikleri.', true],
    e24: ['E24 — TentiFor', 'E24 varsayılan evren arşivi: karakterler, harita ve okuma içerikleri.', true],
    harita: ['Harita — TentiFor', 'E24 ve Ax-24 gezegen haritaları', true],
    fan: ['Fan evrenleri — TentiFor', 'TentiFor fan evrenleri ve hikâyeleri', true],
    oyunlar: ['Oyunlar — TentiFor', 'TentiFor oyunları', true],
    atolye: ['Evren Kurma Atölyesi — Ücretsiz Evren Kurma Sitesi | TentiFor', 'Karakter, harita, tarih, takvim ve kurallarını tek yerde tasarla. Ücretsiz Türkçe evren kurma aracı TentiFor Atölye.', true],
    okuma: ['Okuma — TentiFor', 'TentiFor okuma alanı', true],
    yonetici: ['Yönetici paneli — TentiFor', 'TentiFor yönetim paneli. Erişim için yönetici kodu gerekir.', false]
  };
  window.tf4RouteHead = function () {
    const pathParts = location.pathname.split('/').filter(Boolean);
    const hashRoute = location.hash.startsWith('#/');
    const routeParts = hashRoute ? location.hash.replace(/^#\//, '').split('/') : pathParts;
    let bolum = routeParts[0] || '';
    try { bolum = decodeURIComponent(bolum); } catch {}
    bolum = String(bolum).toLocaleLowerCase('tr-TR');
    if (bolum === 'yönetici') bolum = 'yonetici';
    if (bolum === 'tomye') bolum = 'e24';
    const metadata = map[bolum] || map[bolum === 'e24' ? 'tomye' : bolum];
    const notFound = document.body && document.body.hasAttribute('data-seo-not-found');
    const dynamicPublicPath = !notFound && /^\/(?:u\/[^/]+|evren\/[^/]+|okuma-yolu\/[^/]+)\/?$/.test(location.pathname);
    if (dynamicPublicPath) return;
    if ((bolum === 'evren' && routeParts[1] === 'e126') || location.pathname.indexOf('/evren/e126') === 0) {
      document.title = 'E126 · e126 | TentiFor';
      const description = document.querySelector('meta[name="description"]');
      if (description) description.content = 'Fantastik · Bazı kişilerin bedenlerinin iki evren arasinda gezmesi';
      const robots = document.querySelector('meta[name="robots"]');
      if (robots) robots.setAttribute('content', 'index, follow');
      const canonicalUrl = TF4_PUBLIC_ORIGIN + '/evren/e126/';
      const canonical = document.querySelector('link[rel="canonical"]');
      const openGraph = document.querySelector('meta[property="og:url"]');
      const twitterUrl = document.querySelector('meta[name="twitter:url"]');
      if (canonical) canonical.href = canonicalUrl;
      if (openGraph) openGraph.content = canonicalUrl;
      if (twitterUrl) twitterUrl.content = canonicalUrl;
      return;
    }
    if (bolum === 'ev' || bolum === 'evren') return;
    const publicRoute = !!(metadata && metadata[2] !== false);
    document.title = notFound ? 'Sayfa bulunamadı — TentiFor' : (metadata ? metadata[0] : 'TentiFor — Uygulama');
    const description = document.querySelector('meta[name="description"]');
    const canonical = document.querySelector('link[rel="canonical"]');
    const openGraph = document.querySelector('meta[property="og:url"]');
    const twitterUrl = document.querySelector('meta[name="twitter:url"]');
    const robots = document.querySelector('meta[name="robots"]');
    if (description) description.content = notFound
      ? 'Bu TentiFor sayfası yayında olmayabilir veya adresi değişmiş olabilir.'
      : (metadata ? metadata[1] : 'Kurgu evrenleri keşfetme, okuma, oynama ve kurma alanı.');
    if (robots) robots.setAttribute('content', publicRoute && !notFound ? 'index, follow' : 'noindex, follow');
    if (publicRoute && !notFound) {
      const path = bolum === 'yonetici' ? '/yonetici/' : (!bolum || bolum === 'arsiv' ? '/' : '/' + bolum + '/');
      const canonicalUrl = (TF4_PUBLIC_ORIGIN + path).replace(/([^:]\/)\/+/g, '$1');
      if (canonical) canonical.href = canonicalUrl;
      if (openGraph) openGraph.content = canonicalUrl;
      if (twitterUrl) twitterUrl.content = canonicalUrl;
    } else {
      if (canonical) canonical.removeAttribute('href');
      if (openGraph) openGraph.removeAttribute('content');
      if (twitterUrl) twitterUrl.removeAttribute('content');
    }
  };
  addEventListener('hashchange', window.tf4RouteHead);
  addEventListener('popstate', window.tf4RouteHead);
  setTimeout(window.tf4RouteHead, 0);
})();

;(function tfTemizUrl(){
  function duzelt(){
    var c = document.querySelector('link[rel="canonical"]');
    if (c && c.href) c.href = c.href.replace(/([^:]\/)\/+/g, '$1');
    ['meta[property="og:url"]','meta[name="twitter:url"]'].forEach(function(s){
      var m = document.querySelector(s);
      if (m && m.content) m.content = m.content.replace(/([^:]\/)\/+/g, '$1');
    });
  }
  window.addEventListener('hashchange', duzelt);
  window.addEventListener('popstate', duzelt);
  window.addEventListener('DOMContentLoaded', duzelt);
  setTimeout(duzelt, 300);
})();
