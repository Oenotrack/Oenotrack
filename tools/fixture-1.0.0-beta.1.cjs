/* Base fictive de la 1.0.0-beta.1 (première version de la nouvelle numérotation) : celle de la 0.226.0-beta.1 avec une entrée d'hygiène et une
   note de contenant de plus. Aucune donnée réelle.
   node tools/fixture-1.0.0-beta.1.cjs */
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, hygieneSave, APP_VERSION };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const ok = (r) => { if (!r || !r.ok) throw new Error(`${r && r.msg} [${r && r.champ}]`); return r; };
const d = L.normalizeDb(C(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.226.0-beta.1-suites.json'), 'utf8')))); L.syncConfig(d);
const cont = d.contenants.filter((x) => !x.archive)[1]; ok(L.hygieneSave(d, { date: '2026-12-29', cibleType: 'contenant', cibleId: cont.id, actionId: 'rincage', operateurs: [], notes: 'Rinçage de contrôle (fictif)' }, null, 'essai'));
cont.notes = 'Vanne changée (fictif)';
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-1.0.0-beta.1-ergonomie.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out, D.hygiene.length, D.ops.length);
