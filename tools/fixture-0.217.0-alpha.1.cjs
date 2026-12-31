// Base de test 0.217.0-alpha.1 (données fictives) : la base de test de la 0.216.0-alpha.1 avec le plan et la colonne d'un lot choisis à la main,
// la décision de l'équipe sur les opérations venues du plan, un rappel désactivé, les paramètres d'analyse de deux stades et de la réception,
// une analyse saisie avec la liste d'un stade. Dates fixes.
// → test/fixtures/base-0.217.0-alpha.1-reperes.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, getR, planRepChoisir, plansVinifDe, suiviSeuilsSet, anaStSet, analyseSave };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const LE = '2026-12-31'; const M = `${LE}T12:00:00.000Z`; const bon = (r) => { if (!r.ok) throw new Error(r.msg); return r; };
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.216.0-alpha.1-acheteurs.json'), 'utf8'))); L.syncConfig(d);
if (!Array.isArray(d.plansVinif) || !d.plansVinif.length) d.plansVinif = C(L.plansVinifDe(d)); const pv = d.plansVinif.find((p) => p.actif !== false) || d.plansVinif[0];
const R = L.getR(C(d)); const cid = Object.values(R.portions).filter((p) => p.vol > 50).sort((a, b) => b.vol - a.vol)[0].lotId; const col = { planId: pv.id, g: (pv.groupes[0] || {}).id || '', r: (pv.revendications[0] || {}).id || '', f: (pv.fractions[0] || {}).id || '' };
bon(L.planRepChoisir(d, cid, col, 'essai', M));
d.settings.planRepere = { anciennes: { choix: 'gardees', n: 0, par: 'essai', le: M } };
bon(L.suiviSeuilsSet(d, { rappels: { plan: false } }, 'essai', M));
bon(L.anaStSet(d, 'vin_clair', [{ id: 'ph', attendu: true }, { id: 'at', attendu: false }, { id: 'so2l', attendu: true }], 'essai', M)); bon(L.anaStSet(d, 'ferm', [{ id: 'temp', attendu: false }, { id: 'ph', attendu: false }], 'essai', M).ok ? { ok: true } : L.anaStSet(d, d.lists.stades[1].id, [{ id: 'ph', attendu: false }], 'essai', M)); bon(L.anaStSet(d, '_reception', [{ id: 'tap', attendu: true }, { id: 'ph', attendu: false }], 'essai', M));
bon(L.analyseSave(d, { date: '2026-12-30', lotId: cid, contenantId: '', modeleId: '', listeStade: 'vin_clair', labo: 'Laboratoire fictif 217', valeurs: { ph: '3.12' }, notes: '' }));
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.217.0-alpha.1-reperes.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out, JSON.stringify(D.lots.find((l) => l.id === cid).planVinif), JSON.stringify(D.settings.analysesStades), JSON.stringify(D.settings.suiviSeuils));
