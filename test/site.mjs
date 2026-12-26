// Le paquet du site servi comme chez l'hébergeur (0.208.0-alpha.1) — pour les essais du site découpé (t315) : compression, ETag et revalidation,
// règles de _headers, page rendue à la place d'un fichier absent, pannes au choix ; compte ce qui est vraiment transmis.
import fs from 'fs'; import path from 'path'; import http from 'http'; import crypto from 'crypto'; import zlib from 'zlib';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const COMPRESSE = /\.(html|m?js|css|json|webmanifest|svg|wasm)$/;
const memo = new Map(); // contenu → compressé (les mêmes fichiers reviennent d'une version à l'autre)
// { dossier, port } → { adresse, changer(dossier), pannes, journal, transmis(filtre), vider(), fermer() }
// pannes : [{ re, quoi: 'page' (page d'accueil à la place du fichier) | '404' | 'coupe' | 'muet' | 'modifie' }] ; retardMs : attente avant chaque réponse
export async function servirSite({ dossier, port }) {
  const S = { dossier, pannes: [], journal: [], retardMs: 0 }; const ouvertes = new Set();
  const regles = () => { const f = path.join(S.dossier, '_headers'); const R = []; if (fs.existsSync(f)) fs.readFileSync(f, 'utf8').split('\n').forEach((l) => { if (/^\S/.test(l)) R.push([new RegExp(`^${l.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`), {}]); else if (/^\s+\S/.test(l)) { const [, k, v] = /^\s+([^:]+):\s*(.*)$/.exec(l); R[R.length - 1][1][k] = v; } }); return R; };
  const srv = http.createServer((q, r) => { setTimeout(() => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const panne = S.pannes.find((x) => x.re.test(p)); if (panne && panne.quoi === 'muet') return;
    const dit = (code, h, corps) => { S.journal.push({ p, code, octets: corps ? corps.length : 0 }); r.writeHead(code, h); r.end(corps); };
    if (panne && panne.quoi === '404') { dit(404, { 'Content-Type': 'text/html' }, Buffer.from('<h1>404</h1>')); return; }
    let f = path.join(S.dossier, p); if (panne && panne.quoi === 'page') f = path.join(S.dossier, 'index.html'); if (!f.startsWith(S.dossier) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(S.dossier, 'index.html');
    let o = fs.readFileSync(f); if (panne && panne.quoi === 'coupe') o = o.subarray(0, Math.floor(o.length / 2)); if (panne && panne.quoi === 'modifie') o = Buffer.from(o.toString('utf8').replace(/"[^"]{3}/, '"xyz'));
    const h = { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'public, max-age=0, must-revalidate' }; regles().forEach(([re, H]) => { if (re.test(p)) Object.assign(h, H); });
    const sha = crypto.createHash('sha1').update(o).digest('hex'); h.ETag = `"${sha}"`; if (q.headers['if-none-match'] === h.ETag) { dit(304, h); return; }
    if (COMPRESSE.test(f)) { if (!memo.has(sha)) memo.set(sha, zlib.gzipSync(o, { level: 6 })); o = memo.get(sha); h['Content-Encoding'] = 'gzip'; } dit(200, h, o);
  }, S.retardMs); });
  srv.on('connection', (s) => { ouvertes.add(s); s.on('close', () => ouvertes.delete(s)); }); await new Promise((ok) => srv.listen(port, ok));
  return Object.assign(S, { adresse: `http://localhost:${port}/`, changer: (d) => { S.dossier = d; }, vider: () => { S.journal.length = 0; }, transmis: (re) => S.journal.filter((x) => !re || re.test(x.p)).reduce((n, x) => n + x.octets, 0), demandes: (re) => S.journal.filter((x) => re.test(x.p)).map((x) => `${x.code} ${x.p}`), fermer: () => new Promise((ok) => { ouvertes.forEach((s) => s.destroy()); srv.close(ok); }) });
}
