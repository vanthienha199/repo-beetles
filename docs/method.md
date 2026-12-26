# How it works, and how it was checked

## The question

One call to `https://api.github.com/search/repositories` with `user:NAME is:public`, sorted by stars, 100 at most. Forks are left out by GitHub itself, and once more by the program. A private repo is thrown away even if a token could see it. Kept per repo: name, language, stars, forks, open issues, size, first day, last push, archived, the number of topics, and whether a web page is given or GitHub Pages is on.

The answer is sorted again here (stars, then the younger push, then the name), so the order never depends on the server.

## Families

The first rule that fits wins. "All pushes within three days" means: the last push came within three days of the first day.

| | Family | Label | Rule |
|---|---|---|---|
| 1 | Burying beetle | Sepultor | archived by its owner |
| 2 | Hercules beetle | Stellatops | 10,000 stars or more |
| 3 | Weevil | Querulus | many open issues: at least 3, and one or more for every 20 stars |
| 4 | Stag beetle | Forkanus | copied: at least one fork, and one or more for every three stars |
| 5 | Dung beetle | Megabytus | a heavy load: 30 MB or more |
| 6 | Violin beetle | Spectator | looked at more than copied: 3 stars or more, and under one fork for every 20 stars |
| 7 | Flower chafer | Crassus | well fed: 3 MB or more |
| 8 | Firefly | Novissima | wants to be found: 3 topics or more |
| 9 | May beetle | Brevis | one short season: all pushes within 30 days, and 300 KB or more |
| 10 | Jewel beetle | Politissima | on show: it has a web page |
| 11 | Whirligig beetle | Gyrinulus | nearly empty: 2 KB or less |
| 12 | Click beetle | Unaviceps | made in one go: all pushes within three days, and under 20 KB |
| 13 | Rove beetle | Minutula | very small: under 30 KB |
| 14 | Ladybird | Issuella | small, with open issues: under 300 KB and at least one open issue |
| 15 | Tortoise beetle | Dormitor | asleep: nothing pushed for six years or more |
| 16 | Longhorn | Longaevus | a long life: two years or more between the first day and the last push |
| 17 | Diving beetle | Submersus | under water: nothing pushed for three years or more |
| 18 | Ground beetle | Currens | on the run: pushed in the last three years, and no other rule fits |

The rules are in [src/facts.js](../src/facts.js). The language is not used in any of them, and a test holds that.

## Sizes

- Body: grows with the logarithm of the repo size, from 0.66 at 0 KB to 1.16 at 100 MB. Big beetles stand in the top rows.
- Horns, jaws, snout, feelers: the logarithm of the forks. They stop growing at about 4,000 forks.
- Shine: the logarithm of the stars, up to about 20,000.
- Glow: the repo is less than one year old.
- Colour: each language has one colour. The second colour of a beetle is up to 62 degrees away on the colour wheel, always on the same side for one language. The distance is drawn by lot, and stars add to it. A repo without a language gets bark, bronze or straw.
- Patterns (stripes, bands, flecks, the eyes of a click beetle) mean nothing. Round spots always count open issues, and a test holds that.
- Fading starts after half a year without a push. Dust starts after more than one year. After six years a leg may have lost its foot.

## Same facts, same beetle

All chance comes from the repo name. Numbers are rounded to one digit, because the last digits of a long number differ between browsers. We found that on two of twelve drawers and fixed it. `node scripts/check_page.mjs` compares the page in WebKit (the engine of Safari) and in Chrome with Node: 12 of 12 are the same in both, byte for byte. The same script points at a beetle, makes a PNG, and checks that a typed name asks GitHub. Both browsers ran without a window. Nobody has clicked through the page by hand in Chrome, and Firefox was not tried.

Age and idle time are counted on the day the facts are read. So a drawer drawn again later can change a little even when nobody touched the repos.

## Are the drawers of ordinary accounts mixed

In the first version "less than six months old" was a family, the firefly, and the second rule. So an account with only new repos got rows of the same firefly. Now the age is a mark on the beetle, the glow, and no rule asks for it. A test holds that. The other rules were ordered again so that the facts that differ inside one account come first: forks, stars, size, topics, a web page, open issues, and how long a repo was worked on.

We chose the order and the limits on two samples: 48 accounts found by rule and the 28 of the next section. Then we measured once on accounts that were not used for that, with `scripts/families_check.mjs`: for each year from 2016 to 2026, search the people who joined that year, with 25 to 90 repos and under 50 followers, and take the 1st, 13th, 25th and 37th. The script prints no names and keeps nothing. December 25, 2026, 40 beetles at most per drawer:

| Drawers | How many | Biggest family, median | Biggest family, worst | Families, median | 40% or less and 5 families or more |
|---|---|---|---|---|---|
| 20 beetles or more | 35 | 25% | 72% | 9 | 32 |
| of these, half or more under a year old | 6 | 34% | 42% | 9 | 5 |
| 6 to 19 beetles | 7 | 33% | 45% | 6 | 6 |

One more account had fewer than 6 repos, and one had none of its own.

On the 48 accounts of the first sample the old rules and the new ones compare like this. The new rules were chosen with these accounts in view, so the table above is the fairer one.

| | Old rules | New rules |
|---|---|---|
| 30 accounts from a user search: biggest family, median | 44% | 32% |
| the same: drawers where one family is half or more | 11 | 1 |
| 11 owners of repos made since August 2026: biggest family, median | 100% | 33% |
| the same: families, median | 1 | 5 |

What stays: if the repos of an account are alike in every fact, so are the beetles. In one drawer 39 of 40 are May beetles, because all repos were made from one template in one go. The number of languages of a repo would be one more useful fact, but GitHub gives it only with one more question for each repo, so it is not used.

## Second source

On December 25, 2026 we asked for four accounts twice, once with the search and once with GitHub's plain list of repos (`node scripts/compare_sources.mjs NAME ...`).

| Account | In the plain list | In the search | In both | Facts that differ |
|---|---|---|---|---|
| 1 | 6 | 6 | 6 | 0 |
| 2 | 9 | 9 | 9 | 0 |
| 3 | 15 | 15 | 15 | 0 |
| 4 | 34 | 75 | 34 | 0 |

For account 4 we read only the first page of the plain list, which also holds forks, so it shows fewer. All 34 are in the search. Both sources belong to GitHub, so this shows that we read them right. It cannot show that GitHub is right.

## Did the drawers look good

The danger was that all beetles of one person look alike, because most people use one or two languages. So there was a gate: draw 20 real accounts, look at every picture, and stop if fewer than 15 are worth posting. After the new rules and colours we drew them again and judged every picture again, with 21 more accounts that are from 2025 or own repos made since August 2026.

The accounts of the gate: ten well-known people, four organizations, GitHub's own test account, and five ordinary accounts with 3 to 15 followers. The ordinary ones were not picked by hand: every sixth name of a search result. They are not named here.

| | Drawers | Worth posting | Families per drawer |
|---|---|---|---|
| Well-known people | 10 | 9 | 8 to 14 |
| Organizations | 4 | 4 | 8 to 10 |
| Test account | 1 | 1 | 3 |
| Ordinary accounts | 5 | 4 | 5 to 8 |
| **Gate** | **20** | **18** | |
| Eight more: three well-known, five ordinary | 8 | 7 | 6 to 13 |
| Accounts from 2025 or with repos made since August 2026 | 21 | 18 | 2 to 13 |

That is 17 of 18 for well-known accounts, 8 of 10 for ordinary ones, and 18 of 21 for the last group. In 16 of those 21 more than half of the repos are under a year old. The three weak ones are among them, so there it is 13 of 16.

"Worth posting" is the opinion of the makers, with help from an AI, so take it as that. Nobody else has judged the pictures. The weak ones: a well-known person who archived most repos, so 25 of 40 are burying beetles; two small accounts with old, nearly empty repos in pale or grey tones; the template account from above; one account with random names and no languages; and one account where 23 of 27 beetles are violin beetles and fireflies in the same blue.

## Speed

Drawing 40 beetles takes about 30 ms in Node on an M4 that was busy with other work. In one try the page needed 0.5 seconds from a typed name to a drawer of 9 beetles, almost all of it waiting for GitHub.
