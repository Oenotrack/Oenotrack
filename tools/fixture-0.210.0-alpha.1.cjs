// Base de test 0.210.0-alpha.1 (données fictives) : la base de test de la 0.209.0-alpha.1 avec un taux de rebêches saisi pour 2027 et une recherche automatique de fiche dont une adresse n'est pas retenue (fictifs). Dates fixes.
// → test/fixtures/base-0.210.0-alpha.1-references.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, pressoirParamsSet, iaVeilleAuto, iaLireVeille };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const ok = (r, q) => { if (!r || !r.ok) throw new Error(`${q || ''} : ${r && r.msg} (${(r && r.champ) || ''})`); return r; }; const LE = '2026-12-24T12:00:00.000Z';
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.209.0-alpha.1-etiquettes.json'), 'utf8'))); L.syncConfig(d);
ok(L.pressoirParamsSet(d, { rebechesPct: { 2027: 0 } }), 'taux');
const pV = d.produits.find((x) => x.actif !== false); pV.lien = 'https://www.fournisseur-fictif.com/produit'; pV.veille = L.iaVeilleAuto(d, 'produit', pV.id, L.iaLireVeille({ page: 'https://www.fournisseur-fictif.com/produit', fds: { url: 'https://autre-fictif.org/fds.pdf', date: '2026-12-01', version: '3' }, ft: { url: null } }, [], { fournisseur: 'anthropic' }, '2026-12-27')); if (pV.veille.ecartes !== 1) throw new Error('veille');
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.210.0-alpha.1-references.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
