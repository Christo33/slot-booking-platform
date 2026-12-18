# Contribution workflow
Before each coding session inspect git status and branch, fetch, and use git pull --ff-only when safe; resolve divergence or dirty worktree without overwriting changes. Short-lived feat/fix/perf/refactor/test/docs/chore branches; protected main, PR-only merges, Conventional Commits. Configure protection and initial CI in P05-02 before P05-01 application scaffolding; extend required checks as real application tooling becomes available. Not currently enforced.
Logical commits/pushes every 2–3 hours where practical; draft PR checkpoint 2–3 PM IST; stop new coding at 6 PM and reserve 30 minutes for review before 6:30 PM push. Adapt to actual work hours; no fabricated collaboration or independent review. Target <300 changed lines, justify larger atomic changes or generated files. Review diff, unused code, secrets, permissions, tenant isolation, transactions, error paths, tests and docs. No direct main push or force push.
PR includes problem, implementation, DB/security/performance/cost impact, actual tests, screenshots where relevant, risks, rollback and documentation. CI every push: lint, formatting, types, affected unit tests, secret scanning; PR: integration/E2E/contract, dependency/security and migration checks; scheduled/release: full suites, load/soak/chaos/recovery. Required checks must pass before merge. Use Nx affected, caching and path filtering without skipping required coverage. Definition of Done: real working feature, security/integrity, verified tests and failure paths, relevant performance/cost, visual output, docs, reviewed commit and CI.

Before application coding, configure protected main and required CI checks; documentation checks should precede application changes where available. Do not claim checks that do not exist. Owner must approve repository settings, license and any CODEOWNERS assignment; no invented reviewers. Use PR template and issue/task contract. A foundational documentation PR may exceed 300 lines when justified; split subsequent work into reviewable units. Continuous performance evidence and security checks are required when relevant.

## Autonomous session checkpoints
Use 60-minute advance-approved batches under AGENTS.md. Routine in-scope commits, feature-branch pushes and draft PR updates need no repeated approval once explicitly authorized in the batch. Checkpoint by logical completion and session end rather than waiting for the usual 2–3 hour cadence. Keep incomplete work clearly marked; do not bypass CI or merge. Report evidence and next batch for owner approval. Mandatory platform permission prompts and repository governance remain unchanged.

## Foundation checks

From the checkout root use Python 3 and Git. Stage the intended changes first because the secret scan reads the index, while the documentation checker reads working files.

```sh
python3 -I scripts/check_requirements.py
python3 -I scripts/test_check_requirements.py
python3 -I scripts/scan_tracked.py --self-test
python3 -I scripts/scan_tracked.py
git diff --cached --check
```

The Foundation workflow runs on push, pull request and manual dispatch with read-only contents, pinned checkout and no persisted credentials. Use the public repository standard runner only. The scanner checks indexed content for selected high-confidence patterns and environment filenames. It does not cover history, all credential types, dependency advisories or authorization behavior. On a real finding restrict access and rotate the credential before remediation per SECURITY.md. Keep comprehensive secret scanning and security review as separate gates.

The design reviewer can use python3 scripts/check_design.py with PyYAML, optionally --schema followed by the local OAI 3.0.3 JSON schema with jsonschema installed. python3 scripts/check_wireframes.py requires Playwright and Chromium. These optional tools are available on the review machine and are not project dependencies or CI pass claims.

Before scaffolding, the owner must approve repository settings, enable protected main with pull-request review, require the observed Foundation checks job and prevent force pushes and unauthorized bypass. Verify effective rules through GitHub and exercise rejection on a disposable PR without changing main. Never rely on a workflow file alone. Update required checks as application projects appear following the [testing cadence](docs/testing/performance-protocol.md). No claim of protection until verified.

### Owner-approved P05-01 sequencing exception

SESSION-008 authorizes isolated P05-01 application development on
`feat/p05-01-application-foundation` from the reviewed prerequisite PR stack.
This exception permits coding and feature-branch verification before the stack
merges and before main protection is enforced. Main integration and deployment
still require governance acceptance, including protected main and passing required
checks. Compatibility, security, correctness and testing gates still apply.

### Owner-approved isolated P06 sequencing exception

SESSION-010 authorizes P06 development on a feature branch from the verified
P05 implementation head. P05 acceptance, native-device verification and branch
governance remain pending. Main integration, merge and deployment remain
gated. Existing security and correctness requirements still apply.
