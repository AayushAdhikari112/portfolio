// Page layout from the portfolio design; the lists are drawn by public/js/site.js.
const seo = require('./seo');

const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const out = (href, label, cls = '') =>
  href ? `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${label}</a>` : '';

module.exports = function render(content) {
  const p = content.profile;
  const [first = '', ...rest] = String(p.name).trim().split(/\s+/);
  // "<" is escaped so stored text can never close the data block.
  const data = JSON.stringify(content).replace(/</g, '\\u003c');

  const services = content.services || [];
  const serviceRows = services.map((s) => {
    const tags = String(s.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
    return `<li class="svc"><h3>${esc(s.title)}</h3><p class="muted">${esc(s.description)}</p><div class="tags">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div><button class="ask" type="button" data-service="${esc(s.title)}">Ask about this ${arrow}</button></li>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.name)} portfolio</title>
<meta name="description" content="${esc(p.intro)}">
${seo.head(content)}
<link rel="stylesheet" href="/css/site.css">
<link rel="stylesheet" href="/css/effects.css">
<link rel="stylesheet" href="/css/skin.css">
<script src="/js/theme.js"></script>
</head>
<body>
<div id="intro" aria-hidden="true"><span>${esc(p.name)}</span></div>
<div id="prog"></div>
<div id="cur"></div>

<nav>
  <div class="wrap">
    <a class="logo" href="#hero"><i>${esc(first.charAt(0))}</i>${esc(p.name)}</a>
    <div class="links">
      <a href="#about">About</a><a href="#work">Work</a>${services.length ? '<a href="#services">Services</a>' : ''}<a href="#experience">Background</a><a href="#skills">Skills</a><a href="#contact">Contact</a>
    </div>
    <button id="skin" type="button" aria-expanded="false" aria-controls="skin-menu" aria-label="Choose a hero theme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6z"/></svg><span>Themes</span></button>
    <div id="skin-menu" role="group" aria-label="Hero themes" hidden>
      ${[['', 'Default'], ['web', 'Web'], ['thunder', 'Thunder'], ['sorcery', 'Dark sorcery'], ['tech', 'Armour tech'], ['smash', 'Smash']]
        .map(([key, label]) => `<button type="button" data-skin="${key}" aria-pressed="false"><i class="swatch ${key || 'default'}"></i>${label}</button>`).join('')}
      <button type="button" id="motion"></button>
    </div>
    <button id="theme" aria-label="Switch light or dark theme"></button>
    <button class="kbd" id="openPal" aria-label="Open menu"><span class="wide-only">Quick jump</span><span class="narrow-only">&#9776; Menu</span> <kbd>Ctrl K</kbd></button>
  </div>
</nav>

<header id="hero">
  <div class="hl">
    ${p.photo ? `<img class="photo" src="${esc(p.photo)}" alt="${esc(p.name)}">` : ''}
    ${p.title ? `<span class="pill"><b></b>${esc(p.title)}</span>` : ''}
    <h1 class="name" aria-label="${esc(p.name)}"><span class="ln" id="n1">${esc(first)}</span><span class="ln" id="n2">${esc(rest.join(' '))}</span></h1>
    <p class="role">I build <em id="typed"></em></p>
    <p class="lede">${esc(p.intro)}</p>
    ${p.lookingFor ? `<p class="looking">${esc(p.lookingFor)}</p>` : ''}
    <div class="ctas">
      <a class="btn p mag" href="#work">See selected work ${arrow}</a>
      <a class="btn mag" href="#contact">Start a project</a>
      ${out(p.resume, 'Résumé', 'btn mag')}
    </div>
  </div>
  <div class="hr" id="field">
    <canvas id="cv" aria-label="Interactive monogram made of particles; move the pointer to scatter them"></canvas>
    <div class="loc">${esc(p.location)}<br>${esc(p.coordinates)}</div>
    <div class="tag"><span class="touch-only">Touch the monogram to scatter it</span><span class="mouse-only">Move your cursor through the monogram · click to burst</span></div>
  </div>
</header>

<div class="mq" aria-hidden="true"><div id="mq"></div></div>

<section id="about" class="band">
  <div class="wrap ab" id="abw">
    <div>
      <h2>${esc(p.aboutHeading)}</h2>
      <p class="muted" style="margin-top:20px;max-width:44ch">${esc(p.about)}</p>
    </div>
    <div>
      <p class="big">${esc(p.statement)}</p>
      <div class="stats" id="stats"></div>
    </div>
  </div>
</section>

<section id="work" class="band">
  <div class="wrap">
    <div class="head">
      <div><h2>Projects</h2><p class="muted" style="margin-top:10px">Open any project for details.</p></div>
      <div class="chips" id="chips" role="group" aria-label="Filter projects"></div>
    </div>
    <div class="grid" id="grid"></div>
  </div>
</section>

${services.length ? `<section id="services" class="band">
  <div class="wrap">
    <div class="head">
      <div><h2>Services</h2><p class="muted" style="margin-top:10px">What you can hire me for.</p></div>
      <a class="btn mag" href="#contact">Start a project ${arrow}</a>
    </div>
    <ul class="svcs">${serviceRows}</ul>
  </div>
</section>` : ''}

<section id="experience" class="band">
  <div class="wrap ex">
    <div class="tl">
      <h2>Education and experience</h2>
      <p class="muted">Tap an entry to open it.</p>
    </div>
    <div class="roles" id="roles"></div>
  </div>
</section>

<section id="skills" class="band">
  <div class="wrap sk">
    <div>
      <h2>What I bring to a team</h2>
      <p class="muted" style="margin-top:16px;max-width:42ch">The languages, tools and strengths I bring. Pick an area.</p>
      <div class="seg" role="tablist" id="seg"><span class="thumb" id="thumb"></span></div>
    </div>
    <div>
      <div class="bars" id="bars"></div>
      <div class="stack" id="tools"></div>
    </div>
  </div>
</section>

${(content.process || []).length ? `<section id="process" class="band">
  <div class="wrap">
    <h2>How a project runs</h2>
    <p class="muted" style="margin-top:12px">Hover or tap a stage.</p>
    <div class="steps" id="steps"><span class="fill" id="fill"></span></div>
  </div>
</section>` : ''}

<section id="contact" class="band">
  <div class="wrap ct">
    <div>
      <h2>${esc(p.contactHeading)}</h2>
      <p style="margin-top:20px;font-size:18px;max-width:44ch">${esc(p.contactText)}</p>
      ${p.email ? `<div class="mail"><code id="mailT">${esc(p.email)}</code><button class="cp" id="copy">Copy email</button></div>` : ''}
      <div class="soc">${out(p.github, 'GitHub')}${out(p.linkedin, 'LinkedIn')}${out(p.upwork, 'Upwork')}${out(p.website, 'Website')}</div>
    </div>
    <form id="form" novalidate>
      <div class="f"><input id="fn" name="name" placeholder=" " required maxlength="100" autocomplete="name"><label for="fn">Your name</label></div>
      <div class="f"><input id="fe" name="email" type="email" placeholder=" " required maxlength="200" autocomplete="email"><label for="fe">Email</label></div>
      <div>
        <p style="font-size:14px;color:#6b6560;margin-bottom:8px">I’m reaching out about</p>
        <div class="bud">
          <label><input type="radio" name="b" value="Internship"><span>Internship</span></label>
          <label><input type="radio" name="b" value="Freelance project" checked><span>Freelance project</span></label>
          <label><input type="radio" name="b" value="Video editing"><span>Video editing</span></label>
          <label><input type="radio" name="b" value="Full-time role"><span>Full-time role</span></label>
        </div>
      </div>
      <div class="f"><textarea id="fm" name="msg" placeholder=" " required maxlength="2900"></textarea><label for="fm">What are you working on?</label></div>
      <label class="trap" aria-hidden="true">Company<input name="company" tabindex="-1" autocomplete="off"></label>
      <button class="btn" type="submit">Send message ${arrow}</button>
      <p class="ok" id="ok" role="status"></p>
    </form>
  </div>
</section>

<footer class="band">
  <div class="wrap">
    <div class="big">${esc(first)}<span>.</span></div>
    <p>Kathmandu, <span id="clock">—</span> local time</p>
    <p style="color:#a8a19a">© ${new Date().getFullYear()} ${esc(p.name)}</p>
    <button class="top" id="toTop">Back to top ↑</button>
  </div>
</footer>

<dialog id="case" aria-label="Project details"><button class="x" id="cx" aria-label="Close">×</button><div class="sheet" id="sheet"></div></dialog>
<dialog id="pal" aria-label="Command menu"><div class="pbox"><input id="pq" placeholder="Jump to a section or project…" autocomplete="off" aria-label="Search"><ul id="pl"></ul></div></dialog>
<div id="toast" role="status"></div>
<script type="application/json" id="data">${data}</script>
<script src="/js/site.js"></script>
<script src="/js/effects.js"></script>
<script src="/js/scroll.js"></script>
<script src="/js/skin.js"></script>
</body>
</html>`;
};
