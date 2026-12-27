// Base de test 0.211.0-alpha.1 (données fictives) : la base de test de la 0.210.0-alpha.1 avec les identifiants, un compte désactivé, une personne limitée à un site et un document du dossier à remettre (fictifs). Dates fixes.
// → test/fixtures/base-0.211.0-alpha.1-droits.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, docsRemettreDemander, PROFILS_DEFAUT };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const LE = '2026-12-27T12:00:00.000Z';
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.210.0-alpha.1-references.json'), 'utf8'))); L.syncConfig(d);
const mdp = { algo: 'PBKDF2-SHA256', iter: 1000, sel: 'c2VsLWZpY3RpZg==', cle: 'ZW1wcmVpbnRlLWZpY3RpdmU=' }; if (!(d.profils || []).length) d.profils = L.PROFILS_DEFAUT();
d.utilisateurs = [{ id: 'u211a', nom: 'Admin fictif', identifiant: 'admin', profilId: 'pf_admin', actif: true, mdp }, { id: 'u211b', nom: 'Caviste fictif', identifiant: 'caviste', profilId: 'pf_quai', actif: true, mdp, sites: { ids: [d.sites[0].id], ailleurs: 'lecture' } }, { id: 'u211c', nom: 'Ancien fictif', identifiant: 'ancien', profilId: 'pf_chef', actif: false, retireLe: LE, mdp }];
d.settings.securite = { ...(d.settings.securite || {}), actif: true };
const doc = d.docs[0] || null; if (!doc) throw new Error('document'); if (L.docsRemettreDemander(d, [doc.id], { maintenant: LE, uid: 'u211a' }) !== 1) throw new Error('demande');
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.211.0-alpha.1-droits.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out, D.settings.docsARemettre, D.utilisateurs.length);
