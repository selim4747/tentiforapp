/* Tentiforverse 5.0 — kişisel kütüphane, çevrimdışı okuma ve mobil araç merkezi */
(function () {
  "use strict";
  const NS = "tentiforapp_v50_";
  const KEYS = { notes: NS + "notlar", favs: NS + "favoriler", lists: NS + "okuma_listesi", resume: NS + "devam", offline: NS + "cevrimdisi" };
  const esc = (v) => typeof kacir === "function" ? kacir(String(v ?? "")) : String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const read = (key, fallback) => { try { const x = JSON.parse(localStorage.getItem(key)); return x ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const route = () => {
    try { if (typeof rota === "function") return String(rota() || "#/"); } catch {}
    return String(location.hash || (location.pathname && location.pathname !== "/" ? "#" + location.pathname : "#/"));
  };
  const title = () => String(document.querySelector("h1, h2, .sayfa-baslik")?.textContent || route()).trim().slice(0, 120);
  const current = () => ({ url: route(), title: title(), time: new Date().toISOString() });
  const isMobile = () => window.matchMedia?.("(max-width: 800px)").matches || document.documentElement.classList.contains("uygulama-modu") || /Android|iPhone|iPad/i.test(navigator.userAgent);
  const buzz = () => { try { if (window.TentiforKopru?.titret) window.TentiforKopru.titret(12); else navigator.vibrate?.(12); } catch {} };

  function style() {
    if (document.getElementById("v50Stil")) return;
    const s = document.createElement("style"); s.id = "v50Stil";
    s.textContent = `
      #v50Panel{position:fixed;inset:0;z-index:1000;background:rgba(10,25,40,.72);display:grid;place-items:center;padding:16px;touch-action:auto}
      #v50Panel[hidden]{display:none}.v50-kutu{width:min(720px,100%);max-height:92vh;overflow:auto;background:var(--zemin,#fff);color:var(--yazi,#152536);border-radius:18px;padding:20px;box-shadow:0 20px 60px #0005}.v50-ust{display:flex;justify-content:space-between;align-items:center;gap:12px}.v50-ust h2{margin:0}.v50-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:14px 0}.v50-grid button,.v50-eylem{min-height:44px}.v50-liste{display:grid;gap:8px;margin-top:10px}.v50-kart{border:1px solid #cad5df;border-radius:10px;padding:10px}.v50-kart a{font-weight:700}.v50-kart small{display:block;opacity:.7}.v50-not{width:100%;min-height:90px;box-sizing:border-box}.v50-durum{display:block;min-height:22px}.v50-durum.iyi{color:#18794e}.v50-durum.kotu{color:#b42318}.v50-menu{border-top:1px solid #ffffff22;margin-top:8px;padding-top:8px}.v50-ayrac{opacity:.65;font-size:.8em;padding:8px 0}
      html.v50-okuma body{background:#faf7ef}html.v50-okuma #icerik,html.v50-okuma main{max-width:760px!important;margin-left:auto!important;margin-right:auto!important}html.v50-okuma .v50-okuma-kontrol{position:fixed;top:12px;right:12px;z-index:60}
    `; document.head.appendChild(s);
  }
  function panelKapat() {
    const p = document.getElementById("v50Panel");
    if (!p) return;
    const geri = p._tfOncekiOdak;
    p.remove();
    if (geri && geri.focus) try { geri.focus(); } catch {}
  }
  function panel() {
    let p = document.getElementById("v50Panel");
    if (p) { p.hidden = false; render(); return; }
    const oncekiOdak = document.activeElement;
    p = document.createElement("div"); p.id = "v50Panel"; p.hidden = false; p.setAttribute("role", "dialog"); p.setAttribute("aria-modal", "true"); p._tfOncekiOdak = oncekiOdak;
    p.innerHTML = '<div class="v50-kutu"><div class="v50-ust"><h2>TentiFor Kütüphanem</h2><button class="pencere-kapat" data-v50-kapat aria-label="Kapat">✕</button></div><div id="v50Icerik"></div></div>';
    p.addEventListener("click", (e) => { if (e.target === p) panelKapat(); });
    p.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const list = Array.from(p.querySelectorAll('button,a[href],input,textarea,select,[tabindex]:not([tabindex="-1"])')).filter((el) => el.offsetParent !== null);
      if (!list.length) return;
      if (e.shiftKey && document.activeElement === list[0]) { e.preventDefault(); list[list.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === list[list.length - 1]) { e.preventDefault(); list[0].focus(); }
    });
    document.body.appendChild(p); render();
    const kapat = p.querySelector("[data-v50-kapat]"); if (kapat) try { kapat.focus({ preventScroll: true }); } catch { kapat.focus(); }
  }
  function render() {
    const box = document.getElementById("v50Icerik"); if (!box) return;
    const favs = read(KEYS.favs, []), notes = read(KEYS.notes, []), lists = read(KEYS.lists, []), resume = read(KEYS.resume, null), offline = read(KEYS.offline, null), here = route();
    const fav = favs.some((x) => x.url === here), listed = lists.some((x) => x.url === here), reading = document.documentElement.classList.contains("v50-okuma");
    box.innerHTML = `<p class="oyun-not">Kişisel kütüphane: internet yokken daha önce hazırladığın içeriği aç, notlarını cihazda sakla, dinle ve kaldığın yere dön.</p>
      <div class="v50-grid"><button class="dugme${fav ? " dugme-sade" : ""}" data-v50-fav>${fav ? "★ Favorilerden çıkar" : "☆ Bu sayfayı favorile"}</button><button class="dugme${listed ? " dugme-sade" : ""}" data-v50-list>${listed ? "✓ Okuma listesinden çıkar" : "+ Okuma listesine ekle"}</button><button class="dugme" data-v50-share>Paylaş / bağlantı kopyala</button><button class="dugme" data-v50-offline>Çevrimdışı paketi hazırla</button><button class="dugme" data-v50-read>${reading ? "Okuma modunu kapat" : "Tam ekran okuma modu"}</button><button class="dugme" data-v50-speak>Sesli oku / durdur</button>${resume ? '<button class="dugme" data-v50-resume>Kaldığın yere dön</button>' : ""}</div>
      <div class="kutu-y"><b>Bu sayfaya kişisel not</b><textarea class="kod-giris v50-not" id="v50Not" placeholder="Bu evren, bölüm veya fikir hakkında notun…">${esc((notes.find((x) => x.url === here) || {}).text || "")}</textarea><button class="dugme dugme-sade" data-v50-not-kaydet>Notu kaydet</button><span class="v50-durum" id="v50Durum"></span></div>
      <div class="kutu-y"><b>Yedek ve cihaz araçları</b><div class="v50-grid"><button class="dugme dugme-sade" data-v50-export>Notları ve favorileri indir</button><button class="dugme dugme-sade" data-v50-import>Yedeği içe aktar</button><input type="file" id="v50ImportFile" accept="application/json,.json" hidden></div><span class="v50-durum" id="v50BackupDurum"></span></div>
      <div class="kutu-y"><b>Favoriler</b><div class="v50-liste">${favs.length ? favs.slice().reverse().map((x) => `<div class="v50-kart"><a href="${esc(x.url)}" data-v50-kapat>${esc(x.title || x.url)}</a><small>${esc(x.url)}</small></div>`).join("") : '<span class="oyun-not">Henüz favori yok.</span>'}</div></div>
      <div class="kutu-y"><b>Okuma listesi</b><div class="v50-liste">${lists.length ? lists.slice().reverse().map((x) => `<div class="v50-kart"><a href="${esc(x.url)}" data-v50-kapat>${esc(x.title || x.url)}</a><small>${esc(x.url)}</small></div>`).join("") : '<span class="oyun-not">Okuma listesi boş.</span>'}</div></div>
      <div class="kutu-y"><b>Son kaldığın yer</b>${resume ? `<div class="v50-kart"><a href="${esc(resume.url)}" data-v50-kapat>${esc(resume.title)}</a><small>${new Date(resume.time).toLocaleString("tr-TR")}</small></div>` : '<span class="oyun-not">Henüz kayıt yok.</span>'}</div>
      <p class="oyun-not">${offline ? `Çevrimdışı paket son hazırlandı: ${new Date(offline.time).toLocaleString("tr-TR")}` : "Çevrimdışı paket henüz hazırlanmadı."}</p>`;
  }
  function status(text, good, id = "v50Durum") { const e = document.getElementById(id); if (e) { e.textContent = text; e.className = "v50-durum " + (good ? "iyi" : "kotu"); } }
  function favToggle() { const list = read(KEYS.favs, []), c = current(), i = list.findIndex((x) => x.url === c.url); i >= 0 ? list.splice(i, 1) : list.push(c); write(KEYS.favs, list.slice(-100)); buzz(); render(); }
  function listToggle() { const list = read(KEYS.lists, []), c = current(), i = list.findIndex((x) => x.url === c.url); i >= 0 ? list.splice(i, 1) : list.push(c); write(KEYS.lists, list.slice(-100)); buzz(); render(); }
  function noteSave() { const text = String(document.getElementById("v50Not")?.value || "").trim(), list = read(KEYS.notes, []), c = current(), i = list.findIndex((x) => x.url === c.url); if (!text) { if (i >= 0) list.splice(i, 1); } else { const n = { ...c, text: text.slice(0, 4000) }; i >= 0 ? list[i] = n : list.push(n); } write(KEYS.notes, list.slice(-100)); status(text ? "Not cihazına kaydedildi." : "Not silindi.", true); }
  async function share() { const c = current(), data = { title: c.title, text: "TentiFor: " + c.title, url: location.href }; try { if (window.TentiforKopru?.paylas) await window.TentiforKopru.paylas(data); else if (navigator.share) await navigator.share(data); else { await navigator.clipboard?.writeText(location.href); status("Bağlantı panoya kopyalandı.", true); } } catch (e) { if (e?.name !== "AbortError") status("Paylaşım açılamadı.", false); } }
  function readingMode() { const on = document.documentElement.classList.toggle("v50-okuma"); if (on) { const b = document.createElement("button"); b.className = "dugme v50-okuma-kontrol"; b.dataset.v50Read = "1"; b.textContent = "Okuma modundan çık"; document.body.appendChild(b); } else document.querySelector(".v50-okuma-kontrol")?.remove(); buzz(); render(); }
  function speak() { if (!("speechSynthesis" in window)) { status("Bu cihaz sesli okumayı desteklemiyor.", false); return; } if (speechSynthesis.speaking) { speechSynthesis.cancel(); status("Sesli okuma durduruldu.", true); return; } const root = document.querySelector("main, #icerik, #sayfa, body"), text = String(root?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 12000); if (!text) return; const u = new SpeechSynthesisUtterance(text); u.lang = "tr-TR"; u.rate = 0.95; speechSynthesis.speak(u); status("Sesli okuma başladı.", true); }
  async function offlinePack() { status("Çevrimdışı paket hazırlanıyor…", true); const urls = ["/", "/index.html", "/veri.json", "/manifest.webmanifest", "/sw.js", "/js/paket-1.js", "/js/paket-2.js", "/js/paket-3.js", "/js/paket-4.js", "/js/core/99-v50-mobil.js", "/css/style.css", "/ikon/ikon-192.png"]; try { if (!("caches" in window)) throw new Error("cache yok"); const c = await caches.open("tf-v50-offline"); await Promise.all(urls.map(async (u) => { try { const r = await fetch(u, { cache: "no-cache" }); if (r.ok) await c.put(u, r); } catch {} })); write(KEYS.offline, { time: new Date().toISOString(), count: urls.length }); status("Çevrimdışı paket hazır. İnternet yokken daha önceki içerikler açılabilir.", true); render(); } catch { status("Çevrimdışı paket hazırlanamadı.", false); } }
  function exportBackup() { const data = { surum: "5.0.0", tarih: new Date().toISOString(), notlar: read(KEYS.notes, []), favoriler: read(KEYS.favs, []), okuma_listesi: read(KEYS.lists, []), devam: read(KEYS.resume, null) }; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })); a.download = "tentifor-yedek.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); status("Yedek dosyası hazırlandı.", true, "v50BackupDurum"); }
  function importBackup() { document.getElementById("v50ImportFile")?.click(); }
  async function importFile(file) { try { const d = JSON.parse(await file.text()); if (!d || !Array.isArray(d.notlar) || !Array.isArray(d.favoriler)) throw new Error("geçersiz"); write(KEYS.notes, d.notlar.slice(-100)); write(KEYS.favs, d.favoriler.slice(-100)); write(KEYS.lists, Array.isArray(d.okuma_listesi) ? d.okuma_listesi.slice(-100) : []); if (d.devam) write(KEYS.resume, d.devam); render(); status("Yedek içe aktarıldı.", true, "v50BackupDurum"); } catch { status("Yedek dosyası okunamadı.", false, "v50BackupDurum"); } }
  function menuButton() { if (!isMobile() || document.querySelector("[data-v50-ac]")) return; const menu = document.querySelector(".mm-eylemler"); if (menu) { const b = document.createElement("button"); b.className = "mm-eylem v50-menu"; b.dataset.v50Ac = "1"; b.innerHTML = '<span aria-hidden="true">▣</span> Kütüphanem · notlar ve çevrimdışı'; menu.appendChild(b); } }
  document.addEventListener("change", (e) => { if (e.target?.id === "v50ImportFile" && e.target.files?.[0]) importFile(e.target.files[0]); });
  document.addEventListener("click", (e) => { const t = e.target.closest?.("[data-v50-ac], [data-v50-kapat], [data-v50-fav], [data-v50-list], [data-v50-share], [data-v50-offline], [data-v50-read], [data-v50-speak], [data-v50-resume], [data-v50-not-kaydet], [data-v50-export], [data-v50-import]"); if (!t) return; if (t.hasAttribute("data-v50-ac")) { e.preventDefault(); panel(); return; } if (t.hasAttribute("data-v50-kapat")) { if (t.closest("#v50Panel")) { panelKapat(); return; } return; } if (t.hasAttribute("data-v50-fav")) favToggle(); else if (t.hasAttribute("data-v50-list")) listToggle(); else if (t.hasAttribute("data-v50-share")) share(); else if (t.hasAttribute("data-v50-offline")) offlinePack(); else if (t.hasAttribute("data-v50-read")) readingMode(); else if (t.hasAttribute("data-v50-speak")) speak(); else if (t.hasAttribute("data-v50-resume")) { const r = read(KEYS.resume, null); if (r?.url) { panelKapat(); if (typeof rotaGit === "function") rotaGit(r.url); else location.hash = r.url.replace(/^.*#/, "#"); } } else if (t.hasAttribute("data-v50-not-kaydet")) noteSave(); else if (t.hasAttribute("data-v50-export")) exportBackup(); else if (t.hasAttribute("data-v50-import")) importBackup(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") panelKapat(); });
  window.addEventListener("hashchange", () => { write(KEYS.resume, current()); setTimeout(menuButton, 100); });
  window.addEventListener("popstate", () => { write(KEYS.resume, current()); setTimeout(menuButton, 100); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") write(KEYS.resume, current()); });
  document.addEventListener("DOMContentLoaded", () => { style(); setTimeout(menuButton, 800); write(KEYS.resume, current()); });
  window.TentiforV50 = { open: panel, offlinePack, current, readingMode, speak, exportBackup };
})();
