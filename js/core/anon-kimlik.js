// js/core/anon-kimlik.js
// Sıfır izlemeli, opt-in "Anon Kimlik" istemci modülü.
// Harici kütüphane kullanmaz; kullanıcı açıkça işlem başlatmadıkça sunucuya tek bir istek dahi atmaz.

export const ANON_DEPOLAMA_ANAHTARI = "tentifor_anon_kimlik";
const KULLANICI_ADI_DESEN = /^[a-zA-Z0-9_]{3,24}$/;
const MIN_SIFRE_UZUNLUK = 6;
const MAX_SIFRE_UZUNLUK = 128;

export class AnonKimlikHata extends Error {
  constructor(mesaj, kod = "ANON_HATA") {
    super(mesaj);
    this.name = "AnonKimlikHata";
    this.kod = kod;
  }
}

function varsayilanWorkerUrl() {
  if (typeof globalThis.TentiforOrtam !== "undefined" && globalThis.TentiforOrtam.platform() === "masaustu") {
    return "https://tentifor.com/api/macera";
  }
  if (globalThis.location && globalThis.location.origin && globalThis.location.origin !== "null") {
    return `${globalThis.location.origin}/api/macera`;
  }
  return "https://tentifor.com/api/macera";
}

function depolamaAl(secenekler = {}) {
  if (secenekler.depolama) return secenekler.depolama;
  if (typeof globalThis.localStorage !== "undefined") return globalThis.localStorage;
  return null;
}

function fetchAl(secenekler = {}) {
  if (typeof secenekler.fetchFn === "function") return secenekler.fetchFn;
  if (typeof globalThis.fetch === "function") return globalThis.fetch.bind(globalThis);
  throw new AnonKimlikHata("Bu ortamda ağ istemcisi (fetch) bulunamadı.", "FETCH_YOK");
}

function kullaniciAdiTemizle(ad) {
  return String(ad || "").trim();
}

export function kullaniciAdiGecerliMi(ad) {
  return KULLANICI_ADI_DESEN.test(kullaniciAdiTemizle(ad));
}

function kullaniciAdiDogrula(ad) {
  const temiz = kullaniciAdiTemizle(ad);
  if (!KULLANICI_ADI_DESEN.test(temiz)) {
    throw new AnonKimlikHata(
      "Kullanıcı adı 3-24 karakter olmalı; yalnızca harf, rakam ve alt çizgi (_) içerebilir.",
      "GECERSIZ_KULLANICI_ADI"
    );
  }
  return temiz;
}

function sifreDogrula(sifre, etiket = "Şifre") {
  const metin = String(sifre ?? "");
  if (metin.length < MIN_SIFRE_UZUNLUK || metin.length > MAX_SIFRE_UZUNLUK) {
    throw new AnonKimlikHata(
      `${etiket} en az ${MIN_SIFRE_UZUNLUK}, en fazla ${MAX_SIFRE_UZUNLUK} karakter olmalıdır.`,
      "GECERSIZ_SIFRE"
    );
  }
  return metin;
}

function yerelDurumOlustur() {
  return {
    anonId: null,
    kullaniciAdi: null,
    bilet: null,
    mod: "yerel"
  };
}

function oturumKaydet(kayit, secenekler = {}) {
  const depolama = depolamaAl(secenekler);
  const durum = {
    anonId: String(kayit.anonId),
    kullaniciAdi: String(kayit.kullaniciAdi),
    bilet: String(kayit.bilet),
    mod: "bulut",
    guncellemeZamani: new Date().toISOString()
  };
  if (depolama) {
    depolama.setItem(ANON_DEPOLAMA_ANAHTARI, JSON.stringify(durum));
  }
  return durum;
}

async function workerIstekAt(islem, payload, bilet = null, secenekler = {}) {
  const url = secenekler.workerUrl || varsayilanWorkerUrl();
  const fetchFn = fetchAl(secenekler);
  const govde = { islem, payload };
  if (bilet) govde.bilet = bilet;

  let yanit;
  try {
    yanit = await fetchFn(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(govde)
    });
  } catch (hata) {
    throw new AnonKimlikHata(`Sunucuya ulaşılamadı: ${hata.message || "ağ hatası"}`, "AG_HATASI");
  }

  const sonuc = await yanit.json().catch(() => ({}));
  if (!yanit.ok) {
    throw new AnonKimlikHata(
      sonuc.hata || `İstek başarısız oldu (${yanit.status}).`,
      sonuc.kod || `HTTP_${yanit.status}`
    );
  }
  if (sonuc && Object.prototype.hasOwnProperty.call(sonuc, "veri")) {
    return sonuc.veri;
  }
  return sonuc;
}

/**
 * Cihazdaki mevcut oturumu okur. Sunucuya ASLA istek atmaz.
 */
export function anonDurumGetir(secenekler = {}) {
  const depolama = depolamaAl(secenekler);
  if (!depolama) return yerelDurumOlustur();
  const ham = depolama.getItem(ANON_DEPOLAMA_ANAHTARI);
  if (!ham) return yerelDurumOlustur();
  try {
    const veri = JSON.parse(ham);
    if (!veri || !veri.anonId || !veri.kullaniciAdi || !veri.bilet) {
      return yerelDurumOlustur();
    }
    return {
      anonId: String(veri.anonId),
      kullaniciAdi: String(veri.kullaniciAdi),
      bilet: String(veri.bilet),
      mod: "bulut",
      guncellemeZamani: veri.guncellemeZamani || null
    };
  } catch {
    return yerelDurumOlustur();
  }
}

/**
 * Yeni anonim kimlik oluşturur (yalnızca kullanıcı adı + şifre; e-posta yok).
 */
export async function anonKayitOl(kullaniciAdi, sifre, secenekler = {}) {
  const temizAd = kullaniciAdiDogrula(kullaniciAdi);
  const gecerliSifre = sifreDogrula(sifre);
  const veri = await workerIstekAt(
    "anon_kayit",
    { kullaniciAdi: temizAd, sifre: gecerliSifre },
    null,
    secenekler
  );
  if (!veri || !veri.anonId || !veri.bilet) {
    throw new AnonKimlikHata("Sunucu geçerli bir anonim kimlik döndürmedi.", "GECERSIZ_YANIT");
  }
  return oturumKaydet(
    {
      anonId: veri.anonId,
      kullaniciAdi: veri.kullaniciAdi || temizAd,
      bilet: veri.bilet
    },
    secenekler
  );
}

/**
 * Mevcut anonim kimlikle giriş yapar ve oturum biletini cihaza kaydeder.
 */
export async function anonGirisYap(kullaniciAdi, sifre, secenekler = {}) {
  const temizAd = kullaniciAdiDogrula(kullaniciAdi);
  const gecerliSifre = sifreDogrula(sifre);
  const veri = await workerIstekAt(
    "anon_giris",
    { kullaniciAdi: temizAd, sifre: gecerliSifre },
    null,
    secenekler
  );
  if (!veri || !veri.anonId || !veri.bilet) {
    throw new AnonKimlikHata("Giriş yanıtı geçersiz.", "GECERSIZ_YANIT");
  }
  return oturumKaydet(
    {
      anonId: veri.anonId,
      kullaniciAdi: veri.kullaniciAdi || temizAd,
      bilet: veri.bilet
    },
    secenekler
  );
}

/**
 * Mevcut şifre doğrulamasıyla kullanıcı adını değiştirir (anonId sabit kalır).
 */
export async function anonKullaniciAdiDegistir(yeniKullaniciAdi, mevcutSifre, secenekler = {}) {
  const mevcut = anonDurumGetir(secenekler);
  if (mevcut.mod !== "bulut" || !mevcut.bilet) {
    throw new AnonKimlikHata("Kullanıcı adı değiştirmek için önce giriş yapmalısın.", "OTURUM_YOK");
  }
  const temizYeniAd = kullaniciAdiDogrula(yeniKullaniciAdi);
  const dogruSifre = sifreDogrula(mevcutSifre, "Mevcut şifre");
  const veri = await workerIstekAt(
    "anon_ad_degistir",
    { yeniKullaniciAdi: temizYeniAd, mevcutSifre: dogruSifre },
    mevcut.bilet,
    secenekler
  );
  return oturumKaydet(
    {
      anonId: (veri && veri.anonId) || mevcut.anonId,
      kullaniciAdi: (veri && veri.kullaniciAdi) || temizYeniAd,
      bilet: (veri && veri.bilet) || mevcut.bilet
    },
    secenekler
  );
}

/**
 * Mevcut şifre doğrulamasıyla şifreyi günceller ve yeni oturum biletini kaydeder.
 */
export async function anonSifreDegistir(mevcutSifre, yeniSifre, secenekler = {}) {
  const mevcut = anonDurumGetir(secenekler);
  if (mevcut.mod !== "bulut" || !mevcut.bilet) {
    throw new AnonKimlikHata("Şifre değiştirmek için önce giriş yapmalısın.", "OTURUM_YOK");
  }
  const dogruMevcut = sifreDogrula(mevcutSifre, "Mevcut şifre");
  const dogruYeni = sifreDogrula(yeniSifre, "Yeni şifre");
  if (dogruMevcut === dogruYeni) {
    throw new AnonKimlikHata("Yeni şifre mevcut şifreyle aynı olamaz.", "AYNI_SIFRE");
  }
  const veri = await workerIstekAt(
    "anon_sifre_degistir",
    { mevcutSifre: dogruMevcut, yeniSifre: dogruYeni },
    mevcut.bilet,
    secenekler
  );
  if (!veri || !veri.bilet) {
    throw new AnonKimlikHata("Sunucu yeni oturum bileti döndürmedi.", "GECERSIZ_YANIT");
  }
  return oturumKaydet(
    {
      anonId: veri.anonId || mevcut.anonId,
      kullaniciAdi: veri.kullaniciAdi || mevcut.kullaniciAdi,
      bilet: veri.bilet
    },
    secenekler
  );
}

/**
 * Cihazdaki oturum biletini siler. Sunucuya gereksiz istek atmaz.
 */
export function anonCikisYap(secenekler = {}) {
  const depolama = depolamaAl(secenekler);
  if (depolama) {
    depolama.removeItem(ANON_DEPOLAMA_ANAHTARI);
  }
  return yerelDurumOlustur();
}

/**
 * Kullanıcının açık isteğiyle sunucudaki anonim kimlik kaydını kalıcı olarak siler ve yerel veriyi temizler.
 */
export async function anonVeriSil(mevcutSifre, secenekler = {}) {
  const mevcut = anonDurumGetir(secenekler);
  if (mevcut.mod !== "bulut" || !mevcut.bilet) {
    throw new AnonKimlikHata("Silinecek aktif bir bulut kimliği bulunamadı.", "OTURUM_YOK");
  }
  const dogruSifre = sifreDogrula(mevcutSifre, "Mevcut şifre");
  await workerIstekAt(
    "anon_sil",
    { mevcutSifre: dogruSifre },
    mevcut.bilet,
    secenekler
  );
  anonCikisYap(secenekler);
  return { silindi: true, durum: yerelDurumOlustur() };
}
