// js/core/anon-kasa.js
// Sıfır izlemeli Anon Kimlik için:
// 1. Kalıcı site verisi (IndexedDB + navigator.storage.persist) — önbellek temizlemede silinmez
// 2. AES-GCM 256-bit istemci tarafı şifreleme (evrenler, anon evrenler, hikâyeler)
// 3. Supabase (anonim_kullanici_veri_sifre) yormayan akıllı şifre & GitHub evren açma akışı
// 4. Para, ödül ve madalya koruması + isteğe bağlı veritabanı izinleri
// 5. Harici kütüphanesiz standart .zip arşiv üretici ve çıkış öncesi yedek uyarısı

import { anonDurumGetir } from "./anon-kimlik.js";

export const SUPABASE_URL_VARSAYILAN = "https://wlgtjbrlquefnzavwein.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY_VARSAYILAN = "sb_publishable_CHM9EAA3V5nZeQcmKtR0UQ__Xyb4b_F";

export const KALICI_DB_ADI = "tentifor_kalici_site_verisi";
export const KALICI_STORE_ADI = "anon_veri_sifre";
export const IZIN_DEPOLAMA_ANAHTARI = "tentifor_anon_bulut_izinleri";
export const CUZDAN_DEPOLAMA_ANAHTARI = "tentifor_anon_korumali_cuzdan";
export const TASLAK_DEPOLAMA_ANAHTARI = "tentifor_anon_yerel_taslaklar";

export const VARSAYILAN_BULUT_IZINLERI = Object.freeze({
  taslakBarindirma: false,
  evrenler: false,
  hikayeler: false,
  tercihler: false
});

function depolamaAl(secenekler = {}) {
  if (secenekler.depolama) return secenekler.depolama;
  if (typeof globalThis.localStorage !== "undefined") return globalThis.localStorage;
  return null;
}

function fetchAl(secenekler = {}) {
  if (typeof secenekler.fetchFn === "function") return secenekler.fetchFn;
  if (typeof globalThis.fetch === "function") return globalThis.fetch.bind(globalThis);
  throw new Error("Ağ istemcisi (fetch) bulunamadı.");
}

function baytToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBayt(hex) {
  const s = String(hex || "").trim();
  if (s.length % 2 !== 0) return new Uint8Array(0);
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(s.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function baytToBase64(bytes) {
  let str = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    str += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
  }
  return btoa(str);
}

function base64ToBayt(b64) {
  const str = atob(String(b64 || ""));
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i += 1) {
    out[i] = str.charCodeAt(i);
  }
  return out;
}

export async function sha256Hex(metin) {
  const veri = new TextEncoder().encode(String(metin || ""));
  const ozet = await globalThis.crypto.subtle.digest("SHA-256", veri);
  return baytToHex(new Uint8Array(ozet));
}

/**
 * 256-bit kriptografik veri şifresi üretir (64 hex karakter).
 */
export function veriSifresiUret() {
  const tampon = new Uint8Array(32);
  globalThis.crypto.getRandomValues(tampon);
  return baytToHex(tampon);
}

// ---- 1. Kalıcı Site Verisi (IndexedDB + navigator.storage.persist) ----

export async function kaliciDepolamaIste() {
  try {
    if (globalThis.navigator && globalThis.navigator.storage && typeof globalThis.navigator.storage.persist === "function") {
      return await globalThis.navigator.storage.persist();
    }
  } catch { /* sessiz */ }
  return false;
}

function idbAc() {
  return new Promise((resolve, reject) => {
    if (typeof globalThis.indexedDB === "undefined") {
      resolve(null);
      return;
    }
    try {
      const req = globalThis.indexedDB.open(KALICI_DB_ADI, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(KALICI_STORE_ADI)) {
          db.createObjectStore(KALICI_STORE_ADI, { keyPath: "anonId" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function yerelSifreAnahtari(anonId) {
  return `tentifor_anon_veri_sifre_${String(anonId || "")}`;
}

/**
 * Veri şifresini cihazda önbellek temizlemede silinmeyen site verisi olarak (IndexedDB + localStorage) saklar.
 */
export async function kaliciVeriSifresiKaydet(anonId, veriSifresi, secenekler = {}) {
  if (!anonId || !veriSifresi) throw new Error("anonId ve veriSifresi gerekli.");
  await kaliciDepolamaIste();
  const depolama = depolamaAl(secenekler);
  if (depolama) {
    depolama.setItem(yerelSifreAnahtari(anonId), String(veriSifresi));
  }
  const db = secenekler.idbDevreDisi ? null : await idbAc();
  if (db) {
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(KALICI_STORE_ADI, "readwrite");
        tx.objectStore(KALICI_STORE_ADI).put({
          anonId: String(anonId),
          veriSifresi: String(veriSifresi),
          guncellemeZamani: new Date().toISOString()
        });
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => { db.close(); resolve(); };
      } catch {
        db.close();
        resolve();
      }
    });
  }
  return true;
}

/**
 * Cihazdaki kalıcı site verisinden veri şifresini okur. Sunucuya istek atmaz.
 */
export async function kaliciVeriSifresiOku(anonId, secenekler = {}) {
  if (!anonId) return null;
  const db = secenekler.idbDevreDisi ? null : await idbAc();
  if (db) {
    const idbSonuc = await new Promise((resolve) => {
      try {
        const tx = db.transaction(KALICI_STORE_ADI, "readonly");
        const req = tx.objectStore(KALICI_STORE_ADI).get(String(anonId));
        req.onsuccess = () => { db.close(); resolve(req.result ? req.result.veriSifresi : null); };
        req.onerror = () => { db.close(); resolve(null); };
      } catch {
        db.close();
        resolve(null);
      }
    });
    if (idbSonuc) return idbSonuc;
  }
  const depolama = depolamaAl(secenekler);
  if (depolama) {
    return depolama.getItem(yerelSifreAnahtari(anonId)) || null;
  }
  return null;
}

export async function kaliciVeriSifresiSil(anonId, secenekler = {}) {
  if (!anonId) return;
  const depolama = depolamaAl(secenekler);
  if (depolama) {
    depolama.removeItem(yerelSifreAnahtari(anonId));
  }
  const db = secenekler.idbDevreDisi ? null : await idbAc();
  if (db) {
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(KALICI_STORE_ADI, "readwrite");
        tx.objectStore(KALICI_STORE_ADI).delete(String(anonId));
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => { db.close(); resolve(); };
      } catch {
        db.close();
        resolve();
      }
    });
  }
}

// ---- 2. AES-GCM 256-bit İstemci Tarafı Şifreleme ----

async function aesAnahtarYukle(veriSifresi) {
  let hamBayt = hexToBayt(veriSifresi);
  if (hamBayt.length !== 32) {
    const ozet = await globalThis.crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(String(veriSifresi || ""))
    );
    hamBayt = new Uint8Array(ozet);
  }
  return globalThis.crypto.subtle.importKey(
    "raw",
    hamBayt,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

/**
 * Evren, anon evren veya hikâyeyi kullanıcının veri şifresiyle AES-GCM olarak şifreler.
 */
export async function anonIcerikSifrele(icerik, veriSifresi) {
  if (!veriSifresi) throw new Error("Şifreleme için veri şifresi gerekli.");
  const anahtar = await aesAnahtarYukle(veriSifresi);
  const iv = new Uint8Array(12);
  globalThis.crypto.getRandomValues(iv);
  const duzBayt = new TextEncoder().encode(JSON.stringify(icerik));
  const sifreliTampon = await globalThis.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    anahtar,
    duzBayt
  );
  return {
    v: 1,
    alg: "AES-GCM",
    sifreli: true,
    iv: baytToBase64(iv),
    veri: baytToBase64(new Uint8Array(sifreliTampon))
  };
}

/**
 * AES-GCM şifreli evren/hikâye paketini çözer. Şifre yanlışsa hata fırlatır.
 */
export async function anonIcerikCoz(paket, veriSifresi) {
  if (!paket || !paket.sifreli || !paket.iv || !paket.veri) {
    throw new Error("Geçerli bir şifreli paket değil.");
  }
  if (!veriSifresi) throw new Error("Çözme için veri şifresi gerekli.");
  const anahtar = await aesAnahtarYukle(veriSifresi);
  const iv = base64ToBayt(paket.iv);
  const sifreliBayt = base64ToBayt(paket.veri);
  const duzTampon = await globalThis.crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    anahtar,
    sifreliBayt
  );
  return JSON.parse(new TextDecoder("utf-8").decode(duzTampon));
}

// ---- 3. Supabase anonim_kullanici_veri_sifre RPC İstemcisi ----

// Sunucuda saklanan veri şifresi, oturum biletinden türetilen anahtarla AES-GCM ile paketlenir.
// Eski düz metin kayıtlar okuma sırasında olduğu gibi kabul edilir.
const SIFRELI_PAKET_ONEK = "enc:v1:";

async function biletAnahtariYukle(bilet) {
  const ozet = await globalThis.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode("tentifor-veri-sifresi-v1:" + String(bilet || ""))
  );
  return globalThis.crypto.subtle.importKey(
    "raw",
    new Uint8Array(ozet),
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

/** Veri şifresini biletle şifreleyip kısa bir metin paketine çevirir (Supabase TEXT sütunu için). */
export async function veriSifresiPaketle(veriSifresi, bilet) {
  if (!veriSifresi) throw new Error("Paketlenecek veri şifresi gerekli.");
  if (!bilet) throw new Error("Veri şifresini korumak için oturum bileti gerekli.");
  const anahtar = await biletAnahtariYukle(bilet);
  const iv = new Uint8Array(12);
  globalThis.crypto.getRandomValues(iv);
  const sifreli = await globalThis.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    anahtar,
    new TextEncoder().encode(String(veriSifresi))
  );
  return `${SIFRELI_PAKET_ONEK}${baytToBase64(iv)}.${baytToBase64(new Uint8Array(sifreli))}`;
}

/** Paketlenmiş veri şifresini açar; eski düz metin kayıtları olduğu gibi döndürür. */
export async function veriSifresiCoz(paket, bilet) {
  const metin = String(paket || "");
  if (!metin.startsWith(SIFRELI_PAKET_ONEK)) return metin;
  if (!bilet) throw new Error("Veri şifresini açmak için oturum bileti gerekli.");
  const govde = metin.slice(SIFRELI_PAKET_ONEK.length);
  const ayrac = govde.indexOf(".");
  if (ayrac <= 0) throw new Error("Geçersiz şifreli veri şifresi paketi.");
  const anahtar = await biletAnahtariYukle(bilet);
  const iv = base64ToBayt(govde.slice(0, ayrac));
  const sifreliBayt = base64ToBayt(govde.slice(ayrac + 1));
  const duz = await globalThis.crypto.subtle.decrypt({ name: "AES-GCM", iv }, anahtar, sifreliBayt);
  return new TextDecoder("utf-8").decode(duz);
}

async function supabaseRpcCagir(rpcAdi, args, secenekler = {}) {
  const baseUrl = String(secenekler.supabaseUrl || SUPABASE_URL_VARSAYILAN).replace(/\/+$/, "");
  const apiKey = String(secenekler.supabaseKey || SUPABASE_PUBLISHABLE_KEY_VARSAYILAN);
  const fetchFn = fetchAl(secenekler);
  const yanit = await fetchFn(`${baseUrl}/rest/v1/rpc/${encodeURIComponent(rpcAdi)}`, {
    method: "POST",
    headers: {
      apikey: apiKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(args)
  });
  const sonuc = await yanit.json().catch(() => ({}));
  if (!yanit.ok) {
    throw new Error(sonuc.message || sonuc.hata || `Supabase RPC hatası (${yanit.status})`);
  }
  return sonuc;
}

export async function supabaseVeriSifresiKaydet(anonId, bilet, veriSifresi, secenekler = {}) {
  const biletHash = await sha256Hex(bilet);
  const korumaBileti = secenekler.korumaBileti || bilet;
  const korunan = await veriSifresiPaketle(veriSifresi, korumaBileti);
  return supabaseRpcCagir(
    "anonim_veri_sifresi_kaydet",
    {
      p_anon_id: anonId,
      p_bilet_hash: biletHash,
      p_veri_sifresi: korunan,
      p_cuzdan: secenekler.cuzdan || null,
      p_bulut_izinleri: secenekler.bulutIzinleri || null
    },
    secenekler
  );
}

export async function supabaseVeriSifresiCek(anonId, bilet, secenekler = {}) {
  const biletHash = await sha256Hex(bilet);
  const sonuc = await supabaseRpcCagir(
    "anonim_veri_sifresi_getir",
    {
      p_anon_id: anonId,
      p_bilet_hash: biletHash
    },
    secenekler
  );
  if (!sonuc || !sonuc.ok || !sonuc.veri_sifresi) return sonuc;
  return { ...sonuc, veri_sifresi: await veriSifresiCoz(sonuc.veri_sifresi, bilet) };
}

export async function supabaseCuzdanVeIzinGuncelle(anonId, bilet, guncelleme = {}, secenekler = {}) {
  const biletHash = await sha256Hex(bilet);
  const yeniBiletHash = guncelleme.yeniBilet ? await sha256Hex(guncelleme.yeniBilet) : null;
  return supabaseRpcCagir(
    "anonim_cuzdan_ve_izin_guncelle",
    {
      p_anon_id: anonId,
      p_bilet_hash: biletHash,
      p_cuzdan: guncelleme.cuzdan || null,
      p_bulut_izinleri: guncelleme.bulutIzinleri || null,
      p_yeni_bilet_hash: yeniBiletHash
    },
    secenekler
  );
}

export async function supabaseVeriSifresiSil(anonId, bilet, secenekler = {}) {
  const biletHash = await sha256Hex(bilet);
  return supabaseRpcCagir(
    "anonim_veri_sifresi_sil",
    {
      p_anon_id: anonId,
      p_bilet_hash: biletHash
    },
    secenekler
  );
}

/**
 * Anon kimlik için veri şifresini hazırlar:
 * Önce telefona (kalıcı site verisi) kaydeder; ayrıca Supabase anonim_kullanici_veri_sifre tablosuna yedekler.
 */
export async function anonVeriSifresiHazirla(secenekler = {}) {
  const durum = secenekler.anonDurum || anonDurumGetir(secenekler);
  if (!durum || durum.mod !== "bulut" || !durum.anonId || !durum.bilet) {
    throw new Error("Veri şifresi hazırlamak için aktif anon kimlik gerekli.");
  }
  let sifre = await kaliciVeriSifresiOku(durum.anonId, secenekler);
  if (!sifre) {
    sifre = veriSifresiUret();
    await kaliciVeriSifresiKaydet(durum.anonId, sifre, secenekler);
  }
  if (secenekler.supabaseYedekle !== false) {
    await supabaseVeriSifresiKaydet(durum.anonId, durum.bilet, sifre, {
      ...secenekler,
      cuzdan: anonCuzdanOku(secenekler),
      bulutIzinleri: anonBulutIzinleriOku(secenekler)
    });
  }
  return sifre;
}

/**
 * GitHub'dan şifreli evren/hikâye paketini çeker ve açar:
 * - Önce telefondaki kalıcı site verisindeki veri şifresini dener -> varsa Supabase'e HİÇ İSTEK ATILMAZ.
 * - Telefonda şifre yoksa VEYA şifre yanlışsa -> Supabase anonim_kullanici_veri_sifre'den çeker,
 *   telefona kaydeder ve paketi açar.
 */
export async function githubEvrenCekVeAc(githubUrl, secenekler = {}) {
  const fetchFn = fetchAl(secenekler);
  const durum = secenekler.anonDurum || anonDurumGetir(secenekler);
  if (!githubUrl) throw new Error("GitHub evren adresi gerekli.");

  const yanit = await fetchFn(githubUrl, { method: "GET" });
  if (!yanit.ok) {
    throw new Error(`GitHub evren paketi alınamadı (${yanit.status}).`);
  }
  const paket = await yanit.json();

  // Paket şifresiz düz JSON ise doğrudan döndür
  if (!paket || paket.sifreli !== true) {
    return { icerik: paket, sifreKaynagi: "sifresiz", supabaseIstegiAtildi: false };
  }

  if (!durum || !durum.anonId) {
    throw new Error("Şifreli evreni açmak için Anon Kimlik gerekli.");
  }

  // 1) Önce telefondaki kalıcı site verisine bak (Supabase'i yormamak için)
  const telefonSifre = await kaliciVeriSifresiOku(durum.anonId, secenekler);
  if (telefonSifre) {
    try {
      const icerik = await anonIcerikCoz(paket, telefonSifre);
      return { icerik, sifreKaynagi: "telefon", supabaseIstegiAtildi: false };
    } catch {
      // Telefondaki şifre yanlış/eski -> aşağıda Supabase yedeğine düş
    }
  }

  // 2) Telefonda şifre yoksa veya yanlışsa yalnızca o zaman Supabase'den çek
  if (!durum.bilet) {
    throw new Error("Telefonda geçerli veri şifresi yok; Supabase'den çekmek için oturum bileti gerekli.");
  }
  const sbSonuc = await supabaseVeriSifresiCek(durum.anonId, durum.bilet, secenekler);
  if (!sbSonuc || !sbSonuc.ok || !sbSonuc.veri_sifresi) {
    throw new Error("Supabase'de bu kullanıcıya ait veri şifresi bulunamadı.");
  }
  const icerik = await anonIcerikCoz(paket, sbSonuc.veri_sifresi);
  // Başarılı şifreyi telefona kalıcı site verisi olarak kaydet (bir daha Supabase'i yormasın)
  await kaliciVeriSifresiKaydet(durum.anonId, sbSonuc.veri_sifresi, secenekler);
  return { icerik, sifreKaynagi: "supabase", supabaseIstegiAtildi: true };
}

// ---- 4. Para/Ödül/Madalya Koruması + İsteğe Bağlı Bulut İzinleri ----

export function anonBulutIzinleriOku(secenekler = {}) {
  const depolama = depolamaAl(secenekler);
  if (!depolama) return { ...VARSAYILAN_BULUT_IZINLERI };
  const ham = depolama.getItem(IZIN_DEPOLAMA_ANAHTARI);
  if (!ham) return { ...VARSAYILAN_BULUT_IZINLERI };
  try {
    const parsed = JSON.parse(ham);
    return {
      taslakBarindirma: !!parsed.taslakBarindirma,
      evrenler: !!parsed.evrenler,
      hikayeler: !!parsed.hikayeler,
      tercihler: !!parsed.tercihler
    };
  } catch {
    return { ...VARSAYILAN_BULUT_IZINLERI };
  }
}

/**
 * Para, ödül ve madalyalar hariç tüm veritabanı izinlerini kullanıcının istediği an değiştirmesini sağlar.
 */
export async function anonBulutIzinleriGuncelle(yeniIzinler = {}, secenekler = {}) {
  const mevcut = anonBulutIzinleriOku(secenekler);
  const guncel = {
    taslakBarindirma: yeniIzinler.taslakBarindirma !== undefined ? !!yeniIzinler.taslakBarindirma : mevcut.taslakBarindirma,
    evrenler: yeniIzinler.evrenler !== undefined ? !!yeniIzinler.evrenler : mevcut.evrenler,
    hikayeler: yeniIzinler.hikayeler !== undefined ? !!yeniIzinler.hikayeler : mevcut.hikayeler,
    tercihler: yeniIzinler.tercihler !== undefined ? !!yeniIzinler.tercihler : mevcut.tercihler
  };
  const depolama = depolamaAl(secenekler);
  if (depolama) {
    depolama.setItem(IZIN_DEPOLAMA_ANAHTARI, JSON.stringify(guncel));
  }
  const durum = secenekler.anonDurum || anonDurumGetir(secenekler);
  if (durum && durum.mod === "bulut" && durum.anonId && durum.bilet && secenekler.sunucuyaYaz !== false) {
    await supabaseCuzdanVeIzinGuncelle(durum.anonId, durum.bilet, { bulutIzinleri: guncel }, secenekler).catch(() => {});
  }
  return guncel;
}

export function anonCuzdanOku(secenekler = {}) {
  const depolama = depolamaAl(secenekler);
  const varsayilan = { ecka: 0, oduller: [], madalyalar: [] };
  if (!depolama) return varsayilan;
  const ham = depolama.getItem(CUZDAN_DEPOLAMA_ANAHTARI);
  if (!ham) return varsayilan;
  try {
    const p = JSON.parse(ham);
    return {
      ecka: typeof p.ecka === "number" ? p.ecka : 0,
      oduller: Array.isArray(p.oduller) ? [...p.oduller] : [],
      madalyalar: Array.isArray(p.madalyalar) ? [...p.madalyalar] : []
    };
  } catch {
    return varsayilan;
  }
}

/**
 * Para (eçka), ödüller ve madalyalar anon kimlikte HER ZAMAN korunur;
 * isteğe bağlı izinler kapalı olsa bile kullanıcı parasını kaybetmez.
 */
export async function anonCuzdanKoru(cuzdanVerisi = {}, secenekler = {}) {
  const mevcut = anonCuzdanOku(secenekler);
  const guncel = {
    ecka: typeof cuzdanVerisi.ecka === "number" ? cuzdanVerisi.ecka : mevcut.ecka,
    oduller: Array.isArray(cuzdanVerisi.oduller) ? [...new Set(cuzdanVerisi.oduller)] : mevcut.oduller,
    madalyalar: Array.isArray(cuzdanVerisi.madalyalar) ? [...new Set(cuzdanVerisi.madalyalar)] : mevcut.madalyalar
  };
  const depolama = depolamaAl(secenekler);
  if (depolama) {
    depolama.setItem(CUZDAN_DEPOLAMA_ANAHTARI, JSON.stringify(guncel));
  }
  const durum = secenekler.anonDurum || anonDurumGetir(secenekler);
  if (durum && durum.mod === "bulut" && durum.anonId && durum.bilet && secenekler.sunucuyaYaz !== false) {
    await supabaseCuzdanVeIzinGuncelle(durum.anonId, durum.bilet, { cuzdan: guncel }, secenekler);
  }
  return guncel;
}

/**
 * Kullanıcı siteye taslak barındırma hakkı vermişse evren/hikâyeyi kimliğiyle şifreler;
 * hak vermemişse yalnızca yerel taslak olarak saklar.
 */
export async function anonTaslakHazirlaVeSifrele(taslak, secenekler = {}) {
  const izinler = anonBulutIzinleriOku(secenekler);
  if (!izinler.taslakBarindirma) {
    return {
      barindirmaHakkiVar: false,
      sifreliPaket: null,
      uyari: "Siteye taslak barındırma hakkı verilmedi; taslak yalnızca cihaz önbelleğinde tutuluyor."
    };
  }
  const durum = secenekler.anonDurum || anonDurumGetir(secenekler);
  if (!durum || durum.mod !== "bulut" || !durum.anonId) {
    throw new Error("Şifreli barındırma için aktif Anon Kimlik gerekli.");
  }
  const sifre = await anonVeriSifresiHazirla({ ...secenekler, anonDurum: durum });
  const sifreliPaket = await anonIcerikSifrele(taslak, sifre);
  return {
    barindirmaHakkiVar: true,
    anonId: durum.anonId,
    sifreliPaket
  };
}

// ---- 5. Harici Kütüphanesiz Standart PKZIP (.zip) Üretici ve Çıkış Öncesi Uyarı ----

const CRC32_TABLO = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32Hesapla(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC32_TABLO[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Harici kütüphanesiz standart PKZIP (STORE / CRC32) arşivi üretir.
 * @param {Array<{ ad: string, icerik: string | Uint8Array }>} dosyalar
 * @returns {Uint8Array}
 */
export function zipOlustur(dosyalar = []) {
  const encoder = new TextEncoder();
  const yerelParcalar = [];
  const merkeziParcalar = [];
  let ofset = 0;

  for (const dosya of dosyalar) {
    const adBayt = encoder.encode(String(dosya.ad || "dosya.json"));
    const veriBayt = dosya.icerik instanceof Uint8Array
      ? dosya.icerik
      : encoder.encode(typeof dosya.icerik === "string" ? dosya.icerik : JSON.stringify(dosya.icerik, null, 2));
    const crc = crc32Hesapla(veriBayt);
    const boyut = veriBayt.length;

    // Local File Header (30 bayt + ad)
    const yerelBaslik = new Uint8Array(30 + adBayt.length);
    const yv = new DataView(yerelBaslik.buffer);
    yv.setUint32(0, 0x04034b50, true); // signature
    yv.setUint16(4, 20, true);         // version needed
    yv.setUint16(6, 0x0800, true);     // UTF-8 flag
    yv.setUint16(8, 0, true);          // method: STORE
    yv.setUint16(10, 0, true);         // mod time
    yv.setUint16(12, 0, true);         // mod date
    yv.setUint32(14, crc, true);
    yv.setUint32(18, boyut, true);
    yv.setUint32(22, boyut, true);
    yv.setUint16(26, adBayt.length, true);
    yv.setUint16(28, 0, true);
    yerelBaslik.set(adBayt, 30);

    yerelParcalar.push(yerelBaslik, veriBayt);

    // Central Directory Header (46 bayt + ad)
    const merkezBaslik = new Uint8Array(46 + adBayt.length);
    const mv = new DataView(merkezBaslik.buffer);
    mv.setUint32(0, 0x02014b50, true);
    mv.setUint16(4, 20, true);
    mv.setUint16(6, 20, true);
    mv.setUint16(8, 0x0800, true);
    mv.setUint16(10, 0, true);
    mv.setUint16(12, 0, true);
    mv.setUint16(14, 0, true);
    mv.setUint32(16, crc, true);
    mv.setUint32(20, boyut, true);
    mv.setUint32(24, boyut, true);
    mv.setUint16(28, adBayt.length, true);
    mv.setUint16(30, 0, true);
    mv.setUint16(32, 0, true);
    mv.setUint16(34, 0, true);
    mv.setUint16(36, 0, true);
    mv.setUint32(38, 0, true);
    mv.setUint32(42, ofset, true);
    merkezBaslik.set(adBayt, 46);
    merkeziParcalar.push(merkezBaslik);

    ofset += yerelBaslik.length + veriBayt.length;
  }

  let merkezBoyut = 0;
  for (const p of merkeziParcalar) merkezBoyut += p.length;

  // End of Central Directory (22 bayt)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, dosyalar.length, true);
  ev.setUint16(10, dosyalar.length, true);
  ev.setUint32(12, merkezBoyut, true);
  ev.setUint32(16, ofset, true);
  ev.setUint16(20, 0, true);

  const toplam = ofset + merkezBoyut + eocd.length;
  const sonuc = new Uint8Array(toplam);
  let imlec = 0;
  for (const p of yerelParcalar) { sonuc.set(p, imlec); imlec += p.length; }
  for (const p of merkeziParcalar) { sonuc.set(p, imlec); imlec += p.length; }
  sonuc.set(eocd, imlec);
  return sonuc;
}

/**
 * Cihazdaki yerel taslakları (evrenler, hikâyeler, anon taslaklar) toplar.
 */
export function yerelTaslaklariTopla(ekTaslaklar = [], secenekler = {}) {
  const dosyalar = [];
  const depolama = depolamaAl(secenekler);

  if (depolama) {
    const bilinenAnahtarlar = [
      { anahtar: TASLAK_DEPOLAMA_ANAHTARI, dosya: "anon-taslaklar.json" },
      { anahtar: "tentiforapp_fan_eserler", dosya: "evren-ve-hikaye-taslaklari.json" },
      { anahtar: "tentiforapp_defter", dosya: "defter-notlari.json" }
    ];
    for (const k of bilinenAnahtarlar) {
      const ham = depolama.getItem(k.anahtar);
      if (ham && ham !== "[]" && ham !== "{}") {
        dosyalar.push({ ad: k.dosya, icerik: ham });
      }
    }
  }

  for (let i = 0; i < (ekTaslaklar || []).length; i += 1) {
    const item = ekTaslaklar[i];
    if (!item) continue;
    const temizAd = String(item.ad || `taslak-${i + 1}.json`).replace(/[^a-zA-Z0-9._-]/g, "_");
    dosyalar.push({
      ad: temizAd.endsWith(".json") ? temizAd : `${temizAd}.json`,
      icerik: typeof item.icerik === "string" ? item.icerik : JSON.stringify(item.icerik, null, 2)
    });
  }

  return dosyalar;
}

export function taslaklariZiple(ekTaslaklar = [], secenekler = {}) {
  const dosyalar = yerelTaslaklariTopla(ekTaslaklar, secenekler);
  const manifest = {
    uygulama: "TentiFor",
    olusturmaZamani: new Date().toISOString(),
    dosyaSayisi: dosyalar.length,
    not: "Bu yedek cihazındaki yerel taslakları içerir. Önbellek silinirse bu .zip ile geri yükleyebilirsin."
  };
  const tumDosyalar = [
    { ad: "manifest.json", icerik: JSON.stringify(manifest, null, 2) },
    ...dosyalar
  ];
  const zipBayt = zipOlustur(tumDosyalar);
  const tarih = new Date().toISOString().slice(0, 10);
  return {
    zipBayt,
    dosyaAdi: `tentifor-taslaklar-${tarih}.zip`,
    dosyaSayisi: dosyalar.length
  };
}

export function taslaklariZipIndir(ekTaslaklar = [], secenekler = {}) {
  const paket = taslaklariZiple(ekTaslaklar, secenekler);
  const blob = new Blob([paket.zipBayt], { type: "application/zip" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = paket.dosyaAdi;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return paket;
}

/**
 * Çıkış öncesi kullanıcıya "hepsini ziple telefona kaydet" uyarısı gerekip gerekmediğini kontrol eder.
 */
export function cikisOncesiZipUyarisiGerekliMi(ekTaslaklar = [], secenekler = {}) {
  const izinler = anonBulutIzinleriOku(secenekler);
  const dosyalar = yerelTaslaklariTopla(ekTaslaklar, secenekler);
  const taslakSayisi = dosyalar.length;
  if (taslakSayisi === 0) {
    return { uyar: false, taslakSayisi: 0, mesaj: "" };
  }
  const bulutAcik = !!izinler.taslakBarindirma;
  return {
    uyar: true,
    taslakSayisi,
    bulutAcik,
    mesaj: bulutAcik
      ? `Çıkmadan önce ${taslakSayisi} taslağını .zip olarak telefona yedeklemek ister misin?`
      : `Çıkmadan önce ${taslakSayisi} taslağını .zip olarak telefona kaydet! Kaydetmezsen önbellekte kalır ve önbellek silinirse tamamen gider.`
  };
}
