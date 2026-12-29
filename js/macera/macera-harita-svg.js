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

export function svgHaritaCiz(konteyner, secenekler = {}) {
  if (!konteyner) return;
  const dugumler = dugumleriNormalizeEt(secenekler.dugumler || []);
  const durumlar = secenekler.durumlar || {};
  const oyuncular = Array.isArray(secenekler.oyuncular) ? secenekler.oyuncular : [];
  const aktifOyuncu = secenekler.aktifOyuncu || null;
  const komsuKisitli = !!secenekler.komsuKisitli;
  const onDugumSec = typeof secenekler.onDugumSec === "function" ? secenekler.onDugumSec : null;

  konteyner.innerHTML = "";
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

  const svg = svgEl("svg", {
    class: "macera-svg-harita",
    viewBox: `0 0 ${genislik} ${yukseklik}`,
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

  // Düğüm katmanı
  const dugumKatmani = svgEl("g", { class: "svg-dugum-katmani" });
  const tutsak = !!(aktifOyuncu && aktifOyuncu.haritaKilidi);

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
      role: tiklanabilir ? "button" : "group",
      tabindex: tiklanabilir ? "0" : "-1",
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

    if (tiklanabilir) {
      grup.addEventListener("click", () => onDugumSec(d.id));
      grup.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          onDugumSec(d.id);
        }
      });
    }

    dugumKatmani.appendChild(grup);
  }

  svg.appendChild(dugumKatmani);
  konteyner.appendChild(svg);
}

export default svgHaritaCiz;
