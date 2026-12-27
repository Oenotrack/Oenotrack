// 0.210.0-alpha.1 (audit, paquets 4 et 8) : données de référence (source, date, valeurs de l'année), certificat à la fin trop lointaine, textes légaux
// en français qui fait foi, bandeau d'un document officiel avec la date de son format, réinitialisation sans point de restauration. Données fictives.
import { open } from './ui.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 700) : ''); };
const txt = async (l) => ((await l.count()) ? (await l.first().innerText()).replace(/\s+/g, ' ') : ''); const w = (p, n = 400) => p.waitForTimeout(n); const erreurs = [];
const aller = async (p, tab, sub) => { await p.evaluate(([a, b]) => { window.__aller = [a, b]; }, [tab, sub]); await p.click(`#tab-${tab}`); await w(p); };
const etat = (p, id) => p.locator(`[data-dref-annuelle="${id}"]`).getAttribute('data-dref-etat');
const references = async (p) => { await aller(p, 'params'); await p.locator('[data-params-item="references"]').click(); await w(p, 600); };

const PARTIE = process.env.PARTIE || '';
if (!PARTIE || PARTIE === '1') { // ---- français, été 2027 : valeurs à saisir ----
  const { browser, page, errors } = await open({ jeu: 'complet', date: '2027-08-10T09:00:00', viewport: { width: 1360, height: 1000 } }); page.setDefaultTimeout(9000);
  await references(page);
  ok('1. page « Données de référence » : groupes, tables avec source et date', (await page.locator('[data-dref-groupe]').count()) === 5 && (await page.locator('[data-dref-table]').count()) >= 20 && /Relevé le/i.test(await txt(page.locator('[data-dref-groupe="appellations"]'))) && /27\/11\/2026/.test(await txt(page.locator('[data-dref-groupe="appellations"]'))));
  ok('1. codes de la douane de 2025 : à relire ; le reste est dans son délai', (await page.locator('[data-dref-table="codes"]').getAttribute('data-dref-etat')) === 'arelire' && (await page.locator('[data-dref-relire="1"]').count()) === 1, await txt(page.locator('[data-dref-relire]')));
  ok('2. vendanges 2027 : trois valeurs à saisir, jamais celles de 2026', (await page.locator('[data-dref-annuelles="3"]').count()) === 1 && (await etat(page, 'rebeches')) === 'asaisir' && (await etat(page, 'rendement')) === 'asaisir' && !/8 800/.test(await txt(page.locator('[data-dref-annuelles]'))), await txt(page.locator('[data-dref-annuelles]')));
  await page.screenshot({ path: `${SC}/shots/t325-references.png`, fullPage: true });
  await page.locator('[data-dref-ouvrir="pressoir:reglages"]').first().click(); await w(page, 700); ok('2. « Ouvrir » mène au réglage du pressoir, champ vide', /Rebêches : taux minimum/i.test(await txt(page.locator('main'))), (await txt(page.locator('main'))).slice(0, 300));
  // 3. certificat à la fin trop lointaine
  await page.click('#tab-intrants'); await w(page); await page.getByRole('tab', { name: /Fournisseurs/ }).first().click(); await w(page, 500); await page.locator('[data-fd-fiche-ouvrir="fo16"]').click(); await w(page, 500); await page.locator('[data-fd-doc-nouveau]').click(); await w(page, 500);
  const f = page.locator('.sheet').last(); await f.locator('[data-fd-type]').fill('Certificat bio (UE 2018/848)'); await w(page, 200); await page.keyboard.press('Tab'); await f.locator('[data-fd-debut]').fill('2027-01-01'); await f.locator('[data-fd-fin]').fill('2037-12-31'); await page.keyboard.press('Tab'); await w(page, 400);
  ok('3. certificat bio valable dix ans : signalé, avec la base où le vérifier', (await f.locator('[data-fd-fin-lointaine]').count()) === 1 && (await f.locator('[data-fd-verif-bio]').count()) === 1, await txt(f));
  await f.locator('[data-fd-fin]').fill('2028-06-30'); await page.keyboard.press('Tab'); await w(page, 300); ok('3. fin corrigée : l’avertissement disparaît', (await f.locator('[data-fd-fin-lointaine]').count()) === 0);
  for (let i = 0; i < 6 && (await page.locator('.sheet').count()); i += 1) { await page.keyboard.press('Escape'); await w(page, 400); const ab = page.locator('[data-cfm-ok]'); if (await ab.count()) { await ab.first().click(); await w(page, 300); } }
  // 4. bandeau d'un document officiel
  await page.click('#tab-registres'); await w(page, 500); await page.getByRole('tab', { name: /Déclarations/ }).first().click(); await w(page, 700); const titres = page.getByRole('button', { name: /Titres de mouvement/ }).first(); if (await titres.count()) { await titres.click(); await w(page, 900); }
  ok('4. document officiel : date de relevé de son format', /Format officiel relevé le \d\d\/\d\d\/\d{4}/.test(await txt(page.locator('main'))), (await txt(page.locator('main'))).slice(0, 400));
  erreurs.push(...errors); await browser.close(); }

if (!PARTIE || PARTIE === '2') { // ---- anglais : textes légaux en français, page traduite ; réinitialisation complète ----
  const { browser, page, errors } = await open({ jeu: 'complet', locale: 'en-GB', init: { content: "localStorage.setItem('oenotrack-langue','en');" }, viewport: { width: 1360, height: 1000 } }); page.setDefaultTimeout(9000);
  await references(page); const m = await txt(page.locator('[data-donnees-reference]')); ok('5. anglais : page traduite, valeurs de 2026 relevées', /Values for 2026/.test(m) && /Recorded by Œnotrack/.test(m) && /8[  ]800/.test(m) && !/Relevé par|Change chaque|À saisir/.test(m), m.slice(0, 600));
  await page.locator('.legal-liens button').nth(1).click(); await w(page, 600); const s = page.locator('.sheet').last(); const l = await txt(s);
  ok('6. textes légaux : français entier, note en anglais', (await s.locator('[data-legal-langue]').count()) === 1 && /Only the French text is authoritative/.test(l) && /Politique de confidentialité/.test(l) && /Connexion Google permanente/.test(l) && /Dictée vocale/.test(l) && !/Privacy policy/.test(await txt(s.locator('.legal-doc'))), l.slice(0, 500));
  await s.getByRole('tab').nth(3).click(); await w(page, 400); ok('6. licence : sources des données citées avec leur date', /Sources des données de référence/.test(await txt(s)) && /28\/11\/2026/.test(await txt(s)) && /Ecocert/.test(await txt(s)));
  await page.keyboard.press('Escape'); await w(page, 400);
  await page.locator('[data-params-item="sauvegarde"]').click(); await w(page, 700); await page.locator('[data-reinit-vide]').first().click(); await w(page, 500); const c = page.locator('[data-reinit-sans-retour]'); ok('7. réinitialiser : effacer aussi les points de restauration, décoché d’avance', (await c.count()) === 1 && !(await c.locator('input').isChecked()) && /Also delete the restore points/.test(await txt(c)));
  await c.locator('input').click(); await page.locator('[data-cfm-ok]').click(); await w(page, 2500);
  const n = await page.evaluate(async () => (await gardeRun('readonly', (x) => x.getAll())).length); const d = await page.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2'))); ok('7. base vide, plus aucun point de restauration', d.ops.length === 0 && n === 0, [d.ops.length, n]);
  erreurs.push(...errors); await browser.close(); }

if (!PARTIE || PARTIE === '3') { // ---- téléphone ----
  const { browser, page, errors } = await open({ jeu: 'complet', viewport: { width: 390, height: 844 }, mobile: true }); page.setDefaultTimeout(9000);
  await page.evaluate(() => document.querySelector('#tab-params').click()); await w(page, 600); await page.locator('[data-params-item="references"]').click(); await w(page, 700);
  ok('8. téléphone : tables en cartes, page pas plus large que l’écran', (await page.locator('[data-dref-table]').count()) >= 20 && (await page.evaluate(() => document.documentElement.scrollWidth)) <= 391, await page.evaluate(() => document.documentElement.scrollWidth));
  await page.screenshot({ path: `${SC}/shots/t325-tel.png` }); erreurs.push(...errors); await browser.close(); }
ok('aucune erreur JavaScript', !erreurs.length, erreurs);
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
