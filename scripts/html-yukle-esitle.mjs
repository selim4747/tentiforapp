import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const loader = index.match(/<link rel="preload" href="css\/style\.css\?v=[^"]+" as="style" id="anaCss">\s*<script>[\s\S]*?<\/script>/);
const ilk = index.match(/<style id="tfIlkBoya">[\s\S]*?<\/style>/);
const boot = index.match(/<style>#tfAppBootStatus\{[\s\S]*?<\/style>/);
if (!loader || !ilk || !boot) {
  throw new Error('index.html içinde güncel stil yükleyici, ilk boya stili veya boot durumu yok');
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

let changed = 0;
for (const file of walk(root)) {
  let html = fs.readFileSync(file, 'utf8');
  if (!html.includes('id="anaCss"')) continue;
  const next = html
    .replace(/<link rel="preload" href="css\/style\.css\?v=[^"]+" as="style" id="anaCss">\s*<script>[\s\S]*?<\/script>/, loader[0])
    .replace(/<style id="tfIlkBoya">[\s\S]*?<\/style>\s*/g, '')
    .replace(/<style>#tfAppBootStatus\{[\s\S]*?<\/style>/, boot[0]);
  const withPaint = next.replace('</noscript>', `</noscript>\n${ilk[0]}`);
  if (withPaint !== html) {
    fs.writeFileSync(file, withPaint);
    changed += 1;
  }
}
console.log(`HTML stil yükleyici eşitlendi: ${changed}`);
