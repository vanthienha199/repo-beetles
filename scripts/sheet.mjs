// Draws one made-up beetle of every family in one drawer: node scripts/sheet.mjs out.svg [language for all]
import { writeFileSync } from 'node:fs';
import { drawer } from '../src/drawer.js';
import { SAMPLES, SAMPLE_DAY } from '../src/samples.js';
const repos = process.argv[3] ? SAMPLES.map(s => ({ ...s, language: process.argv[3] })) : SAMPLES;
writeFileSync(process.argv[2], drawer({ login: 'one-of-each', total: repos.length, asOf: SAMPLE_DAY, repos }).svg);
