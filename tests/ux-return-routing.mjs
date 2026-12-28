import assert from 'node:assert/strict';
import fs from 'node:fs';

const gezinme = fs.readFileSync('js/arayuz/18-gezinme.js', 'utf8');
const paket1 = fs.readFileSync('js/paket-1.js', 'utf8');
const atolye = fs.readFileSync('js/studio/83-evren-atolyesi.js', 'utf8');
const audit = fs.readFileSync('js/arayuz/ux-audit-215.js', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');

assert.match(
  gezinme,
  /function sayfaYonlendir\(\)\{const e=rota\(\)\.replace\(\/\^#\\\/\?\/,""\);const yol=\(location\.pathname\|\|"\/"\)\.replace\(\/\\\/\+\$\/,""\)\|\|"\/";const hashRota=!!\(location\.hash&&location\.hash\.indexOf\("#\/"\)===0\);if\(!e\|\|e==="arsiv"\|\|\(\(yol==="\/"\|\|yol==="\/index\.html"\)&&!hashRota\)\)\{sayfaGoster\("arsiv",!1\);return\}/,
  'homepage path must always open the Keşfet view instead of restoring the last visited section'
);
assert.doesNotMatch(
  gezinme,
  /if\(!e\)\{sayfaGoster\(kayitOku\(SAYFA_ANAHTARI\)\|\|"arsiv",!1\);return\}/,
  'empty / route must not restore tentiforapp_sayfa'
);
assert.match(paket1, /if\(!e\|\|e==="arsiv"\|\|\(\(yol==="\/"\|\|yol==="\/index\.html"\)&&!hashRota\)\)\{sayfaGoster\("arsiv",!1\);return\}/, 'served bundle must keep the homepage return fix');
assert.match(atolye, /i==="e24"&&l\.id==="tomye"/, 'atelier canon list must treat the Tömye map as E24');
assert.match(audit, /galeri: \['irklar', 'galeri', 'test', 'kimlik'\]/, 'Irklar & Galeri tab must reveal the races section');
assert.match(index, /id="irklar"/, 'games page must include a visible Irklar section');
assert.match(index, /html\.evren-acik \.ust\{z-index:80\}/, 'universe editor must keep the site header above the overlay');
assert.doesNotMatch(index, /Fanmade/, 'visible HTML must not keep the Fanmade label');

console.log('UX return-routing and polish source checks: PASS');
