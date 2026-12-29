const CEREZ = "tf_bakim_izin";
const DENEME_PENCERE_MS = 10 * 60 * 1000;
const MAX_DENEME = 8;
const IZIN_SURESI_SN = 7 * 24 * 60 * 60;
// Yedek sayaç: yalnızca tek isolate içinde geçerlidir. Kalıcı ve isolate'ler arası
// sınırlama için Pages projesine `BAKIM_KV` adlı bir KV namespace bağlayın.
const basarisizDenemeler = new Map();

function istemciIp(request) {
  // Cloudflare her istekte CF-Connecting-IP ekler; istemcinin sahteleyebileceği
  // X-Forwarded-For'a güvenilmez.
  return (request.headers.get("CF-Connecting-IP") || "bilinmiyor").trim();
}
function bellekDenemeleri(ip) {
  const simdi = Date.now();
  const liste = (basarisizDenemeler.get(ip) || []).filter((t) => simdi - t < DENEME_PENCERE_MS);
  if (liste.length) basarisizDenemeler.set(ip, liste);
  else basarisizDenemeler.delete(ip);
  return liste;
}
async function denemeSinirliMi(env, ip) {
  if (env.BAKIM_KV) {
    const sayi = Number(await env.BAKIM_KV.get(`bakim-deneme:${ip}`)) || 0;
    return sayi >= MAX_DENEME;
  }
  return bellekDenemeleri(ip).length >= MAX_DENEME;
}
async function basarisizKaydet(env, ip) {
  if (env.BAKIM_KV) {
    const anahtar = `bakim-deneme:${ip}`;
    const sayi = (Number(await env.BAKIM_KV.get(anahtar)) || 0) + 1;
    await env.BAKIM_KV.put(anahtar, String(sayi), { expirationTtl: DENEME_PENCERE_MS / 1000 });
    return;
  }
  const liste = bellekDenemeleri(ip);
  liste.push(Date.now());
  basarisizDenemeler.set(ip, liste);
}
async function denemeleriSifirla(env, ip) {
  basarisizDenemeler.delete(ip);
  if (env.BAKIM_KV) await env.BAKIM_KV.delete(`bakim-deneme:${ip}`);
}

function kacir(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

function guvenliYol(hedef) {
  const s = String(hedef || "/").trim();
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/__bakim") ? s : "/";
}

function cerezOku(request, ad) {
  const ham = request.headers.get("Cookie") || "";
  for (const parca of ham.split(";")) {
    const i = parca.indexOf("=");
    if (i < 0) continue;
    if (parca.slice(0, i).trim() === ad) {
      try {
        return decodeURIComponent(parca.slice(i + 1).trim());
      } catch {
        return "";
      }
    }
  }
  return "";
}

function onaltilik(tampon) {
  return Array.from(new Uint8Array(tampon))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function kodOzeti(kod) {
  // Girilen kod ile beklenen kodu sabit uzunlukta, sabit zamanlı karşılaştırmak için.
  return onaltilik(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("tf-bakim-kod:" + String(kod))));
}

async function hmac(anahtar, mesaj) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(anahtar)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return onaltilik(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(mesaj)));
}

// Cookie bakım kodunun kendisini veya sabit özetini taşımaz. `BAKIM_IMZA_ANAHTARI`
// tanımlıysa imza ondan, değilse koddan türetilir. Kodu değiştirmek tüm izinleri iptal eder.
function imzaAnahtari(env) {
  return String(env.BAKIM_IMZA_ANAHTARI || "") + "|" + String(env.BAKIM_KODU);
}

async function izinTokeniUret(env) {
  const bitis = Math.floor(Date.now() / 1000) + IZIN_SURESI_SN;
  return `${bitis}.${await hmac(imzaAnahtari(env), "tf-bakim-v2:" + bitis)}`;
}

async function izinTokeniGecerliMi(env, token) {
  const [bitisHam, imza] = String(token || "").split(".");
  const bitis = Number(bitisHam);
  if (!Number.isInteger(bitis) || bitis < Math.floor(Date.now() / 1000) || !imza) return false;
  return esitMi(imza, await hmac(imzaAnahtari(env), "tf-bakim-v2:" + bitis));
}

function esitMi(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let fark = 0;
  for (let i = 0; i < a.length; i++) fark |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return fark === 0;
}

function bakimSayfasi(hata, hedef, durum = 503) {
  const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0B1017">
<title>TentiFor — Bakımdayız</title>
<style>
  :root { color-scheme: light dark; --bg:#F4F9FD; --card:#FFFFFF; --line:#B8D6EC; --ink:#0A0F14; --muted:#3D4A57; --accent:#1C5C96; }
  @media (prefers-color-scheme: dark) {
    :root { --bg:#0B1017; --card:#131A24; --line:#33475C; --ink:#E8EEF4; --muted:#9AAABB; --accent:#7FB2DC; }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 24px;
    background: var(--bg); color: var(--ink);
    font-family: system-ui, -apple-system, Segoe UI, sans-serif;
  }
  main {
    width: 100%; max-width: 440px; padding: 34px 26px; border-radius: 16px; text-align: center;
    background: var(--card); border: 1px solid var(--line);
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.16);
  }
  .etiket {
    margin: 0 0 14px; font-family: ui-monospace, monospace; font-size: 11px;
    letter-spacing: 0.2em; text-transform: uppercase; color: var(--accent);
  }
  h1 {
    margin: 0 0 12px; font-family: Georgia, serif; font-weight: 400;
    font-size: clamp(28px, 6vw, 40px); line-height: 1.15;
  }
  .alt { margin: 0 0 24px; font-size: 14.5px; line-height: 1.55; color: var(--muted); }
  form { display: flex; gap: 8px; }
  input {
    flex: 1; min-width: 0; padding: 12px 14px; border-radius: 8px;
    border: 1px solid var(--line); background: var(--bg); color: var(--ink);
    font: inherit; font-size: 16px;
  }
  input:focus { outline: 2px solid var(--accent); outline-offset: 1px; }
  button {
    padding: 12px 18px; border-radius: 8px; border: 1px solid #1C5C96;
    background: #1C5C96; color: #fff; font: inherit; font-weight: 600;
    cursor: pointer; white-space: nowrap;
  }
  .hata { min-height: 20px; margin: 12px 0 0; font-size: 13px; color: #e05a5a; }
</style>
</head>
<body>
<main>
  <p class="etiket">TentiFor · Bakım Modu</p>
  <h1>Neye baktın? Asıl biz bakımdayız.</h1>
  <p class="alt">Evrenler arası tesisatı yeniliyoruz. Bakım geçiş kodun varsa aşağıdan içeri sızabilirsin.</p>
  <form method="POST" action="/__bakim-giris" autocomplete="off">
    <input type="hidden" name="hedef" value="${kacir(hedef)}">
    <input type="password" name="kod" placeholder="Bakım geçiş kodu" aria-label="Bakım geçiş kodu" required autofocus>
    <button type="submit">Gir</button>
  </form>
  <p class="hata" role="status">${kacir(hata)}</p>
</main>
</body>
</html>`;

  return new Response(html, {
    status: durum,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Retry-After": "3600",
      "Clear-Site-Data": '"cache"',
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

function bakimSwYaniti() {
  const js = `
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith("tentiforapp-")).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: "window" }))
      .then((cs) => cs.forEach((c) => { try { c.navigate(c.url); } catch {} }))
  );
});
`;
  return new Response(js, {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

const SPA_FALLBACK_PATH = /^\/(?:evren|u|okuma-yolu|yasal|ev|karakter|fan|kartpostal|kesif|basla)(?:\/|$)/i;
const STATIC_FILE_PATH = /\.(?:js|mjs|css|json|png|jpe?g|gif|webp|svg|ico|woff2?|ttf|apk|xml|txt|webmanifest|map)$/i;

function isSpaFallbackPath(pathname) {
  if (STATIC_FILE_PATH.test(pathname)) return false;
  return SPA_FALLBACK_PATH.test(pathname);
}

async function serveAppShell(context) {
  const shell = await context.env.ASSETS.fetch(new URL("/", context.request.url));
  const headers = new Headers(shell.headers);
  headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  return new Response(context.request.method === "HEAD" ? null : shell.body, {
    status: 200,
    headers,
  });
}

async function nextWithSpaFallback(context) {
  const response = await context.next();
  if (response.status !== 404) return response;
  if (context.request.method !== "GET" && context.request.method !== "HEAD") return response;
  const pathname = new URL(context.request.url).pathname;
  if (!isSpaFallbackPath(pathname)) return response;
  return serveAppShell(context);
}

const KALICI_ROTA_YONLENDIRMELERI = {
  "/arsiv": "/e24/", "/arsiv/": "/e24/", "/arsiv.html": "/e24/",
  "/topluluk": "/fan/", "/topluluk/": "/fan/", "/topluluk.html": "/fan/",
};

export async function onRequest(context) {
  const { request, env } = context;
  const erkenUrl = new URL(request.url);
  const kaliciHedef = KALICI_ROTA_YONLENDIRMELERI[erkenUrl.pathname];
  if (kaliciHedef && (request.method === "GET" || request.method === "HEAD")) {
    return new Response(null, {
      status: 301,
      headers: { Location: kaliciHedef + erkenUrl.search, "Cache-Control": "no-store" },
    });
  }

  if (String(env.BAKIM_MODU || "") !== "1" || !env.BAKIM_KODU) {
    return nextWithSpaFallback(context);
  }

  const url = new URL(request.url);
  const yol = url.pathname;
  const secure = url.protocol === "https:" ? "; Secure" : "";

  if (yol === "/favicon.ico" || yol.startsWith("/ikon/") || yol.startsWith("/.well-known/")) {
    return nextWithSpaFallback(context);
  }

  if (yol === "/__bakim-giris" && request.method === "POST") {
    const ip = istemciIp(request);
    if (await denemeSinirliMi(env, ip)) {
      return bakimSayfasi("Çok fazla deneme. 10 dakika sonra tekrar dene.", "/", 429);
    }
    let form;
    try {
      form = await request.formData();
    } catch {
      return bakimSayfasi("İstek okunamadı.", "/", 400);
    }
    const girilen = String(form.get("kod") || "").trim();
    const hedef = guvenliYol(form.get("hedef"));

    if (esitMi(await kodOzeti(girilen), await kodOzeti(env.BAKIM_KODU))) {
      await denemeleriSifirla(env, ip);
      return new Response(null, {
        status: 303,
        headers: {
          Location: hedef,
          "Set-Cookie": `${CEREZ}=${await izinTokeniUret(env)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${IZIN_SURESI_SN}${secure}`,
          "Cache-Control": "no-store",
        },
      });
    }
    await basarisizKaydet(env, ip);
    await new Promise((r) => setTimeout(r, 400));
    return bakimSayfasi("Kod tutmadı, hâlâ bakımdayız.", hedef, 403);
  }

  if (yol === "/__bakim-cikis") {
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } });
    }
    return new Response(null, {
      status: 303,
      headers: {
        Location: "/",
        "Set-Cookie": `${CEREZ}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
        "Cache-Control": "no-store",
      },
    });
  }

  if (await izinTokeniGecerliMi(env, cerezOku(request, CEREZ))) {
    return nextWithSpaFallback(context);
  }

  if (yol === "/sw.js") {
    return bakimSwYaniti();
  }

  const accept = request.headers.get("Accept") || "";
  const isNav = request.headers.get("Sec-Fetch-Mode") === "navigate" || accept.includes("text/html");
  if (isNav) {
    return bakimSayfasi("", guvenliYol(url.pathname + url.search), 503);
  }

  return new Response(
    JSON.stringify({ durum: "bakimda", mesaj: "Neye baktın? Asıl biz bakımdayız." }),
    {
      status: 503,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "Retry-After": "3600",
      },
    }
  );
}
