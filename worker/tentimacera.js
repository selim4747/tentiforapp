// worker/tentimacera.js
// Cloudflare Worker: TentiFor Macera yazma + okuma + Anon Kimlik API'si (POST /api/macera).
//
// Güvenlik kuralları:
// - Yazma işlemleri geçerli bir Anon Kimlik bileti ister (bilet özeti Turso'da tentifor.anon.bilet.<hash> altında doğrulanır).
// - Oda/şablon sahibi (GM) alanı sahipAnonId olarak sunucuda tutulur; mühürleme, GM işlemleri,
//   şablon değiştirme/silme ve oyuncu listesi değişikliği yalnızca sahibe açıktır.
// - İstemci yalnızca oda kodu / şablon kimliği ile tek kayıt okuyabilir; anon anahtarları ve toplu liste dışarı verilmez.
// - Origin denetimi, gövde boyutu sınırı ve IP başına hız sınırı uygulanır.
// - Turso ortam değişkenleri: TURSO_URL, TURSO_AUTH_TOKEN (veya TURSO_WRITE_TOKEN).

import { anonIslemMi, anonIslemIsle } from "./tentimacera-anon.js";
import { dugumAc, evrenDurumunuHazirla } from "../js/macera/macera-dunya.js";
import { oyuncuDurumNormalizeEt, oyuncuDurumSenkronla, kaosKirp } from "../js/macera/macera-durum.js";

const ONEK = "tentifor.macera";
const ODA_KOD_ALFABESI = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const VARSAYILAN_TURSO_URL = "https://tentiformacera-theblackstone.aws-eu-central-1.turso.io";
const MAX_GOVDE_BAYT = 1_000_000;
const VARSAYILAN_RATE_LIMIT = 180;
const RATE_PENCERE_MS = 60_000;
const GECERLI_DUGUM_DURUMLARI = ["sakin", "kaos", "dusman"];
const ODA_KODU_DESEN = /^[A-Za-z0-9]{4,12}$/;
const KIMLIK_DESEN = /^[A-Za-z0-9_-]{1,80}$/;

// Hız sınırı: izolat başına IP başına dakikalık pencere.
const RATE_KAYITLARI = new Map();

export function rateLimitSifirla() {
  RATE_KAYITLARI.clear();
}

function rateLimitKontrol(env, ip) {
  const maks = Math.max(1, Number(env && env.RATE_LIMIT_MAX) || VARSAYILAN_RATE_LIMIT);
  const simdiMs = Date.now();
  let kayit = RATE_KAYITLARI.get(ip);
  if (!kayit || simdiMs - kayit.baslangic >= RATE_PENCERE_MS) {
    kayit = { baslangic: simdiMs, sayi: 0 };
    RATE_KAYITLARI.set(ip, kayit);
    if (RATE_KAYITLARI.size > 5000) {
      for (const [anahtar, deger] of RATE_KAYITLARI) {
        if (simdiMs - deger.baslangic >= RATE_PENCERE_MS) RATE_KAYITLARI.delete(anahtar);
      }
    }
  }
  kayit.sayi += 1;
  if (kayit.sayi > maks) {
    return { izin: false, bekleSn: Math.max(1, Math.ceil((RATE_PENCERE_MS - (simdiMs - kayit.baslangic)) / 1000)) };
  }
  return { izin: true, bekleSn: 0 };
}

class IslemHata extends Error {
  constructor(hata, durum = 400) {
    super(hata);
    this.name = "IslemHata";
    this.durum = durum;
  }
}

const simdi = () => new Date().toISOString();
const kopya = (deger) => (deger === undefined ? null : JSON.parse(JSON.stringify(deger)));
const anahtar = (...parcalar) => [ONEK, ...parcalar].filter(Boolean).join(".");

function rastgeleId() {
  return globalThis.crypto.randomUUID();
}

function rastgeleKod() {
  const bayt = new Uint8Array(6);
  globalThis.crypto.getRandomValues(bayt);
  let kod = "";
  for (let i = 0; i < 6; i += 1) kod += ODA_KOD_ALFABESI[bayt[i] % ODA_KOD_ALFABESI.length];
  return kod;
}

function rastgeleBilet(onek) {
  const bayt = new Uint8Array(32);
  globalThis.crypto.getRandomValues(bayt);
  return `${onek}_${Array.from(bayt, (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

function misafirYasak(yetki) {
  if (yetki && yetki.misafir) {
    throw new IslemHata("Bu işlem yalnızca oda sahibi (GM) tarafından yapılabilir.", 403);
  }
}

function odaErisimKontrol(yetki, odaKod) {
  if (yetki && yetki.misafir && yetki.odaKod !== odaKod) {
    throw new IslemHata("Bu misafir oturumu yalnızca katıldığın odaya erişebilir.", 403);
  }
}

function baytToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(metin) {
  const veri = new TextEncoder().encode(String(metin || ""));
  const ozet = await globalThis.crypto.subtle.digest("SHA-256", veri);
  return baytToHex(new Uint8Array(ozet));
}

function sabitZamanliEsitMi(a, b) {
  const s1 = String(a || "");
  const s2 = String(b || "");
  if (s1.length !== s2.length) return false;
  let fark = 0;
  for (let i = 0; i < s1.length; i += 1) fark |= s1.charCodeAt(i) ^ s2.charCodeAt(i);
  return fark === 0;
}

function yetkiVarMi(yetki) {
  return !!(yetki && typeof yetki.anonId === "string" && yetki.anonId);
}

function yetkiGerek(yetki) {
  if (!yetkiVarMi(yetki)) throw new IslemHata("Bu işlem için geçerli Anon Kimlik oturumu gerekli.", 401);
}

/* ---------- Turso / bellek deposu ---------- */

function tursoAyarlari(env) {
  const url = String((env && env.TURSO_URL) || VARSAYILAN_TURSO_URL).replace(/\/+$/, "");
  const token = String((env && (env.TURSO_AUTH_TOKEN || env.TURSO_WRITE_TOKEN)) || "");
  if (!url || !token) throw new IslemHata("Sunucu veritabanı yapılandırılmamış.", 500);
  return { url, token };
}

function hucreDegeri(hucre) {
  if (hucre && typeof hucre === "object" && Object.prototype.hasOwnProperty.call(hucre, "value")) return hucre.value;
  return hucre;
}

async function tursoCalistir(env, sql, args = []) {
  const { url, token } = tursoAyarlari(env);
  const yanit = await fetch(`${url}/v2/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      requests: [
        {
          type: "execute",
          stmt: {
            sql,
            args: args.map((v) => (v === null || v === undefined ? { type: "null" } : { type: "text", value: String(v) }))
          }
        },
        { type: "close" }
      ]
    })
  });
  if (!yanit.ok) throw new IslemHata(`Veritabanı hatası: ${yanit.status}`, 502);
  const govde = await yanit.json();
  const sonuc = govde && Array.isArray(govde.results) ? govde.results[0] : null;
  if (sonuc && sonuc.type === "error") throw new IslemHata("Veritabanı sorgu hatası.", 502);
  return (sonuc && sonuc.response && sonuc.response.result) || {};
}

export function tursoDepoOlustur(env) {
  return {
    async oku(key) {
      const ham = await this.hamOku(key);
      if (ham === null) return null;
      try { return JSON.parse(ham); } catch { return ham; }
    },
    async hamOku(key) {
      const sonuc = await tursoCalistir(env, "SELECT deger FROM macera_depo WHERE anahtar = ?", [key]);
      const satirlar = sonuc.rows;
      if (!Array.isArray(satirlar) || satirlar.length === 0) return null;
      const deger = hucreDegeri(satirlar[0] && satirlar[0][0]);
      return deger === null || deger === undefined ? null : String(deger);
    },
    async yaz(key, deger) {
      await tursoCalistir(
        env,
        "INSERT INTO macera_depo (anahtar, deger) VALUES (?, ?) ON CONFLICT(anahtar) DO UPDATE SET deger = excluded.deger",
        [key, JSON.stringify(deger)]
      );
    },
    async sil(key) {
      await tursoCalistir(env, "DELETE FROM macera_depo WHERE anahtar = ?", [key]);
    },
    async ekle(key, deger) {
      const sonuc = await tursoCalistir(
        env,
        "INSERT INTO macera_depo (anahtar, deger) VALUES (?, ?) ON CONFLICT(anahtar) DO NOTHING",
        [key, JSON.stringify(deger)]
      );
      return Number(sonuc.affected_row_count || 0) > 0;
    },
    async casYaz(key, beklenenHam, deger) {
      if (beklenenHam === null) return this.ekle(key, deger);
      const sonuc = await tursoCalistir(
        env,
        "UPDATE macera_depo SET deger = ? WHERE anahtar = ? AND deger = ?",
        [JSON.stringify(deger), key, beklenenHam]
      );
      return Number(sonuc.affected_row_count || 0) > 0;
    }
  };
}

/* Testler için saf bellek deposu (aynı arayüz). */
export function bellekMaceraDepo() {
  const tablo = new Map();
  return {
    tablo,
    async oku(key) {
      if (!tablo.has(key)) return null;
      try { return JSON.parse(tablo.get(key)); } catch { return tablo.get(key); }
    },
    async hamOku(key) { return tablo.has(key) ? tablo.get(key) : null; },
    async yaz(key, deger) { tablo.set(key, JSON.stringify(deger)); },
    async sil(key) { tablo.delete(key); },
    async ekle(key, deger) {
      if (tablo.has(key)) return false;
      tablo.set(key, JSON.stringify(deger));
      return true;
    },
    async casYaz(key, beklenenHam, deger) {
      if (beklenenHam === null) return this.ekle(key, deger);
      if (!tablo.has(key) || tablo.get(key) !== beklenenHam) return false;
      tablo.set(key, JSON.stringify(deger));
      return true;
    }
  };
}

/* Atomik oku-değiştir-yaz: yarış durumunda taze kayıtla yeniden dener. */
async function kayitGuncelle(depo, key, degistirici, { olustur = false, deneme = 6 } = {}) {
  for (let i = 0; i < deneme; i += 1) {
    const ham = await depo.hamOku(key);
    if (ham === null && !olustur) return null;
    const mevcut = ham === null ? null : JSON.parse(ham);
    const yeni = degistirici(mevcut);
    if (yeni === undefined) return mevcut;
    const ok = await depo.casYaz(key, ham, yeni);
    if (ok) return yeni;
  }
  throw new IslemHata("Kayıt aynı anda başka bir oyuncu tarafından güncellendi. Lütfen tekrar dene.", 409);
}

/* ---------- Yardımcılar ---------- */

function sanitizeOda(oda) {
  if (!oda || typeof oda !== "object") return oda;
  const k = kopya(oda);
  delete k.sahipAnonId;
  return k;
}

function sanitizeSablon(sablon) {
  if (!sablon || typeof sablon !== "object") return sablon;
  const k = kopya(sablon);
  delete k.sahipAnonId;
  return k;
}

function oyuncuNormalizeEt(oyuncu = {}, sablon = {}, zorlaId = null) {
  const o = (oyuncu && typeof oyuncu === "object") ? oyuncu : {};
  const statlar = { ...((sablon && sablon.baslangicStatlari) || {}), ...((o.statlar && typeof o.statlar === "object") ? o.statlar : {}) };
  const eskiMaxCan = (typeof o.maxCan === "number")
    ? o.maxCan
    : (sablon && typeof sablon.maksimumCan === "number" ? sablon.maksimumCan : (statlar.can || 0));
  return oyuncuDurumNormalizeEt({
    ...o,
    id: zorlaId || (typeof o.id === "string" && o.id) || rastgeleId(),
    ad: o.ad || "Oyuncu",
    dugumId: o.dugumId || (sablon && sablon.baslangicDugumuId) || null,
    statlar,
    maxCan: eskiMaxCan
  }, sablon || {});
}

// GM veya motor stat değişikliklerinde kaos / maksCan gibi üst seviye durum alanlarını da günceller.
function oyuncuDurumAlaniUygula(oyuncu, statAdi, deger, mutlak = false) {
  const sayi = Number(deger);
  if (!Number.isFinite(sayi)) return;
  if (statAdi === "kaos") {
    const mevcut = Number(oyuncu.kaos) || 0;
    oyuncu.kaos = kaosKirp(mutlak ? sayi : mevcut + sayi);
    oyuncu.statlar = oyuncu.statlar || {};
    oyuncu.statlar.kaos = oyuncu.kaos;
  }
  if (statAdi === "maksCan") {
    const mevcut = Number(oyuncu.maksCan) || 100;
    oyuncu.maksCan = Math.max(1, Math.round(mutlak ? sayi : mevcut + sayi));
    oyuncu.maxCan = oyuncu.maksCan;
  }
}

function evrenKopyasiOlustur(sablon) {
  const k = kopya(sablon);
  if (!k.dugumDurumlari || typeof k.dugumDurumlari !== "object") k.dugumDurumlari = {};
  return k;
}

function uyumPuaniHesapla(oyuncu) {
  const statlar = (oyuncu && oyuncu.statlar) || {};
  const yanki = typeof statlar.yanki === "number" ? statlar.yanki : 0;
  const can = typeof statlar.can === "number" ? statlar.can : 0;
  const odak = typeof statlar.odak === "number" ? statlar.odak : 0;
  return can + (odak * 5) - (yanki * 5);
}

function odaSahipligiDogrula(oda, yetki) {
  if (yetki && yetki.misafir) {
    throw new IslemHata("Bu işlem yalnızca oda sahibi (GM) tarafından yapılabilir.", 403);
  }
  if (oda.sahipAnonId && oda.sahipAnonId !== yetki.anonId) {
    throw new IslemHata("Bu işlem yalnızca oda sahibi (GM) tarafından yapılabilir.", 403);
  }
  // Sahipsiz eski odalarda ilk yetkili GM işlemi sahipliği devralır.
  if (!oda.sahipAnonId) oda.sahipAnonId = yetki.anonId;
}

function icerideMi(oda, anonId) {
  return !!(anonId && oda && oda.oyuncular && oda.oyuncular[anonId]);
}

function oyuncuBul(oda, oyuncuId) {
  const oyuncu = oda && oda.oyuncular && oda.oyuncular[oyuncuId];
  if (!oyuncu) throw new IslemHata(`Oyuncu bulunamadı: ${oyuncuId}`, 404);
  return oyuncu;
}

function esyaBulIndex(oyuncu, esyaKimligi) {
  const liste = Array.isArray(oyuncu.beyazTasEsyalari) ? oyuncu.beyazTasEsyalari : [];
  const index = liste.findIndex((esya) => {
    if (esya && typeof esya === "object" && esya.id) return esya.id === esyaKimligi;
    return esya === esyaKimligi;
  });
  if (index < 0) throw new IslemHata(`Eşya bulunamadı: ${esyaKimligi}`, 404);
  return index;
}

function kanalBul(oda, kanalId) {
  const kanal = oda.fisiltiKanallari && oda.fisiltiKanallari[kanalId];
  if (!kanal) throw new IslemHata(`Fısıltı kanalı bulunamadı: ${kanalId}`, 404);
  return kanal;
}

function aktifOdaKontrol(oda) {
  if (oda.mod !== "aktif") throw new IslemHata("Oda anı modunda; yazma/hareket reddedildi.", 400);
}

function kendiVeyaSahipKontrol(oda, yetki, hedefOyuncuId) {
  if (oda.sahipAnonId === yetki.anonId) return;
  if (hedefOyuncuId !== yetki.anonId || !icerideMi(oda, yetki.anonId)) {
    throw new IslemHata("Bu oyuncu için işlem yapma yetkin yok.", 403);
  }
}

/* ---------- İşlemler ---------- */

const OKUMA_ISLEMLERI = new Set(["odaOku", "sablonOku", "odaKodlari", "odaListesi", "sablonListesi"]);

export const MACERA_ISLEMLERI = new Set([
  "odaOku", "sablonOku", "odaKodlari", "odaListesi", "sablonListesi",
  "sablonOlustur", "sablonKaydet", "sablonSil",
  "odaOlustur", "odaKaydet", "odaMuhurle",
  "oyuncuEkle", "oyuncuGuncelle", "oyuncuKonumGuncelle", "oyuncuStatAyarla", "oyuncuStatArttir",
  "oyuncuEtiketEkle", "oyuncuEtiketKaldir", "oyuncuKilitAyarla",
  "dugumDurumuAyarla", "dugumIziEkle",
  "esyaEkle", "esyaCikar", "esyaTransfer",
  "fisiltiKanaliAc", "fisiltiMesajiEkle", "fisiltiKanaliKapat",
  "gmIslem"
]);

async function islemCalistir(islem, payload, yetki, depo) {
  if (islem === "sablonOku") {
    const id = String(payload.id || "");
    if (!KIMLIK_DESEN.test(id)) return null;
    return sanitizeSablon(await depo.oku(anahtar("sablon", id)));
  }

  if (islem === "odaOku") {
    const kod = String(payload.kod || "");
    if (!ODA_KODU_DESEN.test(kod)) return null;
    return sanitizeOda(await depo.oku(anahtar("oda", kod)));
  }

  if (islem === "sablonListesi") {
    yetkiGerek(yetki);
    const index = await depo.oku(anahtar("sablonIndex"));
    const liste = [];
    for (const id of Array.isArray(index) ? index : []) {
      const sablon = await depo.oku(anahtar("sablon", id));
      if (!sablon || sablon.sahipAnonId !== yetki.anonId) continue;
      liste.push({
        id: sablon.id,
        ad: sablon.ad || null,
        aciklama: sablon.aciklama || null,
        olusturmaZamani: sablon.olusturmaZamani || null,
        guncellemeZamani: sablon.guncellemeZamani || null
      });
    }
    return liste;
  }

  if (islem === "odaKodlari" || islem === "odaListesi") {
    yetkiGerek(yetki);
    const kodlar = await depo.oku(anahtar("kullanilmisOdaKodlari"));
    const modFiltre = islem === "odaListesi" ? (payload.modFiltre || null) : null;
    const sonuc = [];
    for (const kod of Array.isArray(kodlar) ? kodlar : []) {
      const oda = await depo.oku(anahtar("oda", kod));
      if (!oda) continue;
      const gorunur = oda.sahipAnonId === yetki.anonId || icerideMi(oda, yetki.anonId);
      if (!gorunur) continue;
      if (islem === "odaKodlari") { sonuc.push(kod); continue; }
      if (modFiltre && oda.mod !== modFiltre) continue;
      sonuc.push({
        kod: oda.kod,
        mod: oda.mod,
        sablonId: oda.sablonId,
        sablonAdi: oda.sablonAdi,
        olusturmaZamani: oda.olusturmaZamani,
        muhurlemeZamani: oda.muhurlemeZamani,
        oyuncuSayisi: Object.keys(oda.oyuncular || {}).length
      });
    }
    return sonuc;
  }

  if (islem === "sablonOlustur") {
    yetkiGerek(yetki);
    misafirYasak(yetki);
    const sablon = payload.sablon;
    if (!sablon || typeof sablon !== "object") throw new IslemHata("Şablon nesnesi gerekli.", 400);
    const verilenId = typeof sablon.id === "string" && KIMLIK_DESEN.test(sablon.id) ? sablon.id : null;
    if (verilenId && await depo.oku(anahtar("sablon", verilenId))) {
      throw new IslemHata("Bu şablon kimliği zaten kullanılıyor.", 409);
    }
    const id = verilenId || rastgeleId();
    const kayit = kopya(sablon);
    kayit.id = id;
    kayit.sahipAnonId = yetki.anonId;
    kayit.olusturmaZamani = kayit.olusturmaZamani || simdi();
    kayit.guncellemeZamani = simdi();
    await depo.yaz(anahtar("sablon", id), kayit);
    await kayitGuncelle(depo, anahtar("sablonIndex"), (index) => {
      const arr = Array.isArray(index) ? index : [];
      if (!arr.includes(id)) arr.push(id);
      return arr;
    }, { olustur: true });
    return id;
  }

  if (islem === "sablonKaydet") {
    yetkiGerek(yetki);
    misafirYasak(yetki);
    const id = String(payload.id || "");
    if (!KIMLIK_DESEN.test(id)) throw new IslemHata("Şablon kimliği gerekli.", 400);
    const sablon = payload.sablon;
    if (!sablon || typeof sablon !== "object") throw new IslemHata("Şablon nesnesi gerekli.", 400);
    const kayit = await kayitGuncelle(depo, anahtar("sablon", id), (mevcut) => {
      if (!mevcut) throw new IslemHata(`Şablon bulunamadı: ${id}`, 404);
      if (mevcut.sahipAnonId && mevcut.sahipAnonId !== yetki.anonId) {
        throw new IslemHata("Bu şablonu yalnızca sahibi değiştirebilir.", 403);
      }
      const yeni = kopya(sablon);
      yeni.id = id;
      yeni.sahipAnonId = mevcut.sahipAnonId || yetki.anonId;
      yeni.olusturmaZamani = mevcut.olusturmaZamani;
      yeni.guncellemeZamani = simdi();
      return yeni;
    });
    return sanitizeSablon(kayit);
  }

  if (islem === "sablonSil") {
    yetkiGerek(yetki);
    misafirYasak(yetki);
    const id = String(payload.id || "");
    if (!KIMLIK_DESEN.test(id)) throw new IslemHata("Şablon kimliği gerekli.", 400);
    const mevcut = await depo.oku(anahtar("sablon", id));
    if (!mevcut) throw new IslemHata(`Şablon bulunamadı: ${id}`, 404);
    if (mevcut.sahipAnonId && mevcut.sahipAnonId !== yetki.anonId) {
      throw new IslemHata("Bu şablonu yalnızca sahibi silebilir.", 403);
    }
    await depo.sil(anahtar("sablon", id));
    await kayitGuncelle(depo, anahtar("sablonIndex"), (index) => (Array.isArray(index) ? index : []).filter((x) => x !== id), { olustur: true });
    return true;
  }

  if (islem === "odaOlustur") {
    yetkiGerek(yetki);
    misafirYasak(yetki);
    const sablonId = payload.sablon && typeof payload.sablon.id === "string" ? payload.sablon.id : "";
    if (!KIMLIK_DESEN.test(sablonId)) throw new IslemHata("Geçerli bir şablon gerekli.", 400);
    const sablon = await depo.oku(anahtar("sablon", sablonId));
    if (!sablon) throw new IslemHata(`Şablon bulunamadı: ${sablonId}`, 404);
    if (sablon.sahipAnonId && sablon.sahipAnonId !== yetki.anonId) {
      throw new IslemHata("Bu şablondan yalnızca sahibi oda kurabilir.", 403);
    }
    const secenekler = payload.secenekler && typeof payload.secenekler === "object" ? payload.secenekler : {};
    const baslangic = Array.isArray(secenekler.oyuncular)
      ? secenekler.oyuncular
      : (Array.isArray(secenekler.baslangicOyunculari) ? secenekler.baslangicOyunculari : []);
    for (let deneme = 0; deneme < 25; deneme += 1) {
      const kod = rastgeleKod();
      const oda = {
        kod,
        mod: "aktif",
        sablonId,
        sablonAdi: sablon.ad || null,
        olusturmaZamani: simdi(),
        muhurlemeZamani: null,
        sahipAnonId: yetki.anonId,
        evren: evrenKopyasiOlustur(sablon),
        oyuncular: {},
        fisiltiKanallari: {},
        uyumPuanlari: {}
      };
      for (const oyuncu of baslangic.slice(0, 30)) {
        const hazir = oyuncuNormalizeEt(oyuncu, sablon);
        oda.oyuncular[hazir.id] = hazir;
      }
      if (await depo.ekle(anahtar("oda", kod), oda)) {
        await kayitGuncelle(depo, anahtar("kullanilmisOdaKodlari"), (liste) => {
          const arr = Array.isArray(liste) ? liste : [];
          if (!arr.includes(kod)) arr.push(kod);
          return arr;
        }, { olustur: true });
        return sanitizeOda(oda);
      }
    }
    throw new IslemHata("Benzersiz oda kodu üretilemedi.", 503);
  }

  if (islem === "odaKaydet") {
    yetkiGerek(yetki);
    const kod = String(payload.kod || "");
    if (!ODA_KODU_DESEN.test(kod)) throw new IslemHata("Geçersiz oda kodu.", 400);
    odaErisimKontrol(yetki, kod);
    if (!payload.oda || typeof payload.oda !== "object") throw new IslemHata("Oda nesnesi gerekli.", 400);
    const kayit = await kayitGuncelle(depo, anahtar("oda", kod), (mevcut) => {
      if (!mevcut) throw new IslemHata("Oda bulunamadı.", 404);
      aktifOdaKontrol(mevcut);
      const sahip = mevcut.sahipAnonId || (yetki.misafir ? null : yetki.anonId);
      const yeni = kopya(payload.oda);
      yeni.kod = kod;
      yeni.sablonId = mevcut.sablonId;
      yeni.sablonAdi = mevcut.sablonAdi;
      yeni.olusturmaZamani = mevcut.olusturmaZamani;
      yeni.muhurlemeZamani = mevcut.muhurlemeZamani;
      yeni.mod = mevcut.mod;
      yeni.sahipAnonId = sahip;
      if (!sahip || yetki.anonId !== sahip) {
        if (!icerideMi(mevcut, yetki.anonId)) throw new IslemHata("Bu odaya yazma yetkin yok.", 403);
        const mevcutOyuncular = mevcut.oyuncular && typeof mevcut.oyuncular === "object" ? mevcut.oyuncular : {};
        const gelenOyuncular = yeni.oyuncular && typeof yeni.oyuncular === "object" && !Array.isArray(yeni.oyuncular) ? yeni.oyuncular : {};
        const eskiIdler = Object.keys(mevcutOyuncular);
        const yeniIdler = Object.keys(gelenOyuncular);
        if (eskiIdler.length !== yeniIdler.length || yeniIdler.some((id) => !eskiIdler.includes(id))) {
          throw new IslemHata("Oyuncu listesini yalnızca oda sahibi değiştirebilir.", 403);
        }
        // Sahip olmayan oyuncu yalnızca kendi kaydını değiştirebilir; diğer oyuncuların verisi korunur.
        const korunan = {};
        for (const id of eskiIdler) {
          if (id !== yetki.anonId) {
            korunan[id] = kopya(mevcutOyuncular[id]);
            continue;
          }
          const kendi = gelenOyuncular[id] && typeof gelenOyuncular[id] === "object"
            ? kopya(gelenOyuncular[id])
            : kopya(mevcutOyuncular[id]);
          kendi.id = id;
          korunan[id] = kendi;
        }
        yeni.oyuncular = korunan;
        if (mevcut.fisiltiKanallari !== undefined) yeni.fisiltiKanallari = kopya(mevcut.fisiltiKanallari);
        if (mevcut.uyumPuanlari !== undefined) yeni.uyumPuanlari = kopya(mevcut.uyumPuanlari);
        // Anlatıcı notları ve dünya bayrakları oyun kurallarıyla değişebilir; sahiplik alanı korunur.
      }
      return yeni;
    });
    return sanitizeOda(kayit);
  }

  if (islem === "odaMuhurle") {
    yetkiGerek(yetki);
    const kod = String(payload.kod || "");
    if (!ODA_KODU_DESEN.test(kod)) throw new IslemHata("Geçersiz oda kodu.", 400);
    odaErisimKontrol(yetki, kod);
    const kayit = await kayitGuncelle(depo, anahtar("oda", kod), (mevcut) => {
      if (!mevcut) throw new IslemHata("Oda bulunamadı.", 404);
      odaSahipligiDogrula(mevcut, yetki);
      if (mevcut.mod === "ani") return undefined;
      mevcut.mod = "ani";
      mevcut.muhurlemeZamani = simdi();
      mevcut.uyumPuanlari = mevcut.uyumPuanlari || {};
      if (payload.uyumPuanlari && typeof payload.uyumPuanlari === "object") {
        Object.assign(mevcut.uyumPuanlari, payload.uyumPuanlari);
      } else {
        for (const oyuncu of Object.values(mevcut.oyuncular || {})) {
          mevcut.uyumPuanlari[oyuncu.id] = uyumPuaniHesapla(oyuncu);
        }
      }
      return mevcut;
    });
    return sanitizeOda(kayit);
  }

  if (islem === "oyuncuEkle") {
    const odaKod = String(payload.odaKod || "");
    if (!ODA_KODU_DESEN.test(odaKod)) throw new IslemHata("Geçersiz oda kodu.", 400);
    const oyuncuGirdi = payload.oyuncu && typeof payload.oyuncu === "object" ? payload.oyuncu : {};
    if (!yetki) {
      // Anon Kimlik oturumu olmayan ziyaretçi, kendi yazdığı gezgin adıyla misafir olarak katılır.
      const ad = String(oyuncuGirdi.ad || "").trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 24);
      if (!ad) throw new IslemHata("Odaya katılmak için bir gezgin adı gerekli.", 400);
      const misafirId = `misafir_${rastgeleId()}`;
      const misafirBilet = rastgeleBilet("misafirb");
      const kayit = await kayitGuncelle(depo, anahtar("oda", odaKod), (oda) => {
        if (!oda) throw new IslemHata("Oda bulunamadı.", 404);
        aktifOdaKontrol(oda);
        oda.oyuncular = oda.oyuncular || {};
        const hazir = oyuncuNormalizeEt({ ...oyuncuGirdi, ad }, oda.evren || {}, misafirId);
        oda.oyuncular[hazir.id] = hazir;
        return oda;
      });
      const hash = await sha256Hex(misafirBilet);
      await depo.yaz(anahtar("misafir", hash), { odaKod, oyuncuId: misafirId, olusturmaZamani: simdi() });
      return { ...kopya(kayit.oyuncular[misafirId]), misafirBilet };
    }
    yetkiGerek(yetki);
    odaErisimKontrol(yetki, odaKod);
    const kayit = await kayitGuncelle(depo, anahtar("oda", odaKod), (oda) => {
      if (!oda) throw new IslemHata("Oda bulunamadı.", 404);
      aktifOdaKontrol(oda);
      oda.oyuncular = oda.oyuncular || {};
      const mevcutOyuncu = oda.oyuncular[yetki.anonId];
      if (mevcutOyuncu) {
        const yeniAd = String(oyuncuGirdi.ad || "").trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 24);
        if (yeniAd && yeniAd !== mevcutOyuncu.ad) {
          mevcutOyuncu.ad = yeniAd;
          oyuncuDurumSenkronla(mevcutOyuncu, oda.evren || {});
          return oda;
        }
        return undefined;
      }
      const hazir = oyuncuNormalizeEt(
        { ...oyuncuGirdi, id: yetki.anonId, ad: oyuncuGirdi.ad || yetki.kullaniciAdi || "Oyuncu" },
        oda.evren || {},
        yetki.anonId
      );
      oda.oyuncular[hazir.id] = hazir;
      return oda;
    });
    return kopya(kayit.oyuncular[yetki.anonId]);
  }

  if (["oyuncuGuncelle", "oyuncuKonumGuncelle", "oyuncuStatAyarla", "oyuncuStatArttir", "oyuncuEtiketEkle", "oyuncuEtiketKaldir", "oyuncuKilitAyarla"].includes(islem)) {
    yetkiGerek(yetki);
    const odaKod = String(payload.odaKod || "");
    if (!ODA_KODU_DESEN.test(odaKod)) throw new IslemHata("Geçersiz oda kodu.", 400);
    odaErisimKontrol(yetki, odaKod);
    const oyuncuId = String(payload.oyuncuId || "");
    const kayit = await kayitGuncelle(depo, anahtar("oda", odaKod), (oda) => {
      if (!oda) throw new IslemHata("Oda bulunamadı.", 404);
      aktifOdaKontrol(oda);
      kendiVeyaSahipKontrol(oda, yetki, oyuncuId);
      const oyuncu = oyuncuBul(oda, oyuncuId);
      if (islem === "oyuncuGuncelle") {
        const degisiklikler = payload.degisiklikler && typeof payload.degisiklikler === "object" ? kopya(payload.degisiklikler) : {};
        if (degisiklikler.statlar && typeof degisiklikler.statlar === "object") {
          oyuncu.statlar = { ...(oyuncu.statlar || {}), ...degisiklikler.statlar };
          delete degisiklikler.statlar;
        }
        delete degisiklikler.id;
        Object.assign(oyuncu, degisiklikler);
        oyuncuDurumSenkronla(oyuncu, oda.evren || {});
      } else if (islem === "oyuncuKonumGuncelle") {
        oyuncu.dugumId = payload.dugumId;
      } else if (islem === "oyuncuStatAyarla") {
        const statAdi = String(payload.statAdi || "");
        if (!KIMLIK_DESEN.test(statAdi)) throw new IslemHata("Geçersiz stat adı.", 400);
        oyuncu.statlar = oyuncu.statlar || {};
        oyuncu.statlar[statAdi] = payload.deger;
        oyuncuDurumAlaniUygula(oyuncu, statAdi, payload.deger, true);
        oyuncuDurumSenkronla(oyuncu, oda.evren || {});
      } else if (islem === "oyuncuStatArttir") {
        const statAdi = String(payload.statAdi || "");
        if (!KIMLIK_DESEN.test(statAdi)) throw new IslemHata("Geçersiz stat adı.", 400);
        const miktar = Number(payload.miktar);
        if (!Number.isFinite(miktar)) throw new IslemHata("Geçersiz miktar.", 400);
        oyuncu.statlar = oyuncu.statlar || {};
        const mevcutStat = typeof oyuncu.statlar[statAdi] === "number" ? oyuncu.statlar[statAdi] : 0;
        oyuncu.statlar[statAdi] = mevcutStat + miktar;
        oyuncuDurumAlaniUygula(oyuncu, statAdi, miktar, false);
        oyuncuDurumSenkronla(oyuncu, oda.evren || {});
      } else if (islem === "oyuncuEtiketEkle") {
        const etiket = String(payload.etiket || "");
        if (!etiket) throw new IslemHata("Etiket gerekli.", 400);
        oyuncu.etiketler = Array.isArray(oyuncu.etiketler) ? oyuncu.etiketler : [];
        if (!oyuncu.etiketler.includes(etiket)) oyuncu.etiketler.push(etiket);
      } else if (islem === "oyuncuEtiketKaldir") {
        const etiket = String(payload.etiket || "");
        oyuncu.etiketler = Array.isArray(oyuncu.etiketler) ? oyuncu.etiketler.filter((x) => x !== etiket) : [];
      } else if (islem === "oyuncuKilitAyarla") {
        oyuncu.haritaKilidi = !!payload.kilitli;
        oyuncu.etiketler = Array.isArray(oyuncu.etiketler) ? oyuncu.etiketler : [];
        if (oyuncu.haritaKilidi && !oyuncu.etiketler.includes("esir_kole")) oyuncu.etiketler.push("esir_kole");
      }
      return oda;
    });
    return kopya(kayit.oyuncular[oyuncuId]);
  }

  if (islem === "dugumDurumuAyarla" || islem === "dugumIziEkle") {
    yetkiGerek(yetki);
    const odaKod = String(payload.odaKod || "");
    if (!ODA_KODU_DESEN.test(odaKod)) throw new IslemHata("Geçersiz oda kodu.", 400);
    odaErisimKontrol(yetki, odaKod);
    const dugumId = String(payload.dugumId || "");
    if (!dugumId) throw new IslemHata("Düğüm kimliği gerekli.", 400);
    const kayit = await kayitGuncelle(depo, anahtar("oda", odaKod), (oda) => {
      if (!oda) throw new IslemHata("Oda bulunamadı.", 404);
      aktifOdaKontrol(oda);
      odaSahipligiDogrula(oda, yetki);
      oda.evren = oda.evren || {};
      oda.evren.dugumDurumlari = oda.evren.dugumDurumlari && typeof oda.evren.dugumDurumlari === "object" ? oda.evren.dugumDurumlari : {};
      const kayitD = oda.evren.dugumDurumlari[dugumId] || { durum: "sakin", izler: [] };
      if (islem === "dugumDurumuAyarla") {
        if (!GECERLI_DUGUM_DURUMLARI.includes(payload.durum)) throw new IslemHata(`Geçersiz düğüm durumu: ${payload.durum}`, 400);
        kayitD.durum = payload.durum;
        if (payload.iz) {
          kayitD.izler = Array.isArray(kayitD.izler) ? kayitD.izler : [];
          kayitD.izler.push(kopya(payload.iz));
        }
      } else {
        kayitD.izler = Array.isArray(kayitD.izler) ? kayitD.izler : [];
        kayitD.izler.push(kopya(payload.iz));
      }
      oda.evren.dugumDurumlari[dugumId] = kayitD;
      return oda;
    });
    return kopya((kayit.evren.dugumDurumlari || {})[dugumId]);
  }

  if (islem === "esyaEkle" || islem === "esyaCikar") {
    yetkiGerek(yetki);
    const odaKod = String(payload.odaKod || "");
    if (!ODA_KODU_DESEN.test(odaKod)) throw new IslemHata("Geçersiz oda kodu.", 400);
    odaErisimKontrol(yetki, odaKod);
    const oyuncuId = String(payload.oyuncuId || "");
    let sonucEsya = null;
    await kayitGuncelle(depo, anahtar("oda", odaKod), (oda) => {
      if (!oda) throw new IslemHata("Oda bulunamadı.", 404);
      aktifOdaKontrol(oda);
      kendiVeyaSahipKontrol(oda, yetki, oyuncuId);
      const oyuncu = oyuncuBul(oda, oyuncuId);
      oyuncu.beyazTasEsyalari = Array.isArray(oyuncu.beyazTasEsyalari) ? oyuncu.beyazTasEsyalari : [];
      if (islem === "esyaEkle") {
        sonucEsya = kopya(payload.esya);
        oyuncu.beyazTasEsyalari.push(kopya(payload.esya));
      } else {
        const index = esyaBulIndex(oyuncu, payload.esyaKimligi);
        sonucEsya = kopya(oyuncu.beyazTasEsyalari.splice(index, 1)[0]);
      }
      return oda;
    });
    return sonucEsya;
  }

  if (islem === "esyaTransfer") {
    yetkiGerek(yetki);
    const odaKod = String(payload.odaKod || "");
    if (!ODA_KODU_DESEN.test(odaKod)) throw new IslemHata("Geçersiz oda kodu.", 400);
    odaErisimKontrol(yetki, odaKod);
    const kaynakId = String(payload.kaynakOyuncuId || "");
    const hedefId = String(payload.hedefOyuncuId || "");
    if (kaynakId === hedefId) throw new IslemHata("Aynı oyuncuya eşya transfer edilemez.", 400);
    let sonucEsya = null;
    await kayitGuncelle(depo, anahtar("oda", odaKod), (oda) => {
      if (!oda) throw new IslemHata("Oda bulunamadı.", 404);
      aktifOdaKontrol(oda);
      if (oda.sahipAnonId !== yetki.anonId) {
        if (kaynakId !== yetki.anonId || !icerideMi(oda, yetki.anonId)) {
          throw new IslemHata("Bu eşya transferi için yetkin yok.", 403);
        }
        if (hedefId !== yetki.anonId) {
          throw new IslemHata("Başka oyuncuya eşya transferi yalnızca oda sahibi tarafından yapılabilir.", 403);
        }
      }
      const kaynak = oyuncuBul(oda, kaynakId);
      const hedef = oyuncuBul(oda, hedefId);
      const index = esyaBulIndex(kaynak, payload.esyaKimligi);
      const esya = kaynak.beyazTasEsyalari.splice(index, 1)[0];
      hedef.beyazTasEsyalari = Array.isArray(hedef.beyazTasEsyalari) ? hedef.beyazTasEsyalari : [];
      hedef.beyazTasEsyalari.push(kopya(esya));
      sonucEsya = kopya(esya);
      return oda;
    });
    return sonucEsya;
  }

  if (islem === "fisiltiKanaliAc") {
    yetkiGerek(yetki);
    const odaKod = String(payload.odaKod || "");
    if (!ODA_KODU_DESEN.test(odaKod)) throw new IslemHata("Geçersiz oda kodu.", 400);
    odaErisimKontrol(yetki, odaKod);
    const aId = String(payload.oyuncuAId || "");
    const bId = String(payload.oyuncuBId || "");
    if (aId === bId) throw new IslemHata("Bir oyuncu kendisiyle fısıltı kanalı açamaz.", 400);
    let sonucId = null;
    await kayitGuncelle(depo, anahtar("oda", odaKod), (oda) => {
      if (!oda) throw new IslemHata("Oda bulunamadı.", 404);
      aktifOdaKontrol(oda);
      if (oda.sahipAnonId !== yetki.anonId && ![aId, bId].includes(yetki.anonId)) {
        throw new IslemHata("Bu fısıltı kanalı için yetkin yok.", 403);
      }
      const a = oyuncuBul(oda, aId);
      const b = oyuncuBul(oda, bId);
      if (a.dugumId !== b.dugumId) throw new IslemHata("Fısıltı kanalı yalnızca aynı düğümdeki oyuncular arasında açılabilir.", 400);
      const mevcut = Object.values(oda.fisiltiKanallari || {}).find((kanal) => {
        return kanal.acik !== false && Array.isArray(kanal.oyuncular) && kanal.oyuncular.includes(aId) && kanal.oyuncular.includes(bId);
      });
      if (mevcut) { sonucId = mevcut.id; return undefined; }
      const id = rastgeleId();
      oda.fisiltiKanallari = oda.fisiltiKanallari || {};
      oda.fisiltiKanallari[id] = { id, oyuncular: [aId, bId], acik: true, olusturmaZamani: simdi(), mesajlar: [] };
      sonucId = id;
      return oda;
    });
    return sonucId;
  }

  if (islem === "fisiltiMesajiEkle") {
    yetkiGerek(yetki);
    const odaKod = String(payload.odaKod || "");
    if (!ODA_KODU_DESEN.test(odaKod)) throw new IslemHata("Geçersiz oda kodu.", 400);
    odaErisimKontrol(yetki, odaKod);
    const kanalId = String(payload.kanalId || "");
    const gonderenId = String(payload.gonderenId || "");
    let sonucMesaj = null;
    await kayitGuncelle(depo, anahtar("oda", odaKod), (oda) => {
      if (!oda) throw new IslemHata("Oda bulunamadı.", 404);
      aktifOdaKontrol(oda);
      const kanal = kanalBul(oda, kanalId);
      if (kanal.acik === false) throw new IslemHata("Fısıltı kanalı kapalı.", 400);
      if (!Array.isArray(kanal.oyuncular) || !kanal.oyuncular.includes(gonderenId)) {
        throw new IslemHata("Gönderen bu fısıltı kanalında değil.", 403);
      }
      if (oda.sahipAnonId !== yetki.anonId && gonderenId !== yetki.anonId) {
        throw new IslemHata("Başka bir oyuncu adına fısıltı gönderemezsin.", 403);
      }
      kanal.mesajlar = Array.isArray(kanal.mesajlar) ? kanal.mesajlar : [];
      sonucMesaj = { gonderenId, metin: String(payload.metin || "").slice(0, 4000), zaman: simdi() };
      kanal.mesajlar.push(sonucMesaj);
      return oda;
    });
    return kopya(sonucMesaj);
  }

  if (islem === "fisiltiKanaliKapat") {
    yetkiGerek(yetki);
    const odaKod = String(payload.odaKod || "");
    if (!ODA_KODU_DESEN.test(odaKod)) throw new IslemHata("Geçersiz oda kodu.", 400);
    odaErisimKontrol(yetki, odaKod);
    const kanalId = String(payload.kanalId || "");
    let sonucKanal = null;
    await kayitGuncelle(depo, anahtar("oda", odaKod), (oda) => {
      if (!oda) throw new IslemHata("Oda bulunamadı.", 404);
      aktifOdaKontrol(oda);
      const kanal = kanalBul(oda, kanalId);
      if (oda.sahipAnonId !== yetki.anonId && !(Array.isArray(kanal.oyuncular) && kanal.oyuncular.includes(yetki.anonId))) {
        throw new IslemHata("Bu fısıltı kanalını kapatma yetkin yok.", 403);
      }
      kanal.acik = false;
      kanal.kapanmaZamani = simdi();
      sonucKanal = kopya(kanal);
      return oda;
    });
    return sonucKanal;
  }

  if (islem === "gmIslem") {
    yetkiGerek(yetki);
    const kod = String(payload.kod || "");
    if (!ODA_KODU_DESEN.test(kod)) throw new IslemHata("Geçersiz oda kodu.", 400);
    odaErisimKontrol(yetki, kod);
    const gmTuru = String(payload.islem || "");
    const veri = payload.veri && typeof payload.veri === "object" ? payload.veri : {};
    await kayitGuncelle(depo, anahtar("oda", kod), (oda) => {
      if (!oda) throw new IslemHata("Oda bulunamadı.", 404);
      aktifOdaKontrol(oda);
      odaSahipligiDogrula(oda, yetki);
      oda.evren = oda.evren || {};
      if (gmTuru === "duyuru") {
        const metin = String(veri.metin || "").trim().slice(0, 2000);
        if (!metin) throw new IslemHata("Duyuru metni gerekli.", 400);
        oda.evren.anlaticiNotlari = Array.isArray(oda.evren.anlaticiNotlari) ? oda.evren.anlaticiNotlari : [];
        oda.evren.anlaticiNotlari.push({ metin, zaman: simdi() });
      } else if (gmTuru === "sisAc") {
        dugumAc(oda.evren, String(veri.dugumId || ""));
      } else if (gmTuru === "statDegistir") {
        const oyuncu = oyuncuBul(oda, String(veri.oyuncuId || ""));
        const statAdi = String(veri.statAdi || "");
        const delta = Number(veri.delta);
        if (!KIMLIK_DESEN.test(statAdi) || !Number.isFinite(delta)) throw new IslemHata("Geçersiz stat değişikliği.", 400);
        oyuncu.statlar = oyuncu.statlar || {};
        const mevcutStat = typeof oyuncu.statlar[statAdi] === "number" ? oyuncu.statlar[statAdi] : 0;
        oyuncu.statlar[statAdi] = mevcutStat + delta;
        oyuncuDurumAlaniUygula(oyuncu, statAdi, delta, false);
        oyuncuDurumSenkronla(oyuncu, oda.evren || {});
      } else if (gmTuru === "esyaVer") {
        const oyuncu = oyuncuBul(oda, String(veri.oyuncuId || ""));
        const esya = veri.esya && typeof veri.esya === "object" ? kopya(veri.esya) : null;
        if (!esya || !esya.id || !esya.ad) throw new IslemHata("Geçerli bir eşya gerekli.", 400);
        oyuncu.beyazTasEsyalari = Array.isArray(oyuncu.beyazTasEsyalari) ? oyuncu.beyazTasEsyalari : [];
        oyuncu.beyazTasEsyalari.push(esya);
      } else if (gmTuru === "varlikEkle") {
        evrenDurumunuHazirla(oda.evren);
        const dugumId = String(veri.dugumId || "");
        const varlikTuru = String(veri.varlikTuru || "");
        const varlik = veri.varlik && typeof veri.varlik === "object" ? kopya(veri.varlik) : null;
        if (!dugumId || !varlik || !KIMLIK_DESEN.test(String(varlik.id || "")) || !varlik.ad) {
          throw new IslemHata("Geçerli bir varlık gerekli.", 400);
        }
        if (varlikTuru === "npc") {
          oda.evren.npcler = Array.isArray(oda.evren.npcler) ? oda.evren.npcler : [];
          oda.evren.npcler.push(varlik);
          oda.evren.npcDurumlari[varlik.id] = { dugumId, haritaId: null, guven: Number(varlik.baslangicGuven) || 0, aktif: true, kullanilanDiyaloglar: [] };
        } else if (varlikTuru === "dusman") {
          oda.evren.dusmanlar = Array.isArray(oda.evren.dusmanlar) ? oda.evren.dusmanlar : [];
          oda.evren.dusmanlar.push(varlik);
          oda.evren.dusmanDurumlari[varlik.id] = { dugumId, haritaId: null, durum: "aktif" };
        } else {
          throw new IslemHata("Geçersiz varlık türü.", 400);
        }
      } else {
        throw new IslemHata(`Desteklenmeyen GM işlemi: ${gmTuru}`, 400);
      }
      return oda;
    });
    return true;
  }

  throw new IslemHata(`Desteklenmeyen işlem: ${islem}`, 400);
}

/**
 * Macera + anon işlemlerini depo üzerinde yürütür (testlerde doğrudan çağrılabilir).
 */
export async function maceraIslemIsle(islem, payload = {}, yetki = null, depo) {
  if (!depo) return { ok: false, durum: 500, hata: "Depo yapılandırılmamış." };
  if (anonIslemMi(islem)) {
    // Anon işlemleri kendi bilet doğrulamasını anonIslemIsle içinde yapar.
    return anonIslemIsle(islem, payload, yetki && typeof yetki === "object" && "bilet" in yetki ? yetki.bilet : null, depo);
  }
  try {
    const veri = await islemCalistir(islem, payload, yetki, depo);
    return { ok: true, durum: 200, veri };
  } catch (hata) {
    if (hata instanceof IslemHata) return { ok: false, durum: hata.durum, hata: hata.message };
    throw hata;
  }
}

async function biletiCoz(bilet, depo) {
  if (typeof bilet !== "string") return null;
  if (/^anonb_[0-9a-f]{64}$/.test(bilet)) {
    const biletHash = await sha256Hex(bilet);
    const biletKaydi = await depo.oku(`tentifor.anon.bilet.${biletHash}`);
    if (!biletKaydi || typeof biletKaydi.anonId !== "string") return null;
    const kimlik = await depo.oku(`tentifor.anon.id.${biletKaydi.anonId}`);
    if (!kimlik || typeof kimlik.biletHashHex !== "string") return null;
    if (!sabitZamanliEsitMi(kimlik.biletHashHex, biletHash)) return null;
    return { anonId: biletKaydi.anonId, kullaniciAdi: kimlik.kullaniciAdi || null };
  }
  if (/^misafirb_[0-9a-f]{64}$/.test(bilet)) {
    const biletHash = await sha256Hex(bilet);
    const kayit = await depo.oku(anahtar("misafir", biletHash));
    if (!kayit || typeof kayit.odaKod !== "string" || typeof kayit.oyuncuId !== "string") return null;
    const oda = await depo.oku(anahtar("oda", kayit.odaKod));
    const oyuncu = oda && oda.oyuncular && oda.oyuncular[kayit.oyuncuId];
    if (!oyuncu) return null;
    return {
      anonId: kayit.oyuncuId,
      kullaniciAdi: oyuncu.ad || null,
      misafir: true,
      odaKod: kayit.odaKod
    };
  }
  return null;
}

/* ---------- HTTP ---------- */

function jsonYanit(veri, durum = 200, ekBasliklar = {}) {
  return new Response(JSON.stringify(veri), {
    status: durum,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...ekBasliklar
    }
  });
}

function corsBasliklari(origin) {
  if (!origin) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function originIzinliMi(origin, request, env) {
  if (!origin) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  const izinli = new Set([
    new URL(request.url).origin,
    env && env.SITE_ORIGIN,
    "https://tentifor.com",
    "https://www.tentifor.com",
    "capacitor://localhost",
    "https://localhost"
  ].filter(Boolean));
  return izinli.has(origin);
}

export async function handleMaceraRequest(request, env = {}, secenekler = {}) {
  const origin = request.headers.get("Origin") || "";
  if (!originIzinliMi(origin, request, env)) {
    return jsonYanit({ hata: "Bu kaynaktan erişim izinli değil." }, 403);
  }
  const cors = corsBasliklari(origin);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

  const url = new URL(request.url);
  if (url.pathname !== "/api/macera" && url.pathname !== "/") {
    return jsonYanit({ hata: "İşlem bulunamadı." }, 404, cors);
  }
  if (request.method !== "POST") {
    return jsonYanit({ hata: "Yalnızca POST desteklenir." }, 405, { ...cors, Allow: "POST, OPTIONS" });
  }

  const ip = request.headers.get("CF-Connecting-IP")
    || (request.headers.get("X-Forwarded-For") || "").split(",")[0].trim()
    || "bilinmeyen";
  const limit = rateLimitKontrol(env, ip);
  if (!limit.izin) {
    return jsonYanit({ hata: "Çok fazla istek. Lütfen biraz bekleyin." }, 429, { ...cors, "Retry-After": String(limit.bekleSn) });
  }

  const uzunluk = Number(request.headers.get("Content-Length") || 0);
  if (uzunluk > MAX_GOVDE_BAYT) return jsonYanit({ hata: "İstek gövdesi çok büyük." }, 413, cors);

  let govde;
  try {
    const metin = await request.text();
    if (metin.length > MAX_GOVDE_BAYT) return jsonYanit({ hata: "İstek gövdesi çok büyük." }, 413, cors);
    govde = JSON.parse(metin);
  } catch {
    return jsonYanit({ hata: "Geçersiz JSON gövdesi." }, 400, cors);
  }
  if (!govde || typeof govde !== "object") return jsonYanit({ hata: "Geçersiz istek." }, 400, cors);

  const islem = String(govde.islem || "");
  const payload = govde.payload && typeof govde.payload === "object" ? govde.payload : {};
  const bilet = typeof govde.bilet === "string" ? govde.bilet : null;

  if (!anonIslemMi(islem) && !MACERA_ISLEMLERI.has(islem)) {
    return jsonYanit({ hata: `Desteklenmeyen işlem: ${islem}` }, 400, cors);
  }

  try {
    const depo = secenekler.depo || tursoDepoOlustur(env);
    if (anonIslemMi(islem)) {
      const sonuc = await anonIslemIsle(islem, payload, bilet, depo);
      if (!sonuc.ok) return jsonYanit({ hata: sonuc.hata }, sonuc.durum, cors);
      return jsonYanit({ veri: sonuc.veri }, sonuc.durum, cors);
    }
    const yetki = await biletiCoz(bilet, depo);
    const misafirKatilimi = islem === "oyuncuEkle" && !yetki && !bilet;
    if (!OKUMA_ISLEMLERI.has(islem) && !yetki && !misafirKatilimi) {
      return jsonYanit({ hata: "Bu işlem için geçerli Anon Kimlik oturumu gerekli." }, 401, cors);
    }
    const sonuc = await maceraIslemIsle(islem, payload, yetki, depo);
    if (!sonuc.ok) return jsonYanit({ hata: sonuc.hata }, sonuc.durum, cors);
    return jsonYanit({ veri: sonuc.veri }, sonuc.durum, cors);
  } catch (hata) {
    if (hata instanceof IslemHata) return jsonYanit({ hata: hata.message }, hata.durum, cors);
    return jsonYanit({ hata: "Sunucu hatası." }, 500, cors);
  }
}

export default {
  async fetch(request, env) {
    return handleMaceraRequest(request, env);
  }
};
