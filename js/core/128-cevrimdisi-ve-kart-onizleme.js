(function () {
  "use strict";

  const SON_AG_ANAHTAR = "tf_son_cevrimici_v1";
  let agKapatildi = false;
  let onceCevrimdisiydi = false;
  let onizlemeKapatZaman = null;
  let sonDokunulanBag = null;

  function kac(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c];
    });
  }

  function norm(s) {
    if (typeof window.tfTurkceNormalize === "function") return window.tfTurkceNormalize(s);
    return String(s || "").toLocaleLowerCase("tr-TR").trim();
  }

  function saatMetni(iso) {
    if (!iso) return "bilinmiyor";
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  }

  function cevrimiciKaydet() {
    if (!navigator.onLine) return;
    try { localStorage.setItem(SON_AG_ANAHTAR, new Date().toISOString()); } catch {}
  }

  function yavasAgMi() {
    const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!c) return false;
    return !!(c.saveData || c.effectiveType === "slow-2g" || c.effectiveType === "2g");
  }

  function agSeridiCiz(geciciMesaj) {
    let serit = document.querySelector("#tfAgSeridi");
    const cevrimdisi = navigator.onLine === false;
    const yavas = !cevrimdisi && yavasAgMi();

    if (!geciciMesaj && (agKapatildi || (!cevrimdisi && !yavas))) {
      if (serit) serit.remove();
      return;
    }

    if (!serit) {
      serit = document.createElement("div");
      serit.id = "tfAgSeridi";
      serit.className = "tf-ag-seridi";
      serit.setAttribute("role", "status");
      document.body.appendChild(serit);
    }

    if (geciciMesaj) {
      serit.className = "tf-ag-seridi iyi";
      serit.innerHTML = "<span>" + kac(geciciMesaj) + "</span>";
      setTimeout(function () {
        const s = document.querySelector("#tfAgSeridi");
        if (s && s.classList.contains("iyi")) s.remove();
      }, 2800);
      return;
    }

    let son = "";
    try { son = localStorage.getItem(SON_AG_ANAHTAR) || ""; } catch {}
    const metin = cevrimdisi
      ? "Çevrimdışı kopya · Son eşitleme: " + saatMetni(son)
      : "Yavaş ağ algılandı · Önbellek destekli mod";

    serit.className = "tf-ag-seridi " + (cevrimdisi ? "kopuk" : "yavas");
    serit.innerHTML =
      "<span>" + kac(metin) + "</span>" +
      '<div class="tf-ag-aksiyon">' +
        '<button type="button" class="tf-ag-btn" data-tf-ag-yenile>Yenile</button>' +
        '<button type="button" class="tf-ag-btn" data-tf-ag-kapat aria-label="Kapat">✕</button>' +
      "</div>";
  }

  function varlikBul(el) {
    if (typeof veri === "undefined" || !veri) return null;
    const anahtar = norm(
      el.getAttribute("data-onizle") ||
      el.getAttribute("data-karakter") ||
      el.getAttribute("data-terim") ||
      el.textContent || ""
    );
    if (!anahtar || anahtar.length < 2) return null;

    const href = el.getAttribute("href") || "";

    const kar = (veri.karakterler || []).find(function (k) {
      return norm(k.id) === anahtar || norm(k.ad) === anahtar || (href && href.indexOf(k.id) !== -1);
    });
    if (kar) {
      return {
        tur: kar.grup || "Karakter",
        ad: kar.ad,
        ozet: kar.ozet || kar.unvan || "Karakter kaydı.",
        href: href || "#/arsiv"
      };
    }

    const soz = (veri.sozluk || []).find(function (s) {
      return norm(s.terim) === anahtar;
    });
    if (soz) {
      return {
        tur: "Sözlük",
        ad: soz.terim,
        ozet: soz.tanim || soz.anlam || soz.aciklama || "Terim açıklaması.",
        href: href || "#/araclar"
      };
    }

    const yerler = typeof tumHaritaYerleri === "function" ? tumHaritaYerleri() : [];
    const yer = (yerler || []).find(function (y) {
      return norm(y.ad) === anahtar;
    });
    if (yer) {
      return {
        tur: yer.tur || "Harita yeri",
        ad: yer.ad,
        ozet: yer.not || yer.ozet || yer.aciklama || "Haritada işaretli konum.",
        href: href || "#/harita"
      };
    }

    const ev = (veri.evren || []).find(function (e) {
      return norm(e.baslik) === anahtar;
    });
    if (ev) {
      return {
        tur: ev.bolum || "Arşiv",
        ad: ev.baslik,
        ozet: ev.ozet || "Arşiv kaydı.",
        href: href || "#/arsiv"
      };
    }

    return null;
  }

  function onizlemeKapat() {
    const k = document.querySelector("#tfKartOnizleme");
    if (k) k.remove();
    sonDokunulanBag = null;
  }

  function onizlemeAc(hedefEl, bilgi) {
    if (!hedefEl || !bilgi) return;
    clearTimeout(onizlemeKapatZaman);
    let kutu = document.querySelector("#tfKartOnizleme");
    if (!kutu) {
      kutu = document.createElement("aside");
      kutu.id = "tfKartOnizleme";
      kutu.className = "tf-kart-onizleme";
      kutu.setAttribute("role", "dialog");
      kutu.setAttribute("aria-label", "Kart önizlemesi");
      document.body.appendChild(kutu);
    }

    kutu.innerHTML =
      '<div class="tf-ko-ust">' +
        '<span class="oyun-etiket">' + kac(bilgi.tur) + "</span>" +
        '<button type="button" class="tf-ko-kapat" data-tf-ko-kapat aria-label="Önizlemeyi kapat">✕</button>' +
      "</div>" +
      '<b class="tf-ko-ad">' + kac(bilgi.ad) + "</b>" +
      '<p class="tf-ko-ozet">' + kac(String(bilgi.ozet || "").slice(0, 180)) + "</p>" +
      '<a class="dugme dugme-sade y-kucuk" href="' + kac(bilgi.href) + '" data-tf-ko-ac>Kartı aç →</a>';

    const rect = hedefEl.getBoundingClientRect();
    const genislik = Math.min(300, window.innerWidth - 24);
    const sol = Math.max(12, Math.min(rect.left, window.innerWidth - genislik - 12));
    const altaSigar = rect.bottom + 170 < window.innerHeight;
    const ust = altaSigar ? rect.bottom + 8 : Math.max(12, rect.top - 160);

    kutu.style.width = genislik + "px";
    kutu.style.left = sol + "px";
    kutu.style.top = ust + "px";
  }

  function onizlenebilirBag(target) {
    if (!target || !target.closest) return null;
    return target.closest("[data-onizle], [data-karakter], [data-terim], p a[href^='#/'], .lore-bag");
  }

  document.addEventListener("pointerover", function (e) {
    if (e.pointerType === "touch") return;
    const bag = onizlenebilirBag(e.target);
    if (!bag) return;
    const bilgi = varlikBul(bag);
    if (bilgi) onizlemeAc(bag, bilgi);
  });

  document.addEventListener("pointerout", function (e) {
    if (e.pointerType === "touch") return;
    if (!onizlenebilirBag(e.target)) return;
    clearTimeout(onizlemeKapatZaman);
    onizlemeKapatZaman = setTimeout(function () {
      const kutu = document.querySelector("#tfKartOnizleme");
      if (kutu && !kutu.matches(":hover")) onizlemeKapat();
    }, 220);
  });

  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest("[data-tf-ag-yenile]")) {
      location.reload();
      return;
    }
    if (e.target && e.target.closest && e.target.closest("[data-tf-ag-kapat]")) {
      agKapatildi = true;
      agSeridiCiz();
      return;
    }
    if (e.target && e.target.closest && e.target.closest("[data-tf-ko-kapat]")) {
      onizlemeKapat();
      return;
    }
    if (e.target && e.target.closest && e.target.closest("[data-tf-ko-ac]")) {
      onizlemeKapat();
      return;
    }

    const bag = onizlenebilirBag(e.target);
    if (bag && window.matchMedia && window.matchMedia("(hover: none)").matches) {
      const bilgi = varlikBul(bag);
      if (bilgi && sonDokunulanBag !== bag) {
        e.preventDefault();
        sonDokunulanBag = bag;
        onizlemeAc(bag, bilgi);
        return;
      }
    }

    if (e.target && !e.target.closest("#tfKartOnizleme") && !bag) {
      onizlemeKapat();
    }
  });

  window.addEventListener("offline", function () {
    onceCevrimdisiydi = true;
    agKapatildi = false;
    agSeridiCiz();
  });

  window.addEventListener("online", function () {
    cevrimiciKaydet();
    if (onceCevrimdisiydi) {
      onceCevrimdisiydi = false;
      agSeridiCiz("Bağlantı geri geldi ✓");
    } else {
      agSeridiCiz();
    }
  });

  window.addEventListener("hashchange", onizlemeKapat);
  window.addEventListener("scroll", onizlemeKapat, { passive: true });
  document.addEventListener("DOMContentLoaded", function () {
    cevrimiciKaydet();
    agSeridiCiz();
  }, { once: true });
})();
