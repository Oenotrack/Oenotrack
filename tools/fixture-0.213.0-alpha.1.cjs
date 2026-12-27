// Base de test 0.213.0-alpha.1 (données fictives) : la base de test de la 0.212.0-alpha.1 avec 120 cuves pleines de plus (fictives). Dates fixes.
// → test/fixtures/base-0.213.0-alpha.1-grosse.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, getR };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const LE = '2026-12-27T12:00:00.000Z';
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.212.0-alpha.1-saisie.json'), 'utf8'))); L.syncConfig(d);
const c0 = d.contenants.find((c) => c.volMax >= 1000 && !c.compDe); const o0 = d.ops.find((o) => o.type === 'reprise' && o.contenantId && o.lotSpec && !o.flacons && !o.nbBouteilles); const l0 = d.lots.find((l) => l.id === o0.lotId);
for (let i = 0; i < 120; i += 1) { d.contenants.push({ ...C(c0), id: `gc${i}~`, nom: `Grande cuve ${i}`, zoneId: 'aucune', x: 24 + (i % 10) * 124, y: 2400 + Math.floor(i / 10) * 180 }); d.lots.push({ ...C(l0), id: `gl${i}~`, code: `GC${i}`, opId: `go${i}~` }); d.ops.push({ ...C(o0), id: `go${i}~`, seq: 900 + i, date: '2026-11-10', lotId: `gl${i}~`, portionId: `gp${i}~`, outPortionId: `gp${i}~`, contenantId: `gc${i}~`, volL: 500, lotSpec: { ...C(o0.lotSpec), code: `GC${i}` } }); }
if (Object.values(L.getR(d).portions).filter((p) => /^gc/.test(p.contenantId) && p.vol === 500).length !== 120) throw new Error('cuves');
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.213.0-alpha.1-grosse.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
