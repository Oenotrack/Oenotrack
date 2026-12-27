// Base de test 0.212.0-alpha.1 (données fictives) : la base de test de la 0.211.0-alpha.1 avec l'auteur et l'heure d'une analyse, d'une entrée d'hygiène et d'une réception d'intrant (fictifs). Dates fixes.
// → test/fixtures/base-0.212.0-alpha.1-saisie.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, getR };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const LE = '2026-12-27T12:00:00.000Z';
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.211.0-alpha.1-droits.json'), 'utf8'))); L.syncConfig(d);
const marquer = (x, qui) => { if (!x) throw new Error('élément absent'); x.saisiPar = qui; x.saisiLe = LE; };
marquer(d.analyses[0], 'u211b'); marquer(d.hygiene[0], 'u211b'); marquer(d.arrivages[0], 'u211a'); d.analyses[0].modifiePar = 'u211a'; d.analyses[0].modifieLe = '2026-12-27T12:05:00.000Z';
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.212.0-alpha.1-saisie.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
