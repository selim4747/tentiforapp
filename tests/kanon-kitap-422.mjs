import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const canonical = JSON.parse(fs.readFileSync(path.join(root, 'veri.json'), 'utf8'));
const packaged = JSON.parse(fs.readFileSync(path.join(root, 'uygulama/kabuk/www/veri.json'), 'utf8'));
assert.deepEqual(packaged, canonical, 'Web/uygulama JSON kopyası kök kanon verisiyle aynı olmalı');

const blob = JSON.stringify(canonical);
const required = [
  'yarı zamanlı bir Evrengezer',
  "24'ten önce 23 evren",
  'Ruh 4, Evren 3 boyutludur',
  'yaratılmış olan, klon ve koruyucu',
  'aktif rol alır',
  'Doğuştan Evrengezerler kendi Evrengezer bedenleriyle',
  'yalnızca ruh + taş olarak gezer',
  'nereye gideceğini hiç seçememesinin',
  'ilk Evrengezeri öldürdüğünde',
  'Yejen, Feil’in E25’in Lebgası',
  '554 yıl',
  '12,5 saat gündüz',
  'bisiklet benzeri',
  'sürgün sistemi yoktur',
  'beş klon',
  "Feil'i affetmedi",
  'The Doctor',
  'ruhu yoktur, cenneti yoktur',
  '1 ay boyunca kapalı',
  '10 kat azalmıştır',
  'yönetici odası',
  'Tömye Kütüphane Birliği',
];
for (const phrase of required) {
  assert.ok(blob.includes(phrase), `Eksik kanon ifadesi: ${phrase}`);
}

assert.equal(blob.includes('aktif rol almaz'), false, 'Lebga için eski “aktif rol almaz” ifadesi kalmamalı');

const gaps = canonical.bosluklar.map((item) => item.madde).join('\n');
assert.match(gaps, /sabah\/öğle\/gece/, 'Günün dilim adları açık soru olarak kalmalı');
assert.match(gaps, /Tarı/, 'Tarı görünüşü / Delilik uzunluğu açık kalmalı');
assert.match(gaps, /Saek/, 'Saek belalısının adı açık kalmalı');
assert.match(gaps, /2–4\./, '2–4. görevli adları açık kalmalı');
assert.match(gaps, /Pileg/, 'Pileg çocuklarının adları açık kalmalı');

const hybrid = canonical.evren.find((item) => item.id === 'dogustanVeMelez');
assert.ok(hybrid, 'Doğuştan/melez ayrımı kaydı bulunmalı');
assert.match(hybrid.metin, /Ölümsüzdürler/);
assert.match(hybrid.gizli[0].metin, /küçük bir alanı etkiler/);

console.log('Evren Kitabı v4.2.2 eksik kanon testleri başarılı.');
