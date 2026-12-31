// 0.217.0-alpha.1 (remplace la proposition d'étapes de 0.43.0-alpha.2) : un marc validé au pressoir n'ouvre plus aucune fenêtre et ne crée
// aucune opération à réaliser ; celles créées par une version d'avant restent suivies (« Étape n / m », jamais en retard), se valident, se
// retrouvent dans la rubrique « Plan de vinification » de la fiche du lot (impression, retrait). Données fictives (jeu d'exemple).
import { open, pick } from './ui.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests') + ''; fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 600) : ''); };
const { browser, page, errors } = await open({ viewport: { width: 1440, height: 950 }, date: '2026-11-26T10:00:00' });
const ov = () => page.locator('.overlay').last();
const txt = async (l) => (await l.innerText()).replace(/\s+/g, ' ');
const db = () => page.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2')));
const sub = async (t) => { await page.locator('[data-pressoir] [role=tab]', { hasText: t }).first().click(); await page.waitForTimeout(250); };
const sous = async (t) => { await page.locator('main [role=tab]', { hasText: t }).first().click(); await page.waitForTimeout(350); };
const fermer = async () => { for (let i = 0; i < 5 && await page.locator('.overlay').count(); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(150); } };
const feuille = () => page.locator('[data-plan-feuille]');
async function peserEtPresser(heure, cuveC, cuveT, valider = true) {
  await page.click('#tab-pressoir'); await page.waitForTimeout(400);
  await page.locator('[aria-label="Année des vendanges"]').selectOption('2026'); await page.waitForTimeout(250);
  await sub('Pesées'); await page.locator('[data-nouvelle-pesee]').click(); await page.waitForTimeout(300);
  let f = ov(); await f.locator('[data-heure]').fill(heure);
  await pick(page, f.locator('input[aria-label="Apporteur"]').first(), 'Lefèvre');
  await pick(page, f.locator('input[placeholder^="Cru (village)"]').first(), 'Cramant');
  await f.locator('[data-brut]').fill('4300'); await f.locator('[data-tare]').fill('300'); await page.waitForTimeout(150);
  await f.locator('.sheet-f .btn-primary', { hasText: 'Peser et valider' }).click(); await page.waitForTimeout(500);
  await ov().locator('.sheet-f .btn', { hasText: 'Fermer' }).click(); await page.waitForTimeout(250);
  await sub('Pressurages'); await page.locator('[data-nouveau-marc]').click(); await page.waitForTimeout(300); f = ov();
  await f.locator('[data-heure-debut]').fill(heure); await f.locator('[data-remplir]').click(); await page.waitForTimeout(200);
  await f.locator('input[aria-label="Volume Cuvée"]').fill('20,5'); await pick(page, f.locator('input[aria-label="Cuve Cuvée"]'), cuveC);
  await f.locator('input[aria-label="Volume Taille"]').fill('5'); await pick(page, f.locator('input[aria-label="Cuve Taille"]'), cuveT);
  await f.locator('[data-tavp]').fill('10,2'); await f.locator('input[aria-label="Bourbes"]').fill('0,6'); await page.waitForTimeout(300);
  if (valider) await f.locator('[data-valider-marc]').click(); else await f.locator('.sheet-f .btn-primary').last().click();
  await page.waitForTimeout(900);
}
// 1. marc validé (plan de la cave vérifié) : aucune fenêtre, aucune opération à réaliser
await page.evaluate(() => { const b = JSON.parse(localStorage.getItem('oenotrack-db-v2')); plansVinifMaterialiser(b); delete b.plansVinif[0].exemple; b.plansVinif[0].aVerifier = false; b.settings.schemas = { proposer: true }; localStorage.setItem('oenotrack-db-v2', JSON.stringify(b)); }); await page.reload(); await page.waitForTimeout(1400);
const n0 = ((await db()).previsions || []).length; await peserEtPresser('08:05', 'Bac D1', 'Bac D2'); let t;
let d = await db(); const lotC = d.lots.find((l) => l.code === 'P26-06-C');
ok('marc validé, ancien réglage « proposer » encore dans la base : aucune fenêtre du plan, aucune opération à réaliser créée (0.217)', !(await feuille().count()) && !(await page.locator('.overlay').count()) && !!lotC && (d.previsions || []).length === n0 && d.settings.schemas.proposer === true, [(d.previsions || []).length, n0]);
// 2. opérations créées par une version d'avant : toujours suivies dans « À réaliser »
await page.evaluate((lot) => { const b = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const P = b.plansVinif[0]; const R0 = getR(b); const po = Object.values(R0.portions).find((p) => p.lotId === lot); const l = b.lots.find((x) => x.id === lot); const col = planVinifColonnePourLot(b, R0, P, lot).col; const E = planVinifEtapes(b, R0, P, col, po.vol).filter((e) => e.def && e.def.base !== 'etape').slice(0, 5); const enz = b.produits.find((p) => planVinifExcluFamDe(p) === 'enzyme');
  E.forEach((e, i) => { const note = `${e.ligne.etape} : ${e.valeur}`; const r = previsionSave(b, { type: e.base, date: l.date, f: { ...opInit(e.def.id, { portionId: po.id }, R0, b, l.date), date: l.date, sousType: e.def.id, notes: note, ...(e.def.id === 'enzymage' ? { lignes: [{ produitId: enz.id, arrivageId: '', qty: '20' }] } : {}) }, resume: `${e.def.label} · ${l.code}`, notes: note }, null); const p = b.previsions.find((y) => y.id === r.id); Object.assign(p, { sansDate: true, ordre: i + 1, plan: { id: P.id, colonne: col.key, ligneId: e.ligne.id }, schema: { id: P.id, nom: P.nom, lotId: lot, etapeId: e.ligne.id, rang: i + 1, nb: E.length, le: l.date, plan: true } }); }); localStorage.setItem('oenotrack-db-v2', JSON.stringify(b)); }, lotC.id); await page.reload(); await page.waitForTimeout(1400);
await page.locator('[data-plan-anciennes-garder]').click(); await page.waitForTimeout(400); d = await db(); const pv = d.previsions.filter((p) => p.schema && p.schema.plan); const enz = pv.find((p) => /^Enzymage/.test(p.resume)) || {};
await page.click('#tab-previsions'); await page.waitForTimeout(500); t = await txt(page.locator('main'));
ok('« À réaliser » : « Étape 1 / n », pastille « plan de vinification », aucun retard', /Étape 1 \/ \d+/.test(t) && (await page.locator('main [data-schema-chip]').count()) >= pv.length && /plan de vinification/.test(t) && !/en retard/.test(t), t.slice(0, 500));
await page.locator('main tbody tr', { hasText: 'Enzymage · P26-06-C' }).first().locator('button:has-text("Valider…")').click(); await page.waitForTimeout(500);
await ov().locator('.sheet-f button:has-text("✓ Valider"):not(:has-text("groupe"))').click(); await page.waitForTimeout(600);
d = await db(); const opS = d.ops.find((o) => o.schema && o.schema.lotId === lotC.id); const pS1 = d.previsions.find((p) => p.id === enz.id);
ok('étape validée : opération enregistrée avec la marque du plan, étape réalisée', !!opS && opS.sousType === 'enzymage' && pS1.statut === 'realisee', [opS && opS.schema]);
// 3. fiche du lot : étapes n / m, impression sans jour, retrait
await page.click('#tab-cuverie'); await page.waitForTimeout(400); await sous('Cartes');
await page.locator('.tankcard', { hasText: 'Bac D1' }).first().click(); await page.waitForTimeout(500);
await ov().locator('[data-rubrique=lots] table .linkish').first().click(); await page.waitForTimeout(600);
await ov().locator('[data-plan-repere] > summary').click(); await page.waitForTimeout(300); const bloc = ov().locator('[data-schema-bloc]'); t = await txt(bloc);
ok('fiche du lot : plan appliqué (🗂, nom, 1 étape validée, colonne « Étape », pas de J+)', /Vinification en blanc/.test(t) && /1 \/ \d+ étape\(s\) validée\(s\)/.test(t) && /Étape/i.test(t) && !/J\+/.test(t), t.slice(0, 400));
await bloc.locator('button', { hasText: '🖨 Imprimer…' }).click(); await page.waitForTimeout(500);
t = await txt(ov()); ok('impression du plan du lot : étapes numérotées, sans jour', /Étape n° 1/i.test(t) && !/J\+/.test(t), t.slice(0, 300));
await page.keyboard.press('Escape'); await page.waitForTimeout(300);
await bloc.locator('button', { hasText: 'Retirer les étapes à réaliser' }).click(); await page.waitForTimeout(300);
await page.locator('.overlay').last().locator('button', { hasText: /^Retirer$/ }).click(); await page.waitForTimeout(500);
d = await db(); ok('étapes à réaliser retirées : l’étape validée reste', d.previsions.filter((p) => p.schema && p.schema.lotId === lotC.id).length === 1);
await fermer();
ok('aucune erreur dans la page', errors.length === 0, errors);
await browser.close();
console.log(ko ? `\n${ko} ÉCHEC(S)` : '\nTOUS LES TESTS D’INTERFACE PASSENT (t63)'); process.exitCode = ko ? 1 : 0;
