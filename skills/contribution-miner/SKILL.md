---
name: contribution-miner
description: Extract evidence from authored Git commits and merged pull requests. Use when preparing a contribution history, CV handoff, LinkedIn summary or portfolio dataset for one repository.
---

# Contribution Miner

## Overview

Mine one repository at a time for evidence-backed career material. Produce a Markdown handoff for a CV-writing agent and a stable JSON dataset for a portfolio app.

## Required Inputs

Use the following inputs from the request and repository. Ask only for missing values.

- Repository path, normally the current working directory.
- Earliest month to include, in `YYYY-MM`.
- Identity aliases: Git author names/emails, GitHub usernames, and Azure DevOps identities.
- Whether any specific names must be sanitized in public-facing output.

Use the requested date range, defaulting to the current month as the end month. Work backwards and mark only the current month as partial.

## Setup

Use Git and Python 3 with the standard library. Resolve [the helper](scripts/contribution_miner.py) relative to this skill’s `SKILL.md`. Set `MINER` to its absolute path and `REPO` to the repository being analysed. Run the commands from a private output directory outside the checkout. Keep identity files and raw evidence out of version control.

## Workflow

1. Detect the repo and provider from `origin`. Treat the repo as GitHub, Azure DevOps, or local/unknown; do not merge mirrored providers unless the user explicitly says so.
2. Create `identities.json` with at least one Git author name or email. Supply the matching provider identity for PR enrichment. Replace the examples with confirmed aliases.

```json
{
  "git_author_names": ["Alex Example"],
  "git_author_emails": ["alex@example.com"],
  "github_usernames": ["alex-example"],
  "azure_devops_identities": ["Alex Example"]
}
```

3. Run the local Git scan with the requested start month. Add `--end-month YYYY-MM` for a historical cutoff.

```bash
python3 "$MINER" git-scan \
  --repo "$REPO" \
  --start-month 2024-01 \
  --identity-file identities.json \
  --out contribution-evidence.json
```

4. If provider tools and a confirmed provider identity are available, export merged PRs with author, merge status, date, number, title and URL. Use the connected provider, `gh` or `az repos pr`. Save the records as a JSON array in `provider-prs.json` and merge them into the Git evidence.

```bash
python3 "$MINER" merge-provider \
  --git contribution-evidence.json \
  --provider provider-prs.json \
  --out contribution-evidence.enriched.json
```

5. Render both outputs. Without provider enrichment, use `contribution-evidence.json` in both commands and report that PR coverage was unavailable.

```bash
python3 "$MINER" render \
  --evidence contribution-evidence.enriched.json \
  --out contribution-handoff.md

python3 "$MINER" portfolio \
  --evidence contribution-evidence.enriched.json \
  --out portfolio-contributions.json
```

## Output Rules

- Include authored commits and merged authored PRs only.
- Exclude PR reviews, approvals, comments, and unmerged PRs from contribution scoring.
- Treat both outputs as private drafts. Remove private fields, names, repository URLs and identifiers from any public version. Review generated summaries for sensitive details before sharing.
- Use exact metrics when present. For inferred improvements, include `confidence` and explain the evidence.
- Capture linked ticket/work-item IDs and titles when provider data exposes them, but do not require deep ticket-system access.
- Do not invent metrics, business outcomes, project names, or technology usage.

## Markdown Handoff Requirements

Write for another agent that will rewrite the CV. Include:
- Downstream-agent instructions.
- Executive contribution summary.
- Monthly timeline.
- Projects/features delivered.
- Skills and technologies.
- Architecture and delivery patterns.
- Impact estimates, clearly separated into exact and inferred.
- CV-ready bullets and LinkedIn-ready bullets.
- Evidence appendix with commit hashes, PR links, and ticket/work-item references.

Use concise UK professional wording.

## Portfolio JSON Requirements

The portfolio JSON is the app-ingestion source of truth. It must include stable IDs, repo metadata, date range, public summaries, contribution records, technologies, patterns, impact entries, evidence links, and confidence labels. Keep raw/private fields separate from public display fields.

## Common Mistakes

- Counting every commit in the repo instead of confirmed identity aliases.
- Treating closed/unmerged PRs as delivered work.
- Letting a prose Markdown report become the only portfolio source.
- Overstating impact when only code-level evidence exists.
- Forgetting that the current month is partial.
