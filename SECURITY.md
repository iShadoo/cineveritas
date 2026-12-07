# Security Policy

## Supported Versions

Only the latest release on `main` receives security fixes while CineVeritas is in Beta.

## Reporting a Vulnerability

Please **do not open a public issue** for security problems.

Report privately via GitHub's **[Private vulnerability reporting](https://github.com/iShadoo/cineveritas/security/advisories/new)**. Include:

- affected version / commit,
- a minimal `deck-plan.json` or input table that reproduces the issue,
- the impact you observed (e.g. script injection in a compiled deck, a non-whitelisted column leaking into `assets/js/data.js`, path traversal in `--out` / source paths).

You should receive an acknowledgement within 7 days. We will coordinate a fix and disclosure timeline with you.

## Scope Notes

- Compiled decks embed the data you feed them. Leaking data that you explicitly whitelisted in a `ledger` block is expected behavior, not a vulnerability.
- `customScript` hooks intentionally embed arbitrary JavaScript; only build plans you trust.
- The `edge` and `openai` voice backends send narration text to third-party services by design.
