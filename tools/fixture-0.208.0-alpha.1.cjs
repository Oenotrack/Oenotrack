// Base de test 0.208.0-alpha.1 (données fictives) : la base de test de la 0.207.0-alpha.1 avec un modèle de liste des intrants et une étape exclue du plan de vinification (fictifs). Dates fixes.
// → test/fixtures/base-0.208.0-alpha.1-site.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, lpModeleSave, lpModeleDe, plansVinifMaterialiser, planVinifExcluSet, planVinifClesDe };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const ok = (r, q) => { if (!r || !r.ok) throw new Error(`${q || ''} : ${r && r.msg} (${(r && r.champ) || ''})`); return r; }; const LE = '2026-12-24T12:00:00.000Z';
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.207.0-alpha.1-themes.json'), 'utf8'))); L.syncConfig(d);
const LE8 = '2026-12-27T12:00:00.000Z'; ok(L.lpModeleSave(d, 'intrants', { nom: 'Intrants par revendication (fictif)', reglage: { ...L.lpModeleDe(d, 'intrants', 'revendications').reglage, titre: 'Liste fictive' } }, null, '', LE8), 'modèle');
L.plansVinifMaterialiser(d); const pv = d.plansVinif.find((p) => p.id === 'pv-exemple-blanc') || d.plansVinif[0]; const lv = pv.lignes.find((l) => l.id === 'l7'); ok(L.planVinifExcluSet(d, pv.id, 'l7', L.planVinifClesDe(pv, lv, 'dem'), { type: 'non_souhaite', motif: 'levures indigènes (fictif)' }, ''), 'exclus'); pv.lignes.forEach((l) => Object.values(l.exclus || {}).forEach((x) => { x.le = LE8; }));
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.208.0-alpha.1-site.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
