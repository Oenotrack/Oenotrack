/* Base fictive de la 0.225.0-beta.1 : celle de la 0.224.0-beta.1 avec un mouvement de VCI et l'empreinte d'un document joint. Aucune donnée réelle.
   node tools/fixture-0.225.0-beta.1.cjs */
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, vciMouvSave };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const LE = '2027-01-01T08:00:00.000Z'; const ok = (r) => { if (!r || !r.ok) throw new Error(`${r && r.msg} [${r && r.champ}]`); return r; };
const d = L.normalizeDb(C(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.224.0-beta.1-suites.json'), 'utf8')))); L.syncConfig(d);
const app = d.lists.appellations.find((a) => /saumur/i.test(a.label)) || d.lists.appellations[0];
ok(L.vciMouvSave(d, { date: '2026-12-10', campagne: 2025, cle: `${app.id}|rouge`, type: 'reprise', volL: 400, notes: 'constitué avant Œnotrack (fictif)' }, null, 'essai', LE));
ok(L.vciMouvSave(d, { date: '2026-12-15', campagne: 2025, cle: `${app.id}|rouge`, type: 'emploi', volL: 150, ref: 'fictif' }, null, 'essai', LE));
d.docs[d.docs.length - 1].sha256 = 'ab'.repeat(32);
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.225.0-beta.1-suites.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out, D.vciMouvements.length);
