/* ============ QUESTION AUX REGISTRES : FILTRE « ACHETEUR » (0.223.0-alpha.1) ============
   Un registre qui a une colonne « Acheteur » ou « Destinataire » se filtre par acheteur, quel que soit le nom écrit ce jour-là : la fiche du
   partenaire et les noms qui lui sont reliés (31g) comptent pour un seul. Choisi à l'écran, appliqué sur cet appareil, gardé avec la question
   enregistrée : filtre.acheteur = { cle: 'p:<partenaire>' | 'n:<nom plié>', nom }. La liste des acheteurs n'est jamais envoyée à l'IA ; une
   condition qu'elle pose sur cette colonne trouve aussi les noms reliés à la fiche. */
const REGA_COL_RE = /^(acheteur|destinataire|provenance ou destinataire)$/;
const regaColonne = (headers) => tabClesDe(headers || []).findIndex((c) => REGA_COL_RE.test(norm(String(c)).trim()));
const regaNet = (x) => (x && typeof x === 'object' && /^[pn]:./.test(String(x.cle || '')) ? { cle: String(x.cle).slice(0, 200), nom: String(x.nom || '').slice(0, 160) } : null);
// acheteurs d'une cellule (« A ; B » : expéditions réunies)
const regaDeCellule = (idx, v) => tabTexteValeur(v).split(' ; ').map((t) => t.trim()).filter(Boolean).map((t) => { const p = idx(t); return p ? { cle: `p:${p.id}`, nom: p.nom, noms: [t, p.nom, ...(Array.isArray(p.nomsEcrits) ? p.nomsEcrits : [])] } : { cle: `n:${nomPlie(t)}`, nom: t, noms: [t] }; });
// → { titres, lignes, col (-1 = ce registre n'a pas d'acheteur), acheteurs [{ cle, nom, n }] } ; x : filtre de la question (17ak), x.acheteur compris
function regaAppliquer(db, headers, rows, x) {
  const i = regaColonne(headers); if (i < 0) return { ...iaRegistresAppliquer(headers, rows, x), col: -1, acheteurs: [] };
  const cle = tabClesDe(headers)[i]; const idx = partenaireIndex(db); const memo = new Map(); const de = (l) => { const k = tabTexteValeur(l[i]); if (!memo.has(k)) memo.set(k, regaDeCellule(idx, l[i])); return memo.get(k); };
  const siens = x.conditions.filter((k) => k.cle === cle); const autres = { ...x, conditions: x.conditions.filter((k) => k.cle !== cle) }; const cles = tabClesDe(headers); const C = autres.conditions.filter((k) => cles.includes(k.cle));
  const L = (rows || []).filter((l) => C.every((k) => iaRegistresCondOk(l[cles.indexOf(k.cle)], k)) && siens.every((k) => iaRegistresCondOk(uniq([tabTexteValeur(l[i]), ...de(l).flatMap((a) => a.noms)]).join(' ; '), k)));
  const M = new Map(); L.forEach((l) => { const vus = new Set(); de(l).forEach((a) => { if (vus.has(a.cle)) return; vus.add(a.cle); const y = M.get(a.cle) || { cle: a.cle, nom: a.nom, n: 0 }; y.n += 1; M.set(a.cle, y); }); });
  const A = regaNet(x.acheteur); const G = A ? L.filter((l) => de(l).some((a) => a.cle === A.cle)) : L; if (A && !M.has(A.cle)) M.set(A.cle, { ...A, n: 0 });
  return { ...iaRegistresAppliquer(headers, G, autres), col: i, acheteurs: [...M.values()].sort((a, b) => frCompareNum(a.nom, b.nom)) };
}
