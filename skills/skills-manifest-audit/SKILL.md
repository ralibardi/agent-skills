---
name: skills-manifest-audit
description: >-
  Compare installed skills with the ralibardi/agent-skills manifest. Use on
  explicit request to investigate installation drift, unexpected sources,
  stale records or project copies that shadow global installs.
---

# Skills Manifest Audit

## Goal

Run only when the user requests an audit. Report which entries differ from the manifest and suggest a fix for each difference. Keep the audit read-only.

## Run the audit

From the root of a `ralibardi/agent-skills` checkout, pass the absolute path of the project being checked.

```bash
npm run audit -- --project <repo-path>
```

Without a checkout, use the published audit command.

```bash
npx --allow-git=root -p github:ralibardi/agent-skills agent-skills-audit --project <repo-path>
```

Pass `--project` once per repository the user is working in (the current directory at least). It makes the audit look inside that repo's `.claude/skills` and `.agents/skills` for copies of globally installed skills.

The audit exits with 0 when in sync, 1 when it finds drift and 2 when it cannot run. For exit 2, check the lock file, manifest and project paths.

## Read the report

The report has up to six sections. Explain each one that appears in the user's own terms:

| Section | Meaning | Usual fix |
|---|---|---|
| Not in the manifest | The personal sync does not manage these sources. The skills CLI may still track their updates. | Add the source to the manifest, or `skills remove` the skills. |
| Installed from a listed source but not named there | The source is in the manifest with an explicit list, and these names are not on it. | Add the names to the list, or remove the skills. |
| Listed but not installed | The manifest wants them; the sync has not run since, or failed. | Run the sync. |
| Installed from a different source | Same skill name, another repo. The sync will reinstall from the listed source. | Run the sync, or change the manifest if the other source is the one wanted. |
| Tracked by sync state but no longer installed | Bookkeeping only. | None; the next sync forgets them. |
| Project skills that shadow a global install | A project copy may override the global installation. Check which path the host loads. | Compare both copies before recommending removal. |

## Propose manifest changes

When asked to adopt unlisted skills, generate a proposal and offer it as a diff of `skills.manifest.json`. From a checkout, run the following command.

```bash
npm run audit -- --propose
```

Without a checkout, request the same proposal with the published command.

```bash
npx --allow-git=root -p github:ralibardi/agent-skills agent-skills-audit --propose
```

The proposal appends one source per unlisted repo or folder with the skill names spelled out. Do not switch an adopted source to `"*"` without asking: a wildcard also pulls in every skill that source publishes later.

Before handing over a proposal, check it with the user for sources that should instead be removed. Many hand-installed skills are experiments; the manifest should list the ones they want to keep.

## Guardrails

- Never run `skills remove`, edit the manifest or run the sync as part of the audit. Show the commands and let the user run them, or run them only when they explicitly ask.
- A skill name can appear under only one source. If the proposal would collide with an existing entry, the manifest validation in the sync will say so; fix the collision by choosing one source.
- Folder sources (such as Xcode's skills) are machine specific. Report them as such and do not propose removing them because another machine lacks the folder.
