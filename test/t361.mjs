// 1.0.0-beta.1 (audit d'ergonomie, chantier a) : Pressoir, Cuverie & Lots, Opérations, À réaliser, Plan de vinification, fiches d'une cuve et d'un lot —
// mesures à 360, 483, 820 et 1280 px (rien qui déborde, se recouvre, s'écrase ou se coupe) et corrections de l'audit. Données fictives (jeu
// d'exemple). T361=360|483|820|1280 : une seule largeur ; T361=de : allemand au téléphone.
import { open } from './ui.mjs'; import { mesurer } from './mesures-ecran.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 900) : ''); };
const pause = (p, n) => p.waitForTimeout(n || 400); const ov = (p) => p.locator('.overlay').last();
const fermer = async (p) => { for (let i = 0; i < 9 && await p.locator('.overlay,[role=menu]').count(); i++) { if (await p.locator('[data-cfm-ok]').count()) await p.locator('[data-cfm-ok]').first().click(); else await p.keyboard.press('Escape'); await pause(p, 250); } };
const onglet = async (p, m, re) => { await fermer(p); await p.click(`#tab-${m}`); await pause(p, 500); if (re) { await p.locator('main .subtab', { hasText: re }).first().click(); await pause(p, 500); } };
const operation = async (p, id) => { await fermer(p); await p.evaluate(() => document.querySelector('[data-nouvelle-op-global]').click()); await pause(p, 600); const f = p.locator('[data-nouvelle-op-recherche]').first(); await f.fill(id); await pause(p, 500); await p.locator('[data-nouvelle-op-trouves] .op-choix > .btn').first().click(); await pause(p, 700); };
// croix d'effacement d'une liste : posée exprès dans son champ ; aperçus à imprimer : taille du papier
const defauts = async (p) => (await p.evaluate(mesurer, {})).filter((x) => x.type !== 'illisible' && !/combo-x/.test(x.detail + x.quoi) && !/combo-x/.test(x.px + '')).map((x) => `${x.type} ${x.quoi} ${x.px}`);
const haut = (l) => l.evaluate((e) => { const r = e.getBoundingClientRect(); return { h: r.height, y: r.top, x: r.left, w: r.width }; });

const largeur = async (W) => {
  const tel = W <= 760; const { browser, page: p, errors } = await open({ jeu: 'complet', viewport: { width: W, height: W < 700 ? 850 : 1000 }, mobile: W < 1100, date: '2026-12-15T10:00:00' }); p.setDefaultTimeout(8000);
  const mesure = async (n) => { const D = await defauts(p); ok(`${W} px, ${n} : rien ne déborde, ne se recouvre ni ne se coupe`, D.length === 0, D.slice(0, 6)); };
  // ---------- cuverie
  await onglet(p, 'cuverie', /Plan de cave/); await mesure('plan de cave');
  if (W < 1100) { ok(`${W} px : outils de la Cuverie repliés, « Scanner » et « Sélection » à portée, aide sous le plan`, await p.locator('summary', { hasText: 'Filtres et outils' }).count() === 1 && await p.locator('main button', { hasText: 'Scanner' }).first().isVisible() && await p.locator('[data-cuverie-aide]').count() === 1);
    const c = p.locator('.pitem', { hasText: 'Cuve S3' }).first(); await c.scrollIntoViewIfNeeded(); await c.click(); await pause(p, 700); ok(`${W} px : toucher une cuve du plan réduit ouvre sa fiche, pas le menu`, await p.locator('.overlay [data-cont-tete], .overlay .cont-tete').count() === 1 && await p.locator('[role=menu]').count() === 0); await fermer(p);
    const d = p.locator('.pitem', { hasText: 'Cuve S3' }).first().locator('.pdots'); await d.click({ position: { x: (await haut(d)).w - 6, y: 10 } }); await pause(p, 500); ok(`${W} px : « ⋯ » ouvre toujours les opérations de la cuve`, await p.locator('[role=menu]').count() >= 1); await fermer(p); }
  await onglet(p, 'cuverie', /^Lots/); await mesure('lots');
  // ---------- fiche d'une cuve
  await onglet(p, 'cuverie', /Cartes/); await mesure('cartes'); await p.locator('.tankcard', { hasText: 'Cuve S3' }).first().click(); await pause(p, 700); await mesure('fiche d’une cuve');
  const P = ov(p).locator('.sheet-f .btn-primary'); ok(`${W} px, fiche d’une cuve : « Opérations » est l’action principale, seule de sa couleur`, await P.count() === 1 && /Opérations/.test(await P.innerText()), await P.allInnerTexts());
  const rg = ov(p).locator('[data-cont-rangement]'); ok(`${W} px, fiche d’une cuve : zone, plan et apparence ${tel ? 'repliés' : 'affichés'}`, tel ? (await rg.count() === 1 && !(await rg.evaluate((e) => e.open))) : (await rg.count() === 0 && /Masquer du plan/.test(await ov(p).innerText())));
  const ag = ov(p).locator('td.col-agir .btn'); const ha = await Promise.all([0, 1, 2].map((i) => haut(ag.nth(i)))); ok(`${W} px, fiche d’une cuve : boutons « Agir » à l’écran${W >= 1100 ? ', sur une rangée' : ''}`, ha.every((a) => a.x >= 0 && a.x + a.w <= W) && (W < 1100 || ha[0].y === ha[2].y), ha);
  // ---------- fiche d'un lot
  await onglet(p, 'cuverie', /^Lots/); await p.locator('main tbody tr', { hasText: 'GR26-S1' }).first().click(); await pause(p, 700); await mesure('fiche d’un lot');
  // ---------- pressoir
  await onglet(p, 'pressoir', /Pesées/); await mesure('registre des pesées'); const an = p.locator('.pressoir-camp > :nth-child(2)').first(); ok(`${W} px : l’année des vendanges se lit (liste d’au moins 130 px)`, (await haut(an)).w >= 130, await haut(an));
  await p.locator('main button', { hasText: 'Nouvelle pesée' }).first().click(); await pause(p, 700); await mesure('nouvelle pesée');
  ok(`${W} px, pesée : un seul bouton principal ; « Personnaliser » ${tel ? 'après les champs' : 'en tête'}`, await ov(p).locator('.sheet-f .btn-primary').count() === 1 && await (async () => { const b = ov(p).locator('.cf-barre').first(); const d = ov(p).locator('input[type=date]').first(); return (await b.count()) === 1 && ((await haut(b)).y > (await haut(d)).y) === tel; })());
  await onglet(p, 'pressoir', /Pressurages/); await mesure('carnet de pressoir'); await p.locator('main tbody button', { hasText: 'Modifier' }).first().click(); await pause(p, 700); await mesure('marc');
  ok(`${W} px, marc : un volume gardé à virgule s’affiche avec sa virgule`, (await ov(p).locator('.marc-fraction input').evaluateAll((L) => L.map((e) => e.value))).every((v) => !/^\d+\.\d+$/.test(v)));
  // ---------- opérations
  await onglet(p, 'ops', /Journal/); await mesure('journal et choix d’une opération');
  await operation(p, 'Transfert'); await mesure('transfert'); ok(`${W} px, transfert : « Autres mouvements » ${tel ? 'replié tant qu’il est vide' : 'affiché'}`, (await ov(p).locator('details[data-cf-tel] summary', { hasText: 'Autres mouvements' }).count() === 1) === tel);
  await operation(p, 'Assemblage'); await mesure('assemblage'); const v = ov(p).locator('input[aria-label="Volume (hL), cuve 1"]'); ok(`${W} px, assemblage : le champ du volume garde au moins 120 px`, (await haut(v)).w >= 120, await haut(v));
  await operation(p, 'Réception de moûts'); await mesure('réception de moûts');
  // ---------- à réaliser, plan de vinification
  await onglet(p, 'previsions', /à réaliser/i); await mesure('à réaliser'); ok(`${W} px, à réaliser : une étape sans date dit son rang et sélectionne ses étapes, pas « la journée »`, await p.locator('main button', { hasText: 'toutes ses étapes' }).count() >= 1);
  await onglet(p, 'plan', /Tableau/); await mesure('plan de vinification'); ok(`${W} px, plan de vinification : outils ${tel ? 'repliés' : 'affichés'}`, tel ? await p.locator('[data-planv-outils]').evaluate((e) => !e.open) : await p.locator('main button', { hasText: 'Dupliquer' }).isVisible());
  await p.screenshot({ path: `${SC}/shots/t361-${W}.png` }); ok(`${W} px : aucune erreur de page`, errors.length === 0, errors.slice(0, 3)); await browser.close();
};
const UN = process.env.T361 || ''; for (const W of [360, 483, 820, 1280]) if (!UN || UN === String(W)) await largeur(W);
if (!UN || UN === 'de') {
  const { browser, page: p, errors } = await open({ jeu: 'complet', viewport: { width: 393, height: 850 }, mobile: true, date: '2026-12-15T10:00:00', init: { content: "try { localStorage.setItem('oenotrack-langue', 'de'); } catch (e) {}" } }); p.setDefaultTimeout(8000);
  await onglet(p, 'cuverie', /Karten/); const t = await p.locator('main').innerText(); ok('allemand : champ de recherche et repli traduits', (await p.locator('input[placeholder="Suchen…"]').count()) >= 1 && /Filter und Werkzeuge/.test(t)); ok('allemand, cartes : rien ne déborde', (await defauts(p)).length === 0, await defauts(p));
  await p.locator('.tankcard', { hasText: 'Cuve S3' }).first().click(); await pause(p, 700); ok('allemand, fiche d’une cuve : repli traduit, dessin et valeurs côte à côte', /Bereich, Kellerplan und Darstellung/.test(await ov(p).innerText()) && (await haut(ov(p).locator('.cont-tete-infos'))).x > 90); ok('allemand, fiche d’une cuve : rien ne déborde', (await defauts(p)).length === 0, await defauts(p));
  await onglet(p, 'previsions'); ok('allemand, à réaliser : étapes traduites', /alle seine Schritte/.test(await p.locator('main').innerText())); ok('allemand : aucune erreur de page', errors.length === 0, errors.slice(0, 3)); await browser.close();
}
console.log(ko ? `\n${ko} échec(s)` : '\nTout est bon.'); process.exit(ko ? 1 : 0);
