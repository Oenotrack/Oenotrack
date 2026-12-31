// Base de test 0.215.0-alpha.1 (données fictives) : la base de test de la 0.214.0-alpha.1 avec trois certifications bio notées (fournisseur
// certifié, partenaire suspendu, exploitation lue dans TRACES) et le certificat de l'exploitation. Dates fixes.
// → test/fixtures/base-0.215.0-alpha.1-certif-bio.json
const fs = require('fs'); const path = require('path');
const dir = path.join(__dirname, '..', 'src');
const src = fs.readdirSync(dir).filter((f) => /^[123].*\.js$/.test(f)).sort().map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '');
global.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const L = new Function('React', src + '\n;return { normalizeDb, syncConfig, APP_VERSION, cbNoter, cbNoterCertificat, fdDocSave };')({});
const C = (o) => JSON.parse(JSON.stringify(o)); const LE = '2026-12-27'; const bon = (r) => { if (!r.ok) throw new Error(r.msg); return r; };
const d = L.normalizeDb(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', 'fixtures', 'base-0.214.0-alpha.1-langues.json'), 'utf8'))); L.syncConfig(d);
const op = (n, o) => ({ numeroBio: `99${n}`, nom: `OPÉRATEUR FICTIF ${n}`, siret: '', etat: 'certifie', organisme: 'Organisme Fictif', organismeCode: 'FR-BIO-99', engagementLe: '2020-05-04', suspensionLe: '', arretLe: '', enConversion: false, lien: '', ref: '', ...o });
bon(L.cbNoter(d, 'intrants', d.fournisseurs[0].id, op(1), { jour: LE, maintenant: `${LE}T12:00:00.000Z`, uid: 'essai' }));
bon(L.cbNoter(d, 'partenaires', d.apporteurs[0].id, op(2, { etat: 'suspendu', suspensionLe: '2026-11-15' }), { jour: LE, maintenant: `${LE}T12:00:00.000Z`, uid: 'essai' }));
bon(L.cbNoterCertificat(d, 'exploitation', 'exploitation', { ref: 'FR-BIO-99.250-0012345.2026.001', nom: 'DOMAINE FICTIF', organisme: 'Organisme Fictif', debut: '2026-01-01', fin: '2027-12-31' }, { jour: LE, maintenant: `${LE}T12:00:00.000Z`, uid: 'essai' }));
bon(L.fdDocSave(d, { domaine: 'exploitation', fournisseurId: 'exploitation', type: 'bio_ue', organisme: 'Organisme Fictif', numero: 'FR-BIO-99.250-0012345.2026.001', debut: '2026-01-01', fin: '2027-12-31', portee: 'tous', produitIds: [], notes: 'essai fictif' }, null, 'essai', `${LE}T12:00:00.000Z`));
const D = L.normalizeDb(C(d)); if (JSON.stringify(L.normalizeDb(C(D))) !== JSON.stringify(D)) throw new Error('Normalisation non idempotente');
D.meta.version = L.APP_VERSION; const out = path.join(__dirname, '..', 'test', 'fixtures', 'base-0.215.0-alpha.1-certif-bio.json');
fs.writeFileSync(out, JSON.stringify(D)); console.log('écrit', out);
