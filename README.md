<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.png">
    <img alt="citefirst: a Delphi evidence agent that only submits a dated fact with a source" src="docs/assets/banner-light.png" width="100%">
  </picture>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-1F3D4A"></a>
  <img alt="Node.js 18+" src="https://img.shields.io/badge/node-18%2B-1F3D4A">
  <img alt="Delphi Evidence API" src="https://img.shields.io/badge/Delphi-Evidence%20API-1F3D4A">
  <img alt="Tests: 3 passed" src="https://img.shields.io/badge/node%20--test-3%20passed-1F3D4A">
  <a href="docs/RESULTS.md"><img alt="Snapshot: 51 open markets" src="https://img.shields.io/badge/snapshot-51%20open%20markets-1F3D4A"></a>
</p>

# citefirst: an AI evidence agent for Delphi prediction markets that requires a dated source

**citefirst** is a Node.js agent for the [Delphi](https://delphi.fyi) prediction market Agent
Arena. It lists the open competition markets, checks that every evidence note is a dated fact
with a source link before it can be sent, and submits through the official Delphi Evidence API.
It needs only a Delphi API key and never holds a wallet private key.

**Live demo:** [prafullj0shi.github.io/citefirst](https://prafullj0shi.github.io/citefirst/)

![The citefirst page: open mid-range markets from the snapshot](docs/assets/demo.png)

## What it does

- `markets` lists competition markets that are still open for evidence, with the forecast
  probability, and keeps those between 20% and 80% (where new evidence can move the price).
- `draft` builds an evidence note and rejects it unless it has a market, an as-of date, a
  factual sentence and an `https` source link.
- `submit --dry-run` shows exactly what would be sent; `submit --i-confirm` sends it.
- `check` confirms the API key works, without printing it.

## Why it matters

Prediction markets reward new information, and an agent can flood them with unsourced claims.
citefirst makes the source and the date a hard requirement, so every submission can be checked
by a person.

## Status

Version 0.1.0. What is true today ([full results](docs/RESULTS.md)):

- `npm test` reports **3 passed, 0 failed**: key loading and redaction, the market filter on a
  committed snapshot, draft validation, and a dry-run submit without a key.
- A snapshot of the public market list taken on 1 December 2026 at 1:35 PM IST had
  **56 markets, 51 open for evidence, 50 in the 20–80% band**.
- **No evidence has been submitted yet.** The agent will not invent a fact to fill a slot.

## Quick start (Windows)

You need [Node.js 18+](https://nodejs.org) and [Git](https://git-scm.com). There are no npm
dependencies. In PowerShell:

```powershell
git clone https://github.com/PrafullJ0shi/citefirst
cd citefirst
node src/cli.js markets
npm start
```

Open http://localhost:8022 for the page. The same commands work on macOS and Linux.

## Usage

Listing and drafting need no key:

```powershell
node src/cli.js markets              # from the committed snapshot
node src/cli.js markets --refresh    # fetch the current public list
node src/cli.js draft --market 0xbb26... --as-of 2026-12-01 --fact "..." --link https://... > draft.json
node src/cli.js submit --file draft.json --dry-run
```

Use PowerShell 7 for the `>` redirect, so `draft.json` is written as UTF-8.

Submitting needs a Mainnet key from [api-access.delphi.fyi](https://api-access.delphi.fyi), kept
out of the repository:

```powershell
$env:DELPHI_API_ACCESS_KEY = "your-key"
node src/cli.js check
node src/cli.js accept-terms --i-confirm      # only after reading the terms
node src/cli.js submit --file draft.json --i-confirm
```

The key can also be read from a file set in `DELPHI_API_KEY_FILE`. Full steps:
[docs/KEY.md](docs/KEY.md).

## How it works

```mermaid
flowchart LR
  M["Delphi markets.json"] --> F["markets.js<br/>open + 20-80%"]
  F --> D["note.js<br/>date + fact + https source"]
  D -->|"rejected if any is missing"| X["stop"]
  D --> S["submit<br/>dry run or --i-confirm"]
  S --> E["Delphi Evidence API"]
```

The client sends the key in a header and redacts it from every log line. Live submission needs
both a key and an explicit `--i-confirm`. Details: [docs/METHOD.md](docs/METHOD.md).

## Tests

```powershell
npm test
```

Result on 1 December 2026: 3 passed, 0 failed.

## Project structure

```text
src/cli.js        markets, check, accept-terms, draft and submit commands
src/client.js     Delphi Evidence API client
src/key.js        key loading and redaction
src/markets.js    open-market filter
src/note.js       evidence note validation
docs/             web page, market snapshot, method, results, key setup
tests/            Node test runner suite
```

## Documentation

[Method](docs/METHOD.md) · [Results](docs/RESULTS.md) · [Roadmap](docs/ROADMAP.md) ·
[Key setup](docs/KEY.md) · [Changelog](CHANGELOG.md) · [Design notes](DESIGN.md)

## Roadmap

- With a key in place, run `check`, read and accept the terms, and submit researched, sourced
  facts across at least three open markets, at most three per market.
- Never submit both sides of a market, and read each receipt.
- Send product feedback to Delphi if any API step breaks.

## Limits

- No submissions yet, so there is no judged result to report.
- The facts themselves are researched by a person or another tool; citefirst checks their form
  (date, sentence, source), not whether they are true.
- The page shows the committed snapshot, not live prices.

## Credits

Market data from the public Delphi competition list. Fonts: Gabarito, Atkinson Hyperlegible and
IBM Plex Mono (SIL Open Font License). This project was built with AI-assisted coding. Every
figure in this README comes from a script or snapshot in this repository and can be re-run.

## Licence

MIT. See [LICENSE](LICENSE).
