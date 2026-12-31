// js/macera/macera-harita-editor.js
// EvrenYazar için sıfırdan harita çizme veya hazır site haritasını alıp
// tamamen değiştirme (nokta koy/taşı/sil, bağlantı çiz, kara poligonu çiz,
// yol/nehir çiz, alt harita ekle) editörü.
// Harici kütüphanesiz, saf ES6, CSP uyumlu (sıfır inline onclick).

const SVG_NS = "http://www.w3.org/2000/svg";

export const EDITOR_SEVIYE_ZEMIN = {
  dunya: "#BFD8EC",
  bolge: "#DCE8D2",
  sehir: "#EFE6D2",
  mahalle: "#F3EEE1"
};

export const EDITOR_SEVIYE_BOYUT = {
  dunya: [2000, 1000],
  bolge: [2000, 1000],
  sehir: [1600, 1000],
  mahalle: [1200, 900]
};

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== null && v !== undefined) el.setAttribute(k, String(v));
  }
  return el;
}

function klon(v) {
  return JSON.parse(JSON.stringify(v));
}

function yeniId(onek) {
  return `${onek}_${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2, 5)}`;
}

function sinirlaYuzde(v) {
  return Math.max(2, Math.min(98, Math.round(v * 10) / 10));
}

// ---- Serbest çizim: koordinat, yumuşatma, sadeleştirme ----
export const HARITA_CIZIM_MAKS_NOKTA = 300;
export const HARITA_CIZIM_EPS = 0.7;
export const HARITA_YAKIN_MAKS = 12;
const RENK_DESENI = /^#[0-9a-fA-F]{6}$/;

export function koordinatKirp(deger, varsayilan = 0) {
  const n = Number(deger);
  if (!Number.isFinite(n)) return varsayilan;
  return Math.max(0, Math.min(100, Math.round(n * 10) / 10));
}

export function kalinlikKirp(deger, varsayilan = 6) {
  const n = Number(deger);
  if (!Number.isFinite(n)) return varsayilan;
  return Math.max(1, Math.min(24, Math.round(n * 10) / 10));
}

function noktaParcayaUzaklikKare(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const uzunlukKare = dx * dx + dy * dy;
  if (uzunlukKare === 0) return (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2;
  let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / uzunlukKare;
  t = Math.max(0, Math.min(1, t));
  const kx = a[0] + t * dx;
  const ky = a[1] + t * dy;
  return (p[0] - kx) ** 2 + (p[1] - ky) ** 2;
}

// Ramer–Douglas–Peucker sadeleştirmesi. Uç noktalar korunur.
export function rdpSadelestir(noktalar, epsilon = HARITA_CIZIM_EPS) {
  if (!Array.isArray(noktalar) || noktalar.length <= 2) {
    return Array.isArray(noktalar) ? noktalar.map((p) => [p[0], p[1]]) : [];
  }
  const epsKare = Math.max(0, Number(epsilon) || 0) ** 2;
  const korunan = new Array(noktalar.length).fill(false);
  korunan[0] = true;
  korunan[noktalar.length - 1] = true;
  const yigin = [[0, noktalar.length - 1]];
  while (yigin.length) {
    const [bas, son] = yigin.pop();
    let enIyi = -1;
    let enUzak = 0;
    for (let i = bas + 1; i < son; i += 1) {
      const d = noktaParcayaUzaklikKare(noktalar[i], noktalar[bas], noktalar[son]);
      if (d > enUzak) { enUzak = d; enIyi = i; }
    }
    if (enIyi !== -1 && enUzak > epsKare) {
      korunan[enIyi] = true;
      yigin.push([bas, enIyi], [enIyi, son]);
    }
  }
  return noktalar.filter((_, i) => korunan[i]).map((p) => [p[0], p[1]]);
}

function chaikinYumusat(noktalar, kapaliMi) {
  const n = noktalar.length;
  if (n < 3) return noktalar.map((p) => [p[0], p[1]]);
  const sonuc = [];
  if (kapaliMi) {
    for (let i = 0; i < n; i += 1) {
      const a = noktalar[i];
      const b = noktalar[(i + 1) % n];
      sonuc.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      sonuc.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    return sonuc;
  }
  sonuc.push([noktalar[0][0], noktalar[0][1]]);
  for (let i = 0; i < n - 1; i += 1) {
    const a = noktalar[i];
    const b = noktalar[i + 1];
    sonuc.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
    sonuc.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
  }
  sonuc.push([noktalar[n - 1][0], noktalar[n - 1][1]]);
  return sonuc;
}

export function cokgenAlani(noktalar) {
  if (!Array.isArray(noktalar) || noktalar.length < 3) return 0;
  let toplam = 0;
  for (let i = 0; i < noktalar.length; i += 1) {
    const a = noktalar[i];
    const b = noktalar[(i + 1) % noktalar.length];
    toplam += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(toplam) / 2;
}

export function yolUzunlugu(noktalar) {
  if (!Array.isArray(noktalar) || noktalar.length < 2) return 0;
  let toplam = 0;
  for (let i = 1; i < noktalar.length; i += 1) {
    toplam += Math.hypot(noktalar[i][0] - noktalar[i - 1][0], noktalar[i][1] - noktalar[i - 1][1]);
  }
  return toplam;
}

function kapaliRdp(noktalar, epsilon) {
  if (noktalar.length < 4) return noktalar.map((p) => [p[0], p[1]]);
  const halka = noktalar.map((p) => [p[0], p[1]]);
  halka.push([noktalar[0][0], noktalar[0][1]]);
  const sade = rdpSadelestir(halka, epsilon);
  sade.pop();
  return sade.length >= 3 ? sade : noktalar.map((p) => [p[0], p[1]]);
}

function esitOrnekle(noktalar, maks, kapaliMi) {
  if (noktalar.length <= maks) return noktalar;
  const sonuc = [];
  if (kapaliMi) {
    for (let i = 0; i < maks; i += 1) sonuc.push(noktalar[Math.floor((i * noktalar.length) / maks)]);
  } else {
    for (let i = 0; i < maks; i += 1) sonuc.push(noktalar[Math.round((i * (noktalar.length - 1)) / (maks - 1))]);
  }
  return sonuc;
}

/* Ham parmak/kalem/fare izini yumuşatır, sadeleştirir ve 0–100 yüzde, 1 ondalık biçimde döndürür.
   Çok kısa hareket, az nokta veya çok küçük alan yanlış dokunuş sayılır ve null döner. */
export function serbestCizimTamamla(hamNoktalar, secenekler = {}) {
  const {
    karaMi = false,
    epsilon = HARITA_CIZIM_EPS,
    enBuyukNokta = HARITA_CIZIM_MAKS_NOKTA,
    minYol = 1.2,
    minAlan = 0.8
  } = secenekler;
  if (!Array.isArray(hamNoktalar)) return null;
  const ham = [];
  for (const p of hamNoktalar) {
    if (!p || !Number.isFinite(Number(p[0])) || !Number.isFinite(Number(p[1]))) continue;
    const x = Math.max(0, Math.min(100, Number(p[0])));
    const y = Math.max(0, Math.min(100, Number(p[1])));
    const onceki = ham[ham.length - 1];
    if (!onceki || Math.hypot(x - onceki[0], y - onceki[1]) >= 0.05) ham.push([x, y]);
    if (ham.length >= 20000) break;
  }
  if (ham.length < (karaMi ? 3 : 2)) return null;
  if (yolUzunlugu(ham) < minYol) return null;

  let calisilan = ham;
  if (karaMi && calisilan.length > 3) {
    const ilk = calisilan[0];
    const son = calisilan[calisilan.length - 1];
    if (Math.hypot(ilk[0] - son[0], ilk[1] - son[1]) < 1.2) calisilan = calisilan.slice(0, -1);
  }
  const yumusak = chaikinYumusat(calisilan, karaMi);

  const hedef = Math.max(4, Math.floor(Number(enBuyukNokta) || HARITA_CIZIM_MAKS_NOKTA));
  let eps = Math.max(0.05, Number(epsilon) || HARITA_CIZIM_EPS);
  let sade = [];
  for (let deneme = 0; deneme < 14; deneme += 1) {
    sade = karaMi ? kapaliRdp(yumusak, eps) : rdpSadelestir(yumusak, eps);
    if (sade.length <= hedef) break;
    eps *= 1.35;
  }
  if (sade.length > hedef) sade = esitOrnekle(sade, hedef, karaMi);

  const sonuc = [];
  for (const p of sade) {
    const q = [koordinatKirp(p[0], 0), koordinatKirp(p[1], 0)];
    const onceki = sonuc[sonuc.length - 1];
    if (onceki && onceki[0] === q[0] && onceki[1] === q[1]) continue;
    sonuc.push(q);
  }
  if (karaMi && sonuc.length > 1) {
    const ilk = sonuc[0];
    const son = sonuc[sonuc.length - 1];
    if (ilk[0] === son[0] && ilk[1] === son[1]) sonuc.pop();
  }
  if (karaMi) {
    if (sonuc.length < 3 || cokgenAlani(sonuc) < minAlan) return null;
  } else if (sonuc.length < 2 || yolUzunlugu(sonuc) < minYol * 0.6) {
    return null;
  }
  return { karaMi, noktalar: sonuc };
}

// ---- Yakınlaştırma ve kaydırma görünümü ----
export function gorunumSinirla(gorunum, w, h, maksK = HARITA_YAKIN_MAKS) {
  const W = Number(w) || 2000;
  const H = Number(h) || 1000;
  const k = Math.max(1, Math.min(maksK, Number(gorunum && gorunum.k) || 1));
  const vw = W / k;
  const vh = H / k;
  const hamX = gorunum && Number.isFinite(Number(gorunum.x)) ? Number(gorunum.x) : 0;
  const hamY = gorunum && Number.isFinite(Number(gorunum.y)) ? Number(gorunum.y) : 0;
  return {
    k: Math.round(k * 1000) / 1000,
    x: Math.round(Math.max(0, Math.min(W - vw, hamX)) * 100) / 100,
    y: Math.round(Math.max(0, Math.min(H - vh, hamY)) * 100) / 100
  };
}

/* İmlecin altındaki harita noktası sabit kalacak şekilde yakınlaştırır.
   fx, fy: imlecin görünür alandaki oranı (0 sol/üst, 1 sağ/alt). */
export function gorunumYakinlastir(gorunum, secenekler = {}) {
  const { w, h, yeniK, fx = 0.5, fy = 0.5, maksK = HARITA_YAKIN_MAKS } = secenekler;
  const W = Number(w) || 2000;
  const H = Number(h) || 1000;
  const mevcut = gorunumSinirla(gorunum, W, H, maksK);
  const k = Math.max(1, Math.min(maksK, Number(yeniK) || mevcut.k));
  const fxK = Math.max(0, Math.min(1, Number.isFinite(Number(fx)) ? Number(fx) : 0.5));
  const fyK = Math.max(0, Math.min(1, Number.isFinite(Number(fy)) ? Number(fy) : 0.5));
  const wx = mevcut.x + fxK * (W / mevcut.k);
  const wy = mevcut.y + fyK * (H / mevcut.k);
  return gorunumSinirla({ k, x: wx - fxK * (W / k), y: wy - fyK * (H / k) }, W, H, maksK);
}

/* İki parmak: başlangıç görünümünde orta nokta (fx0,fy0) altındaki dünya noktası, yeni (fx1,fy1) altında kalır. */
export function ikiParmakGorunum(gorunum, secenekler = {}) {
  const { w, h, fx0 = 0.5, fy0 = 0.5, fx1 = fx0, fy1 = fy0, oran = 1, maksK = HARITA_YAKIN_MAKS } = secenekler;
  const W = Number(w) || 2000;
  const H = Number(h) || 1000;
  const g0 = gorunumSinirla(gorunum, W, H, maksK);
  const k1 = Math.max(1, Math.min(maksK, g0.k * (Number(oran) || 1)));
  const wx = g0.x + fx0 * (W / g0.k);
  const wy = g0.y + fy0 * (H / g0.k);
  return gorunumSinirla({ k: k1, x: wx - fx1 * (W / k1), y: wy - fy1 * (H / k1) }, W, H, maksK);
}

// ---- Dokunma oturumu: tek parmak çizer, iki parmak kaydırır, ikinci parmak çizimi iptal eder ----
export class DokunusOturumu {
  constructor({ kalemBeklemeMs = 900 } = {}) {
    this.kalemBeklemeMs = kalemBeklemeMs;
    this.parmaklar = new Map();
    this.cizimId = null;
    this.kaydirma = false;
    this.kalemSon = -Infinity;
    this.hamNoktalar = [];
  }

  _kalemYakin(simdi) {
    if (this.kalemAktif()) return true;
    return Number.isFinite(simdi) && (simdi - this.kalemSon) < this.kalemBeklemeMs;
  }

  kalemAktif() {
    for (const p of this.parmaklar.values()) {
      if (p.tip === "pen") return true;
    }
    return false;
  }

  basla(ev = {}) {
    const id = ev.id;
    const tip = ev.tip || "mouse";
    const simdi = Number(ev.simdi);
    const x = Number(ev.x);
    const y = Number(ev.y);
    if (tip === "pen") this.kalemSon = Number.isFinite(simdi) ? simdi : this.kalemSon;
    if (tip === "touch" && this._kalemYakin(simdi)) return { tip: "yok" };

    if (this.parmaklar.has(id)) return { tip: "yok" };

    if (tip === "touch") {
      if (this.kaydirma) {
        this.parmaklar.set(id, { tip, x, y });
        return { tip: "kaydirma" };
      }
      if (this.cizimId !== null) {
        // İkinci parmak: yarım çizgi iptal, iki parmakla kaydırma/yakınlaştırmaya geç.
        this.parmaklar.set(this.cizimId, this.parmaklar.get(this.cizimId) || { tip: "touch", x: 0, y: 0 });
        this.parmaklar.set(id, { tip, x, y });
        this.cizimId = null;
        this.hamNoktalar = [];
        this.kaydirma = true;
        return { tip: "iptal" };
      }
      this.parmaklar.set(id, { tip, x, y });
      this.cizimId = id;
      this.hamNoktalar = [[x, y]];
      return { tip: "cizim" };
    }

    if (this.cizimId !== null || this.kaydirma) return { tip: "yok" };
    this.parmaklar.set(id, { tip, x, y });
    this.cizimId = id;
    this.hamNoktalar = [[x, y]];
    return { tip: "cizim" };
  }

  hareket(ev = {}) {
    const id = ev.id;
    const kayit = this.parmaklar.get(id);
    if (!kayit) return { tip: "yok" };
    const x = Number(ev.x);
    const y = Number(ev.y);
    if (Number.isFinite(x)) kayit.x = x;
    if (Number.isFinite(y)) kayit.y = y;
    if (kayit.tip === "pen" && Number.isFinite(Number(ev.simdi))) this.kalemSon = Number(ev.simdi);
    if (id === this.cizimId) {
      this.hamNoktalar.push([kayit.x, kayit.y]);
      return { tip: "nokta" };
    }
    if (this.kaydirma && this.parmaklar.size >= 2) return { tip: "kaydirma" };
    return { tip: "yok" };
  }

  bitir(ev = {}) {
    const id = ev.id;
    const kayit = this.parmaklar.get(id);
    if (!kayit) return { tip: "yok" };
    if (kayit.tip === "pen" && Number.isFinite(Number(ev.simdi))) this.kalemSon = Number(ev.simdi);
    this.parmaklar.delete(id);
    if (id === this.cizimId) {
      this.cizimId = null;
      const noktalar = this.hamNoktalar;
      this.hamNoktalar = [];
      return { tip: "tamam", noktalar };
    }
    if (this.kaydirma) {
      let kalanDokunus = 0;
      for (const p of this.parmaklar.values()) if (p.tip === "touch") kalanDokunus += 1;
      if (kalanDokunus === 0) this.kaydirma = false;
      return { tip: "kaydirma" };
    }
    return { tip: "yok" };
  }

  iptalEt(id) {
    const kayit = this.parmaklar.get(id);
    if (!kayit) return { tip: "yok" };
    this.parmaklar.delete(id);
    if (id === this.cizimId) {
      this.cizimId = null;
      this.hamNoktalar = [];
      return { tip: "iptal" };
    }
    if (this.kaydirma) {
      let kalanDokunus = 0;
      for (const p of this.parmaklar.values()) if (p.tip === "touch") kalanDokunus += 1;
      if (kalanDokunus === 0) this.kaydirma = false;
    }
    return { tip: "kaydirma" };
  }

  sifirla() {
    this.parmaklar.clear();
    this.cizimId = null;
    this.kaydirma = false;
    this.hamNoktalar = [];
  }
}

// ---- Geri al / yinele ----
export class CizimGecmisi {
  constructor(harita, { sinir = 60 } = {}) {
    this.sinir = Math.max(2, sinir);
    this.gecmis = [klon(harita)];
    this.simdi = 0;
  }

  kaydet(harita) {
    const anlik = klon(harita);
    this.gecmis = this.gecmis.slice(0, this.simdi + 1);
    this.gecmis.push(anlik);
    if (this.gecmis.length > this.sinir) this.gecmis.shift();
    this.simdi = this.gecmis.length - 1;
  }

  geriAlabilir() { return this.simdi > 0; }
  yineleyebilir() { return this.simdi < this.gecmis.length - 1; }
  geriAl() {
    if (!this.geriAlabilir()) return null;
    this.simdi -= 1;
    return klon(this.gecmis[this.simdi]);
  }
  yinele() {
    if (!this.yineleyebilir()) return null;
    this.simdi += 1;
    return klon(this.gecmis[this.simdi]);
  }
}

export function anlikGoruntuyuUygula(harita, anlik) {
  if (!harita || !anlik || typeof anlik !== "object") return false;
  for (const k of Object.keys(harita)) delete harita[k];
  Object.assign(harita, klon(anlik));
  return true;
}

export function haritaOgeSil(harita, tip, id) {
  if (!harita || !id) return false;
  if (tip === "cizgi") {
    if (!Array.isArray(harita.cizgiler)) return false;
    const once = harita.cizgiler.length;
    harita.cizgiler = harita.cizgiler.filter((c) => !c || c.id !== id);
    return harita.cizgiler.length < once;
  }
  if (tip === "kara") {
    if (!Array.isArray(harita.yerler)) return false;
    const once = harita.yerler.length;
    harita.yerler = harita.yerler.filter((y) => !y || y.id !== id || !(Array.isArray(y.sekil) && y.sekil.length >= 3));
    return harita.yerler.length < once;
  }
  if (tip === "yer") return haritaNoktaSil(harita, id);
  return false;
}

export function bosHaritaOlustur(secenekler = {}) {
  const seviye = secenekler.seviye || "dunya";
  const [genislik, yukseklik] = EDITOR_SEVIYE_BOYUT[seviye] || [2000, 1000];
  const id = secenekler.id || yeniId("harita");
  return {
    id,
    ad: secenekler.ad || (seviye === "dunya" ? "Yeni Dünya" : "Yeni Alt Harita"),
    seviye,
    genislik,
    yukseklik,
    renk: secenekler.renk || EDITOR_SEVIYE_ZEMIN[seviye] || "#BFD8EC",
    yerler: [],
    cizgiler: [],
    binalar: [],
    sokaklar: [],
    kentAlanlari: []
  };
}

export function haritaPaketiniKlonla(haritalar, aktifHaritaId) {
  const kopya = haritalar && Object.keys(haritalar).length ? klon(haritalar) : {};
  if (Object.keys(kopya).length === 0) {
    const bos = bosHaritaOlustur({ id: "dunya_1", ad: "Yeni Dünya", seviye: "dunya" });
    kopya[bos.id] = bos;
  }
  const aktif = aktifHaritaId && kopya[aktifHaritaId] ? aktifHaritaId : Object.keys(kopya)[0];
  return { haritalar: kopya, aktifHaritaId: aktif };
}

export function haritaNoktaEkle(harita, { x, y, ad, tur = "Şehir", baslangicDurumu = "sakin", gizli = false } = {}) {
  harita.yerler = Array.isArray(harita.yerler) ? harita.yerler : [];
  const sira = harita.yerler.filter((p) => !(p.tur === "Kıta" && Array.isArray(p.sekil) && p.sekil.length > 2)).length + 1;
  const yer = {
    id: yeniId("yer"),
    ad: ad || `Nokta ${sira}`,
    tur,
    x: sinirlaYuzde(typeof x === "number" ? x : 50),
    y: sinirlaYuzde(typeof y === "number" ? y : 50),
    not: "",
    baslangicDurumu,
    gizli: !!gizli,
    baglantilar: []
  };
  harita.yerler.push(yer);
  return yer;
}

export function haritaNoktaSil(harita, yerId) {
  if (!harita || !Array.isArray(harita.yerler)) return false;
  const onceki = harita.yerler.length;
  harita.yerler = harita.yerler.filter((y) => y.id !== yerId);
  for (const y of harita.yerler) {
    if (Array.isArray(y.baglantilar)) {
      y.baglantilar = y.baglantilar.filter((b) => b !== yerId);
    }
  }
  return harita.yerler.length < onceki;
}

export function haritaBaglantiDegistir(harita, idA, idB) {
  if (!harita || !idA || !idB || idA === idB) return false;
  const a = (harita.yerler || []).find((y) => y.id === idA);
  const b = (harita.yerler || []).find((y) => y.id === idB);
  if (!a || !b) return false;
  a.baglantilar = Array.isArray(a.baglantilar) ? a.baglantilar : [];
  b.baglantilar = Array.isArray(b.baglantilar) ? b.baglantilar : [];
  const varMi = a.baglantilar.includes(idB) || b.baglantilar.includes(idA);
  if (varMi) {
    a.baglantilar = a.baglantilar.filter((x) => x !== idB);
    b.baglantilar = b.baglantilar.filter((x) => x !== idA);
    return false;
  }
  a.baglantilar.push(idB);
  b.baglantilar.push(idA);
  return true;
}

export function haritaSekilEkle(harita, noktalar, { ad = "Yeni Kara", tur = "Kıta", renk = "#DCE5D5", kalinlik = null } = {}) {
  if (!harita || !Array.isArray(noktalar) || noktalar.length < 3) return null;
  harita.yerler = Array.isArray(harita.yerler) ? harita.yerler : [];
  const temiz = noktalar.map((p) => [koordinatKirp(p[0], 0), koordinatKirp(p[1], 0)]);
  const ortX = temiz.reduce((s, p) => s + p[0], 0) / temiz.length;
  const ortY = temiz.reduce((s, p) => s + p[1], 0) / temiz.length;
  const sekilYer = {
    id: yeniId("kara"),
    ad,
    tur,
    renk,
    x: koordinatKirp(ortX, 50),
    y: koordinatKirp(ortY, 50),
    sekil: temiz
  };
  if (kalinlik !== null && kalinlik !== undefined) sekilYer.kalinlik = kalinlikKirp(kalinlik, 2.4);
  harita.yerler.unshift(sekilYer);
  return sekilYer;
}

export function haritaCizgiEkle(harita, noktalar, { ad = "Yol", tur = "yol", renk = null, kalinlik = null } = {}) {
  if (!harita || !Array.isArray(noktalar) || noktalar.length < 2) return null;
  harita.cizgiler = Array.isArray(harita.cizgiler) ? harita.cizgiler : [];
  const cizgi = {
    id: yeniId("cizgi"),
    ad,
    tur,
    noktalar: noktalar.map((p) => [koordinatKirp(p[0], 0), koordinatKirp(p[1], 0)])
  };
  if (typeof renk === "string" && RENK_DESENI.test(renk)) cizgi.renk = renk;
  if (kalinlik !== null && kalinlik !== undefined) cizgi.kalinlik = kalinlikKirp(kalinlik, tur === "nehir" ? 6 : 4);
  harita.cizgiler.push(cizgi);
  return cizgi;
}

export function haritaAltGecitEkle(haritalar, kaynakHaritaId, yerId, { seviye = "sehir" } = {}) {
  const kaynak = haritalar && haritalar[kaynakHaritaId];
  if (!kaynak) return null;
  const yer = (kaynak.yerler || []).find((y) => y.id === yerId);
  if (!yer) return null;
  if (yer.altGecit && yer.altGecit.harita && haritalar[yer.altGecit.harita]) {
    return haritalar[yer.altGecit.harita];
  }
  const alt = bosHaritaOlustur({
    id: `${yer.id}_ic`,
    ad: `${yer.ad || yer.id} (İç Harita)`,
    seviye
  });
  haritaNoktaEkle(alt, { x: 50, y: 50, ad: `${yer.ad || yer.id} Merkezi`, tur: "Meydan" });
  haritalar[alt.id] = alt;
  yer.altGecit = { harita: alt.id, yer: alt.yerler[0].id };
  return alt;
}

export function tumOynanabilirDugumleriTopla(haritalar) {
  const sonuc = [];
  const goruldu = new Set();
  for (const [hId, h] of Object.entries(haritalar || {})) {
    for (const y of h.yerler || []) {
      if (!y || !y.id || goruldu.has(y.id)) continue;
      if (y.tur === "Kıta" && Array.isArray(y.sekil) && y.sekil.length > 2) continue;
      goruldu.add(y.id);
      sonuc.push({
        id: y.id,
        ad: y.ad || y.id,
        aciklama: y.not || y.aciklama || "",
        tur: y.tur || "Şehir",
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
  return sonuc;
}

// İnteraktif EvrenYazar Harita Çizim Tuvali
export function haritaEditorCiz(konteyner, durum = {}, geriCagrimlar = {}) {
  if (!konteyner) return;
  const haritalar = durum.haritalar || {};
  const aktifHaritaId = durum.aktifHaritaId || Object.keys(haritalar)[0];
  const harita = haritalar[aktifHaritaId];
  if (!harita) return;

  const aracModu = durum.aracModu || "sec"; // sec | nokta | baglanti | poligon | nehir | yol
  const seciliYerId = durum.seciliYerId || null;
  const baglantiKaynakId = durum.baglantiKaynakId || null;
  const cizimNoktalari = Array.isArray(durum.cizimNoktalari) ? durum.cizimNoktalari : [];
  const rozetSayilari = durum.rozetSayilari || {}; // { [yerId]: { npc, dusman, olay } }

  const w = Number(harita.genislik) || 2000;
  const h = Number(harita.yukseklik) || 1000;
  const zemin = harita.renk || EDITOR_SEVIYE_ZEMIN[harita.seviye || "dunya"] || "#BFD8EC";

  const toCanvas = (x, y) => ({ x: (Number(x) / 100) * w, y: (Number(y) / 100) * h });
  const toPoints = (arr) => arr.map((p) => {
    const c = toCanvas(Array.isArray(p) ? p[0] : p.x, Array.isArray(p) ? p[1] : p.y);
    return `${c.x.toFixed(1)},${c.y.toFixed(1)}`;
  }).join(" ");

  konteyner.innerHTML = "";
  const svg = svgEl("svg", {
    class: `editor-svg-tuval editor-mod--${aracModu}`,
    viewBox: `0 0 ${w} ${h}`,
    preserveAspectRatio: "xMidYMid meet",
    role: "application",
    "aria-label": `${harita.ad || aktifHaritaId} Harita Editörü`
  });

  // Zemin + hafif ızgara
  svg.appendChild(svgEl("rect", { x: 0, y: 0, width: w, height: h, fill: zemin }));
  const izgaraG = svgEl("g", { stroke: "rgba(22,50,74,0.08)", "stroke-width": 1 });
  for (let gx = 10; gx < 100; gx += 10) {
    const px = (gx / 100) * w;
    izgaraG.appendChild(svgEl("line", { x1: px, y1: 0, x2: px, y2: h }));
  }
  for (let gy = 10; gy < 100; gy += 10) {
    const py = (gy / 100) * h;
    izgaraG.appendChild(svgEl("line", { x1: 0, y1: py, x2: w, y2: py }));
  }
  svg.appendChild(izgaraG);

  // Poligonlar (Kıta / Ada / Kara)
  for (const y of harita.yerler || []) {
    if (!y || !Array.isArray(y.sekil) || y.sekil.length < 3) continue;
    svg.appendChild(svgEl("polygon", {
      points: toPoints(y.sekil),
      fill: y.renk || "#DCE5D5",
      stroke: "#6D8377",
      "stroke-width": kalinlikKirp(y.kalinlik, 2.4),
      "stroke-linejoin": "round",
      opacity: 0.94
    }));
    if (y.ad) {
      const lc = toCanvas(typeof y.etiketX === "number" ? y.etiketX : y.x, typeof y.etiketY === "number" ? y.etiketY : y.y);
      const t = svgEl("text", {
        x: lc.x, y: lc.y, "text-anchor": "middle",
        fill: "#3E5568", opacity: 0.5, "pointer-events": "none",
        "font-family": "Bodoni Moda, Georgia, serif", "font-size": 32, "letter-spacing": 5
      });
      t.textContent = String(y.ad).toUpperCase();
      svg.appendChild(t);
    }
  }

  // Çizgiler (Nehir / Yol)
  for (const c of harita.cizgiler || []) {
    if (!c || !Array.isArray(c.noktalar) || c.noktalar.length < 2) continue;
    const nehirMi = c.tur === "nehir" || c.tur === "su";
    svg.appendChild(svgEl("polyline", {
      points: toPoints(c.noktalar),
      fill: "none",
      stroke: c.renk || (nehirMi ? "#5A9AC4" : "#8F7E6A"),
      "stroke-width": kalinlikKirp(c.kalinlik, nehirMi ? 6 : 4),
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      opacity: 0.85
    }));
  }

  // Devam eden çizim önizlemesi (poligon / yol / nehir)
  if (cizimNoktalari.length > 0) {
    if (aracModu === "poligon" && cizimNoktalari.length >= 2) {
      svg.appendChild(svgEl("polygon", {
        points: toPoints(cizimNoktalari),
        fill: "rgba(58, 124, 165, 0.22)",
        stroke: "#3A7CA5",
        "stroke-width": 3,
        "stroke-dasharray": "8 6"
      }));
    } else if (cizimNoktalari.length >= 2) {
      svg.appendChild(svgEl("polyline", {
        points: toPoints(cizimNoktalari),
        fill: "none",
        stroke: aracModu === "nehir" ? "#3A7CA5" : "#8F7E6A",
        "stroke-width": 4,
        "stroke-dasharray": "8 5"
      }));
    }
    for (const p of cizimNoktalari) {
      const c = toCanvas(p[0], p[1]);
      svg.appendChild(svgEl("circle", { cx: c.x, cy: c.y, r: 8, fill: "#3A7CA5", stroke: "#fff", "stroke-width": 2 }));
    }
  }

  // Nokta bağlantıları
  const noktalar = (harita.yerler || []).filter((y) => y && y.id && !(y.tur === "Kıta" && Array.isArray(y.sekil) && y.sekil.length > 2));
  const konumMap = new Map(noktalar.map((y) => [y.id, toCanvas(y.x, y.y)]));
  const cizilenBag = new Set();
  for (const y of noktalar) {
    for (const bId of y.baglantilar || []) {
      if (!konumMap.has(bId)) continue;
      const k = y.id < bId ? `${y.id}::${bId}` : `${bId}::${y.id}`;
      if (cizilenBag.has(k)) continue;
      cizilenBag.add(k);
      const a = konumMap.get(y.id);
      const b = konumMap.get(bId);
      svg.appendChild(svgEl("line", {
        x1: a.x, y1: a.y, x2: b.x, y2: b.y,
        stroke: "#2B6285", "stroke-width": 3.5, "stroke-dasharray": "9 6", opacity: 0.65
      }));
    }
  }

  // Oynanabilir Noktalar (Seçilebilir + Sürüklenebilir)
  let suruklenen = null;

  function clientToYuzde(ev) {
    const rect = svg.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const y = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    return { x: sinirlaYuzde(x), y: sinirlaYuzde(y) };
  }

  for (const y of noktalar) {
    const pos = konumMap.get(y.id);
    const secili = y.id === seciliYerId;
    const bagKaynak = y.id === baglantiKaynakId;
    const drm = y.baslangicDurumu || "sakin";
    const renk = drm === "dusman" ? "#B83A3A" : (drm === "kaos" ? "#B9771D" : "#2E7D6B");
    const say = rozetSayilari[y.id] || { npc: 0, dusman: 0, olay: 0 };

    const g = svgEl("g", {
      class: "editor-pin" + (secili ? " editor-pin--secili" : ""),
      "data-yer-id": y.id
    });

    if (secili || bagKaynak) {
      g.appendChild(svgEl("circle", {
        cx: pos.x, cy: pos.y, r: 28, fill: "none",
        stroke: bagKaynak ? "#D49B2A" : "#3A7CA5", "stroke-width": 4,
        "stroke-dasharray": bagKaynak ? "6 4" : null
      }));
    }

    g.appendChild(svgEl("circle", {
      cx: pos.x, cy: pos.y, r: 17,
      fill: y.gizli ? "#E3EEF7" : "#FFFFFF",
      stroke: renk, "stroke-width": 4,
      "stroke-dasharray": y.gizli ? "5 3" : null
    }));
    g.appendChild(svgEl("circle", { cx: pos.x, cy: pos.y, r: 6.5, fill: renk }));

    // Etiket
    const etiket = `${y.gizli ? "🔒 " : ""}${y.ad || y.id}`;
    const bgGen = Math.max(92, etiket.length * 10 + 18);
    g.appendChild(svgEl("rect", {
      x: pos.x - bgGen / 2, y: pos.y + 22, width: bgGen, height: 24, rx: 6,
      fill: secili ? "#3A7CA5" : "rgba(22, 50, 74, 0.86)"
    }));
    const t = svgEl("text", {
      x: pos.x, y: pos.y + 38, "text-anchor": "middle",
      fill: "#FFF", "font-family": "Karla, sans-serif", "font-size": 15, "font-weight": 600, "pointer-events": "none"
    });
    t.textContent = etiket;
    g.appendChild(t);

    // Mini içerik rozetleri (NPC / Düşman / Olay sayısı)
    const ozetParca = [];
    if (say.npc) ozetParca.push(`N${say.npc}`);
    if (say.dusman) ozetParca.push(`D${say.dusman}`);
    if (say.olay) ozetParca.push(`O${say.olay}`);
    if (ozetParca.length > 0) {
      const mTxt = ozetParca.join("·");
      const mGen = Math.max(46, mTxt.length * 9 + 14);
      g.appendChild(svgEl("rect", {
        x: pos.x - mGen / 2, y: pos.y - 42, width: mGen, height: 20, rx: 10,
        fill: "#16324A", stroke: "#FFF", "stroke-width": 1.5
      }));
      const mt = svgEl("text", {
        x: pos.x, y: pos.y - 28, "text-anchor": "middle",
        fill: "#FFF", "font-family": "DM Mono, monospace", "font-size": 11, "font-weight": 700, "pointer-events": "none"
      });
      mt.textContent = mTxt;
      g.appendChild(mt);
    }

    g.addEventListener("pointerdown", (ev) => {
      ev.stopPropagation();
      if (aracModu === "baglanti") {
        if (geriCagrimlar.onBaglantiTikla) geriCagrimlar.onBaglantiTikla(y.id);
        return;
      }
      if (aracModu === "sec") {
        if (geriCagrimlar.onYerSec) geriCagrimlar.onYerSec(y.id);
        suruklenen = { yer: y, basX: ev.clientX, basY: ev.clientY, tasindi: false };
        svg.setPointerCapture(ev.pointerId);
      }
    });

    svg.appendChild(g);
  }

  svg.addEventListener("pointermove", (ev) => {
    if (!suruklenen) return;
    if (Math.hypot(ev.clientX - suruklenen.basX, ev.clientY - suruklenen.basY) > 4) {
      suruklenen.tasindi = true;
    }
    if (!suruklenen.tasindi) return;
    const { x, y } = clientToYuzde(ev);
    suruklenen.yer.x = x;
    suruklenen.yer.y = y;
    if (geriCagrimlar.onYerTasindi) geriCagrimlar.onYerTasindi(suruklenen.yer);
  });

  svg.addEventListener("pointerup", () => {
    if (suruklenen) {
      const tasindi = suruklenen.tasindi;
      suruklenen = null;
      if (tasindi && geriCagrimlar.onDegisti) geriCagrimlar.onDegisti();
    }
  });

  svg.addEventListener("click", (ev) => {
    if (ev.target && ev.target.closest && ev.target.closest(".editor-pin")) return;
    const { x, y } = clientToYuzde(ev);
    if (aracModu === "nokta") {
      if (geriCagrimlar.onNoktaKoy) geriCagrimlar.onNoktaKoy(x, y);
    } else if (aracModu === "poligon" || aracModu === "nehir" || aracModu === "yol") {
      if (geriCagrimlar.onCizimNoktasiEkle) geriCagrimlar.onCizimNoktasiEkle(x, y);
    }
  });

  konteyner.appendChild(svg);
}

export default haritaEditorCiz;
