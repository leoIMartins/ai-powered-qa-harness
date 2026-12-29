# Architecture decisions

## Adopted in Phase 1

1. **Use one Node.js process and built-in SQLite.** Direct TypeScript execution and static browser assets keep local startup dependency-free on Windows. Runtime execution leaves static type checking for a separate development step.
2. **Keep pricing on the server in integer cents.** A pure checkout function makes boundary checks inexpensive. Storing the resulting receipt preserves the original amounts when queried later.
3. **Scope fault injection to a request.** This makes each defect reproducible without global state. The simulator unit tests characterize the injected behavior. Product tests must continue to enforce [BR-01 through BR-05](business-rules.md).
4. **Keep the lab local and Docker optional.** The container uses its own named volume. The local process uses a file relative to its working directory. Neither needs real payment credentials.

## Proposed for Phase 2, pending approval

- **Prefer API coverage for combinations and Chromium for journeys.** This keeps local memory use low. Use one worker locally and parallelize independent jobs in CI.
- **Isolate storage per worker.** The server resolves both public/ and data/ from its working directory. A temporary working directory avoids a production code change. A read-only row count before and after an isolated request detects silent writes that a null response ID cannot exclude. Keep this schema dependency in a small fixture.
- **Separate regression and experiments.** A normal gate should report regressions clearly. A separate run must expose genuine business-rule failures under injection and preserve the failure status and evidence.
- **Restrict evidence before AI evaluation.** Raw reports may contain the answer in a test title, selector, request, catalog or screenshot. Limit future evaluators to sanitized inputs and keep scoring labels under separate control.
