#!/usr/bin/env node
// Page publiée = sources ? (0.205.0-alpha.1, audit L3a-07) — le site sert les fichiers de la racine du dépôt, recopiés à chaque livraison : un
// fichier de 20 Mo où un changement ne se voit pas à la relecture. Ce contrôle compare, octet par octet, ce que les sources construisent
// (node build.mjs puis python3 tools/paquet-web.py → dist/web/oenotrack-web/) avec la racine : page, service worker, pages fixes, icônes,
// réglages, programme et langues (app/), bibliothèques et polices de vendor/ ; il signale aussi un fichier de site que rien ne construit (page ou script ajouté à la main).
// La construction redonne les mêmes octets (outils à versions figées, logo au repos dans tools/pages-statiques.mjs).
// Usage : node tools/verifier-publication.cjs [racine] [dossier construit]   — code de sortie 1 s'il y a une différence.
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const FERMES = require('./chemins-fermes.cjs');
const IGNORES = new Set(['README.md', 'CHANGELOG.md', 'LICENCE.txt', 'code-source.zip']); // copies de documents du dépôt, archive des sources (jamais à la racine)
const A_LA_RACINE = new Set(['build.mjs', 'package.json', 'package-lock.json']); // outils du dépôt, pas des pages du site
const SERVIS = /\.(html?|m?js|css|wasm|svg|json|webmanifest|xml)$/i;
const { DOSSIERS: PUBLIQUES } = require('./pages-publiques.cjs'); // 1.0.0-beta.5
const empreinte = (o) => crypto.createHash('sha256').update(o).digest('hex');
const lister = (dossier, sous = '') => (fs.existsSync(path.join(dossier, sous)) ? fs.readdirSync(path.join(dossier, sous), { withFileTypes: true }).flatMap((x) => { const r = sous ? `${sous}/${x.name}` : x.name; return x.isDirectory() ? lister(dossier, r) : [r]; }).sort() : []);
// où la première différence se trouve, en clair (la page tient sur quelques très longues lignes)
function ecart(nom, a, b) {
  let i = 0; const n = Math.min(a.length, b.length); while (i < n && a[i] === b[i]) i += 1; const autour = (o) => JSON.stringify(o.subarray(Math.max(0, i - 40), i + 60).toString('utf8'));
  const debut = a.indexOf('<!--oenotrack:debut-->'); const zone = nom !== 'index.html' || debut < 0 ? '' : i < debut ? ' (en-tête ou accueil sans JavaScript)' : ' (programme de l’application)';
  return `${nom} : ${b.length} octets publiés, ${a.length} construits ; première différence à l'octet ${i}${zone}\n    construit : ${autour(a)}\n    publié    : ${autour(b)}`;
}
function comparer(racine, construit) {
  const pb = []; const F = lister(construit).filter((r) => !IGNORES.has(r)); if (!F.includes('index.html') || !F.includes('sw.js')) return { n: 0, problemes: [`rien à comparer dans ${construit} : lancez d'abord node build.mjs puis python3 tools/paquet-web.py`] };
  F.forEach((r) => {
    const p = path.join(racine, r); if (!fs.existsSync(p)) { pb.push(`${r} : construit, mais absent de la racine`); return; }
    const a = fs.readFileSync(path.join(construit, r)); const b = fs.readFileSync(p); if (empreinte(a) !== empreinte(b)) pb.push(ecart(r, a, b));
  });
  const connus = new Set(F);
  // app/ (0.208.0-alpha.1) : un fichier d'une version précédente resté là est signalé aussi (à retirer)
  [...lister(racine, 'vendor'), ...lister(racine, 'app'), ...lister(racine, 'absent'), ...lister(racine, 'guides'), ...PUBLIQUES.flatMap((x) => lister(racine, x))].forEach((r) => { if (!connus.has(r)) pb.push(`${r} : servi par le site, mais construit par aucune source`); });
  fs.readdirSync(racine, { withFileTypes: true }).filter((x) => x.isFile() && SERVIS.test(x.name) && !connus.has(x.name) && !A_LA_RACINE.has(x.name)).forEach((x) => pb.push(`${x.name} : servi par le site, mais construit par aucune source`));
  // 0.219.0-alpha.1 (audit L3a-16) : tout ce qui est à la racine sans être du site est fermé par _redirects, et rien du site ne l'est
  if (F.includes('_redirects')) pb.push(...FERMES.controler({ racine, site: F, texte: fs.readFileSync(path.join(construit, '_redirects'), 'utf8') }));
  return { n: F.length, problemes: pb };
}
if (require.main === module) {
  const racine = path.resolve(process.argv[2] || path.join(__dirname, '..')); const construit = path.resolve(process.argv[3] || path.join(racine, 'dist', 'web', 'oenotrack-web'));
  const r = comparer(racine, construit);
  if (!r.problemes.length) { console.log(`Publication : les ${r.n} fichiers du site sont ceux que les sources construisent (index.html : ${empreinte(fs.readFileSync(path.join(racine, 'index.html'))).slice(0, 16)}…).`); process.exit(0); }
  console.error(`Publication : ${r.problemes.length} différence(s) entre le site (racine du dépôt) et les sources.\n${r.problemes.slice(0, 30).map((x) => `  ✗ ${x}`).join('\n')}`);
  console.error('Livraison oubliée ? Refaire node build.mjs et python3 tools/paquet-web.py, puis vider app/, vendor/ et absent/ à la racine et y recopier le contenu de dist/web/oenotrack-web/. Sinon : le fichier de la racine a été changé à la main, ne publiez pas.');
  process.exit(1);
}
module.exports = { comparer };
