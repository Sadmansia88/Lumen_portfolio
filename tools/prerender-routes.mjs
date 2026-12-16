// After `vite build`: writes one index.html per page (with its own <title>, description,
// share image and canonical link), plus sitemap.xml and robots.txt — so Google can find
// and index every page. Run with SITE_URL set, e.g. https://name.github.io/repo/
import fs from 'fs'
import path from 'path'

const DIST = 'dist'
const read = (f) => JSON.parse(fs.readFileSync(`src/content/${f}.json`, 'utf8'))
const site = read('site'), about = read('about'), cats = read('categories'), { projects } = read('projects'), svc = read('services')
const SITE_URL = (process.env.SITE_URL || '').replace(/\/?$/, '/')
if (!SITE_URL.startsWith('http')) { console.log('SITE_URL not set — skipping prerender'); process.exit(0) }

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const clip = (s = '', n = 158) => { s = String(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : s }
const imgUrl = (p) => {
  const f = typeof p === 'string' ? p : p?.photo
  if (!f) return ''
  if (/^https?:/.test(f)) return f
  return SITE_URL + 'media/img/' + encodeURI(f.replace(/^\/?(public\/)?media\/img\//, ''))
}
const who = `${site.name} — ${site.role}`
const place = site.base ? ` · ${site.base}` : ''

const pages = [
  { route: '', title: `${who}${place}`, desc: `${site.name}, ${site.role.toLowerCase()}${place}. ${site.tagline || ''} ${site.intro || ''}`, image: site.heroPoster || about.portrait, priority: '1.0' },
  { route: 'photography', title: `Photography — ${site.name}`, desc: `Photography by ${site.name}: ${cats.photoCategories.map((c) => c.title.toLowerCase()).join(', ')}.`, image: cats.photoCategories[0]?.cover, priority: '0.9' },
  { route: 'cinematography', title: `Cinematography — ${site.name}`, desc: `Films by ${site.name}: ${cats.filmCategories.map((c) => c.title.toLowerCase()).join(', ')}.`, image: cats.filmCategories[0]?.cover, priority: '0.9' },
  { route: 'about', title: `About ${site.name} — ${site.role}`, desc: about.intro, image: about.portrait, priority: '0.8' },
  { route: 'services', title: `Services — ${site.name}`, desc: `${svc.services.map((s) => s.title).join(', ')}. ${site.availability || ''}`, image: svc.services[0]?.image, priority: '0.7' },
  { route: 'contact', title: `Contact — ${site.name}`, desc: `Work with ${site.name}, ${site.role.toLowerCase()}${place}. ${site.email ? 'Email ' + site.email + '.' : ''}`, image: about.portrait, priority: '0.7' },
  ...cats.photoCategories.map((c) => ({ route: `photography/${c.slug}`, title: `${c.title} Photography — ${site.name}`, desc: c.description, image: c.cover, priority: '0.6' })),
  ...cats.filmCategories.map((c) => ({ route: `cinematography/${c.slug}`, title: `${c.title} — ${site.name}`, desc: c.description, image: c.cover, priority: '0.6' })),
  ...projects.filter((p) => p.slug).map((p) => ({ route: `work/${p.slug}`, title: `${p.title} — ${site.name}`, desc: p.summary || p.overview, image: p.cover, priority: p.featured ? '0.7' : '0.5' })),
]

const tpl = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
const person = {
  '@context': 'https://schema.org', '@type': 'Person', name: site.name, jobTitle: site.role, url: SITE_URL,
  ...(site.email ? { email: `mailto:${site.email}` } : {}),
  ...(site.base ? { address: { '@type': 'PostalAddress', addressLocality: site.base } } : {}),
  image: imgUrl(about.portrait) || undefined,
  sameAs: (site.socials || []).map((s) => s.href).filter((h) => /^https?:\/\/[^/]+\/.+/.test(h)),
}

for (const p of pages) {
  const url = SITE_URL + (p.route ? p.route + '/' : '')
  const img = imgUrl(p.image)
  const head = [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(clip(p.desc))}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(clip(p.desc))}" />`,
    img && `<meta property="og:image" content="${esc(img)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    site.googleVerification && `<meta name="google-site-verification" content="${esc(site.googleVerification.replace(/.*content="([^"]+)".*/, '$1'))}" />`,
    p.route === '' && `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n    ')
  let html = tpl
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<meta property="og:[^"]+"[^>]*>\s*/g, '')
    .replace('</head>', `    ${head}\n  </head>`)
  const out = path.join(DIST, p.route, 'index.html')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, html)
}
fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'))

const today = new Date().toISOString().slice(0, 10)
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.map((p) => `  <url><loc>${esc(SITE_URL + (p.route ? p.route + '/' : ''))}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`).join('\n') +
  `\n</urlset>\n`)
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`)
console.log(`prerendered ${pages.length} pages for ${SITE_URL}`)
