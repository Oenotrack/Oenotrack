// 0.205.0-alpha.1 (lot c) : se protéger du faux site et pages remises à un tiers — rappel de l'adresse sous les demandes de mot de passe
// (connexion, mot de passe de l'équipe) et à l'installation, guide « Reconnaître le vrai Œnotrack » ; contrôle sur place : codes faux comptés
// même si la fenêtre se ferme ou si la page est rechargée, fin sans le code notée (sans et avec identifiants) ; code long d'une page remise,
// ouverte par son destinataire ; nombre d'itérations affiché juste ; anglais au téléphone. Données fictives.
import { open, tracabilite } from './ui.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 900) : ''); };
const txt = async (l) => (await l.innerText()).replace(/\s+/g, ' '); const MDP = 'Essai-2026!zz';
const base = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2')));
const ouvrirControle = async (page, code) => {
  if (!(await page.locator('[data-controles]').count())) { await page.click('#tab-trace'); await page.waitForTimeout(700); if (!(await page.locator('[data-controles]').count())) { await page.locator('main [role=tab]', { hasText: /Contrôles/ }).first().click(); await page.waitForTimeout(700); } }
  await page.click('[data-controle-public="bio"]'); await page.waitForTimeout(800); await page.locator('[role=dialog]').last().locator('[data-ctrl-place]').click(); await page.waitForTimeout(400);
  if (code) { await page.locator('[data-place-code]').fill(code); await page.locator('[data-place-code2]').fill(code); }
  await page.locator('[data-place-ok]').click(); await page.waitForSelector('[data-controle-ecran]', { timeout: 30000 }); await page.waitForTimeout(500);
};
{ // ---------- 1 à 4. sans identifiants : rappel, installation, guide, mot de passe de l'équipe, contrôle sur place, code long
  const { browser, page, errors } = await open({ https: true, reel: true, viewport: { width: 1400, height: 950 } }); page.setDefaultTimeout(15000); const P = (ms) => page.waitForTimeout(ms); const ov = () => page.locator('.overlay').last();
  await page.click('#tab-params'); await P(400); await page.locator('[data-params-item="base"]').click(); await P(600);
  ok('1. installation : seulement depuis l’adresse officielle, jamais depuis un lien reçu, aucun magasin d’applications', /seulement depuis oenotrack\.pages\.dev/.test(await txt(page.locator('main [data-install-officiel]'))) && /aucun magasin/.test(await txt(page.locator('main [data-install-officiel]'))));
  await page.locator('[data-params-item="sauvegarde"]').click(); await P(700); await page.locator('[data-chiffrement] button', { hasText: /Activer le chiffrement/ }).first().click(); await P(500);
  const R = ov().locator('[data-vrai-site]');
  ok('1. mot de passe de l’équipe : « personne ne vous demandera… », conseils repliés ; autre adresse que l’officielle dite (l’essai est servi ailleurs)', (await R.getAttribute('data-vrai-site')) === 'autre' && /Personne ne vous demandera ce mot de passe par e-mail/.test(await txt(R.locator('[data-vrai-site-equipe]'))) && /app\.test.*oenotrack\.pages\.dev/.test(await txt(R)) && !(await R.locator('ul').isVisible()), await txt(R));
  await R.locator('summary').click(); await P(200); ok('1. … dépliés : cinq conseils, dont les voix et messages imités par une IA', (await R.locator('li').count()) === 5 && /une IA sait les imiter/.test(await txt(R)));
  await page.screenshot({ path: `${SC}/shots/t310-equipe.png` }); await page.keyboard.press('Escape'); await P(400);
  await page.locator('[data-aide-bouton]').first().click(); await P(600); await page.locator('[data-guides-recherche] input, input[data-guides-recherche]').first().fill('hameçonnage'); await P(500);
  ok('1. guide « Reconnaître le vrai Œnotrack » trouvé par « hameçonnage »', /Reconnaître le vrai Œnotrack/.test(await txt(ov())), await txt(ov())); await page.keyboard.press('Escape'); await P(400);
  // 2. contrôle sur place sans identifiants
  await ouvrirControle(page, '4827'); let d = await base(page); let sp = d.audits[d.audits.length - 1].surPlace.slice(-1)[0];
  ok('2. contrôle ouvert : l’appareil et « fermé par un code » notés, jamais le code', !!sp.poste && sp.code === true && !sp.fermeLe && !JSON.stringify(d).includes('4827'), sp);
  const essayer = async (c) => { await page.locator('[data-fermer-code]').fill(c); await page.locator('[data-fermer-ok]').click(); await page.waitForFunction(() => { const b = document.querySelector('[data-fermer-ok]'); return !b || document.querySelector('[data-fermer-code]').value === ''; }, null, { timeout: 15000 }); await P(150); return (await page.locator('[data-fermer-erreur]').innerText().catch(() => '')); };
  await page.locator('[data-controle-fermer]').click(); await P(400); const m = []; for (let i = 0; i < 3; i += 1) m.push(await essayer(`000${i}`));
  await page.locator('[role=dialog]').last().getByRole('button', { name: 'Annuler', exact: true }).click(); await P(300); await page.reload(); await P(2500); await page.locator('[data-controle-fermer]').click(); await P(400);
  for (let i = 3; i < 5; i += 1) m.push(await essayer(`000${i}`));
  ok('2. cinq codes faux, fenêtre refermée et page rechargée entre-temps : 30 secondes d’attente', m.slice(0, 4).every((x) => /Code incorrect/.test(x)) && /patientez 30 secondes/i.test(m[4]) && await page.locator('[data-fermer-ok]').isDisabled() && /Patientez \d+ s/.test(await txt(page.locator('[data-fermer-ok]'))), m);
  await page.locator('[role=dialog]').last().getByRole('button', { name: 'Annuler', exact: true }).click(); await P(300); await page.locator('[data-controle-fermer]').click(); await P(400);
  await page.locator('[data-fermer-code]').fill('4827'); ok('2. … fenêtre rouverte : toujours en attente, même avec le bon code', await page.locator('[data-fermer-ok]').isDisabled());
  await page.evaluate(() => { const x = JSON.parse(localStorage.getItem('oenotrack-controle')); x.essais.jusqua = Date.now() - 1; localStorage.setItem('oenotrack-controle', JSON.stringify(x)); }); await P(1500);
  await page.waitForFunction(() => !document.querySelector('[data-fermer-ok]').disabled, null, { timeout: 40000 }); await page.locator('[data-fermer-ok]').click(); await page.waitForSelector('[data-controle-ecran]', { state: 'detached', timeout: 20000 }); await P(1800);
  d = await base(page); sp = d.audits[d.audits.length - 1].surPlace.slice(-1)[0]; ok('2. attente passée, bon code : fermé, cinq codes faux notés, aucune fin forcée', !!sp.fermeLe && sp.essais === 5 && !sp.fin, sp);
  // 3. fin forcée : état effacé du navigateur
  await ouvrirControle(page, '4827'); await page.evaluate(() => localStorage.removeItem('oenotrack-controle')); await page.reload(); await P(4200);
  d = await base(page); sp = d.audits[d.audits.length - 1].surPlace.slice(-1)[0];
  ok('3. état effacé puis rechargé : l’application revient, la fin sans le code est notée dans le contrôle et dite', (await page.locator('[data-controle-ecran]').count()) === 0 && sp.fin === 'efface' && !!sp.fermeLe && /terminé sans mot de passe ni code/.test(await txt(page.locator('body'))), [sp, (await txt(page.locator('body'))).slice(-300)]);
  await page.click('#tab-trace'); await P(700); if (!(await page.locator('[data-controles]').count())) { await page.locator('main [role=tab]', { hasText: /Contrôles/ }).first().click(); await P(700); }
  ok('3. liste des contrôles : « terminé sans le code », « 5 code(s) faux avant la fermeture »', (await page.locator('[data-controle-fin="efface"]').count()) === 1 && /5 code\(s\) faux avant la fermeture/.test(await txt(page.locator('[data-controles-liste]'))), await txt(page.locator('[data-controles-liste]')));
  await page.locator('[data-controles-liste]').scrollIntoViewIfNeeded(); await page.screenshot({ path: `${SC}/shots/t310-controles.png` });
  // 4. code long d'une page remise
  await tracabilite(page, 'audit'); await P(400); await page.locator('[data-audit-type="bio"] button', { hasText: 'Préparer un audit' }).click(); await P(400); await ov().locator('.btn-primary', { hasText: 'Ouvrir le mode audit' }).click(); await P(1000);
  await page.locator('[data-chapitre="partage"]').click(); await P(400); await page.locator('[data-audit-partage-ouvrir-btn]').click(); await P(400);
  const long = ov().locator('[data-audit-code-long]'); ok('4. code long : au choix, décoché au départ', (await long.getAttribute('data-audit-code-long')) === 'non' && /plus de dix ans/.test(await txt(long)));
  await long.locator('input[type=checkbox]').check(); await ov().locator('.btn-primary', { hasText: 'Préparer le code d’accès' }).click(); await page.waitForSelector('[data-audit-code-valeur]', { timeout: 30000 });
  const code = (await page.locator('[data-audit-code-valeur]').innerText()).trim(); ok('4. … 28 caractères en sept groupes', /^[A-Z2-9]{4}(-[A-Z2-9]{4}){6}$/.test(code), code);
  await page.screenshot({ path: `${SC}/shots/t310-code-long.png` }); await page.locator('[data-audit-code-ok]').click(); await P(300);
  await page.locator('[data-audit-communiquer]').click(); await P(400); await page.locator('[data-audit-envoi-recherche]').fill('apports'); await page.locator('[data-audit-piece="piece:apports"]').check();
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.locator('[data-audit-envoi-ok]').click()]); const f = `${SC}/t310-piece.html`; await dl.saveAs(f);
  const pg = await page.context().newPage(); await pg.goto('file://' + f); await pg.waitForTimeout(300); const ph = await pg.locator('#c').getAttribute('placeholder');
  await pg.fill('#c', code.slice(0, 19)); await pg.click('button[type=submit]'); await pg.waitForTimeout(2500); const faux = await pg.locator('#m').innerText(); await pg.fill('#c', code.toLowerCase()); await pg.click('button[type=submit]'); await pg.waitForSelector('#z a', { timeout: 30000 }).catch(() => {});
  ok('4. page ouverte par son destinataire : modèle de sept groupes, début du code refusé, code entier accepté', ph === Array(7).fill('XXXX').join('-') && /Code incorrect/.test(faux) && (await pg.locator('#z a').count()) === 2, [ph, faux]); await pg.close();
  ok('aucune erreur de page (sans identifiants)', errors.length === 0, errors.slice(0, 3)); await browser.close();
}
{ // ---------- 5. avec identifiants : écran de connexion, itérations, fin forcée → session verrouillée ; anglais au téléphone
  const { browser, page, errors } = await open({ https: true, viewport: { width: 1360, height: 900 } }); page.setDefaultTimeout(15000); const P = (ms) => page.waitForTimeout(ms); const ov = () => page.locator('.overlay').last();
  await page.click('#tab-params'); await P(300); await page.locator('[data-params-item="utilisateurs"]').click(); await P(500);
  // 1.0.0-beta.1 (audit d'ergonomie) : le détail technique est replié (« Mots de passe et protection ») ; il s'ouvre d'un toucher
  await page.locator('[data-aide="identifiants-securite"] > summary').click();
  ok('5. avant l’activation : 600 000 itérations, plus « 120 000 »', /600 000 itérations/.test((await page.locator('main').innerText()).replace(/\s+/g, ' ')) && !/120 000/.test((await page.locator('main').innerText()).replace(/\s+/g, ' ')));
  const fa = page.locator('main [data-activation] form'); await fa.locator('input[aria-label="Identifiant"]').first().fill('admin'); await fa.locator('label').nth(1).locator('input').fill('Admin Essai');
  const mdps = fa.locator('input[type=password]'); await mdps.nth(0).fill(MDP); await mdps.nth(1).fill(MDP); await fa.locator('button[type=submit]').click(); await P(2500);
  await ov().locator('input[type=checkbox]').last().check(); await ov().locator('.sheet-f button').last().click(); await P(600);
  await page.locator('[data-aide="identifiants-securite"] > summary').click();
  ok('5. identifiants activés : « 600 000 itérations »', /600 000 itérations/.test((await page.locator('main').innerText()).replace(/\s+/g, ' ')));
  await ouvrirControle(page, ''); await page.evaluate(() => localStorage.removeItem('oenotrack-controle')); await page.reload(); await P(4500); let d = await base(page);
  const J = (d.audit || []).filter((x) => x.type === 'controle'); ok('5. état effacé avec identifiants : session verrouillée, fin notée au journal des accès', (await page.locator('[data-verrou], [data-connexion]').count()) > 0 && J.length === 1 && /Contrôle sur place terminé sans mot de passe/.test(J[0].resume) && d.audits.some((a) => (a.surPlace || []).some((x) => x.fin === 'efface')), [J, await page.locator('[data-verrou]').count()]);
  const V = page.locator('[data-connexion] [data-vrai-site]').first(); ok('5. écran de connexion : rappel de l’adresse et « Reconnaître le vrai Œnotrack »', (await V.count()) === 1 && /oenotrack\.pages\.dev/.test(await txt(V)) && /Reconnaître le vrai Œnotrack/.test(await txt(V)));
  await page.screenshot({ path: `${SC}/shots/t310-connexion.png` });
  await page.evaluate(() => localStorage.setItem('oenotrack-langue', 'en')); await page.setViewportSize({ width: 390, height: 844 }); await page.reload(); await P(3000);
  const E = page.locator('[data-connexion] [data-vrai-site]').first(); await E.locator('summary').click(); await P(400); const te = await txt(E);
  ok('5. anglais au téléphone : rappel et conseils traduits, rien ne dépasse', /Recognising the real Œnotrack/.test(te) && /not at the official address oenotrack\.pages\.dev/.test(te) && /an AI can imitate them/.test(te) && !/adresse|mot de passe/.test(te) && await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), te);
  await page.screenshot({ path: `${SC}/shots/t310-connexion-en.png`, fullPage: true });
  ok('aucune erreur de page (identifiants)', errors.length === 0, errors.slice(0, 3)); await browser.close();
}
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
