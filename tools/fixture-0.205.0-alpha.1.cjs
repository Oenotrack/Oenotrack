// Base de test 0.205.0-alpha.1 (données fictives) : la base de test de la 0.204.0-alpha.1 avec un compte fictif retiré avec sa date, un profil prêt réglé avec ses droits à part et un contrôle sur place terminé sans le code (fictifs). Dates fixes.
// → test/fixtures/base-0.205.0-alpha.1-acces.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, utilisateurSave, utilisateurActif, profilSave, profilDe, ctrlOuvrir, ctrlFermerSansCode, getR };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const ok = (r, q) => { if (!r || !r.ok) throw new Error(`${q || ''} : ${r && r.msg} (${(r && r.champ) || ''})`); return r; }; const LE = '2026-12-24T12:00:00.000Z';
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.204.0-alpha.1-justes.json'), 'utf8'))); L.syncConfig(d);
const LE2 = '2026-12-26T20:00:00.000Z'; const MDP = { algo: 'PBKDF2-SHA256', iter: 1000, sel: 'c2Vs', cle: 'Y2xl' };
const ad = ok(L.utilisateurSave(d, { identifiant: 'admin-fictif', nom: 'Administratrice (fictive)', profilId: 'pf_admin', mdp: MDP }), 'administratrice'); d.utilisateurs.find((y) => y.id === ad.id).creeLe = '2026-12-26';
const u = ok(L.utilisateurSave(d, { identifiant: 'saison', nom: 'Saisonnier (fictif)', profilId: 'pf_operateur', mdp: MDP }), 'compte'); const x = d.utilisateurs.find((y) => y.id === u.id); Object.assign(x, { creeLe: '2026-12-26', actif: false, retireLe: LE2 });
const q = d.profils.find((p) => p.id === 'pf_qualite'); ok(L.profilSave(d, { ...C(q), droitsFins: { contrats: 'lecture', technique: true } }, q.id), 'profil');
ok(L.ctrlOuvrir(d, L.getR(C(d)), { public: 'douane', debut: '2026-08-01', fin: '2026-12-31', date: '2026-12-26', personne: 'Contrôleur (fictif)' }, { uid: '', surPlace: true, maintenant: LE2, poste: 'poste-fictif', code: true }), 'contrôle'); ok(L.ctrlFermerSansCode(d, 'poste-fictif', { maintenant: '2026-12-26T21:00:00.000Z' }), 'fin');
d.audits.forEach((a) => { if (a.creeLe && a.creeLe !== undefined && a.surPlace) a.creeLe = LE2; if (a.maj && a.maj > '2026-12-26T20') a.maj = LE2; });
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.205.0-alpha.1-acces.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
