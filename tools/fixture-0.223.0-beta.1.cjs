/* Base fictive de la 0.223.0-beta.1 : celle de la 0.222.0-beta.1 avec un séchage pressé, un jaugeage ramené à 20 °C, une pasteurisation en
   flacons, un plan d'action et des champs « photo », « contenant » et « intrant ». Aucune donnée réelle. node tools/fixture-0.223.0-beta.1.cjs */
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, num, getR, compCadres, peseeSave, sechSave, sechControleSave, marcSave, opSave, jaugeTempSpec, auditSave, paSave, formulaireSave, formulaireDe };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const LE = '2026-12-31T18:00:00.000Z'; const ok = (r) => { if (!r || !r.ok) throw new Error(`${r && r.msg} [${r && r.champ}]`); return r; };
const d = L.normalizeDb(C(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.222.0-beta.1-suites.json'), 'utf8')))); L.syncConfig(d);
d.lists.appellations.push({ id: 'app223', label: 'Arbois (essai fictif)' });
const a = ok(L.peseeSave(d, { date: '2026-09-20', heure: '10:00', brutKg: 1300, tareKg: 100, caisses: 50, cepageId: 'chard', etat: 'sain', balanceId: 'bascule', qualifId: 'conv', cruId: d.crus.find((c) => c && !c.masque).id, appellationId: 'app223', tap: 11, operateurs: [] }, null, { maintenant: '2026-09-20T11:00:00.000Z' })).op.id;
const id = ok(L.sechSave(d, { date: '2026-09-25', lieu: 'Grenier nord', support: 'claies', nbSupports: '60', charges: [{ apportId: a, kg: '1200' }] }, null, 'essai', LE)).id;
ok(L.sechControleSave(d, id, { date: '2026-11-10', kg: '700', sucres: '320', triKg: '15' }, null, 'essai', LE));
const K = L.compCadres(d); const R = L.getR(C(d)); const cuve = d.contenants.find((c) => !c.archive && L.num(c.volMax) >= 200 && !K.has(c.id) && !R.contLiq[c.id] && !Object.values(R.portions).some((p) => p.contenantId === c.id && p.vol > 0));
ok(L.marcSave(d, { date: '2026-12-20', tavp: 19, heureDebut: '09:00', heureFin: '15:00', equipementId: 'pressoir', charges: [{ apportId: a, kg: '1200' }], code: 'VPX26', designation: 'Vin de paille (essai)', operateurs: [], frac: { cuvee: { volL: '180', contenantId: cuve.id, code: 'VPX26-C' } }, sechages: [{ id, kgPresses: '600' }] }, null, { maintenant: '2026-12-20T16:00:00.000Z' }));
const P = Object.values(L.getR(C(d)).portions).find((p) => p.vol > 1500);
ok(L.opSave(d, { type: 'jaugeage', date: '2026-12-22', portionId: P.id, ...L.jaugeTempSpec(d, { jt20: true, jtTempC: '10', volMesure: '1500' }), typeId: 'ecart' }));
if (d.lotsFinis.length) ok(L.opSave(d, { type: 'etape', sousType: 'pasteurisation_flacons', date: '2026-12-22', finiId: d.lotsFinis[0].id, lotId: '' }));
const au = L.auditSave(d, null, { modeleId: 'haccp', debut: '2026-01-01', fin: '2026-12-31', date: '2026-12-15' });
ok(L.paSave(d, au.id, { ecart: 'Joint usé (fictif)', action: 'Remplacer le joint', responsable: 'Chef de cave', echeance: '2027-01-20' }, null, 'essai'));
ok(L.formulaireSave(d, 'remontage', { champs: {}, perso: [{ type: 'photo', label: 'Vue de la cuve' }, { type: 'contenant', label: 'Cuve voisine' }, { type: 'intrant', label: 'Produit de référence' }] }));
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.223.0-beta.1-cave.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out, D.lotsFinis.length, 'lots finis');
