# AI-Powered QA Automation Harness

**Phase 2 · Checkout automation** — a small, deterministic checkout lab for future QA agents. The lab can reproduce two known bugs without external services, real payments or API keys. AI features are planned, not implemented.

## Run locally on Windows

Use Node.js 24.x. From the project root in PowerShell run:

```powershell
node --version
node --test src/checkout.test.ts
node src/server.ts
```

Open [the checkout](http://127.0.0.1:3000). Stop with Ctrl+C. No package installation or build step is required. Node runs the TypeScript sources directly without static type checking. If port 3000 is busy, set `$env:PORT = "3001"` before starting. Restart after changing static files.

## Development checks

Use Node.js 24.x as selected by `.node-version`. If you use fnm, run `fnm use 24` after installing that version. From the repository root, install the locked development tools and run the checks.

```powershell
npm ci
npm run check
```

The checks run sequentially to limit memory use. You can also run them individually.

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check TypeScript sources, tests and Playwright configuration without emitting files. |
| `npm run lint` | Check TypeScript and JavaScript with ESLint. Warnings fail the check. |
| `npm run format:check` | Check JS, TS, workflow YAML and project configuration formatting without writing files. |
| `npm test` | Run the checkout unit tests with Node. |

Use `npm run format` to apply Prettier and review the diff.

## Test infrastructure

Run the Playwright infrastructure checks separately from `npm run check`. They require local loopback access. No browser installation, Docker or manual server startup is needed.

```powershell
npm run test:infra
```

The local worker starts its own checkout at `127.0.0.1:4100` with zero retries. The development server can keep running on port 3000. If port 4100 is occupied, setup fails with `EADDRINUSE` and leaves the existing service alone.

Import `test` and `expect` from [the shared fixtures](tests/fixtures/test.ts). The built-in `request` uses the worker URL. Use [buildCheckout](tests/factories/checkout.factory.ts) for fresh inputs, `checkout.submit(data)` and `checkout.getOrder(id)` for API calls, and `countOrders()` to compare row counts before and after a request. Tests in a worker share its temporary database, so use IDs from your own responses and avoid assumptions about the initial count.

## API regression

Run the full API suite or filter by priority or [business rule](docs/business-rules.md). The suite uses the same isolated worker as the infrastructure checks. It never enables simulated faults.

```powershell
npm run test:api
npm run test:api -- --grep "@P0"
npm run test:api -- --grep "@BR-05"
```

| Priority | Coverage | Tests |
| --- | --- | --- |
| `@P0` | Discount applied once, payment refusal, distinct retrievable orders for repeated submissions | [Checkout](tests/api/checkout.spec.ts) |
| `@P1` | Full price at both quantity limits, invalid values, wrong types and missing fields | [Checkout](tests/api/checkout.spec.ts), [Validation](tests/api/validation.spec.ts) |
| `@P2` | Health, catalog, missing orders, malformed JSON, oversized requests and unsupported media types | [HTTP contract](tests/api/http.spec.ts) |

For two notebooks with SAVE10, the expected subtotal, discount and total are 4000, 400 and 3600 cents. Approved submissions must add exactly one row and return a receipt that matches the stored snapshot. Declined and invalid submissions must leave the row count unchanged.

## Web E2E regression

After `npm ci`, install the Chromium Headless Shell once and repeat the install when the Playwright version changes. Run the full browser suite or select the critical journeys.

```powershell
npx playwright install --only-shell chromium
npm run test:e2e
npm run test:e2e -- --grep "@P0"
```

The [checkout tests](tests/e2e/checkout.spec.ts) cover catalog defaults, full price, coupon normalization, the receipt opened in a new tab and a decline after approval. The [validation tests](tests/e2e/validation.spec.ts) cover coupon correction and native quantity constraints. Each test gets a fresh browser context and uses the worker's temporary checkout server. No manual startup is required.

Use the [CheckoutPage](tests/pages/checkout-page.ts) fixture for controls and navigation. The [placeOrder action](tests/actions/checkout-ui.ts) fills and submits the form using the shared factory. Keep expected amounts and business outcomes in the specs.

## Smoke and regression

After installing the Chromium Headless Shell, run these commands from the repository root. Each test command starts its own server. Run them sequentially.

| Command | Scope |
| --- | --- |
| `npm run test:smoke` | Four tests tagged `@smoke` covering approval, saved receipts and decline across the API and UI. |
| `npm run test:regression` | All normal Playwright tests, including smoke, API, UI and infrastructure checks. |
| `npm run report` | Serve the most recent normal HTML report locally. Stop with Ctrl+C. |

Use `npm run check` separately for static checks and Node unit tests. The default `npx playwright test` uses the same discovery rules as regression.

## GitHub Actions

[Checkout quality](.github/workflows/quality.yml) runs on pull requests targeting `main` and pushes to `main`. Each job that runs the project uses Ubuntu 24.04, the Node version in `.node-version` and a clean `npm ci` install.

1. `npm run check` runs static checks and unit tests.
2. After those checks pass, three independent jobs run `npm run test:infra`, `npm run test:api` and `npm run test:e2e` in parallel. Only the E2E job installs Chromium. Smoke cases run once as part of their suites.
3. **Quality gate** requires success from both the initial checks and the regression matrix. A failed matrix job leaves the other suites running so reviewers can inspect all available reports.

To reproduce the normal gate locally, use the Windows setup above, then run `npm run check` and `npm run test:regression` sequentially.

### Reviewing a run

Open the workflow run in GitHub Actions. Download the relevant `report-<suite>-<attempt>` artifact and extract the entire archive. From the project root, point Playwright at the extracted directory containing `index.html`.

```powershell
npx playwright show-report "C:\path\to\extracted-report"
```

Normal reports have a seven-day retention period. CI uploads only the HTML report directory, which includes failure attachments. A setup failure before Playwright starts may leave only the job log.

Once the first remote run is verified, a repository administrator can require **Quality gate** in the rules for `main`. The workflow supplies the check. Merge enforcement depends on the repository settings.

## Fault experiments

Run the [experiments](tests/experiments/checkout.spec.ts) explicitly. The default configuration excludes this directory. Each experiment verifies the selected input, then applies the original business expectations to the browser, response and order count.

```powershell
npm run test:experiments
npm run report:experiments
```

With both faults active in their respective cases, Playwright reports **two failures and exits with code 1**. Check the actual mismatches in the report. A setup error or timeout alone does not demonstrate detection.

After the [Fault experiments workflow](.github/workflows/fault-experiments.yml) reaches the default branch, open **Actions → Fault experiments → Run workflow** and select the branch to inspect. This manual workflow runs both cases and preserves the failed status. The `report-experiments-<attempt>` artifact is retained for three days. Keep this workflow outside required merge checks.

| Run one case | Evidence of the rule violation |
| --- | --- |
| `npm run test:experiments -- --grep "@BR-02"` | Discount is 800 instead of 400 cents. The UI shows $32.00 instead of $36.00. |
| `npm run test:experiments -- --grep "@BR-04"` | A decline returns 201 instead of 402, exposes an order ID and adds one row instead of zero. |

### Evidence and retention

Playwright writes HTML to `playwright-report/normal/` or `playwright-report/experiments/`. The matching `test-results/normal/` and `test-results/experiments/` directories hold failure traces and browser screenshots. Open a failed case in its report to inspect the trace and attachments. Each run replaces the previous output **in its own group**, including filtered runs. Copy evidence outside the repository before rerunning the same group if you need a history.

Each completed experiment checkout also writes `checkout-observation.json` with selected inputs, HTTP status, amounts in cents, approval, presence of an order ID and the change in row count. Treat local and CI reports as human review material. Use only synthetic data in CI. Report paths, traces and screenshots can disclose the injected condition. Review the observation fields before any future evaluation and follow the [evaluation boundary](docs/architecture.md#future-evaluation-boundary).

## Reproduce the defects manually

Choose two notebooks and enter SAVE10. Keep both values for all four runs.

| Test scenario | Payment response | Business expectation | Lab behavior |
| --- | --- | --- | --- |
| Normal | Approve | $36, order created | $36, order created |
| Double discount | Approve | $36, order created | $32, order created |
| Normal | Decline | No order | No order |
| False approval | Decline | No order | $36, order created |

Use **View stored order** to inspect the saved receipt. The fault controls are request scoped. Switch back to Normal to restore standard behavior. Never expose this deliberately faulty lab publicly.

## Optional Docker Compose

With Docker running, stop the local server and run `docker compose up --build`. Use the same URL. Run `docker compose down` to stop. The named volume and local SQLite file are separate. Both retain orders after restart.

## Project map

- [Architecture and HTTP contract](docs/architecture.md)
- [Business rules](docs/business-rules.md)
- [Contributor instructions](AGENTS.md)

## Incremental roadmap

1. **Delivered** — storefront, checkout API, SQLite, optional container and architecture.
2. **Implemented locally** — development checks, Playwright UI and API coverage, isolated experiments and GitHub Actions. See [progress](docs/progress.md) for remote verification.
3. Requirements analysis and risk-based planning.
4. Test generation and review.
5. Failure analysis and bug reports.
6. Controlled repair, memory and guardrails.
7. Agent evaluations with held-out scenarios.
8. Dashboard and portfolio walkthrough.
