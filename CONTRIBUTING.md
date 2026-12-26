# Contributing

Thank you for looking. Three things help most.

## Add a language colour

One line in `LANGUAGES` in [src/colour.js](src/colour.js): `Name: [hue, strength, lightness]`. Use the name exactly as GitHub writes it. A language without a line gets a colour made from its name.

## Add a beetle family

1. Copy [src/families/jewel.js](src/families/jewel.js) to `src/families/yourbeetle.js`. The beetle is about 100 units long, its middle is at 0,0 and its head points up. You only draw the right half, `whole`, `plate` and `wings` mirror it. The tools are in [src/draw.js](src/draw.js).
2. Add it to [src/families/index.js](src/families/index.js).
3. Add one rule to `RULES` in [src/facts.js](src/facts.js). The place matters, the first rule that fits wins. A rule must use facts, never the language and never the age: all repos of a new account are new.
4. Add one made-up repo to [src/samples.js](src/samples.js) that lands in your family.
5. Run `npm run build`, then `npm test`. Look at it with `node scripts/sheet.mjs sheet.svg`.

A family should be known by its outline alone, even as a black shape. Draw it yourself: no traced photos, no pictures from elsewhere. Please say in the pull request which existing family gets fewer repos, and what `node scripts/families_check.mjs` prints before and after. Patterns that mean nothing are stripes, bands or flecks. Round spots are kept for open issues.

## Tell us about an ugly drawer

Give the account name, if it is yours or a public organization, and say what looks wrong.

## Rules of the house

- No packages. Plain JavaScript, Node 18 or newer, and one HTML file.
- No picture may load anything or run anything. A test holds that.
- Every part that means something must be explained on the page. Decoration must say that it is decoration.
- Joke names must not make fun of a person or a project.
- Plain sentences.

## Work on it

```bash
npm test                                  # all tests, no network
npm run build                             # gallery pictures and index.html
node beetles.mjs NAME --save-facts f.json # keep the facts
node beetles.mjs --facts f.json --why     # draw again without asking GitHub
node scripts/check_page.mjs               # open the page in WebKit (macOS) and Chrome and compare
node scripts/families_check.mjs           # how mixed are the drawers of ordinary accounts? Asks GitHub
node scripts/compare_sources.mjs NAME     # search against plain list. Asks GitHub
node scripts/build_gallery.mjs --ask      # read the facts of the gallery again. Asks GitHub
node scripts/art.mjs                      # macOS and ffmpeg: README pictures and film
```
