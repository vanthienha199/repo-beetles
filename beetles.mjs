#!/usr/bin/env node
// repo-beetles: every repo of a GitHub account as a beetle, pinned in a museum drawer.
//   node beetles.mjs NAME                 writes NAME-beetles.svg
//   node beetles.mjs NAME --why           also says why each beetle looks the way it does
import { readFileSync, writeFileSync } from 'node:fs';
import { drawer, explain } from './src/drawer.js';
import { ask, Trouble } from './src/github.js';

const HELP = `
  repo-beetles: every repo becomes a beetle, pinned in a museum drawer

  node beetles.mjs NAME              draw the drawer of a GitHub account
    --out FILE.svg                   where to write it (default: NAME-beetles.svg)
    --max N                          most beetles in the drawer, 1 to 100 (default: 40)
    --why                            also explain every beetle
    --facts FILE.json                draw from a saved answer, without the network
    --save-facts FILE.json           keep the facts that were read

  It asks GitHub one question. GITHUB_TOKEN is used if it is set, but it is not needed.
`;

function options(argv) {
  const o = { max: 40 }, value = { '--out': 'out', '--max': 'max', '--facts': 'facts', '--save-facts': 'save' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') o.help = true;
    else if (a === '--why') o.why = true;
    else if (value[a]) { if (argv[i + 1] === undefined) throw new Trouble(`${a} needs a value.`); o[value[a]] = argv[++i]; }
    else if (a.startsWith('-')) throw new Trouble(`There is no option ${a}. Try --help.`);
    else if (o.name) throw new Trouble('One name at a time, please.');
    else o.name = a;
  }
  o.max = Number(o.max);
  if (!Number.isInteger(o.max) || o.max < 1 || o.max > 100) throw new Trouble('--max must be a whole number from 1 to 100.');
  return o;
}

async function main() {
  const o = options(process.argv.slice(2));
  if (o.help || (!o.name && !o.facts)) { console.log(HELP); return; }
  const account = o.facts ? JSON.parse(readFileSync(o.facts, 'utf8')) : await ask(o.name, { token: process.env.GITHUB_TOKEN });
  const { svg, beetles } = drawer(account, { max: o.max }), out = o.out || `${account.login}-beetles.svg`;
  if (o.save) writeFileSync(o.save, JSON.stringify(account) + '\n');
  writeFileSync(out, svg);
  const kinds = new Set(beetles.map(b => b.family.id)).size;
  console.log(`\n  ${account.login}: ${beetles.length} of ${account.total} ${account.total === 1 ? 'repo' : 'repos'}, ${kinds} ${kinds === 1 ? 'family' : 'families'}\n  ${out}, ${Math.round(svg.length / 1024)} KB\n`);
  if (o.why) for (const b of beetles) console.log(`  ${b.facts.name}\n${explain(b).map(([k, v]) => `    ${k.padEnd(10)} ${v}`).join('\n')}\n`);
}

main().catch(e => { console.error(e instanceof Trouble ? `\n  ${e.message}\n` : `\n  Something went wrong: ${e.message}\n`); process.exitCode = 1; });
