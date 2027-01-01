/* Base fictive de la 0.224.0-beta.1 : celle de la 0.223.0-beta.1 avec un nom de produit retenu au plan de vinification, une réception de vin
   ramenée à 20 °C, le rappel des raisins au séchage réglé et un document joint à un habillage. Aucune donnée réelle.
   node tools/fixture-0.224.0-beta.1.cjs */
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, num, getR, compCadres, planVinifListe, planNomRetenir, suiviSeuils, suiviSeuilsSet, opSave, jaugeTempSpec };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const LE = '2026-12-31T22:00:00.000Z'; const ok = (r) => { if (!r || !r.ok) throw new Error(`${r && r.msg} [${r && r.champ}]`); return r; };
const d = L.normalizeDb(C(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.223.0-beta.1-cave.json'), 'utf8')))); L.syncConfig(d);
if (!(d.plansVinif || []).length) d.plansVinif = C(L.planVinifListe(d));
ok(L.planNomRetenir(d, d.plansVinif[0].id, 'Nom écrit au plan (fictif)', d.produits.find((x) => x.categorie !== 'sec').id, 'essai', LE));
ok(L.suiviSeuilsSet(d, { ...L.suiviSeuils(d), sechageJours: '10' }, 'essai', LE));
const K = L.compCadres(d); const R = L.getR(C(d)); const V = d.contenants.find((c) => !c.archive && L.num(c.volMax) >= 1100 && !K.has(c.id) && !(R.contLiq || {})[c.id] && !Object.values(R.portions).some((p) => p.contenantId === c.id && p.vol > 0));
ok(L.opSave(d, { type: 'reprise', sousType: 'entree_vin', origine: 'depart', date: '2026-12-20', contenantId: V.id, kind: 'vin', ...L.jaugeTempSpec(d, { jt20: true, jtTempC: '10', volL: '1000' }, 'volL'), lotSpec: { code: 'RC224', type: 'vin_clair', qualif: 'conv', millesime: '2025' }, couleur: 'blanc', stade: 'vin_clair' }));
d.docs = d.docs || []; d.docs.push({ id: 'doc-224', nom: 'bon-de-livraison-fictif.pdf', type: 'application/pdf', taille: 900, cat: 'autre', cible: { type: 'habillage', id: d.habillages[0].id }, le: LE, par: 'essai' });
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.224.0-beta.1-suites.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out, D.plansVinif.length, D.habillages.length);
