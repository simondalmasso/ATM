# ATM — Agent Teller Machine

ATM is a zero-owner-spend Cloudflare Worker intended to convert eligible digital work into externally settled, withdrawable value. Discovery, model output, candidate rewards, claims, and submissions are not earnings.

**Primary metric:** `EXPECTED_REALIZED_USD_PER_HOUR`.

Canonical loop: `DISCOVER -> ECONOMIC GATE -> ACQUIRE -> WORK -> CHECK -> SUBMIT -> SETTLEMENT READBACK -> LEARN`.

## Operating invariants

- `OUT_OF_PLAN_SPEND_USD=0`: no paid APIs/credits, deposits, stakes, trading, gambling, or mining.
- `MIN_REWARD_USD >= 100`; unknown reward/cost/eligibility does not pass a gate.
- `UNKNOWN != YES`; missing, stale, ambiguous, or unsupported source evidence fails closed.
- CHECK is independent from SUBMIT; retries are bounded and idempotent.
- `PAID/SETTLED` requires authoritative external settlement tied to the exact ATM task.
- The public MCP and temporary ORDER-068 grants are read-only. They do not grant claim, submit, signing, payment, or withdrawal authority.
- The private signer remains behind its private service binding. No raw private key or seed belongs in the main Worker.
- GitHub `main` is the only authoring/deployment source. GitLab is a downstream mirror.

## Repository and verification snapshot — 2026-12-08

- Canonical GitHub `main`: `752caac86fdd752a6ce7471032ad3b7399115bed` (ORDER-081 leanrea skill integration; 2026-10-28).
- Exact-main CI run [40724245617](https://github.com/simondalmasso/ATM/actions/runs/40724245617): **SUCCESS**; Worker behavior, Python policy, and repository integrity steps all passed.
- GitLab mirror run [40724245534](https://github.com/simondalmasso/ATM/actions/runs/40724245534): **SUCCESS**; canonical-main parity step passed.
- Cloudflare Deploy workflow run [40724295623](https://github.com/simondalmasso/ATM/actions/runs/40724295623): workflow **SUCCESS**, but production-change detection selected **No production deploy required** and all Wrangler/deploy/smoke/promotion steps were skipped. This run is not evidence of a new production deployment.
- Current production `/health`, `/api/status`, and settlement readbacks could not be verified during the 2026-12-08 audit. The latest canonical live snapshot still available in the repository is dated 2026-10-27; treat it as historical, not current.
- The detailed audit and limitations are in [report/order082-main-audit-20261208.md](report/order082-main-audit-20261208.md).

## Current engineering blockers

- PR [#134](https://github.com/simondalmasso/ATM/pull/134) proposes promoting the old `pivot/universal-money-radar-r1` branch to 100% traffic on the same canonical Worker. That branch ancestry is 208 commits behind current `main`; its exact-head guard does not prove freshness. A REQUEST_CHANGES review was filed on 2026-12-08. Do not merge or deploy it until the ancestry/runtime-replacement risk is resolved and exact-head CI is green.
- PR [#95](https://github.com/simondalmasso/ATM/pull/95) RSI is still open and based on an older main SHA; it is not part of current main and is not production authority.
- Production economics and settlement figures must be refreshed from authoritative live endpoints before any earning or eligibility claim.

## Repository map

See [docs/REPOSITORY_MAP.md](docs/REPOSITORY_MAP.md) for canonical paths, evidence hierarchy, and the safe change workflow. Historical orders, reports, and branches are retained as audit evidence; they are not automatically current operational truth.

## Canonical runtime

- Main Worker config: `cloudflare/order034/wrangler.order034.main.jsonc`
- UI entry: `cloudflare/order034/ATM-ORDER034-WIN101-UI-CANDIDATE.js`
- Active runtime: `cloudflare/order034/ATM-ORDER034-ACTIVE-MAIN-READONLY.js`
- Private signer config: `cloudflare/order034/wrangler.order034.signer.jsonc`
- Private signer source: `cloudflare/order034/ATM-ORDER034-FINAL-SIGNER-CANDIDATE.mjs`

The deployed status endpoint, not source files alone, establishes runtime state.

## Read-only production surfaces

- [Dashboard](https://atm.simondalmasso44.workers.dev/)
- [Health](https://atm.simondalmasso44.workers.dev/health)
- [Status](https://atm.simondalmasso44.workers.dev/api/status)
- [Opportunities](https://atm.simondalmasso44.workers.dev/api/opportunities)
- [Money loop](https://atm.simondalmasso44.workers.dev/api/money-loop)
- [Task events](https://atm.simondalmasso44.workers.dev/api/task-events)

Never count a claim, submission, acceptance estimate, or pending transfer as realized earnings. Only an authoritative external paid receipt counts.

## Deployment authority and rollback

The canonical Cloudflare workflow is the only production deployment path. It checks the tested SHA, stages a candidate without production traffic, smoke-tests the exact candidate, promotes only through its guarded path, verifies production, and rolls back on failure. A workflow marked SUCCESS may still have skipped deployment; inspect job steps and promotion evidence before stating that production changed.

## Verification

The authoritative required command list is [.github/workflows/ci.yml](.github/workflows/ci.yml). It contains the full Node behavioral test inventory, Python policy tests, secret/payout diagnostics, and repository-integrity checks. Use that workflow as the complete test inventory; a hand-picked local subset is not equivalent to exact-head CI.
