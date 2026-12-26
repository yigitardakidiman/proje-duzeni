# proje-duzeni

**English** · [Türkçe](README.tr.md)

An agent skill that sets up an organized working structure for a project. It is written in the [Agent Skills](https://agentskills.io) format, so
**Claude Code, Codex, Antigravity and Gemini CLI** all use the same file.

- **Knowledge base (`docs/`)**: getting started, architecture, roadmap, per-component status notes, guides
- **Decision records**: ADR template (Context → Options → Decision → Consequences) and numbered user decisions
- **GitHub templates**: task and bug issue templates, PR template
- **Issues from a plan**: labels, milestones, issues linked by their dependencies, and a pinned main plan issue, all
  generated from `plan.json`
- **Agent rules (`AGENTS.md`)**: "notes first, then code", "code changes → status note", "structural decision → ADR",
  "one issue = one branch = one PR", "one step = one commit". `CLAUDE.md` and `GEMINI.md` only point to it with an `@AGENTS.md` line,
  so the rules live in one place.

> ℹ️ The skill itself, its templates and script flags are in Turkish.

## Installation

Requirements: Node.js 18+ and [GitHub CLI](https://cli.github.com/) (with `gh auth login` done).

1. Clone the kit once:

```powershell
git clone https://github.com/yigitardakidiman/proje-duzeni "$env:USERPROFILE\.claude\skills\proje-duzeni"
```

macOS / Linux: `git clone https://github.com/yigitardakidiman/proje-duzeni ~/.claude/skills/proje-duzeni`

2. Register it with the other agents on the machine:

```powershell
node "$env:USERPROFILE\.claude\skills\proje-duzeni\betikler\kur.mjs"
```

The script checks which agents are installed and puts the kit into each one's skills folder:

| Agent | Folder | Method |
|---|---|---|
| Claude Code | `~/.claude/skills/` | the kit itself |
| Codex | `~/.codex/skills/`, `~/.agents/skills/` | link (junction/symlink) |
| Antigravity | `~/.gemini/config/skills/`, `~/.gemini/antigravity-cli/skills/` | copy (it doesn't follow links) |
| Gemini CLI | `~/.gemini/skills/` | copy |

Links update on their own with `git pull`. **For copies, run `kur.mjs` again after `git pull`.**
Restart the agents; Codex and Antigravity pick up the new skill in a new session.

Other options: `--kuru` (dry run, only show), `--kopya` (copy everywhere), `--kaldir` (remove what it installed).

### Installing inside a project

So teammates can use it too, or for an agent that doesn't see global skills (some versions of Antigravity IDE
only scan project skills; tools like Cursor that read `.agents/skills`):

```powershell
node "$env:USERPROFILE\.claude\skills\proje-duzeni\betikler\kur.mjs" --proje .
```

The kit is copied into the project's `.agents/skills/` and `.claude/skills/` folders; if you commit them, the team can use it as well.

## Usage

In any project, tell the agent the skill's name or ask in plain language (`/proje-duzeni` in Claude Code):

- "projeye düzen kur" (set up the project structure) → `docs/`, `.github/` templates and `AGENTS.md` rules, filled in by reading the repo
- "plandan issue çıkar" (create issues from the plan) → converts the plan to `docs/plan/plan.json`, does a dry run and shows it first, opens issues once you approve
- "bunu ADR olarak yaz" (write this up as an ADR) → new decision record

You can also run the script by hand:

```powershell
node betikler/issue-olustur.mjs docs/plan/plan.json --kuru
```

```powershell
node betikler/issue-olustur.mjs docs/plan/plan.json --repo sahip/ad
```

`--kuru` doesn't open anything; it writes the issue bodies under `plan.onizleme/`. A real run saves the issue numbers to
`plan.sonuc.json`; running it again doesn't open new issues, it only updates the bodies. Plan format:
[`betikler/ornek-plan.json`](betikler/ornek-plan.json).

## Issue format

Plans are split into the smallest pieces that can be verified on their own: 1–4 steps per issue, one commit per step.
PRs are merged without squashing so the step commits stay on `main`.

Each issue has: owner · checkpoint · priority, **Why** (linked to the source note), **To do**, a one-sentence
**Acceptance criterion**, **Out of scope**, **Blocked by**, **Blocking**, **Work** (branch name, `Closes #no`).
