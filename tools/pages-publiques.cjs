#!/usr/bin/env node
// Pages publiques du site (1.0.0-beta.5) : ce que lisent les moteurs de recherche et les visiteurs qui n'ont pas encore ouvert l'application.
//   <langue>/index.html            présentation ;   <langue>/guides/index.html   liste des guides ;   <langue>/guides/<guide>.html   un guide
//   pages.css, robots.txt, sitemap.xml, partage.png (image montrée quand l'adresse est partagée, faite par tools/image-partage.mjs)
// Textes : src/18g-presentation.js et les guides « Comment faire ? » (traduits par les tables de l'application). Aucun programme dans ces pages, aucun
// fichier d'un autre site. Ni date ni numéro de version : une page ne change que si son texte change (contrôle « page publiée = sources »).
// Une page demandée avec ou sans « .html » : l'hébergeur sert la seconde, c'est elle qui est annoncée.
// Usage : node tools/pages-publiques.cjs DOSSIER   (appelé par tools/paquet-web.py)
const fs = require('fs'); const path = require('path');
const RACINE = path.join(__dirname, '..'); const SITE = 'https://oenotrack.fr';
const DOSSIERS = ['fr', 'en', 'es', 'it', 'de', 'pt'];
const echap = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const moteur = () => {
  const dir = path.join(RACINE, 'src'); const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
  if (!global.window) global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
  return new Function('React', `${src}\n;return { normalizeDb, syncConfig, exempleDonnees, traduire, guideImage, guideImageAlt, GUIDE_IMAGES_FR, GUIDES_THEMES, ACCUEIL_FONCTIONS, ACCUEIL_ETAPES, PP_LANGUES, PP_NOMS, ppT, ppChemin, ppGuides };`)({});
};
const CSS = `:root{color-scheme:light dark;--bg:#F9F8F6;--surface:#fff;--ink:#1E242B;--ink2:#5B636D;--line:#E5E2DC;--accent:#7A5F26;--sur:#fff}
@media (prefers-color-scheme:dark){:root{--bg:#15171B;--surface:#1D2026;--ink:#ECEDEF;--ink2:#A7ADB5;--line:#30343B;--accent:#D8B46A;--sur:#15171B}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;overflow-wrap:break-word}
a{color:var(--accent)}header,main,footer{max-width:960px;margin:0 auto;padding:16px}header{display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px;border-bottom:1px solid var(--line)}
.marque{display:flex;align-items:center;gap:10px;font-weight:700;font-size:20px;text-decoration:none;color:var(--ink);margin-right:auto}header a,footer a{display:inline-flex;align-items:center;min-height:44px}
h1{font-size:clamp(26px,5vw,38px);line-height:1.2;margin:20px 0 12px}h2{font-size:24px;line-height:1.25;margin:32px 0 12px}h3{font-size:18px;margin:0 0 4px}.chapo{font-size:19px;color:var(--ink2);margin:0 0 20px}
.bouton{display:inline-flex;align-items:center;min-height:48px;padding:8px 22px;border-radius:10px;background:var(--accent);color:var(--sur);font-weight:600;text-decoration:none}.aide{color:var(--ink2);font-size:15px}
.grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:12px;padding:0;margin:0;list-style:none}.grille li{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px 16px}.grille p{margin:0;font-size:16px;color:var(--ink2)}
.etapes{padding:0;margin:0;list-style:none;counter-reset:e}.etapes li{counter-increment:e;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:16px;margin:0 0 14px}.etapes h2{font-size:20px;margin:0 0 6px}.etapes h2::before{content:counter(e) ". "}.etapes p{margin:0}
img{max-width:100%;height:auto;border-radius:8px;border:1px solid var(--line);margin-top:12px;display:block}.etapes img{max-width:min(100%,560px)}header img{max-width:none;border:0;margin:0;border-radius:0}.liens{padding-left:20px}.liens li{margin:0 0 8px}nav.fil{font-size:15px;margin-top:8px}
footer{border-top:1px solid var(--line);margin-top:40px;font-size:15px;color:var(--ink2)}footer div{display:flex;flex-wrap:wrap;gap:0 18px;align-items:center}:focus-visible{outline:3px solid var(--accent);outline-offset:2px}`;
function construire(dossier) {
  const L = moteur(); const db = L.normalizeDb(L.exempleDonnees()); L.syncConfig(db); const G = L.ppGuides(db); const adresses = []; const ecrire = (r, t) => { const f = path.join(dossier, r); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
  if (L.PP_LANGUES.join() !== DOSSIERS.join()) throw new Error('langues des pages publiques : DOSSIERS à mettre à jour');
  DOSSIERS.forEach((d) => fs.rmSync(path.join(dossier, d), { recursive: true, force: true }));
  // rel : page sans la langue ('' présentation, 'guides/', 'guides/tirage') ; titre et texte déjà dans la langue
  const page = (lg, rel, { titre, description, corps, donnees }) => {
    const T = (k) => L.ppT(k, lg); const ici = `${SITE}/${L.ppChemin(lg, rel)}`; const haut = '../'.repeat(rel.split('/').length); adresses.push([lg, rel]);
    const autres = DOSSIERS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}/${L.ppChemin(l, rel)}">`).join('\n');
    ecrire(`${lg}/${rel === '' || rel.endsWith('/') ? `${rel}index` : rel}.html`, `<!doctype html>
<html lang="${lg}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${echap(titre)}</title>
<meta name="description" content="${echap(description)}">
<link rel="canonical" href="${ici}">
${autres}
<link rel="alternate" hreflang="x-default" href="${SITE}/${L.ppChemin('en', rel)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Œnotrack">
<meta property="og:title" content="${echap(titre)}">
<meta property="og:description" content="${echap(description)}">
<meta property="og:url" content="${ici}">
<meta property="og:image" content="${SITE}/partage.png">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'self'; base-uri 'none'; form-action 'none'">
<link rel="icon" href="${haut}favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" type="image/svg+xml" href="${haut}favicon.svg">
<link rel="stylesheet" href="${haut}pages.css">${donnees ? `\n<script type="application/ld+json">${JSON.stringify(donnees).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<header><a class="marque" href="${haut}${lg}/"><img src="${haut}favicon.svg" width="36" height="36" alt="">Œnotrack</a><a href="${haut}${lg}/">${echap(T('presentation'))}</a><a href="${haut}${lg}/guides/">${echap(T('tous'))}</a></header>
<main>
${corps(haut)}
</main>
<footer><div><a href="${haut}mentions-legales" hreflang="fr">${echap(T('legal'))}</a><a href="${haut}confidentialite" hreflang="fr">${echap(T('confidentialite'))}</a><span>${echap(T('droits'))}</span></div>
<div><span>${echap(T('langues'))} :</span>${DOSSIERS.map((l, i) => (l === lg ? `<b lang="${l}">${L.PP_NOMS[i]}</b>` : `<a href="${haut}${L.ppChemin(l, rel)}" lang="${l}" hreflang="${l}">${L.PP_NOMS[i]}</a>`)).join('')}</div></footer>
</body>
</html>
`);
  };
  DOSSIERS.forEach((lg) => {
    const t = (x) => echap(L.traduire(x, lg)); const brut = (x) => L.traduire(x, lg); const T = (k) => echap(L.ppT(k, lg));
    const ouvrir = (haut, suite, texte) => `<p><a class="bouton" href="${haut}${suite || ''}">${texte || T('ouvrir')}</a></p>`;
    const themes = L.GUIDES_THEMES.map((th) => [th, G.filter((g) => g.theme === th.id)]).filter(([, l]) => l.length);
    page(lg, '', { titre: `Œnotrack — ${L.ppT('titre', lg)}`, description: L.ppT('description', lg),
      donnees: { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Œnotrack', alternateName: 'Oenotrack', url: `${SITE}/`, description: L.ppT('description', lg), applicationCategory: 'BusinessApplication', operatingSystem: 'Windows, macOS, iOS, Android, Linux', inLanguage: DOSSIERS, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, image: `${SITE}/partage.png` },
      corps: (haut) => `<h1>${T('titre')}</h1>
<p class="chapo">${T('intro')}</p>
${ouvrir(haut)}
<p class="aide">${T('essai')}<br>${T('beta')}</p>
<h2>${T('fonctions')}</h2>
<ul class="grille">${L.ACCUEIL_FONCTIONS.map(([, a, b]) => `<li><h3>${t(a)}</h3><p>${t(b)}</p></li>`).join('\n')}</ul>
<h2>${T('comment')}</h2>
<ul class="grille">${L.ACCUEIL_ETAPES.map(([a, b]) => `<li><h3>${t(a)}</h3><p>${t(b)}</p></li>`).join('\n')}</ul>
<h2>${T('guides')}</h2>
<ul class="grille">${themes.map(([th]) => `<li><h3><a href="guides/#${th.id}">${t(th.label)}</a></h3><p>${t(th.aide)}</p></li>`).join('\n')}</ul>
${ouvrir(haut)}` });
    page(lg, 'guides/', { titre: `${L.ppT('guides', lg)} — Œnotrack`, description: L.ppT('guidesDesc', lg),
      corps: (haut) => `<h1>${T('guides')}</h1>
<p class="chapo">${T('guidesDesc')}</p>
${themes.map(([th, l]) => `<h2 id="${th.id}">${t(th.label)}</h2>\n<ul class="liens">${l.map((g) => `<li><a href="${g.id}">${t(g.titre)}</a> — ${t(g.resume)}</li>`).join('\n')}</ul>`).join('\n')}
${ouvrir(haut)}` });
    G.forEach((g) => {
      const meme = G.filter((x) => x.theme === g.theme && x.id !== g.id); const th = L.GUIDES_THEMES.find((x) => x.id === g.theme); const images = g.etapes.map((e) => L.guideImage(g.id, e.n));
      page(lg, `guides/${g.id}`, { titre: `${brut(g.titre)} — Œnotrack`, description: `${brut(g.resume)} ${L.ppT('guideDe', lg)}`,
        corps: (haut) => `<nav class="fil"><a href="./#${g.theme}">${t(th.label)}</a></nav>
<h1>${t(g.titre)}</h1>
<p class="chapo">${t(g.resume)}</p>
<ol class="etapes">${g.etapes.map((e, i) => `<li><h2>${t(e.titre)}</h2><p>${t(e.texte)}</p>${images[i] ? `<img src="${haut}${images[i].adresse}" width="${images[i].l}" height="${images[i].h}" loading="lazy" alt="${echap(brut(L.guideImageAlt(brut(e.titre))))}">` : ''}</li>`).join('\n')}</ol>
${images.some(Boolean) ? `<p class="aide">${lg === 'fr' ? t('Images prises avec des données d’exemple.') : t(L.GUIDE_IMAGES_FR)}</p>\n` : ''}${ouvrir(haut, `#guide=${encodeURIComponent(g.id)}`, T('faire'))}
${meme.length ? `<h2>${T('meme')}</h2>\n<ul class="liens">${meme.map((x) => `<li><a href="${x.id}">${t(x.titre)}</a></li>`).join('\n')}</ul>` : ''}` });
    });
  });
  const rels = [...new Set(adresses.map((a) => a[1]))];
  ecrire('pages.css', `${CSS}\n`);
  ecrire('robots.txt', `User-agent: *\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
  ecrire('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${SITE}/</loc></url>\n${adresses.map(([lg, rel]) => `<url><loc>${SITE}/${L.ppChemin(lg, rel)}</loc></url>`).join('\n')}\n</urlset>\n`);
  fs.copyFileSync(path.join(RACINE, 'branding', 'partage', 'partage.png'), path.join(dossier, 'partage.png'));
  return { pages: adresses.length, guides: G.length, rels };
}
module.exports = { DOSSIERS, construire };
if (require.main === module) {
  const dossier = process.argv[2]; if (!dossier) { console.error('Usage : node tools/pages-publiques.cjs DOSSIER'); process.exit(2); }
  const r = construire(path.resolve(dossier)); console.log(`pages publiques : ${r.pages} (${r.guides} guides, ${DOSSIERS.length} langues), robots.txt, sitemap.xml`);
}
