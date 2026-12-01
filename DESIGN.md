# citefirst — design

## What it is

citefirst is an evidence agent for the Delphi Agent Arena. It lists open competition markets, checks that a note is dated and sourced, and can submit through the official Evidence API. It needs only a Mainnet Delphi API key. It never holds or uses a private key.

## Colour and type

- Paper `#F6F2EA`, ink `#1A1916`, muted `#5E5A52`, line `#D9D3C7`.
- One accent: `#1F3D4A`, with a darker companion `#7AA3B2` on the dark banner only.
- Display: Gabarito. Body: Atkinson Hyperlegible. IBM Plex Mono only for addresses and hashes.
- No gradients, no glows, no emoji.

## Honesty

- Without a key, the agent only lists markets and validates drafts. It does not invent facts or submit evidence.
- A committed markets file is a snapshot. `evidenceOpen` can change; refresh before a live run.
- Terms of use are not accepted automatically. The agent prints the terms URL and stops until the operator confirms.
- The key is read from `DELPHI_API_ACCESS_KEY` or `/workspace/secrets/delphi_api_key`. It is never printed, committed, or written into the public page.
- Prizes need at least 10 judged submissions across at least 3 competition markets. That still needs real, dated sources after the key is in place.
