import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  bosHaritaOlustur,
  haritaNoktaEkle,
  haritaBaglantiDegistir,
  haritaSekilEkle,
  haritaCizgiEkle,
  haritaOgeSil,
  haritaPaketiniKlonla,
  haritaAltGecitEkle,
  koordinatKirp,
  kalinlikKirp,
  rdpSadelestir,
  cokgenAlani,
  yolUzunlugu,
  serbestCizimTamamla,
  gorunumSinirla,
  gorunumYakinlastir,
  ikiParmakGorunum,
  DokunusOturumu,
  CizimGecmisi,
  anlikGoruntuyuUygula,
  HARITA_CIZIM_MAKS_NOKTA
} from '../js/macera/macera-harita-editor.js';
import { haritayiMaceraVerisineCevir } from '../js/macera/macera-harita-baglanti.js';

// 1) Koordinat: 0–100, 1 ondalık; kalınlık 1–24.
assert.equal(koordinatKirp(123.456), 100);
assert.equal(koordinatKirp(-5), 0);
assert.equal(koordinatKirp(12.345), 12.3);
assert.equal(koordinatKirp('bozuk', 50), 50);
assert.equal(kalinlikKirp(99), 24);
assert.equal(kalinlikKirp(0), 1);
assert.equal(kalinlikKirp(7.26), 7.3);
assert.equal(kalinlikKirp('x', 5), 5);

// 2) RDP sadeleştirme: gürültülü neredeyse düz çizgi 2 uca iner, uçlar korunur.
const gurultulu = [];
for (let i = 0; i <= 200; i += 1) gurultulu.push([i / 2, 50 + Math.sin(i / 10) * 0.05]);
const sade = rdpSadelestir(gurultulu, 0.5);
assert.ok(sade.length < 10, `RDP noktaları azaltmalı (${sade.length})`);
assert.deepEqual(sade[0], gurultulu[0]);
assert.deepEqual(sade[sade.length - 1], gurultulu[gurultulu.length - 1]);

// 3) Serbest çizgi: yumuşatılır, sadeleştirilir, sınıra uyar, koordinatlar 1 ondalık.
const hamCizgi = [];
for (let i = 0; i <= 900; i += 1) {
  const t = i / 900;
  hamCizgi.push([10 + t * 60 + Math.sin(t * 20) * 0.3, 30 + Math.sin(t * Math.PI) * 20]);
}
const serbestCizgi = serbestCizimTamamla(hamCizgi, { karaMi: false });
assert.ok(serbestCizgi, 'geçerli serbest çizgi oluşmalı');
assert.equal(serbestCizgi.karaMi, false);
assert.ok(serbestCizgi.noktalar.length >= 2 && serbestCizgi.noktalar.length <= HARITA_CIZIM_MAKS_NOKTA);
assert.ok(serbestCizgi.noktalar.length < hamCizgi.length / 4, 'nokta sayısı belirgin azalmalı');
for (const [x, y] of serbestCizgi.noktalar) {
  assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, 'koordinat 0–100 içinde olmalı');
  assert.equal(Math.round(x * 10) / 10, x, 'x 1 ondalık olmalı');
  assert.equal(Math.round(y * 10) / 10, y, 'y 1 ondalık olmalı');
}
for (let i = 1; i < serbestCizgi.noktalar.length; i += 1) {
  const a = serbestCizgi.noktalar[i - 1];
  const b = serbestCizgi.noktalar[i];
  assert.ok(a[0] !== b[0] || a[1] !== b[1], 'ardışık yinelenen nokta olmamalı');
}

// 4) Kara kendiliğinden kapanır; başlangıç ve bitiş aynı noktaya dönmeden de geçerli alan oluşur.
const hamKara = [];
for (let i = 0; i <= 300; i += 1) {
  const a = (i / 300) * Math.PI * 1.6;
  hamKara.push([50 + Math.cos(a) * 20, 50 + Math.sin(a) * 15]);
}
const serbestKara = serbestCizimTamamla(hamKara, { karaMi: true });
assert.ok(serbestKara, 'açık uçlu kara da kapanıp geçerli olmalı');
assert.equal(serbestKara.karaMi, true);
assert.ok(serbestKara.noktalar.length >= 3 && serbestKara.noktalar.length <= HARITA_CIZIM_MAKS_NOKTA);
assert.ok(cokgenAlani(serbestKara.noktalar) > 100, 'kara alanı korunmalı');
const ilkNokta = serbestKara.noktalar[0];
const sonNokta = serbestKara.noktalar[serbestKara.noktalar.length - 1];
assert.ok(ilkNokta[0] !== sonNokta[0] || ilkNokta[1] !== sonNokta[1], 'kapanış çift nokta olarak eklenmez');

// 5) Yanlış dokunuş şekil oluşturmaz: tek nokta, kısa hareket, çok küçük alan.
assert.equal(serbestCizimTamamla([[50, 50]], { karaMi: false }), null);
assert.equal(serbestCizimTamamla([[50, 50], [50.2, 50.1]], { karaMi: false }), null);
assert.equal(serbestCizimTamamla([[50, 50], [50.3, 50], [50.2, 50.2], [50, 50.3]], { karaMi: true }), null);
assert.equal(serbestCizimTamamla([], { karaMi: true }), null);

// 6) Büyük çizim: ham nokta sınırı, sadeleştirme ve 1 MB worker gövde sınırı.
const hamBuyuk = [];
for (let i = 0; i <= 6000; i += 1) {
  const t = i / 6000;
  hamBuyuk.push([t * 100, 50 + Math.sin(t * 500) * 0.4]);
}
const buyukSonuc = serbestCizimTamamla(hamBuyuk, { karaMi: false });
assert.ok(buyukSonuc && buyukSonuc.noktalar.length <= HARITA_CIZIM_MAKS_NOKTA);
assert.ok(JSON.stringify(buyukSonuc.noktalar).length < 8000, 'büyük tek çizim kayıt boyutu küçük kalmalı');

let noktaSayaci = 0;
const noktaUret = () => {
  const liste = [];
  for (let i = 0; i < HARITA_CIZIM_MAKS_NOKTA; i += 1) {
    noktaSayaci += 1;
    liste.push([Math.round((noktaSayaci % 1000) / 10 * 10) / 10, Math.round(((noktaSayaci * 7) % 1000) / 10 * 10) / 10]);
  }
  return liste;
};
const buyukHarita = bosHaritaOlustur({ id: 'buyuk', ad: 'Büyük Harita', seviye: 'dunya' });
for (let i = 0; i < 50; i += 1) {
  haritaSekilEkle(buyukHarita, noktaUret(), { ad: `Kara ${i}`, renk: '#DCE5D5', kalinlik: 3 });
}
for (let i = 0; i < 100; i += 1) {
  haritaCizgiEkle(buyukHarita, noktaUret(), { tur: i % 2 ? 'nehir' : 'yol', renk: '#5A9AC4', kalinlik: 7 });
}
const buyukBoyut = Buffer.byteLength(JSON.stringify(buyukHarita), 'utf8');
assert.ok(buyukBoyut < 1_000_000, `büyük çizim kaydı 1 MB altında kalmalı (${buyukBoyut} bayt)`);
assert.match(fs.readFileSync('worker/tentimacera.js', 'utf8'), /MAX_GOVDE_BAYT\s*=\s*1_000_000/);

// 7) Yakınlaştırma pivotu: imlecin altındaki harita noktası sabit kalır.
const W = 2000;
const H = 1000;
for (const [fx, fy] of [[0.5, 0.5], [0.2, 0.7], [0.8, 0.3]]) {
  const g0 = { k: 1, x: 0, y: 0 };
  const g1 = gorunumYakinlastir(g0, { w: W, h: H, yeniK: 2.5, fx, fy });
  assert.equal(g1.k, 2.5);
  const dunyaOnce = { x: g0.x + fx * (W / g0.k), y: g0.y + fy * (H / g0.k) };
  const dunyaSonra = { x: g1.x + fx * (W / g1.k), y: g1.y + fy * (H / g1.k) };
  assert.ok(Math.abs(dunyaOnce.x - dunyaSonra.x) < 0.5, 'yakınlaştırmada imleç altındaki x sabit kalmalı');
  assert.ok(Math.abs(dunyaOnce.y - dunyaSonra.y) < 0.5, 'yakınlaştırmada imleç altındaki y sabit kalmalı');
}
assert.equal(gorunumYakinlastir({ k: 1, x: 0, y: 0 }, { w: W, h: H, yeniK: 99 }).k, 12);
assert.equal(gorunumSinirla({ k: 0.2, x: -50, y: -50 }, W, H).k, 1);
assert.deepEqual(gorunumSinirla({ k: 2, x: 99999, y: -20 }, W, H), { k: 2, x: 1000, y: 0 });

// İki parmak: başlangıç orta noktasındaki dünya noktası yeni orta noktaya taşınır.
const gIki0 = { k: 2, x: 200, y: 100 };
const fx0 = 0.3;
const fy0 = 0.4;
const fx1 = 0.6;
const fy1 = 0.7;
const dunyaIki = { x: gIki0.x + fx0 * (W / gIki0.k), y: gIki0.y + fy0 * (H / gIki0.k) };
const gIki1 = ikiParmakGorunum(gIki0, { w: W, h: H, fx0, fy0, fx1, fy1, oran: 1.5 });
assert.ok(Math.abs((gIki1.x + fx1 * (W / gIki1.k)) - dunyaIki.x) < 0.5);
assert.ok(Math.abs((gIki1.y + fy1 * (H / gIki1.k)) - dunyaIki.y) < 0.5);

// 8) Dokunma oturumu: ikinci parmak yarım çizgiyi iptal eder, iki parmak kaydırır.
const dokunus = new DokunusOturumu({ kalemBeklemeMs: 500 });
let dr = dokunus.basla({ id: 1, tip: 'touch', x: 10, y: 10, simdi: 0 });
assert.equal(dr.tip, 'cizim');
assert.equal(dokunus.hareket({ id: 1, x: 15, y: 12, simdi: 16 }).tip, 'nokta');
assert.equal(dokunus.hamNoktalar.length, 2);
dr = dokunus.basla({ id: 2, tip: 'touch', x: 30, y: 10, simdi: 32 });
assert.equal(dr.tip, 'iptal', 'ikinci parmak çizimi iptal etmeli');
assert.equal(dokunus.cizimId, null);
assert.equal(dokunus.hamNoktalar.length, 0, 'yarım çizgi noktaları silinmeli');
assert.equal(dokunus.kaydirma, true);
assert.equal(dokunus.hareket({ id: 1, x: 12, y: 12, simdi: 48 }).tip, 'kaydirma');
assert.equal(dokunus.bitir({ id: 2, simdi: 64 }).tip, 'kaydirma');
assert.equal(dokunus.bitir({ id: 1, simdi: 80 }).tip, 'kaydirma');
assert.equal(dokunus.kaydirma, false, 'tüm parmaklar kalkınca kaydırma biter');
dr = dokunus.basla({ id: 3, tip: 'touch', x: 40, y: 40, simdi: 100 });
assert.equal(dr.tip, 'cizim', 'iki parmak bitince tek parmak yeniden çizer');
dr = dokunus.bitir({ id: 3, simdi: 120 });
assert.equal(dr.tip, 'tamam');
assert.deepEqual(dr.noktalar, [[40, 40]]);

// Kalem kullanılırken avuç dokunuşu yok sayılır; kalem çizimi bozulmaz.
const kalem = new DokunusOturumu({ kalemBeklemeMs: 500 });
dr = kalem.basla({ id: 10, tip: 'pen', x: 20, y: 20, simdi: 0 });
assert.equal(dr.tip, 'cizim');
dr = kalem.basla({ id: 11, tip: 'touch', x: 90, y: 80, simdi: 1 });
assert.equal(dr.tip, 'yok', 'kalem varken avuç yok sayılmalı');
assert.equal(kalem.parmaklar.has(11), false);
assert.equal(kalem.hareket({ id: 11, x: 95, y: 85, simdi: 10 }).tip, 'yok');
assert.equal(kalem.hareket({ id: 10, x: 25, y: 22, simdi: 16 }).tip, 'nokta');
dr = kalem.bitir({ id: 10, simdi: 32 });
assert.equal(dr.tip, 'tamam');
assert.deepEqual(dr.noktalar, [[20, 20], [25, 22]]);
assert.equal(kalem.basla({ id: 12, tip: 'touch', x: 50, y: 50, simdi: 40 }).tip, 'yok', 'kalemden hemen sonra avuç yine yok sayılmalı');
assert.equal(kalem.basla({ id: 13, tip: 'touch', x: 50, y: 50, simdi: 1500 }).tip, 'cizim');

// 9) Geri al / yinele ve silgi (tüm çizgiyi siler), mevcut nokta/bağlantı/alt geçit korunur.
const gHarita = bosHaritaOlustur({ id: 'g1', ad: 'Geri Al Testi', seviye: 'dunya' });
const noktaA = haritaNoktaEkle(gHarita, { x: 20, y: 30, ad: 'A' });
const noktaB = haritaNoktaEkle(gHarita, { x: 70, y: 60, ad: 'B' });
assert.equal(haritaBaglantiDegistir(gHarita, noktaA.id, noktaB.id), true);
gHarita.npcler = [{ id: 'npc_1', ad: 'Bekçi', dugumId: noktaA.id }];
gHarita.dusmanlar = [{ id: 'dus_1', ad: 'Devriye', dugumId: noktaB.id }];
gHarita.olaylar = [{ id: 'ol_1', ad: 'Sandık', dugumId: noktaA.id }];
const altHarita = haritaAltGecitEkle({ g1: gHarita }, 'g1', noktaA.id, { seviye: 'sehir' });
assert.ok(altHarita && gHarita.yerler.find((y) => y.id === noktaA.id).altGecit.harita === altHarita.id);

const gecmis = new CizimGecmisi(gHarita);
const kara = haritaSekilEkle(gHarita, [[10, 10], [40, 10], [40, 40]], { ad: 'Kara', renk: '#123456', kalinlik: 5 });
assert.ok(kara);
gecmis.kaydet(gHarita);
const cizgi = haritaCizgiEkle(gHarita, [[10, 60], [80, 70]], { tur: 'nehir', ad: 'Nehir', renk: '#336699', kalinlik: 8 });
assert.ok(cizgi);
assert.equal(cizgi.renk, '#336699');
assert.equal(cizgi.kalinlik, 8);
gecmis.kaydet(gHarita);

assert.equal(haritaOgeSil(gHarita, 'cizgi', cizgi.id), true, 'silgi çizginin tamamını silmeli');
assert.ok(!gHarita.cizgiler.some((c) => c.id === cizgi.id));
gecmis.kaydet(gHarita);
assert.equal(haritaOgeSil(gHarita, 'kara', kara.id), true, 'silgi karayı silmeli');
assert.ok(!gHarita.yerler.some((y) => y.id === kara.id));
gecmis.kaydet(gHarita);
assert.equal(haritaOgeSil(gHarita, 'cizgi', 'olmayan'), false);

const geriBir = gecmis.geriAl();
assert.ok(geriBir && geriBir.yerler.some((y) => y.id === kara.id) && !geriBir.cizgiler.some((c) => c.id === cizgi.id), 'geri alınan kara geri gelmeli, silinen çizgi gelmemeli');
anlikGoruntuyuUygula(gHarita, geriBir);
assert.equal(gHarita.yerler.some((y) => y.id === kara.id), true);
assert.equal(gHarita.cizgiler.length, 0);
const yineSon = gecmis.yinele();
assert.ok(yineSon && !yineSon.yerler.some((y) => y.id === kara.id), 'yineleme kara silgisini yeniden uygulamalı');
anlikGoruntuyuUygula(gHarita, yineSon);

assert.ok(gHarita.yerler.some((y) => y.id === noktaA.id), 'nokta korunmalı');
assert.ok(gHarita.yerler.find((y) => y.id === noktaA.id).baglantilar.includes(noktaB.id), 'bağlantı korunmalı');
assert.ok(gHarita.yerler.find((y) => y.id === noktaA.id).altGecit, 'iç harita geçidi korunmalı');
assert.equal(gHarita.npcler.length, 1);
assert.equal(gHarita.dusmanlar.length, 1);
assert.equal(gHarita.olaylar.length, 1);

// 10) Eski harita ve bilinmeyen alanlar korunur; yeni alanlar macera verisine taşınır.
const eskiHarita = {
  id: 'eski',
  ad: 'Eski Harita',
  seviye: 'dunya',
  genislik: 2000,
  yukseklik: 1000,
  yerler: [
    { id: 'a', ad: 'A', tur: 'Şehir', x: 10, y: 20, baslangicDurumu: 'dusman', gizli: true, acilisBayragi: 'bayrak', baglantilar: ['b'], altGecit: { harita: 'a_ic', yer: 'i1' }, ozelAlan: 'korunur' },
    { id: 'b', ad: 'Kara', tur: 'Kıta', x: 20, y: 20, renk: '#ABCDEF', kalinlik: 4, sekil: [[0, 0], [10, 0], [10, 10], [0, 10]] }
  ],
  cizgiler: [{ id: 'c1', tur: 'nehir', ad: 'Nehir', noktalar: [[0, 0], [5, 5]], renk: '#123456', kalinlik: 9, bilinmeyen: 'korunur' }],
  binalar: [{ id: 'b1', ad: 'Bina' }],
  sokaklar: [{ id: 's1', ad: 'Sokak', noktalar: [[0, 0], [1, 1]] }],
  kentAlanlari: [{ id: 'k1', tur: 'park', sekil: [[0, 0], [2, 0], [2, 2]] }],
  bilinmeyenHaritaAlani: { korunur: true }
};
const klonPaket = haritaPaketiniKlonla({ eski: eskiHarita }, 'eski');
assert.deepEqual(klonPaket.haritalar.eski, eskiHarita, 'klonlama tüm alanları korumalı');
const cevrilen = haritayiMaceraVerisineCevir(eskiHarita, {});
assert.equal(cevrilen.haritalar.eski.cizgiler[0].kalinlik, 9);
assert.equal(cevrilen.haritalar.eski.cizgiler[0].renk, '#123456');
assert.equal(cevrilen.haritalar.eski.cizgiler[0].bilinmeyen, 'korunur');
const cevrilenA = cevrilen.dugumler.find((d) => d.id === 'a');
assert.equal(cevrilenA.baslangicDurumu, 'dusman');
assert.equal(cevrilenA.gizli, true);
assert.equal(cevrilenA.acilisBayragi, 'bayrak');
assert.deepEqual(cevrilenA.baglantilar, ['b']);
assert.deepEqual(cevrilenA.altGecit, { harita: 'a_ic', yer: 'i1' });

// 11) Web kayıt temizleyicisi (fanHaritaTemizle) yeni alanları silmez.
const fanKaynak = fs.readFileSync('js/studio/40-fan-atolye.js', 'utf8');
const fnBas = fanKaynak.indexOf('function fanHaritaTemizle');
assert.ok(fnBas >= 0, 'fanHaritaTemizle bulunmalı');
let fnSon = fanKaynak.indexOf('{', fnBas);
let derinlik = 0;
for (; fnSon < fanKaynak.length; fnSon += 1) {
  const c = fanKaynak[fnSon];
  if (c === '{') derinlik += 1;
  else if (c === '}') {
    derinlik -= 1;
    if (derinlik === 0) { fnSon += 1; break; }
  }
}
const fnKod = fanKaynak.slice(fnBas, fnSon);
const fanMetin = (v, max) => String(v == null ? '' : v).slice(0, max);
const FAN_GECIT = /^#\/ev\/(site|fan|benim)\/[\w-]{1,40}$|^#\/ev\/e99$|^#\/arsiv$/;
const fanHaritaTemizle = new Function(
  'fanMetin', 'fanUuid', 'FAN_GECIT', 'sehirTemizle', 'evrenHaritaStilTemizle',
  `${fnKod}\nreturn fanHaritaTemizle;`
)(fanMetin, () => '', FAN_GECIT, undefined, undefined);

const webMap = {
  seviye: 'dunya',
  genislik: 2000,
  yukseklik: 1000,
  renk: '#BFD8EC',
  yerler: [
    {
      id: 'a', ad: 'A', tur: 'Şehir', x: 12.34, y: 56.78,
      baslangicDurumu: 'kaos', gizli: true, acilisBayragi: 'acildi', baglantilar: ['b', '!!!'],
      renk: '#123456', kalinlik: 5, etiketX: 10.5, etiketY: 20.5, altGecit: { harita: 'alt1', yer: '' }
    },
    { id: 'b', ad: 'Kara', tur: 'Kıta', x: 50, y: 50, renk: '#ABCDEF', kalinlik: 4, sekil: [[0, 0], [10, 0], [10, 10], [0, 10]] }
  ],
  cizgiler: [
    { id: 'c1', tur: 'nehir', ad: 'Nehir', renk: '#336699', kalinlik: 8, noktalar: [[0, 0], [50, 50]] }
  ],
  altHaritalar: [
    { id: 'alt1', ad: 'Alt', seviye: 'sehir', ust: { harita: '', yer: 'a' }, yerler: [] }
  ]
};
const webTemiz = fanHaritaTemizle(webMap);
const webYer = webTemiz.yerler.find((y) => y.id === 'a');
assert.equal(webYer.baslangicDurumu, 'kaos', 'başlangıç durumu korunmalı');
assert.equal(webYer.gizli, true, 'gizli alanı korunmalı');
assert.equal(webYer.acilisBayragi, 'acildi', 'açılış bayrağı korunmalı');
assert.deepEqual(webYer.baglantilar, ['b'], 'bağlantılar korunmalı');
assert.equal(webYer.renk, '#123456', 'kara/yer rengi korunmalı');
assert.equal(webYer.kalinlik, 5, 'kara kalınlığı korunmalı');
assert.equal(webYer.etiketX, 10.5);
assert.equal(webYer.etiketY, 20.5);
assert.deepEqual(webYer.altGecit, { harita: 'alt1', yer: '' }, 'iç harita geçidi korunmalı');
const webCizgi = webTemiz.cizgiler[0];
assert.equal(webCizgi.renk, '#336699', 'çizgi rengi korunmalı');
assert.equal(webCizgi.kalinlik, 8, 'çizgi kalınlığı korunmalı');
const uzunSekil = fanHaritaTemizle({ yerler: [{ id: 'uzun', ad: 'Uzun', tur: 'Kıta', x: 50, y: 50, sekil: Array.from({ length: 320 }, (_, i) => [i % 100, i / 4]) }] });
assert.equal(uzunSekil.yerler[0].sekil.length, 300, 'web temizleyici 300 noktaya kadar korumalı');
const uzunCizgi = fanHaritaTemizle({ cizgiler: [{ id: 'u', tur: 'yol', noktalar: Array.from({ length: 320 }, (_, i) => [i % 100, i / 4]) }] });
assert.equal(uzunCizgi.cizgiler[0].noktalar.length, 300, 'web temizleyici çizgi noktalarını 300’e kadar korumalı');

// 12) Web çıktısı Aşama 2 uygulama kodunu taşımaz.
const ortamTest = fs.readFileSync('tests/ortam-algilama.mjs', 'utf8');
assert.match(ortamTest, /harita-tam-ekran\.js/, 'ortam testi APK/masaüstü enjeksiyonunu doğrulamalı');
assert.match(fs.readFileSync('macera/index.html', 'utf8'), /TentiforMaceraHaritaKopru/);
assert.match(fs.readFileSync('js/engine/evren-harita-coklu.js', 'utf8'), /TentiforEvrenHaritaKopru/, 'evren atölyesi tam ekran köprüsü bulunmalı');
assert.match(fs.readFileSync('js/engine/evren-harita-coklu.js', 'utf8'), /evrenHaritaTamEkranDugmesi/, 'evren atölyesi araç çubuğu düğme kancasını çağırmalı');
assert.match(fs.readFileSync('js/uygulama/harita-tam-ekran.js', 'utf8'), /evrenHaritaTamEkranDugmesi/, 'uygulama katmanı evren atölyesi düğmesini tanımlamalı');
assert.match(fs.readFileSync('js/uygulama/harita-tam-ekran.js', 'utf8'), /data-evh-tam-ekran/, 'evren atölyesi tam ekran düğmesi tıklaması bağlanmalı');

console.log(`Harita editörü (Aşama 2): PASS (sadeleştirme, kapanış, yanlış dokunuş, kayıt boyutu ${buyukBoyut} bayt, yakınlaştırma pivotu, ikinci parmak iptali, avuç, geri al/yinele, alan koruma)`);
process.exit(0);
