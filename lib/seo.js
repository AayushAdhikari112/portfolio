// Tab icon, link previews and search engine details, built from the profile.
const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Full addresses come only from SITE_URL, never from the request's Host header.
const siteUrl = () => (/^https?:\/\/[^\s"<>]+$/i.test(process.env.SITE_URL || '') ? process.env.SITE_URL.replace(/\/+$/, '') : '');
const absolute = (value) => (value && value.startsWith('/') ? siteUrl() && siteUrl() + value : value);

module.exports = {
  head(content) {
    const p = content.profile;
    const url = siteUrl();
    const image = absolute(p.shareImage || p.photo);
    const person = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: p.name,
      description: p.intro,
      jobTitle: content.experience?.[0]?.role || undefined,
      url: url || undefined,
      image: absolute(p.photo) || undefined,
      sameAs: [p.github, p.linkedin, p.upwork, p.website].filter(Boolean),
    };
    const meta = (property, value) => (value ? `<meta property="${property}" content="${esc(value)}">` : '');
    return [
      '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
      meta('og:type', 'website'),
      meta('og:title', `${p.name} portfolio`),
      meta('og:description', p.intro),
      meta('og:url', url),
      meta('og:image', image),
      image ? '<meta name="twitter:card" content="summary_large_image">' : '',
      url ? `<link rel="canonical" href="${esc(url)}/">` : '',
      `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`,
    ].filter(Boolean).join('\n');
  },
  projectHead(content, project, slug) {
    const url = siteUrl();
    const image = absolute(project.image || content.profile.shareImage);
    const meta = (property, value) => (value ? `<meta property="${property}" content="${esc(value)}">` : '');
    return [
      '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
      meta('og:type', 'article'),
      meta('og:title', `${project.title} | ${content.profile.name}`),
      meta('og:description', project.description),
      meta('og:url', url && `${url}/projects/${slug}`),
      meta('og:image', image),
      image ? '<meta name="twitter:card" content="summary_large_image">' : '',
      url ? `<link rel="canonical" href="${esc(url)}/projects/${slug}">` : '',
    ].filter(Boolean).join('\n');
  },
  favicon(content) {
    const letter = [...String(content.profile.name).trim()][0] || 'P';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#d41451"/><text x="32" y="44" text-anchor="middle" font-family="Arial,sans-serif" font-size="34" font-weight="700" fill="#fff">${esc(letter)}</text></svg>`;
  },
  robots: () => `User-agent: *\nDisallow: /admin\n${siteUrl() ? `Sitemap: ${siteUrl()}/sitemap.xml\n` : ''}`,
  sitemap(slugs = []) {
    if (!siteUrl()) return '';
    const pages = ['/', ...slugs.map((s) => `/projects/${s}`)].map((path) => `<url><loc>${esc(siteUrl() + path)}</loc></url>`).join('');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages}</urlset>\n`;
  },
};
