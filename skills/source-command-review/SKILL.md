---
name: source-command-review
description: Review Codex changes against a specification or acceptance criteria. Use for an independent, read-only assessment of a diff, including the migrated review command.
---

# source-command-review

Use the requested change set and specification. If either is unclear after inspecting
the request and repository, ask for the missing context. Keep the review read-only.

1. Check `git status --short` and compare the requested revisions. For a branch
   review use `git diff <base>...HEAD`. For working tree changes include staged,
   unstaged and relevant untracked files.
2. Run the relevant checks permitted by the review scope. Summarize the results,
   redact sensitive output and identify any checks you could not run.
3. Cross-reference the diff against the spec's acceptance criteria. List
   each criterion as ✅ met / ⚠️ partial / ❌ missing with evidence.
4. Check for scope creep, weakened or skipped tests, unrelated changes,
   secrets, new dependencies, dead code, missed edge cases, regressions
   in untouched files.
5. Report findings by severity with file and line, impact, fix and verification. Recommend **accept** / **rework** (with specific items) / **reject**.

Do not commit or merge. Stop after the recommendation.
