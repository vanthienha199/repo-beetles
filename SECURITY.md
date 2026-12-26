# Security

The page and the command ask one address, `api.github.com`, and only with the account name you type. The page has a rule in its head that forbids the browser to talk to any other place.

Repo names and languages come from strangers. They are drawn as pen strokes or escaped, never placed as HTML. A picture holds no script, no link to another place and no web font. Tests check this.

The command uses `GITHUB_TOKEN` if it is set and sends it only to `api.github.com`. The Action uses the token of its own run.

Found a hole? Please use "Report a vulnerability" on the Security tab instead of a public issue.
