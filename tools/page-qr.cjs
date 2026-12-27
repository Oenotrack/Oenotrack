#!/usr/bin/env node
// Page des étiquettes QR (0.209.0-alpha.1) : qr.html, servie à côté d'Œnotrack en ligne. Une seule page sans bibliothèque ni appel au réseau : la
// lecture du QR est celle d'Œnotrack (src/10ba-qr-fiche.js, entre QR-PAGE-DEBUT et QR-PAGE-FIN), l'affichage tools/page-qr-modele.{html,css,js},
// les pictogrammes ceux du SGH (src/16ci-pictos-officiels-donnees.js, coordonnées arrondies). Politique de contenu : ni réseau, ni image, ni
// autre script que le sien (empreinte), aucun HTML écrit depuis du texte (Trusted Types). Les mêmes sources redonnent les mêmes octets.
// Usage : node tools/page-qr.cjs [fichier]   (par défaut dist/qr.html ; appelé par tools/paquet-web.py)
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const dir = path.join(__dirname, '..'); const lire = (...x) => fs.readFileSync(path.join(dir, ...x), 'utf8');
const OUTILS = process.env.OENOTRACK_OUTILS || '/opt/npm-tools/node_modules'; const LIMITE_KO = 90;
const stop = (m) => { throw new Error(`page des étiquettes QR : ${m}`); };
function format() {
  const s = lire('src', '10ba-qr-fiche.js'); const a = s.indexOf('/*QR-PAGE-DEBUT*/'); const b = s.indexOf('/*QR-PAGE-FIN*/'); if (a < 0 || b < a) stop('repères QR-PAGE introuvables dans src/10ba-qr-fiche.js'); return s.slice(a, b);
}
// dessin → [viewBox, [[élément, attributs, enfants?]]] : seulement des formes et des attributs de dessin
const FORMES = new Set(['g', 'path', 'ellipse', 'circle', 'rect', 'polygon']); const ATTRIBUTS = new Set(['d', 'fill', 'stroke', 'stroke-width', 'stroke-linejoin', 'stroke-linecap', 'stroke-miterlimit', 'fill-rule', 'transform', 'cx', 'cy', 'rx', 'ry', 'r', 'x', 'y', 'width', 'height', 'points']);
// « .5.3 » vaut deux nombres : un espace les garde séparés une fois arrondis ; un arc (drapeaux collés) ne s'arrondit pas ainsi
function arrondir(v, dec, code) {
  if (/^[Mm]/.test(v.trim()) && /[Aa]/.test(v) && /\.\d/.test(v)) stop(`${code} : arc dans un dessin`);
  return v.replace(/-?\d*\.\d+/g, (x, i) => { const t = String(Number(Number(x).toFixed(dec))); return i && /[\d.]/.test(v[i - 1]) && !t.startsWith('-') ? ` ${t}` : t; }).trim();
}
function pictos() {
  const P = new Function(`${lire('src', '16ci-pictos-officiels-donnees.js')}\nreturn PICTOS_SGH_OFFICIELS;`)(); const R = {};
  Object.keys(P).sort().forEach((code) => {
    const L = []; const pile = [L]; const dec = Number(P[code].vb.split(' ')[2]) > 2000 ? 0 : 1; const re = /<(\/?)([a-z]+)((?:\s+[\w-]+="[^"]*")*)\s*(\/?)>/g; let m; let vu = 0;
    while ((m = re.exec(P[code].svg))) {
      if (P[code].svg.slice(vu, m.index).trim()) stop(`${code} : contenu inattendu`); vu = m.index + m[0].length; if (m[1]) { pile.pop(); continue; } if (!FORMES.has(m[2])) stop(`${code} : élément « ${m[2]} » refusé`);
      const A = {}; for (const [, k, v] of m[3].matchAll(/([\w-]+)="([^"]*)"/g)) { if (!ATTRIBUTS.has(k) || /url|script|&/i.test(v)) stop(`${code} : attribut « ${k} » refusé`); A[k] = k === 'transform' ? v : arrondir(v, dec, code); }
      const E = [m[2], A]; pile[pile.length - 1].push(E); if (!m[4]) { E.push([]); pile.push(E[2]); }
    }
    if (pile.length !== 1 || P[code].svg.slice(vu).trim() || !L.length) stop(`${code} : dessin mal formé`); R[code] = [P[code].vb, L];
  });
  return R;
}
function construire() {
  const modele = lire('tools', 'page-qr-modele.js'); if (modele.split('__FORMAT__').length !== 2 || modele.split('__PICTOS__').length !== 2) stop('repères du modèle attendus une fois');
  const esbuild = require(path.join(OUTILS, 'esbuild')); const js = modele.replace('__FORMAT__', () => format()).replace('__PICTOS__', () => JSON.stringify(pictos()));
  const script = esbuild.transformSync(js, { loader: 'js', target: 'es2019', legalComments: 'none', charset: 'utf8', minify: true }).code.trim(); const style = esbuild.transformSync(lire('tools', 'page-qr-modele.css'), { loader: 'css', minify: true, charset: 'utf8' }).code.trim();
  if (/<\/script|<!--/i.test(script) || /<\//.test(style)) stop('balise dans le programme ou les styles');
  if (/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function|fetch\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|importScripts|\bimport\(/.test(script)) stop('écriture de HTML ou appel au réseau dans le programme');
  const h = (t) => `'sha256-${crypto.createHash('sha256').update(t, 'utf8').digest('base64')}'`;
  const csp = `default-src 'none'; script-src ${h(script)}; style-src ${h(style)}; img-src data:; base-uri 'none'; form-action 'none'; require-trusted-types-for 'script'; trusted-types 'none'`;
  const icone = `data:image/svg+xml,${encodeURIComponent(lire('branding', 'icones', 'web', 'favicon.svg').replace(/<!--[\s\S]*?-->|<\?xml[^>]*>/g, '').replace(/\s+/g, ' ').trim()).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%22/g, "'")}`;
  const V = { CSP: csp, ICONE: icone, STYLE: style, SCRIPT: script }; const page = lire('tools', 'page-qr-modele.html').replace(/__(CSP|ICONE|STYLE|SCRIPT)__/g, (_, k) => V[k]);
  const ko = Buffer.byteLength(page, 'utf8') / 1024; if (ko > LIMITE_KO) stop(`${ko.toFixed(0)} Ko, plus que ${LIMITE_KO} Ko`); return page;
}
if (require.main === module) {
  const sortie = path.resolve(process.argv[2] || path.join(dir, 'dist', 'qr.html')); const page = construire(); fs.mkdirSync(path.dirname(sortie), { recursive: true }); fs.writeFileSync(sortie, page);
  console.log(`page des étiquettes QR : ${path.basename(sortie)}, ${(Buffer.byteLength(page, 'utf8') / 1024).toFixed(0)} Ko`);
}
module.exports = { construire, format, pictos };
