// 1.0.0-beta.2 (a) : ce qui entre et ce qui sort — « Comment faire ? » (une question ordinaire n'emporte pas l'échange fait avec les données de la cave),
// tableur dont une case est remplie tout en bas (lu aussitôt, rien de perdu), fichier texte et fiche démesurés (la page répond), rapport enregistré en page
// web (sa règle de sécurité, son affichage), anglais, téléphone. Service d'IA simulé, aucun réseau. Données fictives (jeu d'exemple).
import { open } from './ui.mjs'; import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire(import.meta.url); const OUTILS = process.env.OENOTRACK_OUTILS || '/opt/npm-tools/node_modules'; const XLSX = require(`${OUTILS}/xlsx`); const JSZip = require(`${OUTILS}/jszip`); const xlsxVrai = fs.readFileSync(`${OUTILS}/xlsx/dist/xlsx.full.min.js`, 'utf8');
const SC = process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'; fs.mkdirSync(`${SC}/shots`, { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 1200) : ''); };
const w = (p, ms = 400) => p.waitForTimeout(ms); const txt = async (l) => ((await l.count()) ? (await l.first().innerText()).replace(/\s+/g, ' ') : ''); const ov = (p) => p.locator('.overlay').last();
const IA = { fournisseur: 'anthropic', cles: { anthropic: 'sk-ant-essai' }, modeles: { anthropic: 'modele-essai' }, usages: { aideDonnees: true }, consentements: {} };
const init = (lg) => `try { if (!localStorage.getItem('oenotrack-ia')) localStorage.setItem('oenotrack-ia', ${JSON.stringify(JSON.stringify(IA))}); ${lg ? `localStorage.setItem('oenotrack-langue', '${lg}');` : ''} } catch (e) {}`;
const envois = []; let secret = 'XX'; const contenu = (b) => (b.messages || []).map((m) => (typeof m.content === 'string' ? m.content : (m.content || []).map((c) => c.text || '').join('\n'))).join('\n');
const routes = async (route, u) => {
  if (u.includes('xlsx')) { await route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: xlsxVrai }); return true; }
  if (!u.startsWith('https://api.anthropic.com/')) return false; const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; if (route.request().method() === 'OPTIONS') { await route.fulfill({ status: 204, headers: H }); return true; }
  const t = contenu(JSON.parse(route.request().postData() || '{}')); envois.push(t); const avec = /jointes avec son accord/.test(t);
  const r = { reponse: avec ? `Le lot ${secret} compte 4 321 litres.` : `Réponse ordinaire n° ${envois.length}.`, etapes: [], sources: [], suffisant: true, chercher: [], donnees: false };
  await route.fulfill({ contentType: 'application/json', headers: H, body: JSON.stringify({ content: [{ type: 'text', text: JSON.stringify(r) }], stop_reason: 'end_turn' }) }); return true;
};
const question = async (page, q, n, avec) => {
  await ov(page).locator('[data-guides-recherche]').fill(q); await w(page, 250); if (avec) await page.locator('[data-aide-joindre] input').check(); await page.locator('[data-ia-bouton="aide"]').click();
  if (avec) { await page.waitForSelector('[data-ia-apercu="aideDonnees"]'); await ov(page).locator('button', { hasText: /Envoyer|Send/ }).first().click(); } await page.waitForSelector(`[data-aide-echange="${n}"]`, { timeout: 20000 }); await w(page, 200);
};
const suite = async (viewport, lg, mobile) => {
  const { browser, page, errors } = await open({ init: init(lg), routes, jeu: 'complet', viewport, ...(mobile ? { mobile: true } : {}) }); page.setDefaultTimeout(15000); const nom = `${lg || 'français'}, ${viewport.width} px`; envois.length = 0;
  secret = await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const P = Object.values(replay(JSON.parse(JSON.stringify(d))).portions).filter((x) => x.vol > 100); return d.lots.find((l) => P.some((x) => x.lotId === l.id) && /\d/.test(l.code)).code; });
  if (mobile) { await page.locator('[data-barre-basse-item="menu"]').click(); await w(page); await page.locator('[data-menu-aide]').click(); } else await page.locator('[data-aide-bouton]').first().click(); await w(page);
  const Q = lg === 'en' ? ['How do I print a label?', `What is left in lot ${secret}?`, 'How do I record a transfer?', `And lot ${secret}, which tank?`] : ['Comment imprimer une étiquette ?', `Combien reste-t-il dans le lot ${secret} ?`, 'Comment enregistrer un transfert ?', `Et le lot ${secret}, dans quelle cuve ?`];
  await question(page, Q[0], 0); await question(page, Q[1], 1, true); const n = envois.length; ok(`1. ${nom} : question avec les données, après l’aperçu — le lot est joint, la réponse s’en sert`, envois[n - 1].includes(secret) && (await txt(page.locator('[data-aide-echange="1"]'))).includes('4 321'), envois.length);
  await question(page, Q[2], 2); const e2 = envois.slice(n).join('\n'); ok(`1. ${nom} : la question ordinaire qui suit ne dit rien du lot ni de la réponse d’avant ; l’échange ordinaire, lui, suit`, e2.length > 200 && !e2.includes(secret) && !/4 321/.test(e2) && e2.includes(Q[0]), e2.slice(0, 900));
  await question(page, Q[3], 3, true); const e3 = envois[envois.length - 1]; ok(`1. ${nom} : une nouvelle question qui joint les données garde toute la suite`, /4 321/.test(e3) && e3.includes(Q[1]), e3.slice(0, 600)); ok(`1. ${nom} : aucune erreur`, !errors.length, errors.slice(0, 3)); await browser.close();
};
await suite({ width: 1360, height: 950 }); await suite({ width: 412, height: 900 }, 'en', true);

/* ---------- fichiers ---------- */
{
  const { browser, ctx, page, errors } = await open({ routes, viewport: { width: 1400, height: 1100 }, jeu: 'complet' }); page.setDefaultTimeout(20000);
  const ENT = ['Dossier', 'Echantillon', 'Client', 'Matrice', 'Date réception', 'Identification', 'Méthode', 'Paramètre', 'Résultat', 'Unité', 'Référence client']; const L = (par, res, u) => ['FX-1', '26FX000101', 'CLFX', 'vin', '12/12/2026', 'CUVE FICTIVE', 'fx1', par, res, u, 'REF-1'];
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([ENT, L('pH', '3,21', ''), L('so2total', '42', 'mg/L')]), 'RapportTableur'); const z = await JSZip.loadAsync(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })); const fx = 'xl/worksheets/sheet1.xml'; let s = await z.file(fx).async('string');
  s = s.replace('</sheetData>', '<row r="1048576"><c r="XFD1048576" t="inlineStr"><is><t>fin</t></is></c></row></sheetData>').replace(/<dimension[^>]*>/, '<dimension ref="A1:XFD1048576"/>'); z.file(fx, s); const f1 = `${SC}/labo-fictif-366.xlsx`; fs.writeFileSync(f1, await z.generateAsync({ type: 'nodebuffer' }));
  await page.click('#tab-analyses'); await w(page, 600); const t0 = Date.now(); await page.setInputFiles('input[aria-label="Bulletins d’analyses à importer"]', f1); const rev = page.locator('[data-bulletin-revue]'); await rev.waitFor({ timeout: 30000 }).catch(() => {}); const ms = Date.now() - t0; const tR = await txt(rev);
  ok('2. bulletin en tableur, une case remplie à la dernière ligne et à la dernière colonne : lu, les valeurs sont là', (await rev.count()) === 1 && /CUVE FICTIVE|26FX000101|REF-1/.test(`${tR} ${await rev.locator('input').evaluateAll((x) => x.map((y) => y.value).join(' '))}`) && ms < 20000, [ms, tR.slice(0, 500)]); await page.screenshot({ path: `${SC}/shots/t366-bulletin.png` }); await page.keyboard.press('Escape'); await w(page);
  const g = await page.evaluate(async () => { const f = (n, x) => new File([x], n, { type: 'text/plain' }); const t1 = performance.now(); const a = await gardeFichier(f('note.txt', `${'<!---->'.repeat(600)}x`), 'document'); const b = await gardeFichier(f('page.txt', `${'<!---->'.repeat(300)}<script>1</script>`), 'document'); const c = fdsAnalyser(`FICHE DE DONNEES DE SECURITE\nversion${' '.repeat(30000)}x\n`); return { ms: performance.now() - t1, a: a.v.statut, b: b.v.statut, c: !!c }; });
  ok('2. fichier texte plein de commentaires, fiche pleine d’espaces : la page répond ; une page web cachée derrière des commentaires reste refusée', g.ms < 3000 && g.a === 'ok' && g.b === 'refuse' && g.c, g);
  // rapport enregistré en page web
  await page.click('#tab-cave'); await w(page, 600); await page.locator('[data-imprimer-liste]').first().click(); await w(page, 600);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), ov(page).locator('button', { hasText: '⬇ HTML' }).click()]); const f2 = `${SC}/t366-rapport.html`; await dl.saveAs(f2); const h = fs.readFileSync(f2, 'utf8');
  const p2 = await ctx.newPage(); const plaintes = []; p2.on('console', (m) => { if (/Content Security Policy|Refused/i.test(m.text())) plaintes.push(m.text()); }); await p2.setContent(h); await w(p2, 500);
  const vu = await p2.evaluate(() => { const r = document.querySelector('.report'); const c = r && r.querySelector('table th'); let prog = false; try { const s2 = document.createElement('script'); s2.textContent = 'window.__passe = 1'; document.body.appendChild(s2); prog = !!window.__passe; } catch (e) { /* refusé */ } return { texte: r ? r.innerText.length : 0, large: r ? r.getBoundingClientRect().width : 0, style: c ? getComputedStyle(c).borderBottomWidth : '', police: r ? getComputedStyle(document.body).fontFamily : '', prog }; });
  ok('3. rapport enregistré en page web : il s’affiche avec ses styles, et aucun programme ne peut s’y exécuter', /http-equiv="Content-Security-Policy" content="default-src 'none'/.test(h) && vu.texte > 100 && vu.large > 300 && /Barlow/.test(vu.police) && !vu.prog, vu);
  ok('3. … ses propres styles et images ne sont pas refusés', plaintes.filter((x) => !/script/i.test(x)).length === 0, plaintes.slice(0, 3)); await p2.screenshot({ path: `${SC}/shots/t366-rapport.png` }); await p2.close(); ok('fichiers : aucune erreur', !errors.length, errors.slice(0, 3)); await browser.close();
}
console.log(ko ? `\n${ko} ÉCHEC(S)` : '\nt366 : tout est bon'); process.exit(ko ? 1 : 0);
