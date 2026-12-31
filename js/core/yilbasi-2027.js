/* TentiforApp — 2027 Yılbaşı Ana Sayfa Kartları (08 Sürüm, 09 Kütüphane, 10 Zaman) */
(function () {
  "use strict";

  var KAPAT_KEY = "tentiforapp_yilbasi_2027_kapali";
  var BITIS_TARIHI = new Date("2027-01-08T23:59:59+03:00").getTime();

  // Süresi dolduysa veya kullanıcı kapattıysa çık
  if (Date.now() > BITIS_TARIHI) return;
  try { if (localStorage.getItem(KAPAT_KEY) === "1") return; } catch (_) {}

  var aktifStil = "surum"; // surum | cilt | zaman
  var kokEl = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function kullaniciBilgisi() {
    var profil = window.hesapProfil || null;
    var kul = window.hesapKullanici || null;
    var ad = (profil && (profil.gorunen_ad || profil.ad || profil.kullanici_adi))
      || (kul && kul.user_metadata && (kul.user_metadata.full_name || kul.user_metadata.name))
      || "Gezgin";
    var kadi = (profil && profil.kullanici_adi) ? "@" + String(profil.kullanici_adi).replace(/^@/, "") : "@gezgin";
    var evren = "Tömye · E24";
    try {
      var son = JSON.parse(localStorage.getItem("tentiforapp_son_evrenler") || "[]");
      if (Array.isArray(son) && son[0] && son[0].ad) evren = son[0].ad;
    } catch (_) {}
    return { ad: ad, kadi: kadi, evren: evren, girisli: !!(profil || kul) };
  }

  function anaSayfaMi() {
    if (document.documentElement.classList.contains("evren-acik")) return false;
    var p = (location.pathname.split("/")[1] || "").toLowerCase();
    var yolAna = !p || p === "arsiv" || p === "basla" || p === "index.html";
    var h = (location.hash || "").trim();
    var hashAna = !h || h === "#" || h === "#/" || h === "/arsiv/" || h === "#tepe";
    return yolAna && hashAna;
  }

  function stilEkle() {
    if (document.getElementById("tfYilbasi2027Stil")) return;
    var st = document.createElement("style");
    st.id = "tfYilbasi2027Stil";
    st.textContent = [
      ".tfyb{max-width:var(--en,1080px);margin:18px auto 8px;padding:16px 18px 20px;background:color-mix(in srgb,var(--beyaz) 72%,var(--kar));border:1px solid var(--sig);border-radius:var(--r-kart,16px);box-shadow:var(--rahat-golge,0 8px 24px rgba(13,53,96,.07));--yb-sicak:#C0392B;--yb-altin:#B8860B;--yb-on:#FFFFFF;--yb-kagit:rgba(139,105,20,.03)}",
      "html[data-ayar-tema=gece] .tfyb{--yb-sicak:#E57373;--yb-altin:#E5C07B;--yb-on:#0B1017;--yb-kagit:rgba(168,205,235,.035)}",
      ".tfyb[hidden]{display:none!important}",
      ".tfyb-ust{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid var(--buz)}",
      ".tfyb-bas{font-family:var(--mono);font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--deniz);margin-right:auto}",
      ".tfyb-sec{display:flex;flex-wrap:wrap;gap:6px}",
      ".tfyb-cip{font:600 12px var(--govde);color:var(--murekkep-2);background:var(--beyaz);border:1px solid var(--sig);border-radius:999px;padding:5px 12px;min-height:34px;cursor:pointer;transition:.15s}",
      ".tfyb-cip:hover{border-color:var(--deniz);color:var(--deniz)}",
      ".tfyb-cip.secili{background:var(--deniz);border-color:var(--deniz);color:var(--yb-on)}",
      ".tfyb-kapat{width:34px;height:34px;border-radius:50%;border:1px solid var(--buz);background:var(--beyaz);color:var(--murekkep-2);cursor:pointer;font-size:14px;display:grid;place-items:center}",
      ".tfyb-kapat:hover{border-color:var(--deniz);color:var(--deniz)}",
      ".tfyb-izgara{display:grid;grid-template-columns:repeat(2,minmax(0,310px));justify-content:center;gap:18px}",
      "@media(max-width:660px){.tfyb{margin:12px 12px 8px;padding:14px 12px 16px}.tfyb-izgara{grid-template-columns:minmax(0,320px)}}",
      ".tfyb-k{position:relative;width:100%;aspect-ratio:9/16;border-radius:16px;overflow:hidden;background:var(--beyaz);border:1px solid var(--sig);padding:20px 18px;display:flex;flex-direction:column;justify-content:space-between;color:var(--murekkep);box-shadow:0 10px 26px rgba(13,53,96,.09)}",
      "html[data-ayar-tema=gece] .tfyb-k{box-shadow:0 12px 28px rgba(0,0,0,.42)}",
      ".tfyb-et{font:500 10px var(--mono);letter-spacing:.15em;text-transform:uppercase;color:var(--deniz)}",
      ".tfyb-mk{font:500 9.5px var(--mono);letter-spacing:.13em;text-transform:uppercase;color:var(--murekkep-2)}",
      ".tfyb-bs{font-family:var(--display);font-weight:400;font-size:27px;line-height:1.1;color:var(--murekkep);margin:4px 0 0}",
      ".tfyb-mt{font-size:13.5px;color:var(--murekkep-2);line-height:1.55}",
      ".tfyb-btn{display:inline-flex;align-items:center;justify-content:center;width:100%;font:600 13px var(--govde);background:var(--deniz);color:var(--yb-on);border:1px solid var(--deniz);border-radius:10px;padding:9px 12px;text-decoration:none;min-height:40px}",
      ".tfyb-btn.sade{background:transparent;color:var(--deniz);border-color:var(--sig)}",
      /* 08 Sürüm Notu */
      ".tfyb-surum{padding:0;border:1.5px solid var(--deniz)}",
      ".tfyb-surum-bas{background:var(--deniz);color:var(--yb-on);padding:16px 18px}",
      ".tfyb-surum-bas .tfyb-et{color:var(--yb-on);opacity:.86}",
      ".tfyb-surum-bas h3{font-family:var(--display);font-weight:400;font-size:25px;line-height:1.1;margin-top:4px;color:var(--yb-on)}",
      ".tfyb-surum-gov{padding:16px 18px 18px;flex:1;display:flex;flex-direction:column;justify-content:space-between}",
      ".tfyb-chips{display:flex;flex-direction:column;gap:8px}",
      ".tfyb-chip{display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--kar);border:1px solid var(--buz);border-radius:9px;font-size:12.5px;color:var(--murekkep)}",
      ".tfyb-chip i{font-style:normal;font:600 10px var(--mono);color:var(--deniz);background:var(--buz);padding:2px 6px;border-radius:5px;flex-shrink:0}",
      /* 09 Kütüphane Cildi */
      ".tfyb-cilt{border-radius:6px 16px 16px 6px;border-left:20px solid var(--deniz);background:repeating-linear-gradient(0deg,var(--yb-kagit) 0,transparent 1px,transparent 4px),var(--beyaz);padding-left:16px}",
      ".tfyb-cilt::after{content:'';position:absolute;right:0;top:10px;bottom:10px;width:6px;background:repeating-linear-gradient(180deg,var(--sig) 0 1px,transparent 1px 4px);opacity:.6}",
      ".tfyb-bant{position:absolute;left:-20px;top:38%;width:20px;height:42px;background:var(--yb-altin);opacity:.78}",
      ".tfyb-cilt .tfyb-bs{font-style:italic}",
      ".tfyb-sus{font-size:15px;color:var(--sig);letter-spacing:.35em;margin-top:4px}",
      ".tfyb-alinti{font-family:'EB Garamond',Georgia,serif;font-style:italic;font-size:16.5px;line-height:1.58;color:var(--murekkep-2);border-left:2px solid var(--sig);padding-left:10px;margin-top:10px}",
      /* 10 Zaman Çizelgesi */
      ".tfyb-hat{list-style:none;padding-left:17px;border-left:2px solid var(--sig);display:flex;flex-direction:column;gap:12px;margin:8px 0}",
      ".tfyb-hat li{position:relative}",
      ".tfyb-hat li::before{content:'';position:absolute;left:-23px;top:5px;width:10px;height:10px;border-radius:50%;background:var(--deniz);border:2px solid var(--beyaz);box-shadow:0 0 0 1px var(--deniz)}",
      ".tfyb-hat li.aktif::before{background:var(--yb-sicak);box-shadow:0 0 0 4px color-mix(in srgb,var(--yb-sicak) 26%,transparent)}",
      ".tfyb-hat span{display:block;font:10px var(--mono);color:var(--deniz)}",
      ".tfyb-hat b{font-family:var(--display);font-weight:400;font-size:17px;display:block;line-height:1.2}",
      ".tfyb-hat small{font-size:12px;color:var(--murekkep-2)}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function kartlarHtml(u) {
    var ad = esc(u.ad), kadi = esc(u.kadi), evren = esc(u.evren);

    if (aktifStil === "surum") {
      return [
        '<article class="tfyb-k tfyb-surum">',
          '<div class="tfyb-surum-bas"><span class="tfyb-et">Sürüm · v2027.01</span><h3>Yılbaşınız Kutlu Olsun</h3></div>',
          '<div class="tfyb-surum-gov">',
            '<div class="tfyb-chips">',
              '<div class="tfyb-chip"><i>+YENİ</i>365 sayfalık temiz takvim</div>',
              '<div class="tfyb-chip"><i>✓ARŞİV</i>2026 anıları güvenle mühürlendi</div>',
              '<div class="tfyb-chip"><i>★DİLEK</i>Bol keşifli, üretken bir 2027</div>',
            '</div>',
            '<div class="tfyb-mk" style="text-align:center">TENTİFOR · 01.01.2027</div>',
          '</div>',
        '</article>',
        '<article class="tfyb-k tfyb-surum">',
          '<div class="tfyb-surum-bas"><span class="tfyb-et">' + kadi + '</span><h3>Hoş Geldin, ' + ad + '</h3></div>',
          '<div class="tfyb-surum-gov">',
            '<div class="tfyb-chips">',
              '<div class="tfyb-chip"><i>EVREN</i>' + evren + '</div>',
              '<div class="tfyb-chip"><i>ROZET</i>2027 ilk gün girişi</div>',
              '<div class="tfyb-chip"><i>DURUM</i>Yeni yılın kutlu olsun!</div>',
            '</div>',
            '<a class="tfyb-btn sade" href="' + (u.girisli ? '/hesap/' : '/arsiv/') + '">' + (u.girisli ? 'Profiline Git →' : 'Arşive Gir →') + '</a>',
          '</div>',
        '</article>'
      ].join("");
    }

    if (aktifStil === "cilt") {
      return [
        '<article class="tfyb-k tfyb-cilt">',
          '<div class="tfyb-bant"></div>',
          '<div><span class="tfyb-et">Cilt MMXXVII · 2027</span><div class="tfyb-sus">❧ ❧</div></div>',
          '<div><h3 class="tfyb-bs">Yeni Yılınız Kutlu Olsun</h3><p class="tfyb-alinti">“Raflarda yepyeni bir cilt açıldı. İlk satırı yazan herkesin yılı güzel geçsin.”</p></div>',
          '<div class="tfyb-mk">TÖMYE KÜTÜPHANESİ · 01.01.2027</div>',
        '</article>',
        '<article class="tfyb-k tfyb-cilt">',
          '<div class="tfyb-bant"></div>',
          '<div><span class="tfyb-et">Özel Cilt · ' + kadi + '</span><div class="tfyb-sus">❧</div></div>',
          '<div><h3 class="tfyb-bs">Mutlu Yıllar, ' + ad + '</h3><p class="tfyb-alinti">“Gündüz yeni yıl dilekleri, gece yine ' + evren + ' notları… 2027 ilhamla dolsun.”</p></div>',
          '<div class="tfyb-mk">GÖREVLİ KAYDI · 2027</div>',
        '</article>'
      ].join("");
    }

    return [
      '<article class="tfyb-k">',
        '<div><span class="tfyb-et">Zaman Çizgisi</span><h3 class="tfyb-bs">Yeni Yılınız Kutlu Olsun</h3></div>',
        '<ol class="tfyb-hat">',
          '<li><span>2026 · ARALIK</span><b>Eski Yıl Mühürlendi</b><small>Bütün hikâyeler arşive işlendi.</small></li>',
          '<li class="aktif"><span>2027 · 01 OCAK</span><b>Yeni Dönem Başladı</b><small>Herkese mutlu, üretken bir yıl.</small></li>',
          '<li><span>2027 · İLERİ</span><b>Sıradaki Keşif</b><small>Yeni haritalar ve maceralar.</small></li>',
        '</ol>',
        '<div class="tfyb-mk">TENTİFOR · ZAMAN HATTI</div>',
      '</article>',
      '<article class="tfyb-k">',
        '<div><span class="tfyb-et">' + ad + ' · 2027 HATTI</span><h3 class="tfyb-bs">2027’ye Geçiş</h3></div>',
        '<ol class="tfyb-hat">',
          '<li><span>2026 İZİ</span><b>' + evren + '</b><small>Yılın öne çıkan durağı.</small></li>',
          '<li class="aktif"><span>BUGÜN · 01.01.2027</span><b>Mutlu Yıllar, ' + ad + '</b><small>Yeni yılın kutlu olsun!</small></li>',
          '<li><span>SIRADAKİ ADIM</span><b>Yeni Bölümünü Yaz</b><small>' + kadi + '</small></li>',
        '</ol>',
        '<a class="tfyb-btn sade" href="/arsiv/">Yolculuğa Devam →</a>',
      '</article>'
    ].join("");
  }

  function ciz() {
    if (!kokEl) return;
    kokEl.hidden = !anaSayfaMi();
    if (kokEl.hidden) return;
    var u = kullaniciBilgisi();
    kokEl.innerHTML =
      '<div class="tfyb-ust">' +
        '<span class="tfyb-bas">❄ 2027 · Yılbaşı Kartları</span>' +
        '<div class="tfyb-sec" role="tablist" aria-label="Kart tasarımı">' +
          '<button type="button" class="tfyb-cip' + (aktifStil === "surum" ? " secili" : "") + '" data-tfyb="surum">08 · Sürüm</button>' +
          '<button type="button" class="tfyb-cip' + (aktifStil === "cilt" ? " secili" : "") + '" data-tfyb="cilt">09 · Cilt</button>' +
          '<button type="button" class="tfyb-cip' + (aktifStil === "zaman" ? " secili" : "") + '" data-tfyb="zaman">10 · Zaman</button>' +
        '</div>' +
        '<button type="button" class="tfyb-kapat" data-tfyb-kapat aria-label="Yılbaşı kartlarını gizle">✕</button>' +
      '</div>' +
      '<div class="tfyb-izgara">' + kartlarHtml(u) + '</div>';
  }

  function kur() {
    if (document.getElementById("tfYilbasi2027")) return;
    stilEkle();
    kokEl = document.createElement("section");
    kokEl.id = "tfYilbasi2027";
    kokEl.className = "tfyb";
    kokEl.setAttribute("aria-label", "2027 Yılbaşı Kutlaması");

    var hedef = document.querySelector(".hero") || document.querySelector("main#tepe") || document.querySelector("main");
    if (!hedef) return;
    if (hedef.classList && hedef.classList.contains("hero")) {
      hedef.insertAdjacentElement("afterend", kokEl);
    } else {
      hedef.prepend(kokEl);
    }

    kokEl.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-tfyb]");
      if (btn) {
        aktifStil = btn.getAttribute("data-tfyb");
        ciz();
        return;
      }
      if (e.target.closest("[data-tfyb-kapat]")) {
        try { localStorage.setItem(KAPAT_KEY, "1"); } catch (_) {}
        kokEl.remove();
        kokEl = null;
      }
    });

    ciz();
  }

  window.addEventListener("hashchange", ciz);
  window.addEventListener("tf-hesap-hazir", ciz);
  window.addEventListener("tf-veri-hazir", ciz);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", kur);
  } else {
    kur();
  }
})();
