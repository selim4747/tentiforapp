/* TentiforApp — 2027 Yılbaşı Ana Sayfa Kartları (1:1 Kare + 1080x1080 PNG İndirme) */
(function () {
  "use strict";

  var KAPAT_KEY = "tentiforapp_yilbasi_2027_kapali";
  var BITIS_TARIHI = new Date("2027-01-08T23:59:59+03:00").getTime();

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
    var hashAna = !h || h === "#" || h === "#/" || h === "#/arsiv" || h === "#tepe";
    return yolAna && hashAna;
  }

  function temaRenkleri() {
    var cs = getComputedStyle(document.documentElement);
    var gece = document.documentElement.getAttribute("data-ayar-tema") === "gece";
    var al = function (ad, yedek) { return (cs.getPropertyValue(ad) || "").trim() || yedek; };
    return {
      gece: gece,
      kar: al("--kar", gece ? "#0B1017" : "#F4F9FD"),
      beyaz: al("--beyaz", gece ? "#131A24" : "#FFFFFF"),
      buz: al("--buz", gece ? "#1C2733" : "#DFEDF8"),
      sig: al("--sig", gece ? "#33475C" : "#B8D6EC"),
      deniz: al("--deniz", gece ? "#7FB2DC" : "#1C5C96"),
      murekkep: al("--murekkep", gece ? "#E8EEF4" : "#0A0F14"),
      murekkep2: al("--murekkep-2", gece ? "#9AAABB" : "#3D4A57"),
      onDeniz: gece ? "#0B1017" : "#FFFFFF",
      sicak: gece ? "#E57373" : "#C0392B",
      altin: gece ? "#E5C07B" : "#B8860B"
    };
  }

  function stilEkle() {
    if (document.getElementById("tfYilbasi2027Stil")) return;
    var st = document.createElement("style");
    st.id = "tfYilbasi2027Stil";
    st.textContent = [
      ".tfyb{max-width:var(--en,1080px);margin:16px auto 12px;padding:14px 16px 18px;background:color-mix(in srgb,var(--beyaz) 72%,var(--kar));border:1px solid var(--sig);border-radius:var(--r-kart,16px);box-shadow:var(--rahat-golge,0 8px 24px rgba(13,53,96,.07));--yb-sicak:#C0392B;--yb-altin:#B8860B;--yb-on:#FFFFFF;--yb-kagit:rgba(139,105,20,.03)}",
      "html[data-ayar-tema=gece] .tfyb{--yb-sicak:#E57373;--yb-altin:#E5C07B;--yb-on:#0B1017;--yb-kagit:rgba(168,205,235,.035)}",
      ".tfyb[hidden]{display:none!important}",
      ".tfyb-ust{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid var(--buz)}",
      ".tfyb-bas{font-family:var(--mono);font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--deniz);margin-right:auto}",
      ".tfyb-sec{display:flex;flex-wrap:wrap;gap:6px}",
      ".tfyb-cip{font:600 12px var(--govde);color:var(--murekkep-2);background:var(--beyaz);border:1px solid var(--sig);border-radius:999px;padding:5px 11px;min-height:34px;cursor:pointer;transition:.15s}",
      ".tfyb-cip:hover{border-color:var(--deniz);color:var(--deniz)}",
      ".tfyb-cip.secili{background:var(--deniz);border-color:var(--deniz);color:var(--yb-on)}",
      ".tfyb-kapat{width:34px;height:34px;border-radius:50%;border:1px solid var(--buz);background:var(--beyaz);color:var(--murekkep-2);cursor:pointer;font-size:14px;display:grid;place-items:center}",
      ".tfyb-izgara{display:grid;grid-template-columns:repeat(2,minmax(0,330px));justify-content:center;gap:18px}",
      "@media(max-width:680px){.tfyb{margin:12px 12px 10px;padding:12px 12px 16px}.tfyb-izgara{grid-template-columns:minmax(0,340px)}}",
      ".tfyb-sar{display:flex;flex-direction:column;gap:8px}",
      ".tfyb-k{position:relative;width:100%;aspect-ratio:1/1;border-radius:16px;overflow:hidden;background:var(--beyaz);border:1px solid var(--sig);padding:18px 18px;display:flex;flex-direction:column;justify-content:space-between;color:var(--murekkep);box-shadow:0 10px 24px rgba(13,53,96,.09)}",
      "html[data-ayar-tema=gece] .tfyb-k{box-shadow:0 12px 26px rgba(0,0,0,.42)}",
      ".tfyb-et{font:500 10px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--deniz)}",
      ".tfyb-mk{font:500 9.5px var(--mono);letter-spacing:.13em;text-transform:uppercase;color:var(--murekkep-2)}",
      ".tfyb-bs{font-family:var(--display);font-weight:400;font-size:25px;line-height:1.1;color:var(--murekkep);margin:3px 0 0}",
      ".tfyb-indir{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:40px;padding:8px 12px;border-radius:10px;border:1px solid var(--sig);background:var(--beyaz);color:var(--deniz);font:600 13px var(--govde);cursor:pointer;transition:.15s}",
      ".tfyb-indir:hover{background:var(--deniz);border-color:var(--deniz);color:var(--yb-on)}",
      /* 08 Sürüm Notu */
      ".tfyb-surum{padding:0;border:1.5px solid var(--deniz)}",
      ".tfyb-surum-bas{background:var(--deniz);color:var(--yb-on);padding:15px 18px}",
      ".tfyb-surum-bas .tfyb-et{color:var(--yb-on);opacity:.86}",
      ".tfyb-surum-bas h3{font-family:var(--display);font-weight:400;font-size:24px;line-height:1.1;margin-top:3px;color:var(--yb-on)}",
      ".tfyb-surum-gov{padding:14px 16px 14px;flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:8px}",
      ".tfyb-chips{display:flex;flex-direction:column;gap:7px}",
      ".tfyb-chip{display:flex;align-items:center;gap:8px;padding:7px 10px;background:var(--kar);border:1px solid var(--buz);border-radius:9px;font-size:12.5px;color:var(--murekkep)}",
      ".tfyb-chip i{font-style:normal;font:600 9.5px var(--mono);color:var(--deniz);background:var(--buz);padding:2px 6px;border-radius:5px;flex-shrink:0}",
      /* 09 Kütüphane Cildi */
      ".tfyb-cilt{border-radius:6px 16px 16px 6px;border-left:18px solid var(--deniz);background:repeating-linear-gradient(0deg,var(--yb-kagit) 0,transparent 1px,transparent 4px),var(--beyaz);padding:18px 18px 18px 16px}",
      ".tfyb-cilt::after{content:'';position:absolute;right:0;top:10px;bottom:10px;width:6px;background:repeating-linear-gradient(180deg,var(--sig) 0 1px,transparent 1px 4px);opacity:.6}",
      ".tfyb-bant{position:absolute;left:-18px;top:38%;width:18px;height:40px;background:var(--yb-altin);opacity:.8}",
      ".tfyb-cilt .tfyb-bs{font-style:italic}",
      ".tfyb-sus{font-size:14px;color:var(--sig);letter-spacing:.35em;margin-top:2px}",
      ".tfyb-alinti{font-family:'EB Garamond',Georgia,serif;font-style:italic;font-size:16px;line-height:1.5;color:var(--murekkep-2);border-left:2px solid var(--sig);padding-left:10px;margin-top:8px}",
      /* 10 Zaman Çizelgesi */
      ".tfyb-hat{list-style:none;padding-left:16px;border-left:2px solid var(--sig);display:flex;flex-direction:column;gap:10px;margin:4px 0}",
      ".tfyb-hat li{position:relative}",
      ".tfyb-hat li::before{content:'';position:absolute;left:-22px;top:4px;width:9px;height:9px;border-radius:50%;background:var(--deniz);border:2px solid var(--beyaz);box-shadow:0 0 0 1px var(--deniz)}",
      ".tfyb-hat li.aktif::before{background:var(--yb-sicak);box-shadow:0 0 0 4px color-mix(in srgb,var(--yb-sicak) 26%,transparent)}",
      ".tfyb-hat span{display:block;font:9.5px var(--mono);color:var(--deniz)}",
      ".tfyb-hat b{font-family:var(--display);font-weight:400;font-size:16.5px;display:block;line-height:1.18}",
      ".tfyb-hat small{font-size:11.5px;color:var(--murekkep-2)}"
    ].join("\n");
    document.head.appendChild(st);
  }

  /* ---- 1080x1080 PNG Çizim & İndirme Motoru ---- */
  function rr(ctx, x, y, w, h, r) {
    var rad = typeof r === "number" ? { tl: r, tr: r, br: r, bl: r } : r;
    ctx.beginPath();
    ctx.moveTo(x + rad.tl, y);
    ctx.lineTo(x + w - rad.tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad.tr);
    ctx.lineTo(x + w, y + h - rad.br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad.br, y + h);
    ctx.lineTo(x + rad.bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad.bl);
    ctx.lineTo(x, y + rad.tl);
    ctx.quadraticCurveTo(x, y, x + rad.tl, y);
    ctx.closePath();
  }

  function satirYaz(ctx, metin, x, y, maxW, satirH) {
    var kelimeler = String(metin || "").split(/\s+/);
    var satir = "";
    var curY = y;
    for (var i = 0; i < kelimeler.length; i++) {
      var test = satir ? satir + " " + kelimeler[i] : kelimeler[i];
      if (ctx.measureText(test).width > maxW && satir) {
        ctx.fillText(satir, x, curY);
        satir = kelimeler[i];
        curY += satirH;
      } else {
        satir = test;
      }
    }
    if (satir) ctx.fillText(satir, x, curY);
    return curY + satirH;
  }

  function kartPngIndir(tur, btn) {
    var u = kullaniciBilgisi();
    var c = temaRenkleri();
    var S = 1080;
    var canvas = document.createElement("canvas");
    canvas.width = S;
    canvas.height = S;
    var ctx = canvas.getContext("2d");
    var ozel = tur === "ozel";

    // Zemin
    ctx.fillStyle = c.beyaz;
    ctx.fillRect(0, 0, S, S);

    if (aktifStil === "surum") {
      // Çerçeve & üst bant
      ctx.fillStyle = c.deniz;
      ctx.fillRect(0, 0, S, 270);

      ctx.fillStyle = c.onDeniz;
      ctx.globalAlpha = 0.85;
      ctx.font = '500 28px "DM Mono", monospace';
      ctx.fillText(ozel ? u.kadi.toUpperCase() : "SÜRÜM · V2027.01", 72, 108);
      ctx.globalAlpha = 1;

      ctx.font = '400 72px "Bodoni Moda", Georgia, serif';
      satirYaz(ctx, ozel ? ("Hoş Geldin, " + u.ad) : "Yılbaşınız Kutlu Olsun", 72, 198, S - 144, 78);

      var maddeler = ozel
        ? [["EVREN", u.evren], ["ROZET", "2027 ilk gün girişi"], ["DURUM", "Yeni yılın kutlu olsun!"]]
        : [["+YENİ", "365 sayfalık temiz takvim"], ["✓ARŞİV", "2026 anıları güvenle mühürlendi"], ["★DİLEK", "Bol keşifli, üretken bir 2027"]];

      var y = 345;
      maddeler.forEach(function (m) {
        rr(ctx, 72, y, S - 144, 152, 24);
        ctx.fillStyle = c.kar;
        ctx.fill();
        ctx.strokeStyle = c.buz;
        ctx.lineWidth = 3;
        ctx.stroke();

        rr(ctx, 104, y + 46, 172, 60, 14);
        ctx.fillStyle = c.buz;
        ctx.fill();
        ctx.fillStyle = c.deniz;
        ctx.font = '600 26px "DM Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText(m[0], 190, y + 86);
        ctx.textAlign = "left";

        ctx.fillStyle = c.murekkep;
        ctx.font = '500 34px "Karla", Arial, sans-serif';
        ctx.fillText(m[1], 304, y + 88);
        y += 188;
      });

      ctx.fillStyle = c.murekkep2;
      ctx.font = '500 26px "DM Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(ozel ? ("TENTİFOR · " + u.kadi.toUpperCase() + " · 2027") : "TENTİFOR · 01.01.2027", S / 2, S - 64);
      ctx.textAlign = "left";

      ctx.strokeStyle = c.deniz;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, S - 10, S - 10);
    } else if (aktifStil === "cilt") {
      // Kitap sırtı + altın bant + sağ sayfa çizgileri
      ctx.fillStyle = c.deniz;
      ctx.fillRect(0, 0, 74, S);
      ctx.fillStyle = c.altin;
      ctx.fillRect(0, 390, 74, 150);

      for (var sy = 40; sy < S - 40; sy += 14) {
        ctx.fillStyle = c.sig;
        ctx.globalAlpha = 0.55;
        ctx.fillRect(S - 20, sy, 20, 4);
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = c.deniz;
      ctx.font = '500 28px "DM Mono", monospace';
      ctx.fillText(ozel ? ("ÖZEL CİLT · " + u.kadi.toUpperCase()) : "CİLT MMXXVII · 2027", 136, 128);

      ctx.fillStyle = c.sig;
      ctx.font = '400 44px Georgia, serif';
      ctx.fillText(ozel ? "❧" : "❧   ❧", 136, 192);

      ctx.fillStyle = c.murekkep;
      ctx.font = 'italic 400 76px "Bodoni Moda", Georgia, serif';
      var basSonY = satirYaz(ctx, ozel ? ("Mutlu Yıllar, " + u.ad) : "Yeni Yılınız Kutlu Olsun", 136, 390, S - 220, 88);

      ctx.fillStyle = c.sig;
      ctx.fillRect(136, basSonY + 14, 8, 220);

      ctx.fillStyle = c.murekkep2;
      ctx.font = 'italic 400 44px "EB Garamond", Georgia, serif';
      var alinti = ozel
        ? "“Gündüz yeni yıl dilekleri, gece yine " + u.evren + " notları… 2027 ilhamla dolsun.”"
        : "“Raflarda yepyeni bir cilt açıldı. İlk satırı yazan herkesin yılı güzel geçsin.”";
      satirYaz(ctx, alinti, 174, basSonY + 62, S - 260, 60);

      ctx.fillStyle = c.murekkep2;
      ctx.font = '500 26px "DM Mono", monospace';
      ctx.fillText(ozel ? "TENTİFOR · GÖREVLİ KAYDI · 2027" : "TÖMYE KÜTÜPHANESİ · 01.01.2027", 136, S - 78);
    } else {
      // 10 Zaman Çizelgesi
      ctx.fillStyle = c.deniz;
      ctx.font = '500 28px "DM Mono", monospace';
      ctx.fillText(ozel ? (u.ad.toUpperCase() + " · 2027 HATTI") : "ZAMAN ÇİZGİSİ", 84, 110);

      ctx.fillStyle = c.murekkep;
      ctx.font = '400 72px "Bodoni Moda", Georgia, serif';
      ctx.fillText(ozel ? "2027’ye Geçiş" : "Yeni Yılınız Kutlu Olsun", 84, 198);

      // Dikey zaman hattı
      ctx.strokeStyle = c.sig;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(116, 300);
      ctx.lineTo(116, 860);
      ctx.stroke();

      var adimlar = ozel
        ? [
            { z: "2026 İZİ", b: u.evren, a: "Yılın öne çıkan durağı.", aktif: false },
            { z: "BUGÜN · 01.01.2027", b: "Mutlu Yıllar, " + u.ad, a: "Yeni yılın kutlu olsun!", aktif: true },
            { z: "SIRADAKİ ADIM", b: "Yeni Bölümünü Yaz", a: u.kadi, aktif: false }
          ]
        : [
            { z: "2026 · ARALIK", b: "Eski Yıl Mühürlendi", a: "Bütün hikâyeler arşive işlendi.", aktif: false },
            { z: "2027 · 01 OCAK", b: "Yeni Dönem Başladı", a: "Herkese mutlu, üretken bir yıl.", aktif: true },
            { z: "2027 · İLERİ", b: "Sıradaki Keşif", a: "Yeni haritalar ve maceralar.", aktif: false }
          ];

      var ny = 340;
      adimlar.forEach(function (it) {
        if (it.aktif) {
          ctx.beginPath();
          ctx.arc(116, ny, 28, 0, Math.PI * 2);
          ctx.fillStyle = c.sicak;
          ctx.globalAlpha = 0.24;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.beginPath();
        ctx.arc(116, ny, 16, 0, Math.PI * 2);
        ctx.fillStyle = it.aktif ? c.sicak : c.deniz;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = c.beyaz;
        ctx.stroke();

        ctx.fillStyle = c.deniz;
        ctx.font = '500 26px "DM Mono", monospace';
        ctx.fillText(it.z, 174, ny - 6);

        ctx.fillStyle = c.murekkep;
        ctx.font = '400 50px "Bodoni Moda", Georgia, serif';
        ctx.fillText(it.b, 174, ny + 48);

        ctx.fillStyle = c.murekkep2;
        ctx.font = '400 32px "Karla", Arial, sans-serif';
        ctx.fillText(it.a, 174, ny + 96);

        ny += 215;
      });

      ctx.fillStyle = c.murekkep2;
      ctx.font = '500 26px "DM Mono", monospace';
      ctx.fillText("TENTİFOR · ZAMAN HATTI · 2027", 84, S - 64);

      ctx.strokeStyle = c.sig;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, S - 8, S - 8);
    }

    var dosyaAdi = "tentifor-2027-" + aktifStil + "-" + tur + ".png";
    function bitti() {
      if (!btn) return;
      var eski = btn.textContent;
      btn.textContent = "İndirildi ✓";
      setTimeout(function () { btn.textContent = eski; }, 1600);
    }

    if (canvas.toBlob) {
      canvas.toBlob(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = dosyaAdi;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
        bitti();
      }, "image/png");
    } else {
      var a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = dosyaAdi;
      a.click();
      bitti();
    }
  }

  function kartlarHtml(u) {
    var ad = esc(u.ad), kadi = esc(u.kadi), evren = esc(u.evren);
    var genel = "", ozel = "";

    if (aktifStil === "surum") {
      genel =
        '<article class="tfyb-k tfyb-surum">' +
          '<div class="tfyb-surum-bas"><span class="tfyb-et">Sürüm · v2027.01</span><h3>Yılbaşınız Kutlu Olsun</h3></div>' +
          '<div class="tfyb-surum-gov">' +
            '<div class="tfyb-chips">' +
              '<div class="tfyb-chip"><i>+YENİ</i>365 sayfalık temiz takvim</div>' +
              '<div class="tfyb-chip"><i>✓ARŞİV</i>2026 anıları güvenle mühürlendi</div>' +
              '<div class="tfyb-chip"><i>★DİLEK</i>Bol keşifli, üretken bir 2027</div>' +
            '</div>' +
            '<div class="tfyb-mk" style="text-align:center">TENTİFOR · 01.01.2027</div>' +
          '</div>' +
        '</article>';
      ozel =
        '<article class="tfyb-k tfyb-surum">' +
          '<div class="tfyb-surum-bas"><span class="tfyb-et">' + kadi + '</span><h3>Hoş Geldin, ' + ad + '</h3></div>' +
          '<div class="tfyb-surum-gov">' +
            '<div class="tfyb-chips">' +
              '<div class="tfyb-chip"><i>EVREN</i>' + evren + '</div>' +
              '<div class="tfyb-chip"><i>ROZET</i>2027 ilk gün girişi</div>' +
              '<div class="tfyb-chip"><i>DURUM</i>Yeni yılın kutlu olsun!</div>' +
            '</div>' +
            '<div class="tfyb-mk" style="text-align:center">TENTİFOR · ' + kadi + ' · 2027</div>' +
          '</div>' +
        '</article>';
    } else if (aktifStil === "cilt") {
      genel =
        '<article class="tfyb-k tfyb-cilt">' +
          '<div class="tfyb-bant"></div>' +
          '<div><span class="tfyb-et">Cilt MMXXVII · 2027</span><div class="tfyb-sus">❧ ❧</div></div>' +
          '<div><h3 class="tfyb-bs">Yeni Yılınız Kutlu Olsun</h3><p class="tfyb-alinti">“Raflarda yepyeni bir cilt açıldı. İlk satırı yazan herkesin yılı güzel geçsin.”</p></div>' +
          '<div class="tfyb-mk">TÖMYE KÜTÜPHANESİ · 01.01.2027</div>' +
        '</article>';
      ozel =
        '<article class="tfyb-k tfyb-cilt">' +
          '<div class="tfyb-bant"></div>' +
          '<div><span class="tfyb-et">Özel Cilt · ' + kadi + '</span><div class="tfyb-sus">❧</div></div>' +
          '<div><h3 class="tfyb-bs">Mutlu Yıllar, ' + ad + '</h3><p class="tfyb-alinti">“Gündüz yeni yıl dilekleri, gece yine ' + evren + ' notları… 2027 ilhamla dolsun.”</p></div>' +
          '<div class="tfyb-mk">TENTİFOR · GÖREVLİ KAYDI · 2027</div>' +
        '</article>';
    } else {
      genel =
        '<article class="tfyb-k">' +
          '<div><span class="tfyb-et">Zaman Çizgisi</span><h3 class="tfyb-bs">Yeni Yılınız Kutlu Olsun</h3></div>' +
          '<ol class="tfyb-hat">' +
            '<li><span>2026 · ARALIK</span><b>Eski Yıl Mühürlendi</b><small>Bütün hikâyeler arşive işlendi.</small></li>' +
            '<li class="aktif"><span>2027 · 01 OCAK</span><b>Yeni Dönem Başladı</b><small>Herkese mutlu, üretken bir yıl.</small></li>' +
            '<li><span>2027 · İLERİ</span><b>Sıradaki Keşif</b><small>Yeni haritalar ve maceralar.</small></li>' +
          '</ol>' +
          '<div class="tfyb-mk">TENTİFOR · ZAMAN HATTI · 2027</div>' +
        '</article>';
      ozel =
        '<article class="tfyb-k">' +
          '<div><span class="tfyb-et">' + ad + ' · 2027 HATTI</span><h3 class="tfyb-bs">2027’ye Geçiş</h3></div>' +
          '<ol class="tfyb-hat">' +
            '<li><span>2026 İZİ</span><b>' + evren + '</b><small>Yılın öne çıkan durağı.</small></li>' +
            '<li class="aktif"><span>BUGÜN · 01.01.2027</span><b>Mutlu Yıllar, ' + ad + '</b><small>Yeni yılın kutlu olsun!</small></li>' +
            '<li><span>SIRADAKİ ADIM</span><b>Yeni Bölümünü Yaz</b><small>' + kadi + '</small></li>' +
          '</ol>' +
          '<div class="tfyb-mk">TENTİFOR · KİŞİSEL HAT · 2027</div>' +
        '</article>';
    }

    return (
      '<div class="tfyb-sar">' + genel + '<button type="button" class="tfyb-indir" data-tfyb-indir="genel">⬇ Genel Kartı İndir (PNG)</button></div>' +
      '<div class="tfyb-sar">' + ozel + '<button type="button" class="tfyb-indir" data-tfyb-indir="ozel">⬇ Sana Özel Kartı İndir (PNG)</button></div>'
    );
  }

  function ciz() {
    var ana = anaSayfaMi();
    if (!ana) {
      if (kokEl && kokEl.parentNode) kokEl.parentNode.removeChild(kokEl);
      return;
    }
    if (!kokEl) { kur(); return; }
    kokEl.hidden = false;
    if (!kokEl.parentNode) yerlestir();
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
      '<div class="tfyb-izgara">' + kartlarHtml(kullaniciBilgisi()) + '</div>';
  }

  function yerlestir() {
    if (!kokEl || kokEl.parentNode) return;
    var hedef = document.querySelector(".hero") || document.querySelector("main#tepe") || document.querySelector("main");
    if (!hedef) return;
    if (hedef.classList && hedef.classList.contains("hero")) {
      hedef.insertAdjacentElement("afterend", kokEl);
    } else {
      hedef.prepend(kokEl);
    }
  }

  function kur() {
    if (document.getElementById("tfYilbasi2027")) return;
    stilEkle();
    kokEl = document.createElement("section");
    kokEl.id = "tfYilbasi2027";
    kokEl.className = "tfyb";
    kokEl.setAttribute("aria-label", "2027 Yılbaşı Kutlaması");

    yerlestir();
    if (!kokEl.parentNode) return;

    kokEl.addEventListener("click", function (e) {
      var stilBtn = e.target.closest("[data-tfyb]");
      if (stilBtn) {
        aktifStil = stilBtn.getAttribute("data-tfyb");
        ciz();
        return;
      }
      var indirBtn = e.target.closest("[data-tfyb-indir]");
      if (indirBtn) {
        kartPngIndir(indirBtn.getAttribute("data-tfyb-indir"), indirBtn);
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
  window.addEventListener("popstate", ciz);
  window.addEventListener("tf-hesap-hazir", ciz);
  window.addEventListener("tf-veri-hazir", ciz);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", kur);
  } else {
    kur();
  }
})();
