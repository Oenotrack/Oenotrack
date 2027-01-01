// 1.0.0-beta.2 : saisie faite après coup qui retirerait du vin à une opération déjà enregistrée (question, jamais un refus ; rien à confirmer quand
// rien ne manque), avis après une réunion de deux appareils, lots remis, copie de retour impossible à écrire, disque qui ne répond pas.
// Français, anglais, téléphone. Données fictives.
import { open } from './ui.mjs'; import fs from 'fs';
const SC = process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'; fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 900) : ''); };
const DATE = '2026-12-15T09:00:00';
const lireDb = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2')));
// base : 1 000 L reçus le 18/11 en cuve K1, 600 L expédiés le 27/11 ; cuve K2 vide
const poserBase = async (page, quoi) => { await page.evaluate((q) => {
  const d = normalizeDb(baseStrictementVide()); const s = d.sites[0].id; ['Cuve K1', 'Cuve K2'].forEach((nom, i) => d.contenants.push({ id: `k${i + 1}`, nom, siteId: s, type: 'cuve', matiere: 'inox', volMax: 5000 }));
  syncConfig(d); const J = (x) => JSON.parse(JSON.stringify(x)); const por = (x, c, dt) => Object.values(getR(J(x), dt).portions).find((p) => p.contenantId === c && p.vol > 0.5);
  const r = [opSave(d, { type: 'reprise', origine: 'depart', kind: 'vin', date: '2026-11-18', contenantId: 'k1', volL: 1000, lotSpec: { code: 'ESSAI1', designation: '', type: 'vin_clair', qualif: 'conv', couleur: 'blanc', stade: stadeRole(d, 'clair') } })];
  r.push(opSave(d, { type: 'sortie', date: '2026-11-27', portionId: por(d, 'k1').id, volL: 600, motif: 'vente' })); let fin = d;
  if (q === 'reunion') { const A = J(d); const B = J(d); [A, B].forEach((x, i) => { x.meta.seq += i * 500; r.push(opSave(x, { type: 'transfert', date: '2026-12-01', portionId: por(x, 'k1').id, destId: 'k2', volL: 400, pertes: [], lignes: [] })); }); const f = syncFusion(d, A, B, {}); fin = normalizeDb(f.db); fin.meta.syncConflits = f.conflits.map((c) => ({ ...c, date: '2026-12-02T08:00:00.000Z', appareil: 'Tablette fictive' })); }
  if (q === 'suppr') { const P = por(d, 'k1').id; r.push(opSave(d, { type: 'jaugeage', date: '2026-12-02', portionId: P, volMesure: 550 })); r.push(opSave(d, { type: 'sortie', date: '2026-12-03', portionId: P, volL: 550, motif: 'vente' })); }
  if (q === 'lot') fin.lots = [];
  if (r.some((x) => !x.ok)) throw new Error(JSON.stringify(r)); localStorage.setItem('oenotrack-db-v2', JSON.stringify(fin));
}, quoi || ''); await page.reload(); await page.waitForTimeout(1800); };
const volume = (F) => F.getByLabel(/^(Volume|Transferred volume|Shipped volume).*\(hL\)/).first();
const choisirK1 = (F) => F.evaluate((e) => { const s = [...e.querySelectorAll('select')].find((x) => [...x.options].some((o) => /K1/.test(o.textContent))); s.value = [...s.options].find((o) => /K1/.test(o.textContent)).value; s.dispatchEvent(new Event('change', { bubbles: true })); });
const fenetre = (page) => page.locator('[role=alertdialog]').last();
const ouvrirSortie = async (page, tel) => { await page.click('#tab-ops'); await page.waitForTimeout(500); const r = page.locator('[data-nouvelle-op-recherche]'); if (await r.count()) { await r.first().fill(tel ? 'bulk' : 'vrac'); await page.waitForTimeout(400); } await page.locator('[data-nouvelle-op-panneau] button', { hasText: tel ? /bulk/i : /vrac/i }).first().click(); await page.waitForTimeout(700); return page.locator('[role=dialog]').last(); };

{ // ---------- 1. correction, saisie antidatée, suppression
const { browser, page, errors } = await open({ viewport: { width: 1360, height: 950 }, reel: true, date: DATE }); page.setDefaultTimeout(12000); const pause = (ms) => page.waitForTimeout(ms); await poserBase(page);
await page.click('#tab-ops'); await pause(600); const ligne = (m) => page.locator('tr', { hasText: m }).filter({ has: page.getByRole('button', { name: 'Modifier', exact: true }) }).first();
await ligne('18/11/2026').getByRole('button', { name: 'Modifier', exact: true }).click(); await pause(700); let F = page.locator('[role=dialog]').last(); const vol = volume(F);
await vol.fill('8'); await vol.press('Tab'); await pause(600); await F.getByRole('button', { name: 'Enregistrer', exact: true }).first().click(); await pause(900);
ok('1. réception ramenée à 800 L : il en reste assez, aucune question', (await page.locator('[role=alertdialog]').count()) === 0 && (await lireDb(page)).ops[0].volL === 800, await page.locator('body').innerText());
await ligne('18/11/2026').getByRole('button', { name: 'Modifier', exact: true }).click(); await pause(700); F = page.locator('[role=dialog]').last(); const v2 = volume(F); await v2.fill('2'); await v2.press('Tab'); await pause(600); await F.getByRole('button', { name: 'Enregistrer', exact: true }).first().click(); await pause(900);
let t = (await page.locator('[role=alertdialog]').count()) ? (await fenetre(page).innerText()).replace(/\s/g, ' ') : ''; await page.screenshot({ path: SC + '/shots/t368-question.png' });
ok('1. à 200 L : la question cite l’expédition, sa date et ce qui resterait', /Enregistrer quand même \?/.test(t) && /Expédition de vin en vrac/.test(t) && /27\/11\/2026/.test(t) && /6,00 hL prévus, il n’en resterait que 2,00 hL/.test(t) && !/portion/i.test(t), t);
ok('1. rien n’est encore enregistré', (await lireDb(page)).ops[0].volL === 800);
await fenetre(page).locator('[data-cfm-annuler]').click(); await pause(500); ok('1. « Revenir à la saisie » : formulaire gardé, rien d’enregistré', (await volume(page.locator('[role=dialog]').last()).count()) > 0 && (await lireDb(page)).ops[0].volL === 800);
await F.getByRole('button', { name: 'Enregistrer', exact: true }).first().click(); await pause(900); await fenetre(page).locator('[data-cfm-ok]').click(); await pause(1400);
ok('1. « Enregistrer quand même » : enregistré en une fois, sans seconde question', (await lireDb(page)).ops[0].volL === 200 && (await page.locator('[role=alertdialog]').count()) === 0 && (await page.locator('[role=dialog]').count()) === 0, [(await lireDb(page)).ops[0].volL, await page.locator('[role=alertdialog]').count()]);
await poserBase(page); F = await ouvrirSortie(page); await F.locator('input[type=date]').first().fill('2026-11-20'); await pause(400);
await choisirK1(F); await pause(300); const v3 = volume(F); await v3.fill('7'); await v3.press('Tab'); await pause(700);
const n0 = (await lireDb(page)).ops.length; await F.locator('.btn-primary', { hasText: '✓ Valider' }).first().click(); await pause(1000); t = (await page.locator('[role=alertdialog]').count()) ? (await fenetre(page).innerText()).replace(/\s/g, ' ') : '';
ok('2. nouvelle sortie datée d’avant : même question', /6,00 hL prévus, il n’en resterait que 3,00 hL/.test(t) && (await lireDb(page)).ops.length === n0, [t, await F.innerText()]); if (t) { await fenetre(page).locator('[data-cfm-ok]').click(); await pause(1400); } ok('2. … enregistrée une seule fois après accord', (await lireDb(page)).ops.length === n0 + 1, (await lireDb(page)).ops.length);
await poserBase(page, 'suppr'); await page.click('#tab-ops'); await pause(600); await ligne('02/12/2026').locator('[data-op-menu]').click(); await pause(300); await page.locator('[role=menuitem]', { hasText: /Supprimer/ }).click(); await pause(800); t = (await fenetre(page).innerText()).replace(/\s/g, ' ');
ok('2. suppression d’un jaugeage : l’expédition suivante est citée, une seule fenêtre', /5,50 hL prévus, il n’en resterait que 4,00 hL/.test(t) && /03\/12\/2026/.test(t) && (await page.locator('[role=alertdialog]').count()) === 1, t); await fenetre(page).locator('[data-cfm-ok]').click(); await pause(1300); ok('2. … supprimé après cet accord', (await lireDb(page)).ops.length === 3 && (await page.locator('[role=alertdialog]').count()) === 0, [(await lireDb(page)).ops.length, await page.locator('[role=alertdialog]').allInnerTexts()]);
ok('1-2. aucune erreur', !errors.length, errors.slice(0, 3)); await browser.close(); }

{ // ---------- 3. réunion : deux saisies sur le même vin ; lot remis ; anglais au téléphone
const { browser, page, errors } = await open({ viewport: { width: 1360, height: 950 }, reel: true, date: DATE }); page.setDefaultTimeout(12000); const pause = (ms) => page.waitForTimeout(ms); await poserBase(page, 'reunion');
const B = page.locator('[data-reunion-volumes]'); const t = (await B.count()) ? (await B.innerText()).replace(/\s/g, ' ') : ''; await page.screenshot({ path: SC + '/shots/t368-reunion.png' });
ok('3. bandeau sur tous les écrans : les deux opérations et ce qui manque', /Deux saisies ont pris le même vin/.test(t) && /il manque 4,00 hL/.test(t) && (await B.locator('[data-reunion-ouvrir]').count()) === 2, t);
await page.click('#tab-hygiene'); await pause(500); ok('3. … aussi dans l’Hygiène', (await B.count()) === 1);
await B.locator('[data-reunion-ouvrir]').first().click(); await pause(800); const F = page.locator('[role=dialog]').last(); ok('3. l’opération s’ouvre', (await volume(F).count()) > 0); await page.keyboard.press('Escape'); await pause(400);
await page.click('#tab-params'); await pause(500); await page.locator('[data-params-item="sauvegarde"]').first().click(); await pause(800); await page.locator('[data-sync-conflits] summary').first().click(); await pause(400); const J = page.locator('[data-sync-conflits]');
ok('3. journal des conflits : ligne claire, pas de ✕ tant que ce n’est pas corrigé', /saisies sur le même vin : corrigez l’une des deux/.test(await J.innerText()) && (await J.locator('[data-conflit-retirer]').count()) === 0, await J.innerText());
await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const c = d.meta.syncConflits.find((x) => x.nature === 'volume'); opDelete(d, c.id, { forcer: true }); localStorage.setItem('oenotrack-db-v2', JSON.stringify(d)); }); await page.reload(); await pause(1800);
ok('3. une des deux retirée : plus de bandeau', (await B.count()) === 0);
await poserBase(page, 'lot'); const A = page.locator('[data-lots-remis]'); ok('4. lot remis à l’ouverture, avec son avis', (await A.count()) === 1 && /ESSAI1/.test(await A.innerText()) && /18\/11\/2026/.test(await A.innerText()), (await A.count()) && (await A.innerText())); await page.screenshot({ path: SC + '/shots/t368-lot.png' });
await page.locator('[data-lots-remis-vu]').click(); await pause(300); await page.reload(); await pause(1500); ok('4. « J’ai compris » : ne revient pas sur cet appareil', (await A.count()) === 0);
ok('3-4. aucune erreur', !errors.length, errors.slice(0, 3)); await browser.close(); }

{ // ---------- 5. téléphone, anglais
const { browser, page, errors } = await open({ viewport: { width: 390, height: 844 }, mobile: true, reel: true, date: DATE, init: "localStorage.setItem('oenotrack-langue', 'en');" }); page.setDefaultTimeout(12000); const pause = (ms) => page.waitForTimeout(ms); await poserBase(page, 'reunion');
const B = page.locator('[data-reunion-volumes]'); const t = (await B.innerText()).replace(/\s/g, ' '); await page.screenshot({ path: SC + '/shots/t368-tel.png' }); ok('5. bandeau en anglais, sans débordement', /Two entries took the same wine/.test(t) && /4\.00 hL missing/.test(t) && !/saisies|manque|vin /.test(t) && (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, t);
await poserBase(page); const F = await ouvrirSortie(page, true); await F.locator('input[type=date]').first().fill('2026-11-20'); await pause(400);
await choisirK1(F); await pause(300); const v = volume(F); await v.fill('7'); await v.press('Tab'); await pause(600); await page.locator('[role=dialog] .btn-primary').last().click(); await pause(1100);
const q = (await page.locator('[role=alertdialog]').count()) ? (await fenetre(page).innerText()).replace(/\s/g, ' ') : ''; await page.screenshot({ path: SC + '/shots/t368-tel-question.png' }); ok('5. question en anglais', /Save anyway\?/.test(q) && /6\.00 hL planned, only 3\.00 hL would be left/.test(q) && /Back to the entry/.test(q) && !/prévus|Revenir|cuve/.test(q), q);
ok('5. aucune erreur', !errors.length, errors.slice(0, 3)); await browser.close(); }

{ // ---------- 6. copie de retour impossible à écrire
const init = "const P = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (x, k) { if (this.name === 'retours' && window.__plein) throw new DOMException('plein', 'QuotaExceededError'); return k === undefined ? P.call(this, x) : P.call(this, x, k); }; window.__plein = true;";
const { browser, page, errors } = await open({ viewport: { width: 1360, height: 950 }, reel: true, date: DATE, init }); page.setDefaultTimeout(12000); const pause = (ms) => page.waitForTimeout(ms); await poserBase(page);
await page.click('#tab-params'); await pause(500); await page.locator('[data-params-item="sauvegarde"]').first().click(); await pause(800); const vider = async () => { await page.locator('[data-reinit-vide]').first().click(); await pause(500); await fenetre(page).locator('[data-cfm-ok]').click(); await pause(900); };
await vider(); const t = (await page.locator('[data-sans-retour]').count()) ? await fenetre(page).innerText() : ''; await page.screenshot({ path: SC + '/shots/t368-retour.png' });
ok('6. remise à zéro arrêtée : expliquée, copie proposée', /Impossible de garder une copie/.test(t) && /Rien n’a été remplacé ni effacé/.test(t) && (await page.locator('[data-sans-retour-copie] input').count()) === 1 && (await lireDb(page)).ops.length === 2, t);
await fenetre(page).locator('[data-cfm-annuler]').click(); await pause(600); ok('6. « Arrêter » : la base n’a pas changé', (await lireDb(page)).ops.length === 2);
await vider(); await page.locator('[data-sans-retour-copie] input').click(); await fenetre(page).locator('[data-cfm-ok]').click(); await pause(700); const s = await fenetre(page).innerText();
ok('6. seconde confirmation', /Continuer sans retour possible \?/.test(s) && /Aucune copie n’a été enregistrée/.test(s) && (await lireDb(page)).ops.length === 2, s); await fenetre(page).locator('[data-cfm-ok]').click(); await pause(1800); ok('6. … puis la base est remplacée', (await lireDb(page)).ops.length === 0);
// base illisible : gardée telle quelle avant un remplacement
await page.evaluate(() => { window.__plein = false; }); await page.addInitScript(() => { window.__plein = false; });
await page.evaluate(() => localStorage.setItem('oenotrack-db-v2', '{"schema":4,"lots":[{"id":"fictif-perdu"')); await page.reload(); await pause(1800);
ok('7. base illisible : dite à l’écran, rien écrit par-dessus', /illisible/.test(await page.locator('body').innerText()));
await page.click('#tab-params'); await pause(500); await page.locator('[data-params-item="sauvegarde"]').first().click(); await pause(800); await vider(); await pause(1200); const P = await page.evaluate(async () => (await pointsRetourLire()).map((p) => [p.motif, p.brut, p.db]));
ok('7. … son texte est rangé tel quel dans les points de restauration', P.some((p) => p[0] === 'Base illisible de cet appareil' && p[1] && p[2].includes('fictif-perdu')), P.map((p) => [p[0], p[1], String(p[2]).slice(0, 60)]));
ok('6-7. aucune erreur', !errors.length, errors.slice(0, 3)); await browser.close(); }

{ // ---------- 8. disque qui ne répond pas : rien n'est ouvert ni écrit à la place de la base
const init = "if (!localStorage.getItem('essai-sain')) { const O = indexedDB.open.bind(indexedDB); IDBFactory.prototype.open = function (n, v) { if (/oenotrack-(coffre|base)/.test(n)) return {}; return v ? O(n, v) : O(n); }; }";
const { browser, page } = await open({ viewport: { width: 1100, height: 850 }, https: true, init }); page.setDefaultTimeout(12000); await page.waitForTimeout(7000);
const E = page.locator('[data-coffre="muet"]'); ok('8. écran « Le navigateur ne répond pas », avec « Réessayer »', (await E.count()) === 1 && (await page.locator('[data-coffre-reessayer]').count()) === 1, (await page.locator('body').innerText()).slice(0, 300)); await page.screenshot({ path: SC + '/shots/t368-muet.png' });
ok('8. rien n’a été écrit', (await page.evaluate(() => localStorage.__brut('oenotrack-db-v2'))) === null);
await page.evaluate(() => localStorage.setItem('essai-sain', '1')); await page.locator('[data-coffre-reessayer]').click(); await page.waitForTimeout(2500); ok('8. le navigateur répond de nouveau : Œnotrack s’ouvre', (await E.count()) === 0 && (await page.locator('.topbar').count()) === 1); await browser.close(); }
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
