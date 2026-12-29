import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { MaceraDeposu, YerelDepo, TursoDepo } from '../js/macera/macera-depo.js';
import { MaceraMotoru } from '../js/macera/macera-motor.js';
import { HAZIR_SENARYOLAR, senaryoBul, dugumMetniUret } from '../js/macera/macera-senaryolar.js';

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

console.log('✓ tests/macera-motor.mjs geçti (35 metot, CSP/Turso koruması, 3 kanon senaryo, komşu kısıtı).');
