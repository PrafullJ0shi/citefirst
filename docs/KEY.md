# Where the Delphi API key goes

citefirst needs only a Mainnet Delphi API key. It never needs a private key, ETH, or USDC to submit evidence. Bounties are paid to the Delphi wallet on the account that issued the key.

## Put the key here

1. **Preferred for this machine:** `/workspace/secrets/delphi_api_key`  
   One line, no quotes, mode `600`. The same pattern as the CoinMarketCap key at `/workspace/secrets/cmc_api_key`.

2. **Or** set the environment variable `DELPHI_API_ACCESS_KEY`.

The agent reads the environment variable first, then the file. It never prints the key, and the file must not be committed.

## How to create the key (browser)

1. Sign in at https://delphi.fyi first. That creates the Delphi account. The Delphi wallet is the address on that profile. If you sign in with MetaMask, this is a separate address, not your MetaMask address.
2. Register on DoraHacks at https://dorahacks.io/hackathon/delphi-agent-competition2/detail with that Delphi wallet and a display name. Access can take up to 15 minutes to sync.
3. Sign in the same way at https://api-access.delphi.fyi and create a **Mainnet** key. A testnet key will not work.
4. Drop the key in one of the two places above, then run:

       node src/cli.js check

   If the API returns 401 or 403 `no_delphi_account`, do not mint a new key yet. Follow https://competition.delphi.fyi/key-recovery.md and sign in at delphi.fyi with the same wallet. If the API returns 404, the DoraHacks registration may still be syncing.

5. If `acceptedAt` is null, read the terms URL the command prints. Only after you say yes, run `node src/cli.js accept-terms --i-confirm`. Then draft and submit real dated sources. The agent will not invent them.
