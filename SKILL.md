# Hot GitHub Repos Skill

An AI-harness skill for generating a scroll-snap **Hot GitHub Repos** slide deck inside a Quarto project.

## Triggers

Load or invoke this skill when the user says anything like:

- "generate hot github repos"
- "make a hot repos report"
- "hot github repos skill"
- "create the weekly github report"
- "update my hot repos page"
- "add a hot repos slide deck"

## What it does

This skill uses the `hot-github-repo-skill` npm package to generate a single self-contained HTML slide deck (`hot-github-repos.html`) from a `hot-repos.yml` data file. It works with any Quarto project type (`website`, `blog`, `book`, `manuscript`, `dashboard`) and with non-Quarto projects.

## Installation for the AI harness

### Option A: Use npx directly (no install)

The skill can run the published package via npx:

```bash
npx hot-github-repo-skill --init
npx hot-github-repo-skill
```

If the package is not yet published on npm, run it from GitHub:

```bash
npx github:theAfricanQuant/hot_github_repo_skill --init
npx github:theAfricanQuant/hot_github_repo_skill
```

### Option B: Install as an AI-harness skill (no clone)

Run the self-installer. It copies `SKILL.md` into `~/.config/opencode/skills/hot-github-repo-skill/`:

```bash
npx hot-github-repo-skill --install-skill
```

OpenCode / compatible harnesses will load the skill automatically when a trigger phrase is detected.

### Option C: Install by cloning

```bash
git clone git@github.com:theAfricanQuant/hot_github_repo_skill.git \
  ~/.config/opencode/skills/hot-github-repo-skill
```

## Workflow

When this skill is invoked, follow these steps:

1. **Check the working directory.** Look for `_quarto.yml` to confirm it is a Quarto project. If not, warn the user but continue.

2. **Ensure data exists.** Check for `hot-repos.yml` in the project root.
   - If it does not exist, run:
     ```bash
     npx hot-github-repo-skill --init
     ```
   - Tell the user to edit `hot-repos.yml` with their repos, sponsor, and metadata.

3. **Generate the page.** Run:
   ```bash
   npx hot-github-repo-skill
   ```
   This creates `hot-github-repos.html` and, if `_quarto.yml` exists, adds it to the navbar.

4. **Verify.** Use `quarto render` or preview to confirm the page is linked and renders.

5. **Report.** Show the user the output path and any navbar changes.

## Data file schema

`hot-repos.yml` controls the generated deck:

```yaml
meta:
  title: "Hot GitHub repos"
  title_em: "of the week"
  eyebrow: "GITHUB HOT REPOS · DEMO"
  byline: "The Next New Thing"
  outro_eyebrow: "That's a wrap"
  outro_title: "Now go build the skill"
  outro_title_em: "for real"
  outro_subtitle: "Swap the static HTML for a generator that pulls live GitHub data."

repos:
  - rank: "01"
    owner: MadsLorentzen
    repo: ai-job-search
    category: "AI agents · Job search"
    headline: "Right now, one job application can eat a whole Sunday..."
    headline_em: "personal job-application assistant"
    why: "It's a fork-to-use repo..."
    stats:
      stars: "18.8k"
      language: TypeScript
      forks: "5.4k"
    context:
      sowhat: "If you or anyone you know is job hunting..."
      highlights:
        - title: "Claude Code workflow"
          desc: "Prompts live in .claude/..."
    growth:
      highlights:
        - title: "Rapid community growth"
          desc: "Over 5,000 forks..."
      reads:
        - label: README
          url: https://github.com/MadsLorentzen/ai-job-search
          domain: github.com
      chart_svg: |
        <svg>...</svg>

sponsor:
  rank: "SP"
  owner: Zapier
  repo: MCP
  url: https://zapier.com/mcp
  category: Sponsor
  headline: "Zapier just shipped an"
  headline_em: "MCP server"
  why: "It turns Zapier into a tool that Claude Code can call directly..."
  stats:
    apps: "8k+"
    model: MCP
    hosting: Cloud
  cta: "Try Zapier MCP"
```

## CLI options the harness can use

```bash
npx hot-github-repo-skill --init            # create sample hot-repos.yml
npx hot-github-repo-skill                   # generate hot-github-repos.html
npx hot-github-repo-skill --data repos.yml  # custom data file
npx hot-github-repo-skill --output goodies/repos.html
npx hot-github-repo-skill --no-navbar       # skip updating _quarto.yml
```

## Notes for the AI

- Do not edit `hot-github-repos.html` by hand; regenerate it from `hot-repos.yml`.
- The generated HTML is a static asset. Quarto copies it unchanged into `_site/`.
- If the user has not published the npm package yet, use the `npx github:theAfricanQuant/hot_github_repo_skill` form instead.
