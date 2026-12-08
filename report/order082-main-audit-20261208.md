# ORDER-082 — Main repository forensic audit and hygiene checkpoint

Date: 2026-12-08  
Base: `752caac86fdd752a6ce7471032ad3b7399115bed`  
Scope: remote GitHub source audit, workflow/PR inspection, static code review, and documentation correction. No production or financial mutation.

## 1. Evidence and scope

- GitHub main commit: `752caac86fdd752a6ce7471032ad3b7399115bed`, dated 2026-10-28.
- Main ATM CI [40724245617](https://github.com/simondalmasso/ATM/actions/runs/40724245617) completed SUCCESS. The `verify` job passed Worker behavior, Python policy, and repository-integrity steps.
- GitLab mirror [40724245534](https://github.com/simondalmasso/ATM/actions/runs/40724245534) completed SUCCESS, including canonical main parity.
- Cloudflare Deploy workflow [40724295623](https://github.com/simondalmasso/ATM/actions/runs/40724295623) completed SUCCESS, but the `deploy` job ended through `No production deploy required`; setup/credential guards, Wrangler dry-runs, uploads, stage, promotion and smoke steps were skipped. This run does not establish a production deploy or current production SHA.
- Current production endpoints and external settlement status were not freshly obtainable during this audit; no current economics are asserted.

## 2. P0 finding — stale pivot deploy can replace canonical runtime

PR [#134](https://github.com/simondalmasso/ATM/pull/134) adds a new job to `.github/workflows/deploy-cloudflare.yml` that uploads and promotes `pivot/universal-money-radar-r1` to 100% traffic on the same Worker `atm`.

The PR's guard fetches the pivot branch and compares `FETCH_HEAD` with the CI `SOURCE_SHA`. That fences a stale workflow run against a moving branch; it does not fence the deployed source against current canonical `main`.

GitHub compare evidence for the pivot lineage: ancestor commit `2c134097acbfaaf4ff3737c7dfa33bc05c59a06d` is 208 commits behind main `752caac86fdd752a6ce7471032ad3b7399115bed`. PR #37 itself is an August 2026 draft based on older main. The deploy config keeps `EXECUTION_ENABLED=true` and the existing bindings; this is not an isolated static page deployment.

The exact PR-head CI run #46705626368 concluded `action_required`, not success. On 2026-12-08 a REQUEST_CHANGES review was filed (review ID `6239343739`) requiring:
- rebase/reconstruct the observatory atop current `main` and prove the diff is only the authorized read-only surface, or deploy into an isolated non-production Worker;
- verify current-main ancestry and exact source SHA immediately before upload/promotion;
- obtain exact-head green CI.

Disposition: **DO NOT MERGE OR DEPLOY PR #134 as currently written.** No production mutation was performed.

## 3. Source and security inspection

Reviewed current runtime entrypoints, signer bundle, main Wrangler config, CI, mirror and deploy workflows, HPA media helper/tests, read-only grant module, smoke script, README, canonical docs and repository map.

Positive controls observed:
- Current `ci.yml` has 27 tracked Node test scripts and every one is referenced in the CI command inventory; no tracked Node test was missing.
- CI runs Python compile/unit tests and the secret/payout diagnostics and repository-integrity gates.
- The execution path uses fresh source policy reads before candidate selection/claim/submit; observed call sites include `freshExecutionPolicy`.
- Request mutation routes use strict same-origin checks, bounded JSON bodies, owner-session validation where appropriate, and rate limits.
- Temporary grant scope is fixed to `tasks:read`; raw grant tokens are not persisted by the grant helper.
- `HTTP_TOOL` read-only fetch checks HTTPS/public-host allowlisting, rejects private-address ranges and blocks redirects.
- HPA source inputs reject non-HTTPS URLs and embedded URL credentials; model-generated claims are not self-approved.

Maintainability / hygiene:
- Active Worker bundle is approximately 450 KB / 5,088 lines; private signer bundle approximately 190 KB / 5,569 lines. Both are generated/bundled-looking artifacts with limited visible module boundaries.
- Active Worker source ends with `//# sourceMappingURL=order033-active.js.map`, but that map is absent from the tracked main tree. This is an orphaned build reference, not evidence by itself of a runtime failure.
- No reproducible root package/lockfile or explicit runtime-bundle build manifest was identified in the reviewed tree. This weakens reproducibility/traceability; do not refactor generated bundles until the authoritative source and build recipe are identified.
- No `LICENSE` file was present in the tracked repository root/tree. Do not infer a permissive license from public visibility.
- GitHub repo metadata currently has a generic description and no topics; metadata write access was not available through this GitHub interface.

No production source file was altered in this checkpoint. A source-map or bundle cleanup requires identifying canonical source/build steps and adding reproducible tests before changing runtime code.

## 4. PR and branch hygiene

- #134: P0 REQUEST_CHANGES review filed; CI requires action.
- #95 RSI: open, not merged, based on an older main SHA; not current runtime authority.
- #130 Taskmarket no-award: open; code change needs current exact-head CI and source-specific review.
- #131 GitHub issue discovery and #132 Superteam prize normalization: draft PRs on older bases; must be rebased/refreshed before current evaluation.
- #37 radar pivot: historical draft based on August main; not current production source.
- Other historic branches/orders were retained. No branch or history was deleted.

## 5. Documentation hygiene performed in this branch

- README current provenance changed to main SHA `752caac...`; exact CI/mirror evidence linked; Cloudflare workflow accurately labels deployment steps as skipped; production/economic data explicitly marked unverified.
- AUD_CANON and ARQ_CANON updated with the current source, CI/mirror/deploy evidence and P0/P1 findings.
- progress.md now has a 2026-12-08 checkpoint at the top; its complete previous checkpoint/history was retained below a historical archive heading.
- This branch changes documentation only; no runtime, signer, CI workflow, deploy workflow, secrets, payout settings or external state.

## 6. Explicitly not performed

No Worker deploy, trigger edit, secret/token mint, permission expansion, KYC/MFA/CAPTCHA action, claim, application, task submission/retry, settlement write, payout, withdrawal, wallet/signature change, paid API/credit use, GitLab authoring, or historical deletion.

Owner out-of-plan spend for this audit: **USD 0**.

## 7. Acceptance and next safe actions

1. Exact-head CI for this docs-only hygiene branch must pass; merge remains a separate protected action.
2. Obtain cache-busted production `/health`, `/api/status`, `/api/money-loop`, and task/submission settlement readbacks through an already-authorized channel.
3. Do not merge #134 until its branch ancestry and production replacement risk are corrected.
4. Reconcile #130/#131/#132 with current main and fresh exact-head checks; no base-stale PR should be merged as-is.
5. Proceed to the worldwide bounty/agent-seat research separately; market entries must remain WATCH/REJECT until each economic, permissions, capability, cost, geography, and payout condition is proven.

