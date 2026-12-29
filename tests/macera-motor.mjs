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

console.log('✓ tests/macera-motor.mjs geçti (35 metot, CSP/Turso, 3 senaryo, komşu kısıtı, site haritası, harita editörü, özel para birimi, sis perdesi, NPC, devriye düşman, görev ve süreli kurallar).');
