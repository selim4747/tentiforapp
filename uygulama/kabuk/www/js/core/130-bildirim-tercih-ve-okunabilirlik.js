(function () {
  "use strict";

  const DAVET_ANAHTAR = "tf_bildirim_davet_v1";
  const TERCIH_ANAHTAR = "tf_bildirim_tercih_v1";
  const OKUMA_ANAHTAR = "tf_okunabilirlik_v1";
  const SW_AYAR_ADRES = "/__tf-ayar";
  const DAVET_BEKLEME_GUN = 14;

  const VARSAYILAN_TERCIH = {
    sessizAcik: true,
    bas: 22,
    bit: 8,
    kategoriler: { bolum: true, kelime: true, duyuru: true }
  };

  const VARSAYILAN_OKUMA = {
    boyut: 100,
    aralik: 1.7,
    mod: "normal" // normal | sepya | kontrast
  };

  let davetGosterildi = false;
  let kontrolZaman = null;

  function yoneticiMi() {
    if (document.documentElement.hasAttribute("data-standalone-admin")) return true;
    const r = (typeof rota === "function" ? rota() : location.hash) || "";
    return /^#\/(yonetici|yönetici|moderasyon)(?:\/|$)/i.test(r) || location.pathname.indexOf("/yonetici") === 0;
  }

  function kac(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c];
    });
  }

  function tercihOku() {
    try {
      const ham = JSON.parse(localStorage.getItem(TERCIH_ANAHTAR) || "null") || {};
      return {
        sessizAcik: ham.sessizAcik !== false,
        bas: Math.max(0, Math.min(23, Number(ham.bas ?? VARSAYILAN_TERCIH.bas) || 0)),
        bit: Math.max(0, Math.min(23, Number(ham.bit ?? VARSAYILAN_TERCIH.bit) || 0)),
        kategoriler: Object.assign({}, VARSAYILAN_TERCIH.kategoriler, ham.kategoriler || {})
      };
    } catch {
      return Object.assign({}, VARSAYILAN_TERCIH, { kategoriler: Object.assign({}, VARSAYILAN_TERCIH.kategoriler) });
    }
  }

  async function swAyarEsitle(t) {
    if (typeof caches === "undefined") return;
    try {
      const c = await caches.open("tf-ayar");
      const eskiYanit = await c.match(SW_AYAR_ADRES);
      const mevcut = eskiYanit ? await eskiYanit.json() : {};
      const guncel = Object.assign({}, mevcut, {
        kelime: !!t.kategoriler.kelime,
        kategoriler: t.kategoriler,
        sessiz: t.sessizAcik ? { bas: t.bas, bit: t.bit } : { bas: 0, bit: 0 }
      });
      await c.put(
        SW_AYAR_ADRES,
        new Response(JSON.stringify(guncel), { headers: { "Content-Type": "application/json" } })
      );
    } catch {}
  }

  function tercihYaz(t) {
    try { localStorage.setItem(TERCIH_ANAHTAR, JSON.stringify(t)); } catch {}
    swAyarEsitle(t);
  }

  function okumaOku() {
    try {
      const ham = JSON.parse(localStorage.getItem(OKUMA_ANAHTAR) || "null") || {};
      return {
        boyut: Math.max(90, Math.min(135, Number(ham.boyut) || VARSAYILAN_OKUMA.boyut)),
        aralik: [1.5, 1.7, 1.95].includes(Number(ham.aralik)) ? Number(ham.aralik) : VARSAYILAN_OKUMA.aralik,
        mod: ["normal", "sepya", "kontrast"].includes(ham.mod) ? ham.mod : "normal"
      };
    } catch {
      return Object.assign({}, VARSAYILAN_OKUMA);
    }
  }

  function okumaUygula(ayar) {
    const a = ayar || okumaOku();
    const kok = document.documentElement;
    kok.style.setProperty("--tf-okuma-boyut", a.boyut + "%");
    kok.style.setProperty("--tf-okuma-aralik", String(a.aralik));
    if (a.mod === "normal") kok.removeAttribute("data-tf-okuma-mod");
    else kok.setAttribute("data-tf-okuma-mod", a.mod);
    if (a.boyut !== 100 || a.aralik !== 1.7) kok.setAttribute("data-tf-okuma-ozel", "1");
    else kok.removeAttribute("data-tf-okuma-ozel");
  }

  function okumaYaz(ayar) {
    try { localStorage.setItem(OKUMA_ANAHTAR, JSON.stringify(ayar)); } catch {}
    okumaUygula(ayar);
  }

  // --- 1) Bağlamsal Bildirim Daveti ---
  function davetUygunMu() {
    if (davetGosterildi || yoneticiMi()) return false;
    if (document.querySelector("#hesapHatirlat, .hesap-hatirlat")) return false;
    if (typeof Notification === "undefined" || Notification.permission !== "default") return false;
    if (typeof bildirimAboneMi === "function" && bildirimAboneMi()) return false;
    if (typeof bildirimDestek === "function" && !bildirimDestek()) return false;
    try {
      const son = Number(localStorage.getItem(DAVET_ANAHTAR) || 0);
      if (son && Date.now() - son < DAVET_BEKLEME_GUN * 864e5) return false;
    } catch {}
    return true;
  }

  function davetGoster(neden) {
    if (!davetUygunMu() || document.querySelector("#tfBildirimDavet")) return;
    davetGosterildi = true;
    const kutu = document.createElement("aside");
    kutu.id = "tfBildirimDavet";
    kutu.className = "tf-davet-kutu tf-serit";
    kutu.setAttribute("role", "dialog");
    kutu.setAttribute("aria-label", "Bildirim daveti");
    kutu.innerHTML =
      '<div class="tf-dv-ust">' +
        '<span class="oyun-etiket">Yeni bölüm haberi</span>' +
        '<button type="button" class="tf-dv-kapat" data-tf-dv-kapat aria-label="Kapat">✕</button>' +
      "</div>" +
      '<p class="oyun-not">' + kac(neden || "Yeni bölüm veya evren güncellemesi çıktığında sessiz saatlere uyarak haber verelim mi?") + "</p>" +
      '<div class="oyun-sira">' +
        '<button type="button" class="dugme y-kucuk" data-tf-dv-ac>Haber ver</button>' +
        '<button type="button" class="dugme dugme-sade y-kucuk" data-tf-dv-sonra>Şimdi değil</button>' +
      "</div>";
    document.body.appendChild(kutu);
  }

  function derinOkumaKontrol() {
    if (!davetUygunMu()) return;
    const doc = document.documentElement;
    const max = Math.max(0, (doc.scrollHeight || 0) - window.innerHeight);
    if (max < 420) return;
    if (window.scrollY / max >= 0.72) {
      davetGoster("Bu bölümü beğendiysen yeni bölümler çıktığında haber verelim mi? İstediğin zaman kapatırsın.");
    }
  }

  // --- 2) Sessiz Saat & Kategori Tercih Kartı ---
  function saatSecenekleri(secili) {
    let html = "";
    for (let s = 0; s < 24; s++) {
      const etik = (s < 10 ? "0" : "") + s + ":00";
      html += '<option value="' + s + '"' + (s === secili ? " selected" : "") + ">" + etik + "</option>";
    }
    return html;
  }

  function tercihKartiHtml() {
    const t = tercihOku();
    return (
      '<div class="tf-tercih-kutu" data-tf-tercih-panel>' +
        '<span class="oyun-etiket">Sessiz saatler ve kategoriler</span>' +
        '<label class="tf-satir-sec"><input type="checkbox" data-tf-tercih="sessizAcik"' + (t.sessizAcik ? " checked" : "") + '> Sessiz saatleri etkinleştir</label>' +
        '<div class="tf-saat-sira">' +
          '<label>Başlangıç <select class="kod-giris" data-tf-tercih="bas">' + saatSecenekleri(t.bas) + "</select></label>" +
          '<label>Bitiş <select class="kod-giris" data-tf-tercih="bit">' + saatSecenekleri(t.bit) + "</select></label>" +
        "</div>" +
        '<div class="tf-kat-liste">' +
          '<label class="tf-satir-sec"><input type="checkbox" data-tf-kat="bolum"' + (t.kategoriler.bolum ? " checked" : "") + '> Yeni bölüm ve evren güncellemeleri</label>' +
          '<label class="tf-satir-sec"><input type="checkbox" data-tf-kat="kelime"' + (t.kategoriler.kelime ? " checked" : "") + '> Günün kelimesi hatırlatması</label>' +
          '<label class="tf-satir-sec"><input type="checkbox" data-tf-kat="duyuru"' + (t.kategoriler.duyuru ? " checked" : "") + '> Genel duyurular</label>' +
        "</div>" +
        '<p class="oyun-not" data-tf-tercih-durum>Ayarlar bu cihaza ve servis çalışanına otomatik işlenir.</p>' +
      "</div>"
    );
  }

  function bildirimAlaninaTercihEkle() {
    const alan = document.querySelector("#bildirimAlan");
    if (!alan || alan.querySelector("[data-tf-tercih-panel]")) return;
    alan.insertAdjacentHTML("beforeend", tercihKartiHtml());
  }

  // --- 3) Okunabilirlik & Kontrast Aracı (Aa) ---
  function okumaDugmesiKur() {
    if (yoneticiMi()) {
      const eski = document.querySelector("#tfOkumaDugme");
      const panel = document.querySelector("#tfOkumaPanel");
      if (eski) eski.remove();
      if (panel) panel.remove();
      return;
    }
    if (document.querySelector("#tfOkumaDugme")) return;
    const btn = document.createElement("button");
    btn.id = "tfOkumaDugme";
    btn.type = "button";
    btn.className = "tf-okuma-dugme";
    btn.setAttribute("aria-label", "Okunabilirlik ve kontrast ayarları");
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = "Aa";
    document.body.appendChild(btn);
  }

  function okumaPanelCiz(ac) {
    let panel = document.querySelector("#tfOkumaPanel");
    const btn = document.querySelector("#tfOkumaDugme");
    if (!ac) {
      if (panel) panel.remove();
      if (btn) btn.setAttribute("aria-expanded", "false");
      return;
    }
    const a = okumaOku();
    if (!panel) {
      panel = document.createElement("aside");
      panel.id = "tfOkumaPanel";
      panel.className = "tf-okuma-panel";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-label", "Okunabilirlik ayarları");
      document.body.appendChild(panel);
    }
    if (btn) btn.setAttribute("aria-expanded", "true");
    panel.innerHTML =
      '<div class="tf-ok-ust">' +
        '<span class="oyun-etiket">Okunabilirlik &amp; kontrast</span>' +
        '<button type="button" class="tf-dv-kapat" data-tf-ok-kapat aria-label="Kapat">✕</button>' +
      "</div>" +
      '<div class="tf-ok-grup">' +
        '<small>Yazı boyutu (' + a.boyut + '%)</small>' +
        '<div class="tf-ok-sira">' +
          '<button type="button" class="dugme dugme-sade y-kucuk" data-tf-ok-boyut="-5">A-</button>' +
          '<button type="button" class="dugme dugme-sade y-kucuk" data-tf-ok-boyut="0">100%</button>' +
          '<button type="button" class="dugme dugme-sade y-kucuk" data-tf-ok-boyut="5">A+</button>' +
        "</div>" +
      "</div>" +
      '<div class="tf-ok-grup">' +
        '<small>Satır aralığı</small>' +
        '<div class="tf-ok-sira">' +
          '<button type="button" class="dugme dugme-sade y-kucuk' + (a.aralik === 1.5 ? " secili" : "") + '" data-tf-ok-aralik="1.5">Sıkı</button>' +
          '<button type="button" class="dugme dugme-sade y-kucuk' + (a.aralik === 1.7 ? " secili" : "") + '" data-tf-ok-aralik="1.7">Rahat</button>' +
          '<button type="button" class="dugme dugme-sade y-kucuk' + (a.aralik === 1.95 ? " secili" : "") + '" data-tf-ok-aralik="1.95">Geniş</button>' +
        "</div>" +
      "</div>" +
      '<div class="tf-ok-grup">' +
        '<small>Görünüm ve kontrast</small>' +
        '<div class="tf-ok-sira">' +
          '<button type="button" class="dugme dugme-sade y-kucuk' + (a.mod === "normal" ? " secili" : "") + '" data-tf-ok-mod="normal">Normal</button>' +
          '<button type="button" class="dugme dugme-sade y-kucuk' + (a.mod === "sepya" ? " secili" : "") + '" data-tf-ok-mod="sepya">Sepya</button>' +
          '<button type="button" class="dugme dugme-sade y-kucuk' + (a.mod === "kontrast" ? " secili" : "") + '" data-tf-ok-mod="kontrast">Yüksek kontrast</button>' +
        "</div>" +
      "</div>" +
      '<button type="button" class="dugme dugme-sade y-kucuk" data-tf-ok-sifirla>Varsayılana dön</button>';
  }

  document.addEventListener("change", function (e) {
    const el = e.target;
    if (!el || !el.getAttribute) return;
    const alan = el.getAttribute("data-tf-tercih");
    const kat = el.getAttribute("data-tf-kat");
    if (!alan && !kat) return;

    const t = tercihOku();
    if (alan === "sessizAcik") t.sessizAcik = !!el.checked;
    else if (alan === "bas") t.bas = Number(el.value) || 0;
    else if (alan === "bit") t.bit = Number(el.value) || 0;
    if (kat) t.kategoriler[kat] = !!el.checked;

    tercihYaz(t);
    const panel = el.closest("[data-tf-tercih-panel]");
    const durum = panel && panel.querySelector("[data-tf-tercih-durum]");
    if (durum) durum.textContent = "Kaydedildi ✓ (" + (t.sessizAcik ? t.bas + ":00–" + t.bit + ":00 sessiz" : "sessiz saat kapalı") + ")";
  });

  document.addEventListener("click", function (e) {
    const t = e.target;
    if (!t || !t.closest) return;

    if (t.closest("[data-yildiz], [data-takip]")) {
      setTimeout(function () {
        davetGoster("Yıldızladığın evrene yeni içerik geldiğinde haber verelim mi?");
      }, 600);
    }

    if (t.closest("[data-tf-dv-kapat], [data-tf-dv-sonra]")) {
      try { localStorage.setItem(DAVET_ANAHTAR, String(Date.now())); } catch {}
      const k = document.querySelector("#tfBildirimDavet");
      if (k) k.remove();
      return;
    }

    if (t.closest("[data-tf-dv-ac]")) {
      const k = document.querySelector("#tfBildirimDavet");
      if (k) k.remove();
      try { localStorage.setItem(DAVET_ANAHTAR, String(Date.now())); } catch {}
      if (typeof bildirimAboneOl === "function") bildirimAboneOl();
      else if (typeof Notification !== "undefined") Notification.requestPermission();
      return;
    }

    if (t.closest("#tfOkumaDugme")) {
      const acik = !!document.querySelector("#tfOkumaPanel");
      okumaPanelCiz(!acik);
      return;
    }

    if (t.closest("[data-tf-ok-kapat]")) {
      okumaPanelCiz(false);
      return;
    }

    const bBtn = t.closest("[data-tf-ok-boyut]");
    if (bBtn) {
      const d = Number(bBtn.getAttribute("data-tf-ok-boyut"));
      const a = okumaOku();
      a.boyut = d === 0 ? 100 : Math.max(90, Math.min(135, a.boyut + d));
      okumaYaz(a);
      okumaPanelCiz(true);
      return;
    }

    const aBtn = t.closest("[data-tf-ok-aralik]");
    if (aBtn) {
      const a = okumaOku();
      a.aralik = Number(aBtn.getAttribute("data-tf-ok-aralik")) || 1.7;
      okumaYaz(a);
      okumaPanelCiz(true);
      return;
    }

    const mBtn = t.closest("[data-tf-ok-mod]");
    if (mBtn) {
      const a = okumaOku();
      a.mod = mBtn.getAttribute("data-tf-ok-mod") || "normal";
      okumaYaz(a);
      okumaPanelCiz(true);
      return;
    }

    if (t.closest("[data-tf-ok-sifirla]")) {
      okumaYaz(Object.assign({}, VARSAYILAN_OKUMA));
      okumaPanelCiz(true);
      return;
    }

    if (document.querySelector("#tfOkumaPanel") && !t.closest("#tfOkumaPanel") && !t.closest("#tfOkumaDugme")) {
      okumaPanelCiz(false);
    }
  });

  window.addEventListener("scroll", function () {
    clearTimeout(kontrolZaman);
    kontrolZaman = setTimeout(derinOkumaKontrol, 400);
  }, { passive: true });

  window.addEventListener("hashchange", function () {
    setTimeout(function () {
      okumaDugmesiKur();
      bildirimAlaninaTercihEkle();
    }, 220);
  });

  document.addEventListener("DOMContentLoaded", function () {
    okumaUygula();
    swAyarEsitle(tercihOku());
    okumaDugmesiKur();
    bildirimAlaninaTercihEkle();
    if (document.body) {
      new MutationObserver(function () {
        bildirimAlaninaTercihEkle();
      }).observe(document.body, { childList: true, subtree: true });
    }
  }, { once: true });
})();
