const fs = require('fs');
const path = require('path');
const YAML = require('yaml');

function detectProjectType(cwd = process.cwd()) {
  const file = path.join(cwd, '_quarto.yml');
  if (!fs.existsSync(file)) return null;
  const doc = YAML.parse(fs.readFileSync(file, 'utf-8'));
  return doc?.project?.type || 'default';
}

function readQuarto(cwd = process.cwd()) {
  const file = path.join(cwd, '_quarto.yml');
  if (!fs.existsSync(file)) return null;
  return YAML.parse(fs.readFileSync(file, 'utf-8'));
}

function updateNavbar(cwd = process.cwd(), href = 'hot-github-repos.html', text = 'Hot GitHub Repos') {
  const file = path.join(cwd, '_quarto.yml');
  if (!fs.existsSync(file)) {
    return { updated: false, reason: 'no _quarto.yml found' };
  }

  const original = fs.readFileSync(file, 'utf-8');
  const doc = YAML.parse(original);

  if (!doc.website) doc.website = {};
  if (!doc.website.navbar) doc.website.navbar = {};
  if (!doc.website.navbar.left) doc.website.navbar.left = [];

  const left = doc.website.navbar.left;
  const exists = left.some(item => {
    if (typeof item === 'string') return item === href;
    return item.href === href;
  });

  if (exists) {
    return { updated: false, reason: 'link already in navbar' };
  }

  left.push({ href, text });

  const backup = file + '.backup-' + Date.now();
  fs.writeFileSync(backup, original, 'utf-8');
  fs.writeFileSync(file, YAML.stringify(doc, { indent: 2, lineWidth: 0 }), 'utf-8');

  return { updated: true, backup };
}

module.exports = { detectProjectType, readQuarto, updateNavbar };
