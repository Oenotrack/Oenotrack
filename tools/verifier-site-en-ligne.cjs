#!/usr/bin/env node
// Site en ligne = dépôt ? (0.211.0-alpha.1, reste de l'audit général L3a-07) — chaque fichier servi par le site officiel est comparé, octet par
// octet, à celui de la racine du dépôt (branche principale). verifier-publication.cjs compare déjà la racine aux sources ; ce contrôle ferme
// la dernière porte : un hébergeur ou un compte qui servirait autre chose que le dépôt. Lancé chaque semaine par .github/workflows/veille.yml.
// 0.220.0-beta.1 : sans adresse donnée, les deux adresses officielles — oenotrack.fr seulement quand l'interrupteur « adresse.active » de config.json
// est allumé (nom de domaine pas encore relié : rien à signaler). Toutes sont lues avant de conclure.
// Usage : node tools/verifier-site-en-ligne.cjs [adresse du site] [racine]   — code de sortie 1 s'il y a une différence.
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const RACINE = path.resolve(process.argv[3] || path.join(__dirname, '..'));
const ANCIENNE = 'https://oenotrack.pages.dev'; const NOUVELLE = 'https://oenotrack.fr';
const adresses = (racine, dite) => { if (dite) return [dite.replace(/\/+$/, '')]; let c = {}; try { c = JSON.parse(fs.readFileSync(path.join(racine, 'config.json'), 'utf8')); } catch (e) { c = {}; } return c.adresse && c.adresse.active === true ? [ANCIENNE, NOUVELLE] : [ANCIENNE]; };
const SERVIS = /\.(html?|m?js|css|wasm|svg|json|webmanifest|ico|png|woff2?|gz)$/i; const HORS = new Set(['package.json', 'package-lock.json', 'build.mjs']);
const empreinte = (o) => crypto.createHash('sha256').update(o).digest('hex');
const lister = (sous) => (fs.existsSync(path.join(RACINE, sous)) ? fs.readdirSync(path.join(RACINE, sous), { withFileTypes: true }).flatMap((x) => { const r = `${sous}/${x.name}`; return x.isDirectory() ? lister(r) : [r]; }) : []);
const fichiers = [...fs.readdirSync(RACINE, { withFileTypes: true }).filter((x) => x.isFile() && SERVIS.test(x.name) && !HORS.has(x.name)).map((x) => x.name), ...lister('app'), ...lister('vendor')];
const adresse = (SITE, r) => `${SITE}/${r === 'index.html' ? '' : r.split('/').map(encodeURIComponent).join('/')}`;
async function lire(url) {
  let der = ''; for (let k = 0; k < 3; k += 1) { try { const c = new AbortController(); const m = setTimeout(() => c.abort(), 60000); const r = await fetch(url, { signal: c.signal, cache: 'no-store' }); if (r.status === 200) { const o = Buffer.from(await r.arrayBuffer()); clearTimeout(m); return { o }; } clearTimeout(m); der = `réponse ${r.status}`; if (r.status === 404) break; } catch (e) { der = e.message; } await new Promise((s) => setTimeout(s, 1500 * (k + 1))); }
  return { erreur: der };
}
async function comparer(SITE) {
  const ecarts = []; const muets = []; const file = fichiers.slice(); let n = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { for (;;) { const r = file.shift(); if (!r) return; const x = await lire(adresse(SITE, r)); n += 1; if (x.erreur) muets.push(`${r} : ${x.erreur}`); else { const a = fs.readFileSync(path.join(RACINE, r)); if (empreinte(a) !== empreinte(x.o)) ecarts.push(`${r} : ${x.o.length} octets servis, ${a.length} dans le dépôt`); } } }));
  if (!ecarts.length && !muets.length) { console.log(`Site en ligne : les ${n} fichiers servis par ${SITE} sont ceux du dépôt.`); return true; }
  if (ecarts.length) console.error(`Site en ligne (${SITE}) : ${ecarts.length} fichier(s) différent(s) du dépôt.\n${ecarts.slice(0, 30).map((x) => `  ✗ ${x}`).join('\n')}\nUne livraison vient peut-être d'avoir lieu : relancer dans quelques minutes. Sinon, changer les mots de passe de l'hébergeur et republier.`);
  if (muets.length) console.error(`Site en ligne (${SITE}) : ${muets.length} fichier(s) non lus.\n${muets.slice(0, 30).map((x) => `  ? ${x}`).join('\n')}`);
  return false;
}
if (require.main === module) (async () => {
  if (!fichiers.includes('index.html')) { console.error(`Rien à comparer dans ${RACINE}.`); process.exit(1); }
  let ok = true; for (const a of adresses(RACINE, process.argv[2])) if (!(await comparer(a))) ok = false;
  process.exit(ok ? 0 : 1);
})();
module.exports = { adresses };
