/* Yalnızca masaüstü (Tauri) paketinde yüklenir. Dış bağlantıları sistem tarayıcısında açar. */
(function () {
  'use strict';
  if (!(window.TentiforOrtam && window.TentiforOrtam.platform() === 'masaustu')) return;

  function disMi(url) {
    try {
      var hedef = new URL(url, location.href);
      if (!/^https?:$/.test(hedef.protocol)) return false;
      return hedef.origin !== location.origin;
    } catch (_) {
      return false;
    }
  }

  function ac(url) {
    try {
      if (window.__TAURI__ && window.__TAURI__.core && typeof window.__TAURI__.core.invoke === 'function') {
        return window.__TAURI__.core.invoke('harici_baglanti', { url: url });
      }
      if (window.__TAURI_INTERNALS__ && typeof window.__TAURI_INTERNALS__.invoke === 'function') {
        return window.__TAURI_INTERNALS__.invoke('harici_baglanti', { url: url });
      }
    } catch (_) {}
    try { window.open(url, '_blank', 'noopener'); } catch (_) {}
    return Promise.resolve();
  }

  function yerelKlasorMu(hedef) {
    return hedef.origin === location.origin && hedef.pathname.length > 1 && /\/$/.test(hedef.pathname);
  }

  document.addEventListener('click', function (olay) {
    if (olay.defaultPrevented) return;
    var bag = olay.target && olay.target.closest && olay.target.closest('a[href]');
    if (!bag) return;
    var href = bag.getAttribute('href') || '';
    if (disMi(href)) {
      olay.preventDefault();
      ac(bag.href);
      return;
    }
    try {
      var hedef = new URL(bag.href, location.href);
      if (yerelKlasorMu(hedef)) {
        olay.preventDefault();
        location.href = hedef.pathname + 'index.html' + hedef.search + hedef.hash;
      }
    } catch (_) {}
  }, true);

  var eskiOpen = window.open;
  window.open = function (url) {
    if (url && disMi(String(url))) {
      ac(String(url));
      return null;
    }
    return eskiOpen ? eskiOpen.apply(window, arguments) : null;
  };
}());
