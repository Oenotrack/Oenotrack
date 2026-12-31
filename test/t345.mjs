// 0.220.0-alpha.1 : images et fiches des guides — chargées seulement à l'ouverture du guide, décrites, gardées dans leur largeur, image introuvable
// laissée de côté, dite « en français » dans les autres langues ; fiches A4 : une page par guide même avec ses images, QR qui mène au guide,
// plusieurs guides, PDF, sans QR hors d'un site. Le dossier guides/ est servi comme sur le site ; données fictives.
import { open, ouvrirGuide } from './ui.mjs'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const NM = process.env.OENOTRACK_OUTILS || '/opt/npm-tools/node_modules'; const require = createRequire(import.meta.url); const { PDFDocument } = require(`${NM}/pdf-lib`);
const RAC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 900) : ''); };
const txt = async (l) => ((await l.count()) ? (await l.first().innerText()).replace(/\s+/g, ' ') : '');
const demandes = []; const manque = new Set();
const routes = async (r, u) => { const m = /\/guides\/([^/?#]+)$/.exec(u); if (m) { demandes.push(m[1]); const f = path.join(RAC, 'guides', m[1]); if (manque.has(m[1]) || !fs.existsSync(f)) { await r.fulfill({ status: 404, body: '' }); return true; } await r.fulfill({ contentType: 'image/webp', body: fs.readFileSync(f) }); return true; } return false; };
const enLigne = "document.addEventListener('DOMContentLoaded',()=>{const m=document.createElement('meta');m.name='oenotrack-bibliotheques';m.content='vendor/';document.head.appendChild(m);});";
const pret = async (page) => { await page.waitForFunction(() => [...document.querySelectorAll('[data-guide-image]')].every((i) => i.complete)); await page.waitForTimeout(200); };
{
  const { browser, page, errors } = await open({ routes, init: enLigne, jeu: 'complet' }); page.setDefaultTimeout(12000);
  try {
    ok('à l’ouverture de l’application : aucune image demandée', demandes.length === 0, demandes); await page.locator('[data-aide-bouton]').first().click(); await page.waitForSelector('[data-guides-tuiles]'); await page.waitForTimeout(400); ok('… ni à l’ouverture de « Comment faire ? »', demandes.length === 0, demandes); await page.keyboard.press('Escape');
    await ouvrirGuide(page, 'suivi-cuverie'); await pret(page); const I = await page.locator('[data-guide-image]').evaluateAll((L) => L.map((i) => ({ n: i.dataset.guideImage, alt: i.alt, w: i.naturalWidth, l: Math.round(i.getBoundingClientRect().width), p: Math.round(i.parentElement.getBoundingClientRect().width) })));
    ok('guide ouvert : ses images seulement, chargées, décrites, jamais plus larges que la fenêtre', I.length >= 2 && demandes.length === I.length && demandes.every((x) => x.startsWith('suivi-cuverie-')) && I.every((i) => i.w > 300 && /^Écran de l’étape « .+ »$/.test(i.alt) && i.l <= i.p + 1), [I, demandes]); await page.screenshot({ path: SC + '/shots/t345_guide.png' });
    ok('en français : pas de mention de langue', await page.locator('[data-guide-images-fr]').count() === 0); await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    // image introuvable
    const nom = await page.evaluate(() => guideImage('inventaire', 0).fichier); manque.add(nom); const total = await page.evaluate(() => Object.keys(GUIDES_IMAGES.inventaire).length); await ouvrirGuide(page, 'inventaire'); await page.waitForTimeout(700); ok('image introuvable : retirée sans trou, le reste du guide est là', await page.locator('[data-guide-image="inventaire.0"]').count() === 0 && await page.locator('[data-guide-image]').count() === total - 1 && await page.locator('[data-guide-etape]').count() >= 3, [total, await page.locator('[data-guide-image]').count()]); errors.splice(0, errors.length, ...errors.filter((e) => !/404/.test(e)));
    // fiches A4 : toute la bibliothèque tient sur une page par guide
    await page.keyboard.press('Escape'); await page.waitForTimeout(200); await ouvrirGuide(page, 'suivi-cuverie'); await page.locator('[data-guide-imprimer]').click(); await page.waitForSelector('[data-guide-fiche="suivi-cuverie"]'); await pret(page);
    ok('fiche du guide : titre, étapes, images, pied de page', await page.locator('[data-guide-fiche] ol > li').count() === await page.evaluate(() => guideDe('suivi-cuverie').etapes.length) && await page.locator('[data-guide-fiche] [data-guide-image]').count() >= 2 && /Comment faire/.test(await txt(page.locator('.gd-fiche-pied'))));
    ok('hors d’une adresse connue : pas de QR code, et c’est dit', await page.locator('[data-guides-sans-qr]').count() + await page.locator('.gd-fiche-qr').count() === 1, [await page.locator('[data-guides-sans-qr]').count(), await page.locator('.gd-fiche-qr').count()]);
    const taille = await page.locator('.gd-fiche-txt p').first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize)); ok('gros caractères : au moins 14 px pour un guide de six étapes au plus', taille >= 14, taille); await page.locator('[data-guide-fiche]').first().screenshot({ path: SC + '/shots/t345_fiche.png' });
    const pdf = async () => { const L = page.waitForFunction(() => window.__pdf345); await page.evaluate(() => { window.__pdf345 = ''; }); await page.getByRole('button', { name: /PDF/ }).last().click(); await L; return Buffer.from(await page.evaluate(() => window.__pdf345), 'base64'); };
    await page.evaluate(() => { window.saveFile0 = window.saveFile; }); await page.evaluate(() => { const lire = async (b) => { const u = new Uint8Array(b instanceof Blob ? await b.arrayBuffer() : b); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }; saveFile = async (n, b) => { window.__pdf345 = await lire(b); return true; }; }).catch(() => {});
    let un = null; try { un = await PDFDocument.load(await pdf()); } catch (e) { un = null; ok('PDF lu', false, e.message.split('\n')[0]); }
    if (un) { const [w, h] = [un.getPage(0).getWidth(), un.getPage(0).getHeight()]; ok('PDF : une page A4 en hauteur', un.getPageCount() === 1 && Math.abs(w - 595) < 2 && Math.abs(h - 842) < 2, [un.getPageCount(), w, h]); }
    // sélection
    await page.locator('[data-guides-imprimer-choix] summary').click(); for (const id of ['nettoyage-noter', 'contrats-achat']) { await page.locator(`[data-guides-imprimer-guide="${id}"] input, [data-guides-imprimer-guide="${id}"] [role=checkbox]`).first().click(); } await page.waitForTimeout(500); await pret(page); ok('plusieurs guides : une fiche chacun', await page.locator('[data-guide-fiche]').count() === 3 && await page.locator('[data-guides-imprimer="3"]').count() === 1);
    if (un) { const t3 = await PDFDocument.load(await pdf()); ok('… PDF de trois pages, le guide le plus long compris', t3.getPageCount() === 3, t3.getPageCount()); }
    await page.locator('[data-guides-imprimer-images] input, [data-guides-imprimer-images] [role=checkbox]').first().click(); await page.waitForTimeout(300); ok('images retirées des fiches sur demande', await page.locator('[data-guide-fiche] [data-guide-image]').count() === 0);
    ok('aucune erreur (français)', !errors.length, errors.slice(0, 5));
  } catch (e) { ok('déroulé (français)', false, e.message.split('\n').slice(0, 4)); await page.screenshot({ path: SC + '/shots/t345_err.png' }); }
  await browser.close();
}
{ // QR : adresse du site réglée ; anglais ; hors ligne
  const { browser, page, errors, ctx } = await open({ routes, init: enLigne, locale: 'en-GB', jeu: 'complet', https: true }); page.setDefaultTimeout(12000); demandes.length = 0;
  try {
    await ouvrirGuide(page, 'suivi-cuverie'); await pret(page); ok('autre langue : images en français, dit sous le guide, description traduite', /French/.test(await txt(page.locator('[data-guide-images-fr]'))) && /^Screen of the step “/.test(await page.locator('[data-guide-image]').first().getAttribute('alt')), [await txt(page.locator('[data-guide-images-fr]')), await page.locator('[data-guide-image]').first().getAttribute('alt')]);
    await page.locator('[data-guide-imprimer]').click(); await page.waitForSelector('[data-guide-fiche]'); await page.waitForTimeout(400); const q = await page.evaluate(() => ({ base: qrBaseDefaut(), bon: qrBaseValide(qrBaseDefaut()) })); ok('site en https : QR code sur la fiche, avec sa légende traduite', q.bon ? /This guide on your phone/.test(await txt(page.locator('.gd-fiche-qr'))) : await page.locator('[data-guides-sans-qr]').count() === 1, q); await page.locator('[data-guide-fiche]').first().screenshot({ path: SC + '/shots/t345_fiche_en.png' });
    const f = await txt(page.locator('[data-guide-fiche]')); ok('fiche en anglais', /How do I…\?/.test(f) && !/\b(étape|Cuverie|relevés)\b/.test(f), f.slice(0, 400)); await page.keyboard.press('Escape'); await page.waitForTimeout(200); await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    await ctx.setOffline(true); await ouvrirGuide(page, 'chantier'); await page.waitForTimeout(600); ok('hors ligne, guide jamais ouvert : lisible sans ses images', await page.locator('[data-guide-etape]').count() >= 3 && (await page.locator('[data-guide-image]').evaluateAll((L) => L.filter((i) => i.complete && !i.naturalWidth).length)) === 0); await ctx.setOffline(false);
    const e2 = errors.filter((e) => !/ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e)); ok('aucune erreur (anglais)', !e2.length, e2.slice(0, 5));
  } catch (e) { ok('déroulé (anglais)', false, e.message.split('\n').slice(0, 4)); await page.screenshot({ path: SC + '/shots/t345_err2.png' }); }
  await browser.close();
}
console.log(ko ? `${ko} ÉCHEC(S)` : 'TOUS LES TESTS PASSENT'); process.exit(ko ? 1 : 0);
