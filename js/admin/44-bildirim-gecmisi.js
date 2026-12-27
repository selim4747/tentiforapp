const BILDIRIM_GECMIS_ANAHTAR = "tf_bildirim_gecmisi_v1";
const BILDIRIM_GECMIS_LIMIT = 30;

function bildirimGecmisiOku() {
  try {
    const raw = JSON.parse(localStorage.getItem(BILDIRIM_GECMIS_ANAHTAR) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function bildirimYanitOzeti(yanit, httpKod) {
  const d = yanit && typeof yanit === "object" ? yanit : {};
  const uygulama = Number(d.uygulama ?? d.uygulamaGonderilen ?? 0) || 0;
  const gonderilen = Number(d.gonderilen ?? d.webPush ?? 0) || 0;
  const fcm = Number(d.fcmGonderilen ?? d.fcm ?? 0) || 0;
  const silinen = Number(d.silinen ?? d.temizlenen ?? 0) || 0;
  return {
    http: Number(httpKod) || (d.durum === "hata" ? 400 : 200),
    uygulama,
    gonderilen,
    fcm,
    silinen,
    metin: `Uygulama: ${uygulama} · Web Push: ${gonderilen} · FCM: ${fcm} · Silinen: ${silinen}`
  };
}

function bildirimGecmisinaEkle(kayit) {
  const liste = bildirimGecmisiOku();
  const ozet = bildirimYanitOzeti(kayit.yanit, kayit.http);
  const yeni = {
    zaman: new Date().toISOString(),
    baslik: String(kayit.baslik || "Bildirim").slice(0, 80),
    adres: String(kayit.adres || "/").slice(0, 120),
    durum: kayit.durum || (ozet.http >= 200 && ozet.http < 300 ? "tamam" : "hata"),
    ozet: ozet.metin,
    hata: kayit.hata ? String(kayit.hata).slice(0, 160) : ""
  };
  const guncel = [yeni, ...liste].slice(0, BILDIRIM_GECMIS_LIMIT);
  try {
    localStorage.setItem(BILDIRIM_GECMIS_ANAHTAR, JSON.stringify(guncel));
  } catch {}
  return yeni;
}

function bildirimGecmisiTemizle() {
  try { localStorage.removeItem(BILDIRIM_GECMIS_ANAHTAR); } catch {}
}

function yoneticiBildirimGecmisiHtml() {
  const liste = bildirimGecmisiOku();
  if (!liste.length) {
    return '<div class="kutu-y"><label>Bildirim geçmişi</label><p class="oyun-not">Henüz kayıtlı gönderim yok.</p></div>';
  }
  const satirlar = liste.map(function (k) {
    const saat = String(k.zaman || "").replace("T", " ").slice(0, 16);
    const detay = k.hata ? kacir(k.hata) : kacir(k.ozet || "");
    return `<li class="y-gecmis-satir ${k.durum === "hata" ? "kotu" : "iyi"}">
      <b>${kacir(k.baslik)}</b> <small>(${kacir(saat)} · ${kacir(k.adres)})</small>
      <div>${detay}</div>
    </li>`;
  }).join("");
  return `<div class="kutu-y">
    <div class="oyun-sira"><label>Bildirim geçmişi (son ${liste.length})</label>
    <button class="dugme dugme-sade y-kucuk" data-bildirim-gecmis-temizle>Temizle</button></div>
    <ul class="y-gecmis-liste">${satirlar}</ul>
  </div>`;
}

document.addEventListener("click", function (e) {
  if (e.target && e.target.closest("[data-bildirim-gecmis-temizle]")) {
    bildirimGecmisiTemizle();
    if (typeof yoneticiCiz === "function") yoneticiCiz();
  }
});

async function bildirimGecmisiSunucuyaYaz(kayit, ozet) {
  if (typeof hesapIstemci === "undefined" || !hesapIstemci) return false;
  try {
    const { error } = await hesapIstemci.from("bildirim_gecmisi").insert({
      baslik: String(kayit.baslik || "Bildirim").slice(0, 80),
      adres: String(kayit.adres || "/").slice(0, 120),
      durum: kayit.durum || (ozet.http >= 200 && ozet.http < 300 ? "tamam" : "hata"),
      uygulama: ozet.uygulama,
      gonderilen: ozet.gonderilen,
      fcm_gonderilen: ozet.fcm,
      silinen: ozet.silinen,
      hata: kayit.hata ? String(kayit.hata).slice(0, 160) : ""
    });
    return !error;
  } catch {
    return false;
  }
}

async function bildirimGecmisiSunucudanYukle(limit = 30) {
  if (typeof hesapIstemci === "undefined" || !hesapIstemci) return null;
  try {
    const { data, error } = await hesapIstemci.rpc("bildirim_gecmisi_oku", { p_limit: limit });
    if (error || !Array.isArray(data)) return null;
    const donus = data.map(function (r) {
      return {
        zaman: r.olusturma,
        baslik: r.baslik,
        adres: r.adres,
        durum: r.durum,
        ozet: `Uygulama: ${r.uygulama || 0} · Web Push: ${r.gonderilen || 0} · FCM: ${r.fcm_gonderilen || 0} · Silinen: ${r.silinen || 0}`,
        hata: r.hata || ""
      };
    });
    try {
      localStorage.setItem(BILDIRIM_GECMIS_ANAHTAR, JSON.stringify(donus.slice(0, BILDIRIM_GECMIS_LIMIT)));
    } catch {}
    return donus;
  } catch {
    return null;
  }
}
