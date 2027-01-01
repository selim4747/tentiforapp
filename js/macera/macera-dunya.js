// js/macera/macera-dunya.js
// Gerçek zamanlı dünya durum makinesi:
// - Dünya bayrakları & zaman/eylem tetikli kurallar
// - Çok aşamalı ana/yan görev motoru
// - Dallanan diyaloglu, güven ve takaslı NPC sistemi
// - Gerçek zamanlı devriyeli ve zarsız 4 yaklaşımlı düşman sistemi
// Harici bağımlılık yok; saf ES6, tüm durum oda.evren içinde tutulur (TursoDepo 35 metot uyumlu).

function simdiIso(simdiMs) {
  return new Date(typeof simdiMs === "number" ? simdiMs : Date.now()).toISOString();
}

function kopya(v) {
  return v === undefined ? null : JSON.parse(JSON.stringify(v));
}

export const VARSAYILAN_METINLER = {
  envanterAdi: "Envanter · Beyaz Taş Eşyaları",
  enerjiAdi: "Beyaz Taş Enerjisi",
  lehineCevirAdi: "Lehine Çevir",
  tutsakDurumMesaji: "Esir düşüldü; hareket kilitli.",
  kacisButonMetni: "Güçlenerek Kaç",
  kacisMesaji: "Tutsaklıktan kurtuldun!",
  kacisGucArtisi: 3,
  esyaAlMesaji: "",
  zaferBaslik: "ZAFER!",
  zaferMesaji: "Tüm ana görevler tamamlandı — odayı mühürleyebilirsin.",
  yenilgiBaslik: "YENİLGİ!",
  yenilgiMesaji: "Tüm gezginlerin canı tükendi."
};

export function evrenMetniGetir(evren, anahtar) {
  const ozel = evren && evren.metinler && evren.metinler[anahtar];
  if (anahtar === "kacisGucArtisi") {
    return (typeof ozel === "number" && !Number.isNaN(ozel)) ? ozel : VARSAYILAN_METINLER.kacisGucArtisi;
  }
  if (typeof ozel === "string" && ozel.trim()) return ozel;
  return VARSAYILAN_METINLER[anahtar] ?? "";
}

export function esyaKazanimMesajiOlustur(evren, esya) {
  if (!esya) return null;
  if (typeof esya === "object" && typeof esya.kazanimMesaji === "string" && esya.kazanimMesaji.trim()) {
    return esya.kazanimMesaji.trim();
  }
  const genel = evren && evren.metinler && typeof evren.metinler.esyaAlMesaji === "string" ? evren.metinler.esyaAlMesaji.trim() : "";
  if (genel) {
    const ad = (typeof esya === "object" ? (esya.ad || esya.id) : String(esya)) || "Eşya";
    return genel.replace(/\{esya\}/g, ad);
  }
  return null;
}

export function evrenDurumunuHazirla(evren, sablon = {}) {
  const e = evren || {};
  e.paraBirimi = String(e.paraBirimi || sablon.paraBirimi || "egca").trim() || "egca";
  e.metinler = {
    ...VARSAYILAN_METINLER,
    ...(sablon && sablon.metinler && typeof sablon.metinler === "object" ? sablon.metinler : {}),
    ...(e.metinler && typeof e.metinler === "object" ? e.metinler : {})
  };
  e.bayraklar = (e.bayraklar && typeof e.bayraklar === "object") ? e.bayraklar : {};
  e.bayrakZamanlari = (e.bayrakZamanlari && typeof e.bayrakZamanlari === "object") ? e.bayrakZamanlari : {};
  e.acikDugumler = Array.isArray(e.acikDugumler) ? e.acikDugumler : [];
  e.tetiklenenKurallar = Array.isArray(e.tetiklenenKurallar) ? e.tetiklenenKurallar : [];
  e.tetiklenenOlaylar = (e.tetiklenenOlaylar && typeof e.tetiklenenOlaylar === "object") ? e.tetiklenenOlaylar : {};
  e.olayZamanlari = (e.olayZamanlari && typeof e.olayZamanlari === "object") ? e.olayZamanlari : {};
  e.anlaticiNotlari = Array.isArray(e.anlaticiNotlari) ? e.anlaticiNotlari : [];
  e.kurallar = Array.isArray(e.kurallar) ? e.kurallar : (Array.isArray(sablon.kurallar) ? kopya(sablon.kurallar) : []);
  e.gorevler = Array.isArray(e.gorevler) ? e.gorevler : (Array.isArray(sablon.gorevler) ? kopya(sablon.gorevler) : []);
  e.npcler = Array.isArray(e.npcler) ? e.npcler : (Array.isArray(sablon.npcler) ? kopya(sablon.npcler) : []);
  e.dusmanlar = Array.isArray(e.dusmanlar) ? e.dusmanlar : (Array.isArray(sablon.dusmanlar) ? kopya(sablon.dusmanlar) : []);
  e.oyuncuEtkilesimleri = Array.isArray(e.oyuncuEtkilesimleri)
    ? e.oyuncuEtkilesimleri
    : (Array.isArray(sablon.oyuncuEtkilesimleri) ? kopya(sablon.oyuncuEtkilesimleri) : []);

  if (!e.gorevDurumlari || typeof e.gorevDurumlari !== "object") e.gorevDurumlari = {};
  for (const g of e.gorevler) {
    if (!g || !g.id) continue;
    if (!e.gorevDurumlari[g.id]) {
      e.gorevDurumlari[g.id] = {
        aktif: g.baslangictaAktif !== false,
        tamamlandi: false,
        tamamlananAsamalar: [],
        aktifAsamaIndex: 0
      };
    }
  }

  if (!e.npcDurumlari || typeof e.npcDurumlari !== "object") e.npcDurumlari = {};
  for (const npc of e.npcler) {
    if (!npc || !npc.id) continue;
    if (!e.npcDurumlari[npc.id]) {
      e.npcDurumlari[npc.id] = {
        dugumId: npc.dugumId || null,
        haritaId: npc.haritaId || null,
        guven: typeof npc.baslangicGuven === "number" ? npc.baslangicGuven : 0,
        aktif: npc.baslangictaAktif !== false,
        kullanilanDiyaloglar: []
      };
    }
  }

  if (!e.dusmanDurumlari || typeof e.dusmanDurumlari !== "object") e.dusmanDurumlari = {};
  for (const d of e.dusmanlar) {
    if (!d || !d.id) continue;
    if (!e.dusmanDurumlari[d.id]) {
      e.dusmanDurumlari[d.id] = {
        dugumId: d.dugumId || (Array.isArray(d.devriyeRotasi) ? d.devriyeRotasi[0] : null),
        haritaId: d.haritaId || null,
        durum: d.baslangicDurumu || "aktif" // aktif | alt_edildi | atlatildi | ikna_edildi
      };
    }
  }

  if (!e.dugumDurumlari || typeof e.dugumDurumlari !== "object") e.dugumDurumlari = {};
  if (!e.sonuc) e.sonuc = null;
  return e;
}

export function esyaVarMi(oyuncu, esyaId) {
  if (!esyaId) return true;
  const liste = Array.isArray(oyuncu && oyuncu.beyazTasEsyalari) ? oyuncu.beyazTasEsyalari : [];
  return liste.some((x) => (x && typeof x === "object" ? x.id === esyaId : x === esyaId));
}

export function etkinStatlarHesapla(oyuncu) {
  const toplam = { ...((oyuncu && oyuncu.statlar) || {}) };
  const esyalar = Array.isArray(oyuncu && oyuncu.beyazTasEsyalari) ? oyuncu.beyazTasEsyalari : [];
  for (const esya of esyalar) {
    if (esya && typeof esya === "object" && esya.statBonus && typeof esya.statBonus === "object") {
      for (const [k, v] of Object.entries(esya.statBonus)) {
        if (typeof v === "number" && !Number.isNaN(v)) {
          toplam[k] = (typeof toplam[k] === "number" ? toplam[k] : 0) + v;
        }
      }
    }
  }
  return toplam;
}

export function eksikStatHesapla(statEsik, statlar) {
  if (!statEsik || typeof statEsik !== "object") return 0;
  let eksik = 0;
  for (const [stat, min] of Object.entries(statEsik)) {
    const mevcut = typeof statlar[stat] === "number" ? statlar[stat] : 0;
    if (mevcut < min) eksik += (min - mevcut);
  }
  return eksik;
}

export function olayAnahtari(olay, oyuncuId) {
  const oId = (olay && (olay.id || olay.ad)) || "olay";
  if (olay && olay.tekSeferlik === "oyuncu") return `${oId}::${oyuncuId || ""}`;
  return String(oId);
}

export function olayKullanimKontrol(oda, oyuncuId, olay, simdiMs = Date.now()) {
  if (!oda || !olay) return { uygun: true, sebep: null, kalanSn: 0 };
  const evren = evrenDurumunuHazirla(oda.evren);
  const anahtar = olayAnahtari(olay, oyuncuId);

  if (olay.tekSeferlik && evren.tetiklenenOlaylar[anahtar]) {
    return { uygun: false, sebep: "Bu olay zaten tamamlandı (tek seferlik).", kalanSn: 0 };
  }
  if (typeof olay.beklemeSuresiSn === "number" && olay.beklemeSuresiSn > 0) {
    const sonIso = evren.olayZamanlari[anahtar];
    if (sonIso) {
      const sonMs = Date.parse(sonIso);
      const gecenSn = (simdiMs - sonMs) / 1000;
      if (!Number.isNaN(sonMs) && gecenSn < olay.beklemeSuresiSn) {
        const kalanSn = Math.ceil(olay.beklemeSuresiSn - gecenSn);
        return { uygun: false, sebep: `Bekleme süresinde (${kalanSn} sn kaldı).`, kalanSn };
      }
    }
  }
  return { uygun: true, sebep: null, kalanSn: 0 };
}

export function olayKullanimKaydet(oda, oyuncuId, olay, simdiMs = Date.now()) {
  if (!oda || !olay) return;
  const evren = evrenDurumunuHazirla(oda.evren);
  const anahtar = olayAnahtari(olay, oyuncuId);
  if (olay.tekSeferlik) evren.tetiklenenOlaylar[anahtar] = simdiIso(simdiMs);
  if (typeof olay.beklemeSuresiSn === "number" && olay.beklemeSuresiSn > 0) {
    evren.olayZamanlari[anahtar] = simdiIso(simdiMs);
  }
}

export function kosulSaglandiMi(kosul, oda, oyuncu, secenekler = {}) {
  if (!kosul || typeof kosul !== "object") return true;
  const lehineCevir = !!(secenekler && secenekler.lehineCevir);
  const statlar = etkinStatlarHesapla(oyuncu);
  const etiketler = Array.isArray(oyuncu && oyuncu.etiketler) ? oyuncu.etiketler : [];
  const bayraklar = (oda && oda.evren && oda.evren.bayraklar) || {};

  if (kosul.dugumId && (!oyuncu || oyuncu.dugumId !== kosul.dugumId)) return false;

  if (typeof kosul.ayniDugumdeMinOyuncu === "number" && kosul.ayniDugumdeMinOyuncu > 1 && oyuncu) {
    const ayniSayisi = Object.values((oda && oda.oyuncular) || {}).filter((o) => o && o.dugumId === oyuncu.dugumId).length;
    if (ayniSayisi < kosul.ayniDugumdeMinOyuncu) return false;
  }

  if (kosul.dugumDurumuGerekli && oyuncu) {
    const dDurum = (oda && oda.evren && oda.evren.dugumDurumlari && oda.evren.dugumDurumlari[oyuncu.dugumId] && oda.evren.dugumDurumlari[oyuncu.dugumId].durum) || "sakin";
    const izinli = Array.isArray(kosul.dugumDurumuGerekli) ? kosul.dugumDurumuGerekli : [kosul.dugumDurumuGerekli];
    if (!izinli.includes(dDurum)) return false;
  }

  if (kosul.statEsik && typeof kosul.statEsik === "object") {
    const eksik = eksikStatHesapla(kosul.statEsik, statlar);
    if (eksik > 0) {
      if (!lehineCevir) return false;
      const enerji = typeof statlar.beyazTasEnerjisi === "number" ? statlar.beyazTasEnerjisi : 0;
      if (enerji < eksik) return false;
    }
  }

  if (typeof kosul.bedelPara === "number" && kosul.bedelPara > 0) {
    const pb = (oda && oda.evren && oda.evren.paraBirimi) || "egca";
    const mevcutPara = typeof statlar[pb] === "number" ? statlar[pb] : 0;
    if (mevcutPara < kosul.bedelPara) return false;
  }

  if (kosul.gerekliEsyaId && !esyaVarMi(oyuncu, kosul.gerekliEsyaId)) return false;
  if (Array.isArray(kosul.etiketGerekli)) {
    for (const et of kosul.etiketGerekli) if (!etiketler.includes(et)) return false;
  }
  if (Array.isArray(kosul.etiketYasak)) {
    for (const et of kosul.etiketYasak) if (etiketler.includes(et)) return false;
  }
  if (kosul.bayrakGerekli) {
    const liste = Array.isArray(kosul.bayrakGerekli) ? kosul.bayrakGerekli : [kosul.bayrakGerekli];
    for (const b of liste) if (!bayraklar[b]) return false;
  }
  if (kosul.bayrakYasak) {
    const liste = Array.isArray(kosul.bayrakYasak) ? kosul.bayrakYasak : [kosul.bayrakYasak];
    for (const b of liste) if (bayraklar[b]) return false;
  }
  if (typeof kosul.minGuven === "number" && typeof secenekler.npcGuven === "number") {
    if (secenekler.npcGuven < kosul.minGuven) return false;
  }
  return true;
}

export function bayrakAyarla(evren, ad, deger = true, simdiMs = Date.now()) {
  if (!ad) return;
  evren.bayraklar = evren.bayraklar || {};
  evren.bayrakZamanlari = evren.bayrakZamanlari || {};
  if (deger) {
    if (!evren.bayraklar[ad]) evren.bayrakZamanlari[ad] = simdiIso(simdiMs);
    evren.bayraklar[ad] = deger;
  } else {
    delete evren.bayraklar[ad];
    delete evren.bayrakZamanlari[ad];
  }
}

export function dugumAc(evren, dugumId) {
  if (!dugumId) return;
  evren.acikDugumler = Array.isArray(evren.acikDugumler) ? evren.acikDugumler : [];
  if (!evren.acikDugumler.includes(dugumId)) evren.acikDugumler.push(dugumId);
}

export function dugumGorunurMu(evren, dugum) {
  if (!dugum || !dugum.gizli) return true;
  const aciklar = Array.isArray(evren && evren.acikDugumler) ? evren.acikDugumler : [];
  if (aciklar.includes(dugum.id)) return true;
  if (dugum.acilisBayragi && evren && evren.bayraklar && evren.bayraklar[dugum.acilisBayragi]) return true;
  return false;
}

export function etkileriUygula(oda, oyuncu, etki = {}, simdiMs = Date.now()) {
  const kayitlar = [];
  const kazanimMesajlari = [];
  if (!etki || typeof etki !== "object") {
    kayitlar.kazanimMesajlari = kazanimMesajlari;
    return kayitlar;
  }
  const evren = evrenDurumunuHazirla(oda.evren);
  const pb = evren.paraBirimi || "egca";

  // Grup etkisi: aynı düğümdeki tüm oyunculara uygula
  const kaynakDugum = oyuncu ? oyuncu.dugumId : null;
  const hedefOyuncular = (etki.grupEtkisi && kaynakDugum)
    ? Object.values(oda.oyuncular || {}).filter((o) => o && o.dugumId === kaynakDugum)
    : (oyuncu ? [oyuncu] : []);

  for (const hedef of hedefOyuncular) {
    if (etki.statDegisim && typeof etki.statDegisim === "object") {
      hedef.statlar = hedef.statlar || {};
      for (const [stat, delta] of Object.entries(etki.statDegisim)) {
        const mevcut = typeof hedef.statlar[stat] === "number" ? hedef.statlar[stat] : 0;
        let yeni = mevcut + delta;
        if (stat === "can" && typeof hedef.maxCan === "number" && hedef.maxCan > 0) {
          yeni = Math.min(hedef.maxCan, Math.max(0, yeni));
        }
        hedef.statlar[stat] = yeni;
        kayitlar.push(`stat:${stat}:${delta}`);
      }
    }
    if (typeof etki.paraDegisim === "number" && etki.paraDegisim !== 0) {
      hedef.statlar = hedef.statlar || {};
      const mevcut = typeof hedef.statlar[pb] === "number" ? hedef.statlar[pb] : 0;
      hedef.statlar[pb] = Math.max(0, mevcut + etki.paraDegisim);
      kayitlar.push(`para:${pb}:${etki.paraDegisim}`);
    }
    if (etki.esyaEkle) {
      hedef.beyazTasEsyalari = Array.isArray(hedef.beyazTasEsyalari) ? hedef.beyazTasEsyalari : [];
      hedef.beyazTasEsyalari.push(kopya(etki.esyaEkle));
      kayitlar.push("esyaEkle");
      const km = esyaKazanimMesajiOlustur(evren, etki.esyaEkle);
      if (km && !kazanimMesajlari.includes(km)) kazanimMesajlari.push(km);
    }
    if (etki.esyaAlId && hedef === oyuncu) {
      const liste = Array.isArray(hedef.beyazTasEsyalari) ? hedef.beyazTasEsyalari : [];
      const idx = liste.findIndex((x) => (x && typeof x === "object" ? x.id === etki.esyaAlId : x === etki.esyaAlId));
      if (idx >= 0) {
        liste.splice(idx, 1);
        kayitlar.push(`esyaAl:${etki.esyaAlId}`);
      }
    }
    if (Array.isArray(etki.etiketEkle)) {
      hedef.etiketler = Array.isArray(hedef.etiketler) ? hedef.etiketler : [];
      for (const et of etki.etiketEkle) if (!hedef.etiketler.includes(et)) hedef.etiketler.push(et);
    }
    if (Array.isArray(etki.etiketKaldir)) {
      hedef.etiketler = Array.isArray(hedef.etiketler) ? hedef.etiketler.filter((x) => !etki.etiketKaldir.includes(x)) : [];
    }
    if (etki.tutsakEt) {
      hedef.haritaKilidi = true;
      hedef.etiketler = Array.isArray(hedef.etiketler) ? hedef.etiketler : [];
      if (!hedef.etiketler.includes("esir_kole")) hedef.etiketler.push("esir_kole");
      kayitlar.push("tutsakEt");
    }
    if (etki.tutsakKaldir) {
      hedef.haritaKilidi = false;
      hedef.etiketler = Array.isArray(hedef.etiketler) ? hedef.etiketler.filter((x) => x !== "esir_kole") : [];
      kayitlar.push("tutsakKaldir");
    }
    if (etki.oyuncuTasi) {
      const varMi = (evren.dugumler || []).some((d) => (typeof d === "string" ? d : d.id) === etki.oyuncuTasi);
      if (varMi) {
        hedef.dugumId = etki.oyuncuTasi;
        kayitlar.push(`oyuncuTasi:${etki.oyuncuTasi}`);
      }
    }
  }

  if (etki.bayrakEkle) {
    const liste = Array.isArray(etki.bayrakEkle) ? etki.bayrakEkle : [etki.bayrakEkle];
    for (const b of liste) {
      bayrakAyarla(evren, b, true, simdiMs);
      kayitlar.push(`bayrak:${b}`);
    }
  }
  if (etki.bayrakKaldir) {
    const liste = Array.isArray(etki.bayrakKaldir) ? etki.bayrakKaldir : [etki.bayrakKaldir];
    for (const b of liste) bayrakAyarla(evren, b, false, simdiMs);
  }
  if (etki.dugumAc) {
    const liste = Array.isArray(etki.dugumAc) ? etki.dugumAc : [etki.dugumAc];
    for (const dId of liste) {
      dugumAc(evren, dId);
      kayitlar.push(`dugumAc:${dId}`);
    }
  }
  if (etki.dugumMutasyon && typeof etki.dugumMutasyon === "object") {
    const dm = etki.dugumMutasyon;
    const hedefId = dm.dugumId || kaynakDugum;
    if (hedefId && ["sakin", "kaos", "dusman"].includes(dm.durum)) {
      if (!evren.dugumDurumlari[hedefId]) evren.dugumDurumlari[hedefId] = { durum: "sakin", izler: [] };
      evren.dugumDurumlari[hedefId].durum = dm.durum;
      if (dm.iz) {
        evren.dugumDurumlari[hedefId].izler = Array.isArray(evren.dugumDurumlari[hedefId].izler) ? evren.dugumDurumlari[hedefId].izler : [];
        evren.dugumDurumlari[hedefId].izler.push(dm.iz);
      }
      kayitlar.push(`dugumMutasyon:${hedefId}:${dm.durum}`);
    }
  }
  if (etki.dusmanEkle && typeof etki.dusmanEkle === "object") {
    const yeniD = kopya(etki.dusmanEkle);
    yeniD.id = yeniD.id || `dus_${Date.now().toString(36)}`;
    yeniD.dugumId = yeniD.dugumId || kaynakDugum;
    if (!evren.dusmanlar.some((x) => x.id === yeniD.id)) evren.dusmanlar.push(yeniD);
    evren.dusmanDurumlari[yeniD.id] = { dugumId: yeniD.dugumId, haritaId: yeniD.haritaId || null, durum: "aktif" };
    kayitlar.push(`dusmanEkle:${yeniD.id}`);
  }
  if (etki.npcEkle && typeof etki.npcEkle === "object") {
    const yeniN = kopya(etki.npcEkle);
    yeniN.id = yeniN.id || `npc_${Date.now().toString(36)}`;
    yeniN.dugumId = yeniN.dugumId || kaynakDugum;
    if (!evren.npcler.some((x) => x.id === yeniN.id)) evren.npcler.push(yeniN);
    evren.npcDurumlari[yeniN.id] = {
      dugumId: yeniN.dugumId,
      haritaId: yeniN.haritaId || null,
      guven: typeof yeniN.baslangicGuven === "number" ? yeniN.baslangicGuven : 0,
      aktif: true,
      kullanilanDiyaloglar: []
    };
    kayitlar.push(`npcEkle:${yeniN.id}`);
  }
  if (etki.dusmanTasi && etki.dusmanTasi.dusmanId && etki.dusmanTasi.dugumId) {
    const dd = evren.dusmanDurumlari[etki.dusmanTasi.dusmanId];
    if (dd) {
      dd.dugumId = etki.dusmanTasi.dugumId;
      if (etki.dusmanTasi.haritaId) dd.haritaId = etki.dusmanTasi.haritaId;
      kayitlar.push(`dusmanTasi:${etki.dusmanTasi.dusmanId}`);
    }
  }
  if (etki.npcTasi && etki.npcTasi.npcId) {
    const nd = evren.npcDurumlari[etki.npcTasi.npcId];
    if (nd) {
      if (etki.npcTasi.dugumId !== undefined) nd.dugumId = etki.npcTasi.dugumId;
      if (etki.npcTasi.haritaId !== undefined) nd.haritaId = etki.npcTasi.haritaId;
      if (typeof etki.npcTasi.aktif === "boolean") nd.aktif = etki.npcTasi.aktif;
      kayitlar.push(`npcTasi:${etki.npcTasi.npcId}`);
    }
  }
  if (etki.gorevBaslat && evren.gorevDurumlari[etki.gorevBaslat]) {
    evren.gorevDurumlari[etki.gorevBaslat].aktif = true;
    kayitlar.push(`gorevBaslat:${etki.gorevBaslat}`);
  }
  kayitlar.kazanimMesajlari = kazanimMesajlari;
  return kayitlar;
}

// ---- Gerçek Zamanlı Dünya Kuralları ----

export function kurallariDegerlendir(oda, baglam = {}, simdiMs = Date.now()) {
  const evren = evrenDurumunuHazirla(oda.evren);
  const mesajlar = [];
  let degisti = false;

  for (const kural of evren.kurallar || []) {
    if (!kural || !kural.id) continue;
    const tekSefer = kural.tekSeferlik !== false;
    if (tekSefer && evren.tetiklenenKurallar.includes(kural.id)) continue;

    let tetiklendi = false;
    if (kural.tetik === "dugumGiris") {
      if (baglam.dugumId && baglam.dugumId === kural.dugumId) tetiklendi = true;
    } else if (kural.tetik === "bayrak") {
      if (kural.bayrak && evren.bayraklar[kural.bayrak]) tetiklendi = true;
    } else if (kural.tetik === "sure") {
      const bayrakZamani = kural.bayrak ? evren.bayrakZamanlari[kural.bayrak] : oda.olusturmaZamani;
      if (bayrakZamani) {
        const baslangicMs = Date.parse(bayrakZamani);
        const gecikmeMs = (Number(kural.gecikmeSn) || 0) * 1000;
        if (!Number.isNaN(baslangicMs) && (simdiMs - baslangicMs) >= gecikmeMs) {
          tetiklendi = true;
        }
      }
    }

    if (!tetiklendi) continue;
    if (kural.kosul && !kosulSaglandiMi(kural.kosul, oda, baglam.oyuncu || null)) continue;

    if (tekSefer) evren.tetiklenenKurallar.push(kural.id);
    const kEtk = etkileriUygula(oda, baglam.oyuncu || null, kural.sonuc || {}, simdiMs);
    if (kural.sonuc && kural.sonuc.mesaj) mesajlar.push(kural.sonuc.mesaj);
    if (Array.isArray(kEtk.kazanimMesajlari)) mesajlar.push(...kEtk.kazanimMesajlari);
    degisti = true;
  }

  return { degisti, mesajlar };
}

// ---- Çok Aşamalı Görev Motoru ----

export function gorevDurumlariniGuncelle(oda, oyuncu = null, simdiMs = Date.now()) {
  const evren = evrenDurumunuHazirla(oda.evren);
  const mesajlar = [];
  let degisti = false;
  const tumOyuncular = Object.values(oda.oyuncular || {});
  const kontrolOyunculari = oyuncu ? [oyuncu, ...tumOyuncular.filter((o) => o.id !== oyuncu.id)] : tumOyuncular;

  for (const gorev of evren.gorevler || []) {
    if (!gorev || !gorev.id) continue;
    const durum = evren.gorevDurumlari[gorev.id];
    if (!durum || !durum.aktif || durum.tamamlandi) continue;

    const asamalar = Array.isArray(gorev.asamalar) ? gorev.asamalar : [];
    let ilerledi = true;
    while (ilerledi && durum.aktifAsamaIndex < asamalar.length) {
      ilerledi = false;
      const asama = asamalar[durum.aktifAsamaIndex];
      if (!asama) break;

      const tam = kontrolOyunculari.some((o) => {
        if (asama.hedefDugumId && o.dugumId !== asama.hedefDugumId) return false;
        if (asama.gerekliEsyaId && !esyaVarMi(o, asama.gerekliEsyaId)) return false;
        if (asama.gerekliBayrak && !evren.bayraklar[asama.gerekliBayrak]) return false;
        if (asama.dusmanId) {
          const dd = evren.dusmanDurumlari[asama.dusmanId];
          const beklenen = asama.dusmanDurum || "alt_edildi";
          if (!dd || (beklenen === "herhangi_cozum" ? dd.durum === "aktif" : dd.durum !== beklenen)) return false;
        }
        if (asama.statEsik && eksikStatHesapla(asama.statEsik, etkinStatlarHesapla(o)) > 0) return false;
        return true;
      });

      if (tam) {
        durum.tamamlananAsamalar.push(asama.id || `asama_${durum.aktifAsamaIndex + 1}`);
        durum.aktifAsamaIndex += 1;
        degisti = true;
        ilerledi = true;
        if (asama.odul) {
          const aEtk = etkileriUygula(oda, oyuncu || kontrolOyunculari[0] || null, asama.odul, simdiMs);
          if (Array.isArray(aEtk.kazanimMesajlari)) mesajlar.push(...aEtk.kazanimMesajlari);
        }
        mesajlar.push(`Görev aşaması tamamlandı: ${gorev.ad} — ${asama.ad}`);
      }
    }

    if (asamalar.length > 0 && durum.aktifAsamaIndex >= asamalar.length && !durum.tamamlandi) {
      durum.tamamlandi = true;
      degisti = true;
      if (gorev.odul) {
        const gEtk = etkileriUygula(oda, oyuncu || kontrolOyunculari[0] || null, gorev.odul, simdiMs);
        if (Array.isArray(gEtk.kazanimMesajlari)) mesajlar.push(...gEtk.kazanimMesajlari);
      }
      mesajlar.push(`Görev tamamlandı: ${gorev.ad}!`);
    }
  }

  // Zafer / yenilgi kontrolü
  const anaGorevler = (evren.gorevler || []).filter((g) => g && (g.tur || "ana") === "ana");
  if (!evren.sonuc && anaGorevler.length > 0) {
    const hepsiBitti = anaGorevler.every((g) => evren.gorevDurumlari[g.id] && evren.gorevDurumlari[g.id].tamamlandi);
    if (hepsiBitti) {
      const zBaslik = evrenMetniGetir(evren, "zaferBaslik");
      const zMesaj = evrenMetniGetir(evren, "zaferMesaji");
      evren.sonuc = { durum: "zafer", zaman: simdiIso(simdiMs), baslik: zBaslik, sebep: zMesaj };
      mesajlar.push(`${zBaslik} ${zMesaj}`);
      degisti = true;
    }
  }
  if (!evren.sonuc && tumOyuncular.length > 0) {
    const hepsiEtkisiz = tumOyuncular.every((o) => (o.statlar && typeof o.statlar.can === "number" && o.statlar.can <= 0));
    if (hepsiEtkisiz) {
      const yBaslik = evrenMetniGetir(evren, "yenilgiBaslik");
      const yMesaj = evrenMetniGetir(evren, "yenilgiMesaji");
      evren.sonuc = { durum: "yenilgi", zaman: simdiIso(simdiMs), baslik: yBaslik, sebep: yMesaj };
      mesajlar.push(`${yBaslik} ${yMesaj}`);
      degisti = true;
    }
  }

  return { degisti, mesajlar };
}

export function aktifHedefDugumleriBul(evren) {
  const hedefler = new Set();
  if (!evren || !Array.isArray(evren.gorevler)) return hedefler;
  for (const g of evren.gorevler) {
    const d = evren.gorevDurumlari && evren.gorevDurumlari[g.id];
    if (!d || !d.aktif || d.tamamlandi) continue;
    const asama = Array.isArray(g.asamalar) ? g.asamalar[d.aktifAsamaIndex] : null;
    if (asama && asama.hedefDugumId) hedefler.add(asama.hedefDugumId);
  }
  return hedefler;
}

// ---- NPC Sistemi ----

export function dugumdekiNpcler(oda, dugumId) {
  const evren = evrenDurumunuHazirla(oda.evren);
  const sonuc = [];
  for (const npc of evren.npcler || []) {
    const d = evren.npcDurumlari[npc.id];
    if (!d || d.aktif === false) continue;
    if (npc.gizliBayrak && !evren.bayraklar[npc.gizliBayrak]) continue;
    if (d.dugumId === dugumId) {
      sonuc.push({ ...npc, durum: d });
    }
  }
  return sonuc;
}

export function npcDiyalogUygula(oda, oyuncu, npcId, secenekId, simdiMs = Date.now()) {
  const evren = evrenDurumunuHazirla(oda.evren);
  const npc = (evren.npcler || []).find((n) => n.id === npcId);
  if (!npc) return { basarili: false, mesaj: `NPC bulunamadı: ${npcId}` };
  const durum = evren.npcDurumlari[npcId];
  if (!durum || durum.aktif === false) return { basarili: false, mesaj: `${npc.ad} şu an etkileşime açık değil.` };
  if (durum.dugumId !== oyuncu.dugumId) return { basarili: false, mesaj: `${npc.ad} ile konuşmak için aynı düğümde olmalısın.` };

  const secenek = (npc.diyaloglar || []).find((s) => s.id === secenekId);
  if (!secenek) return { basarili: false, mesaj: `Diyalog seçeneği bulunamadı: ${secenekId}` };
  if (secenek.tekSeferlik && durum.kullanilanDiyaloglar.includes(secenekId)) {
    return { basarili: false, mesaj: "Bu diyalog seçeneği zaten kullanıldı." };
  }
  if (!kosulSaglandiMi(secenek.kosul, oda, oyuncu, { npcGuven: durum.guven })) {
    return { basarili: false, mesaj: "Bu diyalog seçeneği için koşullar sağlanmıyor." };
  }

  if (typeof secenek.guvenDegisim === "number") durum.guven += secenek.guvenDegisim;
  if (secenek.tekSeferlik && !durum.kullanilanDiyaloglar.includes(secenekId)) {
    durum.kullanilanDiyaloglar.push(secenekId);
  }

  const pb = evren.paraBirimi || "egca";
  if (secenek.kosul && typeof secenek.kosul.bedelPara === "number" && secenek.kosul.bedelPara > 0) {
    oyuncu.statlar[pb] = Math.max(0, (oyuncu.statlar[pb] || 0) - secenek.kosul.bedelPara);
  }

  const etk = etkileriUygula(oda, oyuncu, {
    statDegisim: secenek.statDegisim,
    paraDegisim: secenek.paraDegisim,
    esyaEkle: secenek.esyaVer,
    esyaAlId: secenek.esyaAlId,
    bayrakEkle: secenek.bayrakEkle,
    bayrakKaldir: secenek.bayrakKaldir,
    dugumAc: secenek.dugumAc,
    gorevBaslat: secenek.gorevBaslat,
    dugumMutasyon: secenek.dugumMutasyon,
    npcTasi: secenek.npcTasi
  }, simdiMs);

  return {
    basarili: true,
    mesaj: secenek.cevap || `${npc.ad} ile konuşuldu.`,
    guven: durum.guven,
    ...(etk.kazanimMesajlari && etk.kazanimMesajlari.length ? { kazanimMesajlari: etk.kazanimMesajlari } : {})
  };
}

export function npcTakasUygula(oda, oyuncu, npcId, takasId, simdiMs = Date.now()) {
  const evren = evrenDurumunuHazirla(oda.evren);
  const npc = (evren.npcler || []).find((n) => n.id === npcId);
  if (!npc) return { basarili: false, mesaj: `NPC bulunamadı: ${npcId}` };
  const durum = evren.npcDurumlari[npcId];
  if (!durum || durum.aktif === false || durum.dugumId !== oyuncu.dugumId) {
    return { basarili: false, mesaj: `${npc.ad} ile takas için aynı düğümde olmalısın.` };
  }
  const takas = (npc.takaslar || []).find((t) => t.id === takasId);
  if (!takas) return { basarili: false, mesaj: `Takas bulunamadı: ${takasId}` };

  const pb = evren.paraBirimi || "egca";
  const bedelPara = typeof takas.bedelPara === "number" ? takas.bedelPara : 0;
  const mevcutPara = (oyuncu.statlar && typeof oyuncu.statlar[pb] === "number") ? oyuncu.statlar[pb] : 0;
  if (bedelPara > 0 && mevcutPara < bedelPara) {
    return { basarili: false, mesaj: `Yetersiz ${pb} (Gerekli: ${bedelPara}, Mevcut: ${mevcutPara}).` };
  }
  if (takas.bedelEsyaId && !esyaVarMi(oyuncu, takas.bedelEsyaId)) {
    return { basarili: false, mesaj: `Gerekli eşya envanterinde yok: ${takas.bedelEsyaId}` };
  }

  if (bedelPara > 0) oyuncu.statlar[pb] = mevcutPara - bedelPara;
  const etk = etkileriUygula(oda, oyuncu, {
    esyaAlId: takas.bedelEsyaId,
    esyaEkle: takas.odulEsya,
    statDegisim: takas.odulStat,
    bayrakEkle: takas.bayrakEkle
  }, simdiMs);

  return {
    basarili: true,
    mesaj: takas.mesaj || `${npc.ad} ile takas tamamlandı: ${takas.ad || takas.id}`,
    ...(etk.kazanimMesajlari && etk.kazanimMesajlari.length ? { kazanimMesajlari: etk.kazanimMesajlari } : {})
  };
}

// ---- Düşman & Gerçek Zamanlı Devriye + Zarsız Karşılaşma ----

export function dusmanKonumuHesapla(dusman, durum, simdiMs = Date.now(), odaBaslangicIso = null) {
  if (!dusman) return null;
  if (durum && durum.durum !== "aktif") return durum.dugumId || dusman.dugumId || null;
  const rota = Array.isArray(dusman.devriyeRotasi) ? dusman.devriyeRotasi.filter(Boolean) : [];
  const sureSn = Number(dusman.devriyeSuresiSn) || 0;
  if (rota.length >= 2 && sureSn > 0) {
    const basMs = odaBaslangicIso ? Date.parse(odaBaslangicIso) : 0;
    const gecenSn = Math.max(0, Math.floor((simdiMs - (Number.isNaN(basMs) ? 0 : basMs)) / 1000));
    const idx = Math.floor(gecenSn / sureSn) % rota.length;
    return rota[idx];
  }
  return (durum && durum.dugumId) || dusman.dugumId || null;
}

export function aktifDusmanlariListele(oda, simdiMs = Date.now()) {
  const evren = evrenDurumunuHazirla(oda.evren);
  const sonuc = [];
  for (const d of evren.dusmanlar || []) {
    const durum = evren.dusmanDurumlari[d.id];
    if (!durum || durum.durum !== "aktif") continue;
    const anlikDugumId = dusmanKonumuHesapla(d, durum, simdiMs, oda.olusturmaZamani);
    sonuc.push({ ...d, durum, anlikDugumId });
  }
  return sonuc;
}

export function dugumdekiDusmanlar(oda, dugumId, simdiMs = Date.now()) {
  return aktifDusmanlariListele(oda, simdiMs).filter((d) => d.anlikDugumId === dugumId);
}

export function dusmanKarsilasmaUygula(oda, oyuncu, dusmanId, yaklasimAdi, secenekler = {}, simdiMs = Date.now()) {
  const evren = evrenDurumunuHazirla(oda.evren);
  const dusman = (evren.dusmanlar || []).find((d) => d.id === dusmanId);
  if (!dusman) return { basarili: false, mesaj: `Düşman bulunamadı: ${dusmanId}` };
  const durum = evren.dusmanDurumlari[dusmanId];
  if (!durum || durum.durum !== "aktif") return { basarili: false, mesaj: `${dusman.ad} artık aktif değil.` };

  const anlikDugum = dusmanKonumuHesapla(dusman, durum, simdiMs, oda.olusturmaZamani);
  if (anlikDugum !== oyuncu.dugumId) {
    return { basarili: false, mesaj: `${dusman.ad} şu an bu düğümde değil.` };
  }

  const yaklasimlar = dusman.yaklasimlar || {};
  const yaklasim = yaklasimlar[yaklasimAdi];
  if (!yaklasim) return { basarili: false, mesaj: `Geçersiz yaklaşım: ${yaklasimAdi}` };

  const lehineCevir = !!(secenekler && secenekler.lehineCevir);
  const etkinStatlar = etkinStatlarHesapla(oyuncu);
  const pb = evren.paraBirimi || "egca";
  const basarili = kosulSaglandiMi(yaklasim, oda, oyuncu, { lehineCevir });

  if (basarili) {
    if (lehineCevir && yaklasim.statEsik) {
      const eksik = eksikStatHesapla(yaklasim.statEsik, etkinStatlar);
      if (eksik > 0) {
        oyuncu.statlar.beyazTasEnerjisi = Math.max(0, (oyuncu.statlar.beyazTasEnerjisi || 0) - eksik);
      }
    }
    if (typeof yaklasim.bedelPara === "number" && yaklasim.bedelPara > 0) {
      oyuncu.statlar[pb] = Math.max(0, (oyuncu.statlar[pb] || 0) - yaklasim.bedelPara);
    }
    const yeniDurum = yaklasimAdi === "siz" ? "atlatildi" : (yaklasimAdi === "ikna" ? "ikna_edildi" : "alt_edildi");
    durum.durum = yeniDurum;
    durum.dugumId = anlikDugum;
    const etk = yaklasim.odul ? etkileriUygula(oda, oyuncu, yaklasim.odul, simdiMs) : [];
    return {
      basarili: true,
      durum: yeniDurum,
      mesaj: yaklasim.basariMesaj || `${dusman.ad} başarıyla aşıldı (${yeniDurum}).`,
      ...(etk.kazanimMesajlari && etk.kazanimMesajlari.length ? { kazanimMesajlari: etk.kazanimMesajlari } : {})
    };
  }

  // Başarısızlık sonucu (zarsız ceza: can kaybı, tutsaklık, düğüm kaosu vb.)
  const ceza = dusman.basarisizlik || { statDegisim: { can: -2 }, mesaj: `${dusman.ad} karşısında geri püskürtüldün (-2 Can).` };
  etkileriUygula(oda, oyuncu, ceza, simdiMs);
  return {
    basarili: false,
    durum: "aktif",
    mesaj: ceza.mesaj || `${dusman.ad} karşısında başarısız oldun.`
  };
}

// ---- Oyuncular Arası Sosyal / İhanet / Yardım Etkileşimleri ----

export function oyuncuEtkilesimUygula(oda, kaynakOyuncu, hedefOyuncu, etkilesimId, simdiMs = Date.now()) {
  const evren = evrenDurumunuHazirla(oda.evren);
  const etk = (evren.oyuncuEtkilesimleri || []).find((x) => x && x.id === etkilesimId);
  if (!etk) return { basarili: false, mesaj: `Etkileşim bulunamadı: ${etkilesimId}` };
  if (!kaynakOyuncu || !hedefOyuncu) return { basarili: false, mesaj: "Oyuncu bulunamadı." };
  if (kaynakOyuncu.id === hedefOyuncu.id) return { basarili: false, mesaj: "Bu etkileşim başka bir gezgine uygulanabilir." };
  if (kaynakOyuncu.dugumId !== hedefOyuncu.dugumId) {
    return { basarili: false, mesaj: "Bu etkileşim için hedef gezginle aynı noktada olmalısın." };
  }
  if (etk.kosul && !kosulSaglandiMi(etk.kosul, oda, kaynakOyuncu)) {
    return { basarili: false, mesaj: "Bu etkileşim için gerekli koşullar sağlanmıyor." };
  }

  // Hedef üzerindeki etkiler
  const hedefEtk = etkileriUygula(oda, hedefOyuncu, {
    statDegisim: etk.hedefStatDegisim,
    paraDegisim: etk.hedefParaDegisim,
    tutsakEt: !!etk.hedefTutsakEt,
    tutsakKaldir: !!etk.hedefTutsakKaldir,
    etiketEkle: etk.hedefEtiketEkle,
    etiketKaldir: etk.hedefEtiketKaldir,
    esyaEkle: etk.hedefEsyaEkle,
    oyuncuTasi: etk.hedefOyuncuTasi
  }, simdiMs);

  // Kaynak ve dünya üzerindeki etkiler
  const kaynakEtk = etkileriUygula(oda, kaynakOyuncu, {
    statDegisim: etk.kaynakStatDegisim,
    paraDegisim: etk.kaynakParaDegisim,
    bayrakEkle: etk.bayrakEkle,
    bayrakKaldir: etk.bayrakKaldir,
    dugumMutasyon: etk.dugumMutasyon,
    dugumAc: etk.dugumAc
  }, simdiMs);

  const sablonMesaj = (typeof etk.mesaj === "string" && etk.mesaj.trim())
    ? etk.mesaj.trim()
    : `{kaynak}, {hedef} üzerinde "${etk.ad || etk.id}" eylemini gerçekleştirdi.`;
  const mesaj = sablonMesaj
    .replace(/\{kaynak\}/g, kaynakOyuncu.ad || kaynakOyuncu.id)
    .replace(/\{hedef\}/g, hedefOyuncu.ad || hedefOyuncu.id)
    .replace(/\{ad\}/g, etk.ad || etk.id);

  // Tüm oyuncular (özellikle hedef) canlı olarak görsün diye anlatıcı notlarına ekle
  evren.anlaticiNotlari = Array.isArray(evren.anlaticiNotlari) ? evren.anlaticiNotlari : [];
  evren.anlaticiNotlari.push({
    id: `an_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    metin: mesaj,
    zaman: simdiIso(simdiMs),
    tur: "etkilesim",
    kaynakId: kaynakOyuncu.id,
    hedefId: hedefOyuncu.id
  });
  if (evren.anlaticiNotlari.length > 40) {
    evren.anlaticiNotlari = evren.anlaticiNotlari.slice(-40);
  }

  const kazanimMesajlari = [
    ...(Array.isArray(hedefEtk.kazanimMesajlari) ? hedefEtk.kazanimMesajlari : []),
    ...(Array.isArray(kaynakEtk.kazanimMesajlari) ? kaynakEtk.kazanimMesajlari : [])
  ];

  return {
    basarili: true,
    mesaj,
    kaynakId: kaynakOyuncu.id,
    hedefId: hedefOyuncu.id,
    ...(kazanimMesajlari.length ? { kazanimMesajlari } : {})
  };
}

export * from "./macera-algoritma.js";

export * from "./macera-evren-katalogu.js";
