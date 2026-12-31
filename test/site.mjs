// Le paquet du site servi comme chez l'hébergeur (0.208.0-alpha.1) — pour les essais du site découpé (t315) : compression, ETag et revalidation,
// règles de _headers et de _redirects (suivies avant de chercher un fichier ; page 404 du dossier demandé à la place), page rendue à la place d'un fichier absent, pannes au choix ; compte ce qui est vraiment transmis.
import fs from 'fs'; import path from 'path'; import http from 'http'; import crypto from 'crypto'; import zlib from 'zlib'; import { createRequire } from 'module';
const FERMES = createRequire(import.meta.url)('../tools/chemins-fermes.cjs'); // 0.219.0-alpha.1 : règles de _redirects lues comme l'hébergeur
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const COMPRESSE = /\.(html|m?js|css|json|webmanifest|svg|wasm)$/;
const memo = new Map(); // contenu → compressé (les mêmes fichiers reviennent d'une version à l'autre)
// { dossier, port } → { adresse, changer(dossier), pannes, journal, transmis(filtre), vider(), fermer() }
// pannes : [{ re, quoi: 'page' (page d'accueil à la place du fichier) | '404' | 'coupe' | 'muet' | 'modifie' }] ; retardMs : attente avant chaque réponse
export async function servirSite({ dossier, port }) {
  const S = { dossier, pannes: [], journal: [], retardMs: 0, relais: 503 }; const ouvertes = new Set();
  const regles = () => { const f = path.join(S.dossier, '_headers'); const R = []; if (fs.existsSync(f)) fs.readFileSync(f, 'utf8').split('\n').forEach((l) => { if (/^\S/.test(l)) R.push([new RegExp(`^${l.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`), {}]); else if (/^\s+! /.test(l)) R[R.length - 1][1][l.trim().slice(2)] = null; else if (/^\s+\S/.test(l)) { const [, k, v] = /^\s+([^:]+):\s*(.*)$/.exec(l); R[R.length - 1][1][k] = v; } }); return R; };
  const srv = http.createServer((q, r) => { setTimeout(() => {
    let p = q.url.split('?')[0]; const fr = path.join(S.dossier, '_redirects'); const regle = fs.existsSync(fr) ? FERMES.lire(fs.readFileSync(fr, 'utf8')).regle(p) : null;
    if (regle) { const absente = path.join(S.dossier, regle.vers.split('/')[1], '404.html'); const o = regle.code === 200 && fs.existsSync(absente) ? fs.readFileSync(absente) : null; S.journal.push({ p, code: o ? 404 : 200, octets: o ? o.length : 0 }); r.writeHead(o ? 404 : 200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(o || fs.readFileSync(path.join(S.dossier, 'index.html'))); return; }
    p = decodeURIComponent(p); if (p.endsWith('/')) p += 'index.html'; const panne = S.pannes.find((x) => x.re.test(p)); if (panne && panne.quoi === 'muet') return;
    const dit = (code, h, corps) => { S.journal.push({ p, code, octets: corps ? corps.length : 0 }); r.writeHead(code, h); r.end(corps); };
    if (panne && panne.quoi === '404') { dit(404, { 'Content-Type': 'text/html' }, Buffer.from('<h1>404</h1>')); return; }
    if (p.startsWith('/api/')) { dit(S.relais, { 'Content-Type': 'application/json' }, Buffer.from('{}')); return; } // relais de connexion : pas d'essai ici (405 : en service, refuse un GET)
    let f = path.join(S.dossier, p); if (!path.extname(p) && fs.existsSync(`${f}.html`)) f += '.html'; if (panne && panne.quoi === 'page') f = path.join(S.dossier, 'index.html'); if (!f.startsWith(S.dossier) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      // 0.222.0-beta.1 : fichier absent — la page 404 la plus proche en remontant les dossiers (jamais gardée), sinon la page d'accueil
      let d = path.dirname(f); while (d.startsWith(S.dossier) && !fs.existsSync(path.join(d, '404.html'))) d = path.dirname(d);
      if (d.startsWith(S.dossier)) { dit(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }, fs.readFileSync(path.join(d, '404.html'))); return; }
      f = path.join(S.dossier, 'index.html'); }
    let o = fs.readFileSync(f); if (panne && panne.quoi === 'coupe') o = o.subarray(0, Math.floor(o.length / 2)); if (panne && panne.quoi === 'modifie') o = Buffer.from(o.toString('utf8').replace(/"[^"]{3}/, '"xyz'));
    const h = { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'public, max-age=0, must-revalidate' }; regles().forEach(([re, H]) => { if (re.test(p)) Object.keys(H).forEach((k) => { if (H[k] === null) delete h[k]; else h[k] = H[k]; }); });
    const sha = crypto.createHash('sha1').update(o).digest('hex'); h.ETag = `"${sha}"`; if (q.headers['if-none-match'] === h.ETag) { dit(304, h); return; }
    if (COMPRESSE.test(f)) { if (!memo.has(sha)) memo.set(sha, zlib.gzipSync(o, { level: 6 })); o = memo.get(sha); h['Content-Encoding'] = 'gzip'; } dit(200, h, o);
  }, S.retardMs); });
  srv.on('connection', (s) => { ouvertes.add(s); s.on('close', () => ouvertes.delete(s)); }); await new Promise((ok) => srv.listen(port, ok));
  return Object.assign(S, { adresse: `http://localhost:${port}/`, changer: (d) => { S.dossier = d; }, vider: () => { S.journal.length = 0; }, transmis: (re) => S.journal.filter((x) => !re || re.test(x.p)).reduce((n, x) => n + x.octets, 0), demandes: (re) => S.journal.filter((x) => re.test(x.p)).map((x) => `${x.code} ${x.p}`), fermer: () => new Promise((ok) => { ouvertes.forEach((s) => s.destroy()); srv.close(ok); }) });
}
const sha256 = (t) => crypto.createHash('sha256').update(t).digest(); const sri = (t) => `sha256-${sha256(t).toString('base64')}`;
const ENTRE = /<!--oenotrack:debut-->([\s\S]*)<!--oenotrack:fin-->/;
// politique de la page (empreintes des scripts écrits dans la page) et repères du service worker, refaits après un changement de la page
function finir(dossier, page, sw, version) {
  const hs = [...new Set([...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'${sri(m[1])}'`))].sort().join(' '); const p = page.replace(/script-src 'self' (?:'sha256-[^']+' ?)+/, () => `script-src 'self' ${hs} `);
  fs.writeFileSync(path.join(dossier, 'index.html'), p); fs.writeFileSync(path.join(dossier, 'sw.js'), sw.replace(/const VERSION = 'oenotrack-[^']*'/, `const VERSION = 'oenotrack-${version}'`).replace(/const PAGE_EMPREINTE = '[^']*'/, () => `const PAGE_EMPREINTE = '${sha256(ENTRE.exec(p)[1]).toString('base64')}'`));
}
// version suivante fictive : ajouts = { nom du fichier d'app/ sans son empreinte: texte ajouté à la fin }
export function versionSuivante(src, dossier, version, ajouts) {
  fs.rmSync(dossier, { recursive: true, force: true }); fs.cpSync(src, dossier, { recursive: true, filter: (f) => !/\.zip$/.test(f) }); let page = fs.readFileSync(path.join(src, 'index.html'), 'utf8'); let sw = fs.readFileSync(path.join(src, 'sw.js'), 'utf8'); const changes = [];
  for (const [nom, ajout] of Object.entries(ajouts)) {
    const f = fs.readdirSync(path.join(src, 'app')).find((x) => x.replace(/-[0-9a-f]{12}\.js$/, '') === nom); const avant = fs.readFileSync(path.join(src, 'app', f), 'utf8'); const t = avant + ajout; const g = `${nom}-${sha256(t).toString('hex').slice(0, 12)}.js`;
    fs.rmSync(path.join(dossier, 'app', f)); fs.writeFileSync(path.join(dossier, 'app', g), t); changes.push(g); const m = (x) => x.split(f).join(g).split(sri(avant)).join(sri(t)); page = m(page).replace(`${sri(t)}",${Buffer.byteLength(avant)}]`, `${sri(t)}",${Buffer.byteLength(t)}]`); sw = m(sw);
  }
  finir(dossier, page, sw, version); return changes;
}
// le site d'avant la 0.208 : toute l'application dans la page (faite du fichier seul), service worker de la 0.205 (test/fixtures/site/)
export function siteDUnePage(src, dossier, { seul, modele, version }) {
  fs.rmSync(dossier, { recursive: true, force: true }); fs.cpSync(src, dossier, { recursive: true, filter: (f) => !/\.zip$|[\\/]app$|_headers$/.test(f) }); const page = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
  const corps = fs.readFileSync(seul, 'utf8').replace(/<meta http-equiv="Content-Security-Policy" content="default-src [^">]*">\n?/, '').replace(/<link rel="stylesheet" href="https:\/\/fonts[^"]+">/, '<link rel="stylesheet" href="vendor/polices/polices.css">').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/react(-dom)?@[^"]+\/umd\//g, 'vendor/');
  const L = (nom) => new RegExp(`const ${nom} = (\\[.*\\]);`).exec(fs.readFileSync(path.join(src, 'sw.js'), 'utf8'))[1]; let sw = fs.readFileSync(modele, 'utf8');
  for (const [k, v] of Object.entries({ __VERSION__: version, __EMPREINTE__: '', __COEUR__: L('COEUR'), __PAGES__: L('PAGES'), __LIBS_COEUR__: JSON.stringify(JSON.parse(L('LIBS_COEUR')).filter(([u]) => !/\/app\//.test(u))), __LIBS__: JSON.stringify(JSON.parse(L('LIBS')).filter(([u]) => !/\/app\//.test(u))) })) sw = sw.replace(k, () => v);
  finir(dossier, page.replace(ENTRE, () => `<!--oenotrack:debut-->${corps}<!--oenotrack:fin-->`), sw, version);
}
