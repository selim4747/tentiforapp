(function () {
  "use strict";

  let gozlemZaman = null;

  function kac(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c];
    });
  }

  function katmanGorunurMu(katmanId) {
    if (!katmanId) return true;
    if (typeof yoneticiAcik === "function" && yoneticiAcik()) return true;
    if (typeof katmanAcik === "function") return !!katmanAcik(katmanId);
    return false;
  }

  // 1) Harita: katmanlı gizli not (ör. Votu Meteor Krateri)
  function haritaGizliKatmanIsle() {
    if (typeof veri === "undefined" || !veri) return;
    const tomye = (veri.haritalar || []).find(function (h) { return h && h.id === "tomye"; });
    const katmanliYerler = (tomye && tomye.yerler || []).filter(function (y) { return y && y.gizliNot; });
    if (!katmanliYerler.length) return;

    const kutular = document.querySelectorAll("#htBilgi, .ht-bilgi, #haritaDetay, .harita-detay");
    kutular.forEach(function (kutu) {
      const metin = kutu.textContent || "";
      const eslesen = katmanliYerler.find(function (y) { return metin.indexOf(y.ad) !== -1; });
      const eski = kutu.querySelector("[data-tf-harita-gizli]");
      if (!eslesen) {
        if (eski) eski.remove();
        return;
      }
      const acik = katmanGorunurMu(eslesen.gizliKatman);
      const imza = eslesen.id + ":" + (acik ? "1" : "0");
      if (eski && eski.getAttribute("data-tf-harita-gizli") === imza) return;
      if (eski) eski.remove();

      const blok = document.createElement("div");
      blok.className = "tf-harita-gizli" + (acik ? " acik" : " kapali");
      blok.setAttribute("data-tf-harita-gizli", imza);
      blok.innerHTML = acik
        ? '<span class="oyun-etiket">' + kac(eslesen.gizliBaslik || "Gizli Kanon") + "</span>" +
          '<p class="oyun-not">' + kac(eslesen.gizliNot) + "</p>"
        : '<span class="oyun-etiket">Buz altı kayıt</span>' +
          '<p class="oyun-not">Bu konumun altında başka bir gerçek var. İlgili katman (' + kac(eslesen.gizliKatman) + ") açıldığında görünür.</p>";
      kutu.appendChild(blok);
    });
  }

  // 2) Evren Kurucu / E99: Üç Parçalı Yapı (Kurallar · İçerik · Tanrının İmzası)
  const KATMAN_HARITASI = [
    { esles: /Evren kuralları/i, etiket: "Kurallar", ipucu: "Zaman, boyut, ruh ve fizik yasaları" },
    { esles: /Kişiler|Yerler|Tarih|Sözlük|Belgeler|Takvimin ayları|Özel günler/i, etiket: "İçerik", ipucu: "Evren içi yapılar" },
    { esles: /Özel alanlar/i, etiket: "Tanrının İmzası", ipucu: "Yaratıcıya özgü silinemez dokunuşlar" }
  ];

  function atolyeUcParcaliIsle() {
    const r = (typeof rota === "function" ? rota() : location.hash) || "";
    const atolyeMi = /#\/(atolye|ev\/e99|ev\/benim|fan)/.test(r) || !!document.querySelector("#fanAtolye, [data-fan-ekle], .evk-kart");
    if (!atolyeMi) return;

    const kok = document.querySelector("#fanAtolye, #evrenSayfa, main");
    if (kok && !kok.querySelector("[data-tf-uc-parca-rehber]") && kok.querySelector("[data-fan-ekle], .evk-kart, .evt-turler")) {
      const rehber = document.createElement("details");
      rehber.className = "kutu-y tf-uc-parca";
      rehber.setAttribute("data-tf-uc-parca-rehber", "1");
      rehber.innerHTML =
        '<summary class="tf-up-ozet"><span class="oyun-etiket">Tentiforverse Şablonu · Üç Parçalı Yapı</span><small>Kurallar · İçerik · Tanrının İmzası ▾</small></summary>' +
        '<div class="tf-up-izgara">' +
          '<div class="tf-up-kutu"><b>1. Kurallar</b><small>Zaman, fizik, ruh ve ölüm yasaları — yalnızca yaratıcı (veya özel izinli istisnalar) değiştirir.</small></div>' +
          '<div class="tf-up-kutu"><b>2. İçerik</b><small>Kişiler, şehirler, tarih, sözlük ve harita — yerel olarak genişletilebilir ama aşırı yük evreni çökertebilir.</small></div>' +
          '<div class="tf-up-kutu"><b>3. Tanrının İmzası</b><small>Evrenin kime ait olduğunu gösteren, evren çökse bile silinmeyen yaratıcı izi.</small></div>' +
        "</div>";
      kok.prepend(rehber);
    }

    document.querySelectorAll("summary.fan-grup-ozet > span, summary, h3, h4, .fan-grup-baslik, label").forEach(function (el) {
      if (el.querySelector("[data-tf-up-rozet]")) return;
      const txt = (el.textContent || "").trim();
      if (!txt || txt.length > 60) return;
      const bul = KATMAN_HARITASI.find(function (m) { return m.esles.test(txt); });
      if (!bul) return;
      const rozet = document.createElement("span");
      rozet.className = "tf-up-rozet";
      rozet.setAttribute("data-tf-up-rozet", "1");
      rozet.title = bul.ipucu;
      rozet.textContent = bul.etiket;
      el.appendChild(rozet);
    });
  }

  function tur2Cilalar() {
    // #5: Okuma sayfasında #bildirimAlan'ı #romanAlan sonrasına taşı
    const roman = document.querySelector("#romanAlan");
    const bildirim = document.querySelector("#bildirimAlan");
    if (roman && bildirim && roman.parentNode === bildirim.parentNode) {
      if (bildirim.compareDocumentPosition(roman) & Node.DOCUMENT_POSITION_FOLLOWING) {
        roman.parentNode.appendChild(bildirim);
      }
    }

    // #8: Yazma / form sayfalarında (fan, atölye) okuma araç çubuğu sınıfını işaretle
    const r = (typeof rota === "function" ? rota() : location.hash) || "";
    const formSayfasi = /^#\/(fan|atolye)(?:\/|$)/.test(r) || !!document.querySelector("[data-fan-form]");
    document.documentElement.classList.toggle("tf-form-sayfasi", formSayfasi);

    // #13: Üst menüdeki çift Terminal düğmesini tekilleştir
    const ust = document.querySelector("header, .ust, .ust-bar");
    if (ust) {
      const termBtnler = Array.from(ust.querySelectorAll("button, a")).filter(function (el) {
        const t = (el.textContent || "").trim();
        const a = (el.getAttribute("aria-label") || el.getAttribute("title") || "");
        return t === ">_" || t === ">_ Terminal" || /terminal/i.test(t) || /terminal/i.test(a);
      });
      if (termBtnler.length > 1) {
        termBtnler.slice(1).forEach(function (el) { el.style.display = "none"; });
      }
    }
  }

  function tara() {
    haritaGizliKatmanIsle();
    atolyeUcParcaliIsle();
    tur2Cilalar();
  }

  function zamanlaTara() {
    if (gozlemZaman) return;
    gozlemZaman = setTimeout(function () {
      gozlemZaman = null;
      tara();
    }, 180);
  }

  window.addEventListener("hashchange", function () { setTimeout(tara, 220); });
  document.addEventListener("tf-veri-hazir", function () { setTimeout(tara, 150); });
  document.addEventListener("click", function () { setTimeout(tara, 120); });
  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(tara, 220);
    if (document.body) {
      new MutationObserver(zamanlaTara).observe(document.body, { childList: true, subtree: true });
    }
  }, { once: true });
  // 3) Mobil klavye açılınca (input/textarea odaktayken) sabit araçları gizle
  function klavyeOdakKontrol() {
    const a = document.activeElement;
    const odakli = !!(a && a.matches && a.matches("input, textarea, select, [contenteditable]"));
    document.documentElement.classList.toggle("tf-klavye-odak", odakli);
  }
  document.addEventListener("focusin", klavyeOdakKontrol);
  document.addEventListener("focusout", function () { setTimeout(klavyeOdakKontrol, 120); });
})();

(function(){const q=()=>document.querySelectorAll('header a, header button, .ust a, .ust button, .ust-bar a, .ust-bar button');const tar=()=>{let etiketli=false;q().forEach(el=>{if(el.closest&&el.closest("#ustAraclarPanel"))return;const t=(el.textContent||"").trim();if(t===">_"){el.classList.add("tf-term-ikon-gizli");el.style.display="none";}else if(/terminal/i.test(t)){if(etiketli)el.style.display="none";etiketli=true;}});};document.addEventListener("DOMContentLoaded",()=>setTimeout(tar,250),{once:true});window.addEventListener("hashchange",()=>setTimeout(tar,250));})();
