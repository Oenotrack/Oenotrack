/* ============ TEXTE D'UN DOCUMENT, AVANT LECTURE (1.0.0-beta.2) ============
   Les lecteurs de documents (FDS, fiche technique, documents des fournisseurs, références cadastrales, .docx, .odt) cherchent des mots séparés
   par des blancs : leur durée dépend de la longueur de ces blancs. Le texte passe d'abord ici :
   - au-delà de 40 espaces (ou 40 lignes vides) de suite, on en garde 40 : les colonnes, séparées par 3 espaces, restent lues ;
   - option « fiche » : une ligne de plus de 4 000 caractères est coupée à un espace, et la lecture s'arrête à 2 millions de caractères
     (le document joint, lui, est gardé entier).
   Un texte ordinaire ressort identique. */
const LECTURE_BLANCS = 40; const LECTURE_LIGNE = 4000; const LECTURE_MAX = 2e6;
function lectureTexteSur(texte, o) {
  let t = String(texte == null ? '' : texte); const fiche = !!(o && o.fiche);
  if (fiche && t.length > LECTURE_MAX) t = t.slice(0, LECTURE_MAX);
  t = t.replace(/[^\S\n]{41,}/g, ' '.repeat(LECTURE_BLANCS)).replace(/\n(?:[^\S\n]*\n){41,}/g, '\n'.repeat(LECTURE_BLANCS + 1));
  if (!fiche) return t;
  return t.split('\n').map((l) => {
    if (l.length <= LECTURE_LIGNE) return l; const L = []; let i = 0;
    while (l.length - i > LECTURE_LIGNE) { const k = l.lastIndexOf(' ', i + LECTURE_LIGNE); const f = k > i ? k : i + LECTURE_LIGNE; L.push(l.slice(i, f)); i = k > i ? f + 1 : f; }
    L.push(l.slice(i)); return L.join('\n');
  }).join('\n');
}
// éléments d'un document XML, de leur ouverture à leur fermeture : chacun passe par fn, le reste est gardé tel quel (une seule lecture)
function lectureXmlBlocs(s, ouverture, fermeture, fn) {
  const re = new RegExp(ouverture, 'g'); const L = []; let i = 0; let m;
  while ((m = re.exec(s))) { const f = s.indexOf(fermeture, m.index); if (f < 0) break; L.push(s.slice(i, m.index), fn(s.slice(m.index, f + fermeture.length))); i = f + fermeture.length; re.lastIndex = i; }
  return L.join('') + s.slice(i);
}

/* ---------- classeur lu (SheetJS), avant sa mise en lignes (1.0.0-beta.2) ----------
   sheet_to_json et sheet_to_csv parcourent toute l'étendue annoncée par la feuille, cases vides comprises : une seule case remplie ou mise en forme
   tout en bas suffit à demander des millions de cases. Une feuille ordinaire n'est pas touchée. Au-delà de TAB_CASES_LIBRES cases (ou quand le
   classeur entier dépasse TAB_CASES_TOTAL), la feuille est resserrée : seules les cases remplies comptent, et un vide de plus de TAB_TROU lignes ou
   colonnes est ramené à TAB_TROU — aucune case remplie n'est perdue, les cellules fusionnées suivent. Encore trop grande ensuite : refusée, avec le
   moyen de s'en sortir. */
const TAB_CASES_LIBRES = 300000; const TAB_CASES_TOTAL = 1e6; const TAB_CASES_MAX = 5e6; const TAB_TROU = 100; const TAB_FUSION = 20000;
const TAB_REFUS = 'tableur trop étendu pour être lu : copiez le tableau seul dans un nouveau fichier, puis réessayez';
const tabCase = (a) => { const m = /^\$?([A-Z]{1,3})\$?(\d{1,7})$/.exec(a); if (!m) return null; let c = 0; for (const x of m[1]) c = c * 26 + x.charCodeAt(0) - 64; return { r: Number(m[2]) - 1, c: c - 1 }; };
const tabCaseNom = (r, c) => { let n = ''; for (let k = c + 1; k > 0; k = Math.floor((k - 1) / 26)) n = String.fromCharCode(65 + ((k - 1) % 26)) + n; return `${n}${r + 1}`; };
function tabEtendue(ref) { const [a, b] = String(ref || '').split(':'); const s = tabCase(a); const e = b === undefined ? s : tabCase(b); return s && e ? { s, e, n: Math.max(0, e.r - s.r + 1) * Math.max(0, e.c - s.c + 1) } : null; }
// rangs remplis (triés) → (rang) => nouveau rang : un vide de plus de TAB_TROU est raccourci
function tabRangs(debut, rangs) {
  const V = [debut, ...rangs.filter((x) => x > debut)]; const N = [debut]; for (let i = 1; i < V.length; i += 1) N.push(N[i - 1] + Math.min(V[i] - V[i - 1], TAB_TROU));
  return (x) => { let a = 0; let b = V.length - 1; while (a < b) { const m = Math.ceil((a + b) / 2); if (V[m] <= x) a = m; else b = m - 1; } return x < debut ? x : N[a] + Math.min(x - V[a], TAB_TROU); };
}
function tabFeuilleResserree(ws, e0) {
  const P = []; Object.keys(ws).forEach((k) => { const x = k[0] === '!' ? null : tabCase(k); const y = ws[k]; if (x && y && y.v !== undefined && y.v !== null && y.v !== '') P.push([x, y]); });
  const s = e0 ? e0.s : { r: 0, c: 0 }; const tri = (i) => Array.from(new Set(P.map(([x]) => x[i]))).sort((a, b) => a - b); const R = tri('r'); const C = tri('c'); const fr = tabRangs(s.r, R); const fc = tabRangs(s.c, C);
  const out = { '!ref': `${tabCaseNom(s.r, s.c)}:${tabCaseNom(Math.max(s.r, R.length ? fr(R[R.length - 1]) : 0), Math.max(s.c, C.length ? fc(C[C.length - 1]) : 0))}` };
  P.forEach(([x, y]) => { out[tabCaseNom(fr(x.r), fc(x.c))] = y; });
  if (Array.isArray(ws['!merges'])) out['!merges'] = ws['!merges'].filter((m) => m && m.s && m.e).map((m) => ({ s: { r: fr(m.s.r), c: fc(m.s.c) }, e: { r: fr(m.e.r), c: fc(m.e.c) } }));
  return out;
}
// fusions démesurées ramenées à l'étendue de la feuille, et somme bornée (chacune est parcourue case par case ensuite)
function tabFusions(ws, e) {
  const M = ws['!merges']; if (!Array.isArray(M)) return; const aire = (m) => (m.e.r - m.s.r + 1) * (m.e.c - m.s.c + 1); let t = 0;
  ws['!merges'] = M.filter((m) => m && m.s && m.e).map((m) => (aire(m) <= TAB_FUSION ? m : { s: m.s, e: { r: Math.min(m.e.r, e.e.r), c: Math.min(m.e.c, e.e.c) } })).filter((m) => { t += Math.max(1, aire(m)); return t <= TAB_CASES_MAX; });
}
function tabClasseurSur(wb) {
  let total = 0;
  ((wb && wb.SheetNames) || []).forEach((nom) => {
    let ws = wb.Sheets && wb.Sheets[nom]; if (!ws || !ws['!ref']) return; let e = tabEtendue(ws['!ref']);
    if (!e || e.n > TAB_CASES_LIBRES || total + e.n > TAB_CASES_TOTAL) { ws = tabFeuilleResserree(ws, e); wb.Sheets[nom] = ws; e = tabEtendue(ws['!ref']); }
    tabFusions(ws, e); total += e.n; if (total > TAB_CASES_MAX) throw new Error(TAB_REFUS);
  });
  return wb;
}
