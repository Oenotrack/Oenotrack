// 0.206.0-alpha.1 (lot b) : synchronisation légère (aucun calcul quand rien ne change, envois regroupés sur un réseau lent, envoi aussitôt en
// arrière-plan, fermeture retenue), mémoire rendue après chaque saisie, tableur jamais relu dans la page, message d'erreur lisible et détail à
// copier, anglais. Google Drive simulé, données fictives.
import { open } from './ui.mjs'; import { services } from './mocks-cloud.mjs'; import fs from 'fs';
const xlsxVrai = fs.readFileSync(`${process.env.OENOTRACK_OUTILS || '/opt/npm-tools/node_modules'}/xlsx/dist/xlsx.full.min.js`, 'utf8'); const routesXlsx = async (route, u) => { if (u.includes('xlsx')) { await route.fulfill({ contentType: 'text/javascript', body: xlsxVrai }); return true; } return false; };
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 700) : ''); };
const txt = async (l) => ((await l.count()) ? (await l.first().innerText()).replace(/\s+/g, ' ') : ''); const w = (p, ms = 500) => p.waitForTimeout(ms);
const jusqua = async (f, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await new Promise((r) => setTimeout(r, 80)); } return false; };
// remontages saisis entièrement dans la page : un repère d'élément gardé par l'outil d'essai retiendrait lui-même la fiche fermée
const cuveDe = (page) => page.evaluate(() => { const d = JSON.parse(coffreLire(STORAGE_KEY)); const R = getR(d, todayISO()); const p = Object.values(R.portions).filter((x) => x.vol > 100)[0]; return contName(d, p.contenantId); });
const saisir = (page, n, cuve, pauseFin = 500) => page.evaluate(async ([n, cuve, pauseFin]) => {
  const pause = (ms) => new Promise((r) => setTimeout(r, ms)); const att = async (f) => { for (let i = 0; i < 200; i++) { const x = f(); if (x) return x; await pause(50); } throw new Error(`attente ${f}`); };
  const clic = (el) => { for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) el.dispatchEvent(new (t.startsWith('pointer') ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true })); };
  const ecrire = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; let faites = 0;
  for (let i = 0; i < n; i++) {
    if (!document.querySelector('[data-nouvelle-op-panneau]')) clic(document.querySelector('main [data-nouvelle-op][aria-expanded="false"]'));
    clic(await att(() => document.querySelector('[data-nouvelle-op-panneau] [data-op-choix="remontage"]')));
    { const c = await att(() => document.querySelector('.overlay input[placeholder^="Choisir la cuve"]')); c.focus(); clic(c); ecrire.call(c, cuve); c.dispatchEvent(new Event('input', { bubbles: true })); }
    await pause(200); clic(await att(() => [...document.querySelectorAll('[role=option]')].find((x) => x.offsetParent && x.textContent.includes(cuve)))); await pause(150);
    clic([...document.querySelectorAll('.overlay .sheet-f .btn-primary')].pop()); await pause(pauseFin);
    for (let j = 0; j < 4 && document.querySelector('.overlay'); j++) { document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await pause(200); }
    if (!document.querySelector('.overlay')) faites++;
  } return faites; }, [n, cuve, pauseFin]);
{
  const S = services(); let lent = 0; const envois = [];
  const routes = async (route, u) => { const q = route.request(); const envoi = /upload\/drive/.test(u) && /PATCH|POST/.test(q.method()) && (q.postDataBuffer() || '').length > 30000 && !/uploadType=multipart/.test(u); if (envoi) { envois.push(Date.now()); if (lent) await new Promise((r) => setTimeout(r, lent)); } return S.routes(route, u); };
  const init = () => { localStorage.setItem('oenotrack-config', JSON.stringify({ google: { clientId: 'g-id.apps.googleusercontent.com' } })); sessionStorage.setItem('oenotrack-cloud-ouverture', '1'); };
  const { browser, page, errors } = await open({ reel: true, https: true, routes, init, viewport: { width: 1360, height: 900 } }); page.setDefaultTimeout(20000);
  const top = () => page.locator('.overlay').last(); const puce = () => txt(page.locator('[data-cloud-etat]')); const nbDrive = () => { try { return JSON.parse(S.gBase().contenu.toString('utf8')).db.ops.length; } catch (e) { return 0; } };
  const sauvegarde = async () => { await page.click('#tab-params'); await page.click('main button:has-text("Sauvegarde")'); await w(page, 500); };
  await sauvegarde(); await page.locator('[data-fournisseur="google"] button.btn').click(); await w(page, 1000); await top().locator('input[aria-label="Nom du nouveau dossier"]').fill('Dossier fictif 312'); await top().locator('button', { hasText: 'Créer ici' }).click(); await w(page, 700); await top().locator('.sheet-f button', { hasText: 'Utiliser' }).click();
  ok('dossier relié, à jour', await jusqua(async () => /à jour/.test(await puce())), await puce()); await w(page, 2500);
  // 1. rien n'a changé : trois tours, aucun calcul sur la base, aucun instantané relu
  const cpt = await page.evaluate(async () => {
    const N = { emp: 0, dech: 0 }; const e0 = syncEmpreinte; const d0 = coffreTexteDechiffrer; syncEmpreinte = function (d) { N.emp++; return e0(d); }; coffreTexteDechiffrer = function (...a) { N.dech++; return d0(...a); }; window.__N312 = N;
    for (let i = 0; i < 3; i++) { window.dispatchEvent(new Event('focus')); await new Promise((r) => setTimeout(r, 900)); } return { ...N, n: STAB_SYNCHRO.n }; });
  ok('1. trois tours de synchronisation sans changement : aucune empreinte recalculée, aucun instantané relu', cpt.emp === 0 && cpt.dech === 0 && cpt.n >= 4, cpt);
  // 2. une saisie : « à envoyer », puis envoyée en quelques secondes
  const cuve = await cuveDe(page); await page.evaluate(() => document.querySelector('#tab-ops').click()); await w(page, 900); const n0 = nbDrive(); let e0 = envois.length;
  await saisir(page, 1, cuve); const p1 = await puce(); ok('2. saisie validée : la pastille dit « à envoyer »', /à envoyer/.test(p1), p1);
  ok('2. … puis elle est dans le dossier, en un seul envoi', (await jusqua(() => nbDrive() === n0 + 1)) && envois.length === e0 + 1 && await jusqua(async () => /à jour/.test(await puce())), [nbDrive() - n0, envois.length - e0]);
  const calc = await page.evaluate(() => window.__N312.emp); ok('2. … l’empreinte de la base n’est calculée qu’une fois pour cette saisie', calc <= 1, calc);
  // 3. réseau lent : saisies rapprochées réunies
  lent = 3500; await saisir(page, 1, cuve); await jusqua(() => nbDrive() === n0 + 2); await jusqua(async () => /à jour/.test(await puce())); e0 = envois.length;
  const t0 = Date.now(); await saisir(page, 3, cuve, 700); ok('3. réseau lent : trois saisies en plus de trois secondes, aucun envoi entre elles', envois.length === e0 && Date.now() - t0 > 3000, [envois.length - e0, Date.now() - t0]);
  await sauvegarde(); const carte = await txt(page.locator('main [data-cloud]')); ok('3. … Sauvegarde & Drive dit que des saisies attendent, et pourquoi', /Modifications en attente d’envoi/.test(carte) && /Le dernier envoi a pris \d+ s \([\d,]+ [MK]o\)\. Les saisies rapprochées partent ensemble/.test(carte), carte);
  await page.screenshot({ path: `${SC}/shots/t312-envoi-lent.png` });
  // 4. fermeture retenue, envoi aussitôt
  const fermer = () => page.evaluate(() => { const ev = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(ev); return ev.defaultPrevented; });
  ok('4. fermer la page trop tôt : retenu, avec un message', (await fermer()) && await jusqua(async () => /attendez « à jour » avant de fermer/.test(await txt(page.locator('.toast'))), 3000), await txt(page.locator('.toast')));
  ok('4. … et les trois saisies partent aussitôt, ensemble', (await jusqua(() => nbDrive() === n0 + 5)) && envois.length === e0 + 1, [nbDrive() - n0, envois.length - e0]);
  await jusqua(async () => /à jour/.test(await puce())); ok('4. … à jour : la page se ferme sans question', !(await fermer()));
  // 5. application mise en arrière-plan : envoi aussitôt
  await page.evaluate(() => document.querySelector('#tab-ops').click()); await w(page, 700); await saisir(page, 1, cuve, 300); e0 = envois.length;
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  ok('5. application en arrière-plan : la saisie part tout de suite', await jusqua(() => envois.length === e0 + 1, 1500), envois.length - e0);
  await page.evaluate(() => { delete document.visibilityState; }); lent = 0; await jusqua(() => nbDrive() === n0 + 6);
  // 6. avant de verrouiller : rend la main quand tout est parti
  await jusqua(async () => /à jour/.test(await puce())); await saisir(page, 1, cuve, 300); const v = await page.evaluate(async () => CLOUD_HOTE.vider(8000)); ok('6. envoi demandé avant un verrouillage : la main est rendue une fois la saisie dans le dossier', v === true && nbDrive() === n0 + 7, [v, nbDrive() - n0]);
  // 7. mémoire : quinze saisies, les fiches fermées ne restent pas
  const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable'); const noeuds = async () => { for (let i = 0; i < 3; i++) { await cdp.send('HeapProfiler.collectGarbage'); await w(page, 200); } const m = (await cdp.send('Performance.getMetrics')).metrics; return m.find((x) => x.name === 'Nodes').value; };
  await saisir(page, 3, cuve, 350); const na = await noeuds(); await saisir(page, 15, cuve, 350); const nb = await noeuds(); ok('7. quinze saisies de plus : pas plus d’éléments gardés en mémoire (moins de 60 par saisie)', nb - na < 900, [na, nb]);
  ok('aucune erreur', !errors.filter((e) => !/status of (401|404|409|412)/.test(e)).length, errors); await browser.close();
}
{
  const { browser, page, errors } = await open({ routes: routesXlsx, viewport: { width: 1200, height: 850 } }); page.setDefaultTimeout(12000);
  // 8. tableur : lecture à part impossible → refus, jamais dans la page
  const r = await page.evaluate(async () => {
    const X = await loadXlsx(); const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['a'], [1]]), 'F'); const o = X.write(wb, { type: 'array', bookType: 'xlsx' }); const lu = await xlsxClasseur(o, 'array');
    let ici = 0; const lire = X.read; X.read = (...a) => { ici++; return lire(...a); }; const W = window.Worker; const M = []; const essai = async () => { try { await xlsxClasseur(o, 'array'); M.push('lu'); } catch (e) { M.push(e.message); } };
    window.Worker = function () { throw new Error('interdit'); }; await essai(); window.Worker = W; const av = _xlsxWorkerSrc; _xlsxWorkerSrc = 'throw new Error("arrêt")'; await essai(); _xlsxWorkerSrc = av; await essai(); X.read = lire; return { n: lu.SheetNames, ici, M }; });
  ok('8. tableur : lu à part ; lecture à part impossible ou arrêtée → fichier refusé, jamais relu dans la page', r.n[0] === 'F' && r.ici === 0 && /impossible pour l’instant.*rien n’est changé/.test(r.M[0]) && r.M[1] === r.M[0] && r.M[2] === 'lu', r);
  // 9. message de secours
  await page.evaluate(() => { setTimeout(function calculFictif312() { throw new TypeError('valeur fictive absente'); }, 0); }); await w(page, 400); const F = page.locator('#fatal');
  ok('9. erreur imprévue : phrase claire, quoi faire, trois boutons ; détail technique replié', (await F.isVisible()) && /^Œnotrack a rencontré une erreur\. ?Vos données ne sont pas effacées/.test(await txt(F)) && (await F.locator('button').allInnerTexts()).join('|') === 'Recharger la page|Copier le détail|Fermer' && !(await F.locator('pre').isVisible()), await txt(F));
  const det = await F.locator('pre').textContent(); ok('9. … détail : version, empreinte de la construction, message et endroit exact', /Œnotrack \d+\.\d+\.\d+-\w+\.\d+ · [0-9a-f]{12}/.test(det) && /valeur fictive absente @\d+:\d+/.test(det) && /calculFictif312/.test(det) && !/https?:/.test(det.split('\n').slice(3).join('\n')), det);
  await page.screenshot({ path: `${SC}/shots/t312-erreur.png` }); await page.evaluate(() => { window.dispatchEvent(new ErrorEvent('error', { message: 'ResizeObserver loop completed with undelivered notifications.' })); }); await F.locator('[data-fatal="fermer"]').click(); ok('9. … se ferme ; un avis sans gravité du navigateur ne l’ouvre pas', !(await F.isVisible()) && !/ResizeObserver/.test(await F.locator('pre').textContent()));
  const st = await page.evaluate(() => stabLire().erreurs.slice(-1)[0]); ok('9. … l’enregistreur de stabilité garde l’endroit', !!st && /valeur fictive absente/.test(st.msg) && /calculFictif312 \d+:\d+/.test(st.ou || ''), st);
  // 10. écran en erreur : détail à copier
  await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__copie = t; } }, configurable: true }); window.__erreurAffichage = 'cuverie'; }); await page.click('#tab-analyses'); await w(page); await page.click('#tab-cuverie'); await w(page, 700);
  const M = page.locator('[data-erreur-module]'); await M.locator('[data-erreur-copier-detail]').click(); await w(page, 300); const c = await page.evaluate(() => window.__copie || '');
  ok('10. écran en erreur : « Copier le détail de l’erreur » (version, construction, message, endroit), et la phrase qui dit quoi en faire', /Version : .+ · construction [0-9a-f]{12}/.test(c) && /Erreur d’affichage de test/.test(c) && /Endroit : .*\d+:\d+/.test(c) && /collez-le dans votre message/.test(await txt(M)), [c, await txt(M)]);
  await page.screenshot({ path: `${SC}/shots/t312-module.png` }); await browser.close();
}
{
  const { browser, page } = await open({ init: () => localStorage.setItem('oenotrack-langue', 'en'), viewport: { width: 390, height: 800 } });
  await page.evaluate(() => { setTimeout(() => { throw new Error('fictif'); }, 0); }); await w(page, 400); const F = page.locator('#fatal');
  ok('11. anglais, téléphone : message de secours traduit, dans la largeur de l’écran', /Your data has not been erased/.test(await txt(F)) && /Reload the page/.test(await txt(F)) && await page.evaluate(() => document.getElementById('fatal').scrollWidth <= window.innerWidth), await txt(F)); await page.screenshot({ path: `${SC}/shots/t312-erreur-en.png` });
  const X = await page.evaluate(() => ['à envoyer', XLSX_REFUS_A_PART, 'Le dernier envoi a pris 12 s (2,7 Mo). Les saisies rapprochées partent ensemble, au plus tard une minute après la première.'].map((x) => traduire(x, 'en')));
  ok('11. … textes de la synchronisation et du tableur', X[0] === 'to be sent' && /cannot be read/.test(X[1]) && /took 12 s \(2[.,]7 M[Bo]\)/.test(X[2]), X); await browser.close();
}
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
