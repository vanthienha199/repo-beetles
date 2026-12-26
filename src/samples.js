// One made-up repo for every family. Used on the page, in the tests and for pictures.
export const SAMPLE_DAY = '2026-12-25';
const base = { language: 'Go', stars: 400, forks: 60, issues: 0, kb: 900, created: '2025-05-01', pushed: '2026-02-01', archived: false, topics: 0, site: false };
const only = {
  burying: { archived: true, language: 'Rust' }, hercules: { stars: 30000, forks: 2500, language: 'C++', created: '2017-05-01' }, weevil: { issues: 40, language: 'Vue', created: '2021-05-01' }, stag: { forks: 900, language: 'Python', created: '2020-01-01' }, dung: { kb: 90000, language: 'Kotlin', created: '2021-05-01' },
  violin: { forks: 9, language: 'JavaScript', created: '2023-01-01' }, chafer: { kb: 6000, language: 'C#', created: '2022-01-01' }, firefly: { topics: 6, language: 'Ruby', created: '2026-06-01', pushed: '2026-12-01' }, may: { created: '2025-01-01', pushed: '2025-01-20', language: 'Java' }, jewel: { site: true, kb: 200, language: 'Lua' },
  whirligig: { kb: 1, language: 'Shell' }, click: { kb: 12, created: '2025-04-01', pushed: '2025-04-02', language: 'TypeScript' }, rove: { kb: 25, language: 'HTML' }, ladybird: { issues: 7, stars: 900, forks: 90, kb: 200, language: 'Swift' }, tortoise: { created: '2014-01-01', pushed: '2017-01-01', issues: 4, language: 'PHP' },
  longhorn: { created: '2016-01-01', pushed: '2025-12-01', language: 'R' }, diver: { created: '2021-01-01', pushed: '2022-06-01', language: 'C' }, ground: { language: null },
};
export const SAMPLES = Object.keys(only).map(name => ({ ...base, name, ...only[name] }));
