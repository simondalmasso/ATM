# ATM — ARQ CANON

Updated: 2026-12-08. Use this as a source/provenance checkpoint. It does not certify current production runtime health or current earnings.

## Source of truth

- Repository: https://github.com/simondalmasso/ATM
- Current GitHub `main`: `752caac86fdd752a6ce7471032ad3b7399115bed`.
- Main CI [40724245617](https://github.com/simondalmasso/ATM/actions/runs/40724245617): **SUCCESS**.
- GitLab mirror [40724245534](https://github.com/simondalmasso/ATM/actions/runs/40724245534): **SUCCESS**, main parity passed.
- Cloudflare Deploy workflow [40724295623](https://github.com/simondalmasso/ATM/actions/runs/40724295623): **SUCCESS**, but all Wrangler/deploy/promote/smoke steps skipped because production change detection returned "No production deploy required". The live Worker SHA is therefore **NOT ESTABLISHED by this run**.
- The latest committed operational summaries before this checkpoint were dated 2026-10-27. Live production endpoints and external payment readbacks could not be verified during this 2026-12-08 session.

## Economic and permission invariants

- Primary KPI: `EXPECTED_REALIZED_USD_PER_HOUR`; only externally settled payment counts.
- `MIN_REWARD_USD >= 100`; `OUT_OF_PLAN_SPEND_USD = 0`.
- `UNKNOWN != YES`; missing or stale task, terms, eligibility, payout, cost, or executor proof must fail closed.
- No paid APIs/credits, deposits, stakes, gas, gambling, trading, mining, account farming, or unverified revenue claims.
- Fresh source/task readback before ACQUIRE and SUBMIT; independent CHECK before SUBMIT.
- Bounded idempotency and readback-only recovery for uncertain writes.
- Public MCP and ORDER-068 temporary grants are read-only.
- No private key/seed exposure, wallet destination changes, transfers, or withdrawals. KYC/MFA/CAPTCHA and legal acceptance remain human gates.
- GitHub `main` is the sole authoring/deploy authority. GitLab is a downstream mirror; no GitLab development or runner authority.

## Canonical implementation paths

- Main Wrangler config: `cloudflare/order034/wrangler.order034.main.jsonc`
- UI entry: `cloudflare/order034/ATM-ORDER034-WIN101-UI-CANDIDATE.js`
- Active Worker bundle: `cloudflare/order034/ATM-ORDER034-ACTIVE-MAIN-READONLY.js`
- Signer bundle/config: `cloudflare/order034/ATM-ORDER034-FINAL-SIGNER-CANDIDATE.mjs`, `cloudflare/order034/wrangler.order034.signer.jsonc`
- CI inventory: `.github/workflows/ci.yml`
- One guarded production deploy workflow: `.github/workflows/deploy-cloudflare.yml`
- Downstream mirror: `.github/workflows/mirror-gitlab.yml`
- Repository navigation: [docs/REPOSITORY_MAP.md](docs/REPOSITORY_MAP.md)

## Current engineering stop

PR [#134](https://github.com/simondalmasso/ATM/pull/134) tries to promote the old radar pivot branch to 100% traffic on the same canonical Worker. Its branch line is 208 commits behind current main and the exact-head CI is `action_required`. A REQUEST_CHANGES review is filed; do not merge/deploy it until it is current-main-descended or isolated and exact CI passes.

PR #95 RSI and PRs #131/#132 are unmerged branch candidates; do not treat them as deployed features. PR #130 is also pending and requires a current exact-head validation.

## Safe next sequence

1. Refresh authenticated production `/health`, `/api/status`, `/api/money-loop` and task/submission settlement truth, read-only first.
2. Resolve the PR #134 P0 deployment ancestry issue before any merge or promotion.
3. Audit current PR #130/#131/#132 diffs, exact heads, branch bases, and required checks before making merge decisions.
4. Continue economic research with a per-source contract: free access, explicit permission for automated work, task-level funded reward, terms/geo eligibility, zero spend, proven executor, fresh acceptance/submission readback, and authoritative withdrawal/settlement.
5. Only introduce a new agent framework or payment protocol when it fixes a measured capability gap and can be integrated behind the existing bounded worker contract; no new controller or financial authority.

See [report/order082-main-audit-20261208.md](report/order082-main-audit-20261208.md) for the full forensic checkpoint.
