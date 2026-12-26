// 0.206.0-alpha.1 (lot C) : « Annuler » dix secondes après une saisie, correction et annulation de ses propres saisies du jour avec un motif,
// « déjà fait aujourd'hui sur cette cuve », valeurs illisibles refusées sous leur champ, refus reliés au champ « Nom ». Données fictives.
import { open } from './ui.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true }); const MDP = 'Essai-fictif-313!'; const JOUR = '2026-12-16T09:00:00';
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 900) : ''); };
const txt = async (l) => ((await l.count()) ? (await l.first().innerText()).replace(/\s+/g, ' ') : ''); const w = (p, ms = 500) => p.waitForTimeout(ms); const base = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2')));
const ov = (p) => p.locator('.overlay').last(); const shot = (p, n) => p.screenshot({ path: `${SC}/shots/t313-${n}.png` });
const horloge = (p, h) => p.context().clock.setFixedTime(new Date(`2026-12-16T${h}:00`));
const poser = (page, lg) => page.evaluate(async ([MDP, lg]) => {
  const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const h = await mdpEmpreinte(MDP, 1000); const a = securiteActiver(d, { identifiant: 'admin', nom: 'Admin fictif', mdp: h, secours: h }); if (!a.ok) return a;
  for (const [i, n] of [['quai', 'Quentin Fictif'], ['operateur', 'Odile Fictive'], ['chef', 'Denis Fictif']]) { const r = utilisateurSave(d, { identifiant: i, nom: n, profilId: `pf_${i}`, mdp: h, doitChanger: false }); if (!r.ok) return r; }
  d.settings.securite.verrouMin = 0; localStorage.setItem('oenotrack-db-v2', JSON.stringify(d)); if (lg) localStorage.setItem('oenotrack-langue', lg); return { ok: true };
}, [MDP, lg || '']);
const connecter = async (page, ident) => { await page.reload(); await w(page, 1600); if (await page.locator('[data-utilisateur]').count()) { await page.locator('[data-utilisateur]').first().click(); await w(page, 300); await ov(page).locator('button', { hasText: /Déconnexion|Se déconnecter|Log out|Sign out/i }).first().click(); await w(page, 900); }
  const c = page.locator('.login-carte, .login, body').first(); if (await page.locator('[data-changer-utilisateur]').count()) { await page.locator('[data-changer-utilisateur]').first().click(); await w(page, 700); }
  await c.locator('form input').first().fill(ident); await c.locator('input[type=password]').first().fill(MDP); await c.locator('button[type=submit]').first().click(); await w(page, 1800); };
const nouvelleOp = async (page, id, tel) => { await page.locator(tel ? '[data-barre-basse-item="operation"]' : '[data-nouvelle-op-global]').first().click(); await w(page); await page.locator(`[data-nouvelle-op-panneau] [data-op-choix="${id}"]`).first().click(); await w(page, 750); };
const combo = async (page, champ, mot) => { const c = ov(page).locator(`[data-champ="${champ}"] input[role=combobox]`).first(); await c.click(); await c.fill(mot); await w(page, 400); await page.locator('[role=option]:visible').first().click(); await w(page, 300); };
const champ = (page, k) => ov(page).locator(`[data-champ="${k}"] input:not([role=combobox])`).first();
const valider = async (page) => { await ov(page).locator('.sheet-f button.btn-primary:not([disabled])').last().click(); await w(page, 900); };
const sulfiter = async (page, qte, tel) => { await nouvelleOp(page, 'sulfitage', tel); await combo(page, 'portionId', 'Cuve 10'); await ov(page).locator('button', { hasText: /Ajouter un intrant|Add an? (additive|input|product)/i }).first().click(); await w(page, 400); await combo(page, 'lignes', 'Métab'); await ov(page).locator('[data-champ="lignes"] input[inputmode="decimal"]').first().fill(qte); await w(page, 700); };
const pesee = async (page, brut, tare) => { await ov(page).locator('[data-brut]').fill(brut); await ov(page).locator('[data-tare]').fill(tare); };
const fermer = async (page) => { for (let i = 0; i < 4 && (await page.locator('.overlay').count()); i += 1) { await page.keyboard.press('Escape'); await w(page, 250); if (await page.locator('[data-cfm-ok]').count()) { await page.locator('[data-cfm-ok]').click(); await w(page, 250); } } };
const erreurs = async (page) => (await page.locator('.overlay .champ-erreur').allInnerTexts()).join(' / ').replace(/\s+/g, ' ');
const annuler = (page) => page.locator('[data-toast-annuler]');
const menuOp = async (page, id) => { await page.click('#tab-ops'); await w(page, 700); await page.locator(`main [data-op-menu="${id}"]:visible`).first().click(); await w(page, 350); return (await page.locator('[role=menu] [role=menuitem]').allInnerTexts()).join(' | '); };
const modifierOp = async (page, id) => { await page.click('#tab-ops'); await w(page, 700); await page.locator(`main [data-op-actions="${id}"]:visible button`, { hasText: /^(Modifier|Edit|Voir)$/ }).first().click(); await w(page, 900); };

/* ---------- sans identifiants ---------- */
{
  const { browser, page, errors } = await open({ reel: true, jeu: 'complet', date: JOUR, viewport: { width: 1440, height: 1000 } }); page.setDefaultTimeout(12000);
  let d0 = await base(page); await sulfiter(page, '80'); ok('1. sans identifiants : aucune saisie du jour sur cette cuve, rien n’est dit', !(await page.locator('[data-deja-fait]').count()));
  await valider(page); let d = await base(page); const id = d.ops[d.ops.length - 1].id; ok('1. « Opération validée » porte « Annuler », à côté de « Voir la suite »', d.ops.length === d0.ops.length + 1 && (await annuler(page).count()) === 1 && /Opération validée/.test(await txt(page.locator('.toast'))), await txt(page.locator('.toast'))); await shot(page, 'annuler');
  await annuler(page).click(); await w(page, 800); d = await base(page); const e = (d.ecritures || []).slice(-1)[0] || {};
  ok('1. annulée : l’opération n’est plus là, sa copie et le motif restent au journal des corrections', !d.ops.some((o) => o.id === id) && e.cid === id && e.action === 'suppr' && /Annulée aussitôt/.test(e.motif || '') && /Saisie annulée/.test(await txt(page.locator('.toast'))), e);
  // entre-temps, la base a reçu autre chose : gardé
  await sulfiter(page, '80'); await valider(page); await page.evaluate(() => { window.__t = 1; }); d = await base(page); const id2 = d.ops[d.ops.length - 1].id; await sulfiter(page, '80');
  ok('1. même opération, même cuve, même jour : dit avec le produit et la quantité, sans bloquer', (await page.locator('[data-deja-fait="1"]').count()) === 1 && /Déjà fait aujourd’hui sur cette cuve.*Sulfitage.*Métabisulfite.*80/.test(await txt(page.locator('[data-deja-fait]'))) && (await ov(page).locator('.sheet-f button.btn-primary:not([disabled])').count()) > 0, await txt(page.locator('[data-deja-fait]')));
  await fermer(page);
  // valeurs avalées, refus reliés à leur champ
  await nouvelleOp(page, 'suivi'); await combo(page, 'portionId', 'Cuve 08'); await champ(page, 'tempC').fill('tiède'); await valider(page); ok('2. température « tiède » : refusée sous son champ', /Température : indiquez un nombre/.test(await erreurs(page)), await erreurs(page)); await fermer(page);
  await nouvelleOp(page, 'soutirage'); await combo(page, 'portionId', 'Cuve 06'); await combo(page, 'destId', 'Cuve 06'); await champ(page, 'volL').fill('2'); await valider(page); ok('2. soutirage d’une cuve vers elle-même : refusé sous la destination', /aussi la cuve de départ/.test(await erreurs(page)), await erreurs(page));
  await combo(page, 'portionId', 'Cuve 10'); await combo(page, 'destId', 'Fût 02'); await champ(page, 'volL').fill('20'); await w(page, 900); ok('2. destination trop petite : dit au-dessus des boutons, avant de valider', /contient déjà|Capacité dépassée/.test(await txt(ov(page).locator('[data-sheet-avis]'))) && /Capacité dépassée/.test(await txt(ov(page))), await txt(ov(page).locator('[data-sheet-avis]'))); await fermer(page);
  await page.click('#tab-pressoir'); await w(page); await page.locator('[data-nouvelle-pesee]').first().click(); await w(page, 700); await pesee(page, '4300', '300'); await champ(page, 'caisses').fill('1,5'); await ov(page).locator('[data-peser-suivante]').click(); await w(page, 700); ok('2. pesée : « 1,5 » caisse refusé sous son champ', /nombre entier/.test(await erreurs(page)), await erreurs(page)); await fermer(page);
  await page.click('#tab-params'); await w(page); await page.locator('[data-params-item="apporteurs"]').click(); await w(page, 700); await page.locator('main button.btn-primary:visible', { hasText: '＋' }).first().click(); await w(page, 600); await valider(page); const e1 = await erreurs(page); await ov(page).locator('[data-champ="nom"] input').first().fill('EARL Marchand'); await valider(page); ok('2. partenaire sans nom, puis déjà pris : sous le champ « Nom »', /Le nom du partenaire est obligatoire/.test(e1) && /existe déjà/.test(await erreurs(page)), [e1, await erreurs(page)]); await fermer(page);
  await page.click('#tab-cuverie'); await w(page); await page.locator('[data-vg="cuverie-nouveau"]').first().click(); await w(page, 600); await ov(page).locator('[data-champ="nom"] input').first().fill('Cuve 06'); await valider(page); ok('2. contenant déjà pris : sous le champ « Nom »', /doit être unique/.test(await erreurs(page)), await erreurs(page)); await fermer(page);
  ok('aucune erreur (sans identifiants)', !errors.length, errors); await browser.close();
}
/* ---------- avec identifiants ---------- */
{
  const { browser, page, errors } = await open({ reel: true, jeu: 'complet', date: JOUR, viewport: { width: 1440, height: 1000 } }); page.setDefaultTimeout(12000); const X = await poser(page); ok('comptes fictifs posés', X.ok, X);
  // opérateur : se reprendre
  await connecter(page, 'operateur'); await sulfiter(page, '160'); await valider(page); let d = await base(page); const id = d.ops[d.ops.length - 1].id; ok('3. opératrice : « Annuler » lui est proposé après sa saisie', (await annuler(page).count()) === 1);
  await horloge(page, '10:00'); await modifierOp(page, id); ok('3. sa saisie du jour s’ouvre pour être corrigée, le motif est annoncé obligatoire', (await page.locator('[data-sj-jour]').count()) === 1 && /Obligatoire : la valeur d’avant/.test(await txt(ov(page).locator('[data-ecr-suivi]')))); await shot(page, 'corriger');
  await ov(page).locator('[data-champ="lignes"] input[inputmode="decimal"]').first().fill('80'); await w(page, 600); await valider(page); ok('3. sans motif : refusé sous le champ du motif, rien d’enregistré', /Indiquez le motif/.test(await erreurs(page)) && (await base(page)).ops.find((o) => o.id === id).lignes[0].qty === 160, await erreurs(page));
  await ov(page).locator('[data-ecr-motif-champ]').fill('dose doublée'); await valider(page); d = await base(page); const e = (d.ecritures || []).slice(-1)[0] || {}; const au = d.audit.slice(-1)[0];
  ok('3. avec le motif : corrigée, ancienne et nouvelle valeur, personne et motif gardés, dit au journal des accès', d.ops.find((o) => o.id === id).lignes[0].qty === 80 && e.motif === 'dose doublée' && JSON.stringify(e.ch).includes('160') && e.par && /sa saisie du jour/.test(au.resume), [e, au]);
  // chef : même cuve, même jour
  await horloge(page, '11:00'); await connecter(page, 'chef'); await sulfiter(page, '80'); const dj = await txt(page.locator('[data-deja-fait]')); ok('4. le chef de cave ouvre un sulfitage sur la même cuve : par qui et à quelle heure', /Sulfitage.*80.*par Odile Fictive.*09:00/.test(dj), dj); await shot(page, 'deja');
  await valider(page); d = await base(page); const idC = d.ops[d.ops.length - 1].id; ok('4. … et il valide quand même', idC !== id && d.ops.find((o) => o.id === idC).saisiPar !== d.ops.find((o) => o.id === id).saisiPar);
  // reprise par une autre personne : l'opératrice ne peut plus
  await connecter(page, 'operateur'); await modifierOp(page, id); ok('5. reprise ensuite par le chef : consultation, avec la raison', (await page.locator('[data-sj-refus="reprise"]').count()) === 1 && /part déjà de cette saisie/.test(await txt(page.locator('[data-sj-refus]'))) && !(await ov(page).locator('button', { hasText: /^Enregistrer$/ }).count())); await fermer(page);
  ok('5. … ni « Supprimer » dans son menu', !/Supprimer/.test(await menuOp(page, id))); await page.keyboard.press('Escape');
  // supprimer sa propre saisie : motif demandé, trace gardée
  await nouvelleOp(page, 'suivi'); await combo(page, 'portionId', 'Cuve 08'); await champ(page, 'densite').fill('1,012'); await valider(page); d = await base(page); const idS = d.ops[d.ops.length - 1].id; const M = await menuOp(page, idS); ok('6. « Supprimer… » est proposé pour sa saisie du jour', /Supprimer/.test(M), M);
  await page.locator('[role=menu] [role=menuitem]', { hasText: /Supprimer/ }).first().click(); await w(page); await page.locator('[data-cfm-ok]').click(); await w(page, 800); ok('6. le motif est demandé, rien n’est encore supprimé', (await page.locator('[data-ecr-motif]').count()) === 1 && /Votre saisie du jour/.test(await txt(ov(page))) && (await base(page)).ops.some((o) => o.id === idS)); await shot(page, 'motif');
  await page.locator('[data-ecr-motif]').fill('mauvaise cuve'); await page.locator('[data-ecr-motif-ok]').click(); await w(page, 1000); d = await base(page); ok('6. supprimée, avec sa copie et le motif', !d.ops.some((o) => o.id === idS) && d.ecritures.slice(-1)[0].motif === 'mauvaise cuve' && d.ecritures.slice(-1)[0].action === 'suppr', d.ecritures.slice(-1));
  // demain : plus rien
  await nouvelleOp(page, 'suivi'); await combo(page, 'portionId', 'Cuve 08'); await champ(page, 'densite').fill('1,010'); await valider(page); d = await base(page); const idH = d.ops[d.ops.length - 1].id; await page.context().clock.setFixedTime(new Date('2026-12-17T08:00:00')); await connecter(page, 'operateur'); await modifierOp(page, idH); ok('7. le lendemain : consultation, « vos saisies du jour »', (await page.locator('[data-sj-refus="jour"]').count()) === 1, await txt(ov(page))); await fermer(page);
  ok('aucune erreur (ordinateur)', !errors.length, errors); await browser.close();
}
/* ---------- quai, au téléphone ---------- */
{
  const { browser, page, errors } = await open({ reel: true, jeu: 'complet', date: JOUR, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); page.setDefaultTimeout(12000); const X = await poser(page); ok('comptes fictifs posés (téléphone)', X.ok, X); await connecter(page, 'quai');
  await page.click('#tab-pressoir'); await w(page, 700); await page.locator('[data-nouvelle-pesee]').first().click(); await w(page, 800); await pesee(page, '4300', '300'); await ov(page).locator('[data-peser-suivante]').click(); await w(page, 900); let d = await base(page); let p1 = d.ops[d.ops.length - 1];
  ok('8. quai : pesée inscrite, « Annuler » dans le message', p1.type === 'apport' && (await annuler(page).count()) === 1, await txt(page.locator('.toast'))); await shot(page, 'quai-tel'); const n1 = p1.pesee.num;
  await annuler(page).click(); await w(page, 800); d = await base(page); const j = d.journalPressoir.slice(-1)[0]; ok('8. annulée : inscrite au journal du pressoir avec son n° et sa copie, formulaire toujours ouvert', !d.ops.some((o) => o.id === p1.id) && j.action === 'annulation' && j.num === n1 && j.avant && (await ov(page).locator('[data-peser-suivante]').count()) === 1, j);
  await pesee(page, '4300', '300'); await ov(page).locator('[data-peser-suivante]').click(); await w(page, 900); d = await base(page); p1 = d.ops[d.ops.length - 1]; ok('8. pesée suivante : le numéro annulé n’est pas redonné', p1.pesee.num === n1 + 1, [n1, p1.pesee.num]);
  // ticket imprimé, puis correction par le quai
  await page.evaluate((id) => { const x = JSON.parse(localStorage.getItem('oenotrack-db-v2')); ticketsImprimesNoter(x, [id], { par: '', maintenant: '2026-12-16T09:30:00.000Z' }); localStorage.setItem('oenotrack-db-v2', JSON.stringify(x)); }, p1.id); await horloge(page, '14:00'); await page.reload(); await w(page, 1800); await page.click('#tab-pressoir'); await w(page, 700);
  const ligne = page.locator('main tr, main .tbl-cartes > *').filter({ has: page.locator(`[data-ticket-imprime="${p1.id}"]`) }).first(); await ligne.locator('button', { hasText: /^(Modifier|Ouvrir|Voir)$/ }).first().click(); await w(page, 900); const F = ov(page); ok('9. quai : sa pesée validée du jour se corrige', (await F.locator('[data-motif-correction]').count()) === 1 && /votre saisie du jour/.test(await txt(F)), (await txt(F)).slice(0, 400));
  await F.locator('[data-brut]').fill('3400'); await valider(page); ok('9. sans motif : refusé, le motif est demandé', /motif/i.test(await erreurs(page)), await erreurs(page)); await F.locator('[data-motif-correction]').fill('chiffres inversés'); await valider(page); d = await base(page);
  ok('9. corrigée : poids juste, motif au journal du pressoir', d.ops.find((o) => o.id === p1.id).kg === 3100 && d.journalPressoir.slice(-1)[0].motif === 'chiffres inversés', d.journalPressoir.slice(-1));
  ok('9. ticket déjà imprimé : « ticket à refaire » dans la liste', (await page.locator(`[data-ticket-perime="${p1.id}"]`).count()) >= 1); await shot(page, 'ticket');
  ok('aucune erreur (téléphone)', !errors.length, errors); await browser.close();
}
/* ---------- anglais ---------- */
{
  const { browser, page, errors } = await open({ reel: true, jeu: 'complet', date: JOUR, viewport: { width: 390, height: 844 } }); page.setDefaultTimeout(12000); await page.evaluate(() => localStorage.setItem('oenotrack-langue', 'en')); await page.reload(); await w(page, 1500);
  await sulfiter(page, '80', true); await valider(page); ok('10. anglais : « Undo » / « Cancel » dans le message', (await annuler(page).count()) === 1 && !/Annuler/.test(await txt(annuler(page))), await txt(page.locator('.toast'))); await sulfiter(page, '80', true); const t = await txt(page.locator('[data-deja-fait]')); ok('10. « déjà fait aujourd’hui » traduit', /today/i.test(t) && !/Déjà|cuve|Vérifiez/.test(t), t); await shot(page, 'anglais');
  ok('aucune erreur (anglais)', !errors.length, errors); await browser.close();
}
console.log(ko ? `✗ ${ko} échec(s)` : 'tout passe'); process.exit(ko ? 1 : 0);
