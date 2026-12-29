(function () {
  "use strict";

  const GECMIS_ANAHTAR = "tf_son_aramalar_v1";
  const GECMIS_LIMIT = 6;

  function tfTurkceNormalize(metin) {
    return String(metin || "")
      .replace(/İ/g, "i")
      .replace(/I/g, "ı")
      .toLocaleLowerCase("tr-TR")
      .replace(/ğ/g, "g")
      .replace(/ü/g, "u")
      .replace(/ş/g, "s")
      .replace(/ö/g, "o")
      .replace(/ç/g, "c")
      .replace(/ı/g, "i")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tfAkilliEslesir(kaynak, sorgu) {
    const q = tfTurkceNormalize(sorgu);
    if (!q) return true;
    const h = tfTurkceNormalize(kaynak);
    const parcalar = q.split(" ").filter(Boolean);
    return parcalar.every(function (p) { return h.indexOf(p) !== -1; });
  }

  window.tfTurkceNormalize = tfTurkceNormalize;
  window.tfAkilliEslesir = tfAkilliEslesir;

  function gecmisOku() {
    try {
      const d = JSON.parse(localStorage.getItem(GECMIS_ANAHTAR) || "[]");
      return Array.isArray(d) ? d : [];
    } catch {
      return [];
    }
  }

  function gecmisEkle(terim) {
    const t = String(terim || "").trim().slice(0, 60);
    if (t.length < 2) return;
    const liste = gecmisOku().filter(function (x) {
      return tfTurkceNormalize(x) !== tfTurkceNormalize(t);
    });
    liste.unshift(t);
    try {
      localStorage.setItem(GECMIS_ANAHTAR, JSON.stringify(liste.slice(0, GECMIS_LIMIT)));
    } catch {}
  }

  function kac(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c];
    });
  }

  function aramaChipCiz(input) {
    if (!input || !input.parentNode) return;
    const eski = input.parentNode.querySelector("[data-tf-arama-gecmis]");
    const liste = gecmisOku();
    if (!liste.length) {
      if (eski) eski.remove();
      return;
    }
    const kutu = eski || document.createElement("div");
    kutu.className = "tf-arama-gecmis";
    kutu.setAttribute("data-tf-arama-gecmis", "1");
    kutu.innerHTML = liste.map(function (t) {
      return '<button type="button" class="tf-arama-chip" data-tf-arama-sec="' + kac(t) + '">' + kac(t) + "</button>";
    }).join("");
    if (!eski) input.insertAdjacentElement("afterend", kutu);
  }

  function basparmakBariCiz() {
    if (window.innerWidth > 1024) {
      const varolan = document.querySelector("#tfBasparmakBar");
      if (varolan) varolan.remove();
      return;
    }
    const uzunSayfa = (document.documentElement.scrollHeight || 0) > window.innerHeight * 1.45;
    const kaydirildi = (window.scrollY || document.documentElement.scrollTop || 0) > 96;
    let bar = document.querySelector("#tfBasparmakBar");
    if (!uzunSayfa || !kaydirildi) {
      if (bar) bar.remove();
      return;
    }
    if (!bar) {
      bar = document.createElement("nav");
      bar.id = "tfBasparmakBar";
      bar.className = "tf-basparmak-bar";
      bar.setAttribute("aria-label", "Hızlı erişim");
      document.body.appendChild(bar);
    }
    const devam = (function () {
      try {
        return JSON.parse(localStorage.getItem("tf_kaldigin_yer_v1") || "null");
      } catch {
        return null;
      }
    })();
    const devamHtml = devam && devam.rota
      ? '<a class="tf-bp-btn" href="' + kac(devam.rota) + '">Kaldığın yer</a>'
      : "";
    bar.innerHTML =
      '<button type="button" class="tf-bp-btn" data-tf-bp-ust>↑ Başa</button>' +
      '<button type="button" class="tf-bp-btn" data-tf-bp-ara>Ara</button>' +
      devamHtml;
  }

  function tfAramaGirisSonucuVar(el) {
    if (!el || el.id !== "aramaGiris") return true;
    const yerel = document.querySelector("#aramaSonuc");
    if (yerel && !yerel.hidden && yerel.querySelector(".arama-satir")) return true;
    const uzak = document.querySelector("#tf63Sonuc");
    if (uzak && uzak.querySelector(".tf63-kart")) return true;
    return false;
  }

  let kayitZaman = null;
  document.addEventListener("input", function (e) {
    const el = e.target;
    if (!el || !el.matches || !el.matches('input[type="search"], #tevAra, [data-arama-giris]')) return;
    clearTimeout(kayitZaman);
    kayitZaman = setTimeout(function () {
      if (!tfAramaGirisSonucuVar(el)) return;
      gecmisEkle(el.value);
      aramaChipCiz(el);
    }, 650);
  });

  document.addEventListener("focusin", function (e) {
    const el = e.target;
    if (el && el.matches && el.matches('input[type="search"], #tevAra, [data-arama-giris]')) {
      aramaChipCiz(el);
    }
  });

  document.addEventListener("click", function (e) {
    const chip = e.target && e.target.closest && e.target.closest("[data-tf-arama-sec]");
    if (chip) {
      const val = chip.getAttribute("data-tf-arama-sec") || "";
      const kutu = chip.closest("[data-tf-arama-gecmis]");
      const input = kutu && kutu.previousElementSibling;
      if (input && "value" in input) {
        input.value = val;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.focus();
      }
      return;
    }
    if (e.target && e.target.closest && e.target.closest("[data-tf-bp-ust]")) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (e.target && e.target.closest && e.target.closest("[data-tf-bp-ara]")) {
      const hedef = document.querySelector('#tevAra, input[type="search"], [data-komut-ac], [data-arama-ac]');
      if (hedef) {
        if (hedef.click && hedef.tagName !== "INPUT") hedef.click();
        else { hedef.scrollIntoView({ behavior: "smooth", block: "center" }); hedef.focus(); }
      }
    }
  });

  window.addEventListener("scroll", function () { basparmakBariCiz(); }, { passive: true });
  window.addEventListener("resize", function () { basparmakBariCiz(); }, { passive: true });
  window.addEventListener("hashchange", function () { setTimeout(basparmakBariCiz, 250); });
  document.addEventListener("DOMContentLoaded", function () { setTimeout(basparmakBariCiz, 300); }, { once: true });
})();
