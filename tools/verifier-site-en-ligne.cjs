#!/usr/bin/env node
// Site en ligne = dépôt ? (0.211.0-alpha.1, reste de l'audit général L3a-07) — chaque fichier servi par le site officiel est comparé, octet par
// octet, à celui de la racine du dépôt (branche principale). verifier-publication.cjs compare déjà la racine aux sources ; ce contrôle ferme
// la dernière porte : un hébergeur ou un compte qui servirait autre chose que le dépôt. Lancé chaque semaine par .github/workflows/veille.yml.
// 0.219.0-alpha.1 (audit L3a-16) : il contrôle aussi que les chemins fermés (tools/chemins-fermes.json) répondent 404 et que les relais de functions/api/
// répondent toujours. À lancer sur l'adresse de préversion de la demande de fusion AVANT de fusionner, puis sur le site officiel juste après.
// 0.224.0-beta.1 : tant qu'une livraison n'est pas partout, un centre de l'hébergeur resté sur l'ancienne peut rendre la page d'accueil à la place d'un
// fichier neuf, et la garder un an sous cette adresse (arrivé le 31/12/2026 : c'est ce contrôle, lancé trop tôt, qui l'avait demandée). Les vraies
// adresses ne sont donc demandées qu'après deux passages justes, à trente secondes, sur des adresses propres au contrôle (« ?controle=… »).
// Usage : node tools/verifier-site-en-ligne.cjs [adresse du site] [racine]   — code de sortie 1 s'il y a une différence.
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const SITE = (process.argv[2] || 'https://oenotrack.pages.dev').replace(/\/+$/, ''); const RACINE = path.resolve(process.argv[3] || path.join(__dirname, '..'));
const SERVIS = /\.(html?|m?js|css|wasm|svg|json|webmanifest|ico|png|woff2?|gz|xml)$/i; const HORS = new Set(['package.json', 'package-lock.json', 'build.mjs']);
const empreinte = (o) => crypto.createHash('sha256').update(o).digest('hex');
const lister = (sous) => (fs.existsSync(path.join(RACINE, sous)) ? fs.readdirSync(path.join(RACINE, sous), { withFileTypes: true }).flatMap((x) => { const r = `${sous}/${x.name}`; return x.isDirectory() ? lister(r) : [r]; }) : []);
const fichiers = [...fs.readdirSync(RACINE, { withFileTypes: true }).filter((x) => x.isFile() && SERVIS.test(x.name) && !HORS.has(x.name)).map((x) => x.name), ...lister('app'), ...lister('vendor'), ...lister('absent'), ...lister('guides'), ...require('./pages-publiques.cjs').DOSSIERS.flatMap((x) => lister(x))];
const adresse = (r) => `${SITE}/${r === 'index.html' ? '' : r.split('/').map(encodeURIComponent).join('/')}`;
async function lire(url) {
  let der = ''; for (let k = 0; k < 3; k += 1) { try { const c = new AbortController(); const m = setTimeout(() => c.abort(), 60000); const r = await fetch(url, { signal: c.signal, cache: 'no-store' }); if (r.status === 200) { const o = Buffer.from(await r.arrayBuffer()); clearTimeout(m); return { o, centre: `${(r.headers.get('cf-ray') || '').split('-').pop()}${r.headers.get('cf-cache-status') === 'HIT' ? ', copie gardée' : ''}` }; } clearTimeout(m); der = `réponse ${r.status}`; if (r.status === 404) break; } catch (e) { der = e.message; } await new Promise((s) => setTimeout(s, 1500 * (k + 1))); }
  return { erreur: der };
}
// un vrai fichier du dépôt par chemin fermé (celui d'un dossier : le premier trouvé), demandé tel quel ; en ligne avant la livraison des règles : rien à dire
const FERMES = require('./chemins-fermes.cjs').LISTE; const reglesLa = fs.existsSync(path.join(RACINE, '_redirects'));
const premier = (d) => { const L = fs.readdirSync(path.join(RACINE, d), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)); const f = L.find((x) => x.isFile()); if (f) return `${d}/${f.name}`; for (const x of L) { const r = premier(`${d}/${x.name}`); if (r) return r; } return ''; };
const fermes = reglesLa ? [...FERMES.fichiers, ...FERMES.dossiers.filter((d) => fs.existsSync(path.join(RACINE, d))).flatMap((d) => [d, premier(d)])].filter(Boolean) : [];
async function statut(p) { for (let k = 0; k < 3; k += 1) { try { const r = await fetch(`${SITE}${p}`, { signal: AbortSignal.timeout(30000), cache: 'no-store', redirect: 'manual' }); await r.arrayBuffer(); return { s: r.status, type: r.headers.get('content-type') || '' }; } catch (e) { await new Promise((x) => setTimeout(x, 1500 * (k + 1))); } } return { s: 0, type: '' }; }
const relais = () => { try { const c = JSON.parse(fs.readFileSync(path.join(RACINE, 'config.json'), 'utf8')); return [c.google, c.traces, c.signalement].map((x) => x && x.relais).filter(Boolean); } catch (e) { return []; } };
async function chemins() {
  const pb = []; for (const p of fermes) { const r = await statut(`${p}?${Date.now().toString(36)}`); // adresse neuve : la mémoire de l'hébergeur garde plusieurs heures une réponse d'avant
    if (r.s !== 404) pb.push(`${p} : réponse ${r.s || 'aucune'}, 404 attendue`); }
  // une demande simple (GET) : le relais la refuse lui-même, en JSON ; une page à la place = il n'est plus en service (ou le quota du jour est épuisé)
  for (const p of relais()) { const r = await statut(`/${p}`); if (r.s !== 405 || !/json/.test(r.type)) pb.push(`/${p} : le relais ne répond plus (réponse ${r.s || 'aucune'}, ${r.type || 'sans type'})`); }
  return pb;
}
const PAUSE = Number(process.env.OENOTRACK_CONTROLE_PAUSE_MS || 30000); const ESSAIS = 12;
async function livre() {
  const L = fichiers.filter((r) => r === 'index.html' || r.startsWith('app/')); let justes = 0; let faux = [];
  for (let k = 0; k < ESSAIS && justes < 2; k += 1) {
    if (k) await new Promise((x) => setTimeout(x, PAUSE)); const cle = `controle=${Date.now().toString(36)}${k}`; faux = []; const file = L.slice();
    await Promise.all(Array.from({ length: 8 }, async () => { for (;;) { const r = file.shift(); if (!r) return; const x = await lire(`${adresse(r)}?${cle}`); if (x.erreur || empreinte(x.o) !== empreinte(fs.readFileSync(path.join(RACINE, r)))) faux.push(r); } }));
    justes = faux.length ? 0 : justes + 1;
  }
  return justes >= 2 ? [] : faux.length ? faux : ['deux passages justes de suite'];
}
(async () => {
  if (!fichiers.includes('index.html')) { console.error(`Rien à comparer dans ${RACINE}.`); process.exit(1); }
  const attente = await livre();
  if (attente.length) { console.error(`Site en ligne : la version du dépôt n'est pas (encore) livrée partout, vraies adresses non demandées.\n${attente.slice(0, 10).map((x) => `  … ${x}`).join('\n')}`); process.exit(1); }
  const ecarts = []; const muets = []; const file = fichiers.slice(); let n = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { for (;;) { const r = file.shift(); if (!r) return; const x = await lire(adresse(r)); n += 1; if (x.erreur) muets.push(`${r} : ${x.erreur}`); else { const a = fs.readFileSync(path.join(RACINE, r)); if (empreinte(a) !== empreinte(x.o)) ecarts.push(`${r} : ${x.o.length} octets servis, ${a.length} dans le dépôt (centre ${x.centre || 'inconnu'})`); } } }));
  const portes = await chemins();
  if (!ecarts.length && !muets.length && !portes.length) { console.log(`Site en ligne : les ${n} fichiers servis par ${SITE} sont ceux du dépôt${fermes.length ? ` ; ${fermes.length} chemins fermés répondent 404` : ''} ; relais en service.`); process.exit(0); }
  if (ecarts.length) console.error(`Site en ligne : ${ecarts.length} fichier(s) différent(s) du dépôt.\n${ecarts.slice(0, 30).map((x) => `  ✗ ${x}`).join('\n')}\nUne livraison vient peut-être d'avoir lieu : relancer dans quelques minutes. « Copie gardée » par quelques centres seulement : vider le cache de l'hébergeur (Tout purger). Sinon, changer les mots de passe de l'hébergeur et republier.`);
  if (portes.length) console.error(`Site en ligne : ${portes.length} adresse(s) à revoir.\n${portes.map((x) => `  ✗ ${x}`).join('\n')}`);
  if (muets.length) console.error(`Site en ligne : ${muets.length} fichier(s) non lus.\n${muets.slice(0, 30).map((x) => `  ? ${x}`).join('\n')}`);
  process.exit(1);
})();
