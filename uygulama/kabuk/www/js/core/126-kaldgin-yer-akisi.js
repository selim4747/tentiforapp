(function () {
  "use strict";

  const ANAHTAR = "tf_kaldigin_yer_v1";
  let kayitZaman = null;

  function guvenliRota() {
    const h = (typeof rota === "function" ? rota() : location.hash) || "#/arsiv";
    if (!h.startsWith("#/")) return "#/arsiv";
    if (/^#\/(yonetici|yönetici|moderasyon)(?:\/|$)/i.test(h)) return "";
    return h.slice(0, 200);
  }

  function sayfaBasligi() {
    const h1 = document.querySelector("h1, .sayfa-baslik, .evren-baslik");
    const txt = (h1 && h1.textContent || document.title || "TentiFor").replace(/\s*[—–-]\s*TentiFor.*$/, "").trim();
    return txt.slice(0, 80) || "Arşiv";
  }

  function yuzdeHesapla() {
    const doc = document.documentElement;
    const max = Math.max(0, (doc.scrollHeight || 0) - window.innerHeight);
    if (max < 80) return 0;
    return Math.max(0, Math.min(100, Math.round((window.scrollY / max) * 100)));
  }

  function kaldiginYerOku() {
    try {
      const d = JSON.parse(localStorage.getItem(ANAHTAR) || "null");
      return d && d.rota ? d : null;
    } catch {
      return null;
    }
  }

  function kaldiginYerYaz() {
    const r = guvenliRota();
    if (!r) return;
    const onceki = kaldiginYerOku();
    const yuzde = yuzdeHesapla();
    const payload = {
      rota: r,
      baslik: sayfaBasligi(),
      yuzde: onceki && onceki.rota === r ? Math.max(onceki.yuzde || 0, yuzde) : yuzde,
      scrollY: Math.round(window.scrollY || 0),
      zaman: new Date().toISOString()
    };
    try {
      localStorage.setItem(ANAHTAR, JSON.stringify(payload));
    } catch {}
  }

  function zamanlaKaydet() {
    clearTimeout(kayitZaman);
    kayitZaman = setTimeout(kaldiginYerYaz, 350);
  }

  function kac(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c];
    });
  }

  function kartCiz() {
    const kayit = kaldiginYerOku();
    const aktifRota = guvenliRota();
    document.querySelectorAll("[data-tf-devam-karti]").forEach(function (el) { el.remove(); });
    if (!kayit || kayit.rota === aktifRota) return;

    const hedef = document.querySelector("#anaSayfa, #okumaAlan, main");
    if (!hedef) return;

    const yolAktifVar = typeof yolAktif === "function" && !!yolAktif();
    const yolNot = yolAktifVar ? " · Aktif okuma yolu sürüyor" : "";
    const kart = document.createElement("section");
    kart.className = "kutu-y tf-devam-karti";
    kart.setAttribute("data-tf-devam-karti", "1");
    kart.innerHTML =
      '<span class="oyun-etiket">Kaldığın yer' + kac(yolNot) + "</span>" +
      '<div class="oyun-sira">' +
        '<div><b>' + kac(kayit.baslik) + '</b><div class="oyun-not">%' + Number(kayit.yuzde || 0) + " ilerleme</div></div>" +
        '<a class="dugme" href="' + kac(kayit.rota) + '" data-tf-devam-git>Devam et →</a>' +
        '<button type="button" class="dugme dugme-sade y-kucuk" data-tf-devam-kapat>Kapat</button>' +
      "</div>";
    hedef.prepend(kart);
  }

  document.addEventListener("click", function (e) {
    const kapat = e.target && e.target.closest && e.target.closest("[data-tf-devam-kapat]");
    if (kapat) {
      try { localStorage.removeItem(ANAHTAR); } catch {}
      kartCiz();
      return;
    }
    const git = e.target && e.target.closest && e.target.closest("[data-tf-devam-git]");
    if (git) {
      const kayit = kaldiginYerOku();
      if (kayit && kayit.scrollY > 120) {
        setTimeout(function () { window.scrollTo({ top: kayit.scrollY, behavior: "smooth" }); }, 350);
      }
    }
  });

  window.addEventListener("scroll", zamanlaKaydet, { passive: true });
  window.addEventListener("hashchange", function () {
    setTimeout(function () { kaldiginYerYaz(); kartCiz(); }, 200);
  });
  document.addEventListener("tf-veri-hazir", function () {
    setTimeout(kartCiz, 120);
  });
  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(function () { kaldiginYerYaz(); kartCiz(); }, 250);
  }, { once: true });
})();
