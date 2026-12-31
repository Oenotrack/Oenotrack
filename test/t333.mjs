// 0.216.0-alpha.1 : réception de moûts à plusieurs apporteurs — « ＋ Paramètre » pour tous les moûts, documents de chaque apporteur retrouvés à la
// reprise d'une opération « à réaliser » (et ceux ajoutés pendant la reprise gardés), fiche imprimée rangée par apporteur, exemplaire par
// apporteur sans rien des autres, fiche vierge à plusieurs apporteurs, anglais, téléphone. Données fictives (base 0.35).
import { open, pick } from './ui.mjs'; import fs from 'fs'; import path from 'path';
const SC = process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'; fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 900) : ''); };
const db0 = JSON.parse(fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'fixtures', 'base-0.35.0-alpha.1-partenaires.json'), 'utf8')); db0.settings.securite = { ...db0.settings.securite, actif: false };
const init = { content: `if (!sessionStorage.getItem('semee')) { localStorage.setItem('oenotrack-db-v2', ${JSON.stringify(JSON.stringify(db0))}); sessionStorage.setItem('semee', '1'); } window.print = () => {};` };
const { browser, page, errors } = await open({ init, viewport: { width: 1440, height: 1000 }, date: '2026-11-26T10:00:00' }); page.setDefaultTimeout(12000);
const txt = async (l) => ((await l.count()) ? (await l.first().innerText()).replace(/\s+/g, ' ') : ''); const w = (ms = 400) => page.waitForTimeout(ms); const db = () => page.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2'))); const ov = () => page.locator('.overlay').last();
const joindre = async (label, nom) => { await ov().locator(`input[type=file][aria-label="${label}"]`).setInputFiles([{ name: nom, mimeType: 'application/pdf', buffer: Buffer.from(`%PDF-1.4 essai ${nom}`) }]); await w(700); };
const docs2 = () => ov().locator('[data-docs-partenaire="2"]'); const ouvrirDocs2 = async () => { await ov().locator('[data-onglet-partenaire="2"]').click(); await w(250); if (!(await docs2().evaluate((e) => e.open))) { await docs2().locator('summary').first().click(); await w(200); } };

// 1. saisie : deux apporteurs, trois moûts
await page.click('#tab-cuverie'); await w(); await page.locator('.pitem', { hasText: 'Cuve 02' }).first().click({ button: 'right' }); await w(250); await page.locator('[role=menuitem]', { hasText: /moût/i }).first().click(); await w(500);
let s = ov(); await s.locator('input[placeholder="ex. AB-123-CD"]').fill('TT-333-AB'); await pick(page, s.locator('input[aria-label="Apporteur 1"]'), 'EARL', 'EARL Marchand'); await w(200);
await s.locator('[aria-label="N° de MVV ou de bon de l’apporteur 1"]').fill('MVV-333-1'); await s.locator('[aria-label="N° de lot du moût 1"]').fill('T333-A'); await s.locator('[aria-label="Volume vers la cuve 1 du moût 1"]').fill('6');
await s.locator('[data-ajouter-partenaire]').click(); await w(300); await pick(page, s.locator('input[aria-label="Apporteur 2"]'), 'Henn', 'Domaine Hennequin'); await w(200); await s.locator('[aria-label="N° de MVV ou de bon de l’apporteur 2"]').fill('MVV-333-2'); await s.locator('[aria-label="N° de lot du moût 2"]').fill('T333-B');
await pick(page, s.locator('input[aria-label="Cuve de destination 1 du moût 2"]'), 'Cuve 02', 'Cuve 02'); await s.locator('[aria-label="Volume vers la cuve 1 du moût 2"]').fill('4,5');

// 2. « ＋ Paramètre » : une fois, pour tous les moûts ; retirable tant qu'il est vide
await s.locator('[data-param-ajouter]').first().click(); await w(200); { const i = s.getByRole('combobox', { name: 'Paramètre à ajouter' }).first(); await i.click(); await i.fill('SO₂ total'); await w(250); await page.locator('[role=option]').first().click(); await w(300); }
const PAR = 'SO₂ total'; ok('2. paramètre affiché pour le moût de l’onglet', (await s.locator(`[aria-label^="${PAR}"][aria-label$="du moût 2"]`).count()) === 1, await txt(s.locator('[data-analyses-mout]')));
await s.locator('[data-onglet-partenaire="1"]').click(); await w(250); ok('2. et pour les moûts de l’autre apporteur', (await s.locator(`[aria-label^="${PAR}"][aria-label$="du moût 1"]`).count()) === 1);
await s.locator('[data-param-ajouter]').first().click(); await w(200); await s.locator('[data-param-creer]').first().click(); await w(400); { const F = ov(); await F.locator('input').first().fill('Turbidité fictive 333'); await F.locator('.btn-primary').last().click(); await w(500); } s = ov();
ok('2. nouveau paramètre créé puis affiché', (await s.locator('[aria-label="Turbidité fictive 333 du moût 1"]').count()) === 1 && (await db()).analysesParams.some((p) => p.nom === 'Turbidité fictive 333')); await s.locator('[aria-label="Turbidité fictive 333 du moût 1"]').fill('120');
{ const b = s.locator('[data-param-retirer]'); ok('2. « Retirer » seulement pour un paramètre encore vide', (await b.count()) === 1); }
await s.locator(`[aria-label^="${PAR}"][aria-label$="du moût 1"]`).fill('35'); await page.screenshot({ path: `${SC}/shots/t333-param.png` });

// 3. documents de l'apporteur 2, puis « à réaliser »
await ouvrirDocs2(); await joindre('Documents de l’apporteur 2', 'mvv-hennequin.pdf'); ok('3. joint à l’onglet', /mvv-hennequin/.test(await txt(docs2())));
await s.locator('button', { hasText: 'Planifier' }).first().click(); await w(900); let d = await db(); const pv = d.previsions[d.previsions.length - 1]; ok('3. opération à réaliser : le document y est rattaché, avec son apporteur', d.docs.some((x) => x.cible.type === 'prev' && x.cible.id === pv.id && x.partId) && pv.f.analysesPlus.length === 2, d.docs.slice(-1));
const reprendre = async () => { await page.click('#tab-previsions'); await w(600); await page.locator('main button', { hasText: /^✓ Valider/ }).last().click(); await w(700); s = ov(); };
await reprendre(); await ouvrirDocs2(); ok('3. reprise : le document est dans l’onglet de son apporteur', /mvv-hennequin/.test(await txt(docs2())) && /\(1\)/.test(await txt(docs2().locator('summary'))), await txt(docs2())); ok('3. paramètres ajoutés retrouvés', (await s.locator('[aria-label="Turbidité fictive 333 du moût 2"]').count()) === 1);
await joindre('Documents de l’apporteur 2', 'bon-ajoute.pdf'); await s.locator('button', { hasText: /Enregistrer \(à réaliser\)/ }).first().click(); await w(900); d = await db(); ok('3. document ajouté pendant la reprise, remis « à réaliser » : gardé', d.docs.filter((x) => x.cible.id === pv.id).length === 2, d.docs.map((x) => [x.nom, x.cible]));

// 4. fiche imprimée depuis la reprise
await reprendre(); await s.locator('button', { hasText: /Fiche/ }).last().click(); await w(900); let F = page.locator('.report.fiches').last(); const blocs = F.locator('[data-fiche-bloc]'); const t1 = await txt(blocs.nth(0)); const t2 = await txt(blocs.nth(1));
ok('4. un bloc par apporteur : nom, n° de MVV, moûts, total', (await blocs.count()) === 2 && /EARL Marchand/.test(t1) && /MVV-333-1/.test(t1) && /T333-A/.test(t1) && /Total de l’apporteur 6,00/.test(t1) && /Hennequin/.test(t2) && /MVV-333-2/.test(t2) && /4,50/.test(t2) && !/MVV-333-1/.test(t2), [t1, t2]);
const ent = await txt(F.locator('.fh-champs')); ok('4. total reçu ; en-tête commun sans expéditeur unique', /Total reçu 10,50/.test(await txt(F.locator('[data-fiche-total="tout"]'))) && /TT-333-AB/.test(ent) && !/Expéditeur/.test(ent) && !/MVV-333/.test(ent), ent); await F.locator('.fiche').first().screenshot({ path: `${SC}/shots/t333-fiche.png` });
await ov().locator('[data-fiche-exemplaires] input').check(); await w(500); ok('4. exemplaires : deux pages de plus', (await F.locator('.fiche').count()) === 3);
{ const e1 = await txt(F.locator('.fiche').nth(1)); const e2 = await txt(F.locator('.fiche').nth(2)); ok('4. exemplaire : ses moûts, son MVV, sa signature ; rien des autres ni des cuves', /EARL Marchand/.test(e1) && /MVV-333-1/.test(e1) && /T333-A/.test(e1) && /6,00/.test(e1) && /Signature de l’apporteur/.test(e1) && !/Hennequin|T333-B|MVV-333-2|4,50|10,50|Cuve 02/.test(e1) && /T333-B/.test(e2) && !/Marchand|T333-A|MVV-333-1/.test(e2), [e1, e2]); await F.locator('.fiche').nth(1).screenshot({ path: `${SC}/shots/t333-exemplaire.png` }); }
await page.keyboard.press('Escape'); await w(400);

// 5. validation : documents et paramètres suivent l'opération
s = ov(); await s.locator('.btn-primary', { hasText: 'Valider' }).last().click(); await w(1200); d = await db(); const op = d.ops.filter((o) => o.type === 'entree_mout').pop(); ok('5. validée : les deux documents sont sur l’opération, paramètres gardés', op.immat === 'TT-333-AB' && d.docs.filter((x) => x.cible.type === 'op' && x.cible.id === op.id).length === 2 && op.analysesPlus.length === 2 && Object.keys(op.entrees[0].analyses).length === 2, [op.immat, op.analysesPlus, d.docs.slice(-2)]);
ok('5. aucune erreur', errors.length === 0, errors); await browser.close();

// 6. fiche vierge à trois apporteurs, en anglais, au téléphone
{ const o = await open({ init, viewport: { width: 390, height: 844 }, date: '2026-11-26T10:00:00', langue: 'en' }); const p = o.page; p.setDefaultTimeout(12000); await p.evaluate(() => { localStorage.setItem('oenotrack-langue', 'en'); }); await p.reload(); await p.waitForTimeout(1500);
  await p.click('#tab-previsions'); await p.waitForTimeout(700); const m = p.locator('main [role=tab]'); for (let i = 0; i < (await m.count()); i += 1) { if (/template|model/i.test(await m.nth(i).innerText())) { await m.nth(i).click(); break; } } await p.waitForTimeout(600);
  const carte = p.locator('main tr, main .card, main li', { hasText: /Must reception|Receipt of musts|Must receipt|Réception de moûts/ }).last(); const b = carte.locator('button', { hasText: /blank|print|🖨/i }).first();
  if (await b.count()) { await b.click(); await p.waitForTimeout(900); const S = p.locator('.overlay').last(); const sel = S.locator('select[aria-label]').last(); await S.getByLabel('Number of growers').last().selectOption('3'); await p.waitForTimeout(500); const T = await txt(p.locator('.report.fiches')); ok('6. fiche vierge : trois blocs à remplir, en anglais', (await p.locator('[data-fiche-bloc]').count()) === 3 && /Grower total/.test(T), T.slice(0, 500)); ok('6. téléphone : page pas plus large que l’écran', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); } else ok('6. fiche vierge trouvée', false, (await txt(p.locator('main'))).slice(0, 700));
  ok('6. aucune erreur', o.errors.length === 0, o.errors); await o.browser.close(); }
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
