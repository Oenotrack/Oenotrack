/* Base fictive de la 0.222.0-beta.1 (suites des nouveautés) : celle de la 0.221.0-beta.2 avec un poste contre les nuisibles posé sur un plan, une
   liste d'analyses selon le vin et un ordre propre à un stade, et la fiche d'un destinataire gardée avec une mise en carton.
   Aucune donnée réelle. node tools/fixture-0.222.0-beta.1.cjs */
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, hspPoser, anaStSet, destRefPoser };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const LE = '2026-12-31T12:00:00.000Z'; const ok = (r) => { if (!r || !r.ok) throw new Error(`${r && r.msg} [${r && r.champ}]`); return r; };
const d = L.normalizeDb(C(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.221.0-beta.2-site.json'), 'utf8')))); L.syncConfig(d);
const poste = d.nuisiblesPostes[0]; const plan = d.plansLieux.find((p) => p.siteId === poste.siteId);
ok(L.hspPoser(d, plan.id, poste.id, [0.5, 0.5], 'essai', LE));
const st = d.settings.analysesStades.vin_clair.params; ok(L.anaStSet(d, ['vin_clair'], st, 'essai', LE, { ordre: ['so2l', 'ph', 'at'], cas: [{ couleurs: ['rouge'], types: [], qualifs: [], params: [{ id: 'so2t', attendu: true }] }] }));
const h = d.habillages[0]; h.destinataire = d.apporteurs[0].nom; L.destRefPoser(d, h); if (!h.destRef) throw new Error('destinataire non reconnu');
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.222.0-beta.1-suites.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
