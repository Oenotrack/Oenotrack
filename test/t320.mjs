// 0.208.0-alpha.1 : plan de vinification — cases « Non autorisé » et « Non souhaité » : proposition d'après le référentiel (enzymes et
// Demeter), confirmation d'un geste, choix dans la fiche d'une case, toute une revendication d'un coup, vue Texte, motif, retrait, rappel à
// la saisie d'une opération, étapes non proposées, impression et PDF (hachures, mot, légende), noir et blanc, sombre, téléphone, anglais.
// Données fictives (jeu d'exemple).
import { open } from './ui.mjs'; import fs from 'fs';
const { PDFDocument } = (await import(`${process.env.OENOTRACK_OUTILS || '/opt/npm-tools/node_modules'}/pdf-lib/cjs/index.js`)).default;
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests') + ''; fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 700) : ''); };
const init = () => { window.claude = { use: async () => null }; window.print = () => {}; };
const { browser, page, errors } = await open({ init, viewport: { width: 1440, height: 1000 }, date: '2026-11-26T10:00:00' });
const txt = async (l) => (await l.innerText()).replace(/\s+/g, ' '); const db = () => page.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2')));
const ov = () => page.locator('.overlay').last(); const cas = (l, k) => page.locator(`[data-planv-case="${l}|${k}"]`);
const allerPlan = async () => { await page.click('#tab-vinification').catch(() => {}); await page.waitForTimeout(200); await page.click('#tab-plan'); await page.waitForTimeout(500); };
const ligne = async (id) => (await db()).plansVinif[0].lignes.find((l) => l.id === id);
await allerPlan();

// ---- 1. proposition : l'enzymage des colonnes Demeter est vide, le référentiel refuse les enzymes ; levurage et FML : sous condition
ok('Enzymage, colonnes Demeter vides : « Non autorisé ? » proposé, rien n’est posé', (await page.locator('[data-planv-ligne=l3] [data-planv-propose]').count()) === 4 && !(await page.locator('[data-planv-tableau] [data-planv-exclu]').count()) && (await page.locator('[data-planv-propositions-ouvrir]').getAttribute('data-planv-propositions-ouvrir')) === '4');
ok('… levurage et FML, admis sous condition par Demeter : pas de proposition', !(await page.locator('[data-planv-ligne=l7] [data-planv-propose], [data-planv-ligne=l10] [data-planv-propose]').count()));
await page.locator('[data-planv-propositions-ouvrir]').click(); await page.waitForTimeout(300); let t = await txt(ov());
ok('liste des propositions : étape, revendication, règle et sa source', (await ov().locator('[data-planv-proposition]').count()) === 1 && /Enzymage/.test(t) && /4 case\(s\)/.test(t) && /Enzymes interdites quel que soit leur usage/.test(t) && /Cahier des charges Demeter France/.test(t) && /7\.12\.2\.6/.test(t), t);
await ov().locator('[data-planv-proposition-ok]').click(); await page.waitForTimeout(500);
let l = await ligne('l3'); ok('« Confirmer » : quatre cases d’un geste, texte de la case écrit et motif gardé', ['blanc|dem|cuvee', 'blanc|dem|tailles', 'noirs|dem|cuvee', 'noirs|dem|tailles'].every((k) => l.valeurs[k] === 'Non autorisé' && l.exclus[k].type === 'non_autorise' && /Demeter, § 7\.12\.2\.6/.test(l.exclus[k].motif)) && l.valeurs['blanc|conv|cuvee'] === '1 g/hL', l);
ok('… plus rien à proposer', /Plus aucune proposition/.test(await txt(ov()))); await page.keyboard.press('Escape'); await page.waitForTimeout(300);
ok('vue graphique : cases voisines réunies, hachures, signe, mot et motif', (await page.locator('[data-planv-ligne=l3] [data-planv-exclu=non_autorise]').count()) === 2 && (await cas('l3', 'blanc|dem|cuvee').getAttribute('data-planv-span')) === '2' && /∅ Non autorisé/.test(await txt(cas('l3', 'blanc|dem|cuvee'))) && /Demeter/.test(await txt(cas('l3', 'blanc|dem|cuvee'))) && /repeating-linear-gradient/.test(await cas('l3', 'blanc|dem|cuvee').evaluate((e) => getComputedStyle(e).backgroundImage)));
ok('… nom lu par les lecteurs d’écran', /Non autorisé \(Demeter/.test(await cas('l3', 'blanc|dem|cuvee').getAttribute('aria-label')));

// ---- 2. fiche d'une case vide : condition dite, « Non souhaité » pour toutes les colonnes Demeter
await cas('l7', 'blanc|dem|cuvee').click(); await page.waitForTimeout(300); t = await txt(ov());
ok('fiche d’une case : trois choix en tête, condition du label dite sans proposition', (await ov().locator('[data-planv-choix]').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim()).join('|') === 'Produits et doses|∅ Non autorisé|◌ Non souhaité' && (await ov().locator('[data-planv-avis=condition]').count()) === 1 && /Levures indigènes/.test(t) && !(await ov().locator('[data-planv-avis-confirmer]').count()), t.slice(0, 500));
await ov().locator('[data-planv-choix=non_souhaite]').click(); await page.waitForTimeout(200);
await ov().locator('[data-planv-exclu-motif-champ]').fill('levures indigènes'); await ov().locator('[data-planv-portee="rev:dem"]').click(); await page.waitForTimeout(150);
await page.screenshot({ path: SC + '/shots/t320-case.png' });
await ov().locator('[data-planv-doses-ok]').click(); await page.waitForTimeout(500); l = await ligne('l7');
ok('« Non souhaité » avec son motif, posé sur toutes les colonnes Demeter de la ligne', Object.keys(l.exclus).length === 4 && Object.values(l.exclus).every((x) => x.type === 'non_souhaite' && x.motif === 'levures indigènes') && l.valeurs['noirs|dem|tailles'] === 'Non souhaité' && l.valeurs['noirs|bio|tailles'] === '20 g/hL', l);
ok('légende du tableau : les deux mentions', /Non autorisé Règle, cahier des charges ou label/.test(await txt(page.locator('[data-planv-exclus-legende]'))) && /Non souhaité Choix de la maison/.test(await txt(page.locator('[data-planv-exclus-legende]'))));
await cas('l2', 'blanc|conv|cuvee').click(); await page.waitForTimeout(300); await ov().locator('[data-planv-choix=doses]').focus(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150);
await ov().locator('[data-planv-portee=ligne]').click(); await page.waitForTimeout(150);
ok('choix au clavier ; toute la ligne : cases déjà remplies annoncées avant de les remplacer', (await ov().locator('[data-planv-choix=non_autorise]').getAttribute('aria-checked')) === 'true' && (await ov().locator('[data-planv-exclu-remplace]').getAttribute('data-planv-exclu-remplace')) === '12');
await page.keyboard.press('Escape'); await page.waitForTimeout(300); if (await page.locator('[data-cfm-ok]').count()) { await page.locator('[data-cfm-ok]').click(); await page.waitForTimeout(300); }
ok('… annulé : rien changé', !(await ligne('l2')).exclus);
await page.screenshot({ path: SC + '/shots/t320-graphique.png', fullPage: true });

// ---- 3. vue Texte : mots reconnus, « X » non ; retour à une dose
await page.locator('[data-planv-vue=texte]').click(); await page.waitForTimeout(300);
const inp = (k) => cas('l10', k).locator('.planv-inp'); await inp('blanc|dem|cuvee').fill('non autorisé : essai fictif'); await inp('blanc|dem|cuvee').press('Enter'); await page.waitForTimeout(400);
await inp('blanc|dem|tailles').fill('Interdit'); await inp('blanc|dem|tailles').press('Enter'); await page.waitForTimeout(400); await inp('noirs|dem|cuvee').fill('X'); await inp('noirs|dem|cuvee').press('Enter'); await page.waitForTimeout(400); l = await ligne('l10');
ok('vue Texte : « non autorisé : motif » et « interdit » reconnus, « X » reste un texte', l.valeurs['blanc|dem|cuvee'] === 'Non autorisé' && l.exclus['blanc|dem|cuvee'].motif === 'essai fictif' && l.valeurs['blanc|dem|tailles'] === 'Non autorisé' && l.valeurs['noirs|dem|cuvee'] === 'X' && !l.exclus['noirs|dem|cuvee'] && (await inp('blanc|dem|tailles').inputValue()) === 'Non autorisé' && (await cas('l10', 'blanc|dem|cuvee').getAttribute('data-planv-exclu')) === 'non_autorise', l);
ok('… mot entier lisible dans la case', await inp('blanc|dem|tailles').evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1)); await page.locator('.report').first().screenshot({ path: SC + '/shots/t320-texte.png' });
await inp('blanc|dem|tailles').fill('interdit'); await inp('blanc|dem|tailles').press('Enter'); await page.waitForTimeout(300); ok('… retapé autrement : la case montre toujours « Non autorisé »', (await inp('blanc|dem|tailles').inputValue()) === 'Non autorisé');
await inp('blanc|dem|tailles').fill('1 g/hL'); await inp('blanc|dem|tailles').press('Enter'); await page.waitForTimeout(400); l = await ligne('l10');
ok('… une dose tapée à la place retire la mention', l.valeurs['blanc|dem|tailles'] === '1 g/hL' && !l.exclus['blanc|dem|tailles'] && !(await cas('l10', 'blanc|dem|tailles').getAttribute('data-planv-exclu')));
await page.locator('[data-planv-vue=graphique]').click(); await page.waitForTimeout(300);
await cas('l10', 'blanc|dem|cuvee').click(); await page.waitForTimeout(300); await ov().locator('[data-planv-exclu-retirer]').click(); await page.waitForTimeout(400); l = await ligne('l10');
ok('« Retirer la mention » : la case redevient vide', l.valeurs['blanc|dem|cuvee'] === undefined && !l.exclus, l);

// ---- 4. impression : trois formes, PDF
await page.locator('[data-planv-imprimer]').click(); await page.waitForTimeout(800); const forme = async (nom) => { await ov().locator('button', { hasText: nom }).first().click(); await page.waitForTimeout(500); const r = ov().locator('[data-planv-rapport]').first(); return { n: await r.locator('[data-planv-exclu]').count(), t: await txt(r), prop: await r.locator('[data-planv-propose]').count(), leg: await r.locator('[data-planv-exclus-legende]').count() }; };
const g1 = await forme('Graphique'); const g2 = await forme('Tableau'); const g3 = await forme('Fiche par qualité');
ok('impression : hachures, mot, motif et légende dans les trois formes, aucune proposition imprimée', [g1, g2, g3].every((x) => x.n >= 4 && /Non autorisé/.test(x.t) && /Non souhaité/.test(x.t) && /levures indigènes/.test(x.t) && x.leg === 1 && !x.prop), [g1.n, g2.n, g3.n, g1.leg, g2.leg, g3.leg]);
await forme('Graphique'); await page.screenshot({ path: SC + '/shots/t320-impression.png' });
const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), ov().locator('[data-sortie-pdf]').click()]); await dl.saveAs(`${SC}/t320.pdf`); const doc = await PDFDocument.load(fs.readFileSync(`${SC}/t320.pdf`)); ok('PDF produit', doc.getPageCount() >= 1);
const pp = ov().locator('details[data-mise-en-page]'); if (!(await pp.evaluate((e) => e.open))) await pp.locator('summary').click(); await ov().locator('[data-imp-option="jeu:nb"]').click(); await page.waitForTimeout(500);
ok('noir et blanc : fond gris et hachures gardés', await ov().locator('[data-planv-rapport] td[data-planv-exclu]').first().evaluate((e) => { const c = getComputedStyle(e); return c.backgroundColor === 'rgb(236, 236, 236)' && /gradient/.test(c.backgroundImage); }));
await page.screenshot({ path: SC + '/shots/t320-nb.png' }); for (let i = 0; i < 3 && await page.locator('.overlay').count(); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(250); }

// ---- 5. saisie d'une opération : lot fictif passé en Demeter, enzymage et levurage exclus par le plan
const R = await page.evaluate(() => { const b = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const R0 = getR(b, '2026-11-26'); const po = Object.values(R0.portions).find((x) => R0.lots[x.lotId].code === 'P25-02-T'); b.lots.find((x) => x.id === po.lotId).qualif = 'dem'; b.ops.forEach((o) => { ['fractions', 'lots'].forEach((k) => (o[k] || []).forEach((f) => { if (f && f.lotId === po.lotId) f.qualif = 'dem'; })); }); localStorage.setItem('oenotrack-db-v2', JSON.stringify(b)); const c = JSON.parse(JSON.stringify(b)); return { nom: b.contenants.find((c1) => c1.id === po.contenantId).nom, q: getR(c, '2026-11-26').lots[po.lotId].qualif }; });
await page.reload(); await page.waitForTimeout(1500); await page.click('#tab-cuverie'); await page.waitForTimeout(500);
const menu = async (op) => { await page.locator('.pitem', { hasText: R.nom }).first().click({ button: 'right' }); await page.waitForTimeout(300); let mi = page.locator('.ctxmenu .mi', { hasText: op }).first(); if (!(await mi.count())) { const plus = page.locator('.ctxmenu [data-ops-autres-phases], .ctxmenu [data-ops-autres-couleurs]').first(); if (await plus.count()) await plus.click(); await page.waitForTimeout(250); mi = page.locator('.ctxmenu .mi', { hasText: op }).first(); } await mi.click(); await page.waitForTimeout(600); };
await menu('Levurage'); t = await txt(ov());
ok('levurage d’un lot de cette colonne : ligne du plan, mention et motif rappelés, sans bloquer', (await ov().locator('[data-plan-exclu=non_souhaite]').count()) === 1 && /Levurage/.test(t) && /Motif : levures indigènes/.test(t) && /L’opération peut être enregistrée/.test(t) && !(await ov().locator('[data-plan-prefill]').count()) && (await ov().locator('.sheet-f .btn-primary').isEnabled()), [R, t.slice(0, 500)]);
await page.screenshot({ path: SC + '/shots/t320-saisie.png' }); for (let i = 0; i < 4 && await page.locator('.overlay').count(); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(200); if (await page.locator('[data-cfm-ok]').count()) await page.locator('[data-cfm-ok]').click(); }
const E = await page.evaluate(() => { const b = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const p = b.plansVinif[0]; const col = planVinifColonnes(p).find((c) => c.key === 'noirs|dem|tailles'); return planVinifEtapes(b, getR(b, '2026-11-26'), p, col, 1000).map((x) => x.ligne.id); });
ok('étapes proposées à un nouveau lot de cette colonne : sans enzymage ni levurage', E.includes('l2') && !E.includes('l3') && !E.includes('l7'), E);
ok('aucune erreur', !errors.length, errors);

// ---- 6. mode sombre, téléphone, anglais
await page.evaluate(() => { document.documentElement.dataset.mode = 'dark'; }); await allerPlan();
ok('mode sombre : mention lisible sur le papier blanc du plan', await cas('l3', 'blanc|dem|cuvee').locator('.planv-ex-mot').evaluate((e) => getComputedStyle(e).color === 'rgb(35, 39, 46)'));
await page.screenshot({ path: SC + '/shots/t320-sombre.png' }); await page.evaluate(() => { document.documentElement.dataset.mode = 'light'; });
await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(400); await cas('l7', 'blanc|dem|cuvee').scrollIntoViewIfNeeded(); await cas('l7', 'blanc|dem|cuvee').click(); await page.waitForTimeout(400);
const L3 = await ov().locator('[data-planv-choix]').evaluateAll((L) => L.map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), r.right <= innerWidth]; }));
ok('téléphone : trois grands boutons l’un sous l’autre, fiche dans l’écran', L3.length === 3 && L3.every((x) => x[0] > 250 && x[1] >= 36 && x[2]) && (await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)), L3);
await page.screenshot({ path: SC + '/shots/t320-telephone.png' }); await page.keyboard.press('Escape'); await page.waitForTimeout(300); await page.setViewportSize({ width: 1440, height: 1000 });
await page.locator('footer [data-langue]').selectOption('en'); await page.waitForTimeout(400); t = await txt(page.locator('[data-planv]')); await cas('l7', 'blanc|dem|cuvee').click(); await page.waitForTimeout(400); const te = await txt(ov());
ok('anglais : « Not allowed », « Not wanted », légende et fiche ; motif non traduit', /Not allowed/.test(t) && /Not wanted/.test(t) && !/Non autorisé|Non souhaité/.test(t) && /levures indigènes/.test(t) && /Where\?/.test(te) && /All “Demeter” columns/.test(te) && !/Toutes|Motif|règle|colonnes/.test(te), [t.slice(0, 900), te]);
await page.keyboard.press('Escape'); await page.waitForTimeout(300); await page.locator('[data-planv-vue=texte]').click(); await page.waitForTimeout(300);
ok('… vue Texte : mention dans la langue de l’écran', (await cas('l7', 'blanc|dem|cuvee').locator('.planv-inp').inputValue()) === 'Not wanted'); await cas('l10', 'blanc|dem|cuvee').locator('.planv-inp').fill('Not allowed'); await cas('l10', 'blanc|dem|cuvee').locator('.planv-inp').press('Enter'); await page.waitForTimeout(400);
ok('… « Not allowed » tapé : reconnu, la base garde le français', (await ligne('l10')).valeurs['blanc|dem|cuvee'] === 'Non autorisé');
await browser.close();
console.log(ko ? `\n${ko} ÉCHEC(S)` : '\nt320 : TOUT PASSE'); process.exitCode = ko ? 1 : 0;
