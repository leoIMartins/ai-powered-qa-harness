# Architecture decisions

## Adopted in Phase 1

1. **Use one Node.js process and built-in SQLite.** Direct TypeScript execution and static browser assets keep local startup dependency-free on Windows. Runtime execution leaves static type checking for a separate development step.
2. **Keep pricing on the server in integer cents.** A pure checkout function makes boundary checks inexpensive. Storing the resulting receipt preserves the original amounts when queried later.
3. **Scope fault injection to a request.** This makes each defect reproducible without global state. The simulator unit tests characterize the injected behavior. Product tests must continue to enforce [BR-01 through BR-05](business-rules.md).
4. **Keep the lab local and Docker optional.** The container uses its own named volume. The local process uses a file relative to its working directory. Neither needs real payment credentials.

## Adopted in milestone 2.1

- **Use Node 24 for development.** The version file selects the project major for version managers. Keep the existing package runtime range so newer Node installations can still run the lab.
- **Keep development tools separate from startup.** Lock npm development dependencies and run strict TypeScript checks without emitting a build. Restrict TypeScript to erasable syntax so Node can still run the source directly.
- **Run checks sequentially.** Separate type checking, ESLint, Prettier and unit tests keep failures easy to diagnose and reduce peak memory use. Playwright discovery is scoped to tests/ to keep Node unit tests independent. Disable retries and reject focused tests.

## Adopted in milestone 2.2

- **Isolate storage per worker.** Run the existing server from a unique temporary directory with a copy of public/. SQLite creates data/store.sqlite there. Reusing one process per worker limits startup cost. Tests use their own receipt IDs and compare row counts through a read-only connection scoped to each test.
- **Verify startup before probing health.** Use loopback port 4100 plus the Playwright parallel index. Wait for the child process to report its listening URL before checking the HTTP status and JSON from /health. This prevents a healthy service on an occupied port from satisfying setup. Keep the startup message in sync with the server. Concurrent local runs targeting the same port fail explicitly.
- **Clean up owned resources.** Wait for the child to close before removing its temporary directory so Windows can release SQLite file handles. Keep the infrastructure checks separate from static and unit checks because they require loopback access.
- **Keep expectations in tests.** The factory returns a fresh payload. API actions return Playwright responses so each test can assert status, body and side effects independently.

## Adopted in milestone 2.3

- **Derive expectations from business rules.** Use explicit amounts in cents independent of the checkout implementation. Verify the response, stored snapshot and change in row count to catch silent writes and duplicate orders.
- **Select tests by risk and rule.** Each API case has one priority tag. Business cases also carry the relevant BR identifiers. The API command targets only tests/api so normal runs stay separate from infrastructure checks and future fault experiments.
- **Keep valid checkout actions typed.** Use the raw Playwright request fixture for missing fields, invalid types and malformed bodies. This exercises the HTTP boundary without widening the factory types or bypassing type checks.

## Adopted in milestone 2.4

- **Run Chromium headless with one local worker.** Install only the shell for the default browser run. The checkout page fixture requests a browser only when a test needs it. API and infrastructure runs still work without a browser installation.
- **Keep navigation and locators in the Page Object.** Use accessible roles and labels for controls and stable IDs for unlabelled output values. The UI action reuses the request factory to enter raw user input. The application handles coupon normalization.
- **Verify browser-specific outcomes.** Use Playwright assertions for rendered amounts and link visibility. Compare the new tab's receipt with the actual checkout response to detect stale links. Check the invalid field and focus instead of matching localized browser validation messages.

## Proposed for remaining Phase 2 milestones

- **Parallelize independent jobs in CI.** Keep local execution at one worker to limit memory use.
- **Separate regression and experiments.** A normal gate should report regressions clearly. A separate run must expose genuine business-rule failures under injection and preserve the failure status and evidence.
- **Restrict evidence before AI evaluation.** Raw reports may contain the answer in a test title, selector, request, catalog or screenshot. Limit future evaluators to sanitized inputs and keep scoring labels under separate control.
