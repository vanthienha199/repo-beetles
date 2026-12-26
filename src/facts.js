// The facts a beetle is grown from. Everything here comes from one public GitHub answer.
export const DAY = 86400000, YEAR = 365.25 * DAY;

/** One item of the GitHub search answer, cut down to what we draw. Nothing else is kept. */
export function toFacts(item) {
  return {
    name: String(item.name), language: item.language ? String(item.language) : null,
    stars: item.stargazers_count | 0, forks: item.forks_count | 0, issues: item.open_issues_count | 0, kb: item.size | 0,
    created: String(item.created_at).slice(0, 10), pushed: String(item.pushed_at || item.created_at).slice(0, 10), archived: !!item.archived,
    topics: (item.topics || []).length, site: !!(item.homepage || item.has_pages),
  };
}

/** Numbers the rules use: age, how long it was worked on, how long nothing was pushed. Counted on the day the facts were read. */
export function times(f, asOf) {
  const now = Date.parse(asOf), born = Date.parse(f.created), last = Math.max(born, Date.parse(f.pushed));
  return { age: Math.max(0, (now - born) / YEAR), worked: (last - born) / DAY, idle: Math.max(0, (now - last) / YEAR) };
}

/**
 * Which family a repo belongs to. The first rule that fits wins, so read it from the top.
 * The language is never asked: it only gives the colour. The age is never asked either, because all repos of a new account
 * are new: a beetle under one year old gets a glow instead (see draw.js).
 */
export const RULES = [
  ['burying', 'archived by its owner', f => f.archived],
  ['hercules', '10,000 stars or more', f => f.stars >= 10000],
  ['weevil', 'many open issues: at least 3, and one or more for every 20 stars', f => f.issues >= 3 && f.issues * 20 >= f.stars],
  ['stag', 'copied: at least one fork, and one or more for every three stars', f => f.forks >= 1 && f.forks * 3 >= f.stars],
  ['dung', 'a heavy load: 30 MB or more', f => f.kb >= 30000],
  ['violin', 'looked at more than copied: 3 stars or more, and under one fork for every 20 stars', f => f.stars >= 3 && f.forks * 20 < f.stars],
  ['chafer', 'well fed: 3 MB or more', f => f.kb >= 3000],
  ['firefly', 'wants to be found: 3 topics or more', f => f.topics >= 3],
  ['may', 'one short season: all pushes within 30 days, and 300 KB or more', (f, t) => t.worked <= 30 && f.kb >= 300],
  ['jewel', 'on show: it has a web page', f => f.site],
  ['whirligig', 'nearly empty: 2 KB or less', f => f.kb <= 2],
  ['click', 'made in one go: all pushes within three days, and under 20 KB', (f, t) => t.worked <= 3 && f.kb < 20],
  ['rove', 'very small: under 30 KB', f => f.kb < 30],
  ['ladybird', 'small, with open issues: under 300 KB and at least one open issue', f => f.issues > 0 && f.kb < 300],
  ['tortoise', 'asleep: nothing pushed for six years or more', (f, t) => t.idle >= 6],
  ['longhorn', 'a long life: two years or more between the first day and the last push', (f, t) => t.worked >= 2 * 365],
  ['diver', 'under water: nothing pushed for three years or more', (f, t) => t.idle >= 3],
  ['ground', 'on the run: pushed in the last three years, and no other rule fits', () => true],
];

export function familyOf(f, asOf) {
  const t = times(f, asOf);
  const [id, why] = RULES.find(r => r[2](f, t));
  return { id, why };
}

/** Most stars first. Same stars: the younger push first, then the name, so the order never depends on the server. */
export function pick(list, max) {
  return [...list].sort((a, b) => b.stars - a.stars || (a.pushed < b.pushed ? 1 : a.pushed > b.pushed ? -1 : 0) || (a.name < b.name ? -1 : 1)).slice(0, max);
}
