// js/macera/macera-harita-baglanti.js
// TentiforApp mevcut 2000×1000 çok seviyeli harita sistemi (evren-harita-coklu.js) ile
// Macera modülü arasında köprü ve canlı etkileşimli harita tuvali.
// Harici kütüphanesiz, saf ES6, CSP uyumlu (sıfır inline onclick).

import { dugumGorunurMu } from "./macera-dunya.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const SEVIYE_BOYUT = {
  dunya: [2000, 1000],
  bolge: [2000, 1000],
  sehir: [1600, 1000],
  mahalle: [1200, 900]
};

const SEVIYE_ZEMIN = {
  dunya: "#BFD8EC",
  bolge: "#DCE8D2",
  sehir: "#EFE6D2",
  mahalle: "#F3EEE1"
};

const BINA_RENK = {
  ev: "#D9C3A5", konak: "#C9A27E", kule: "#9C8F80", tapinak: "#E7D48A",
  pazar: "#E6A66B", han: "#C98C6B", kutuphane: "#8FA9C9", liman: "#7FA7B8",
  kisla: "#A08C8C", atolye: "#B8A47E", okul: "#A9C48F", saray: "#D8B4D8",
  sifahane: "#E9B7B7", diger: "#CCCCCC"
};

const KENTALAN_RENK = {
  park: "#BCD9A6", meydan: "#EADFC6", su: "#9CC7E6", adacik: "#E5DEC9", sur: "none"
};

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== null && v !== undefined) el.setAttribute(k, String(v));
  }
  return el;
}

function boyutHesapla(harita) {
  const seviye = (harita && harita.seviye) || "dunya";
  const vars = SEVIYE_BOYUT[seviye] || [2000, 1000];
  const g = Number(harita && harita.genislik);
  const y = Number(harita && harita.yukseklik);
  return {
    w: Number.isFinite(g) && g >= 400 ? Math.min(2000, Math.round(g)) : vars[0],
    h: Number.isFinite(y) && y >= 300 ? Math.min(1000, Math.round(y)) : vars[1]
  };
}

function noktaToTuval(x, y, w, h) {
  const nx = Number(x);
  const ny = Number(y);
  const cx = Number.isFinite(nx) ? (nx / 100) * w : w / 2;
  const cy = Number.isFinite(ny) ? (ny / 100) * h : h / 2;
  return { x: Math.round(cx * 10) / 10, y: Math.round(cy * 10) / 10 };
}

function poligonNoktalari(sekil, w, h) {
  if (!Array.isArray(sekil)) return "";
  return sekil
    .map((p) => {
      const px = Array.isArray(p) ? p[0] : p.x;
      const py = Array.isArray(p) ? p[1] : p.y;
      const c = noktaToTuval(px, py, w, h);
      return `${c.x},${c.y}`;
    })
    .join(" ");
}

function rozetHarfi(ad) {
  const p = String(ad || "?").trim().split(/\s+/).filter(Boolean);
  return p.length >= 2 ? (p[0][0] + p[1][0]).toUpperCase() : String(ad || "?").slice(0, 2).toUpperCase();
}

// Site içindeki haritaları (veri.json ve evrenler/*.json) yükler.
export async function siteHaritalariniYukle(baseUrl = "") {
  const katalog = [];
  const onek = String(baseUrl || "").replace(/\/+$/, "");

  try {
    const r = await fetch(`${onek}/veri.json`);
    if (r.ok) {
      const veri = await r.json();
      const liste = Array.isArray(veri.haritalar) ? veri.haritalar : [];
      for (const h of liste) {
        if (!h || !h.id || !Array.isArray(h.yerler) || h.yerler.length === 0) continue;
        katalog.push({
          kaynak: "veri.json",
          id: h.id,
          ad: h.ad || h.id,
          seviye: h.seviye || "dunya",
          harita: h,
          altHaritalar: h.altHaritalar || {}
        });
      }
    }
  } catch { /* veri.json okunamazsa sessiz geç */ }

  for (const dosya of ["fornek-sis.json", "fornek-kul.json"]) {
    try {
      const r = await fetch(`${onek}/evrenler/${dosya}`);
      if (!r.ok) continue;
      const ev = await r.json();
      if (ev && ev.harita && Array.isArray(ev.harita.yerler) && ev.harita.yerler.length > 0) {
        katalog.push({
          kaynak: `evrenler/${dosya}`,
          id: ev.id || dosya.replace(".json", ""),
          ad: ev.ad || ev.id || dosya,
          seviye: ev.harita.seviye || "dunya",
          harita: { id: ev.id || dosya.replace(".json", ""), ad: ev.ad || ev.id, ...ev.harita },
          altHaritalar: ev.altHaritalar || (ev.harita && ev.harita.altHaritalar) || {}
        });
      }
    } catch { /* opsiyonel evren dosyası */ }
  }

  return katalog;
}

// Site haritasını (+ alt haritalarını) Macera şablonunun haritalar + dugumler yapısına dönüştürür.
export function haritayiMaceraVerisineCevir(anaHarita, altHaritalar = {}) {
  const haritalar = {};
  const anaId = (anaHarita && anaHarita.id) || "ana";

  const ekleHarita = (id, h, varsayilanSeviye) => {
    if (!h || typeof h !== "object") return;
    haritalar[id] = {
      id,
      ad: h.ad || id,
      seviye: h.seviye || varsayilanSeviye,
      genislik: h.genislik || (SEVIYE_BOYUT[h.seviye || varsayilanSeviye] || [2000, 1000])[0],
      yukseklik: h.yukseklik || (SEVIYE_BOYUT[h.seviye || varsayilanSeviye] || [2000, 1000])[1],
      renk: h.renk || null,
      olcek: h.olcek || null,
      yerler: Array.isArray(h.yerler) ? h.yerler : [],
      cizgiler: Array.isArray(h.cizgiler) ? h.cizgiler : [],
      binalar: Array.isArray(h.binalar) ? h.binalar : [],
      sokaklar: Array.isArray(h.sokaklar) ? h.sokaklar : [],
      kentAlanlari: Array.isArray(h.kentAlanlari) ? h.kentAlanlari : []
    };
  };

  ekleHarita(anaId, anaHarita, "dunya");
  if (altHaritalar && typeof altHaritalar === "object") {
    for (const [altId, altH] of Object.entries(altHaritalar)) {
      ekleHarita(altId, altH, "sehir");
    }
  }
  if (anaHarita && anaHarita.altHaritalar && typeof anaHarita.altHaritalar === "object") {
    for (const [altId, altH] of Object.entries(anaHarita.altHaritalar)) {
      if (!haritalar[altId]) ekleHarita(altId, altH, "sehir");
    }
  }

  // Oynanabilir düğümleri çıkar (saf kıta arka plan poligonları hariç tutulur, varsa yalnızca şehir/yer/bina alınır)
  const dugumler = [];
  const goruldu = new Set();
  for (const [hId, h] of Object.entries(haritalar)) {
    const noktaYerler = (h.yerler || []).filter((y) => y && y.id && !(y.tur === "Kıta" && Array.isArray(y.sekil) && y.sekil.length > 2));
    const kaynakListe = noktaYerler.length > 0 ? noktaYerler : (h.yerler || []);
    for (const y of kaynakListe) {
      if (!y || !y.id || goruldu.has(y.id)) continue;
      goruldu.add(y.id);
      dugumler.push({
        id: y.id,
        ad: y.ad || y.id,
        aciklama: y.not || y.aciklama || "",
        tur: y.tur || "Yer",
        haritaId: hId,
        x: typeof y.x === "number" ? y.x : 50,
        y: typeof y.y === "number" ? y.y : 50,
        baslangicDurumu: y.baslangicDurumu || "sakin",
        ...(y.gizli ? { gizli: true } : {}),
        ...(y.acilisBayragi ? { acilisBayragi: y.acilisBayragi } : {}),
        ...(y.altGecit ? { altGecit: y.altGecit } : {}),
        ...(Array.isArray(y.baglantilar) ? { baglantilar: [...y.baglantilar] } : {})
      });
    }
  }

  return {
    aktifHaritaId: anaId,
    haritalar,
    dugumler,
    baslangicDugumuId: dugumler[0] ? dugumler[0].id : null
  };
}

// Çok seviyeli 2000×1000 etkileşimli harita tuvalini çizer (zoom + pan + altGecit + canlı katmanlar).
export function cokluHaritaCiz(konteyner, secenekler = {}) {
  if (!konteyner) return;
  const haritalar = secenekler.haritalar || {};
  const aktifHaritaId = secenekler.aktifHaritaId || Object.keys(haritalar)[0];
  const harita = haritalar[aktifHaritaId];
  if (!harita) return;

  const evren = secenekler.evren || {};
  const dugumler = Array.isArray(secenekler.dugumler) ? secenekler.dugumler : [];
  const dugumHaritasi = new Map(dugumler.map((d) => [typeof d === "string" ? d : d.id, d]));
  const durumlar = secenekler.durumlar || {};
  const oyuncular = Array.isArray(secenekler.oyuncular) ? secenekler.oyuncular : [];
  const aktifOyuncu = secenekler.aktifOyuncu || null;
  const npcler = Array.isArray(secenekler.npcler) ? secenekler.npcler : [];
  const dusmanlar = Array.isArray(secenekler.dusmanlar) ? secenekler.dusmanlar : [];
  const hedefDugumler = secenekler.hedefDugumler instanceof Set ? secenekler.hedefDugumler : new Set();
  const komsuKisitli = !!secenekler.komsuKisitli;
  const komsuKontrol = typeof secenekler.komsuKontrol === "function" ? secenekler.komsuKontrol : null;
  const onDugumSec = typeof secenekler.onDugumSec === "function" ? secenekler.onDugumSec : null;
  const onAltHaritaSec = typeof secenekler.onAltHaritaSec === "function" ? secenekler.onAltHaritaSec : null;

  const { w, h } = boyutHesapla(harita);
  const zeminRenk = harita.renk || SEVIYE_ZEMIN[harita.seviye || "dunya"] || "#BFD8EC";

  // Mevcut zoom/pan durumunu konteyner dataset'inde koru
  let yakin = Number(konteyner.dataset.yakin) || 1;
  let kayX = Number(konteyner.dataset.kayX) || 0;
  let kayY = Number(konteyner.dataset.kayY) || 0;
  if (konteyner.dataset.sonHaritaId !== aktifHaritaId) {
    yakin = 1;
    kayX = 0;
    kayY = 0;
    konteyner.dataset.sonHaritaId = aktifHaritaId;
  }

  konteyner.innerHTML = "";

  // Üst araç çubuğu: harita seviyesi / alt harita seçici + zoom kontrolleri
  const arac = document.createElement("div");
  arac.className = "coklu-harita-arac";

  const seviyeGrup = document.createElement("div");
  seviyeGrup.className = "coklu-harita-sekmeler";
  for (const [hId, hObj] of Object.entries(haritalar)) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "kucuk" + (hId === aktifHaritaId ? " ana" : "");
    btn.textContent = `${hObj.ad || hId} (${hObj.seviye || "dunya"})`;
    btn.addEventListener("click", () => { if (onAltHaritaSec) onAltHaritaSec(hId); });
    seviyeGrup.appendChild(btn);
  }
  arac.appendChild(seviyeGrup);

  const zoomGrup = document.createElement("div");
  zoomGrup.className = "coklu-harita-zoom";
  const btnEksi = document.createElement("button");
  btnEksi.type = "button";
  btnEksi.className = "kucuk";
  btnEksi.textContent = "−";
  btnEksi.setAttribute("aria-label", "Uzaklaştır");
  const zoomEtiket = document.createElement("span");
  zoomEtiket.className = "mono";
  zoomEtiket.textContent = `${Math.round(yakin * 100)}%`;
  const btnArti = document.createElement("button");
  btnArti.type = "button";
  btnArti.className = "kucuk";
  btnArti.textContent = "+";
  btnArti.setAttribute("aria-label", "Yakınlaştır");
  const btnSifirla = document.createElement("button");
  btnSifirla.type = "button";
  btnSifirla.className = "kucuk";
  btnSifirla.textContent = "Sıfırla";
  zoomGrup.appendChild(btnEksi);
  zoomGrup.appendChild(zoomEtiket);
  zoomGrup.appendChild(btnArti);
  zoomGrup.appendChild(btnSifirla);
  arac.appendChild(zoomGrup);
  konteyner.appendChild(arac);

  const cerceve = document.createElement("div");
  cerceve.className = "coklu-harita-cerceve";

  const svg = svgEl("svg", {
    class: "coklu-harita-svg",
    viewBox: `0 0 ${w} ${h}`,
    preserveAspectRatio: "xMidYMid meet",
    role: "img",
    "aria-label": `${harita.ad || aktifHaritaId} Haritası`
  });

  // Zemin
  svg.appendChild(svgEl("rect", { x: 0, y: 0, width: w, height: h, fill: zeminRenk }));

  const sahne = svgEl("g", { class: "coklu-harita-sahne" });

  // 1. Kıta / Ada / Bölge poligonları (yer.sekil)
  for (const y of harita.yerler || []) {
    if (!y || !Array.isArray(y.sekil) || y.sekil.length < 3) continue;
    const poly = svgEl("polygon", {
      points: poligonNoktalari(y.sekil, w, h),
      fill: y.renk || (y.tur === "Su" ? "#8FBEDB" : "#DCE5D5"),
      stroke: "#6D8377",
      "stroke-width": 2.4,
      "stroke-linejoin": "round",
      opacity: 0.94
    });
    sahne.appendChild(poly);
    if (y.tur === "Kıta" && y.ad) {
      const lx = typeof y.etiketX === "number" ? y.etiketX : y.x;
      const ly = typeof y.etiketY === "number" ? y.etiketY : y.y;
      const lc = noktaToTuval(lx, ly, w, h);
      const t = svgEl("text", {
        x: lc.x, y: lc.y, "text-anchor": "middle",
        fill: "#3E5568", opacity: 0.55,
        "font-family": "Bodoni Moda, Georgia, serif",
        "font-size": 34, "letter-spacing": 6
      });
      t.textContent = String(y.ad).toUpperCase();
      sahne.appendChild(t);
    }
  }

  // 2. Kent alanları (şehir / mahalle seviyesi)
  for (const alan of harita.kentAlanlari || []) {
    if (!alan || !Array.isArray(alan.noktalar) || alan.noktalar.length < 3) continue;
    sahne.appendChild(svgEl("polygon", {
      points: poligonNoktalari(alan.noktalar, w, h),
      fill: alan.renk || KENTALAN_RENK[alan.tur] || "#E5DEC9",
      stroke: "#8C8472",
      "stroke-width": alan.tur === "sur" ? 5 : 1.8
    }));
  }

  // 3. Çizgiler (nehirler, yollar, deniz hatları) ve sokaklar
  for (const cizgi of [...(harita.cizgiler || []), ...(harita.sokaklar || [])]) {
    if (!cizgi || !Array.isArray(cizgi.noktalar) || cizgi.noktalar.length < 2) continue;
    const nehirMi = cizgi.tur === "nehir" || cizgi.tur === "su";
    const caddeMi = cizgi.tur === "cadde";
    sahne.appendChild(svgEl("polyline", {
      points: poligonNoktalari(cizgi.noktalar, w, h),
      fill: "none",
      stroke: cizgi.renk || (nehirMi ? "#5A9AC4" : (caddeMi ? "#A58A68" : "#8F7E6A")),
      "stroke-width": nehirMi ? 6 : (caddeMi ? 7 : 3.5),
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "stroke-dasharray": cizgi.tur === "patika" ? "8 6" : null,
      opacity: 0.82
    }));
  }

  // 4. Binalar (şehir / mahalle seviyesi)
  for (const b of harita.binalar || []) {
    if (!b) continue;
    const c = noktaToTuval(b.x, b.y, w, h);
    const bw = Number(b.g) || 44;
    const bh = Number(b.y2) || Number(b.u) || 30;
    sahne.appendChild(svgEl("rect", {
      x: c.x - bw / 2, y: c.y - bh / 2, width: bw, height: bh, rx: 4,
      fill: b.renk || BINA_RENK[b.tur] || "#CCCCCC",
      stroke: "#4A433B", "stroke-width": 1.6
    }));
  }

  // 5. Macera düğüm bağlantıları (bu haritadaki düğümler arası)
  const buHaritaDugumleri = (harita.yerler || []).filter((y) => {
    if (!y || !y.id) return false;
    if (y.tur === "Kıta" && Array.isArray(y.sekil) && y.sekil.length > 2) return false;
    const meta = dugumHaritasi.get(y.id) || y;
    return dugumGorunurMu(evren, meta);
  });
  const konumMap = new Map();
  for (const y of buHaritaDugumleri) {
    konumMap.set(y.id, noktaToTuval(y.x, y.y, w, h));
  }
  const gorulenKenar = new Set();
  for (const y of buHaritaDugumleri) {
    const meta = dugumHaritasi.get(y.id) || y;
    const baglar = Array.isArray(meta.baglantilar) ? meta.baglantilar : [];
    for (const hedefId of baglar) {
      if (!konumMap.has(hedefId)) continue;
      const k = y.id < hedefId ? `${y.id}::${hedefId}` : `${hedefId}::${y.id}`;
      if (gorulenKenar.has(k)) continue;
      gorulenKenar.add(k);
      const a = konumMap.get(y.id);
      const b = konumMap.get(hedefId);
      sahne.appendChild(svgEl("line", {
        x1: a.x, y1: a.y, x2: b.x, y2: b.y,
        stroke: "#2B6285", "stroke-width": 3, "stroke-dasharray": "9 6", opacity: 0.45
      }));
    }
  }

  // 6. Canlı Macera Pinleri (Durum, Oyuncular, NPC'ler, Düşmanlar, Görev Hedefi, Alt Geçit)
  const tutsak = !!(aktifOyuncu && aktifOyuncu.haritaKilidi);
  let seciliDugumId = null;
  const cekmece = document.createElement("div");
  cekmece.className = "coklu-harita-cekmece";
  cekmece.hidden = true;
  for (const y of buHaritaDugumleri) {
    const pos = konumMap.get(y.id);
    const meta = dugumHaritasi.get(y.id) || y;
    const kayit = durumlar[y.id] || {};
    const durum = kayit.durum || "sakin";
    const buradakiOyuncular = oyuncular.filter((o) => o.dugumId === y.id);
    const buradakiNpcler = npcler.filter((n) => n.durum && n.durum.aktif !== false && n.durum.dugumId === y.id);
    const buradakiDusmanlar = dusmanlar.filter((d) => d.anlikDugumId === y.id);
    const buradaAktif = !!(aktifOyuncu && aktifOyuncu.dugumId === y.id);
    const hedefMi = hedefDugumler.has(y.id);
    const komsuEngelli = komsuKisitli && !buradaAktif && komsuKontrol && aktifOyuncu && !komsuKontrol(aktifOyuncu.dugumId, y.id);
    const tiklanabilir = !buradaAktif && !tutsak && !komsuEngelli && !!onDugumSec;

    const pinGrup = svgEl("g", {
      class: [
        "coklu-pin",
        `coklu-pin--${durum}`,
        buradaAktif ? "coklu-pin--aktif" : "",
        komsuEngelli ? "coklu-pin--uzak" : "",
        tiklanabilir ? "coklu-pin--tiklanabilir" : ""
      ].filter(Boolean).join(" "),
      "data-dugum-id": y.id,
      role: "button",
      tabindex: "0"
    });

    const tEl = svgEl("title");
    tEl.textContent = `${y.ad || y.id} (${durum})${hedefMi ? " ★ AKTİF GÖREV HEDEFİ" : ""}${buradakiNpcler.length ? `\nNPC: ${buradakiNpcler.map((n) => n.ad).join(", ")}` : ""}${buradakiDusmanlar.length ? `\nDüşman: ${buradakiDusmanlar.map((d) => d.ad).join(", ")}` : ""}${meta.aciklama ? "\n" + meta.aciklama : ""}`;
    pinGrup.appendChild(tEl);

    // Görev hedefi altın halkası
    if (hedefMi) {
      pinGrup.appendChild(svgEl("circle", {
        cx: pos.x, cy: pos.y, r: 30, fill: "none",
        stroke: "#D49B2A", "stroke-width": 4, "stroke-dasharray": "7 5"
      }));
    }

    // Aktif oyuncu halkası
    if (buradaAktif) {
      pinGrup.appendChild(svgEl("circle", {
        cx: pos.x, cy: pos.y, r: 24, fill: "none",
        stroke: "#3A7CA5", "stroke-width": 4
      }));
    }

    // Pin gövdesi
    const pinRenk = durum === "dusman" ? "#B83A3A" : (durum === "kaos" ? "#B9771D" : "#2E7D6B");
    pinGrup.appendChild(svgEl("circle", {
      cx: pos.x, cy: pos.y, r: 16,
      fill: "#FFFFFF", stroke: pinRenk, "stroke-width": 4
    }));
    pinGrup.appendChild(svgEl("circle", {
      cx: pos.x, cy: pos.y, r: 6.5, fill: pinRenk
    }));

    // Yer adı etiketi
    const adBgGen = Math.max(88, String(y.ad || y.id).length * 10 + 18);
    pinGrup.appendChild(svgEl("rect", {
      x: pos.x - adBgGen / 2, y: pos.y + 22, width: adBgGen, height: 24, rx: 6,
      fill: "rgba(22, 50, 74, 0.86)"
    }));
    const adTxt = svgEl("text", {
      x: pos.x, y: pos.y + 38, "text-anchor": "middle",
      fill: "#FFFFFF", "font-family": "Karla, sans-serif", "font-size": 15, "font-weight": 600
    });
    adTxt.textContent = y.ad || y.id;
    pinGrup.appendChild(adTxt);

    // NPC rozeti (sol üst)
    if (buradakiNpcler.length > 0) {
      pinGrup.appendChild(svgEl("circle", { cx: pos.x - 22, cy: pos.y - 16, r: 12, fill: "#2E7D6B", stroke: "#FFF", "stroke-width": 2 }));
      const nt = svgEl("text", { x: pos.x - 22, y: pos.y - 11, "text-anchor": "middle", fill: "#FFF", "font-family": "DM Mono, monospace", "font-size": 12, "font-weight": 700 });
      nt.textContent = `N${buradakiNpcler.length}`;
      pinGrup.appendChild(nt);
    }

    // Düşman rozeti (sağ üst)
    if (buradakiDusmanlar.length > 0) {
      pinGrup.appendChild(svgEl("circle", { cx: pos.x + 22, cy: pos.y - 16, r: 12, fill: "#B83A3A", stroke: "#FFF", "stroke-width": 2 }));
      const dt = svgEl("text", { x: pos.x + 22, y: pos.y - 11, "text-anchor": "middle", fill: "#FFF", "font-family": "DM Mono, monospace", "font-size": 12, "font-weight": 700 });
      dt.textContent = `D${buradakiDusmanlar.length}`;
      pinGrup.appendChild(dt);
    }

    // Gezgin rozetleri (üst)
    if (buradakiOyuncular.length > 0) {
      const rGen = 30;
      const topGen = buradakiOyuncular.length * rGen + (buradakiOyuncular.length - 1) * 5;
      const basX = pos.x - topGen / 2;
      buradakiOyuncular.forEach((o, i) => {
        const rx = basX + i * (rGen + 5);
        const secili = aktifOyuncu && o.id === aktifOyuncu.id;
        pinGrup.appendChild(svgEl("rect", {
          x: rx, y: pos.y - 46, width: rGen, height: 22, rx: 11,
          fill: secili ? "#3A7CA5" : "#4A657D", stroke: "#FFF", "stroke-width": 2
        }));
        const ot = svgEl("text", {
          x: rx + rGen / 2, y: pos.y - 31, "text-anchor": "middle",
          fill: "#FFF", "font-family": "DM Mono, monospace", "font-size": 11.5, "font-weight": 700
        });
        ot.textContent = rozetHarfi(o.ad);
        pinGrup.appendChild(ot);
      });
    }

    // Alt Harita Geçidi (altGecit) butonu
    if (meta.altGecit && meta.altGecit.harita && haritalar[meta.altGecit.harita] && onAltHaritaSec) {
      const gecitG = svgEl("g", { class: "coklu-alt-gecit", role: "button", tabindex: "0" });
      gecitG.appendChild(svgEl("rect", {
        x: pos.x - 38, y: pos.y + 50, width: 76, height: 20, rx: 10,
        fill: "#3A7CA5", stroke: "#FFF", "stroke-width": 1.5
      }));
      const gt = svgEl("text", {
        x: pos.x, y: pos.y + 64, "text-anchor": "middle",
        fill: "#FFF", "font-family": "DM Mono, monospace", "font-size": 11, "font-weight": 700
      });
      gt.textContent = "↓ İçeri Gir";
      gecitG.appendChild(gt);
      gecitG.addEventListener("click", (ev) => {
        ev.stopPropagation();
        onAltHaritaSec(meta.altGecit.harita);
      });
      pinGrup.appendChild(gecitG);
    }

    pinGrup.addEventListener("click", (ev) => {
      ev.stopPropagation();
      cekmeceCiz(seciliDugumId === y.id ? null : y.id);
    });
    pinGrup.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        cekmeceCiz(seciliDugumId === y.id ? null : y.id);
      }
    });

    sahne.appendChild(pinGrup);
  }

  function pinSeciliTazele() {
    svg.querySelectorAll(".coklu-pin--secili").forEach((el) => el.classList.remove("coklu-pin--secili"));
    if (!seciliDugumId) return;
    const el = svg.querySelector('.coklu-pin[data-dugum-id="' + CSS.escape(seciliDugumId) + '"]');
    if (el) el.classList.add("coklu-pin--secili");
  }

  /* Pin tıklaması yalnızca seçer; ilerleme bilgi çekmecesindeki düğmeyle onaylanır. */
  function cekmeceCiz(dugumId) {
    seciliDugumId = dugumId || null;
    pinSeciliTazele();
    if (!seciliDugumId) {
      cekmece.hidden = true;
      cekmece.textContent = "";
      return;
    }
    const y = buHaritaDugumleri.find((item) => item.id === seciliDugumId);
    if (!y) {
      cekmece.hidden = true;
      cekmece.textContent = "";
      return;
    }
    const meta = dugumHaritasi.get(y.id) || y;
    const kayit = durumlar[y.id] || {};
    const durum = kayit.durum || "sakin";
    const durumEtiket = durum === "kaos" ? "Kaos" : (durum === "dusman" ? "Düşman" : "Sakin");
    const izSayisi = Array.isArray(kayit.izler) ? kayit.izler.length : 0;
    const buradakiler = oyuncular.filter((o) => o.dugumId === y.id);
    const buradaAktif = !!(aktifOyuncu && aktifOyuncu.dugumId === y.id);
    const komsuEngelli = komsuKisitli && !buradaAktif && komsuKontrol && aktifOyuncu && !komsuKontrol(aktifOyuncu.dugumId, y.id);
    const ulasilamaz = buradaAktif || tutsak || komsuEngelli;

    cekmece.textContent = "";
    const ust = document.createElement("div");
    ust.className = "svg-cekmece-ust";
    const baslikGrup = document.createElement("div");
    baslikGrup.className = "svg-cekmece-baslik-grup";
    const baslik = document.createElement("strong");
    baslik.textContent = y.ad || meta.ad || y.id;
    const rozet = document.createElement("span");
    rozet.className = `svg-cekmece-durum svg-cekmece-durum--${durum}`;
    rozet.textContent = izSayisi > 0 ? `${durumEtiket} · ${izSayisi} iz` : durumEtiket;
    baslikGrup.appendChild(baslik);
    baslikGrup.appendChild(rozet);

    const kapatBtn = document.createElement("button");
    kapatBtn.type = "button";
    kapatBtn.className = "svg-cekmece-kapat";
    kapatBtn.setAttribute("aria-label", "Düğüm bilgisini kapat");
    kapatBtn.textContent = "✕";
    kapatBtn.addEventListener("click", (ev) => { ev.stopPropagation(); cekmeceCiz(null); });
    ust.appendChild(baslikGrup);
    ust.appendChild(kapatBtn);
    cekmece.appendChild(ust);

    const aciklamaMetni = meta.aciklama || y.not || "";
    if (aciklamaMetni) {
      const aciklama = document.createElement("p");
      aciklama.className = "svg-cekmece-aciklama";
      aciklama.textContent = aciklamaMetni;
      cekmece.appendChild(aciklama);
    }

    const alt = document.createElement("div");
    alt.className = "svg-cekmece-alt";
    const metaEl = document.createElement("span");
    metaEl.className = "svg-cekmece-meta";
    if (buradakiler.length > 0) {
      metaEl.textContent = `Gezginler: ${buradakiler.map((o) => o.ad).join(", ")}`;
    } else if (buradaAktif) {
      metaEl.textContent = "Şu an buradasın";
    } else if (komsuEngelli) {
      metaEl.textContent = "Doğrudan bağlantı yok · önce komşu düğüme ilerle";
    } else if (tutsak) {
      metaEl.textContent = "Tutsaksın · buradan ilerleyemezsin";
    } else {
      metaEl.textContent = "Sessiz bölge";
    }
    alt.appendChild(metaEl);

    if (!ulasilamaz && onDugumSec) {
      const gitBtn = document.createElement("button");
      gitBtn.type = "button";
      gitBtn.className = "svg-cekmece-git";
      gitBtn.textContent = "Buraya İlerle →";
      gitBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        cekmeceCiz(null);
        onDugumSec(y.id);
      });
      alt.appendChild(gitBtn);
    }
    cekmece.appendChild(alt);
    cekmece.hidden = false;
  }

  svg.appendChild(sahne);
  cerceve.appendChild(svg);
  cerceve.appendChild(cekmece);
  konteyner.appendChild(cerceve);

  // Zoom & Pan uygulama
  function donusumUygula() {
    yakin = Math.max(1, Math.min(6, yakin));
    const maxKayX = (w * (yakin - 1)) / 2;
    const maxKayY = (h * (yakin - 1)) / 2;
    kayX = Math.max(-maxKayX, Math.min(maxKayX, kayX));
    kayY = Math.max(-maxKayY, Math.min(maxKayY, kayY));
    const tx = w / 2 + kayX;
    const ty = h / 2 + kayY;
    sahne.setAttribute("transform", `translate(${tx} ${ty}) scale(${yakin}) translate(${-w / 2} ${-h / 2})`);
    zoomEtiket.textContent = `${Math.round(yakin * 100)}%`;
    konteyner.dataset.yakin = String(yakin);
    konteyner.dataset.kayX = String(kayX);
    konteyner.dataset.kayY = String(kayY);
  }
  donusumUygula();

  btnArti.addEventListener("click", () => { yakin *= 1.35; donusumUygula(); });
  btnEksi.addEventListener("click", () => { yakin /= 1.35; donusumUygula(); });
  btnSifirla.addEventListener("click", () => { yakin = 1; kayX = 0; kayY = 0; donusumUygula(); });

  svg.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    yakin *= ev.deltaY < 0 ? 1.18 : 0.85;
    donusumUygula();
  }, { passive: false });

  let surukle = null;
  svg.addEventListener("pointerdown", (ev) => {
    if (ev.target && ev.target.closest && ev.target.closest(".coklu-pin, .coklu-alt-gecit")) return;
    surukle = { x: ev.clientX, y: ev.clientY, kx: kayX, ky: kayY };
    svg.setPointerCapture(ev.pointerId);
  });
  svg.addEventListener("pointermove", (ev) => {
    if (!surukle) return;
    const rect = svg.getBoundingClientRect();
    const olcekX = w / Math.max(1, rect.width);
    const olcekY = h / Math.max(1, rect.height);
    kayX = surukle.kx + (ev.clientX - surukle.x) * olcekX;
    kayY = surukle.ky + (ev.clientY - surukle.y) * olcekY;
    donusumUygula();
  });
  svg.addEventListener("pointerup", () => { surukle = null; });
  svg.addEventListener("pointercancel", () => { surukle = null; });
}

export default cokluHaritaCiz;
