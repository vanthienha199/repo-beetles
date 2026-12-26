// How mixed are the drawers of ordinary accounts? Picks accounts by rule, asks GitHub for their repos and prints only numbers.
// No name is printed or kept.
//   node scripts/families_check.mjs [accounts per year] [place]     GITHUB_TOKEN is used if it is set, and makes it faster
// The rule: for every year from 2016 to 2026, search the people who joined that year and have 25 to 90 repos and under 50 followers,
// and take every 12th of the first 100, starting at `place`.
import { familyOf, pick } from '../src/facts.js';
import { ask } from '../src/github.js';
const each = +(process.argv[2] || 4), place = +(process.argv[3] || 0), token = process.env.GITHUB_TOKEN, rest = () => new Promise(r => setTimeout(r, token ? 2200 : 7000));
const middle = v => { const s = [...v].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; }, seen = [];
for (let year = 2016; year <= 2026; year++) {
  const q = `type:user repos:25..90 followers:<50 created:${year}-01-01..${year}-12-31`, r = await fetch(`https://api.github.com/search/users?q=${encodeURIComponent(q)}&per_page=100`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  await rest();
  if (!r.ok) { console.log(`${year}: GitHub answered with error ${r.status}`); continue; }
  for (const { login } of (await r.json()).items.filter((_, i) => i % 12 === place).slice(0, each)) {
    try {
      const a = await ask(login, { token }), list = pick(a.repos, 40), count = {};
      for (const f of list) { const { id } = familyOf(f, a.asOf); count[id] = (count[id] || 0) + 1; }
      const e = Object.entries(count).sort((x, y) => y[1] - x[1]);
      seen.push({ year, n: list.length, families: e.length, top: e[0][1] / list.length, young: list.filter(f => Date.parse(a.asOf) - Date.parse(f.created) < 365.25 * 864e5).length / list.length, count });
      console.log(`joined ${year}: ${String(list.length).padStart(2)} beetles, ${String(e.length).padStart(2)} families, biggest ${String(Math.round(100 * e[0][1] / list.length)).padStart(3)}%   ${e.map(x => x.join(' ')).join(', ')}`);
    } catch (e) { console.log(`joined ${year}: ${e.message.replace(/"[^"]*"/, 'the account')}`); }
    await rest();
  }
}
const all = {}; for (const s of seen) for (const k in s.count) all[k] = (all[k] || 0) + s.count[k];
const line = (what, l) => l.length && console.log(`${what}: ${l.length} drawers, biggest family ${Math.round(100 * middle(l.map(s => s.top)))}% in the middle and ${Math.round(100 * Math.max(...l.map(s => s.top)))}% at most, families ${middle(l.map(s => s.families))} in the middle and ${Math.min(...l.map(s => s.families))} at least, ${l.filter(s => s.top <= 0.4 && s.families >= 5).length} with a biggest family of 40% or less and 5 families or more`);
console.log(); line('20 beetles or more', seen.filter(s => s.n >= 20)); line('6 to 19 beetles', seen.filter(s => s.n >= 6 && s.n < 20)); line('20 or more, and half of them under a year old', seen.filter(s => s.n >= 20 && s.young >= 0.5));
console.log('all beetles:', Object.entries(all).sort((a, b) => b[1] - a[1]).map(e => e.join(' ')).join(', '));
