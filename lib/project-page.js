// One page per project, so a single case study can be shared as a link.
const seo = require('./seo');

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// public/js/site.js builds the same slug for its links.
const slug = (title) => String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const find = (content, wanted) => content.projects.find((p) => slug(p.title) === wanted);

function render(content, project) {
  const owner = content.profile.name;
  const tags = String(project.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
  const story = [
    ['The problem', project.problem],
    ['My part', project.role],
    ['A key decision', project.decision],
    ['What I would change', project.change],
  ].filter(([, text]) => text);
  const link = (href, label, cls) =>
    href ? `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${label}</a>` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(project.title)} | ${esc(owner)}</title>
<meta name="description" content="${esc(project.description)}">
${seo.projectHead(content, project, slug(project.title))}
<link rel="stylesheet" href="/css/site.css">
<link rel="stylesheet" href="/css/skin.css">
<script src="/js/theme.js"></script>
</head>
<body>
<nav><div class="wrap"><a class="logo" href="/"><i>${esc(String(owner).charAt(0))}</i>${esc(owner)}</a><a class="back" href="/#work">All projects</a></div></nav>
<main class="band">
  <article class="wrap case">
    <p class="muted">${esc(project.category)}${project.date ? `, last updated ${esc(project.date)}` : ''}</p>
    <h1>${esc(project.title)}</h1>
    <p class="intro">${esc(project.description)}</p>
    <div class="tags">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
    ${project.image ? `<img class="shot" src="${esc(project.image)}" alt="Screenshot of ${esc(project.title)}">` : ''}
    ${story.length ? `<div class="story">${story.map(([h, t]) => `<div><h2>${h}</h2><p>${esc(t)}</p></div>`).join('')}</div>` : ''}
    <div class="ctas">
      ${link(project.link, 'Open the site', 'btn p')}
      ${link(project.repo, 'View the code', 'btn')}
      <a class="btn" href="/#contact">Get in touch</a>
    </div>
  </article>
</main>
</body>
</html>`;
}

module.exports = { slug, find, render };
