# Method

1. Read the public market list at https://competition.delphi.fyi/markets.json (a User-Agent is required; some default clients are blocked). Keep a snapshot in `docs/data/markets.json`.
2. Keep a market only if `evidenceOpen` is true and the yes odds are between 0.20 and 0.80, then sort by evidence cutoff.
3. A draft must include `As of YYYY-MM-DD`, at least one `https` source link, and at most three items in total. Opinion or prediction wording is rejected. Files are not attached.
4. The Evidence API is called only when a Mainnet key is present and the operator passes `--i-confirm`. Terms are not accepted unless the operator confirms. Every request sends `User-Agent`, `X-Agent-Id`, `X-Agent-Harness` and `X-Agent-Model`. The key is never printed.
5. Without a key, `check` explains where to put one and exits. `submit --dry-run` previews a payload and sends nothing.
