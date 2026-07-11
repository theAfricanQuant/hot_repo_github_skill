const fs = require('fs');
const path = require('path');
const YAML = require('yaml');

const ASSETS = path.join(__dirname, 'assets');

function readAsset(name) {
  return fs.readFileSync(path.join(ASSETS, name), 'utf-8');
}

const STYLE_CSS = readAsset('style.css');
const OGERR_JS = readAsset('ogerr.js');
const YOUTUBE_JS = readAsset('youtube.js');
const KEYBOARD_JS = readAsset('keyboard.js');
const PREFETCH_JS = readAsset('prefetch.js');
const TOPBAR_JS = readAsset('topbar.js');

function slugRank(rank) {
  return 'r-' + String(rank).toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHero(meta) {
  return `<section class="panel panel-hero" id="hero" data-repo="hero">
  <div class="hero-block">
    <div class="hero-eyebrow">${esc(meta.eyebrow || 'GITHUB HOT REPOS')}</div>
    <h1 class="hero-title">${esc(meta.title || 'Hot GitHub repos')}<br><span class="em">${esc(meta.title_em || 'of the week')}.</span></h1>
    <p class="hero-sub">${esc(meta.byline ? 'Report by ' + meta.byline : 'A weekly report')}</p>
    <p class="hero-hint">Scroll for the report ↓</p>
  </div>
</section>`;
}

function renderRepoSummary(repo, repoId) {
  const url = repo.url || `https://github.com/${repo.owner}/${repo.repo}`;
  const stats = repo.stats || {};
  const statKeys = Object.keys(stats);
  const statCells = statKeys.map(k => `<div><div class="stat-label">${esc(k)}</div><div class="stat-val">${esc(stats[k])}</div></div>`).join('\n          ');
  return `<section class="panel panel-summary" id="${repoId}-summary" data-repo="${repoId}" data-type="summary">
  <div class="panel-body">
    <div class="summary-left">
      <div class="eyebrow">${esc(repo.category || 'Open source')}</div>
      <h1 class="title">${esc(repo.headline || '')}${repo.headline_em ? ` <span class="em">${esc(repo.headline_em)}</span>.` : '.'}</h1>
      <div class="why-label">Why it's trending</div>
      <p class="why">${repo.why || ''}</p>
      <a class="cta" href="${esc(url)}" target="_blank" rel="noopener">View on GitHub →</a>
    </div>
    <div class="summary-right">
      <div class="card stats-card">
        <div class="stats-row">
          ${statCells}
        </div>
      </div>
      <div class="gh-shot-frame">
        <a href="${esc(url)}" target="_blank" rel="noopener">
          <img class="gh-shot" src="https://opengraph.githubassets.com/1/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.repo)}" data-owner="${esc(repo.owner)}" data-repo="${esc(repo.repo)}" alt="${esc(repo.repo)}" loading="eager" decoding="async" onerror="ogErr(this)">
        </a>
      </div>
    </div>
  </div>
</section>`;
}

function renderRepoContext(repo, repoId) {
  if (!repo.context) return '';
  const hl = (repo.context.highlights || []).map(h =>
    `<li><div class="h-name">${esc(h.title)}</div><div class="h-desc">${h.desc || ''}</div></li>`
  ).join('\n          ');
  return `<section class="panel panel-context" id="${repoId}-context" data-repo="${repoId}" data-type="context">
  <div class="panel-body panel-body-centered">
    <div class="context-stack">
      <div class="sowhat-top">
        <span class="sowhat-label">So what?</span>
        <p class="sowhat-text">${esc(repo.context.sowhat || '')}</p>
      </div>
      <div class="context-card">
        <span class="ctx-label">Key highlights</span>
        <ul class="highlights">
          ${hl}
        </ul>
      </div>
    </div>
  </div>
</section>`;
}

function renderRepoGrowth(repo, repoId) {
  if (!repo.growth) return '';
  const hl = (repo.growth.highlights || []).map(h =>
    `<li><div class="h-name">${esc(h.title)}</div><div class="h-desc">${h.desc || ''}</div></li>`
  ).join('\n          ');
  const reads = (repo.growth.reads || []).map(r =>
    `<a class="read-item" href="${esc(r.url)}" target="_blank" rel="noopener"><span class="rd">${esc(r.label)}</span><span class="dm">${esc(r.domain || new URL(r.url).hostname.replace(/^www\./, ''))}</span></a>`
  ).join('\n        ');
  const chart = repo.growth.chart_svg || '';
  return `<section class="panel panel-growth" id="${repoId}-growth" data-repo="${repoId}" data-type="growth">
  <div class="panel-body panel-body-centered">
    <div class="context-wrap">
      <div class="growth-grid">
        <div class="context-card">
          <span class="ctx-label">Why it's accelerating</span>
          <ul class="highlights">
            ${hl}
          </ul>
        </div>
        <div class="radar-frame">${chart}</div>
      </div>
      ${reads ? `<div class="reads-mini">\n        <span class="lbl">Further reading</span>\n        ${reads}\n      </div>` : ''}
    </div>
  </div>
</section>`;
}

function renderSponsor(sponsor) {
  if (!sponsor) return '';
  const url = sponsor.url || `https://github.com/${sponsor.owner}/${sponsor.repo}`;
  const stats = sponsor.stats || {};
  const statCells = Object.keys(stats).map(k => `<div><div class="stat-label">${esc(k)}</div><div class="stat-val">${esc(stats[k])}</div></div>`).join('\n          ');
  return `<section class="panel panel-sponsor" id="sponsor" data-repo="sponsor" data-type="summary">
  <div class="panel-body">
    <div class="summary-left">
      <div class="eyebrow">${esc(sponsor.category || 'Sponsor')}</div>
      <h1 class="title">${esc(sponsor.headline || '')}${sponsor.headline_em ? ` <span class="em">${esc(sponsor.headline_em)}</span>` : ''}.</h1>
      <div class="why-label">Why it matters</div>
      <p class="why">${sponsor.why || ''}</p>
      <a class="cta" href="${esc(url)}" target="_blank" rel="noopener">${esc(sponsor.cta || 'Learn more')} →</a>
    </div>
    <div class="summary-right">
      <div class="card stats-card">
        <div class="stats-row">
          ${statCells}
        </div>
      </div>
      <div class="gh-shot-frame">
        <a href="${esc(url)}" target="_blank" rel="noopener">
          <img class="gh-shot" src="https://opengraph.githubassets.com/1/${encodeURIComponent(sponsor.owner)}/${encodeURIComponent(sponsor.repo)}" data-owner="${esc(sponsor.owner)}" data-repo="${esc(sponsor.repo)}" alt="${esc(sponsor.repo)}" loading="lazy" decoding="async" onerror="ogErr(this)">
        </a>
      </div>
    </div>
  </div>
</section>`;
}

function renderOutro(meta) {
  return `<section class="panel panel-outro" id="outro" data-repo="outro">
  <div class="outro-block">
    ${meta.outro_eyebrow ? `<div class="hero-eyebrow">${esc(meta.outro_eyebrow)}</div>` : ''}
    <h2 class="outro-title">${esc(meta.outro_title || 'That\'s the demo.')}<br><span class="em">${esc(meta.outro_title_em || 'Build the real one?')}</span></h2>
    <p class="hero-sub">${esc(meta.outro_subtitle || 'Swap the static HTML for a generator that pulls live GitHub data.')}</p>
    <a class="cta cta-big" href="index.html">Back to the site →</a>
  </div>
</section>`;
}

function buildGroups(repos, sponsor) {
  const groups = {};
  for (const repo of repos) {
    const id = slugRank(repo.rank);
    const url = repo.url || `https://github.com/${repo.owner}/${repo.repo}`;
    const dots = [['Summary', `${id}-summary`]];
    if (repo.context) dots.push(['Context', `${id}-context`]);
    if (repo.growth) dots.push(['Growth', `${id}-growth`]);
    groups[id] = { rank: repo.rank, owner: repo.owner, repo: repo.repo, url, dots };
  }
  if (sponsor) {
    groups.sponsor = {
      rank: sponsor.rank || 'SP',
      owner: sponsor.owner,
      repo: sponsor.repo,
      url: sponsor.url || `https://github.com/${sponsor.owner}/${sponsor.repo}`,
      dots: [['Sponsor', 'sponsor']]
    };
  }
  return groups;
}

function renderTopbar(groups) {
  const items = Object.values(groups).map(g => {
    const firstId = g.dots[0][1];
    return `<a class="rank-item" href="#${firstId}">${esc(g.rank)}</a>`;
  }).join('\n        ');
  return `<header class="topbar" id="topbar" aria-hidden="true">
  <div class="tb-left">
    <span class="rank-nav">
      <span class="tb-rank rank-trigger" tabindex="0"></span>
      <span class="rank-dropdown" role="menu">
        ${items}
      </span>
    </span>
    <a class="tb-name" target="_blank" rel="noopener"></a>
  </div>
  <nav class="tb-dots"></nav>
</header>`;
}

function generate(data) {
  const meta = data.meta || {};
  const repos = data.repos || [];
  const sponsor = data.sponsor || null;

  const groups = buildGroups(repos, sponsor);

  const panels = [
    renderHero(meta),
    ...repos.flatMap(repo => {
      const id = slugRank(repo.rank);
      return [
        renderRepoSummary(repo, id),
        renderRepoContext(repo, id),
        renderRepoGrowth(repo, id)
      ].filter(Boolean);
    }),
    renderSponsor(sponsor),
    renderOutro(meta)
  ].join('\n\n');

  const topbar = renderTopbar(groups);
  const groupsJs = `window.__GROUPS__ = ${JSON.stringify(groups, null, 2)};`;
  const topbarScript = TOPBAR_JS.replace('/*INJECT_GROUPS*/', groupsJs);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(meta.title || 'Hot GitHub Repos')}</title>
<link rel="preconnect" href="https://opengraph.githubassets.com" crossorigin>
<link rel="preconnect" href="https://github.com">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Rye&family=Special+Elite&display=swap">
<script>${OGERR_JS}</script>
<style>${STYLE_CSS}</style>
</head>
<body>
${topbar}

${panels}

<script>${YOUTUBE_JS}</script>
<script>${KEYBOARD_JS}</script>
<script>${PREFETCH_JS}</script>
<script>
${topbarScript}
</script>
</body>
</html>`;
}

function loadData(filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  return YAML.parse(raw);
}

module.exports = { generate, loadData, slugRank };
