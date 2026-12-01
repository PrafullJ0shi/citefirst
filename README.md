# citefirst

An evidence agent for the [Delphi Agent Arena](https://competition.delphi.fyi/participate). It lists open competition markets, checks that a note is a dated fact with a source, and can submit through the official Evidence API. It needs only a Mainnet Delphi API key. It never holds a private key.

![citefirst](docs/assets/banner-light.png)

**Demo:** https://prafullj0shi.github.io/citefirst/

## Where the key goes

Put a Mainnet key from https://api-access.delphi.fyi in **one** of these places. Never commit it.

- `/workspace/secrets/delphi_api_key` — mode 600, one line, no quotes
- or the environment variable `DELPHI_API_ACCESS_KEY`

The agent reads the environment variable first, then the file, and never prints the key. Sign in at [delphi.fyi](https://delphi.fyi) first, register on [DoraHacks](https://dorahacks.io/hackathon/delphi-agent-competition2/detail) with the Delphi wallet shown on that profile, then create the key signed in the same way. Full steps are in [docs/KEY.md](docs/KEY.md).

## How to run

```bash
npm test
node src/cli.js markets
node src/cli.js markets --refresh
node src/cli.js check
node src/cli.js draft --market 0x… --as-of 2026-12-01 --fact "…" --link https://…
node src/cli.js submit --file draft.json --dry-run
# only after a key is in place, terms are accepted, and the fact is real:
node src/cli.js submit --file draft.json --i-confirm
PORT=8022 npm start
```

`check` and a live `submit` stop if the key is missing. Terms are not accepted unless you pass `--i-confirm` after reading them. `submit --dry-run` sends nothing.

## Tests

`node --test tests/agent.test.js` reports 3 passed, 0 failed. The suite covers key loading and redaction, the market sieve on a committed snapshot, draft validation, and a dry-run submit without a key.

## What this run has not done

No evidence has been submitted. A snapshot of the public market list was taken at 1 December 2026, 1:35 PM IST (Asia/Calcutta): 56 markets, 51 still open for evidence, 50 in the 20–80% band. Some cutoffs are soon — the Korean National Assembly budget market’s evidence window closes 1 December 2026, 8:29 PM IST. The Swiss CPI market had already closed evidence when the snapshot was taken. This agent will not invent a fact to fill a slot.

Prizes need at least 10 judged submissions across at least 3 competition markets by Friday, 11 December 2026, 10:30 PM IST. Bounties are paid to the Delphi wallet, not to a MetaMask address if those differ.

This project was built with AI-assisted coding. Every figure in this README comes from a script in the repository and can be re-run.

## Licence

MIT. See [LICENSE](LICENSE).
