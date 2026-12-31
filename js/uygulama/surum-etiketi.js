/* Yalnızca uygulama paketlerinde (masaüstü/APK) yüklenir. Web çıktısına girmez. */
(function () {
  'use strict';
  if (document.getElementById('tfSurumEtiketi')) return;
  var platform = window.TentiforOrtam && typeof window.TentiforOrtam.platform === 'function' ? window.TentiforOrtam.platform() : 'uygulama';
  var ad = platform === 'masaustu' ? 'Masaüstü' : platform === 'apk' ? 'APK' : 'Uygulama';
  var metin = '';
  var etiket = document.createElement('div');
  etiket.id = 'tfSurumEtiketi';
  etiket.setAttribute('data-tf-surum-etiketi', '');
  etiket.setAttribute('aria-hidden', 'true');
  etiket.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:2147483000;pointer-events:none;padding:3px 8px;border-radius:999px;border:1px solid rgba(244,185,66,0.45);background:rgba(11,16,23,0.78);color:#F4B942;font:600 10.5px/1.4 system-ui,sans-serif;letter-spacing:0.02em;opacity:0.9;';

  function ciz(surum) {
    var yeni = 'TentiFor' + (surum ? ' v' + surum : '') + ' · ' + ad;
    if (yeni === metin) return;
    metin = yeni;
    etiket.textContent = yeni;
  }

  function surumBul() {
    var meta = document.querySelector('meta[name="tentifor-surum"]');
    if (meta && meta.getAttribute('content')) return Promise.resolve(meta.getAttribute('content'));
    if (window.TentiforKopru && typeof window.TentiforKopru.surum === 'function') {
      var k = window.TentiforKopru.surum();
      if (k) return Promise.resolve(k);
    }
    return fetch('surum.json').then(function (y) { return y.ok ? y.json() : null; }).then(function (v) {
      return v && v.surum ? String(v.surum) : '';
    }).catch(function () { return ''; });
  }

  function ekle() {
    if (!document.body || document.getElementById('tfSurumEtiketi')) return;
    ciz('');
    document.body.appendChild(etiket);
    surumBul().then(ciz);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ekle);
  else ekle();
}());
