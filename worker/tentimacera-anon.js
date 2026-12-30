// worker/tentimacera-anon.js
// Cloudflare Worker (tentimacera) ve Turso (macera_depo) için
// Sıfır İzlemeli "Anon Kimlik" sunucu işleyicisi.
//
// Kullanılan anahtarlar (macera_depo tablosu: anahtar TEXT PRIMARY KEY, deger TEXT):
// - tentifor.anon.id.<anonId>              : { anonId, kullaniciAdi, tuzHex, sifreHashHex, iterasyon, biletHashHex, olusturmaZamani, guncellemeZamani }
// - tentifor.anon.ad.<kucukHarfKullaniciAdi>: { anonId, kullaniciAdi }
// - tentifor.anon.bilet.<biletHashHex>     : { anonId }
//
// Gizlilik: IP kaydı, e-posta, telefon, parmak izi veya düz metin şifre ASLA saklanmaz.

const PBKDF2_ITERASYON = 100_000;
const TUZ_BAYT = 16;
const HASH_BIT = 256;
const BILET_BAYT = 32;
const KULLANICI_ADI_DESEN = /^[a-zA-Z0-9_]{3,24}$/;
const MIN_SIFRE = 6;
const MAX_SIFRE = 128;

export const ANON_ISLEMLER = new Set([
  "anon_kayit",
  "anon_giris",
  "anon_ad_degistir",
  "anon_sifre_degistir",
  "anon_sil",
  "anon_cuzdan_kaydet",
  "anon_cuzdan_getir",
  "anon_izin_guncelle",
  "anon_sifreli_taslak_kaydet",
  "anon_sifreli_taslak_getir"
]);

export function anonIslemMi(islem) {
  return ANON_ISLEMLER.has(String(islem || ""));
}

function anahtarId(anonId) {
  return `tentifor.anon.id.${anonId}`;
}

function anahtarAd(kullaniciAdi) {
  return `tentifor.anon.ad.${String(kullaniciAdi || "").trim().toLowerCase()}`;
}

function anahtarBilet(biletHashHex) {
  return `tentifor.anon.bilet.${biletHashHex}`;
}

function anahtarCuzdan(anonId) {
  return `tentifor.anon.cuzdan.${anonId}`;
}

function anahtarTaslak(anonId, taslakId) {
  return `tentifor.anon.taslak.${anonId}.${taslakId}`;
}

function baytToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBayt(hex) {
  const temiz = String(hex || "");
  if (temiz.length % 2 !== 0) return new Uint8Array(0);
  const sonuc = new Uint8Array(temiz.length / 2);
  for (let i = 0; i < sonuc.length; i += 1) {
    sonuc[i] = parseInt(temiz.slice(i * 2, i * 2 + 2), 16);
  }
  return sonuc;
}

function sabitZamanliEsitMi(a, b) {
  const s1 = String(a || "");
  const s2 = String(b || "");
  if (s1.length !== s2.length) return false;
  let fark = 0;
  for (let i = 0; i < s1.length; i += 1) {
    fark |= s1.charCodeAt(i) ^ s2.charCodeAt(i);
  }
  return fark === 0;
}

function rastgeleHex(baytUzunluk) {
  const tampon = new Uint8Array(baytUzunluk);
  globalThis.crypto.getRandomValues(tampon);
  return baytToHex(tampon);
}

async function sha256Hex(metin) {
  const veri = new TextEncoder().encode(String(metin || ""));
  const ozet = await globalThis.crypto.subtle.digest("SHA-256", veri);
  return baytToHex(new Uint8Array(ozet));
}

export async function pbkdf2OzetUret(sifre, tuzHex = null, iterasyon = PBKDF2_ITERASYON) {
  const kullanilanTuzHex = tuzHex || rastgeleHex(TUZ_BAYT);
  const tuzBayt = hexToBayt(kullanilanTuzHex);
  const anahtarMalzeme = await globalThis.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(String(sifre)),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const bitler = await globalThis.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: tuzBayt,
      iterations: iterasyon,
      hash: "SHA-256"
    },
    anahtarMalzeme,
    HASH_BIT
  );
  return {
    tuzHex: kullanilanTuzHex,
    sifreHashHex: baytToHex(new Uint8Array(bitler)),
    iterasyon
  };
}

async function sifreDogrula(sifre, kayit) {
  if (!kayit || !kayit.tuzHex || !kayit.sifreHashHex) return false;
  const iter = Number(kayit.iterasyon) || PBKDF2_ITERASYON;
  const hesaplanan = await pbkdf2OzetUret(sifre, kayit.tuzHex, iter);
  return sabitZamanliEsitMi(hesaplanan.sifreHashHex, kayit.sifreHashHex);
}

async function yeniBiletUret() {
  const bilet = `anonb_${rastgeleHex(BILET_BAYT)}`;
  const biletHashHex = await sha256Hex(bilet);
  return { bilet, biletHashHex };
}

function kullaniciAdiKontrol(hamAd) {
  const temiz = String(hamAd || "").trim();
  if (!KULLANICI_ADI_DESEN.test(temiz)) {
    return {
      hata: "Kullanıcı adı 3-24 karakter olmalı; yalnızca harf, rakam ve alt çizgi (_) içerebilir.",
      durum: 400
    };
  }
  return { temiz };
}

function sifreKontrol(sifre, etiket = "Şifre") {
  const metin = String(sifre ?? "");
  if (metin.length < MIN_SIFRE || metin.length > MAX_SIFRE) {
    return {
      hata: `${etiket} en az ${MIN_SIFRE}, en fazla ${MAX_SIFRE} karakter olmalıdır.`,
      durum: 400
    };
  }
  return { metin };
}

async function bilettenKayitBul(bilet, kvDepo) {
  if (!bilet || typeof bilet !== "string") return null;
  const biletHashHex = await sha256Hex(bilet);
  const biletKaydi = await kvDepo.oku(anahtarBilet(biletHashHex));
  if (!biletKaydi || !biletKaydi.anonId) return null;
  const kayit = await kvDepo.oku(anahtarId(biletKaydi.anonId));
  if (!kayit || !sabitZamanliEsitMi(kayit.biletHashHex, biletHashHex)) return null;
  return { kayit, biletHashHex };
}

/**
 * 5 Anon Kimlik işlemini yürütür (Turso veya test bellek deposu üzerinden).
 * @param {string} islem
 * @param {object} payload
 * @param {string|null} bilet
 * @param {{ oku: Function, yaz: Function, sil: Function }} kvDepo
 * @returns {Promise<{ ok: boolean, durum: number, veri?: object, hata?: string }>}
 */
export async function anonIslemIsle(islem, payload = {}, bilet = null, kvDepo) {
  if (!kvDepo || typeof kvDepo.oku !== "function" || typeof kvDepo.yaz !== "function" || typeof kvDepo.sil !== "function") {
    return { ok: false, durum: 500, hata: "Anon kimlik deposu yapılandırılmamış." };
  }
  const simdi = new Date().toISOString();

  if (islem === "anon_kayit") {
    const adKontrol = kullaniciAdiKontrol(payload.kullaniciAdi);
    if (adKontrol.hata) return { ok: false, durum: adKontrol.durum, hata: adKontrol.hata };
    const sfKontrol = sifreKontrol(payload.sifre);
    if (sfKontrol.hata) return { ok: false, durum: sfKontrol.durum, hata: sfKontrol.hata };

    const adAnahtar = anahtarAd(adKontrol.temiz);
    const mevcutAd = await kvDepo.oku(adAnahtar);
    if (mevcutAd) {
      return { ok: false, durum: 409, hata: "Bu kullanıcı adı zaten alınmış." };
    }

    const anonId = `anon_${globalThis.crypto.randomUUID()}`;
    const ozet = await pbkdf2OzetUret(sfKontrol.metin);
    const { bilet: yeniBilet, biletHashHex } = await yeniBiletUret();

    const kimlikKaydi = {
      anonId,
      kullaniciAdi: adKontrol.temiz,
      tuzHex: ozet.tuzHex,
      sifreHashHex: ozet.sifreHashHex,
      iterasyon: ozet.iterasyon,
      biletHashHex,
      olusturmaZamani: simdi,
      guncellemeZamani: simdi
    };

    await kvDepo.yaz(anahtarId(anonId), kimlikKaydi);
    await kvDepo.yaz(adAnahtar, { anonId, kullaniciAdi: adKontrol.temiz });
    await kvDepo.yaz(anahtarBilet(biletHashHex), { anonId });

    return {
      ok: true,
      durum: 201,
      veri: { anonId, kullaniciAdi: adKontrol.temiz, bilet: yeniBilet }
    };
  }

  if (islem === "anon_giris") {
    const adKontrol = kullaniciAdiKontrol(payload.kullaniciAdi);
    if (adKontrol.hata) return { ok: false, durum: 401, hata: "Kullanıcı adı veya şifre hatalı." };
    const sfKontrol = sifreKontrol(payload.sifre);
    if (sfKontrol.hata) return { ok: false, durum: 401, hata: "Kullanıcı adı veya şifre hatalı." };

    const adKayit = await kvDepo.oku(anahtarAd(adKontrol.temiz));
    if (!adKayit || !adKayit.anonId) {
      return { ok: false, durum: 401, hata: "Kullanıcı adı veya şifre hatalı." };
    }
    const kimlik = await kvDepo.oku(anahtarId(adKayit.anonId));
    if (!kimlik || !(await sifreDogrula(sfKontrol.metin, kimlik))) {
      return { ok: false, durum: 401, hata: "Kullanıcı adı veya şifre hatalı." };
    }

    const eskiBiletHash = kimlik.biletHashHex;
    const { bilet: yeniBilet, biletHashHex } = await yeniBiletUret();
    kimlik.biletHashHex = biletHashHex;
    kimlik.guncellemeZamani = simdi;

    await kvDepo.yaz(anahtarId(kimlik.anonId), kimlik);
    await kvDepo.yaz(anahtarBilet(biletHashHex), { anonId: kimlik.anonId });
    if (eskiBiletHash && eskiBiletHash !== biletHashHex) {
      await kvDepo.sil(anahtarBilet(eskiBiletHash));
    }

    return {
      ok: true,
      durum: 200,
      veri: { anonId: kimlik.anonId, kullaniciAdi: kimlik.kullaniciAdi, bilet: yeniBilet }
    };
  }

  if (islem === "anon_ad_degistir") {
    const bulunan = await bilettenKayitBul(bilet, kvDepo);
    if (!bulunan) return { ok: false, durum: 401, hata: "Oturum geçersiz veya süresi dolmuş." };
    const { kayit } = bulunan;

    if (!(await sifreDogrula(String(payload.mevcutSifre ?? ""), kayit))) {
      return { ok: false, durum: 403, hata: "Mevcut şifre doğrulanamadı." };
    }
    const yeniAdKontrol = kullaniciAdiKontrol(payload.yeniKullaniciAdi);
    if (yeniAdKontrol.hata) return { ok: false, durum: yeniAdKontrol.durum, hata: yeniAdKontrol.hata };

    const eskiAdAnahtar = anahtarAd(kayit.kullaniciAdi);
    const yeniAdAnahtar = anahtarAd(yeniAdKontrol.temiz);

    if (eskiAdAnahtar !== yeniAdAnahtar) {
      const cakisan = await kvDepo.oku(yeniAdAnahtar);
      if (cakisan && cakisan.anonId !== kayit.anonId) {
        return { ok: false, durum: 409, hata: "Bu kullanıcı adı zaten kullanılıyor." };
      }
      await kvDepo.yaz(yeniAdAnahtar, { anonId: kayit.anonId, kullaniciAdi: yeniAdKontrol.temiz });
      await kvDepo.sil(eskiAdAnahtar);
    } else {
      await kvDepo.yaz(yeniAdAnahtar, { anonId: kayit.anonId, kullaniciAdi: yeniAdKontrol.temiz });
    }

    kayit.kullaniciAdi = yeniAdKontrol.temiz;
    kayit.guncellemeZamani = simdi;
    await kvDepo.yaz(anahtarId(kayit.anonId), kayit);

    return {
      ok: true,
      durum: 200,
      veri: { anonId: kayit.anonId, kullaniciAdi: kayit.kullaniciAdi, bilet }
    };
  }

  if (islem === "anon_sifre_degistir") {
    const bulunan = await bilettenKayitBul(bilet, kvDepo);
    if (!bulunan) return { ok: false, durum: 401, hata: "Oturum geçersiz veya süresi dolmuş." };
    const { kayit, biletHashHex: eskiBiletHash } = bulunan;

    if (!(await sifreDogrula(String(payload.mevcutSifre ?? ""), kayit))) {
      return { ok: false, durum: 403, hata: "Mevcut şifre doğrulanamadı." };
    }
    const yeniSfKontrol = sifreKontrol(payload.yeniSifre, "Yeni şifre");
    if (yeniSfKontrol.hata) return { ok: false, durum: yeniSfKontrol.durum, hata: yeniSfKontrol.hata };

    const yeniOzet = await pbkdf2OzetUret(yeniSfKontrol.metin);
    const { bilet: yeniBilet, biletHashHex: yeniBiletHash } = await yeniBiletUret();

    kayit.tuzHex = yeniOzet.tuzHex;
    kayit.sifreHashHex = yeniOzet.sifreHashHex;
    kayit.iterasyon = yeniOzet.iterasyon;
    kayit.biletHashHex = yeniBiletHash;
    kayit.guncellemeZamani = simdi;

    await kvDepo.yaz(anahtarId(kayit.anonId), kayit);
    await kvDepo.yaz(anahtarBilet(yeniBiletHash), { anonId: kayit.anonId });
    // Eski oturum bileti anında geçersiz kılınır
    await kvDepo.sil(anahtarBilet(eskiBiletHash));

    return {
      ok: true,
      durum: 200,
      veri: { anonId: kayit.anonId, kullaniciAdi: kayit.kullaniciAdi, bilet: yeniBilet }
    };
  }

  if (islem === "anon_sil") {
    const bulunan = await bilettenKayitBul(bilet, kvDepo);
    if (!bulunan) return { ok: false, durum: 401, hata: "Oturum geçersiz veya süresi dolmuş." };
    const { kayit, biletHashHex } = bulunan;

    if (!(await sifreDogrula(String(payload.mevcutSifre ?? ""), kayit))) {
      return { ok: false, durum: 403, hata: "Mevcut şifre doğrulanamadı." };
    }

    await kvDepo.sil(anahtarAd(kayit.kullaniciAdi));
    await kvDepo.sil(anahtarBilet(biletHashHex));
    await kvDepo.sil(anahtarCuzdan(kayit.anonId));
    for (const tid of Array.isArray(kayit.taslakIdleri) ? kayit.taslakIdleri : []) {
      await kvDepo.sil(anahtarTaslak(kayit.anonId, tid));
    }
    await kvDepo.sil(anahtarId(kayit.anonId));

    return {
      ok: true,
      durum: 200,
      veri: { silindi: true }
    };
  }

  // Para, ödüller ve madalyalar anon kimlikte HER ZAMAN korunur (izin kapalı olsa da).
  if (islem === "anon_cuzdan_kaydet") {
    const bulunan = await bilettenKayitBul(bilet, kvDepo);
    if (!bulunan) return { ok: false, durum: 401, hata: "Oturum geçersiz veya süresi dolmuş." };
    const { kayit } = bulunan;
    const mevcut = (await kvDepo.oku(anahtarCuzdan(kayit.anonId))) || { ecka: 0, oduller: [], madalyalar: [] };
    const yeniCuzdan = {
      ecka: typeof payload.ecka === "number" ? payload.ecka : mevcut.ecka,
      oduller: Array.isArray(payload.oduller) ? [...new Set(payload.oduller)] : mevcut.oduller,
      madalyalar: Array.isArray(payload.madalyalar) ? [...new Set(payload.madalyalar)] : mevcut.madalyalar,
      guncellemeZamani: simdi
    };
    await kvDepo.yaz(anahtarCuzdan(kayit.anonId), yeniCuzdan);
    return { ok: true, durum: 200, veri: { anonId: kayit.anonId, cuzdan: yeniCuzdan } };
  }

  if (islem === "anon_cuzdan_getir") {
    const bulunan = await bilettenKayitBul(bilet, kvDepo);
    if (!bulunan) return { ok: false, durum: 401, hata: "Oturum geçersiz veya süresi dolmuş." };
    const { kayit } = bulunan;
    const cuzdan = (await kvDepo.oku(anahtarCuzdan(kayit.anonId))) || { ecka: 0, oduller: [], madalyalar: [] };
    return { ok: true, durum: 200, veri: { anonId: kayit.anonId, cuzdan } };
  }

  // Para/ödül/madalya hariç isteğe bağlı veritabanı izinleri kullanıcı tarafından anlık değiştirilebilir.
  if (islem === "anon_izin_guncelle") {
    const bulunan = await bilettenKayitBul(bilet, kvDepo);
    if (!bulunan) return { ok: false, durum: 401, hata: "Oturum geçersiz veya süresi dolmuş." };
    const { kayit } = bulunan;
    const mevcutIzin = kayit.bulutIzinleri || { taslakBarindirma: false, evrenler: false, hikayeler: false, tercihler: false };
    kayit.bulutIzinleri = {
      taslakBarindirma: payload.taslakBarindirma !== undefined ? !!payload.taslakBarindirma : !!mevcutIzin.taslakBarindirma,
      evrenler: payload.evrenler !== undefined ? !!payload.evrenler : !!mevcutIzin.evrenler,
      hikayeler: payload.hikayeler !== undefined ? !!payload.hikayeler : !!mevcutIzin.hikayeler,
      tercihler: payload.tercihler !== undefined ? !!payload.tercihler : !!mevcutIzin.tercihler
    };
    kayit.guncellemeZamani = simdi;
    await kvDepo.yaz(anahtarId(kayit.anonId), kayit);
    return { ok: true, durum: 200, veri: { anonId: kayit.anonId, bulutIzinleri: kayit.bulutIzinleri } };
  }

  // Şifreli evren/hikâye taslağı yalnızca kullanıcı "taslakBarindirma" hakkı verdiyse kabul edilir.
  if (islem === "anon_sifreli_taslak_kaydet") {
    const bulunan = await bilettenKayitBul(bilet, kvDepo);
    if (!bulunan) return { ok: false, durum: 401, hata: "Oturum geçersiz veya süresi dolmuş." };
    const { kayit } = bulunan;
    if (!kayit.bulutIzinleri || !kayit.bulutIzinleri.taslakBarindirma) {
      return { ok: false, durum: 403, hata: "Siteye taslak barındırma izni verilmemiş." };
    }
    const taslakId = String(payload.taslakId || "").trim();
    if (!/^[a-zA-Z0-9_-]{2,64}$/.test(taslakId)) {
      return { ok: false, durum: 400, hata: "Geçersiz taslak kimliği." };
    }
    const paket = payload.sifreliPaket;
    if (!paket || paket.sifreli !== true || paket.alg !== "AES-GCM" || !paket.iv || !paket.veri) {
      return { ok: false, durum: 400, hata: "Taslaklar yalnızca istemci tarafında AES-GCM ile şifrelenmiş olarak barındırılır." };
    }
    await kvDepo.yaz(anahtarTaslak(kayit.anonId, taslakId), {
      taslakId,
      anonId: kayit.anonId,
      tur: String(payload.tur || "evren"),
      sifreliPaket: paket,
      guncellemeZamani: simdi
    });
    const liste = new Set(Array.isArray(kayit.taslakIdleri) ? kayit.taslakIdleri : []);
    liste.add(taslakId);
    kayit.taslakIdleri = [...liste];
    kayit.guncellemeZamani = simdi;
    await kvDepo.yaz(anahtarId(kayit.anonId), kayit);
    return { ok: true, durum: 200, veri: { anonId: kayit.anonId, taslakId, kaydedildi: true } };
  }

  if (islem === "anon_sifreli_taslak_getir") {
    const bulunan = await bilettenKayitBul(bilet, kvDepo);
    if (!bulunan) return { ok: false, durum: 401, hata: "Oturum geçersiz veya süresi dolmuş." };
    const { kayit } = bulunan;
    const taslakId = String(payload.taslakId || "").trim();
    if (!/^[a-zA-Z0-9_-]{2,64}$/.test(taslakId)) {
      return { ok: false, durum: 400, hata: "Geçersiz taslak kimliği." };
    }
    const taslak = await kvDepo.oku(anahtarTaslak(kayit.anonId, taslakId));
    if (!taslak) return { ok: false, durum: 404, hata: "Şifreli taslak bulunamadı." };
    return { ok: true, durum: 200, veri: taslak };
  }

  return { ok: false, durum: 400, hata: `Desteklenmeyen anon işlem: ${islem}` };
}

/**
 * Turso HTTP v2/pipeline üzerinden macera_depo tablosuna erişen adaptör.
 * Gerekli Worker ortam değişkenleri: TURSO_URL ve TURSO_AUTH_TOKEN (veya TURSO_WRITE_TOKEN).
 */
export function tursoMaceraDepoOlustur(env) {
  const baseUrl = String(env.TURSO_URL || "").replace(/\/+$/, "");
  const token = String(env.TURSO_AUTH_TOKEN || env.TURSO_WRITE_TOKEN || "");
  if (!baseUrl || !token) {
    throw new Error("TURSO_URL ve TURSO_AUTH_TOKEN (veya TURSO_WRITE_TOKEN) ortam değişkenleri gerekli.");
  }

  async function sqlCalistir(sql, args = []) {
    const yanit = await fetch(`${baseUrl}/v2/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        requests: [
          {
            type: "execute",
            stmt: {
              sql,
              args: args.map((v) => ({ type: "text", value: String(v) }))
            }
          },
          { type: "close" }
        ]
      })
    });
    if (!yanit.ok) {
      throw new Error(`Turso HTTP hatası: ${yanit.status}`);
    }
    return yanit.json();
  }

  return {
    async oku(anahtar) {
      const veri = await sqlCalistir("SELECT deger FROM macera_depo WHERE anahtar = ?", [anahtar]);
      const satirlar = veri?.results?.[0]?.response?.result?.rows;
      if (!Array.isArray(satirlar) || satirlar.length === 0) return null;
      const hucre = satirlar[0]?.[0];
      const ham = hucre && typeof hucre === "object" && "value" in hucre ? hucre.value : hucre;
      if (ham === null || ham === undefined) return null;
      try { return JSON.parse(ham); } catch { return ham; }
    },
    async yaz(anahtar, deger) {
      await sqlCalistir(
        "INSERT INTO macera_depo (anahtar, deger) VALUES (?, ?) ON CONFLICT(anahtar) DO UPDATE SET deger = excluded.deger",
        [anahtar, JSON.stringify(deger)]
      );
    },
    async sil(anahtar) {
      await sqlCalistir("DELETE FROM macera_depo WHERE anahtar = ?", [anahtar]);
    }
  };
}

/**
 * Birim ve entegrasyon testleri için saf bellek içi macera_depo adaptörü.
 */
export function bellekMaceraDepoOlustur() {
  const tablo = new Map();
  return {
    tablo,
    async oku(anahtar) {
      return tablo.has(anahtar) ? JSON.parse(tablo.get(anahtar)) : null;
    },
    async yaz(anahtar, deger) {
      tablo.set(anahtar, JSON.stringify(deger));
    },
    async sil(anahtar) {
      tablo.delete(anahtar);
    }
  };
}

function jsonYanit(veri, durum = 200, ekBasliklar = {}) {
  return new Response(JSON.stringify(veri), {
    status: durum,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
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

/**
 * tentimacera Worker'ının mevcut POST /api/macera işleyicisinden çağrılabilir.
 */
export async function handleAnonRequest(request, env, oncedenOkunanGovde = null) {
  const origin = request.headers.get("Origin") || "";
  const cors = corsBasliklari(origin);
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors });
  }
  if (request.method !== "POST") {
    return jsonYanit({ hata: "Yalnızca POST desteklenir." }, 405, cors);
  }
  let govde = oncedenOkunanGovde;
  if (!govde) {
    try { govde = await request.json(); }
    catch { return jsonYanit({ hata: "Geçersiz JSON gövdesi." }, 400, cors); }
  }
  const { islem, payload = {}, bilet = null } = govde || {};
  if (!anonIslemMi(islem)) {
    return null;
  }
  const kvDepo = tursoMaceraDepoOlustur(env);
  const sonuc = await anonIslemIsle(islem, payload, bilet, kvDepo);
  if (!sonuc.ok) {
    return jsonYanit({ hata: sonuc.hata }, sonuc.durum, cors);
  }
  return jsonYanit({ veri: sonuc.veri }, sonuc.durum, cors);
}

export default {
  async fetch(request, env) {
    const yanit = await handleAnonRequest(request, env);
    if (yanit) return yanit;
    return jsonYanit({ hata: "İşlem bulunamadı." }, 404);
  }
};
