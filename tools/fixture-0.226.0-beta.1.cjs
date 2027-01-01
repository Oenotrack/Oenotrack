/* Base fictive de la 0.226.0-beta.1 : celle de la 0.225.0-beta.1 avec un bon de pesée de deux parcelles, une pesée de janvier,
   une étape du plan notée à la main, une vente de la DRM rattachée à un lot et un étiquetage déjà montré. Aucune donnée réelle.
   node tools/fixture-0.226.0-beta.1.cjs */
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, getR, APP_VERSION, estPesee, peseeBonSave, peseeSave, planRepLot, planEtapeCocher, drmProduitsDe, drmProduitDuLot, drmSaisieSet, vdlSave };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const ok = (r) => { if (!r || !r.ok) throw new Error(`${r && r.msg} [${r && r.champ}]`); return r; };
const d = L.normalizeDb(C(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.225.0-beta.1-suites.json'), 'utf8')))); L.syncConfig(d);
const ap = d.ops.filter(L.estPesee).pop().apporteurId; const P = d.parcelles;
const pesee = (x) => ({ heure: '09:10', apporteurId: ap, cruId: P[0].cruId, parcelleId: P[0].id, cepageId: P[0].cepageId, qualifId: 'conv', etat: 'sain', tap: '10.2', operateurs: [], champs: {}, ...x });
ok(L.peseeBonSave(d, pesee({ date: '2026-10-01', brutKg: '4300', tareKg: '300', caisses: '80', ref: 'B0001', bonMode: 'pct', bonLignes: [{ parcelleId: P[1].id, cruId: P[1].cruId, cepageId: P[1].cepageId, val: '25' }] }), null, { par: 'essai', maintenant: '2026-10-01T09:20:00.000Z', valider: true }));
ok(L.peseeSave(d, pesee({ date: '2027-01-12', kg: '620', ref: 'B0002' }), null, { par: 'essai', maintenant: '2027-01-12T09:20:00.000Z', valider: true }));
const R = L.getR(C(d));
const x = Object.keys(R.lots).map((id) => L.planRepLot(d, id, R)).filter((y) => y && y.col && y.prochaine && R.lotVol[y.lotId] > 1)[0];
ok(L.planEtapeCocher(d, x.lotId, x.prochaine.cle, { date: '2026-12-10', opr: d.operateurs[0].id }, 'essai', '2026-12-20T10:00:00Z'));
const PR = L.drmProduitsDe(d); const f = d.lotsFinis.find((y) => y.code === 'SB26-M1') || d.lotsFinis.find((y) => L.drmProduitDuLot(d, PR, [R], y.sourceLotId, {})); const pid = L.drmProduitDuLot(d, PR, [R], f.sourceLotId, {});
ok(L.drmSaisieSet(d, 'M:2026-12', pid, { ventesFrance: 180 })); ok(L.vdlSave(d, { periode: 'M:2026-12', produitId: pid, finiId: f.id, nb: 60 }, 'essai', '2026-12-31T09:00:00.000Z'));
if (d.habillages[0]) d.habillages[0].etiquetteVue = ['liqueur'];
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.226.0-beta.1-suites.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out, D.ventesDrmLots.length, D.ops.length);
