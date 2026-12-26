// Base de test 0.206.0-alpha.1 (données fictives) : la base de test de la 0.205.0-alpha.1 avec un lot de levure fictif vidé par un inventaire compté à 0 et une saisie du jour corrigée par son auteur (fictifs). Dates fixes.
// → test/fixtures/base-0.206.0-alpha.1-saisies.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, regulSave, getR, arrivalRest, arrivalRestExact };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const ok = (r, q) => { if (!r || !r.ok) throw new Error(`${q || ''} : ${r && r.msg} (${(r && r.champ) || ''})`); return r; }; const LE = '2026-12-24T12:00:00.000Z';
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.205.0-alpha.1-acces.json'), 'utf8'))); L.syncConfig(d);
d.arrivages.push({ id: 'arfictif206', produitId: 'pr-fictif206', numLot: 'FICTIF-206', date: '2026-09-01', qty: 8 }); d.produits.push({ id: 'pr-fictif206', nom: 'Levure fictive 206', categorie: 'levure', unite: 'kg', actif: true });
ok(L.regulSave(d, { arrivageId: 'arfictif206', date: '2026-10-02', motif: 'perte', mode: 'qty', qty: '5,44', notes: 'Sac abîmé (fictif)' }), 'perte'); d.regulStocks[d.regulStocks.length - 1].qty = -5.4366; ok(L.regulSave(d, { arrivageId: 'arfictif206', date: '2026-10-05', motif: 'inventaire', mode: 'compte', compte: '0' }), 'inventaire'); d.regulStocks.forEach((x) => { if (x.arrivageId === 'arfictif206') x.le = '2026-12-26T22:00:00.000Z'; });
const o = d.ops.filter((x) => x.type === 'suivi' && x.date > '2026-08-01').pop(); if (o) Object.assign(o, { saisiPar: 'u-fictif', saisiLe: '2026-12-26T21:00:00.000Z', modifiePar: 'u-fictif', modifieLe: '2026-12-26T21:05:00.000Z' });
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.206.0-alpha.1-saisies.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
