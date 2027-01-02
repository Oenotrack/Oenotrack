// Audit d'ergonomie (b) : analyses, dégustation, tirages, cave, dégorgement, mise en flacons — fiches principales mesurées à quatre largeurs et
// corrections vérifiées (inventaire, dosage avant la liqueur, emplacements sans défilement, cartes titrées, plan des mouvements, échantillons). Données fictives.
import { open } from './ui.mjs'; import { mesurer } from './mesures-ecran.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 1200) : ''); };
const pause = (page, n) => page.waitForTimeout(n || 350); const ov = (page) => page.locator('[role=dialog]').last();
const fermer = async (page) => { for (let i = 0; i < 8 && await page.locator('.overlay').count(); i++) { if (await page.locator('[data-cfm-ok]').count()) await page.locator('[data-cfm-ok]').first().click(); else await page.keyboard.press('Escape'); await pause(page, 250); } };
const sous = async (page, m, i) => { await fermer(page); await page.click(`#tab-${m}`); await pause(page, 500); await page.locator('main .subtab').nth(i).click(); await pause(page, 450); };
const LARG = [360, 483, 820, 1280]; const T = process.env.T362 || 'abc';
const mesures = async (page, nom, larg) => { const D = []; for (const w of larg || LARG) { await page.setViewportSize({ width: w, height: 850 }); await pause(page, 250); (await page.evaluate(mesurer, {})).filter((x) => !/annuler-toast/.test(x.quoi)).forEach((x) => D.push(`${w} ${x.type} ${x.quoi} ${x.px}`)); } ok(`${nom} : rien de coupé, de chevauché ni de trop petit (${(larg || LARG).join(', ')})`, D.length === 0, D); };
// ---------- a. téléphone : gestes faits debout
if (T.includes('a')) {
  const { browser, page, errors } = await open({ jeu: 'complet', viewport: { width: 393, height: 850 }, mobile: true }); let f; let b;
  await sous(page, 'cave', 0); await page.locator('[data-bt-inventaire-ouvrir]').first().click(); await pause(page, 600); f = ov(page);
  const C = f.locator('[data-bt-inventaire-compte]'); b = await C.first().boundingBox(); ok('inventaire : le premier nombre à compter est dans le premier écran', b && b.y + b.height < 760, b);
  const n = await C.count(); const h = await f.locator('.inv-flacons tbody tr').first().boundingBox(); ok('inventaire : un tas tient en moins de 170 px de haut', h && h.height < 170, h);
  if (n > 8) { await f.locator('[data-bt-inventaire-chercher]').fill('T26'); await pause(page); const m = await f.locator('[data-bt-inventaire-compte]').count(); ok('inventaire : la recherche réduit la liste', m > 0 && m < n, [n, m]); await f.locator('[data-bt-inventaire-chercher]').fill('zzz'); await pause(page); ok('inventaire : recherche sans résultat dite en clair', /Aucune ligne pour cette recherche/.test(await f.innerText())); await f.locator('[data-bt-inventaire-chercher]').fill(''); await pause(page); }
  await C.first().fill('10'); await pause(page); ok('inventaire : le tas compté est marqué', (await f.locator('tr.inv-fait,tr.inv-revoir').count()) >= 1);
  await sous(page, 'cave', 1); const A = page.locator('.emp-arbre'); ok('emplacements : plus de tableau à faire défiler de côté', await A.evaluate((e) => e.scrollWidth <= e.clientWidth + 1));
  const L = await A.locator('tbody tr').evaluateAll((X) => X.map((tr) => { const g = (c) => tr.querySelector(c).getBoundingClientRect(); return Math.abs((g('.emp-nom').top + g('.emp-nom').bottom) - (g('.emp-nb').top + g('.emp-nb').bottom)) / 2; })); ok('emplacements : le nom et le nombre de flacons sur la même ligne', L.length > 3 && L.every((x) => x < 14), L);
  await sous(page, 'degorgement', 0); await page.locator('main td .btn', { hasText: 'Dégorger' }).first().click(); await pause(page, 700); f = ov(page);
  const y = async (s) => { const q = await f.locator(s).first().boundingBox(); return q ? q.y : null; }; const yM = await y('[data-deg-mention-visee]'); const yL = await y('[data-deg-liqueur-repli]'); ok('dégorgement : la mention et le dosage viennent avant la liqueur par flacon', yM != null && yL != null && yM < yL, [yM, yL]);
  await sous(page, 'analyses', 1); ok('échantillons : sans choix, une phrase dit quoi cocher', /Cochez des échantillons/.test(await page.locator('main').innerText())); await page.locator('[data-ech-choisir]').first().check(); await pause(page); b = await page.locator('[data-ech-selbar]').boundingBox(); ok('échantillons : les actions des échantillons cochés restent à l’écran', b && b.y > 0 && b.y + b.height <= 850, b);
  const tc = async (nom) => { const X = await page.locator('main .tbl-cartes tbody tr').evaluateAll((R) => R.slice(0, 4).map((tr) => { const V = [...tr.children].filter((td) => td.offsetHeight > 2); const t = V.find((td) => td.classList.contains('tc-nom')); if (!t) return 'sans titre'; const h0 = Math.min(...V.map((td) => td.getBoundingClientRect().top)); return t.getBoundingClientRect().top - h0 < 22 ? 'ok' : 'titre plus bas'; })); ok(`${nom} : chaque carte commence par son nom`, X.length > 0 && X.every((x) => x === 'ok'), X); };
  await sous(page, 'degustation', 0); await tc('dégustations'); await sous(page, 'degorgement', 2); await tc('habillages'); await sous(page, 'degorgement', 3); await page.locator('main [data-transvasages]').first().waitFor();
  await sous(page, 'degustation', 1); await page.locator('[data-af-ouvrir]').first().click(); await pause(page, 700); f = ov(page); const P = f.locator('[data-af-plan-table]'); if (await P.count()) ok('projet d’assemblage : le plan des mouvements se lit sans défiler de côté', await P.evaluate((e) => e.parentElement.scrollWidth <= e.parentElement.clientWidth + 1)); ok('projet d’assemblage : la recette aussi', await f.locator('[data-af-recette]').evaluate((e) => e.parentElement.scrollWidth <= e.parentElement.clientWidth + 1));
  ok('aucune erreur (a)', errors.length === 0, errors.slice(0, 4)); await browser.close();
}
// ---------- b. fiches principales mesurées
if (T.includes('b')) {
  const { browser, page, errors } = await open({ jeu: 'complet', viewport: { width: 1280, height: 850 }, mobile: true });
  const voir = async (m, i, sel, nom) => { await page.setViewportSize({ width: 1280, height: 850 }); await sous(page, m, i); if (sel) { await page.locator(sel).first().click(); await pause(page, 700); } await mesures(page, nom); };
  await voir('cave', 0, '[data-bt-inventaire-ouvrir]', 'inventaire des flacons'); await voir('cave', 1, null, 'emplacements'); await voir('cave', 2, '[data-remise-nouvelle]', 'remise en cercle');
  await voir('degorgement', 0, 'main td .btn:text-is("Dégorger")', 'dégorgement'); await voir('degorgement', 2, null, 'habillage'); await voir('degorgement', 3, '[data-transvasage-nouveau]', 'transvasage');
  await voir('degustation', 0, '[data-dg-ouvrir]', 'séance de dégustation'); await voir('degustation', 0, '[data-dg-nouvelle]', 'nouvelle dégustation'); await voir('degustation', 1, '[data-af-ouvrir]', 'projet d’assemblage');
  await voir('analyses', 1, '[data-ech-nouveau]', 'échantillon'); await voir('mise', 0, '[data-mise-nouvelle]', 'mise en flacons'); await voir('tirage', 3, null, 'déclarations de tirage');
  ok('aucune erreur (b)', errors.length === 0, errors.slice(0, 4)); await browser.close();
}
// ---------- c. nombres et contenances, allemand au téléphone
if (T.includes('c')) {
  const { browser, page, errors } = await open({ jeu: 'complet', viewport: { width: 393, height: 850 }, mobile: true });
  const N = await page.evaluate(() => [nombreAffiche('11.1', 'fr'), nombreAffiche('11.1', 'en'), nombreAffiche('1180', 'fr')]); ok('un nombre gardé « 11.1 » se montre « 11,1 » en français, « 11.1 » en anglais', N[0] === '11,1' && N[1] === '11.1' && N[2] === '1180', N);
  await sous(page, 'mise', 3); const t = await page.locator('main').innerText(); ok('conditionnements : contenances justes (37,5 cL, 1,5 L)', /37,5 cL/.test(t) && /1,5 L/.test(t));
  await page.evaluate(() => localStorage.setItem('oenotrack-langue', 'de')); await page.reload(); await pause(page, 1600);
  await sous(page, 'cave', 0); await page.locator('[data-bt-inventaire-ouvrir]').first().click(); await pause(page, 700); ok('allemand : textes de l’inventaire traduits', !/Chercher dans la liste/.test(await ov(page).innerText())); await mesures(page, 'inventaire en allemand', [360, 393]);
  await sous(page, 'degustation', 0); await page.locator('[data-dg-ouvrir]').first().click(); await pause(page, 700); await mesures(page, 'séance en allemand', [360, 393]);
  ok('aucune erreur (c)', errors.length === 0, errors.slice(0, 4)); await browser.close();
}
console.log(ko ? `${ko} échec(s)` : 'Tout est bon.'); process.exit(ko ? 1 : 0);
