// Traductions sans usage (0.219.0-alpha.1, audit L7-16) : lignes et motifs des tables src/17…-trad-*.js que plus aucun texte ne demande.
//   node tools/traductions-sans-usage.cjs              nombres et liste
//   node tools/traductions-sans-usage.cjs --retirer    retire les seules lignes « sûres » de leurs tables (relire git diff, puis essais)
// Un texte français peut arriver à l'écran de bien des façons : écrit tel quel, composé (« 3 marc(s) validé(s) »), gardé dans une vieille base
// (nom d'une opération, note, résumé), écrit par une version antérieure encore ouverte sur un autre appareil, ou lu dans une ancienne note de
// version. La règle est donc de garder dans le doute. Une ligne n'est dite sans usage que si :
//   1. aucun texte relevé dans src/ (toutes familles, toutes formes d'un pluriel ou d'un choix — tools/textes-a-traduire.cjs) n'est ce texte ;
//   2. elle contient au moins un mot de quatre lettres, ou au moins trois suites de deux mots, qu'on ne trouve NULLE PART : ni dans le programme, ses
//      données et ses anciennes notes, ni dans les essais et leurs bases, ni dans aucun moteur gelé des versions d'avant.
// Une ou deux suites introuvables : « à relire », jamais retirée par l'outil — une phrase faite de deux morceaux écrits à part en a une à la jointure
// (« Trop facile à deviner : … Prenez plutôt… »). Les accords (s, e, es, x) ne comptent pas.
// Relevé du 31/12/2026 : 5 081 traductions ne sont pas écrites telles quelles dans le programme, mais une soixantaine seulement sont sûrement mortes
// (0,2 %). Les retirer change toutes les tranches de langue du site (tools/site-fichiers.cjs) : chaque appareil les retélécharge toutes une fois.
// À faire donc le jour où ces tables changent de toute façon, pas pour elles-mêmes.
const fs = require('fs'); const path = require('path');
const A = require('./textes-a-traduire.cjs'); const RAC = path.join(__dirname, '..');
const racineMot = (m) => (m.length > 4 ? m.replace(/(?:es|s|e|x)$/, '') : m);
const mots = (t) => (String(t).normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).map(racineMot);
// morceaux d'une clé entre ses valeurs ({a}) : seuls des mots voisins dans le même morceau forment une suite
const morceaux = (cle) => cle.split(/\{[a-j]\}/).map(mots).filter((m) => m.length);
function tables() { return fs.readdirSync(A.SRC).filter(A.estTable).filter((f) => /-trad-|^17c-/.test(f)).sort(); }
// lignes d'une table avec leur place dans le fichier : { fichier, cle, motif, debut, fin }
function lignes(f) {
  const s = fs.readFileSync(path.join(A.SRC, f), 'utf8'); const { ts } = A; const sf = ts.createSourceFile(f, s, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS); const R = [];
  const tableau = (n, motif) => n.elements.forEach((e) => { if (ts.isArrayLiteralExpression(e) && e.elements[0] && (ts.isStringLiteral(e.elements[0]) || ts.isNoSubstitutionTemplateLiteral(e.elements[0]))) R.push({ fichier: f, cle: e.elements[0].text, motif, debut: e.getStart(sf), fin: e.end }); });
  const v = (n) => {
    if (ts.isCallExpression(n) && /^TRAD_(TABLE|MOTIFS)\.push$/.test(n.expression.getText(sf))) { n.arguments.forEach((a) => { const x = ts.isSpreadElement(a) ? a.expression : a; if (ts.isArrayLiteralExpression(x)) tableau(ts.isSpreadElement(a) ? x : { elements: [x] }, /MOTIFS/.test(n.expression.getText(sf))); }); return; }
    if (ts.isVariableDeclaration(n) && /^TRAD_(TABLE|MOTIFS)$/.test(n.name.getText(sf)) && n.initializer && ts.isArrayLiteralExpression(n.initializer)) { tableau(n.initializer, /MOTIFS/.test(n.name.getText(sf))); return; }
    ts.forEachChild(n, v);
  }; v(sf); return { s, R };
}
const fichiersDe = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? (x.name === 'anciennes' ? [] : fichiersDe(path.join(d, x.name))) : [path.join(d, x.name)])) : []);
// un moteur gelé contient aussi ses propres tables de traduction : elles ne disent pas qu'un texte s'affiche
const tablesGelees = () => { const V = JSON.parse(fs.readFileSync(path.join(RAC, 'test', 'moteurs-geles', 'versions.json'), 'utf8')); const T = new Set(); const P = new Set(); Object.values(V).forEach((x) => Object.entries(x).forEach(([f, h]) => (/^17[a-z0-9]*-trad(uctions)?[-.]/.test(f) ? T : P).add(h))); P.forEach((h) => T.delete(h)); return T; };
// tout ce qui a pu porter un texte français : programme, page, essais et bases, moteurs gelés, pages du site, modèle de l'aide
const corpus = () => { const G = tablesGelees(); return [...fs.readdirSync(A.SRC).filter((f) => !A.estTable(f) || f === '17b-langues.js').map((f) => path.join(A.SRC, f)), ...fichiersDe(path.join(RAC, 'test')).filter((f) => /\.(m?js|json|txt|csv|html|xml|webmanifest)$/.test(f) && !G.has(path.basename(f, '.js'))), ...fichiersDe(path.join(RAC, 'tools')).filter((f) => /\.(m?js|cjs|py|html)$/.test(f))]; };
const SUITES = 3;
function analyser() {
  const T = tables().map((f) => ({ f, ...lignes(f) })); const toutes = T.flatMap((x) => x.R);
  const releves = new Set(); fs.readdirSync(A.SRC).filter((f) => /\.jsx?$/.test(f) && !A.estTable(f)).forEach((f) => { try { A.extraire(path.join(A.SRC, f)).forEach((x) => releves.add(x.t)); } catch (e) { throw new Error(`${f} : ${e.message}`); } });
  const C = toutes.filter((x) => !releves.has(x.cle.replace(/\u00a0/g, ' ').trim())).map((x) => ({ ...x, M: morceaux(x.cle) })).filter((x) => x.M.length);
  const M1 = new Set(); const M2 = new Set(); C.forEach((x) => x.M.forEach((m) => m.forEach((w, i) => { M1.add(w); if (i) M2.add(`${m[i - 1]} ${w}`); }))); // tout ce qu'il faut chercher
  corpus().forEach((f) => { let av = ''; for (const w of mots(fs.readFileSync(f, 'utf8').replace(/\\u([0-9a-f]{4})/gi, (z, h) => String.fromCharCode(parseInt(h, 16))).replace(/\$\{[^{}]*\}/g, ''))) { M1.delete(w); M2.delete(`${av} ${w}`); av = w; } });
  const sures = []; const doute = []; C.forEach((x) => { const seuls = [...new Set(x.M.flat().filter((w) => w.length >= 4 && M1.has(w)))]; const suites = x.M.flatMap((m) => m.slice(1).map((w, i) => `${m[i]} ${w}`)).filter((s) => M2.has(s)); if (seuls.length || suites.length >= SUITES) sures.push({ ...x, seuls: seuls.length ? seuls : suites }); else if (suites.length) doute.push({ ...x, suites }); });
  return { T, total: toutes.length, motifs: toutes.filter((x) => x.motif).length, nonReleves: C.length, sures, doute };
}
// retire les lignes d'un fichier, avec leur virgule ; une ligne du fichier devenue vide disparaît
function retirer(s, L) {
  const parDebut = L.slice().sort((a, b) => b.debut - a.debut);
  for (const x of parDebut) { let a = x.debut; let b = x.fin; const v = /^\s*,/.exec(s.slice(b)); if (v) b += v[0].length; const la = s.lastIndexOf('\n', a - 1) + 1; const lb = s.indexOf('\n', b); if (!s.slice(la, a).trim() && lb >= 0 && !s.slice(b, lb).trim()) { a = la; b = lb + 1; } s = s.slice(0, a) + s.slice(b); }
  return s;
}
module.exports = { analyser, retirer, lignes, mots, morceaux };
if (require.main === module) {
  const X = analyser(); const nb = (L) => `${L.filter((x) => !x.motif).length} lignes et ${L.filter((x) => x.motif).length} motifs`;
  if (process.argv.includes('--json')) fs.writeFileSync(process.argv[process.argv.indexOf('--json') + 1], JSON.stringify({ sures: X.sures, doute: X.doute }, null, 1));
  else { X.sures.forEach((x) => console.log(`sûre\t${x.fichier}\t${x.seuls.join(', ')}\t${x.cle}`)); X.doute.forEach((x) => console.log(`à relire\t${x.fichier}\t${x.suites.join(' ; ')}\t${x.cle}`)); }
  console.log(`\n${X.total} traductions, dont ${X.motifs} motifs ; ${X.nonReleves} pas écrites telles quelles dans le programme (composées, ou d'une vieille base : gardées).`);
  console.log(`Sans usage : ${nb(X.sures)} sûres ; ${nb(X.doute)} à relire (gardées).`);
  if (process.argv.includes('--retirer')) { const P = new Map(); X.sures.forEach((x) => { if (!P.has(x.fichier)) P.set(x.fichier, []); P.get(x.fichier).push(x); }); P.forEach((L, f) => { const p = path.join(A.SRC, f); fs.writeFileSync(p, retirer(fs.readFileSync(p, 'utf8'), L)); }); console.log(`Retiré : ${X.sures.length} traduction(s) de ${P.size} table(s). Ensuite : node tools/textes-a-traduire.cjs --controle, puis sans argument (0 attendu), et les essais du moteur.`); }
}
