(function () {
  "use strict";

  const DIL_ANAHTAR = "tf_dil_v1";
  const UYARI_KAPALI = "tf_en_not_kapali_v1";
  const ORIJINAL_METIN = new WeakMap();
  const ORIJINAL_ATTR = new WeakMap();
  let cevirZaman = null;
  let aktifDil = dilOku();
  let veriTrYedek = null;
  let veriEnYuklendi = false;

  const SOZLUK = {
    "Tentiforverse Arşivi": "Tentiforverse Archive",
    "Zaman çizelgesi": "Timeline",
    "Kartpostal": "Postcard",
    "Kilitli kartpostal": "Locked postcard",
    "İsim sistemi": "Naming system",
    "Kyldo yazısı": "Kyldo script",
    "Sözlük": "Glossary",
    "Arşiv": "Archive",
    // Üst menü & İçindekiler
    "☰ Tüm sayfalar": "☰ All pages",
    "Ana sayfa": "Home",
    "Tömye": "Tömye",
    "Bağlar": "Connections",
    "Tömye dünyası": "World of Tömye",
    "Okuma": "Reading",
    "Evren Atölyesi": "Universe Studio",
    "Fan": "Fan",
    "Belgeler": "Documents",
    "Oyunlar": "Games",
    "Testler": "Quizzes",
    "Araçlar": "Tools",
    "Proje": "Project",
    "Sen": "You",
    "Yönetici": "Admin",
    "Keşif": "Explore",
    "Oku": "Read",
    "Oyna": "Play",
    "Üret ve paylaş": "Create & Share",
    "Sen ve araçlar": "You & Tools",
    "Keşif ve arama": "Explore & Search",
    "Karakterler": "Characters",
    "Evren": "Universe",
    "Kayıp": "Loss",
    "Bilinmeyenler": "Unknowns",
    "Aile ağacı": "Family Tree",
    "İlişki ağı": "Relationship Web",
    "Karşılaştır": "Compare",
    "Yankılar": "Echoes",
    "Harita": "Map",
    "Tömye takvimi": "Tömye Calendar",
    "Nereden başlamalı": "Where to Start",
    "Roman": "Novel",
    "Olaylar": "Events",
    "Gece Vardiyası": "Night Shift",
    "Kısa Hikâyeler": "Short Stories",
    "Kütüphane Defteri": "Library Ledger",
    "Evrenini kur": "Build Your Universe",
    "Fan hikâyeleri": "Fan Stories",
    "Fan evrenleri": "Fan Universes",
    "Dosya aç": "Open File",
    "Mektuplar": "Letters",
    "Alıntılar": "Quotes",
    "Yazar notları": "Author Notes",
    "Karakter sohbeti": "Character Chat",
    "Yedi oyun": "Seven Games",
    "Yarışlar": "Contests",
    "Arşiv avı": "Archive Hunt",
    "Kulübün": "Your Club",
    "Okur bulmacaları": "Reader Puzzles",
    "Liderlik": "Leaderboard",
    "Galeri": "Gallery",
    "Oyuna taşı": "Transfer to Game",
    "Hangi karaktersin?": "Which Character Are You?",
    "Kimlik Sınavı": "Identity Test",
    "Dosyalar": "Files",
    "Yapımlar": "Works",
    "Basın kiti": "Press Kit",
    "Yazara sor": "Ask the Author",
    "Hesabın": "Your Account",
    "Arşivci kartın": "Archivist Card",
    "Tömye Yılım": "My Tömye Year",
    "Kart koleksiyonu": "Card Collection",
    "Defterin": "Notebook",
    "Başarımlar": "Achievements",
    "Gizlilik": "Privacy",
    "Yönetici paneli": "Admin Panel",

    // Okur UX modülleri (126-131)
    "Kaldığın yer": "Continue reading",
    "Okuma araçları": "Reading tools",
    "Yedek al": "Download backup",
    "Sonra": "Later",
    "Bir daha gösterme": "Don't show again",
    "Hesap aç": "Create account",
    "Devam et →": "Resume →",
    "Kapat": "Close",
    "↑ Başa": "↑ Top",
    "Ara": "Search",
    "30 saniyelik başlangıç": "30-second start",
    "Tentiforverse büyük; kaybolmadan nereden başlamak istersin?": "Tentiforverse is vast — where would you like to begin?",
    "Kanon hikâyeden başla": "Start with Canon Story",
    "Sıralı okuma rotaları ve bölümler": "Guided reading paths & chapters",
    "Evrenleri gez": "Explore Universes",
    "Tömye, karakterler ve haritalar": "Tömye, characters & maps",
    "Oyun & bulmaca dene": "Try Games & Puzzles",
    "Günün kelimesi ve arşiv oyunları": "Word of the day & archive games",
    "Okunabilirlik & kontrast": "Readability & Contrast",
    "Satır aralığı": "Line height",
    "Sıkı": "Tight",
    "Rahat": "Comfort",
    "Geniş": "Wide",
    "Görünüm ve kontrast": "Theme & Contrast",
    "Normal": "Default",
    "Sepya": "Sepia",
    "Yüksek kontrast": "High contrast",
    "Varsayılana dön": "Reset to defaults",
    "Yeni bölüm haberi": "New chapter alerts",
    "Haber ver": "Notify me",
    "Şimdi değil": "Not now",
    "Sessiz saatler ve kategoriler": "Quiet hours & categories",
    "Sessiz saatleri etkinleştir": "Enable quiet hours",
    "Yeni bölüm ve evren güncellemeleri": "New chapters & universe updates",
    "Günün kelimesi hatırlatması": "Daily word reminder",
    "Genel duyurular": "General announcements",
    "Kartı aç →": "Open card →",
    "Yenile": "Refresh",
    "Bağlantı geri geldi ✓": "Back online ✓",
    "Tentiforverse Şablonu · Üç Parçalı Yapı": "Tentiforverse Template · Three-Part Structure",
    "Kurallar · İçerik · Tanrının İmzası ▾": "Rules · Content · Creator's Mark ▾",
    "1. Kurallar": "1. Rules",
    "2. İçerik": "2. Content",
    "3. Tanrının İmzası": "3. Creator's Mark",
    "Kurallar": "Rules",
    "İçerik": "Content",
    "Tanrının İmzası": "Creator's Mark",
    "Buz altı kayıt": "Beneath the Ice",

    // Atölye & Fan
    "Topluluk yapımı hikâyeler": "Fan Stories",
    "Hikâye yaz": "Write Story",
    "Topluluk yapımı evrenler": "Fan Universes",
    "Taslakların": "Your Drafts",
    "+ Yeni hikâye": "+ New story",
    "+ Yeni evren": "+ New universe",
    "Evren sayfasında aç": "Open in Universe Page",
    "Harita ve gezegenler, oyunlar, roman, çizimler, stil ve para": "Map & planets, games, novel, art, style & currency",
    "Evrenin adı": "Universe name",
    "Kuran (takma ad olabilir)": "Creator (nickname allowed)",
    "Evreni anlat": "Describe your universe",
    "Evren kuralları": "Universe Rules",
    "Kişiler": "Characters",
    "Yerler": "Places",
    "Tarih": "History",
    "Özel alanlar · kendi alanların": "Custom Fields",
    "Takvimin ayları": "Calendar Months",
    "Özel günler": "Special Days",
    "Önizle & Onaya gönder": "Preview & Submit",
    "Yedekle / Dışa aktar ▾": "Backup / Export ▾",
    "Dosya indir": "Download file",
    "Dosya olarak indir": "Download file",
    "Paylaş": "Share",
    "E-posta ile gönder": "Send via email",
    "Taslağı sil": "Delete draft",
    "Emin misin? Sil": "Are you sure? Delete",
    "Emin misin? Kaldır": "Are you sure? Remove",
    "Odak modu": "Focus mode",
    "Odak modundan çık (Esc)": "Exit focus mode (Esc)",
    "Sadece başlık ve metne odaklan (Esc ile çık)": "Focus on title & story only (Esc to exit)",
    "Kaydediliyor…": "Saving…",
    "Taslak bu cihaza kaydediliyor": "Draft is saved to this device",
    "Onaya gönder": "Submit for review",
    "İndir": "Download",
    "Kapak kartı": "Cover card",
    "Bağlantıyı kopyala": "Copy link",
    "Taslaklarıma ekle": "Add to my drafts",
    "Bildir": "Report",
    "Dosya seç": "Choose file",
    "Son açtıkların": "Recently opened",
    "Başlık": "Title",
    "Yazan (takma ad olabilir)": "Author (nickname allowed)",
    "Hangi evrende geçiyor?": "Which universe is it set in?",
    "Etiketler": "Tags",
    "Okura uyarı (isteğe bağlı)": "Content warning (optional)",
    "Kısa özet": "Short summary",
    "Hikâye": "Story",
    "boş": "empty",
    "+ kural ekle": "+ add rule",
    "+ kişi ekle": "+ add character",
    "+ yer ekle": "+ add place",
    "+ olay ekle": "+ add event",
    "+ terim ekle": "+ add term",
    "+ alan ekle": "+ add field",
    "+ belge ekle": "+ add document",
    "+ ay ekle": "+ add month",
    "+ gün ekle": "+ add day",

    // Harita & Genel
    "Tam ekran": "Fullscreen",
    "Katmanlar": "Layers",
    "Gündüz–gece gölgesi": "Day–night shadow",
    "Zaman kaydırıcısı": "Time slider",
    "Karakter yolu": "Character path",
    "Evrenler": "Universes",
    "Yere git…": "Go to place…",
    "Şimdi": "Now",
    "Canlı": "Live",
    "El ile": "Manual",
    "▶ Günü oynat": "▶ Play day",
    "❚❚ Durdur": "❚❚ Pause",
    "Giriş yap": "Sign in",
    "Çıkış": "Sign out",
    "Kaydet": "Save",
    "İptal": "Cancel",
    "Hepsi": "All",
    "Kanon": "Canon",
    "Senin": "Yours",
    "★ Yıldızlı": "★ Starred",
    "Evren ara…": "Search universes…",
    "En çok gezdiğin": "Most visited",
    "— buz altında —": "— beneath the ice —"
  };

  const REGEX_CEVIRI = [
    [/^(\d+) kayıt$/, "$1 items"],
    [/^(\d+) kelime$/, "$1 words"],
    [/^%(\d+) ilerleme$/, "$1% progress"],
    [/^Yazı boyutu \((\d+)%\)$/, "Font size ($1%)"],
    [/^Kaydedildi ✓ \(([^)]+)\)$/, "Saved ✓ ($1)"],
    [/^Bu (.+)i kaldır$/, "Remove this item"]
  ];

  function dilOku() {
    try {
      const p = new URLSearchParams(location.search).get("lang");
      if (p === "en" || p === "tr") {
        localStorage.setItem(DIL_ANAHTAR, p);
        return p;
      }
      const k = localStorage.getItem(DIL_ANAHTAR);
      if (k === "en" || k === "tr") return k;
    } catch {}
    return "tr";
  }

  function metinCevir(trMetin) {
    const temiz = trMetin.trim();
    if (!temiz) return null;
    if (SOZLUK[temiz]) {
      return trMetin.replace(temiz, SOZLUK[temiz]);
    }
    for (let i = 0; i < REGEX_CEVIRI.length; i++) {
      if (REGEX_CEVIRI[i][0].test(temiz)) {
        return trMetin.replace(temiz, temiz.replace(REGEX_CEVIRI[i][0], REGEX_CEVIRI[i][1]));
      }
    }
    return null;
  }

  function atlanacakDugumMu(el) {
    if (!el || !el.tagName) return true;
    return /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE|PRE|SVG)$/.test(el.tagName) || el.closest("[data-tf-ceviri-yok]");
  }

  function domCevir(kok) {
    const hedef = kok || document.body;
    if (!hedef) return;

    const walker = document.createTreeWalker(hedef, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const p = node.parentElement;
      if (!p || atlanacakDugumMu(p)) continue;

      if (aktifDil === "en") {
        const ham = ORIJINAL_METIN.has(node) ? ORIJINAL_METIN.get(node) : node.nodeValue;
        const cev = metinCevir(ham);
        if (cev && node.nodeValue !== cev) {
          if (!ORIJINAL_METIN.has(node)) ORIJINAL_METIN.set(node, ham);
          node.nodeValue = cev;
        }
      } else if (ORIJINAL_METIN.has(node)) {
        const eski = ORIJINAL_METIN.get(node);
        if (node.nodeValue !== eski) node.nodeValue = eski;
      }
    }

    const attrListe = ["placeholder", "aria-label", "title"];
    hedef.querySelectorAll("input, textarea, button, a, select").forEach(function (el) {
      if (el.closest("[data-tf-ceviri-yok]")) return;
      let kayit = ORIJINAL_ATTR.get(el);
      attrListe.forEach(function (attr) {
        const val = el.getAttribute(attr);
        if (!val) return;
        if (aktifDil === "en") {
          const ham = kayit && kayit[attr] !== undefined ? kayit[attr] : val;
          const cev = metinCevir(ham);
          if (cev && val !== cev) {
            kayit = kayit || {};
            if (kayit[attr] === undefined) kayit[attr] = ham;
            ORIJINAL_ATTR.set(el, kayit);
            el.setAttribute(attr, cev);
          }
        } else if (kayit && kayit[attr] !== undefined && val !== kayit[attr]) {
          el.setAttribute(attr, kayit[attr]);
        }
      });
    });
  }

  function veriOverlayUygula(hedef, en) {
    if (!hedef || !en) return;
    if (en.delilik && hedef.delilik) Object.assign(hedef.delilik, en.delilik);
    if (Array.isArray(en.baslangic)) hedef.baslangic = en.baslangic;
    if (Array.isArray(en.tur)) hedef.tur = en.tur;
    if (en.siniflar && hedef.siniflar) {
      Object.keys(en.siniflar).forEach(function (k) {
        if (hedef.siniflar[k]) Object.assign(hedef.siniflar[k], en.siniflar[k]);
      });
    }
    if (en.okumaSirasi && hedef.okumaSirasi) {
      Object.keys(en.okumaSirasi).forEach(function (k) {
        if (hedef.okumaSirasi[k]) Object.assign(hedef.okumaSirasi[k], en.okumaSirasi[k]);
      });
    }
    if (en.karakterler && Array.isArray(hedef.karakterler)) {
      hedef.karakterler.forEach(function (k) {
        const ce = en.karakterler[k.id];
        if (ce) Object.assign(k, ce);
      });
    }
    if (en.evren && Array.isArray(hedef.evren)) {
      hedef.evren.forEach(function (e) {
        const ce = en.evren[e.id];
        if (ce) Object.assign(e, ce);
      });
    }
    if (en.sozluk && Array.isArray(hedef.sozluk)) {
      hedef.sozluk.forEach(function (s) {
        if (en.sozluk[s.terim]) s.tanim = en.sozluk[s.terim];
      });
    }
    if (en.zamanCizelgesi && Array.isArray(hedef.zamanCizelgesi)) {
      hedef.zamanCizelgesi.forEach(function (z) {
        const cz = en.zamanCizelgesi[z.no];
        if (cz) Object.assign(z, cz);
      });
    }
    if (en.yapimlar && Array.isArray(hedef.yapimlar)) {
      hedef.yapimlar.forEach(function (y, i) {
        const cy = Array.isArray(en.yapimlar) ? en.yapimlar[i] : en.yapimlar[y.ad];
        if (cy) Object.assign(y, cy);
      });
    }
    if (Array.isArray(en.bosluklar)) hedef.bosluklar = en.bosluklar;
    if (Array.isArray(en.bilinmeyenler)) hedef.bilinmeyenler = en.bilinmeyenler;
    if (en.haritalar && Array.isArray(hedef.haritalar)) {
      hedef.haritalar.forEach(function (h) {
        const mh = en.haritalar[h.id];
        if (!mh || !Array.isArray(h.yerler)) return;
        h.yerler.forEach(function (y) {
          if (mh[y.id]) y.not = mh[y.id];
        });
      });
    }
  }

  async function veriDilEsitle() {
    if (typeof veri === "undefined" || !veri) return;
    if (!veriTrYedek) {
      try { veriTrYedek = JSON.parse(JSON.stringify(veri)); } catch {}
    }
    if (aktifDil === "tr") {
      if (veriEnYuklendi && veriTrYedek) {
        Object.assign(veri, JSON.parse(JSON.stringify(veriTrYedek)));
        veriEnYuklendi = false;
        typeof arsiviTazele === "function" && arsiviTazele();
      }
      enNotuCiz();
      return;
    }
    try {
      const r = await fetch("/veri.en.json", { cache: "no-cache" });
      if (r.ok) {
        const enVeri = await r.json();
        if (enVeri && typeof enVeri === "object" && veriTrYedek) {
          const temiz = JSON.parse(JSON.stringify(veriTrYedek));
          veriOverlayUygula(temiz, enVeri);
          Object.assign(veri, temiz);
          veriEnYuklendi = true;
          typeof arsiviTazele === "function" && arsiviTazele();
        }
      }
    } catch {}
    enNotuCiz();
  }

  function enNotuCiz() {
    const eski = document.querySelector("#tfEnNot");
    let kapali = false;
    try { kapali = sessionStorage.getItem(UYARI_KAPALI) === "1"; } catch {}
    if (aktifDil !== "en" || veriEnYuklendi || kapali) {
      if (eski) eski.remove();
      return;
    }
    if (eski) return;
    const bar = document.createElement("div");
    bar.id = "tfEnNot";
    bar.className = "tf-en-not";
    bar.setAttribute("data-tf-ceviri-yok", "1");
    bar.innerHTML =
      '<span>Interface is in English · Full lore archive translation is in progress.</span>' +
      '<button type="button" class="tf-en-kapat" data-tf-en-not-kapat aria-label="Dismiss">✕</button>';
    document.body.appendChild(bar);
  }

  function dilDugmesiKur() {
    let btn = document.querySelector("#tfDilBtn");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "tfDilBtn";
      btn.type = "button";
      btn.setAttribute("data-tf-ceviri-yok", "1");
      const tema = document.querySelector("#temaAnahtar");
      if (tema && tema.parentNode) {
        btn.className = "ust-ikon tf-dil-btn";
        tema.parentNode.insertBefore(btn, tema);
      } else {
        btn.className = "tf-dil-btn tf-dil-yuzer";
        document.body.appendChild(btn);
      }
    }
    btn.innerHTML = '<span aria-hidden="true">' + (aktifDil === "en" ? "TR" : "EN") + '</span><span class="tf-ikon-yazi">Dil</span>';
    btn.title = aktifDil === "en" ? "Türkçeye geç" : "Dili değiştir · Switch to English";
    btn.setAttribute("aria-label", btn.title);
  }

  function dilUygula(yeniDil) {
    aktifDil = yeniDil === "en" ? "en" : "tr";
    try { localStorage.setItem(DIL_ANAHTAR, aktifDil); } catch {}
    document.documentElement.lang = aktifDil;
    document.documentElement.setAttribute("data-tf-dil", aktifDil);
    dilDugmesiKur();
    domCevir();
    veriDilEsitle();
    document.dispatchEvent(new CustomEvent("tf-dil-degisti", { detail: { dil: aktifDil } }));
  }

  window.tfDil = function () { return aktifDil; };
  window.tfDilAyarla = dilUygula;

  function zamanlaCevir() {
    if (aktifDil !== "en" || cevirZaman) return;
    cevirZaman = setTimeout(function () {
      cevirZaman = null;
      domCevir();
    }, 120);
  }

  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest("#tfDilBtn")) {
      dilUygula(aktifDil === "en" ? "tr" : "en");
      return;
    }
    if (e.target && e.target.closest && e.target.closest("[data-tf-en-not-kapat]")) {
      try { sessionStorage.setItem(UYARI_KAPALI, "1"); } catch {}
      enNotuCiz();
    }
  });

  window.addEventListener("hashchange", function () { setTimeout(function () { dilDugmesiKur(); domCevir(); }, 180); });
  document.addEventListener("tf-veri-hazir", function () { veriDilEsitle(); setTimeout(function () { dilDugmesiKur(); domCevir(); }, 120); });
  document.addEventListener("DOMContentLoaded", function () {
    document.documentElement.lang = aktifDil;
    document.documentElement.setAttribute("data-tf-dil", aktifDil);
    dilDugmesiKur();
    if (aktifDil === "en") {
      domCevir();
      enNotuCiz();
    }
    if (document.body) {
      new MutationObserver(zamanlaCevir).observe(document.body, { childList: true, subtree: true });
    }
  }, { once: true });
})();
