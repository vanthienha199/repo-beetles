// Puts the whole program into one file, index.html, that also works when it is opened from a disk.
//   node scripts/build_page.mjs            write index.html
//   node scripts/build_page.mjs --check    only say whether index.html fits the source
import { readFileSync, writeFileSync } from 'node:fs';
import { NAMES } from './build_gallery_names.mjs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const families = [...read('src/families/index.js').matchAll(/^import (\w+) from '\.\/(\w+)\.js';/gm)].map(m => m[1]);
const plain = s => s.replace(/^import .*$/gm, '').replace(/^export (?=(const|let|class|function|async))/gm, '').trim();
const parts = [
  read('src/colour.js'), read('src/facts.js'), read('src/font.js'), read('src/draw.js'),
  ...families.map(f => read(`src/families/${f}.js`).replace('export default', `const ${f} =`)),
  read('src/families/index.js'), read('src/drawer.js'), read('src/github.js'), read('src/samples.js'),
  `const GALLERY = ${JSON.stringify(NAMES.map(n => JSON.parse(read(`gallery/${n}.json`))))};`, read('web/page.js'),
].map(plain);
const page = read('web/page.html').replace('/*CODE*/', () => parts.join('\n\n').replace(/<\/script/gi, '<\\/script'));
if (process.argv.includes('--check')) { const same = read('index.html') === page; console.log(same ? 'index.html fits the source' : 'index.html is old: run node scripts/build_page.mjs'); process.exitCode = same ? 0 : 1; }
else { writeFileSync(new URL('../index.html', import.meta.url), page); console.log('index.html', Math.round(page.length / 1024), 'KB'); }
