# Project context

This portfolio project demonstrates senior QA engineering, test architecture and measurable AI reliability. Keep the checkout small so reviewers can follow a business rule from the requirement to the evidence and, eventually, an agent decision.

## Current system

Phase 1 provides a local checkout with simulated payments. One Node.js process serves the browser and API. SQLite stores successful receipts. See the [run instructions](../README.md), [HTTP contract](architecture.md) and [acceptance criteria](business-rules.md). Business rules define product expectations even during fault injection.

The UI trims and uppercases coupons. Direct API clients must send the exact coupon or an empty string. Every checkout request must supply a simulation mode. The mode applies to one request. The browser keeps the selected option until changed or reloaded.

## Operating constraints

- Target Windows, PowerShell, VS Code and Node.js 24.x on four cores, eight threads and 8 GB RAM. Keep Docker optional and run one local browser worker. Move heavier parallel work to GitHub Actions.
- Favor independent deterministic tests. Cover pricing and payment risks early at the lowest effective layer. Use the browser for user-visible behavior.
- Keep data, credentials and raw run evidence out of Git. Never expose the lab publicly. Future AI work should use cloud APIs with approved, sanitized inputs and explicit cost limits.
- Keep the test driver and hidden labels outside the evaluated agent's context. The source, documentation, catalog, UI and traces can reveal the injected condition. Use an allowlist of business rules and sanitized observations before evaluation.

Check [progress](progress.md) for validation results and [the roadmap](roadmap.md) for approval boundaries.
