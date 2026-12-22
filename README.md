# SignalLens
**A local evidence desk for market-moving news.** Put a primary report, a social repost and an inference on the same timeline without treating them as three independent confirmations.

The included **Port Meridian** case is fictional. This is a research journal, not a live price feed, trading system, signal service or investment recommendation.

## Try the demo in under a minute
No signup, API key, package installation or build step.

1. Unzip this repository and open `index.html` with its sibling JS/CSS files intact. Alternatively run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder and visit `http://127.0.0.1:8000`.
2. In **East quay inspection**, compare **Sourced reports** with **Unverified / rumor**. A duplicate notice is folded, not counted as a second confirmation. The starter case has **2 clusters, 7 distinct claims, 1 duplicate**.
3. Switch to **Timeline**, then **Review journal**. For a hypothetical example enter: *Demo index / points*, source *fictional exercise*, 100 at 08:00 UTC and 102 at 10:00 UTC on the same date. Save to see **2.00%**. A relative change does not establish that an event caused it.
4. Record what would change your interpretation and select **Export .md**. Open the note in Obsidian or a text editor. Imported case files and manually entered observations are not sent to a server. Journal notes stay in browser storage when available; export for durable backup.

### Activate optional Grok collection
The **local Node backend/CLI** uses the official Responses API with Web Search and X Search. Unlike a web form, the static desk has no credentials and cannot initiate paid requests. Use Node 22+. No third-party Node dependencies:

```sh
node --test test.mjs
node research.mjs --demo case-example.json        # free template
node research.mjs --help
```

To make one **paid** live request, set `XAI_API_KEY` and `XAI_MODEL` in your shell or secret manager. Pick a model in your account that supports both search tools. Never commit a key or paste one into the HTML. Run:

```sh
node research.mjs --live "Recent public port logistics announcements" port-review.json
```

Choose an unused filename. Import the resulting file into the desk. Review the originals before relying on anything in the report. **This release has been tested with fixture Responses payloads, not live paid Grok access.** Availability, pricing, model adherence to the requested format, and factual reliability are not guaranteed. Malformed lines are skipped; confirm completeness at the original sources. If no records are parseable, the CLI fails without fabricating a case. Outputs from the research service may be billable even when rejected for formatting. The CLI sends only your explicitly typed research topic plus its built-in prompt. Keep private company information out of queries.

## Evidence model
- **Sourced report** = the model labels it FACT and a claim-level source URL is present; it is **not independently fact-checked**. A source is not automatically primary. Unsourced FACT rows are downgraded to unverified.
- **Unverified / rumor**, **inference**, and **countercase** are distinct lanes. A missing source or time is shown explicitly. Unknown times sort last.
- **Cluster and deduplicate** by normalized event label; within it collapse exact normalized claim wordings only when category and timestamp also match. Preserve original repetition count and the union of cited links. Paraphrases may remain, or similar labels may incorrectly group events. No automatic claim of independent corroboration.
- The collector extracts Responses API per-block `url_citation` annotations, reconciles inline URL markers with provider metadata, and keeps a separate list of URLs encountered during search. It does not turn that entire list into evidence for each claim. Search tool output and model text are untrusted data; the front end displays text rather than interpreting it as markup.
- **Market reaction** is an optional manual pair of observations, with symbol/unit, UTC times and source. No fabricated real prices. The exporter preserves the hypothetical label and the distinction between interpretation and observed movement.

## Cost and concurrency
Default limits: **2 attempted live requests per UTC day**, **2 model/tool turns** and **2,600 output tokens per request**, **US$0.25 daily stop threshold**. A turn can invoke multiple tools. The dollar limit is checked **before the next call** using the prior responses' actual costs; the last single call can exceed it. It is not a hard provider spend cap. Set provider-level limits as appropriate. No automatic retry.

Override the local thresholds with `SIGNALLENS_DAILY_CALLS` (1–20) and `SIGNALLENS_DAILY_USD` (positive finite number). A per-user ledger under `~/.signallens/usage/` survives restarts; a daily lock prevents concurrent local runs. Failed requests with uncertain billing pause further calls that UTC day. If a process dies leaving a lock, inspect your provider bill before doing anything; the next UTC day uses a fresh ledger. These controls cannot cap requests outside this machine. `usage.cost_in_usd_ticks` is converted to USD by dividing by 10 billion; missing data means **unknown**, not free.

## Source map & docs
| File | Role |
|---|---|
| `index.html`, `style.css`, `desk.js` | Responsive evidence desk; no server needed for viewing |
| `core.js` | Portable case validation, clustering, reaction math and Markdown serialization |
| `research.mjs` | Local CLI, budget ledger and opt-in network entry point |
| `grok.mjs` | Grok search request builder, citation reconciliation and conservative parser |
| `demo.js`, `test.mjs` | Original fictional case and offline tests |

Official integration references: [Web Search](https://docs.grok.com/developers/tools/web-search), [X Search](https://docs.grok.com/developers/tools/x-search), [Citations](https://docs.grok.com/developers/tools/citations), [Tool limits](https://docs.grok.com/developers/tools/tool-usage-details), [Cost tracking](https://docs.grok.com/developers/cost-tracking). Use permitted data and protect source access rights. Never publish your private journals or collected personal data by default.

## Verification & provenance
See `TESTING.md`. This is a new prototype built with AI assistance, with original code and synthetic demo data. No historical adoption, affiliation, marketplace approval, paid API validation, fabricated customers, or profitability is claimed. MIT license.
