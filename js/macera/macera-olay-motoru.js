// js/macera/macera-olay-motoru.js
// 3 kademeli kaos/itibar göstergesine bağlı dinamik ve rastgele olay motoru.
// Olay şeması:
//   { id, tip: "rastgele"|"dinamik", bolge_etiketi?, agirlik, tek_seferlik, tetikleyici?,
//     baslik, metin, secenekler: [{ metin, kosul?, etki?, sonuc_metni }] }
// Etki alanları: kaos, can, maksCan, egca, bilgi, esya_ekle, bayrak_ekle

import { oyuncuDurumNormalizeEt, kaosKademesi, kaosKirp, KAOS_SINIRLARI } from "./macera-durum.js";
import { gezginYerTutuculariCoz } from "./macera-karti.js";

export const OLAY_AYARLARI_VARSAYILAN = {
  adim_basi_rastgele_sans: 0.20,
  arka_arkaya_olay_engeli: 2
};

export const TOMYE_ORNEK_OLAYLARI = [
  // ---------- 3 RASTGELE OLAY ----------
  {
    id: "tomye_tozlu_kitap",
    tip: "rastgele",
    agirlik: 3,
    tek_seferlik: false,
    baslik: "Tömye Kütüphanesi'nde Tozlu Bir Kitap",
    metin: "{isim}, Tömye Kütüphanesi'nin derin raflarında altın varaklı, sırtı çatlamış bir kitaba rastlar. Sayfalarından hafif bir fısıltı yükselir: “{lakap}, bunu okuyan son kişi olmayacak…”",
    secenekler: [
      {
        metin: "Kitabı dikkatle incele ve notlar çıkar",
        etki: { bilgi: 5, kaos: 0 },
        sonuc_metni: "Kitabın kenarındaki kayıp harita notlarını kopyaladın. Zihninde yeni yollar açıldı (+5 Bilgi)."
      },
      {
        metin: "Cebine indir ve iz bırakmadan uzaklaş",
        etki: { egca: 5, kaos: 5 },
        sonuc_metni: "Kitabı eski bir sahafa okutup birkaç egca kaptın. Kütüphane görevlisi arkandan bakakaldı (+5 Egca, +5 Kaos)."
      },
      {
        metin: "Kitabı görevliye teslim et",
        etki: { bilgi: 2, kaos: -5 },
        sonuc_metni: "Görevli minnetle başını salladı ve sana kısa bir ipucu verdi (+2 Bilgi, -5 Kaos)."
      }
    ]
  },
  {
    id: "tomye_blero_fisiltisi",
    tip: "rastgele",
    bolge_etiketi: "Blero",
    agirlik: 2,
    tek_seferlik: false,
    baslik: "Blero'nun Ara Sokaklarında Fısıltı",
    metin: "Blero'nun taş sokaklarında {isim}'in kulağına bir fısıltı çalınır: “Tömye'nin alt katmanında bir kapı aralandı…”",
    secenekler: [
      {
        metin: "Fısıltının peşinden git",
        etki: { bilgi: 4, can: -3, kaos: 5 },
        sonuc_metni: "Karanlık geçitte tökezledin ama gizli kapının yerini öğrendin (+4 Bilgi, -3 Can, +5 Kaos)."
      },
      {
        metin: "Satıcıya birkaç egca ödeyip bilgi satın al",
        kosul: { min_egca: 3 },
        etki: { egca: -3, bilgi: 3, kaos: -5 },
        sonuc_metni: "Satıcı gülümsedi ve fısıltının kaynağını anlattı (-3 Egca, +3 Bilgi, -5 Kaos)."
      },
      {
        metin: "Fısıltıyı görmezden gel ve yoluna devam et",
        etki: { kaos: 0 },
        sonuc_metni: "Ses uzaklaşırken {lakap} sakin adımlarla kalabalığa karıştı."
      }
    ]
  },
  {
    id: "tomye_yegim_ruzgari",
    tip: "rastgele",
    agirlik: 2,
    tek_seferlik: false,
    baslik: "Yegim'in Buzlu Rüzgârı",
    metin: "Yegim'in buzlu rüzgârı aniden bastırır. {isim} donmuş bir köprünün başında bir yolcuya rastlar; yolcunun ateşi neredeyse sönmüştür.",
    secenekler: [
      {
        metin: "Ateşi yolcuyla paylaş ve ısın",
        etki: { can: 8, bilgi: 3, kaos: -5 },
        sonuc_metni: "Yolcu sana eski bir Tömye haritasından bahsetti. İçin ısındı (+8 Can, +3 Bilgi, -5 Kaos)."
      },
      {
        metin: "Rüzgâra karşı zorla ilerle",
        etki: { can: -5, egca: 10, kaos: 5 },
        sonuc_metni: "Köprüyü geçtin ama donmuş bir kesenin içindekileri aldın (-5 Can, +10 Egca, +5 Kaos)."
      },
      {
        metin: "Sığınakta bekle ve dinlen",
        etki: { can: 4, kaos: 0 },
        sonuc_metni: "Fırtına dinene kadar mağarada bekledin ve güç topladın (+4 Can)."
      }
    ]
  },

  // ---------- 1 İYİ / BARIŞÇIL DİNAMİK OLAY (kaos <= -20) ----------
  {
    id: "tomye_iyi_kutuphane_dostu",
    tip: "dinamik",
    agirlik: 5,
    tek_seferlik: true,
    tetikleyici: { min_kaos: -100, maks_kaos: -20, min_bilgi: 0, bayrak_gerekli: "", bayrak_yasak: "" },
    baslik: "Tömye Kütüphanesi'nin Güvenilir Dostu",
    metin: "Kütüphane görevlisi, {isim} ({lakap}) adını duyunca gülümser. “Barışçıl bir gezgin her zaman hoş gelir,” der ve kapıları ardına kadar açar.",
    secenekler: [
      {
        metin: "Ücretsiz yardım ve iyileşme kabul et",
        kosul: { maks_kaos: -20 },
        etki: { can: 15, bilgi: 5, kaos: -5 },
        sonuc_metni: "Görevli yaralarını sardı ve gizli okuma odasının yerini gösterdi (+15 Can, +5 Bilgi, -5 Kaos)."
      },
      {
        metin: "Güvenli geçiş izni iste",
        kosul: { maks_kaos: -20 },
        etki: { bilgi: 3, kaos: -5 },
        sonuc_metni: "Sana mühürlü bir geçiş izni verildi. Kütüphane personeli artık seni tanıyor (+3 Bilgi, -5 Kaos)."
      },
      {
        metin: "Pazarlık edip karşılıklı takas yap",
        kosul: { min_kaos: -19, maks_kaos: 19 },
        etki: { egca: 6, kaos: 0 },
        sonuc_metni: "Görevli nazikçe gülümsedi ama ücretsiz yardım kapıları sana kapalı (+6 Egca)."
      },
      {
        metin: "Kasadan zorla ganimet al",
        kosul: { min_kaos: 20 },
        etki: { egca: 30, kaos: 10 },
        sonuc_metni: "Görevlinin korkulu bakışları altında kasayı boşalttın (+30 Egca, +10 Kaos)."
      }
    ]
  },

  // ---------- 1 ORTALAMA / DENGELİ DİNAMİK OLAY (-19 <= kaos <= +19) ----------
  {
    id: "tomye_dengeli_pazar",
    tip: "dinamik",
    agirlik: 5,
    tek_seferlik: true,
    tetikleyici: { min_kaos: -19, maks_kaos: 19, min_bilgi: 0, bayrak_gerekli: "", bayrak_yasak: "" },
    baslik: "E25 Gölge Pazarı'nda Adil Takas",
    metin: "E25'in gölge pazarında {isim} adlı gezgini fark eden bir tüccar, tezgâhının üstündeki feneri yakıp sana döner: “Ne azizsin ne haydut. O hâlde temiz bir alışveriş yapalım.”",
    secenekler: [
      {
        metin: "Adil takas yap: 5 egca öde, bilgi al",
        kosul: { min_kaos: -19, maks_kaos: 19, min_egca: 5 },
        etki: { egca: -5, bilgi: 5, kaos: 0 },
        sonuc_metni: "Tüccar iki tarafın da memnun kaldığı bir takas yaptı (-5 Egca, +5 Bilgi)."
      },
      {
        metin: "Ücretli bilgi satın al (10 egca)",
        kosul: { min_egca: 10 },
        etki: { egca: -10, bilgi: 8 },
        sonuc_metni: "Tüccar sana Dahrıga kuşağındaki gizli patikayı tarif etti (-10 Egca, +8 Bilgi)."
      },
      {
        metin: "Rüşvet ver ve kendini sıyır (8 egca)",
        kosul: { min_egca: 8 },
        etki: { egca: -8, kaos: 5 },
        sonuc_metni: "Tüccar parayı aldı ve seni sorgulayan gözcüleri uzaklaştırdı (-8 Egca, +5 Kaos)."
      },
      {
        metin: "Tarafsız kal ve uzaklaş",
        kosul: { min_kaos: -19, maks_kaos: 19 },
        etki: { kaos: 0 },
        sonuc_metni: "{lakap} hiçbir tarafa bulaşmadan pazardan çıktı."
      },
      {
        metin: "Barışçıl gezginlere ayrılan ücretsiz yardımı al",
        kosul: { maks_kaos: -20 },
        etki: { can: 10, bilgi: 3, kaos: -5 },
        sonuc_metni: "Tüccar seni barışçıl biri olarak tanıdı ve tezgâhından bir şifa iksiri uzattı (+10 Can, +3 Bilgi)."
      },
      {
        metin: "Sindir ve tezgâhı yağmala",
        kosul: { min_kaos: 20 },
        etki: { egca: 20, kaos: 10 },
        sonuc_metni: "Tüccar geri çekildi; tezgâhtaki egcalar senin oldu (+20 Egca, +10 Kaos)."
      }
    ]
  },

  // ---------- 1 SALDIRGAN / KAOSÇU DİNAMİK OLAY (kaos >= +20) ----------
  {
    id: "tomye_kasoscu_pusu",
    tip: "dinamik",
    agirlik: 5,
    tek_seferlik: true,
    tetikleyici: { min_kaos: 20, maks_kaos: 100, min_bilgi: 0, bayrak_gerekli: "", bayrak_yasak: "" },
    baslik: "Dahrıga Gölgesinde Pusus",
    metin: "Dahrıga'nın ışıyan gölgesinde {isim} ({lakap}) sıkıştırılır. Korkudan titreyen bir gözcü kılıcını çeker: “Seni tanıyoruz kaosçu! Buradan geçemezsin!”",
    secenekler: [
      {
        metin: "Pusuyu boz ve saldırganı sindir",
        kosul: { min_kaos: 20 },
        etki: { can: -5, egca: 35, kaos: 5, esya_ekle: "Dahrıga Taş Kırığı" },
        sonuc_metni: "Gözcüyü silahsız bıraktın ve kesesini aldın (-5 Can, +35 Egca, +5 Kaos, eşya: Dahrıga Taş Kırığı)."
      },
      {
        metin: "Düelloyu kabul et ve ağır ganimet kazan",
        kosul: { min_kaos: 20 },
        etki: { can: -10, egca: 50, kaos: 10, esya_ekle: "Kızıl Mühür Parmağı" },
        sonuc_metni: "Düelloyu kazandın; ganimet ve yaralar senin oldu (-10 Can, +50 Egca, +10 Kaos, eşya: Kızıl Mühür Parmağı)."
      },
      {
        metin: "Karanlıkta kaybolup kaç",
        kosul: { min_kaos: 20 },
        etki: { can: -5, kaos: 0 },
        sonuc_metni: "Gölgelerin arasına karıştın; arkanda yalnızca korku kaldı (-5 Can)."
      },
      {
        metin: "Merhamet dile ve barışçıl yolla ayrıl",
        kosul: { min_kaos: -19, maks_kaos: 19 },
        etki: { kaos: -5 },
        sonuc_metni: "Gözcü sana güvenmedi ama yol vermeye razı oldu (-5 Kaos)."
      },
      {
        metin: "Barış teklif et ve yardım iste",
        kosul: { maks_kaos: -20 },
        etki: { can: 10, bilgi: 3, kaos: -5 },
        sonuc_metni: "Gözcü gülümsedi ve sana emniyetli bir yol gösterdi (+10 Can, +3 Bilgi, -5 Kaos)."
      }
    ]
  }
];

export function olayAyarNormalizeEt(ayarlar) {
  const a = (ayarlar && typeof ayarlar === "object") ? ayarlar : {};
  const sans = Number(a.adim_basi_rastgele_sans);
  const engel = Number(a.arka_arkaya_olay_engeli);
  return {
    adim_basi_rastgele_sans: Number.isFinite(sans) ? Math.max(0, Math.min(1, sans)) : OLAY_AYARLARI_VARSAYILAN.adim_basi_rastgele_sans,
    arka_arkaya_olay_engeli: Number.isFinite(engel) ? Math.max(0, Math.floor(engel)) : OLAY_AYARLARI_VARSAYILAN.arka_arkaya_olay_engeli
  };
}

function isaretliSayi(deger) {
  const n = Number(deger);
  return `${n >= 0 ? "+" : ""}${n}`;
}

function bolgeEslesiyorMu(olay, aktifBolgeEtiketi) {
  const etiket = String((olay && olay.bolge_etiketi) || "").trim().toLocaleLowerCase("tr-TR");
  if (!etiket) return true;
  const hedef = String(aktifBolgeEtiketi || "").trim().toLocaleLowerCase("tr-TR");
  if (!hedef) return false;
  return hedef === etiket || hedef.includes(etiket) || etiket.includes(hedef);
}

export function olayKullanildiMi(olay, oyuncu) {
  if (!olay || !oyuncu) return false;
  const bayraklar = Array.isArray(oyuncu.bayraklar) ? oyuncu.bayraklar : [];
  return bayraklar.includes(`olay_${olay.id}`);
}

// Yeni nesil olay şeması: tip alanı "rastgele" veya "dinamik" olan olaylar.
// Eski v2 olayları (tip alanı olmayan, statEsik/riskli kullanan) bu motora girmez.
export function olaySemaUygunMu(olay) {
  return !!(olay && typeof olay === "object" && olay.id && (olay.tip === "rastgele" || olay.tip === "dinamik"));
}

export function olayTetiklenirMi(olay, oyuncuGirdi, aktifBolgeEtiketi = "") {
  if (!olaySemaUygunMu(olay) || olay.tip !== "dinamik") return false;
  const oyuncu = oyuncuDurumNormalizeEt(oyuncuGirdi);
  const tetik = olay.tetikleyici || {};
  if (typeof tetik.min_kaos === "number" && oyuncu.kaos < tetik.min_kaos) return false;
  if (typeof tetik.maks_kaos === "number" && oyuncu.kaos > tetik.maks_kaos) return false;
  if (typeof tetik.min_bilgi === "number" && oyuncu.bilgi < tetik.min_bilgi) return false;
  if (tetik.bayrak_gerekli && !oyuncu.bayraklar.includes(tetik.bayrak_gerekli)) return false;
  if (tetik.bayrak_yasak && oyuncu.bayraklar.includes(tetik.bayrak_yasak)) return false;
  if (!bolgeEslesiyorMu(olay, aktifBolgeEtiketi)) return false;
  if (olay.tek_seferlik && olayKullanildiMi(olay, oyuncu)) return false;
  return true;
}

// Seçenek koşulunu değerlendirir; kilitliyse Türkçe gerekçe döndürür.
export function secenekKosulu(secenek, oyuncuGirdi) {
  const oyuncu = oyuncuDurumNormalizeEt(oyuncuGirdi);
  const kosul = (secenek && secenek.kosul && typeof secenek.kosul === "object") ? secenek.kosul : {};
  const nedenler = [];
  const minK = typeof kosul.min_kaos === "number" ? kosul.min_kaos : null;
  const maksK = typeof kosul.maks_kaos === "number" ? kosul.maks_kaos : null;

  if (minK !== null || maksK !== null) {
    const altIhlal = minK !== null && oyuncu.kaos < minK;
    const ustIhlal = maksK !== null && oyuncu.kaos > maksK;
    if (altIhlal || ustIhlal) {
      if (minK !== null && minK >= KAOS_SINIRLARI.kasoscu && (maksK === null || maksK > KAOS_SINIRLARI.kasoscu)) {
        nedenler.push(`[Gereken Kaos: ${isaretliSayi(minK)}]`);
      } else if (maksK !== null && maksK <= KAOS_SINIRLARI.iyi && (minK === null || minK < KAOS_SINIRLARI.iyi)) {
        nedenler.push(`[Barışçıl Gezginler İçin: <= ${maksK}]`);
      } else if (minK !== null && maksK !== null && minK >= -19 && maksK <= 19) {
        nedenler.push(`[Dengeli Gezginler İçin: ${isaretliSayi(minK)} ile ${isaretliSayi(maksK)} arası]`);
      } else {
        const parca = [];
        if (minK !== null && altIhlal) parca.push(`>= ${isaretliSayi(minK)}`);
        if (maksK !== null && ustIhlal) parca.push(`<= ${isaretliSayi(maksK)}`);
        nedenler.push(`[Gereken Kaos: ${parca.join(" ve ")}]`);
      }
    }
  }
  if (typeof kosul.min_bilgi === "number" && oyuncu.bilgi < kosul.min_bilgi) {
    nedenler.push(`[Gereken Bilgi: ${kosul.min_bilgi}]`);
  }
  if (typeof kosul.min_egca === "number" && oyuncu.egca < kosul.min_egca) {
    nedenler.push(`[Gereken Egca: ${kosul.min_egca}]`);
  }
  if (kosul.esya_gerekli) {
    const istenen = String(kosul.esya_gerekli);
    const varMi = oyuncu.envanter.some((e) => (e && typeof e === "object" ? (e.id === istenen || e.ad === istenen) : e === istenen))
      || oyuncu.beyazTasEsyalari.some((e) => (e && typeof e === "object" ? (e.id === istenen || e.ad === istenen) : e === istenen));
    if (!varMi) nedenler.push(`[Gereken Eşya: ${istenen}]`);
  }
  return { uygun: nedenler.length === 0, kilitNedeni: nedenler.join(" ") };
}

function esyaNesnesineCevir(esya) {
  if (esya && typeof esya === "object") {
    const ad = String(esya.ad || esya.id || "Olay Eşyası").trim().slice(0, 80);
    return {
      id: String(esya.id || `olay_esya_${ad.toLocaleLowerCase("tr-TR").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || Date.now().toString(36)}`),
      ad,
      rezonans: typeof esya.rezonans === "number" ? esya.rezonans : 1,
      aciklama: String(esya.aciklama || "Dinamik olaydan kazanıldı.").slice(0, 160)
    };
  }
  const ad = String(esya || "").trim().slice(0, 80);
  if (!ad) return null;
  const slug = ad.toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşü]/g, (h) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" }[h] || h))
    .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
  return { id: `olay_esya_${slug || Date.now().toString(36)}`, ad, rezonans: 1, aciklama: "Dinamik olaydan kazanıldı." };
}

export function olayMetniniCoz(metin, oyuncu) {
  return gezginYerTutuculariCoz(metin, oyuncu && oyuncu.evrenGezerKarti);
}

// Seçenek etkilerini oyuncu durumuna uygular; oyuncu nesnesini yerinde günceller.
export function secenekEtkileriUygula(oyuncuGirdi, etki = {}) {
  const oyuncu = oyuncuDurumNormalizeEt(oyuncuGirdi);
  const degisimler = [];
  if (!etki || typeof etki !== "object") return { oyuncu, degisimler };

  if (typeof etki.kaos === "number" && etki.kaos !== 0) {
    const eski = oyuncu.kaos;
    oyuncu.kaos = kaosKirp(eski + etki.kaos);
    if (oyuncu.kaos !== eski) degisimler.push(`Kaos ${isaretliSayi(oyuncu.kaos - eski)}`);
  }
  if (typeof etki.maksCan === "number" && etki.maksCan !== 0) {
    oyuncu.maksCan = Math.max(1, oyuncu.maksCan + etki.maksCan);
    oyuncu.maxCan = oyuncu.maksCan;
    degisimler.push(`Maks Can ${isaretliSayi(etki.maksCan)}`);
  }
  if (typeof etki.can === "number" && etki.can !== 0) {
    const eski = oyuncu.can;
    oyuncu.can = Math.max(0, Math.min(oyuncu.maksCan, eski + etki.can));
    if (oyuncu.can !== eski) degisimler.push(`Can ${isaretliSayi(oyuncu.can - eski)}`);
  }
  if (typeof etki.egca === "number" && etki.egca !== 0) {
    const eski = oyuncu.egca;
    oyuncu.egca = Math.max(0, eski + etki.egca);
    if (oyuncu.egca !== eski) degisimler.push(`Egca ${isaretliSayi(oyuncu.egca - eski)}`);
  }
  if (typeof etki.bilgi === "number" && etki.bilgi !== 0) {
    const eski = oyuncu.bilgi;
    oyuncu.bilgi = Math.max(0, eski + etki.bilgi);
    if (oyuncu.bilgi !== eski) degisimler.push(`Bilgi ${isaretliSayi(oyuncu.bilgi - eski)}`);
  }
  if (etki.esya_ekle !== undefined && etki.esya_ekle !== null) {
    const liste = Array.isArray(etki.esya_ekle) ? etki.esya_ekle : [etki.esya_ekle];
    for (const ham of liste) {
      const esya = esyaNesnesineCevir(ham);
      if (!esya) continue;
      const varMi = oyuncu.envanter.some((e) => e && typeof e === "object" && e.id === esya.id);
      if (!varMi) {
        oyuncu.envanter.push({ ...esya });
        degisimler.push(`Eşya: ${esya.ad}`);
      }
      const esyaVarMi = oyuncu.beyazTasEsyalari.some((e) => e && typeof e === "object" && e.id === esya.id);
      if (!esyaVarMi) oyuncu.beyazTasEsyalari.push({ ...esya });
    }
  }
  if (etki.bayrak_ekle !== undefined && etki.bayrak_ekle !== null) {
    const liste = Array.isArray(etki.bayrak_ekle) ? etki.bayrak_ekle : [etki.bayrak_ekle];
    for (const ham of liste) {
      const ad = typeof ham === "string" ? ham.trim() : "";
      if (ad && !oyuncu.bayraklar.includes(ad)) {
        oyuncu.bayraklar.push(ad);
        degisimler.push(`Bayrak: ${ad}`);
      }
    }
  }

  // Üst seviye alanları statlarla senkronla
  oyuncu.statlar.can = oyuncu.can;
  oyuncu.statlar.bilgi = oyuncu.bilgi;
  oyuncu.statlar.egca = oyuncu.egca;
  oyuncu.statlar.beyazTasEnerjisi = oyuncu.beyazTas.enerji;
  return { oyuncu, degisimler };
}

function agirlikliSec(liste, rastgele = Math.random) {
  const adaylar = (Array.isArray(liste) ? liste : []).filter((o) => o && o.id);
  if (!adaylar.length) return null;
  const toplam = adaylar.reduce((t, o) => t + Math.max(0, Number(o.agirlik) || 1), 0);
  if (toplam <= 0) return adaylar[Math.floor(rastgele() * adaylar.length) % adaylar.length];
  let zar = rastgele() * toplam;
  for (const o of adaylar) {
    zar -= Math.max(0, Number(o.agirlik) || 1);
    if (zar < 0) return o;
  }
  return adaylar[adaylar.length - 1];
}

export class OlayMotoru {
  // motor: MaceraMotoru örneği (odaGetir, sablonGetir, oyuncuGetir, depo.oyuncuGuncelle kullanır)
  constructor(motor, secenekler = {}) {
    this.motor = motor;
    this.rastgele = typeof secenekler.rastgele === "function" ? secenekler.rastgele : Math.random;
  }

  async _baglam(odaKod, oyuncuId) {
    if (!odaKod) throw new Error("Oda kodu gerekli.");
    const oda = await this.motor.odaGetir(odaKod);
    if (!oda) throw new Error(`Oda bulunamadı: ${odaKod}`);
    let sablon = null;
    if (oda.sablonId) {
      try { sablon = await this.motor.sablonGetir(oda.sablonId); } catch { sablon = null; }
    }
    const oyuncu = (await this.motor.oyuncuGetir(odaKod, oyuncuId)) || (oda.oyuncular && oda.oyuncular[oyuncuId]) || null;
    return { oda, sablon, oyuncu };
  }

  olaylariGetir(oda, sablon) {
    const ham = (sablon && Array.isArray(sablon.olaylar) && sablon.olaylar.length)
      ? sablon.olaylar
      : ((oda && oda.evren && Array.isArray(oda.evren.olaylar)) ? oda.evren.olaylar : []);
    return ham.filter(olaySemaUygunMu);
  }

  ayarlariGetir(oda, sablon) {
    return olayAyarNormalizeEt(
      (sablon && sablon.olay_ayarlari) || (oda && oda.evren && oda.evren.olay_ayarlari) || OLAY_AYARLARI_VARSAYILAN
    );
  }

  olaySecenekleriHazirla(olay, oyuncu) {
    const secenekler = Array.isArray(olay && olay.secenekler) ? olay.secenekler : [];
    return secenekler.map((sec, index) => {
      const kontrol = secenekKosulu(sec, oyuncu);
      return {
        index,
        metin: olayMetniniCoz(sec && sec.metin, oyuncu),
        sonucMetni: olayMetniniCoz(sec && sec.sonuc_metni, oyuncu),
        etki: (sec && sec.etki) || {},
        kosul: (sec && sec.kosul) || {},
        kilitli: !kontrol.uygun,
        kilitNedeni: kontrol.kilitNedeni
      };
    });
  }

  _sonucKarti(olay, oyuncu, tip) {
    return {
      tetiklendi: true,
      tip,
      olay,
      olayId: olay.id,
      baslik: olay.baslik || olay.ad || olay.id,
      metin: olayMetniniCoz(olay.metin || olay.ad || "", oyuncu),
      secenekler: this.olaySecenekleriHazirla(olay, oyuncu),
      kaos: oyuncu.kaos,
      kademe: kaosKademesi(oyuncu.kaos)
    };
  }

  // Oyuncu haritada bir düğüme ilerlediğinde çağrılır.
  // Önce tetikleyicisi tutan dinamik olayı, yoksa engel aşıldıysa zar atıp rastgele olayı açar.
  async adimKontrol(aktifBolgeEtiketi, odaKod, oyuncuId) {
    const { oda, sablon, oyuncu } = await this._baglam(odaKod, oyuncuId);
    if (!oyuncu) return { tetiklendi: false, sebep: "Oyuncu bulunamadı." };
    const durum = oyuncuDurumNormalizeEt(oyuncu, oda.evren || {});
    const olaylar = this.olaylariGetir(oda, sablon);

    // 1) Dinamik olaylar (tetikleyici aralık ve bayrak koşulları)
    const dinamik = olaylar.find((o) => olayTetiklenirMi(o, durum, aktifBolgeEtiketi));
    if (dinamik) {
      await this._oyuncuKaydet(odaKod, oyuncuId, { ...durum, olayAdimSayaci: 0 }, oda);
      return this._sonucKarti(dinamik, durum, "dinamik");
    }

    // 2) Rastgele olaylar (arka arkaya engel + adım başı şans)
    const ayarlar = this.ayarlariGetir(oda, sablon);
    const adim = (Number(durum.olayAdimSayaci) || 0) + 1;
    const engelAsildi = adim > ayarlar.arka_arkaya_olay_engeli;
    if (engelAsildi && this.rastgele() < ayarlar.adim_basi_rastgele_sans) {
      const adaylar = olaylar.filter((o) => o.tip === "rastgele"
        && !(o.tek_seferlik && olayKullanildiMi(o, durum))
        && bolgeEslesiyorMu(o, aktifBolgeEtiketi));
      const secim = agirlikliSec(adaylar, this.rastgele);
      if (secim) {
        await this._oyuncuKaydet(odaKod, oyuncuId, { ...durum, olayAdimSayaci: 0 }, oda);
        return this._sonucKarti(secim, durum, "rastgele");
      }
    }

    // Tetiklenmedi: adım sayacını ilerlet (kalıcı olay sayacı)
    await this._oyuncuKaydet(odaKod, oyuncuId, { ...durum, olayAdimSayaci: adim }, oda);
    return { tetiklendi: false, sebep: "Bu adımda olay tetiklenmedi.", adimSayaci: adim, kademe: kaosKademesi(durum.kaos) };
  }

  _degisiklikPaketi(oyuncu) {
    return {
      statlar: oyuncu.statlar,
      can: oyuncu.can,
      maksCan: oyuncu.maksCan,
      maxCan: oyuncu.maksCan,
      egca: oyuncu.egca,
      bilgi: oyuncu.bilgi,
      kaos: oyuncu.kaos,
      envanter: oyuncu.envanter,
      bayraklar: oyuncu.bayraklar,
      beyazTas: oyuncu.beyazTas,
      beyazTasEsyalari: oyuncu.beyazTasEsyalari,
      evrenGezerKarti: oyuncu.evrenGezerKarti,
      olayAdimSayaci: oyuncu.olayAdimSayaci
    };
  }

  async _oyuncuKaydet(odaKod, oyuncuId, oyuncu, oda) {
    const depo = this.motor.depo;
    if (!depo || typeof depo.oyuncuGuncelle !== "function") throw new Error("Depo oyuncu güncellemeyi desteklemiyor.");
    return depo.oyuncuGuncelle(odaKod, oyuncuId, this._degisiklikPaketi(oyuncu));
  }

  // Seçilen seçeneğin etkilerini uygular ve kalıcı olarak oyuncu kaydına yazar.
  async secenekUygula(odaKod, oyuncuId, olayId, secenekIndex) {
    const { oda, sablon, oyuncu } = await this._baglam(odaKod, oyuncuId);
    if (!oyuncu) return { uygulandi: false, sebep: "Oyuncu bulunamadı." };
    const olaylar = this.olaylariGetir(oda, sablon);
    const olay = olaylar.find((o) => String(o.id) === String(olayId));
    if (!olay) return { uygulandi: false, sebep: "Olay bulunamadı." };
    const secenekler = Array.isArray(olay.secenekler) ? olay.secenekler : [];
    const secimIndex = Number(secenekIndex);
    const secenek = secenekler[secimIndex];
    if (!secenek) return { uygulandi: false, sebep: "Seçenek bulunamadı." };

    const durum = oyuncuDurumNormalizeEt(oyuncu, oda.evren || {});
    if (olay.tek_seferlik && olayKullanildiMi(olay, durum)) {
      return { uygulandi: false, sebep: "Bu olay zaten tamamlandı." };
    }
    const kontrol = secenekKosulu(secenek, durum);
    if (!kontrol.uygun) return { uygulandi: false, sebep: kontrol.kilitNedeni || "Koşullar sağlanmadı." };

    const etki = { ...((secenek && secenek.etki) || {}) };
    if (olay.tek_seferlik) {
      const bayrak = `olay_${olay.id}`;
      const mevcut = Array.isArray(etki.bayrak_ekle) ? etki.bayrak_ekle : (etki.bayrak_ekle ? [etki.bayrak_ekle] : []);
      if (!mevcut.includes(bayrak)) mevcut.push(bayrak);
      etki.bayrak_ekle = mevcut;
    }
    const uygulama = secenekEtkileriUygula(durum, etki);
    const guncel = uygulama.oyuncu;
    guncel.olayAdimSayaci = 0;
    await this._oyuncuKaydet(odaKod, oyuncuId, guncel, oda);

    return {
      uygulandi: true,
      olayId: olay.id,
      secenekIndex: secimIndex,
      sonucMetni: olayMetniniCoz(secenek.sonuc_metni || "", guncel),
      degisimler: uygulama.degisimler,
      kaos: guncel.kaos,
      kademe: kaosKademesi(guncel.kaos),
      oyuncu: guncel
    };
  }
}

export default { OlayMotoru, TOMYE_ORNEK_OLAYLARI, OLAY_AYARLARI_VARSAYILAN, olaySemaUygunMu, olayTetiklenirMi, secenekKosulu, secenekEtkileriUygula, olayMetniniCoz, olayAyarNormalizeEt, agirlikliSec };
