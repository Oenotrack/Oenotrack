// Compilation : concatène src/*.js(x) → compile le JSX (esbuild) → injecte dans src/head.html → dist/cuverie.html
// Options (0.29.0-alpha.1) :
//   --dev              code lisible (non compacté), pour déboguer ; par défaut le code est compacté (espaces, syntaxe, noms locaux), les noms
//                      globaux restent intacts (les tests et la console appellent les fonctions par leur nom)
//   --source           joint le code source JSX complet dans la page (bloc <script type="text/plain" id="jsx-source">) ; par défaut
//                      il n'est plus joint : le code source est publié à part (code-source.zip du paquet web, dépôt GitHub)
//   --sortie=chemin    fichier produit (défaut : dist/cuverie.html)
//   --silencieux       n'affiche que les erreurs
// 0.208.0-alpha.1 : construit aussi, sauf avec --dev, --source ou --sortie, la page du site et ses fichiers à part dans dist/site/ (page.html,
// app/, fichiers.json), repris par tools/paquet-web.py ; le fichier seul reste complet, en une page
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import crypto from 'crypto';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
// 0.206.0-alpha.1 (audit L8-13) : dossier des outils au choix (OENOTRACK_OUTILS, comme tools/lier-outils.cjs) — ni droits d'administrateur ni chemin en dur
const NM = path.resolve(process.env.OENOTRACK_OUTILS || '/opt/npm-tools/node_modules');
const esbuild = require(path.join(NM, 'esbuild'));

const args = process.argv.slice(2); const opt = (n) => args.includes(`--${n}`); const val = (n) => { const a = args.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
const inconnues = args.filter((a) => !/^--(dev|source|silencieux|sortie=.+)$/.test(a)); if (inconnues.length) { console.error(`Option inconnue : ${inconnues.join(' ')} (options : --dev, --source, --sortie=chemin, --silencieux)`); process.exit(2); }
const dev = opt('dev'); const avecSource = opt('source'); const silencieux = opt('silencieux');
const dir = path.dirname(new URL(import.meta.url).pathname);
const srcDir = path.join(dir, 'src'); const distDir = path.join(dir, 'dist'); fs.mkdirSync(distDir, { recursive: true });
const sortie = val('sortie') ? path.resolve(val('sortie')) : path.join(distDir, 'cuverie.html');
const files = fs.readdirSync(srcDir).filter(f => /\.(js|jsx)$/.test(f)).sort();
let jsx = '';
for (const f of files) jsx += `\n// ===== ${f} =====\n` + fs.readFileSync(path.join(srcDir, f), 'utf8') + '\n';

fs.writeFileSync(path.join(distDir, 'app.src.jsx'), jsx);
let out;
try {
  out = esbuild.transformSync(jsx, { loader: 'jsx', jsx: 'transform', target: 'es2019', legalComments: 'none', charset: 'utf8',
    ...(dev ? { minify: false } : { minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: true }) });
// 0.38.0-alpha.3 : minifyIdentifiers ne raccourcit que les noms LOCAUX (le code est un script, pas un module : fonctions et constantes
// globales gardent leur nom, les tests et la console les appellent toujours) — environ 100 Ko de moins
} catch (e) {
  console.error('ERREUR DE COMPILATION'); console.error(e.errors ? e.errors.map(x => `${x.location ? x.location.line + ':' + x.location.column : ''} ${x.text}`).join('\n') : e);
  process.exit(1);
}
fs.writeFileSync(path.join(distDir, 'app.js'), out.code);

// 0.38.0-alpha.1 : Tailwind précompilé (plus de compilateur chargé depuis un CDN à l'ouverture) et bibliothèques vérifiées
// (empreintes de src/16r-bibliotheques.js comparées aux paquets npm installés : la construction s'arrête si l'une ne correspond plus)
const bibTexte = fs.readFileSync(path.join(srcDir, '16r-bibliotheques.js'), 'utf8');
const BIB = JSON.parse(bibTexte.slice(bibTexte.indexOf('{', bibTexte.indexOf('/*BIB-DEBUT*/')), bibTexte.lastIndexOf('}', bibTexte.indexOf('/*BIB-FIN*/')) + 1));
const bibFichier = (b) => path.join(NM, b.npm.replace(/@[^@/]+$/, ''), b.fichier);
const bibPb = [];
for (const [nom, b] of Object.entries(BIB)) {
  const f = bibFichier(b); if (!fs.existsSync(f)) { bibPb.push(`${nom} : ${f} absent (npm install ${b.npm})`); continue; }
  const v = JSON.parse(fs.readFileSync(path.join(NM, b.npm.replace(/@[^@/]+$/, ''), 'package.json'), 'utf8')).version; if (`${b.npm.replace(/@[^@/]+$/, '')}@${v}` !== b.npm) bibPb.push(`${nom} : version ${v} installée, ${b.npm} attendue`);
  const o = fs.readFileSync(f); const h = `sha384-${crypto.createHash('sha384').update(o).digest('base64')}`; if (h !== b.sri) bibPb.push(`${nom} : empreinte ${h} ≠ ${b.sri}`);
  if (b.sha256 && `sha256-${crypto.createHash('sha256').update(o).digest('base64')}` !== b.sha256) bibPb.push(`${nom} : empreinte SHA-256 différente`);
}
if (bibPb.length) { console.error('BIBLIOTHÈQUES NON VÉRIFIÉES\n' + bibPb.join('\n')); process.exit(1); }
const TW_CONFIG = {
  content: [{ raw: jsx, extension: 'jsx' }, { raw: fs.readFileSync(path.join(srcDir, 'head.html'), 'utf8'), extension: 'html' }],
  theme: { extend: {
    colors: { bg: 'var(--bg)', surface: 'var(--surface)', surface2: 'var(--surface2)', ink: 'var(--ink)', ink2: 'var(--ink2)', line: 'var(--line)', accent: 'var(--accent)', accentSoft: 'var(--accentSoft)', accentInk: 'var(--accentInk)', gold: 'var(--gold)', goldSoft: 'var(--goldSoft)', ok: 'var(--ok)', okSoft: 'var(--okSoft)', warn: 'var(--warn)', warnSoft: 'var(--warnSoft)', bad: 'var(--bad)', badSoft: 'var(--badSoft)', qconv: 'var(--qconv)', qbio: 'var(--qbio)', qdem: 'var(--qdem)' },
    borderColor: { DEFAULT: 'var(--line)' },
    fontFamily: { display: ['"Barlow Condensed"', 'Arial Narrow', 'sans-serif'], sans: ['Barlow', 'system-ui', 'sans-serif'], mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'], serif: ['Georgia', 'serif'] },
  } },
};
const twReq = createRequire(fs.realpathSync(path.join(NM, 'tailwindcss', 'package.json')));
const twCss = (await twReq('postcss')([twReq('tailwindcss')(TW_CONFIG)]).process('@tailwind base;@tailwind components;@tailwind utilities;', { from: undefined })).css;
const twMin = esbuild.transformSync(twCss, { loader: 'css', minify: true, legalComments: 'none' }).code;
let head = fs.readFileSync(path.join(srcDir, 'head.html'), 'utf8');
// 0.206.0-alpha.1 (audit L6a-16) : les tailles de texte écrites en pixels deviennent des rem (même taille à l'écran par défaut) — la page suit la
// taille de police choisie dans le navigateur ou l'appareil. Restent en pixels : ce qui s'imprime (rapports, fiches, étiquettes, @media print),
// les dessins du plan et des graphiques (texte placé au pixel) et les petites pastilles dont la hauteur est fixe.
const PX_GARDE = /\.report|\.fiche|\.fiche-|@page|--plan-z|\.plan-vif|\.plan-propose|\.dg-viz|\bsvg\b|text-anchor|\.bb-|\.pastille|\.etiq|\.bon|\.planpage|\.ppl|impression-zone/;
const pxEnRem = (css) => { let print = 0; return css.split('\n').map((l) => {
  const ouvre = (l.match(/\{/g) || []).length - (l.match(/\}/g) || []).length; if (print) { print = Math.max(0, print + ouvre); return l; } if (/@media print/.test(l)) { print = Math.max(0, ouvre); return l; }
  if (PX_GARDE.test(l)) return l; const rem = (n) => `${+(Number(n) / 16).toFixed(5)}rem`;
  return l.replace(/font-size:(\d+(?:\.\d+)?)px/g, (m, n) => `font-size:${rem(n)}`).replace(/(font:[^;{}]*?)(\d+(?:\.\d+)?)px(\/\d+(?:\.\d+)?px)?/g, (m, a, n, h) => (h ? m : `${a}${rem(n)}`));
}).join('\n'); };
head = head.replace(/<style[^>]*>[\s\S]*?<\/style>/g, (b) => pxEnRem(b));
head = head.replace('/*__TAILWIND__*/', () => twMin.replace(/<\/style/gi, '<\\/style'));
// 0.207.0-alpha.1 (thèmes) : taille du texte réglable — toute taille de texte fixe (px, rem) de la feuille de style est multipliée par --txt
// (1 par défaut ; 1 dans un rapport, une fiche et à l'impression, dont la taille est celle du papier) ; les tailles relatives (em) suivent seules
const texteEchelle = (css) => css.replace(/(font-size:|font:(?:[^;{}()]*?\s)?)(\d*\.?\d+(?:px|rem))/g, (m, a, t) => `${a}calc(${t}*var(--txt,1))`).replace(/(font-size:calc\([^;{}]*?var\(--txt,1\)\);line-height:)(\d*\.?\d+(?:px|rem))/g, (m, a, t) => `${a}calc(${t}*var(--txt,1))`);
head = head.replace(/<style[^>]*>[\s\S]*?<\/style>/g, texteEchelle);
for (const [nom, b] of Object.entries(BIB)) head = head.split(`__SRI_${nom}__`).join(b.sri);
const safe = s => s.replace(/<\/script/gi, '<\\/script');
// 0.214.0-alpha.1 : langue de l'appareil connue dès l'ouverture de la page (chargement, message de secours) — la règle de 17b-langues.js, reprise
// telle quelle ici et par l'écran de chargement du site ; clés de la base lues dans 10-core.js (une base présente garde le français)
const lireSrc = (f) => fs.readFileSync(path.join(srcDir, f), 'utf8');
const extrait = (t, a, b, quoi) => { const i = t.indexOf(a); const j = t.indexOf(b, i); if (i < 0 || j < 0) { console.error(`ERREUR : ${quoi} introuvable`); process.exit(1); } return t.slice(t.indexOf('\n', t.indexOf('*/', i)) + 1, j); };
const LANGUE_BLOC = extrait(lireSrc('17b-langues.js'), '/*LANGUE-DEBUT', '/*LANGUE-FIN*/', 'langue au démarrage (17b-langues.js)');
const CLES_BASE = [...lireSrc('10-core.js').matchAll(/^const (?:STORAGE_KEY|OLD_STORAGE_KEYS) = (.+?);/gm)].flatMap((m) => [].concat(new Function(`return ${m[1]};`)())); if (CLES_BASE.length < 2) { console.error('ERREUR : clés de la base introuvables (10-core.js)'); process.exit(1); }
for (const [repere, valeur] of [['/*__LANGUE_APPAREIL__*/', LANGUE_BLOC], ['/*__CLES_BASE__*/[]', JSON.stringify(CLES_BASE)]]) { if (head.split(repere).length !== 2) { console.error(`ERREUR : repère ${repere} attendu une fois dans head.html`); process.exit(1); } head = head.replace(repere, () => valeur); }
// 0.206.0-alpha.1 (audit L8-16) : version et empreinte de cette construction (programme et styles), dites dans le détail d'une erreur — la même
// source redonne la même empreinte, donc le même code compacté : la position d'une erreur se retrouve
const versionApp = (/const APP_VERSION = '([^']+)'/.exec(jsx) || [])[1] || '?';
if (!head.includes('__CONSTRUCTION__')) { console.error('ERREUR : repère __CONSTRUCTION__ absent de head.html'); process.exit(1); }
head = head.replace('__CONSTRUCTION__', () => `${versionApp} · ${crypto.createHash('sha256').update(out.code).update(head).digest('hex').slice(0, 12)}`);
const headSite = head; // même en-tête pour le site, avant le programme
// 0.209.0-alpha.1 : index du code pour « Comment faire ? » (tools/aide-index.cjs) — fichier à part pour le site, compressé dans la page pour le fichier seul
const indexAide = require('./tools/aide-index.cjs').extraire(files, (f) => fs.readFileSync(path.join(srcDir, f), 'utf8'));
const aideSeul = `<script type="text/plain" id="aide-code">${zlib.deflateRawSync(Buffer.from(JSON.stringify(indexAide), 'utf8'), { level: 9 }).toString('base64')}</script>`;
head = head.replace('/*__APPJS__*/', () => safe(out.code)).replace('<!--__JSXSRC__-->', () => aideSeul + (avecSource ? `<script type="text/plain" id="jsx-source">\n${safe(jsx)}\n</script>` : ''));
// 0.58.0-alpha.2 (audit A6) : politique de sécurité du contenu du fichier seul (dist/cuverie.html) — scripts de la page (empreintes SHA-256 des
// scripts en ligne), bibliothèques de jsDelivr /npm/ (vérifiées par leur empreinte), connexion Google, modules vérifiés importés depuis la mémoire
// (blob:) ; connexions limitées aux services d'Œnotrack (comme tools/paquet-web.py, qui remplace cette balise par la politique du site).
// Le harnais de tests (test/ui.mjs) retire la balise, comme les attributs integrity (copies de test servies sur http://app.test/).
// 0.92.0-alpha.1 (audit S-m15) : jsDelivr limité aux paquets et versions exactes de BIB_TABLE (avant : tout /npm/, donc n'importe quel paquet
// npm exécutable en cas d'injection) — un chemin qui finit par « / » vaut pour tout ce qu'il contient
const CSP_CDN = [...new Set(Object.values(BIB).map((b) => `https://cdn.jsdelivr.net/npm/${b.npm}/`))].sort();
const CSP_CONNECT = ["'self'", 'blob:', 'data:', ...CSP_CDN, 'https://api.anthropic.com', 'https://api.openai.com', 'https://generativelanguage.googleapis.com', 'https://api.mistral.ai', 'https://openrouter.ai',
  'https://www.googleapis.com', 'https://oauth2.googleapis.com', 'https://accounts.google.com', 'https://graph.microsoft.com', 'https://login.microsoftonline.com', 'https://login.live.com',
  'https://api.onedrive.com', 'https://*.sharepoint.com', 'https://*.1drv.com', 'https://*.livefilestore.com', 'https://*.microsoftpersonalcontent.com',
  'https://api.dropboxapi.com', 'https://content.dropboxapi.com', 'https://*.dropboxusercontent.com',
  'http://localhost:11434', 'http://localhost:1234', 'http://127.0.0.1:11434', 'http://127.0.0.1:1234', 'https://cadastre.s3.rbx.io.cloud.ovh.net', 'https://data.geopf.fr', 'https://opendata.agencebio.org' /* 0.215.0-alpha.1 : certification bio d'un opérateur */];
const cspHashes = [...new Set([...head.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${crypto.createHash('sha256').update(m[1], 'utf8').digest('base64')}'`))].sort();
const cspFichier = ["default-src 'self'", `script-src 'self' ${cspHashes.join(' ')} 'wasm-unsafe-eval' blob: ${CSP_CDN.join(' ')} https://accounts.google.com/gsi/client`, "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com/gsi/style", "font-src 'self' data: https://fonts.gstatic.com", "img-src 'self' data: blob:", "media-src 'self' blob:",
  `connect-src ${CSP_CONNECT.join(' ')}`, "frame-src 'self' blob: https://accounts.google.com", "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join('; ');
head = head.replace('<title>Œnotrack</title>', () => `<title>Œnotrack</title>\n<meta http-equiv="Content-Security-Policy" content="${cspFichier}">`);
if (!head.includes('http-equiv="Content-Security-Policy"')) { console.error('ERREUR : balise de la politique de sécurité (CSP) non insérée (titre de head.html changé ?)'); process.exit(1); }
fs.writeFileSync(sortie, head);
// 0.208.0-alpha.1 (audit L8-02, L8-04, L8-05) : le site — une petite page et des fichiers à part nommés par leur empreinte (tools/site-fichiers.cjs),
// lancés par tools/demarrage-modele.js. Le code est compacté fichier par fichier avec les mêmes réglages que le fichier seul.
// 0.203.0-alpha.1 : l'hébergeur refuse un fichier de plus de 25 Mio — s'arrêter à 24,5 ; budget par fichier (tools/taille-page.json, aussi lu par
// paquet-web.py) : dépassé, c'est dit. Le fichier seul n'est pas hébergé : sa taille est seulement donnée.
const TAILLE = JSON.parse(fs.readFileSync(path.join(dir, 'tools', 'taille-page.json'), 'utf8')); const MIO = 1048576; const mio = (n) => (n / MIO).toFixed(1).replace('.', ',');
const publiee = !dev && !avecSource && !val('sortie'); let site = null;
if (publiee) {
  const SITE = require('./tools/site-fichiers.cjs'); const siteDir = path.join(distDir, 'site'); const lire = (f) => fs.readFileSync(path.join(srcDir, f), 'utf8');
  const compacter = (t) => esbuild.transformSync(t, { loader: 'jsx', jsx: 'transform', target: 'es2019', legalComments: 'none', charset: 'utf8', minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: true }).code;
  const lib = (nom) => [nom, `vendor/${BIB[nom].local}`, BIB[nom].sri, fs.statSync(bibFichier(BIB[nom])).size]; const ligne = (x) => [x.nom, `app/${x.fichier}`, x.sri, x.octets];
  const version = /const APP_VERSION = '([^']+)'/.exec(lire('10-core.js'))[1]; const D = { ...SITE.decouper(files, lire, compacter), aide: SITE.nommer('aide', `OENOTRACK_DEMARRAGE.ranger("aide",${JSON.stringify(indexAide).replace(/\u2028|\u2029/g, ' ')});\n`) };
  const F = { v: version, programme: [lib('react'), lib('reactDom'), ...D.donnees.map(ligne), ligne(D.moteur), ligne(D.interface)], langues: Object.fromEntries(Object.entries(D.langues).map(([k, L]) => [k, L.map(ligne)])), aide: ligne(D.aide) };
  const demarrage = compacter(fs.readFileSync(path.join(dir, 'tools', 'demarrage-modele.js'), 'utf8').replace('__LANGUE__', () => LANGUE_BLOC).replace('__CLES_BASE__', () => JSON.stringify(CLES_BASE)).replace('__FICHIERS__', () => JSON.stringify(F)));
  let page = headSite.replace(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/react(?:-dom)?@[^>]+><\/script>\n/g, '').replace('/*__APPJS__*/', () => safe(demarrage)).replace('<!--__JSXSRC__-->', '');
  if (/<script src=/.test(page) || /__[A-Z]+__/.test(demarrage)) { console.error('ERREUR : page du site incomplète (head.html ou tools/demarrage-modele.js changé ?)'); process.exit(1); }
  const T = SITE.tous(D); const poids = [['page', Buffer.byteLength(page, 'utf8')], ...T.map((x) => [x.nom, x.octets])];
  for (const [nom, pesee] of poids) {
    if (pesee > TAILLE.arretMio * MIO) { console.error(`ERREUR : « ${nom} » pèse ${mio(pesee)} Mio — l’hébergeur du site refuse un fichier de plus de ${TAILLE.limiteMio} Mio (arrêt à ${String(TAILLE.arretMio).replace('.', ',')} Mio).`); process.exit(1); }
    const budget = TAILLE.budgetsMio[nom.replace(/-.*$/, '')] || TAILLE.budgetsMio.donnees; if (pesee > budget * MIO) console.error(`ATTENTION : « ${nom} » pèse ${mio(pesee)} Mio, plus que son budget de ${String(budget).replace('.', ',')} Mio : l’ouverture du site s’alourdit, à découper ou alléger (tools/site-fichiers.cjs).`);
  }
  fs.rmSync(siteDir, { recursive: true, force: true }); fs.mkdirSync(path.join(siteDir, 'app'), { recursive: true });
  T.forEach((x) => fs.writeFileSync(path.join(siteDir, 'app', x.fichier), x.code)); fs.writeFileSync(path.join(siteDir, 'page.html'), page);
  // le paquet vérifie qu'il assemble bien ce que cette construction a écrit
  fs.writeFileSync(path.join(siteDir, 'fichiers.json'), JSON.stringify({ version, seul: crypto.createHash('sha256').update(head, 'utf8').digest('hex'), page: crypto.createHash('sha256').update(page, 'utf8').digest('hex'), fichiers: T.map((x) => ({ nom: x.nom, fichier: `app/${x.fichier}`, sri: x.sri, octets: x.octets, ...(x === D.aide ? { apres: true } : {}) })) }, null, 1));
  site = { n: T.length, poids };
}
if (!silencieux) {
  const ko = (n) => `${(n / 1024).toFixed(0)} Ko`; const gz = zlib.gzipSync(Buffer.from(head, 'utf8'), { level: 9 }).length;
  console.log('OK', files.length, 'fichiers;', ko(Buffer.byteLength(head, 'utf8')), `(${ko(gz)} compressé pour le réseau)`, dev ? '· lisible (--dev)' : '· compacté', avecSource ? '· source jointe' : '', '→', path.relative(process.cwd(), sortie) || sortie);
  if (site) { const [nom, max] = site.poids.reduce((a, b) => (b[1] > a[1] ? b : a)); console.log('OK site : page de', ko(site.poids[0][1]), 'et', site.n, 'fichiers à part ; le plus gros,', `« ${nom} », ${mio(max)} Mio : marge ${mio(TAILLE.limiteMio * MIO - max)} Mio avant la limite de l’hébergeur → dist/site`); }
}
