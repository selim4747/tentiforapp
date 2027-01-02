// js/uygulama/harita-tam-ekran.js
// Aşama 2: APK ve Windows için tam ekran harita çizim katmanı.
// Web çıktısına girmez; paketleme betiği yalnız APK ve masaüstüne ekler.
// Macera editörü ve Evren Atölyesi harita düzenleyicisinde çalışır.
// Serbest çizim (kara, nehir, yol), silgi, geri al/yinele, yakınlaştırma ve dokunma kontrolleri.

import {
  haritaNoktaEkle,
  haritaBaglantiDegistir,
  haritaSekilEkle,
  haritaCizgiEkle,
  haritaOgeSil,
  serbestCizimTamamla,
  rdpSadelestir,
  gorunumSinirla,
  gorunumYakinlastir,
  ikiParmakGorunum,
  koordinatKirp,
  kalinlikKirp,
  DokunusOturumu,
  CizimGecmisi,
  anlikGoruntuyuUygula,
  EDITOR_SEVIYE_ZEMIN,
  EDITOR_SEVIYE_BOYUT
} from "../macera/macera-harita-editor.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const STIL_ID = "hteStili";

const MODLAR = [
  { kod: "poligon", ad: "Kara", ipucu: "Basılı tutup sürükle: kara çizilir ve kendiliğinden kapanır. Parmak kalkınca kaydedilir." },
  { kod: "nehir", ad: "Nehir", ipucu: "Basılı tutup sürükleyerek nehir çiz. Parmak kalkınca kaydedilir." },
  { kod: "yol", ad: "Yol", ipucu: "Basılı tutup sürükleyerek yol çiz. Parmak kalkınca kaydedilir." },
  { kod: "silgi", ad: "Silgi", ipucu: "Bir çizgiye veya karaya dokun: tamamı silinir." },
  { kod: "sec", ad: "Seç / Taşı", ipucu: "Noktaya dokun ve sürükleyerek taşı. Boş alanı sürükleyerek kaydır." },
  { kod: "nokta", ad: "Nokta", ipucu: "Haritaya dokun: yeni nokta eklenir." },
  { kod: "baglanti", ad: "Bağlantı", ipucu: "İki noktaya sırayla dokun: bağlantı eklenir veya kaldırılır." }
];

const VARSAYILAN_RENKLER = { poligon: "#DCE5D5", nehir: "#5A9AC4", yol: "#8F7E6A" };
const VARSAYILAN_KALINLIK = { poligon: 3, nehir: 7, yol: 5 };

function stilEkle() {
  if (document.getElementById(STIL_ID)) return;
  const stil = document.createElement("style");
  stil.id = STIL_ID;
  stil.textContent = [
    "html.hte-acik, body.hte-acik { overflow: hidden; }",
    "body.hte-acik #tfSurumEtiketi { display: none !important; }",
    ".hte-katman { position: fixed; inset: 0; z-index: 10000; display: flex; flex-direction: column; width: 100%; height: 100vh; height: 100dvh; background: #0f1b26; color: #eef4f9; font-family: Karla, system-ui, sans-serif; }",
    ".hte-katman * { box-sizing: border-box; }",
    ".hte-ust { display: flex; align-items: center; gap: 8px; padding: 8px 10px; background: #14283a; border-bottom: 1px solid rgba(255,255,255,.12); flex-wrap: wrap; }",
    ".hte-ust button, .hte-arac { min-height: 44px; padding: 0 12px; border-radius: 9px; border: 1px solid rgba(255,255,255,.22); background: #1d3850; color: #fff; font: inherit; font-size: 13px; cursor: pointer; }",
    ".hte-ust button:disabled { opacity: .4; cursor: not-allowed; }",
    ".hte-arac.aktif { background: #3A7CA5; border-color: #3A7CA5; }",
    ".hte-baslik { font-weight: 700; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 34vw; }",
    ".hte-durum { font-size: 12px; color: #9fb6c9; margin-right: auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
    ".hte-govde { flex: 1; min-height: 0; display: flex; }",
    ".hte-tuval-kutu { flex: 1; min-width: 0; position: relative; touch-action: none; user-select: none; -webkit-user-select: none; background: #BFD8EC; overflow: hidden; }",
    ".hte-svg { width: 100%; height: 100%; display: block; touch-action: none; }",
    ".hte-katman[data-mod=\"poligon\"] .hte-svg, .hte-katman[data-mod=\"nehir\"] .hte-svg, .hte-katman[data-mod=\"yol\"] .hte-svg { cursor: crosshair; }",
    ".hte-katman[data-mod=\"sec\"] .hte-svg { cursor: grab; }",
    ".hte-katman[data-mod=\"silgi\"] .hte-svg { cursor: cell; }",
    ".hte-katman .hte-pin { cursor: grab; }",
    ".hte-bosluk .hte-svg, .hte-bosluk .hte-pin { cursor: grabbing !important; }",
    ".hte-yan-panel { width: 250px; flex: none; background: #14283a; border-left: 1px solid rgba(255,255,255,.12); padding: 10px; display: flex; flex-direction: column; gap: 10px; overflow: auto; }",
    ".hte-yan-panel h3 { margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: .08em; color: #9fb6c9; }",
    ".hte-araclar { display: flex; flex-wrap: wrap; gap: 6px; }",
    ".hte-satir { display: flex; align-items: center; gap: 8px; font-size: 13px; }",
    ".hte-satir input[type=\"range\"] { flex: 1; min-width: 0; }",
    ".hte-satir input[type=\"color\"] { width: 44px; height: 36px; padding: 2px; border-radius: 8px; border: 1px solid rgba(255,255,255,.22); background: #1d3850; }",
    ".hte-deger { min-width: 26px; text-align: right; font-family: ui-monospace, monospace; font-size: 12px; }",
    ".hte-not { font-size: 12px; color: #9fb6c9; line-height: 1.45; }",
    ".hte-bilgi { font-size: 12px; color: #dbe7f1; }",
    ".hte-gizli { display: none !important; }",
    ".hte-govde-dugme { display: flex; gap: 6px; flex-wrap: wrap; }",
    "@media (max-width: 899px) {",
    "  .hte-ust { padding: 6px 8px; gap: 6px; }",
    "  .hte-baslik { max-width: 30vw; font-size: 13px; }",
    "  .hte-durum { display: none; }",
    "  .hte-ust button { padding: 0 10px; }",
    "  .hte-govde { flex-direction: column; }",
    "  .hte-yan-panel { width: auto; border-left: 0; border-top: 1px solid rgba(255,255,255,.12); padding: 8px; gap: 8px; max-height: 44vh; }",
    "  .hte-yan-panel h3, .hte-not, .hte-bilgi { display: none; }",
    "  .hte-araclar { flex-wrap: wrap; overflow: visible; padding-bottom: 0; }",
    "  .hte-arac { flex: 1 1 auto; }",
    "}"
  ].join("\n");
  document.head.appendChild(stil);
}

function dugmeOlustur(metin, sinif) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = metin;
  if (sinif) b.className = sinif;
  return b;
}

function svgElemani(tag, ozellikler = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(ozellikler)) {
    if (v !== null && v !== undefined) el.setAttribute(k, String(v));
  }
  return el;
}

function tamEkranAc(kopru, secenekler = {}) {
  if (!kopru || typeof kopru.haritaAl !== "function") return null;
  const harita = kopru.haritaAl();
  if (!harita) {
    if (typeof kopru.bildir === "function") kopru.bildir("Önce bir harita seç veya oluştur.", "uyari");
    return null;
  }
  stilEkle();
  const eski = document.getElementById("haritaTamEkranKatman");
  if (eski) eski.remove();

  const seviye = harita.seviye || "dunya";
  const boyut = EDITOR_SEVIYE_BOYUT[seviye] || [2000, 1000];
  const durum = {
    harita,
    w: Math.max(400, Number(harita.genislik) || boyut[0]),
    h: Math.max(300, Number(harita.yukseklik) || boyut[1]),
    mod: secenekler.mod || "poligon",
    renkler: { ...VARSAYILAN_RENKLER },
    kalinlik: VARSAYILAN_KALINLIK[secenekler.mod || "poligon"] || 6,
    gorunum: { k: 1, x: 0, y: 0 },
    gecmis: new CizimGecmisi(harita),
    dokunus: new DokunusOturumu(),
    istemci: new Map(),
    hamNoktalar: [],
    taslak: [],
    seciliYerId: secenekler.seciliYerId || null,
    baglantiKaynakId: null,
    suruklenen: null,
    pan: null,
    ikiParmak: null,
    bosluk: false,
    kapali: false,
    durumZaman: 0,
    olcek: 1
  };

  const katman = document.createElement("div");
  katman.id = "haritaTamEkranKatman";
  katman.className = "hte-katman";
  katman.setAttribute("role", "dialog");
  katman.setAttribute("aria-modal", "true");
  katman.setAttribute("aria-label", `${harita.ad || "Harita"} editörü`);

  // ---- Üst çubuk ----
  const ust = document.createElement("header");
  ust.className = "hte-ust";
  const geriBtn = dugmeOlustur("‹ Geri");
  geriBtn.setAttribute("aria-label", "Editörden çık");
  const baslik = document.createElement("span");
  baslik.className = "hte-baslik";
  baslik.textContent = harita.ad || "Harita";
  const durumYazi = document.createElement("span");
  durumYazi.className = "hte-durum";
  durumYazi.setAttribute("role", "status");
  const geriAlBtn = dugmeOlustur("Geri Al");
  geriAlBtn.title = "Ctrl+Z";
  const yineleBtn = dugmeOlustur("Yinele");
  yineleBtn.title = "Ctrl+Y";
  const zoomEksi = dugmeOlustur("−");
  zoomEksi.setAttribute("aria-label", "Uzaklaştır");
  const zoomYazi = document.createElement("span");
  zoomYazi.className = "hte-durum";
  zoomYazi.style.margin = "0";
  zoomYazi.style.minWidth = "42px";
  zoomYazi.style.textAlign = "center";
  const zoomArti = dugmeOlustur("+");
  zoomArti.setAttribute("aria-label", "Yakınlaştır");
  const sigdirBtn = dugmeOlustur("Sığdır");
  ust.appendChild(geriBtn);
  ust.appendChild(baslik);
  ust.appendChild(durumYazi);
  ust.appendChild(geriAlBtn);
  ust.appendChild(yineleBtn);
  ust.appendChild(zoomEksi);
  ust.appendChild(zoomYazi);
  ust.appendChild(zoomArti);
  ust.appendChild(sigdirBtn);
  katman.appendChild(ust);

  // ---- Gövde ----
  const govde = document.createElement("div");
  govde.className = "hte-govde";
  const tuvalKutu = document.createElement("div");
  tuvalKutu.className = "hte-tuval-kutu";
  const svg = svgElemani("svg", { class: "hte-svg", preserveAspectRatio: "xMidYMid meet", role: "application" });
  tuvalKutu.appendChild(svg);

  const yanPanel = document.createElement("aside");
  yanPanel.className = "hte-yan-panel";
  const aracBaslik = document.createElement("h3");
  aracBaslik.textContent = "Araçlar";
  const aracKutu = document.createElement("div");
  aracKutu.className = "hte-araclar";
  const modBtnlari = new Map();
  for (const m of MODLAR) {
    const b = dugmeOlustur(m.ad, "hte-arac");
    b.dataset.hteMod = m.kod;
    b.addEventListener("click", () => modAyarla(m.kod));
    modBtnlari.set(m.kod, b);
    aracKutu.appendChild(b);
  }
  yanPanel.appendChild(aracBaslik);
  yanPanel.appendChild(aracKutu);

  const renkSatir = document.createElement("div");
  renkSatir.className = "hte-satir";
  const renkEtiket = document.createElement("span");
  renkEtiket.textContent = "Renk";
  const renkGirdi = document.createElement("input");
  renkGirdi.type = "color";
  renkGirdi.setAttribute("aria-label", "Çizim rengi");
  renkGirdi.value = durum.renkler[durum.mod] || VARSAYILAN_RENKLER[durum.mod] || "#3A7CA5";
  renkGirdi.addEventListener("input", () => {
    if (durum.renkler[durum.mod]) durum.renkler[durum.mod] = renkGirdi.value;
  });
  renkSatir.appendChild(renkEtiket);
  renkSatir.appendChild(renkGirdi);
  yanPanel.appendChild(renkSatir);

  const kalinlikSatir = document.createElement("div");
  kalinlikSatir.className = "hte-satir";
  const kalinlikEtiket = document.createElement("span");
  kalinlikEtiket.textContent = "Kalınlık";
  const kalinlikGirdi = document.createElement("input");
  kalinlikGirdi.type = "range";
  kalinlikGirdi.min = "1";
  kalinlikGirdi.max = "24";
  kalinlikGirdi.step = "1";
  kalinlikGirdi.value = String(durum.kalinlik);
  kalinlikGirdi.setAttribute("aria-label", "Çizgi kalınlığı");
  const kalinlikDeger = document.createElement("span");
  kalinlikDeger.className = "hte-deger";
  kalinlikDeger.textContent = String(durum.kalinlik);
  kalinlikGirdi.addEventListener("input", () => {
    durum.kalinlik = Number(kalinlikGirdi.value) || 6;
    kalinlikDeger.textContent = String(durum.kalinlik);
  });
  kalinlikSatir.appendChild(kalinlikEtiket);
  kalinlikSatir.appendChild(kalinlikGirdi);
  kalinlikSatir.appendChild(kalinlikDeger);
  yanPanel.appendChild(kalinlikSatir);

  const bilgi = document.createElement("div");
  bilgi.className = "hte-bilgi";
  yanPanel.appendChild(bilgi);
  const ipucu = document.createElement("div");
  ipucu.className = "hte-not";
  yanPanel.appendChild(ipucu);
  const kisayol = document.createElement("div");
  kisayol.className = "hte-not";
  kisayol.textContent = "Windows: tekerlekle yakınlaştır, Boşluk + sürükle kaydır, Ctrl+Z geri al, Ctrl+Y yinele. APK: tek parmak çizer, iki parmak kaydırır ve yakınlaştırır.";
  yanPanel.appendChild(kisayol);

  // Çizim "Onayla" denene kadar haritaya işlenmez.
  const taslakCubuk = document.createElement("div");
  taslakCubuk.hidden = true;
  taslakCubuk.setAttribute("style", "position:absolute;left:0;right:0;bottom:12px;display:flex;gap:8px;justify-content:center;z-index:2");
  const onaylaBtn = dugmeOlustur("✓ Onayla");
  const parcaBtn = dugmeOlustur("Son parçayı sil");
  const vazgecBtn = dugmeOlustur("Vazgeç");
  onaylaBtn.style.background = "#1C5C96";
  onaylaBtn.style.color = "#fff";
  onaylaBtn.addEventListener("click", () => taslakKaydet());
  parcaBtn.addEventListener("click", () => { durum.taslak.pop(); onizlemeCiz(); });
  vazgecBtn.addEventListener("click", () => { durum.taslak = []; onizlemeCiz(); durumMesaji("Taslak silindi."); });
  taslakCubuk.append(onaylaBtn, parcaBtn, vazgecBtn);
  tuvalKutu.style.position = "relative";
  tuvalKutu.appendChild(taslakCubuk);
  govde.appendChild(tuvalKutu);
  govde.appendChild(yanPanel);
  katman.appendChild(govde);
  document.body.appendChild(katman);
  document.documentElement.classList.add("hte-acik");
  document.body.classList.add("hte-acik");

  // ---- SVG katmanları ----
  const zemin = svgElemani("rect", { x: 0, y: 0, width: durum.w, height: durum.h, fill: harita.renk || EDITOR_SEVIYE_ZEMIN[seviye] || "#BFD8EC" });
  svg.appendChild(zemin);
  const izgaraKatman = svgElemani("g", { class: "hte-izgara" });
  const karaKatman = svgElemani("g", { class: "hte-kara-katman" });
  const cizgiKatman = svgElemani("g", { class: "hte-cizgi-katman" });
  const baglantiKatman = svgElemani("g", { class: "hte-baglanti-katman" });
  const pinKatman = svgElemani("g", { class: "hte-pin-katman" });
  const onizlemeKatman = svgElemani("g", { class: "hte-onizleme-katman", "pointer-events": "none" });
  svg.appendChild(izgaraKatman);
  svg.appendChild(karaKatman);
  svg.appendChild(cizgiKatman);
  svg.appendChild(baglantiKatman);
  svg.appendChild(pinKatman);
  svg.appendChild(onizlemeKatman);

  const izgaraCiz = () => {
    izgaraKatman.replaceChildren();
    const kalinlik = Math.max(0.8, 1 * durum.olcek);
    for (let gx = 10; gx < 100; gx += 10) {
      const px = (gx / 100) * durum.w;
      izgaraKatman.appendChild(svgElemani("line", { x1: px, y1: 0, x2: px, y2: durum.h, stroke: "rgba(22,50,74,0.10)", "stroke-width": kalinlik }));
    }
    for (let gy = 10; gy < 100; gy += 10) {
      const py = (gy / 100) * durum.h;
      izgaraKatman.appendChild(svgElemani("line", { x1: 0, y1: py, x2: durum.w, y2: py, stroke: "rgba(22,50,74,0.10)", "stroke-width": kalinlik }));
    }
  };

  const olcekHesapla = () => {
    const genislik = Math.max(240, tuvalKutu.clientWidth || 900);
    durum.olcek = durum.w / genislik;
  };

  const noktaMetni = (noktalar) => noktalar
    .map((p) => `${((p[0] / 100) * durum.w).toFixed(1)},${((p[1] / 100) * durum.h).toFixed(1)}`)
    .join(" ");

  const gorunumUygula = () => {
    const g = durum.gorunum;
    svg.setAttribute("viewBox", `${g.x} ${g.y} ${durum.w / g.k} ${durum.h / g.k}`);
    zoomYazi.textContent = `${Math.round(g.k * 100)}%`;
  };

  const gecmisDugmeleriGuncelle = () => {
    geriAlBtn.disabled = !durum.gecmis.geriAlabilir();
    yineleBtn.disabled = !durum.gecmis.yineleyebilir();
  };

  const durumMesaji = (metin) => {
    if (!durumYazi) return;
    durumYazi.textContent = metin || "";
    clearTimeout(durum.durumZaman);
    if (metin) durum.durumZaman = setTimeout(() => { durumYazi.textContent = ""; }, 2600);
  };

  const seciliBilgiGuncelle = () => {
    const yer = (harita.yerler || []).find((y) => y && y.id === durum.seciliYerId);
    bilgi.textContent = yer ? `Seçili: ${yer.ad || yer.id}` : "Seçili nokta yok.";
  };

  const tamCiz = () => {
    olcekHesapla();
    const olcek = durum.olcek;
    karaKatman.replaceChildren();
    cizgiKatman.replaceChildren();
    baglantiKatman.replaceChildren();
    pinKatman.replaceChildren();
    const karaYaziBoy = 13 * olcek;
    const pinYariCap = 9 * olcek;
    const pinCizgi = Math.max(1.5, 2.4 * olcek);
    const etiketBoy = 12 * olcek;

    // Kara / ada poligonları
    for (const y of harita.yerler || []) {
      if (!y || !Array.isArray(y.sekil) || y.sekil.length < 3) continue;
      const g = svgElemani("g", { "data-hte-sil-kara": y.id });
      const kenar = kalinlikKirp(y.kalinlik, 2.4) * Math.max(1, olcek * 0.8);
      g.appendChild(svgElemani("polygon", {
        points: noktaMetni(y.sekil),
        fill: y.renk || "#DCE5D5",
        stroke: "#6D8377",
        "stroke-width": kenar,
        "stroke-linejoin": "round",
        opacity: 0.94
      }));
      if (y.ad) {
        const cx = (Number(y.x) || 50) / 100 * durum.w;
        const cy = (Number(y.y) || 50) / 100 * durum.h;
        const t = svgElemani("text", {
          x: cx, y: cy, "text-anchor": "middle",
          fill: "#3E5568", opacity: 0.55, "pointer-events": "none",
          "font-family": "Bodoni Moda, Georgia, serif", "font-size": karaYaziBoy, "letter-spacing": 2 * olcek
        });
        t.textContent = String(y.ad).toUpperCase();
        g.appendChild(t);
      }
      karaKatman.appendChild(g);
    }

    // Nehir / yol çizgileri
    for (const c of harita.cizgiler || []) {
      if (!c || !Array.isArray(c.noktalar) || c.noktalar.length < 2) continue;
      const nehirMi = c.tur === "nehir" || c.tur === "su";
      const kalin = kalinlikKirp(c.kalinlik, nehirMi ? 6 : 4) * olcek;
      const g = svgElemani("g", { "data-hte-sil-cizgi": c.id });
      g.appendChild(svgElemani("polyline", {
        points: noktaMetni(c.noktalar),
        fill: "none",
        stroke: c.renk || (nehirMi ? "#5A9AC4" : "#8F7E6A"),
        "stroke-width": kalin,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        opacity: 0.86
      }));
      g.appendChild(svgElemani("polyline", {
        points: noktaMetni(c.noktalar),
        fill: "none",
        stroke: "transparent",
        "stroke-width": Math.max(28 * olcek, kalin * 3),
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "pointer-events": "stroke"
      }));
      cizgiKatman.appendChild(g);
    }

    // Oynanabilir noktalar
    const noktalar = (harita.yerler || []).filter((y) => y && y.id && !(y.tur === "Kıta" && Array.isArray(y.sekil) && y.sekil.length > 2));
    const konumMap = new Map(noktalar.map((y) => [y.id, {
      x: ((Number.isFinite(Number(y.x)) ? Number(y.x) : 50) / 100) * durum.w,
      y: ((Number.isFinite(Number(y.y)) ? Number(y.y) : 50) / 100) * durum.h
    }]));

    const cizilenBag = new Set();
    for (const y of noktalar) {
      for (const bId of y.baglantilar || []) {
        if (!konumMap.has(bId)) continue;
        const k = y.id < bId ? `${y.id}::${bId}` : `${bId}::${y.id}`;
        if (cizilenBag.has(k)) continue;
        cizilenBag.add(k);
        const a = konumMap.get(y.id);
        const b = konumMap.get(bId);
        baglantiKatman.appendChild(svgElemani("line", {
          x1: a.x, y1: a.y, x2: b.x, y2: b.y,
          stroke: "#2B6285", "stroke-width": Math.max(1.5, 2.4 * olcek), "stroke-dasharray": `${8 * olcek} ${5 * olcek}`, opacity: 0.65,
          "pointer-events": "none"
        }));
      }
    }

    const nobetci = durum.mod === "sec" || durum.mod === "baglanti";
    for (const y of noktalar) {
      const pos = konumMap.get(y.id);
      const secili = y.id === durum.seciliYerId;
      const bagKaynak = y.id === durum.baglantiKaynakId;
      const drm = y.baslangicDurumu || "sakin";
      const renk = drm === "dusman" ? "#B83A3A" : (drm === "kaos" ? "#B9771D" : "#2E7D6B");
      const g = svgElemani("g", {
        class: "hte-pin" + (secili ? " hte-pin-secili" : ""),
        "data-hte-yer": y.id,
        style: nobetci ? "" : "pointer-events:none"
      });
      if (secili || bagKaynak) {
        g.appendChild(svgElemani("circle", {
          cx: pos.x, cy: pos.y, r: pinYariCap * 1.7, fill: "none",
          stroke: bagKaynak ? "#D49B2A" : "#3A7CA5", "stroke-width": Math.max(2, 3 * olcek),
          "stroke-dasharray": bagKaynak ? `${6 * olcek} ${4 * olcek}` : null,
          "pointer-events": "none"
        }));
      }
      g.appendChild(svgElemani("circle", {
        cx: pos.x, cy: pos.y, r: pinYariCap,
        fill: y.gizli ? "#E3EEF7" : "#FFFFFF",
        stroke: renk, "stroke-width": pinCizgi,
        "stroke-dasharray": y.gizli ? `${5 * olcek} ${3 * olcek}` : null
      }));
      g.appendChild(svgElemani("circle", { cx: pos.x, cy: pos.y, r: pinYariCap * 0.36, fill: renk, "pointer-events": "none" }));
      const etiket = `${y.gizli ? "🔒 " : ""}${y.ad || y.id}`;
      const t = svgElemani("text", {
        x: pos.x, y: pos.y + pinYariCap * 2.5, "text-anchor": "middle",
        fill: "#16324A", "font-family": "Karla, sans-serif", "font-size": etiketBoy, "font-weight": 700,
        "pointer-events": "none", stroke: "rgba(255,255,255,0.85)", "stroke-width": Math.max(2, 3 * olcek), "paint-order": "stroke"
      });
      t.textContent = etiket;
      g.appendChild(t);

      g.addEventListener("pointerdown", (ev) => {
        if (durum.bosluk || (ev.pointerType === "mouse" && ev.button !== 0)) return;
        if (durum.mod === "sec") {
          ev.stopPropagation();
          ev.preventDefault();
          durum.seciliYerId = y.id;
          durum.baglantiKaynakId = null;
          durum.suruklenen = { id: y.id, basX: ev.clientX, basY: ev.clientY, tasindi: false, pointerId: ev.pointerId };
          try { svg.setPointerCapture(ev.pointerId); } catch { /* yok */ }
          tamCiz();
          seciliBilgiGuncelle();
        } else if (durum.mod === "baglanti") {
          ev.stopPropagation();
          ev.preventDefault();
          baglantiTikla(y.id);
        }
      });
      pinKatman.appendChild(g);
    }
    gorunumUygula();
    seciliBilgiGuncelle();
  };

  let onizlemeRaf = 0;
  const onizlemeCiz = () => {
    onizlemeKatman.replaceChildren();
    taslakCubuk.hidden = !durum.taslak.length;
    const olcek = durum.olcek;
    const karaMi = durum.mod === "poligon";
    const renk = durum.renkler[durum.mod] || "#3A7CA5";
    const kalin = durum.kalinlik * olcek;
    const parcalar = durum.hamNoktalar.length ? durum.taslak.concat([durum.hamNoktalar]) : durum.taslak;
    for (const grup of taslakGruplari(parcalar)) {
      if (grup.length < 2) continue;
      const alan = karaMi && grup.length >= 3;
      onizlemeKatman.appendChild(svgElemani(alan ? "polygon" : "polyline", {
        points: noktaMetni(yumusat(grup, alan)),
        fill: alan ? renk : "none", "fill-opacity": 0.30,
        stroke: renk, "stroke-width": alan ? Math.max(1.5, kalin * 0.5) : kalin,
        "stroke-linecap": "round", "stroke-linejoin": "round",
        "stroke-dasharray": `${9 * olcek} ${6 * olcek}`
      }));
    }
  };

  const onizlemePlanla = () => {
    if (onizlemeRaf) return;
    onizlemeRaf = requestAnimationFrame(() => {
      onizlemeRaf = 0;
      onizlemeCiz();
    });
  };

  // ---- Görünüm / koordinat yardımcıları ----
  const dunyaNoktasi = (clientX, clientY) => {
    const ctm = svg.getScreenCTM && svg.getScreenCTM();
    if (ctm && typeof svg.createSVGPoint === "function") {
      const nokta = svg.createSVGPoint();
      nokta.x = clientX;
      nokta.y = clientY;
      const donusen = nokta.matrixTransform(ctm.inverse());
      return { x: donusen.x, y: donusen.y };
    }
    const rect = svg.getBoundingClientRect();
    const g = durum.gorunum;
    const vw = durum.w / g.k;
    const vh = durum.h / g.k;
    return {
      x: g.x + ((clientX - rect.left) / Math.max(1, rect.width)) * vw,
      y: g.y + ((clientY - rect.top) / Math.max(1, rect.height)) * vh
    };
  };

  const hamYuzde = (clientX, clientY) => {
    const p = dunyaNoktasi(clientX, clientY);
    return {
      x: Math.max(0, Math.min(100, (p.x / durum.w) * 100)),
      y: Math.max(0, Math.min(100, (p.y / durum.h) * 100))
    };
  };

  const gorunumOrani = (clientX, clientY) => {
    const p = dunyaNoktasi(clientX, clientY);
    const g = durum.gorunum;
    return {
      fx: Math.max(0, Math.min(1, ((p.x - g.x) * g.k) / durum.w)),
      fy: Math.max(0, Math.min(1, ((p.y - g.y) * g.k) / durum.h))
    };
  };

  const gorunumAyarla = (yeni) => {
    durum.gorunum = gorunumSinirla(yeni, durum.w, durum.h);
    gorunumUygula();
  };

  // ---- İşlemler ----
  function baglantiTikla(id) {
    if (!durum.baglantiKaynakId) {
      durum.baglantiKaynakId = id;
      durumMesaji("Bağlantı için ikinci noktaya dokun.");
      tamCiz();
      return;
    }
    if (durum.baglantiKaynakId === id) {
      durum.baglantiKaynakId = null;
      tamCiz();
      return;
    }
    const eklendi = haritaBaglantiDegistir(harita, durum.baglantiKaynakId, id);
    durum.baglantiKaynakId = null;
    durum.gecmis.kaydet(harita);
    gecmisDugmeleriGuncelle();
    tamCiz();
    durumMesaji(eklendi ? "Bağlantı eklendi." : "Bağlantı kaldırıldı.");
  }

  function noktaKoy(ev) {
    const pct = hamYuzde(ev.clientX, ev.clientY);
    const yeni = haritaNoktaEkle(harita, { x: koordinatKirp(pct.x, 50), y: koordinatKirp(pct.y, 50) });
    if (!yeni) return;
    durum.seciliYerId = yeni.id;
    durum.gecmis.kaydet(harita);
    gecmisDugmeleriGuncelle();
    tamCiz();
    durumMesaji(`Yeni nokta eklendi: ${yeni.ad}`);
  }

  function silgiDene(ev) {
    const hedef = ev.target && ev.target.closest ? ev.target.closest("[data-hte-sil-cizgi],[data-hte-sil-kara]") : null;
    if (!hedef) return;
    const cizgiId = hedef.getAttribute("data-hte-sil-cizgi");
    const karaId = hedef.getAttribute("data-hte-sil-kara");
    let silindi = false;
    if (cizgiId) silindi = haritaOgeSil(harita, "cizgi", cizgiId);
    else if (karaId) silindi = haritaOgeSil(harita, "kara", karaId);
    if (!silindi) return;
    durum.gecmis.kaydet(harita);
    gecmisDugmeleriGuncelle();
    tamCiz();
    durumMesaji(cizgiId ? "Çizgi tamamen silindi." : "Kara silindi.");
  }

  // Öncekinin dibinde (ekranda 24 px) başlayan çizgi birleşir, uzakta başlayan ayrı ada olur.
  function taslakGruplari(parcalar) {
    const m = onizlemeKatman.getScreenCTM ? onizlemeKatman.getScreenCTM() : null;
    const pxBirim = m && m.a ? Math.abs(m.a) : 1;
    const xy = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
    const gruplar = [];
    for (const parca of parcalar) {
      const son = gruplar[gruplar.length - 1];
      if (son) {
        const a = xy(son[son.length - 1]);
        const b = xy(parca[0]);
        if (Math.hypot((a[0] - b[0]) * durum.w / 100, (a[1] - b[1]) * durum.h / 100) * pxBirim <= 24) { son.push(...parca); continue; }
      }
      gruplar.push(parca.slice());
    }
    return gruplar;
  }

  // Chaikin: titrek ve köşeli hatları yuvarlak eğriye çevirir.
  function yumusat(noktalar, kapali) {
    // Önce seyrelt: sık noktalarda köşe kırpma gözle görülmez.
    let n = rdpSadelestir(noktalar, 1);
    for (let tur = 0; tur < 3; tur++) {
      const yeni = kapali ? [] : [n[0]];
      const son = kapali ? n.length : n.length - 1;
      for (let i = 0; i < son; i++) {
        const p = n[i];
        const q = n[(i + 1) % n.length];
        const ara = (t) => Array.isArray(p)
          ? [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
          : { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
        yeni.push(ara(0.25), ara(0.75));
      }
      if (!kapali) yeni.push(n[n.length - 1]);
      n = yeni;
    }
    return n;
  }

  function cizimiTamamla(ham) {
    // Parmak kalkınca parça taslağa eklenir; sonraki dokunuş aynı çizimi sürdürür.
    const parca = Array.isArray(ham) ? ham.slice() : [];
    durum.hamNoktalar = [];
    if (parca.length >= 3) durum.taslak.push(parca);
    onizlemeCiz();
    if (durum.taslak.length) durumMesaji("Devam etmek için çizmeyi sürdür, bitince Onayla.");
  }

  function taslakKaydet() {
    const karaMi = durum.mod === "poligon";
    const renk = durum.renkler[durum.mod] || (karaMi ? "#DCE5D5" : "#8F7E6A");
    let adet = 0;
    for (const grup of taslakGruplari(durum.taslak)) {
      const sonuc = serbestCizimTamamla(yumusat(grup, karaMi), { karaMi, epsilon: 0.25 });
      if (!sonuc) continue;
      const kayit = karaMi
        ? haritaSekilEkle(harita, sonuc.noktalar, { ad: "Yeni Kara", tur: "Kıta", renk, kalinlik: durum.kalinlik })
        : haritaCizgiEkle(harita, sonuc.noktalar, { ad: durum.mod === "nehir" ? "Nehir" : "Yol", tur: durum.mod, renk, kalinlik: durum.kalinlik });
      if (kayit) adet++;
    }
    durum.hamNoktalar = [];
    if (onizlemeRaf) { cancelAnimationFrame(onizlemeRaf); onizlemeRaf = 0; }
    if (!adet) { durumMesaji("Çok kısa dokunuş: şekil oluşturulmadı."); return; }
    durum.taslak = [];
    onizlemeCiz();
    durum.gecmis.kaydet(harita);
    gecmisDugmeleriGuncelle();
    tamCiz();
    durumMesaji(`${adet} ${karaMi ? "kara" : durum.mod === "nehir" ? "nehir" : "yol"} kaydedildi.`);
  }

  function modAyarla(kod) {
    if (durum.taslak.length && kod !== durum.mod) { durum.taslak = []; durumMesaji("Onaylanmamış taslak silindi."); }
    durum.mod = kod;
    katman.dataset.mod = kod;
    durum.baglantiKaynakId = null;
    durum.hamNoktalar = [];
    durum.cizimPointer = null;
    durum.suruklenen = null;
    durum.pan = null;
    durum.ikiParmak = null;
    durum.dokunus.sifirla();
    onizlemeCiz();
    for (const [k, b] of modBtnlari) {
      b.classList.toggle("aktif", k === kod);
      b.setAttribute("aria-pressed", k === kod ? "true" : "false");
    }
    const renkModu = !!durum.renkler[kod];
    renkSatir.classList.toggle("hte-gizli", !renkModu);
    kalinlikSatir.classList.toggle("hte-gizli", !renkModu);
    if (renkModu) {
      renkGirdi.value = durum.renkler[kod];
      durum.kalinlik = VARSAYILAN_KALINLIK[kod] || 6;
      kalinlikGirdi.value = String(durum.kalinlik);
      kalinlikDeger.textContent = String(durum.kalinlik);
    }
    const m = MODLAR.find((x) => x.kod === kod);
    ipucu.textContent = m ? m.ipucu : "";
    tamCiz();
  }

  function geriAl() {
    if (durum.taslak.length) { durum.taslak.pop(); onizlemeCiz(); return; }
    const anlik = durum.gecmis.geriAl();
    if (!anlik) return;
    anlikGoruntuyuUygula(harita, anlik);
    durum.hamNoktalar = [];
    durum.seciliYerId = null;
    durum.baglantiKaynakId = null;
    durum.suruklenen = null;
    durum.dokunus.sifirla();
    onizlemeCiz();
    gecmisDugmeleriGuncelle();
    tamCiz();
    durumMesaji("Geri alındı.");
  }

  function yinele() {
    const anlik = durum.gecmis.yinele();
    if (!anlik) return;
    anlikGoruntuyuUygula(harita, anlik);
    durum.hamNoktalar = [];
    durum.seciliYerId = null;
    durum.baglantiKaynakId = null;
    durum.suruklenen = null;
    durum.dokunus.sifirla();
    onizlemeCiz();
    gecmisDugmeleriGuncelle();
    tamCiz();
    durumMesaji("Yinelendi.");
  }

  // ---- İki parmak / kaydırma ----
  function parmakIstatistik() {
    const istemciler = [];
    for (const [id, p] of durum.dokunus.parmaklar) {
      if (p.tip !== "touch") continue;
      const c = durum.istemci.get(id);
      if (c) istemciler.push(c);
    }
    if (istemciler.length < 2) return null;
    const a = istemciler[0];
    const b = istemciler[1];
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const mesafe = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
    const oran = gorunumOrani(mx, my);
    return { fx: oran.fx, fy: oran.fy, mesafe };
  }

  function hazirIkiParmak() {
    const istat = parmakIstatistik();
    if (!istat) { durum.ikiParmak = null; return null; }
    durum.ikiParmak = { gorunum: { ...durum.gorunum }, fx0: istat.fx, fy0: istat.fy, d0: istat.mesafe };
    return durum.ikiParmak;
  }

  function panBasla(ev) {
    const matris = svg.getScreenCTM && svg.getScreenCTM();
    durum.pan = {
      id: ev.pointerId,
      basX: ev.clientX,
      basY: ev.clientY,
      gorunum: { ...durum.gorunum },
      a: matris && matris.a ? matris.a : 1,
      d: matris && matris.d ? matris.d : 1
    };
    try { svg.setPointerCapture(ev.pointerId); } catch { /* yok */ }
  }

  function panHareket(ev) {
    const p = durum.pan;
    if (!p) return;
    const dx = (ev.clientX - p.basX) / (p.a || 1);
    const dy = (ev.clientY - p.basY) / (p.d || 1);
    gorunumAyarla({ k: p.gorunum.k, x: p.gorunum.x - dx, y: p.gorunum.y - dy });
  }

  // ---- Pointer olayları ----
  function asagi(ev) {
    if (ev.pointerType === "mouse" && ev.button !== 0 && ev.button !== 1) return;
    const pct = hamYuzde(ev.clientX, ev.clientY);

    if (durum.bosluk || (ev.pointerType === "mouse" && ev.button === 1)) {
      panBasla(ev);
      ev.preventDefault();
      return;
    }
    if (durum.pan) return;

    if (durum.mod === "silgi") {
      silgiDene(ev);
      ev.preventDefault();
      return;
    }
    if (durum.mod === "nokta") {
      if (ev.pointerType !== "mouse" || ev.button === 0) noktaKoy(ev);
      ev.preventDefault();
      return;
    }
    if (durum.mod === "sec") {
      if (ev.pointerType === "touch" || ev.pointerType === "pen") {
        panBasla(ev);
        ev.preventDefault();
      }
      return;
    }
    if (durum.mod === "baglanti") return;

    // Çizim modları: kara / nehir / yol
    const tip = ev.pointerType || "mouse";
    const simdi = performance.now();
    durum.istemci.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    const sonuc = durum.dokunus.basla({ id: ev.pointerId, tip, x: pct.x, y: pct.y, simdi });
    if (sonuc.tip === "yok") {
      durum.istemci.delete(ev.pointerId);
      return;
    }
    try { svg.setPointerCapture(ev.pointerId); } catch { /* yok */ }
    if (sonuc.tip === "cizim") {
      durum.cizimPointer = ev.pointerId;
      durum.hamNoktalar = [[pct.x, pct.y]];
      onizlemePlanla();
    } else if (sonuc.tip === "iptal") {
      // İkinci parmak değdi: yarım çizgi iptal edilir.
      durum.cizimPointer = null;
      durum.hamNoktalar = [];
      if (onizlemeRaf) { cancelAnimationFrame(onizlemeRaf); onizlemeRaf = 0; }
      onizlemeCiz();
      hazirIkiParmak();
      durumMesaji("İkinci parmak: çizim iptal edildi. İki parmakla kaydır veya yakınlaştır.");
    } else if (sonuc.tip === "kaydirma") {
      if (!durum.ikiParmak) hazirIkiParmak();
    }
    ev.preventDefault();
  }

  function hareket(ev) {
    if (durum.pan && durum.pan.id === ev.pointerId) {
      panHareket(ev);
      return;
    }
    if (durum.suruklenen && durum.suruklenen.pointerId === ev.pointerId) {
      const s = durum.suruklenen;
      if (Math.hypot(ev.clientX - s.basX, ev.clientY - s.basY) > 4) s.tasindi = true;
      if (!s.tasindi) return;
      const yer = (harita.yerler || []).find((y) => y && y.id === s.id);
      if (yer) {
        const pct = hamYuzde(ev.clientX, ev.clientY);
        yer.x = koordinatKirp(pct.x, 50);
        yer.y = koordinatKirp(pct.y, 50);
        tamCiz();
      }
      ev.preventDefault();
      return;
    }
    if (durum.istemci.has(ev.pointerId)) durum.istemci.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (!durum.dokunus.parmaklar.has(ev.pointerId)) return;

    const pct = hamYuzde(ev.clientX, ev.clientY);
    const sonuc = durum.dokunus.hareket({ id: ev.pointerId, x: pct.x, y: pct.y, simdi: performance.now() });
    if (sonuc.tip === "nokta") {
      const son = durum.hamNoktalar[durum.hamNoktalar.length - 1];
      if (!son || Math.hypot(pct.x - son[0], pct.y - son[1]) >= 0.05) {
        if (durum.hamNoktalar.length < 6000) durum.hamNoktalar.push([pct.x, pct.y]);
        onizlemePlanla();
      }
    } else if (sonuc.tip === "kaydirma") {
      let istat = parmakIstatistik();
      if (istat && !durum.ikiParmak) hazirIkiParmak();
      istat = parmakIstatistik();
      if (istat && durum.ikiParmak) {
        const b = durum.ikiParmak;
        gorunumAyarla(ikiParmakGorunum(b.gorunum, {
          w: durum.w, h: durum.h,
          fx0: b.fx0, fy0: b.fy0,
          fx1: istat.fx, fy1: istat.fy,
          oran: istat.mesafe / b.d0
        }));
      }
    }
    if (durum.hamNoktalar.length) ev.preventDefault();
  }

  function yukari(ev) {
    if (durum.pan && durum.pan.id === ev.pointerId) {
      durum.pan = null;
      try { svg.releasePointerCapture(ev.pointerId); } catch { /* yok */ }
      return;
    }
    if (durum.suruklenen && durum.suruklenen.pointerId === ev.pointerId) {
      const s = durum.suruklenen;
      durum.suruklenen = null;
      try { svg.releasePointerCapture(ev.pointerId); } catch { /* yok */ }
      if (s.tasindi) {
        durum.gecmis.kaydet(harita);
        gecmisDugmeleriGuncelle();
        durumMesaji("Nokta taşındı.");
      }
      return;
    }
    if (!durum.istemci.has(ev.pointerId) && !durum.dokunus.parmaklar.has(ev.pointerId)) return;
    const pct = hamYuzde(ev.clientX, ev.clientY);
    const sonuc = durum.dokunus.bitir({ id: ev.pointerId, x: pct.x, y: pct.y, simdi: performance.now() });
    durum.istemci.delete(ev.pointerId);
    try { svg.releasePointerCapture(ev.pointerId); } catch { /* yok */ }
    if (sonuc.tip === "tamam") {
      cizimiTamamla(sonuc.noktalar || durum.hamNoktalar);
    } else if (sonuc.tip === "kaydirma") {
      if (!parmakIstatistik()) durum.ikiParmak = null;
    }
    if (!durum.dokunus.parmaklar.size) {
      durum.ikiParmak = null;
      if (durum.dokunus.cizimId === null) {
        durum.hamNoktalar = [];
        onizlemeCiz();
      }
    }
  }

  function iptal(ev) {
    if (durum.pan && durum.pan.id === ev.pointerId) {
      durum.pan = null;
      return;
    }
    if (durum.suruklenen && durum.suruklenen.pointerId === ev.pointerId) {
      durum.suruklenen = null;
      return;
    }
    if (durum.istemci.has(ev.pointerId) || durum.dokunus.parmaklar.has(ev.pointerId)) {
      durum.dokunus.iptalEt(ev.pointerId);
      durum.istemci.delete(ev.pointerId);
    }
    durum.hamNoktalar = [];
    durum.cizimPointer = null;
    if (onizlemeRaf) { cancelAnimationFrame(onizlemeRaf); onizlemeRaf = 0; }
    onizlemeCiz();
    if (!parmakIstatistik()) durum.ikiParmak = null;
  }

  svg.addEventListener("pointerdown", asagi);
  svg.addEventListener("pointermove", hareket);
  svg.addEventListener("pointerup", yukari);
  svg.addEventListener("pointercancel", iptal);

  function tekerlek(ev) {
    ev.preventDefault();
    const oran = gorunumOrani(ev.clientX, ev.clientY);
    const delta = Math.max(-600, Math.min(600, ev.deltaY));
    const carpan = Math.exp(-delta * 0.0015);
    durum.gorunum = gorunumYakinlastir(durum.gorunum, {
      w: durum.w, h: durum.h,
      yeniK: durum.gorunum.k * carpan,
      fx: oran.fx, fy: oran.fy
    });
    gorunumUygula();
  }
  svg.addEventListener("wheel", tekerlek, { passive: false });

  // ---- Butonlar ----
  geriBtn.addEventListener("click", () => kapat());
  geriAlBtn.addEventListener("click", geriAl);
  yineleBtn.addEventListener("click", yinele);
  zoomEksi.addEventListener("click", () => gorunumAyarla(gorunumYakinlastir(durum.gorunum, { w: durum.w, h: durum.h, yeniK: durum.gorunum.k / 1.25, fx: 0.5, fy: 0.5 })));
  zoomArti.addEventListener("click", () => gorunumAyarla(gorunumYakinlastir(durum.gorunum, { w: durum.w, h: durum.h, yeniK: durum.gorunum.k * 1.25, fx: 0.5, fy: 0.5 })));
  sigdirBtn.addEventListener("click", () => gorunumAyarla({ k: 1, x: 0, y: 0 }));

  // ---- Klavye ----
  const yaziliyorMu = (hedef) => !!(hedef && hedef.tagName && ["INPUT", "TEXTAREA", "SELECT"].includes(hedef.tagName));
  function tusAsagi(ev) {
    if (durum.kapali) return;
    if (ev.code === "Space" && !yaziliyorMu(ev.target)) {
      durum.bosluk = true;
      tuvalKutu.classList.add("hte-bosluk");
      ev.preventDefault();
      return;
    }
    if (ev.key === "Escape") {
      ev.preventDefault();
      kapat();
      return;
    }
    if (yaziliyorMu(ev.target)) return;
    const tus = String(ev.key || "").toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && tus === "z") {
      ev.preventDefault();
      if (ev.shiftKey) yinele(); else geriAl();
      return;
    }
    if ((ev.ctrlKey || ev.metaKey) && tus === "y") {
      ev.preventDefault();
      yinele();
      return;
    }
  }
  function tusYukari(ev) {
    if (ev.code === "Space") {
      durum.bosluk = false;
      tuvalKutu.classList.remove("hte-bosluk");
    }
  }
  function odakKaybi() {
    durum.bosluk = false;
    tuvalKutu.classList.remove("hte-bosluk");
  }
  window.addEventListener("keydown", tusAsagi);
  window.addEventListener("keyup", tusYukari);
  window.addEventListener("blur", odakKaybi);

  // ---- Geri tuşu / geçmiş ----
  let backDinleyici = null;
  let gecmisDurumu = false;
  try {
    const app = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (app && typeof app.addListener === "function") {
      const sonuc = app.addListener("backButton", () => { kapat(); });
      if (sonuc && typeof sonuc.then === "function") {
        sonuc.then((h) => {
          if (durum.kapali) { if (h && typeof h.remove === "function") h.remove(); }
          else backDinleyici = h;
        }).catch(() => {});
      } else {
        backDinleyici = sonuc;
      }
    } else if (window.history && typeof window.history.pushState === "function") {
      window.history.pushState({ tentiforHaritaEditor: true }, "");
      gecmisDurumu = true;
    }
  } catch { /* geri tuşu yoksa sessiz */ }

  function geriTusu() {
    if (durum.kapali) return;
    if (!document.getElementById("haritaTamEkranKatman")) return;
    kapat(false);
  }
  window.addEventListener("popstate", geriTusu);

  // ---- Kapatma ----
  function kapat(gecmistenDon = true) {
    if (durum.kapali) return;
    if (durum.taslak.length && !window.confirm("Onaylanmamış çizim silinsin mi?")) return;
    durum.kapali = true;
    clearTimeout(durum.durumZaman);
    if (onizlemeRaf) { cancelAnimationFrame(onizlemeRaf); onizlemeRaf = 0; }
    window.removeEventListener("keydown", tusAsagi);
    window.removeEventListener("keyup", tusYukari);
    window.removeEventListener("blur", odakKaybi);
    window.removeEventListener("popstate", geriTusu);
    try {
      if (backDinleyici && typeof backDinleyici.remove === "function") backDinleyici.remove();
    } catch { /* yok */ }
    durum.dokunus.sifirla();
    katman.remove();
    document.documentElement.classList.remove("hte-acik");
    document.body.classList.remove("hte-acik");
    if (typeof kopru.seciliYerAyarla === "function" && durum.seciliYerId) kopru.seciliYerAyarla(durum.seciliYerId);
    if (typeof kopru.yenile === "function") kopru.yenile();
    if (gecmisDurumu) {
      gecmisDurumu = false;
      try {
        if (window.history && window.history.state && window.history.state.tentiforHaritaEditor) window.history.back();
      } catch { /* yok */ }
    }
  }

  // Başlangıç görünümü
  modAyarla(durum.mod);
  izgaraCiz();
  tamCiz();
  gecmisDugmeleriGuncelle();
  durumMesaji("");

  return { kapat };
}

function dugmeEkle() {
  const kopru = window.TentiforMaceraHaritaKopru;
  if (!kopru) return;
  const platform = window.TentiforOrtam && typeof window.TentiforOrtam.platform === "function"
    ? window.TentiforOrtam.platform()
    : "web";
  if (platform === "web") return;
  const cubuk = document.getElementById("editorModCubuk");
  if (!cubuk || document.getElementById("btnTamEkranEditor")) return;
  const btn = document.createElement("button");
  btn.id = "btnTamEkranEditor";
  btn.type = "button";
  btn.className = "kucuk ana";
  btn.textContent = "Tam Ekran Çiz";
  btn.addEventListener("click", () => tamEkranAc(kopru));
  cubuk.appendChild(btn);
}

function platformAl() {
  return window.TentiforOrtam && typeof window.TentiforOrtam.platform === "function"
    ? window.TentiforOrtam.platform()
    : "web";
}

// Evren Atölyesi harita araç çubuğu bu düğmeyi çağırır; web'de boş döner.
window.evrenHaritaTamEkranDugmesi = function () {
  if (platformAl() === "web") return "";
  return '<button type="button" class="dugme" data-evh-tam-ekran>⛶ Tam Ekran Çiz</button>';
};

function evrenDugmesiEkle() {
  if (platformAl() === "web") return;
  const cubuk = document.querySelector("#evrenSayfa .evh-arac");
  if (!cubuk || cubuk.querySelector("[data-evh-tam-ekran]")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "dugme";
  btn.setAttribute("data-evh-tam-ekran", "");
  btn.textContent = "⛶ Tam Ekran Çiz";
  cubuk.appendChild(btn);
  // Uygulamada harita sekmesi açılınca doğrudan serbest çizim gelir (harita başına bir kez).
  const anahtar = location.pathname + location.search;
  const kopru = window.TentiforEvrenHaritaKopru;
  if (!otomatikAcilan.has(anahtar) && kopru && kopru.haritaAl && kopru.haritaAl()) {
    otomatikAcilan.add(anahtar);
    tamEkranAc(kopru);
  }
}

const otomatikAcilan = new Set();

document.addEventListener("click", (ev) => {
  const sekme = ev.target && ev.target.closest ? ev.target.closest("#yazarSekmeleri .sekme-btn") : null;
  if (sekme && platformAl() !== "web" && /Harita/.test(sekme.textContent)) setTimeout(() => tamEkranAc(window.TentiforMaceraHaritaKopru), 50);
});

document.addEventListener("click", (ev) => {
  const btn = ev.target && ev.target.closest ? ev.target.closest("[data-evh-tam-ekran]") : null;
  if (!btn) return;
  ev.preventDefault();
  tamEkranAc(window.TentiforEvrenHaritaKopru);
});

window.TentiforHaritaTamEkran = {
  ac: () => tamEkranAc(window.TentiforMaceraHaritaKopru)
};

function uygulamaDugmeleriniEkle() {
  dugmeEkle();
  evrenDugmesiEkle();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", uygulamaDugmeleriniEkle, { once: true });
else uygulamaDugmeleriniEkle();
window.addEventListener("hashchange", evrenDugmesiEkle);
if (platformAl() !== "web" && document.body && typeof MutationObserver === "function") {
  new MutationObserver(evrenDugmesiEkle).observe(document.body, { childList: true, subtree: true });
}
