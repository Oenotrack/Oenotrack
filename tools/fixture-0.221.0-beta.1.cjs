/* Base fictive de la 0.221.0-beta.1 (bêta ouverte, deux adresses) : rien de nouveau dans la base ; celle de la 0.220 avec un contenant renommé.
   Aucune donnée réelle. node tools/fixture-0.221.0-beta.1.cjs */
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION };')({});
const C = (o) => JSON.parse(JSON.stringify(o));
const d = L.normalizeDb(C(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.220.0-alpha.1-hygiene.json'), 'utf8')))); L.syncConfig(d);
d.contenants[0].notes = 'Saisi à la nouvelle adresse (fictif)';
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.221.0-beta.1-adresses.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
