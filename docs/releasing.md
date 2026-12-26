# Making a release

1. Raise the version in `package.json`, `CHANGELOG.md` and the workflow example in `README.md`.
2. `npm run build`, `npm test`, and `node scripts/check_page.mjs` on a Mac with Chrome.
3. Commit, push, wait for the tests on GitHub.
4. Set the tag: `gh release create vVERSION`. The Action is used through this tag.

## Before the first release

- Turn on GitHub Pages (branch `main`, folder `/`). The README links to `https://vanthienha199.github.io/repo-beetles/`.
- Upload `assets/social-preview.png` in the settings of the repo.
- Look at `README.md` on github.com: do the three SVG drawers show with their shadows?
- Click through the page once by hand in Chrome and in Firefox, with both downloads. Then change the line about browsers under "Limits".
- Run the workflow of the README once in a real profile repo, by hand. Then change the line about the Action under "Limits".
- Fill in the date in `CHANGELOG.md`.
