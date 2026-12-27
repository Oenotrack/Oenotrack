// Textes d'interface à traduire : liste, fichier par fichier, les textes français (JSX, chaînes, gabarits `…${x}…`)
// que les tables de traduction (src/17b… à 17z…, 17z0001… depuis la 0.203) ne savent pas encore rendre dans les six langues.
// Usage : node tools/textes-a-traduire.cjs [--tout] [--resume] [fichiers…]   (sans argument : tous les fichiers de src/)
//   le total ne compte que les vrais textes ; le code, le jeu d'exemple, les consignes de l'IA, les modèles de fiches, les anciennes notes,
//   les mots-clés de recherche, les textes déjà écrits en six langues et les textes légaux (en français, qui fait foi) sont comptés à part
//   --tout : liste aussi ces textes, avec leur famille ; --resume : seulement les nombres ; --controle : tables sans doublon ni colonne vide
// Nécessite le paquet « typescript » (npm install --no-save typescript, dans le dossier du projet), utilisé seulement pour lire le JSX.
const fs = require('fs'); const path = require('path');
let ts; for (const p of ['typescript', `${process.env.OENOTRACK_OUTILS || '/opt/npm-tools/node_modules'}/typescript`]) { try { const t = require(p); if (t && typeof t.createSourceFile === 'function' && t.ScriptTarget) { ts = t; break; } } catch (e) { /* suivant */ } }
if (!ts) { console.error('Installez d’abord TypeScript 6 dans le dossier du projet (npm ci ; la version 7 ne convient pas)'); process.exit(1); }
const SRC = path.join(__dirname, '..', 'src');
const tables = fs.readdirSync(SRC).filter((f) => /^17[b-z][a-z]*-|^17z\d{4}-trad-/.test(f)).sort(); // 17za…, 17zza… compris (0.49.0-alpha.1), 17z0001… aussi (0.203.0-alpha.1)
// OENOTRACK_TABLES_EN_PLUS=fichier1.js:fichier2.js : tables en cours de rédaction, hors de src/ (contrôlées avec les autres)
const enPlus = String(process.env.OENOTRACK_TABLES_EN_PLUS || '').split(':').filter(Boolean);
const L = new Function(tables.map((f) => fs.readFileSync(path.join(SRC, f), 'utf8')).concat(enPlus.map((f) => fs.readFileSync(f, 'utf8'))).join('\n') + '\n;return { traduire, TRAD_TABLE, TRAD_MOTIFS, tradControle };')();
if (process.argv[2] === '--controle') { const pb = L.tradControle(); console.log(pb.length ? pb.join('\n') : 'Tables : aucun problème.'); process.exit(pb.length ? 1 : 0); }
const LGS = ['en', 'es', 'it', 'de', 'pt'];
const motifsConnus = new Set(L.TRAD_MOTIFS.map((r) => r[0])); const lignes = new Set(L.TRAD_TABLE.map((r) => r[0]));
// termes gardés en français dans les autres langues (vocabulaire champenois, noms propres)
const GARDES = /\b(cuvée|cuvées|rebêches?|tailles?|sur lattes|pied de cuve|blanc de noirs|liqueur d’expédition|liqueur de tirage|négociant|bâtonnage|entonnage|saignée|délestage|débourbage|chaptalisation|remuage|demi-muids?|Échelle des crus|Grands? Crus?|Premiers? Crus?|1er Cru|Champagne|Coteaux champenois|Œnotrack|Œno|Côte des Blancs|Épernay|Vertus|Marne)\b/gi;
const FR = /[éèêàùçôîûœ]|\b(le|la|les|des|du|de|un|une|et|pour|par|avec|sans|sur|dans|est|au|aux|ce|cette|ou)\b/i;
// traduit = ligne ou motif exact, ou rendu anglais sans reste de français (un motif « Modifier {a} » ne suffit pas si {a} reste en français)
const traduit = (t) => {
  if (lignes.has(t) || motifsConnus.has(t)) return true;
  if (t.length > 600) return false; // long texte : seulement une ligne exacte (les motifs « (.*?) » y prennent un temps démesuré)
  const en = L.traduire(t, 'en', 0, true); if (en === t && LGS.every((lg) => L.traduire(t, lg, 0, true) === t)) return false;
  return !FR.test(en.replace(/\{[a-j]\}/g, ' ').replace(GARDES, ' '));
};
// ---- familles comptées à part (0.210.0-alpha.1, audit L7-14)
const FAMILLES = { texte: 'texte(s) à traduire', legal: 'textes légaux (français qui fait foi)', exemple: 'jeu d’exemple', ia: 'consignes envoyées à l’IA', fiches: 'modèles de fiches (imprimés tels que réglés)', noms: 'noms d’appellations et relevé technique, gardés en français', notes: 'anciennes notes de version', mots: 'mots-clés de recherche', langues: 'textes déjà écrits en six langues', code: 'code (classes, sélecteurs, clés, unités, messages techniques)' };
const FICHIERS_FAMILLE = [[/^(68l-legal\.jsx|18-mentions\.js)$/, 'legal'], [/^35/, 'exemple'], [/^(16o-profils|16oc-echelles-appellations|16ze-stabilite)\.js$/, 'noms']];
const FICHIERS_IA = /^(17[a-z]*-|16uc-codif-ia\.js$)/; const MONTRE = /^(msg|label|libelle|titre|texte|aide|resume|court|message|raison|envoie|nom)$/; // dans ces fichiers, le reste part dans la demande faite à l’IA
const FICHES = /^(46-fiches\.jsx|16zd-fiches-operations\.js)$/;
const NOM_IA = /prompt|consigne|systeme|schema|^IA_(CADRE|RELANCE|ND_|CODIF_EXEMPLE|AIDE_REGLES)|relance/i; const NOM_MOTS = /^(mots|motsCles|cles|alias|syn|synonymes|recherche)$|_MOTS(_|$)|^MOTS/i;
const APPELS_CODE = /^(RegExp|querySelector(All)?|closest|matches|getAttribute|setAttribute|removeAttribute|hasAttribute|createElement(NS)?|getItem|setItem|removeItem|addEventListener|removeEventListener|dispatchEvent|includes|startsWith|endsWith|indexOf|lastIndexOf|split|join|replace|replaceAll|match|test|normalize|getElementById|getElementsByTagName|getPropertyValue|setProperty|matchMedia|Intl|NumberFormat|DateTimeFormat|TextDecoder|importKey|encrypt|decrypt|digest|deriveKey|deriveBits|objectStore|transaction|getContext|toLocaleString|localeCompare|has|get|set|delete|add|toggle|contains|remove|warn|error|log|Error|TypeError|CustomEvent|Blob)$/;
const ATTRS_TEXTE = /^(title|placeholder|aria-label|aria-description|alt|label|titre|texte|sub|sous|resume|aide|ok|message|action|vide|nom|children|libelle|unite)$/;
const PARLE = /[éèêàùçôîûœ’«»…]|\b(le|la|les|des|du|de|un|une|et|pour|par|avec|sans|sur|dans|est|au|aux|ce|cette|ou|en|vos|votre|vous|non|pas|plus)\b/i;
function famille(fichier, n, t) {
  for (const [re, x] of FICHIERS_FAMILLE) if (re.test(fichier)) return x === 'noms' && /\s\S+\s\S+\s/.test(t) && fichier === '16o-profils.js' ? 'texte' : x;
  const nomDe = (x) => (x && x.name && (x.name.text || x.name.escapedText)) || '';
  let prec = n; let p = n.parent;
  for (let i = 0; p && i < 40; prec = p, p = p.parent, i++) {
    if (ts.isPropertyAssignment(p) && prec !== p.name) { const c = nomDe(p); if (/^(en|es|it|de|pt)$/.test(c)) return 'langues'; if (NOM_MOTS.test(c)) return 'mots'; if (/^(system|description)$/.test(c) && /^1[67]/.test(fichier)) return 'ia'; }
    if (ts.isArrayLiteralExpression(p) && p.elements.length === 6 && p.elements.every((e) => ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) && p.elements.includes(prec) && fichier === '10ba-qr-fiche.js') return 'langues';
    if (ts.isJsxAttribute(p) && i < 4) { const c = p.name.text || p.name.escapedText || ''; if (!ATTRS_TEXTE.test(c)) return 'code'; }
    if ((ts.isCallExpression(p) || ts.isNewExpression(p)) && i < 3 && p.expression !== prec) { const e = p.expression; const c = ts.isPropertyAccessExpression(e) ? e.name.text : ts.isIdentifier(e) ? e.text : ''; if (APPELS_CODE.test(c)) return 'code'; }
    if (ts.isBinaryExpression(p) && i < 2 && /^[!=]==?$/.test(p.operatorToken.getText())) return 'code';
    if (ts.isThrowStatement(p) || ts.isCaseClause(p) || ts.isTypeOfExpression(p)) return 'code';
    if ((ts.isVariableDeclaration(p) || ts.isFunctionDeclaration(p)) && nomDe(p)) { const c = nomDe(p);
      if (c === 'CHANGELOG') { let o = n; while (o && !(ts.isObjectLiteralExpression(o) && o.parent && o.parent.parent === p)) o = o.parent; return o && p.initializer && p.initializer.elements && p.initializer.elements[0] === o && /\s/.test(t) ? 'texte' : /\s/.test(t) ? 'notes' : 'code'; }
      if (NOM_IA.test(c) && /^1[67]/.test(fichier)) return 'ia'; if (NOM_MOTS.test(c)) return 'mots'; }
  }
  const s = t.replace(/\{[a-j]\}/g, ' ').trim();
  if (/^[\d.]+(-[a-z]+\.\d+)?$/.test(s) || /[<>\\]|=>|\)\{|;\w+[:=]|\$\{|^--|::|&\w+;|^\w+\[|\]$|^[\w-]+(\.[\w-]+)+$/.test(s)) return 'code'; // versions, balises, sélecteurs, noms de fichiers
  if (!PARLE.test(s) && (!/\s/.test(s) || !/[a-zà-ÿ]{4}/.test(s) || /^[a-z0-9_:./|#@-]+(\s[a-z0-9_:./|#@-]+)*$/.test(s))) return 'code'; // un mot sans accent, un sigle, une unité, des classes
  if (FICHIERS_IA.test(fichier)) { let o = n.parent; for (let i = 0; o && i < 8; o = o.parent, i++) if ((ts.isCallExpression(o) && /^(fail|T|erreur)$/.test(o.expression.getText())) || (ts.isPropertyAssignment(o) && MONTRE.test(nomDe(o)))) return 'texte'; return 'ia'; }
  if (FICHES.test(fichier)) return ts.isJsxText(n) ? 'texte' : 'fiches';
  return 'texte';
}
const PH = (i) => `{${'abcdefghij'[Math.min(i, 9)]}}`;
// ce qui ressemble à du code, à une classe CSS ou à un identifiant n'est pas un texte d'interface
const CSS = /(^|\s)(flex|grid|text-|mt-|mb-|ml-|mr-|p-|px-|py-|pt-|pb-|gap-|btn|chip|inp|hm|num|card|space-y|items-|justify-|min-w|max-w|w-|h-|rounded|border|bg-|font-|whitespace|overflow|sr-only|block|inline|hidden|relative|absolute|opacity|truncate|break-|leading|tracking|uppercase|shrink|grow|col-|row-|order-|self-|place-|z-|top-|left-|right-|bottom-|cursor|select-|ring|shadow|transition|duration|ease|var\(|rgba?\(|minmax\(|color-mix\(|#[0-9a-f]{3})/i;
function texteUI(t) {
  const s = t.replace(/\{[a-j]\}/g, ' ').trim();
  if (!/[A-Za-zÀ-ÿ]{2}/.test(s)) return false;
  if (CSS.test(t) && !/[À-ÿ’]/.test(t)) return false;
  if (/^[a-z][a-zA-Z0-9_.-]*$/.test(s) && !/[À-ÿ]/.test(s)) return false; // identifiant, clé
  if (/^[A-Z][A-Za-z]+$/.test(s) && /^(Escape|Enter|Arrow\w*|Tab|Backspace|Delete|Home|End|Page\w*)$/.test(s)) return false; // touches du clavier
  if (/^(https?:|data:|oenotrack-|mailto:)/.test(s) || /^[.#][\w-]/.test(s) || /^\/\S*$/.test(s) || /^M [\d.-]/.test(s)) return false; // adresse, sélecteur, chemin SVG
  if (/^(repeat|scale|translate|rotate|minmax|calc)\(/.test(s) || /^-?\d+(\.\d+)?(px|vh|vw|em|rem|%)(\s|$)/.test(s) || /^\[[\w-]+/.test(s) || /^_\w+$/.test(s)) return false; // CSS, sélecteur, clé interne
  if (/^[a-z]+\/[a-z0-9.+-]+$/.test(s) || /^[A-Z][a-z]+[A-Z]\w*$/.test(s) || /^(list|space|divide)-/.test(s)) return false; // type MIME, nom de composant, classe
  if (/^[\w-]+(\s[\w-]+)*$/.test(s) && !/[À-ÿ’]/.test(s) && !/\s/.test(s.trim()) && s.length < 3) return false;
  return true;
}
const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', rsquo: '’', laquo: '«', raquo: '»', hellip: '…', mdash: '—', ndash: '–' };
const entites = (t) => t.replace(/&(#x?[0-9a-f]+|\w+);/gi, (x, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENTITES[e] !== undefined ? ENTITES[e] : x));
function jsxTexte(txt) { // règles d'espacement du JSX : lignes rognées, lignes vides supprimées, jointes par une espace ; entités HTML décodées
  txt = entites(txt);
  if (!txt.includes('\n')) return txt;
  const ls = txt.split(/\r?\n/); const out = [];
  ls.forEach((l, i) => { let x = l; if (i) x = x.replace(/^\s+/, ''); if (i < ls.length - 1) x = x.replace(/\s+$/, ''); if (x) out.push(x); });
  return out.join(' ');
}
// une valeur qui affiche un élément (JSX, ou fonction qui en renvoie : …Chip(), …Link()…) coupe la phrase en deux
const ELEMENT = /Chip|Link|Btn|Icon|Badge|Swatch|^render|^[A-Z]/;
const contientJsx = (n) => { let r = false; const v = (x) => { if (r) return; if (ts.isJsxElement(x) || ts.isJsxSelfClosingElement(x) || ts.isJsxFragment(x)) { r = true; return; } if (ts.isCallExpression(x) && ts.isIdentifier(x.expression) && ELEMENT.test(x.expression.text)) { r = true; return; } ts.forEachChild(x, v); }; v(n); return r; };
function gabarit(n, k0) { // `a ${x} b` → « a {a} b »
  let s = n.head.text; let k = k0 || 0; n.templateSpans.forEach((sp) => { s += PH(k++) + sp.literal.text; }); return s;
}
function extraire(fichier) {
  const code = fs.readFileSync(fichier, 'utf8');
  const sf = ts.createSourceFile(fichier, code, ts.ScriptTarget.Latest, true, fichier.endsWith('.jsx') ? ts.ScriptKind.JSX : ts.ScriptKind.JS);
  const res = []; const vu = new Map(); const dansPhrase = new Set(); // textes JSX traduits avec leur phrase
  const ajouter = (t, n, genre) => { t = t.replace(/ /g, ' ').trim(); if (!t || !texteUI(t)) return; const fam = famille(path.basename(fichier), n, t); const deja = vu.get(t); if (deja) { if (fam === 'texte' && deja.fam !== 'texte') { deja.fam = fam; deja.ligne = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1; deja.genre = genre; } return; } const x = { t, fam, ligne: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1, genre }; vu.set(t, x); res.push(x); };
  const visite = (n) => {
    if (ts.isJsxElement(n) || ts.isJsxFragment(n)) {
      let run = []; const vider = () => {
        if (run.length) {
          let s = ''; let k = 0; let lit = '';
          for (const p of run) {
            if (p.texte !== undefined) { s += p.texte; lit += p.texte; } else if (ts.isStringLiteral(p.e) || ts.isNoSubstitutionTemplateLiteral(p.e)) { s += p.e.text; lit += p.e.text; } else if (ts.isTemplateExpression(p.e)) { const g = gabarit(p.e, k); k += p.e.templateSpans.length; s += g; lit += g.replace(/\{[a-j]\}/g, ''); } else s += PH(k++);
          }
          if (/[A-Za-zÀ-ÿ]{2}/.test(lit) && k > 0) { ajouter(s, run[0].n, 'phrase'); run.forEach((p) => { if (p.texte !== undefined) dansPhrase.add(p.n); }); } // phrase JSX avec des valeurs : traduite d'un bloc
        }
        run = [];
      };
      for (const c of n.children) {
        if (ts.isJsxText(c)) { const t = jsxTexte(c.text); if (t) run.push({ texte: t, n: c }); } else if (ts.isJsxExpression(c)) { if (!c.expression) continue; if (contientJsx(c.expression)) vider(); else run.push({ e: c.expression, n: c }); } else vider();
      }
      vider();
    }
    if (ts.isJsxText(n)) { if (!dansPhrase.has(n)) ajouter(jsxTexte(n.text), n, 'jsx'); }
    else if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) { if (!ts.isImportDeclaration(n.parent) && !(ts.isPropertyAssignment(n.parent) && n.parent.name === n) && !ts.isElementAccessExpression(n.parent)) ajouter(n.text, n, 'chaîne'); } else if (ts.isTemplateExpression(n)) ajouter(gabarit(n), n, 'gabarit');
    ts.forEachChild(n, visite);
  };
  visite(sf);
  return res;
}
// 0.89.0-alpha.1 (audit E-M6) : sans argument, ni les tables de traduction (17za…, 17zz… compris : elles étaient relues comme du code),
// ni les fichiers de données (référentiels, relevés, dessins : textes « à vérifier » gardés en français) — le passage complet prenait
// plus de cinq minutes et restait bloqué sur 16t-referentiel.js
const DONNEES = /-donnees\.js$|^16t-referentiel\.js$|^16ka-catalogues-web\.js$|^16k-catalogues\.js$|^48-chartes-data\.js$|^42a-logo-anime\.js$/;
const ARGS = process.argv.slice(2); const TOUT = ARGS.includes('--tout'); const RESUME = ARGS.includes('--resume'); const choisis = ARGS.filter((a) => !a.startsWith('--'));
const fichiers = choisis.length ? choisis : fs.readdirSync(SRC).filter((f) => /\.(js|jsx)$/.test(f) && !/^17[b-z][a-z]*-|^17z\d{4}-trad-/.test(f) && !DONNEES.test(f)).sort();
const nb = {};
for (const f of fichiers) {
  const p = fs.existsSync(f) ? f : path.join(SRC, f);
  const manque = extraire(p).filter((x) => !traduit(x.t)); manque.forEach((x) => { nb[x.fam] = (nb[x.fam] || 0) + 1; });
  const montres = RESUME ? [] : TOUT ? manque : manque.filter((x) => x.fam === 'texte');
  if (!montres.length) continue;
  console.log(`==== ${path.basename(p)} (${montres.length})`);
  for (const x of montres) console.log(`${x.ligne}\t${TOUT ? `${x.fam}\t` : ''}${x.genre}\t${x.t}`);
}
const ailleurs = Object.keys(FAMILLES).filter((k) => k !== 'texte' && nb[k]);
if (ailleurs.length) console.log(`\nComptés à part (--tout pour les voir) : ${ailleurs.map((k) => `${nb[k]} ${FAMILLES[k]}`).join(' ; ')}.`);
console.log(`\n${nb.texte || 0} texte(s) à traduire.`);
