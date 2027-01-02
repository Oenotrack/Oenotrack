// Chemins fermés du site officiel (0.219.0-alpha.1, audit L3a-16) — l'hébergeur (Cloudflare Pages) publie la racine du dépôt : sans rien de plus, le
// code, les essais, les outils et les documents de travail répondent aussi. La liste est dans tools/chemins-fermes.json ; ce programme en fait :
//   - _redirects : « /src/* /absent/page 200 ». L'hébergeur suit ces règles avant de chercher un fichier, « regardless of whether or not an asset
//     matches » ; la page demandée à la place n'existe pas, il rend donc la page 404 la plus proche, avec le code 404 ;
//   - absent/404.html : cette page. Rangée dans un dossier à part, elle ne sert qu'aux chemins fermés : une page 404 à la racine changerait la
//     réponse de toutes les adresses inconnues du site.
// Pourquoi pas une Function (comme functions/api/) : chacune de ses réponses compte dans les 100 000 demandes par jour de l'offre gratuite, partagées
// avec le relais de connexion Google ; et une Function sur trop d'adresses peut couper le site. Les règles de _redirects ne comptent pas, n'exécutent
// rien, et une règle mal comprise laisse seulement son chemin ouvert. Le dépôt étant public, il s'agit de ne pas publier deux fois, pas de cacher.
//   node tools/chemins-fermes.cjs --ecrire DOSSIER   écrit _redirects et absent/404.html (appelé par tools/paquet-web.py)
// 0.222.0-beta.1 : la même page aussi dans app/, guides/ et vendor/. Pendant une livraison, un fichier demandé trop tôt recevait la page d'accueil avec
// l'en-tête « gardé un an » : un relais de l'hébergeur la gardait à la place du fichier (constaté le 31/12/2026). Une réponse 404 n'est jamais gardée.
const fs = require('fs'); const path = require('path');
const LISTE = JSON.parse(fs.readFileSync(path.join(__dirname, 'chemins-fermes.json'), 'utf8'));
const LIMITES = { fixes: 2000, motifs: 100, ligne: 1000 }; // limites de l'hébergeur (documentation relue le 31/12/2026)
// présents dans un dossier de travail, jamais dans le dépôt (.gitignore) : rien à fermer
const LOCAUX = new Set(['.git', '.claude', 'dist', 'node_modules', 'NOTES.md', 'published-fragment.html', 'code-source.zip', '.DS_Store']);
// lus par l'hébergeur, jamais servis
const REGLAGES = new Set(['_headers', '_redirects', '_routes.json']);
// dossiers de fichiers à nom unique : un fichier absent y répond 404, jamais la page d'accueil
const DOSSIERS_404 = ['app', 'guides', 'vendor', 'fr', 'en', 'es', 'it', 'de', 'pt']; // 1.0.0-beta.5 : pages publiques (tools/pages-publiques.cjs)

// adresses exactes d'abord (l'hébergeur le demande), motifs ensuite ; un dossier est fermé avec et sans barre finale
const regles = (L = LISTE) => [...L.fichiers, ...L.dossiers].map((x) => `${x} ${L.vers} 200`).concat(L.dossiers.map((x) => `${x}/* ${L.vers} 200`)).join('\n') + '\n';

const PHRASES = [['fr', 'Cette adresse ne fait pas partie du site.', 'Ouvrir Œnotrack'], ['en', 'This address is not part of the site.', 'Open Œnotrack'], ['es', 'Esta dirección no forma parte del sitio.', 'Abrir Œnotrack'], ['it', 'Questo indirizzo non fa parte del sito.', 'Apri Œnotrack'], ['de', 'Diese Adresse gehört nicht zur Website.', 'Œnotrack öffnen'], ['pt', 'Este endereço não faz parte do site.', 'Abrir o Œnotrack']];
const page = () => `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<meta name="color-scheme" content="light dark">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>404 — Œnotrack</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:36rem;margin:12vh auto;padding:0 1rem}h1{font-size:1.4rem}p{margin:.4rem 0}</style>
</head>
<body>
<main>
<h1>Œnotrack — 404</h1>
${PHRASES.map(([lg, p, a]) => `<p lang="${lg}">${p} <a href="/">${a}</a></p>`).join('\n')}
</main>
</body>
</html>
`;

// ---- lecture d'un _redirects comme le fait l'hébergeur : règles exactes d'abord, puis motifs dans l'ordre ; la première trouvée l'emporte
function lire(texte) {
  const fixes = new Map(); const motifs = []; const erreurs = [];
  String(texte).split('\n').forEach((l, i) => {
    const t = l.replace(/#.*$/, '').trim(); if (!t) return; const [de, vers, code = '302'] = t.split(/\s+/); const n = i + 1;
    if (l.length > LIMITES.ligne) erreurs.push(`ligne ${n} : plus de ${LIMITES.ligne} caractères`);
    if (!/^\//.test(de) || !/^\/(?!\/)/.test(vers || '')) { erreurs.push(`ligne ${n} : deux adresses du site attendues`); return; }
    if (!/^(200|301|302|303|307|308)$/.test(code)) { erreurs.push(`ligne ${n} : code ${code} ignoré par l'hébergeur`); return; }
    if ((de.match(/\*/g) || []).length > 1) { erreurs.push(`ligne ${n} : une seule étoile permise`); return; }
    if (/[*:]/.test(de)) motifs.push({ de, vers, code: +code, re: new RegExp(`^${de.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/:[A-Za-z]\w*/g, '[^/]+')}$`) });
    else { if (motifs.length) erreurs.push(`ligne ${n} : adresse exacte après un motif`); if (!fixes.has(de)) fixes.set(de, { de, vers, code: +code }); }
  });
  if (fixes.size > LIMITES.fixes) erreurs.push(`${fixes.size} adresses exactes, ${LIMITES.fixes} au plus`); if (motifs.length > LIMITES.motifs) erreurs.push(`${motifs.length} motifs, ${LIMITES.motifs} au plus`);
  return { fixes, motifs, erreurs, regle: (p) => fixes.get(p) || motifs.find((m) => m.re.test(p)) || null };
}
// la racine du dépôt et les fichiers du site construit, face aux règles : tout ce qui n'est pas du site est fermé, rien du site ne l'est
function controler({ racine, site, texte }) {
  const R = lire(texte); const pb = R.erreurs.map((x) => `_redirects, ${x}`); const S = new Set(site); const dossiers = new Set(site.filter((x) => x.includes('/')).map((x) => x.split('/')[0]));
  // copies de documents mises dans le paquet pour un autre hébergement : fermées sur le site officiel, exprès
  const voulus = new Set(LISTE.fichiers.map((x) => x.slice(1)));
  site.filter((f) => !REGLAGES.has(f) && !voulus.has(f)).forEach((f) => { const adresses = f === 'index.html' ? ['/', '/index.html'] : [`/${f}`, ...(/\.html$/.test(f) ? [`/${f.replace(/\.html$/, '')}`] : [])]; const a = adresses.find((x) => R.regle(x)); if (a) pb.push(`${a} : fichier du site fermé par « ${R.regle(a).de} »`); });
  ['/api/google-jeton', '/api/certificat-bio', '/api/signalement'].forEach((a) => { if (R.regle(a)) pb.push(`${a} : relais fermé par « ${R.regle(a).de} »`); });
  [...R.fixes.values(), ...R.motifs].filter((x) => x.code === 200).forEach((x) => { const v = x.vers.slice(1); if (S.has(v) || S.has(`${v}.html`) || fs.existsSync(path.join(racine, v))) pb.push(`${x.de} : l'adresse ${x.vers} existe, elle doit manquer pour répondre 404`); if (!S.has(`${v.split('/')[0]}/404.html`)) pb.push(`${x.de} : aucune page 404 à côté de ${x.vers}`); });
  fs.readdirSync(racine, { withFileTypes: true }).forEach((x) => {
    if (LOCAUX.has(x.name) || REGLAGES.has(x.name) || LISTE.ouverts.includes(x.name) || S.has(x.name) || dossiers.has(x.name)) return;
    if (!R.regle(x.isDirectory() ? `/${x.name}/x` : `/${x.name}`)) pb.push(`${x.name} : à la racine du dépôt, donc publié, sans faire partie du site — l'ajouter à tools/chemins-fermes.json`);
  });
  return pb;
}
module.exports = { LISTE, DOSSIERS_404, regles, page, lire, controler, LIMITES };
if (require.main === module) {
  const [, , quoi, dossier] = process.argv; if (quoi !== '--ecrire' || !dossier) { console.error('Usage : node tools/chemins-fermes.cjs --ecrire DOSSIER'); process.exit(2); }
  const t = regles(); const R = lire(t); if (R.erreurs.length) { console.error(R.erreurs.join('\n')); process.exit(1); }
  fs.rmSync(path.join(dossier, 'absent'), { recursive: true, force: true }); fs.mkdirSync(path.join(dossier, 'absent'), { recursive: true });
  fs.writeFileSync(path.join(dossier, '_redirects'), t); fs.writeFileSync(path.join(dossier, 'absent', '404.html'), page());
  DOSSIERS_404.filter((x) => fs.existsSync(path.join(dossier, x))).forEach((x) => fs.writeFileSync(path.join(dossier, x, '404.html'), page()));
  console.log(`chemins fermés du site : ${LISTE.fichiers.length} fichiers et ${LISTE.dossiers.length} dossiers (404, sans programme de l'hébergeur)`);
}
