// Base de test 0.207.0-alpha.1 (données fictives) : la base de test de la 0.206.0-alpha.1 avec un thème de l'équipe personnalisé et le thème choisi par une personne (fictifs). Dates fixes.
// → test/fixtures/base-0.207.0-alpha.1-themes.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, themeEquipeSet, themeChoixSet };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const ok = (r, q) => { if (!r || !r.ok) throw new Error(`${q || ''} : ${r && r.msg} (${(r && r.champ) || ''})`); return r; }; const LE = '2026-12-24T12:00:00.000Z';
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.206.0-alpha.1-saisies.json'), 'utf8'))); L.syncConfig(d);
const LE3 = '2026-12-27T10:00:00.000Z'; ok(L.themeEquipeSet(d, { id: 'negoce', couleurs: { principale: '#5A2E6B' }, taille: 'grande', logo: true }, '', LE3), 'thème de l’équipe');
const pers = (d.utilisateurs || [])[0]; d.settings.securite.actif = true; ok(L.themeChoixSet(d, pers.id, { id: 'lisible' }, LE3), 'thème d’une personne'); delete d.settings.securite.actif;
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.207.0-alpha.1-themes.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
