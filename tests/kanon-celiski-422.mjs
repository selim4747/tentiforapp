import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const readText = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function collectStrings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => collectStrings(item, out));
  return out;
}

const canonical = readJson('veri.json');
const packaged = readJson('uygulama/kabuk/www/veri.json');
const english = readJson('veri.en.json');
const englishPackaged = readJson('uygulama/kabuk/www/veri.en.json');

assert.deepEqual(packaged, canonical, 'Web/uygulama JSON kopyası kök kanon verisiyle aynı olmalı');
assert.deepEqual(englishPackaged, english, 'Web/uygulama EN kopyası kök İngilizce katmanla aynı olmalı');

const tr = collectStrings(canonical).join('\n');
const en = collectStrings(english).join('\n');
const game = [
  readText('js/oyun/06-karakter-oyunlari.js'),
  readText('js/paket-1.js'),
  readText('uygulama/kabuk/www/js/oyun/06-karakter-oyunlari.js'),
  readText('uygulama/kabuk/www/js/paket-1.js'),
].join('\n');

const goneTr = [
  'uzun süre bedensiz',
  'uzun süre dışarıda',
  'süper kıta',
  'sekiz kişiden',
  'sekiz kişinin oraya indiği',
  'Kurtulan kitaplar',
  'çevrilemeyen kitaplar',
  '97 tür meclise üyedir',
  '10000 yaşında',
  'gözlemle değil',
  'alelacele',
  'hazırlıklı değildim',
  'Kurucu bana binanın',
  'kimse resmî olarak',
  'ilişki tartışmalıdır',
  'iki ayrı güç sistemi sayar',
  'onlarca kurban',
  'Sonrasında yeni bir evren yarattı',
];
for (const phrase of goneTr) {
  assert.equal(tr.includes(phrase), false, `Eski çelişki TR veride kalmamalı: ${phrase}`);
}

const presentTr = [
  'bedensiz kalma süresinin kesin bir eşiği yoktur',
  'güçlü bir odaktır',
  "Tömye'de iki kıta vardır: Neot ve Votu",
  "Üç ana şehrin hepsi Neot'tadır",
  'on iki kişinin oraya indiği bilinir; dokuzu geri dönmüş, üçü ölmüştür',
  'Kitaplar tamamen yok edildi; çevrilecek hiçbir metin kalmadı',
  'Bilinen 97 tür vardır',
  'mecliste türü bulunmayan canlılar korunmaz',
  'gözlerindeki macera ışığını fark etti',
  'İlişkileri bu gözlemle başladı',
  'Yaşam kaybolduktan sonra',
  'Kurucuyla önceden hiç konuşmadım',
  'sıradan bir müşteri',
  'planlı biçimde, deneylere hazırlık olarak',
  'önceden planlanmış bir devirdi',
  'Kaelan siyah giydiği için "Siyah"',
  'Evrengezer doğasının kesin bir yanlış anlaşılmasıdır',
  'Gri binlerce kurbanının',
  "Star Run 2'den yıllar sonra",
  "Zal'ın ölümünden sonra L25 yükselip Tanrı'yla konuştu",
];
for (const phrase of presentTr) {
  assert.ok(tr.includes(phrase), `Kanon ifadesi TR veride bulunmalı: ${phrase}`);
}

assert.equal(game.includes('uzun süre dışarıda kalırsa boyut atlar'), false, 'Oyun metni süre eşiği söylememeli');
assert.ok(game.includes('yeterince güçlü odaklanırsa boyut atlar'), 'Oyun metni odak kuralını söylemeli');
assert.equal(game.includes('Yanmış bir Gırı kitabından kurtulan kelimeler'), false, 'Çevirmen oyunu kurtulan kitap varsaymamalı');

const goneEn = [
  '97-species council',
  'supercontinent',
  'eight people went',
  'surviving books',
  'hastily',
  'unprepared',
  'dozens of victims',
];
for (const phrase of goneEn) {
  assert.equal(en.includes(phrase), false, `Eski çelişki EN katmanda kalmamalı: ${phrase}`);
}

const presentEn = [
  'no fixed time threshold',
  'Neot and Votu',
  'All three major cities are on Neot',
  'nine returned',
  'completely destroyed',
  '97 known species',
  'light of adventure',
  'ordinary customer',
  'planned handover',
  'Years after Star Run 2',
  "After Zal's death",
  'wore black',
  'misunderstanding of Universe Wanderer',
  'thousands',
];
for (const phrase of presentEn) {
  assert.ok(en.includes(phrase), `Kanon ifadesi EN katmanda bulunmalı: ${phrase}`);
}

const timeline = canonical.zamanCizelgesi;
const ara = timeline.find((item) => item.no === 16);
const zal = timeline.find((item) => item.no === 17);
const tanri = timeline.find((item) => item.no === 18);
assert.ok(ara && zal && tanri, 'L25 zaman çizelgesi maddeleri bulunmalı');
assert.match(ara.baslik, /Ara evren/i);
assert.match(zal.baslik, /Zal/);
assert.match(tanri.baslik, /Tanrı/);
assert.ok(ara.no < zal.no && zal.no < tanri.no, 'Sıra Ara Evren → Zal → Tanrı olmalı');

const virus = canonical.evren.find((item) => item.id === 'evrengezerRuhVirusu');
assert.ok(virus?.gizli?.[0]?.metin.includes('aynı şeydir'), 'Kilitli katman Evrengezer/ruh virüsü özdeşliğini korumalı');
assert.equal(virus.metin.includes('İki aşamalıdır'), false, 'Kamusal özet kilitli katman ayrıntısını açmamalı');

const gaps = canonical.bosluklar.map((item) => item.madde).join('\n');
assert.match(gaps, /sabah\/öğle\/gece/, 'Sarı kutu açık soruları cevaplanmamalı');
assert.match(gaps, /Tarı/);
assert.match(gaps, /Saek/);
assert.match(gaps, /2–4\./);
assert.match(gaps, /Pileg/);

console.log('Evren Kitabı v4.2.2 çelişki düzeltme testleri başarılı.');
