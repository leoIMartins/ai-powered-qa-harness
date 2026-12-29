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

## Adopted in milestone 2.5

- **Tag existing tests for smoke.** Four API and UI checks exercise approval and decline. Keep risk priority independent of smoke membership so slower critical cases can remain in full regression.
- **Select fault experiments explicitly.** The default configuration excludes the experiments directory. A separate configuration discovers only those tests. Both use one worker and zero retries. Verify the submitted scenario before checking the result. Soft assertions collect multiple violations while keeping the test failed and the exit code nonzero.
- **Separate evidence by run type.** Use distinct normal and experiment directories for both HTML and raw results. Keep the latest run per group to bound disk usage. Capture screenshots on UI failures and retain traces on failure. A normal rerun must preserve the experiment artifacts.
- **Limit the observation fields.** Record business inputs, response values and the change in order count. Omit the simulation mode, expected label and actual order ID. Keep the full report and its attachments under human control because filenames, source snippets, UI and network traffic can reveal the answer.

## Adopted in milestone 2.6

- **Run inexpensive checks first.** Reuse `npm run check` before starting the infrastructure, API and E2E jobs. Each matrix entry gets a separate runner, server and SQLite file. One worker per runner keeps local and CI behavior aligned. The full suites already include smoke coverage.
- **Expose one stable merge check.** Run the final gate even when a dependency fails or is skipped. Require explicit success from both dependencies. Disable matrix fail-fast so a failure in one suite does not cancel evidence collection in another.
- **Keep fault injection manual.** Use a separate dispatch-only workflow with no dependency from the quality gate. Preserve the experiment exit status and upload its HTML report after assertion failures.
- **Bound access and retention.** Pin official actions by commit, request read-only repository contents and disable persisted checkout credentials. No project secrets are required. Upload only the suite report with its attachments. Seven days allow routine PR review. Three days limit exposure of experiment details. Use run attempt numbers to distinguish reruns.
