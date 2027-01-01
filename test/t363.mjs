// 0.227.0-beta.1 (audit d'ergonomie) : intrants, hygiène, équipements, traçabilité et registres — pages et fiches mesurées à quatre largeurs,
// outils repliés au téléphone, action principale d'abord, champs nommés, pastille en service toujours à l'écran, DRM lisible au téléphone.
import { open, tracabilite, registre, declaration } from './ui.mjs';
import { mesurer } from './mesures-ecran.mjs';
let bad = 0; const ok = (n, c, d) => { console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ` — ${String(d === undefined ? '' : d).slice(0, 500)}`)); if (!c) { bad += 1; process.exitCode = 1; } };
const w = (p, ms = 450) => p.waitForTimeout(ms); const dlg = (p) => p.locator('[role=dialog]').last();
const sous = (m, i) => async (p) => { await p.click(`#tab-${m}`); await w(p, 350); await p.locator('main .subtab').nth(i).click(); await w(p); };
const clic = (s, n = 0) => async (p) => { await p.locator(s).nth(n).click(); await w(p, 600); };
const chercher = (q) => async (p) => { await p.fill('[data-chercher-champ]', q); await w(p, 900); await p.locator('[data-trace-etapes] .card button').first().click(); await w(p, 800); };
const fermer = async (p) => { for (let i = 0; i < 5 && await p.locator('[role=dialog],[role=alertdialog]').count(); i += 1) { await p.keyboard.press('Escape'); await w(p, 200); } };
const VUES = [
  ['intrants : stocks', sous('intrants', 0)], ['nouvel arrivage', sous('intrants', 0), clic('main .btn-primary')], ['intrants : produits et règles', sous('intrants', 1)], ['intrants : fiches', sous('intrants', 2)], ['intrants : fournisseurs', sous('intrants', 5)], ['textes de référence', sous('intrants', 4), clic('main [role=tablist] button:not(.subtab)', 4)],
  ['journal d’hygiène', sous('hygiene', 0)], ['entrée d’hygiène', sous('hygiene', 0), clic('main .btn-primary')], ['à faire', sous('hygiene', 1)], ['plan de nettoyage', sous('hygiene', 2)], ['produits d’hygiène', sous('hygiene', 3)], ['nouveau produit d’hygiène', sous('hygiene', 3), clic('main .btn-primary')],
  ['parc', sous('equipements', 0)], ['fiche d’un matériel', sous('equipements', 0), clic('[data-equip]')], ['maintenance', sous('equipements', 2)], ['listes des équipements', sous('equipements', 5)],
  ['chercher', (p) => tracabilite(p, '')], ['chaîne d’un lot', (p) => tracabilite(p, ''), chercher('P26-04')], ['conformité', (p) => tracabilite(p, 'conformite')], ['mode audit', (p) => tracabilite(p, 'audit'), clic('[data-audit-ouvrir]')],
  ['registres', (p) => registre(p, '')], ['comptes par produit', (p) => registre(p, 'comptes_produits')], ['DRM', (p) => declaration(p, 'drm')], ['titres de mouvement', (p) => declaration(p, 'titres')], ['déclaration de récolte', (p) => declaration(p, 'recolte')],
];
const { browser, page, errors } = await open({ viewport: { width: 393, height: 850 }, mobile: true, jeu: 'complet' }); page.setDefaultTimeout(8000);

// 1. mesures à quatre largeurs : rien ne déborde, ne se recouvre, ne s'écrase ni ne se coupe
for (const larg of (process.env.T363_LARG || '360,483,820,1280').split(',').map(Number).filter(Boolean)) {
  await fermer(page); await page.setViewportSize({ width: larg, height: larg < 700 ? 800 : 900 }); await w(page, 300); const D = [];
  for (const [nom, ...pas] of VUES) { await fermer(page); for (const f of pas) await f(page); const M = (await page.evaluate(mesurer, {})).filter((x) => ['deborde', 'chevauche', 'ecrase', 'coupe'].includes(x.type)); M.forEach((x) => D.push(`${nom} : ${x.type} ${x.quoi} ${x.px} px`)); }
  ok(`1. ${larg} px : ${VUES.length} pages et fiches sans débordement, recouvrement, champ écrasé ni texte coupé`, !D.length, D.join(' | '));
}

// 2. téléphone : l'action principale d'abord, les filtres et outils repliés, la liste au premier écran ou presque
await fermer(page); await page.setViewportSize({ width: 393, height: 850 }); await w(page, 300);
const haut = (s) => page.locator(s).first().evaluate((e) => Math.round(e.getBoundingClientRect().top + window.scrollY));
await sous('intrants', 0)(page);
ok('2. stocks : « ＋ Nouvel arrivage » avant la recherche, outils repliés', await haut('main .barre-outils-tel .btn-primary') < await haut('main .barre-outils-tel .inp') && !(await page.locator('[data-outils-tel]').first().evaluate((e) => e.open)));
await page.locator('[data-outils-tel] > summary').first().click(); await w(page, 250); ok('2. « Filtres et outils » ouvert d’un geste : « Régulariser » y est', /Régulariser/.test(await page.locator('[data-outils-tel]').first().innerText()));
await sous('equipements', 2)(page); ok('2. maintenance : panne et intervention visibles, réglages du plan repliés', await page.locator('main .btn-primary', { hasText: 'Signaler une panne' }).isVisible() && !(await page.locator('main details.repli-tel').first().evaluate((e) => e.open)));

// 3. entrée d'hygiène : chaque nombre a son nom et son unité au-dessus du champ
await sous('hygiene', 0)(page); await clic('main .btn-primary')(page); const f = dlg(page);
const sel = f.locator('select[aria-label="Produit 1"]'); await sel.selectOption(await sel.locator('option', { hasText: 'Acide peracétique' }).first().getAttribute('value')); await w(page, 500);
const tf = await f.locator('.champs-ligne').first().innerText(); ok('3. entrée d’hygiène : Concentration, Quantité, Volume de solution écrits au-dessus', /Concentration/.test(tf) && /Quantité/.test(tf) && /Volume de solution/.test(tf), tf); await fermer(page);

// 4. traçabilité : la pastille en service reste à l'écran, même écran tourné ou rétréci ; réponses d'audit en boutons
const dansEcran = (s) => page.locator(`${s} .trf.on`).first().evaluate((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= document.documentElement.clientWidth + 1; });
for (const v of ['conformite', 'audit', 'documents']) { await tracabilite(page, v); ok(`4. Contrôles › ${v} : sa pastille est à l’écran`, await dansEcran('[data-controles-vues]')); }
await page.setViewportSize({ width: 850, height: 393 }); await w(page, 300); await page.setViewportSize({ width: 360, height: 800 }); await w(page, 400); ok('4. écran tourné puis rétréci : toujours à l’écran', await dansEcran('[data-controles-vues]'));
await page.setViewportSize({ width: 393, height: 850 }); await tracabilite(page, 'audit'); await clic('[data-audit-ouvrir]')(page);
const E = await dlg(page).locator('.audit-etats').first().locator('button').evaluateAll((L) => L.map((b) => { const s = getComputedStyle(b); return [b.getBoundingClientRect().height, parseFloat(s.borderTopWidth), s.borderTopColor]; }));
ok('4. mode audit : quatre réponses encadrées, 40 px au moins', E.length === 4 && E.every((x) => x[0] >= 39 && x[1] > 0 && !/, 0\)$/.test(x[2])), JSON.stringify(E)); await fermer(page);
await tracabilite(page, ''); await chercher('BB22-01')(page); await clic('[data-chercher-vue="suivi"]')(page);
const ch = await page.locator('[data-chercher-suivi] [data-trace-tbl] tbody tr').first().locator('td').evaluateAll((L) => L.map((td) => { const r = td.getBoundingClientRect(); const g = document.createRange(); g.selectNodeContents(td); return Math.round(g.getBoundingClientRect().right - r.right); })); ok('4. destinataires livrés : aucun texte ne passe sur son voisin', ch.every((x) => x <= 1), JSON.stringify(ch));

// 5. DRM au téléphone : explication repliable, remarque commune écrite une fois, bouteilles finies en cartes ; volumes toujours à deux décimales
await declaration(page, 'drm'); const al = await page.locator('[data-drm-alertes]').innerText(); ok('5. DRM : « produit d’exemple à vérifier » une seule fois, avec ses produits', (al.match(/produit d’exemple à vérifier/g) || []).length === 1 && /Saumur-Champigny/.test(al), al);
ok('5. DRM : le titre de la déclaration est en tête', (await page.locator('[data-reg-titre-page]').innerText()) === 'DRM');
const ss = await page.locator('.drm-saisies').evaluate((e) => e.scrollWidth - e.clientWidth); ok('5. DRM : la saisie des bouteilles finies tient dans l’écran', ss <= 1, ss);
await registre(page, 'entrees_sorties'); const hl = await page.evaluate(() => regCellule(22, 'Volume (hL)') + '|' + regCellule(3.5, 'Volume (hL)') + '|' + regCellule(22, 'Raisin (kg)')); ok('5. registres : volumes toujours à deux décimales', hl === '22,00|3,50|22', hl);

// 6. base vide, téléphone : la page des produits dit quoi faire
await page.evaluate(() => { const d = emptyDb(); d.settings.personnalisation = { mode: 'basique', reponses: {}, le: new Date().toISOString() }; localStorage.setItem('oenotrack-db-v2', JSON.stringify(d)); }); await page.reload(); await w(page, 3000);
await sous('intrants', 1)(page); ok('6. base vide : « Aucun produit » et son bouton au téléphone', await page.locator('[data-vide-action="produits"]').last().isVisible());
ok('aucune erreur de page', !errors.length, errors.join(' | '));
await browser.close(); console.log(bad ? `\n${bad} échec(s)` : '\nt363 : tout est bon');
