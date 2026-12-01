import assert from "node:assert/strict";
import fs from "node:fs";

const workflow = fs.readFileSync(".github/workflows/deploy-cloudflare.yml", "utf8");
const ci = fs.readFileSync(".github/workflows/ci.yml", "utf8");

const PIVOT_BRANCH = "pivot/universal-money-radar-r1";

// Only explicitly authorized refs may reach the deploy workflow. No wildcard
// branch deploy is permitted (ORDER-009 P0.1).
const branchConditions = [...workflow.matchAll(/head_branch == '([^']+)'/g)].map((m) => m[1]);
assert.deepEqual(
  [...new Set(branchConditions)].sort(),
  ["main", PIVOT_BRANCH].sort(),
  "deploy workflow must gate on exactly the authorized refs: main and the ORDER-009 pivot branch"
);
assert.equal(/branches:\s*\[?\s*["']?\*\*/.test(workflow), false, "wildcard branch deploy is forbidden");
assert.equal(workflow.includes('push: ["**"]'), false, "push:** deploy trigger is forbidden");

// The pivot observatory deploy must be a dedicated job on the same canonical
// deploy workflow, fired only by a successful ATM CI push run on the exact
// authorized pivot branch.
const jobMarker = "\n  deploy_pivot_observatory:";
const jobStart = workflow.indexOf(jobMarker);
assert.ok(jobStart >= 0, "deploy_pivot_observatory job must exist");
const job = workflow.slice(jobStart);

assert.ok(job.includes("github.event.workflow_run.conclusion == 'success'"), "pivot deploy requires green ATM CI");
assert.ok(job.includes("github.event.workflow_run.event == 'push'"), "pivot deploy requires a push event, not PR or dispatch");
assert.ok(job.includes(`github.event.workflow_run.head_branch == '${PIVOT_BRANCH}'`), "pivot deploy must pin the authorized branch");
assert.ok(job.includes("SOURCE_SHA: ${{ github.event.workflow_run.head_sha }}"), "pivot deploy must bind the exact CI head SHA");

// Stale runs must not overwrite a newer authorized build: the remote branch
// head is re-fetched and must equal the CI head SHA before any deploy step.
assert.ok(job.includes('git fetch --quiet origin "$PIVOT_BRANCH"'), "exact-head guard must re-fetch the authorized branch");
assert.ok(job.includes('git rev-parse FETCH_HEAD') , "exact-head guard must compare the live branch head");
assert.ok(job.includes('test "$(git rev-parse HEAD)" = "$SOURCE_SHA"'), "checked-out SHA must equal the CI head SHA");

// Deploys are serialized and cannot cancel an in-flight authorized build.
assert.ok(workflow.includes("cancel-in-progress: false"), "deploy concurrency must serialize without cancelling");

// The same canonical Worker `atm` is deployed; the config invariant is enforced
// before upload and the build is bound to the exact Git SHA.
assert.ok(job.includes("main.name !== 'atm'"), "pivot deploy must keep the canonical worker name invariant");
assert.ok(job.includes("main.vars.ATM_GIT_SHA = sha"), "pivot deploy must bind the exact Git SHA into the worker vars");
assert.ok(job.includes('wrangler@4.119.0 versions upload'), "pivot deploy must upload a Worker version, not mutate in place");
assert.ok(job.includes('Cloudflare-Workers-Version-Overrides') === false, "override header belongs to the smoke script, not the workflow");
assert.ok(job.includes("versions deploy \"$PREVIOUS@100%\" \"$NEW@0%\""), "pivot deploy must stage the candidate at zero percent first");
assert.ok(job.includes("node scripts/order051-smoke.mjs"), "pivot deploy must reuse the exact-SHA production smoke");
assert.ok(job.includes("EXPECTED_SHA: ${{ env.SOURCE_SHA }}"), "smoke must assert the exact deployed SHA");
assert.ok(job.includes("VERSION_OVERRIDE_ID: ${{ steps.upload.outputs.version_id }}"), "candidate smoke must target the uploaded version");
assert.ok((job.match(/PREVIOUS_VERSION_ID@100%/g) || []).length >= 2, "both smoke gates must roll back to the previous version on failure");

// The pivot path grants no economic mutation authority and spends nothing.
assert.ok(job.includes("economic_mutation_authority: NONE"), "deployment proof must record zero economic mutation authority");
assert.ok(job.includes("owner_out_of_pocket_usd: 0"), "deployment proof must record zero owner spend");
assert.equal(/signer/i.test(job), false, "pivot observatory deploy must not touch the Taskmarket signer");

// ATM CI must run on pushes to the authorized pivot branch so the
// workflow_run deploy trigger can fire after an exact-head green build.
assert.ok(/push:\s*\n\s*branches:\s*\[[^\]]*pivot\/universal-money-radar-r1/.test(ci), "ATM CI must trigger on pushes to the authorized pivot branch");

console.log("ORDER-009 pivot deploy gate: PASS");
