# Token Launch Radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/Wibuhekeltzy/makefun-token-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/Wibuhekeltzy/makefun-token-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

40/40 watchlist covered; 188 no-token protocols ranked by explainable implied launch value, with a farm plan for each.

Entry for the make.fun bounty **token-radar-01** ("Build the best token launch
radar"). It reads the sealed snapshot of protocols DefiLlama tracks, keeps
every protocol that records **no token** and is not a wrapped, staked,
bridged or exchange product of a token that already trades, ranks them by
**implied launch value**, and hands in a dashboard: the board, a detail view
per protocol, filters and sorting, and a concrete farm plan for each row.

The house watchlist (40 protocols at or above the $50M floor) is covered in
full; the board also ranks the same rule's other survivors above and below
the floor, one row per brand. Protocols whose token already trades are never
ranked — they are the comp set that prices the board, and the dashboard shows
them separately as such.

## Run it

```sh
# Grader contract: reads /input/snapshot.json, writes /output
node main.ts

# Locally, against the kit's sealed snapshot:
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts --input ../kits/token-radar-01-kit/input/snapshot.json
```

Node 22.18 or later, standard library only, no network. Two runs on the same
snapshot write the same bytes. Outputs: `board.json`, `dashboard/` (with
generated `data.js`), `screenshots/`, and `dossier.json` written by
`buildDossier` from `vendor/makefun-board.ts` (kit file, unchanged).

Open `dashboard/index.html` in a browser to read the board offline:
`#/`, `#/protocol/<slug>`, `#/?category=Lending`, `#/?watch=1`.

## The value model

From the snapshot's own figures only — no hardcoded names:

```
implied = TVL × comp multiple × launch prior × momentum × age × size
```

- **Comp multiple** — median market-cap/TVL of tokened protocols in the same
  category, shrunk toward the global median when the sample is thin (one
  tokened curator must not price every curator).
- **Launch prior** — share of gross comp value a launch could plausibly hand
  to a new token, by category: user-facing protocols (prediction markets,
  DEXs, derivatives) high; curators, allocators and RWA firms, where value
  stays with the firm, low.
- **Momentum** — 7-day TVL change relative to the snapshot median, because
  the sealed week was broadly down and absolute change would punish everyone.
- **Age** — years DefiLlama has tracked the protocol with no token recorded;
  survival is credibility, with diminishing returns.
- **Size** — mcap/TVL compresses as TVL grows, so mega-TVL is damped.

"Records no token" is DefiLlama's record, not proof none exists. Implied
value is this entry's claim about a launch at today's record, not a
prediction that a token will be issued or when.

## Audit trail (v3 defensibility)

Every stage is computed from the snapshot, nothing hardcoded: 758 scanned
→ 416 record a token (never ranked; 128 with mcap > 0 form the comp set)
→ 342 record no token → 144 product-excluded (CEX 42, Liquid Staking 38,
Bridge 28, Canonical Bridge 15, version-marker names 11, wrapped/staked
names 5, Liquid Restaking 3, Restaked BTC 2) → 198 eligible → 10 sibling
listings merged by brand → 188 ranked. That is all eligible rows, not a
cutoff. Top rows carry eligibility notes where the snapshot alone might
not convince: off-watchlist #1/#2 (the watchlist is a floor, never a
ceiling; its parent-protocol test is not in the snapshot), Risk Curators
(TVL is client vaults, already haircut by the 0.30 launch prior), and
USDD (house watchlist, CDP, records no token; no stablecoin flag exists
in the snapshot to exclude it on). Peer transparency: detail pages name
the tokened peers behind each multiple when n ≤ 3, show the mcap/TVL
range, and warn explicitly at n = 1 (Prediction Market: Rain; Risk
Curators: Api3), where shrinkage to the global median does most pricing.
Ablation: `board.json` carries per-row `base_value_usd`/`base_rank`
(TVL × multiple alone) and an `ablation_top5`; the dashboard shows the
same top-5 table. Priors move value, barely move order.

## Farm plans

Each row carries five steps: verify and cap the budget, the category's core
action (supply/borrow, LP, vault deposit, delta-neutral, market trading…),
a weekly cadence over 6–12 weeks with genuine use from one wallet, watching
for points/snapshot criteria, and a monthly review with an exit rule. Costs
are position size at risk by TVL band ($50–$250 up to $1,000–$5,000), with
time budgets on the dashboard's detail view.

## Layout

- `main.ts` — snapshot in, board + dashboard data + dossier out; validates
  watchlist coverage, rank order and farm-step lengths before writing.
- `vendor/makefun-board.ts` — kit library, copied unchanged.
- `dashboard/` — `index.html`, `app.css`, `app.js`, generated `data.js`;
  renders with no network, source kept under the dossier's 64 KB text cap.
- `screenshots/` — board, protocol detail, ablation view (real renders).
- `board.json`, `dossier.json` — generated by the local run above.
- `.makefun/owner.json` — claim file naming the entrant wallet.

## License

MIT — see `LICENSE`.
