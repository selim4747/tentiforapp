/* TentiFor — tek ortam algılama noktası. Değerler: web, apk, masaustu. */
(function () {
  'use strict';
  var win = window;

  function tauriMi() {
    try {
      if (win.__TAURI_INTERNALS__ || win.__TAURI__) return true;
      var konum = win.location || {};
      var protokol = String(konum.protocol || '').toLowerCase();
      var host = String(konum.hostname || '').toLowerCase();
      if (protokol === 'tauri:') return true;
      if (host === 'tauri.localhost') return true;
    } catch (_) {}
    return false;
  }

  function capacitorMi() {
    try {
      return !!(win.Capacitor && typeof win.Capacitor.isNativePlatform === 'function' && win.Capacitor.isNativePlatform());
    } catch (_) {
      return false;
    }
  }

  function platformHesapla() {
    if (tauriMi()) return 'masaustu';
    if (capacitorMi()) return 'apk';
    return 'web';
  }

  win.TentiforOrtam = {
    platform: platformHesapla,
    isWeb: function () { return platformHesapla() === 'web'; },
    isApk: function () { return platformHesapla() === 'apk'; },
    isMasaustu: function () { return platformHesapla() === 'masaustu'; },
    uygulamaMi: function () { return platformHesapla() !== 'web'; }
  };

  function mevcutAlgilamayiGenislet() {
    var kopru = win.TentiforKopru;
    if (!kopru || kopru.__tfOrtamGenisletildi) return;
    var eskiOrtam = typeof kopru.ortam === 'function' ? kopru.ortam.bind(kopru) : null;
    kopru.platform = platformHesapla;
    kopru.ortam = function () {
      var platform = platformHesapla();
      if (platform === 'masaustu') return 'masaustu';
      if (platform === 'apk') return 'capacitor';
      return eskiOrtam ? eskiOrtam() : 'web';
    };
    kopru.__tfOrtamGenisletildi = true;
  }

  function kabukAlgilamasiniGenislet() {
    if (typeof win.kabukMu === 'function') {
      win.kabukMu = function () { return platformHesapla() === 'apk'; };
    }
  }

  function genislet() {
    mevcutAlgilamayiGenislet();
    kabukAlgilamasiniGenislet();
  }

  genislet();
  document.addEventListener('DOMContentLoaded', genislet);
  if (document.readyState !== 'loading') genislet();
}());

/* Canlı siteye geçmiş APK için serbest çizim modülü. Web'de dosya sunucuda durur, tarayıcı onu hiç istemez. */
(function () {
  var betik = document.currentScript && document.currentScript.src;
  if (!betik || !window.TentiforOrtam.isApk() || location.hostname.replace(/^www\./, '') !== 'tentifor.com') return;
  var etiket = document.createElement('script');
  etiket.type = 'module';
  etiket.src = new URL('../uygulama/harita-tam-ekran.js' + new URL(betik).search, betik).href;
  document.head.appendChild(etiket);
}());
