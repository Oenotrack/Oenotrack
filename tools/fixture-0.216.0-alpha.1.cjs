// Base de test 0.216.0-alpha.1 (données fictives) : la base de test de la 0.215.0-alpha.1 avec un acheteur (noms écrits reliés), un partenaire
// en CAF individuelle, un partenaire et un fournisseur archivés, une fiche remise, un paramètre ajouté à une réception de moûts et une
// opération à réaliser avec le document d'un apporteur. Dates fixes.
// → test/fixtures/base-0.216.0-alpha.1-acheteurs.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, apporteurSave, archiver, archiveRemettre, previsionSave, docsJoindre };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const LE = '2026-12-31'; const M = `${LE}T12:00:00.000Z`; const bon = (r) => { if (!r.ok) throw new Error(r.msg); return r; };
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.215.0-alpha.1-certif-bio.json'), 'utf8'))); L.syncConfig(d);
bon(L.apporteurSave(d, { nom: 'Acheteur Fictif 216', apporteur: false, achats: ['vins', 'flacons'], nomsEcrits: ['Ets Fictif 216'] })); bon(L.apporteurSave(d, { nom: 'Vigneron CAFI Fictif 216', apporteur: true, crusDefaut: [], cafi: { actif: true, depuis: '2026' } })); bon(L.apporteurSave(d, { nom: 'Ancien Partenaire Fictif 216', apporteur: true, crusDefaut: [] }));
const id = (n) => d.apporteurs.find((a) => a.nom === n).id; bon(L.archiver(d, 'partenaires', id('Ancien Partenaire Fictif 216'), { motif: 'cessation (essai fictif)', uid: 'essai', maintenant: M }));
const f = d.fournisseurs[d.fournisseurs.length - 1]; bon(L.archiver(d, 'intrants', f.id, { uid: 'essai', maintenant: M })); const g = d.fournisseurs[0]; bon(L.archiver(d, 'intrants', g.id, { uid: 'essai', maintenant: M })); bon(L.archiveRemettre(d, 'intrants', g.id, { uid: 'essai', maintenant: M }));
const em = d.ops.find((o) => o.type === 'entree_mout'); em.analysesPlus = [d.analysesParams[d.analysesParams.length - 1].id];
const p = bon(L.previsionSave(d, { type: 'entree_mout', date: '2026-12-30', f: { date: '2026-12-30', apporteurId: d.apporteurs[0].id, partenaires: [{ id: 'pa1', apporteurId: d.apporteurs[0].id, ref: 'MVV-216-1' }, { id: 'pa2', apporteurId: d.apporteurs[1].id, ref: 'MVV-216-2' }], entrees: [], analysesPlus: em.analysesPlus }, resume: 'Réception de moûts (essai fictif)' })); d.previsions.find((x) => x.id === p.id).creeLe = LE;
bon(L.docsJoindre(d, [{ id: 'doc-216-fictif', nom: 'mvv-fictif.pdf', mime: 'application/pdf', taille: 12, cat: 'bon', partId: 'pa2' }], { type: 'prev', id: p.id })); d.docs[d.docs.length - 1].date = LE;
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.216.0-alpha.1-acheteurs.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
