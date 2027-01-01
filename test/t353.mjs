// 0.224.0-beta.1 : envois plus légers, première étape — base compressée lue partout où une base entre (dossier relié en clair et chiffré, copie
// du dossier, sauvegarde importée, fichier de synchronisation, point de restauration), avec et sans la décompression du navigateur ; (0.225)
// écriture légère : t354 ; fichier trop récent, coupé ou abîmé : dit, jamais remplacé ; appareils du dossier à mettre à jour ; anglais, téléphone.
// Données fictives.
import { open } from './ui.mjs'; import { services } from './mocks-cloud.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 900) : ''); };
const ici = JSON.parse(fs.readFileSync(new URL('./fixtures/base-0.125.0-alpha.1-clair.json', import.meta.url), 'utf8')); ici.utilisateurs = []; ici.profils = []; ici.settings.securite = { actif: false }; ici.audit = []; delete ici.meta.exemple; delete ici.meta.syncQuarantaine; delete ici.settings.chiffrement; delete ici.meta.souche; ici.docs = [];
const txt = async (l) => (await l.innerText()).replace(/\s+/g, ' ');
const MDP = 'mot de passe fictif 353';
const poser = (cle, d, plus) => `if (!localStorage.getItem('${cle}')) { localStorage.setItem('oenotrack-db-v2', ${JSON.stringify(JSON.stringify(d))}); localStorage.setItem('${cle}', '1'); } ${plus || ''}`;
const dbDe = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2')));
const toastsDe = async (page) => (await page.locator('.toast').allInnerTexts()).join(' | ');
// fichier écrit par un autre appareil, dans la page (fonctions de l'application) ; o : { note, version, tag, nom, forme: clair | compresse | chiffre | chiffreAncien, entete, le }
const fabriquer = (page, ancien, o) => page.evaluate(async ({ ancien, o }) => {
  const k = await chiffrementCleAppareil(null); let t = ancien; const e = enveloppeChiffree(t); if (e) t = await dechiffrerTexte(k, e); t = await baseTexteOuvrir(t); const j = JSON.parse(t);
  if (o.note) j.db.contenants[0].notes = o.note; j.db.meta.modifLe = o.le || '2027-06-21T09:30:00.000Z'; const { format, formatVersion, ...reste } = j; const id = `sX${Math.random().toString(36).slice(2)}`;
  const s = JSON.stringify({ format, formatVersion, ...(o.entete || {}), ...reste, appVersion: o.version || '0.225.0-beta.1', sync: { ...j.sync, id, ancetres: [j.sync.id, ...(j.sync.ancetres || [])].slice(0, 20), appareil: o.tag || 'autre1', appareilNom: o.nom || 'Tablette du chai', version: o.version || '0.225.0-beta.1', ecritLe: o.le || '2027-06-21T09:30:00.000Z' } });
  return o.forme === 'compresse' ? compresserTexte(s) : o.forme === 'chiffre' ? chiffrerTexteCompresse(k, s) : o.forme === 'chiffreAncien' ? chiffrerTexte(k, s) : s;
}, { ancien, o });

// ======================== 1. dossier relié (Google Drive simulé)
{
  const S = services(); const G = S.google;
  const init = { content: `localStorage.setItem('oenotrack-config', JSON.stringify({ google: { clientId: 'g-id.apps.googleusercontent.com' } })); sessionStorage.setItem('oenotrack-cloud-ouverture', '1'); ${poser('t353', ici)}` };
  const { browser, page, errors } = await open({ https: true, routes: S.routes, init, date: '2027-06-21T10:00:00', viewport: { width: 1360, height: 900 } }); page.setDefaultTimeout(12000);
  const vraies = () => errors.filter((x) => !/Failed to load resource: the server responded with a status of (401|404|409|412)/.test(x));
  const top = () => page.locator('.overlay').last(); const focus = async (ms = 3500) => { await page.evaluate(() => window.dispatchEvent(new Event('focus'))); await page.waitForTimeout(ms); };
  const F = () => Object.values(G.fichiers).find((f) => f.name === 'oenotrack-base.json' && !f.trashed); const lu = () => F().contenu.toString('utf8');
  const deposer = (t) => { const f = F(); f.contenu = Buffer.from(t); f.version += 1; f.headRevisionId = `x${f.version}`; };
  const params = async () => { await page.click('#tab-params'); await page.waitForTimeout(300); await page.locator('[data-params-item="sauvegarde"]').first().click(); await page.waitForTimeout(600); };
  const sync = async () => { await page.locator('button', { hasText: /Synchroniser maintenant|Synchronise now|Sync now/i }).first().click(); await page.waitForTimeout(3500); };
  await params(); await page.locator('[data-fournisseur="google"] button.btn').click(); await page.waitForTimeout(900);
  await top().locator('input[aria-label="Nom du nouveau dossier"]').fill('Dossier fictif 353'); await top().locator('button', { hasText: 'Créer ici' }).click(); await page.waitForTimeout(700);
  await top().locator('.sheet-f button', { hasText: 'Utiliser' }).click(); await page.waitForTimeout(2800);
  ok('1. dossier relié : écrit sous l’ancienne forme', /^\{"format":"oenotrack-sauvegarde","formatVersion":1,"app"/.test(lu()) && !/versionMin/.test(lu().slice(0, 2000)), lu().slice(0, 200));
  ok('1. un seul appareil : pas de liste d’appareils', await page.locator('[data-appareils-prets]').count() === 0);
  // compressé en clair
  { const a = lu(); const b = await fabriquer(page, a, { forme: 'compresse', note: 'reçu compressé 353' }); deposer(b); ok('1. fichier de l’autre appareil compressé : au moins quatre fois plus court', /^\{"format":"oenotrack-compresse"/.test(b) && b.length * 4 < a.length, [a.length, b.length]); await sync();
    const d = await dbDe(page); ok('2. compressé en clair : reçu', d.contenants[0].notes === 'reçu compressé 353' && await page.locator('[data-cloud-panne]').count() === 0, [d.contenants[0].notes, await txt(page.locator('[data-cloud]'))]);
    ok('2. appareils du dossier : tous à jour', await page.locator('[data-appareils-prets="2"][data-appareils-pas-prets="0"]').count() === 1 && /tous à jour/.test(await txt(page.locator('[data-appareils-prets] summary')))); }
  // chiffrement de l'équipe
  await page.locator('[data-chiffrement] button', { hasText: 'Activer le chiffrement…' }).click(); await page.waitForTimeout(300); await top().locator('input[type=password]').nth(0).fill(MDP); await top().locator('input[type=password]').nth(1).fill(MDP); await top().locator('button', { hasText: 'Enregistrer' }).click(); await page.waitForTimeout(6000);
  ok('3. ensuite, un envoi d’ici repart chiffré, sous la forme compressée déjà vue dans le dossier (0.225)', /^\{"format":"oenotrack-chiffre","formatVersion":2,/.test(lu()), lu().slice(0, 120));
  { const b = await fabriquer(page, lu(), { forme: 'chiffre', note: 'reçu compressé et chiffré 353', le: '2027-06-21T09:40:00.000Z' }); deposer(b); await sync(); const d = await dbDe(page); ok('3. compressé puis chiffré : reçu', /"formatVersion":2,/.test(b.slice(0, 80)) && d.contenants[0].notes === 'reçu compressé et chiffré 353', [b.slice(0, 80), d.contenants[0].notes]); }
  // appareil en retard
  { const b = await fabriquer(page, lu(), { forme: 'chiffreAncien', note: 'reçu ancien 353', version: '0.223.0-beta.1', tag: 'vieux1', nom: 'Ordinateur du bureau', le: '2027-06-21T09:50:00.000Z' }); deposer(b); await sync();
    const L = page.locator('[data-appareils-prets]'); await L.locator('summary').click(); await page.waitForTimeout(200); const t = await txt(L);
    ok('4. appareil d’avant la 0.224 : nommé, avec sa version, à mettre à jour ; les autres prêts', await L.getAttribute('data-appareils-pas-prets') === '1' && /1 à mettre à jour/.test(t) && /Ordinateur du bureau version 0\.223\.0-beta\.1/.test(t) && await L.locator('li').first().getAttribute('data-appareil-pret') === 'attendre' && await L.locator('[data-appareil-pret="pret"]').count() === 2 && /cet appareil/.test(t), t); await page.screenshot({ path: SC + '/shots/t353-appareils.png' }); }
  // trop récent
  const bon = lu(); const avant = JSON.stringify((await dbDe(page)).contenants);
  { const j = JSON.parse(bon); const { format, formatVersion, ...reste } = j; const b = JSON.stringify({ format, formatVersion, versionMin: '9.0.0', ...reste }); deposer(b); const n = F().version; await sync(); await sync();
    const c = await txt(page.locator('[data-cloud]')); const p = page.locator('[data-cloud-panne="recent"]');
    ok('5. dossier d’une version plus récente : bandeau « Mettez cet appareil à jour » aussitôt, sans mot de passe demandé', await p.count() === 1 && /Mettez cet appareil à jour/.test(await txt(p)) && !/pas encore envoyées/.test(await txt(p)) && /version plus récente d’Œnotrack/.test(c) && await page.locator('[data-cloud-mdp],[data-cloud-clair]').count() === 0, [c, await p.count()]);
    ok('5. … ni le dossier ni l’appareil ne changent', lu() === b && F().version === n && JSON.stringify((await dbDe(page)).contenants) === avant); await page.screenshot({ path: SC + '/shots/t353-recent.png' });
    await page.locator('button', { hasText: 'Changer de dossier' }).first().click(); await page.waitForTimeout(1200); await page.waitForTimeout(800);
    ok('5. … relié de nouveau : dit avant de choisir ; seul choix : fermer, ou remplacer (confirmé deux fois)', await top().locator('[data-dossier-trop-recent]').count() === 1 && await top().locator('.sheet-f button').count() === 2 && await top().locator('[data-dossier-remplacer]').count() === 1, await txt(top())); await page.screenshot({ path: SC + '/shots/t353-dossier.png' }); await top().locator('.sheet-f button').first().click(); await page.waitForTimeout(400); }
  { deposer(bon.slice(0, Math.floor(bon.length / 2))); const b = lu(); await sync(); const c = await txt(page.locator('[data-cloud]')); ok('6. fichier du dossier coupé en deux : dit, jamais pris pour un fichier en clair ni remplacé', /coupé ou abîmé/.test(c) && await page.locator('[data-cloud-clair]').count() === 0 && lu() === b && JSON.stringify((await dbDe(page)).contenants) === avant, c); }
  deposer(bon); await sync(); ok('6. bon fichier remis : la synchronisation reprend, plus de bandeau', await page.locator('[data-cloud-panne]').count() === 0 && await page.locator('[data-cloud="ok"]').count() === 1, await txt(page.locator('[data-cloud]')));
  // copie compressée dans historique/
  { const hist = Object.values(G.fichiers).find((f) => f.folder && f.name === 'historique'); const x = Object.values(G.fichiers).find((f) => (f.parents || []).includes(hist.id) && !f.trashed); x.contenu = Buffer.from(await fabriquer(page, bon, { forme: 'chiffre', note: 'copie du dossier 353' })); await page.locator('[data-histo-ouvrir]').click(); await page.waitForTimeout(900); await page.locator('[data-histo-reprendre]').first().click(); await page.waitForTimeout(1500); const c = page.locator('[data-cfm-ok]'); ok('7. copie compressée du dossier : lue, confirmation habituelle', await c.count() === 1 && /Sauvegarde du/.test(await txt(page.locator('[data-restaurer-corps]')))); await c.click(); await page.waitForTimeout(2500); ok('7. … reprise', (await dbDe(page)).contenants[0].notes === 'copie du dossier 353', (await dbDe(page)).contenants[0].notes); }
  ok('1–7. aucune erreur dans la page', !vraies().length, vraies().slice(0, 3)); await browser.close();
}
// ======================== 2. navigateur sans compression ni décompression : sauvegarde, fichier de synchronisation, point de restauration
{
  const init = { content: `delete window.showSaveFilePicker; if (sessionStorage.getItem('sans')) { delete window.DecompressionStream; delete window.CompressionStream; } ${poser('t353b', ici)}` };
  const { browser, page, errors } = await open({ https: true, init, date: '2027-06-21T10:00:00', viewport: { width: 1300, height: 900 } }); page.setDefaultTimeout(12000);
  const Fi = await page.evaluate(async (mdp) => {
    const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const doc = (note, plus, sync) => { const x = JSON.parse(JSON.stringify(d)); x.contenants[0].notes = note; return JSON.stringify({ format: 'oenotrack-sauvegarde', formatVersion: 1, ...(plus || {}), app: 'oenotrack', appVersion: '0.225.0-beta.1', exporteLe: '2027-06-20T10:00:00Z', contenu: {}, ...(sync ? { sync } : {}), db: x, fichiers: [] }); };
    const k = await chiffrementDeriver(mdp, null, 10000); const cl = await compresserTexte(doc('import compressé 353'));
    return { clair: cl, chiffre: await chiffrerTexteCompresse(k, doc('import chiffré 353')), recent: doc('x', { versionMin: '9.0.0' }), coupe: cl.slice(0, 20000), sync: await compresserTexte(doc('dépôt compressé 353', null, { id: 'sFICH353', ancetres: [], appareil: 'zz', appareilNom: 'Tablette du chai', ecritLe: '2027-06-20T10:00:00Z' })), point: await compresserTexte(JSON.stringify(JSON.parse(doc('point compressé 353')).db)) }; }, MDP);
  await page.evaluate(() => sessionStorage.setItem('sans', '1')); await page.reload(); await page.waitForTimeout(2200);
  ok('8. navigateur d’essai sans CompressionStream ni DecompressionStream', await page.evaluate(() => typeof DecompressionStream === 'undefined' && typeof CompressionStream === 'undefined'));
  const params = async () => { await page.click('#tab-params'); await page.waitForTimeout(300); await page.locator('[data-params-item="sauvegarde"]').first().click(); await page.waitForTimeout(600); }; await params();
  const importer = async (t, nom) => { await page.locator('input[aria-label="Fichier de sauvegarde à importer"]').setInputFiles({ name: nom || 'sauvegarde-fictive.json', mimeType: 'application/json', buffer: Buffer.from(t) }); await page.waitForTimeout(1800); }; const valider = async () => { await page.locator('[data-cfm-ok]').click(); await page.waitForTimeout(2200); };
  const note = async () => (await dbDe(page)).contenants[0].notes; const n0 = await note();
  await importer(Fi.recent); ok('8. sauvegarde d’une version plus récente : refusée, rien ne change', /Mettez cet appareil à jour/.test(await toastsDe(page)) && await page.locator('[data-cfm-ok]').count() === 0 && await note() === n0, await toastsDe(page)); await page.waitForTimeout(3500);
  await importer(Fi.coupe); ok('8. sauvegarde compressée coupée : refusée, rien ne change', /coupé ou abîmé/.test(await toastsDe(page)) && await page.locator('[data-cfm-ok]').count() === 0 && await note() === n0, await toastsDe(page));
  await importer(Fi.clair); await valider(); ok('8. sauvegarde compressée : importée', await note() === 'import compressé 353', await note()); await params();
  await importer(Fi.chiffre); await page.locator('.overlay input[type=password]').first().fill(MDP); await page.locator('.overlay').last().locator('button', { hasText: 'Déverrouiller' }).click(); await page.waitForTimeout(2500); await valider(); ok('8. sauvegarde compressée et chiffrée : mot de passe, puis importée', await note() === 'import chiffré 353', await note());
  await page.evaluate((t) => { const dt = new DataTransfer(); dt.items.add(new File([t], 'Oenotrack-fictif.json', { type: 'application/json' })); for (const x of ['dragenter', 'dragover', 'drop']) document.querySelector('main').dispatchEvent(new DragEvent(x, { bubbles: true, cancelable: true, dataTransfer: dt })); }, Fi.sync); await page.waitForTimeout(1800);
  ok('9. fichier de synchronisation compressé déposé : lu, rapport ouvert', await page.locator('.overlay .sheet-f .btn-primary', { hasText: 'Synchroniser' }).count() >= 1 && /Tablette du chai/.test(await txt(page.locator('.overlay').last())), await txt(page.locator('.overlay').last())); await page.locator('.overlay .sheet-f .btn-primary', { hasText: 'Synchroniser' }).first().click(); await page.waitForTimeout(2200); ok('9. … réuni', await note() === 'dépôt compressé 353', await note());
  await page.evaluate(async (t) => { await gardeRun('readwrite', (s) => s.put({ id: 'pr353', date: '2027-06-21T23:00:00.000Z', motif: 'Essai 353', resume: { contenants: 1, lots: 1, ops: 1, docs: 0 }, taille: t.length, db: t })); await gardeRun('readwrite', (s) => s.put({ id: 'pr353b', date: '2027-06-21T22:00:00.000Z', motif: 'Essai abîmé 353', resume: { contenants: 1, lots: 1, ops: 1, docs: 0 }, taille: 9, db: t.slice(0, 9000) })); }, Fi.point);
  await page.locator('[data-params-item]', { hasText: 'Sécurité des importations' }).first().click(); await page.waitForTimeout(1500); const lg = (m) => page.locator('[data-points-restauration] tr', { hasText: m }).first();
  await lg('Essai abîmé 353').locator('button', { hasText: 'Revenir' }).click(); await page.waitForTimeout(700); ok('10. point de restauration abîmé : dit, rien ne change', /coupé ou abîmé/.test(await toastsDe(page)) && await page.locator('[data-cfm-ok]').count() === 0 && await note() === 'dépôt compressé 353', await toastsDe(page));
  await lg('Essai 353').locator('button', { hasText: 'Revenir' }).click(); await page.waitForTimeout(500); await valider(); ok('10. point de restauration compressé : la base y revient', await note() === 'point compressé 353', await note());
  ok('8–10. aucune erreur dans la page', !errors.length, errors.slice(0, 3)); await browser.close();
}
// ======================== 3. téléphone, anglais : base de l'appareil trop récente, dossier trop récent
{
  const trop = JSON.parse(JSON.stringify(ici)); trop.meta.versionMin = '9.0.0';
  const { browser, page, errors } = await open({ init: { content: poser('t353c', trop, "localStorage.setItem('oenotrack-langue', 'en');") }, date: '2027-06-21T10:00:00', viewport: { width: 390, height: 844 }, mobile: true }); page.setDefaultTimeout(12000); await page.waitForTimeout(3500);
  const b = page.locator('[data-base-recente]'); ok('11. base de l’appareil d’une version plus récente : dit en anglais, au téléphone', await b.count() === 1 && /Update this device/.test(await txt(b)) && /kept as it is/.test(await txt(b)), await b.count() ? await txt(b) : await txt(page.locator('body')).then((x) => x.slice(0, 600)));
  const g = await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); return [d.meta.versionMin, d.contenants.length, document.documentElement.scrollWidth <= innerWidth + 1]; }); ok('11. … gardée telle quelle, aucun débordement', g[0] === '9.0.0' && g[1] === ici.contenants.length && g[2], g); await page.screenshot({ path: SC + '/shots/t353-base-en.png' });
  ok('11. aucune erreur dans la page', !errors.length, errors.slice(0, 3)); await browser.close();
}
{
  const S = services(); const G = S.google;
  const init = { content: `localStorage.setItem('oenotrack-config', JSON.stringify({ google: { clientId: 'g-id.apps.googleusercontent.com' } })); sessionStorage.setItem('oenotrack-cloud-ouverture', '1'); ${poser('t353d', ici)}` };
  const { browser, page, errors } = await open({ https: true, routes: S.routes, init, date: '2027-06-21T10:00:00', viewport: { width: 390, height: 844 }, mobile: true }); page.setDefaultTimeout(12000);
  const params = async () => { await page.click('#tab-params'); await page.waitForTimeout(400); await page.locator('[data-params-item="sauvegarde"]').first().click(); await page.waitForTimeout(600); }; await params(); const top = () => page.locator('.overlay').last();
  await page.locator('[data-fournisseur="google"] button.btn').click(); await page.waitForTimeout(900); await top().locator('input[aria-label="Nom du nouveau dossier"]').fill('Dossier fictif 353'); await top().locator('button', { hasText: 'Créer ici' }).click(); await page.waitForTimeout(700); await top().locator('.sheet-f button', { hasText: 'Utiliser' }).click(); await page.waitForTimeout(2800);
  const F = Object.values(G.fichiers).find((f) => f.name === 'oenotrack-base.json'); const vieux = await fabriquer(page, F.contenu.toString('utf8'), { note: 'en 353', version: '0.223.0-beta.1', tag: 'vieux1', nom: 'Ordinateur du bureau' }); F.contenu = Buffer.from(vieux); F.version += 1;
  await page.evaluate(() => localStorage.setItem('oenotrack-langue', 'en')); await page.reload(); await page.waitForTimeout(4500); await params(); const L = page.locator('[data-appareils-prets]'); await L.locator('summary').click(); await page.waitForTimeout(300); const t = await txt(L);
  ok('12. téléphone, anglais : appareils du dossier', /Devices using this folder: 1 to be updated/.test(t) && /this device/i.test(t) && /ready/i.test(t) && /To update a device/.test(t) && !/[àé] mettre|prêt|cet appareil/.test(t), t); await L.scrollIntoViewIfNeeded(); await page.screenshot({ path: SC + '/shots/t353-tel-en.png' });
  F.contenu = Buffer.from(await fabriquer(page, F.contenu.toString('utf8'), { entete: { versionMin: '9.0.0' } })); F.version += 1; await page.reload(); await page.waitForTimeout(4500); const p = page.locator('[data-cloud-panne="recent"]');
  ok('12. … dossier d’une version plus récente : bandeau en anglais, page pas plus large que l’écran', await p.count() === 1 && /Update this device/.test(await txt(p)) && /can no longer read it/.test(await txt(p)) && !/Le dossier/.test(await txt(p)) && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), await p.count() ? await txt(p) : 0); await page.screenshot({ path: SC + '/shots/t353-recent-en.png' });
  ok('12. aucune erreur dans la page', !errors.filter((x) => !/Failed to load resource/.test(x)).length, errors.slice(0, 3)); await browser.close();
}
console.log(ko ? `${ko} échec(s)` : 'OK'); process.exit(ko ? 1 : 0);
