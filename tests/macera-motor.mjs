import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { MaceraDeposu, YerelDepo, TursoDepo } from '../js/macera/macera-depo.js';
import { MaceraMotoru } from '../js/macera/macera-motor.js';
import { HAZIR_SENARYOLAR, senaryoBul, dugumMetniUret } from '../js/macera/macera-senaryolar.js';
import { haritayiMaceraVerisineCevir } from '../js/macera/macera-harita-baglanti.js';
import { dusmanKonumuHesapla } from '../js/macera/macera-dunya.js';
import {
  bosHaritaOlustur,
  haritaPaketiniKlonla,
  haritaNoktaEkle,
  haritaNoktaSil,
  haritaBaglantiDegistir,
  haritaSekilEkle,
  haritaCizgiEkle,
  haritaAltGecitEkle,
  tumOynanabilirDugumleriTopla
} from '../js/macera/macera-harita-editor.js';
import {
  ANON_DEPOLAMA_ANAHTARI,
  anonDurumGetir,
  anonKayitOl,
  anonGirisYap,
  anonKullaniciAdiDegistir,
  anonSifreDegistir,
  anonCikisYap,
  anonVeriSil
} from '../js/core/anon-kimlik.js';
import {
  anonIslemIsle,
  bellekMaceraDepoOlustur
} from '../worker/tentimacera-anon.js';
import {
  veriSifresiUret,
  kaliciVeriSifresiKaydet,
  kaliciVeriSifresiOku,
  kaliciVeriSifresiSil,
  anonIcerikSifrele,
  anonIcerikCoz,
  githubEvrenCekVeAc,
  anonBulutIzinleriGuncelle,
  anonTaslakHazirlaVeSifrele,
  taslaklariZiple,
  cikisOncesiZipUyarisiGerekliMi
} from '../js/core/anon-kasa.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function bellekDepolamaOlustur() {
  const harita = new Map();
  return {
    getItem: (k) => (harita.has(k) ? harita.get(k) : null),
    setItem: (k, v) => harita.set(k, String(v)),
    removeItem: (k) => harita.delete(k)
  };
}

// 1. 35 metotluk MaceraDeposu sözleşmesi korunmalı
const sozlesmeMetotlari = Object.getOwnPropertyNames(MaceraDeposu.prototype).filter((m) => m !== 'constructor');
assert.equal(sozlesmeMetotlari.length, 35, `Beklenen 35 depo metodu, bulunan: ${sozlesmeMetotlari.length}`);
for (const metot of sozlesmeMetotlari) {
  assert.equal(typeof YerelDepo.prototype[metot], 'function', `YerelDepo eksik metot: ${metot}`);
  assert.equal(typeof TursoDepo.prototype[metot], 'function', `TursoDepo eksik metot: ${metot}`);
}

// 2. macera/index.html ve dist/macera/index.html koruma & CSP denetimi
const kontrolDosyalari = ['macera/index.html'];
if (fs.existsSync(path.join(ROOT, 'dist/macera/index.html'))) {
  kontrolDosyalari.push('dist/macera/index.html');
}
for (const goreli of kontrolDosyalari) {
  const tamYol = path.join(ROOT, goreli);
  const html = fs.readFileSync(tamYol, 'utf8');
  assert.ok(html.includes('https://tentiformacera-theblackstone.aws-eu-central-1.turso.io'), `${goreli}: tursoUrl eksik`);
  assert.ok(html.includes('workerWriteUrl: window.location.origin + "/api/macera"'), `${goreli}: workerWriteUrl eksik`);
  assert.ok(!/\balert\s*\(/.test(html), `${goreli}: alert() kullanılmamalı`);
  assert.ok(!/\bonclick\s*=/i.test(html), `${goreli}: inline onclick CSP ihlali`);
  assert.ok(!/\beval\s*\(/.test(html), `${goreli}: eval() CSP ihlali`);

  const eslesme = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(eslesme, `${goreli}: ES6 module script bulunamadı`);
  const gecici = path.join(ROOT, '.tmp-macera-syntax-check.mjs');
  try {
    fs.writeFileSync(gecici, eslesme[1]);
    execFileSync(process.execPath, ['--check', gecici]);
  } finally {
    if (fs.existsSync(gecici)) fs.unlinkSync(gecici);
  }
}

// 3. 3 kanon Tentiforverse senaryosu uçtan uca doğrulanmalı
assert.equal(HAZIR_SENARYOLAR.length, 3, '3 hazır kanon senaryo olmalı');
const depo = new YerelDepo({ depolama: bellekDepolamaOlustur() });
const motor = new MaceraMotoru(depo);

for (const senaryo of HAZIR_SENARYOLAR) {
  assert.ok(senaryoBul(senaryo.id), `Senaryo bulunamadı: ${senaryo.id}`);
  assert.ok(dugumMetniUret(senaryo.dugumler).includes(':'), `dugumMetniUret hatalı: ${senaryo.id}`);

  const sablon = await motor.sablonOlustur(senaryo);
  assert.ok(Array.isArray(sablon.dugumler[0].baglantilar), `${senaryo.id}: baglantilar korunmadı`);
  const oda = await motor.odaKur(sablon.id, { oyuncular: senaryo.oyuncular.map((ad) => ({ ad })) });
  const oyuncuIdler = Object.keys(oda.oyuncular);
  assert.equal(oyuncuIdler.length, senaryo.oyuncular.length);

  // Doğrudan ve lehineCevir olay sorgusu
  const dogrudan = await motor.uygunOlaylariBul(oda.kod, oyuncuIdler[0]);
  const lehine = await motor.uygunOlaylariBul(oda.kod, oyuncuIdler[0], { lehineCevir: true });
  assert.ok(lehine.length >= dogrudan.length, `${senaryo.id}: lehineCevir sonuçları tutarsız`);

  if (dogrudan.length > 0) {
    const sonuc = await motor.olayUygula(oda.kod, oyuncuIdler[0], dogrudan[0]);
    assert.equal(sonuc.uygulandi, true, `${senaryo.id}: ilk olay uygulanamadı`);
  }

  // Rezonans, fısıltı ve mühürleme
  const rez = await motor.tasRezonansiHesapla(oda.kod, oyuncuIdler[0]);
  assert.equal(typeof rez.toplam, 'number');
  assert.equal(typeof rez.esyaToplam, 'number');

  const kanalId = await motor.fisiltiKanaliAc(oda.kod, oyuncuIdler[0], oyuncuIdler[1]);
  await motor.fisiltiMesajiEkle(oda.kod, kanalId, oyuncuIdler[0], 'Sessiz işaret.');
  const kanal = await motor.fisiltiKanaliGetir(oda.kod, kanalId);
  assert.equal(kanal.mesajlar.length, 1);

  await motor.odayiMuhurle(oda.kod);
  const ani = await motor.aniOku(oda.kod);
  assert.equal(ani.mod, 'ani');
  const siralama = await motor.uyumSiralamasi(oda.kod);
  assert.equal(siralama.length, oyuncuIdler.length);
}

// 4. Opsiyonel komşu düğüm kısıtı (komsuKisitli: true) testi
const kutuphane = senaryoBul('tomye-kutuphane-baskini');
const kisitliSablon = await motor.sablonOlustur({ ...kutuphane, komsuKisitli: true });
const kisitliOda = await motor.odaKur(kisitliSablon.id, { oyuncular: [{ ad: 'Necale' }] });
const necaleId = Object.keys(kisitliOda.oyuncular)[0];

// kapi -> gizli_oda doğrudan bağlı değil, reddedilmeli
await assert.rejects(
  () => motor.oyuncuKonumGuncelle(kisitliOda.kod, necaleId, 'gizli_oda'),
  /doğrudan bağlantı yok/i
);
// kapi -> koridor doğrudan bağlı, izin verilmeli
await motor.oyuncuKonumGuncelle(kisitliOda.kod, necaleId, 'koridor');
const guncelNecale = await motor.oyuncuGetir(kisitliOda.kod, necaleId);
assert.equal(guncelNecale.dugumId, 'koridor');

// koridor -> gizli_oda doğrudan bağlı, artık izin verilmeli
await motor.oyuncuKonumGuncelle(kisitliOda.kod, necaleId, 'gizli_oda');
const sonNecale = await motor.oyuncuGetir(kisitliOda.kod, necaleId);
assert.equal(sonNecale.dugumId, 'gizli_oda');

// 5. Site harita içe aktarma + özel para birimi + sis perdesi + NPC + Düşman devriyesi + Görev + Süreli kural
const veriJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'veri.json'), 'utf8'));
const tomyeHarita = veriJson.haritalar.find((h) => h.id === 'tomye');
assert.ok(tomyeHarita, 'veri.json içinde tomye haritası bulunmalı');
const cevrilen = haritayiMaceraVerisineCevir(tomyeHarita);
assert.equal(cevrilen.aktifHaritaId, 'tomye');
assert.ok(cevrilen.dugumler.some((d) => d.id === 'blero'));
assert.ok(cevrilen.dugumler.some((d) => d.id === 'yegim'));
assert.ok(!cevrilen.dugumler.some((d) => d.id === 'neot'), 'Saf kıta poligonu oynanabilir düğüm olmamalı');

// Sis perdesi ekle: meteor başlangıçta gizli olsun
const dugumlerTest = cevrilen.dugumler.map((d) => (d.id === 'meteor' ? { ...d, gizli: true } : d));

const gelismisSablon = await motor.sablonOlustur({
  ad: 'Mekanik Doğrulama Oturumu',
  paraBirimi: 'altin_kuru',
  haritalar: cevrilen.haritalar,
  aktifHaritaId: cevrilen.aktifHaritaId,
  dugumler: dugumlerTest,
  baslangicDugumuId: 'blero',
  baslangicStatlari: { can: 8, guc: 2, bilgi: 3, beyazTasEnerjisi: 3, odak: 2, altin_kuru: 20 },
  gorevler: [
    {
      id: 'ana_1',
      ad: 'Gizli Noktaya Ulaş',
      tur: 'ana',
      asamalar: [
        { id: 'a1', ad: 'İpucunu al', gerekliBayrak: 'meteor_acildi', odul: { paraDegisim: 10 } },
        { id: 'a2', ad: 'Meteor Kraterine ulaş ve devriyeyi aş', hedefDugumId: 'meteor', dusmanId: 'devriye_1', dusmanDurum: 'herhangi_cozum' }
      ]
    }
  ],
  npcler: [
    {
      id: 'npc_rehber',
      ad: 'Haritacı',
      dugumId: 'blero',
      baslangicGuven: 0,
      diyaloglar: [
        {
          id: 'd1',
          metin: 'Gizli konumu sor',
          kosul: { statEsik: { bilgi: 2 } },
          cevap: 'Meteor Krateri açıldı.',
          guvenDegisim: 2,
          bayrakEkle: 'meteor_acildi',
          dugumAc: 'meteor',
          tekSeferlik: true
        }
      ],
      takaslar: [
        { id: 't1', ad: 'Buz İksiri', bedelPara: 10, odulStat: { guc: 2 } }
      ]
    }
  ],
  dusmanlar: [
    {
      id: 'devriye_1',
      ad: 'Sınır Devriyesi',
      dugumId: 'meteor',
      devriyeRotasi: ['meteor', 'yegim'],
      devriyeSuresiSn: 15,
      yaklasimlar: {
        yuzles: { statEsik: { guc: 5 }, basariMesaj: 'Devriye alt edildi.' },
        siz: { statEsik: { odak: 4 }, basariMesaj: 'Sessizce atlatıldı.' }
      },
      basarisizlik: { statDegisim: { can: -2 }, mesaj: 'Yaralandın.' }
    }
  ],
  kurallar: [
    {
      id: 'sure_alarm',
      tetik: 'sure',
      bayrak: 'meteor_acildi',
      gecikmeSn: 30,
      sonuc: { dugumMutasyon: { dugumId: 'yegim', durum: 'kaos', iz: 'Zamanlı alarm tetiklendi.' }, bayrakEkle: 'alarm_aktif' }
    }
  ]
});

const gelismisOda = await motor.odaKur(gelismisSablon.id, { oyuncular: [{ ad: 'Gezgin' }] });
const gezginId = Object.keys(gelismisOda.oyuncular)[0];
assert.equal(gelismisOda.evren.paraBirimi, 'altin_kuru');
assert.equal(gelismisOda.oyuncular[gezginId].statlar.altin_kuru, 20);

// Sis perdesi kapalıyken meteor'a hareket reddedilmeli
await assert.rejects(() => motor.oyuncuKonumGuncelle(gelismisOda.kod, gezginId, 'meteor'), /sis perdesi/i);

// NPC diyalogu sis perdesini açmalı + görev aşama 1'i tamamlamalı (+10 altin_kuru ödülü)
const t0 = Date.parse(gelismisOda.olusturmaZamani);
const dRes = await motor.npcDiyalogUygula(gelismisOda.kod, gezginId, 'npc_rehber', 'd1', t0 + 1000);
assert.equal(dRes.basarili, true);
assert.equal(dRes.guven, 2);

// NPC takası özel para birimini düşüp stat artırmalı
const tRes = await motor.npcTakasUygula(gelismisOda.kod, gezginId, 'npc_rehber', 't1', t0 + 2000);
assert.equal(tRes.basarili, true);
const gSonraTakas = await motor.oyuncuGetir(gelismisOda.kod, gezginId);
assert.equal(gSonraTakas.statlar.altin_kuru, 20); // 20 + 10 (görev ödülü) - 10 (takas)
assert.equal(gSonraTakas.statlar.guc, 4);

// Gerçek zamanlı devriye hesaplaması (t0+0sn -> meteor, t0+15sn -> yegim)
const dObj = gelismisOda.evren.dusmanlar[0];
assert.equal(dusmanKonumuHesapla(dObj, { durum: 'aktif' }, t0 + 2000, gelismisOda.olusturmaZamani), 'meteor');
assert.equal(dusmanKonumuHesapla(dObj, { durum: 'aktif' }, t0 + 16000, gelismisOda.olusturmaZamani), 'yegim');

// Meteor artık açık -> ilerle ve Lehine Çevir ile düşmanı aş -> Ana görev Zafer!
await motor.oyuncuKonumGuncelle(gelismisOda.kod, gezginId, 'meteor');
const kRes = await motor.dusmanKarsilasmaUygula(gelismisOda.kod, gezginId, 'devriye_1', 'yuzles', { lehineCevir: true }, t0 + 3000);
assert.equal(kRes.basarili, true);
assert.equal(kRes.durum, 'alt_edildi');

// 35 saniye sonra süreli dünya kuralı tetiklenmeli
const sureSonuc = await motor.dunyaDurumuGuncelle(gelismisOda.kod, gezginId, t0 + 35000);
assert.equal(sureSonuc.degisti, true);
const sonOda = await motor.odaGetir(gelismisOda.kod);
assert.equal(sonOda.evren.bayraklar.alarm_aktif, true);
assert.equal(sonOda.evren.dugumDurumlari.yegim.durum, 'kaos');
assert.equal(sonOda.evren.sonuc.durum, 'zafer');

// 6. Harita Editörü: sıfırdan çizim + hazır haritayı klonlayıp tamamen değiştirme
const bos = bosHaritaOlustur({ id: 'ozel_dunya', ad: 'Benim Dünyam', seviye: 'dunya' });
const p1 = haritaNoktaEkle(bos, { x: 25, y: 40, ad: 'Kuzey Kalesi' });
const p2 = haritaNoktaEkle(bos, { x: 70, y: 60, ad: 'Güney Limanı', gizli: true });
assert.equal(haritaBaglantiDegistir(bos, p1.id, p2.id), true);
assert.ok(p1.baglantilar.includes(p2.id) && p2.baglantilar.includes(p1.id));
assert.ok(haritaSekilEkle(bos, [[10, 10], [50, 10], [50, 50], [10, 50]], { ad: 'Büyük Kara' }));
assert.ok(haritaCizgiEkle(bos, [[25, 40], [45, 50], [70, 60]], { ad: 'Buz Nehri', tur: 'nehir' }));

const paket = haritaPaketiniKlonla(cevrilen.haritalar, cevrilen.aktifHaritaId);
const tomyeKlon = paket.haritalar.tomye;
const yeniYer = haritaNoktaEkle(tomyeKlon, { x: 48, y: 48, ad: 'Özel Gizli Sığınak', gizli: true });
const altHarita = haritaAltGecitEkle(paket.haritalar, 'tomye', yeniYer.id, { seviye: 'sehir' });
assert.ok(altHarita && paket.haritalar[altHarita.id], 'Alt harita eklenmeli');
assert.equal(haritaNoktaSil(tomyeKlon, 'tesru'), true);
const tumDugumler = tumOynanabilirDugumleriTopla(paket.haritalar);
assert.ok(tumDugumler.some((d) => d.id === yeniYer.id), 'Yeni nokta toplanmalı');
assert.ok(!tumDugumler.some((d) => d.id === 'tesru'), 'Silinen nokta çıkarılmalı');
assert.ok(cevrilen.dugumler.some((d) => d.id === 'tesru'), 'Orijinal harita bozulmamalı');

// 7. Genişletilmiş Olay Motoru (v2): çok seçenekli, riskli deneme, cooldown, tekSeferlik, işbirliği, grupEtkisi, oyuncuTasi, dusmanEkle
const v2Sablon = await motor.sablonOlustur({
  ad: 'Olay Motoru v2 Test',
  dugumler: [
    { id: 'd1', ad: 'Giriş' },
    { id: 'd2', ad: 'Gizli Mahzen' }
  ],
  baslangicDugumuId: 'd1',
  baslangicStatlari: { can: 8, guc: 2, bilgi: 2, beyazTasEnerjisi: 2, egca: 20 }
});
const v2Oda = await motor.odaKur(v2Sablon.id, { oyuncular: [{ ad: 'A' }, { ad: 'B' }] });
const [oA, oB] = Object.keys(v2Oda.oyuncular);
const simdi0 = Date.now();

// 7a. Çok seçenekli + riskli deneme (Güç 2 < 5 -> basarisizSonuc çalışmalı) + tekSeferlik ("oda")
const secenekliOlay = {
  id: 'sandik_v2',
  ad: 'Mühürlü Sandık',
  dugumId: 'd1',
  tekSeferlik: 'oda',
  secenekler: [
    {
      id: 'zorla',
      metin: 'Zorla Kır',
      statEsik: { guc: 5 },
      riskli: true,
      basarisizSonuc: { statDegisim: { can: -2 }, bayrakEkle: 'sandik_tuzagi', mesaj: 'Tuzak patladı!' },
      paraDegisim: 50
    },
    {
      id: 'coz',
      metin: 'Kilidi Çöz',
      statEsik: { bilgi: 2 },
      paraDegisim: 25
    }
  ]
};
const rRisk = await motor.olayUygula(v2Oda.kod, oA, secenekliOlay, { secenekId: 'zorla', simdiMs: simdi0 });
assert.equal(rRisk.uygulandi, true);
assert.equal(rRisk.riskBasarisiz, true);
assert.equal((await motor.oyuncuGetir(v2Oda.kod, oA)).statlar.can, 6);
// Tek seferlik olduğu için 2. deneme reddedilmeli
const rTekrar = await motor.olayUygula(v2Oda.kod, oB, secenekliOlay, { secenekId: 'coz', simdiMs: simdi0 + 1000 });
assert.equal(rTekrar.uygulandi, false);

// 7b. İşbirliği (ayniDugumdeMinOyuncu: 2) + grupEtkisi + beklemeSuresiSn + oyuncuTasi + dusmanEkle
const grupOlay = {
  id: 'isbirligi_gecit',
  ad: 'İkili Geçit',
  dugumId: 'd1',
  ayniDugumdeMinOyuncu: 2,
  grupEtkisi: true,
  beklemeSuresiSn: 60,
  statDegisim: { odak: 2 },
  oyuncuTasi: 'd2',
  dusmanEkle: { id: 'pusu_d1', ad: 'Mahzen Bekçisi', dugumId: 'd2', yaklasimlar: { yuzles: { statEsik: { guc: 2 } } } }
};
const rGrup = await motor.olayUygula(v2Oda.kod, oA, grupOlay, { simdiMs: simdi0 + 2000 });
assert.equal(rGrup.uygulandi, true);
assert.equal((await motor.oyuncuGetir(v2Oda.kod, oA)).dugumId, 'd2');
assert.equal((await motor.oyuncuGetir(v2Oda.kod, oB)).dugumId, 'd2');
assert.equal((await motor.oyuncuGetir(v2Oda.kod, oB)).statlar.odak, 2);
const v2OdaGuncel = await motor.odaGetir(v2Oda.kod);
assert.ok(v2OdaGuncel.evren.dusmanlar.some((d) => d.id === 'pusu_d1'), 'Pusu düşmanı eklenmeli');

// Bekleme süresi dolmadan tekrar tetiklenememeli
const rCooldown = await motor.olayUygula(v2Oda.kod, oA, { ...grupOlay, dugumId: 'd2' }, { simdiMs: simdi0 + 10000 });
assert.equal(rCooldown.uygulandi, false);

// 8. Yönetici Kontrollü İsimler, Eşya Kazanım Mesajı + Stat Bonusu, Yağma->Kölelik->Kaçış ve Oyuncu-Arası İhanet/Yardım
const koySablon = await motor.sablonOlustur({
  ad: 'Köy Kaosu Testi',
  paraBirimi: 'egca',
  metinler: {
    envanterAdi: 'Heybe · Çalıntı Eşyalar',
    enerjiAdi: 'Taş Hüzün Puanı',
    lehineCevirAdi: 'Kaderi Zorla',
    tutsakDurumMesaji: 'Köle alındın! Gizlice güçlenip kaçmalısın.',
    kacisButonMetni: 'Zinciri Kır ve Kaç',
    kacisGucArtisi: 4,
    kacisMesaji: 'Gizlice güçlendin ve zincirlerini kırıp kaçtın!'
  },
  dugumler: [
    { id: 'koy', ad: 'Sakin Köy' },
    { id: 'ev', ad: 'Köylünün Evi' }
  ],
  baslangicDugumuId: 'koy',
  baslangicStatlari: { can: 8, guc: 1, bilgi: 1, beyazTasEnerjisi: 0, egca: 0 },
  oyuncuEtkilesimleri: [
    {
      id: 'arkadasini_sat',
      ad: 'Arkadaşını Sat / İfşa Et',
      hedefStatDegisim: { can: -3 },
      bayrakEkle: 'ihanet_yasandi',
      mesaj: 'Arkadaşın {kaynak} seni sattı, dayak yedin -3 can'
    }
  ]
});
const koyOda = await motor.odaKur(koySablon.id, { oyuncular: [{ ad: 'Gezgin1' }, { ad: 'Gezgin2' }] });
const [g1, g2] = Object.keys(koyOda.oyuncular);
assert.equal(koyOda.evren.metinler.envanterAdi, 'Heybe · Çalıntı Eşyalar');
assert.equal(koyOda.evren.metinler.kacisGucArtisi, 4);

// 8a. Silahsız ve güçsüz köy yağmalama -> riskli başarısızlık -> dayak (-2 can) + kölelik (haritaKilidi: true)
const yagmaOlayi = {
  id: 'koy_yagma',
  ad: 'Köyü Yağmala',
  dugumId: 'koy',
  gerekliEsyaId: 'concur_kilici',
  statEsik: { guc: 5 },
  riskli: true,
  basarisizSonuc: {
    statDegisim: { can: -2 },
    tutsakEt: true,
    mesaj: 'Silahın yok ve gücün yetmedi; dayak yiyip köle olarak alındın!'
  },
  bayrakEkle: 'koy_yagmalandi',
  mesaj: 'Köyü yağmalayıp suçu diğer köylülerin üzerine attın!'
};
const rYagmaFail = await motor.olayUygula(koyOda.kod, g1, yagmaOlayi);
assert.equal(rYagmaFail.riskBasarisiz, true);
assert.equal((await motor.oyuncuGetir(koyOda.kod, g1)).statlar.can, 6);
assert.equal((await motor.oyuncuGetir(koyOda.kod, g1)).haritaKilidi, true);

// 8b. Kölelikten gizlice güçlenip kaçış
await motor.oyuncuStatArttir(koyOda.kod, g1, 'guc', koyOda.evren.metinler.kacisGucArtisi);
await motor.oyuncuTutsakKaldir(koyOda.kod, g1);
assert.equal((await motor.oyuncuGetir(koyOda.kod, g1)).haritaKilidi, false);
assert.equal((await motor.oyuncuGetir(koyOda.kod, g1)).statlar.guc, 5);

// 8c. Evden 'Efsanevi Çoncur Kılıcı'nı al -> özel kazanım mesajı + statBonus ({ guc: 3 })
await motor.oyuncuKonumGuncelle(koyOda.kod, g1, 'ev');
const kilicAlOlayi = {
  id: 'kilic_al',
  ad: 'Sandıktan Kılıcı Al',
  dugumId: 'ev',
  esyaEkle: {
    id: 'concur_kilici',
    ad: 'Efsanevi Çoncur Kılıcı',
    rezonans: 1,
    statBonus: { guc: 3 },
    kazanimMesaji: 'Çok komik bir silah aldın şimdi taşına geri sok. Taşını üzmeyi seçtin'
  },
  mesaj: 'Evden garip bir kılıç buldun.'
};
const rKilic = await motor.olayUygula(koyOda.kod, g1, kilicAlOlayi);
assert.equal(rKilic.uygulandi, true);
assert.ok(Array.isArray(rKilic.kazanimMesajlari) && rKilic.kazanimMesajlari[0].includes('Taşını üzmeyi seçtin'), 'Özel eşya kazanım mesajı dönmeli');

// Şimdi köye dönüp kılıçla yağmalama başarılı olmalı
await motor.oyuncuKonumGuncelle(koyOda.kod, g1, 'koy');
const rYagmaOk = await motor.olayUygula(koyOda.kod, g1, yagmaOlayi);
assert.equal(rYagmaOk.basarili, true);
assert.equal((await motor.odaGetir(koyOda.kod)).evren.bayraklar.koy_yagmalandi, true);

// 8d. İkinci EvrenGezer (g2) aynı köyde g1'i satar -> -3 can ve anlatıcı notu canlı yayınlanır
const rIhanet = await motor.oyuncuEtkilesimUygula(koyOda.kod, g2, g1, 'arkadasini_sat');
assert.equal(rIhanet.basarili, true);
assert.equal(rIhanet.mesaj, 'Arkadaşın Gezgin2 seni sattı, dayak yedin -3 can');
assert.equal((await motor.oyuncuGetir(koyOda.kod, g1)).statlar.can, 3);
const sonKoyOda = await motor.odaGetir(koyOda.kod);
assert.equal(sonKoyOda.evren.bayraklar.ihanet_yasandi, true);
assert.ok(sonKoyOda.evren.anlaticiNotlari.some((n) => n.metin.includes('dayak yedin -3 can')), 'İhanet mesajı anlatıcı notlarına yazılmalı');

// 9. Sıfır İzlemeli "Anon Kimlik" Sistemi (Opt-In, PBKDF2, Ad/Şifre Değiştirme, Kalıcı Silme)
{
  const anonDepolama = bellekDepolamaOlustur();
  const tursoBellek = bellekMaceraDepoOlustur();
  let agIstekSayisi = 0;

  const mockFetch = async (_url, init) => {
    agIstekSayisi += 1;
    const govde = JSON.parse(init.body);
    const sonuc = await anonIslemIsle(govde.islem, govde.payload, govde.bilet || null, tursoBellek);
    return {
      ok: sonuc.ok,
      status: sonuc.durum,
      async json() {
        return sonuc.ok ? { veri: sonuc.veri } : { hata: sonuc.hata };
      }
    };
  };
  const secenekler = { depolama: anonDepolama, fetchFn: mockFetch, workerUrl: 'https://tentifor.com/api/macera' };

  // 9a. Giriş yapılmadan ağ isteği atılmamalı
  const baslangic = anonDurumGetir(secenekler);
  assert.equal(baslangic.mod, 'yerel');
  assert.equal(baslangic.anonId, null);
  assert.equal(baslangic.bilet, null);
  assert.equal(agIstekSayisi, 0, 'anonDurumGetir() sunucuya istek atmamalı');

  anonCikisYap(secenekler);
  assert.equal(agIstekSayisi, 0, 'anonCikisYap() sunucuya istek atmamalı');

  // 9b. Kayıt ol (düz metin şifre ne localStorage'da ne DB'de bulunmamalı)
  const kayit = await anonKayitOl('gece_gezgini', 'gizliSifre123', secenekler);
  assert.equal(kayit.mod, 'bulut');
  assert.ok(kayit.anonId.startsWith('anon_'), 'anonId "anon_" ön ekiyle başlamalı');
  assert.equal(kayit.kullaniciAdi, 'gece_gezgini');
  assert.ok(kayit.bilet && kayit.bilet.length > 20);
  assert.equal(agIstekSayisi, 1);

  const yerelHam = anonDepolama.getItem(ANON_DEPOLAMA_ANAHTARI);
  assert.ok(!yerelHam.includes('gizliSifre123'), 'Düz metin şifre localStorage içine yazılmamalı');
  const dbTumMetin = [...tursoBellek.tablo.values()].join('\n');
  assert.ok(!dbTumMetin.includes('gizliSifre123'), 'Düz metin şifre veritabanında saklanmamalı');
  assert.ok(tursoBellek.tablo.has(`tentifor.anon.id.${kayit.anonId}`), 'tentifor.anon.id.<anonId> anahtarı olmalı');
  assert.ok(tursoBellek.tablo.has('tentifor.anon.ad.gece_gezgini'), 'tentifor.anon.ad.<ad> anahtarı olmalı');

  // 9c. Kullanıcı adı değiştirme (anonId sabit kalır, eski ad serbest kalır)
  const eskiAnonId = kayit.anonId;
  const adDegis = await anonKullaniciAdiDegistir('yeni_gezgin', 'gizliSifre123', secenekler);
  assert.equal(adDegis.anonId, eskiAnonId, 'Kullanıcı adı değişince anonId sabit kalmalı');
  assert.equal(adDegis.kullaniciAdi, 'yeni_gezgin');
  assert.ok(!tursoBellek.tablo.has('tentifor.anon.ad.gece_gezgini'), 'Eski kullanıcı adı anahtarı serbest bırakılmalı');
  assert.ok(tursoBellek.tablo.has('tentifor.anon.ad.yeni_gezgin'), 'Yeni kullanıcı adı anahtarı oluşturulmalı');

  // Başka biri eski adı artık alabilmeli
  const baskaDepolama = bellekDepolamaOlustur();
  const baskaKayit = await anonKayitOl('gece_gezgini', 'baskaSifre999', { ...secenekler, depolama: baskaDepolama });
  assert.notEqual(baskaKayit.anonId, eskiAnonId);

  // 9d. Şifre değiştirme ve eski biletin geçersiz kılınması
  const eskiBilet = adDegis.bilet;
  const sifreDegis = await anonSifreDegistir('gizliSifre123', 'yeniGucluSifre456', secenekler);
  assert.equal(sifreDegis.anonId, eskiAnonId);
  assert.notEqual(sifreDegis.bilet, eskiBilet, 'Şifre değişince yeni oturum bileti üretilmeli');

  // Eski biletle yapılan işlem reddedilmeli
  const eskiBiletSonuc = await anonIslemIsle(
    'anon_ad_degistir',
    { yeniKullaniciAdi: 'deneme_ad', mevcutSifre: 'yeniGucluSifre456' },
    eskiBilet,
    tursoBellek
  );
  assert.equal(eskiBiletSonuc.ok, false);
  assert.equal(eskiBiletSonuc.durum, 401, 'Eski oturum bileti geçersiz kılınmalı');

  // Çıkış + eski şifreyle giriş reddedilmeli + yeni şifreyle giriş başarılı olmalı
  const cikisOnceSayi = agIstekSayisi;
  anonCikisYap(secenekler);
  assert.equal(agIstekSayisi, cikisOnceSayi, 'Çıkış yaparken sunucuya istek atılmamalı');
  await assert.rejects(() => anonGirisYap('yeni_gezgin', 'gizliSifre123', secenekler), /hatalı/i);
  const giris = await anonGirisYap('yeni_gezgin', 'yeniGucluSifre456', secenekler);
  assert.equal(giris.anonId, eskiAnonId);
  assert.equal(giris.kullaniciAdi, 'yeni_gezgin');

  // 9e. Kalıcı silme
  const silme = await anonVeriSil('yeniGucluSifre456', secenekler);
  assert.equal(silme.silindi, true);
  assert.equal(anonDurumGetir(secenekler).mod, 'yerel');
  assert.ok(!tursoBellek.tablo.has(`tentifor.anon.id.${eskiAnonId}`), 'Silinen anonId DB’den kalkmalı');
  assert.ok(!tursoBellek.tablo.has('tentifor.anon.ad.yeni_gezgin'), 'Silinen kullanıcı adı DB’den kalkmalı');

  // 9f. macera/index.html entegrasyon kontrolleri
  const maceraHtml = fs.readFileSync(path.join(ROOT, 'macera/index.html'), 'utf8');
  assert.ok(!maceraHtml.includes('misafir-bilet'), 'macera/index.html içinde "misafir-bilet" sabiti kalmamalı');
  assert.ok(maceraHtml.includes('anonDurumGetir'), 'macera/index.html Anon Kimlik modülüne bağlı olmalı');
  assert.ok(maceraHtml.includes('odaKatilKutusu'), 'macera/index.html içinde Bu Odaya Katıl kutusu olmalı');
}

// 10. Anon Kasa: Para/Ödül/Madalya Koruması, İsteğe Bağlı İzinler, AES-GCM Şifreleme, Supabase Yormayan GitHub Evren Açma ve ZIP Yedek
{
  const kasaDepolama = bellekDepolamaOlustur();
  const tursoBellek = bellekMaceraDepoOlustur();

  // Anon kullanıcı oluştur
  const kayitRes = await anonIslemIsle('anon_kayit', { kullaniciAdi: 'kasa_gezgini', sifre: 'kasaSifre123' }, null, tursoBellek);
  assert.equal(kayitRes.ok, true);
  const { anonId, bilet } = kayitRes.veri;
  const anonDurum = { anonId, kullaniciAdi: 'kasa_gezgini', bilet, mod: 'bulut' };

  // 10a. İzinler kapalıyken bile para/ödül/madalya korunur
  const cuzdanKayit = await anonIslemIsle(
    'anon_cuzdan_kaydet',
    { ecka: 250, oduller: ['ilk_zafer'], madalyalar: ['tomyeli_kasif'] },
    bilet,
    tursoBellek
  );
  assert.equal(cuzdanKayit.ok, true);
  assert.equal(cuzdanKayit.veri.cuzdan.ecka, 250);
  const cuzdanOku = await anonIslemIsle('anon_cuzdan_getir', {}, bilet, tursoBellek);
  assert.equal(cuzdanOku.veri.cuzdan.ecka, 250);
  assert.deepEqual(cuzdanOku.veri.cuzdan.madalyalar, ['tomyeli_kasif']);

  // İzin kapalıyken şifreli taslak barındırma reddedilmeli (403)
  const veriSifresi = veriSifresiUret();
  const ornekEvren = { id: 'anon-e900', ad: 'Gizli Buzul Evreni', hikayeler: [{ baslik: 'Kuzey Notu', metin: 'Çok gizli metin.' }] };
  const sifreliPaket = await anonIcerikSifrele(ornekEvren, veriSifresi);
  assert.equal(sifreliPaket.sifreli, true);
  assert.equal(sifreliPaket.alg, 'AES-GCM');
  assert.ok(!JSON.stringify(sifreliPaket).includes('Gizli Buzul Evreni'), 'Şifreli pakette düz metin bulunmamalı');

  const izinsizKayit = await anonIslemIsle(
    'anon_sifreli_taslak_kaydet',
    { taslakId: 'anon-e900', tur: 'evren', sifreliPaket },
    bilet,
    tursoBellek
  );
  assert.equal(izinsizKayit.ok, false);
  assert.equal(izinsizKayit.durum, 403, 'Taslak barındırma izni olmadan buluta yazılamamalı');

  // 10b. İzin açılınca şifreli taslak barındırılabilir ve şifreyle çözülür
  const izinAc = await anonIslemIsle('anon_izin_guncelle', { taslakBarindirma: true, evrenler: true }, bilet, tursoBellek);
  assert.equal(izinAc.ok, true);
  assert.equal(izinAc.veri.bulutIzinleri.taslakBarindirma, true);
  const izinliKayit = await anonIslemIsle(
    'anon_sifreli_taslak_kaydet',
    { taslakId: 'anon-e900', tur: 'evren', sifreliPaket },
    bilet,
    tursoBellek
  );
  assert.equal(izinliKayit.ok, true);
  const cozulmus = await anonIcerikCoz(sifreliPaket, veriSifresi);
  assert.equal(cozulmus.ad, 'Gizli Buzul Evreni');

  // İstemci tarafı izin kapalı/açık kontrolü
  await anonBulutIzinleriGuncelle({ taslakBarindirma: false }, { depolama: kasaDepolama, sunucuyaYaz: false });
  const hakYok = await anonTaslakHazirlaVeSifrele(ornekEvren, { depolama: kasaDepolama, anonDurum, idbDevreDisi: true });
  assert.equal(hakYok.barindirmaHakkiVar, false);

  // 10c. Telefonda veri şifresi varsa Supabase'e HİÇ İSTEK ATILMAMALI
  await kaliciVeriSifresiKaydet(anonId, veriSifresi, { depolama: kasaDepolama, idbDevreDisi: true });
  let supabaseCagriSayisi = 0;
  const mockGithubVeSupabaseFetch = async (url) => {
    if (String(url).includes('raw.githubusercontent.com')) {
      return { ok: true, status: 200, async json() { return sifreliPaket; } };
    }
    if (String(url).includes('/rest/v1/rpc/anonim_veri_sifresi_getir')) {
      supabaseCagriSayisi += 1;
      return { ok: true, status: 200, async json() { return { ok: true, anon_id: anonId, veri_sifresi: veriSifresi }; } };
    }
    return { ok: false, status: 404, async json() { return {}; } };
  };
  const githubUrl = 'https://raw.githubusercontent.com/selim4747/tentiforapp-media/main/anon-e900.json';
  const ortakSecenek = { depolama: kasaDepolama, anonDurum, fetchFn: mockGithubVeSupabaseFetch, idbDevreDisi: true };

  // Senaryo A: Telefonda doğru şifre var -> Supabase 0 çağrı
  const acA = await githubEvrenCekVeAc(githubUrl, ortakSecenek);
  assert.equal(acA.icerik.ad, 'Gizli Buzul Evreni');
  assert.equal(acA.sifreKaynagi, 'telefon');
  assert.equal(acA.supabaseIstegiAtildi, false);
  assert.equal(supabaseCagriSayisi, 0, 'Telefonda veri şifresi varken Supabase çağrılmamalı');

  // Senaryo B: Telefondaki şifre silinmiş -> Supabase'den çeker ve telefona kaydeder
  await kaliciVeriSifresiSil(anonId, { depolama: kasaDepolama, idbDevreDisi: true });
  const acB = await githubEvrenCekVeAc(githubUrl, ortakSecenek);
  assert.equal(acB.icerik.ad, 'Gizli Buzul Evreni');
  assert.equal(acB.sifreKaynagi, 'supabase');
  assert.equal(acB.supabaseIstegiAtildi, true);
  assert.equal(supabaseCagriSayisi, 1);
  assert.equal(await kaliciVeriSifresiOku(anonId, { depolama: kasaDepolama, idbDevreDisi: true }), veriSifresi);

  // Bir sonraki açılışta artık telefonda olduğu için Supabase tekrar çağrılmaz!
  const acB2 = await githubEvrenCekVeAc(githubUrl, ortakSecenek);
  assert.equal(acB2.sifreKaynagi, 'telefon');
  assert.equal(supabaseCagriSayisi, 1);

  // Senaryo C: Telefondaki şifre yanlış -> Supabase'den doğrusunu çekip açar ve telefonu düzeltir
  await kaliciVeriSifresiKaydet(anonId, veriSifresiUret(), { depolama: kasaDepolama, idbDevreDisi: true });
  const acC = await githubEvrenCekVeAc(githubUrl, ortakSecenek);
  assert.equal(acC.icerik.ad, 'Gizli Buzul Evreni');
  assert.equal(acC.sifreKaynagi, 'supabase');
  assert.equal(supabaseCagriSayisi, 2);
  assert.equal(await kaliciVeriSifresiOku(anonId, { depolama: kasaDepolama, idbDevreDisi: true }), veriSifresi);

  // 10d. Saf ES6 ZIP üretici ve çıkış öncesi ZIP uyarısı
  const ekTaslak = [{ ad: 'evren-taslagi.json', icerik: ornekEvren }];
  const uyari = cikisOncesiZipUyarisiGerekliMi(ekTaslak, { depolama: kasaDepolama });
  assert.equal(uyari.uyar, true);
  assert.ok(uyari.mesaj.includes('.zip') && uyari.mesaj.includes('önbellek'), 'Çıkış uyarısı .zip ve önbellek bilgisini içermeli');

  const zipSonuc = taslaklariZiple(ekTaslak, { depolama: kasaDepolama });
  assert.ok(zipSonuc.dosyaAdi.endsWith('.zip'));
  assert.equal(zipSonuc.zipBayt[0], 0x50); // 'P'
  assert.equal(zipSonuc.zipBayt[1], 0x4b); // 'K'
  assert.equal(zipSonuc.zipBayt[2], 0x03);
  assert.equal(zipSonuc.zipBayt[3], 0x04);
}

console.log('✓ tests/macera-motor.mjs geçti (35 metot, CSP/Turso, 3 senaryo, komşu kısıtı, site haritası, harita editörü, özel para birimi, sis perdesi, NPC, devriye düşman, görev, süreli kurallar, Olay Motoru v2, özel metinler, eşya kazanım mesajı, PvP etkileşim, Sıfır İzlemeli Anon Kimlik ve Anon Kasa/Şifreli Taslak/ZIP).');
