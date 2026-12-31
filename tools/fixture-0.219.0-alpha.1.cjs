/* Base fictive de la 0.219.0-alpha.1 : fiches datées à la correction (cuve, partenaire), ligne du plan de nettoyage signée, groupe d'opérations
   placé, personne d'un partage d'audit. Aucune donnée réelle. node tools/fixture-0.219.0-alpha.1.cjs */
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, planEntreeSave, fichesDater, opGroupes };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const M = '2026-12-31T12:00:00.000Z'; const bon = (r) => { if (!r.ok) throw new Error(`${r.champ || ''} ${r.msg}`); return r; };
const d = L.normalizeDb(C(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.218.0-alpha.1-centres.json'), 'utf8')))); L.syncConfig(d);
const avant = C(d); d.contenants[0].notes = 'Vanne changée (fictif 219)'; const p = d.apporteurs.find((x) => x.nom === 'Récoltant Fictif 218'); p.notes = 'Corrigé (fictif 219)'; L.fichesDater(avant, d, M);
const e = d.planNettoyage[0]; bon(L.planEntreeSave(d, { ...C(e), libelle: `${e.libelle} (fictif 219)` }, e.id, 'essai')); const x = d.planNettoyage.find((y) => y.id === e.id); x.modifieLe = M; if (x.modifLe) x.modifLe = M;
d.settings.opsGroupes = [{ nom: 'Essais fictifs 219', apres: '' }]; d.lists.operations.push({ id: 'perso_219', label: 'Essai fictif 219', groupe: 'Essais fictifs 219', base: 'suivi', custom: true });
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.219.0-alpha.1-controle.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out, D.contenants[0].modifLe, D.apporteurs.find((y) => y.id === p.id).modifLe, D.planNettoyage.find((y) => y.id === e.id).modifiePar);
