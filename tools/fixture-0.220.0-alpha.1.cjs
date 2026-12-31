/* Base fictive de la 0.220.0-alpha.1 : nuisibles, eau et formation du personnel, sujet « Couleurs et langue » noté par « Configurer Œnotrack ».
   Aucune donnée réelle. node tools/fixture-0.220.0-alpha.1.cjs */
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, hsvReglageSet, hsvPosteSave, hsvPassageSave, hsvPointSave, hsvAnalyseSave, hsvFormationSave, hygListeItems, configSujetNoter };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const M = '2026-12-31T12:00:00.000Z'; const bon = (r) => { if (!r.ok) throw new Error(`${r.champ || ''} ${r.msg}`); return r; };
const d = L.normalizeDb(C(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.219.0-alpha.1-controle.json'), 'utf8')))); L.syncConfig(d);
const siteId = d.sites[0].id;
bon(L.hsvReglageSet(d, { mode: 'contrat', entreprise: 'Entreprise Fictive 220', contrat: 'CF-220', mois: 3, fin: '2027-12-31', prochaine: '2027-01-15' }, 'essai', M));
const poste = bon(L.hsvPosteSave(d, { numero: '220', type: 'appat', siteId, poseLe: '2026-10-01' }, '', 'essai', M)).id;
bon(L.hsvPassageSave(d, { date: '2026-12-15', siteId, entreprise: 'Entreprise Fictive 220', constats: [{ posteId: poste, etat: 'rien' }], prochaine: '2027-03-15' }, '', 'essai', M));
const point = bon(L.hsvPointSave(d, { nom: 'Robinet fictif 220', origine: 'reseau', siteId, mois: 12 }, '', 'essai', M)).id;
bon(L.hsvAnalyseSave(d, { date: '2026-12-10', pointId: point, laboratoire: 'Laboratoire Fictif', conforme: 'oui', parametres: [{ nom: 'Mesure fictive', valeur: '1' }] }, '', 'essai', M));
bon(L.hsvFormationSave(d, { operateurs: [d.operateurs[0].id], type: L.hygListeItems(d, 'hygFormations')[0].id, date: '2026-11-20', organisme: 'Organisme Fictif', fin: '2029-11-20' }, '', 'essai', M));
bon(L.configSujetNoter(d, 'apparence', null, 'essai', M));
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.220.0-alpha.1-hygiene.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out, D.nuisiblesPostes.length, D.eauAnalyses.length, D.formations.length);
