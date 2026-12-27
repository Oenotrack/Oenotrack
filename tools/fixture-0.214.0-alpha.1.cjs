// Base de test 0.214.0-alpha.1 (données fictives) : la base de test de la 0.213.0-alpha.1 avec des noms qui ressemblent à des textes de l'application
// (jamais traduits : ce sont des données). Dates fixes. → test/fixtures/base-0.214.0-alpha.1-langues.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, getR };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const LE = '2026-12-27T12:00:00.000Z';
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.213.0-alpha.1-grosse.json'), 'utf8'))); L.syncConfig(d);
const c = d.contenants.find((x) => /^gc/.test(x.id)); c.nom = 'Aucun lot'; c.notes = 'Vin tranquille (non produit) — note fictive'; d.settings.domaine = d.settings.domaine || 'Domaine fictif';
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.214.0-alpha.1-langues.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
