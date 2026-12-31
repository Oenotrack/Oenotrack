// 0.217.0-alpha.1 : plan de vinification, simple repère — opérations créées avant proposées une seule fois au retrait, ligne « Prévu au plan »
// du formulaire et « Reprendre », rubrique repliée des fiches du lot et de la cuve (étapes cochées, dose réelle, plan choisi à la main),
// prochaine étape dans « Ma journée » ; français au bureau, anglais au téléphone. Données fictives (jeu d'exemple).
import { open } from './ui.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 900) : ''); };
const txt = async (l) => (await l.innerText()).replace(/\s+/g, ' ');
// plan de la cave (l'exemple, repris et vérifié), doses choisies pour l'enzymage ; quatre opérations créées par le plan : deux intactes, une datée, une modifiée
const poser = (page, langue) => page.evaluate((lg) => {
  const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); plansVinifMaterialiser(d); const P = d.plansVinif[0]; delete P.exemple; P.aVerifier = false;
  const enz = d.produits.find((p) => planVinifExcluFamDe(p) === 'enzyme' && p.actif !== false) || (() => { const p = { id: 'prEnz334', nom: 'Enzyme fictive 334', famille: 'enzyme', unite: 'g', actif: true, categorie: 'oenologique' }; d.produits.push(p); return p; })();
  const un = ['g', 'kg'].includes(enz.unite) ? 'g/hL' : 'mL/hL'; planVinifColonnes(P).forEach((c) => planVinifDosesSet(d, P.id, 'l3', c.key, [{ produitId: enz.id, dose: 2, unite: un }], 'u'));
  const R = getR(d); const po = Object.values(R.portions).find((p) => R.lots[p.lotId].code === 'M26-01-T1-1');
  const cree = (id, i, x) => { const note = `Enzymage — ${enz.nom} : 2 ${un}`; const f = { portionId: po.id, date: '2026-09-14', sousType: 'enzymage', motif: 'Enzymage', lignes: [{ produitId: enz.id, arrivageId: '', qty: '4' }], operateurs: [], notes: note }; d.previsions.push({ id, type: 'intrant', statut: 'prevue', date: '2026-09-14', f, resume: 'Enzymage', notes: note, sansDate: true, ordre: i, plan: { id: P.id, colonne: 'noirs|conv|tailles', ligneId: 'l3' }, schema: { id: P.id, nom: P.nom, lotId: po.lotId, etapeId: 'l3', rang: i, nb: 4, le: '2026-09-14', plan: true }, ...x }); };
  d.previsions = d.previsions || []; cree('pv334a', 1); cree('pv334b', 2); cree('pv334c', 3, { sansDate: false, date: '2026-12-01' }); cree('pv334d', 4, { notes: '' });
  localStorage.setItem('oenotrack-db-v2', JSON.stringify(d)); if (lg) localStorage.setItem('oenotrack-langue', lg); return { lot: po.lotId, cuve: contName(d, po.contenantId), contId: po.contenantId, enz: enz.nom, un, vol: po.vol };
}, langue || '');
const lire = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2')));
{
  const { browser, page, errors } = await open({ viewport: { width: 1440, height: 1000 }, date: '2026-11-26T10:00:00' }); const ov = () => page.locator('.overlay').last();
  const fermer = async () => { for (let i = 0; i < 6 && await page.locator('.overlay').count(); i++) { if (await page.locator('[data-cfm-ok]').count()) await page.locator('[data-cfm-ok]').click(); else await page.keyboard.press('Escape'); await page.waitForTimeout(200); } };
  const X = await poser(page); await page.reload(); await page.waitForTimeout(1500);
  // ---- 1. opérations créées avant : une seule question, seules les intactes
  let t = await txt(page.locator('[data-plan-anciennes]'));
  ok('bandeau : 2 opérations venues du plan, 2 autres (datée, modifiée) annoncées comme gardées', (await page.locator('[data-plan-anciennes]').getAttribute('data-plan-anciennes')) === '2' && /2 opération\(s\) à réaliser viennent du plan/.test(t) && /2 autre\(s\), modifiée\(s\) ou datée\(s\), restent/.test(t), t);
  await page.screenshot({ path: SC + '/shots/t334-bandeau.png' });
  await page.locator('[data-plan-anciennes-retirer]').click(); await page.waitForTimeout(300); ok('… confirmation avant de retirer', /2 opération\(s\)/.test(await txt(ov()))); await page.locator('[data-cfm-ok]').click(); await page.waitForTimeout(500);
  let d = await lire(page); const reste = (x) => x.previsions.filter((p) => /^pv334/.test(p.id)).map((p) => p.id).join();
  ok('« Tout retirer » : les deux intactes partent, les deux autres restent, décision gardée pour l’équipe', reste(d) === 'pv334c,pv334d' && d.settings.planRepere.anciennes.choix === 'retirees' && d.settings.planRepere.anciennes.n === 2, [reste(d), d.settings.planRepere]);
  await page.getByRole('button', { name: 'Annuler', exact: true }).first().click(); await page.waitForTimeout(500); d = await lire(page);
  ok('… « Annuler » les rend, la question revient', reste(d) === 'pv334a,pv334b,pv334c,pv334d' && (await page.locator('[data-plan-anciennes]').count()) === 1, reste(d));
  await page.locator('[data-plan-anciennes-garder]').click(); await page.waitForTimeout(400); await page.reload(); await page.waitForTimeout(1400); d = await lire(page);
  ok('« Garder » : rien ne part et la question n’est plus posée, même après rechargement', reste(d) === 'pv334a,pv334b,pv334c,pv334d' && !(await page.locator('[data-plan-anciennes]').count()) && d.settings.planRepere.anciennes.choix === 'gardees');
  // ---- 2. « Ma journée » : une ligne par lot, « Saisir » n'y remplit rien, « Reprendre » met produit et quantité
  await page.locator('[data-ma-journee-ouvrir]').click(); await page.waitForTimeout(600); const S = page.locator('[data-journee-section=plan]'); const cle = `pl:${X.lot}`; const L = S.locator('.journee-ligne, [data-journee-ligne]').filter({ hasText: 'M26-01-T1-1' }).first();
  ok('« Ma journée » : rubrique « Prochaine étape du plan de vinification », une seule ligne par lot', (await S.count()) === 1 && (await S.locator('[data-journee-action]').evaluateAll((E) => { const k = E.map((e) => e.getAttribute('data-journee-action')); return k.length > 1 && new Set(k).size === k.length && k.every((x) => x.startsWith('pl:')); })));
  t = await txt(S); ok('… lot, étape, dose, rang et cuve', /M26-01-T1-1 · Sulfitage/.test(t) && /étape 1 sur 11/.test(t) && t.includes(X.cuve), t.slice(0, 500));
  const nPrev = d.previsions.length; const nOps = d.ops.length;
  // sulfitage : dose en SO₂, puis étape suivante (enzymage)
  await S.locator(`[data-journee-vu="${cle}"]`).click(); await page.waitForTimeout(400); d = await lire(page); const m = d.journeeEcartes.find((x) => x.id === cle);
  ok('« Vu » : ligne cachée jusqu’au changement d’étape', !(await S.locator(`[data-journee-action="${cle}"]`).count()) && m && m.vu === true && !m.jusqua && /\|l2$/.test(m.sig), m); await fermer();
  // ---- 3. formulaire : rien rempli d'office
  await page.evaluate(() => 0); await page.click('#tab-cuverie'); await page.waitForTimeout(400); await page.locator('main [role=tab]', { hasText: 'Cartes' }).first().click(); await page.waitForTimeout(400);
  await page.locator('.tankcard', { hasText: X.cuve }).first().click(); await page.waitForTimeout(600);
  const C = ov().locator(`[data-plan-repere="${X.lot}"]`); ok('fiche de la cuve : rubrique « Plan de vinification » repliée, 0 étape faite, prochaine étape dite', (await C.count()) === 1 && (await C.getAttribute('open')) === null && (await C.locator('[data-plan-repere-compte]').getAttribute('data-plan-repere-compte')) === '0/11' && /prochaine : Sulfitage/.test(await txt(C.locator('summary'))), await txt(C).catch(() => ''));
  await C.locator('summary').click(); await page.waitForTimeout(300); t = await txt(C);
  ok('… étapes de la colonne dans l’ordre, repères sans opération, quantité pour la cuve, aucune création annoncée', (await C.locator('[data-plan-etape]').evaluateAll((E) => E.map((e) => e.getAttribute('data-plan-etape')).slice(0, 4).join())) === 'l1,l2,l3,l7' && (await C.locator('[data-plan-etape=l1]').getAttribute('data-plan-etape-etat')) === 'repere' && (await C.locator('[data-plan-etape=l2]').getAttribute('data-plan-etape-etat')) === 'prochaine' && /Le plan ne crée aucune opération/.test(t), t.slice(0, 700));
  await page.screenshot({ path: SC + '/shots/t334-cuve.png' });
  await C.locator('[data-plan-saisir=l3]').click(); await page.waitForTimeout(700); const F = ov(); const P = F.locator('[data-plan-prevu]');
  ok('« Saisir » : formulaire de l’enzymage sur la cuve, « Prévu au plan » avec produit, dose et quantité, aucun intrant rempli', (await P.getAttribute('data-plan-prevu')) === 'a-reprendre' && (await txt(P)).includes(X.enz) && /2 (g|mL)\/hL/.test(await txt(P)) && !(await F.locator('input[inputmode=decimal]').evaluateAll((E) => E.some((e) => e.value))), await txt(P));
  await page.screenshot({ path: SC + '/shots/t334-prevu.png' });
  await P.locator('[data-plan-reprendre]').click(); await page.waitForTimeout(500); const q = await F.locator('input[inputmode=decimal]').evaluateAll((E) => E.map((e) => e.value).filter(Boolean));
  ok('« Reprendre » : produit et quantité calculée pour la cuve, la ligne dit « repris »', (await F.locator('[data-plan-prevu=repris]').count()) === 1 && !(await F.locator('[data-plan-reprendre]').count()) && q.length >= 1, q);
  await F.locator('.sheet-f button:has-text("✓ Valider")').last().click(); await page.waitForTimeout(900); d = await lire(page); const op = d.ops[d.ops.length - 1];
  if (d.ops.length === nOps) console.log((await txt(ov())).slice(0, 600));
  ok('enregistré : une opération, aucune opération à réaliser de plus', d.ops.length === nOps + 1 && op.sousType === 'enzymage' && op.lignes[0].qty > 0 && d.previsions.length === nPrev, [d.ops.length - nOps, op && op.lignes]);
  for (let i = 0; i < 4 && !(await ov().locator('[data-plan-repere]').count()); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(300); }
  t = await txt(C.locator('[data-plan-etape=l3]')); ok('la fiche coche l’étape toute seule : date, produit, dose réelle ; le sulfitage d’avant est « non relevée »', (await C.locator('[data-plan-etape=l3]').getAttribute('data-plan-etape-etat')) === 'fait' && /26\/11\/2026/.test(t) && t.includes(X.enz) && (await C.locator('[data-plan-etape=l2]').getAttribute('data-plan-etape-etat')) === 'sautee', t);
  // ---- 4. fiche du lot : plan et colonne choisis à la main, puis automatique
  await ov().locator('[data-rubrique=lots] table .linkish').first().click(); await page.waitForTimeout(700); const B = ov().locator(`[data-plan-repere="${X.lot}"]`); await B.locator('summary').click(); await page.waitForTimeout(300);
  ok('fiche du lot : même rubrique, 1 étape faite', (await B.locator('[data-plan-repere-compte]').getAttribute('data-plan-repere-compte')) === '1/11' && /Tailles/.test(await txt(B.locator('[data-plan-repere-colonne]'))));
  await B.locator('[data-plan-changer]').click(); await page.waitForTimeout(300); await B.locator('[data-plan-choix=f]').selectOption({ label: 'Cuvée' }); await B.locator('[data-plan-choix-ok]').click(); await page.waitForTimeout(500); d = await lire(page); let l = d.lots.find((y) => y.id === X.lot);
  ok('colonne choisie à la main : gardée sur le lot, dite dans la rubrique', l.planVinif && l.planVinif.f === 'cuvee' && /Cuvée/.test(await txt(B.locator('[data-plan-repere-colonne]'))) && /choix à la main/.test(await txt(B)), l.planVinif);
  await page.screenshot({ path: SC + '/shots/t334-lot.png' });
  await B.locator('[data-plan-changer]').click(); await page.waitForTimeout(200); await B.locator('[data-plan-choix-auto]').click(); await page.waitForTimeout(500); d = await lire(page); l = d.lots.find((y) => y.id === X.lot);
  ok('« Automatique » : choix retiré, colonne du lot retrouvée', !l.planVinif && /Tailles/.test(await txt(B.locator('[data-plan-repere-colonne]'))));
  await fermer(); await page.locator('[data-ma-journee-ouvrir]').click(); await page.waitForTimeout(600);
  ok('« Ma journée » : la ligne vue revient avec l’étape suivante', /M26-01-T1-1 · Levurage/.test(await txt(page.locator('[data-journee-section=plan]'))), (await txt(page.locator('[data-journee-section=plan]'))).slice(0, 400)); await fermer();
  // ---- 5. page du plan : plus aucune proposition
  await page.click('#tab-plan'); await page.waitForTimeout(500); t = await txt(page.locator('main')); ok('page du plan : plus de réglage de proposition, « Fiche d’un lot »', !(await page.locator('[data-planv-proposer]').count()) && /Fiche d’un lot/.test(t) && !/Appliquer à un lot/.test(t));
  ok('aucune erreur dans la page', !errors.length, errors); await browser.close();
}
{ // ---- téléphone, anglais
  const { browser, page, errors } = await open({ viewport: { width: 390, height: 844 }, mobile: true, date: '2026-11-26T10:00:00' }); const ov = () => page.locator('.overlay').last();
  const X = await poser(page, 'en'); await page.reload(); await page.waitForTimeout(1600); const large = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  let t = await txt(page.locator('[data-plan-anciennes]')); ok('anglais : bandeau traduit, pas plus large que l’écran', /2 operation\(s\) to carry out come from the winemaking plan/.test(t) && /Remove everything/.test(t) && /Keep/.test(t) && await large(), t);
  await page.locator('[data-barre-basse-item=afaire]').click(); await page.waitForTimeout(700); const S = page.locator('[data-journee-section=plan]'); await S.scrollIntoViewIfNeeded(); t = await txt(S);
  ok('… « My day » : « Next step of the winemaking plan », « step 1 of 11 », « Record »', /Next step of the winemaking plan/.test(t) && /step 1 of 11/.test(t) && /Record/.test(t), t.slice(0, 400)); await page.screenshot({ path: SC + '/shots/t334-tel-journee.png' });
  await S.locator(`[data-journee-action="pl:${X.lot}"]`).click(); await page.waitForTimeout(800); const P = ov().locator('[data-plan-prevu]'); t = await txt(P);
  ok('… formulaire : « Planned: », dose et quantité, dans la largeur', /Planned:/.test(t) && !/pour|passage \d/.test(t) && await P.evaluate((e) => e.scrollWidth <= e.clientWidth + 1), t); await page.screenshot({ path: SC + '/shots/t334-tel-prevu.png' });
  for (let i = 0; i < 6 && await page.locator('.overlay').count(); i++) { if (await page.locator('[data-cfm-ok]').count()) await page.locator('[data-cfm-ok]').click(); else await page.keyboard.press('Escape'); await page.waitForTimeout(250); }
  await page.locator('.tankcard', { hasText: X.cuve }).first().click(); await page.waitForTimeout(700); const C = ov().locator(`[data-plan-repere="${X.lot}"]`); await C.scrollIntoViewIfNeeded(); await C.locator('summary').click(); await page.waitForTimeout(400); t = await txt(C);
  ok('… fiche de la cuve : « 0 of 11 steps done », « The plan creates no operation », dans la largeur', /0 of 11 steps done/.test(t) && /The plan creates no operation/.test(t) && !/étapes|prochaine|à venir|non relevée/.test(t) && await C.evaluate((e) => e.scrollWidth <= e.clientWidth + 1), t.slice(0, 700)); await page.screenshot({ path: SC + '/shots/t334-tel-cuve.png' });
  ok('aucune erreur (téléphone)', !errors.length, errors); await browser.close();
}
console.log(ko ? `\n${ko} ÉCHEC(S)` : '\nt334 : TOUT PASSE'); process.exitCode = ko ? 1 : 0;
