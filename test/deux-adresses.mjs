// Les deux adresses officielles servies depuis le paquet (dist/web/oenotrack-web) dans un vrai navigateur, avec leurs vrais noms et les en-têtes de
// _headers (0.220.0-beta.1) — pour t341. Aucun appel au réseau : tout est rendu par Playwright.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const require = createRequire(import.meta.url); const NM = process.env.OENOTRACK_OUTILS || '/opt/npm-tools/node_modules'; const { chromium } = require(`${NM}/playwright`);
const WEB = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'dist', 'web', 'oenotrack-web');
export const NOUVELLE = 'https://oenotrack.fr'; export const ANCIENNE = 'https://oenotrack.pages.dev';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
// règles de _headers, comme l'hébergeur : dans l'ordre, « ! Nom » retire ce qui précède
function regles() { const R = []; fs.readFileSync(path.join(WEB, '_headers'), 'utf8').split('\n').forEach((l) => { if (/^\S/.test(l)) R.push([new RegExp(`^${l.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`), []]); else if (/^\s+\S/.test(l)) R[R.length - 1][1].push(l.trim()); }); return R; }
export async function navigateur() { return chromium.launch(); }
// S = { active, panne (la nouvelle adresse répond 521), appels: [] }
export async function contexte(browser, S, o = {}) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: o.viewport || { width: 1280, height: 900 }, isMobile: !!o.mobile, hasTouch: !!o.mobile, locale: o.locale || 'fr-FR', colorScheme: o.sombre ? 'dark' : 'light' }); const R = regles(); S.appels = [];
  await ctx.route('**/*', async (route) => {
    const u = new URL(route.request().url()); S.appels.push(u.href); if (u.origin === 'https://ailleurs.exemple') return route.fulfill({ contentType: 'text/html', body: '<title>x</title>' });
    if (u.origin !== NOUVELLE && u.origin !== ANCIENNE) return route.abort(); if (u.origin === NOUVELLE && S.panne) return route.fulfill({ status: 521, contentType: 'text/plain', body: 'error code: 521' });
    let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html'; let f = path.join(WEB, p); if (!path.extname(f) && fs.existsSync(`${f}.html`)) f += '.html'; if (!fs.existsSync(f)) f = path.join(WEB, 'index.html');
    const h = { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }; R.forEach(([re, L]) => { if (re.test(u.pathname)) L.forEach((l) => { if (l.startsWith('! ')) delete h[l.slice(2).toLowerCase()]; else { const i = l.indexOf(':'); h[l.slice(0, i).toLowerCase()] = l.slice(i + 1).trim(); } }); });
    let body = fs.readFileSync(f); if (path.basename(f) === 'config.json') { const c = JSON.parse(body.toString('utf8')); c.adresse = { active: !!S.active }; body = Buffer.from(JSON.stringify(c)); }
    return route.fulfill({ headers: h, body });
  });
  await ctx.addInitScript((x) => { window.__oenotrackTests = true; if (x.etape) window.__versionEtape = x.etape; if (x.vu) { try { if (!localStorage.getItem('oenotrack-accueil')) localStorage.setItem('oenotrack-accueil', 'vu'); } catch (e) { /* page sans stockage */ } } }, { etape: o.etape || '', vu: !o.accueil });
  return ctx;
}
export const pret = (p) => p.waitForFunction(() => typeof coffrePret === 'function' && document.querySelector('.topbar, .accueil, [data-passage], [data-demenagee], .login-card'), null, { timeout: 60000 });
// base « de l'exploitation » fictive : le jeu d'exemple sans sa marque, avec ses documents ; secu : identifiants activés (mot de passe fictif)
export async function semer(p, o = {}) {
  await p.waitForFunction(async () => (await docKeys()).length >= 6, null, { timeout: 30000 }).catch(() => null);
  await p.evaluate(async (x) => {
    const d = normalizeDb(exempleDonnees()); d.meta.exemple = false; if (x.lots) d.lots = d.lots.slice(0, x.lots);
    if (x.secu) { const r = securiteActiver(d, { identifiant: 'chef', nom: 'Chef fictif', mdp: await mdpEmpreinte('Vigne-Fictive-2026', 1000) }); if (!r.ok) throw new Error(r.msg); }
    await exempleDocsPoser(d); coffreEcrire(STORAGE_KEY, JSON.stringify(normalizeDb(d))); await coffreAttendre();
  }, o);
}
