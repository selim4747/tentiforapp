import { createClient } from 'npm:@supabase/supabase-js@2';
import { SignJWT, importPKCS8, importJWK } from 'npm:jose@5';

const cors = {
  'Access-Control-Allow-Origin': 'https://tentifor.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json; charset=utf-8',
};

function cevap(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: cors });
}

function secretMetni(raw: string) {
  let value = String(raw || '').trim();
  if (value.startsWith('{')) {
    try {
      const parsed = JSON.parse(value);
      value = String(parsed.private_key || parsed.privateKey || value);
    } catch {}
  }
  if (value.startsWith('"') && value.endsWith('"')) {
    try { value = JSON.parse(value); } catch { value = value.slice(1, -1); }
  }
  return value.replace(/\\r?\\n/g, '\n').replace(/\r/g, '').trim();
}

function b64urlDecode(str: string): Uint8Array {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64 + '==='.slice((b64.length + 3) % 4);
  const bin = atob(pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function b64urlEncode(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function concatBytes(...arrays: Uint8Array[]): Uint8Array {
  const total = arrays.reduce((n, a) => n + a.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) { out.set(a, offset); offset += a.length; }
  return out;
}

async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number): Promise<Uint8Array> {
  const prkKey = await crypto.subtle.importKey('raw', salt.length ? salt : new Uint8Array(32), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const prk = new Uint8Array(await crypto.subtle.sign('HMAC', prkKey, ikm));
  const okmKey = await crypto.subtle.importKey('raw', prk, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const okm = new Uint8Array(await crypto.subtle.sign('HMAC', okmKey, concatBytes(info, new Uint8Array([1]))));
  return okm.slice(0, len);
}

async function webPushGonder(
  sub: { endpoint: string; p256dh: string; auth: string },
  payloadText: string,
  vapidPublic: string,
  vapidPrivate: string,
) {
  const aud = new URL(sub.endpoint).origin;
  const pubBytes = b64urlDecode(vapidPublic);
  if (pubBytes.length !== 65 || pubBytes[0] !== 4) throw new Error('VAPID public key geçersiz');
  const x = b64urlEncode(pubBytes.slice(1, 33));
  const y = b64urlEncode(pubBytes.slice(33, 65));
  const d = b64urlEncode(b64urlDecode(vapidPrivate));

  const vapidKey = await importJWK({ kty: 'EC', crv: 'P-256', x, y, d }, 'ES256');
  const jwt = await new SignJWT({ aud, sub: 'https://tentifor.com' })
    .setProtectedHeader({ typ: 'JWT', alg: 'ES256' })
    .setExpirationTime('12h')
    .sign(vapidKey);

  // RFC 8291 aes128gcm payload şifrelemesi
  const uaPublic = b64urlDecode(sub.p256dh);
  const authSecret = b64urlDecode(sub.auth);
  const userKey = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const localPair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', localPair.publicKey));
  const sharedSecret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: userKey }, localPair.privateKey, 256));

  const enc = new TextEncoder();
  const keyInfo = concatBytes(enc.encode('WebPush: info\0'), uaPublic, asPublic);
  const ikm = await hkdf(authSecret, sharedSecret, keyInfo, 32);

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);

  const plaintext = concatBytes(enc.encode(payloadText), new Uint8Array([2]));
  const aesKey = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aesKey, plaintext));

  const header = new Uint8Array(21 + asPublic.length);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, 4096, false);
  header[20] = asPublic.length;
  header.set(asPublic, 21);

  const body = concatBytes(header, ciphertext);
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `vapid t=${jwt}, k=${vapidPublic}`,
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      'TTL': '86400',
    },
    body,
  });

  if (!res.ok) {
    throw Object.assign(new Error(`Push ${res.status}`), { statusCode: res.status });
  }
}

async function fcmAccessToken(email: string, privateKey: string) {
  const normalized = secretMetni(privateKey);
  const begin = normalized.indexOf('-----BEGIN PRIVATE KEY-----');
  const end = normalized.indexOf('-----END PRIVATE KEY-----');
  const pem = begin >= 0 && end >= begin
    ? normalized.slice(begin, end + '-----END PRIVATE KEY-----'.length) + '\n'
    : normalized;
  const key = await importPKCS8(pem, 'RS256');
  const assertion = await new SignJWT({ scope: 'https://www.googleapis.com/auth/firebase.messaging' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .setIssuer(email)
    .setAudience('https://oauth2.googleapis.com/token')
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(key);
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  const json = await response.json();
  if (!response.ok || !json.access_token) throw new Error('FCM OAuth token alınamadı');
  return String(json.access_token);
}

async function fcmGonder(projectId: string, accessToken: string, token: string, baslik: string, metin: string, adres: string) {
  const response = await fetch(`https://fcm.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/messages:send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: {
        token,
        notification: { title: baslik, body: metin },
        data: { adres, tur: 'kisisel' },
        android: {
          priority: 'HIGH',
          notification: { channel_id: 'tentiforapp', sound: 'default', visibility: 'PUBLIC' },
        },
      },
    }),
  });
  const body = await response.text();
  if (!response.ok) {
    const stale = response.status === 404 || /UNREGISTERED|registration-token-not-registered|INVALID_ARGUMENT/i.test(body);
    throw Object.assign(new Error(body || `FCM ${response.status}`), { stale });
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return cevap({ durum: 'hata', mesaj: 'POST gerekli' }, 405);

  try {
    const auth = req.headers.get('Authorization') || '';
    const token = auth.replace(/^Bearer\s+/i, '').trim();
    if (!token) return cevap({ durum: 'hata', mesaj: 'giriş gerekli' }, 401);

    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const vapidPublic = secretMetni(Deno.env.get('VAPID_PUBLIC_KEY') || '');
    const vapidPrivate = secretMetni(Deno.env.get('VAPID_PRIVATE_KEY') || '');
    const firebaseProject = secretMetni(Deno.env.get('FIREBASE_PROJECT_ID') || '');
    const firebaseEmail = secretMetni(Deno.env.get('FIREBASE_CLIENT_EMAIL') || '');
    const firebasePrivateKey = Deno.env.get('FIREBASE_PRIVATE_KEY') || '';
    const fcmHazir = !!(firebaseProject && firebaseEmail && firebasePrivateKey);

    if (!supabaseUrl || !anonKey || !serviceKey) return cevap({ durum: 'hata', mesaj: 'Sunucu yapılandırması eksik' }, 500);

    const authClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false } });
    const { data: kullanici, error: kullaniciHatasi } = await authClient.auth.getUser(token);
    if (kullaniciHatasi || !kullanici.user) return cevap({ durum: 'hata', mesaj: 'giriş gerekli' }, 401);

    const adminClient = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: adminMi, error: adminHatasi } = await authClient.rpc('tam_yonetici_mi');
    if (adminHatasi || adminMi !== true) return cevap({ durum: 'yetki' }, 403);

    const body = await req.json();
    const baslik = String(body.baslik || '').trim().slice(0, 80);
    const metin = String(body.metin || '').trim().slice(0, 200);
    const adres = String(body.adres || '#/sen').trim().slice(0, 280) || '#/sen';
    const uygulamaAdresi = adres.includes('#/') ? adres.slice(adres.indexOf('#/')) : '#/sen';
    const hedefKullanici = String(body.hedefKullanici || '').trim().toLowerCase().slice(0, 20);
    if (!baslik) return cevap({ durum: 'hata', mesaj: 'Başlık boş olamaz' }, 400);

    let hedefId: string | null = null;
    if (hedefKullanici) {
      const { data: profil, error: profilHatasi } = await adminClient.from('profiller').select('id').eq('kullanici_adi', hedefKullanici).maybeSingle();
      if (profilHatasi) return cevap({ durum: 'hata', mesaj: 'Kullanıcı aranamadı' }, 500);
      if (!profil) return cevap({ durum: 'hedef_yok', mesaj: '@' + hedefKullanici + ' bulunamadı' }, 404);
      hedefId = profil.id;
    }

    let uygulama = 0;
    if (hedefId) {
      const { error: uygulamaHatasi } = await adminClient.from('kullanici_bildirimleri').insert({ kullanici: hedefId, metin: `${baslik}: ${metin}`.slice(0, 400), baglanti: uygulamaAdresi });
      if (uygulamaHatasi) return cevap({ durum: 'hata', mesaj: 'Uygulama bildirimi kaydedilemedi' }, 500);
      uygulama = 1;
    }

    let gonderilen = 0, fcmGonderilen = 0, silinen = 0, fcmSilinen = 0, hata = 0;
    let webPushKuruldu = false;
    let webPushYapilandirmaHatasi = '';
    if (vapidPublic && vapidPrivate) {
      const query = adminClient.from('bildirim_abonelikleri').select('endpoint,p256dh,auth,kullanici');
      const { data: abonelikler, error: abonelikHatasi } = hedefId ? await query.eq('kullanici', hedefId) : await query;
      if (abonelikHatasi) return cevap({ durum: 'hata', mesaj: 'Web abonelikleri okunamadı' }, 500);
      webPushKuruldu = true;
      const payload = JSON.stringify({ baslik, metin, adres: uygulamaAdresi });
      for (const abonelik of abonelikler || []) {
        try { await webPushGonder(abonelik, payload, vapidPublic, vapidPrivate); gonderilen++; }
        catch (error) {
          hata++;
          const durum = Number((error as { statusCode?: number })?.statusCode || 0);
          if (durum === 404 || durum === 410) {
            await adminClient.from('bildirim_abonelikleri').delete().eq('endpoint', abonelik.endpoint);
            silinen++;
          } else if (!webPushYapilandirmaHatasi) {
            webPushYapilandirmaHatasi = error instanceof Error ? error.message : String(error);
          }
        }
      }
    }

    if (fcmHazir) {
      const query = adminClient.from('bildirim_cihazlari').select('token,kullanici').eq('aktif', true);
      const { data: cihazlar, error: cihazHatasi } = hedefId ? await query.eq('kullanici', hedefId) : await query;
      if (cihazHatasi) return cevap({ durum: 'hata', mesaj: 'Android cihazları okunamadı' }, 500);
      if ((cihazlar || []).length) {
        const fcmToken = await fcmAccessToken(firebaseEmail, firebasePrivateKey);
        for (const cihaz of cihazlar || []) {
          try { await fcmGonder(firebaseProject, fcmToken, cihaz.token, baslik, metin, uygulamaAdresi); fcmGonderilen++; }
          catch (error) { hata++; if ((error as { stale?: boolean })?.stale) { await adminClient.from('bildirim_cihazlari').delete().eq('token', cihaz.token); fcmSilinen++; } }
        }
      }
    }

    const herhangiBirKanal = webPushKuruldu || fcmHazir;
    if (!herhangiBirKanal && !uygulama) return cevap({ durum: 'hata', mesaj: 'Web Push veya FCM yapılandırması eksik' }, 500);
    return cevap({ durum: 'tamam', gonderilen, fcmGonderilen, uygulama, silinen, fcmSilinen, hata, hedef: hedefKullanici || 'herkes', fcmYapilandirilmamis: !fcmHazir, webPushYapilandirmaHatasi: webPushYapilandirmaHatasi || null });
  } catch (error) {
    return cevap({ durum: 'hata', mesaj: error instanceof Error ? error.message : String(error) }, 400);
  }
});
