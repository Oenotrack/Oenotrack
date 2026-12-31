// Index du code pour « Comment faire ? » (0.209.0-alpha.1) : ce que l'application dit et fait, tiré de son propre code à la construction, pour
// que la recherche et l'assistant IA s'appuient sur les écrans et les règles tels qu'ils sont. Lu par l'analyseur de TypeScript (jamais exécuté).
// Un extrait = une fonction, un composant ou une constante de src/ : [fichier, ligne, nom, page, texte] ; page = « module|sous-onglet » où
// l'élément est affiché (suivi des composants depuis chaque onglet), '' si elle n'est pas connue ; texte = lignes « <sorte> <texte> » :
//   # commentaire · T titre · O onglet · B bouton · C champ · A phrase ou aide · R refus (et sa condition) · K code (moteur)
// Rien de l'exploitation : seulement src/. Écrit par build.mjs dans un fichier à part du site et, compressé, dans le fichier seul.
// Usage : node tools/aide-index.cjs   (poids et nombre d'extraits)
const fs = require('fs'); const path = require('path');
const { DONNEES, estTable } = require('./site-fichiers.cjs');
function typescript() {
  for (const p of ['typescript', `${process.env.OENOTRACK_OUTILS || '/opt/npm-tools/node_modules'}/typescript`, path.join(__dirname, '..', 'node_modules', 'typescript')]) { try { const t = require(p); if (t && typeof t.createSourceFile === 'function') return t; } catch (e) { /* suivant */ } }
  throw new Error('typescript 6 introuvable (npm ci) : l’index du code pour « Comment faire ? » ne peut pas être fait');
}
// hors de l'index : données et traductions ; guides, visite et notes de version (l'application les a déjà, avec leurs conditions) ; jeux d'exemple
const HORS = new Set([...DONNEES.flatMap(([, F]) => F), '16za-guides.js', '16zazi-recherche-guides-donnees.js', '17b-langues.js', '35-seed.js', '35b-exemple.js', '16k-catalogues.js', '42a-logo-anime.js', '16r-bibliotheques.js', '48-chartes-data.js', '10d-chartes-donnees.js', '16zazzc-guides-images-donnees.js']);
const GUIDES_RE = /^16zaa[a-j]-guides-/; // 0.220.0-alpha.1 : guides rangés un thème par fichier
const HORS_NOMS = new Set(['CHANGELOG', 'GUIDES', 'GUIDES_THEMES', 'VISITE_CHAPITRES', 'ACCUEIL_FONCTIONS']);
const pris = (f) => !estTable(f) && !HORS.has(f) && !GUIDES_RE.test(f) && !/-trad-/.test(f);
const MAX = 2400; // taille d'un extrait : au-delà, il est coupé en plusieurs
const CODE_MAX = 520; const COND_MAX = 110;
const PREFIXES = { 51: 'ops', 52: 'ops', 53: 'ops', 60: 'cuverie', 61: 'cuverie', 62: 'ops', 63: 'cave', 64: 'analyses', 65: 'intrants', 66: 'hygiene', 67: 'registres', 68: 'params', 69: 'trace' };
const plat = (t) => String(t || '').replace(/\s+/g, ' ').trim();
// commentaire : sans décor ni numéros de version entre parenthèses, qui n'aident pas à répondre
const commentaire = (t) => plat(t.replace(/^\s*(?:\/\*+|\/\/+)|\*+\/\s*$/g, '').replace(/^\s*(?:\*|\/\/)\s?/gm, '').replace(/={4,}|-{4,}/g, ' ')).replace(/\((?:\d+\.\d+(?:\.\d+)?(?:-(?:alpha|beta|rc)\.\d+)?)(?:[^()]{0,160})\)/g, '').replace(/\b\d+\.\d+\.\d+-(?:alpha|beta|rc)\.\d+ : /g, '').replace(/\s+([,.)])/g, '$1').replace(/ {2,}/g, ' ').trim();
const estPhrase = (t) => /[a-zà-ÿœ’']{2,}[  ][a-zà-ÿœ«(’']/i.test(t) && t.length >= 8 && !/^[\w-]+(?: [\w:[\]/.()%-]+)+$/.test(t.replace(/[à-ÿœ’«»]/g, '')) || (/[à-ÿœ’«»…]/i.test(t) && /[a-z]{3}/i.test(t) && /\s/.test(t));
const technique = (t) => /^(?:https?:|data:|[.#[@]|M\d)|<\/?[a-z]|\{[^}]*:[^}]*\}|__|=>|&&|^[\d\s.,%-]+$/.test(t);

function extraire(files, lire) {
  const ts = typescript(); const K = ts.SyntaxKind; const X = []; const usages = new Map(); const onglets = new Map(); const rubriques = new Map();
  const BOUTONS = new Set(['Btn', 'button', 'IaBouton', 'LigneActions']); const CHAMPS = new Set(['Field', 'Group', 'Check', 'CF', 'NombreChamp']); const TITRES = new Set(['Sec', 'Sheet', 'Notice', 'Aide', 'RepliTel', 'h1', 'h2', 'h3', 'h4']);
  for (const f of files.filter(pris)) {
    const code = lire(f); const ui = f[0] >= '4'; const src = ts.createSourceFile(f, code, ts.ScriptTarget.Latest, true, ui ? ts.ScriptKind.JSX : ts.ScriptKind.JS);
    const ligneDe = (n) => src.getLineAndCharacterOfPosition(n.getStart(src)).line + 1; const brut = (n) => plat(code.slice(n.getStart(src), n.end));
    // texte d'une expression : chaînes telles quelles, valeurs remplacées par « … »
    const dire = (n) => {
      if (!n) return ''; if (ts.isStringLiteralLike(n)) return n.text; if (ts.isJsxText(n)) return n.text; if (ts.isParenthesizedExpression(n)) return dire(n.expression);
      if (ts.isTemplateExpression(n)) return n.head.text + n.templateSpans.map((s) => `${/^(?:n|nb|\w+\.length|fmt\(.*\))$/.test(brut(s.expression)) ? 'n' : '…'}${s.literal.text}`).join('');
      if (ts.isConditionalExpression(n)) { const a = dire(n.whenTrue); const b = dire(n.whenFalse); return a && b && a !== '…' && b !== '…' ? `${a} / ${b}` : a || b; }
      if (ts.isBinaryExpression(n)) { if (n.operatorToken.kind === K.PlusToken) return dire(n.left) + dire(n.right); if ([K.BarBarToken, K.QuestionQuestionToken, K.AmpersandAmpersandToken].includes(n.operatorToken.kind)) return dire(n.right); }
      if (ts.isJsxExpression(n)) return dire(n.expression); if (ts.isJsxElement(n) || ts.isJsxFragment(n)) return enfants(n); return '…';
    };
    const enfants = (n) => plat(n.children.map((c) => (ts.isJsxText(c) ? c.text : ts.isJsxExpression(c) ? (c.expression ? dire(c.expression) : '') : ts.isJsxElement(c) || ts.isJsxFragment(c) ? ` ${enfants(c)} ` : '')).join('')).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/^…$/, '');
    const condition = (n, haut) => {
      for (let p = n; p && p !== haut; p = p.parent) {
        const q = p.parent; if (!q) return ''; let c = null; let non = false;
        if (ts.isIfStatement(q) && q.expression !== p) { c = q.expression; non = q.elseStatement === p; } else if (ts.isConditionalExpression(q) && q.condition !== p) { c = q.condition; non = q.whenFalse === p; } else if (ts.isBinaryExpression(q) && q.operatorToken.kind === K.AmpersandAmpersandToken && q.right === p) c = q.left;
        if (c) { const t = brut(c); return t.length > COND_MAX ? '' : non ? `non (${t})` : t; }
        if ((ts.isArrowFunction(q) || ts.isFunctionDeclaration(q)) && !ui) return '';
      }
      return '';
    };
    const attr = (o, nom) => { const a = o.attributes.properties.find((x) => ts.isJsxAttribute(x) && x.name.getText(src) === nom); return a && a.initializer ? plat(dire(a.initializer)) : ''; };
    function lignes(racine) {
      const L = []; const vus = new Set(); const U = [];
      const mettre = (s, t, n) => { t = plat(t).slice(0, s === 'A' ? 2000 : 400); if (!t || t === '…' || !/[a-zà-ÿœ]{2}/i.test(t) || technique(t) || vus.has(`${s}${t}`)) return; vus.add(`${s}${t}`); const c = 'BCRO'.includes(s) && n ? condition(n, racine) : ''; L.push(`${s} ${t}${c ? ` ⟨si ${c}⟩` : ''}`); };
      const aller = (n, dansTexte) => {
        if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
          const tag = n.tagName.getText(src); const el = ts.isJsxOpeningElement(n) ? n.parent : n; if (/^[A-Z]/.test(tag)) { let c = ''; for (let p = el; p && p !== racine && !c; p = p.parent) { const t = condition(p, racine); const m = t && !/^non /.test(t) ? /(?<!typeof \w+ )(?:===?)\s*'([\w-]+)'/.exec(t) : null; if (m) c = m[1]; break; } U.push([tag, c]); }
          const label = attr(n, 'label') || (TITRES.has(tag) ? attr(n, 'title') || attr(n, 'titre') : ''); const s = BOUTONS.has(tag) ? 'B' : CHAMPS.has(tag) ? 'C' : TITRES.has(tag) ? 'T' : 'A';
          if (label) mettre(s === 'A' ? 'C' : s, label, el); const sub = attr(n, 'sub') || attr(n, 'help') || attr(n, 'resume'); if (sub) mettre('A', sub); const t = attr(n, 'title'); if (t && !TITRES.has(tag)) mettre('A', t);
          ['aria-label', 'placeholder'].forEach((k) => { const v = attr(n, k); if (v) mettre(BOUTONS.has(tag) ? 'B' : 'C', v, el); });
          if (BOUTONS.has(tag) && ts.isJsxElement(el)) mettre('B', enfants(el), el); else if (TITRES.has(tag) && /^h\d/.test(tag) && ts.isJsxElement(el)) mettre('T', enfants(el));
          else if (ts.isJsxElement(el) && !dansTexte && el.children.some((c) => ts.isJsxText(c) && /[a-zà-ÿ]{3}/i.test(c.text))) mettre(estPhrase(enfants(el)) ? 'A' : 'T', enfants(el));
        }
        if (ts.isObjectLiteralExpression(n)) {
          const p = {}; n.properties.forEach((x) => { if (ts.isPropertyAssignment(x)) p[x.name.getText(src)] = x.initializer; });
          if (p.id && p.label && ts.isStringLiteralLike(p.id)) mettre(ui ? 'O' : 'T', dire(p.label), ui ? n : null);
        }
        const refus = (x) => x && ((ts.isCallExpression(x) && x.expression.getText(src) === 'fail') || (ts.isPropertyAssignment(x) && /^(?:msg|message)$/.test(x.name.getText(src)) && !ui));
        if (ts.isCallExpression(n) && refus(n) && n.arguments[0]) mettre('R', dire(n.arguments[0]), n);
        else if (ts.isPropertyAssignment(n) && refus(n)) mettre('R', dire(n.initializer), n);
        else if ((ts.isStringLiteralLike(n) || ts.isTemplateExpression(n)) && !(n.parent && (ts.isJsxAttribute(n.parent) || refus(n.parent)))) { const t = plat(dire(n)); if (estPhrase(t) && ![...vus].some((v) => v.length > t.length && v.includes(t))) mettre('A', t); }
        const texte = dansTexte || (ts.isJsxElement(n) && n.children.some((c) => ts.isJsxText(c) && /[a-zà-ÿ]{3}/i.test(c.text)));
        ts.forEachChild(n, (c) => aller(c, ts.isJsxOpeningElement(c) ? dansTexte : texte && !ts.isJsxExpression(c)));
      };
      aller(racine, false); return { L, U };
    }
    const couper = (nom, n, com, L) => {
      const tete = com ? [`# ${com.slice(0, 900)}`] : []; let P = [...tete]; let t = P.join('\n').length; let k = 0; const poser = () => { if (P.length > (k ? 0 : 0) && P.some((x) => x)) X.push({ f, l: n, nom: k ? `${nom} (suite ${k})` : nom, t: P.join('\n') }); k += 1; P = []; t = 0; };
      L.forEach((x) => { if (t + x.length > MAX && P.length) poser(); P.push(x); t += x.length + 1; }); if (P.length) poser();
    };
    const tete = /^\s*\/\*[\s\S]*?\*\//.exec(code); let finTete = 0; if (tete) { finTete = tete[0].length; const t = commentaire(tete[0]); if (t.length > 40) for (let i = 0, k = 0; i < t.length; i += MAX, k += 1) X.push({ f, l: 1, nom: k ? `sujet du fichier (suite ${k})` : 'sujet du fichier', t: `# ${t.slice(i, i + MAX)}` }); }
    src.statements.forEach((s) => {
      const noms = ts.isVariableStatement(s) ? s.declarationList.declarations.map((d) => d.name.getText(src)) : s.name ? [s.name.getText(src)] : [];
      if (noms.some((n) => HORS_NOMS.has(n)) || (!noms.length && /^(?:GUIDES|CHANGELOG)\b/.test(brut(s)))) return;
      const onglet = /^TABS_REG\.(\w+)\s*=\s*(\w+)/.exec(brut(s)); if (onglet) { onglets.set(onglet[1], onglet[2]); return; }
      if (noms[0] === 'PARAMS_VUES') { [...brut(s).matchAll(/(\w+): (\w+)/g)].forEach((m) => rubriques.set(m[1], m[2])); return; }
      const nom = noms[0] || brut(s).slice(0, 40); const l = ligneDe(s); const coms = (ts.getLeadingCommentRanges(code, s.pos) || []).filter((c) => c.pos >= finTete).map((c) => commentaire(code.slice(c.pos, c.end))); const fin = (ts.getTrailingCommentRanges(code, s.end) || []).map((c) => commentaire(code.slice(c.pos, c.end)));
      const com = [...coms, ...fin].filter((c) => c.length > 12).join(' '); const { L, U } = lignes(s); if (U.length) noms.forEach((n) => usages.set(n, U));
      if (!ui && noms.length) { const t = plat(brut(s).replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/ .*?(?=$)/gm, ' ')); if (/[\d*/+<>-]/.test(t) && t.length < 6000) L.push(`K ${t.slice(0, CODE_MAX)}${t.length > CODE_MAX ? ' …' : ''}`); }
      if (com.length < 30 && !L.some((x) => x[0] !== 'K') && (ui || !com)) return; couper(nom, l, com, L);
    });
  }
  // pages : chaque composant reçoit celle de l'onglet le plus proche qui l'affiche ; affiché par plus de trois modules : aucune
  const page = new Map(); const file = []; const poser = (c, p) => { if (!usages.has(c)) return; const D = page.get(c) || page.set(c, new Set()).get(c); if (D.has(p) || D.size > 3) return; D.add(p); file.push([c, p]); };
  rubriques.forEach((c, r) => poser(c, `params|${r}`)); onglets.forEach((c, m) => poser(c, `${m}|`));
  for (let i = 0; i < file.length && i < 20000; i += 1) { const [c, p] = file[i]; const [m, s] = p.split('|'); (usages.get(c) || []).forEach(([t, k]) => { if (t !== c && !onglets.has(t) && ![...onglets.values()].includes(t)) poser(t, s || !k ? p : `${m}|${k}`); }); }
  const pageDe = (nom) => { const D = [...(page.get(nom.replace(/ \(suite \d+\)$/, '')) || [])]; if (!D.length) return ''; const M = [...new Set(D.map((x) => x.split('|')[0]))]; if (M.length > 1) return ''; return D.length === 1 ? D[0] : `${M[0]}|`; };
  // élément sans page connue (formulaire ouvert de partout) : celle des autres éléments de son fichier, sinon du début du nom du fichier
  X.forEach((x) => { x.p = pageDe(x.nom); }); const duFichier = new Map(); X.forEach((x) => { if (x.p) { const D = duFichier.get(x.f) || duFichier.set(x.f, {}).get(x.f); const m = x.p.split('|')[0]; D[m] = (D[m] || 0) + 1; } });
  X.forEach((x) => { if (x.p || x.f[0] < '4') return; const D = Object.entries(duFichier.get(x.f) || {}).sort((a, b) => b[1] - a[1]); const m = D.length ? D[0][0] : PREFIXES[x.f.slice(0, 2)]; if (m) x.p = `${m}|`; });
  const F = [...new Set(X.map((x) => x.f))]; return { v: 1, fichiers: F, extraits: X.filter((x) => x.t.length > 20).map((x) => [F.indexOf(x.f), x.l, x.nom, x.p, x.t]) };
}
module.exports = { extraire, commentaire };
if (require.main === module) {
  const dir = path.join(__dirname, '..', 'src'); const files = fs.readdirSync(dir).filter((f) => /\.(js|jsx)$/.test(f)).sort(); const t0 = Date.now(); const I = extraire(files, (f) => fs.readFileSync(path.join(dir, f), 'utf8')); const j = JSON.stringify(I);
  const z = require('zlib').deflateRawSync(Buffer.from(j), { level: 9 }).length; const S = {}; I.extraits.forEach((x) => x[4].split('\n').forEach((l) => { S[l[0]] = (S[l[0]] || 0) + l.length; }));
  console.log(`${I.extraits.length} extraits de ${I.fichiers.length} fichiers, ${(j.length / 1048576).toFixed(2)} M signes, ${(z / 1048576).toFixed(2)} Mio compressé, ${Date.now() - t0} ms`, Object.entries(S).map(([k, n]) => `${k} ${(n / 1e6).toFixed(2)}`).join(' · '));
  if (process.argv[2]) fs.writeFileSync(process.argv[2], j);
}
