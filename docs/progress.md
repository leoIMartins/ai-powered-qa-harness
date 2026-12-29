# Progress

## 2026-12-29 | Phase 1 review and context handoff

Reviewed baseline `8d91a1b`, including source, browser assets, documentation, ignore rules and container definitions. Added the context, decisions, roadmap and progress records and updated contributor instructions. No application or test changes.

### Verified on Windows

- Ran `node --test src/checkout.test.ts` from the root on Node 24.24.0 and 26.15.1. All five passed on each run with zero skips.
- Used a temporary copy of the application with Node 24 and separate SQLite storage. Checked health and catalog responses, missing order (404), malformed and incomplete JSON requests (400), oversized payload (413) and unsupported media type (415).
- Submitted two notebooks with SAVE10 through the API. Normal approval returned 201 and USD 36.00. Normal declines returned 402 with no ID or added row, including a decline after fault injection.
- Reproduced both intentional faults. Double discount created a USD 32.00 order. False approval created a USD 36.00 order on decline. Both violate the documented rules by design. The three saved receipts matched their API responses and remained retrievable after a server restart. Invalid requests added no rows.
- In Chrome, a normal approval with two notebooks and a lowercase coupon surrounded by spaces displayed USD 40.00 subtotal, USD 4.00 discount, USD 36.00 total and a stored-order link. A subsequent normal decline displayed the refusal without the link. This was a manual smoke check. Fault injection was verified through the API.

### Differences and open checks

- The README targets Node 24.x. The package allows versions >=24. The local fnm default was 26 with 22 also installed. Node 24 was obtained temporarily without changing the default.
- The application uses TypeScript on the server and plain JavaScript in the browser. There is no static checking, Playwright suite or CI workflow yet. The five unit tests cover the simulator, including its faults.
- Docker CLI was unavailable. Only the Dockerfile and Compose configuration were reviewed. Build, health check, checkout and volume persistence across container recreation remain unverified.

## 2026-12-29 | Milestone 2.1 — Foundation and code quality

Started from merged baseline `e3fd463`. Added a Node 24 version file, npm lockfile, strict no-emit TypeScript checks, ESLint, Prettier and a one-worker Playwright configuration. Prettier reformatted the three existing TypeScript files and the browser script. Business logic, simulated faults and test assertions are unchanged.

- Verified a clean `npm ci` with Node 24.24.0 and npm 11.21.3 on Windows.
- `npm run check` passed type checking, lint, formatting and all five unit tests with zero skips. No existing type errors surfaced.
- Playwright 1.66.1 loaded the configuration. Discovery reported no tests because this milestone includes no Playwright specs. No browser suite ran.

## 2026-12-29 | Milestone 2.2 — Test infrastructure and data management

Started from merged baseline `3a210a0`. Added worker-owned checkout servers, temporary SQLite storage, read-only order counts, shared Playwright fixtures, checkout API actions and a request factory. No application changes or new dependencies.

- On Windows with Node 24.24.0, `npm run check` passed static checks and all five unit tests.
- The initial sandbox run blocked loopback access with EACCES. With local access, `npm run test:infra` passed all three checks twice consecutively using one worker. The developer database hash stayed unchanged and no temporary checkout directories remained after either run.
- Verified that a second server on the occupied port failed with EADDRINUSE while the first remained healthy. A separate failure-path check verified static HTML delivery, temporary database cleanup after a thrown error and immediate reuse of the port.

## 2026-12-29 | Milestone 2.3 — Risk-based API coverage

Started from merged baseline `12036c1`. Added 26 API cases covering BR-01 through BR-05 and the HTTP contract. The suite includes 3 P0, 17 P1 and 6 P2 cases. Normal runs keep fault injection disabled. No application changes or new dependencies.

- On Windows with Node 24.24.0, `npm run check` passed static checks and all five unit tests.
- All 26 API cases passed individually in separate Playwright runs. The combined run passed all 29 API and infrastructure tests using one worker and zero retries.
- Verified the README filters for `@P0` (3 cases) and `@BR-05` (18 cases). The developer database hash stayed unchanged and no temporary checkout directories remained.

## 2026-12-29 | Milestone 2.4 — Web E2E automation

Started from merged baseline `7496e74`. Added a checkout Page Object, a reusable form action and a test-scoped page fixture. Nine Chromium cases cover BR-01 through BR-05 across checkout and validation. No application changes or new npm dependencies.

- Installed Chromium Headless Shell build 1260 for Playwright 1.66.1 on Windows. All nine browser tests passed. Filtering by `@P0` ran both critical journeys successfully.
- Verified that the UI sent SAVE10 after trimming and uppercasing the input. The new tab matched the submitted order ID and receipt. A decline after approval removed access to the previous receipt link from the form and left the order count unchanged.
- The combined Playwright run passed 38 tests with one worker and zero retries (26 API, 9 browser, 3 infrastructure). On Node 24.24.0, `npm run check` passed type checking, lint, formatting and all five unit tests.
- The developer database hash stayed unchanged and no temporary checkout directories remained.

## 2026-12-29 | Milestone 2.5 — Suites, reports and fault experiments

Started from merged baseline `afe7279`. Added explicit smoke and regression commands, isolated fault discovery and separate evidence directories. The application and its injected faults are unchanged.

- On Windows with Node 24.24.0, `npm run check` passed static checks and all five unit tests. The four smoke cases passed. Normal regression passed all 38 Playwright cases before and after the experiments.
- Ran each experiment alone and then both together. Each invocation exited with code 1. BR-02 showed 800 cents off and a 3200-cent total instead of 400 and 3600. BR-04 returned 201 instead of 402, confirmed the order and persisted one row after a decline.
- Verified both HTML reports, two failure screenshots, two traces with network data and two observation JSON files. The reports recorded zero skips and zero flaky cases. All 44 experiment files retained the same hashes through the final normal rerun. The developer database hash was unchanged.

## 2026-12-29 | Milestone 2.6 — GitHub Actions and quality gates

Started from merged baseline `7cf4b86`. Added automatic [checkout quality](../.github/workflows/quality.yml) and manual [fault experiments](../.github/workflows/fault-experiments.yml) workflows. Included workflow YAML in the existing formatting commands. No application, test expectation or dependency changes.

### Verified locally

- Both workflows passed actionlint 1.7.12. The final Bash check accepted only the successful pair across all 16 combinations of success, failure, cancellation and skipped results. This verified the script locally, without simulating GitHub scheduling.
- On Windows with Node 24.24.0, a clean temporary copy passed `npm ci` and `npm run check` including five unit tests. With CI mode enabled, the three suite commands passed sequentially (3 infrastructure, 26 API and 9 E2E). Their test IDs matched all 38 normal cases exactly once, including four smoke cases and excluding both experiments.
- The manual workflow's test command returned 1 for BR-02 and BR-04. Inspected the local HTML reports and confirmed two screenshots, two traces and two observation files in the experiment report. A scan of report text and archive entries found no common credential patterns.

### Pending remote verification

1. On an authorized PR to `main`, verify the initial checks, the three matrix jobs, the final gate and the downloadable reports. Confirm the workflow also runs after merge.
2. Once the manual workflow is on the default branch, dispatch it separately. Verify both business failures, a failed workflow status and the retained attachments. Confirm the configured seven-day and three-day retention periods in GitHub.
3. Confirm whether the repository owner has enabled **Quality gate** as a required check. No branch rules were changed.

Docker execution remains unverified. Phase 3 has not started.
