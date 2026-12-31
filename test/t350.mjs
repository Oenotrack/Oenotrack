// 0.223 (chantier b) : plan d'action d'un audit et son rappel dans « Ma journée », rappel d'un produit d'hygiène selon ses dates d'emploi, lecture des
// FT et FDS au choix, champs photo, contenant et intrant, refus sous le champ d'une liste modifiée sur place, matériel habituel, import des
// centres de pressurage, filtre « Acheteur » d'une question aux registres ; français au bureau, anglais au téléphone. Données fictives.
import { open, pick, tracabilite } from './ui.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 1200) : ''); };
const txt = async (l) => ((await l.count()) ? (await l.first().innerText()).replace(/\s+/g, ' ') : ''); const lire = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2')));
const pause = (page, n) => page.waitForTimeout(n || 400); const ov = (page) => page.locator('.overlay').last(); const shot = (page, n) => page.screenshot({ path: `${SC}/shots/t350-${n}.png` });
const fermer = async (page) => { for (let i = 0; i < 9 && await page.locator('.overlay').count(); i++) { if (await page.locator('[data-cfm-ok]').count()) await page.locator('[data-cfm-ok]').first().click(); else await page.keyboard.press('Escape'); await pause(page, 250); } };
const params = async (page, item) => { await fermer(page); await page.click('#tab-params'); await pause(page, 500); const r = page.locator('[data-params-retour]'); if (await r.count() && await r.first().isVisible()) { await r.first().click(); await pause(page, 300); } await page.locator(`[data-params-item="${item}"]`).first().click(); await pause(page, 700); };
const operation = async (page, nom) => { await fermer(page); await page.evaluate(() => { const b = document.querySelector('[data-nouvelle-op-global]'); if (b) b.click(); }); await pause(page, 700); await page.locator('[data-nouvelle-op-recherche]').fill(nom); await pause(page, 500); await page.locator('[data-nouvelle-op-panneau] button', { hasText: nom }).first().click(); await pause(page, 800); return ov(page); };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC', 'base64');
const T = process.env.T350 || 'abcd';
if (T.includes('a')) {
  const { browser, page, errors } = await open({ jeu: 'complet', viewport: { width: 1440, height: 1100 }, date: '2026-12-15T10:00:00' }); let f; let t; let d;
  // ---- 1. plan d'action d'un audit
  await tracabilite(page, 'audit'); await page.locator('[data-audit-ouvrir]').first().click(); await pause(page, 700); await page.locator('[data-etat="nc"]').first().click(); await pause(page, 500);
  await page.locator('[data-pa-point]').first().click(); await pause(page, 500); f = ov(page); const ec = await f.locator('[data-pa-ecart]').inputValue();
  ok('1. depuis un point non conforme : l’écart est repris du point', ec.length > 10, ec);
  await f.locator('button.btn-primary').first().click(); await pause(page, 400); t = await txt(f.locator('[data-champ="action"]'));
  ok('1. action vide : refus sous son champ', /Écrivez l’action à mener/.test(t), t);
  await f.locator('[data-pa-action]').fill('Refaire l’étiquetage des bidons (fictif)'); await f.locator('input[aria-label="Responsable"]').fill('Essai fictif'); await f.locator('input[aria-label="Échéance"]').fill('2026-12-18'); await f.locator('button.btn-primary').first().click(); await pause(page, 700);
  d = await lire(page); let A = d.audits.flatMap((a) => (a.actions || []).map((x) => ({ a, x })));
  ok('1. action enregistrée avec le point, le responsable et l’échéance', A.length === 1 && A[0].x.pointId && A[0].x.responsable === 'Essai fictif' && A[0].x.echeance === '2026-12-18' && !A[0].x.faitLe, A.map((y) => y.x));
  t = await txt(page.locator('[data-pa-plan]')); ok('1. plan de l’audit : écart, action, responsable, échéance', /Refaire l’étiquetage/.test(t) && /Essai fictif/.test(t) && /18\/12\/2026/.test(t), t); await page.locator('[data-pa-plan]').scrollIntoViewIfNeeded(); await shot(page, '1-plan');
  // ---- rappel dans « Ma journée »
  await page.locator('button', { hasText: 'Fermer' }).first().click(); await pause(page, 500); await page.locator('[data-ma-journee-ouvrir]').first().click(); await pause(page, 900); f = ov(page); t = await txt(f);
  ok('1. « Ma journée » rappelle l’action, avec son échéance', /Refaire l’étiquetage/.test(t) && /échéance le 18\/12\/2026/.test(t) && /plan d’action/i.test(t), t.slice(0, 2500)); const L1 = f.locator('[data-journee-action^="pa:"]'); if (await L1.count()) { await L1.first().scrollIntoViewIfNeeded(); await shot(page, '1-journee'); await L1.first().click(); await pause(page, 600); }
  ok('1. ouverte depuis « Ma journée »', (await page.locator('[data-pa-form]').count()) === 1); await fermer(page);
  // ---- page Contrôles : fait
  await tracabilite(page, 'dossiers'); t = await txt(page.locator('[data-pa-toutes]')); ok('1. page Contrôles : toutes les actions à mener', /Refaire l’étiquetage/.test(t), t); await page.locator('[data-pa-faite]').first().click(); await pause(page, 600);
  d = await lire(page); A = d.audits.flatMap((a) => a.actions || []); ok('1. « Fait » : date du jour', A[0].faitLe === '2026-12-15', A); ok('1. plus rien à faire, les actions faites restent à voir', /Toutes les actions sont faites/.test(await txt(page.locator('[data-pa-toutes]'))), await txt(page.locator('[data-pa-toutes]')));
  // ---- 2. rappel d'un produit d'hygiène
  await tracabilite(page, 'rappel'); await page.locator('[data-rappel-mode="hygiene"]').click(); await pause(page, 400); const pid = await page.evaluate(() => { const b = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const N = {}; b.hygiene.forEach((h) => (h.produits || []).forEach((l) => { if (l.produitId !== 'ph-eau') N[l.produitId] = (N[l.produitId] || 0) + 1; })); const id = Object.keys(N).sort((x, y) => N[y] - N[x])[0]; return b.produitsHygiene.find((p) => p.id === id).nom; });
  await pick(page, page.locator('input[aria-label="Produit d’hygiène rappelé"]').first(), pid); await pause(page, 800); t = await txt(page.locator('[data-rh]')); await shot(page, '2-hygiene');
  ok('2. cuves, matériels et vins concernés d’après les dates', (await page.locator('[data-rh]').count()) === 1 && Number(await page.locator('[data-rh]').getAttribute('data-rh')) > 0 && Number(await page.locator('[data-rh-lieux]').getAttribute('data-rh-lieux')) > 0 && /Emplois \(/.test(t), [pid, t.slice(0, 600)]);
  ok('aucune erreur (a)', errors.length === 0, errors.slice(0, 4)); await browser.close();
}
if (T.includes('b')) {
  const { browser, page, errors } = await open({ jeu: 'complet', viewport: { width: 1440, height: 1200 }, date: '2026-12-15T10:00:00' }); let f; let t; let d;
  // ---- 5. types de champ dans l'éditeur du formulaire
  f = await operation(page, 'Soutirage'); await f.locator('button', { hasText: 'Personnaliser ce formulaire' }).first().click(); await pause(page, 600); f = ov(page); await f.locator('button', { hasText: '＋ Ajouter un champ' }).first().click(); await pause(page, 400); f = ov(page);
  const types = await f.locator('select[aria-label="Type de champ"] option, [aria-label="Type de champ"]').evaluateAll((L) => L.map((x) => x.textContent || x.value)); await shot(page, '5-types');
  const creer = async (nom, type) => { if (nom !== 'Photo de la cuve') { await ov(page).locator('button', { hasText: '＋ Ajouter un champ' }).first().click(); await pause(page, 400); } const g = ov(page); await g.locator('input[aria-label="Nom du champ"]').fill(nom); await g.locator('select[aria-label="Type de champ"]').selectOption(type); await pause(page, 300); const a = await txt(g.locator('[data-cp-type-aide]')); const defaut = await g.locator('[aria-label="Valeur par défaut"]').count(); await g.locator('button.btn-primary').last().click(); await pause(page, 400); return [a, defaut]; };
  const a1 = await creer('Photo de la cuve', 'photo'); const a2 = await creer('Cuve voisine', 'contenant'); const a3 = await creer('Mèche utilisée', 'intrant');
  ok('5. trois types de champ, chacun avec son explication et sans valeur par défaut', /documents joints/.test(a1[0]) && /aucun mouvement de vin/.test(a2[0]) && /rien n’est retiré du stock/.test(a3[0]) && !a1[1] && !a2[1] && !a3[1], [types, a1, a2, a3]);
  await ov(page).locator('button.btn-primary').last().click(); await pause(page, 700); d = await lire(page); const F = d.formulaires.find((x) => x.id === 'soutirage'); ok('5. formulaire enregistré', !!F && ['photo', 'contenant', 'intrant'].every((k) => F.perso.some((p) => p.type === k)), F && F.perso.map((p) => p.type));
  // ---- saisie : références et photo ; matériel habituel proposé
  f = await operation(page, 'Soutirage'); await shot(page, '6-habituel'); t = await txt(f.locator('[data-eq-habituel]')); const avant = await f.locator('[data-eq-associes] input:checked').count();
  ok('6. matériel habituel proposé, rien de coché en silence', /Matériel habituel/.test(t) && /Pompe à lobes/.test(t) && avant === 0, [t, avant]);
  await f.locator('[data-eq-habituel-prendre]').first().click(); await pause(page, 300); ok('6. pris d’un geste : la proposition disparaît', !(await f.locator('[data-eq-habituel]').count()));
  await pick(page, f.locator('[data-champ="portionId"] input, input[aria-label="Cuve source"]').first(), 'AS25-02'); await pause(page, 500); const dest = await page.evaluate(() => { const b = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const R = getR(b); return b.contenants.filter((c) => c.statut !== 'archive' && !contEstCadre(b, c) && !Object.values(R.portions).some((p) => p.contenantId === c.id && p.vol > 0) && !((R.contLiq || {})[c.id]) && c.volMax >= 5000).map((c) => c.nom); });
  await pick(page, f.locator('[data-champ="destId"] input').first(), dest[0]); await pause(page, 400); await f.locator('[data-cf-compte], details').evaluateAll((L) => L.forEach((x) => { x.open = true; })); await pause(page, 300);
  const R1 = f.locator('[data-cp-ref="contenant"]'); await pick(page, R1.locator('input').first(), dest[0]); await pause(page, 300); const R2 = f.locator('[data-cp-ref="intrant"]'); await pick(page, R2.locator('input').first(), 'Métabisulfite'); await pause(page, 300);
  await f.locator('[data-cp-photo] input[type=file]').first().setInputFiles({ name: 'cuve-fictive.png', mimeType: 'image/png', buffer: PNG }); await pause(page, 1200); await f.locator('[data-cp-photo]').scrollIntoViewIfNeeded(); await shot(page, '5-saisie');
  ok('5. contenant, intrant et photo choisis, avec la vignette', (await R1.getAttribute('data-cp-ref-n')) === '1' && (await R2.getAttribute('data-cp-ref-n')) === '1' && (await f.locator('[data-cp-photo] img').count()) === 1, [await txt(R1), await txt(R2), await txt(f.locator('[data-cp-photo]'))]);
  const nA = d.ops.length; await page.evaluate(() => { const b = JSON.parse(localStorage.getItem('oenotrack-db-v2')); window.__u = JSON.stringify(getR(b).arrUsed); }); await f.locator('button.btn-primary', { hasText: 'Valider' }).last().click(); await pause(page, 1200); if (await page.locator('[data-cfm-ok]').count()) { await page.locator('[data-cfm-ok]').click(); await pause(page, 800); }
  d = await lire(page); const o = d.ops[d.ops.length - 1]; const C = Object.fromEntries((o.champs || []).map((c) => [c.type, c]));
  ok('5. enregistré : noms lisibles et références', d.ops.length > nA && C.contenant && C.contenant.valeur === C.contenant.refs[0].nom && C.intrant && /^[pa]:/.test(C.intrant.refs[0].id) && /Métabisulfite/.test(C.intrant.valeur) && C.photo && /cuve-fictive/.test(C.photo.valeur), [d.ops.length - nA, await txt(page.locator('.overlay')), o.champs]);
  const doc = d.docs.find((x) => C.photo && x.id === C.photo.pieces[0].id); ok('5. la photo est un document joint de l’opération', !!doc && doc.cat === 'photo' && doc.cible.type === 'op' && doc.cible.id === o.id, doc);
  ok('5. aucun décompte de stock', await page.evaluate(() => JSON.stringify(getR(JSON.parse(localStorage.getItem('oenotrack-db-v2'))).arrUsed) === window.__u)); ok('6. matériel gardé avec l’opération', (o.equipementIds || []).length === 1, o.equipementIds);
  // ---- opération rouverte
  await fermer(page); await page.evaluate((id) => { const b = [...document.querySelectorAll('button')].find((x) => x.id === 'tab-ops'); if (b) b.click(); }, o.id); await pause(page, 900); await page.locator('main tr, main .card').filter({ hasText: 'Soutirage' }).locator('button', { hasText: 'Modifier' }).first().click(); await pause(page, 900); f = ov(page); await f.locator('details').evaluateAll((L) => L.forEach((x) => { x.open = true; })); await pause(page, 500);
  ok('5. rouverte : références et photo retrouvées', (await f.locator('[data-cp-ref="contenant"]').getAttribute('data-cp-ref-n').catch(() => '')) === '1' && (await f.locator('[data-cp-photo] img').count()) === 1, await txt(f)); await f.locator('[data-cp-photo-voir]').first().click(); await pause(page, 700); ok('5. photo ouverte en grand', (await page.locator('.overlay').count()) > 1); await fermer(page);
  ok('aucune erreur (b)', errors.length === 0, errors.slice(0, 4)); await browser.close();
}
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
