# Roadmap

Phase 1 is implemented. Phase 2 milestones 2.1 through 2.5 are complete. Milestone 2.6 is implemented locally and awaits remote verification. See [progress](progress.md) for the remaining checks. Each later phase requires separate authorization.

## Phase 2 milestones

Deliver one reviewable increment at a time. Run the existing unit command at each milestone and record results and gaps.

| Step | Scope | Evidence for completion |
| --- | --- | --- |
| 2.1 | Add Playwright Test, TypeScript, Node types, ESLint and Prettier as development dependencies with an npm lockfile. Configure no-emit checking and separate lint and formatting checks. | A clean npm install via npm ci reproduces the tools. Unit tests and static checks pass. Document any existing type issues separately. |
| 2.2 | Start a dedicated local server in a temporary working directory per worker with a private SQLite file, copied static assets and a dedicated port. Wait for /health and stop only the owned process. Add a fresh request factory, API actions and fixtures. | Two consecutive runs leave the developer database untouched. An occupied port cannot attach tests to another service. |
| 2.3 | Build API smoke coverage for approval, receipt lookup and decline. Extend to the risk matrix below. Use API setup for receipt tests and read-only SQLite checks for write counts. | Each test runs alone. Approved receipts match the submitted case. Rejections leave row counts unchanged. |
| 2.4 | Add Chromium, a checkout Page Object for labels and controls, and App Actions for reusable journeys. Keep expected outcomes in tests. | Verify catalog, normalized coupon, displayed amounts, saved receipt, decline after success and invalid input. Use semantic locators and web-first assertions. |
| 2.5 | Tag a smoke subset within normal regression. Give experiments a separate explicit command and test directory. Enable HTML reports, failure screenshots for UI and retained failure traces. | Normal regression passes. Each injected fault independently fails its original business assertion. Verify evidence and a clean normal rerun. Never skip or invert assertions. |
| 2.6 | Add GitHub Actions for static checks, unit tests and normal suites. Run API and UI in parallel jobs with independent storage. Keep experiments manual and separate. | Document PowerShell commands and CI checks. Verify failure artifacts with limited retention and no secrets. Record remote verification as pending until an authorized run. |

## Risk matrix

| Priority | Rules | First checks |
| --- | --- | --- |
| Critical | BR-02, BR-03 | Two notebooks with SAVE10 yield 4000 subtotal, 400 discount and 3600 total in cents. Check 201, approval, unique IDs, one row per submission and matching GET snapshots. |
| Critical | BR-04 | Decline returns 402, false approval flag, null ID and no new row. No stale receipt link in the UI. |
| High | BR-01, BR-05 | Cover 1 and 5 at full price, reject 0, 6, fractions, wrong types, missing fields and invalid codes or modes. Verify no writes. |
| Contract | HTTP | Check health and catalog, malformed JSON (400), missing order (404), oversized body (413) and wrong media type (415). |

## Later phases

3. Analyze requirements, ambiguities, missing criteria and risks. Produce structured scenarios and layer choices.
4. Generate and review tests with Playwright MCP, architecture checks and human review.
5. Classify failures from sanitized evidence and draft reproducible bug reports. Include an unknown outcome.
6. Bound repair attempts, memory, execution history, permissions, token usage and costs. Require human approval for sensitive changes.
7. Evaluate held-out cases for classification, detection, false positives, guardrail compliance and repair success. Compare models, tokens, cost and latency without label leakage.
8. Present software quality, agent reliability, costs, architecture and demonstrations in a dashboard and portfolio.

Defer retrieval, contract tooling, k6, axe-core, PostgreSQL and agent orchestration until a demonstrated need justifies them.
