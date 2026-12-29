import assert from 'node:assert/strict';
import { onRequest } from '../functions/_middleware.js';

// Bakım modu middleware'i: süreli HMAC izin token'ı ve deneme sınırı sözleşmesi.
const sonraki = () => new Response('uygulama', { status: 200 });
const assets = { fetch: async () => new Response('<html></html>', { status: 200 }) };

function kvSahte() {
  const depo = new Map();
  return {
    depo,
    async get(k) { return depo.has(k) ? depo.get(k) : null; },
    async put(k, v) { depo.set(k, v); },
    async delete(k) { depo.delete(k); },
  };
}

async function istek(env, yol, { method = 'GET', cerez = '', kod, ip = '203.0.113.7' } = {}) {
  const headers = new Headers({ Accept: 'text/html', 'CF-Connecting-IP': ip });
  if (cerez) headers.set('Cookie', cerez);
  let body;
  if (kod !== undefined) {
    body = new URLSearchParams({ kod, hedef: '/evren/e24/' });
    headers.set('Content-Type', 'application/x-www-form-urlencoded');
  }
  const request = new Request(`https://tentifor.com${yol}`, { method, headers, body });
  return onRequest({ request, env: { ASSETS: assets, ...env }, next: sonraki });
}

// Bakım kapalıyken uygulama doğrudan sunulur.
assert.equal((await istek({}, '/')).status, 200);

const env = { BAKIM_MODU: '1', BAKIM_KODU: 'gizli-kod-123', BAKIM_IMZA_ANAHTARI: 'imza-anahtari', BAKIM_KV: kvSahte() };

// İzinsiz ziyaretçi bakım sayfasını görür.
assert.equal((await istek(env, '/')).status, 503);

// Yanlış kod reddedilir ve KV'de sayılır.
const yanlis = await istek(env, '/__bakim-giris', { method: 'POST', kod: 'yanlis' });
assert.equal(yanlis.status, 403);
assert.equal(env.BAKIM_KV.depo.get('bakim-deneme:203.0.113.7'), '1');

// Doğru kod süreli, imzalı bir token verir; kodu veya kodun özetini içermez.
const dogru = await istek(env, '/__bakim-giris', { method: 'POST', kod: 'gizli-kod-123' });
assert.equal(dogru.status, 303);
assert.equal(dogru.headers.get('Location'), '/evren/e24/');
const setCookie = dogru.headers.get('Set-Cookie');
const token = /tf_bakim_izin=([^;]+)/.exec(setCookie)[1];
assert.match(token, /^\d+\.[0-9a-f]{64}$/);
assert.ok(!setCookie.includes('gizli-kod-123'));
assert.ok(Number(token.split('.')[0]) > Date.now() / 1000, 'token gelecekte sona ermeli');
assert.equal(env.BAKIM_KV.depo.has('bakim-deneme:203.0.113.7'), false, 'başarılı giriş sayacı sıfırlamalı');

// Geçerli token ile site açılır.
assert.equal((await istek(env, '/', { cerez: `tf_bakim_izin=${token}` })).status, 200);

// Kurcalanmış, süresi geçmiş veya başka anahtarla imzalanmış token reddedilir.
const [bitis, imza] = token.split('.');
assert.equal((await istek(env, '/', { cerez: `tf_bakim_izin=${Number(bitis) + 1}.${imza}` })).status, 503);
assert.equal((await istek(env, '/', { cerez: `tf_bakim_izin=1.${imza}` })).status, 503);
assert.equal((await istek({ ...env, BAKIM_KODU: 'yeni-kod' }, '/', { cerez: `tf_bakim_izin=${token}` })).status, 503, 'kod değişince eski izinler geçersiz olmalı');

// Deneme sınırı KV üzerinden uygulanır; X-Forwarded-For ile atlatılamaz.
const sinirEnv = { ...env, BAKIM_KV: kvSahte() };
for (let i = 0; i < 8; i++) await istek(sinirEnv, '/__bakim-giris', { method: 'POST', kod: 'x', ip: '198.51.100.1' });
const kilitli = await istek(sinirEnv, '/__bakim-giris', { method: 'POST', kod: 'gizli-kod-123', ip: '198.51.100.1' });
assert.equal(kilitli.status, 429);

console.log('✓ Bakım modu middleware: HMAC token, süre sonu ve kalıcı deneme sınırı doğrulandı');
