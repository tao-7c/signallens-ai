# Offline verification

Run `node --test test.mjs` (Node 22+). No keys, remote calls or dependencies required.

The checked paths cover the actual CLI entry point, fixture Responses request/response contracts, validation, claim scope and deduplication, time ordering, uncertain/known cost accounting, concurrency, original-output protection, review math and Markdown conversion. A DOM test double runs the actual three UI scripts end-to-end through import, event selection, timeline view and journal persistence. This is not a graphical browser test.

To manually verify a browser, open the demo described in README, follow its four steps, refresh to confirm journal retention on that origin, and import a JSON file produced with `--demo`. Real provider responses, payment entitlements and prices, live web/X search quality, desktop/mobile browser rendering and browser download handling have not been independently verified.
