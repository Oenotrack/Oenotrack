// 0.208.0-alpha.1 (lot a) : le site en petits fichiers (L8-02, L8-04, L8-05) — programme, données de référence et langues à part ; avancement à la
// première visite ; rien ne s'ouvre à moitié ; tout hors ligne, six langues comprises ; mise à jour qui ne prend que ce qui a changé ; passage
// depuis le site d'une seule page et retour ; langue de l'appareil. Paquet web servi en local (lancer python3 tools/paquet-web.py avant).
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import { open } from './ui.mjs'; import { servirSite, versionSuivante, siteDUnePage } from './site.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const dir = path.dirname(new URL(import.meta.url).pathname); const web = path.join(dir, '..', 'dist', 'web', 'oenotrack-web'); const seul = path.join(dir, '..', 'dist', 'cuverie.html');
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko += 1; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 900) : ''); };
if (!fs.existsSync(path.join(web, 'app'))) { console.log('✗ ÉCHEC paquet web absent : python3 tools/paquet-web.py'); process.exit(1); }
const APP = fs.readdirSync(path.join(web, 'app')).filter((f) => /\.js$/.test(f)).sort(); const nomDe = (f) => f.replace(/-[0-9a-f]{12}\.js$/, ''); const page0 = fs.readFileSync(path.join(web, 'index.html'), 'utf8'); const sw0 = fs.readFileSync(path.join(web, 'sw.js'), 'utf8');
const LG = { en: ['English', 'Settings'], es: ['Español', 'Configuración'], it: ['Italiano', 'Impostazioni'], de: ['Deutsch', 'Einstellungen'], pt: ['Português', 'Definições'] };
const attendre = async (f, ms = 30000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const r = await f().catch(() => false); if (r) return r; await new Promise((x) => { setTimeout(x, 150); }); } return false; }; // une page qui se recharge n'est pas une erreur

/* ---------- 1. les fichiers ---------- */
{
  const M = 1048576; const T = Object.fromEntries(APP.map((f) => [f, fs.readFileSync(path.join(web, 'app', f))])); const h = (o) => crypto.createHash('sha256').update(o);
  ok('1. chaque fichier porte l’empreinte de son contenu ; la page et le service worker citent les mêmes', APP.length > 20 && APP.every((f) => f.endsWith(`-${h(T[f]).digest('hex').slice(0, 12)}.js`) && page0.includes(`"app/${f}","sha256-${h(T[f]).digest('base64')}",${T[f].length}]`) && sw0.includes(`["./app/${f}", "sha256-${h(T[f]).digest('base64')}"]`)), APP);
  ok('1. aucun fichier lourd : page sous 1 Mio, le plus gros loin des 25 Mio de l’hébergeur', page0.length < M && Math.max(...APP.map((f) => T[f].length)) < 7 * M, [page0.length, Math.max(...APP.map((f) => T[f].length))]);
  ok('1. données, moteur, interface, six langues (une série de fichiers par langue, textes français à part)', ['cahiers', 'communes', 'appellations', 'douane', 'catalogues', 'icones', 'exemple', 'moteur', 'interface', 'langue-cles-1', ...Object.keys(LG).map((l) => `langue-${l}-1`)].every((n) => APP.some((f) => nomDe(f) === n)));
  // 0.214.0-alpha.1 : troisième script, la langue de l'appareil au démarrage ; chaque script écrit dans la page a son empreinte, et aucune n'est en trop
  const donnees = [...page0.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  ok('1. une seule fiche de données pour les moteurs de recherche, jamais exécutée', donnees.length === 1 && donnees[0]['@type'] === 'SoftwareApplication' && donnees[0].offers.price === '0', donnees); // 1.0.0-beta.5
  const ecrits = [...page0.matchAll(/<script(?! type="application\/ld\+json")(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${h(Buffer.from(m[1])).digest('base64')}'`); const regle = (/script-src ([^;]+);/.exec(page0) || [])[1] || '';
  ok('1. politique de sécurité : trois scripts écrits dans la page, chacun avec son empreinte, tout le reste vient du site ; ni « eval » ni adresse étrangère', ecrits.length === 3 && regle.trim().split(/\s+/).sort().join(' ') === ["'self'", ...ecrits, "'wasm-unsafe-eval'", 'https://accounts.google.com/gsi/client'].sort().join(' ') && !/<script[^>]+src=/.test(page0), [ecrits, regle]);
  ok('1. fichiers à nom unique gardés par le navigateur ; la page, elle, est revérifiée', /\/app\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/.test(fs.readFileSync(path.join(web, '_headers'), 'utf8')));
}
const navigateur = await chromium.launch(); const S = await servirSite({ dossier: web, port: 8915 });
const contexte = async (o = {}) => {
  const ctx = await navigateur.newContext({ viewport: { width: 1280, height: 860 }, locale: 'fr-FR', serviceWorkers: 'allow', ...o }); if (o.init) await ctx.addInitScript(o.init); await ctx.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`)); });
  if (!o.accueil) await ctx.addInitScript(() => { try { if (!localStorage.getItem('oenotrack-accueil')) localStorage.setItem('oenotrack-accueil', 'vu'); sessionStorage.setItem('oenotrack-cloud-ouverture', '1'); } catch (e) { /* ignoré */ } });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.setDefaultTimeout(30000);
  const app = (ms) => attendre(() => page.evaluate(() => !!document.querySelector('#tab-params')), ms); const panne = () => attendre(() => page.evaluate(() => !!document.querySelector('[data-demarrage="panne"]')), 20000); const installe = () => attendre(() => page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active && r.active.state === 'activated' && !r.installing && navigator.serviceWorker.controller); }), 60000);
  const versions = () => page.evaluate(() => caches.keys().then((k) => k.filter((x) => x.startsWith('oenotrack-')).sort())); const gardes = () => page.evaluate(async () => { const o = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (/\/app\//.test(r.url)) o.push(r.url.split('/app/')[1]); return o.sort(); });
  return { ctx, page, errors, app, panne, installe, versions, gardes, texte: (s) => page.locator(s).innerText().then((x) => x.replace(/\s+/g, ' ')) };
};
/* ---------- 1 bis. fichier demandé trop tôt pendant une livraison (0.222.0-beta.1) ---------- */
{
  const lire = async (p) => { const r = await fetch(S.adresse + p); return { s: r.status, c: r.headers.get('cache-control') || '', t: await r.text() }; };
  for (const p of ['app/langue-de-7-000000000000.js', 'guides/absent-1-00000000.webp', 'vendor/absent.js']) { const r = await lire(p); ok(`1 bis. ${p.split('/')[0]}/ : un fichier absent répond 404, jamais gardé, jamais la page d’accueil`, r.s === 404 && r.c === 'no-store' && !/id="root"/.test(r.t), [r.s, r.c]); }
  const r = await lire('cgu'); ok('1 bis. pages légales : l’hébergeur n’y ajoute rien (adresse de contact lisible, aucune mesure d’audience)', r.s === 200 && /no-transform/.test(r.c) && !/immutable/.test(r.c), r.c); S.vider();
}
const choisir = (page, lg) => page.evaluate((id) => langueChanger(id), lg);

/* ---------- 2. première visite, puis hors ligne dans les six langues ---------- */
{
  const X = await contexte(); S.retardMs = 1300; await X.page.goto(S.adresse, { waitUntil: 'commit' });
  const vues = []; await attendre(async () => { const v = await X.page.evaluate(() => { const b = document.querySelector('[data-demarrage="charge"] [role=progressbar]'); return b ? [Number(b.getAttribute('aria-valuenow')), b.closest('[data-demarrage]').innerText] : document.querySelector('#tab-params') ? 'fini' : null; }); if (Array.isArray(v)) { if (!vues.length) await X.page.screenshot({ path: SC + '/shots/t315-chargement.png' }); vues.push(v); } return v === 'fini'; });
  S.retardMs = 0; ok('2. première visite sur un réseau lent : barre d’avancement et phrase claire, puis l’application s’ouvre', vues.length > 0 && /Première ouverture : Œnotrack s’installe sur cet appareil/.test(vues[0][1]) && /\d+ %/.test(vues[0][1]) && await X.app(), vues.slice(0, 3));
  ok('2. … en français, aucune langue n’est demandée par la page', !(await X.page.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name).filter((n) => /langue-/.test(n)))).length);
  ok('2. … tout est ensuite gardé sur l’appareil : la page et chaque fichier de cette version', await X.installe() && JSON.stringify(await X.gardes()) === JSON.stringify(APP) && (await X.versions()).length === 1);
  await X.ctx.setOffline(true); await S.fermer(); await X.page.reload(); ok('2. sans réseau : l’application s’ouvre', await X.app());
  for (const [lg, [, mot]] of Object.entries(LG)) { await choisir(X.page, lg); const vu = await attendre(async () => (await X.page.evaluate(() => [LANGUE, document.documentElement.lang, traduire('Paramètres')])).join() === `${lg},${lg},${mot}`, 8000); await X.page.reload(); await X.app(); const r = await X.page.evaluate(() => [LANGUE, document.querySelector('#tab-params').getAttribute('aria-label') || document.querySelector('#tab-params').innerText]); ok(`2. sans réseau, ${LG[lg][0]} : choisie, puis gardée après avoir rouvert`, vu && r[0] === lg && r[1].includes(mot), r); }
  const auSite = await X.page.evaluate(() => LANGUES_TRAD.map((l) => { tradPreparer(l); return [l, TRAD[l] ? Object.keys(TRAD[l]).length : 0, TRAD_RE[l] ? TRAD_RE[l].length : 0]; }));
  const F = await open({}); const auSeul = await F.page.evaluate(() => LANGUES_TRAD.map((l) => { tradPreparer(l); return [l, Object.keys(TRAD[l]).length, TRAD_RE[l].length]; })); const pt = await F.page.evaluate(() => [Object.entries(TRAD.pt), TRAD_RE.pt.map((m) => [m.src, m.dst])]); await F.browser.close(); const pt2 = await X.page.evaluate(() => [Object.entries(TRAD.pt), TRAD_RE.pt.map((m) => [m.src, m.dst])]);
  ok('2. … mêmes lignes et mêmes phrases à valeurs, dans le même ordre, que dans le fichier seul', JSON.stringify(auSeul[4]) === JSON.stringify(auSite[4]) && auSeul[0][1] > 10000 && JSON.stringify(pt) === JSON.stringify(pt2), [auSeul, auSite]);
  // 0.209.0-alpha.1 : l'index du code (« Comment faire ? ») n'est lu qu'à la première question, même sans réseau
  await choisir(X.page, 'fr'); await attendre(async () => (await X.page.evaluate(() => LANGUE)) === 'fr'); await X.page.reload(); await X.app(); const lus = () => X.page.evaluate(() => performance.getEntriesByType('resource').filter((r) => /\/app\/aide-/.test(r.name)).length); const avantQ = await lus();
  await X.page.evaluate(() => document.querySelector('[data-aide-bouton]').click()); const QF = X.page.locator('[data-guides-recherche]'); await QF.fill('pourquoi mon dégorgement est refusé, pas sur pointes'); await QF.press('Enter'); const rep = await attendre(() => X.page.evaluate(() => { const e = document.querySelector('[data-aide-trouve]'); return e ? e.innerText : ''; }), 20000);
  ok('2. sans réseau, « Comment faire ? » : l’index de l’application est lu à la première question seulement, et répond', avantQ === 0 && (await lus()) >= 1 && /sur pointes/.test(rep) && !(await X.page.locator('[data-aide-sans-code]').count()), [avantQ, String(rep).slice(0, 300)]);
  ok('2. aucune erreur, politique de sécurité respectée', !X.errors.length && !(await X.page.evaluate(() => window.__csp)).length, X.errors); await X.ctx.close();
}
const S2 = await servirSite({ dossier: web, port: 8916 });

/* ---------- 3. langue de l'appareil ---------- */
{
  for (const [nom, locale, init, lg] of [['néerlandais : anglais', 'nl-NL', null, 'en'], ['allemand d’Autriche : allemand', 'de-AT', null, 'de'], ['néerlandais, mais Œnotrack déjà utilisé : français gardé', 'nl-NL', () => { if (!localStorage.getItem('oenotrack-db-v2')) localStorage.setItem('oenotrack-db-v2', '{"ops":[],"lots":[]}'); }, 'fr'], ['néerlandais, italien déjà choisi : italien', 'nl-NL', () => localStorage.setItem('oenotrack-langue', 'it'), 'it']]) {
    const X = await contexte({ locale, init, serviceWorkers: 'block' }); await X.page.goto(S2.adresse); const vu = await X.app(); const r = vu && await X.page.evaluate(() => [LANGUE, document.documentElement.lang, localStorage.getItem('oenotrack-langue')]); ok(`3. appareil en ${nom}`, vu && r.every((x) => x === lg), r); await X.ctx.close(); }
  // langue à la demande sans service worker : elle arrive, ou l'écran garde la sienne et le dit
  const X = await contexte({ serviceWorkers: 'block' }); await X.page.goto(S2.adresse); await X.app(); S2.pannes = [{ re: /langue-de-/, quoi: '404' }]; await X.page.evaluate(() => { window.__avant = traduire('Paramètres'); }); await choisir(X.page, 'de');
  const L = X.page.locator('[data-langue-etat]').first(); ok('3. langue choisie : l’écran dit qu’elle arrive', await attendre(async () => /Cette langue arrive…/.test(await L.innerText()), 4000)); const dit = await attendre(async () => (await L.getAttribute('data-langue-etat')) === 'echec' && (await L.innerText()), 15000);
  ok('3. … elle n’arrive pas : français gardé, phrase claire', /Cette langue n’est pas encore sur cet appareil/.test(dit) && (await X.page.evaluate(() => [LANGUE, localStorage.getItem('oenotrack-langue')])).join() === 'fr,fr', dit);
  S2.pannes = []; await X.page.evaluate(() => { langueChanger('de'); langueChanger('es'); }); ok('3. … deux choix de suite : le dernier l’emporte ; la phrase disparaît', await attendre(async () => (await X.page.evaluate(() => LANGUE)) === 'es', 8000) && (await X.page.waitForTimeout(1500), await X.page.evaluate(() => LANGUE)) === 'es' && (await X.page.locator('[data-langue-etat]').count()) === 0);
  await choisir(X.page, 'de'); ok('3. … l’allemand vient ensuite', await attendre(async () => (await X.page.evaluate(() => traduire('Paramètres'))) === 'Einstellungen', 8000)); await X.ctx.close();
}
/* ---------- 4. un fichier manque : rien ne s'ouvre, la base n'est pas touchée ---------- */
{
  const temoin = '{"temoin":"base fictive","ops":[1,2,3]}'; const poser = (t) => `if (!localStorage.getItem('oenotrack-db-v2')) localStorage.setItem('oenotrack-db-v2', ${JSON.stringify(t)});`;
  for (const [nom, re, quoi] of [['données absentes (404)', /cahiers-/, '404'], ['page rendue à la place du programme', /moteur-/, 'page'], ['fichier coupé', /interface-/, 'coupe'], ['fichier retouché, même taille', /communes-/, 'modifie']]) {
    const X = await contexte({ serviceWorkers: 'block' }); await X.ctx.addInitScript({ content: poser(temoin) }); S2.pannes = [{ re, quoi }]; await X.page.goto(S2.adresse); const vu = await X.panne(); const t = vu && await X.texte('[data-demarrage="panne"]');
    const e = vu && await X.page.evaluate(() => [localStorage.getItem('oenotrack-db-v2'), typeof act, !!document.querySelector('#tab-params'), getComputedStyle(document.getElementById('fatal')).display]); if (quoi === 'page') await X.page.screenshot({ path: SC + '/shots/t315-panne.png' });
    ok(`4. ${nom} : écran clair avec « Réessayer », rien d’ouvert, base intacte`, vu && /Œnotrack n’a pas pu s’ouvrir/.test(t) && /les données de cet appareil sont intactes/.test(t) && e[0] === temoin && !e[2] && e[3] === 'none', [t, e]);
    S2.pannes = []; await X.page.locator('[data-demarrage-reessayer]').click(); ok('4. … « Réessayer » : l’application s’ouvre', await X.app()); await X.ctx.close(); }
  const X = await contexte({ locale: 'en-GB', serviceWorkers: 'block', viewport: { width: 390, height: 844 } }); S2.pannes = [{ re: /langue-en-3/, quoi: '404' }]; await X.page.goto(S2.adresse); await X.panne(); const t = await X.texte('[data-demarrage="panne"]'); ok('4. en anglais au téléphone, langue incomplète : même écran, dans la langue de l’appareil', /Œnotrack could not open/.test(t) && /Try again/.test(t) && await X.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), t); S2.pannes = []; await X.ctx.close();
}
/* ---------- 5. copie de l'appareil abîmée ---------- */
{
  const X = await contexte(); await X.page.goto(S2.adresse); await X.app(); await X.installe(); const effacer = () => X.page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) if (/\/app\/communes-/.test(r.url)) await c.delete(r); } });
  await effacer(); await X.page.reload(); ok('5. un fichier effacé par le navigateur : repris du réseau et rangé de nouveau', await X.app() && await attendre(async () => (await X.gardes()).length === APP.length, 5000));
  // le navigateur d'essai, rechargé sans réseau, n'annonce pas lui-même le retour du réseau : événement envoyé à la main
  await effacer(); await X.ctx.setOffline(true); S2.pannes = [{ re: /communes-/, quoi: '404' }]; await X.ctx.clearCookies(); const cdp = await X.ctx.newCDPSession(X.page); await cdp.send('Network.clearBrowserCache'); await X.page.reload();
  ok('5. … sans réseau : l’écran le dit au lieu d’ouvrir sans ces données', await X.panne()); S2.pannes = []; await X.ctx.setOffline(false); await X.page.evaluate(() => window.dispatchEvent(new Event('online'))); ok('5. … au retour du réseau, l’application s’ouvre d’elle-même', await X.app()); await X.ctx.close();
}
/* ---------- 6. nouvelle version ---------- */
{
  const v2 = path.join(SC, 't315-v2'); const N = versionSuivante(web, v2, 'suivante-1', { moteur: '\nwindow.__suivante = 1;\n', 'langue-en-5': '\n' }); const X = await contexte(); await X.page.goto(S2.adresse); await X.app(); await X.installe(); const avant = await X.versions();
  const maj = async () => { await X.page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()).catch(() => null)); return attendre(() => X.page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return !r.installing; }), 40000); };
  // une version dont un fichier est mauvais n'est jamais installée
  S2.changer(v2); S2.pannes = [{ re: new RegExp(N[0]), quoi: 'coupe' }]; S2.vider(); await maj(); ok('6. nouvelle version dont un fichier arrive abîmé : refusée en entier, l’ancienne reste seule', JSON.stringify(await X.versions()) === JSON.stringify(avant) && JSON.stringify(await X.gardes()) === JSON.stringify(APP)); await X.page.reload(); ok('6. … et s’ouvre toujours', await X.app() && !(await X.page.evaluate(() => window.__suivante)));
  S2.pannes = []; S2.vider(); await maj(); await attendre(async () => (await X.versions()).join().includes('suivante-1')); const pris = S2.demandes(/^\/app\//).filter((d) => d.startsWith('200')).map((d) => d.split('/app/')[1]).sort(); const Mo = S2.transmis() / 1e6;
  ok(`6. nouvelle version : seuls les ${N.length} fichiers changés peuvent être téléchargés (celui déjà reçu à l’essai d’avant ne l’est plus) (${Mo.toFixed(2)} Mo en tout)`, pris.length > 0 && pris.every((f) => N.includes(f)) && Mo < 2, [pris, Mo]);
  await X.page.evaluate(() => sessionStorage.removeItem('oenotrack-sw-maj')).catch(() => null); await X.page.reload(); ok('6. … appliquée au démarrage suivant', await attendre(() => X.page.evaluate(() => window.__suivante === 1 && !!document.querySelector('#tab-params'))));
  ok('6. … une seule version gardée, avec ses fichiers à elle : jamais deux versions mêlées', await attendre(async () => (await X.versions()).join() === 'oenotrack-suivante-1' && JSON.stringify(await X.gardes()) === JSON.stringify(fs.readdirSync(path.join(v2, 'app')).filter((f) => /\.js$/.test(f)).sort())), [await X.versions(), (await X.gardes()).length]);
  await X.ctx.setOffline(true); await X.page.reload(); ok('6. … et s’ouvre sans réseau', await X.app() && await X.page.evaluate(() => window.__suivante === 1)); await X.ctx.close(); S2.changer(web);
}
/* ---------- 7. depuis le site d'une seule page (jusqu'à la 0.205), et retour ---------- */
{
  const v1 = path.join(SC, 't315-v1'); siteDUnePage(web, v1, { seul, modele: path.join(dir, 'fixtures', 'site', 'sw-modele-0.205.js'), version: 'une-page' }); S2.changer(v1); const X = await contexte(); await X.page.goto(S2.adresse); ok('7. site d’une seule page : ouvert et installé', await X.app() && await X.installe() && (await X.versions()).join() === 'oenotrack-une-page' && await X.page.evaluate(() => !window.OENOTRACK_DEMARRAGE));
  await X.page.evaluate(async () => { const d = JSON.parse(coffreLire(STORAGE_KEY)); d.entreprise = { ...(d.entreprise || {}), nom: 'Domaine fictif 315' }; coffreEcrire(STORAGE_KEY, JSON.stringify(d)); await coffreAttendre(); }); const nomBase = () => X.page.evaluate(() => JSON.parse(coffreLire(STORAGE_KEY)).entreprise.nom);
  const passer = async (d, v, decoupe) => { S2.changer(d); await X.page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update())); await attendre(() => X.page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration()).waiting), 60000); await X.page.evaluate(() => sessionStorage.removeItem('oenotrack-sw-maj')); await X.page.reload(); return attendre(async () => (await X.versions()).join() === v && await X.page.evaluate((x) => !!window.OENOTRACK_DEMARRAGE === x && !!document.querySelector('#tab-params'), decoupe), 40000); };
  const vNeuve = /const VERSION = '([^']+)'/.exec(sw0)[1]; ok('7. passage au site en petits fichiers : au démarrage suivant, base gardée', await passer(web, vNeuve, true) && (await nomBase()) === 'Domaine fictif 315' && JSON.stringify(await X.gardes()) === JSON.stringify(APP), await X.versions());
  ok('7. retour au site d’une seule page : base gardée, plus aucun fichier de l’autre', await passer(v1, 'oenotrack-une-page', false) && (await nomBase()) === 'Domaine fictif 315' && !(await X.gardes()).length, await X.versions()); ok('7. aucune erreur', !X.errors.length, X.errors); await X.ctx.close();
}
await navigateur.close(); await S2.fermer();
/* ---------- 8. fichier seul : toujours complet, en une page ---------- */
{ const { browser, page, errors } = await open({}); const r = await page.evaluate(() => { const o = LANGUES_TRAD.map((l) => { langueChanger(l); return LANGUE === l && traduire('Paramètres') !== 'Paramètres'; }); langueChanger('fr'); return [o.every(Boolean), !window.OENOTRACK_DEMARRAGE, LANGUE]; }); ok('8. fichier seul : six langues dans la page, changées aussitôt', r[0] && r[1] && r[2] === 'fr' && !errors.length, [r, errors]); await browser.close(); }
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
