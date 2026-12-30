// js/macera/macera-durum.js
// EvrenGezer oyuncu durum (state) şeması ve 3 kademeli kaos göstergesi yardımcıları.
// İleride eklenecek Envanter, Egca, Bilgi Puanı (Fog of War yarıçapı), Keşif Sisi ve
// Evrenyazar Beyaz Taş Enerjisi / reenkarnasyon sistemleri için genişletilebilir alanlar içerir.

import { evrenGezerKartiNormalizeEt } from "./macera-karti.js";

export const KAOS_SINIRLARI = { iyi: -20, kasoscu: 20 };
export const CEKIRDEK_STAT_ADLARI = ["can", "guc", "bilgi", "beyazTasEnerjisi"];

export function beyazTasVarsayilan() {
  return { aktif: false, enerji: 100, maksEnerji: 100, reenkarnasyonModu: false };
}

export function oyuncuDurumVarsayilanlari() {
  return {
    evrenGezerKarti: null,
    can: 100,
    maksCan: 100,
    egca: 0,
    bilgi: 0,
    kaos: 0,
    envanter: [],
    bayraklar: [],
    beyazTas: beyazTasVarsayilan(),
    olayAdimSayaci: 0
  };
}

function sayi(deger, varsayilan) {
  return typeof deger === "number" && Number.isFinite(deger) ? deger : varsayilan;
}

// Verilen değerlerden ilk sonlu sayıyı döndürür; hiçbiri yoksa null.
function ilkSayi(...degerler) {
  for (const deger of degerler) {
    if (typeof deger === "number" && Number.isFinite(deger)) return deger;
  }
  return null;
}

function kopya(v) {
  return v === undefined ? null : JSON.parse(JSON.stringify(v));
}

export function kaosKirp(deger) {
  return Math.max(-100, Math.min(100, Math.round(sayi(Number(deger), 0))));
}

// 3 ana kademe: iyi/barışçıl (kaos <= -20), dengeli (-19..+19), saldırgan/kaosçu (kaos >= +20)
export function kaosKademesi(kaos) {
  const deger = kaosKirp(kaos);
  if (deger <= KAOS_SINIRLARI.iyi) {
    return {
      id: "iyi",
      kademe: 0,
      ad: "İyi / Barışçıl",
      kisa: "Barışçıl",
      aciklama: "NPC'ler sana güvenir. Ücretsiz yardım, iyileşme, ipucu ve güvenli geçiş açılır; ganimet kısıtlıdır.",
      deger
    };
  }
  if (deger >= KAOS_SINIRLARI.kasoscu) {
    return {
      id: "kasoscu",
      kademe: 2,
      ad: "Saldırgan / Kaosçu",
      kisa: "Kaosçu",
      aciklama: "NPC'ler senden korkar. Pusu, düello ve kaçış olayları açılır; yardım kilitlenir, ganimet yüksektir.",
      deger
    };
  }
  return {
    id: "dengeli",
    kademe: 1,
    ad: "Ortalama / Dengeli",
    kisa: "Dengeli",
    aciklama: "NPC'ler mesafeli ama ticari yaklaşır. Adil takas, ücretli bilgi, rüşvet ve tarafsız sıyrılma açılır.",
    deger
  };
}

// Oyuncu kaydını yeni durum alanlarıyla normalize eder; eski kayıtlarla geriye dönük uyumludur.
// statlar.can <-> can, statlar.egca <-> egca, statlar.bilgi <-> bilgi ve
// statlar.beyazTasEnerjisi <-> beyazTas.enerji alanları senkron tutulur.
export function oyuncuDurumNormalizeEt(oyuncuGirdi, sablon = {}) {
  const o = (oyuncuGirdi && typeof oyuncuGirdi === "object") ? { ...oyuncuGirdi } : {};
  const varsayilan = oyuncuDurumVarsayilanlari();
  const baslangic = (sablon && sablon.baslangicStatlari) || {};

  const ozgunStatlar = (o.statlar && typeof o.statlar === "object") ? { ...o.statlar } : {};
  const statlar = { ...baslangic, ...ozgunStatlar };
  for (const stat of CEKIRDEK_STAT_ADLARI) {
    if (typeof statlar[stat] !== "number") statlar[stat] = 0;
  }
  const acikOpsiyonel = Array.isArray(sablon && sablon.acikOpsiyonelStatlar) ? sablon.acikOpsiyonelStatlar : [];
  for (const stat of acikOpsiyonel) {
    if (typeof statlar[stat] !== "number") statlar[stat] = 0;
  }

  // Maksimum can
  const hamMaksCan = ilkSayi(o.maksCan, o.maxCan, sablon && sablon.maksimumCan);
  const maksCan = Math.max(1, Math.round(hamMaksCan !== null && hamMaksCan > 0 ? hamMaksCan : varsayilan.maksCan));

  // Can, Bilgi, Egca: önce özgün stat (eski kayıtların kaynağı), sonra üst seviye alan, sonra şablon
  const can = Math.min(maksCan, Math.max(0, Math.round(ilkSayi(ozgunStatlar.can, o.can, statlar.can, varsayilan.can))));
  const bilgi = Math.max(0, Math.round(ilkSayi(ozgunStatlar.bilgi, o.bilgi, statlar.bilgi, varsayilan.bilgi)));
  const egca = Math.max(0, Math.round(ilkSayi(ozgunStatlar.egca, o.egca, statlar.egca, varsayilan.egca) * 100) / 100);

  // Beyaz Taş (Evrenyazar opsiyonel beyaz taş enerjisi / reenkarnasyon için genişletilebilir)
  const btGirdi = (o.beyazTas && typeof o.beyazTas === "object") ? o.beyazTas : {};
  const enerji = ilkSayi(btGirdi.enerji, statlar.beyazTasEnerjisi, varsayilan.beyazTas.enerji);
  const maksEnerji = Math.max(1, sayi(btGirdi.maksEnerji, varsayilan.beyazTas.maksEnerji));
  const beyazTas = {
    aktif: !!btGirdi.aktif,
    enerji: Math.max(0, Math.min(maksEnerji, Math.round(enerji * 100) / 100)),
    maksEnerji,
    reenkarnasyonModu: !!btGirdi.reenkarnasyonModu
  };

  const envanter = Array.isArray(o.envanter) ? kopya(o.envanter) : [];
  const bayraklar = [];
  if (Array.isArray(o.bayraklar)) {
    for (const b of o.bayraklar) {
      const ad = typeof b === "string" ? b.trim() : "";
      if (ad && !bayraklar.includes(ad)) bayraklar.push(ad);
    }
  }

  // Statları üst seviye alanlarla eşitle
  statlar.can = can;
  statlar.bilgi = bilgi;
  statlar.egca = egca;
  statlar.beyazTasEnerjisi = beyazTas.enerji;

  const kart = evrenGezerKartiNormalizeEt(o.evrenGezerKarti);

  return {
    ...o,
    ad: o.ad || "Oyuncu",
    id: o.id,
    statlar,
    can,
    maksCan,
    maxCan: maksCan,
    egca,
    bilgi,
    kaos: kaosKirp(o.kaos),
    envanter,
    bayraklar,
    beyazTas,
    evrenGezerKarti: kart,
    olayAdimSayaci: Math.max(0, Math.floor(sayi(o.olayAdimSayaci, 0))),
    etiketler: Array.isArray(o.etiketler) ? [...o.etiketler] : [],
    haritaKilidi: !!o.haritaKilidi,
    beyazTasEsyalari: Array.isArray(o.beyazTasEsyalari) ? kopya(o.beyazTasEsyalari) : [],
    fisiltiKanaliId: o.fisiltiKanaliId || null
  };
}

// Var olan oyuncu nesnesini yerinde senkronlar (Worker / depo mutasyonlarından sonra).
export function oyuncuDurumSenkronla(oyuncu, sablon = {}) {
  if (!oyuncu || typeof oyuncu !== "object") return oyuncu;
  return Object.assign(oyuncu, oyuncuDurumNormalizeEt(oyuncu, sablon));
}

export default { oyuncuDurumVarsayilanlari, oyuncuDurumNormalizeEt, oyuncuDurumSenkronla, kaosKademesi, kaosKirp, beyazTasVarsayilan, KAOS_SINIRLARI };
