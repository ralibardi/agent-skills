---
name: source-command-review
description: "Adversarially review Codex's output against the spec"
---

# source-command-review

Use this skill when the user asks to run the migrated source command `review`.

## Command Template

Review the changes Codex just made.

1. Run `git status` and `git diff` against the base branch. Read every
   changed line.
2. Run the project's test suite yourself. Capture and report the actual
   output.
3. Cross-reference the diff against the spec's acceptance criteria. List
   each criterion as ✅ met / ⚠️ partial / ❌ missing with evidence.
4. Look for: scope creep, weakened or skipped tests, unrelated changes,
   secrets, new dependencies, dead code, missed edge cases, regressions
   in untouched files.
5. Recommend: **accept** / **rework** (with specific items) / **reject**.

Do not commit or merge. Stop after the recommendation.
