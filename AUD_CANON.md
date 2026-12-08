# ATM — AUD CANON

Updated: 2026-12-08. This is a repository/provenance audit checkpoint, not a live earning or production-health assertion. Historical metrics remain historical unless refreshed from the authoritative source.

## Authority and evidence

- Canonical GitHub `main`: `752caac86fdd752a6ce7471032ad3b7399115bed` (2026-10-28).
- Exact-main CI [40724245617](https://github.com/simondalmasso/ATM/actions/runs/40724245617): **SUCCESS**; Worker behavior, Python policy, and repository integrity all passed.
- GitLab mirror [40724245534](https://github.com/simondalmasso/ATM/actions/runs/40724245534): **SUCCESS**; canonical-main parity passed.
- Cloudflare Deploy workflow [40724295623](https://github.com/simondalmasso/ATM/actions/runs/40724295623): **SUCCESS / NO PRODUCTION DEPLOY REQUIRED**. The deploy steps were skipped. Do not infer a production version change from this workflow status.
- Live production `/health`, `/api/status`, `/api/money-loop`, and external settlement state were not verifiable during this audit. The last documented live read is 2026-10-27 in [order076 audit](report/order076-main-audit.md); it must not be described as current.

## Findings

### P0 — PR #134 risks replacing the canonical Worker with stale code

PR [#134](https://github.com/simondalmasso/ATM/pull/134) adds a pivot-branch deploy job that uploads and promotes a build from `pivot/universal-money-radar-r1` to 100% traffic on the same Worker `atm`. The branch history contains ancestor `2c134097acbfaaf4ff3737c7dfa33bc05c59a06d`, which GitHub's compare API reports as 208 commits behind current main. The PR's `FETCH_HEAD == SOURCE_SHA` condition prevents a branch-moving race; it does not assert ancestry from current main. Its exact PR-head CI run #46705626368 ended `action_required`, not success. A REQUEST_CHANGES review was filed on 2026-12-08. Do not merge/promote until the branch is rebased or isolated and the exact-head verification is green.

### P1 — Canonical operational documentation had drifted

README, AUD_CANON, ARQ_CANON and the progress header still treated the 2026-10-27 main SHA and live figures as current, although main advanced to 2026-10-28. This checkpoint corrects source provenance and clearly labels production/economic truth as not freshly verified.

### P1 — No current cash outcome is evidenced by this audit

The 2026-12-08 audit performed no external task acquisition, claim, submission, retry, settlement mutation, payment, or withdrawal. Current `PAID_EXTERNAL` and `EXPECTED_REALIZED_USD_PER_HOUR` are **UNKNOWN in this audit**, not inferred from historical counters. The last recorded 2026-10-27 observation was 0 paid / 0 withdrawable, 30 raw opportunities and 0 admitted; this is not a current readback.

### P2 — Bundled runtime source-map reference is orphaned

The active runtime ends with `//# sourceMappingURL=order033-active.js.map`, but no matching `order033-active.js.map` exists in the current tracked tree. This appears to be a stale build artifact reference. No production bundle edit was made because changing the Worker would trigger a production-relevant deployment path; remove/fix it only with a reproducible build/source-map plan and appropriate tests.

### P2 — Long-lived maintainability debt

The active Worker and private signer are large generated/bundled files, with limited visible module boundaries. No package manifest/lockfile or source map was found in the root/runtime tree during this review. The CI is authoritative and comprehensive, but the repository would benefit from reproducible source-to-bundle provenance and explicit toolchain pinning before refactoring runtime code.

### Positive engineering controls verified

- The CI command inventory covers all 27 tracked `*-TEST.mjs` / `*.test.mjs` test scripts in the current tree; no tracked test file was missing from CI.
- CI includes Python compilation/unit tests, secret and payout diagnostics, and repository-integrity checks.
- Runtime inspection found explicit fresh-source policy checks before the Taskmarket execution path, bounded JSON/origin/rate-limit guards, and a read-only grant scope. The HTTP_TOOL evidence path restricts public HTTPS hosts and blocks redirects.
- HPA media source links are parsed as HTTPS URLs with embedded username/password rejected; model output is not allowed to self-approve claims.

## Scope and non-actions

- No Worker source, signer, workflow, production secret, payout route, cron, task, or wallet was changed.
- No paid dependency, API credit, token, new credential, claim, submit, payment, or withdrawal was used.
- No historical order, report, or branch was deleted.
- This checkpoint changes documentation only. It does not complete the live Cloudflare/settlement verification.

## Next evidence gates

1. Obtain an authorized cache-busted production `/health` and `/api/status` readback; inspect `/api/money-loop` and the exact outstanding submission only through read-only authoritative sources.
2. Keep the PR #134 P0 source-freshness gate closed until the pivot source is current-main-descended or deployed in isolation.
3. Reconcile PR #130, #131 and #132 against current main and fresh CI before considering merge; do not rely on their old branch snapshots.
4. Begin bounty/agent-market research only after this engineering audit checkpoint, and keep all discovered platforms in WATCH/REJECT until free access, explicit agent permission, task-level funding, execution capability, and withdrawable settlement are individually proven.
