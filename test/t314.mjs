// 0.206.0-alpha.1 (lot d) : ce que chacun peut faire, et rien d'autre — modules en lecture ouverts en consultation, quai (page d'ouverture, barre
// du bas, « Ma journée »), droit propre à une liste, sites dits dans la fiche, cibles tactiles de la tablette, message passager, contrastes,
// Ctrl + Entrée, taille de police, seule cuve et seule couleur posées d'office, stade dit, anglais au téléphone. Données fictives.
import { open } from './ui.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true }); const MDP = 'Essai-fictif-314!';
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 900) : ''); };
const txt = async (l) => ((await l.count()) ? (await l.first().innerText()).replace(/\s+/g, ' ').trim() : ''); const w = (p, ms = 500) => p.waitForTimeout(ms); const base = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2')));
const ov = (p) => p.locator('.overlay').last(); const pied = (p) => ov(p).locator('.sheet-f button').evaluateAll((L) => L.map((b) => b.innerText.replace(/\s+/g, ' ').trim()));
const fermer = async (p) => { for (let i = 0; i < 4 && (await p.locator('.overlay').count()); i += 1) { await p.keyboard.press('Escape'); await w(p, 250); if (await p.locator('[data-cfm-ok]').count()) { await p.locator('[data-cfm-ok]').click(); await w(p, 250); } } };
const COMPTES = [['quai', 'Quentin Fictif', 'pf_quai'], ['oper', 'Odile Fictive', 'pf_operateur'], ['bureau', 'Aline Fictive', 'pf_administratif'], ['consult', 'Marc Fictif', 'pf_consult']];
const poser = (page, o = {}) => page.evaluate(async ([MDP, COMPTES, o]) => {
  const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const h = await mdpEmpreinte(MDP, 1000); const a = securiteActiver(d, { identifiant: 'admin', nom: 'Admin fictif', mdp: h, secours: h }); if (!a.ok) return a;
  for (const [i, n, p] of COMPTES) { const s = { identifiant: i, nom: n, profilId: p, mdp: h, doitChanger: false }; if (o.sites && o.sites[i]) { s.sites = { ids: o.sites[i], ailleurs: 'lecture' }; s.siteId = o.sites[i][0]; } const r = utilisateurSave(d, s); if (!r.ok) return r; }
  localStorage.setItem('oenotrack-db-v2', JSON.stringify(d)); if (o.lg) localStorage.setItem('oenotrack-langue', o.lg); return { ok: true };
}, [MDP, COMPTES, o]);
const connecter = async (page, ident) => { await page.evaluate(() => [localStorage, sessionStorage].forEach((x) => x.removeItem('oenotrack-session'))); await page.reload(); await w(page, 1600);
  const c = page.locator('[data-connexion]'); const m = c.locator('[data-mdp-afficher]'); if (await m.count()) await m.click(); await c.locator('form input').first().fill(ident); await c.locator('input[type=password]').first().fill(MDP); await c.locator('button[type=submit]').first().click(); await w(page, 1800); };
const sous = async (page, t) => { await page.locator('main [role=tab]', { hasText: t }).first().click(); await w(page); };
const vu = (page) => page.evaluate(() => [...document.querySelectorAll('main button')].filter((b) => b.getBoundingClientRect().width > 0 && !b.disabled).map((b) => b.innerText.replace(/\s+/g, ' ').trim()));
const opChoisir = async (page, nom, id) => { await page.locator('[data-nouvelle-op-global]:visible, [data-barre-basse-item="operation"]:visible').first().click(); await w(page); await page.locator('[data-nouvelle-op-recherche]').first().fill(nom); await w(page); await page.locator(`[data-nouvelle-op-panneau] [data-op-choix="${id}"]`).first().click(); await w(page, 800); };
const combo = async (page, champ, q) => { const i = ov(page).locator(`[data-champ="${champ}"] input[role=combobox]`).first(); await i.click(); await i.fill(q); await w(page, 400); await page.keyboard.press('Enter'); await w(page, 400); };

/* ---------- 1. ordinateur : profil « Consultation », puis le bureau ---------- */
{
  const { browser, page, errors } = await open({ reel: true, jeu: 'complet', viewport: { width: 1440, height: 1000 } }); page.setDefaultTimeout(12000); const X = await poser(page); ok('comptes fictifs posés', X.ok, X);
  await connecter(page, 'consult'); const n0 = JSON.stringify(await base(page)).length;
  await page.click('#tab-hygiene'); await w(page); let L = await vu(page);
  ok('1. Hygiène en lecture : aucun « ＋ », « Voir » au lieu de « Modifier »', !L.some((x) => /^＋/.test(x)) && L.includes('Voir') && !L.includes('Modifier'), L);
  await page.locator('main button', { hasText: /^Voir$/ }).first().click(); await w(page, 700);
  const f = await page.evaluate(() => { const o = [...document.querySelectorAll('.overlay')].pop(); const C = [...o.querySelectorAll('.sheet-b input:not([type=hidden]),.sheet-b select,.sheet-b textarea')]; return { n: C.length, libres: C.filter((x) => !x.disabled).length, avis: !!o.querySelector('[data-consultation-fiche]') }; });
  ok('1. listes déroulantes de la fiche figées elles aussi', await ov(page).locator('.liste-champ').evaluateAll((L) => L.length > 0 && L.every((x) => getComputedStyle(x).pointerEvents === 'none')));
  ok('1. fiche ouverte en consultation : avis en tête, champs figés, ni « Enregistrer » ni « Annuler », seul « Fermer »', f.avis && f.n > 3 && f.libres === 0 && (await pied(page)).includes('Fermer') && !(await pied(page)).some((x) => /Enregistrer|Annuler/.test(x)), [f, await pied(page)]);
  await page.screenshot({ path: `${SC}/shots/t314-consultation.png` }); await fermer(page);
  await sous(page, 'Réglages'); L = await vu(page); ok('1. listes de l’hygiène lisibles, sans « Ajouter », « Modifier » ni « Supprimer »', (await page.locator('[data-hyg-liste]').count()) > 2 && !L.some((x) => /^(Ajouter|Modifier|Supprimer|Masquer|▲|▼)$/.test(x)), L);
  await page.click('#tab-analyses'); await w(page); ok('1. Analyses en lecture : ni dépôt de bulletin ni « ＋ Nouvelle analyse »', !(await page.locator('main [data-zone-depot]').count()) && !(await vu(page)).some((x) => /^＋/.test(x)), await vu(page));
  await page.click('#tab-ops'); await w(page); ok('1. journal des opérations : ni « ＋ Opération », ni « Modifier » ; avis « Consultation »', !(await page.locator('[data-nouvelle-op-global]').count()) && !(await vu(page)).includes('Modifier') && /ne permet|permet de consulter ce module/.test(await txt(page.locator('[data-consultation="ops"]'))), await txt(page.locator('[data-consultation]')));
  ok('1. rien n’a changé dans la base', JSON.stringify(await base(page)).length === n0);
  await connecter(page, 'bureau'); ok('1. le bureau arrive sur les Registres', /Registres/.test(await page.title()), await page.title());
  await page.click('#tab-equipements'); await w(page); const av = await txt(page.locator('[data-consultation="equipements"]')); const R1 = (await base(page)).lists.equipements.length; const nv = (await page.locator('[data-equip-nouveau]').count());
  ok('1. Équipements du bureau : l’avis et les boutons disent la même chose', /permet de consulter ce module/.test(av) && (nv ? /la liste des équipements/.test(av) : !/la liste des équipements/.test(av)), { av, nv, R1 });
  await page.click('#tab-tirage'); await w(page); await sous(page, 'Fournitures'); ok('1. fournitures des Tirages : permises avec le droit des Intrants, même quand les Tirages sont en lecture', (await vu(page)).some((x) => /＋ Article/.test(x)), await vu(page));
  await page.locator('main button', { hasText: '＋ Article' }).first().click(); await w(page, 700); ok('1. … et la fiche s’enregistre (pas d’avis de consultation)', !(await ov(page).locator('[data-consultation-fiche]').count()) && (await pied(page)).some((x) => /Enregistrer/.test(x)), await pied(page)); await fermer(page);
  ok('1. aucune erreur', !errors.length, errors.slice(0, 4)); await browser.close();
}
/* ---------- 2. téléphone : le quai ---------- */
{
  const { browser, page, errors } = await open({ reel: true, jeu: 'complet', viewport: { width: 390, height: 844 }, mobile: true }); page.setDefaultTimeout(12000); await poser(page); await connecter(page, 'quai');
  const barre = async () => (await page.locator('[data-barre-basse] button').evaluateAll((L) => L.map((b) => b.innerText.replace(/\s+/g, ' ').trim()))).join(' | ');
  ok('2. le quai arrive sur les pesées ; barre du bas : « ＋ Pesée », pas « ＋ Opération »', /Pressoir/.test(await page.title()) && /Pesée/.test(await barre()) && !/Opération/.test(await barre()), [await page.title(), await barre()]);
  await page.click('#tab-hygiene').catch(() => {}); await w(page);
  await page.locator('[data-barre-basse-item="pesee"]').click(); await w(page, 900); ok('2. « ＋ Pesée » ouvre une nouvelle pesée depuis n’importe quel écran', /Nouvelle pesée/.test(await txt(ov(page).locator('h2'))), await txt(ov(page)));
  ok('2. pas de « + » apporteur : le quai ne pourrait pas l’enregistrer', !(await ov(page).locator('button[aria-label="Ajouter un apporteur"]').count())); await fermer(page);
  await page.locator('[data-barre-basse-item="afaire"]').click(); await w(page, 800); const J = await txt(page.locator('[data-ma-journee]'));
  ok('2. « Ma journée » du quai : seulement ce qu’il peut traiter, le reste dit en une phrase', /Seules les lignes que votre profil peut traiter/.test(J) && !(await page.locator('[data-journee-action]:not([data-journee-action^="se"])').count()) /* 0.224 : le contrôle des raisins au séchage est du ressort du quai */, J.slice(0, 400)); await page.screenshot({ path: `${SC}/shots/t314-quai-journee.png` }); await fermer(page);
  ok('2. ni « Réinitialiser à vide » ni page plus large que l’écran', !(await page.locator('text=Réinitialiser à vide').count()) && (await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)));
  // message passager : jamais sur un bouton de la page (haut de l'écran), ni sur « ✕ Fermer » d'une fiche
  await page.locator('[data-barre-basse-item="pesee"]').click(); await w(page, 800);
  const T = await page.evaluate(() => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = 'Pesée inscrite au registre.'; document.body.appendChild(t); const r = t.getBoundingClientRect(); const c = [...document.querySelectorAll('.overlay')].pop().querySelector('.sheet-h button[aria-label="Fermer"]').getBoundingClientRect(); const x = { r: r.right, h: r.height, top: r.top, c: c.left }; t.remove(); return x; });
  ok('2. message passager sur une fiche : en haut, sans couvrir « ✕ Fermer », sur une ligne', T.r <= T.c + 1 && T.h < 60 && T.top < 40, T); await fermer(page);
  ok('2. aucune erreur', !errors.length, errors.slice(0, 4)); await browser.close();
}
/* ---------- 3. tablette : cibles tactiles, sites, clavier ---------- */
{
  const { browser, page, errors } = await open({ reel: true, jeu: 'complet', viewport: { width: 820, height: 1180 }, mobile: true }); page.setDefaultTimeout(12000); const S = (await base(page)).sites; await poser(page, { sites: { oper: [S[0].id] } }); await connecter(page, 'oper');
  ok('3. l’opérateur garde la Cuverie en premier', /Cuverie/.test(await page.title()), await page.title());
  const petits = () => page.evaluate(() => { const r0 = [...document.querySelectorAll('.overlay')].pop() || document.querySelector('main'); return [...r0.querySelectorAll('.btn,.inp,select,.subtab,button.linkish,summary,input[type=checkbox]')].filter((e) => !e.disabled && !e.closest('[inert]') && !e.classList.contains('liste-natif') && e.getBoundingClientRect().width > 0).map((e) => { const p = e.type === 'checkbox' && e.closest('label') ? e.closest('label') : e; return { t: (e.innerText || e.getAttribute('aria-label') || e.type || '').replace(/\s+/g, ' ').slice(0, 26), h: Math.round(p.getBoundingClientRect().height), lien: e.matches('.linkish') }; }).filter((x) => x.h && x.h < (x.lien ? 32 : 40)); });
  await page.locator('[data-barre-basse-item="afaire"]').click(); await w(page, 800); let P = await petits(); ok('3. tablette, « Ma journée » : cases et boutons d’au moins 40 px', !P.length, P.slice(0, 10)); await fermer(page);
  await page.click('#tab-analyses'); await w(page); P = await petits(); ok('3. tablette, Analyses : champs, liens et boutons d’au moins 40 px', P.length <= 1, P.slice(0, 12));
  // droits par site : dit dès le choix de la cuve
  await opChoisir(page, 'Suivi de fermentation', 'suivi'); const C = await page.evaluate((s) => { const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const R = replay(JSON.parse(JSON.stringify(d))); const de = (ok2) => { const p = Object.values(R.portions).find((x) => x.vol > 200 && ok2((d.contenants.find((c) => c.id === x.contenantId) || {}).siteId === s)); return d.contenants.find((c) => c.id === p.contenantId).nom; }; return { chez: de((x) => x), hors: de((x) => !x) }; }, S[0].id);
  await combo(page, 'portionId', C.hors); await w(page, 600); const A = await txt(ov(page).locator('[data-sheet-avis]')); const V = ov(page).locator('.sheet-f .btn-primary').last();
  ok('3. cuve d’un autre site : dit dans la fiche avant « Valider », avec ses propres sites, et rien à valider', /hors de vos sites/.test(A) && A.includes(S[0].nom) && (await V.isDisabled()), [C, A]); await page.screenshot({ path: `${SC}/shots/t314-site.png` });
  await combo(page, 'portionId', C.chez); await w(page, 600); ok('3. cuve de son site : l’avis disparaît, « Valider » revient', !/hors de vos sites/.test(await txt(ov(page).locator('[data-sheet-avis]'))) && !(await V.isDisabled()), C); await fermer(page);
  await page.evaluate(() => document.querySelector('[data-utilisateur]').click()); await w(page); ok('3. la fiche de son compte rappelle ses sites', (await txt(page.locator('[data-compte-sites]'))).includes(S[0].nom), await txt(ov(page))); await fermer(page);
  ok('3. aucune erreur', !errors.length, errors.slice(0, 4)); await browser.close();
}
/* ---------- 4. ordinateur sans identifiants : clavier, seule cuve, seule couleur, stade, taille de police, contrastes ---------- */
{
  const { browser, page, errors } = await open({ reel: true, viewport: { width: 1440, height: 1000 }, dark: true }); page.setDefaultTimeout(12000);
  const L4 = await page.evaluate(() => { const lum = (c) => { const k = document.createElement('canvas'); k.width = k.height = 1; const x = k.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 4); }; const e = document.querySelector('.camp-menu .chip') || document.querySelector('[data-camp-etat]'); const f = (v) => { const y = v.map((n) => { const s = n / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * y[0] + 0.7152 * y[1] + 0.0722 * y[2]; }; let b = e; let fond = [0, 0, 0, 0]; while (b && fond[3] < 255) { fond = lum(getComputedStyle(b).backgroundColor); b = b.parentElement; } const a = f(lum(getComputedStyle(e).color)); const z = f(fond); return (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05); });
  ok('4. pastille de la campagne lisible en mode sombre (4,5:1)', L4 >= 4.5, L4);
  // une seule cuve pleine, Vignoble à une seule couleur
  await page.evaluate(() => { const d = normalizeDb(emptyDb()); d.settings.profilViticole = { ...(d.settings.profilViticole || {}), region: 'bordeaux', regions: ['bordeaux'], types: ['rouge'], direct: true }; if (d.settings.structure) d.settings.structure.niveau = 'essentiel'; const c = contSave(d, { nom: 'Cuve fictive', type: 'cuve', siteId: d.sites[0].id, volMax: 5000 }); const c2 = contSave(d, { nom: 'Cuve vide', type: 'cuve', siteId: d.sites[0].id, volMax: 5000 });
    const o = opSave(d, { type: 'reprise', sousType: 'entree_vin', origine: 'depart', date: d.campagnes[d.campagnes.length - 1].debut, kind: 'vin', contenantId: d.contenants[0].id, volL: 3000, stade: stadeList(d)[1].id, couleur: 'rouge', lotSpec: { code: 'RF-01', designation: 'Rouge fictif', qualif: 'conv', origine: { cep: [], cru: [] }, type: 'vin_clair' } }); window.__o314 = [c, c2, o]; localStorage.setItem('oenotrack-db-v2', JSON.stringify(d)); localStorage.removeItem('oenotrack-ops-choix'); });
  const pose = await page.evaluate(() => window.__o314.map((x) => x.ok || x.msg)); await page.reload(); await w(page, 1500); await page.locator('[data-nouvelle-op-global]').click(); await w(page);
  ok('4. Vignoble de rouge seul : la pastille « Rouge » est posée d’office, « Toutes » reste un choix', (await page.locator('[data-ops-couleur="rouge"]').first().getAttribute('aria-pressed')) === 'true', pose);
  await page.locator('[data-ops-couleur="tous"]').first().click(); await w(page, 200); await page.reload(); await w(page, 1300); await page.locator('[data-nouvelle-op-global]').click(); await w(page); ok('4. … « Toutes » choisi : gardé', (await page.locator('[data-ops-couleur="tous"]').first().getAttribute('aria-pressed')) === 'true');
  await page.locator('[data-nouvelle-op-recherche]').first().fill('Sulfitage'); await w(page); await page.locator('[data-nouvelle-op-panneau] [data-op-choix="sulfitage"]').first().click(); await w(page, 800);
  await page.screenshot({ path: `${SC}/shots/t314-cuve.png` });
  ok('4. la seule cuve pleine est déjà choisie', /Cuve fictive/.test(await ov(page).locator('[data-champ="portionId"]').first().evaluate((e) => { const c = e.querySelector('select'); return c ? c.selectedOptions[0].textContent : (e.querySelector('input') || {}).value; })), await txt(ov(page)));
  ok('4. la touche qui valide est rappelée sur ordinateur', /pour valider/.test(await txt(ov(page).locator('[data-sheet-raccourci]')))); await fermer(page);
  await page.locator('[data-nouvelle-op-global]').click(); await w(page); await page.locator('[data-nouvelle-op-recherche]').first().fill('Suivi de fermentation'); await w(page); await page.locator('[data-nouvelle-op-panneau] [data-op-choix="suivi"]').first().click(); await w(page, 800);
  const d0 = (await base(page)).ops.length; await ov(page).locator('[data-champ="densite"] input').first().fill('1,010'); await page.keyboard.press('Control+Enter'); await w(page, 1200);
  ok('4. Ctrl + Entrée depuis un champ : l’opération est enregistrée, la fiche fermée', (await base(page)).ops.length === d0 + 1 && !(await page.locator('.overlay').count()), [(await base(page)).ops.length, d0, await txt(ov(page))]);
  // stade posé d'office dit dans l'aperçu quand son champ est rangé
  const st = await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); return stadePoseTexte(d, { lot: { stade: 'x' }, p: { stade: stadeList(d)[2].id, why: 'essai' } }, {}); }); ok('4. stade posé d’office mis en mots', /\(essai\)/.test(st), st);
  // taille de police : le texte suit celle du navigateur
  const tp = await page.evaluate(() => { const e = document.querySelector('main'); const a = parseFloat(getComputedStyle(document.body).fontSize); document.documentElement.style.fontSize = '24px'; const b = parseFloat(getComputedStyle(document.body).fontSize); const large = document.documentElement.scrollWidth <= innerWidth + 1; document.documentElement.style.fontSize = ''; return { a, b, large, e: !!e }; });
  ok('4. police du navigateur agrandie d’une moitié : le texte de la page aussi, sans débordement', Math.abs(tp.b / tp.a - 1.5) < 0.01 && tp.large, tp);
  ok('4. aucune erreur', !errors.length, errors.slice(0, 4)); await browser.close();
}
/* ---------- 5. anglais, téléphone ---------- */
{
  const { browser, page, errors } = await open({ reel: true, jeu: 'complet', viewport: { width: 390, height: 844 }, mobile: true }); page.setDefaultTimeout(12000); await poser(page, { lg: 'en' }); await connecter(page, 'quai');
  const b = await txt(page.locator('[data-barre-basse]')); await page.locator('[data-barre-basse-item="afaire"]').click(); await w(page, 800); const j = await txt(page.locator('[data-ma-journee]'));
  ok('5. anglais : barre du bas et « Ma journée » du quai', /Weighing/.test(b) && /Only the lines your profile can handle are shown/.test(j) && !/Seules|Pesée/.test(b + j), [b, j.slice(0, 300)]); await fermer(page);
  await connecter(page, 'consult'); await page.locator('[data-barre-basse-item="menu"]').click(); await w(page); await page.locator('[data-menu-module="hygiene"]').click(); await w(page, 800); await page.locator('main button', { hasText: /^(View|See)$/ }).first().click(); await w(page, 700);
  ok('5. anglais : fiche en consultation', /lets you read this form, not save it/.test(await txt(ov(page).locator('[data-consultation-fiche]'))) && (await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)), await txt(ov(page))); await page.screenshot({ path: `${SC}/shots/t314-anglais.png` });
  ok('5. aucune erreur', !errors.length, errors.slice(0, 4)); await browser.close();
}
console.log(ko ? `✗ ${ko} échec(s)` : '✓ t314 : tout passe'); process.exit(ko ? 1 : 0);
