// 0.206.0-alpha.1 (lot e) : au retour d'une autre fenêtre (fichier glissé ou choisi), la liste du premier champ reste fermée ; un clic l'ouvre
// toujours ; un fichier déjà joint au même endroit n'est pas ajouté une seconde fois. Données fictives.
import { open } from './ui.mjs';
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 600) : ''); };
const { browser, page, errors } = await open({ viewport: { width: 1300, height: 1000 } }); page.setDefaultTimeout(10000);
const w = (ms = 400) => page.waitForTimeout(ms); const modifier = async () => { await page.locator('table tbody tr').first().locator('button', { hasText: 'Modifier' }).first().click(); await w(700); };
const etat = () => page.evaluate(() => ({ ouvert: document.querySelectorAll('.combo.ouvert').length, actif: document.activeElement.getAttribute('aria-label') || '', docs: document.querySelectorAll('[data-docs-panel] li').length }));
const retour = () => page.evaluate(() => { const a = document.activeElement; const e = (x, n, b) => x.dispatchEvent(n === 'fenetre' ? new Event(b) : new FocusEvent(n, { bubbles: !!b })); e(a, 'blur'); e(a, 'focusout', true); e(window, 'fenetre', 'blur'); e(window, 'fenetre', 'focus'); e(a, 'focus'); e(a, 'focusin', true); });
await page.click('#tab-intrants'); await w(800); await modifier(); let e = await etat(); ok('1. fiche ouverte : premier champ prêt, liste fermée', e.actif === 'Produit' && e.ouvert === 0, e);
await retour(); await w(); e = await etat(); ok('1. retour d’une autre fenêtre : la liste « Produit » reste fermée', e.actif === 'Produit' && e.ouvert === 0, e);
await page.locator('.overlay input[aria-label="Produit"]').click(); await w(); e = await etat(); ok('1. un clic dans le champ l’ouvre toujours', e.ouvert === 1, e); await page.keyboard.press('Escape'); await w(200);
const pdf = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF');
const joindre = async (b) => { const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.overlay [data-zone-depot]').first().click()]); await fc.setFiles({ name: 'Certificat fictif.pdf', mimeType: 'application/pdf', buffer: b }); await w(2200); return (await page.locator('.toast').allInnerTexts()).join('|'); };
await joindre(pdf); e = await etat(); ok('2. fichier joint, aucune liste ouverte', e.docs === 1 && e.ouvert === 0, e);
let m = await joindre(pdf); e = await etat(); ok('2. même fichier : pas ajouté une seconde fois, et dit', e.docs === 1 && /est déjà joint ici/.test(m), [e, m]);
await joindre(Buffer.from(pdf.toString().replace('Count 0', 'Count 1'))); e = await etat(); ok('2. fichier de même nom au contenu différent : joint', e.docs === 2, e);
await page.evaluate(() => { langueChanger('en'); }); m = await joindre(pdf); ok('3. anglais', /is already attached here/.test(m), m);
await page.keyboard.press('Escape'); await w(); const r = page.locator('[data-recherche-globale] input'); await r.fill('a'); await w(500); await r.press('Escape'); await w(200); await r.focus(); await retour(); await w();
// 5. un lot au restant « 0,00 » (reste d'arrondi) n'est plus dans « En stock seulement »
await page.evaluate(() => { langueChanger('fr'); }); await w(600); const lots = () => page.locator('[data-regul-lot]').count(); const n0 = await lots(); const lot = await page.locator('[data-regul-lot]').first().getAttribute('data-regul-lot');
await page.locator(`[data-regul-lot="${lot}"]`).click(); await w(500); await page.locator('.overlay input[aria-label="Quantité comptée"]').fill('0'); await w(300); ok('5. aperçu de la régularisation : 0,00', /après régularisation :\s*0,00/.test(await page.locator('[data-regul-apercu]').innerText())); await page.locator('.overlay button.btn-primary').first().click(); await w(1500);
ok('5. compté 0 : le lot quitte la liste « En stock seulement »', await lots() === n0 - 1 && !(await page.locator(`[data-regul-lot="${lot}"]`).count()), [n0, await lots()]);
await page.getByText('En stock seulement', { exact: true }).click(); await w(600); ok('5. liste entière : le lot y est, « épuisé »', (await page.locator(`[data-regul-lot="${lot}"]`).count()) === 1 && /épuisé/i.test(await page.locator('tr', { has: page.locator(`[data-regul-lot="${lot}"]`) }).innerText()));
ok('4. aucune erreur de page', !errors.length, errors.slice(0, 3));
await browser.close(); console.log(ko ? `\n${ko} ÉCHEC(S)` : '\nToutes les vérifications passent'); process.exit(ko ? 1 : 0);
