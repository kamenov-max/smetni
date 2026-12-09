// Builds the static site: wraps every src/pages/*.html in the shared layout and writes docs/.
// Each page file starts with a JSON comment: <!--{"title": "...", "description": "...", "h1": "..."}-->
// Run: node build.js   (set SITE_URL to emit sitemap.xml with absolute links)
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'src');
const OUT = path.join(__dirname, 'docs');
const SITE_NAME = 'Сметни.бг';
const SITE_URL = (process.env.SITE_URL || '').replace(/\/$/, '');

// Navigation order; the slug is the file name in src/pages without .html.
const NAV = [
  ['zaplata-bruto-neto', 'Заплата бруто/нето'],
  ['kredit', 'Кредит'],
  ['leva-evro', 'Лева ↔ евро'],
  ['dds', 'ДДС'],
  ['rabotni-dni', 'Работни дни'],
  ['dni-mezhdu-dati', 'Дни между дати'],
];

const layout = (meta, body, slug) => `<!DOCTYPE html>
<html lang="bg">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${meta.title}</title>
<meta name="description" content="${meta.description}">
${SITE_URL ? `<link rel="canonical" href="${SITE_URL}/${slug === 'index' ? '' : slug + '.html'}">` : ''}
<meta property="og:title" content="${meta.title}">
<meta property="og:description" content="${meta.description}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#1f6f5c">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%231f6f5c'/><text x='50' y='70' font-size='60' text-anchor='middle' fill='white' font-family='Arial' font-weight='bold'>=</text></svg>">
<link rel="stylesheet" href="assets/style.css">
</head>
<body>
<header class="top">
  <a class="logo" href="./">Сметни<span>.бг</span></a>
  <button class="menu-btn" aria-label="Меню" onclick="document.body.classList.toggle('nav-open')">☰</button>
  <nav>
    ${NAV.map(([s, label]) => `<a href="${s}.html"${s === slug ? ' aria-current="page"' : ''}>${label}</a>`).join('\n    ')}
  </nav>
</header>
<main>
${meta.h1 ? `<h1>${meta.h1}</h1>` : ''}
${body}
</main>
<footer class="foot">
  <p>${SITE_NAME}: безплатни калкулатори на български. Резултатите са ориентировъчни и не са счетоводна или правна консултация.</p>
  <nav>${NAV.map(([s, label]) => `<a href="${s}.html">${label}</a>`).join(' · ')}</nav>
</footer>
<script src="assets/common.js"></script>
${meta.script ? `<script src="assets/${meta.script}"></script>` : ''}
</body>
</html>
`;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
for (const f of fs.readdirSync(path.join(SRC, 'assets'))) {
  fs.copyFileSync(path.join(SRC, 'assets', f), path.join(OUT, 'assets', f));
}
const slugs = [];
for (const f of fs.readdirSync(path.join(SRC, 'pages')).filter((f) => f.endsWith('.html'))) {
  const raw = fs.readFileSync(path.join(SRC, 'pages', f), 'utf8');
  const m = /^<!--(\{[\s\S]*?\})-->\s*/.exec(raw);
  if (!m) throw new Error(`${f}: missing metadata comment`);
  const meta = JSON.parse(m[1]);
  const slug = f.replace(/\.html$/, '');
  fs.writeFileSync(path.join(OUT, f), layout(meta, raw.slice(m[0].length), slug));
  slugs.push(slug);
}
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
if (SITE_URL) {
  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${slugs.map((s) => `  <url><loc>${SITE_URL}/${s === 'index' ? '' : s + '.html'}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
}
console.log(`Built ${slugs.length} pages into docs/`);
