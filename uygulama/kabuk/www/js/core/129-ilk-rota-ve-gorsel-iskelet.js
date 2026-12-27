(function () {
  "use strict";

  const ROTA_KAPALI = "tf_ilk_rota_kapali_v1";
  let taramaZaman = null;

  function yoneticiSayfasiMi() {
    if (document.documentElement.hasAttribute("data-standalone-admin")) return true;
    const r = (typeof rota === "function" ? rota() : location.hash) || "";
    return /^#\/(yonetici|yönetici|moderasyon)(?:\/|$)/i.test(r) || location.pathname.indexOf("/yonetici") === 0;
  }

  function ilkZiyaretciMi() {
    try {
      if (localStorage.getItem(ROTA_KAPALI) === "1") return false;
      if (localStorage.getItem("tf_kaldigin_yer_v1")) return false;
    } catch {
      return false;
    }
    return true;
  }

  function rotaKapat() {
    try { localStorage.setItem(ROTA_KAPALI, "1"); } catch {}
    document.querySelectorAll("[data-tf-ilk-rota]").forEach(function (el) { el.remove(); });
  }

  function ilkRotaCiz() {
    document.querySelectorAll("[data-tf-ilk-rota]").forEach(function (el) { el.remove(); });
    const turVar = !!document.querySelector("#turAlan:not(:empty), .tur-kutu, .tur-kart, .tur-ipucu-ust, [data-tur-sonraki]") || /Kısa tur\s*\d+\/\d+/i.test(document.body ? document.body.textContent : "");
    if (yoneticiSayfasiMi() || !ilkZiyaretciMi() || turVar) return;

    const r = (typeof rota === "function" ? rota() : location.hash) || "";
    const uygunRota = !r || r === "#/" || r === "#/arsiv" || r === "#/tomye";
    if (!uygunRota) return;

    const hedef = document.querySelector("#anaSayfa, main");
    if (!hedef) return;

    const kutu = document.createElement("section");
    kutu.className = "kutu-y tf-ilk-rota";
    kutu.setAttribute("data-tf-ilk-rota", "1");
    kutu.setAttribute("aria-label", "Hızlı başlangıç rotası");
    kutu.innerHTML =
      '<div class="tf-ir-ust">' +
        '<span class="oyun-etiket">30 saniyelik başlangıç</span>' +
        '<button type="button" class="tf-ir-kapat" data-tf-ir-kapat aria-label="Başlangıç kartını kapat">✕</button>' +
      "</div>" +
      '<p class="oyun-not">Tentiforverse büyük; kaybolmadan nereden başlamak istersin?</p>' +
      '<div class="tf-ir-izgara">' +
        '<a class="tf-ir-kart" href="#/okuma" data-tf-ir-sec>' +
          '<b>Kanon hikâyeden başla</b>' +
          '<small>Sıralı okuma rotaları ve bölümler</small>' +
        "</a>" +
        '<a class="tf-ir-kart" href="#/arsiv" data-tf-ir-sec>' +
          '<b>Evrenleri gez</b>' +
          '<small>Tömye, karakterler ve haritalar</small>' +
        "</a>" +
        '<a class="tf-ir-kart" href="#/oyunlar" data-tf-ir-sec>' +
          '<b>Oyun &amp; bulmaca dene</b>' +
          '<small>Günün kelimesi ve arşiv oyunları</small>' +
        "</a>" +
      "</div>";

    hedef.prepend(kutu);
  }

  function gorselHazirla(img) {
    if (!img || img.tagName !== "IMG" || img.dataset.tfIskelet === "1") return;
    img.dataset.tfIskelet = "1";

    if (!img.getAttribute("loading") && img.getAttribute("fetchpriority") !== "high") {
      img.setAttribute("loading", "lazy");
    }
    if (!img.getAttribute("decoding")) {
      img.setAttribute("decoding", "async");
    }

    if (img.complete && img.naturalWidth > 0) {
      img.classList.add("tf-img-hazir");
      return;
    }

    img.classList.add("tf-img-yukleniyor");
    const bitir = function () {
      img.classList.remove("tf-img-yukleniyor");
      img.classList.add("tf-img-hazir");
    };
    img.addEventListener("load", bitir, { once: true });
    img.addEventListener("error", function () {
      img.classList.remove("tf-img-yukleniyor");
      img.classList.add("tf-img-hata");
    }, { once: true });
  }

  function tumGorselleriTara(kok) {
    (kok || document).querySelectorAll("img:not([data-tf-iskelet])").forEach(gorselHazirla);
  }

  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest("[data-tf-ir-kapat], [data-tf-ir-sec]")) {
      rotaKapat();
    }
  });

  window.addEventListener("hashchange", function () {
    setTimeout(function () { ilkRotaCiz(); tumGorselleriTara(); }, 180);
  });
  document.addEventListener("tf-veri-hazir", function () {
    setTimeout(function () { ilkRotaCiz(); tumGorselleriTara(); }, 120);
  });
  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(function () { ilkRotaCiz(); tumGorselleriTara(); }, 200);
    if (document.body) {
      new MutationObserver(function () {
        if (taramaZaman) return;
        taramaZaman = setTimeout(function () {
          taramaZaman = null;
          tumGorselleriTara();
        }, 180);
      }).observe(document.body, { childList: true, subtree: true });
    }
  }, { once: true });
})();
