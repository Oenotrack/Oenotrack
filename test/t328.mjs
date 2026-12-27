// 0.213.0-alpha.1 : grosses caves — cartes des cuves et listes qui se complètent en descendant, « Tout afficher », recherche sur tout, impression
// entière, plan de cave complété par morceaux, registres, anglais. Base fictive de plus de 300 cuves.
import { open } from './ui.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 900) : ''); };
const w = (p, ms = 500) => p.waitForTimeout(ms);
// base : le jeu d'exemple et 300 cuves pleines de plus, sur le premier site
let B; {
  const { browser, page } = await open({ jeu: 'complet' });
  B = await page.evaluate(() => { const J = (o) => JSON.parse(JSON.stringify(o)); const d = normalizeDb(exempleDonnees()); delete d.meta.exemple; const c0 = d.contenants.find((c) => c.volMax >= 1000 && !c.compDe); const o0 = d.ops.find((o) => o.type === 'reprise' && o.contenantId && o.lotSpec && !o.flacons && !o.nbBouteilles); const l0 = d.lots.find((l) => l.id === o0.lotId); const s = d.sites[0].id; d.settings.siteActif = s;
    for (let i = 0; i < 300; i += 1) { d.contenants.push({ ...J(c0), id: `cu${i}~`, nom: `Grande cuve ${String(i).padStart(3, '0')}`, siteId: s, zoneId: 'aucune', x: 24 + (i % 10) * 124, y: 1400 + Math.floor(i / 10) * 180 }); d.lots.push({ ...J(l0), id: `lo${i}~`, code: `ZG${String(i).padStart(3, '0')}`, opId: `op${i}~` }); d.ops.push({ ...J(o0), id: `op${i}~`, seq: 900 + i, date: '2026-10-10', lotId: `lo${i}~`, portionId: `po${i}~`, outPortionId: `po${i}~`, contenantId: `cu${i}~`, volL: 500, lotSpec: { ...J(o0.lotSpec), code: `ZG${String(i).padStart(3, '0')}` } }); }
    return JSON.stringify(d); });
  await browser.close();
}
const init = { content: `try { if (!localStorage.getItem('__t328')) { localStorage.setItem('oenotrack-db-v2', ${JSON.stringify(B)}); localStorage.setItem('__t328', '1'); } } catch (e) { console.error(e); }` };
const suite = (p) => p.locator('[data-fil-suite]'); const lu = async (p) => ((await suite(p).count()) ? (await suite(p).first().getAttribute('data-fil-suite')).split('/').map(Number) : null);
{ // 1. téléphone : cartes
  const { browser, page, errors } = await open({ mobile: true, viewport: { width: 390, height: 844 }, init }); page.setDefaultTimeout(15000); await w(page, 1500);
  await page.click('#tab-cuverie'); await w(page, 900); if (!(await page.locator('.tankgrid').count())) { await page.getByRole('tab', { name: /Cartes/ }).first().click(); await w(page, 800); }
  const n0 = await page.locator('.tankcard').count(); const s0 = await lu(page);
  ok('1. téléphone : une partie des cuves d’abord, le nombre montré est dit', s0 && n0 === s0[0] && s0[1] > 300 && n0 < s0[1], [n0, s0]);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await w(page, 900); const n1 = await page.locator('.tankcard').count(); ok('1. … la suite arrive en descendant, sans rien toucher', n1 > n0, [n0, n1]);
  const q = page.locator('main input[placeholder*="contenant"], main input[aria-label*="contenant"], main input[type="search"]').first(); await q.fill('Grande cuve 299'); await w(page, 700);
  ok('1. … la recherche porte sur toutes les cuves', (await page.locator('.tankcard').count()) === 1 && /Grande cuve 299/.test(await page.locator('.tankcard').first().innerText()), await page.locator('.tankcard').count()); ok('1. … plus de « suite » quand tout est montré', !(await suite(page).count()));
  await q.fill(''); await w(page, 700); const s2 = await lu(page); ok('1. … recherche effacée : la liste repart du haut', s2 && s2[0] < s2[1], s2);
  await suite(page).getByRole('button', { name: 'Tout afficher' }).click(); await w(page, 1200); ok('1. « Tout afficher » montre toutes les cuves', (await page.locator('.tankcard').count()) === s2[1], [await page.locator('.tankcard').count(), s2]);
  ok('1. aucune page plus large que l’écran', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)); ok('1. aucune erreur', !errors.length, errors.slice(0, 3)); await browser.close();
}
{ // 2. bureau : plan, lots, impression, registres, traçabilité, anglais
  const { browser, page, errors } = await open({ viewport: { width: 1440, height: 900 }, init }); page.setDefaultTimeout(20000); await w(page, 1500);
  await page.click('#tab-cuverie'); await w(page, 200); const items = await page.locator('.pitem').count(); ok('2. plan : toutes les cuves sont là dès le premier dessin (nom, volume, clic)', items > 300, items);
  await page.waitForFunction(() => document.querySelectorAll('.pitem').length > 300 && !document.querySelector('[data-plan-attente]'), null, { timeout: 15000 }).catch(() => {}); ok('2. … et leur dessin se complète seul', (await page.locator('[data-plan-attente]').count()) === 0 && (await page.locator('.pitem svg').count()) >= items, [await page.locator('[data-plan-attente]').count(), await page.locator('.pitem svg').count(), items]);
  await page.locator('.pitem', { hasText: 'Grande cuve 250' }).first().click(); await w(page, 700); ok('2. … une cuve du bas s’ouvre', /Grande cuve 250/.test(await page.locator('.overlay').last().innerText())); await page.keyboard.press('Escape'); await w(page, 400);
  await page.getByRole('tab', { name: /^Lots/ }).first().click(); await w(page, 900); const s0 = await lu(page); const n0 = await page.locator('[data-tab="cuverie-lots"] tbody tr').count(); ok('2. lots : les premiers d’abord', s0 && n0 === s0[0] && s0[1] > 300, [n0, s0]);
  await page.locator('[data-tab-col="Code"]').first().click(); await w(page, 300); await page.locator('[data-tab-menu] [data-tab-tri="desc"]').first().click(); await w(page, 800); ok('2. … le tri porte sur tous les lots', /ZG299/.test(await page.locator('[data-tab="cuverie-lots"] tbody tr').first().innerText()), (await page.locator('[data-tab="cuverie-lots"] tbody tr').first().innerText()).slice(0, 80));
  const s1 = await lu(page); await page.evaluate(() => window.dispatchEvent(new Event('beforeprint'))); const nI = await page.locator('[data-tab="cuverie-lots"] tbody tr').count(); ok('2. … à l’impression, tous les lots sont sur la page', nI === s1[1], [nI, s1]);
  const auto = await page.evaluate(() => [...document.querySelectorAll('[data-tab="cuverie-lots"] tbody tr')].find((x) => /ZG120/.test(x.innerText))?.innerText || ''); ok('2. … chaque lot garde sa cuve', /Grande cuve 120/.test(auto), auto.slice(0, 200));
  await page.click('#tab-trace'); await w(page, 1500); const att = await page.evaluate(() => { const d = normalizeDb(JSON.parse(localStorage.getItem('oenotrack-db-v2'))); return lotsNonConformes(d, getR(d)).length; }); const p = page.getByRole('tab', { name: /Contrôles/ }).first().locator('[data-pastille]'); const vuP = (await p.count()) ? +(await p.first().innerText()) : 0; ok('2. Traçabilité : la pastille des contrôles dit le bon nombre', vuP === att, [vuP, att]);
  await page.click('#tab-registres'); await w(page, 4000); ok('2. Registres : les comptes de chaque registre s’affichent', (await page.locator('#contenu').innerText()).length > 400); ok('2. aucune erreur', !errors.length, errors.slice(0, 3));
  await page.evaluate(() => { localStorage.setItem('oenotrack-langue', 'en'); }); await page.reload(); await w(page, 2000); await page.click('#tab-cuverie'); await w(page, 800); await page.getByRole('tab', { name: /^Lots/ }).first().click(); await w(page, 1000); const en = await suite(page).first().innerText(); ok('3. anglais : la fin de liste est traduite', /rows|lines/i.test(en) && /Show all/i.test(en) && !/affich/i.test(en), en); await browser.close();
}
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
