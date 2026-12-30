import assert from 'node:assert/strict';
import {
  handleMaceraRequest,
  bellekMaceraDepo,
  rateLimitSifirla
} from '../worker/tentimacera.js';
import { tursoMaceraDepoOlustur } from '../worker/tentimacera-anon.js';

const depo = bellekMaceraDepo();
const env = { RATE_LIMIT_MAX: '1000' };

async function cagir(govde, { bilet = null, origin = null, ip = '10.0.0.1', istekEnv = env } = {}) {
  const basliklar = { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip };
  if (origin) basliklar.Origin = origin;
  const istek = new Request('https://tentifor.com/api/macera', {
    method: 'POST',
    headers: basliklar,
    body: JSON.stringify({ bilet, islem: govde.islem, payload: govde.payload || {} })
  });
  const yanit = await handleMaceraRequest(istek, istekEnv, { depo });
  const govdeSonuc = await yanit.json().catch(() => ({}));
  return { durum: yanit.status, govde: govdeSonuc, basliklar: yanit.headers };
}

async function anonKayit(kullaniciAdi, sifre) {
  const r = await cagir({ islem: 'anon_kayit', payload: { kullaniciAdi, sifre } });
  assert.equal(r.durum, 201, `anon_kayit başarısız: ${JSON.stringify(r.govde)}`);
  return r.govde.veri;
}

// 1. Anon kayıt Worker üzerinden çalışır; sahte bilet yazma işlemlerinde reddedilir
const a = await anonKayit('guvenlik_a', 'SifreA12345');
const b = await anonKayit('guvenlik_b', 'SifreB12345');
assert.ok(a.bilet && a.anonId && b.bilet && b.anonId);

const sahteBiletler = ['herhangi bir metin', 'anonb_' + '0'.repeat(64), '', null];
for (const sahte of sahteBiletler) {
  const sablonDeneme = await cagir({ islem: 'sablonOlustur', payload: { sablon: { ad: 'Sahte' } } }, { bilet: sahte });
  assert.equal(sablonDeneme.durum, 401, `Sahte bilet (${String(sahte)}) şablon oluşturamamalı`);
  const odaDeneme = await cagir({ islem: 'odaKaydet', payload: { kod: 'ABC123', oda: {} } }, { bilet: sahte });
  assert.equal(odaDeneme.durum, 401, 'Sahte bilet oda yazamamalı');
}

// 2. A şablon + oda kurar, düğüm durumlarını başlatır
const sablon = {
  id: 'guvenlik_sablonu',
  ad: 'Güvenlik Testi',
  baslangicDugumuId: 'd1',
  baslangicStatlari: { can: 10, guc: 2, bilgi: 1, odak: 1, yanki: 0 },
  dugumler: [
    { id: 'd1', ad: 'Köy', komsular: ['d2'] },
    { id: 'd2', ad: 'Orman', komsular: ['d1'] }
  ],
  npcler: [],
  dusmanlar: []
};
const sablonOlustur = await cagir({ islem: 'sablonOlustur', payload: { sablon } }, { bilet: a.bilet });
assert.equal(sablonOlustur.durum, 200);
assert.equal(sablonOlustur.govde.veri, 'guvenlik_sablonu');

const sablonOku = await cagir({ islem: 'sablonOku', payload: { id: 'guvenlik_sablonu' } });
assert.equal(sablonOku.durum, 200);
assert.equal(sablonOku.govde.veri.ad, 'Güvenlik Testi');
assert.equal(sablonOku.govde.veri.sahipAnonId, undefined, 'Şablon okuması sahip alanını sızdırmamalı');

const odaOlustur = await cagir({ islem: 'odaOlustur', payload: { sablon: { id: 'guvenlik_sablonu' }, secenekler: { oyuncular: [{ ad: 'Gezgin A' }] } } }, { bilet: a.bilet });
assert.equal(odaOlustur.durum, 200);
const oda = odaOlustur.govde.veri;
const kod = oda.kod;
assert.equal(oda.sahipAnonId, undefined, 'Oda yanıtı sahip alanını sızdırmamalı');
assert.match(kod, /^[A-Z2-9]{6}$/);
const hamOda = JSON.parse(depo.tablo.get(`tentifor.macera.oda.${kod}`));
assert.equal(hamOda.sahipAnonId, a.anonId, 'Sahiplik sunucuda saklanmalı');
for (const dId of ['d1', 'd2']) {
  const init = await cagir({ islem: 'dugumDurumuAyarla', payload: { odaKod: kod, dugumId: dId, durum: 'sakin' } }, { bilet: a.bilet });
  assert.equal(init.durum, 200, `Kurucu düğüm durumunu başlatabilmeli: ${JSON.stringify(init.govde)}`);
}

// 3. Okuma: bilet gerekmez, anon/şablon dökümü vermez
const odaOkuma = await cagir({ islem: 'odaOku', payload: { kod } });
assert.equal(odaOkuma.durum, 200);
assert.equal(odaOkuma.govde.veri.kod, kod);
assert.equal(odaOkuma.govde.veri.sahipAnonId, undefined);

const anonSizinti = await cagir({ islem: 'sablonOku', payload: { id: a.anonId } });
assert.equal(anonSizinti.durum, 200);
assert.equal(anonSizinti.govde.veri, null, 'Anon anahtarları şablon okumasıyla alınamamalı');
const anonOdaSizinti = await cagir({ islem: 'odaOku', payload: { kod: a.anonId } });
assert.equal(anonOdaSizinti.govde.veri, null);
const authsizListe = await cagir({ islem: 'sablonListesi', payload: {} });
assert.equal(authsizListe.durum, 401, 'Şablon listesi bilet ister');

// 4. B yabancı: oda yazma, mühürleme, GM işlemleri, şablon değiştirme/silme reddedilir
const bOdaKaydet = await cagir({ islem: 'odaKaydet', payload: { kod, oda: { ...odaOkuma.govde.veri, mod: 'ani' } } }, { bilet: b.bilet });
assert.equal(bOdaKaydet.durum, 403, 'Yabancı odayı yeniden yazamamalı');
const bMuhurle = await cagir({ islem: 'odaMuhurle', payload: { kod } }, { bilet: b.bilet });
assert.equal(bMuhurle.durum, 403);
const bGm = await cagir({ islem: 'gmIslem', payload: { kod, islem: 'duyuru', veri: { metin: 'ele geçirildi' } } }, { bilet: b.bilet });
assert.equal(bGm.durum, 403);
const bSablonKaydet = await cagir({ islem: 'sablonKaydet', payload: { id: 'guvenlik_sablonu', sablon: { ...sablon, ad: 'Ele Geçirildi' } } }, { bilet: b.bilet });
assert.equal(bSablonKaydet.durum, 403);
const bSablonSil = await cagir({ islem: 'sablonSil', payload: { id: 'guvenlik_sablonu' } }, { bilet: b.bilet });
assert.equal(bSablonSil.durum, 403);
const bOdaOlustur = await cagir({ islem: 'odaOlustur', payload: { sablon: { id: 'guvenlik_sablonu' } } }, { bilet: b.bilet });
assert.equal(bOdaOlustur.durum, 403);

// 5. B odaya katılır: kimliği zorla anonId olur, yalnızca kendi oyuncusu için işlem yapar
const bKatil = await cagir({ islem: 'oyuncuEkle', payload: { odaKod: kod, oyuncu: { id: 'sahte_id', ad: 'Gezgin B' } } }, { bilet: b.bilet });
assert.equal(bKatil.durum, 200, JSON.stringify(bKatil.govde));
assert.equal(bKatil.govde.veri.id, b.anonId, 'Oyuncu kimliği istemciden değil, bitten alınmalı');

const bKendineStat = await cagir({ islem: 'oyuncuStatArttir', payload: { odaKod: kod, oyuncuId: b.anonId, statAdi: 'guc', miktar: 1 } }, { bilet: b.bilet });
assert.equal(bKendineStat.durum, 200);
assert.equal(bKendineStat.govde.veri.statlar.guc, 3);

const aId = Object.keys(hamOda.oyuncular)[0];
const bBaskaStat = await cagir({ islem: 'oyuncuStatArttir', payload: { odaKod: kod, oyuncuId: aId, statAdi: 'guc', miktar: 5 } }, { bilet: b.bilet });
assert.equal(bBaskaStat.durum, 403, 'Başka oyuncunun statını değiştirememeli');

// B oyuncu listesini büyütmeye çalışır (odaKaydet)
const guncelOda = (await cagir({ islem: 'odaOku', payload: { kod } })).govde.veri;
const sahteOda = JSON.parse(JSON.stringify(guncelOda));
sahteOda.oyuncular.ekstra = { id: 'ekstra', ad: 'Hayalet', statlar: {} };
const bOyuncuEkle = await cagir({ islem: 'odaKaydet', payload: { kod, oda: sahteOda } }, { bilet: b.bilet });
assert.equal(bOyuncuEkle.durum, 403, 'Oyuncu listesini yalnızca sahip değiştirebilmeli');

// B sahiplik alanlarını değiştiremez; kendi adına geçerli oda yazımı sahibi korur
const gecerliYaz = JSON.parse(JSON.stringify(guncelOda));
gecerliYaz.sahipAnonId = b.anonId;
const bGecerli = await cagir({ islem: 'odaKaydet', payload: { kod, oda: gecerliYaz } }, { bilet: b.bilet });
assert.equal(bGecerli.durum, 200);
assert.equal(JSON.parse(depo.tablo.get(`tentifor.macera.oda.${kod}`)).sahipAnonId, a.anonId, 'Sahiplik istemci gövdesiyle değişmemeli');

// 5b. Sahip olmayan oyuncu başka oyuncunun verisini odaKaydet ile değiştiremez
const korunanOda = JSON.parse(JSON.stringify(guncelOda));
korunanOda.oyuncular[b.anonId].ad = 'Kendi Adım';
korunanOda.oyuncular[aId].ad = 'Ele Geçirildi';
korunanOda.oyuncular[aId].statlar.guc = 99;
const bKurban = await cagir({ islem: 'odaKaydet', payload: { kod, oda: korunanOda } }, { bilet: b.bilet });
assert.equal(bKurban.durum, 200, JSON.stringify(bKurban.govde));
assert.equal(bKurban.govde.veri.oyuncular[b.anonId].ad, 'Kendi Adım');
assert.notEqual(bKurban.govde.veri.oyuncular[aId].ad, 'Ele Geçirildi', 'Başka oyuncunun adı değişmemeli');
assert.notEqual(bKurban.govde.veri.oyuncular[aId].statlar.guc, 99, 'Başka oyuncunun statı değişmemeli');
const bBaskaTransfer = await cagir({ islem: 'esyaTransfer', payload: { odaKod: kod, kaynakOyuncuId: b.anonId, hedefOyuncuId: aId, esyaKimligi: 'yok' } }, { bilet: b.bilet });
assert.equal(bBaskaTransfer.durum, 403, 'Sahip olmayan oyuncu başkasına eşya transfer edememeli');

// 5c. Anon Kimlik olmadan misafir katılımı: kendi adıyla katılır, yalnızca kendi oyuncusu ve odası
const misafirKatil = await cagir({ islem: 'oyuncuEkle', payload: { odaKod: kod, oyuncu: { id: 'sahte', ad: '  Kael  ' } } });
assert.equal(misafirKatil.durum, 200, JSON.stringify(misafirKatil.govde));
assert.equal(misafirKatil.govde.veri.ad, 'Kael');
assert.notEqual(misafirKatil.govde.veri.id, 'sahte', 'Misafir kimliği sunucu üretmeli');
assert.equal(misafirKatil.govde.veri.id.startsWith('misafir_'), true);
const misafirOyuncu = misafirKatil.govde.veri;
const misafirBilet = misafirOyuncu.misafirBilet;
assert.match(misafirBilet || '', /^misafirb_[0-9a-f]{64}$/);
const hamMisafirOda = JSON.parse(depo.tablo.get(`tentifor.macera.oda.${kod}`));
assert.equal(hamMisafirOda.oyuncular[misafirOyuncu.id].misafirBilet, undefined, 'Misafir bileti oda kaydına yazılmamalı');
const bosAd = await cagir({ islem: 'oyuncuEkle', payload: { odaKod: kod, oyuncu: { ad: '   ' } } });
assert.equal(bosAd.durum, 400, 'Gezgin adı boşsa misafir katılımı reddedilmeli');
const misafirHareket = await cagir({ islem: 'oyuncuKonumGuncelle', payload: { odaKod: kod, oyuncuId: misafirOyuncu.id, dugumId: 'd2' } }, { bilet: misafirBilet });
assert.equal(misafirHareket.durum, 200, JSON.stringify(misafirHareket.govde));
const misafirBaskaStat = await cagir({ islem: 'oyuncuStatArttir', payload: { odaKod: kod, oyuncuId: aId, statAdi: 'guc', miktar: 5 } }, { bilet: misafirBilet });
assert.equal(misafirBaskaStat.durum, 403, 'Misafir başka oyuncunun statını değiştirememeli');
const misafirGm = await cagir({ islem: 'gmIslem', payload: { kod, islem: 'duyuru', veri: { metin: 'x' } } }, { bilet: misafirBilet });
assert.equal(misafirGm.durum, 403, 'Misafir GM işlemi yapamamalı');
const misafirMuhur = await cagir({ islem: 'odaMuhurle', payload: { kod } }, { bilet: misafirBilet });
assert.equal(misafirMuhur.durum, 403, 'Misafir odayı mühürleyememeli');
const sahteMisafir = await cagir({ islem: 'oyuncuStatArttir', payload: { odaKod: kod, oyuncuId: misafirOyuncu.id, statAdi: 'guc', miktar: 1 } }, { bilet: 'misafirb_' + '0'.repeat(64) });
assert.equal(sahteMisafir.durum, 401, 'Sahte misafir bileti reddedilmeli');
const gecersizBiletliKatil = await cagir({ islem: 'oyuncuEkle', payload: { odaKod: kod, oyuncu: { ad: 'Kael' } } }, { bilet: 'anonb_' + '0'.repeat(64) });
assert.equal(gecersizBiletliKatil.durum, 401, 'Geçersiz anon biletle misafir katılımı açılmamalı');

// 6. A GM işlemleri (duyuru, sis, stat, eşya, varlık)
const gmSis = await cagir({ islem: 'gmIslem', payload: { kod, islem: 'sisAc', veri: { dugumId: 'd2' } } }, { bilet: a.bilet });
assert.equal(gmSis.durum, 200);
const gmDuyuru = await cagir({ islem: 'gmIslem', payload: { kod, islem: 'duyuru', veri: { metin: 'Kuzeyde ışık var' } } }, { bilet: a.bilet });
assert.equal(gmDuyuru.durum, 200);
const gmStat = await cagir({ islem: 'gmIslem', payload: { kod, islem: 'statDegistir', veri: { oyuncuId: b.anonId, statAdi: 'can', delta: -2 } } }, { bilet: a.bilet });
assert.equal(gmStat.durum, 200);
const gmEsya = await cagir({ islem: 'gmIslem', payload: { kod, islem: 'esyaVer', veri: { oyuncuId: b.anonId, esya: { id: 'gm_1', ad: 'Fener', rezonans: 2 } } } }, { bilet: a.bilet });
assert.equal(gmEsya.durum, 200);
const gmNpc = await cagir({ islem: 'gmIslem', payload: { kod, islem: 'varlikEkle', veri: { dugumId: 'd2', varlikTuru: 'npc', varlik: { id: 'npc_1', ad: 'Bekçi' } } } }, { bilet: a.bilet });
assert.equal(gmNpc.durum, 200);
const gmDusman = await cagir({ islem: 'gmIslem', payload: { kod, islem: 'varlikEkle', veri: { dugumId: 'd2', varlikTuru: 'dusman', varlik: { id: 'dusman_1', ad: 'Gölge' } } } }, { bilet: a.bilet });
assert.equal(gmDusman.durum, 200);
const gmGecersiz = await cagir({ islem: 'gmIslem', payload: { kod, islem: 'bilinmeyen', veri: {} } }, { bilet: a.bilet });
assert.equal(gmGecersiz.durum, 400);

const gmSonrasi = (await cagir({ islem: 'odaOku', payload: { kod } })).govde.veri;
assert.ok(gmSonrasi.evren.acikDugumler.includes('d2'), 'Sis açma düğümü açmalı');
assert.ok(gmSonrasi.evren.anlaticiNotlari.some((n) => n.metin === 'Kuzeyde ışık var'));
assert.equal(gmSonrasi.oyuncular[b.anonId].statlar.can, 8);
assert.ok(gmSonrasi.oyuncular[b.anonId].beyazTasEsyalari.some((e) => e.id === 'gm_1'));
assert.ok(gmSonrasi.evren.npcler.some((n) => n.id === 'npc_1'));
assert.ok(gmSonrasi.evren.npcDurumlari.npc_1);
assert.ok(gmSonrasi.evren.dusmanlar.some((n) => n.id === 'dusman_1'));

// 7. Eşzamanlı yazmalar birbirini ezmez (atomik CAS + yeniden deneme)
const esZamanli = await Promise.all(
  Array.from({ length: 6 }, () => cagir({ islem: 'oyuncuStatArttir', payload: { odaKod: kod, oyuncuId: aId, statAdi: 'guc', miktar: 1 } }, { bilet: a.bilet }))
);
for (const r of esZamanli) assert.equal(r.durum, 200, `Eşzamanlı artış başarısız: ${JSON.stringify(r.govde)}`);
const artmisOda = await cagir({ islem: 'odaOku', payload: { kod } }, { bilet: a.bilet });
assert.equal(artmisOda.govde.veri.oyuncular[aId].statlar.guc, 8, '6 eşzamanlı +1 artışın tümü uygulanmalı (2+6)');

// 8. Mühürleme yalnızca sahip; mühürlü oda yazmaya kapanır
const muhur = await cagir({ islem: 'odaMuhurle', payload: { kod } }, { bilet: a.bilet });
assert.equal(muhur.durum, 200);
assert.equal(muhur.govde.veri.mod, 'ani');
const muhurSonrasi = await cagir({ islem: 'oyuncuKonumGuncelle', payload: { odaKod: kod, oyuncuId: b.anonId, dugumId: 'd2' } }, { bilet: b.bilet });
assert.equal(muhurSonrasi.durum, 400, 'Mühürlü odaya yazılamamalı');
const muhurGm = await cagir({ islem: 'gmIslem', payload: { kod, islem: 'duyuru', veri: { metin: 'geç' } } }, { bilet: a.bilet });
assert.equal(muhurGm.durum, 400);

// 9. Origin allowlist, hız sınırı ve gövde sınırı
const kotuOrigin = await cagir({ islem: 'odaOku', payload: { kod } }, { origin: 'https://evil.example' });
assert.equal(kotuOrigin.durum, 403, 'İzinsiz origin reddedilmeli');
const iyiOrigin = await cagir({ islem: 'odaOku', payload: { kod } }, { origin: 'https://tentifor.com' });
assert.equal(iyiOrigin.durum, 200);
assert.equal(iyiOrigin.basliklar.get('Access-Control-Allow-Origin'), 'https://tentifor.com');

rateLimitSifirla();
const limitEnv = { RATE_LIMIT_MAX: '3' };
for (let i = 0; i < 3; i += 1) {
  const r = await cagir({ islem: 'odaOku', payload: { kod } }, { ip: '10.9.9.9', istekEnv: limitEnv });
  assert.equal(r.durum, 200);
}
const limitAsim = await cagir({ islem: 'odaOku', payload: { kod } }, { ip: '10.9.9.9', istekEnv: limitEnv });
assert.equal(limitAsim.durum, 429, 'Hız sınırı aşılınca 429 dönmeli');
assert.ok(Number(limitAsim.basliklar.get('Retry-After')) >= 1);

const buyukGovde = await handleMaceraRequest(new Request('https://tentifor.com/api/macera', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Content-Length': String(2_000_000) },
  body: JSON.stringify({ islem: 'odaOku', payload: { kod } })
}), env, { depo });
assert.equal(buyukGovde.status, 413);

// 10. Bilinmeyen işlem ve yöntem reddi
const bilinmeyen = await cagir({ islem: 'anon_olmayan_islem', payload: {} });
assert.equal(bilinmeyen.durum, 400);
const getIstek = await handleMaceraRequest(new Request('https://tentifor.com/api/macera', { method: 'GET' }), env, { depo });
assert.equal(getIstek.status, 405);

// 11. Turso token ortam değişkeni yedeği: TURSO_AUTH_TOKEN yoksa TURSO_WRITE_TOKEN kullanılır
assert.doesNotThrow(() => tursoMaceraDepoOlustur({ TURSO_URL: 'https://ornek.turso.io', TURSO_WRITE_TOKEN: 'yazma' }));
assert.throws(() => tursoMaceraDepoOlustur({ TURSO_URL: 'https://ornek.turso.io' }));

console.log('✓ tests/macera-worker-guvenlik.mjs geçti (bilet doğrulama, sahiplik, GM işlemleri, eşzamanlı CAS, origin/hız/gövde sınırı).');
