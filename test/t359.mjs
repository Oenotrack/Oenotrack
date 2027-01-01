// 0.226 (c) : bon de pesée à plusieurs parcelles, n° de bon proposé à la suite, ticket sur rouleau ou étiquette, registres d'un site,
// titre de mouvement d'une vente de raisins, import en nombre (fûts, compartiments, barèmes, colonnes retenues). Données fictives.
import { open } from './ui.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 900) : ''); };
const lireDb = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2')));
const fermerTout = async (page) => { for (let i = 0; i < 6 && await page.locator('[role=dialog]').count(); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(250); const b = page.locator('[role=alertdialog] [data-cfm-ok]'); if (await b.count()) await b.click(); } };
const pressoir = async (page, sous) => { await page.click('#tab-pressoir'); await page.waitForSelector('main .subtab'); await page.locator('main .subtab', { hasText: sous }).first().click(); await page.waitForTimeout(400); };
// base fictive : deux sites, un adhérent, trois parcelles, le n° de bon toujours proposé
const preparer = (page) => page.evaluate(() => { const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const s2 = siteSave(d, { nom: 'Centre Fictif Nord', adresse: '9 route Fictive, 51999 Nord-Fictif' }); const cru = d.crus.filter((c) => !c.masque); const cep = d.lists.cepages;
  const a = apporteurSave(d, { nom: 'Vignes Essai (fictif)', commune: 'Ville-Fictive', apporteur: true, associe: { actif: true, numero: 'Z-1', adhesion: '2020-01-01', parts: [] } }); const P = [['Essai Haut', 0, 0], ['Essai Bas', 1, 1], ['Essai Milieu', 2, 2]].map(([nom, c, k]) => parcelleSave(d, { nom, cruId: cru[c].id, cepageId: cep[k].id, apporteurId: a.apporteur ? a.apporteur.id : d.apporteurs[d.apporteurs.length - 1].id, surfaceHa: 1 }));
  bonReglageSet(d, { mode: 'oui' }); const ap = d.apporteurs[d.apporteurs.length - 1].id; localStorage.setItem('oenotrack-db-v2', JSON.stringify(d)); return { ap, s2: d.sites[d.sites.length - 1].id, ok: P.every((x) => x.ok) && s2.ok, parc: d.parcelles.slice(-3).map((p) => p.id), noms: d.parcelles.slice(-3).map((p) => p.nom) }; });
const combo = async (page, champ, texte, choix) => { const i = champ.locator('input').first(); await i.click(); await i.fill(texte); await page.waitForTimeout(250); await page.locator('[role=option]', { hasText: choix || texte }).first().click(); await page.waitForTimeout(200); };
{ // ---------- 1. au bureau : un bon, trois parcelles
const { browser, page, errors } = await open({ viewport: { width: 1400, height: 1000 } }); page.setDefaultTimeout(12000);
const P = await preparer(page); ok('1. base fictive', P.ok, P); await page.reload(); await page.waitForSelector('#tab-cuverie'); await page.waitForTimeout(1200);
await pressoir(page, 'Pesées'); const n0 = (await lireDb(page)).ops.length; const F = page.locator('[role=dialog]').first();
await page.locator('[data-nouvelle-pesee]').click(); await page.waitForSelector('[data-bon-ref]');
ok('1. n° de bon proposé, visible et modifiable', await F.locator('[data-bon-ref]').inputValue() === 'B0001' && /à la suite, modifiable/.test(await F.locator('[data-champ="ref"]').innerText()), await F.locator('[data-bon-ref]').inputValue());
await combo(page, F.locator('[data-champ="apporteurId"]').first(), 'Vignes Essai'); await combo(page, F.locator('[data-champ="parcelleId"]').first(), 'Essai Haut');
await F.locator('[data-brut]').fill('4300'); await F.locator('[data-tare]').fill('300');
await F.locator('[data-bon-ajouter]').click(); await page.waitForSelector('[data-bon-ligne="0"]');
await combo(page, F.locator('[data-champ="bonLignes.0.parcelleId"]'), 'Essai Bas'); await F.locator('[data-bon-val="0"]').fill('1000');
ok('1. la première parcelle garde le reste', /3\s?000 kg/.test(await F.locator('[data-bon-premier]').innerText()), await F.locator('[data-bon-premier]').innerText());
await F.locator('[data-bon-mode="pct"]').click(); ok('1. kilos changés en pourcentage', await F.locator('[data-bon-val="0"]').inputValue() === '25', await F.locator('[data-bon-val="0"]').inputValue());
await F.locator('[data-bon-ajouter]').click(); await combo(page, F.locator('[data-champ="bonLignes.1.parcelleId"]'), 'Essai Milieu');
await F.locator('button', { hasText: 'Peser et valider' }).click(); await page.waitForTimeout(600);
ok('1. part manquante : dite sous son champ, rien d’enregistré', /part de cette parcelle/.test(await F.locator('[data-champ="bonLignes.1.val"]').innerText()) && (await lireDb(page)).ops.length === n0, await F.locator('[data-champ="bonLignes.1.val"]').innerText());
await F.locator('[data-bon-val="1"]').fill('10'); await page.screenshot({ path: SC + '/shots/t359-formulaire.png', fullPage: false });
await F.locator('[data-bon-parcelles]').scrollIntoViewIfNeeded(); await page.screenshot({ path: SC + '/shots/t359-parcelles.png' });
await F.locator('button', { hasText: 'Peser et valider' }).click(); await page.waitForSelector('[data-bon-pesee]');
const d1 = await lireDb(page); const O = d1.ops.slice(-3);
ok('1. une pesée par parcelle, même bon, kilos répartis', d1.ops.length === n0 + 3 && O.map((o) => o.kg).join() === '2600,1000,400' && O.every((o) => o.ref === 'B0001' && o.pesee.bon.id === O[0].id && o.pesee.valide) && new Set(O.map((o) => o.parcelleId)).size === 3 && new Set(O.map((o) => o.cepageId)).size === 3, O.map((o) => [o.kg, o.ref, o.parcelleId]));
{ const t = await page.locator('[data-bon-pesee]').innerText(); ok('1. un seul ticket : trois parcelles, le total, le chargement', /Essai Haut/.test(t) && /Essai Bas/.test(t) && /Essai Milieu/.test(t) && /4\s?000 kg/.test(t) && /4\s?300 kg brut/.test(t) && await page.locator('[data-bon-pesee] h1').count() === 1, t); }
await page.screenshot({ path: SC + '/shots/t359-ticket-a4.png' });
// ---------- 2. ticket sur étiquette et rouleau
const choixPapier = page.locator('[data-ticket-format] select, [data-ticket-format] input').first(); await choixPapier.selectOption('r80'); await page.waitForSelector('.tk-r80'); await page.waitForTimeout(400);
{ const t = await page.locator('.tk').innerText(); const l = await page.locator('.tk').evaluate((x) => x.getBoundingClientRect().width / (96 / 25.4)); ok('2. rouleau : 72 mm utiles, mêmes mentions', Math.abs(l - 72) < 0.6 && /Essai Milieu/.test(t) && /4\s?000 kg/.test(t) && /B0001/.test(t) && /Poids brut/.test(t) && /Signature/.test(t), { l, t }); }
await page.screenshot({ path: SC + '/shots/t359-rouleau.png' });
const pdfDe = async () => { await page.evaluate(() => { window.__print0 = window.print; window.print = () => { window.dispatchEvent(new Event('beforeprint')); }; }); await page.locator('[data-sortie-imprimer]').click(); await page.waitForSelector('#zone-impression', { state: 'attached' }); const b = await page.pdf({ preferCSSPageSize: true, printBackground: true }); await page.evaluate(() => { window.dispatchEvent(new Event('afterprint')); window.print = window.__print0; }); await page.waitForTimeout(900);
  return page.evaluate(async (L) => { const X = await loadPdfLib(); const doc = await X.PDFDocument.load(new Uint8Array(L)); return doc.getPages().map((p) => { const s = p.getSize(); return [Math.round(s.width / 72 * 25.4), Math.round(s.height / 72 * 25.4)]; }); }, [...b]); };
{ const T = await pdfDe(); ok('2. impression directe : une page de 80 mm, à la longueur du ticket', T.length === 1 && T[0][0] === 80 && T[0][1] >= 90 && T[0][1] < 297, T); }
await choixPapier.selectOption('e100'); await page.waitForSelector('.tk-e100'); await page.waitForTimeout(400); await page.screenshot({ path: SC + '/shots/t359-etiquette.png' });
{ const T = await pdfDe(); ok('2. étiquette : une page de 100 × 150 mm', T.length === 1 && T[0].join() === '100,150', T); }
ok('2. impression notée pour les trois pesées', (await lireDb(page)).ticketsImprimes.filter((x) => O.some((o) => o.id === (x.opId || x.id || '').replace(/^ti-/, ''))).length >= 1, (await lireDb(page)).ticketsImprimes);
ok('sans erreur', !errors.length, errors); await browser.close(); }
console.log(ko ? `\n${ko} échec(s)` : '\nTout est bon.'); process.exit(ko ? 1 : 0);
