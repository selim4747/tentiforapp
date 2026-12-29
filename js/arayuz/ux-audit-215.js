/* UX audit 215: first visit, reading, games tabs, universe headers, labels. */
(function () {
  'use strict';

  var uygulaniyor = false;

  function yol() {
    return (location.pathname || '/').replace(/\/+$/, '') || '/';
  }
  function anaSayfaMi() {
    var p = yol();
    return p === '/' || p === '/index.html';
  }
  function veriHazir() {
    try { return typeof veri !== 'undefined' && !!veri; } catch (e) { return false; }
  }
  function git(hedef) {
    if (typeof rotaGit === 'function') rotaGit(hedef);
    else location.assign(typeof rotadanYol === 'function' ? rotadanYol(hedef) : hedef);
  }

  function turuKapat() {
    var tur = document.querySelector('#turIpucu');
    if (tur && anaSayfaMi()) tur.remove();
    document.querySelectorAll('[data-tf-ilk-rota], #tf64Dashboard, .tf654-home-week, details.baslangic').forEach(function (el) {
      if (anaSayfaMi()) el.remove();
    });
  }

  function jargonGizle() {
    if (!anaSayfaMi()) return;
    var sayac = document.querySelector('#heroSayac');
    if (sayac) sayac.hidden = true;
    var tarih = document.querySelector('#siraTarih');
    if (tarih) tarih.hidden = true;
    var eyebrow = document.querySelector('.hero-eyebrow');
    if (eyebrow && /tentiforverse|tömye|24\. evren/i.test(eyebrow.textContent || '')) {
      eyebrow.textContent = 'TentiFor · evrenler';
    }
    var konum = document.querySelector('#aktifBolum');
    if (konum && /tentiforverse|tömye|24\. evren/i.test(konum.textContent || '')) {
      konum.textContent = 'TentiFor · E24';
    }
  }

  function ikonEtiketle() {
    var sync = document.querySelector('#tf65SyncButton');
    if (sync && !sync.dataset.tfEtiket) {
      sync.dataset.tfEtiket = '1';
      sync.setAttribute('aria-label', 'Çevrimdışı eşitleme');
      sync.setAttribute('title', 'Çevrimdışı eşitleme');
      if (!sync.querySelector('.tf-ikon-yazi')) {
        sync.insertAdjacentHTML('beforeend', '<span class="tf-ikon-yazi">Eşitle</span>');
      }
    }
    var ses = document.querySelector('#ortamSes');
    if (ses && !ses.dataset.tfEtiket) {
      ses.dataset.tfEtiket = '1';
      ses.setAttribute('aria-label', 'Ortam sesi');
      ses.setAttribute('title', 'Ortam sesi');
      if (!ses.querySelector('.tf-ikon-yazi')) {
        ses.insertAdjacentHTML('beforeend', '<span class="tf-ikon-yazi">Ses</span>');
      }
    }
    var kod = document.querySelector('#btnKod');
    if (kod) {
      kod.setAttribute('aria-label', 'Kod gir');
      kod.setAttribute('title', 'Sana verilen kodu gir');
    }
    var dil = document.querySelector('#tfDilBtn');
    if (dil && !dil.querySelector('.tf-ikon-yazi')) {
      dil.insertAdjacentHTML('beforeend', '<span class="tf-ikon-yazi">Dil</span>');
      if (!dil.getAttribute('aria-label')) dil.setAttribute('aria-label', 'Dili değiştir');
    }
    var tema = document.querySelector('#temaAnahtar');
    if (tema && !tema.querySelector('.tf-ikon-yazi')) {
      tema.insertAdjacentHTML('beforeend', '<span class="tf-ikon-yazi">Tema</span>');
    }
  }

  function evrenDiziniKaydir(ev) {
    var hedef = ev.target.closest && ev.target.closest('[data-evren-gez]');
    if (!hedef) return;
    ev.preventDefault();
    if (!anaSayfaMi()) {
      git('/');
      setTimeout(function () {
        var kutu = document.querySelector('#anaEvrenler, #evrenSerit, #tumEvrenlerKutu');
        if (kutu) kutu.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 250);
      return;
    }
    var kutu = document.querySelector('#anaEvrenler, #evrenSerit, #tumEvrenlerKutu');
    if (kutu) kutu.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function e24Sayisi() {
    if (!veriHazir()) return 0;
    return (veri.karakterler || []).filter(function (k) {
      if (typeof kanonKimlikListedeGorunur === 'function' && !kanonKimlikListedeGorunur(k)) return false;
      if (typeof evrendeMi === 'function') return evrendeMi(k, 'e24') || evrendeMi(k, 'tomye');
      var liste = k && Array.isArray(k.evrenler) && k.evrenler.length ? k.evrenler : ['tomye'];
      return liste.indexOf('tomye') !== -1 || liste.indexOf('e24') !== -1;
    }).length;
  }

  function e24BaslikEkle() {
    var p = yol();
    if (p !== '/e24' && p !== '/evren/e24') return;
    var n = e24Sayisi();
    var mevcut = document.querySelector('#tfE24Ozet');
    if (mevcut) {
      var sayi = mevcut.querySelector('[data-e24-sayi]');
      if (sayi && sayi.textContent !== String(n)) sayi.textContent = String(n);
      if (p === '/evren/e24') {
        var overlay = document.querySelector('#evrenSayfa');
        var sekmeler = overlay && overlay.querySelector('.evs-sekmeler, .evs-ust');
        if (overlay && !overlay.contains(mevcut)) {
          if (sekmeler) sekmeler.insertAdjacentElement('afterend', mevcut);
          else overlay.insertBefore(mevcut, overlay.firstChild);
        }
      }
      return;
    }
    var kutu = document.createElement('section');
    kutu.id = 'tfE24Ozet';
    kutu.className = 'kutu-y tf-e24-ozet';
    kutu.innerHTML =
      '<p class="oyun-etiket">Varsayılan başlangıç evreni</p>' +
      '<h2 class="tf-e24-ozet-baslik">E24</h2>' +
      '<p>E24, evren seçmeden gezindiğinde açılan hazır evrendir. Karakterleri, haritayı ve okuma içeriklerini buradan açabilirsin.</p>' +
      '<p class="oyun-not"><b data-e24-sayi>' + n + '</b> karakter</p>' +
      '<div class="oyun-sira">' +
        '<a class="dugme" href="/e24/">Karakterler</a>' +
        '<a class="dugme dugme-sade" href="/harita/">Harita</a>' +
        '<a class="dugme dugme-sade" href="/okuma/">Okuma</a>' +
      '</div>';
    var sayfa = document.querySelector('#evrenSayfa');
    var govde = document.querySelector('#evrenSayfa .evs-govde');
    var ust = document.querySelector('#evrenSayfa .evs-sekmeler, #evrenSayfa .evs-ust');
    var bas = document.querySelector('#sayfaBasi');
    if (p === '/evren/e24' && sayfa) {
      if (ust) ust.insertAdjacentElement('afterend', kutu);
      else if (govde) govde.insertBefore(kutu, govde.firstChild);
      else sayfa.insertBefore(kutu, sayfa.firstChild);
    } else if (bas) bas.insertAdjacentElement('afterend', kutu);
    else {
      var ana = document.querySelector('main');
      if (ana) ana.insertBefore(kutu, ana.firstChild);
    }
  }

  function okumaUcretsizKutu() {
    if (yol() !== '/okuma') return;
    if (document.querySelector('#tfUcretsizOkuma')) return;
    var roman = document.querySelector('#roman');
    if (!roman) return;
    var kutu = document.createElement('div');
    kutu.id = 'tfUcretsizOkuma';
    kutu.className = 'kutu-y';
    kutu.innerHTML =
      '<p class="oyun-etiket">Ücretsiz başlangıç</p>' +
      '<h3>İlk bölümü şimdi oku</h3>' +
      '<p>Delilik romanının 1. bölümü ücretsizdir. Giriş yapmadan açılır. Kısa bir deneme için Gece Vardiyası da kilitsizdir.</p>' +
      '<div class="oyun-sira">' +
        '<button type="button" class="dugme" data-roman="1">1. bölümü aç · Ücretsiz</button>' +
        '<button type="button" class="dugme dugme-sade" data-tf-hikaye="1">Gece Vardiyası</button>' +
      '</div>';
    roman.insertBefore(kutu, roman.firstChild);
  }

  var oyunGrup = 'oyunlar';
  function irklarCiz() {
    if (yol() !== '/oyunlar') return;
    var alan = document.querySelector('#irklarAlan');
    if (!alan || !veriHazir()) return;
    var maddeler = (veri.evren || []).filter(function (madde) {
      return madde && String(madde.bolum || '') === 'Türler';
    });
    if (!maddeler.length) {
      alan.innerHTML = '<p class="oyun-not">Bu evrende henüz ırk kaydı yok.</p>';
      return;
    }
    alan.innerHTML = maddeler.map(function (madde) {
      return '<article class="madde"><div class="madde-bas"><span class="madde-bolum">' +
        String(madde.bolum || 'Türler').replace(/[&<>"]/g, '') +
        '</span><span class="madde-baslik">' + String(madde.baslik || madde.ad || 'Adsız ırk').replace(/[&<>"]/g, '') +
        '</span></div><div class="madde-ozet">' + String(madde.ozet || '').replace(/[&<>"]/g, '') +
        '</div></article>';
    }).join('');
  }

  function anaSayfayiZorla() {
    if (!anaSayfaMi()) return;
    var hero = document.querySelector('.hero');
    if (hero && hero.hidden && typeof sayfaGoster === 'function') sayfaGoster('arsiv', false);
    else if (hero) hero.hidden = false;
  }

  function oyunGrupUygula() {
    var sekme = document.getElementById('oyunGrupSekme');
    var oyunBolum = document.getElementById('oyunlar');
    if (yol() !== '/oyunlar') {
      if (sekme && oyunBolum && !oyunBolum.contains(sekme)) sekme.hidden = true;
      return;
    }
    if (sekme && oyunBolum && oyunBolum.parentNode) {
      if (oyunBolum.contains(sekme)) oyunBolum.parentNode.insertBefore(sekme, oyunBolum);
      sekme.hidden = false;
    }
    irklarCiz();
    var gruplar = {
      oyunlar: ['oyunlar', 'yarislar'],
      liderlik: ['liderlik'],
      galeri: ['irklar', 'galeri', 'test', 'kimlik'],
      kulup: ['kulup']
    };
    document.querySelectorAll('#oyunGrupSekme [data-oyun-grup]').forEach(function (btn) {
      var secili = btn.getAttribute('data-oyun-grup') === oyunGrup;
      btn.classList.toggle('secili', secili);
      btn.setAttribute('aria-selected', secili ? 'true' : 'false');
    });
    Object.keys(gruplar).forEach(function (ad) {
      gruplar[ad].forEach(function (id) {
        var bolum = document.getElementById(id);
        if (bolum) bolum.hidden = ad !== oyunGrup;
      });
    });
  }

  function haritaAdiEsitle() {
    if (yol() !== '/harita') return;
    var h1 = document.querySelector('#sayfaBasi h1, #harita .bolum-basi h2');
    if (h1 && h1.textContent !== 'E24 haritası') h1.textContent = 'E24 haritası';
    var ad = document.querySelector('.es-simdiki');
    if (ad && /tentiforverse|tömye/i.test(ad.textContent || '')) ad.textContent = 'E24';
  }

  function eckaYazi() {
    document.querySelectorAll('.cuzdan-etiket, .roman-fiyat, .galeri-fiyat, .oyun-etiket, .bolum-alt').forEach(function (el) {
      if (!el.childNodes.length) return;
      el.childNodes.forEach(function (n) {
        if (n.nodeType === 3 && /ecka|Eçka|Ecka/.test(n.textContent || '')) {
          n.textContent = n.textContent.replace(/\b[Ee]cka\b/g, 'eçka').replace(/\bEçka\b/g, 'eçka');
        }
      });
    });
  }

  function atolyeYonlendir() {
    if (/^\/evrenatolye\/?$/i.test(location.pathname) || /^\/evren-atolye\/?$/i.test(location.pathname) || /^\/evrenAtolye\/?$/.test(location.pathname)) {
      git('/atolye/');
    }
  }

  function uygula() {
    if (uygulaniyor) return;
    uygulaniyor = true;
    try {
      atolyeYonlendir();
      anaSayfayiZorla();
      turuKapat();
      jargonGizle();
      ikonEtiketle();
      e24BaslikEkle();
      okumaUcretsizKutu();
      oyunGrupUygula();
      haritaAdiEsitle();
      eckaYazi();
    } finally {
      uygulaniyor = false;
    }
  }

  document.addEventListener('click', function (ev) {
    evrenDiziniKaydir(ev);
    var grup = ev.target.closest && ev.target.closest('[data-oyun-grup]');
    if (grup) {
      oyunGrup = grup.getAttribute('data-oyun-grup') || 'oyunlar';
      oyunGrupUygula();
    }
    if (ev.target.closest && ev.target.closest('[data-tf-hikaye]')) {
      var hikaye = document.getElementById('hikaye');
      if (hikaye) hikaye.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  document.addEventListener('DOMContentLoaded', uygula);
  document.addEventListener('tf-veri-hazir', function () { setTimeout(uygula, 0); });
  window.addEventListener('hashchange', function () { setTimeout(uygula, 40); });
  window.addEventListener('popstate', function () { setTimeout(uygula, 40); });
  var gozlemZaman = null;
  new MutationObserver(function () {
    if (uygulaniyor || gozlemZaman) return;
    gozlemZaman = setTimeout(function () {
      gozlemZaman = null;
      uygula();
    }, 80);
  }).observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(uygula, 400);
  setTimeout(uygula, 1200);
})();
