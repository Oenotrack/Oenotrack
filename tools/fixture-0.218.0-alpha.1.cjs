// Base de test 0.218.0-alpha.1 (données fictives) : la base de test de la 0.217.0-alpha.1 avec deux centres de pressurage tiers (un certificat
// daté, un archivé), un récoltant et son centre habituel, une réception de moûts pressés chez un tiers (raisins achetés, un marc, deux
// produits ajoutés au pressoir) et un contrat relié au centre. Dates fixes.
// → test/fixtures/base-0.218.0-alpha.1-centres.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, getR, ctSave, apporteurSave, archiver, fdDocSave, opSave, moutModeleImpose, CT_DOMAINE, FD_TYPES_ORIGINE };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const LE = '2026-12-31'; const M = `${LE}T12:00:00.000Z`; const bon = (r) => { if (!r.ok) throw new Error(`${r.champ || ''} ${r.msg}`); return r; };
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.217.0-alpha.1-reperes.json'), 'utf8'))); L.syncConfig(d);
const a = bon(L.ctSave(d, { nom: 'Pressoir Fictif 218', commune: 'Ville Fictive', cp: '51000', adresse: '3 rue des Essais', contact: '00 00 00 00 00', agrement: 'CP-218', notes: '' }, null, 'essai', M)).id; const b = bon(L.ctSave(d, { nom: 'Ancien Pressoir Fictif 218', commune: 'Ville Fictive' }, null, 'essai', M)).id;
bon(L.archiver(d, L.CT_DOMAINE, b, { motif: 'fermé (essai fictif)', uid: 'essai', maintenant: M }));
bon(L.fdDocSave(d, { domaine: L.CT_DOMAINE, fournisseurId: a, type: 'bio_ue', organisme: 'Certificateur fictif', numero: 'FICTIF-218', debut: '2026-01-01', fin: '2027-12-31', portee: 'tous', produitIds: [], notes: '' }, null, 'essai', M));
bon(L.apporteurSave(d, { nom: 'Récoltant Fictif 218', apporteur: true, crusDefaut: [], centresPressurage: [a] })); const pid = d.apporteurs.find((x) => x.nom === 'Récoltant Fictif 218').id;
const R = L.getR(C(d)); const cuve = d.contenants.find((c) => c.statut !== 'archive' && num(c.volMax) >= 1500 && !Object.values(R.portions).some((p) => p.contenantId === c.id && p.vol > 0.005) && !d.contenants.some((x) => x.compDe === c.id)); function num(x) { return Number(x) || 0; }
bon(L.opSave(d, { type: 'entree_mout', date: '2026-12-20', apporteurId: pid, ref: 'MVV-218-1', millesime: '2026', stade: 'mout_debourbe', analyseModele: L.moutModeleImpose(d).id, notes: '',
  entrees: [{ compartiment: 'C1', cepageId: 'pm', fractionId: 'cuvee', cruId: '', qualifId: 'conv', numLot: 'TIERS-218-1', apporteurs: [{ id: pid, pct: '' }], analyses: { tap: 10.8 }, volL: 1275, dests: [{ contenantId: cuve.id, volL: 1275 }] }],
  pressages: [{ partId: 'pa1', centreId: a, cas: 'raisins', marcs: [{ id: 'm1', date: '2026-12-19', num: 'M-218', kg: 2000, produits: [{ nom: 'SO₂ (sulfitage)', qty: 40, unite: 'mgSO2/L', numLot: 'LOT-218-A' }, { nom: 'Enzymes de débourbage', qty: 1.5, unite: 'mL/hL', numLot: 'LOT-218-B' }] }] }],
  lots: [{ contenantId: cuve.id, code: 'MT218-01', designation: 'Moût fictif pressé chez un tiers' }] }));
const cc = (d.contratsAchat || [])[0]; if (cc) cc.centreId = a;
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.218.0-alpha.1-centres.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out, JSON.stringify(D.ops[D.ops.length - 1].pressages), D.centresPressurage.length, L.getR(C(D)).apps.filter((x) => x.tiers).length, !!cc);
