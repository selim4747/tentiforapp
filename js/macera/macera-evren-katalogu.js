// js/macera/macera-evren-katalogu.js
// Macera evren kataloğu: hazır evrenlerin seçilebilir olması,
// kullanıcı evrenlerinin yayınlanabilir/geliştirilebilir olması,
// tek oyunluk (oda bazlı) değişiklikler ve başka evren haritası kullanımı.
// Harici bağımlılık yok; saf ES6.

import { senaryoBul, HAZIR_SENARYOLAR } from "./macera-senaryolar.js";
import { haritayiMaceraVerisineCevir } from "./macera-harita-baglanti.js";

export function hazirEvrenleriGetir() {
  return (HAZIR_SENARYOLAR || []).map((s) => ({
    ...s,
    secilebilir: true,
    gelistirilebilir: false,
    kaynak: "hazir",
    tur: "hazir"
  }));
}

export function hazirEvrenSec(id) {
  const s = senaryoBul(id);
  if (!s) return null;
  return { ...s, secilebilir: true, kaynak: "hazir" };
}

export function evrenSecilebilirMi(evren) {
  if (!evren || typeof evren !== "object") return false;
  if (evren.secilebilir === true) return true;
  if (evren.kaynak === "hazir") return true;
  return false;
}

export function evrenYayinla(taslak = {}, meta = {}) {
  const id = meta.id || taslak.id || `evren_${Date.now().toString(36)}`;
  const ad = meta.ad || taslak.ad || "Adsız Evren";
  return {
    ...taslak,
    id,
    ad,
    aciklama: meta.aciklama || taslak.aciklama || "",
    secilebilir: true,
    gelistirilebilir: true,
    kaynak: "kullanici",
    tur: "kullanici",
    yayinTarihi: new Date().toISOString(),
    gelistirmeGecmisi: Array.isArray(taslak.gelistirmeGecmisi) ? taslak.gelistirmeGecmisi : []
  };
}

export function evrenGelistir(evren = {}, degisiklikler = {}) {
  const gecmis = Array.isArray(evren.gelistirmeGecmisi) ? [...evren.gelistirmeGecmisi] : [];
  gecmis.push({ zaman: new Date().toISOString(), degisiklikler: JSON.parse(JSON.stringify(degisiklikler || {})) });
  const yeni = { ...evren, ...degisiklikler, gelistirmeGecmisi: gecmis };
  if (typeof degisiklikler.ad === "string") yeni.ad = degisiklikler.ad;
  if (typeof degisiklikler.aciklama === "string") yeni.aciklama = degisiklikler.aciklama;
  if (Array.isArray(degisiklikler.dugumler)) yeni.dugumler = JSON.parse(JSON.stringify(degisiklikler.dugumler));
  if (Array.isArray(degisiklikler.olaylar)) yeni.olaylar = JSON.parse(JSON.stringify(degisiklikler.olaylar));
  if (Array.isArray(degisiklikler.npcler)) yeni.npcler = JSON.parse(JSON.stringify(degisiklikler.npcler));
  if (Array.isArray(degisiklikler.dusmanlar)) yeni.dusmanlar = JSON.parse(JSON.stringify(degisiklikler.dusmanlar));
  if (Array.isArray(degisiklikler.gorevler)) yeni.gorevler = JSON.parse(JSON.stringify(degisiklikler.gorevler));
  if (degisiklikler.baslangicStatlari && typeof degisiklikler.baslangicStatlari === "object") {
    yeni.baslangicStatlari = { ...(evren.baslangicStatlari || {}), ...degisiklikler.baslangicStatlari };
  }
  if (degisiklikler.haritalar && typeof degisiklikler.haritalar === "object") {
    yeni.haritalar = JSON.parse(JSON.stringify(degisiklikler.haritalar));
  }
  if (degisiklikler.aktifHaritaId) yeni.aktifHaritaId = degisiklikler.aktifHaritaId;
  return yeni;
}

export function tekOyunlukDegisiklikUygula(sablon = {}, degisiklikler = {}) {
  // Oda (tek oyun) bazında kopya üzerinde değişiklik; şablonu bozmaz.
  const kopya = JSON.parse(JSON.stringify(sablon || {}));
  kopya._tekOyunlukDegisiklikler = JSON.parse(JSON.stringify(degisiklikler || {}));
  // Stat başlangıç değişiklikleri
  if (degisiklikler.baslangicStatlari && typeof degisiklikler.baslangicStatlari === "object") {
    kopya.baslangicStatlari = { ...(kopya.baslangicStatlari || {}), ...degisiklikler.baslangicStatlari };
  }
  if (typeof degisiklikler.baslangicDugumuId === "string") {
    kopya.baslangicDugumuId = degisiklikler.baslangicDugumuId;
  }
  if (Array.isArray(degisiklikler.oyuncular)) {
    kopya.oyuncular = JSON.parse(JSON.stringify(degisiklikler.oyuncular));
  }
  // Düğüm durum başlangıç değişiklikleri
  if (degisiklikler.dugumBaslangicDurumlari && typeof degisiklikler.dugumBaslangicDurumlari === "object") {
    kopya.dugumBaslangicDurumlari = { ...degisiklikler.dugumBaslangicDurumlari };
  }
  // Olay ekleme
  if (Array.isArray(degisiklikler.ekOlaylar)) {
    kopya.olaylar = Array.isArray(kopya.olaylar) ? kopya.olaylar.concat(JSON.parse(JSON.stringify(degisiklikler.ekOlaylar))) : JSON.parse(JSON.stringify(degisiklikler.ekOlaylar));
  }
  return kopya;
}

export function haritaKullan(hedefEvren = {}, kaynakEvren = null, haritaId = null) {
  // Başka bir evrenin haritasını hedef evrene uygula.
  if (!kaynakEvren || typeof kaynakEvren !== "object") return hedefEvren;
  const kopya = JSON.parse(JSON.stringify(hedefEvren || {}));
  if (kaynakEvren.haritalar && typeof kaynakEvren.haritalar === "object") {
    kopya.haritalar = JSON.parse(JSON.stringify(kaynakEvren.haritalar));
  }
  if (Array.isArray(kaynakEvren.dugumler)) {
    kopya.dugumler = JSON.parse(JSON.stringify(kaynakEvren.dugumler));
    kopya.dugumIndex = Object.fromEntries(kopya.dugumler.map((d) => [d.id, d]));
  }
  if (haritaId) kopya.aktifHaritaId = haritaId;
  else if (kaynakEvren.aktifHaritaId) kopya.aktifHaritaId = kaynakEvren.aktifHaritaId;
  kopya.haritaKaynagi = kaynakEvren.id || kaynakEvren.ad || null;
  return kopya;
}

export function haritaIceAktar(haritaVerisi) {
  // Site haritasını macera verisine çevir (haritayiMaceraVerisineCevir sarmalayıcısı)
  try {
    return haritayiMaceraVerisineCevir(haritaVerisi);
  } catch (e) {
    return null;
  }
}

export function secilebilirEvrenleriFiltrele(liste = []) {
  return (Array.isArray(liste) ? liste : []).filter((e) => evrenSecilebilirMi(e));
}

export default {
  hazirEvrenleriGetir,
  hazirEvrenSec,
  evrenSecilebilirMi,
  evrenYayinla,
  evrenGelistir,
  tekOyunlukDegisiklikUygula,
  haritaKullan,
  haritaIceAktar,
  secilebilirEvrenleriFiltrele
};
