// Gerçek kimlik/imza doğrulaması ve iş akışı eklenene kadar uç fail-closed kalır.
const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': 'https://tentifor.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin'
};
const json = (body: Record<string, unknown>, status: number) =>
  new Response(JSON.stringify(body), { status, headers });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return json({ durum: 'yontem_desteklenmiyor' }, 405);
  return json({ durum: 'yapilandirilmadi', mesaj: 'Webhook doğrulaması henüz yapılandırılmadı.' }, 501);
});
