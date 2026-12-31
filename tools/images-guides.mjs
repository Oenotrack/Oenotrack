// Images des guides « Comment faire ? » (0.220.0-alpha.1) : une petite image de l'écran par étape, prise du jeu d'exemple (données fictives).
//   node build.mjs && node tools/images-guides.mjs [--guides=a,b] [--planche=DOSSIER] [--verifier]
// Écrit guides/<guide>-<étape>-<empreinte>.webp et src/16zazzc-guides-images-donnees.js (manifeste, lu par 16zazze-guides-images.js) ; reconstruire
// ensuite l'application. Chaque étape qui a une cible est jouée comme « Me montrer » ; l'image cadre la cible, entourée. Rien n'est réécrit quand
// l'image n'a pas changé (points comparés, écart toléré ECART). Les images que plus aucun guide ne cite sont retirées (essai complet seulement).
// --planche : une page HTML avec toutes les images et leur texte, pour les relire. --verifier : dossier, manifeste et guides concordent (sans navigateur).
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { fileURLToPath } from 'url';
const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); const DOSSIER = path.join(RACINE, 'guides'); const MANIFESTE = path.join(RACINE, 'src', '16zazzc-guides-images-donnees.js');
const opt = (n) => { const a = process.argv.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return a === undefined ? null : a.includes('=') ? a.slice(a.indexOf('=') + 1) : ''; };
const BUDGET = 8 * 1024 * 1024; // toutes les images ensemble
const FIN = 1.5; // points par pixel d'écran
const CADRE = { l: [440, 720], h: [220, 430], marge: 46 }; // zone gardée autour de la cible, en pixels d'écran
const QUALITE = 0.6; const ECART = 1.2; // écart moyen toléré, sur 255
const DATE = '2026-12-15T09:30:00'; // jour du jeu d'exemple : mêmes écrans d'une fois à l'autre

// gestes joués une fois l'étape à l'écran, pour montrer la fenêtre dont parle le texte plutôt que le bouton qui l'ouvre :
// 'guide.étape' (à partir de 1) : [[action, élément, valeur?]…, ['cadre', élément]] ; la fenêtre est refermée ensuite
const GESTES = JSON.parse(fs.readFileSync(path.join(RACINE, 'tools', 'images-guides-gestes.json'), 'utf8'));

function manifesteLire() { const m = /const GUIDES_IMAGES = (\{[\s\S]*\});\s*$/.exec(fs.readFileSync(MANIFESTE, 'utf8')); return m ? JSON.parse(m[1]) : {}; }
function manifesteEcrire(M) {
  const G = Object.keys(M).filter((g) => Object.keys(M[g]).length); const corps = G.map((g) => `${JSON.stringify(g)}:{${Object.keys(M[g]).sort((a, b) => a - b).map((n) => `"${n}":${JSON.stringify(M[g][n])}`).join(',')}}`).join(',\n');
  const t = `/* Images des guides « Comment faire ? » : généré par tools/images-guides.mjs — ne pas modifier à la main.\n   GUIDES_IMAGES[guide][étape, à partir de 0] = 'fichier|largeur|hauteur' ; fichiers dans guides/ (jamais dans la page). */\nconst GUIDES_IMAGES = {${corps ? `\n${corps}\n` : ''}};\n`;
  if (fs.readFileSync(MANIFESTE, 'utf8') !== t) fs.writeFileSync(MANIFESTE, t);
}
const cites = (M) => new Set(Object.values(M).flatMap((g) => Object.values(g).map((v) => v.split('|')[0])));
export function verifier() {
  const M = manifesteLire(); const L = fs.existsSync(DOSSIER) ? fs.readdirSync(DOSSIER).filter((f) => f !== '404.html') : []; const C = cites(M); const E = [];
  C.forEach((f) => { if (!L.includes(f)) E.push(`${f} : cité par un guide, absent de guides/`); }); let total = 0;
  L.forEach((f) => { if (!C.has(f)) E.push(`${f} : dans guides/, cité par aucun guide`); const u = fs.readFileSync(path.join(DOSSIER, f)); total += u.length; const h = /-([0-9a-f]{8})\.webp$/.exec(f); if (!h || empreinte(u) !== h[1]) E.push(`${f} : empreinte différente de son nom`); if (u.toString('latin1', 8, 12) !== 'WEBP') E.push(`${f} : pas une image webp`); });
  if (total > BUDGET) E.push(`${(total / 1048576).toFixed(1)} Mo d'images, ${BUDGET / 1048576} au plus`); return { erreurs: E, n: L.length, total };
}
const empreinte = (u) => crypto.createHash('sha256').update(u).digest('hex').slice(0, 8);
const dire = (V) => { V.erreurs.forEach((x) => console.error('✗', x)); console.log(`${V.n} images, ${(V.total / 1048576).toFixed(2)} Mo${V.erreurs.length ? '' : ' : dossier et manifeste concordent'}`); };

if (opt('verifier') !== null) { const V = verifier(); dire(V); process.exit(V.erreurs.length ? 1 : 0); }
process.env.LANG = 'fr_FR.UTF-8'; process.env.LANGUAGE = 'fr'; // dates des champs écrites jour/mois/année
const { open } = await import('../test/ui.mjs'); fs.mkdirSync(DOSSIER, { recursive: true });
const voulus = opt('guides') ? opt('guides').split(',') : null; const M = manifesteLire(); const SANS = []; const RATES = []; let ecrites = 0; let gardees = 0;
let S = null; let A = null; // session de l'application ; atelier : page vide qui convertit et compare
const fermer = async () => { if (S) await S.browser.close().catch(() => {}); S = null; };
const CONFIG = fs.readFileSync(path.join(RACINE, 'config.json'), 'utf8'); // boutons des services comme sur le site (identifiants publics)
const routes = async (route, u) => { if (!/\/config\.json/.test(u)) return false; await route.fulfill({ contentType: 'application/json', body: CONFIG }); return true; };
// guides de l'équipe : comptes fictifs et administrateur connecté, sinon l'écran n'offre que « Créer le compte administrateur »
const AVEC_COMPTES = new Set(['equipe-personne', 'cles-acces', 'sites-droits', 'mot-de-passe-oublie']); let comptes = false;
async function comptesPoser(page) {
  await page.evaluate(async () => {
    const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const h = await mdpEmpreinte('Guide-fictif-220', 1000); securiteActiver(d, { identifiant: 'admin', nom: 'Admin (fictif)', mdp: h, secours: h });
    [['quai', 'Quentin (fictif)', 'pf_quai'], ['chai', 'Odile (fictive)', 'pf_operateur'], ['bureau', 'Aline (fictive)', 'pf_administratif']].forEach(([i, n, p]) => utilisateurSave(d, { identifiant: i, nom: n, profilId: p, mdp: h, doitChanger: false }));
    localStorage.setItem('oenotrack-db-v2', JSON.stringify(d)); localStorage.removeItem('oenotrack-session'); sessionStorage.removeItem('oenotrack-session');
  });
  await page.reload(); const c = page.locator('[data-connexion]'); await c.waitFor(); await c.locator('form input').first().fill('admin'); await c.locator('input[type=password]').first().fill('Guide-fictif-220'); await c.locator('button[type=submit]').first().click(); await page.waitForSelector('main'); await page.waitForTimeout(1500);
}
async function session() {
  await fermer(); S = await open({ jeu: 'complet', https: true, routes, date: DATE, viewport: { width: 1180, height: 820 }, finesse: FIN }); const { page } = S; page.setDefaultTimeout(8000); if (comptes) await comptesPoser(page);
  await page.addStyleTag({ content: '.visite,.toast,.installer-fab{visibility:hidden!important}*{animation:none!important;transition:none!important;caret-color:transparent!important}' });
  await page.evaluate(() => { try { localStorage.setItem('oenotrack-menu-lateral', 'replie'); } catch (e) { /* ignoré */ } });
  A = await S.ctx.newPage(); await A.goto('about:blank'); return page;
}
// png → { webp, octets de comparaison } ; ancienne image comparée point par point
const convertir = (png, ancien, l, h) => A.evaluate(async ([png64, anc64, w, ht, q]) => {
  const lire = async (b64, type) => createImageBitmap(await (await fetch(`data:${type};base64,${b64}`)).blob()); const im = await lire(png64, 'image/png');
  const c = document.createElement('canvas'); c.width = w; c.height = ht; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, ht); const a = x.getImageData(0, 0, w, ht).data;
  if (anc64) { const o = await lire(anc64, 'image/webp'); if (o.width === w && o.height === ht) { const d = document.createElement('canvas'); d.width = w; d.height = ht; const y = d.getContext('2d', { willReadFrequently: true }); y.drawImage(o, 0, 0); const b = y.getImageData(0, 0, w, ht).data; let s = 0; let fort = 0; for (let i = 0; i < a.length; i += 4) { const e = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); s += e; if (e > 150) fort += 1; } return { ecart: s / (a.length * 0.75), fort: fort / (a.length / 4) }; } }
  const b = await new Promise((ok) => { c.toBlob(ok, 'image/webp', q); }); const u = new Uint8Array(await b.arrayBuffer()); let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return { webp: btoa(t) };
}, [png.toString('base64'), ancien ? ancien.toString('base64') : null, l, h, QUALITE]);
const borner = (v, [a, b]) => Math.min(b, Math.max(a, v));
async function prendre(page, cadre, id, n, prec) {
  const V = page.viewportSize(); const { x, y, w, h } = cadre; const L = Math.min(V.width, borner(w + 2 * CADRE.marge, CADRE.l)); const H = Math.min(V.height, borner(h + 2 * CADRE.marge, CADRE.h));
  const vh = Math.min(h, V.height - Math.max(0, y)); const cx = w + 40 > L ? x - 16 + L / 2 : x + w / 2; const cy = vh + 40 > H ? y - 16 + H / 2 : y + vh / 2;
  const X = Math.round(Math.min(Math.max(0, cx - L / 2), V.width - L)); const Y = Math.round(Math.min(Math.max(0, cy - H / 2), V.height - H));
  if (!cadre.sans) await page.evaluate((r) => { const d = document.createElement('div'); d.id = 'gd-anneau'; d.style.cssText = `position:fixed;z-index:99999;pointer-events:none;box-sizing:border-box;left:${r.x - 5}px;top:${r.y - 5}px;width:${r.w + 10}px;height:${r.h + 10}px;border:3px solid #C2410C;border-radius:9px`; document.body.appendChild(d); }, { x, y, w, h });
  const png = await page.screenshot({ clip: { x: X, y: Y, width: Math.round(L), height: Math.round(H) } }); await page.evaluate(() => { const d = document.getElementById('gd-anneau'); if (d) d.remove(); });
  const cle = crypto.createHash('sha256').update(png).digest('hex'); if (cle === prec) return { cle, meme: true };
  const l = Math.round(L * FIN); const ht = Math.round(H * FIN); const v = (M[id] || {})[n]; const vieux = v ? path.join(DOSSIER, v.split('|')[0]) : ''; const ancien = vieux && fs.existsSync(vieux) ? fs.readFileSync(vieux) : null;
  const r = await convertir(png, ancien, l, ht); let u; if (r.webp) u = Buffer.from(r.webp, 'base64'); else if (r.ecart <= ECART + 2.2 && r.fort < 0.004) { gardees += 1; return { cle, v }; } else u = Buffer.from((await convertir(png, null, l, ht)).webp, 'base64');
  const f = `${id}-${n + 1}-${empreinte(u)}.webp`; if (ancien && vieux !== path.join(DOSSIER, f)) fs.rmSync(vieux, { force: true }); fs.writeFileSync(path.join(DOSSIER, f), u); ecrites += 1; return { cle, v: `${f}|${l}|${ht}` };
}
const rect = (page, sel) => page.evaluate((s) => { const el = visiteCible(s); if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }, sel);
async function gestes(page, L) {
  let cadre = null;
  for (const [quoi, sel, val] of L) {
    if (quoi === 'op') { const P = page.locator('[data-nouvelle-op-panneau]'); if (!(await P.count()) || !(await P.first().isVisible())) { await page.locator('[data-nouvelle-op]').first().click(); await page.waitForTimeout(300); } if (!sel) continue; await page.locator('[data-nouvelle-op-recherche]').first().fill(sel); await page.waitForTimeout(250); const bons = page.locator('[data-nouvelle-op-trouves] button').filter({ hasText: sel }); const T = (await bons.allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim()); const i = T.reduce((m, x, j) => (x.length < T[m].length ? j : m), 0); await bons.nth(i).click(); await page.waitForTimeout(600); continue; }
    if (quoi === 'ouvrir' && (await page.locator(val).count())) continue; // déjà ouvert
    const el = sel ? page.locator(sel).filter({ visible: true }).first() : null;
    if (quoi === 'clic' || quoi === 'ouvrir') await el.click(); else if (quoi === 'texte') await el.fill(val); else if (quoi === 'choix') await el.selectOption(val); else if (quoi === 'touche') await page.keyboard.press(val);
    else if (quoi === 'cadre') { await el.evaluate((e) => e.scrollIntoView({ block: e.getBoundingClientRect().height > window.innerHeight * 0.5 ? 'start' : 'center' })); await page.waitForTimeout(150); const b = await el.boundingBox(); cadre = b ? { x: b.x, y: b.y, w: b.width, h: b.height, sans: val === 'sans' } : null; }
    await page.waitForTimeout(quoi === 'cadre' ? 60 : 450);
  }
  return cadre;
}
// fenêtres ouvertes par un geste : refermées sans rien enregistrer
async function refermer(page, avant) {
  for (let i = 0; i < 8; i += 1) {
    const d = page.locator('[data-cfm-ok]'); if (await d.count()) { await d.first().click(); await page.waitForTimeout(250); continue; }
    if ((await page.locator('.overlay').count()) <= avant) break;
    await page.evaluate(() => { const o = [...document.querySelectorAll('.overlay')].pop(); const b = o && [...o.querySelectorAll('.sheet-h button,.sheet-f button,button')].find((x) => /(Fermer|Annuler)$/.test(x.textContent.trim()) || /Fermer/.test(x.getAttribute('aria-label') || '')); if (b) b.click(); }); await page.waitForTimeout(300);
  }
  await page.evaluate(() => { const m = document.querySelector('.ctxmenu,[role=menu],[data-tab-menu]'); if (m) ['pointerdown', 'mousedown', 'mouseup', 'click'].forEach((t) => document.body.dispatchEvent(new MouseEvent(t, { bubbles: true }))); }); await page.waitForTimeout(80);
}
comptes = !!voulus && voulus.every((x) => AVEC_COMPTES.has(x)); let page = await session();
const tous = await page.evaluate(() => GUIDES.map((g) => ({ id: g.id, titre: g.titre, theme: g.theme, etapes: g.etapes.map((e) => ({ titre: e.titre, texte: e.texte, cible: e.cible || '' })) }))); const L = tous.filter((g) => !voulus || voulus.includes(g.id));
for (const g of L) {
  const t0 = Date.now(); if (comptes !== AVEC_COMPTES.has(g.id)) { comptes = !comptes; page = await session(); }
  try {
    const ouvrirGuide = async () => { await page.evaluate((id) => { window.location.hash = `guide=${id}`; }, g.id); await page.waitForSelector(`[data-guide="${g.id}"]`, { timeout: 5000 }); }; await ouvrirGuide();
    const vus = await page.evaluate(() => [...document.querySelectorAll('[data-guide-montrer]')].map((b) => b.closest('[data-guide-etape]').querySelector('.font-semibold').textContent)); const rangs = vus.map((t) => g.etapes.findIndex((e) => e.titre === t));
    if (!rangs.length) { SANS.push(`${g.id} : rien à montrer`); continue; }
    await page.evaluate(() => document.querySelector('[data-guide-montrer-tout]').click()); const N = {}; let prec = ''; const dejaVues = new Set();
    // étapes dans l'ordre ; celles que « Me montrer » ne joue pas (sans cible) gardent l'écran de l'étape d'avant, et n'ont d'image que par un geste
    let k = -1; const la = (j, ms) => page.waitForSelector(`.visite[data-visite="${j + 1}"] [data-visite-suivant]`, { timeout: ms, state: 'attached' });
    // un geste a pu refermer la visite (« retour » d'un menu) : application rouverte, guide avancé jusqu'à l'étape
    const suivre = async () => { try { await la(k, 6000); } catch (err) { page = await session(); await ouvrirGuide(); await page.evaluate(() => document.querySelector('[data-guide-montrer-tout]').click()); for (let j = 0; j < k; j += 1) { await la(j, 6000); await avancer(); } await la(k, 6000); } await page.waitForTimeout(260); }; const avancer = async () => { if (!(await page.locator('.visite [data-visite-suivant]').count())) return; await page.evaluate(() => document.querySelector('[data-visite-suivant]').click()); await page.waitForTimeout(100); };
    for (let n = 0; n < g.etapes.length; n += 1) {
      const e = g.etapes[n]; const G = GESTES[`${g.id}.${n + 1}`]; const jouee = rangs.includes(n); if (!jouee && (!G || k < 0)) { if (G) RATES.push(`${g.id}.${n + 1} : geste avant la première étape montrée`); continue; }
      if (jouee) { if (k >= 0) await avancer(); k += 1; await suivre(); }
      const deja = dejaVues.has(e.cible); dejaVues.add(e.cible); // une même cible n'est montrée qu'une fois par guide
      if ((!G && deja) || (G && !G.length)) continue; // [] : étape laissée sans image
      let cadre = null; const avant = await page.locator('.overlay').count();
      if (G) { await page.evaluate(() => { document.querySelectorAll('.visite').forEach((v) => { v.style.display = 'none'; }); }); try { cadre = await gestes(page, G); } catch (err) { RATES.push(`${g.id}.${n + 1} : geste — ${String(err.message).split('\n').slice(0, 1)} ${(/waiting for (.*)/.exec(err.message) || [])[1] || ''}`); } }
      if (!cadre && jouee) cadre = await page.evaluate(() => (document.querySelector('[data-visite-sans-cible]') ? null : 1)) ? await rect(page, e.cible) : null;
      if (!cadre || cadre.w < 4) SANS.push(`${g.id}.${n + 1} ${e.titre}`); else { const r = await prendre(page, cadre, g.id, n, prec); prec = r.cle; if (!r.meme) N[n] = r.v; }
      if (G) { await refermer(page, avant); await page.evaluate(() => { document.querySelectorAll('.visite').forEach((v) => { v.style.display = ''; }); }); }
    }
    await avancer();
    const vieilles = Object.values(M[g.id] || {}).map((v) => v.split('|')[0]).filter((f) => !Object.values(N).some((v) => v.startsWith(`${f}|`))); vieilles.forEach((f) => fs.rmSync(path.join(DOSSIER, f), { force: true })); M[g.id] = N;
    await page.waitForSelector(`[data-guide="${g.id}"]`, { timeout: 5000 }); await page.keyboard.press('Escape'); await page.waitForTimeout(200); if (await page.locator('.overlay').count()) page = await session(); console.log(`${g.id} : ${Object.keys(N).length} image(s) (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  } catch (err) { if (process.env.IMAGES_DEBUG) await page.screenshot({ path: `${process.env.IMAGES_DEBUG}/${g.id}.png` }); RATES.push(`${g.id} : ${String(err.message).split('\n')[0]}`); console.log('✗', g.id, String(err.message).split('\n')[0]); page = await session(); }
}
await fermer(); if (!voulus) { Object.keys(M).forEach((id) => { if (!tous.some((g) => g.id === id)) delete M[id]; }); const C = cites(M); fs.readdirSync(DOSSIER).forEach((f) => { if (!C.has(f)) fs.rmSync(path.join(DOSSIER, f)); }); }
manifesteEcrire(M); if (SANS.length) console.log(`\nSans image (rien à montrer) :\n  ${SANS.join('\n  ')}`); if (RATES.length) console.log(`\nÀ revoir :\n  ${RATES.join('\n  ')}`);
if (opt('planche')) { // relecture : chaque texte face à son image
  const D = opt('planche'); fs.mkdirSync(D, { recursive: true }); const h = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  fs.writeFileSync(path.join(D, 'planche.html'), `<!doctype html><meta charset="utf-8"><style>body{font:14px sans-serif;margin:16px}section{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}article{border:1px solid #999;padding:8px}img{max-width:100%}</style>${L.map((g) => `<h2 id="${g.id}">${h(g.titre)} (${g.id})</h2><section>${g.etapes.map((e, i) => { const v = (M[g.id] || {})[i]; return `<article><b>${i + 1}. ${h(e.titre)}</b><p>${h(e.texte)}</p>${v ? `<img src="file://${path.join(DOSSIER, v.split('|')[0])}">` : '<i>sans image</i>'}</article>`; }).join('')}</section>`).join('')}`);
}
console.log(`\n${ecrites} image(s) écrite(s), ${gardees} inchangée(s)`); dire(verifier());
