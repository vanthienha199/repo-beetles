// Do GitHub's search and GitHub's plain list of repos give the same facts? Asks both, one after the other, and keeps nothing.
//   node scripts/compare_sources.mjs NAME [NAME ...]     GITHUB_TOKEN is used if it is set. Only the first 100 repos of the list are read.
import { toFacts } from '../src/facts.js';
import { ask } from '../src/github.js';
const names = process.argv.slice(2), token = process.env.GITHUB_TOKEN;
if (!names.length) console.log('Which accounts? node scripts/compare_sources.mjs NAME [NAME ...]');
let k = 0;
for (const name of names) {
  const r = await fetch(`https://api.github.com/users/${encodeURIComponent(name)}/repos?per_page=100&type=owner`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!r.ok) { console.log(`account ${++k}: GitHub answered with error ${r.status}`); continue; }
  const list = new Map((await r.json()).filter(x => !x.fork).map(x => [x.name, toFacts(x)])), found = new Map((await ask(name, { token })).repos.map(f => [f.name, f])), diff = {};
  let both = 0;
  for (const [n, a] of list) { const b = found.get(n); if (!b) { diff.missing = (diff.missing || 0) + 1; continue; } both++; for (const key in a) if (a[key] !== b[key]) (diff[key] ||= []).push(`${a[key]} / ${b[key]}`); }
  console.log(`account ${++k}: list ${list.size}, search ${found.size}, in both ${both}, differences ${JSON.stringify(diff)}`);
}
