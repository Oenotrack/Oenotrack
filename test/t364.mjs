// 0.227.0-beta.1 : audit d'ergonomie — Paramètres, présentation, configuration, visite, « Comment faire ? », « Ma journée ». Mesures à 360, 483, 820
// et 1 280 px (rien ne déborde, ne se recouvre ni ne se coupe), puis les corrections importantes au téléphone. Données fictives (jeu d'exemple).
import { open } from './ui.mjs'; import { mesurer } from './mesures-ecran.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 700) : ''); };
const txt = async (l) => ((await l.count()) ? (await l.first().innerText()).replace(/\s+/g, ' ').trim() : '');
const GRAVES = ['deborde', 'chevauche', 'ecrase', 'coupe'];
// la carte de France a des ronds voisins dont les zones à toucher se recouvrent un peu : la liste « Ajouter un vignoble » la double
const graves = (L) => L.filter((x) => GRAVES.includes(x.type) && !/data-carte-region/.test(x.quoi)).map((x) => `${x.type} ${x.quoi} ${x.px}`);
const haut = (page, sel) => page.locator(sel).first().evaluate((e) => Math.round(e.getBoundingClientRect().top + window.scrollY));
const rubrique = async (page, id) => { if (!(await page.locator('[data-params-item]:visible').count())) { const r = page.locator('[data-params-retour]'); if (await r.count()) await r.first().click(); else await page.click('#tab-params'); await page.waitForTimeout(250); } await page.locator(`[data-params-item="${id}"]`).first().click(); await page.waitForTimeout(450); await page.evaluate(() => window.scrollTo(0, 0)); };
const fermer = async (page) => { for (let i = 0; i < 5 && (await page.locator('.overlay').count()); i += 1) { await page.keyboard.press('Escape'); await page.waitForTimeout(200); } };

const params = async () => {
  const { browser, page, errors } = await open({ viewport: { width: 1280, height: 900 }, mobile: true, jeu: 'complet' }); page.setDefaultTimeout(9000); await page.click('#tab-params'); await page.waitForTimeout(400);
  const ids = ['structure', 'entreprise', 'sites', 'apporteurs', 'profil', 'campagnes', 'listes', 'codification', 'contenants', 'calculs', 'utilisateurs', 'ia', 'sauvegarde', 'modules', 'experimental', 'references', 'carte', 'base'];
  for (const id of ids) { await page.setViewportSize({ width: 1280, height: 900 }); await page.waitForTimeout(120); await rubrique(page, id); const mal = {};
    for (const w of [1280, 820, 483, 360]) { await page.setViewportSize({ width: w, height: w < 700 ? 850 : 1000 }); await page.waitForTimeout(260); const g = graves(await page.evaluate(mesurer, {})); if (g.length) mal[w] = g; }
    ok(`Paramètres › ${id} : rien ne déborde, ne se recouvre ni ne se coupe (1 280, 820, 483, 360 px)`, !Object.keys(mal).length, mal); }
  ok('aucune erreur (mesures)', errors.length === 0, errors.slice(0, 3)); await browser.close();
};

const telephone = async () => {
  const { browser, page, errors } = await open({ viewport: { width: 393, height: 850 }, mobile: true, jeu: 'complet' }); page.setDefaultTimeout(9000);
  await rubrique(page, 'ia'); const u = await page.locator('[data-ia-usage]').first().evaluate((r) => { const c = r.querySelector('input[type=checkbox]').getBoundingClientRect(); const b = r.querySelector('b').getBoundingClientRect(); return { dedans: c.right <= innerWidth, ligne: c.top < b.bottom + 20, replie: !r.querySelector('details[open]') && !!r.querySelector('details') }; });
  ok('assistant IA : nom et interrupteur sur la même ligne, « Ce qui part » à la demande', u.dedans && u.ligne && u.replie, u);
  const jours = await page.locator('[data-params-rubrique="ia"] label input[inputmode="numeric"], [data-params-rubrique="ia"] label input.num').first().evaluate((e) => e.getBoundingClientRect().width); ok('… veille automatique : le nombre de jours se lit', jours >= 46, jours);
  await rubrique(page, 'experimental'); const e = await page.locator('.doc-exp-ligne').evaluateAll((L) => L.map((x) => Math.round(x.firstElementChild.getBoundingClientRect().width))); ok('documents expérimentaux : le nom garde toute la largeur', e.length > 5 && Math.min(...e) > 240, e);
  await rubrique(page, 'sauvegarde'); ok('sauvegarde : la dernière copie et « Sauvegarder maintenant » dans le premier écran', (await haut(page, '[data-sauvegarder-ici]')) < 560 && (await haut(page, '[data-sauvegarder-ici]')) < (await haut(page, '[data-etat-donnees]')));
  await rubrique(page, 'listes'); ok('listes : repliées la première fois, tout tient en deux écrans', (await page.evaluate(() => document.documentElement.scrollHeight)) < 2200);
  await page.locator('.liste-tete').nth(1).click(); await page.waitForTimeout(300); ok('… une liste s’ouvre par son titre', (await page.evaluate(() => document.documentElement.scrollHeight)) > 3000); await page.locator('.liste-tete').nth(1).click();
  await rubrique(page, 'entreprise'); ok('société : les opérateurs avant la certification bio', (await haut(page, '[data-section="operateurs"]')) < (await haut(page, '[data-region-societe]')));
  await rubrique(page, 'apporteurs'); ok('partenaires : la liste d’abord, les réglages ensuite', (await haut(page, '[data-params-rubrique] .tbl')) < 1000 && (await haut(page, '[data-partenaires-reglages]')) > 2000);
  await rubrique(page, 'sites'); const l = await page.locator('.lieux-outils > *').evaluateAll((L) => L.map((x) => [x.innerText.trim(), x.getBoundingClientRect().top, x.getBoundingClientRect().left]).sort((a, b) => a[1] - b[1] || a[2] - b[2])); ok('lieux : « Ajouter un lieu » en premier', /Ajouter un lieu/.test(l[0][0]), l);
  await rubrique(page, 'profil'); await page.locator('[data-vignoble] .subtab').nth(1).click(); await page.waitForTimeout(400); ok('vignoble › appellations : la recherche juste après « Vos appellations », l’explication à la première étape seulement', (await haut(page, '[data-vignoble-recherche]')) < 950 && (await page.locator('[data-profil-actuel]').count()) === 0, await haut(page, '[data-vignoble-recherche]'));
  await page.locator('[data-vignoble-recherche]').fill('saumur'); await page.waitForTimeout(400); ok('… la recherche ouvre la région qui répond, seule', (await page.locator('[data-vignoble-region-pli][open]').count()) === 1, await page.locator('[data-vignoble-region-pli]').count());
  await rubrique(page, 'base'); ok('affichage : langue et clair ou sombre avant les thèmes, la version à la fin', (await haut(page, '[data-langue-params]')) < (await haut(page, '[data-charte-choix]')) && (await haut(page, '[data-charte-choix]')) < (await haut(page, '[data-version-app]')));
  await rubrique(page, 'modules'); const sw = await page.locator('.mod-ctl .mod-sw').first().evaluate((x) => parseFloat(getComputedStyle(x, '::after').height)); ok('modules : interrupteur de 40 px au moins sous le doigt', sw >= 40, sw);
  // « Ma journée »
  await page.click('[data-barre-basse-item="afaire"]'); await page.waitForTimeout(600); ok('« Ma journée » : rien ne déborde ni ne se recouvre', graves(await page.evaluate(mesurer, {})).length === 0, graves(await page.evaluate(mesurer, {}))); await page.screenshot({ path: `${SC}/shots/t364-journee.png` }); await fermer(page);
  // visite : « Suivant » toujours à droite, la recherche montrée là où elle est
  await page.click('[data-barre-basse-item="menu"]'); await page.waitForTimeout(300); await page.click('[data-menu-visite]'); await page.waitForTimeout(600); await page.locator('[data-visite-essentiel]').click(); await page.waitForTimeout(900); const X = [];
  for (let i = 0; i < 4; i += 1) { X.push(await page.evaluate(() => { const b = document.querySelector('[data-visite-suivant]').getBoundingClientRect(); const n = document.querySelector('.visite-nav').getBoundingClientRect(); return Math.round(n.right - b.right); })); if (i === 0) { await page.screenshot({ path: `${SC}/shots/t364-visite.png` }); } await page.locator('[data-visite-suivant]').click(); await page.waitForTimeout(800); }
  ok('visite : « Suivant » toujours au même bord', X.every((x) => x <= 4), X); await page.locator('[data-visite-passer]').click(); await page.waitForTimeout(300); await fermer(page);
  // « Comment faire ? »
  await page.click('[data-barre-basse-item="menu"]'); await page.waitForTimeout(300); await page.click('[data-menu-aide]'); await page.waitForTimeout(600); ok('« Comment faire ? » : pas de pied qui mange l’écran ; signaler en bas du texte', (await page.locator('.overlay .sheet-f').count()) === 0 && (await page.locator('[data-aide-soucis] button').count()) === 2);
  await page.locator('[data-guides-tuile]').nth(1).click(); await page.waitForTimeout(400); await page.locator('.overlay [data-guide-ouvre], .overlay .gd-liste button, .overlay button').filter({ hasText: 'Enregistrer une pesée' }).first().click(); await page.waitForTimeout(500); ok('… le titre du guide avant ses boutons', (await page.evaluate(() => document.querySelector('.gd-titre').getBoundingClientRect().top < document.querySelector('[data-guide-montrer-tout]').getBoundingClientRect().top))); await fermer(page);
  ok('aucune erreur (téléphone)', errors.length === 0, errors.slice(0, 3)); await browser.close();
};

const arrivant = async () => {
  const { browser, page, errors } = await open({ viewport: { width: 360, height: 780 }, mobile: true, accueil: true, jeu: 'complet' }); page.setDefaultTimeout(9000); await page.waitForTimeout(900);
  const m0 = graves(await page.evaluate(mesurer, {})); const H = await page.evaluate(() => document.documentElement.scrollHeight); ok('présentation à 360 px : tient, fonctions repliées, page deux fois plus courte', m0.length === 0 && (await page.locator('.accueil-pli details:not([open])').count()) >= 10 && H < 4700, { m0, H });
  await page.locator('.accueil-pli summary').first().click(); ok('… une fonction s’ouvre au toucher', (await txt(page.locator('.accueil-pli details[open] > span'))).length > 30);
  await page.locator('[data-accueil-ouvrir]').first().click(); await page.waitForTimeout(500); await page.click('[data-perso-mode="basique"]'); const mal = [];
  for (let i = 0; i < 20; i += 1) { if (await page.locator('[data-perso-apercu]').count()) break; await page.waitForTimeout(220); const id = await page.locator('[data-perso-question]').getAttribute('data-perso-question'); const g = graves(await page.evaluate(mesurer, {})); if (g.length) mal.push([id, g]);
    if (id === 'appellations') { const d = await page.locator('.perso-app-liste').first().evaluate((x) => x.scrollHeight - x.clientHeight); ok('configurer : les appellations défilent avec la page, pas dans une petite fenêtre', d <= 2, d); }
    if (id === 'donnees') await page.locator('[data-perso-question] label').first().click(); if (id === 'nom') await page.locator('[data-perso-question] input').first().fill('Domaine des Essais'); await page.click('[data-perso-suivant]'); }
  ok('configurer : chaque question tient à 360 px', mal.length === 0, mal); await page.click('[data-perso-appliquer]'); await page.waitForTimeout(900); await page.click('[data-config-sujet="lieux"]'); await page.waitForTimeout(400);
  await page.locator('[data-config-nombre]').first().fill('3'); await page.locator('[data-config-capacite]').first().fill('50'); ok('premières cuves : le formulaire tient', graves(await page.evaluate(mesurer, {})).length === 0, graves(await page.evaluate(mesurer, {}))); await page.click('[data-config-enregistrer]'); await page.waitForTimeout(700);
  ok('… trois cuves créées', (await page.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2')).contenants.length)) === 3); await page.screenshot({ path: `${SC}/shots/t364-arrivant.png` });
  for (let i = 0; i < 4 && (await page.locator('.overlay').count()); i += 1) { await page.keyboard.press('Escape'); await page.waitForTimeout(300); const c = page.locator('[data-cfm-ok]'); if (await c.count()) await c.click(); }
  await page.click('[data-barre-basse-item="operation"]'); await page.waitForTimeout(600); const d = (await page.evaluate(mesurer, {})).filter((x) => x.type === 'deborde'); ok('première opération : le choix s’ouvre et tient dans l’écran', d.length === 0 && (await page.locator('[data-nouvelle-op-panneau]').count()) === 1, d);
  ok('aucune erreur (arrivant)', errors.length === 0, errors.slice(0, 3)); await browser.close();
};
const quoi = (process.env.T364 || 'arrivant,telephone,params').split(','); const S = { params, telephone, arrivant };
for (const q of quoi) await S[q]();
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
