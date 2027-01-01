/*
 * Evren Atölyesi & Kanon Haritalar — Çok Seviyeli 2000×1000 Harita Sistemi
 *
 * - Dünya (2000×1000) → Bölge → Şehir → Mahalle hiyerarşisi
 * - Mevcut 100×70 haritaların veriyi bozmadan otomatik olarak 2000×1000 tuvale büyütülmesi
 * - Yakınlaştırma (100%–1200%), kaydırma (fare, dokunmatik, iki parmak kıstırma, tekerlek)
 * - Geçit sisteminden uyarlanmış Alt Harita Geçidi: yer.altGecit = { harita, yer }
 * - Şehir ve mahalle seviyeleri için bina, cadde/sokak, kent alanı ve ızgara yakalama araçları
 * - Fan, kullanıcı, E99 ve kanon evrenleri (#evrenSayfa ve #haritaTam) desteği
 */
(function () {
  "use strict";

  const EVH_SEVIYELER = [
    ["dunya", "Dünya"],
    ["bolge", "Bölge"],
    ["sehir", "Şehir"],
    ["mahalle", "Mahalle"]
  ];
  const EVH_SEVIYE_IKON = { dunya: "🌍", bolge: "🗺", sehir: "🏙", mahalle: "🏘" };
  const EVH_BOYUT_SECENEKLERI = [
    ["2000x1000", "2000×1000 · Geniş dünya (2:1)", 2000, 1000],
    ["1600x1000", "1600×1000 · Bölge / şehir (16:10)", 1600, 1000],
    ["1400x980", "1400×980 · Klasik oran (10:7)", 1400, 980],
    ["1200x900", "1200×900 · Mahalle planı (4:3)", 1200, 900],
    ["1000x1000", "1000×1000 · Kare mahalle (1:1)", 1000, 1000]
  ];
  const EVH_VARSAYILAN_BOYUT = {
    dunya: [2000, 1000],
    bolge: [2000, 1000],
    sehir: [1600, 1000],
    mahalle: [1200, 900]
  };
  const EVH_ALT_RENK = {
    dunya: "#BFD8EC",
    bolge: "#DCE8D2",
    sehir: "#EFE6D2",
    mahalle: "#F3EEE1"
  };
  const EVH_VARSAYILAN_OLCEK = {
    dunya: { deger: 250, birim: "km" },
    bolge: { deger: 50, birim: "km" },
    sehir: { deger: 500, birim: "m" },
    mahalle: { deger: 100, birim: "m" }
  };
  const EVH_YAKIN_MAKS = 12;
  const EVH_ALT_SINIR = 60;

  const EVH_BINA_TURLERI = {
    ev: ["Ev", "#D9C3A5"],
    konak: ["Konak", "#C9A27E"],
    kule: ["Kule", "#9C8F80"],
    tapinak: ["Tapınak", "#E7D48A"],
    pazar: ["Pazar", "#E6A66B"],
    han: ["Han", "#C98C6B"],
    kutuphane: ["Kütüphane", "#8FA9C9"],
    liman: ["Liman", "#7FA7B8"],
    kisla: ["Kışla", "#A08C8C"],
    atolye: ["Atölye", "#B8A47E"],
    okul: ["Okul", "#A9C48F"],
    saray: ["Saray", "#D8B4D8"],
    sifahane: ["Şifahane", "#E9B7B7"],
    diger: ["Diğer", "#CCCCCC"]
  };
  const EVH_SOKAK_TURLERI = {
    cadde: "Ana cadde",
    sokak: "Sokak",
    patika: "Patika / geçit"
  };
  const EVH_KENTALAN_TURLERI = {
    park: ["Park / bahçe", "#BCD9A6"],
    meydan: ["Meydan", "#EADFC6"],
    su: ["Su / kanal", "#9CC7E6"],
    adacik: ["Yapı adası", "#E5DEC9"],
    sur: ["Sur / duvar", "none"]
  };

  if (typeof EVH_TURLER !== "undefined" && Array.isArray(EVH_TURLER)) {
    ["Mahalle", "Meydan", "Yapı"].forEach(function (t) {
      if (EVH_TURLER.indexOf(t) === -1) EVH_TURLER.push(t);
    });
  }

  function kac(deger) {
    if (typeof kacir === "function") return kacir(deger);
    return String(deger == null ? "" : deger).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function yuvarla(sayi) {
    const n = Number(sayi);
    return isFinite(n) ? Math.max(0, Math.min(100, Math.round(n * 1000) / 1000)) : 50;
  }

  function yeniKimlik(onek) {
    return onek + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  }

  function evhSeviyeAdi(kod) {
    const s = EVH_SEVIYELER.find(function (x) { return x[0] === kod; });
    return s ? s[1] : "Dünya";
  }

  function evhHaritaSeviyesi(harita, altMi) {
    const kod = harita && harita.seviye;
    if (EVH_SEVIYELER.some(function (x) { return x[0] === kod; })) return kod;
    return altMi ? "sehir" : "dunya";
  }

  /* Mevcut haritalar genislik/yukseklik alanı olmasa bile otomatik 2000×1000 boyutuna büyütülür. */
  function evhBoyut(harita, altMi) {
    const seviye = evhHaritaSeviyesi(harita, altMi);
    const vars = EVH_VARSAYILAN_BOYUT[seviye] || [2000, 1000];
    const g = Number(harita && harita.genislik);
    const y = Number(harita && harita.yukseklik);
    const w = isFinite(g) && g >= 400 ? Math.min(2000, Math.round(g)) : vars[0];
    const h = isFinite(y) && y >= 300 ? Math.min(1000, Math.round(y)) : vars[1];
    return { w: w, h: h };
  }

  /* Alt harita geçidini { harita, yer } biçiminde okur (eski/kısa metin biçimini de destekler). */
  function evhAltGecitOku(deger) {
    if (!deger) return null;
    if (typeof deger === "string") {
      const h = deger.replace(/[^\w-]/g, "").slice(0, 40);
      return h ? { harita: h, yer: "" } : null;
    }
    if (typeof deger === "object") {
      const h = String(deger.harita || "").replace(/[^\w-]/g, "").slice(0, 40);
      if (!h) return null;
      const y = String(deger.yer || "").replace(/[^\w-]/g, "").slice(0, 40);
      return { harita: h, yer: y };
    }
    return null;
  }

  function evhAltBul(kok, id) {
    if (!kok || !id || !Array.isArray(kok.altHaritalar)) return null;
    return kok.altHaritalar.find(function (h) { return h && h.id === id; }) || null;
  }

  function evhAltSifirla() {
    if (!EVS) return;
    EVS.altHarita = null;
    EVS.altHaritaGez = null;
    EVS.gorunum = null;
    EVS.seciliOge = null;
    EVS.altSilOnay = false;
  }

  function evhBaglamKontrol() {
    if (!EVS) return;
    const anahtar = String(EVS.kaynak || "") + ":" + String(EVS.id || "") + ":" + String(EVS.gezegen || "");
    if (EVS._evhBaglam && EVS._evhBaglam !== anahtar) {
      evhAltSifirla();
    }
    EVS._evhBaglam = anahtar;
  }

  function evhYol(kok, basId) {
    const yol = [];
    const gorulen = {};
    let id = basId !== undefined ? basId : (EVS && EVS.altHarita);
    let koruma = 0;
    while (id && koruma++ < 10) {
      if (gorulen[id]) break;
      gorulen[id] = true;
      const h = evhAltBul(kok, id);
      if (!h) break;
      yol.unshift(h);
      id = (h.ust && h.ust.harita) || "";
    }
    return yol;
  }

  /* Döngü önleme: aktif alt haritanın kendisi ve tüm üst ataları hedef olarak bağlanamaz. */
  function evhYasakHedefler(kok, aktifAltId) {
    const yasak = {};
    if (!aktifAltId) return yasak;
    evhYol(kok, aktifAltId).forEach(function (h) { yasak[h.id] = true; });
    return yasak;
  }

  function evhGorunumSinirla(g, w, h) {
    const W = w || 2000;
    const H = h || 1000;
    const k = Math.max(1, Math.min(EVH_YAKIN_MAKS, Number(g && g.k) || 1));
    const vw = W / k;
    const vh = H / k;
    const hamX = g && isFinite(Number(g.x)) ? Number(g.x) : 0;
    const hamY = g && isFinite(Number(g.y)) ? Number(g.y) : 0;
    const x = Math.max(0, Math.min(W - vw, hamX));
    const y = Math.max(0, Math.min(H - vh, hamY));
    return { k: Math.round(k * 1000) / 1000, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 };
  }

  function evhIzgaraYakalaNokta(nokta, seviye) {
    if (!EVS || !EVS.izgaraYakala) return [yuvarla(nokta[0]), yuvarla(nokta[1])];
    const adim = seviye === "mahalle" || seviye === "sehir" ? 0.5 : 1;
    return [
      yuvarla(Math.round(nokta[0] / adim) * adim),
      yuvarla(Math.round(nokta[1] / adim) * adim)
    ];
  }

  /* Temel evrenHaritaVerisi ve evrenHaritaDegistir işlevlerini alt harita katmanıyla sarmalar. */
  const temelHaritaVerisi = typeof window.evrenHaritaVerisi === "function" ? window.evrenHaritaVerisi : null;
  const temelHaritaDegistir = typeof window.evrenHaritaDegistir === "function" ? window.evrenHaritaDegistir : null;

  function kokHaritaVerisi(e) {
    if (temelHaritaVerisi) return temelHaritaVerisi(e);
    return { yayin: { yerler: [] }, duzen: null };
  }

  window.evrenHaritaVerisi = function evrenHaritaVerisiCoklu(e) {
    evhBaglamKontrol();
    const v = kokHaritaVerisi(e);
    if (!EVS || !v) return v;
    const kok = v.duzen || v.yayin;
    EVS.evhKok = kok;
    if (!EVS.altHarita) return v;
    const alt = evhAltBul(kok, EVS.altHarita);
    if (!alt) {
      evhAltSifirla();
      return v;
    }
    if (!Array.isArray(alt.yerler)) alt.yerler = [];
    if (EVS.kaynak === "e99") {
      return { yayin: evhAltBul(v.yayin, EVS.altHarita) || { yerler: [] }, duzen: alt };
    }
    if (v.duzen) return { yayin: { yerler: [] }, duzen: alt };
    return { yayin: alt, duzen: null };
  };

  window.evrenHaritaDegistir = function evrenHaritaDegistirCoklu(geriCagri) {
    if (!temelHaritaDegistir) return;
    temelHaritaDegistir(function (kok) {
      const hedef = EVS && EVS.altHarita && !EVS.kokYaz ? evhAltBul(kok, EVS.altHarita) : null;
      if (hedef) {
        if (!Array.isArray(hedef.yerler)) hedef.yerler = [];
        geriCagri(hedef);
      } else {
        if (!Array.isArray(kok.yerler)) kok.yerler = [];
        geriCagri(kok);
      }
    });
  };

  function evhKokDegistir(islem) {
    if (!EVS) return;
    EVS.kokYaz = true;
    try {
      window.evrenHaritaDegistir(islem);
    } finally {
      EVS.kokYaz = false;
    }
  }

  /* Yakınlaştırılmış viewBox değerlerini dikkate alarak ekran noktasını 0..100 harita koordinatına çevirir. */
  window.evrenNokta = function evrenNoktaCoklu(svg, olay) {
    const kutu = svg.getBoundingClientRect();
    const w = Number(svg.dataset.genislik) || 2000;
    const h = Number(svg.dataset.yukseklik) || 1000;
    const vb = svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width
      ? svg.viewBox.baseVal
      : { x: 0, y: 0, width: w, height: h };
    const oranX = kutu.width > 0 ? (olay.clientX - kutu.left) / kutu.width : 0.5;
    const oranY = kutu.height > 0 ? (olay.clientY - kutu.top) / kutu.height : 0.5;
    const px = vb.x + oranX * vb.width;
    const py = vb.y + oranY * vb.height;
    return [yuvarla((px / w) * 100), yuvarla((py / h) * 100)];
  };

  /* Eski 100×70 yer.sehir verisini yeni alt harita biçimine (0..100) dönüştürür. */
  function eskiSehirVerisiniAktar(eskiSehir, hedefHarita) {
    if (!eskiSehir || typeof eskiSehir !== "object") return;
    const yCevir = function (y) { return yuvarla((Number(y) || 0) / 0.7); };
    if (Array.isArray(eskiSehir.binalar) && eskiSehir.binalar.length) {
      hedefHarita.binalar = eskiSehir.binalar.slice(0, 300).map(function (b, i) {
        return {
          id: String((b && b.id) || ("b" + i)).replace(/[^\w-]/g, "") || ("b" + i),
          ad: String((b && b.ad) || "").slice(0, 80),
          tur: EVH_BINA_TURLERI[b && b.tur] ? b.tur : "diger",
          x: yuvarla(b && b.x),
          y: yCevir(b && b.y),
          en: Math.max(0.4, Math.min(30, Number(b && b.en) || 3)),
          boy: Math.max(0.4, Math.min(30, Math.round(((Number(b && b.boy) || 2.5) / 0.7) * 100) / 100)),
          aci: 0,
          not: String((b && b.not) || "").slice(0, 1000)
        };
      });
    }
    if (Array.isArray(eskiSehir.sokaklar) && eskiSehir.sokaklar.length) {
      hedefHarita.sokaklar = eskiSehir.sokaklar.slice(0, 200).map(function (s, i) {
        return {
          id: String((s && s.id) || ("s" + i)).replace(/[^\w-]/g, "") || ("s" + i),
          ad: String((s && s.ad) || "").slice(0, 80),
          tur: EVH_SOKAK_TURLERI[s && s.tur] ? s.tur : "sokak",
          noktalar: (s.noktalar || []).slice(0, 120).map(function (p) { return [yuvarla(p[0]), yCevir(p[1])]; })
        };
      });
    }
    if (Array.isArray(eskiSehir.alanlar) && eskiSehir.alanlar.length) {
      hedefHarita.alanlar = eskiSehir.alanlar.slice(0, 120).map(function (a, i) {
        return {
          id: String((a && a.id) || ("ka" + i)).replace(/[^\w-]/g, "") || ("ka" + i),
          ad: String((a && a.ad) || "").slice(0, 80),
          tur: EVH_KENTALAN_TURLERI[a && a.tur] ? a.tur : "park",
          sekil: (a.sekil || []).slice(0, 120).map(function (p) { return [yuvarla(p[0]), yCevir(p[1])]; }),
          not: ""
        };
      });
    }
  }

  function sonrakiVarsayilanSeviye(kok) {
    const ustId = (EVS && EVS.altHarita) || "";
    const ust = ustId ? evhAltBul(kok, ustId) : null;
    const simdiki = ust ? evhHaritaSeviyesi(ust, true) : "dunya";
    const sira = EVH_SEVIYELER.findIndex(function (s) { return s[0] === simdiki; });
    return EVH_SEVIYELER[Math.min(EVH_SEVIYELER.length - 1, Math.max(1, sira + 1))][0];
  }

  /* Bir yerin veya binanın altına yeni alt harita (Bölge / Şehir / Mahalle) oluşturur ve altGecit ile bağlar. */
  function evhAltYarat(kaynakId, istenenSeviye, binaMi) {
    const sayfa = typeof evrenSayfaVerisi === "function" ? evrenSayfaVerisi() : null;
    if (!EVS || !sayfa || !sayfa.duzenle) return null;
    const kokVeri = kokHaritaVerisi(sayfa);
    const kok = kokVeri.duzen || kokVeri.yayin;
    if (!kok) return null;
    if ((kok.altHaritalar || []).length >= EVH_ALT_SINIR) {
      if (typeof eckaBildir === "function") eckaBildir("En fazla " + EVH_ALT_SINIR + " alt harita oluşturulabilir.");
      return null;
    }
    const aktifVeri = window.evrenHaritaVerisi(sayfa);
    const aktifHaritaNesnesi = aktifVeri.duzen || aktifVeri.yayin || {};
    let kaynakOge = null;
    if (binaMi) {
      kaynakOge = (aktifHaritaNesnesi.binalar || []).find(function (b) { return b.id === kaynakId; }) || null;
    } else {
      const bul = typeof evrenYerBul === "function" ? evrenYerBul(aktifVeri, kaynakId) : null;
      kaynakOge = bul && bul.duzenlenir ? bul.yer : null;
    }
    if (!kaynakOge) return null;

    const seviye = EVH_SEVIYELER.some(function (s) { return s[0] === istenenSeviye && s[0] !== "dunya"; })
      ? istenenSeviye
      : sonrakiVarsayilanSeviye(kok);
    const boyut = EVH_VARSAYILAN_BOYUT[seviye] || [1600, 1000];
    const ustId = EVS.altHarita || "";
    const hamAd = String(kaynakOge.ad || evhSeviyeAdi(seviye)).trim().slice(0, 64);
    const id = yeniKimlik("alt_");
    const yeniAlt = {
      id: id,
      ad: hamAd,
      seviye: seviye,
      ust: { harita: ustId, yer: binaMi ? "" : kaynakId },
      genislik: boyut[0],
      yukseklik: boyut[1],
      renk: EVH_ALT_RENK[seviye] || "#EFE6D2",
      olcek: Object.assign({}, EVH_VARSAYILAN_OLCEK[seviye] || { deger: 500, birim: "m" }),
      yerler: []
    };
    if (!binaMi && kaynakOge.sehir && (seviye === "sehir" || seviye === "mahalle")) {
      eskiSehirVerisiniAktar(kaynakOge.sehir, yeniAlt);
    }
    evhKokDegistir(function (k) {
      if (!Array.isArray(k.altHaritalar)) k.altHaritalar = [];
      k.altHaritalar.push(yeniAlt);
      const aktifH = ustId ? evhAltBul(k, ustId) : k;
      if (aktifH) {
        const liste = binaMi ? (aktifH.binalar || []) : (aktifH.yerler || []);
        const y = liste.find(function (x) { return x && x.id === kaynakId; });
        if (y) y.altGecit = { harita: id, yer: "" };
      }
    });
    evhAltGir(id, "");
    return id;
  }

  function tazeKok() {
    if (!EVS) return null;
    const sayfa = typeof evrenSayfaVerisi === "function" ? evrenSayfaVerisi() : null;
    const kokV = sayfa ? kokHaritaVerisi(sayfa) : null;
    const kok = (kokV && (kokV.duzen || kokV.yayin)) || EVS.evhKok || null;
    if (kok) EVS.evhKok = kok;
    return kok;
  }

  function evhAltGir(hedefHaritaId, hedefYerId) {
    if (!EVS || !hedefHaritaId) return;
    const kok = tazeKok();
    const alt = evhAltBul(kok, hedefHaritaId);
    if (!alt) return;
    EVS.altHarita = alt.id;
    EVS.altHaritaGez = EVS.gezegen || "";
    EVS.secili = null;
    EVS.seciliCizgi = null;
    EVS.seciliOge = null;
    EVS.cizim = [];
    EVS.mod = "sec";
    EVS.altSilOnay = false;
    EVS.gorunum = null;

    if (hedefYerId) {
      const hedefYer = (alt.yerler || []).find(function (y) { return y && y.id === hedefYerId; });
      if (hedefYer) {
        const b = evhBoyut(alt, true);
        const k = 3;
        const px = (Number(hedefYer.x) || 50) * b.w / 100;
        const py = (Number(hedefYer.y) || 50) * b.h / 100;
        EVS.secili = hedefYer.id;
        EVS.gorunum = evhGorunumSinirla({ k: k, x: px - b.w / (2 * k), y: py - b.h / (2 * k) }, b.w, b.h);
      }
    }
    if (typeof evrenSayfaCiz === "function") evrenSayfaCiz();
  }

  function evhUstunGit(hedefAltId) {
    if (!EVS) return;
    const kok = tazeKok();
    const mevcut = kok && EVS.altHarita ? evhAltBul(kok, EVS.altHarita) : null;
    let ustYer = null;
    if (hedefAltId === "") {
      const yol = evhYol(kok);
      ustYer = yol.length && yol[0].ust ? yol[0].ust.yer : null;
      evhAltSifirla();
    } else if (typeof hedefAltId === "string" && hedefAltId) {
      if (evhAltBul(kok, hedefAltId)) {
        EVS.altHarita = hedefAltId;
        EVS.gorunum = null;
      } else {
        evhAltSifirla();
      }
    } else {
      const ustId = (mevcut && mevcut.ust && mevcut.ust.harita) || "";
      ustYer = mevcut && mevcut.ust && mevcut.ust.yer;
      if (ustId && evhAltBul(kok, ustId)) {
        EVS.altHarita = ustId;
        EVS.gorunum = null;
      } else {
        evhAltSifirla();
      }
    }
    EVS.secili = ustYer || null;
    EVS.seciliCizgi = null;
    EVS.seciliOge = null;
    EVS.cizim = [];
    EVS.mod = "sec";
    EVS.altSilOnay = false;
    if (typeof evrenSayfaCiz === "function") evrenSayfaCiz();
  }

  function evhAltSil() {
    if (!EVS || !EVS.altHarita) return;
    const kok = tazeKok();
    const id = EVS.altHarita;
    if (!kok) return;
    const silinecek = {};
    silinecek[id] = true;
    let degisti = true;
    while (degisti) {
      degisti = false;
      (kok.altHaritalar || []).forEach(function (h) {
        if (h && !silinecek[h.id] && h.ust && silinecek[h.ust.harita]) {
          silinecek[h.id] = true;
          degisti = true;
        }
      });
    }
    const mevcut = evhAltBul(kok, id);
    const ustId = (mevcut && mevcut.ust && mevcut.ust.harita) || "";
    const ustYer = (mevcut && mevcut.ust && mevcut.ust.yer) || null;
    evhKokDegistir(function (k) {
      k.altHaritalar = (k.altHaritalar || []).filter(function (h) { return h && !silinecek[h.id]; });
      if (!k.altHaritalar.length) delete k.altHaritalar;
      const referansTemizle = function (harita) {
        (harita.yerler || []).forEach(function (y) {
          const ag = evhAltGecitOku(y && y.altGecit);
          if (ag && silinecek[ag.harita]) delete y.altGecit;
        });
        (harita.binalar || []).forEach(function (b) {
          const ag = evhAltGecitOku(b && b.altGecit);
          if (ag && silinecek[ag.harita]) delete b.altGecit;
        });
      };
      referansTemizle(k);
      (k.altHaritalar || []).forEach(referansTemizle);
    });
    const yeniKok = tazeKok();
    EVS.altSilOnay = false;
    if (ustId && !silinecek[ustId] && evhAltBul(yeniKok, ustId)) {
      EVS.altHarita = ustId;
    } else {
      evhAltSifirla();
    }
    EVS.secili = ustYer;
    EVS.seciliOge = null;
    EVS.gorunum = null;
    if (typeof evrenSayfaCiz === "function") evrenSayfaCiz();
  }

  /* 2000×1000 çok seviyeli SVG çizici (Dünya, Bölge, Şehir, Mahalle) */
  window.evrenHaritaSvg = function evrenHaritaSvgCoklu(e, n) {
    n = n || {};
    const altMi = !!(EVS && EVS.altHarita && !n.kokZorla);
    const seviye = evhHaritaSeviyesi(e, altMi);
    const boyut = evhBoyut(e, altMi);
    const W = boyut.w;
    const H = boyut.h;
    const sx = W / 100;
    const sy = H / 100;

    const aktifGorunum = n.tamGorunum
      ? { k: 1, x: 0, y: 0 }
      : evhGorunumSinirla(n.gorunum || (EVS ? EVS.gorunum : null), W, H);
    const k = aktifGorunum.k || 1;
    const olcek = Math.max(0.14, Math.min(1, 1 / Math.pow(k, 0.58)));

    const yerler = (e && e.yerler) || [];
    const ekli = n.ekli || [];
    const binalar = (e && e.binalar) || [];
    const sokaklar = (e && e.sokaklar) || [];
    const kentAlanlari = (e && e.alanlar) || [];
    const gorsel = (e && e.gorsel) || null;
    const stil = (e && e.stil) || {};
    const desen = (typeof EVH_DESENLER !== "undefined" && EVH_DESENLER[stil.desen]) || {};
    const renkMi = function (o) { return /^#[0-9a-fA-F]{6}$/.test(o || "") ? o : ""; };
    const varsZemin = EVH_ALT_RENK[seviye] || "#BFD8EC";
    const deniz = renkMi(e && e.renk) || desen.deniz || varsZemin;
    const kara = renkMi(stil.kara) || desen.kara || "";
    const cizgiRengi = renkMi(stil.cizgi) || desen.cizgi || "#8A7B5E";
    const yaziRengi = renkMi(stil.yazi) || desen.yazi || "#1D2530";
    const haleRengi = desen.hale || "#FFFFFF";
    const yaziTipi = { sans: "system-ui,sans-serif", mono: "ui-monospace,monospace" }[stil.font] || "Georgia,serif";
    const yaziCevir = function (metin) {
      return stil.font === "alfabe" && n.alfabe && typeof evrenAlfabeYaz === "function"
        ? evrenAlfabeYaz(metin, n.alfabe)
        : metin;
    };
    const turRengi = function (tur) {
      if (kara && tur !== "Su") return kara;
      if (tur === "Su" && kara) return deniz;
      return typeof evhTurRengi === "function" ? evhTurRengi(tur) : "#DFD3BB";
    };

    const izgaraAcik = !!(stil.izgara || desen.izgara || (!n.tamGorunum && EVS && EVS.izgaraYakala) || seviye === "mahalle");
    let izgaraSvg = "";
    if (izgaraAcik) {
      const adimYuzde = (seviye === "mahalle" || seviye === "sehir" || k >= 3) ? 5 : 10;
      const cizgiler = [];
      for (let gx = adimYuzde; gx < 100; gx += adimYuzde) {
        const px = (gx * sx).toFixed(1);
        cizgiler.push('<line x1="' + px + '" y1="0" x2="' + px + '" y2="' + H + '"></line>');
      }
      for (let gy = adimYuzde; gy < 100; gy += adimYuzde) {
        const py = (gy * sy).toFixed(1);
        cizgiler.push('<line x1="0" y1="' + py + '" x2="' + W + '" y2="' + py + '"></line>');
      }
      izgaraSvg = '<g class="evh-izgara" stroke="' + cizgiRengi + '" stroke-width="' + (1.4 * olcek).toFixed(2) + '" opacity="0.28">' + cizgiler.join("") + "</g>";
    }

    const poligonCiz = function (o, katkiMi) {
      if (!o.sekil || o.sekil.length < 3) return "";
      const noktalar = o.sekil.map(function (v) { return (v[0] * sx).toFixed(1) + "," + (v[1] * sy).toFixed(1); }).join(" ");
      const seciliMi = n.secili === o.id;
      const sw = ((seciliMi ? 5.5 : 3.4) * olcek).toFixed(2);
      return '<polygon points="' + noktalar + '" fill="' + turRengi(o.tur) + '" stroke="' + (seciliMi ? "#A33" : cizgiRengi) + '" stroke-width="' + sw + '"' +
        (seciliMi ? ' style="stroke:#A33;stroke-width:' + sw + 'px"' : "") +
        (katkiMi ? ' stroke-dasharray="' + (14 * olcek).toFixed(1) + " " + (8 * olcek).toFixed(1) + '"' : "") +
        (seciliMi ? ' class="evh-secili"' : "") +
        ' data-evh-yer="' + kac(o.id) + '"' + (katkiMi ? ' data-evh-katki="1"' : "") + "></polygon>";
    };

    const seciliOge = n.seciliOge || (EVS && EVS.seciliOge) || null;

    /* Şehir / Mahalle kent alanları (park, meydan, su, yapı adası, sur) */
    const kentAlanSvg = kentAlanlari.map(function (a) {
      if (!a || !Array.isArray(a.sekil) || a.sekil.length < 3) return "";
      const bilgi = EVH_KENTALAN_TURLERI[a.tur] || EVH_KENTALAN_TURLERI.park;
      const seciliMi = !!(seciliOge && seciliOge.tur === "alan" && seciliOge.id === a.id);
      const noktalar = a.sekil.map(function (v) { return (v[0] * sx).toFixed(1) + "," + (v[1] * sy).toFixed(1); }).join(" ");
      const surMu = a.tur === "sur";
      const mx = a.sekil.reduce(function (t, v) { return t + v[0] * sx; }, 0) / a.sekil.length;
      const my = a.sekil.reduce(function (t, v) { return t + v[1] * sy; }, 0) / a.sekil.length;
      const fsAlan = (21 * olcek).toFixed(1);
      const swAlan = (3.5 * olcek).toFixed(2);
      return '<g class="evh-kentalan' + (seciliMi ? " secili" : "") + '" data-evh-kentalan="' + kac(a.id) + '">' +
        (a.ad ? "<title>" + kac(a.ad + " · " + bilgi[0]) + "</title>" : "") +
        '<polygon points="' + noktalar + '" fill="' + bilgi[1] + '"' +
        (surMu
          ? ' stroke="' + (seciliMi ? "#A33" : "#5B4A36") + '" stroke-width="' + (12 * olcek).toFixed(2) + '" stroke-linejoin="round"'
          : ' stroke="' + (seciliMi ? "#A33" : "rgba(0,0,0,0.22)") + '" stroke-width="' + ((seciliMi ? 5 : 2.2) * olcek).toFixed(2) + '"') +
        "></polygon>" +
        (a.ad && !surMu
          ? '<text x="' + mx.toFixed(1) + '" y="' + my.toFixed(1) + '" text-anchor="middle" font-size="' + fsAlan + '" style="font-size:' + fsAlan + "px;stroke-width:" + swAlan + 'px" font-family="' + yaziTipi + '" fill="#2E4428" stroke="' + haleRengi + '" stroke-width="' + swAlan + '" paint-order="stroke" opacity="0.9">' + kac(yaziCevir(a.ad)) + "</text>"
          : "") +
        "</g>";
    }).join("");

    /* Dünya / bölge çizgileri (nehir, yol, sınır) */
    const cizgiRenkHaritasi = { nehir: "#3B7BB8", yol: "#8A6A3E", sinir: "#6B2A2A" };
    const cizgilerSvg = ((e && e.cizgiler) || []).map(function (o) {
      const noktalar = (o.noktalar || []).map(function (m) { return (m[0] * sx).toFixed(1) + "," + (m[1] * sy).toFixed(1); }).join(" ");
      const seciliMi = n.seciliCizgi === o.id;
      const kalinlik = (o.tur === "nehir" ? 9.5 : 6) * olcek;
      return '<g class="evh-cizgi' + (seciliMi ? " secili" : "") + '"' + (n.duzenle ? ' data-evh-cizgi="' + kac(o.id) + '"' : "") + ">" +
        (o.ad ? "<title>" + kac(o.ad) + "</title>" : "") +
        '<polyline points="' + noktalar + '" fill="none" stroke="' + (cizgiRenkHaritasi[o.tur] || cizgiRenkHaritasi.yol) + '" stroke-width="' + kalinlik.toFixed(2) + '"' +
        (o.tur === "yol" ? ' stroke-dasharray="' + (16 * olcek).toFixed(1) + " " + (8 * olcek).toFixed(1) + '"' : o.tur === "sinir" ? ' stroke-dasharray="' + (6 * olcek).toFixed(1) + " " + (7 * olcek).toFixed(1) + '"' : "") +
        ' stroke-linecap="round" stroke-linejoin="round"></polyline>' +
        (n.duzenle ? '<polyline points="' + noktalar + '" fill="none" stroke="transparent" stroke-width="' + (32 * olcek).toFixed(1) + '"></polyline>' : "") +
        (seciliMi ? '<polyline points="' + noktalar + '" fill="none" stroke="#A33" stroke-width="' + (3.2 * olcek).toFixed(2) + '"></polyline>' : "") +
        "</g>";
    }).join("");

    /* Şehir / Mahalle caddeleri ve sokakları */
    const sokaklarSvg = sokaklar.map(function (s) {
      if (!s || !Array.isArray(s.noktalar) || s.noktalar.length < 2) return "";
      const seciliMi = !!(seciliOge && seciliOge.tur === "sokak" && seciliOge.id === s.id);
      const noktalar = s.noktalar.map(function (m) { return (m[0] * sx).toFixed(1) + "," + (m[1] * sy).toFixed(1); }).join(" ");
      const taban = (s.tur === "cadde" ? 22 : s.tur === "patika" ? 8 : 13) * Math.max(0.32, olcek);
      const orta = s.noktalar[Math.floor(s.noktalar.length / 2)];
      const fsSokak = (18 * olcek).toFixed(1);
      const swSokak = (3.6 * olcek).toFixed(2);
      return '<g class="evh-sokak' + (seciliMi ? " secili" : "") + '" data-evh-sokak="' + kac(s.id) + '">' +
        (s.ad ? "<title>" + kac(s.ad) + "</title>" : "") +
        '<polyline points="' + noktalar + '" fill="none" stroke="' + (seciliMi ? "#A33" : "#B5A689") + '" stroke-width="' + (taban + 5 * olcek).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round"></polyline>' +
        '<polyline points="' + noktalar + '" fill="none" stroke="' + (s.tur === "patika" ? "#E8DFC8" : "#FBF8F1") + '" stroke-width="' + taban.toFixed(2) + '"' +
        (s.tur === "patika" ? ' stroke-dasharray="' + (10 * olcek).toFixed(1) + " " + (7 * olcek).toFixed(1) + '"' : "") +
        ' stroke-linecap="round" stroke-linejoin="round"></polyline>' +
        '<polyline points="' + noktalar + '" fill="none" stroke="transparent" stroke-width="' + Math.max(24 * olcek, taban + 10 * olcek).toFixed(1) + '"></polyline>' +
        (s.ad && orta
          ? '<text x="' + (orta[0] * sx).toFixed(1) + '" y="' + (orta[1] * sy - taban * 0.65).toFixed(1) + '" text-anchor="middle" font-size="' + fsSokak + '" style="font-size:' + fsSokak + "px;stroke-width:" + swSokak + 'px" font-style="italic" font-family="' + yaziTipi + '" fill="#4E3F2E" stroke="#FBF8F1" stroke-width="' + swSokak + '" paint-order="stroke">' + kac(yaziCevir(s.ad)) + "</text>"
          : "") +
        "</g>";
    }).join("");

    /* Şehir / Mahalle binaları */
    const binalarSvg = binalar.map(function (b) {
      if (!b) return "";
      const bilgi = EVH_BINA_TURLERI[b.tur] || EVH_BINA_TURLERI.diger;
      const seciliMi = !!(seciliOge && seciliOge.tur === "bina" && seciliOge.id === b.id);
      const bx = (Number(b.x) || 50) * sx;
      const by = (Number(b.y) || 50) * sy;
      const bw = Math.max(0.4, Math.min(30, Number(b.en) || 2.4)) * sx;
      const bh = Math.max(0.4, Math.min(30, Number(b.boy) || 2.4)) * sy;
      const aci = isFinite(Number(b.aci)) ? Number(b.aci) : 0;
      const altGecit = evhAltGecitOku(b.altGecit);
      const harfBoy = Math.max(11 * olcek, Math.min(24 * olcek, Math.min(bw, bh) * 0.52));
      const fsBina = (19 * olcek).toFixed(1);
      const swBina = (4 * olcek).toFixed(2);
      const donus = "translate(" + bx.toFixed(1) + "," + by.toFixed(1) + ")" + (aci ? " rotate(" + aci + ")" : "");
      return '<g class="evh-bina' + (seciliMi ? " secili" : "") + '" data-evh-bina="' + kac(b.id) + '" transform="' + donus + '">' +
        "<title>" + kac((b.ad ? b.ad + " · " : "") + bilgi[0]) + "</title>" +
        '<rect x="' + (-bw / 2 + 3.5 * olcek).toFixed(1) + '" y="' + (-bh / 2 + 3.5 * olcek).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="rgba(45,34,22,0.22)" rx="' + (3 * olcek).toFixed(1) + '"></rect>' +
        '<rect x="' + (-bw / 2).toFixed(1) + '" y="' + (-bh / 2).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" fill="' + bilgi[1] + '" stroke="' + (seciliMi ? "#A33" : "#5B4A36") + '" stroke-width="' + ((seciliMi ? 4.8 : 2.4) * olcek).toFixed(2) + '" rx="' + (3 * olcek).toFixed(1) + '"></rect>' +
        (altGecit
          ? '<circle cx="' + (bw / 2 - 4 * olcek).toFixed(1) + '" cy="' + (-bh / 2 + 4 * olcek).toFixed(1) + '" r="' + (6.5 * olcek).toFixed(1) + '" fill="#0E7C7B" stroke="#FFFFFF" stroke-width="' + (2 * olcek).toFixed(2) + '"><title>Alt harita geçidi var</title></circle>'
          : "") +
        '<text x="0" y="' + (harfBoy * 0.35).toFixed(1) + '" text-anchor="middle" font-size="' + harfBoy.toFixed(1) + '" style="font-size:' + harfBoy.toFixed(1) + 'px;stroke-width:0" font-family="ui-monospace,monospace" fill="#3A2E22">' + kac(bilgi[0].charAt(0)) + "</text>" +
        (b.ad
          ? '<text x="0" y="' + (-bh / 2 - 7 * olcek).toFixed(1) + '" text-anchor="middle" font-size="' + fsBina + '" style="font-size:' + fsBina + "px;stroke-width:" + swBina + 'px" font-family="' + yaziTipi + '" fill="' + yaziRengi + '" stroke="' + haleRengi + '" stroke-width="' + swBina + '" paint-order="stroke">' + kac(yaziCevir(b.ad)) + "</text>"
          : "") +
        "</g>";
    }).join("");

    /* Etiket çakışma önleyici — yakınlaştırdıkça daha fazla etiket otomatik görünür */
    const etiketKonum = {};
    if (!n.etiketsiz) {
      const tumYerler = yerler.concat(ekli);
      const yariCap = 14 * olcek;
      const doluKutular = tumYerler.filter(function (d) { return !d.sekil; }).map(function (d) {
        const px = d.x * sx;
        const py = d.y * sy;
        return [px - yariCap, py - yariCap, px + yariCap, py + yariCap];
      });
      const oncelik = function (d) {
        if (n.secili === d.id) return 0;
        if (d.sekil) return 1;
        if (evhAltGecitOku(d.altGecit)) return 2;
        if (d.tur === "Şehir" || d.tur === "Mahalle") return 3;
        return 4;
      };
      const sirali = tumYerler.slice().sort(function (a, b) { return oncelik(a) - oncelik(b); });
      const cakisir = function (kutu) {
        return doluKutular.some(function (h) {
          return kutu[0] < h[2] && kutu[2] > h[0] && kutu[1] < h[3] && kutu[3] > h[1];
        });
      };
      const adaylar = [
        [0, -24, "middle"],
        [0, 40, "middle"],
        [22, 8, "start"],
        [-22, 8, "end"],
        [18, -20, "start"],
        [-18, -20, "end"],
        [18, 36, "start"],
        [-18, 36, "end"]
      ];
      sirali.forEach(function (d) {
        const px = d.x * sx;
        const py = d.y * sy;
        const gen = Math.max(28 * olcek, String(yaziCevir(d.ad || "—")).length * 13 * olcek);
        const yuk = 24 * olcek;
        const kutuHesapla = function (aday) {
          const dx = aday[0] * olcek;
          const dy = aday[1] * olcek;
          const sol = aday[2] === "middle" ? px - gen / 2 : aday[2] === "start" ? px + dx : px + dx - gen;
          return [sol, py + dy - yuk * 0.8, sol + gen, py + dy + yuk * 0.25];
        };
        let secilen = null;
        for (let idx = 0; idx < adaylar.length; idx++) {
          const adayKutu = kutuHesapla(adaylar[idx]);
          if (adayKutu[0] >= -8 && adayKutu[2] <= W + 8 && adayKutu[1] >= -8 && adayKutu[3] <= H + 8 && !cakisir(adayKutu)) {
            secilen = adaylar[idx];
            doluKutular.push(adayKutu);
            break;
          }
        }
        if (!secilen && n.secili === d.id) secilen = adaylar[0];
        etiketKonum[d.id] = secilen;
      });
    }

    const yerCiz = function (o, katkiMi) {
      const seciliMi = n.secili === o.id;
      const konum = etiketKonum[o.id];
      const px = (o.x * sx).toFixed(1);
      const py = (o.y * sy).toFixed(1);
      const altGecit = evhAltGecitOku(o.altGecit);
      const rAna = ((seciliMi ? 15 : o.tur === "Mahalle" ? 9.5 : 11.5) * olcek).toFixed(2);
      const rDokun = (30 * olcek).toFixed(1);
      const dolgu = o.tur === "Şehir" ? "#1C5C96" : o.tur === "Mahalle" ? "#0E7C7B" : "#3D4A57";
      const fsYer = (23 * olcek).toFixed(1);
      const swYer = (5 * olcek).toFixed(2);
      return '<g class="evh-yer' + (seciliMi ? " secili" : "") + (katkiMi ? " katki" : "") + (altGecit ? " alt-gecitli" : "") + '" data-evh-yer="' + kac(o.id) + '"' + (katkiMi ? ' data-evh-katki="1"' : "") + ' transform="translate(' + px + "," + py + ')">' +
        '<circle r="' + rAna + '" fill="' + dolgu + '" stroke="#FFFFFF" stroke-width="' + (3.4 * olcek).toFixed(2) + '"' + (katkiMi ? ' stroke-dasharray="' + (6 * olcek).toFixed(1) + " " + (4 * olcek).toFixed(1) + '"' : "") + "></circle>" +
        '<circle r="' + rDokun + '" fill="transparent"></circle>' +
        (o.gecit
          ? '<circle r="' + (22 * olcek).toFixed(1) + '" fill="none" stroke="#7A4FB5" stroke-width="' + (3.4 * olcek).toFixed(2) + '" stroke-dasharray="' + (7 * olcek).toFixed(1) + " " + (4.5 * olcek).toFixed(1) + '"><title>Evrenler arası geçit</title></circle>'
          : "") +
        (altGecit
          ? '<circle class="evh-alt-gecit-halka" r="' + (19 * olcek).toFixed(1) + '" fill="none" stroke="#0E7C7B" stroke-width="' + (3.2 * olcek).toFixed(2) + '"><title>Alt harita geçidi (çift tıkla veya aşağı in)</title></circle>' +
            '<circle r="' + (24 * olcek).toFixed(1) + '" fill="none" stroke="#D9822B" stroke-width="' + (1.8 * olcek).toFixed(2) + '" stroke-dasharray="' + (5 * olcek).toFixed(1) + " " + (4 * olcek).toFixed(1) + '"></circle>'
          : "") +
        (o.sehir && !altGecit
          ? '<rect x="' + (11 * olcek).toFixed(1) + '" y="' + (-26 * olcek).toFixed(1) + '" width="' + (16 * olcek).toFixed(1) + '" height="' + (16 * olcek).toFixed(1) + '" rx="' + (2.4 * olcek).toFixed(1) + '" fill="#8A6A3E" stroke="#FFFFFF" stroke-width="' + (2 * olcek).toFixed(2) + '"><title>Şehir haritası var</title></rect>'
          : "") +
        (n.etiketsiz
          ? ""
          : konum
            ? '<text x="' + (konum[0] * olcek).toFixed(1) + '" y="' + (konum[1] * olcek).toFixed(1) + '" text-anchor="' + konum[2] + '" font-size="' + fsYer + '" style="font-size:' + fsYer + "px;stroke-width:" + swYer + 'px" font-family="' + yaziTipi + '" fill="' + yaziRengi + '" stroke="' + haleRengi + '" stroke-width="' + swYer + '" paint-order="stroke">' + kac(yaziCevir(o.ad || "—")) + "</text>"
            : "<title>" + kac(o.ad || "—") + "</title>") +
        "</g>";
    };

    const cizimSvg = n.cizim && n.cizim.length
      ? '<polyline points="' + n.cizim.map(function (o) { return (o[0] * sx).toFixed(1) + "," + (o[1] * sy).toFixed(1); }).join(" ") + '" fill="none" stroke="#A33" stroke-width="' + (4.5 * olcek).toFixed(2) + '" stroke-dasharray="' + (12 * olcek).toFixed(1) + " " + (6 * olcek).toFixed(1) + '"></polyline>' +
        n.cizim.map(function (o) { return '<circle cx="' + (o[0] * sx).toFixed(1) + '" cy="' + (o[1] * sy).toFixed(1) + '" r="' + (6.5 * olcek).toFixed(1) + '" fill="#A33"></circle>'; }).join("")
      : "";

    const olcekVeri = e && e.olcek && Number(e.olcek.deger) > 0 ? e.olcek : null;
    let olcekSvg = "";
    if (olcekVeri) {
      const cubukBirim = W * 0.1 / k;
      const gosterilenDeger = Math.round((Number(olcekVeri.deger) / k) * 100) / 100;
      const etiket = String(gosterilenDeger).replace(".", ",") + " " + (olcekVeri.birim || "km");
      const ox = aktifGorunum.x + 28 / k;
      const oy = aktifGorunum.y + H / k - 26 / k;
      const kutuEn = cubukBirim + (44 + etiket.length * 13) / k;
      const fsOlcek = (19 / k).toFixed(1);
      olcekSvg = '<g class="evh-olcek" transform="translate(' + ox.toFixed(1) + "," + oy.toFixed(1) + ')">' +
        '<rect x="' + (-10 / k).toFixed(1) + '" y="' + (-26 / k).toFixed(1) + '" width="' + kutuEn.toFixed(1) + '" height="' + (38 / k).toFixed(1) + '" fill="#FFFFFF" opacity="0.82" rx="' + (6 / k).toFixed(1) + '"></rect>' +
        '<line x1="0" y1="0" x2="' + cubukBirim.toFixed(1) + '" y2="0" stroke="' + yaziRengi + '" stroke-width="' + (3.2 / k).toFixed(2) + '"></line>' +
        '<line x1="0" y1="' + (-7 / k).toFixed(1) + '" x2="0" y2="' + (7 / k).toFixed(1) + '" stroke="' + yaziRengi + '" stroke-width="' + (2.6 / k).toFixed(2) + '"></line>' +
        '<line x1="' + cubukBirim.toFixed(1) + '" y1="' + (-7 / k).toFixed(1) + '" x2="' + cubukBirim.toFixed(1) + '" y2="' + (7 / k).toFixed(1) + '" stroke="' + yaziRengi + '" stroke-width="' + (2.6 / k).toFixed(2) + '"></line>' +
        '<text x="' + (cubukBirim + 12 / k).toFixed(1) + '" y="' + (6 / k).toFixed(1) + '" font-size="' + fsOlcek + '" style="font-size:' + fsOlcek + 'px;stroke-width:0" font-family="' + yaziTipi + '" fill="' + yaziRengi + '">' + kac(etiket) + "</text></g>";
    }

    const yildizSvg = desen.yildiz
      ? '<g class="evh-yildizlar" fill="' + (desen.yazi || "#FFFFFF") + '">' +
        Array.from({ length: 64 }, function (_, f) {
          const vx = ((f * 37.3 + 11) % 100) * sx;
          const vy = ((f * 23.9 + 7) % 100) * sy;
          const vr = (1.6 + (f % 4) * 0.9) * olcek;
          return '<circle cx="' + vx.toFixed(1) + '" cy="' + vy.toFixed(1) + '" r="' + vr.toFixed(2) + '" opacity="' + (0.35 + (f % 3) * 0.2).toFixed(2) + '"></circle>';
        }).join("") + "</g>"
      : "";

    const arkaPlanSvg = gorsel && typeof EVH_GORSEL_URL !== "undefined" && EVH_GORSEL_URL[gorsel.id]
      ? '<image class="evh-arka-plan" href="' + kac(EVH_GORSEL_URL[gorsel.id]) + '" x="0" y="0" width="' + W + '" height="' + H + '" preserveAspectRatio="' + (gorsel.kaplama === "contain" ? "xMidYMid meet" : "xMidYMid slice") + '" opacity="' + (isFinite(Number(gorsel.saydamlik)) ? Math.max(0, Math.min(1, Number(gorsel.saydamlik))) : 1) + '" aria-label="' + kac(gorsel.alt || "Harita resmi") + '"></image>'
      : "";

    const gzHam = !altMi && typeof gzYolSvg === "function" ? gzYolSvg() : "";
    const gzKatman = gzHam ? '<g class="evh-gz-katman" transform="scale(' + (W / 100).toFixed(4) + "," + (H / 70).toFixed(4) + ')">' + gzHam + "</g>" : "";

    const vbMetin = aktifGorunum.x + " " + aktifGorunum.y + " " + (W / k).toFixed(2) + " " + (H / k).toFixed(2);
    const ariaEtiket = evhSeviyeAdi(seviye) + " haritası (" + W + "×" + H + ")";

    return '<svg class="evh-svg' + (n.duzenle ? " duzenle" : "") + (EVS && EVS.mod === "gez" ? " gez-modu" : "") + '"' +
      ' data-genislik="' + W + '" data-yukseklik="' + H + '" data-seviye="' + kac(seviye) + '"' +
      ' viewBox="' + vbMetin + '" role="img" aria-label="' + kac(ariaEtiket) + '" xmlns="http://www.w3.org/2000/svg">' +
      '<rect class="evh-deniz" x="0" y="0" width="' + W + '" height="' + H + '" fill="' + deniz + '"></rect>' +
      arkaPlanSvg +
      izgaraSvg +
      yildizSvg +
      yerler.map(function (o) { return poligonCiz(o, false); }).join("") +
      ekli.map(function (o) { return poligonCiz(o, true); }).join("") +
      kentAlanSvg +
      cizgilerSvg +
      sokaklarSvg +
      binalarSvg +
      yerler.filter(function (o) { return !o.sekil; }).map(function (o) { return yerCiz(o, false); }).join("") +
      ekli.filter(function (o) { return !o.sekil; }).map(function (o) { return yerCiz(o, true); }).join("") +
      yerler.filter(function (o) { return o.sekil; }).map(function (o) { return yerCiz(o, false); }).join("") +
      ekli.filter(function (o) { return o.sekil; }).map(function (o) { return yerCiz(o, true); }).join("") +
      cizimSvg +
      olcekSvg +
      gzKatman +
      "</svg>";
  };

  /* Alt harita geçidi form bloğu (yer ve bina formlarında ortak kullanılır). */
  function evhAltGecitFormHtml(oge, duzenlenir, binaMi) {
    const kok = EVS && EVS.evhKok;
    if (!kok || !oge) return "";
    const bag = evhAltGecitOku(oge.altGecit);
    const hedefHarita = bag ? evhAltBul(kok, bag.harita) : null;
    const hedefYer = hedefHarita && bag.yer
      ? (hedefHarita.yerler || []).find(function (y) { return y && y.id === bag.yer; })
      : null;
    const gitBtn = hedefHarita
      ? '<button type="button" class="dugme evh-alt-git" data-evh-alt-git="' + kac(hedefHarita.id) + '" data-evh-alt-yer="' + kac((hedefYer && hedefYer.id) || "") + '">' +
          (EVH_SEVIYE_IKON[evhHaritaSeviyesi(hedefHarita, true)] || "🗺") + " Alt haritaya in → " + kac(hedefHarita.ad || "Alt harita") +
          " (" + kac(evhSeviyeAdi(evhHaritaSeviyesi(hedefHarita, true))) + (hedefYer ? " · " + kac(hedefYer.ad) : "") + ")</button>"
      : "";
    if (!duzenlenir) return gitBtn;

    const yasak = evhYasakHedefler(kok, EVS.altHarita);
    const mevcutSecenekler = (kok.altHaritalar || []).filter(function (h) {
      return h && !yasak[h.id];
    }).map(function (h) {
      const sv = evhHaritaSeviyesi(h, true);
      return '<option value="' + kac(h.id) + '"' + (hedefHarita && hedefHarita.id === h.id ? " selected" : "") + ">" +
        kac((h.ad || "Alt harita") + " · " + evhSeviyeAdi(sv)) + "</option>";
    }).join("");

    const veriTuru = binaMi ? ' data-evh-alt-bina="' + kac(oge.id) + '"' : "";
    let html = '<div class="evh-alt-gecit-alan">' +
      '<label for="evhAltGecitH">Alt harita geçidi: bu nokta hangi iç haritaya açılsın</label>' +
      '<select class="kod-giris arac-giris" id="evhAltGecitH" data-evh-alt-gecit-h' + veriTuru + '>' +
        '<option value="">— alt harita geçidi yok —</option>' +
        mevcutSecenekler +
        '<option value="__yeni:bolge">+ Yeni Bölge haritası oluştur ve bağla</option>' +
        '<option value="__yeni:sehir">+ Yeni Şehir haritası oluştur ve bağla</option>' +
        '<option value="__yeni:mahalle">+ Yeni Mahalle haritası oluştur ve bağla</option>' +
      "</select>";

    if (hedefHarita) {
      const yerSecenekler = (hedefHarita.yerler || []).map(function (y) {
        return '<option value="' + kac(y.id) + '"' + (bag && bag.yer === y.id ? " selected" : "") + ">" + kac(y.ad || "Adsız yer") + "</option>";
      }).join("");
      html += '<label for="evhAltGecitY">Alt geçidin vardığı nokta</label>' +
        '<select class="kod-giris arac-giris" id="evhAltGecitY" data-evh-alt-gecit-y' + veriTuru + '>' +
          '<option value="">— haritanın merkezi —</option>' +
          yerSecenekler +
        "</select>";
    }
    html += gitBtn + "</div>";
    return html;
  }

  /* Seçili yer formunu hem evrenler arası geçit hem de alt harita geçidiyle üretir. */
  window.evrenSeciliFormu = function evrenSeciliFormuCoklu(e, n) {
    if (!EVS || !EVS.secili) return "";
    const bul = typeof evrenYerBul === "function" ? evrenYerBul(n, EVS.secili) : null;
    if (!bul) return "";
    const t = bul.yer;
    const gecitKuralli = typeof FAN_GECIT !== "undefined" && t.gecit && FAN_GECIT.test(t.gecit);
    const gecitBtn = gecitKuralli
      ? '<button type="button" class="dugme evh-gecit-git" data-evren-git="' + kac(t.gecit) + '">Geçitten geç → ' + kac(typeof gecitAdi === "function" ? gecitAdi(t.gecit) : t.gecit) + "</button>"
      : "";
    const altBolum = evhAltGecitFormHtml(t, bul.duzenlenir, false);
    if (!bul.duzenlenir) {
      return '<div class="kutu-y evh-bilgi"><b>' + kac(t.ad || "—") + "</b>" +
        (t.tur ? ' <span class="oyun-not">' + kac(t.tur) + "</span>" : "") +
        (typeof paragraf === "function" ? paragraf(t.not) : "<p>" + kac(t.not || "") + "</p>") +
        altBolum +
        gecitBtn +
        (t.sehir ? '<button type="button" class="dugme dugme-sade sh-ac" data-sh-evren="' + kac(t.id) + '">🏙 Klasik şehir planını aç</button>' : "") +
        "</div>";
    }
    const turler = typeof EVH_TURLER !== "undefined" ? EVH_TURLER : ["Kıta", "Bölge", "Şehir", "Mahalle", "Meydan", "Küçük Yerleşim", "Ada", "Su", "Dağ", "Orman", "Çöl", "Uzak"];
    const gecitListe = typeof gecitSecenekleri === "function" ? gecitSecenekleri(EVS.id) : [];
    return '<div class="kutu-y evh-bilgi" data-evh-form="' + kac(t.id) + '">' +
      '<label for="evhAd">Adı</label>' +
      '<input class="kod-giris arac-giris" id="evhAd" data-evh-alan="ad" value="' + kac(t.ad) + '" maxlength="80">' +
      '<label for="evhTur">Türü (listede yoksa kendin yaz)</label>' +
      '<input class="kod-giris arac-giris" id="evhTur" data-evh-alan="tur" list="evhTurler" value="' + kac(t.tur) + '" maxlength="40">' +
      '<datalist id="evhTurler">' + turler.map(function (r) { return '<option value="' + kac(r) + '">'; }).join("") + "</datalist>" +
      '<label for="evhNot">Anlatım</label>' +
      '<textarea class="kod-giris arac-giris fan-uzun" id="evhNot" data-evh-alan="not" rows="3" maxlength="2000">' + kac(t.not) + "</textarea>" +
      altBolum +
      '<label for="evhGecit">Evrenler arası geçit: başka bir evrene kapı olsun</label>' +
      '<select class="kod-giris arac-giris" id="evhGecit" data-evh-gecit><option value="">— geçit yok —</option>' +
      gecitListe.map(function (r) {
        return '<option value="' + kac(r[0]) + '"' + (t.gecit === r[0] ? " selected" : "") + ">" + kac(r[1]) + "</option>";
      }).join("") +
      "</select>" +
      gecitBtn +
      '<div class="oyun-sira">' +
        (t.sehir ? '<button type="button" class="dugme dugme-sade sh-ac" data-sh-evren="' + kac(t.id) + '">🏙 Klasik şehir planı</button>' : "") +
        '<button type="button" class="dugme dugme-sade y-sil" data-evh-sil>Bu yeri sil</button>' +
      "</div></div>";
  };

  /* Şehir / Mahalle öğesi (bina, sokak, kent alanı) bilgi ve düzenleme formu */
  function evhKentSeciliFormu(n) {
    const sec = EVS && EVS.seciliOge;
    if (!sec) return "";
    const harita = (n && (n.duzen || n.yayin)) || {};
    const duzenlenir = !!(n && n.duzen);
    const listeAdi = sec.tur === "bina" ? "binalar" : sec.tur === "sokak" ? "sokaklar" : "alanlar";
    const oge = (harita[listeAdi] || []).find(function (x) { return x && x.id === sec.id; });
    if (!oge) return "";
    const sozluk = sec.tur === "bina" ? EVH_BINA_TURLERI : sec.tur === "sokak" ? EVH_SOKAK_TURLERI : EVH_KENTALAN_TURLERI;
    const turEtiketi = Array.isArray(sozluk[oge.tur]) ? sozluk[oge.tur][0] : (sozluk[oge.tur] || oge.tur);

    if (!duzenlenir) {
      return '<div class="kutu-y evh-bilgi"><b>' + kac(oge.ad || turEtiketi) + '</b> <span class="oyun-not">' + kac(turEtiketi) + "</span>" +
        (oge.not ? (typeof paragraf === "function" ? paragraf(oge.not) : "<p>" + kac(oge.not) + "</p>") : "") +
        (sec.tur === "bina" ? evhAltGecitFormHtml(oge, false, true) : "") +
        "</div>";
    }

    const secenekHtml = Object.keys(sozluk).map(function (kod) {
      const val = sozluk[kod];
      return '<option value="' + kac(kod) + '"' + (kod === oge.tur ? " selected" : "") + ">" + kac(Array.isArray(val) ? val[0] : val) + "</option>";
    }).join("");

    return '<div class="kutu-y evh-bilgi" data-evh-kent-form="' + kac(oge.id) + '" data-evh-kent-katman="' + kac(sec.tur) + '">' +
      '<label for="evhKentAd">' + (sec.tur === "bina" ? "Bina adı" : sec.tur === "sokak" ? "Cadde / sokak adı" : "Alan adı") + "</label>" +
      '<input class="kod-giris arac-giris" id="evhKentAd" data-evh-kent-alan="ad" maxlength="80" value="' + kac(oge.ad || "") + '" placeholder="Adsız">' +
      '<label for="evhKentTur">Türü</label>' +
      '<select class="kod-giris arac-giris" id="evhKentTur" data-evh-kent-alan="tur">' + secenekHtml + "</select>" +
      (sec.tur === "bina"
        ? '<div class="evh-cift-alan">' +
            '<label>Genişlik <input class="kod-giris" type="number" min="0.4" max="30" step="0.2" data-evh-kent-alan="en" value="' + kac(oge.en) + '"></label>' +
            '<label>Derinlik <input class="kod-giris" type="number" min="0.4" max="30" step="0.2" data-evh-kent-alan="boy" value="' + kac(oge.boy) + '"></label>' +
            '<label>Açı (°) <input class="kod-giris" type="number" min="0" max="345" step="15" data-evh-kent-alan="aci" value="' + kac(oge.aci || 0) + '"></label>' +
          "</div>" +
          '<label for="evhKentNot">Anlatım</label>' +
          '<textarea class="kod-giris arac-giris" id="evhKentNot" data-evh-kent-alan="not" rows="2" maxlength="1000">' + kac(oge.not || "") + "</textarea>" +
          evhAltGecitFormHtml(oge, true, true)
        : "") +
      '<button type="button" class="dugme dugme-sade y-sil" data-evh-kent-sil>Sil</button>' +
      "</div>";
  }

  /* Üst gezinti yolu (breadcrumb), yakınlaştırma, kaydırma ve tuval boyutu çubuğu */
  function evhUstCubukHtml(e, n) {
    if (!EVS || !n) return "";
    const duzenle = !!n.duzen;
    const harita = n.duzen || n.yayin || {};
    const altMi = !!EVS.altHarita;
    const seviye = evhHaritaSeviyesi(harita, altMi);
    const boyut = evhBoyut(harita, altMi);
    const g = evhGorunumSinirla(EVS.gorunum, boyut.w, boyut.h);
    const kok = EVS.evhKok;
    const yol = evhYol(kok);
    const kokAd = (e && e.eser && e.eser.ad) || "Dünya haritası";

    let yolHtml = "";
    if (yol.length) {
      yolHtml = '<nav class="evh-yol" aria-label="Harita hiyerarşisi">' +
        '<button type="button" class="dugme dugme-sade" data-evh-ust>↑ Üst haritaya dön</button>' +
        '<ol class="evh-yol-liste">' +
          '<li><button type="button" class="evh-yol-bag" data-evh-yol-hedef="">🌍 ' + kac(kokAd) + "</button></li>" +
          yol.map(function (h, idx) {
            const sv = evhHaritaSeviyesi(h, true);
            const ikon = EVH_SEVIYE_IKON[sv] || "🗺";
            const sonMu = idx === yol.length - 1;
            return "<li" + (sonMu ? ' aria-current="page"' : "") + ">" +
              (sonMu
                ? '<span class="evh-yol-aktif">' + ikon + " " + kac(h.ad || "Alt harita") + ' <small class="oyun-not">(' + kac(evhSeviyeAdi(sv)) + ")</small></span>"
                : '<button type="button" class="evh-yol-bag" data-evh-yol-hedef="' + kac(h.id) + '">' + ikon + " " + kac(h.ad || "Alt harita") + "</button>") +
              "</li>";
          }).join("") +
        "</ol></nav>";
    }

    let altBaslikDuzen = "";
    if (duzenle && altMi) {
      const aktifAlt = evhAltBul(kok, EVS.altHarita);
      if (aktifAlt) {
        altBaslikDuzen = '<div class="evh-alt-baslik-cubuk">' +
          '<label>Harita adı <input class="kod-giris" maxlength="80" data-evh-alt-ad value="' + kac(aktifAlt.ad || "") + '"></label>' +
          '<label>Seviye <select class="kod-giris" data-evh-alt-seviye>' +
            EVH_SEVIYELER.filter(function (s) { return s[0] !== "dunya"; }).map(function (s) {
              return '<option value="' + s[0] + '"' + (s[0] === seviye ? " selected" : "") + ">" + s[1] + "</option>";
            }).join("") +
          "</select></label>" +
          (EVS.altSilOnay
            ? '<button type="button" class="dugme y-sil" data-evh-alt-sil>Onayla: alt haritalarıyla sil</button><button type="button" class="dugme dugme-sade" data-evh-alt-sil-iptal>Vazgeç</button>'
            : '<button type="button" class="dugme dugme-sade y-sil" data-evh-alt-sil>Alt haritayı sil</button>') +
          "</div>";
      }
    }

    const kaydirBtn = duzenle
      ? '<button type="button" class="dugme' + (EVS.mod === "gez" ? "" : " dugme-sade") + '" data-evh-mod="gez" aria-pressed="' + (EVS.mod === "gez") + '">✋ Kaydır</button>' +
        '<button type="button" class="dugme' + (EVS.izgaraYakala ? "" : " dugme-sade") + '" data-evh-izgara-yakala aria-pressed="' + (!!EVS.izgaraYakala) + '" title="Noktaları ve binaları ızgaraya hizala">⊞ Izgara</button>'
      : "";

    const yakinHtml = '<div class="evh-yakin" role="group" aria-label="Harita yakınlaştırma">' +
      '<button type="button" class="dugme dugme-sade" data-evh-yakin="-" aria-label="Uzaklaştır"' + (g.k <= 1 ? " disabled" : "") + ">−</button>" +
      '<output class="oyun-not evh-yakin-deger" data-evh-yakin-deger aria-live="polite">' + Math.round(g.k * 100) + "%</output>" +
      '<button type="button" class="dugme dugme-sade" data-evh-yakin="+" aria-label="Yakınlaştır"' + (g.k >= EVH_YAKIN_MAKS ? " disabled" : "") + ">+</button>" +
      '<button type="button" class="dugme dugme-sade" data-evh-yakin="0"' + (g.k <= 1 ? " disabled" : "") + ">Sığdır</button>" +
      kaydirBtn +
      "</div>";

    const boyutKod = boyut.w + "x" + boyut.h;
    const boyutHtml = duzenle
      ? '<label class="evh-boyut">Tuval <select class="kod-giris" data-evh-boyut aria-label="Harita boyutu">' +
          EVH_BOYUT_SECENEKLERI.map(function (b) {
            return '<option value="' + b[0] + '"' + (b[0] === boyutKod ? " selected" : "") + ">" + b[1] + "</option>";
          }).join("") +
        "</select></label>"
      : '<span class="oyun-not evh-boyut-etiket">' + (EVH_SEVIYE_IKON[seviye] || "🌍") + " " + kac(evhSeviyeAdi(seviye)) + " · " + boyut.w + "×" + boyut.h + "</span>";

    return yolHtml + altBaslikDuzen + '<div class="evh-arac-cubugu" data-evh-arac>' + yakinHtml + boyutHtml + "</div>";
  }

  /* Alt haritalar hızlı geçiş şeridi (evrendeki bölge, şehir ve mahalle haritalarını listeler). */
  function evhAltListeHtml() {
    const kok = EVS && EVS.evhKok;
    const liste = (kok && kok.altHaritalar) || [];
    if (!liste.length) return "";
    const aktifId = (EVS && EVS.altHarita) || "";
    return '<div class="kutu-y evh-alt-liste" data-evh-alt-liste>' +
      '<span class="oyun-etiket">İç haritalar (' + liste.length + ")</span>" +
      '<div class="evh-alt-cipler">' +
        (aktifId ? '<button type="button" class="evg-cip" data-evh-yol-hedef="">🌍 Dünya haritası</button>' : "") +
        liste.map(function (h) {
          const sv = evhHaritaSeviyesi(h, true);
          const ikon = EVH_SEVIYE_IKON[sv] || "🗺";
          return '<button type="button" class="evg-cip' + (aktifId === h.id ? " secili" : "") + '" data-evh-alt-git="' + kac(h.id) + '">' +
            ikon + " " + kac(h.ad || "Alt harita") + ' <small>(' + kac(evhSeviyeAdi(sv)) + ")</small></button>";
        }).join("") +
      "</div></div>";
  }

  /* Evren haritası tam gövde oluşturucu (dünya + bölge + şehir + mahalle araçlarıyla). */
  window.evrenHaritaGovde = function evrenHaritaGovdeCoklu(e) {
    const n = window.evrenHaritaVerisi(e);
    const e99Mu = EVS.kaynak === "e99";
    const t = e99Mu ? n.yayin : n.duzen || n.yayin || { yerler: [] };
    const duzenHarita = n.duzen || t;
    const altMi = !!EVS.altHarita;
    const seviye = evhHaritaSeviyesi(duzenHarita, altMi);

    let gorsel = !altMi
      ? (duzenHarita.gorsel || (typeof EVH_GORSEL_UZAK_META !== "undefined" && EVH_GORSEL_UZAK_META[EVS.id]))
      : duzenHarita.gorsel || null;
    if (gorsel && typeof evrenGorselGoster === "function") {
      evrenGorselGoster(gorsel, function () { if (EVS && typeof evrenSayfaCiz === "function") evrenSayfaCiz(); }, EVS.id);
    }
    if (!altMi && !gorsel && (EVS.kaynak !== "benim" || (typeof hesapKullanici !== "undefined" && hesapKullanici)) && typeof evrenGorselVarlik !== "undefined" && typeof evrenGorselVarlik.uzakGorselGoster === "function") {
      evrenGorselVarlik.uzakGorselGoster(EVS.id, function () {
        if (EVS && typeof evrenSayfaCiz === "function") evrenSayfaCiz();
      });
    }

    const svgHtml = window.evrenHaritaSvg({
      seviye: seviye,
      genislik: duzenHarita.genislik || t.genislik,
      yukseklik: duzenHarita.yukseklik || t.yukseklik,
      yerler: t.yerler || [],
      binalar: duzenHarita.binalar || t.binalar || [],
      sokaklar: duzenHarita.sokaklar || t.sokaklar || [],
      alanlar: duzenHarita.alanlar || t.alanlar || [],
      renk: duzenHarita.renk || t.renk,
      stil: duzenHarita.stil || t.stil,
      cizgiler: ((n.yayin || {}).cizgiler || []).concat((n.duzen || {}).cizgiler || []),
      olcek: (n.duzen && n.duzen.olcek) || (n.yayin || {}).olcek,
      gorsel: gorsel
    }, {
      duzenle: !!n.duzen,
      secili: EVS.secili,
      seciliCizgi: EVS.seciliCizgi,
      seciliOge: EVS.seciliOge,
      cizim: EVS.cizim,
      ekli: e99Mu && n.duzen ? n.duzen.yerler : [],
      alfabe: e && e.eser && e.eser.alfabe
    });

    const toplamOge = (t.yerler || []).length +
      (e99Mu && n.duzen ? (n.duzen.yerler || []).length : 0) +
      (duzenHarita.binalar || []).length +
      (duzenHarita.sokaklar || []).length +
      (duzenHarita.alanlar || []).length;

    let aracHtml = "";
    if (n.duzen) {
      const modBtn = function (kod, etiket) {
        return '<button type="button" class="dugme' + (EVS.mod === kod ? "" : " dugme-sade") + '" data-evh-mod="' + kod + '">' + etiket + "</button>";
      };
      const cizgiTur = EVS.cizgiTur || "nehir";
      const kentAcik = seviye === "sehir" || seviye === "mahalle" || !!EVS.kentAraclari || ["bina", "sokak", "kentalan"].indexOf(EVS.mod) !== -1;
      const binaTur = EVS.binaTur || "ev";
      const sokakTur = EVS.sokakTur || "sokak";
      const kentAlanTur = EVS.kentAlanTur || "park";

      const gorselBolumu = !altMi
        ? '<section class="kutu-y evh-gorsel" data-evh-gorsel-alan><b>Hazır harita resmi</b><p class="oyun-not">PNG, JPG veya WebP yükle. Resim zeminde kalır; yerler ve çizgiler korunur.</p><label class="dugme" for="evhGorselDosya">Resim seç</label><input id="evhGorselDosya" type="file" accept="image/png,image/jpeg,image/webp" data-evh-gorsel-input hidden><label>Alt metin<input class="kod-giris" maxlength="160" data-evh-gorsel-alt value="' + kac((duzenHarita.gorsel || {}).alt || "Harita resmi") + '"></label><label>Kaplama<select class="kod-giris" data-evh-gorsel-kaplama><option value="cover"' + ((duzenHarita.gorsel || {}).kaplama !== "contain" ? " selected" : "") + '>Cover</option><option value="contain"' + ((duzenHarita.gorsel || {}).kaplama === "contain" ? " selected" : "") + '>Contain</option></select></label><label>Saydamlık <input type="range" min="0" max="1" step="0.05" data-evh-gorsel-saydamlik value="' + (isFinite(Number((duzenHarita.gorsel || {}).saydamlik)) ? Number((duzenHarita.gorsel || {}).saydamlik) : 1) + '"></label>' + (duzenHarita.gorsel ? '<button type="button" class="dugme dugme-sade y-sil" data-evh-gorsel-sil>Resmi kaldır</button><span class="oyun-not">' + kac(duzenHarita.gorsel.alt || "Harita resmi") + "</span>" : '<span class="oyun-not">Henüz resim eklenmedi.</span>') + (typeof hesapKullanici !== "undefined" && hesapKullanici && duzenHarita.gorsel ? '<button type="button" class="dugme dugme-sade" data-evh-gorsel-hesaba>GitHub’a aktar</button>' : "") + "</section>"
        : "";

      const kentDugmeleri = kentAcik
        ? modBtn("bina", "🏠 + Bina") + modBtn("sokak", "🛣 Cadde / sokak") + modBtn("kentalan", "🌳 Kent alanı")
        : '<button type="button" class="dugme dugme-sade" data-evh-kent-ac>🏙 Şehir / mahalle araçları</button>';

      let altSeciciler = "";
      if (EVS.mod === "cizim") {
        altSeciciler = '<div class="evh-alt-secici"><button type="button" class="dugme" data-evh-bitir' + ((EVS.cizim || []).length < 3 ? " disabled" : "") + ">Alanı bitir (" + (EVS.cizim || []).length + ' nokta)</button><button type="button" class="dugme dugme-sade" data-evh-iptal>Vazgeç</button></div>';
      } else if (EVS.mod === "cizgi") {
        altSeciciler = '<div class="evh-alt-secici"><span class="evh-cizgi-tur">' +
          [["nehir", "Nehir"], ["yol", "Yol"], ["sinir", "Sınır"]].map(function (y) {
            return '<button type="button" class="evg-cip' + (cizgiTur === y[0] ? " secili" : "") + '" data-evh-cizgi-tur="' + y[0] + '">' + y[1] + "</button>";
          }).join("") +
          '</span><button type="button" class="dugme" data-evh-cizgi-bitir' + ((EVS.cizim || []).length < 2 ? " disabled" : "") + ">Çizgiyi bitir (" + (EVS.cizim || []).length + ' nokta)</button><button type="button" class="dugme dugme-sade" data-evh-iptal>Vazgeç</button></div>';
      } else if (EVS.mod === "bina") {
        altSeciciler = '<div class="evh-alt-secici sh-turler">' +
          Object.keys(EVH_BINA_TURLERI).map(function (kod) {
            const b = EVH_BINA_TURLERI[kod];
            return '<button type="button" class="evg-cip sh-tur' + (binaTur === kod ? " secili" : "") + '" data-evh-bina-tur="' + kod + '"><span class="sh-renk" style="background:' + b[1] + '"></span>' + kac(b[0]) + "</button>";
          }).join("") + "</div>";
      } else if (EVS.mod === "sokak") {
        altSeciciler = '<div class="evh-alt-secici sh-turler">' +
          Object.keys(EVH_SOKAK_TURLERI).map(function (kod) {
            return '<button type="button" class="evg-cip' + (sokakTur === kod ? " secili" : "") + '" data-evh-sokak-tur="' + kod + '">' + kac(EVH_SOKAK_TURLERI[kod]) + "</button>";
          }).join("") +
          '<button type="button" class="dugme" data-evh-sokak-bitir' + ((EVS.cizim || []).length < 2 ? " disabled" : "") + ">Sokağı bitir (" + (EVS.cizim || []).length + ' nokta)</button>' +
          '<button type="button" class="dugme dugme-sade" data-evh-iptal>Vazgeç</button></div>';
      } else if (EVS.mod === "kentalan") {
        altSeciciler = '<div class="evh-alt-secici sh-turler">' +
          Object.keys(EVH_KENTALAN_TURLERI).map(function (kod) {
            const a = EVH_KENTALAN_TURLERI[kod];
            return '<button type="button" class="evg-cip sh-tur' + (kentAlanTur === kod ? " secili" : "") + '" data-evh-kentalan-tur="' + kod + '">' +
              (a[1] !== "none" ? '<span class="sh-renk" style="background:' + a[1] + '"></span>' : "") + kac(a[0]) + "</button>";
          }).join("") +
          '<button type="button" class="dugme" data-evh-kentalan-bitir' + ((EVS.cizim || []).length < 3 ? " disabled" : "") + ">Alanı bitir (" + (EVS.cizim || []).length + ' nokta)</button>' +
          '<button type="button" class="dugme dugme-sade" data-evh-iptal>Vazgeç</button></div>';
      }

      const ipucuMetni = {
        sec: "Bir yere, binaya ya da caddeye dokun: seç ve düzenle. Basılı tutup sürükle: taşı. Alt harita geçidi olan yere çift tıkla: içeri gir.",
        gez: "Haritayı sürükleyerek kaydır; iki parmakla veya + / − düğmeleriyle yakınlaştır.",
        yer: "Haritada boş bir noktaya dokun: yeni yer eklenir (sonra altından Şehir veya Mahalle haritası açabilirsin).",
        cizim: "Kıta, ada ya da bölge sınırı için köşelere sırayla dokun (en az 3 nokta), sonra “Alanı bitir”.",
        cizgi: "Nehir, ana yol ya da sınır çizgisi için noktalara sırayla dokun (en az 2 nokta), sonra “Çizgiyi bitir”.",
        bina: "Bina türünü seç, sonra haritada yerleştirmek istediğin noktaya dokun.",
        sokak: "Caddenin ya da sokağın geçtiği köşelere sırayla dokun (en az 2 nokta), sonra “Sokağı bitir”.",
        kentalan: "Park, meydan, kanal, yapı adası ya da sur köşelerine dokun (en az 3 nokta), sonra “Alanı bitir”."
      }[EVS.mod] || "";

      const zeminEtiketi = seviye === "sehir" || seviye === "mahalle" ? "Zemin" : "Deniz";
      const varsRenk = n.duzen.renk || ((typeof EVH_DESENLER !== "undefined" && EVH_DESENLER[(n.duzen.stil || {}).desen]) || {}).deniz || EVH_ALT_RENK[seviye] || "#BFD8EC";

      const tamEkranDugme = typeof window.evrenHaritaTamEkranDugmesi === "function"
        ? String(window.evrenHaritaTamEkranDugmesi() || "")
        : "";
      aracHtml = gorselBolumu +
        '<div class="evh-arac">' +
          modBtn("sec", "Seç / taşı") +
          modBtn("yer", "+ Yer ekle") +
          modBtn("cizim", "Alan çiz") +
          modBtn("cizgi", "Nehir / yol") +
          kentDugmeleri +
          tamEkranDugme +
          '<label class="evh-renk">' + zeminEtiketi + ' <input type="color" data-evh-renk value="' + kac(varsRenk) + '"></label>' +
        "</div>" +
        altSeciciler +
        '<p class="oyun-not">' + kac(ipucuMetni) + (e99Mu ? " Kesik çizgili olanlar senin katkın: yalnızca sende görünür." : "") + "</p>";
    }

    const olcek = duzenHarita.olcek || {};
    const varsBirim = seviye === "sehir" || seviye === "mahalle" ? "m" : "km";
    const altCubuk = n.duzen
      ? '<div class="evh-alt"><label class="evh-olcek-giris">Ölçek: %10 genişlik =<input class="kod-giris" type="number" min="0" step="any" data-evh-olcek="deger" value="' + kac(olcek.deger || "") + '" placeholder="?"><input class="kod-giris" maxlength="12" data-evh-olcek="birim" value="' + kac(olcek.birim || varsBirim) + '" aria-label="Birim"></label><button type="button" class="dugme dugme-sade" data-evh-png>Haritayı PNG indir</button></div>'
      : toplamOge
        ? '<div class="evh-alt"><button type="button" class="dugme dugme-sade" data-evh-png>Haritayı PNG indir</button></div>'
        : "";

    return (!altMi && typeof evrenGezegenSeridi === "function" ? evrenGezegenSeridi(e) : "") +
      aracHtml +
      evhUstCubukHtml(e, n) +
      '<div class="evh-kutu" data-evh-kutu>' + svgHtml + "</div>" +
      altCubuk +
      (toplamOge ? "" : '<p class="oyun-not">' + (n.duzen ? "Harita boş: bir yer, cadde ya da bina ekleyerek başla." : "Bu haritada henüz işaretli bir yer yok.") + "</p>") +
      window.evrenSeciliFormu(e, n) +
      evhKentSeciliFormu(n) +
      (typeof evrenCizgiFormu === "function" ? evrenCizgiFormu(n) : "") +
      evhAltListeHtml();
  };

  /* Yalnızca SVG tuvalini ve yakınlaştırma çubuğunu odak/kaydırma bozmadan tazeler. */
  function evhSahneTazele() {
    if (!EVS) return;
    const kutu = document.querySelector("#evrenSayfa [data-evh-kutu]");
    const sayfa = typeof evrenSayfaVerisi === "function" ? evrenSayfaVerisi() : null;
    if (!kutu || !sayfa) return;
    const n = window.evrenHaritaVerisi(sayfa);
    const e99Mu = EVS.kaynak === "e99";
    const t = e99Mu ? n.yayin : n.duzen || n.yayin || { yerler: [] };
    const duzenHarita = n.duzen || t;
    const altMi = !!EVS.altHarita;
    const seviye = evhHaritaSeviyesi(duzenHarita, altMi);
    const gorsel = !altMi
      ? (duzenHarita.gorsel || (typeof EVH_GORSEL_UZAK_META !== "undefined" && EVH_GORSEL_UZAK_META[EVS.id]))
      : duzenHarita.gorsel || null;
    const bilgiKarti = kutu.querySelector(".evh-bilgi");
    kutu.innerHTML = window.evrenHaritaSvg({
      seviye: seviye,
      genislik: duzenHarita.genislik || t.genislik,
      yukseklik: duzenHarita.yukseklik || t.yukseklik,
      yerler: t.yerler || [],
      binalar: duzenHarita.binalar || t.binalar || [],
      sokaklar: duzenHarita.sokaklar || t.sokaklar || [],
      alanlar: duzenHarita.alanlar || t.alanlar || [],
      renk: duzenHarita.renk || t.renk,
      stil: duzenHarita.stil || t.stil,
      cizgiler: ((n.yayin || {}).cizgiler || []).concat((n.duzen || {}).cizgiler || []),
      olcek: (n.duzen && n.duzen.olcek) || (n.yayin || {}).olcek,
      gorsel: gorsel
    }, {
      duzenle: !!n.duzen,
      secili: EVS.secili,
      seciliCizgi: EVS.seciliCizgi,
      seciliOge: EVS.seciliOge,
      cizim: EVS.cizim,
      ekli: e99Mu && n.duzen ? n.duzen.yerler : [],
      alfabe: sayfa.eser && sayfa.eser.alfabe
    });
    if (bilgiKarti) kutu.appendChild(bilgiKarti);

    const boyut = evhBoyut(duzenHarita, altMi);
    const g = evhGorunumSinirla(EVS.gorunum, boyut.w, boyut.h);
    const cikti = document.querySelector("#evrenSayfa [data-evh-yakin-deger]");
    if (cikti) cikti.textContent = Math.round(g.k * 100) + "%";
    const eksi = document.querySelector('#evrenSayfa [data-evh-yakin="-"]');
    const arti = document.querySelector('#evrenSayfa [data-evh-yakin="+"]');
    const sigdir = document.querySelector('#evrenSayfa [data-evh-yakin="0"]');
    if (eksi) eksi.disabled = g.k <= 1;
    if (arti) arti.disabled = g.k >= EVH_YAKIN_MAKS;
    if (sigdir) sigdir.disabled = g.k <= 1;
  }

  /* Yüksek çözünürlüklü PNG dışa aktarma (aktif dünya, şehir veya mahalle haritasını tam boyutunda indirir). */
  window.haritaPngIndir = async function haritaPngIndirCoklu() {
    const t = typeof evrenSayfaVerisi === "function" ? evrenSayfaVerisi() : null;
    if (!t) return;
    const e = window.evrenHaritaVerisi(t);
    const a = e.duzen || e.yayin || { yerler: [] };
    const altMi = !!(EVS && EVS.altHarita);
    const boyut = evhBoyut(a, altMi);
    const kapsayici = document.createElement("div");
    kapsayici.innerHTML = window.evrenHaritaSvg({
      seviye: evhHaritaSeviyesi(a, altMi),
      genislik: boyut.w,
      yukseklik: boyut.h,
      yerler: (e.yayin.yerler || []).concat(e.duzen && e.duzen !== e.yayin ? e.duzen.yerler : []),
      binalar: a.binalar || [],
      sokaklar: a.sokaklar || [],
      alanlar: a.alanlar || [],
      renk: a.renk,
      stil: a.stil,
      cizgiler: ((e.yayin || {}).cizgiler || []).concat(e.duzen && e.duzen !== e.yayin ? e.duzen.cizgiler || [] : []),
      olcek: a.olcek
    }, { alfabe: t.eser && t.eser.alfabe, tamGorunum: true });
    const svg = kapsayici.querySelector("svg");
    if (!svg) return;
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("width", String(boyut.w));
    svg.setAttribute("height", String(boyut.h));
    const xml = new XMLSerializer().serializeToString(svg);
    const res = new window.Image();
    await new Promise(function (coz, red) {
      res.onload = coz;
      res.onerror = function () { red(new Error("Harita çizilemedi")); };
      res.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
    });
    const tuval = document.createElement("canvas");
    tuval.width = boyut.w;
    tuval.height = boyut.h;
    const ctx = tuval.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, tuval.width, tuval.height);
    ctx.drawImage(res, 0, 0, tuval.width, tuval.height);
    const adTaban = altMi && a.ad ? a.ad : ((t.eser && t.eser.ad) || "evren");
    const dosyaAdi = (typeof fanSlug === "function" ? fanSlug(adTaban) : "harita") + "-harita.png";
    const blob = await new Promise(function (coz) { tuval.toBlob(coz, "image/png"); });
    if (blob && typeof kartIndir === "function") kartIndir(blob, dosyaAdi);
  };

  /* Düğme tıklamaları: yakınlaştırma, seviye geçişi, şehir/mahalle çizim bitirme */
  document.addEventListener("click", function (olay) {
    if (!EVS || !olay.target || !olay.target.closest) return;
    const kokEl = olay.target.closest("#evrenSayfa");
    if (!kokEl) return;

    const modDugme = olay.target.closest("[data-evh-mod]");
    if (modDugme && modDugme.getAttribute("data-evh-mod") !== "sec") {
      EVS.seciliOge = null;
    }

    const yakinBtn = olay.target.closest("[data-evh-yakin]");
    if (yakinBtn) {
      const svg = kokEl.querySelector(".evh-svg");
      const w = svg ? Number(svg.dataset.genislik) || 2000 : 2000;
      const h = svg ? Number(svg.dataset.yukseklik) || 1000 : 1000;
      const g = evhGorunumSinirla(EVS.gorunum, w, h);
      const yon = yakinBtn.getAttribute("data-evh-yakin");
      if (yon === "0") {
        EVS.gorunum = null;
      } else {
        const yeniK = Math.max(1, Math.min(EVH_YAKIN_MAKS, yon === "+" ? g.k * 1.6 : g.k / 1.6));
        const mx = g.x + w / (2 * g.k);
        const my = g.y + h / (2 * g.k);
        const yeni = evhGorunumSinirla({ k: yeniK, x: mx - w / (2 * yeniK), y: my - h / (2 * yeniK) }, w, h);
        EVS.gorunum = yeni.k <= 1.001 ? null : yeni;
      }
      evhSahneTazele();
      return;
    }

    if (olay.target.closest("[data-evh-ust]")) { evhUstunGit(); return; }
    const yolBtn = olay.target.closest("[data-evh-yol-hedef]");
    if (yolBtn) { evhUstunGit(yolBtn.getAttribute("data-evh-yol-hedef")); return; }
    const altGitBtn = olay.target.closest("[data-evh-alt-git]");
    if (altGitBtn) {
      evhAltGir(altGitBtn.getAttribute("data-evh-alt-git"), altGitBtn.getAttribute("data-evh-alt-yer") || "");
      return;
    }
    if (olay.target.closest("[data-evh-alt-sil-iptal]")) {
      EVS.altSilOnay = false;
      evrenSayfaCiz();
      return;
    }
    if (olay.target.closest("[data-evh-alt-sil]")) {
      if (EVS.altSilOnay) evhAltSil();
      else { EVS.altSilOnay = true; evrenSayfaCiz(); }
      return;
    }
    if (olay.target.closest("[data-evh-izgara-yakala]")) {
      EVS.izgaraYakala = !EVS.izgaraYakala;
      evrenSayfaCiz();
      return;
    }
    if (olay.target.closest("[data-evh-kent-ac]")) {
      EVS.kentAraclari = true;
      evrenSayfaCiz();
      return;
    }
    const binaTurBtn = olay.target.closest("[data-evh-bina-tur]");
    if (binaTurBtn) { EVS.binaTur = binaTurBtn.getAttribute("data-evh-bina-tur"); evrenSayfaCiz(); return; }
    const sokakTurBtn = olay.target.closest("[data-evh-sokak-tur]");
    if (sokakTurBtn) { EVS.sokakTur = sokakTurBtn.getAttribute("data-evh-sokak-tur"); evrenSayfaCiz(); return; }
    const kentalanTurBtn = olay.target.closest("[data-evh-kentalan-tur]");
    if (kentalanTurBtn) { EVS.kentAlanTur = kentalanTurBtn.getAttribute("data-evh-kentalan-tur"); evrenSayfaCiz(); return; }

    if (olay.target.closest("[data-evh-sokak-bitir]")) {
      if ((EVS.cizim || []).length < 2) return;
      const id = yeniKimlik("s");
      const noktalar = EVS.cizim.slice();
      const tur = EVS.sokakTur || "sokak";
      window.evrenHaritaDegistir(function (h) {
        if (!Array.isArray(h.sokaklar)) h.sokaklar = [];
        h.sokaklar.push({ id: id, ad: "", tur: tur, noktalar: noktalar });
      });
      EVS.mod = "sec";
      EVS.cizim = [];
      EVS.secili = null;
      EVS.seciliCizgi = null;
      EVS.seciliOge = { tur: "sokak", id: id };
      evrenSayfaCiz();
      const adGiris = document.querySelector("#evhKentAd");
      if (adGiris) adGiris.focus({ preventScroll: true });
      return;
    }

    if (olay.target.closest("[data-evh-kentalan-bitir]")) {
      if ((EVS.cizim || []).length < 3) return;
      const id = yeniKimlik("ka");
      const sekil = EVS.cizim.slice();
      const tur = EVS.kentAlanTur || "park";
      window.evrenHaritaDegistir(function (h) {
        if (!Array.isArray(h.alanlar)) h.alanlar = [];
        h.alanlar.push({ id: id, ad: "", tur: tur, sekil: sekil, not: "" });
      });
      EVS.mod = "sec";
      EVS.cizim = [];
      EVS.secili = null;
      EVS.seciliCizgi = null;
      EVS.seciliOge = { tur: "alan", id: id };
      evrenSayfaCiz();
      const adGiris = document.querySelector("#evhKentAd");
      if (adGiris) adGiris.focus({ preventScroll: true });
      return;
    }

    if (olay.target.closest("[data-evh-kent-sil]")) {
      const sec = EVS.seciliOge;
      if (!sec) return;
      const listeAdi = sec.tur === "bina" ? "binalar" : sec.tur === "sokak" ? "sokaklar" : "alanlar";
      window.evrenHaritaDegistir(function (h) {
        h[listeAdi] = (h[listeAdi] || []).filter(function (x) { return x && x.id !== sec.id; });
        if (!h[listeAdi].length) delete h[listeAdi];
      });
      EVS.seciliOge = null;
      evrenSayfaCiz();
    }
  });

  /* Form değişiklikleri: tuval boyutu, alt harita geçidi, alt harita adı/seviyesi, kent öğesi alanları */
  document.addEventListener("change", function (olay) {
    const el = olay.target;
    if (!EVS || !el || !el.closest || !el.closest("#evrenSayfa")) return;

    if (el.hasAttribute("data-evh-boyut")) {
      const secenek = EVH_BOYUT_SECENEKLERI.find(function (b) { return b[0] === el.value; });
      if (!secenek) return;
      window.evrenHaritaDegistir(function (h) {
        h.genislik = secenek[2];
        h.yukseklik = secenek[3];
      });
      EVS.gorunum = null;
      evrenSayfaCiz();
      return;
    }

    if (el.hasAttribute("data-evh-alt-seviye")) {
      const yeniSeviye = el.value;
      if (!EVH_SEVIYELER.some(function (s) { return s[0] === yeniSeviye; })) return;
      window.evrenHaritaDegistir(function (h) { h.seviye = yeniSeviye; });
      evrenSayfaCiz();
      return;
    }

    if (el.hasAttribute("data-evh-alt-gecit-h")) {
      const binaId = el.getAttribute("data-evh-alt-bina");
      const hedefId = binaId || EVS.secili;
      if (!hedefId) return;
      const deger = el.value;
      if (deger.indexOf("__yeni:") === 0) {
        evhAltYarat(hedefId, deger.split(":")[1], !!binaId);
        return;
      }
      window.evrenHaritaDegistir(function (h) {
        const liste = binaId ? (h.binalar || []) : (h.yerler || []);
        const oge = liste.find(function (x) { return x && x.id === hedefId; });
        if (!oge) return;
        if (deger) {
          const mevcut = evhAltGecitOku(oge.altGecit);
          oge.altGecit = { harita: deger, yer: mevcut && mevcut.harita === deger ? mevcut.yer : "" };
        } else {
          delete oge.altGecit;
        }
      });
      evrenSayfaCiz();
      return;
    }

    if (el.hasAttribute("data-evh-alt-gecit-y")) {
      const binaId = el.getAttribute("data-evh-alt-bina");
      const hedefId = binaId || EVS.secili;
      if (!hedefId) return;
      const yerDeger = String(el.value || "").replace(/[^\w-]/g, "").slice(0, 40);
      window.evrenHaritaDegistir(function (h) {
        const liste = binaId ? (h.binalar || []) : (h.yerler || []);
        const oge = liste.find(function (x) { return x && x.id === hedefId; });
        const mevcut = oge ? evhAltGecitOku(oge.altGecit) : null;
        if (oge && mevcut) oge.altGecit = { harita: mevcut.harita, yer: yerDeger };
      });
      evrenSayfaCiz();
    }
  });

  document.addEventListener("input", function (olay) {
    const el = olay.target;
    if (!EVS || !el || !el.closest || !el.closest("#evrenSayfa")) return;

    if (el.hasAttribute("data-evh-alt-ad")) {
      const yeniAd = String(el.value || "").slice(0, 80);
      window.evrenHaritaDegistir(function (h) { h.ad = yeniAd; });
      const aktifEtiket = document.querySelector("#evrenSayfa .evh-yol-aktif");
      if (aktifEtiket && EVS.evhKok && EVS.altHarita) {
        const alt = evhAltBul(EVS.evhKok, EVS.altHarita);
        const sv = evhHaritaSeviyesi(alt, true);
        aktifEtiket.innerHTML = (EVH_SEVIYE_IKON[sv] || "🗺") + " " + kac(yeniAd || "Alt harita") + ' <small class="oyun-not">(' + kac(evhSeviyeAdi(sv)) + ")</small>";
      }
      return;
    }

    if (el.hasAttribute("data-evh-kent-alan")) {
      const form = el.closest("[data-evh-kent-form]");
      if (!form) return;
      const id = form.getAttribute("data-evh-kent-form");
      const katman = form.getAttribute("data-evh-kent-katman");
      const alan = el.getAttribute("data-evh-kent-alan");
      const listeAdi = katman === "bina" ? "binalar" : katman === "sokak" ? "sokaklar" : "alanlar";
      window.evrenHaritaDegistir(function (h) {
        const oge = (h[listeAdi] || []).find(function (x) { return x && x.id === id; });
        if (!oge) return;
        if (alan === "en" || alan === "boy") {
          const v = Number(el.value);
          if (isFinite(v) && v >= 0.4 && v <= 30) oge[alan] = Math.round(v * 100) / 100;
        } else if (alan === "aci") {
          const a = Number(el.value);
          if (isFinite(a)) oge.aci = ((Math.round(a) % 360) + 360) % 360;
        } else if (alan === "tur") {
          oge.tur = String(el.value || "");
        } else {
          oge[alan] = String(el.value || "").slice(0, alan === "not" ? 1000 : 80);
        }
      });
      evhSahneTazele();
    }
  });

  /* Çift tıklamayla alt haritaya doğrudan iniş */
  document.addEventListener("dblclick", function (olay) {
    if (!EVS || !olay.target || !olay.target.closest) return;
    const svg = olay.target.closest("#evrenSayfa .evh-svg");
    if (!svg) return;
    if ( ["cizim", "cizgi", "sokak", "kentalan"].indexOf(EVS.mod) !== -1) return;
    const yerEl = olay.target.closest("[data-evh-yer]");
    const binaEl = olay.target.closest("[data-evh-bina]");
    const sayfa = typeof evrenSayfaVerisi === "function" ? evrenSayfaVerisi() : null;
    if (!sayfa) return;
    const n = window.evrenHaritaVerisi(sayfa);
    const harita = n.duzen || n.yayin || {};
    let bag = null;
    if (yerEl) {
      const bul = typeof evrenYerBul === "function" ? evrenYerBul(n, yerEl.getAttribute("data-evh-yer")) : null;
      bag = bul && evhAltGecitOku(bul.yer.altGecit);
    } else if (binaEl) {
      const b = (harita.binalar || []).find(function (x) { return x && x.id === binaEl.getAttribute("data-evh-bina"); });
      bag = b && evhAltGecitOku(b.altGecit);
    }
    if (bag && evhAltBul(EVS.evhKok, bag.harita)) {
      olay.preventDefault();
      evhAltGir(bag.harita, bag.yer);
    }
  });

  /* Birleşik işaretçi motoru (capture aşaması): 2000×1000 sürükleme, kaydırma, kıstırma ve tekerlek yakınlaştırma */
  (function () {
    const isaretciler = new Map();
    let kaydirDurum = null;
    let ogeSurukle = null;
    let kaydirildi = false;
    let tekerZaman = 0;

    function boyutAl(svg) {
      return {
        w: Number(svg.dataset.genislik) || 2000,
        h: Number(svg.dataset.yukseklik) || 1000,
        seviye: svg.dataset.seviye || "dunya"
      };
    }

    function kaydirBaslat(svg) {
      const b = boyutAl(svg);
      const g = evhGorunumSinirla(EVS.gorunum, b.w, b.h);
      const kutu = svg.getBoundingClientRect();
      const noktalar = Array.from(isaretciler.values());
      const mx = noktalar.reduce(function (t, p) { return t + p.x; }, 0) / noktalar.length;
      const my = noktalar.reduce(function (t, p) { return t + p.y; }, 0) / noktalar.length;
      const fx = kutu.width > 0 ? (mx - kutu.left) / kutu.width : 0.5;
      const fy = kutu.height > 0 ? (my - kutu.top) / kutu.height : 0.5;
      kaydirDurum = {
        svg: svg,
        w: b.w,
        h: b.h,
        kutu: kutu,
        k0: g.k,
        ax: g.x + fx * (b.w / g.k),
        ay: g.y + fy * (b.h / g.k),
        d0: noktalar.length > 1 ? Math.max(1, Math.hypot(noktalar[0].x - noktalar[1].x, noktalar[0].y - noktalar[1].y)) : 0,
        kDegisti: false,
        bosTiklamaTemizle: false
      };
    }

    function gorunumUygula(svg, k, ax, ay, fx, fy, w, h) {
      const g = evhGorunumSinirla({ k: k, x: ax - fx * (w / k), y: ay - fy * (h / k) }, w, h);
      EVS.gorunum = g.k <= 1.001 ? null : g;
      svg.setAttribute("viewBox", g.x + " " + g.y + " " + (w / g.k).toFixed(2) + " " + (h / g.k).toFixed(2));
      const cikti = document.querySelector("#evrenSayfa [data-evh-yakin-deger]");
      if (cikti) cikti.textContent = Math.round(g.k * 100) + "%";
    }

    document.addEventListener("pointerdown", function (e) {
      if (!EVS || !e.target || !e.target.closest) return;
      const svg = e.target.closest("#evrenSayfa .evh-svg");
      if (!svg) return;
      if (e.pointerType === "mouse" && e.button !== 0 && e.button !== 1) return;

      const duzenle = svg.classList.contains("duzenle");
      if (duzenle && EVS.mod === "yol") return; // 57-sehir-yol.js yolculuk adım seçicisine bırak

      if (duzenle) e.stopImmediatePropagation();

      const ortaTus = e.pointerType === "mouse" && e.button === 1;
      const b = boyutAl(svg);

      /* Ziyaretçi görünümü, Kaydır modu, orta fare tuşu veya ikinci parmak: doğrudan harita kaydırma / kıstırma */
      if (!duzenle || EVS.mod === "gez" || ortaTus || isaretciler.size >= 1) {
        if (ogeSurukle) ogeSurukle = null;
        kaydirildi = false;
        isaretciler.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
        kaydirBaslat(svg);
        if (ortaTus) e.preventDefault();
        return;
      }

      const nokta = evhIzgaraYakalaNokta(window.evrenNokta(svg, e), b.seviye);

      if (EVS.mod === "cizim" || EVS.mod === "cizgi" || EVS.mod === "sokak" || EVS.mod === "kentalan") {
        EVS.cizim.push(nokta);
        evrenSayfaCiz();
        return;
      }

      if (EVS.mod === "bina") {
        const id = yeniKimlik("b");
        const tur = EVS.binaTur || "ev";
        const mahalleMi = b.seviye === "mahalle";
        const en = tur === "ev" ? (mahalleMi ? 3.4 : 1.7) : (mahalleMi ? 5.0 : 2.5);
        const boy = tur === "ev" ? (mahalleMi ? 2.8 : 1.4) : (mahalleMi ? 3.8 : 2.0);
        window.evrenHaritaDegistir(function (h) {
          if (!Array.isArray(h.binalar)) h.binalar = [];
          h.binalar.push({ id: id, ad: "", tur: tur, x: nokta[0], y: nokta[1], en: en, boy: boy, aci: 0, not: "" });
        });
        EVS.secili = null;
        EVS.seciliCizgi = null;
        EVS.seciliOge = { tur: "bina", id: id };
        evrenSayfaCiz();
        const adEl = document.querySelector("#evhKentAd");
        if (adEl) adEl.focus({ preventScroll: true });
        return;
      }

      let yerEl = e.target.closest("[data-evh-yer]");
      if (yerEl && EVS.mod === "yer" && yerEl.tagName.toLowerCase() === "polygon") yerEl = null;
      const binaEl = e.target.closest("[data-evh-bina]");
      const sokakEl = e.target.closest("[data-evh-sokak]");
      const kentalanEl = e.target.closest("[data-evh-kentalan]");
      const cizgiEl = e.target.closest("[data-evh-cizgi]");

      if (EVS.mod === "yer" && !yerEl) {
        const id = yeniKimlik("y");
        const varsTur = b.seviye === "sehir" ? "Mahalle" : b.seviye === "mahalle" ? "Meydan" : "Şehir";
        window.evrenHaritaDegistir(function (h) {
          h.yerler.push({ id: id, ad: "Yeni yer", tur: varsTur, not: "", x: nokta[0], y: nokta[1] });
        });
        EVS.secili = id;
        EVS.seciliCizgi = null;
        EVS.seciliOge = null;
        EVS.mod = "sec";
        evrenSayfaCiz();
        const adEl = document.querySelector("#evhAd");
        if (adEl) { adEl.focus({ preventScroll: true }); adEl.select(); }
        return;
      }

      /* Seç / taşı modu */
      if (binaEl) {
        const binaId = binaEl.getAttribute("data-evh-bina");
        const sayfa = evrenSayfaVerisi();
        const veri = window.evrenHaritaVerisi(sayfa);
        const duzen = veri.duzen;
        const bina = duzen && (duzen.binalar || []).find(function (x) { return x && x.id === binaId; });
        EVS.secili = null;
        EVS.seciliCizgi = null;
        EVS.seciliOge = { tur: "bina", id: binaId };
        if (bina) {
          ogeSurukle = { katman: "bina", id: binaId, svg: svg, w: b.w, h: b.h, seviye: b.seviye, aci: bina.aci || 0, bas: window.evrenNokta(svg, e), nokta: [bina.x, bina.y], oynadi: false };
          try { svg.setPointerCapture(e.pointerId); } catch (err) {}
          e.preventDefault();
          return;
        }
        evrenSayfaCiz();
        return;
      }

      if (yerEl && yerEl.tagName.toLowerCase() !== "polygon") {
        const yerId = yerEl.getAttribute("data-evh-yer");
        const sayfa = evrenSayfaVerisi();
        const veri = window.evrenHaritaVerisi(sayfa);
        const bul = typeof evrenYerBul === "function" ? evrenYerBul(veri, yerId) : null;
        EVS.secili = yerId;
        EVS.seciliCizgi = null;
        EVS.seciliOge = null;
        if (bul && bul.duzenlenir && !bul.yer.sekil) {
          ogeSurukle = { katman: "yer", id: yerId, svg: svg, w: b.w, h: b.h, seviye: b.seviye, bas: window.evrenNokta(svg, e), nokta: [bul.yer.x, bul.yer.y], oynadi: false };
          try { svg.setPointerCapture(e.pointerId); } catch (err) {}
          e.preventDefault();
          return;
        }
        evrenSayfaCiz();
        return;
      }

      if (sokakEl) {
        EVS.secili = null;
        EVS.seciliCizgi = null;
        EVS.seciliOge = { tur: "sokak", id: sokakEl.getAttribute("data-evh-sokak") };
        evrenSayfaCiz();
        return;
      }

      if (kentalanEl) {
        EVS.secili = null;
        EVS.seciliCizgi = null;
        EVS.seciliOge = { tur: "alan", id: kentalanEl.getAttribute("data-evh-kentalan") };
        evrenSayfaCiz();
        return;
      }

      if (cizgiEl) {
        EVS.secili = null;
        EVS.seciliOge = null;
        EVS.seciliCizgi = cizgiEl.getAttribute("data-evh-cizgi");
        evrenSayfaCiz();
        return;
      }

      if (yerEl) {
        EVS.secili = yerEl.getAttribute("data-evh-yer");
        EVS.seciliCizgi = null;
        EVS.seciliOge = null;
        evrenSayfaCiz();
        return;
      }

      /* Yakınlaştırılmışken boş zeminde sürükleme haritayı kaydırır; sabit tıklama seçimi temizler. */
      if (EVS.gorunum && EVS.gorunum.k > 1.01) {
        kaydirildi = false;
        isaretciler.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
        kaydirBaslat(svg);
        kaydirDurum.bosTiklamaTemizle = true;
        return;
      }

      EVS.secili = null;
      EVS.seciliCizgi = null;
      EVS.seciliOge = null;
      evrenSayfaCiz();
    }, true);

    document.addEventListener("pointermove", function (e) {
      if (ogeSurukle) {
        const simdi = window.evrenNokta(ogeSurukle.svg, e);
        const dx = simdi[0] - ogeSurukle.bas[0];
        const dy = simdi[1] - ogeSurukle.bas[1];
        if (!ogeSurukle.oynadi && Math.hypot(dx, dy) < 0.25) return;
        ogeSurukle.oynadi = true;
        const ham = [
          Math.max(0, Math.min(100, ogeSurukle.nokta[0] + dx)),
          Math.max(0, Math.min(100, ogeSurukle.nokta[1] + dy))
        ];
        const yakalanan = evhIzgaraYakalaNokta(ham, ogeSurukle.seviye);
        ogeSurukle.son = yakalanan;
        const px = (yakalanan[0] * ogeSurukle.w / 100).toFixed(1);
        const py = (yakalanan[1] * ogeSurukle.h / 100).toFixed(1);
        const secici = ogeSurukle.katman === "bina"
          ? 'g[data-evh-bina="' + CSS.escape(ogeSurukle.id) + '"]'
          : 'g[data-evh-yer="' + CSS.escape(ogeSurukle.id) + '"]';
        const gEl = ogeSurukle.svg.querySelector(secici);
        if (gEl) {
          const donus = "translate(" + px + "," + py + ")" + (ogeSurukle.aci ? " rotate(" + ogeSurukle.aci + ")" : "");
          gEl.setAttribute("transform", donus);
        }
        return;
      }

      const p = isaretciler.get(e.pointerId);
      if (!p || !kaydirDurum || !EVS) return;
      p.x = e.clientX;
      p.y = e.clientY;
      if (Math.hypot(p.x - p.x0, p.y - p.y0) > 5) kaydirildi = true;
      if (!kaydirildi && isaretciler.size < 2) return;
      isaretciler.forEach(function (_, id) {
        try { kaydirDurum.svg.setPointerCapture(id); } catch (err) {}
      });

      const noktalar = Array.from(isaretciler.values());
      const mx = noktalar.reduce(function (t, q) { return t + q.x; }, 0) / noktalar.length;
      const my = noktalar.reduce(function (t, q) { return t + q.y; }, 0) / noktalar.length;
      const fx = kaydirDurum.kutu.width > 0 ? (mx - kaydirDurum.kutu.left) / kaydirDurum.kutu.width : 0.5;
      const fy = kaydirDurum.kutu.height > 0 ? (my - kaydirDurum.kutu.top) / kaydirDurum.kutu.height : 0.5;
      let k = kaydirDurum.k0;
      if (noktalar.length > 1 && kaydirDurum.d0 > 0) {
        const d = Math.hypot(noktalar[0].x - noktalar[1].x, noktalar[0].y - noktalar[1].y);
        k = Math.max(1, Math.min(EVH_YAKIN_MAKS, kaydirDurum.k0 * (d / kaydirDurum.d0)));
        if (Math.abs(k - kaydirDurum.k0) > 0.01) kaydirDurum.kDegisti = true;
      }
      gorunumUygula(kaydirDurum.svg, k, kaydirDurum.ax, kaydirDurum.ay, fx, fy, kaydirDurum.w, kaydirDurum.h);
      e.preventDefault();
    }, { passive: false });

    function isaretciBirak(e) {
      if (ogeSurukle) {
        const s = ogeSurukle;
        ogeSurukle = null;
        if (s.oynadi && s.son) {
          window.evrenHaritaDegistir(function (h) {
            const liste = s.katman === "bina" ? (h.binalar || []) : (h.yerler || []);
            const oge = liste.find(function (x) { return x && x.id === s.id; });
            if (oge) { oge.x = s.son[0]; oge.y = s.son[1]; }
          });
        }
        if (EVS) evrenSayfaCiz();
        return;
      }

      if (!isaretciler.has(e.pointerId)) return;
      isaretciler.delete(e.pointerId);
      if (isaretciler.size === 0 && kaydirDurum) {
        const d = kaydirDurum;
        kaydirDurum = null;
        if (!kaydirildi && d.bosTiklamaTemizle && EVS) {
          EVS.secili = null;
          EVS.seciliCizgi = null;
          EVS.seciliOge = null;
          evrenSayfaCiz();
          return;
        }
        if (d.kDegisti && EVS) evhSahneTazele();
      } else if (isaretciler.size >= 1 && kaydirDurum) {
        const svg = kaydirDurum.svg;
        const kDegisti = kaydirDurum.kDegisti;
        kaydirBaslat(svg);
        kaydirDurum.kDegisti = kDegisti;
      }
    }

    document.addEventListener("pointerup", isaretciBirak, true);
    document.addEventListener("pointercancel", isaretciBirak, true);

    /* Ziyaretçi görünümünde kaydırma sonrası yanlış seçim tıklamasını engeller; bina/sokak/alan seçimi sağlar. */
    document.addEventListener("click", function (e) {
      if (!EVS || !e.target || !e.target.closest) return;
      const kapatBtn = e.target.closest("#evrenSayfa [data-evh-bilgi-kapat]");
      if (kapatBtn) {
        e.preventDefault();
        e.stopPropagation();
        EVS.secili = null;
        EVS.seciliOge = null;
        const aktifSvg = document.querySelector("#evrenSayfa .evh-svg");
        if (aktifSvg) aktifSvg.querySelectorAll(".secili").forEach(function (el) { el.classList.remove("secili"); });
        const kart = document.querySelector("#evrenSayfa .evh-kutu .evh-bilgi");
        if (kart) kart.remove();
        return;
      }
      const svg = e.target.closest("#evrenSayfa .evh-svg");
      if (!svg) return;
      if (kaydirildi) {
        kaydirildi = false;
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      if (!svg.classList.contains("duzenle")) {
        const yerEl = e.target.closest("[data-evh-yer]");
        const binaEl = e.target.closest("[data-evh-bina]");
        const sokakEl = e.target.closest("[data-evh-sokak]");
        const kentalanEl = e.target.closest("[data-evh-kentalan]");
        if (yerEl || binaEl || sokakEl || kentalanEl) {
          e.stopPropagation();
          if (yerEl) {
            const id = yerEl.getAttribute("data-evh-yer");
            EVS.secili = EVS.secili === id ? null : id;
            EVS.seciliOge = null;
          } else {
            const yeni = binaEl
              ? { tur: "bina", id: binaEl.getAttribute("data-evh-bina") }
              : sokakEl
                ? { tur: "sokak", id: sokakEl.getAttribute("data-evh-sokak") }
                : { tur: "alan", id: kentalanEl.getAttribute("data-evh-kentalan") };
            const ayni = EVS.seciliOge && EVS.seciliOge.tur === yeni.tur && EVS.seciliOge.id === yeni.id;
            EVS.secili = null;
            EVS.seciliOge = ayni ? null : yeni;
          }
          svg.querySelectorAll(".secili").forEach(function (el) { el.classList.remove("secili"); });
          if (EVS.secili) {
            svg.querySelectorAll('[data-evh-yer="' + CSS.escape(EVS.secili) + '"]').forEach(function (el) { el.classList.add("secili"); });
          } else if (EVS.seciliOge) {
            const attr = EVS.seciliOge.tur === "bina" ? "data-evh-bina" : (EVS.seciliOge.tur === "sokak" ? "data-evh-sokak" : "data-evh-kentalan");
            svg.querySelectorAll("[" + attr + '="' + CSS.escape(EVS.seciliOge.id) + '"]').forEach(function (el) { el.classList.add("secili"); });
          }
          const kutu = svg.closest(".evh-kutu");
          const sayfa = typeof evrenSayfaVerisi === "function" ? evrenSayfaVerisi() : null;
          if (kutu && sayfa && typeof window.evrenHaritaVerisi === "function") {
            const n = window.evrenHaritaVerisi(sayfa);
            const html = EVS.secili
              ? (typeof window.evrenSeciliFormu === "function" ? window.evrenSeciliFormu(sayfa, n) : "")
              : (EVS.seciliOge ? evhKentSeciliFormu(n) : "");
            const mevcut = kutu.querySelector(".evh-bilgi");
            if (!html) {
              if (mevcut) mevcut.remove();
            } else {
              const sarmal = document.createElement("div");
              sarmal.innerHTML = html;
              const yeniKart = sarmal.firstElementChild;
              if (yeniKart) {
                yeniKart.classList.add("evh-bilgi--cekmece");
                const kapat = document.createElement("button");
                kapat.type = "button";
                kapat.className = "evh-bilgi-kapat";
                kapat.setAttribute("data-evh-bilgi-kapat", "");
                kapat.setAttribute("aria-label", "Bilgi kartını kapat");
                kapat.textContent = "✕";
                yeniKart.insertBefore(kapat, yeniKart.firstChild);
                if (mevcut) mevcut.replaceWith(yeniKart);
                else kutu.appendChild(yeniKart);
              }
            }
          } else {
            evrenSayfaCiz();
          }
        }
      }
    }, true);

    document.addEventListener("wheel", function (e) {
      if (!EVS || !e.target || !e.target.closest) return;
      const svg = e.target.closest("#evrenSayfa .evh-svg");
      if (!svg) return;
      const zatenYakin = !!(EVS.gorunum && EVS.gorunum.k > 1.01);
      if (!(e.ctrlKey || e.metaKey || zatenYakin)) return;
      e.preventDefault();
      const b = boyutAl(svg);
      const g = evhGorunumSinirla(EVS.gorunum, b.w, b.h);
      const kutu = svg.getBoundingClientRect();
      const fx = kutu.width > 0 ? (e.clientX - kutu.left) / kutu.width : 0.5;
      const fy = kutu.height > 0 ? (e.clientY - kutu.top) / kutu.height : 0.5;
      const carpan = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 320 : 1;
      const k = Math.max(1, Math.min(EVH_YAKIN_MAKS, g.k * Math.exp(-e.deltaY * carpan * 0.0022)));
      gorunumUygula(svg, k, g.x + fx * (b.w / g.k), g.y + fy * (b.h / g.k), fx, fy, b.w, b.h);
      clearTimeout(tekerZaman);
      tekerZaman = setTimeout(function () {
        if (EVS) evhSahneTazele();
      }, 130);
    }, { passive: false });
  })();

  /*
   * Tam ekran kanon haritası (#haritaTam / 09-medya-harita.js) için Alt Harita Geçidi desteği:
   * Kanon evrenlerde oluşturulan altHaritalar ve altGecit alanları /harita/ tam ekran görünümünde de çalışır.
   */
  (function kanonTamEkranAltHaritaBagla() {
    if (typeof window.aktifHarita !== "function" || typeof HT === "undefined") return;
    const kokAktifHarita = window.aktifHarita;
    const kokHaritaBilgiCiz = window.haritaBilgiCiz;
    const kokHaritaTamKapat = window.haritaTamKapat;
    const kokHaritaEvrenDegistir = window.haritaEvrenDegistir;

    function tamKokHarita() {
      return kokAktifHarita();
    }

    function htAltYolGuncelle() {
      if (!HT || !HT.kutu) return;
      let serit = HT.kutu.querySelector("#htAltYol");
      const kok = tamKokHarita();
      const yol = HT.acik && HT.altHaritaId && kok ? evhYol(kok, HT.altHaritaId) : [];
      if (!yol.length) {
        if (serit) serit.hidden = true;
        return;
      }
      if (!serit) {
        serit = document.createElement("div");
        serit.id = "htAltYol";
        serit.className = "ht-alt-yol";
        HT.kutu.appendChild(serit);
      }
      serit.hidden = false;
      serit.innerHTML =
        '<button type="button" class="dugme dugme-sade y-kucuk" data-ht-alt-ust>↑ Üst harita</button>' +
        '<span class="ht-alt-yol-metin">🌍 ' + kac((kok && kok.ad) || "Dünya") + " / " +
        yol.map(function (h) {
          const sv = evhHaritaSeviyesi(h, true);
          return (EVH_SEVIYE_IKON[sv] || "🗺") + " " + kac(h.ad || "Alt harita");
        }).join(" / ") + "</span>";
    }

    function htAltGecis(altId, yerId) {
      const kok = tamKokHarita();
      if (!kok) return;
      if (!altId) {
        const mevcut = HT.altHaritaId ? evhAltBul(kok, HT.altHaritaId) : null;
        const ustId = (mevcut && mevcut.ust && mevcut.ust.harita) || "";
        const ustYer = (mevcut && mevcut.ust && mevcut.ust.yer) || null;
        HT.altHaritaId = ustId && evhAltBul(kok, ustId) ? ustId : null;
        if (typeof haritaSecili !== "undefined") haritaSecili = null;
        if (typeof haritaTamHaritaYukle === "function") haritaTamHaritaYukle();
        if (ustYer && typeof haritaYereGit === "function") haritaYereGit(ustYer, true);
        htAltYolGuncelle();
        return;
      }
      const alt = evhAltBul(kok, altId);
      if (!alt) return;
      if (!Array.isArray(alt.yerler)) alt.yerler = [];
      if (!alt.evren) alt.evren = { tur: alt.seviye || "sehir", donen: false };
      HT.altHaritaId = alt.id;
      if (typeof haritaSecili !== "undefined") haritaSecili = null;
      if (typeof haritaTamHaritaYukle === "function") haritaTamHaritaYukle();
      if (yerId && typeof haritaYereGit === "function") haritaYereGit(yerId, true);
      htAltYolGuncelle();
    }

    window.aktifHarita = function aktifHaritaCoklu() {
      const kok = tamKokHarita();
      if (!kok || !HT || !HT.acik || !HT.altHaritaId) return kok;
      const alt = evhAltBul(kok, HT.altHaritaId);
      if (!alt) {
        HT.altHaritaId = null;
        return kok;
      }
      if (!Array.isArray(alt.yerler)) alt.yerler = [];
      if (!alt.evren) alt.evren = { tur: alt.seviye || "sehir", donen: false };
      return alt;
    };

    if (typeof kokHaritaBilgiCiz === "function") {
      window.haritaBilgiCiz = function haritaBilgiCizCoklu() {
        kokHaritaBilgiCiz();
        htAltYolGuncelle();
        if (!HT || !HT.kutu) return;
        const kutu = HT.kutu.querySelector("#htBilgi");
        const yer = typeof haritaSeciliYer === "function" ? haritaSeciliYer() : null;
        const kok = tamKokHarita();
        if (!kutu || kutu.hidden || !yer || !kok) return;

        const bag = evhAltGecitOku(yer.altGecit);
        const hedef = bag ? evhAltBul(kok, bag.harita) : null;
        if (!HT.duzen) {
          if (hedef && !kutu.querySelector("[data-ht-alt-git]")) {
            const sv = evhHaritaSeviyesi(hedef, true);
            kutu.insertAdjacentHTML("beforeend",
              '<button type="button" class="dugme ht-gecit-btn" data-ht-alt-git="' + kac(hedef.id) + '" data-ht-alt-yer="' + kac(bag.yer || "") + '">' +
              (EVH_SEVIYE_IKON[sv] || "🗺") + " Alt haritaya in · " + kac(hedef.ad || "Alt harita") + " (" + kac(evhSeviyeAdi(sv)) + ") →</button>");
          }
          return;
        }

        if (!kutu.querySelector("[data-ht-alt-gecit-h]")) {
          const yasak = evhYasakHedefler(kok, HT.altHaritaId || "");
          const secenekler = (kok.altHaritalar || []).filter(function (h) { return h && !yasak[h.id]; }).map(function (h) {
            const sv = evhHaritaSeviyesi(h, true);
            return '<option value="' + kac(h.id) + '"' + (hedef && hedef.id === h.id ? " selected" : "") + ">" + kac((h.ad || "Alt harita") + " · " + evhSeviyeAdi(sv)) + "</option>";
          }).join("");
          let ekHtml = '<label class="hf-alan"><span>Alt harita geçidi: içeriye açılır</span>' +
            '<select class="kod-giris arac-giris" data-ht-alt-gecit-h>' +
              '<option value="">— alt harita yok —</option>' + secenekler +
              '<option value="__yeni:bolge">+ Yeni Bölge haritası</option>' +
              '<option value="__yeni:sehir">+ Yeni Şehir haritası</option>' +
              '<option value="__yeni:mahalle">+ Yeni Mahalle haritası</option>' +
            "</select></label>";
          if (hedef) {
            ekHtml += '<label class="hf-alan"><span>Alt geçidin vardığı yer</span>' +
              '<select class="kod-giris arac-giris" data-ht-alt-gecit-y><option value="">— haritanın başı —</option>' +
              (hedef.yerler || []).filter(function (c) { return c.tur !== "Kıta"; }).map(function (c) {
                return '<option value="' + kac(c.id) + '"' + (bag && bag.yer === c.id ? " selected" : "") + ">" + kac(c.ad) + "</option>";
              }).join("") + "</select></label>" +
              '<button type="button" class="dugme dugme-sade y-kucuk" data-ht-alt-git="' + kac(hedef.id) + '" data-ht-alt-yer="' + kac((bag && bag.yer) || "") + '">Alt haritayı düzenle →</button>';
          }
          const silBtn = kutu.querySelector('[data-ht="yer-sil"]');
          if (silBtn && silBtn.parentElement) silBtn.parentElement.insertAdjacentHTML("beforebegin", ekHtml);
          else kutu.insertAdjacentHTML("beforeend", ekHtml);
        }
      };
    }

    if (typeof kokHaritaTamKapat === "function") {
      window.haritaTamKapat = function haritaTamKapatCoklu(t) {
        HT.altHaritaId = null;
        kokHaritaTamKapat(t);
      };
    }

    if (typeof kokHaritaEvrenDegistir === "function") {
      window.haritaEvrenDegistir = function haritaEvrenDegistirCoklu(t, i) {
        HT.altHaritaId = null;
        kokHaritaEvrenDegistir(t, i);
        htAltYolGuncelle();
      };
    }

    document.addEventListener("click", function (e) {
      if (!HT || !HT.acik || !e.target || !e.target.closest) return;
      const git = e.target.closest("#haritaTam [data-ht-alt-git]");
      if (git) {
        htAltGecis(git.getAttribute("data-ht-alt-git"), git.getAttribute("data-ht-alt-yer") || "");
        return;
      }
      if (e.target.closest("#haritaTam [data-ht-alt-ust]")) {
        htAltGecis("", "");
      }
    });

    document.addEventListener("change", function (e) {
      const el = e.target;
      if (!HT || !HT.acik || !HT.duzen || !el || !el.closest || !el.closest("#haritaTam")) return;
      const kok = tamKokHarita();
      const yer = typeof haritaSeciliYer === "function" ? haritaSeciliYer() : null;
      if (!kok || !yer) return;

      if (el.hasAttribute("data-ht-alt-gecit-h")) {
        const val = el.value;
        if (val.indexOf("__yeni:") === 0) {
          const sv = val.split(":")[1] || "sehir";
          const boyut = EVH_VARSAYILAN_BOYUT[sv] || [1600, 1000];
          const id = yeniKimlik("alt_");
          if (!Array.isArray(kok.altHaritalar)) kok.altHaritalar = [];
          kok.altHaritalar.push({
            id: id,
            ad: String(yer.ad || evhSeviyeAdi(sv)).slice(0, 64),
            seviye: sv,
            ust: { harita: HT.altHaritaId || "", yer: yer.id },
            genislik: boyut[0],
            yukseklik: boyut[1],
            evren: { tur: sv, donen: false },
            yerler: []
          });
          yer.altGecit = { harita: id, yer: "" };
          if (typeof haritaKirli === "function") haritaKirli();
          htAltGecis(id, "");
          return;
        }
        if (val) {
          const mevcut = evhAltGecitOku(yer.altGecit);
          yer.altGecit = { harita: val, yer: mevcut && mevcut.harita === val ? mevcut.yer : "" };
        } else {
          delete yer.altGecit;
        }
        if (typeof haritaKirli === "function") haritaKirli();
        if (typeof window.haritaBilgiCiz === "function") window.haritaBilgiCiz();
        if (typeof haritaCizHemen === "function") haritaCizHemen();
        return;
      }

      if (el.hasAttribute("data-ht-alt-gecit-y")) {
        const mevcut = evhAltGecitOku(yer.altGecit);
        if (mevcut) {
          yer.altGecit = { harita: mevcut.harita, yer: String(el.value || "").replace(/[^\w-]/g, "").slice(0, 40) };
          if (typeof haritaKirli === "function") haritaKirli();
        }
      }
    });
  })();

  /* Uygulamaya özel tam ekran çizim katmanı (APK/Windows) için köprü. Web bunu kullanmaz. */
  let tamEkranTaslak = null;
  let tamEkranImza = "";
  let tamEkranBaglam = "";

  function evhTamEkranBaglam() {
    return [EVS ? EVS.kaynak : "", EVS ? EVS.id : "", EVS ? (EVS.altHarita || "") : "", EVS ? (EVS.gezegen || "") : ""].join("|");
  }

  window.TentiforEvrenHaritaKopru = {
    haritaAl: function () {
      if (typeof evrenSayfaVerisi !== "function" || typeof window.evrenHaritaVerisi !== "function") return null;
      const sayfa = evrenSayfaVerisi();
      if (!sayfa || !sayfa.duzenle) return null;
      const veri = window.evrenHaritaVerisi(sayfa);
      const harita = veri && veri.duzen;
      if (!harita || typeof harita !== "object") return null;
      tamEkranTaslak = harita;
      tamEkranBaglam = evhTamEkranBaglam();
      tamEkranImza = JSON.stringify({ yerler: harita.yerler || [], cizgiler: harita.cizgiler || [] });
      return harita;
    },
    yenile: function () {
      const taslak = tamEkranTaslak;
      const baglam = tamEkranBaglam;
      const imza = tamEkranImza;
      tamEkranTaslak = null;
      tamEkranBaglam = "";
      tamEkranImza = "";
      if (taslak && typeof window.evrenHaritaDegistir === "function" && evhTamEkranBaglam() === baglam) {
        const simdiki = JSON.stringify({ yerler: taslak.yerler || [], cizgiler: taslak.cizgiler || [] });
        if (simdiki !== imza) {
          try {
            window.evrenHaritaDegistir(function (h) {
              if (!h || typeof h !== "object") return;
              h.yerler = Array.isArray(taslak.yerler) ? taslak.yerler : [];
              h.cizgiler = Array.isArray(taslak.cizgiler) ? taslak.cizgiler : [];
            });
          } catch { /* kayıt yoksa sessiz */ }
        }
      }
      if (typeof evrenSayfaCiz === "function") evrenSayfaCiz();
    },
    bildir: function (mesaj, tur) {
      if (typeof bildirimGoster === "function") bildirimGoster(mesaj, tur || "bilgi", false);
      else if (typeof eckaBildir === "function") eckaBildir(mesaj);
    },
    platform: function () {
      return window.TentiforOrtam && typeof window.TentiforOrtam.platform === "function" ? window.TentiforOrtam.platform() : "web";
    }
  };

  /* Test ve dış modül erişimi için yardımcı API */
  window.EVH_COKLU = {
    boyut: evhBoyut,
    seviyeAdi: evhSeviyeAdi,
    altGecitOku: evhAltGecitOku,
    altBul: evhAltBul,
    yol: evhYol,
    altYarat: evhAltYarat,
    altGir: evhAltGir,
    ustunGit: evhUstunGit
  };
})();
