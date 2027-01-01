// 0.226.0-beta.1 : « Signaler » en avant pendant la bêta — bouton du bandeau à toutes les largeurs, encadré de la présentation, proposition après
// trois refus de suite (une fois par quart d'heure), rien de tout cela à la version finale. Données fictives (jeu d'exemple).
import { open } from './ui.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 700) : ''); };
const ov = (p) => p.locator('.overlay').last(); const txt = async (l) => ((await l.count()) ? (await l.first().innerText()).replace(/\s+/g, ' ').trim() : ''); const fermer = async (p) => { for (let i = 0; i < 6 && (await p.locator('.overlay').count()); i += 1) { await p.keyboard.press('Escape'); await p.waitForTimeout(250); } };
const routes = async () => false;
const mesure = (p) => p.evaluate(() => { const b = document.querySelector('.topbar'); return { sw: document.documentElement.scrollWidth - innerWidth, dehors: [...b.querySelectorAll('button,input,.chip')].filter((e) => { if (e.closest('.recherche-g') && getComputedStyle(e.closest('.recherche-g')).opacity === '0') return false; const q = e.getBoundingClientRect(); return q.width > 2 && q.right > innerWidth + 1; }).length, lignes: (() => { const Y = [...b.querySelectorAll('.hdr-camp > button, .hdr-camp .camp-menu > button')].map((e) => { const q = e.getBoundingClientRect(); return q.width > 2 ? q.top + q.height / 2 : null; }).filter((x) => x != null); return Math.max(...Y) - Math.min(...Y) < 18 ? 1 : 2; })() }; });
const bureau = async () => {
  const { browser, page, errors } = await open({ viewport: { width: 1440, height: 900 }, routes, init: "window.__versionEtape = 'beta';" }); await page.waitForTimeout(400);
  const b = page.locator('[data-signaler-haut]'); ok('bandeau : bouton « Signaler », nommé en entier pour les lecteurs d’écran', (await b.count()) === 1 && /Signaler$/.test(await txt(b)) && (await b.getAttribute('aria-label')) === 'Signaler un problème');
  for (const w of [1900, 1640, 1440, 1280, 1250, 1200, 1130, 900]) { await page.setViewportSize({ width: w, height: 900 }); await page.waitForTimeout(150); const m = await mesure(page); ok(`bandeau à ${w} px : une ligne, rien hors de l’écran`, m.sw <= 0 && !m.dehors && m.lignes === 1, m); }
  await page.setViewportSize({ width: 1440, height: 900 }); await b.click(); await page.waitForTimeout(400); ok('… un clic ouvre le formulaire', /Signaler un problème/.test(await txt(ov(page))) && (await ov(page).locator('[data-sig-form]').count()) === 1); await fermer(page);
  // trois refus de suite
  await page.click('#tab-ops'); await page.waitForTimeout(300); await page.click('main button:text-is("Soutirage")'); await page.waitForTimeout(500); const v = ov(page).locator('.sheet-f .btn-primary').first(); const lien = ov(page).locator('[data-sheet-erreur] [data-signaler-refus]');
  await v.click(); await page.waitForTimeout(600); await v.click(); await page.waitForTimeout(600); const avant = await lien.count();
  // le message est le même : la fiche le garde affiché ; il faut le refermer pour qu'il soit refait
  await page.keyboard.press('Escape'); await page.waitForTimeout(400); await fermer(page); await page.click('main button:text-is("Soutirage")'); await page.waitForTimeout(500); await ov(page).locator('.sheet-f .btn-primary').first().click(); await page.waitForTimeout(500);
  ok('refus : rien aux deux premiers, « Signaler » proposé au troisième', avant === 0 && (await lien.count()) === 1, { avant, apres: await lien.count() }); await page.screenshot({ path: `${SC}/shots/t360-refus.png` });
  await lien.click(); await page.waitForTimeout(500); ok('… le formulaire s’ouvre par-dessus, avec le message refusé', /Refus affiché|cuve concernée/.test(await page.evaluate(() => document.body.innerText + [...document.querySelectorAll('textarea,pre')].map((x) => x.value || x.textContent).join(' '))) && (await page.locator('[data-sig-form]').count()) === 1);
  await fermer(page); await page.evaluate(() => document.querySelector('.appfoot-presentation').click()); await page.waitForTimeout(700); ok('présentation : encadré « Bêta ouverte », signaler et problèmes connus', /votre avis compte/.test(await txt(page.locator('[data-beta-encadre]'))) && (await page.locator('[data-beta-encadre] [data-signaler]').count()) === 1 && (await page.locator('[data-beta-encadre] [data-problemes]').count()) === 1);
  ok('aucune erreur (bureau)', errors.length === 0, errors.slice(0, 3)); await browser.close();
};
const telephone = async () => {
  const { browser, page, errors } = await open({ viewport: { width: 390, height: 844 }, mobile: true, routes, init: "window.__versionEtape = 'beta'; localStorage.setItem('oenotrack-langue', 'en');" }); await page.waitForTimeout(500);
  for (const w of [430, 390, 360]) { await page.setViewportSize({ width: w, height: 844 }); await page.waitForTimeout(150); const m = await mesure(page); const q = await page.locator('[data-signaler-haut]').boundingBox(); ok(`téléphone ${w} px : bouton touchable, rien hors de l’écran`, m.sw <= 0 && !m.dehors && q && q.width >= 40 && q.height >= 40, { m, q }); }
  // 0.227.0-beta.1 : sous 360 px le bouton laisse sa place à la campagne ; il reste dans « ⋯ »
  await page.setViewportSize({ width: 320, height: 844 }); await page.waitForTimeout(150); const m320 = await mesure(page); await page.locator('[data-hdr-plus]').click(); await page.waitForTimeout(250); ok('téléphone 320 px : rien hors de l’écran, « Signaler » dans « ⋯ »', m320.sw <= 0 && !m320.dehors && (await page.locator('.topbar [data-signaler]:visible').count()) + (await page.locator('#hdr-status button:visible').filter({ hasText: /Report/ }).count()) > 0, m320); await page.locator('[data-hdr-plus]').click(); await page.waitForTimeout(200);
  await page.setViewportSize({ width: 390, height: 844 }); await page.locator('.topbar').screenshot({ path: `${SC}/shots/t360-telephone.png` }); await page.locator('[data-signaler-haut]').click(); await page.waitForTimeout(500); ok('… formulaire en anglais', /Report a problem/.test(await txt(ov(page)))); await fermer(page);
  await page.evaluate(() => document.querySelector('.appfoot-presentation').click()); await page.waitForTimeout(700); const t = await txt(page.locator('[data-beta-encadre]')); ok('… encadré traduit, page pas plus large que l’écran', /Open beta: your feedback matters/.test(t) && !/Bêta|souci/.test(t) && (await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)), t); ok('aucune erreur (téléphone)', errors.length === 0, errors.slice(0, 3)); await browser.close();
};
const finale = async () => {
  const { browser, page } = await open({ viewport: { width: 1280, height: 900 }, routes, init: "window.__versionEtape = '';" }); await page.waitForTimeout(400); await page.evaluate(() => document.querySelector('.appfoot-presentation').click()); await page.waitForTimeout(600);
  ok('version finale : ni bouton dans le bandeau, ni encadré', (await page.locator('[data-signaler-haut], [data-beta-encadre]').count()) === 0); await browser.close();
};
await Promise.all([bureau(), telephone(), finale()]);
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
