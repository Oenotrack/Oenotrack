// Audit mesuré de tous les écrans, à toutes les largeurs — 0.227.0-beta.1.
//   node tools/audit-ecrans.mjs [--modules cuverie,ops] [--largeurs 320,390,483] [--sombre] [--images] [--sortie dossier]
// Ouvre chaque module, chaque page et chaque rubrique des Paramètres sur le jeu d'exemple, puis change la largeur : un défaut qui n'existe
// qu'entre deux tailles d'appareil se voit. Écrit <dossier>/mesures.json et un résumé ; --images garde une capture par écran et par largeur.
import fs from 'fs'; import path from 'path'; import { open } from '../test/ui.mjs'; import { mesurer } from '../test/mesures-ecran.mjs';
const A = process.argv.slice(2); const opt = (k, d) => { const i = A.indexOf(`--${k}`); return i >= 0 ? A[i + 1] : d; }; const D = opt('sortie', path.join(process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests', 'audit-ecrans')); fs.mkdirSync(D, { recursive: true });
const LARG = opt('largeurs', '320,360,393,430,483,540,600,700,768,820,901,1024,1180,1280,1440,1920').split(',').map(Number); const MODS = opt('modules', 'pressoir,cuverie,ops,previsions,plan,analyses,degustation,tirage,cave,degorgement,mise,intrants,hygiene,equipements,trace,registres,params').split(',');
const images = A.includes('--images'); const haut = (w) => (w < 700 ? 850 : w < 1100 ? 1100 : 900);
const { browser, page, errors } = await open({ viewport: { width: 1500, height: 950 }, mobile: true, dark: A.includes('--sombre'), jeu: 'complet' }); page.setDefaultTimeout(15000); const R = [];
const mesure = async (ecran) => { for (const w of LARG) { await page.setViewportSize({ width: w, height: haut(w) }); await page.waitForTimeout(w === LARG[0] ? 450 : 160); const L = await page.evaluate(mesurer, {}); L.forEach((x) => R.push({ ecran, w, ...x })); if (images) await page.screenshot({ path: path.join(D, `${ecran.replace(/[^a-z0-9]+/gi, '-')}-${w}.png`) }); } await page.setViewportSize({ width: 1500, height: 950 }); await page.waitForTimeout(350); };
for (const m of MODS) {
  await page.click(`#tab-${m}`); await page.waitForTimeout(700);
  if (m === 'params') { const ids = await page.locator('[data-params-item]').evaluateAll((X) => X.map((x) => x.getAttribute('data-params-item'))); for (const id of ids) { if (!(await page.locator('[data-params-item]').count())) { await page.click('#tab-params'); await page.waitForTimeout(400); } await page.locator(`[data-params-item="${id}"]`).first().click(); await page.waitForTimeout(500); await mesure(`params ${id}`); } continue; }
  const n = await page.locator('main .subtab').count(); if (!n) { await mesure(m); continue; }
  const noms = await page.locator('main .subtab').evaluateAll((X) => X.map((x) => x.innerText.trim().replace(/\s+/g, ' '))); for (let i = 0; i < n; i += 1) { const t = page.locator('main .subtab').nth(i); if (!(await t.count())) break; await t.click(); await page.waitForTimeout(450); await mesure(`${m} ${noms[i]}`); }
}
await browser.close(); fs.writeFileSync(path.join(D, 'mesures.json'), JSON.stringify(R));
const par = {}; R.forEach((x) => { const k = `${x.type} | ${x.quoi}`; const o = (par[k] = par[k] || { type: x.type, quoi: x.quoi, w: new Set(), e: new Set(), px: 0, detail: x.detail }); o.w.add(x.w); o.e.add(x.ecran); o.px = Math.max(o.px, x.px); });
const S = Object.values(par).sort((a, b) => a.type.localeCompare(b.type) || b.e.size - a.e.size); S.forEach((x) => console.log(`${x.type}\t${x.quoi}\t${x.px} px\t${[...x.w].join(',')}\t${x.e.size} écran(s) : ${[...x.e].slice(0, 3).join(' ; ')}${x.detail ? `\t${x.detail}` : ''}`)); console.log(`${R.length} mesure(s) hors règle, ${S.length} défaut(s) distinct(s)`); if (errors.length) console.log('erreurs de la page :', errors.slice(0, 5));
