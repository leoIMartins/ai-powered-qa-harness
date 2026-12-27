# AI-Powered QA Automation Harness

**Phase 1 · Checkout lab** — a small, deterministic system under test for future QA agents. The lab can reproduce two known bugs without external services, real payments or API keys. AI features are planned, not implemented.

## Run locally on Windows

Use Node.js 24.x. From the project root in PowerShell run:

```powershell
node --version
node --test src/checkout.test.ts
node src/server.ts
```

Open [the checkout](http://127.0.0.1:3000). Stop with Ctrl+C. No package installation or build step is required. Node runs the TypeScript sources directly without static type checking. If port 3000 is busy, set `$env:PORT = "3001"` before starting. Restart after changing static files.

## Reproduce the defects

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
2. Playwright UI and API coverage, CI and one local worker.
3. Requirements analysis and risk-based planning.
4. Test generation and review.
5. Failure analysis and bug reports.
6. Controlled repair, memory and guardrails.
7. Agent evaluations with held-out scenarios.
8. Dashboard and portfolio walkthrough.
