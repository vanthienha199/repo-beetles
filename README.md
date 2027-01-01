# repo-beetles

**See the public repos of a GitHub account as beetles, pinned in a museum drawer.**

| [rust-lang](gallery/rust-lang.svg) | [Homebrew](gallery/Homebrew.svg) | [apple](gallery/apple.svg) |
|---|---|---|
| ![Drawer of rust-lang](gallery/rust-lang.svg) | ![Drawer of Homebrew](gallery/Homebrew.svg) | ![Drawer of apple](gallery/apple.svg) |

<sub>These groups have no connection to this project.</sub>

**[Yours: type your GitHub name](https://vanthienha199.github.io/repo-beetles/)**. No login, nothing to install.

[GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats) shows your numbers as a card. Here every repo is one beetle, and most of its parts are facts.

https://github.com/user-attachments/assets/32da8d1d-c818-4fbb-861e-0331a4ec1f60

![A drawer of 24 beetles: the most starred public repos of nasa](assets/hero.png)

<sub>The drawer of the GitHub account `nasa`, drawn by `node scripts/art.mjs hero` from [saved facts](gallery/nasa.json). Public facts, read on December 25, 2026. NASA has no connection to this project.</sub>

**Check it on your machine:** the saved facts of `nasa` give 24 beetles in 8 families, without asking GitHub. You need git and Node 18 or newer, and no packages.

```bash
git clone https://github.com/vanthienha199/repo-beetles && cd repo-beetles
node beetles.mjs --facts gallery/nasa.json --max 24
```

It writes `nasa-beetles.svg`. Open that file in a browser. For your own drawer: `node beetles.mjs YOUR-NAME --why`.

Type a GitHub name and the drawer opens. Most of a beetle is facts: **forks grow the horns, stars colour the pin, size makes the body, years leave grooves and dust, a new repo glows.** The family comes from facts like size, forks, topics and dates, never from the language.

![Film: a drawer opens, twelve beetles land on their pins, and labels say which fact made which part](assets/demo.gif)

<sub>Made by `node scripts/art.mjs film` from saved facts of `nasa` and others. NASA has no connection to this project. The profile page in it is made up.</sub>

## Put it on your profile

1. Open your drawer and press **Download SVG**.
2. Put `drawer.svg` into your profile repo, the one named like your account.
3. Add this line to its README:

```markdown
[![My repos as beetles](drawer.svg)](https://github.com/vanthienha199/repo-beetles)
```

### Keep it fresh

This workflow draws it again every Monday. Save it as `.github/workflows/beetles.yml` in your profile repo:

```yaml
name: beetles
on:
  schedule: [{ cron: "17 5 * * 1" }]
  workflow_dispatch:
permissions: { contents: write }
jobs:
  draw:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: vanthienha199/repo-beetles@v0.1.0
        with: { max: 24 }
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add drawer.svg
          git diff --cached --quiet || (git commit -m "Draw the drawer again" && git push)
```

## Use it from your disk or in a script

Download [index.html](index.html) and open it. It is the whole page in one file, and it asks GitHub when you type a name.

`--why` explains every beetle, `--max 24` limits the drawer, `--help` shows the rest. To work without a network later, keep the facts with `--save-facts f.json`, then use `--facts f.json`.

## How a beetle is grown

| Part | Fact |
|---|---|
| Family | The first of [18 rules](docs/method.md#families) that fits: archived is a burying beetle, 10,000 stars is a Hercules beetle, three topics or more is a firefly |
| Colour | The language gives the first colour. A second one lies next to it, always on the same side for one language. How far is drawn by lot, and more stars push it further |
| Body | Size of the repo on GitHub |
| Horns, jaws, snout, feelers | Forks |
| Pin | Stars: silver from 100, gold from 1,000, ruby from 10,000 |
| Grooves | Years since the repo was made, 9 at most, on families that have grooves |
| Spots | Open issues, 19 at most, on ladybirds, tortoise beetles and diving beetles |
| Glow under the tail | The repo is less than a year old |
| Dust, faded shell, lost feet | Years without a push |
| Stripes, bands, flecks | Nothing. They are drawn by lot from the repo name |

The same repo with the same facts always gives the same beetle.

## What it reads

One question to GitHub's public search: your public repos that are not forks. It uses name, language, stars, forks, open issues, size, dates, the number of topics, whether there is a web page, and the archived mark.

## What it never does

- It never asks for a login, and never draws a private repo
- It never sends the name you type to anyone but GitHub. No server, no cookies, no counting
- It never puts a script, a web font or a link to another place into your picture

## Checked

- The 12 gallery drawers are the same, byte for byte, in Chrome, in Safari's engine and in Node: `node scripts/check_page.mjs` (macOS with Chrome).
- `node scripts/compare_sources.mjs NAME` compares GitHub's search with its plain list of repos. [Result for four accounts](docs/method.md#second-source).
- Whether drawers look good is [our own judgement](docs/method.md#did-the-drawers-look-good), made with help from an AI.

## Limits

- [Not every drawer is mixed](docs/method.md#are-the-drawers-of-ordinary-accounts-mixed). If most of your repos are archived, or made from one template, one family fills it.
- A drawer holds the repos with the most stars, 40 unless you choose. We ask one question, and one answer holds 100 repos at most.
- GitHub counts open pull requests as issues, and it leaves the language empty for some repos. Those beetles are bark, bronze or straw.
- "Size" is what GitHub reports for the repo, not lines of code. A small repo with one big video is a heavy beetle.
- Without a token GitHub allows about 10 searches a minute for one address.
- A drawer with 40 beetles is an SVG of about 800 KB, 140 KB when packed.
- The Action runs in [my own profile](https://github.com/vanthienha199) since January 1, 2027. Scripts test the command on Linux, macOS and Windows, and the page in Chrome and Safari's engine. Firefox is untested.

## Gallery

[All twelve drawers](gallery). Public facts, read on December 25, 2026. These people and groups have nothing to do with this project.

## Add a family

A family is [one small file](src/families/jewel.js) with a drawing and one line with a rule. Your language has the wrong colour? [That is one line too](CONTRIBUTING.md).

## Questions

**Are these real beetles?** The shapes are inspired by real families. The Latin is a joke.

**Does a rare beetle mean good code?** No. It means many stars, many forks or a big folder.

**Did AI help?** Yes, with the code and the drawings, which are all written as code. No picture was copied or traced. The rules, tests and checks are in this repo.

## License

[MIT](LICENSE), Ha Le. Not made by or connected with GitHub.
