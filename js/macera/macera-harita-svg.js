// js/macera/macera-harita-svg.js
// Harici kütüphanesiz, responsive, interaktif SVG düğüm haritası.
// CSP uyumlu: tüm etkileşimler addEventListener ile bağlanır, inline onclick yoktur.

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== null && v !== undefined) el.setAttribute(k, String(v));
  }
  return el;
}

function dugumleriNormalizeEt(dugumler = []) {
  return dugumler.map((d) => {
    if (typeof d === "string") {
      return { id: d, ad: d, aciklama: "", baglantilar: null };
    }
    return {
      id: d.id,
      ad: d.ad || d.id,
      aciklama: d.aciklama || "",
      baglantilar: Array.isArray(d.baglantilar) ? d.baglantilar : null
    };
  });
}

function baglantilariCikar(dugumler) {
  const idSet = new Set(dugumler.map((d) => d.id));
  const goruldu = new Set();
  const kenarlar = [];

  const ekle = (a, b) => {
    if (!a || !b || a === b || !idSet.has(a) || !idSet.has(b)) return;
    const anahtar = a < b ? `${a}::${b}` : `${b}::${a}`;
    if (goruldu.has(anahtar)) return;
    goruldu.add(anahtar);
    kenarlar.push([a, b]);
  };

  let acikBaglantiVar = false;
  for (const d of dugumler) {
    if (Array.isArray(d.baglantilar) && d.baglantilar.length > 0) {
      acikBaglantiVar = true;
      for (const hedef of d.baglantilar) ekle(d.id, hedef);
    }
  }

  if (!acikBaglantiVar) {
    for (let i = 0; i < dugumler.length - 1; i += 1) {
      ekle(dugumler[i].id, dugumler[i + 1].id);
    }
    if (dugumler.length >= 4) {
      ekle(dugumler[0].id, dugumler[dugumler.length - 1].id);
    }
  }

  return kenarlar;
}

function koordinatlariHesapla(dugumler) {
  const n = dugumler.length;
  const genislik = 780;
  if (n === 0) return { genislik, yukseklik: 180, konumlar: {} };
  if (n === 1) {
    return {
      genislik,
      yukseklik: 210,
      konumlar: { [dugumler[0].id]: { x: genislik / 2, y: 105 } }
    };
  }
  if (n === 2) {
    return {
      genislik,
      yukseklik: 210,
      konumlar: {
        [dugumler[0].id]: { x: 220, y: 105 },
        [dugumler[1].id]: { x: 560, y: 105 }
      }
    };
  }
  if (n === 3) {
    return {
      genislik,
      yukseklik: 240,
      konumlar: {
        [dugumler[0].id]: { x: 150, y: 145 },
        [dugumler[1].id]: { x: 390, y: 80 },
        [dugumler[2].id]: { x: 630, y: 145 }
      }
    };
  }

  // 4+ düğüm için dengeli çok katmanlı / eliptik takımyıldızı düzeni
  const sutunSayisi = n <= 6 ? 3 : 4;
  const satirSayisi = Math.ceil(n / sutunSayisi);
  const yukseklik = Math.max(290, satirSayisi * 145 + 50);
  const konumlar = {};
  const yatayBosluk = 110;
  const dikeyBosluk = 82;
  const icGenislik = genislik - yatayBosluk * 2;
  const icYukseklik = yukseklik - dikeyBosluk * 2;

  dugumler.forEach((d, idx) => {
    const satir = Math.floor(idx / sutunSayisi);
    const sutun = idx % sutunSayisi;
    const buSatirdakiAdet = Math.min(sutunSayisi, n - satir * sutunSayisi);
    const xOran = buSatirdakiAdet === 1 ? 0.5 : sutun / (buSatirdakiAdet - 1);
    const yOran = satirSayisi === 1 ? 0.5 : satir / (satirSayisi - 1);
    // Organik takımyıldızı hissi için orta düğümlere hafif kavis
    const kavis = buSatirdakiAdet >= 3 && sutun === 1 ? (satir % 2 === 0 ? -24 : 24) : 0;
    konumlar[d.id] = {
      x: Math.round(yatayBosluk + xOran * icGenislik),
      y: Math.round(dikeyBosluk + yOran * icYukseklik + kavis)
    };
  });

  return { genislik, yukseklik, konumlar };
}

function durumIkonuOlustur(durum, cx, cy) {
  const g = svgEl("g", { class: `svg-durum-ikon svg-durum-ikon--${durum}`, "aria-hidden": "true" });
  if (durum === "kaos") {
    // Şimşek / enerji çatlağı ikonu
    g.appendChild(svgEl("path", {
      d: `M ${cx + 2} ${cy - 9} L ${cx - 5} ${cy + 1} L ${cx + 1} ${cy + 1} L ${cx - 2} ${cy + 9} L ${cx + 6} ${cy - 1} L ${cx} ${cy - 1} Z`,
      fill: "currentColor"
    }));
  } else if (durum === "dusman") {
    // Uyarı / tehlike kalkanı ikonu
    g.appendChild(svgEl("path", {
      d: `M ${cx} ${cy - 9} L ${cx + 9} ${cy + 7} L ${cx - 9} ${cy + 7} Z`,
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linejoin": "round"
    }));
    g.appendChild(svgEl("line", {
      x1: cx, y1: cy - 3, x2: cx, y2: cy + 2,
      stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round"
    }));
    g.appendChild(svgEl("circle", { cx, cy: cy + 5, r: "1.1", fill: "currentColor" }));
  } else {
    // Sakin / pusula yıldızı ikonu
    g.appendChild(svgEl("path", {
      d: `M ${cx} ${cy - 8} L ${cx + 3} ${cy - 2} L ${cx + 8} ${cy} L ${cx + 3} ${cy + 2} L ${cx} ${cy + 8} L ${cx - 3} ${cy + 2} L ${cx - 8} ${cy} L ${cx - 3} ${cy - 2} Z`,
      fill: "currentColor"
    }));
  }
  return g;
}

function kisaltAd(ad, maks = 18) {
  const metin = String(ad || "");
  return metin.length > maks ? metin.slice(0, maks - 1) + "…" : metin;
}

function rozetHarfi(ad) {
  const parcalar = String(ad || "?").trim().split(/\s+/).filter(Boolean);
  if (parcalar.length >= 2) return (parcalar[0][0] + parcalar[1][0]).toUpperCase();
  return String(ad || "?").slice(0, 2).toUpperCase();
}

const SVG_KAMERA_DURUM = new WeakMap();
const SVG_YAKIN_MIN = 1;
const SVG_YAKIN_MAKS = 4;

function kameraSinirla(g, w, h) {
  const k = Math.max(SVG_YAKIN_MIN, Math.min(SVG_YAKIN_MAKS, Number(g && g.k) || 1));
  const vw = w / k;
  const vh = h / k;
  const maxX = Math.max(0, w - vw);
  const maxY = Math.max(0, h - vh);
  const x = Math.max(0, Math.min(maxX, Number(g && g.x) || 0));
  const y = Math.max(0, Math.min(maxY, Number(g && g.y) || 0));
  return { k, x, y };
}

function viewBoxMetni(g, w, h) {
  const vw = w / g.k;
  const vh = h / g.k;
  return `${g.x.toFixed(2)} ${g.y.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`;
}

export function svgHaritaCiz(konteyner, secenekler = {}) {
  if (!konteyner) return;
  const dugumler = dugumleriNormalizeEt(secenekler.dugumler || []);
  const durumlar = secenekler.durumlar || {};
  const oyuncular = Array.isArray(secenekler.oyuncular) ? secenekler.oyuncular : [];
  const aktifOyuncu = secenekler.aktifOyuncu || null;
  const komsuKisitli = !!secenekler.komsuKisitli;
  const onDugumSec = typeof secenekler.onDugumSec === "function" ? secenekler.onDugumSec : null;

  konteyner.textContent = "";
  if (dugumler.length === 0) {
    const bos = document.createElement("div");
    bos.className = "svg-harita-bos";
    bos.textContent = "Haritada görüntülenecek düğüm bulunamadı.";
    konteyner.appendChild(bos);
    return;
  }

  const { genislik, yukseklik, konumlar } = koordinatlariHesapla(dugumler);
  const kenarlar = baglantilariCikar(dugumler);

  const komsuSeti = new Set();
  if (aktifOyuncu && aktifOyuncu.dugumId) {
    for (const [aId, bId] of kenarlar) {
      if (aId === aktifOyuncu.dugumId) komsuSeti.add(bId);
      if (bId === aktifOyuncu.dugumId) komsuSeti.add(aId);
    }
  }

  const onceki = SVG_KAMERA_DURUM.get(konteyner);
  const ayniBoyut = onceki && onceki.genislik === genislik && onceki.yukseklik === yukseklik;
  const kamera = ayniBoyut
    ? kameraSinirla(onceki, genislik, yukseklik)
    : { k: 1, x: 0, y: 0 };
  let seciliBilgiId = (onceki && onceki.seciliBilgiId && konumlar[onceki.seciliBilgiId])
    ? onceki.seciliBilgiId
    : null;

  const sahne = document.createElement("div");
  sahne.className = "svg-harita-sahne";

  const svg = svgEl("svg", {
    class: "macera-svg-harita",
    viewBox: viewBoxMetni(kamera, genislik, yukseklik),
    preserveAspectRatio: "xMidYMid meet",
    role: "img",
    "aria-label": "İnteraktif Macera Düğüm Haritası"
  });

  // Arka plan takımyıldızı çizgileri için katman
  const kenarKatmani = svgEl("g", { class: "svg-kenar-katmani" });
  for (const [aId, bId] of kenarlar) {
    const a = konumlar[aId];
    const b = konumlar[bId];
    if (!a || !b) continue;
    const durumA = (durumlar[aId] && durumlar[aId].durum) || "sakin";
    const durumB = (durumlar[bId] && durumlar[bId].durum) || "sakin";
    const tehlikeli = durumA === "dusman" || durumB === "dusman";
    const kaotik = !tehlikeli && (durumA === "kaos" || durumB === "kaos");
    const aktifBag = aktifOyuncu && (aktifOyuncu.dugumId === aId || aktifOyuncu.dugumId === bId);

    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2 - 12;
    const yol = svgEl("path", {
      d: `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`,
      class: [
        "svg-baglanti",
        tehlikeli ? "svg-baglanti--dusman" : (kaotik ? "svg-baglanti--kaos" : "svg-baglanti--sakin"),
        aktifBag ? "svg-baglanti--aktif" : ""
      ].filter(Boolean).join(" ")
    });
    kenarKatmani.appendChild(yol);
  }
  svg.appendChild(kenarKatmani);

  // Alt bilgi çekmecesi (Bottom Sheet)
  const cekmece = document.createElement("div");
  cekmece.className = "svg-harita-cekmece";
  cekmece.hidden = true;

  function kameraKaydet() {
    SVG_KAMERA_DURUM.set(konteyner, {
      k: kamera.k,
      x: kamera.x,
      y: kamera.y,
      genislik,
      yukseklik,
      seciliBilgiId
    });
  }

  let yakinYuzdeEl = null;
  function kameraUygula(yeni) {
    const sinirli = kameraSinirla(yeni, genislik, yukseklik);
    kamera.k = sinirli.k;
    kamera.x = sinirli.x;
    kamera.y = sinirli.y;
    svg.setAttribute("viewBox", viewBoxMetni(kamera, genislik, yukseklik));
    if (yakinYuzdeEl) yakinYuzdeEl.textContent = `${Math.round(kamera.k * 100)}%`;
    kameraKaydet();
  }

  function noktayaOdaklan(pos, hedefK = 1.65) {
    if (!pos) return;
    const k = Math.max(SVG_YAKIN_MIN, Math.min(SVG_YAKIN_MAKS, hedefK));
    const vw = genislik / k;
    const vh = yukseklik / k;
    kameraUygula({ k, x: pos.x - vw / 2, y: pos.y - vh / 2 });
  }

  const tutsak = !!(aktifOyuncu && aktifOyuncu.haritaKilidi);

  function cekmeceCiz(dugumId) {
    seciliBilgiId = dugumId || null;
    kameraKaydet();
    if (!seciliBilgiId) {
      cekmece.hidden = true;
      cekmece.textContent = "";
      return;
    }
    const d = dugumler.find((item) => item.id === seciliBilgiId);
    if (!d) {
      cekmece.hidden = true;
      return;
    }
    const kayit = durumlar[d.id] || {};
    const durum = kayit.durum || "sakin";
    const durumEtiket = durum === "kaos" ? "Kaos" : (durum === "dusman" ? "Düşman" : "Sakin");
    const izSayisi = Array.isArray(kayit.izler) ? kayit.izler.length : 0;
    const buradakiler = oyuncular.filter((o) => o.dugumId === d.id);
    const buradaAktif = !!(aktifOyuncu && aktifOyuncu.dugumId === d.id);
    const komsuMu = komsuSeti.has(d.id);
    const erisilebilir = !buradaAktif && !tutsak && (!komsuKisitli || komsuMu);

    cekmece.textContent = "";
    const ust = document.createElement("div");
    ust.className = "svg-cekmece-ust";

    const baslikGrup = document.createElement("div");
    baslikGrup.className = "svg-cekmece-baslik-grup";
    const baslik = document.createElement("strong");
    baslik.textContent = d.ad;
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
    kapatBtn.addEventListener("click", () => cekmeceCiz(null));

    ust.appendChild(baslikGrup);
    ust.appendChild(kapatBtn);
    cekmece.appendChild(ust);

    if (d.aciklama) {
      const aciklama = document.createElement("p");
      aciklama.className = "svg-cekmece-aciklama";
      aciklama.textContent = d.aciklama;
      cekmece.appendChild(aciklama);
    }

    const alt = document.createElement("div");
    alt.className = "svg-cekmece-alt";
    const meta = document.createElement("span");
    meta.className = "svg-cekmece-meta";
    if (buradakiler.length > 0) {
      meta.textContent = `Gezginler: ${buradakiler.map((o) => o.ad).join(", ")}`;
    } else if (komsuKisitli && !buradaAktif && !komsuMu) {
      meta.textContent = "Doğrudan bağlantı yok · önce komşu düğüme ilerle";
    } else if (buradaAktif) {
      meta.textContent = "Şu an buradasın";
    } else {
      meta.textContent = "Sessiz bölge";
    }
    alt.appendChild(meta);

    if (erisilebilir && onDugumSec) {
      const gitBtn = document.createElement("button");
      gitBtn.type = "button";
      gitBtn.className = "svg-cekmece-git";
      gitBtn.textContent = "Buraya İlerle →";
      gitBtn.addEventListener("click", () => {
        cekmeceCiz(null);
        onDugumSec(d.id);
      });
      alt.appendChild(gitBtn);
    }
    cekmece.appendChild(alt);
    cekmece.hidden = false;
  }

  // Birleşik işaretçi motoru (tek parmak/fare sürükleme + iki parmak pinch-zoom + tekerlek)
  const isaretciler = new Map();
  let surukleDurum = null;
  let suruklendi = false;

  function surukleBaslat() {
    const kutu = svg.getBoundingClientRect();
    const noktalar = Array.from(isaretciler.values());
    if (!noktalar.length || !kutu.width || !kutu.height) return;
    const mx = noktalar.reduce((t, p) => t + p.x, 0) / noktalar.length;
    const my = noktalar.reduce((t, p) => t + p.y, 0) / noktalar.length;
    const fx = (mx - kutu.left) / kutu.width;
    const fy = (my - kutu.top) / kutu.height;
    const vw = genislik / kamera.k;
    const vh = yukseklik / kamera.k;
    surukleDurum = {
      kutu,
      k0: kamera.k,
      ax: kamera.x + fx * vw,
      ay: kamera.y + fy * vh,
      d0: noktalar.length > 1 ? Math.max(1, Math.hypot(noktalar[0].x - noktalar[1].x, noktalar[0].y - noktalar[1].y)) : 0
    };
  }

  svg.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType === "mouse" && ev.button !== 0 && ev.button !== 1) return;
    suruklendi = false;
    isaretciler.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY });
    try { svg.setPointerCapture(ev.pointerId); } catch {}
    surukleBaslat();
  });

  svg.addEventListener("pointermove", (ev) => {
    const kayit = isaretciler.get(ev.pointerId);
    if (!kayit || !surukleDurum) return;
    kayit.x = ev.clientX;
    kayit.y = ev.clientY;
    const hareket = Math.hypot(kayit.x - kayit.x0, kayit.y - kayit.y0);
    if (hareket > 6 || isaretciler.size > 1) suruklendi = true;
    if (!suruklendi) return;

    const noktalar = Array.from(isaretciler.values());
    const mx = noktalar.reduce((t, p) => t + p.x, 0) / noktalar.length;
    const my = noktalar.reduce((t, p) => t + p.y, 0) / noktalar.length;
    const fx = (mx - surukleDurum.kutu.left) / surukleDurum.kutu.width;
    const fy = (my - surukleDurum.kutu.top) / surukleDurum.kutu.height;
    let yeniK = surukleDurum.k0;
    if (noktalar.length > 1 && surukleDurum.d0 > 0) {
      const d1 = Math.max(1, Math.hypot(noktalar[0].x - noktalar[1].x, noktalar[0].y - noktalar[1].y));
      yeniK = Math.max(SVG_YAKIN_MIN, Math.min(SVG_YAKIN_MAKS, surukleDurum.k0 * (d1 / surukleDurum.d0)));
    }
    const vw = genislik / yeniK;
    const vh = yukseklik / yeniK;
    kameraUygula({
      k: yeniK,
      x: surukleDurum.ax - fx * vw,
      y: surukleDurum.ay - fy * vh
    });
  });

  function isaretciBitir(ev) {
    if (!isaretciler.has(ev.pointerId)) return;
    isaretciler.delete(ev.pointerId);
    try { svg.releasePointerCapture(ev.pointerId); } catch {}
    if (isaretciler.size > 0) surukleBaslat();
    else surukleDurum = null;
  }
  svg.addEventListener("pointerup", isaretciBitir);
  svg.addEventListener("pointercancel", isaretciBitir);

  svg.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    const kutu = svg.getBoundingClientRect();
    if (!kutu.width || !kutu.height) return;
    const fx = (ev.clientX - kutu.left) / kutu.width;
    const fy = (ev.clientY - kutu.top) / kutu.height;
    const carpan = ev.deltaMode === 1 ? 16 : (ev.deltaMode === 2 ? 320 : 1);
    const yeniK = Math.max(SVG_YAKIN_MIN, Math.min(SVG_YAKIN_MAKS, kamera.k * Math.exp(-ev.deltaY * carpan * 0.0022)));
    const ax = kamera.x + fx * (genislik / kamera.k);
    const ay = kamera.y + fy * (yukseklik / kamera.k);
    kameraUygula({
      k: yeniK,
      x: ax - fx * (genislik / yeniK),
      y: ay - fy * (yukseklik / yeniK)
    });
  }, { passive: false });

  // Düğüm katmanı
  const dugumKatmani = svgEl("g", { class: "svg-dugum-katmani" });

  for (const d of dugumler) {
    const pos = konumlar[d.id];
    if (!pos) continue;
    const kayit = durumlar[d.id] || {};
    const durum = kayit.durum || "sakin";
    const izSayisi = Array.isArray(kayit.izler) ? kayit.izler.length : 0;
    const buradakiler = oyuncular.filter((o) => o.dugumId === d.id);
    const buradaAktif = !!(aktifOyuncu && aktifOyuncu.dugumId === d.id);
    const komsuMu = komsuSeti.has(d.id);
    const erisilebilir = !buradaAktif && !tutsak && (!komsuKisitli || komsuMu);
    const tiklanabilir = erisilebilir && !!onDugumSec;
    const uzakKilitli = komsuKisitli && !buradaAktif && !komsuMu;

    const grup = svgEl("g", {
      class: [
        "svg-dugum",
        `svg-dugum--${durum}`,
        buradaAktif ? "svg-dugum--aktif" : "",
        komsuKisitli && komsuMu && !tutsak ? "svg-dugum--erisebilir" : "",
        uzakKilitli ? "svg-dugum--uzak" : "",
        tiklanabilir ? "svg-dugum--tiklanabilir" : "svg-dugum--kilitli"
      ].filter(Boolean).join(" "),
      "data-dugum-id": d.id,
      role: "button",
      tabindex: "0",
      "aria-label": `${d.ad} (${durum})${uzakKilitli ? " — Doğrudan bağlantı yok" : ""}${buradakiler.length ? " — Gezginler: " + buradakiler.map((o) => o.ad).join(", ") : ""}`
    });

    const titleEl = svgEl("title");
    titleEl.textContent = `${d.ad} · Durum: ${durum}${uzakKilitli ? " · Doğrudan bağlantı yok (önce komşu düğüme ilerle)" : ""}${d.aciklama ? "\n" + d.aciklama : ""}${izSayisi ? `\nBırakılan iz: ${izSayisi}` : ""}`;
    grup.appendChild(titleEl);

    // Aktif oyuncu konum halkası
    if (buradaAktif) {
      grup.appendChild(svgEl("circle", {
        cx: pos.x,
        cy: pos.y,
        r: "33",
        class: "svg-aktif-halka"
      }));
    } else if (komsuKisitli && komsuMu && !tutsak) {
      grup.appendChild(svgEl("circle", {
        cx: pos.x,
        cy: pos.y,
        r: "30",
        class: "svg-erisebilir-halka"
      }));
    }

    // Düğüm gövdesi
    grup.appendChild(svgEl("circle", {
      cx: pos.x,
      cy: pos.y,
      r: "25",
      class: "svg-dugum-daire"
    }));

    // Durum ikonu
    grup.appendChild(durumIkonuOlustur(durum, pos.x, pos.y));

    // Düğüm başlığı (alt etiket)
    const etiket = svgEl("text", {
      x: pos.x,
      y: pos.y + 42,
      "text-anchor": "middle",
      class: "svg-dugum-ad"
    });
    etiket.textContent = kisaltAd(d.ad, 22);
    grup.appendChild(etiket);

    // Durum + iz alt bilgisi
    const altBilgi = svgEl("text", {
      x: pos.x,
      y: pos.y + 56,
      "text-anchor": "middle",
      class: "svg-dugum-alt"
    });
    const durumEtiket = durum === "kaos" ? "Kaos" : (durum === "dusman" ? "Düşman" : "Sakin");
    altBilgi.textContent = izSayisi > 0 ? `${durumEtiket} · ${izSayisi} iz` : durumEtiket;
    grup.appendChild(altBilgi);

    // Düğüm üzerindeki oyuncu rozetleri (üst yay)
    if (buradakiler.length > 0) {
      const rozetGen = 26;
      const aralik = 4;
      const toplamGen = buradakiler.length * rozetGen + (buradakiler.length - 1) * aralik;
      const baslangicX = pos.x - toplamGen / 2;
      const rozetY = pos.y - 44;

      buradakiler.forEach((o, i) => {
        const rx = baslangicX + i * (rozetGen + aralik);
        const seciliMi = aktifOyuncu && o.id === aktifOyuncu.id;
        const rGrup = svgEl("g", {
          class: "svg-oyuncu-rozet" + (seciliMi ? " svg-oyuncu-rozet--aktif" : "")
        });
        const rTitle = svgEl("title");
        rTitle.textContent = `${o.ad}${o.haritaKilidi ? " (Tutsak)" : ""}`;
        rGrup.appendChild(rTitle);

        rGrup.appendChild(svgEl("rect", {
          x: rx,
          y: rozetY,
          width: rozetGen,
          height: 18,
          rx: 9,
          class: "svg-oyuncu-hap"
        }));
        const rTxt = svgEl("text", {
          x: rx + rozetGen / 2,
          y: rozetY + 12.5,
          "text-anchor": "middle",
          class: "svg-oyuncu-yazi"
        });
        rTxt.textContent = rozetHarfi(o.ad);
        rGrup.appendChild(rTxt);
        grup.appendChild(rGrup);
      });
    }

    const dugumEtkilesim = () => {
      if (suruklendi) return;
      if (tiklanabilir) {
        cekmeceCiz(null);
        onDugumSec(d.id);
      } else {
        cekmeceCiz(seciliBilgiId === d.id ? null : d.id);
      }
    };

    grup.addEventListener("click", dugumEtkilesim);
    grup.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        dugumEtkilesim();
      }
    });

    dugumKatmani.appendChild(grup);
  }

  svg.appendChild(dugumKatmani);

  // Yüzen harita kontrolleri (+ / − / Sığdır / Konumuma Odaklan)
  const kontroller = document.createElement("div");
  kontroller.className = "svg-harita-kontroller";
  kontroller.setAttribute("role", "toolbar");
  kontroller.setAttribute("aria-label", "Harita yakınlaştırma ve odak kontrolleri");

  const kontrolEkle = (metin, etiket, tikla) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "svg-kontrol-btn";
    btn.textContent = metin;
    btn.title = etiket;
    btn.setAttribute("aria-label", etiket);
    btn.addEventListener("click", tikla);
    kontroller.appendChild(btn);
    return btn;
  };

  kontrolEkle("+", "Haritaya yakınlaş", () => {
    const yeniK = Math.min(SVG_YAKIN_MAKS, kamera.k * 1.35);
    const mx = kamera.x + (genislik / kamera.k) / 2;
    const my = kamera.y + (yukseklik / kamera.k) / 2;
    kameraUygula({ k: yeniK, x: mx - (genislik / yeniK) / 2, y: my - (yukseklik / yeniK) / 2 });
  });
  kontrolEkle("−", "Haritadan uzaklaş", () => {
    const yeniK = Math.max(SVG_YAKIN_MIN, kamera.k / 1.35);
    const mx = kamera.x + (genislik / kamera.k) / 2;
    const my = kamera.y + (yukseklik / kamera.k) / 2;
    kameraUygula({ k: yeniK, x: mx - (genislik / yeniK) / 2, y: my - (yukseklik / yeniK) / 2 });
  });
  kontrolEkle("⤢", "Tüm haritaya sığdır", () => {
    kameraUygula({ k: 1, x: 0, y: 0 });
  });
  if (aktifOyuncu && aktifOyuncu.dugumId && konumlar[aktifOyuncu.dugumId]) {
    kontrolEkle("◎", "Aktif oyuncuya odaklan", () => {
      noktayaOdaklan(konumlar[aktifOyuncu.dugumId], 1.75);
      cekmeceCiz(aktifOyuncu.dugumId);
    });
  }

  yakinYuzdeEl = document.createElement("span");
  yakinYuzdeEl.className = "svg-kontrol-yuzde";
  yakinYuzdeEl.textContent = `${Math.round(kamera.k * 100)}%`;
  kontroller.appendChild(yakinYuzdeEl);

  sahne.appendChild(svg);
  sahne.appendChild(kontroller);
  konteyner.appendChild(sahne);
  konteyner.appendChild(cekmece);
  if (seciliBilgiId) cekmeceCiz(seciliBilgiId);
  kameraKaydet();
}

export default svgHaritaCiz;
