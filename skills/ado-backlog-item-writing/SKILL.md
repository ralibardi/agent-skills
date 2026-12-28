---
name: ado-backlog-item-writing
description: Write, review or rewrite Azure DevOps Product Backlog Items (PBIs) and Technical Backlog Items (TBIs) so any developer can pick them up without asking anyone. Use when drafting or creating PBIs/TBIs, writing acceptance criteria, filling Technical Details or Outcome, splitting follow-up work out of an investigation ticket, or checking whether a ticket is ready for a sprint.
---

# Writing ADO PBIs and TBIs

Based on common agile practice (user stories, INVEST, testable acceptance criteria, Definition of
Ready). It does not copy any existing ticket layout. Where the team has a written Definition of
Ready or Done, that takes precedence. Use the project’s actual work item types and
field definitions. The custom fields below are examples. Keep drafts local unless
the user authorizes the specific Azure DevOps changes.

## 1. Pick the type

| | Product Backlog Item (PBI) | Technical Backlog Item (TBI) |
| --- | --- | --- |
| Use for | A change a user or stakeholder can see or benefit from. Includes security fixes to software people use. | No user-visible change: upgrades, tech debt, infrastructure, refactoring, clean-up |
| Summary form | User story: "As a … I want … So that …", naming a real user | Outcome statement: what changes and what is true afterwards |
| Detail field | **Technical Details** (`Custom.TechnicalDetails`) | **Outcome** (`Custom.Outcome`) |
| Completion | **Acceptance Criteria** field | **Acceptance Criteria** field |

- If you can't name a user who benefits without bending the sentence, it's a TBI.
- A **spike** is a time-boxed TBI. Its output is a decision or a document, never a code change.
  Raise the fix as a separate item afterwards.

## 2. Title

- Write it as a verb phrase that describes the result, specific enough to understand on a board.
- Add any prefix the user or Feature asks for, exactly as given, for example `OKTA Upgrade - <Repo> - <Result>`.
- Right: `OKTA Upgrade - ES API - Upgrade Okta.Sdk.Abstractions to 4.0.8`
- Wrong: `Okta SDK` (a topic, not a result). Wrong: `Fix packages` (says neither what nor where).

## 3. What goes in each field

Draft in Markdown. For HTML fields, use Python `markdown` with `tables`,
`fenced_code` and `sane_lists` or an equivalent converter. Format work item
references such as `#123456` as mention links.

`<a href="https://dev.azure.com/<org>/<project>/_workitems/edit/123456" data-vss-mention="version:1.0">#123456</a>`.

### Description: the what and the why. Short, readable by a non-developer.

```
### Summary            user story (PBI) or outcome statement (TBI)
### Why                the problem or value, plus links to evidence (advisory, design, parent ticket)
### Scope              **In scope:** bullets, including the repository link
                       **Out of scope:** bullets, each saying where that work lives instead
### Dependencies and assumptions   each one with a named owner; say what blocks this and what this blocks
```

Keep file paths, steps and code out of the Description. They go in the detail field.

### Acceptance Criteria: how we know it's done (both types)

- Aim for 3–8 items. Each one passes or fails when checked.
- Use **Given / When / Then** for behaviour, and an observable check for technical results
  (a command and its expected output, something visible in the UI, a log line).
- Cover unhappy paths and unchanged behaviour: errors, existing tests, other systems that depend on this.
- Include verification in live ("released to PRD and smoke-tested"), unless a written Definition of Done already requires it.
- Don't restate the Description, and don't list implementation steps.

### Technical Details (PBI) / Outcome (TBI): the how, for the developer

```
### Current state          facts checked on the target branch, with the date: real paths, versions, config keys, who uses what
### Proposed change        table | File | Change |, plus "Keep" rows for anything with a similar name that must not be touched
### How to verify          local commands, test environment or tenant, numbered manual checks
### Release and rollback   environments in order, what to check in each, how to roll back
```

- Give enough detail for someone new to the repo.
- Leave genuine design choices open, and say what to look at before deciding.

## 4. Ready check (before creating or bringing into a sprint)

- [ ] **Self-contained:** a developer who missed every conversation can start.
- [ ] **INVEST:** Independent (or blockers linked as Predecessor), Negotiable, Valuable, Estimable, Small (fits one sprint), Testable.
- [ ] **One deployable change** that can be released and rolled back on its own. Split "fix now" from "rewrite later" and link them.
- [ ] **Facts verified** against the requested baseline or the repository’s default branch, with the date recorded.
- [ ] Every dependency (access, tokens, test users, another team's release) has an owner.
- [ ] Out of scope is stated, and points to where that work lives.
- [ ] Code snippets are one or two lines at most (a version line, a command). Otherwise link the file and describe the change.
- [ ] Links: Parent (Feature), Related (the ticket that led to this one), Predecessor/Successor (real blockers only).
- [ ] Effort is left for the team to estimate in refinement. A suggested size is fine in conversation but not as a commitment.

## 5. Anti-patterns

- Everything in the Description, with an empty Acceptance Criteria field.
- Acceptance criteria such as "works as expected", "is improved" or "code is clean".
- "Investigate and fix" in one ticket.
- Hidden dependencies that only show up mid-sprint (no token, no test user, no access).
- Done means "PR merged", with no release or live check.
- Facts taken from a feature branch, or from memory, without being checked.
- Long pasted code. Paths and a description of the change age better.

## 6. Example

Wrong:

> **Title:** Okta SDK
> **Description:** Upgrade the Okta SDK in ES API because of the Okta email. Make sure it works.
> **Acceptance Criteria:** Okta is upgraded and everything works.

Right:

> **Title:** OKTA Upgrade - ES API - Upgrade Okta.Sdk.Abstractions to 4.0.8
> **Description:**
> - *Summary:* As a user whose Okta account is managed through ES API, I want ES API to use the patched Okta .NET SDK Abstractions library, so that my account is not exposed to CVE-2026-130235, CVE-2026-130179 and CVE-2026-130233.
> - *Why:* the Okta notice, with an advisory table and links.
> - *Scope:* In: pin 4.0.8 in three projects. Out: the `Okta.Sdk` 10.x rewrite (#191901).
> - *Dependencies:* the Lead Developer provides a preview-tenant token. Blocks #191901.
>
> **Acceptance Criteria:**
> - `dotnet list package --include-transitive` shows no `Okta.Sdk.Abstractions` below 4.0.8.
> - `Okta.Sdk` stays at 5.6.2 and no application code changes.
> - Given the API runs against the preview tenant, when the user, group and app checks are run, then the results match those before the change.
> - Released to PRD and smoke-tested.
>
> **Technical Details:** Current state (4.0.3 resolved in Domain, Infrastructure and Web) / Proposed change (one line in three `.csproj` files) / How to verify (commands and a Swagger checklist) / Release and rollback (CI → SIT → UAT → PRD, redeploy the previous release).

## 7. ADO CLI mechanics

- **Placement:** use the requested project, area, iteration and priority. Ask about missing required values.
- **Create:** use a JSON Patch with `az devops invoke --area wit --resource workitems --route-parameters project="<Project>" type="Product Backlog Item" --http-method POST --media-type application/json-patch+json --in-file patch.json --api-version 7.1`.
  - Don't put `$` before the type name; the route adds it.
  - Dry-run first with `--query-parameters validateOnly=true`.
- **Link relation names:**
  - Parent: `System.LinkTypes.Hierarchy-Reverse`
  - Related: `System.LinkTypes.Related`
  - Predecessor (on the blocked item): `System.LinkTypes.Dependency-Reverse`
- **Update:** `az devops invoke` can't PATCH an existing item, because its route needs `type`.
  Use `az boards work-item update --id N --fields "Custom.Outcome=<html>" ...`.
- **Large HTML values on Windows:** call the CLI's own Python
  (`C:\Program Files\Microsoft SDKs\Azure\CLI2\python.exe -IBm azure.cli ...`) from a Python
  `subprocess` argument list. Read stdout as bytes and decode with `errors="replace"`. Split into
  several calls if the command line goes over about 30,000 characters.
- **Comments:** `--area wit --resource comments --route-parameters project=<Project> workItemId=N --http-method POST --api-version 7.1-preview`, with `{"text": "<html>"}`.
- **Warnings:** a `WARNING ... az login --claims-challenge` message can appear even when the call
  succeeds. Remove those lines before parsing JSON.
- **Permission:** never create, update, comment on or change the state of a ticket without the user's go-ahead.
