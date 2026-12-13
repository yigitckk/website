#!/usr/bin/env node
/*
 * Post-build step for GitHub Pages (BrowserRouter SPA):
 *  - writes build/<route>/index.html for every known route, with that route's
 *    <title>, meta description, Open Graph / Twitter tags and JSON-LD baked in,
 *    so deep links return HTTP 200 and crawlers / link previews see real meta
 *    without executing JS (react-helmet-async takes over client-side; tags carry
 *    data-rh so Helmet replaces them instead of duplicating).
 *  - writes build/404.html as SPA fallback for any unknown path.
 *  - writes build/sitemap.xml (robots.txt is static in public/).
 * Data source: src/data/projects.json + src/blog/*.md front matter.
 */
const fs = require('fs');
const path = require('path');

const SITE = 'https://yigitc.tech';
const root = path.resolve(__dirname, '..');
const build = path.join(root, 'build');
const { categories, projects } = JSON.parse(fs.readFileSync(path.join(root, 'src/data/projects.json'), 'utf8'));
const template = fs.readFileSync(path.join(build, 'index.html'), 'utf8');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (u) => (u.startsWith('http') ? u : SITE + u);
const today = new Date().toISOString().slice(0, 10);

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Yiğit Çelik',
  url: SITE,
  jobTitle: 'Industrial engineering student · applied AI & ML engineer',
  description: 'Applied AI and ML: forecasting, optimisation and AI agent systems, measured on real data.',
  knowsAbout: ['Applied AI engineering', 'Machine learning', 'Forecasting', 'Operations research', 'Optimisation', 'Industrial engineering', 'Decision science (MCDM)'],
  address: { '@type': 'PostalAddress', addressLocality: 'Manisa', addressCountry: 'TR' },
  sameAs: ['https://github.com/yigitckk', 'https://www.linkedin.com/in/yigitck/'],
};

function render({ route, title, description, image, type = 'website', jsonLd }) {
  const url = SITE + (route === '/' ? '/' : route);
  const img = abs(image || '/images/og/home.png');
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta data-rh="true" name="description" content="${esc(description)}">`,
    `<link data-rh="true" rel="canonical" href="${esc(url)}">`,
    `<meta data-rh="true" property="og:type" content="${type}">`,
    `<meta data-rh="true" property="og:site_name" content="yigitc.tech">`,
    `<meta data-rh="true" property="og:title" content="${esc(title)}">`,
    `<meta data-rh="true" property="og:description" content="${esc(description)}">`,
    `<meta data-rh="true" property="og:url" content="${esc(url)}">`,
    `<meta data-rh="true" property="og:image" content="${esc(img)}">`,
    `<meta data-rh="true" name="twitter:card" content="summary_large_image">`,
    `<meta data-rh="true" name="twitter:title" content="${esc(title)}">`,
    `<meta data-rh="true" name="twitter:description" content="${esc(description)}">`,
    `<meta data-rh="true" name="twitter:image" content="${esc(img)}">`,
    jsonLd ? `<script data-rh="true" type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : '',
  ].join('');
  // strip template defaults that the per-route head replaces
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta[^>]+(name="description"|property="og:[^"]+"|name="twitter:[^"]+")[^>]*>/g, '');
  html = html.replace('</head>', `${head}</head>`);
  if (route === '/') {
    fs.writeFileSync(path.join(build, 'index.html'), html);
    return;
  }
  // GitHub Pages serves /a/b from a/b.html (200, no redirect); a/b/index.html covers /a/b/
  fs.mkdirSync(path.join(build, route), { recursive: true });
  fs.writeFileSync(path.join(build, `${route}.html`), html);
  fs.writeFileSync(path.join(build, route, 'index.html'), html);
}

const routes = [];
const add = (r, lastmod) => routes.push({ loc: SITE + (r === '/' ? '/' : r), lastmod: lastmod || today });

const homeMeta = {
  route: '/',
  title: 'Yiğit Çelik — applied AI & ML, measured',
  description:
    'Applied AI and ML: forecasting, optimisation and AI agent systems, measured on real data. Industrial-engineering student: free sheet-nesting and cut-list tools, measured material & quote audits, case studies in forecasting, cutting, scheduling, simulation and RAG.',
  image: '/images/og/home.png',
  type: 'profile',
  jsonLd: person,
};
render(homeMeta);
add('/');

render({
  route: '/projects',
  title: 'Projects — Yiğit Çelik',
  description: 'Optimisation & decision science, 3D sign design & parametric CAD, product visualisation and backend projects by Yiğit Çelik — each with the problem, the approach and a measured result.',
  image: '/images/og/projects.png',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Projects — Yiğit Çelik',
    url: `${SITE}/projects`,
    hasPart: projects.map((p) => ({ '@type': 'CreativeWork', name: p.title, url: `${SITE}/projects/${p.slug}` })),
  },
});
add('/projects');

for (const p of projects) {
  const cat = categories.find((c) => c.slug === p.category);
  const gh = p.links.find((l) => l.url.includes('github.com'));
  render({
    route: `/projects/${p.slug}`,
    title: `${p.title} — Yiğit Çelik`,
    description: p.summary,
    image: p.ogImage || p.cover,
    type: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': gh ? 'SoftwareSourceCode' : 'CreativeWork',
      name: p.title,
      headline: p.title,
      description: p.summary,
      url: `${SITE}/projects/${p.slug}`,
      image: abs(p.ogImage || p.cover),
      keywords: p.tags.join(', '),
      genre: cat ? cat.label : undefined,
      ...(p.date ? { dateCreated: p.date } : {}),
      author: { '@type': 'Person', name: 'Yiğit Çelik', url: SITE },
      ...(gh ? { codeRepository: gh.url } : {}),
    },
  });
  add(`/projects/${p.slug}`, p.date);
}

render({
  route: '/blog',
  title: 'Writing — Yiğit Çelik',
  description: 'Measured case studies in optimisation, simulation, forecasting and retrieval, learning notes with in-browser simulations, and 3D & CAD work — every number from a run I executed.',
  image: '/images/og/blog.png',
});
add('/blog');

render({
  route: '/now',
  title: 'Now — Yiğit Çelik',
  description: 'What Yiğit Çelik is working on now: launching a free sheet-nesting tool, measured material & quote audits for sign shops, a weekly optimisation / applied-AI project ladder, and a research semester in Lisbon.',
  image: '/images/og/now.png',
});
add('/now', JSON.parse(fs.readFileSync(path.join(root, 'src/data/now.json'), 'utf8')).updated);

render({
  route: '/ideas',
  title: 'Ideas & directions — Yiğit Çelik',
  description: 'Tools, measured studies, research directions and business-model notes around optimisation, applied AI and decision systems — each with an honest status: exploring, building or shipped.',
  image: '/images/og/ideas.png',
});
add('/ideas', JSON.parse(fs.readFileSync(path.join(root, 'src/data/ideas.json'), 'utf8')).updated);

const blogDir = path.join(root, 'src/blog');
for (const f of fs.readdirSync(blogDir).filter((x) => x.endsWith('.md'))) {
  const slug = f.replace(/\.md$/, '');
  const text = fs.readFileSync(path.join(blogDir, f), 'utf8');
  const fm = (text.match(/^---\n([\s\S]*?)\n---/) || [])[1] || '';
  const get = (k) => ((fm.match(new RegExp(`^${k}:\\s*"?([^"\\n]*)"?`, 'm')) || [])[1] || '').trim();
  const title = get('title') || slug.replace(/[-_]/g, ' ');
  const body = text.replace(/^---[\s\S]*?---/, '').replace(/[#>*`_\[\]()!|-]/g, ' ').replace(/\s+/g, ' ').trim();
  render({
    route: `/blog/${slug}`,
    title: `${title} — Yiğit Çelik`,
    description: get('summary') || body.slice(0, 155),
    type: 'article',
    image: get('ogImage') || get('cover') || '/images/og/blog.png',
    jsonLd: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: title, url: `${SITE}/blog/${slug}`, author: { '@type': 'Person', name: 'Yiğit Çelik', url: SITE } },
  });
  add(`/blog/${slug}`);
}

render({
  route: '/tools',
  title: 'Free tools — Yiğit Çelik',
  description: 'Free browser tools for sign shops and fabricators: true-shape sheet nesting from DXF and a cut-list optimiser for bars and tubes. Files stay on your computer, and every result says how close it is to the best possible.',
  image: '/images/projects/sheet-nesting-tool/og.jpg',
});
add('/tools');

render({
  route: '/highlights',
  title: 'Highlights — Yiğit Çelik',
  description: 'A sourced record of what I have shipped, written and studied: free tools, measured write-ups, open-source repositories and study. Every entry links to the thing it describes.',
});
add('/highlights');

render({
  route: '/education',
  title: 'Education — Yiğit Çelik',
  description: 'Industrial Engineering & Management at Pamukkale University and an exchange year at Białystok University of Technology.',
});
add('/education');

render({
  route: '/direction',
  title: 'Direction — the operational problems I work on · Yiğit Çelik',
  description: 'Five problem families: material, capacity and time, stock, multi-criteria decisions and checkable AI systems. For each: shipped work with measured numbers, an open research question and the next technique.',
});
add('/direction');

render({
  route: '/agenda',
  title: '2027 agenda — what I will study, research and ship · Yiğit Çelik',
  description: 'My 2027 agenda in five lanes (academic, operational, technology & systems, economic, human & cultural): research at NOVA FCT, measured studies, tools, and the study tracks behind them, each with a month and a status.',
});
add('/agenda');

render({
  route: '/about',
  title: 'About — how I work · Yiğit Çelik',
  description: 'Who I am in two paragraphs, the five lanes my work sits in (academic, operational, technology & systems, economic, human & cultural), the five steps every project follows, and my focus areas.',
});
add('/about');

// static tools (plain HTML under public/, not SPA routes)
add('/tools/sheet-nesting/');
add('/tools/cut-list/');

// SPA fallback for unknown paths (GitHub Pages serves 404.html with status 404)
fs.writeFileSync(path.join(build, '404.html'), fs.readFileSync(path.join(build, 'index.html'), 'utf8'));

const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  routes.map((r) => `  <url><loc>${r.loc}</loc><lastmod>${r.lastmod}</lastmod></url>`).join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(path.join(build, 'sitemap.xml'), sitemap);
console.log(`postbuild: ${routes.length} routes pre-rendered (meta only), sitemap.xml + 404.html written`);
