// js/macera/macera-karti.js
// EvrenGezer Kartı (eğlence amaçlı, kozmetik ve isteğe bağlı kimlik kartı).
// Alan normalizasyonu, renk paleti, canvas PNG üretimi ve indirme yardımcıları.
// Oyun mekaniklerini etkilemez.

export const TAS_RENKLERI = [
  { id: "beyaz", ad: "Beyaz", ana: "#F2F6FF", parlak: "#BFD8FF", koyu: "#7E9CC4" },
  { id: "kirmizi", ad: "Kırmızı", ana: "#FF5A5A", parlak: "#FF9A8B", koyu: "#8C1F1F" },
  { id: "siyah", ad: "Siyah", ana: "#3B4252", parlak: "#8892A8", koyu: "#0D1017" },
  { id: "mavi", ad: "Mavi", ana: "#4AA8FF", parlak: "#8FD0FF", koyu: "#123E6B" },
  { id: "zumrut", ad: "Zümrüt", ana: "#2FD08A", parlak: "#8AF0C0", koyu: "#0F4D33" },
  { id: "altin", ad: "Altın", ana: "#E8B64C", parlak: "#FFE08A", koyu: "#6E4A0E" }
];

export const VARSAYILAN_TAS_RENGI = "beyaz";

export function tasRengiBul(id) {
  const aranan = String(id || "").trim().toLowerCase();
  return TAS_RENKLERI.find((r) => r.id === aranan) || TAS_RENKLERI[0];
}

function kisaMetin(deger, maks = 80) {
  return String(deger ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, maks);
}

export function evrenGezerKartiNormalizeEt(kart) {
  if (!kart || typeof kart !== "object") return null;
  const renk = tasRengiBul(kart.tasRengi);
  const uc = Array.isArray(kart.tasIcindekiUcSey) ? kart.tasIcindekiUcSey : [];
  return {
    isim: kisaMetin(kart.isim, 48),
    lakap: kisaMetin(kart.lakap, 48),
    tasRengi: renk.id,
    favoriEvren: kisaMetin(kart.favoriEvren, 64),
    enSevdigiSey: kisaMetin(kart.enSevdigiSey, 80),
    tasIcindekiUcSey: [0, 1, 2].map((i) => kisaMetin(uc[i], 80)),
    imzaSozu: kisaMetin(kart.imzaSozu, 180)
  };
}

export function evrenGezerKartiVarsayilan() {
  return evrenGezerKartiNormalizeEt({ tasRengi: VARSAYILAN_TAS_RENGI });
}

export function evrenGezerKartiDoluMu(kart) {
  const k = evrenGezerKartiNormalizeEt(kart);
  if (!k) return false;
  return !!(k.isim || k.lakap || k.favoriEvren || k.enSevdigiSey || k.imzaSozu || k.tasIcindekiUcSey.some(Boolean));
}

// Olay metinlerindeki {isim} / {lakap} yer tutucularını doldurur. Kart yoksa "Gezgin" yazar.
export function gezginYerTutuculariCoz(metin, kart) {
  const k = evrenGezerKartiNormalizeEt(kart);
  const isim = (k && k.isim) || "Gezgin";
  const lakap = (k && (k.lakap || k.isim)) || "Gezgin";
  return String(metin ?? "")
    .replace(/\{isim\}/g, isim)
    .replace(/\{lakap\}/g, lakap);
}

/* ---------- Canvas PNG üretimi ---------- */

function yuvarlakDikdortgen(ctx, x, y, w, h, r) {
  const yaricap = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + yaricap, y);
  ctx.lineTo(x + w - yaricap, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + yaricap);
  ctx.lineTo(x + w, y + h - yaricap);
  ctx.quadraticCurveTo(x + w, y + h, x + w - yaricap, y + h);
  ctx.lineTo(x + yaricap, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - yaricap);
  ctx.lineTo(x, y + yaricap);
  ctx.quadraticCurveTo(x, y, x + yaricap, y);
  ctx.closePath();
}

function satirlaraBol(ctx, metin, maksGenislik) {
  const kelimeler = String(metin || "").split(/\s+/).filter(Boolean);
  if (!kelimeler.length) return [];
  const satirlar = [];
  let mevcut = "";
  for (const kelime of kelimeler) {
    const deneme = mevcut ? `${mevcut} ${kelime}` : kelime;
    if (ctx.measureText(deneme).width <= maksGenislik) {
      mevcut = deneme;
      continue;
    }
    if (mevcut) {
      satirlar.push(mevcut);
      mevcut = "";
    }
    // Tek başına sığmayan uzun kelimeyi karakterlerden böl.
    let parca = "";
    for (const harf of kelime) {
      if (parca && ctx.measureText(parca + harf).width > maksGenislik) {
        satirlar.push(parca);
        parca = harf;
      } else {
        parca += harf;
      }
    }
    mevcut = parca;
  }
  if (mevcut) satirlar.push(mevcut);
  return satirlar;
}

function kirpSatirlar(satirlar, maksSatir) {
  if (satirlar.length <= maksSatir) return satirlar;
  const kirpik = satirlar.slice(0, maksSatir);
  kirpik[kirpik.length - 1] = `${kirpik[kirpik.length - 1]}…`;
  return kirpik;
}

function siganFontBoyutu(ctx, metin, maksGenislik, baslangic, enAz, fontYapici) {
  let boyut = baslangic;
  while (boyut > enAz) {
    ctx.font = fontYapici(boyut);
    if (ctx.measureText(metin).width <= maksGenislik) break;
    boyut -= 1;
  }
  ctx.font = fontYapici(boyut);
  return boyut;
}

function sarmaliYaz(ctx, metin, x, y, maksGenislik, satirYuksekligi, maksSatir = 4) {
  const satirlar = kirpSatirlar(satirlaraBol(ctx, metin, maksGenislik), maksSatir);
  satirlar.forEach((satir, i) => ctx.fillText(satir, x, y + i * satirYuksekligi));
  return y + satirlar.length * satirYuksekligi;
}

export function kartTuvaliOlustur(kartGirdi) {
  if (typeof document === "undefined") throw new Error("Kart görseli yalnızca tarayıcıda üretilebilir.");
  const kart = evrenGezerKartiNormalizeEt(kartGirdi) || evrenGezerKartiVarsayilan();
  const renk = tasRengiBul(kart.tasRengi);
  const G = 1000;
  const Y = 1400;
  const tuval = document.createElement("canvas");
  tuval.width = G;
  tuval.height = Y;
  const ctx = tuval.getContext("2d");
  if (!ctx) throw new Error("Canvas desteği bulunamadı.");

  const serif = '"Bodoni Moda", Georgia, "Times New Roman", serif';
  const sans = '"Karla", system-ui, "Segoe UI", Arial, sans-serif';
  const mono = '"DM Mono", "Courier New", monospace';

  // Arka plan: koyu gece + taş rengi parıltı
  const arka = ctx.createLinearGradient(0, 0, G, Y);
  arka.addColorStop(0, "#0B1220");
  arka.addColorStop(0.55, "#101B2E");
  arka.addColorStop(1, "#080D16");
  ctx.fillStyle = arka;
  ctx.fillRect(0, 0, G, Y);

  const isik = ctx.createRadialGradient(G / 2, 330, 40, G / 2, 330, 720);
  isik.addColorStop(0, renk.parlak);
  isik.addColorStop(0.22, `${renk.ana}88`);
  isik.addColorStop(0.6, `${renk.ana}22`);
  isik.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = isik;
  ctx.fillRect(0, 0, G, Y);

  // Yıldız tozu
  let tohum = 7;
  for (let i = 0; i < 110; i += 1) {
    tohum = (tohum * 9301 + 49297) % 233280;
    const x = (tohum / 233280) * G;
    tohum = (tohum * 9301 + 49297) % 233280;
    const y = (tohum / 233280) * Y;
    ctx.fillStyle = i % 7 === 0 ? `${renk.parlak}aa` : "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.arc(x, y, i % 11 === 0 ? 2.2 : 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dış ve iç çerçeve
  ctx.save();
  const cerceve = ctx.createLinearGradient(0, 0, G, Y);
  cerceve.addColorStop(0, renk.parlak);
  cerceve.addColorStop(0.5, `${renk.ana}cc`);
  cerceve.addColorStop(1, renk.koyu);
  ctx.strokeStyle = cerceve;
  ctx.lineWidth = 10;
  yuvarlakDikdortgen(ctx, 34, 34, G - 68, Y - 68, 42);
  ctx.stroke();
  ctx.strokeStyle = `${renk.ana}66`;
  ctx.lineWidth = 2;
  yuvarlakDikdortgen(ctx, 56, 56, G - 112, Y - 112, 30);
  ctx.stroke();
  ctx.restore();

  // Üst marka
  ctx.textAlign = "center";
  ctx.fillStyle = renk.parlak;
  ctx.font = `600 26px ${mono}`;
  ctx.fillText("T E N T I F O R V E R S E", G / 2, 122);
  ctx.fillStyle = "rgba(255,255,255,0.58)";
  ctx.font = `500 20px ${sans}`;
  ctx.fillText("TÖMYE KÜTÜPHANESİ · EVRENGEZER KARTI", G / 2, 160);

  // Beyaz Taş ikonu (parıltılı eşkenar dörtgen)
  const tasX = G / 2;
  const tasY = 300;
  const tasIsik = ctx.createRadialGradient(tasX, tasY, 10, tasX, tasY, 190);
  tasIsik.addColorStop(0, `${renk.parlak}ee`);
  tasIsik.addColorStop(0.45, `${renk.ana}55`);
  tasIsik.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = tasIsik;
  ctx.beginPath();
  ctx.arc(tasX, tasY, 190, 0, Math.PI * 2);
  ctx.fill();

  const tas = ctx.createLinearGradient(tasX - 70, tasY - 90, tasX + 70, tasY + 90);
  tas.addColorStop(0, "#ffffff");
  tas.addColorStop(0.35, renk.parlak);
  tas.addColorStop(1, renk.ana);
  ctx.fillStyle = tas;
  ctx.beginPath();
  ctx.moveTo(tasX, tasY - 92);
  ctx.lineTo(tasX + 72, tasY);
  ctx.lineTo(tasX, tasY + 92);
  ctx.lineTo(tasX - 72, tasY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = renk.koyu;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tasX, tasY - 92);
  ctx.lineTo(tasX, tasY + 92);
  ctx.moveTo(tasX - 72, tasY);
  ctx.lineTo(tasX + 72, tasY);
  ctx.stroke();

  // Lakap ve isim (içerik uzunsa yazı boyutu küçülür, taşma olmaz)
  const lakapMetni = (kart.lakap || "EVREN GEZGİNİ").toLocaleUpperCase("tr-TR");
  siganFontBoyutu(ctx, lakapMetni, G - 200, 26, 18, (b) => `600 ${b}px ${sans}`);
  ctx.fillStyle = renk.parlak;
  ctx.fillText(lakapMetni, G / 2, 452);

  ctx.fillStyle = "#FFFFFF";
  let isimBoyut = 78;
  let isimSatirlari = [];
  for (; isimBoyut >= 46; isimBoyut -= 4) {
    ctx.font = `600 ${isimBoyut}px ${serif}`;
    isimSatirlari = satirlaraBol(ctx, kart.isim || "İsimsiz Gezgin", G - 220);
    if (isimSatirlari.length <= 2) break;
  }
  if (isimBoyut < 46) isimBoyut = 46;
  ctx.font = `600 ${isimBoyut}px ${serif}`;
  isimSatirlari = kirpSatirlar(satirlaraBol(ctx, kart.isim || "İsimsiz Gezgin", G - 220), 2);
  const isimSatirY = Math.round(isimBoyut * 1.1);
  isimSatirlari.forEach((satir, i) => ctx.fillText(satir, G / 2, 518 + i * isimSatirY));
  let imleY = 518 + (isimSatirlari.length - 1) * isimSatirY + 34;

  // Ayraç
  ctx.strokeStyle = `${renk.ana}88`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(G / 2 - 180, imleY);
  ctx.lineTo(G / 2 + 180, imleY);
  ctx.stroke();
  imleY += 38;

  // Bilgi blokları
  const blok = (etiket, deger) => {
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = `600 19px ${sans}`;
    ctx.fillText(etiket.toLocaleUpperCase("tr-TR"), G / 2, imleY);
    ctx.fillStyle = "#F4F8FC";
    ctx.font = `500 30px ${sans}`;
    imleY = sarmaliYaz(ctx, deger || "—", G / 2, imleY + 36, G - 220, 36, 2) + 18;
  };
  blok("Favori Evren", kart.favoriEvren);
  blok("En Sevdiği Şey", kart.enSevdigiSey);

  // Taşın içindeki üç şey
  ctx.fillStyle = renk.parlak;
  ctx.font = `600 19px ${sans}`;
  ctx.fillText("BEYAZ TAŞININ İÇİNDEKİ ÜÇ ŞEY", G / 2, imleY);
  const ucKutuY = imleY + 18;
  const ucKutuH = 228;
  imleY = ucKutuY + ucKutuH + 18;
  const ucKart = ctx.createLinearGradient(140, ucKutuY, G - 140, ucKutuY + ucKutuH);
  ucKart.addColorStop(0, "rgba(255,255,255,0.09)");
  ucKart.addColorStop(1, "rgba(255,255,255,0.03)");
  ctx.fillStyle = ucKart;
  yuvarlakDikdortgen(ctx, 150, ucKutuY, G - 300, ucKutuH, 24);
  ctx.fill();
  ctx.strokeStyle = `${renk.ana}55`;
  ctx.lineWidth = 2;
  ctx.stroke();
  let ucSatirY = ucKutuY + 40;
  for (let i = 0; i < 3; i += 1) {
    const metin = kart.tasIcindekiUcSey[i] || "—";
    let ucBoyut = 25;
    let ucSatirlar = [];
    for (; ucBoyut >= 20; ucBoyut -= 1) {
      ctx.font = `500 ${ucBoyut}px ${sans}`;
      ucSatirlar = satirlaraBol(ctx, metin, 580);
      if (ucSatirlar.length <= 2) break;
    }
    if (ucBoyut < 20) ucBoyut = 20;
    ctx.font = `500 ${ucBoyut}px ${sans}`;
    ucSatirlar = kirpSatirlar(satirlaraBol(ctx, metin, 580), 2);
    ctx.fillStyle = renk.parlak;
    ctx.font = `700 26px ${mono}`;
    ctx.textAlign = "left";
    ctx.fillText(`${i + 1}.`, 186, ucSatirY);
    ctx.fillStyle = "#F4F8FC";
    ctx.font = `500 ${ucBoyut}px ${sans}`;
    ucSatirlar.forEach((satir, si) => ctx.fillText(satir, 238, ucSatirY + si * 29));
    ucSatirY += ucSatirlar.length * 29 + 8;
    ctx.textAlign = "center";
  }

  // İmza sözü (en fazla 3 satır; sığmazsa yazı küçülür)
  if (kart.imzaSozu) {
    const imzaMetni = `“${kart.imzaSozu}”`;
    let imzaBoyut = 33;
    let imzaSatirlari = [];
    let imzaSatirY = 40;
    for (; imzaBoyut >= 22; imzaBoyut -= 1) {
      ctx.font = `italic 500 ${imzaBoyut}px ${serif}`;
      imzaSatirlari = satirlaraBol(ctx, imzaMetni, G - 240);
      imzaSatirY = Math.round(imzaBoyut * 1.2);
      if (imzaSatirlari.length <= 3 && imzaSatirlari.length * imzaSatirY <= 92) break;
    }
    if (imzaBoyut < 22) imzaBoyut = 22;
    ctx.font = `italic 500 ${imzaBoyut}px ${serif}`;
    imzaSatirlari = kirpSatirlar(satirlaraBol(ctx, imzaMetni, G - 240), 3);
    imzaSatirY = Math.round(imzaBoyut * 1.2);
    ctx.fillStyle = renk.parlak;
    ctx.font = `600 54px ${serif}`;
    ctx.fillText("“", G / 2, imleY + 26);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `italic 500 ${imzaBoyut}px ${serif}`;
    const imzaBaslangic = imleY + 34;
    imzaSatirlari.forEach((satir, i) => ctx.fillText(satir, G / 2, imzaBaslangic + i * imzaSatirY));
  }

  // Alt bilgi
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,0.42)";
  ctx.font = `500 19px ${mono}`;
  ctx.fillText("EVRENGEZER KARTI · KOZMETİK VE İSTEĞE BAĞLI", G / 2, Y - 90);
  ctx.fillStyle = `${renk.parlak}bb`;
  ctx.fillText("tentifor.com/macera", G / 2, Y - 62);

  return tuval;
}

export function kartPngBlob(kartGirdi) {
  const tuval = kartTuvaliOlustur(kartGirdi);
  return new Promise((coz, ret) => {
    if (typeof tuval.toBlob === "function") {
      tuval.toBlob((blob) => {
        if (blob) coz(blob);
        else ret(new Error("PNG görseli oluşturulamadı."));
      }, "image/png");
    } else {
      try {
        const veri = tuval.toDataURL("image/png").split(",")[1];
        const ikili = atob(veri);
        const bayt = new Uint8Array(ikili.length);
        for (let i = 0; i < ikili.length; i += 1) bayt[i] = ikili.charCodeAt(i);
        coz(new Blob([bayt], { type: "image/png" }));
      } catch (hata) { ret(hata); }
    }
  });
}

export function kartDosyaAdi(kartGirdi) {
  const kart = evrenGezerKartiNormalizeEt(kartGirdi);
  const ham = (kart && (kart.isim || kart.lakap)) || "evrengezer";
  const temiz = ham.toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşü]/g, (h) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" }[h] || h))
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "evrengezer";
  return `evrengezer-karti-${temiz}.png`;
}

export async function kartPngIndir(kartGirdi) {
  const kart = evrenGezerKartiNormalizeEt(kartGirdi) || evrenGezerKartiVarsayilan();
  const blob = await kartPngBlob(kart);
  const dosyaAdi = kartDosyaAdi(kart);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = dosyaAdi;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return { dosyaAdi, blob };
}

export default { TAS_RENKLERI, tasRengiBul, evrenGezerKartiNormalizeEt, evrenGezerKartiVarsayilan, evrenGezerKartiDoluMu, gezginYerTutuculariCoz, kartTuvaliOlustur, kartPngBlob, kartPngIndir, kartDosyaAdi };
