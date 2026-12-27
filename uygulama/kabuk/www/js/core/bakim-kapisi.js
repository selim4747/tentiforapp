/* TentiFor Bakım Kapısı — açmak için AKTIF = false yapıp npm run build çalıştır. */
(function () {
  'use strict';
  var AKTIF = true;
  var KOD_OZET = "a1e3241db10978f790642aa66ad3e6e464bf513fff83894d2e167d142d4de318";
  var DEPO_ANAHTAR = 'tf_bakim_gecis_v1';
  if (!AKTIF) return;

  function izinVar() {
    try { return localStorage.getItem(DEPO_ANAHTAR) === KOD_OZET; } catch (_) { return false; }
  }
  function izinKaydet() {
    try { localStorage.setItem(DEPO_ANAHTAR, KOD_OZET); } catch (_) {}
  }
  async function ozetle(metin) {
    var data = new TextEncoder().encode(String(metin || '').trim());
    var buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  if (izinVar()) return;

  var stil = document.createElement('style');
  stil.id = 'tfBakimStil';
  stil.textContent =
    'html,body{overflow:hidden!important;height:100%!important;margin:0!important;}' +
    'body>*:not(#tfBakimPerde){display:none!important;}' +
    '#tfBakimPerde{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;' +
    'background:var(--kar,#0B1017);color:var(--murekkep,#E8EEF4);font-family:var(--govde,system-ui,sans-serif);}' +
    '#tfBakimKart{width:100%;max-width:440px;padding:32px 26px;border-radius:16px;text-align:center;' +
    'background:var(--beyaz,#131A24);border:1px solid var(--sig,#33475C);box-shadow:0 18px 50px rgba(0,0,0,.22);}' +
    '#tfBakimKart .bk-etiket{font-family:var(--mono,ui-monospace,monospace);font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--deniz,#7FB2DC);margin:0 0 14px;}' +
    '#tfBakimKart h1{font-family:var(--display,Georgia,serif);font-size:clamp(28px,6vw,40px);font-weight:400;line-height:1.15;margin:0 0 12px;}' +
    '#tfBakimKart .bk-alt{font-size:14.5px;color:var(--murekkep-2,#9AAABB);margin:0 0 24px;line-height:1.55;}' +
    '#tfBakimForm{display:flex;gap:8px;}' +
    '#tfBakimGiris{flex:1;min-width:0;padding:12px 14px;border-radius:8px;border:1px solid var(--sig,#33475C);

' +
    'background:var(--kar,#0B1017);color:var(--murekkep,#E8EEF4);font:inherit;font-size:15px;}' +
    '#tfBakimGiris:focus{outline:2px solid var(--deniz,#7FB2DC);outline-offset:1px;}' +
    '#tfBakimBtn{padding:12px 18px;border-radius:8px;border:1px solid #1C5C96;background:#1C5C96;' +
    'color:#fff;font:inherit;font-weight:600;cursor:pointer;white-space:nowrap;}' +
    '#tfBakimDurum{min-height:20px;margin:12px 0 0;font-size:13px;color:#e05a5a;}';
  (document.head || document.documentElement).appendChild(stil);

  async function dene(deger, durumEl) {
    if (!deger) return false;
    try {
      if (await ozetle(deger) === KOD_OZET) {
        izinKaydet();
        location.reload();
        return true;
      }
    } catch (_) {}
    if (durumEl) durumEl.textContent = 'Kod tutmadı, hâlâ bakımdayız.';
    return false;
  }

  function ekraniKur() {
    if (document.getElementById('tfBakimPerde')) return;
    var perde = document.createElement('div');
    perde.id = 'tfBakimPerde';
    perde.setAttribute('role', 'dialog');
    perde.setAttribute('aria-modal', 'true');
    perde.innerHTML =
      '<div id="tfBakimKart">' +
        '<p class="bk-etiket">TentiFor · Bakım Modu</p>' +
        '<h1>Neye baktın? Asıl biz bakımdayız.</h1>' +
        '<p class="bk-alt">Kapıyı kısa süreliğine kapattık. Geçiş kodun varsa aşağıdan sızabilirsin.</p>' +
        '<form id="tfBakimForm" autocomplete="off">' +
          '<input id="tfBakimGiris" type="password" placeholder="Bakım geçiş kodu" aria-label="Bakım geçiş kodu" required>' +
          '<button id="tfBakimBtn" type="submit">Gir</button>' +
        '</form>' +
        '<p id="tfBakimDurum" role="status"></p>' +
      '</div>';
    document.body.appendChild(perde);

    var form = document.getElementById('tfBakimForm');
    var giris = document.getElementById('tfBakimGiris');
    var durum = document.getElementById('tfBakimDurum');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      durum.textContent = '';
      dene(giris.value, durum);
    });
  }

  try {
    var params = new URLSearchParams(location.search);
    var urlKod = params.get('bakim');
    if (urlKod) {
      params.delete('bakim');
      history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params.toString() : '') + location.hash);
      dene(urlKod, null);
    }
  } catch (_) {}

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ekraniKur);
  else ekraniKur();
})();
