#!/usr/bin/env node
const fs = require('fs');
const os = require('os');
const path = require('path');
const YAML = require('yaml');
const { showLogo } = require('../lib/logo');
const { generate, loadData } = require('../lib/generator');
const { detectProjectType, updateNavbar } = require('../lib/quarto');

const SAMPLE_DATA = `meta:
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
    why: "It's a fork-to-use repo: you copy it, fill in your work history, and it runs inside Claude Code."
    stats:
      stars: "18.8k"
      language: TypeScript
      forks: "5.4k"
    context:
      sowhat: "If you or anyone you know is job hunting, fork this and let Claude do the grunt work."
      highlights:
        - title: "Claude Code workflow"
          desc: "Prompts live in .claude/ so the agent knows your resume and target roles."
        - title: "Auto-tailored letters"
          desc: "Matches your experience to job descriptions and drafts a human-sounding letter."
        - title: "Tracking built-in"
          desc: "Writes applications into a CSV so you can follow up without losing leads."
    growth:
      highlights:
        - title: "Rapid community growth"
          desc: "Over 5,000 forks in the first few months."
        - title: "Practical AI use case"
          desc: "Solves a real, painful task instead of demoing a model."
      reads:
        - label: README
          url: https://github.com/MadsLorentzen/ai-job-search
          domain: github.com
        - label: Discussion
          url: https://x.com
          domain: x.com
      chart_svg: |
        <svg viewBox="0 0 400 160" style="display:block;width:100%;height:auto;border-radius:8px;background:#fff;">
          <polyline points="0,120 60,100 120,110 180,70 240,60 300,30 360,20 400,10" fill="none" stroke="#1f3a5f" stroke-width="3"/>
          <circle cx="60" cy="100" r="4" fill="#1f3a5f"/><circle cx="180" cy="70" r="4" fill="#1f3a5f"/>
          <circle cx="300" cy="30" r="4" fill="#1f3a5f"/><circle cx="400" cy="10" r="4" fill="#1f3a5f"/>
          <text x="200" y="150" text-anchor="middle" font-size="11" fill="#6b7079">Star growth over the last 7 days</text>
        </svg>

sponsor:
  rank: "SP"
  owner: Zapier
  repo: MCP
  url: https://zapier.com/mcp
  category: Sponsor
  headline: "Zapier just shipped an"
  headline_em: "MCP server"
  why: "It turns Zapier into a tool that Claude Code can call directly — no custom API glue required."
  stats:
    apps: "8k+"
    model: MCP
    hosting: Cloud
  cta: "Try Zapier MCP"
`;

function args() {
  const argv = process.argv.slice(2);
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') flags.help = true;
    else if (a === '--init' || a === '-i') flags.init = true;
    else if (a === '--no-navbar') flags.noNavbar = true;
    else if (a === '--data') flags.data = argv[++i];
    else if (a === '--output') flags.output = argv[++i];
    else if (a === '--install-skill') {
      flags.installSkill = true;
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        flags.skillsDir = argv[++i];
      }
    }
    else if (a.startsWith('--')) flags[a.replace(/^--/, '')] = true;
    else positional.push(a);
  }
  return { flags, positional };
}

function printHelp() {
  console.log(`
Usage: npx hot-github-repo-skill [options]

Generate a scroll-snap "Hot GitHub Repos" slide deck for any project.
When a _quarto.yml is detected, the navbar is updated automatically.

Options:
  --init, -i              Create a sample hot-repos.yml data file
  --data <file>           Use a custom data file (default: ./hot-repos.yml)
  --output <file>         Output HTML path (default: ./hot-github-repos.html)
  --no-navbar             Do not update _quarto.yml navbar
  --install-skill [dir]   Install the AI skill into your harness (default: ~/.config/opencode/skills/)
  --help, -h              Show this help

Examples:
  npx hot-github-repo-skill --init
  npx hot-github-repo-skill
  npx hot-github-repo-skill --data repos.yml --output goodies/repos.html
  npx hot-github-repo-skill --install-skill
`);
}

function installSkill(targetDir) {
  const skillName = 'hot-github-repo-skill';
  const destDir = targetDir
    ? path.resolve(targetDir, skillName)
    : path.resolve(os.homedir(), '.config/opencode/skills', skillName);
  const src = path.join(__dirname, '..', 'SKILL.md');
  if (!fs.existsSync(src)) {
    console.error('SKILL.md not found in package.');
    process.exit(1);
  }
  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(src, path.join(destDir, 'SKILL.md'));
  console.log(`Installed AI skill to: ${destDir}`);
  console.log('OpenCode / compatible harnesses will now load this skill automatically.');
}

async function main() {
  const { flags } = args();

  if (flags.help) {
    printHelp();
    process.exit(0);
  }

  if (flags.installSkill) {
    installSkill(flags.skillsDir);
    process.exit(0);
  }

  await showLogo();

  const cwd = process.cwd();
  const dataFile = path.resolve(cwd, flags.data || 'hot-repos.yml');
  const outputFile = path.resolve(cwd, flags.output || 'hot-github-repos.html');

  if (flags.init) {
    if (fs.existsSync(dataFile)) {
      console.log(`Data file already exists: ${dataFile}`);
      process.exit(0);
    }
    fs.writeFileSync(dataFile, SAMPLE_DATA, 'utf-8');
    console.log(`Created sample data file: ${dataFile}`);
    console.log('Edit it, then run: npx hot-github-repo-skill');
    process.exit(0);
  }

  if (!fs.existsSync(dataFile)) {
    console.log(`No data file found at ${dataFile}`);
    console.log('Run `npx hot-github-repo-skill --init` to create a sample.');
    process.exit(1);
  }

  const data = loadData(dataFile);
  const html = generate(data);
  fs.writeFileSync(outputFile, html, 'utf-8');
  console.log(`Generated: ${outputFile}`);

  const projectType = detectProjectType(cwd);
  if (projectType) {
    console.log(`Detected Quarto project type: ${projectType}`);
    if (!flags.noNavbar) {
      const linkHref = path.relative(cwd, outputFile);
      const result = updateNavbar(cwd, linkHref, 'Hot GitHub Repos');
      if (result.updated) {
        console.log(`Updated _quarto.yml navbar with link to ${linkHref}`);
        console.log(`Backup saved to: ${result.backup}`);
      } else {
        console.log(`Navbar not updated: ${result.reason}`);
      }
    }
  } else {
    console.log('No _quarto.yml found. Add the output HTML to your site navigation manually.');
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
