#!/usr/bin/env node
// Failles publiées dans les bibliothèques et les outils (0.211.0-alpha.1, reste de l'audit général L3a-12, L8-11) : « npm audit » d'après
// package-lock.json, moins les avis déjà étudiés et sans effet ici (liste ci-dessous, chacun avec sa raison). Lancé chaque semaine par
// .github/workflows/veille.yml, jamais à chaque demande de fusion : un avis publié le matin ne doit pas bloquer une livraison sans rapport.
// Usage : node tools/verifier-failles.cjs [fichier json de npm audit]   — code de sortie 1 s'il y a un avis nouveau.
const { execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
const ETUDIES = {
  'GHSA-4r6h-8v6p-xvw6': 'xlsx : pollution de prototype à la lecture d’un classeur. Version corrigée absente du registre npm ; ici chaque classeur est lu à part (programme isolé, objets d’origine gelés : gardeSurveiller), puis contrôlé.',
  'GHSA-5pgg-2g8v-p4x9': 'xlsx : lecture très lente d’un fichier fabriqué. Taille bornée avant la lecture et programme à part arrêté au bout d’un délai.',
};
let j; try { const t = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : execFileSync('npm', ['audit', '--package-lock-only', '--json'], { cwd: path.join(__dirname, '..'), encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); j = JSON.parse(t); } catch (e) { try { j = JSON.parse(e.stdout); } catch (e2) { console.error(`npm audit : réponse illisible (${e.message}).`); process.exit(1); } }
if (!j || !j.vulnerabilities) { console.error('npm audit : pas de réponse du registre.'); process.exit(1); }
const avis = new Map(); Object.values(j.vulnerabilities).forEach((v) => (v.via || []).filter((x) => x && typeof x === 'object').forEach((x) => { const id = (String(x.url || '').match(/GHSA-[\w-]+/) || [x.url || x.title])[0]; avis.set(id, { id, nom: x.name || v.name, titre: x.title, gravite: x.severity, plage: x.range, url: x.url }); }));
const neufs = [...avis.values()].filter((a) => !ETUDIES[a.id]); const connus = [...avis.values()].filter((a) => ETUDIES[a.id]);
connus.forEach((a) => console.log(`· déjà étudié : ${a.id} (${a.gravite}) — ${ETUDIES[a.id]}`));
if (!neufs.length) { console.log(`Failles : aucun avis nouveau (${connus.length} déjà étudié(s)).`); process.exit(0); }
console.error(`Failles : ${neufs.length} avis nouveau(x).\n${neufs.map((a) => `  ✗ ${a.nom} ${a.plage} — ${a.titre} (${a.gravite}) ${a.url}`).join('\n')}\nMettre la bibliothèque à jour (package.json, package-lock.json, BIB_TABLE), ou écrire dans ETUDIES pourquoi l'avis est sans effet ici.`);
process.exit(1);
