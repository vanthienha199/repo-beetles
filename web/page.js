import { drawer, portrait, grow, explain, latin } from '../src/drawer.js';
import { ask, goodName, Trouble } from '../src/github.js';
import { RULES } from '../src/facts.js';
import { SAMPLES, SAMPLE_DAY } from '../src/samples.js';
import { GALLERY } from './gallery.js';

// ready = the gallery, read on one day and saved in this page. kept = what GitHub answered in this tab.
const $ = id => document.getElementById(id), kept = new Map(), ready = new Map(GALLERY.map(a => [a.login.toLowerCase(), a])), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let shown = null, account = null, turn = 0, note = '';

function saved(name) {
  const key = name.toLowerCase();
  if (kept.has(key)) return kept.get(key);
  try { return JSON.parse(sessionStorage.getItem('beetles:' + key)); } catch { return null; }
}
function keep(name, a) { kept.set(name.toLowerCase(), a); try { sessionStorage.setItem('beetles:' + name.toLowerCase(), JSON.stringify(a)); } catch { /* no room: ask again next time */ } }

function card(g) {
  const box = $('card'); box.replaceChildren();
  const pic = document.createElement('div'); pic.innerHTML = portrait(grow(g.facts, account.asOf, 'card_'), 210); box.append(pic);
  const h = document.createElement('h3'), a = document.createElement('a'); a.href = `https://github.com/${encodeURIComponent(account.login)}/${encodeURIComponent(g.facts.name)}`; a.textContent = g.facts.name; h.append(a);
  const l = document.createElement('p'); l.className = 'latin'; l.textContent = latin(g.family, g.facts.language);
  const dl = document.createElement('dl'); for (const [k, v] of explain(g)) { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = k; d.textContent = v; dl.append(t, d); }
  box.append(h, l, dl);
}

function draw(move) {
  shown = drawer(account, { max: +$('max').value });
  const box = $('drawer'); box.innerHTML = shown.svg;
  const list = [...box.querySelectorAll('.beetle')];
  list.forEach((el, i) => {
    const g = shown.beetles[+el.dataset.i];
    el.style.setProperty('--i', i); el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); el.setAttribute('aria-label', `${g.facts.name}, ${g.family.name}`);
    el.addEventListener('click', () => card(g)); el.addEventListener('mouseenter', () => card(g)); el.addEventListener('focus', () => card(g));
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card(g); } });
  });
  if (move && !calm) { const end = list.length * 32 + 420, me = ++turn; box.style.setProperty('--end', end + 'ms'); box.classList.add('dropping'); setTimeout(() => { if (me === turn) box.classList.remove('dropping'); }, end + 450); }
  card(shown.beetles[0]);
  $('say').textContent = note + (account.total > shown.beetles.length ? `The ${shown.beetles.length} repos with the most stars, of ${account.total.toLocaleString('en-US')}` : `${shown.beetles.length} ${shown.beetles.length === 1 ? 'repo' : 'repos'}`) + `, read on ${account.asOf}. Point at a beetle, or tap it.`;
  $('again').hidden = ready.get(account.login.toLowerCase()) !== account;
}

/** A typed name always asks GitHub, once for each tab. A click in the gallery opens the saved copy, and so does a typed gallery name when GitHub does not answer. */
async function open(name, { move = true, typed = false } = {}) {
  name = name.trim().replace(/^@/, '').replace(/^https?:\/\/github\.com\//i, '').replace(/\/.*$/, '');
  if (!name) return;
  $('name').value = name; $('go').disabled = true; $('say').textContent = 'Reading the public repos ...';
  try {
    const copy = ready.get(name.toLowerCase()); let a = saved(name) || (typed ? null : copy); note = '';
    if (!a) try { a = await ask(name); keep(name, a); } catch (e) { if (!copy) throw e; a = copy; note = `${e instanceof Trouble ? e.message : 'GitHub did not answer.'} This is the saved copy. `; }
    account = a; history.replaceState(null, '', '#' + a.login); draw(move);
  } catch (e) { $('say').textContent = e instanceof Trouble ? e.message : 'Something went wrong: ' + e.message; }
  $('go').disabled = false;
}

function hand(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); }
const picture = () => new Blob([shown.svg], { type: 'image/svg+xml' });
async function png(scale = 2) {
  const url = URL.createObjectURL(picture()), img = new Image();
  try {
    await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error('the picture did not load')); img.src = url; });
    const c = document.createElement('canvas'); c.width = img.naturalWidth * scale; c.height = img.naturalHeight * scale;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('no picture came out')), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}

$('form').addEventListener('submit', e => { e.preventDefault(); open($('name').value, { typed: true }); });
$('again').addEventListener('click', () => open(account.login, { typed: true }));
$('max').addEventListener('change', () => draw(false));
$('svg').addEventListener('click', () => hand(picture(), 'drawer.svg'));
$('png').addEventListener('click', async () => { try { hand(await png(), `${account.login}-beetles.png`); } catch (e) { $('say').textContent = 'The PNG failed: ' + e.message; } });
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('snippet').textContent); $('copy').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('snippet')); $('copy').textContent = 'Selected, now copy it'; } });
addEventListener('hashchange', () => { const n = decodeURIComponent(location.hash.slice(1)); if (goodName(n) && n !== account?.login) { open(n); scrollTo({ top: 0 }); } });

$('kinds').innerHTML = SAMPLES.map((s, i) => { const g = grow(s, SAMPLE_DAY, `kind${i}_`); return [RULES.findIndex(r => r[0] === s.name), `<div>${portrait(g, 150)}<b>${g.family.name}</b>${g.why}</div>`]; }).sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
$('day').textContent = GALLERY[0].asOf;
for (const a of GALLERY) {
  const link = document.createElement('a'), img = document.createElement('img'), t = document.createElement('span');
  link.href = '#' + a.login; img.alt = `Drawer of ${a.login}`; img.loading = 'lazy'; t.textContent = a.login; link.append(img, t); $('gallery').append(link);
  const paint = () => { img.src = URL.createObjectURL(new Blob([drawer(a, { max: 24, id: 'g' }).svg], { type: 'image/svg+xml' })); };
  new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); paint(); } }, { rootMargin: '300px' }).observe(link);
}
const first = decodeURIComponent(location.hash.slice(1));
open(goodName(first) ? first : GALLERY[0].login);
window.beetles = { png, open, svg: () => shown.svg };   // for scripts/check_page.mjs
