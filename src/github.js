// One question to the public GitHub search: the public repos of this account that are not forks, most stars first.
import { toFacts } from './facts.js';

export const goodName = s => /^[A-Za-z0-9](?:[A-Za-z0-9_-]{0,38})$/.test(s);
export const address = name => `https://api.github.com/search/repositories?q=${encodeURIComponent(`user:${name} is:public`)}&sort=stars&order=desc&per_page=100`;

/** The answer, cut down to the few facts we draw. */
export function toAccount(name, answer, asOf) {
  const items = (answer.items || []).filter(r => !r.private && !r.fork);
  return { login: items.length ? items[0].owner.login : name, total: Math.max(answer.total_count | 0, items.length), asOf, repos: items.map(toFacts) };
}

/** Says in plain words what went wrong. */
export class Trouble extends Error {}

export async function ask(name, { token, get = fetch, now = new Date() } = {}) {
  if (!goodName(name)) throw new Trouble(`"${String(name).slice(0, 60)}" cannot be a GitHub name. Only letters, digits and "-" are possible.`);
  let r;
  try { r = await get(address(name), { headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) } }); }
  catch { throw new Trouble('GitHub did not answer. Are you online?'); }
  if (r.status === 422) throw new Trouble(`GitHub knows no public account with the name "${name}".`);
  if (r.status === 401) throw new Trouble('GitHub did not accept the token.');
  if (r.status === 403 || r.status === 429) {
    const wait = Math.ceil((+(r.headers.get('x-ratelimit-reset') || 0) * 1000 - now) / 1000);
    throw new Trouble(`GitHub allows only a few questions a minute for each address. Please try again in ${wait > 0 && wait < 4000 ? wait : 60} seconds.`);
  }
  if (!r.ok) throw new Trouble(`GitHub answered with error ${r.status}.`);
  const account = toAccount(name, await r.json(), now.toISOString().slice(0, 10));
  if (!account.repos.length) throw new Trouble(`"${name}" has no public repo of its own. Forks are not counted.`);
  return account;
}
