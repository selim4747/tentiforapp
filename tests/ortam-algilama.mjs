import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const surum = JSON.parse(read('package.json')).version;

const ortamKod = read('js/core/ortam.js');

function ortamCalistir({ tauri = false, capacitor = false, protokol = 'https:', host = 'tentifor.com', kopru = null, kabuk = null } = {}) {
  const dinleyiciler = {};
  const document = {
    readyState: 'complete',
    addEventListener(tur, fn) { (dinleyiciler[tur] ||= []).push(fn); }
  };
  const win = {
    location: { protocol: protokol, hostname: host, href: `${protokol}//${host}/` },
    navigator: { userAgent: 'test' },
    Capacitor: capacitor ? { isNativePlatform: () => true } : undefined,
    __TAURI_INTERNALS__: tauri ? { invoke: () => {} } : undefined,
    TentiforKopru: kopru || undefined,
    kabukMu: kabuk || undefined
  };
  vm.runInNewContext(ortamKod, { window: win, document, console });
  return { win, document, dinleyiciler };
}

const web = ortamCalistir();
assert.equal(web.win.TentiforOrtam.platform(), 'web');
assert.equal(web.win.TentiforOrtam.isWeb(), true);
assert.equal(web.win.TentiforOrtam.uygulamaMi(), false);

const apk = ortamCalistir({ capacitor: true, host: 'localhost' });
assert.equal(apk.win.TentiforOrtam.platform(), 'apk');
assert.equal(apk.win.TentiforOrtam.isApk(), true);

const masaustu = ortamCalistir({ tauri: true, protokol: 'http:', host: 'tauri.localhost' });
assert.equal(masaustu.win.TentiforOrtam.platform(), 'masaustu');
assert.equal(masaustu.win.TentiforOrtam.isMasaustu(), true);
assert.equal(masaustu.win.TentiforOrtam.uygulamaMi(), true);

const masaustuProtokol = ortamCalistir({ protokol: 'tauri:', host: 'localhost' });
assert.equal(masaustuProtokol.win.TentiforOrtam.platform(), 'masaustu');

const genisletilmis = ortamCalistir({
  tauri: true,
  protokol: 'http:',
  host: 'tauri.localhost',
  kopru: { ortam: () => 'web', surum: () => surum },
  kabuk: () => false
});
assert.equal(genisletilmis.win.TentiforKopru.ortam(), 'masaustu');
assert.equal(genisletilmis.win.TentiforKopru.platform(), 'masaustu');
assert.equal(genisletilmis.win.kabukMu(), false, 'masaüstünde Capacitor kabuğu aktif olmamalı');

const apkGenisletilmis = ortamCalistir({
  capacitor: true,
  host: 'localhost',
  kopru: { ortam: () => 'web', surum: () => surum },
  kabuk: () => false
});
assert.equal(apkGenisletilmis.win.TentiforKopru.ortam(), 'capacitor', 'APK ortam değeri korunmalı');
assert.equal(apkGenisletilmis.win.kabukMu(), true);

const index = read('index.html');
const ortamSirasi = index.indexOf('js/core/ortam.js');
assert.ok(ortamSirasi > 0, 'index.html ortam algılamayı yüklemeli');
assert.ok(ortamSirasi < index.indexOf('js/paket-1.js'), 'ortam algılama paketlerden önce yüklenmeli');
assert.match(read('macera/index.html'), /js\/core\/ortam\.js/);

assert.match(read('js/core/46-guncelleme.js'), /guncellemeKapaliMi\(\)/);
assert.match(read('js/core/46-guncelleme.js'), /platform\(\) === "masaustu"/);
assert.match(read('js/core/24-arsiv-mantigi.js'), /TentiforOrtam&&TentiforOrtam\.platform\(\)==="masaustu"/);
assert.match(read('js/core/anon-kimlik.js'), /platform\(\) === "masaustu"[\s\S]*tentifor\.com\/api\/macera/);
assert.match(read('js/core/28-hesap.js'), /TentiforOrtam\.platform\(\)==="masaustu"/);
const worker = read('worker/index.js');
assert.match(worker, /'http:\/\/tauri\.localhost'/);
assert.match(worker, /'https:\/\/tauri\.localhost'/);

// Web çıktısı uygulama katmanını taşımaz.
// Tek istisna: canlı sayfadaki APK'nin yüklediği çizim modülü. Tarayıcı onu indirmez.
assert.deepEqual(fs.readdirSync(path.join(root, 'dist', 'js', 'uygulama')), ['harita-tam-ekran.js']);
assert.doesNotMatch(read('dist/sw.js'), /js\/uygulama\//, 'web önbelleği uygulama modülünü indirmemeli');
assert.doesNotMatch(read('dist/index.html'), /js\/uygulama\//, 'web ana sayfası uygulama koduna referans vermemeli');

// APK çıktısı uygulama katmanını ve sürüm etiketini taşır.
assert.ok(fs.existsSync(path.join(root, 'uygulama/kabuk/www/js/uygulama/surum-etiketi.js')), 'APK www uygulama katmanını içermeli');
assert.match(read('uygulama/kabuk/www/index.html'), /js\/uygulama\/surum-etiketi\.js/);
assert.match(read('uygulama/kabuk/www/macera/index.html'), /js\/uygulama\/surum-etiketi\.js/);
assert.ok(fs.existsSync(path.join(root, 'uygulama/kabuk/www/js/uygulama/harita-tam-ekran.js')), 'APK www tam ekran harita editörünü içermeli');
assert.match(read('uygulama/kabuk/www/macera/index.html'), /js\/uygulama\/harita-tam-ekran\.js/, 'APK macera sayfası tam ekran harita editörünü yüklemeli');
assert.match(read('uygulama/kabuk/www/index.html'), /js\/uygulama\/harita-tam-ekran\.js/, 'APK evren atölyesi (SPA) tam ekran harita editörünü yüklemeli');
assert.match(read('js/uygulama/surum-etiketi.js'), /'Windows'/, 'masaüstü etiketi kullanıcıya Windows demeli');
assert.doesNotMatch(read('dist/index.html'), /harita-tam-ekran/, 'web sayfası tam ekran editörünü yüklememeli');
assert.match(read('js/engine/evren-harita-coklu.js'), /TentiforEvrenHaritaKopru/, 'evren atölyesi köprüsü bulunmalı');
assert.match(read('js/uygulama/harita-tam-ekran.js'), /evrenHaritaTamEkranDugmesi/, 'uygulama katmanı evren atölyesi düğmesini tanımlamalı');
assert.doesNotMatch(read('dist/macera/index.html'), /js\/uygulama\/harita-tam-ekran\.js/, 'web macera sayfası tam ekran harita editörüne referans vermemeli');
assert.doesNotMatch(read('dist/index.html'), /js\/uygulama\/harita-tam-ekran\.js/, 'web evren atölyesi tam ekran harita editörüne referans vermemeli');
assert.doesNotMatch(read('dist/atolye/index.html'), /js\/uygulama\/harita-tam-ekran\.js/, 'web atölye sayfası tam ekran harita editörüne referans vermemeli');
assert.doesNotMatch(read('sw.js'), /js\/uygulama\//, 'web service worker uygulama kodunu önbelleğe almamalı');
assert.doesNotMatch(read('dist/sw.js'), /js\/uygulama\//);

// Masaüstü çıktısı: dist kopyası + uygulama katmanı + sürüm etiketi.
const masaustuWeb = path.join(root, 'uygulama/masaustu/web');
assert.ok(fs.existsSync(path.join(masaustuWeb, 'index.html')), 'npm run build masaüstü web çıktısını üretmeli');
assert.ok(fs.existsSync(path.join(masaustuWeb, 'js/uygulama/surum-etiketi.js')), 'masaüstü çıktısı sürüm etiketini içermeli');
assert.ok(fs.existsSync(path.join(masaustuWeb, 'js/uygulama/masaustu-kopru.js')));
assert.match(fs.readFileSync(path.join(masaustuWeb, 'index.html'), 'utf8'), /js\/uygulama\/surum-etiketi\.js/);
assert.match(fs.readFileSync(path.join(masaustuWeb, 'index.html'), 'utf8'), /js\/uygulama\/masaustu-kopru\.js/);
assert.ok(fs.existsSync(path.join(masaustuWeb, 'js/uygulama/harita-tam-ekran.js')), 'masaüstü çıktısı tam ekran harita editörünü içermeli');
assert.match(fs.readFileSync(path.join(masaustuWeb, 'macera/index.html'), 'utf8'), /js\/uygulama\/harita-tam-ekran\.js/, 'masaüstü macera sayfası tam ekran harita editörünü yüklemeli');
assert.match(fs.readFileSync(path.join(masaustuWeb, 'index.html'), 'utf8'), /js\/uygulama\/harita-tam-ekran\.js/, 'masaüstü evren atölyesi (SPA) tam ekran harita editörünü yüklemeli');
assert.match(fs.readFileSync(path.join(masaustuWeb, 'atolye/index.html'), 'utf8'), /js\/uygulama\/harita-tam-ekran\.js/, 'masaüstü atölye sayfası tam ekran harita editörünü yüklemeli');

const tauriConf = JSON.parse(read('uygulama/masaustu/src-tauri/tauri.conf.json'));
assert.equal(tauriConf.productName, 'TentiFor');
assert.equal(tauriConf.version, surum, 'Tauri sürümü surum.json/package.json sürümüyle aynı olmalı');
assert.equal(tauriConf.version, JSON.parse(read('surum.json')).surum);
assert.equal(tauriConf.bundle.active, true);
assert.ok(tauriConf.bundle.targets.includes('nsis'));
assert.equal(tauriConf.build.frontendDist, '../web');
const capability = JSON.parse(read('uygulama/masaustu/src-tauri/capabilities/default.json'));
assert.deepEqual(capability.permissions, ['core:default'], 'Tauri izinleri en azda tutulmalı');
assert.match(read('uygulama/masaustu/src-tauri/Cargo.toml'), new RegExp(`version = "${surum.replaceAll('.', '\\.')}"`));
assert.match(read('.github/workflows/desktop-build.yml'), /runs-on:\s*windows-latest/);
assert.match(read('.github/workflows/desktop-build.yml'), /actions\/upload-artifact@v4/);
assert.match(read('.github/workflows/desktop-build.yml'), /bundle\/nsis\/\*\.exe/);
assert.match(read('.github/workflows/desktop-build.yml'), /npm run build/);

console.log('Ortam algılama ve masaüstü katmanı: PASS (web/apk/masaustu, web çıktısında uygulama kodu yok, Tauri sürüm/izinleri ve Windows CI)');
process.exit(0);
