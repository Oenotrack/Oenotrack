// 0.207.0-alpha.1 : thèmes — neuf thèmes, thème de l'équipe, d'une personne, d'un appareil ; personnalisation (couleurs corrigées pour rester
// lisibles, couleurs du logo, police, taille du texte, logo dans le bandeau) ; rapports au thème de la maison ; anciens thèmes ; téléphone ; anglais.
// Données et comptes fictifs.
import { open } from './ui.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true }); const MDP = 'Essai-fictif-317!';
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 900) : ''); };
const w = (p, ms = 400) => p.waitForTimeout(ms); const base = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2')));
const v = (p, n, sel) => p.evaluate(([n, sel]) => getComputedStyle(sel ? document.querySelector(sel) : document.documentElement).getPropertyValue(n).trim(), [n, sel || '']);
const charte = (p) => p.evaluate(() => document.documentElement.getAttribute('data-charte'));
const themes = async (p) => { await p.click('#tab-params'); await w(p); const r = p.locator('[data-params-retour]'); if (await r.count() && await r.first().isVisible()) { await r.first().click(); await w(p); } await p.locator('[data-params-item="base"]').click(); await w(p, 700); return p.locator('[data-charte-choix]'); };
const couleur = (F, k, h) => F.locator(`[data-theme-couleur="${k}"]`).evaluate((e, h) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, h); e.dispatchEvent(new Event('input', { bubbles: true })); }, h);
{
  const { browser, page, errors } = await open({ jeu: 'complet', viewport: { width: 1440, height: 1000 } }); page.setDefaultTimeout(12000);
  let T = await themes(page); const noms = await T.locator('[data-theme-carte] .charte-pick b').allInnerTexts();
  ok('1. neuf thèmes, dans l’ordre, chacun dit pour qui il est fait', noms.join('|') === 'Blanc de craie|Robe pourpre|Vieux clos|Rosée de mai|Crayère|Vif-argent|Encre de minuit|Plein soleil|Grand jour' && /quai de pesée, plein soleil, gants/.test(await T.innerText()) && !/Bordeaux|Cyber|Nuit du/.test(noms.join()), noms);
  ok('1. sans identifiants : toute l’équipe ou cet appareil', (await T.locator('[data-theme-cible]').evaluateAll((L) => L.map((x) => x.dataset.themeCible))).join() === 'equipe,appareil');
  await T.locator('[data-theme-carte="negoce"] .charte-pick').click(); await w(page, 700); let d = await base(page);
  ok('2. thème de l’équipe : appliqué, gardé avec un thème connu des versions d’avant', await charte(page) === 'negoce' && d.settings.theme.id === 'negoce' && d.settings.charte === 'inox' && d.settings.theme.repli === 'inox', d.settings.theme);
  // personnalisation de l'équipe : couleur trop pâle corrigée, police, taille, logo
  await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 60; c.height = 30; const x = c.getContext('2d'); x.fillStyle = '#7A1F3D'; x.fillRect(0, 0, 40, 30); x.fillStyle = '#1D6E5A'; x.fillRect(40, 0, 20, 30); const b = JSON.parse(localStorage.getItem('oenotrack-db-v2')); b.entreprise = { ...b.entreprise, logo: c.toDataURL() }; localStorage.setItem('oenotrack-db-v2', JSON.stringify(b)); });
  await page.reload(); await w(page, 1500); T = await themes(page); await T.locator('[data-theme-personnaliser]').click(); await w(page, 600); const F = T.locator('[data-theme-perso-form]');
  const past = await F.locator('[data-theme-logo-couleur="principale"]').evaluateAll((L) => L.map((x) => getComputedStyle(x).backgroundColor));
  ok('3. couleurs du logo proposées', past.length >= 2 && past.length <= 4, past);
  await couleur(F, 'principale', '#ffe14d'); await w(page); ok('3. couleur trop pâle : dit qu’elle est corrigée', /restent lisibles/.test(await F.locator('[data-theme-corrige]').innerText()) && (await F.locator('[data-theme-corrige]').getAttribute('data-theme-corrige')) === 'principale');
  await F.locator('[data-theme-logo-couleur="bandeau"]').first().click(); await F.locator('[data-theme-taille="tres_grande"]').click(); await F.locator('[data-theme-logo] input').check();
  await F.locator('select').evaluate((e) => { Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(e, 'atkinson'); e.dispatchEvent(new Event('change', { bubbles: true })); }); await w(page, 300);
  await F.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${SC}/shots/t317-perso.png` }); await F.locator('[data-theme-enregistrer]').click(); await w(page, 900); d = await base(page); const acc = await v(page, '--accent');
  ok('4. enregistré : couleur voulue gardée, couleur affichée assombrie, police, taille du texte', d.settings.theme.couleurs.principale === '#FFE14D' && acc !== '#FFE14D' && await page.evaluate((a) => themeContraste(a, '#FFFFFF') >= 4.5, acc) && /Atkinson/.test(await v(page, '--font-body')) && await v(page, '--txt') === '1.25', [d.settings.theme, acc]);
  const px = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize)); ok('4. texte plus gros partout (15 px → 18,75 px)', Math.abs(px - 18.75) < 0.1, px);
  ok('4. logo de l’exploitation dans le bandeau', await page.locator('[data-hdr-logo] img').isVisible()); ok('4. carte marquée « personnalisé »', /personnalisé/i.test(await T.locator('[data-theme-carte="negoce"]').innerText()));
  const deb = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1); ok('4. très grand texte : la page ne déborde pas', deb); await page.screenshot({ path: `${SC}/shots/t317-tres-grand.png` });
  // appareil : son propre thème ; le rapport garde le thème de la maison et la taille du papier
  await T.locator('[data-theme-cible="appareil"]').click(); await w(page); await T.locator('[data-theme-carte="quai"] .charte-modes button').nth(1).click(); await w(page, 800); d = await base(page);
  ok('5. cet appareil : thème Quai en sombre, rien de changé pour l’équipe', await charte(page) === 'quai' && await v(page, '--accent') === '#FFC400' && d.settings.theme.id === 'negoce' && await T.locator('[data-theme-source="appareil"]').isVisible());
  await page.reload(); await w(page, 1500); ok('5. … gardé après rechargement', await charte(page) === 'quai'); await page.click('#tab-cuverie'); await w(page, 700); await page.screenshot({ path: `${SC}/shots/t317-quai.png` });
  const rap = await page.evaluate(() => { const e = document.createElement('div'); e.className = 'report'; e.innerHTML = '<p class="text-sm">Essai</p>'; document.body.append(e); const c = getComputedStyle(e); const o = { accent: c.getPropertyValue('--accent').trim(), bg: c.getPropertyValue('--surface').trim(), txt: c.getPropertyValue('--txt').trim(), px: getComputedStyle(e.firstChild).fontSize, police: c.getPropertyValue('--font-body') }; e.remove(); return o; });
  ok('6. rapport : couleurs et police du thème de la maison, en clair, texte à la taille du papier', rap.accent === acc && rap.bg === '#FFFFFF' && rap.txt === '1' && rap.px === '14px' && /Atkinson/.test(rap.police), rap);
  T = await themes(page); await T.locator('[data-theme-equipe]').click(); await w(page, 700); ok('7. « Reprendre le thème de l’équipe »', await charte(page) === 'negoce' && !(await T.locator('[data-theme-source]').count()) && await page.evaluate(() => localStorage.getItem('oenotrack-theme-appareil')) === null);
  // anciens thèmes et version antérieure
  for (const [a, b] of [['bordeaux', 'terroirs'], ['cyber', 'nocturne'], ['nuit', 'nocturne'], ['bio', 'bio']]) { await page.evaluate((a) => { const x = JSON.parse(localStorage.getItem('oenotrack-db-v2')); x.settings.charte = a; localStorage.setItem('oenotrack-db-v2', JSON.stringify(x)); }, a); await page.reload(); await w(page, 1100); const y = await base(page); ok(`8. charte « ${a} » choisie par une version antérieure → ${b}, valeur gardée dans la base`, await charte(page) === b && y.settings.charte === a, [await charte(page), y.settings.charte]); }
  ok('aucune erreur (bureau)', errors.length === 0, errors); await browser.close();
}
{
  const { browser, page, errors } = await open({ reel: true, jeu: 'complet', viewport: { width: 1280, height: 900 } }); page.setDefaultTimeout(12000);
  await page.evaluate(async (MDP) => { const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const h = await mdpEmpreinte(MDP, 1000); securiteActiver(d, { identifiant: 'admin', nom: 'Admin fictif', mdp: h, secours: h }); utilisateurSave(d, { identifiant: 'quai', nom: 'Quentin Fictif', profilId: 'pf_quai', mdp: h, doitChanger: false }); d.utilisateurs.forEach((u) => { u.doitChanger = false; }); localStorage.setItem('oenotrack-db-v2', JSON.stringify(d)); }, MDP);
  const pid = await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); return d.utilisateurs.map((u) => [u.identifiant, u.profilId, u.actif]); });
  await page.reload(); await w(page, 1500); const c = page.locator('[data-connexion]'); await c.locator('form input').first().fill('admin'); await c.locator('input[type=password]').first().fill(MDP); await c.locator('button[type=submit]').first().click(); await w(page, 1800);
  const T = await themes(page); ok('9. avec identifiants : équipe, moi, cet appareil', (await T.locator('[data-theme-cible]').evaluateAll((L) => L.map((x) => x.dataset.themeCible))).join() === 'equipe,moi,appareil', pid);
  await T.locator('[data-theme-cible="moi"]').click(); await w(page); await T.locator('[data-theme-carte="lisible"] .charte-pick').click(); await w(page, 800); const d = await base(page);
  ok('9. mon thème : dans la base, pour moi seul ; l’équipe garde le sien ; rien au journal des accès', await charte(page) === 'lisible' && d.themesChoix.length === 1 && d.themesChoix[0].theme.id === 'lisible' && !(d.settings.theme || {}).id && !d.audit.slice(-3).some((a) => /thème/i.test(a.resume || '')), [d.themesChoix, d.audit.slice(-2)]);
  await page.screenshot({ path: `${SC}/shots/t317-lisible.png` });
  await page.locator('[data-hdr-plus]').click(); await w(page); await page.locator('#hdr-status button', { hasText: 'Thème : ' }).click(); await w(page, 600); ok('9. bouton « Thème » de l’en-tête : même fenêtre', await page.locator('.sheet [data-themes]').isVisible() && await page.locator('.sheet [data-theme-carte]').count() === 9);
  ok('aucune erreur (identifiants)', errors.length === 0, errors); await browser.close();
}
{
  const { browser, page, errors } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, init: () => { localStorage.setItem('oenotrack-langue', 'en'); localStorage.setItem('oenotrack-theme-appareil', JSON.stringify({ id: 'quai' })); } }); page.setDefaultTimeout(12000); await w(page, 800);
  ok('10. téléphone, thème Quai : la page ne déborde pas', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth])); await page.screenshot({ path: `${SC}/shots/t317-tel.png` });
  const h = await page.evaluate(() => [...document.querySelectorAll('.btn:not(.btn-sm)')].filter((b) => b.offsetParent).map((b) => b.getBoundingClientRect().height)); ok('10. boutons de 48 px au moins', h.length > 0 && Math.min(...h) >= 47.5, h.slice(0, 8));
  const T = await themes(page); const t = await T.innerText(); ok('10. anglais : pour qui, descriptions et boutons traduits, noms gardés', /For whom\?/.test(t) && /weighing bay, full sun, gloves/.test(t) && /Grand jour/.test(t) && /Encre de minuit/.test(t) && /Go back to the team theme/.test(t) && !/plein soleil|Pour qui|équipe/.test(t), t.slice(0, 500));
  await T.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${SC}/shots/t317-tel-themes.png` }); ok('aucune erreur (téléphone)', errors.length === 0, errors); await browser.close();
}
console.log(ko ? `${ko} échec(s)` : 'tout passe'); process.exit(ko ? 1 : 0);
