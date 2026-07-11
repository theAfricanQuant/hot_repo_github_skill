# hot-github-repo-skill

Generate a scroll-snap **Hot GitHub Repos** slide deck for your Quarto website, blog, book, or any other project.

No install required — run it with `npx`.

## Quick start

In your project directory:

```bash
npx hot-github-repo-skill --init
```

That creates a `hot-repos.yml` data file. Edit it with your repos, then run:

```bash
npx hot-github-repo-skill
```

The skill will:

1. Blink its logo in the terminal.
2. Generate `hot-github-repos.html`.
3. If it detects `_quarto.yml`, add the page to the navbar automatically.

## Compatibility

Works with any Quarto project type (`website`, `blog`, `book`, `manuscript`, `dashboard`, `default`) and with non-Quarto projects. If no `_quarto.yml` is found, it just writes the HTML file and tells you where it is.

## Data file

`hot-repos.yml` controls everything:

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
    headline: "Right now, one job application can eat a whole Sunday — this turns Claude into your"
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

## CLI options

```bash
npx hot-github-repo-skill --init            # create sample hot-repos.yml
npx hot-github-repo-skill                   # generate hot-github-repos.html
npx hot-github-repo-skill --data repos.yml  # use a custom data file
npx hot-github-repo-skill --output goodies/repos.html
npx hot-github-repo-skill --no-navbar       # skip updating _quarto.yml
```

## How it works

The skill ships with the original slide-deck CSS and JavaScript as static assets and renders them around your data. The output is a single self-contained HTML file that Quarto copies unchanged into `_site/`.

## Use from an AI harness

You have two choices:

1. **Direct npx command** — any AI agent can run:
   ```bash
   npx hot-github-repo-skill --init
   npx hot-github-repo-skill
   ```

2. **Install as an AI skill** — so OpenCode / Claude / Kilocode auto-load it from triggers:
   ```bash
   npx hot-github-repo-skill --install-skill
   ```
   This copies `SKILL.md` to `~/.config/opencode/skills/hot-github-repo-skill/`.

See `SKILL.md` for trigger phrases and full workflow.

## License

MIT
