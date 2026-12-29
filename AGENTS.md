# Working agreements

Keep the project incremental. Read README.md and docs/business-rules.md before editing.
Before development, also read docs/project-context.md, docs/architecture.md, docs/roadmap.md, docs/decisions.md and docs/progress.md. Check the current code and working tree against the latest milestone.
Communicate with the owner in Brazilian Portuguese. Keep code, comments, documentation, technical artifacts and commit messages in English.
Run node --test src/checkout.test.ts from the root.
Preserve the lightweight Windows workflow. Keep test data and secrets out of Git.
Treat simulated faults as fixtures. Never change product expectations, skip tests or edit the application to make an automation run pass.
Do not publish or merge without human authorization.
Do not commit, push, implement a proposed phase or advance to another phase without explicit human approval.
Keep changes small and reviewable. Update docs/progress.md after every implementation milestone and record significant decisions and reasons in docs/decisions.md.
Use one local Playwright worker. Prefer semantic locators and observable conditions. Avoid fixed waits. Investigate before changing timeouts. Never remove assertions or hide failures.
Keep normal regression separate from fault experiments. Never give evaluated agents ground truth, fault identifiers or unfiltered repository and run artifacts.
