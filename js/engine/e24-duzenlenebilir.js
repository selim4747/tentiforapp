/* TentiforApp 6.6.3 — E24 eksiksiz düzenlenebilir evren köprüsü */
(function () {
  'use strict';

  function kopya(v) {
    return v === undefined ? null : JSON.parse(JSON.stringify(v));
  }

  function e24eAitMi(kayit) {
    if (!kayit || typeof kayit !== 'object') return false;
    var liste = Array.isArray(kayit.evrenler) && kayit.evrenler.length ? kayit.evrenler : ['tomye'];
    return liste.indexOf('tomye') !== -1 || liste.indexOf('e24') !== -1;
  }

  function e24DuzenlenebilirEvrenOlustur(kaynakVeri) {
    var v = kaynakVeri || (typeof veri !== 'undefined' ? veri : null);
    if (!v || typeof v !== 'object') return null;

    var kanon = (v.kanonEvrenleri && v.kanonEvrenleri.e24) ? kopya(v.kanonEvrenleri.e24) : {};
    var tomyeHarita = (Array.isArray(v.haritalar) ? v.haritalar : []).find(function (h) {
      return h && h.id === 'tomye';
    });

    // 1. Tüm E24 karakterleri (hiçbir alan eksiltmeden)
    var kisiler = (Array.isArray(v.karakterler) ? v.karakterler : [])
      .filter(e24eAitMi)
      .map(function (k) {
        var aciklamaParcalari = [];
        if (k.ozet) aciklamaParcalari.push(String(k.ozet).trim());
        if (k.detay && String(k.detay).trim() !== String(k.ozet || '').trim()) {
          aciklamaParcalari.push(String(k.detay).trim());
        }
        return {
          id: k.id || '',
          ad: k.ad || '',
          rol: k.unvan || '',
          grup: k.grup || '',
          ozet: k.ozet || '',
          aciklama: aciklamaParcalari.join('\n\n'),
          ...(k.gorsel ? { gorsel: k.gorsel } : {}),
          ...(k.gizli ? { gizli: kopya(k.gizli) } : {}),
          ...(k.ozellikler ? { ozellikler: kopya(k.ozellikler) } : {}),
          ...(Array.isArray(k.evrenler) ? { evrenler: kopya(k.evrenler) } : {})
        };
      });

    // 2. Mevcut E24 kuralları + tüm E24 evren/kozmoloji maddeleri (hiçbir bilgi azaltmadan)
    var mevcutKurallar = Array.isArray(kanon.kurallar) ? kanon.kurallar : [];
    var kuralAdlari = new Set(mevcutKurallar.map(function (x) { return String((x && x.ad) || '').toLowerCase(); }));
    var evrenMaddeleri = (Array.isArray(v.evren) ? v.evren : [])
      .filter(e24eAitMi)
      .map(function (m) {
        var metinParca = [];
        if (m.ozet) metinParca.push(String(m.ozet).trim());
        if (m.metin && String(m.metin).trim() !== String(m.ozet || '').trim()) {
          metinParca.push(String(m.metin).trim());
        }
        return {
          id: m.id || '',
          ad: m.baslik || m.id || '',
          tur: m.bolum || 'Evren',
          ozet: m.ozet || '',
          aciklama: metinParca.join('\n\n'),
          ...(m.gizli ? { gizli: kopya(m.gizli) } : {}),
          ...(Array.isArray(m.evrenler) ? { evrenler: kopya(m.evrenler) } : {})
        };
      })
      .filter(function (x) {
        return !kuralAdlari.has(String(x.ad || '').toLowerCase());
      });
    var kurallar = mevcutKurallar.concat(evrenMaddeleri);

    // 3. Tömye gezegeni + tüm Tömye harita yerleri
    var haritaYerleri = (tomyeHarita && Array.isArray(tomyeHarita.yerler)) ? kopya(tomyeHarita.yerler) : [];
    var kanonYerler = Array.isArray(kanon.yerler) ? kanon.yerler : [];
    var yerIdSet = new Set(kanonYerler.map(function (y) { return y && y.id; }));
    var yerler = kanonYerler.concat(haritaYerleri.filter(function (y) { return y && !yerIdSet.has(y.id); }));

    // 4. Tüm zaman çizelgesi kayıtları
    var tarih = (Array.isArray(v.zamanCizelgesi) ? v.zamanCizelgesi : []).map(function (z) {
      return {
        no: z.no,
        yil: z.cag || '',
        ad: z.baslik || '',
        aciklama: z.metin || ''
      };
    });

    // 5. Tüm sözlük kayıtları
    var sozluk = (Array.isArray(v.sozluk) ? v.sozluk : []).map(function (s) {
      return { terim: s.terim || '', tanim: s.tanim || '' };
    });

    // 6. Tüm roman bölümleri (varsa)
    var roman = v.roman ? kopya(v.roman) : null;

    var ozelAlanlar = Array.isArray(kanon.ozelAlanlar) ? kanon.ozelAlanlar.slice() : [];
    if (!ozelAlanlar.length) {
      ozelAlanlar.push(
        { ad: 'Ana Gezegen', deger: 'Tömye (aysız gezegen, 25 saatlik gün, 11 ay)' },
        { ad: 'Arşiv Kapsamı', deger: kisiler.length + ' karakter · ' + kurallar.length + ' madde/kural · ' + tarih.length + ' tarih kaydı · ' + sozluk.length + ' sözlük terimi · ' + haritaYerleri.length + ' harita yeri' }
      );
    }

    return Object.assign({}, kanon, {
      bicim: 'tentifor-eser',
      surum: 1,
      tur: 'evren',
      id: 'e24',
      ad: 'E24',
      yazar: kanon.yazar || 'Selimoo2',
      ozet: kanon.ozet || 'E24, Tömye gezegenini ve tüm kanon arşivini barındıran ana evrendir.',
      kurallar: kurallar,
      kisiler: kisiler,
      yerler: yerler,
      tarih: tarih,
      sozluk: sozluk,
      ozelAlanlar: ozelAlanlar,
      okuma_rehberi: Array.isArray(kanon.okuma_rehberi) ? kanon.okuma_rehberi : [],
      oyun_listesi: Array.isArray(kanon.oyun_listesi) ? kanon.oyun_listesi : [],
      katmanlar: Array.isArray(kanon.katmanlar) ? kopya(kanon.katmanlar) : [],
      takvim: v.takvim ? kopya(v.takvim) : null,
      harita: tomyeHarita ? kopya(tomyeHarita) : { id: 'tomye', ad: 'Tömye', evrenAdi: 'E24', yerler: haritaYerleri },
      ...(roman ? { roman: roman } : {})
    });
  }

  function e24YetkiliMi() {
    return (typeof window.kanonEvrenYetkisiVar === 'function' && window.kanonEvrenYetkisiVar('e24', 'duzenle')) ||
      (typeof window.yoneticiAcik === 'function' && window.yoneticiAcik());
  }

  function e24YerelHazirla(zorla) {
    if (!zorla && !e24YetkiliMi()) return null;
    if (typeof window.fanEserlerim !== 'function' || typeof window.fanEserlerimYaz !== 'function') return null;
    if (typeof veri === 'undefined' || !veri) return null;

    var liste = window.fanEserlerim();
    var mevcut = liste.find(function (x) { return x && x.tur === 'evren' && x.id === 'e24'; });
    if (mevcut && Array.isArray(mevcut.kisiler) && mevcut.kisiler.length > 0) {
      return mevcut;
    }

    var tam = e24DuzenlenebilirEvrenOlustur(veri);
    if (!tam) return null;

    if (mevcut) {
      Object.assign(mevcut, tam);
    } else {
      liste.unshift(tam);
    }
    window.fanEserlerimYaz(liste);
    return tam;
  }

  function e24DuzenlenebilirAc() {
    if (!e24YetkiliMi()) return false;
    e24YerelHazirla(true);
    if (typeof window.rotaGit === 'function') window.rotaGit('#/ev/benim/e24');
    else location.hash = '#/ev/benim/e24';
    return true;
  }

  var bulutYuklendi = false;
  function e24BuluttanKontrol() {
    if (bulutYuklendi || !e24YetkiliMi()) return;
    if (typeof veri === 'undefined' || !veri) return;
    bulutYuklendi = true;
    e24YerelHazirla(false);
    if (typeof hesapIstemci !== 'undefined' && hesapIstemci && typeof hesapKullanici !== 'undefined' && hesapKullanici) {
      hesapIstemci.rpc('evren_taslaklarim').then(function (r) {
        var satirlar = r && !r.error && Array.isArray(r.data) ? r.data : [];
        var e24Kayit = satirlar.find(function (x) { return x && x.evren_id === 'e24' && x.veri && typeof x.veri === 'object'; });
        if (e24Kayit && typeof window.fanEserlerim === 'function' && typeof window.fanEserlerimYaz === 'function') {
          var liste = window.fanEserlerim();
          var idx = liste.findIndex(function (x) { return x && x.tur === 'evren' && x.id === 'e24'; });
          var birlesik = Object.assign({}, e24DuzenlenebilirEvrenOlustur(veri), e24Kayit.veri, { id: 'e24', tur: 'evren', ad: e24Kayit.veri.ad || 'E24' });
          if (idx >= 0) liste[idx] = birlesik;
          else liste.unshift(birlesik);
          window.fanEserlerimYaz(liste);
          if (typeof window.evrenAtolyeCiz === 'function' && document.querySelector('#evrenAtolyeAlan')) {
            try { window.evrenAtolyeCiz(); } catch (_) {}
          }
        }
      }).catch(function () {});
    }
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-e24-duzenle]') : null;
    if (!btn) return;
    ev.preventDefault();
    e24DuzenlenebilirAc();
  });

  window.e24DuzenlenebilirEvrenOlustur = e24DuzenlenebilirEvrenOlustur;
  window.e24YerelHazirla = e24YerelHazirla;
  window.e24DuzenlenebilirAc = e24DuzenlenebilirAc;

  window.addEventListener('tf-kanon-yetki-hazir', function () {
    bulutYuklendi = false;
    e24BuluttanKontrol();
  });
  window.addEventListener('tf-veri-hazir', e24BuluttanKontrol);
})();
