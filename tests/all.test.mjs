// npm test. No network, nothing to install.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawer, explain, grow, lines, short } from '../src/drawer.js';
import { FAMILIES } from '../src/families/index.js';
import { RULES, familyOf, pick, times, toFacts } from '../src/facts.js';
import { ask, goodName, toAccount } from '../src/github.js';
import { FAR, LANGUAGES, lch, dice, toneOf } from '../src/colour.js';
import { fit, widthOf } from '../src/font.js';
import { SAMPLES, SAMPLE_DAY } from '../src/samples.js';

const root = fileURLToPath(new URL('..', import.meta.url)), read = p => readFileSync(join(root, p), 'utf8');
const LANGS = ['Go', 'Python', 'JavaScript', null, 'Rust', 'Brainfuck', 'C++'];
/** Made-up repos of many kinds, the same ones each time. */
function made(n, seed = 'x') {
  const r = dice(seed), day = back => new Date(Date.parse(SAMPLE_DAY) - back * 86400000).toISOString().slice(0, 10);
  return Array.from({ length: n }, (_, i) => { const born = r() * 5000, last = born * r(); return { name: `repo-${i}-${'long'.repeat(Math.floor(r() * 9))}`, language: LANGS[Math.floor(r() * LANGS.length)], stars: Math.floor(10 ** (r() * 5)) - 1, forks: Math.floor(10 ** (r() * 4)) - 1, issues: Math.floor(10 ** (r() * 3)) - 1, kb: Math.floor(10 ** (r() * 6)) - 1, created: day(born), pushed: day(last), archived: r() < 0.1, topics: Math.floor(r() * 6), site: r() < 0.2 }; });
}
const account = (repos, total = repos.length) => ({ login: 'made-up', total, asOf: SAMPLE_DAY, repos });
/** Are all tags closed in the right order, and is every named colour there? */
function sound(svg) {
  const open = [];
  for (const [, close, name, self] of svg.matchAll(/<(\/?)([\w]+)(?:\s[^<>]*?)?(\/?)>/g)) { if (close) assert.equal(open.pop(), name); else if (!self) open.push(name); }
  assert.deepEqual(open, []);
  assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
  assert.equal(svg.match(/\d\.\d{4,}/), null, 'a number is not rounded, so browsers may draw it differently');
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), have = new Set(ids);
  assert.equal(have.size, ids.length, 'an id is used twice');
  for (const [, id] of svg.matchAll(/(?:url\(|href=")#([^)"]+)/g)) assert.ok(have.has(id), id);
}

test('there are at least 8 families, each has a rule, a file and a sample', () => {
  const files = readdirSync(join(root, 'src/families')).filter(f => f !== 'index.js').map(f => f.replace('.js', '')).sort();
  assert.ok(files.length >= 8);
  assert.deepEqual(Object.keys(FAMILIES).sort(), files);
  assert.deepEqual(RULES.map(r => r[0]).sort(), files);
  assert.deepEqual(SAMPLES.map(s => s.name).sort(), files);
  for (const s of SAMPLES) assert.equal(familyOf(s, SAMPLE_DAY).id, s.name);
});
test('the language never decides the family', () => {
  for (const f of made(300)) assert.equal(new Set(LANGS.map(language => familyOf({ ...f, language }, SAMPLE_DAY).id)).size, 1);
});
test('new repos get a glow, not a family, so an account with only new repos still has a mixed drawer', () => {
  for (const f of made(300)) { const t = times(f, SAMPLE_DAY), blind = { ...t, get age() { throw new Error('a rule asks for the age'); } }; RULES.forEach(r => r[2](f, blind)); }
  const old = grow({ ...SAMPLES[0], created: '2025-12-20' }, SAMPLE_DAY, 'b'), young = grow({ ...SAMPLES[0], created: '2026-01-10' }, SAMPLE_DAY, 'b');
  assert.equal(old.shown.glow, false); assert.equal(young.shown.glow, true); assert.equal(old.family.id, young.family.id);
  // 40 repos of the last half year without stars: sizes, days of work and the rare extras as they were measured on ordinary accounts.
  for (let k = 0; k < 20; k++) {
    const r = dice('new ' + k), day = back => new Date(Date.parse(SAMPLE_DAY) - back * 86400000).toISOString().slice(0, 10), count = {};
    for (let i = 0; i < 40; i++) { const born = 5 + r() * 175, f = { name: 'n' + i, stars: 0, forks: r() < 0.06 ? 1 : 0, issues: r() < 0.07 ? 1 : 0, kb: Math.floor(10 ** (r() * 4.6)), created: day(born), pushed: day(born - Math.min(born, r() < 0.5 ? 0 : r() * 90)), archived: false, topics: r() < 0.15 ? 4 : 0, site: r() < 0.16 }, { id } = familyOf(f, SAMPLE_DAY); count[id] = (count[id] || 0) + 1; }
    assert.ok(Math.max(...Object.values(count)) <= 16 && Object.keys(count).length >= 5, JSON.stringify(count));
  }
});
test('the colours of one language stay near it and on one side, more stars go further', () => {
  const hue = hex => { const [r, g, b] = hex.match(/\w\w/g).map(x => parseInt(x, 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return Math.atan2(0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s) * 180 / Math.PI; };
  const off = (a, b) => ((a - b) % 360 + 540) % 360 - 180;
  for (const l of ['Rust', 'Python', 'JavaScript', 'Go', 'C']) {
    const sides = new Set();
    for (let i = 0; i < 40; i++) {
      const far = shine => { const T = toneOf(l, dice(l + i), shine, 0); return off(hue(T(0, 1, 2.4)), hue(T(0, 1, 0))); }, base = off(hue(toneOf(l, dice(l + i), 0, 0)()), LANGUAGES[l][0]);
      assert.ok(Math.abs(base) < 10, `${l}: first colour is ${base} away`); assert.ok(Math.abs(far(1)) <= FAR + 5, `${l}: ${far(1)}`);
      sides.add(Math.sign(far(0.5))); const near = shine => { const T = toneOf(l, dice(l + i), shine, 0); return Math.abs(off(hue(T(0, 1, 1)), hue(T(0, 1, 0)))); }; assert.ok(near(1) > near(0));
    }
    assert.equal(sides.size, 1, l);
  }
});
test('round spots always count open issues, random patterns have other shapes', () => {
  for (const f of made(400, 'dots')) { const g = grow(f, SAMPLE_DAY, 'b'); if (!g.shown.spots) assert.doesNotMatch(g.body, /a([\d.]+),\1 0 1 0/, g.family.id); }
});
test('the same facts give the same picture, and another repo gives another one', () => {
  const a = account(made(20));
  assert.equal(drawer(a).svg, drawer(structuredClone(a)).svg);
  assert.equal(drawer(a).svg, drawer({ ...a, repos: [...a.repos].reverse() }).svg);
  const f = { ...SAMPLES[0], archived: false };
  assert.notEqual(grow(f, SAMPLE_DAY, 'b').body, grow({ ...f, name: 'other' }, SAMPLE_DAY, 'b').body);
});
test('drawers of 1 to 300 repos are sound, labels stay on the paper and do not cover each other', () => {
  for (const n of [1, 2, 3, 4, 7, 12, 25, 40, 77, 300]) for (const max of [12, 40, 100]) {
    const { svg, beetles } = drawer(account(made(n, 's' + n)), { max });
    assert.equal(beetles.length, Math.min(n, max)); sound(svg);
    const height = +svg.match(/viewBox="0 0 1200 (\d+)"/)[1], rects = [...svg.matchAll(/<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="#fbf5e4"/g)].map(m => m.slice(1).map(Number));
    assert.equal(rects.length, beetles.length);
    rects.forEach(([x, y, w, h], i) => {
      assert.ok(x > 46 && x + w < 1154 && y > 46 && y + h < height - 130, `label ${i} of ${n}`);
      const next = rects[i + 1]; if (next && Math.abs(next[1] - y) < 1) assert.ok(next[0] >= x + w, `labels touch: ${n} repos, max ${max}`);
    });
  }
});
test('a long name goes on two lines and is not cut if it fits', () => {
  assert.deepEqual(lines('short', 8, 60), ['short']); assert.deepEqual(lines('cargo-benchcmp', 8, 90), ['cargo-', 'benchcmp']); assert.deepEqual(lines('ShoppingListWithLoops', 8, 90), ['ShoppingList', 'WithLoops']);
  for (const n of ['legends-grant', 'TP-Skillcheck', 'TP-Battlepass']) assert.equal(fit(n, 8.6, widthOf(n, 8.6) * 0.95).text, n);
});
test('nothing in a picture can run, load or call home', () => {
  const evil = '"><script>alert(1)</script><image href="http://x/"/>&', { svg } = drawer({ ...account([{ ...SAMPLES[1], name: evil, language: evil }]), login: evil });
  sound(svg);
  assert.doesNotMatch(svg, /<script|<image|<foreignObject|<text|<style|\son\w+=|(?:href|src)="(?!#)/i);
  assert.equal(svg.replace('xmlns="http://www.w3.org/2000/svg"', '').replace(/<title>.*?<\/title>|aria-label="[^"]*"/g, '').includes('http'), false);
});
test('a ladybird has one spot for each open issue, 19 at most', () => {
  for (const issues of [1, 2, 3, 4, 5, 8, 13, 19, 40]) {
    const g = grow({ ...SAMPLES.find(s => s.name === 'ladybird'), stars: 5000, forks: 1000, issues }, SAMPLE_DAY, 'b'), path = g.body.match(/<path d="([^"]+)" fill="#15100d"\/>/)[1];
    assert.equal(g.family.id, 'ladybird'); assert.equal(path.split('M').length - 1, Math.min(issues, 19));
  }
});
test('more forks give longer horns, more kilobytes a bigger body', () => {
  const top = forks => Math.min(...grow({ ...SAMPLES.find(s => s.name === 'hercules'), forks }, SAMPLE_DAY, 'b').body.match(/ d="[^"]+"/g).join(' ').match(/-\d+\.?\d*/g).map(Number));
  assert.ok(top(10) > top(300) && top(300) > top(5000));
  assert.ok(grow({ ...SAMPLES[0], kb: 10 }, SAMPLE_DAY, 'b').scale < grow({ ...SAMPLES[0], kb: 10000 }, SAMPLE_DAY, 'b').scale);
});
test('the explanation names only what was drawn', () => {
  for (const f of made(200)) {
    const g = grow(f, SAMPLE_DAY, 'b'), e = Object.fromEntries(explain(g));
    assert.equal('Spots' in e, g.shown.spots > 0); assert.equal('Grooves' in e, g.shown.grooves > 0); assert.ok(e.Family.includes(g.why));
    assert.equal(/dusty/.test(e.Wear), g.shown.dust > 0); assert.equal('Glow' in e, times(f, SAMPLE_DAY).age < 1);
    for (const v of Object.values(e)) assert.doesNotMatch(v, /undefined|NaN|\b1 (stars|forks|years|open issues)\b/);
  }
});
test('a week without a change in the facts does not redraw a sleeping drawer completely', () => {
  const old = made(30).map(f => ({ ...f, pushed: f.created })), a = drawer(account(old)), b = drawer({ ...account(old), asOf: '2027-01-01' });
  const same = a.beetles.filter(x => b.beetles.find(y => y.facts.name === x.facts.name)?.body.length === x.body.length).length;
  assert.ok(same >= 24, `${same} of 30`);
});
test('the order does not depend on the server', () => {
  const list = made(50).map(f => ({ ...f, stars: 0 }));
  assert.deepEqual(pick(list, 10), pick([...list].reverse(), 10));
});

const item = (over = {}) => ({ name: 'a', language: 'Go', stargazers_count: 3, forks_count: 1, open_issues_count: 0, size: 12, created_at: '2020-01-01T00:00:00Z', pushed_at: '2021-01-01T00:00:00Z', archived: false, private: false, fork: false, owner: { login: 'Real-Name' }, description: 'secret words', topics: ['x', 'y'], homepage: 'https://example.com', has_pages: false, ...over });
const answers = (status, body = {}, headers = {}) => async () => ({ status, ok: status === 200, headers: new Headers(headers), json: async () => body });
test('only public repos that are not forks are drawn, and only the listed facts are kept', async () => {
  let url, sent;
  const a = await ask('real-name', { token: 't', now: new Date('2026-12-25T10:00:00Z'), get: async (u, o) => { url = u; sent = o.headers; return answers(200, { total_count: 3, items: [item(), item({ name: 'b', private: true }), item({ name: 'c', fork: true })] })(); } });
  assert.match(decodeURIComponent(url), /^https:\/\/api\.github\.com\/search\/repositories\?q=user:real-name is:public&/); assert.equal(sent.Authorization, 'Bearer t');
  assert.equal(a.login, 'Real-Name'); assert.deepEqual(a.repos, [{ name: 'a', language: 'Go', stars: 3, forks: 1, issues: 0, kb: 12, created: '2020-01-01', pushed: '2021-01-01', archived: false, topics: 2, site: true }]);
});
test('trouble is told in plain words', async () => {
  const now = new Date(1e12), says = async (get, name = 'x') => (await ask(name, { get, now }).then(() => 'fine', e => e.message));
  assert.match(await says(answers(422)), /no public account/);
  assert.match(await says(answers(403, {}, { 'x-ratelimit-reset': String(1e9 + 42) })), /in 42 seconds/);
  assert.match(await says(answers(429)), /in 60 seconds/); assert.match(await says(answers(500)), /error 500/);
  assert.match(await says(answers(200, { total_count: 0, items: [] })), /no public repo/);
  assert.match(await says(async () => { throw new TypeError('x'); }), /online/);
  let asked = false; assert.match(await says(async () => { asked = true; }, '../etc'), /cannot be/); assert.equal(asked, false);
  assert.ok(goodName('a-b') && !goodName('-a') && !goodName('a b') && !goodName('') && !goodName('a'.repeat(41)));
});
test('missing dates and languages do no harm', () => {
  const f = toFacts(item({ pushed_at: null, language: null })); assert.equal(f.pushed, '2020-01-01');
  sound(drawer(toAccount('x', { total_count: 1, items: [item({ pushed_at: null, language: null })] }, '2026-12-25')).svg);
});
test('small helpers', () => {
  assert.deepEqual([0, 999, 1000, 1234, 9949, 9950, 99949, 99950, 257793, 999499, 1234567].map(short), ['0', '999', '1k', '1.2k', '9.9k', '10k', '100k', '100k', '258k', '999k', '1.2M']);
  assert.equal(lch(1, 0, 0), '#ffffff'); assert.match(lch(0.6, 0.4, 20), /^#[0-9a-f]{6}$/);
  for (const t of ['short', 'a-very-long-repo-name-that-never-ends-at-all']) { const f = fit(t, 9, 100); assert.ok(widthOf(f.text, f.size) <= 100); }
});
test('the command draws from saved facts and refuses nonsense', () => {
  const dir = mkdtempSync(join(tmpdir(), 'beetles-')), facts = join(dir, 'f.json'), out = join(dir, 'o.svg'), run = (...a) => spawnSync(process.execPath, [join(root, 'beetles.mjs'), ...a], { cwd: dir, encoding: 'utf8' });
  writeFileSync(facts, JSON.stringify(account(made(5))));
  const r = run('--facts', facts, '--out', out, '--why'); assert.equal(r.status, 0, r.stderr); sound(readFileSync(out, 'utf8')); assert.match(r.stdout, /5 of 5 repos/);
  for (const bad of [['x', '--max', '0'], ['x', '--max'], ['--what'], ['a', 'b'], ['a b']]) { const q = run(...bad); assert.equal(q.status, 1); assert.doesNotMatch(q.stderr, /at .*\.js/); }
  assert.equal(run('--help').status, 0);
});
test('index.html and the gallery fit the source', () => {
  execFileSync(process.execPath, [join(root, 'scripts/build_page.mjs'), '--check']);
  for (const f of readdirSync(join(root, 'gallery')).filter(f => f.endsWith('.json'))) assert.equal(read('gallery/' + f.replace('.json', '.svg')), drawer(JSON.parse(read('gallery/' + f)), { max: 24 }).svg, f);
});
test('the page talks to GitHub only', () => {
  const page = read('index.html');
  assert.match(page, /connect-src https:\/\/api\.github\.com"/); assert.doesNotMatch(page, /<(script|link|img|iframe)[^>]+(src|href)="?https?:/i);
  new Function(page.match(/<script type="module">([\s\S]*)<\/script>/)[1].replace(/\bimport\.meta\b/g, '({})'));
});
test('the action passes its inputs safely', () => { assert.doesNotMatch(read('action.yml').split('run: ')[1], /\$\{\{/); });
test('the documents fit the rules, and the pictures name the accounts they show', () => {
  const method = read('docs/method.md'); RULES.forEach(([id, why], i) => assert.ok(method.includes(`| ${i + 1} | ${FAMILIES[id].name} | ${FAMILIES[id].latin} | ${why} |`), id));
  const hero = read('scripts/art.mjs').match(/HERO = '([^']+)'/)[1], t = read('README.md'); assert.ok(t.includes(`The drawer of the GitHub account \`${hero}\``)); assert.match(t.slice(t.indexOf('hero.png'), t.indexOf('Type a GitHub name')), /no connection to this project/);
  assert.match(t.slice(t.indexOf('demo.gif'), t.indexOf('## Put it on your profile')), /NASA has no connection to this project/);
  assert.match(t.slice(t.indexOf('## Gallery')), /These people and groups have nothing to do with this project/);
  assert.match(read('web/page.html'), /These people and groups have nothing to do with this project/);
  const { asOf } = JSON.parse(read(`gallery/${hero}.json`)), day = new Date(asOf).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }); assert.equal(t.split(day).length - 1, 2);
});
test('the number on the first screen comes from the saved facts of the hero', () => {
  const t = read('README.md'), hero = read('scripts/art.mjs').match(/HERO = '([^']+)'/)[1], { beetles } = drawer(JSON.parse(read(`gallery/${hero}.json`)), { max: 24 });
  assert.ok(t.includes(`the saved facts of \`${hero}\` give ${beetles.length} beetles in ${new Set(beetles.map(b => b.family.id)).size} families`));
  assert.ok(t.includes(`node beetles.mjs --facts gallery/${hero}.json --max 24`));
});
test('every script in the documents exists, and none needs a file that is not in the repo', () => {
  const scripts = readdirSync(join(root, 'scripts'));
  for (const f of ['README.md', 'CONTRIBUTING.md', 'docs/method.md', 'docs/releasing.md']) for (const [, p] of read(f).matchAll(/scripts\/([\w.]+\w)/g)) assert.ok(scripts.includes(p), `${f}: ${p}`);
  for (const f of scripts) assert.doesNotMatch(read('scripts/' + f), /\.cache/, f);
  for (const f of ['art.mjs', 'check_page.mjs']) assert.match(read('scripts/' + f), /import \{[^}]*webkit[^}]*\} from '\.\/browsers\.mjs'/, f);
  assert.match(spawnSync(process.execPath, [join(root, 'scripts/compare_sources.mjs')], { encoding: 'utf8' }).stdout, /Which accounts/);
});
test('files keep their line ends on every computer', () => { assert.match(read('.gitattributes'), /^\* text=auto eol=lf$/m); assert.match(read('.gitattributes'), /\*\.gif binary/); });
test('README: under 7,000 characters, no long dash, every file it names exists', () => {
  const t = read('README.md'); assert.ok(t.length < 7000, String(t.length));
  for (const f of ['README.md', 'CONTRIBUTING.md', 'CHANGELOG.md', 'docs/method.md', 'index.html']) assert.doesNotMatch(read(f), /\u2014/, f);
  for (const [, p] of t.matchAll(/\]\((?!https?:|#)([^)#]+)/g)) if (p !== 'drawer.svg') assert.ok(existsSync(join(root, p)), p);
});
