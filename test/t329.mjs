// 0.214.0-alpha.1 : plus aucun texte français dans les autres langues — en anglais et en allemand, sur le jeu d'exemple complet : tous les écrans
// (modules, sous-onglets, rubriques des Paramètres, étapes du Vignoble), les fenêtres des boutons « ＋ », les fiches ouvertes d'une ligne de
// tableau et le formulaire de chaque opération du catalogue. Lus : textes visibles, noms et indications (aria-label, title, placeholder), choix
// des listes. Un texte d'une zone de données (translate="no") ou de la base est écarté. Puis la page avant l'application : chargement et message
// de secours dans la langue de l'appareil, anglais pour une langue inconnue.
import { open } from './ui.mjs'; import fs from 'fs'; import path from 'path';
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 3000) : ''); };
const langue = (lg) => ({ content: `try { localStorage.setItem('oenotrack-langue', '${lg}'); localStorage.setItem('oenotrack-animations', 'reduire'); } catch (e) {}` });
const PRO = process.argv.includes('--donnees'); /* mise au point : lit aussi les zones de données */ const COMPLET = process.argv.includes('--tout'); const LANGUES = (process.argv.find((x) => x.startsWith('--langues=')) || '--langues=en,de').slice(10).split(',').filter(Boolean);

const detecter = (page, lg) => page.evaluate(([lg, PRO]) => {
  const vis = (e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none'; };
  if (!window.__donnees329) { const S = new Set(); const w = (o) => { if (typeof o === 'string') { const t = o.replace(/\s+/g, ' ').trim(); if (t.length >= 4) S.add(t); } else if (o && typeof o === 'object') for (const k in o) w(o[k]); }; try { w(JSON.parse(localStorage.getItem('oenotrack-db-v2'))); } catch (e) { /* ignoré */ } for (const t of ['Inventaire de fin d’année', 'Deux flacons cassés retrouvés en fond de travée.']) S.add(t); /* notes du jeu d'exemple écrites après un libellé */ try { for (const a of appRef()) for (const n of [a.nom, a.label, ...(a.alias || [])]) if (n) S.add(n); } catch (e) { /* noms officiels des appellations */ } window.__donnees329 = [...S].sort((a, b) => b.length - a.length); window.__exact329 = S; }
  const D = window.__donnees329; const X = window.__exact329;
  // vocabulaire gardé en français (glossaire), noms propres et titres officiels
  const GARDES = /liqueurs? (de tirage|d’expédition)|sur (lattes|pointes)|pied de cuve|remise en cercle|cuvées?|tailles?|rebêches?|blanc de (blancs|noirs)|lieux?-dits?|vins? de (france|savoie|corse)|nature & progrès|vin méthode nature|terroir & millésime|inox & précision|cyber-chai néon|nuit du domaine|craie & champagne|les terroirs de la vallée du rhône|cuverie champenoise|comité champagne|récolte vs vendanges|crémants? (de|du|d’)[\s’]?[a-zà-ÿ]+|[a-zà-ÿ-]+-(sur|de|du|des|la|le|les|en)-[a-zà-ÿ-]+|œnotrack|négoce|haute-marne|seine-et-marne|(anjou|coteaux du layon|muscadet|saumur|côtes?|coteaux|clos|val|vallée|haut|pays|bouches|terres|île|grands?|premiers?)[-\s](?:(?:du|de|des|de la|d’|la|le|les|en|et|sur|ou|villages|coteaux|loire|layon|maine|sèvre|grands?|lieu|côtes|saint[a-zà-ÿ-]*|[a-zà-ÿ-]+-[a-zà-ÿ-]+)[\s)(]*)+|[(]ou saint-[a-z-]+[)]|à la volée|vendanges(?= tanking)|pour mémoire/gi;
  const TOUS = { en: ['le', 'la', 'les', 'des', 'du', 'de', 'une', 'un', 'et', 'pour', 'avec', 'sans', 'aucun', 'aucune', 'est', 'sont', 'dans', 'sur', 'par', 'cette', 'ces', 'votre', 'vos', 'à', 'où', 'au', 'aux', 'ou', 'pas', 'qui', 'que', 'puis', 'leur', 'leurs', 'depuis', 'chaque', 'ne'],
    de: ['le', 'les', 'du', 'de', 'une', 'et', 'pour', 'avec', 'sans', 'aucun', 'aucune', 'est', 'sont', 'dans', 'sur', 'par', 'cette', 'ces', 'votre', 'vos', 'à', 'où', 'au', 'aux', 'ou', 'pas', 'qui', 'que', 'puis', 'leur', 'leurs', 'depuis', 'chaque', 'ne', 'la'] };
  const OUTILS = new Set(TOUS[lg]);
  const FORTS = new Set(['réglage', 'réglages', 'opération', 'opérations', 'fiche', 'fiches', 'cuves', 'enregistrer', 'supprimer', 'modifier', 'ajouter', 'annuler', 'fermer', 'nouvelle', 'nouveau', 'aperçu', 'masqué', 'masquées', 'masqués', 'personnalisées', 'personnalisés', 'rétablir', 'contenant', 'contenants', 'intrant', 'intrants', 'sauvegarde', 'modèle', 'modèles', 'données', 'lignes', 'obligatoire', 'relevé', 'relevés', 'reste', 'choisir', 'aucune', 'vérifier', 'échantillon', 'facultatif', 'pesée', 'levain', 'chantier', 'flacons', 'année', 'dernière', 'dernier', 'enregistré', 'enregistrée', 'prélevé', 'mesuré', 'ajouté', 'rouge', 'conventionnel', 'désacidification', 'équipement', 'matériel', 'prestataire', 'partenaire', 'apporteur', 'fournisseur', ...(lg === 'de' ? ['litres'] : [])]);
  const out = new Set();
  const voir = (texte, ou) => {
    const t = String(texte || '').replace(/\s+/g, ' ').trim(); if (t.length < 4 || !/[A-Za-zÀ-ÿ]/.test(t) || X.has(t)) return;
    let u = t; for (const d of D) { if (d.length < 20) break; if (u.includes(d)) u = u.split(d).join(' '); } u = u.replace(GARDES, ' '); for (const d of D) if (d.length <= u.length && u.includes(d)) u = u.split(d).join(' ');
    const mots = u.replace(GARDES, ' ').toLowerCase().split(/[^a-zà-ÿœ’]+/).flatMap((m) => m.split(/’/)).filter(Boolean);
    if (mots.some((m) => FORTS.has(m)) || new Set(mots.filter((m) => OUTILS.has(m))).size >= 2 || /\b(d|l|n|qu|s)’[a-zà-ÿ]{3}/.test(u.replace(GARDES, ' ')) && mots.some((m) => OUTILS.has(m))) out.add(`${ou}${t.slice(0, 200)}`);
  };
  const libre = (e) => PRO === !!e.closest('[translate="no"],.notranslate') && !e.closest('script,style,[contenteditable="true"]');
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) { const n = tw.currentNode; const p = n.parentElement; if (!p || p.closest('textarea') || !libre(p)) continue; if (p.closest('option')) { if (vis(p.closest('select') || p)) voir(n.nodeValue, 'choix : '); continue; } if (vis(p)) voir(n.nodeValue, ''); }
  document.querySelectorAll('[aria-label],[title],[placeholder]').forEach((e) => { if (!libre(e) || !vis(e)) return; ['aria-label', 'title', 'placeholder'].forEach((a) => { if (e.hasAttribute(a)) voir(e.getAttribute(a), `${a} : `); }); });
  return [...out];
}, [lg, PRO]);

async function fermer(page) {
  for (let i = 0; i < 6; i += 1) {
    if (await page.locator('[role=alertdialog]').count()) { const b = page.locator('[role=alertdialog] [data-cfm-ok]'); if (await b.count()) await b.first().click().catch(() => {}); else await page.keyboard.press('Escape'); await page.waitForTimeout(120); continue; }
    if (!(await page.locator('.overlay, [role=dialog], [role=menu]').count())) return true;
    await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  }
  return !(await page.locator('.overlay, [role=dialog]').count());
}
async function parcourir(page, cb) {
  const ids = [...await page.locator('.navtabs :is([role=tab], .menu-lat-item)[id^=tab-]:not([data-niveau="module"])').evaluateAll((L) => L.flatMap((x) => { const m = (x.getAttribute('data-onglet-membres') || '').split(' ').filter(Boolean); return m.length > 1 ? m.map((y) => 'tab-' + y) : [x.id]; })), 'tab-params'];
  for (const id of ids) {
    await page.click('#' + id).catch(() => {}); await page.waitForTimeout(250);
    if (id === 'tab-params') {
      for (const it of await page.locator('[data-params-item]').evaluateAll((L) => L.map((x) => x.getAttribute('data-params-item')))) {
        const b = page.locator(`[data-params-item="${it}"]`).first(); if (!(await b.count())) { await page.click('#tab-params').catch(() => {}); await page.waitForTimeout(200); if (!(await b.count())) continue; }
        await b.click().catch(() => {}); await page.waitForTimeout(250); await cb(`params:${it}`);
        if (it === 'profil') for (let i = 1; i < await page.locator('[data-vignoble] [role=tab]').count(); i += 1) { await page.locator('[data-vignoble] [role=tab]').nth(i).click().catch(() => {}); await page.waitForTimeout(250); await cb(`params:profil:${i}`); }
      }
      continue;
    }
    const sel = 'main .subtabs[role=tablist]:not([data-onglet-groupe])'; const ns = await page.locator(sel).first().locator('[role=tab]').count().catch(() => 0);
    if (!ns) { await cb(id); continue; }
    for (let s = 0; s < await page.locator(sel).first().locator('[role=tab]').count(); s += 1) { await page.locator(sel).first().locator('[role=tab]').nth(s).click().catch(() => {}); await page.waitForTimeout(250); await cb(`${id}:${s}`); }
  }
}
for (const lg of LANGUES) {
  const { browser, page, errors } = await open({ jeu: 'complet', init: langue(lg), viewport: { width: 1360, height: 950 } }); page.setDefaultTimeout(4000);
  const trouves = {}; let vues = 0; let fenetres = 0; const lire = async (ou) => { for (const t of await detecter(page, lg)) if (!trouves[t]) trouves[t] = ou; };
  // chaque écran, la fenêtre de chacun de ses boutons « ＋ » et la première ligne qui s'ouvre
  await parcourir(page, async (ou) => {
    vues += 1; await page.evaluate(() => document.querySelectorAll('main details:not([open])').forEach((d) => { d.open = true; })); await page.waitForTimeout(80); await lire(ou);
    const noms = await page.locator('main button').evaluateAll((L) => [...new Set(L.filter((b) => b.getBoundingClientRect().width && !b.disabled && /^＋\s*\S/.test(b.textContent.trim())).map((b) => b.textContent.trim()))].slice(0, 8));
    for (const n of noms) {
      await page.evaluate((x) => { const b = [...document.querySelectorAll('main button')].find((y) => y.textContent.trim() === x && y.getBoundingClientRect().width); if (b) b.click(); }, n); await page.waitForTimeout(260);
      if (await page.locator('.overlay, [role=dialog], [role=menu]').count()) { fenetres += 1; await lire(`${ou} › ${n}`); if (!(await fermer(page))) break; } else await lire(`${ou} › ${n}`);
    }
    const l = page.locator('main tr.clk').first(); if (await l.count()) { await l.click({ position: { x: 6, y: 6 } }).catch(() => {}); await page.waitForTimeout(300); if (await page.locator('.overlay, [role=dialog]').count()) { fenetres += 1; await lire(`${ou} › ligne`); await fermer(page); } }
  });
  // formulaire de chaque opération proposée
  await page.click('#tab-ops').catch(() => {}); await page.waitForTimeout(300);
  let ops = 0;
  for (let i = 0; i < 90; i += 1) {
    await page.locator('[data-nouvelle-op-global]').first().click().catch(() => {}); await page.waitForTimeout(160);
    const n = await page.locator('[data-nouvelle-op-panneau] [data-groupe] button').count(); if (!i) await lire('choix des opérations'); if (i >= n) { await fermer(page); break; }
    await page.locator('[data-nouvelle-op-panneau] [data-groupe] button').nth(i).click().catch(() => {}); await page.waitForTimeout(260);
    if (await page.locator('.overlay, [role=dialog]').count()) { ops += 1; await page.evaluate(() => document.querySelectorAll('.overlay details:not([open]), [role=dialog] details:not([open])').forEach((d) => { d.open = true; })); await lire(`opération ${i}`); if (!(await fermer(page))) break; }
  }
  const L = Object.entries(trouves).map(([t, ou]) => `${ou} : ${t}`); try { fs.writeFileSync(path.join(process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests', `t329-${lg}.json`), JSON.stringify(L, null, 1)); } catch (e) { /* ignoré */ }
  ok(`${lg} : ${vues} écrans, ${fenetres} fenêtres et ${ops} formulaires d’opération parcourus`, vues > 60 && fenetres > 40 && ops > 30, [vues, fenetres, ops]);
  ok(`${lg} : aucun texte français`, !L.length, COMPLET ? L : L.slice(0, 25)); ok(`${lg} : aucune erreur dans la page`, !errors.length, errors.slice(0, 3));
  await browser.close();
}
// la page avant l'application : le programme n'est jamais chargé (JavaScript coupé avant lui), puis une erreur de démarrage
{
  const fs2 = fs.readFileSync(new URL('../src/head.html', import.meta.url), 'utf8'); const html = fs.readFileSync(new URL('../dist/cuverie.html', import.meta.url), 'utf8'); const i = html.indexOf('window.__langueAppareil='); ok('page avant l’application : règle de langue écrite dans la page', i > 0 && /__LANGUE_APPAREIL__/.test(fs2) && !/__LANGUE_APPAREIL__/.test(html));
  const { browser, page } = await open({ locale: 'en-GB' }); // seul le navigateur sert : la page est écrite à la main
  const debut = html.slice(html.indexOf('<div id="root">')); const scripts = [...debut.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).filter((x) => /__langueAppareil|__fatalAjouter/.test(x) && x.length < 20000);
  const ESSAIS = [['fr-FR', null, 'fr', /Chargement d’Œnotrack/, null], ['de-DE', null, 'de', /wird geladen/, null], ['pt-BR', null, 'pt', /A carregar/, null], ['nl-NL', null, 'en', /Loading/, null], ['fr-FR', 'es', 'es', /Cargando/, null], ['it-IT', null, 'it', /Caricamento/, null]];
  for (const [locale, choix, lg, re] of ESSAIS) {
    const c = await browser.newContext({ locale }); const p = await c.newPage(); await p.route('**/*', (r) => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: `<!DOCTYPE html><html lang="fr"><body>${debut.slice(0, debut.indexOf('</div>') + 6)}<div id="fatal" translate="no"></div>${scripts.map((x) => `<script>${x}</${'script'}>`).join('')}</body></html>` }));
    await p.addInitScript((l) => { try { if (l) localStorage.setItem('oenotrack-langue', l); } catch (e) { /* ignoré */ } }, choix); await p.goto('https://app.test/');
    const r = await p.evaluate(() => { const t = document.querySelector('#root').textContent; window.__fatalAjouter('panne fictive'); const f = document.getElementById('fatal') || document.body; return { t, lang: document.documentElement.lang, f: f.innerText, d: f.textContent }; });
    ok(`page avant l’application, appareil en ${locale}${choix ? `, langue choisie ${choix}` : ''} : chargement et message de secours en ${lg}`, re.test(r.t) && r.lang === lg && (lg === 'fr' || !/n’a pas pu|Rechargez|données/.test(r.f)) && /panne fictive/.test(r.d), r); await c.close();
  }
  await browser.close();
}
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
