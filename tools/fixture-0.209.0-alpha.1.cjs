// Base de test 0.209.0-alpha.1 (données fictives) : la base de test de la 0.208.0-alpha.1 avec des écritures gardées d’avant un remplacement de la base, un coefficient de calcul changé et un réglage des étiquettes QR (fictifs). Dates fixes.
// → test/fixtures/base-0.209.0-alpha.1-etiquettes.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, preuveGarder, baseStrictementVide, coefReglageSet, qfReglageSet };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const ok = (r, q) => { if (!r || !r.ok) throw new Error(`${q || ''} : ${r && r.msg} (${(r && r.champ) || ''})`); return r; }; const LE = '2026-12-24T12:00:00.000Z';
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.208.0-alpha.1-site.json'), 'utf8'))); L.syncConfig(d);
const LE9 = '2026-12-27T15:00:00.000Z'; ok(L.coefReglageSet(d, 'coefSucre', 2.6, '', LE9), 'coefficient'); ok(L.qfReglageSet(d, { sans: { cuve: ['lieu'], lot: ['analyses'] } }, '', LE9), 'étiquettes');
const av = C(d); delete av.meta.exemple; const g = L.preuveGarder(av, L.normalizeDb(L.baseStrictementVide()), { motif: 'vide', op: 'Opérateur fictif', maintenant: LE9 }); L.syncConfig(d); if (!(g.ecrituresAvant || []).length) throw new Error('piste vide'); d.ecrituresAvant = g.ecrituresAvant;
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.209.0-alpha.1-etiquettes.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
