// Draws gallery/NAME.svg for the accounts of the gallery from the saved facts in gallery/NAME.json.
//   node scripts/build_gallery.mjs          draw the saved facts again
//   node scripts/build_gallery.mjs --ask    read the facts again from GitHub first (12 questions; GITHUB_TOKEN is used if it is set)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pick } from '../src/facts.js';
import { ask } from '../src/github.js';
import { drawer } from '../src/drawer.js';
import { NAMES } from './build_gallery_names.mjs';
const at = p => new URL('../' + p, import.meta.url), token = process.env.GITHUB_TOKEN;
for (const n of NAMES) {
  const file = at(`gallery/${n}.json`);
  if (process.argv.includes('--ask')) { const a = await ask(n, { token }); writeFileSync(file, JSON.stringify({ ...a, repos: pick(a.repos, 60) }) + '\n'); await new Promise(r => setTimeout(r, token ? 2200 : 7000)); }
  writeFileSync(at(`gallery/${n}.svg`), drawer(JSON.parse(readFileSync(file)), { max: 24 }).svg);
}
console.log(readdirSync(at('gallery/')).length, 'files in gallery/');
