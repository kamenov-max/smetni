// Builds the static site: wraps every src/pages/*.html in the shared layout and writes docs/.
// Each page file starts with a JSON comment: <!--{"title": "...", "description": "...", "h1": "..."}-->
// Run: node build.js   (set SITE_URL to emit sitemap.xml with absolute links)
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'src');
const OUT = path.join(__dirname, 'docs');
const SITE_NAME = 'Сметни.бг';
const SITE_URL = (process.env.SITE_URL || '').replace(/\/$/, '');

// All calculators: [slug (file name in src/pages), short label, tile text on the home page, shown in the top menu].
const CALCS = [
  ['zaplata-bruto-neto', 'Заплата бруто/нето', 'Осигуровки, данък и разход за работодателя за 2026 и 2027.', true],
  ['kredit', 'Кредит', 'Месечна вноска, обща лихва и погасителен план.', true],
  ['procenti', 'Проценти', 'Колко е X% от Y, промяна в проценти, отстъпка и надценка.', true],
  ['leva-evro', 'Лева ↔ евро', 'Превръщане по фиксирания курс 1,95583.', true],
  ['dds', 'ДДС', 'Начисли или извади ДДС 20%, 9% или своя ставка.', true],
  ['rabotni-dni', 'Работни дни', 'Работни дни и часове по месеци, всички официални празници.', false],
  ['spestyavania', 'Спестявания', 'Колко ще натрупате с депозит и месечни вноски (сложна лихва).', false],
  ['gorivo', 'Гориво', 'Цена на пътуване и разход на гориво на 100 км.', false],
  ['imt', 'ИТМ (BMI)', 'Индекс на телесна маса и здравословно тегло за вашия ръст.', false],
  ['vazrast', 'Възраст', 'Точна възраст в години, месеци и дни и дни до рождения ден.', false],
  ['dni-mezhdu-dati', 'Дни между дати', 'Колко дни и работни дни има между две дати; добави дни към дата.', false],
  ['sreden-uspeh', 'Среден успех', 'Средна оценка от оценките ви и успех с думи.', false],
];
const NAV = CALCS.filter((c) => c[3]);
const TILES = CALCS.map(([s, label, text]) => `<a class="tile" href="${s}.html"><strong>${label}</strong><span>${text}</span></a>`).join('\n  ');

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
    <a href="./#vsichki"${slug !== 'index' && !NAV.some((c) => c[0] === slug) ? ' aria-current="page"' : ''}>Още ▾</a>
  </nav>
</header>
<main>
${meta.h1 ? `<h1>${meta.h1}</h1>` : ''}
${body}
</main>
<footer class="foot">
  <p>${SITE_NAME}: безплатни калкулатори на български. Резултатите са ориентировъчни и не са счетоводна или правна консултация.</p>
  <nav>${CALCS.map(([s, label]) => `<a href="${s}.html">${label}</a>`).join(' · ')}</nav>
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
// Files served as-is from the site root (e.g. search engine verification files).
for (const f of fs.readdirSync(path.join(SRC, 'root'))) fs.copyFileSync(path.join(SRC, 'root', f), path.join(OUT, f));
const slugs = [];
for (const f of fs.readdirSync(path.join(SRC, 'pages')).filter((f) => f.endsWith('.html'))) {
  const raw = fs.readFileSync(path.join(SRC, 'pages', f), 'utf8');
  const m = /^<!--(\{[\s\S]*?\})-->\s*/.exec(raw);
  if (!m) throw new Error(`${f}: missing metadata comment`);
  const meta = JSON.parse(m[1]);
  const slug = f.replace(/\.html$/, '');
  fs.writeFileSync(path.join(OUT, f), layout(meta, raw.slice(m[0].length).replace('{{TILES}}', TILES), slug));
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
