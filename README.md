# agent-skills

My own agent skills, plus a manifest that points at skills from other repos.
One command installs, updates and removes all of them for Claude Code and Codex.

Other people's skills are **not copied** here. The manifest names their repo, and
the [`skills` CLI](https://github.com/vercel-labs/skills) installs and updates
them straight from that repo.

## Use it

```bash
npx --allow-git=root github:ralibardi/agent-skills
```

npm 12 refuses to fetch packages from git by default (`EALLOWGIT`).
`--allow-git=root` lifts that for this one command only; this package has no
dependencies, so nothing else is fetched from git.

Options:

| Option | What it does |
|---|---|
| `--dry-run` | Print the `skills` commands without running them |
| `--no-update` | Install and remove only; skip updating installed skills |
| `--manifest <path>` | Use another manifest (handy while editing) |

From a local checkout: `npm run sync` or `npm run sync:dry`.

To see where the installed skills have drifted from the manifest without
changing anything, run the audit (see [Auditing](#auditing)).

My skills on their own also install with the plain CLI:

```bash
npx skills add ralibardi/agent-skills -g
```

## What's here

```text
skills/                  my skills, one folder per skill (SKILL.md + files)
skills.manifest.json     which skills to install, and from which repos
bin/sync.mjs             the sync command above
bin/audit.mjs            the audit command (npm run audit)
lib/plan.mjs             decides what to install, update and remove
lib/audit.mjs            compares the lock file with the manifest
lib/files.mjs            where the lock file and sync state live
test/                    tests for lib/ (npm test)
```

## The manifest

```json
{
  "agents": ["claude-code", "codex"],
  "sources": [
    { "repo": "ralibardi/agent-skills", "skills": "*" },
    { "repo": "mattpocock/skills", "skills": ["grill-me", "tdd"] }
  ]
}
```

- `agents`: the `skills` CLI agent names to install into
  ([list](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)).
- `repo`: anything `npx skills add` accepts; `owner/repo` for GitHub.
- `path` (instead of `repo`): a folder on this machine, absolute or starting
  with `~/`. Apple's Xcode skills come from the folder Xcode keeps them in, so
  they are never copied into this public repo. `skills update` skips folder
  sources, so every sync re-adds them, and a missing folder (for example on a
  machine without Xcode) is skipped with a warning.
- `skills`: `"*"` for every skill in the repo, or a list of skill names. To see
  what a repo offers, run `npx skills add <repo> --list`.
- A skill name can only appear once across all sources, because the CLI's lock
  file is keyed by name.

To add a vendor, add a source. To drop a skill, delete it from its list.

## How a sync works

1. **Remove** skills this tool installed before that are no longer in the
   manifest (see [Removal policy](#removal-policy)).
2. **Install** listed skills that are missing, or that are currently installed
   from a different repo. Sources marked `"*"` are re-added every time, which
   also picks up new skills from that repo.
3. **Update** listed skills that are already installed from the right repo.

The CLI records each installed skill's source repo in
`~/.agents/.skill-lock.json`, which is how updates come from the original
vendor. This tool also saves the names it manages in
`~/.agents/.agent-skills-state.json`, so it never touches skills you installed
by hand.

## Removal policy

A sync only removes skills that this tool installed or adopted on an earlier
run and that the manifest no longer lists, either by name or through a `"*"`
source. It keeps:

- skills you installed by hand, even from a repo in the manifest;
- skills that have since been reinstalled from a different repo;
- skills from a listed repo that were never listed.

Removal takes the skill out of every agent, not only the ones in `agents`.

## Auditing

`npx skills add` run by hand installs a skill the sync knows nothing about, so
it is never updated or removed. The audit finds that drift and changes nothing:

```bash
npm run audit -- --project <repo-path>
```

Or without a checkout:

```bash
npx --allow-git=root -p github:ralibardi/agent-skills agent-skills-audit --project <repo-path>
```

It reports, in this order: skills installed from sources the manifest does not
name; skills installed from a listed source but not on its list; listed skills
that are not installed; skills installed from a different source than the
manifest wants; stale sync state; and, for each `--project` folder, skills in
that repo's `.claude/skills` or `.agents/skills` that shadow a global install.

| Option | What it does |
|---|---|
| `--project <path>` | Also check that repo for project-level copies (repeatable) |
| `--propose` | Print a manifest that adopts every unlisted source, naming its installed skills |
| `--json` | Machine-readable report |
| `--manifest <path>` | Audit against another manifest |

Exit code 0 means in sync, 1 means drift, 2 means the audit could not run.
The `skills-manifest-audit` skill in `skills/` walks an agent through running
it and reading the report.

The audit is intended for explicit requests. Codex reads its invocation policy
from `skills/skills-manifest-audit/agents/openai.yaml`. To enforce manual invocation
in Claude Code, set `"skills-manifest-audit": "user-invocable-only"` under
[`skillOverrides`](https://code.claude.com/docs/en/skills#control-who-invokes-a-skill)
in Claude Code settings. This keeps host-specific keys out of shared frontmatter.

## Checking skills

Run `npm test` for the repository checks and
`python3 -m unittest discover -s skills/contribution-miner/tests` for the Git helper.
For a full YAML and [Agent Skills](https://agentskills.io/specification) check,
install [skills-ref](https://github.com/agentskills/agentskills/tree/main/skills-ref)
in a separate environment and run this from the repository root.

```sh
for skill in skills/*/; do
  skills-ref validate "$skill" || exit 1
done
```

## Adding one of my own skills

1. Create `skills/<name>/SKILL.md` with `name` and `description` frontmatter
   (`npx skills init skills/<name>` scaffolds one).
2. Commit and push. The next sync installs it, since this repo is listed as `"*"`.
