/* ============ REGISTRES D'UN SEUL SITE, COLONNE « CAMPAGNE » (0.219.0-alpha.1, audit de traçabilité R04 et T19) ============
   « Site » en tête des registres : les lignes de ce site seulement, à l'écran, à l'impression, en PDF et dans le tableur.
   Site d'une ligne, dans l'ordre : sa colonne « Site », les cuves (ou le matériel) écrites sur la ligne, la saisie reliée (siteElementListe,
   34f), le lot. Une ligne qui touche deux sites (transfert, livraison) figure dans les deux. Une ligne dont le site est inconnu n'est pas
   montrée : son nombre est toujours dit, à l'écran et sur le papier. Un registre sans site (parcelles, intrants…) ou dont le solde court
   d'une ligne à l'autre est gardé entier, et c'est dit aussi. Rien dans la base. */
const REG_SITE_ENTIER = ['parcelles', 'arrivages', 'intrants_fiches', 'produits_hygiene', 'produits_maintenance', 'operateurs_liste', 'bilan', 'bilan_liqueurs', 'stock_hygiene', 'detention', 'sous_produits', 'fiches', 'ventes_raisins', 'vci', 'travail_facon', 'consommables', 'reserve_champagne', 'degustations'];
const REG_SITE_COLS_LIEU = /^(Cuves?|Contenants?|Contenant\(s\)|Contenant prélevé|Cuves? (avant|après|finale|d’origine)|Cible|Pressoir)\b/;
const REG_SITE_COLS_LOT = ['Lot', 'Lot(s)', 'Lot de tirage', 'Lot fini', 'Lot en cuve', 'Lot d’origine'];
const REG_SITE_KINDS = { op: 'op', hab: 'habillage', fini: 'fini' };
// noms propres de la base → sites (cuves, matériel, locaux ; un même nom sur deux sites : les deux)
function regSiteIndex(db) {
  const N = new Map(); const ok = new Set((db.sites || []).map((s) => s && s.id)); const add = (nom, id) => { const k = String(nom || '').trim(); if (!k || !ok.has(id)) return; if (!N.has(k)) N.set(k, new Set()); N.get(k).add(id); };
  (db.contenants || []).forEach((c) => c && add(contName(db, c.id), c.siteId)); (db.contenants || []).forEach((c) => c && add(c.nom, c.siteId));
  ((db.lists || {}).equipements || []).forEach((e) => e && add(e.label, e.siteId)); ((db.lists || {}).locaux || []).forEach((e) => e && add(e.label, e.siteId));
  const S = new Map((db.sites || []).filter(Boolean).map((s) => [s.nom, s.id])); const lots = new Map(); (db.lots || []).forEach((l) => { if (l && l.code) { if (!lots.has(l.code)) lots.set(l.code, []); lots.get(l.code).push(l.id); } });
  const finis = new Map(); (db.lotsFinis || []).forEach((f) => { if (f && f.code) finis.set(f.code, f); }); const ops = new Map((db.ops || []).filter(Boolean).map((o) => [o.id, o])); const habs = new Map((db.habillages || []).filter(Boolean).map((h) => [h.id, h]));
  const marcs = new Map(); ops.forEach((o) => { if (o.type === 'pressurage') (Array.isArray(o.charges) ? o.charges : []).forEach((c) => { if (c && c.apportId) marcs.set(c.apportId, [...(marcs.get(c.apportId) || []), o]); }); }); // pesée sans quai noté : là où elle a été pressée
  return { N, S, lots, finis, ops, habs, marcs, vus: new Map() };
}
function regSiteCellule(I, v, M) {
  const t = String(v || '').trim(); if (!t) return []; if (M.has(t)) return [...M.get(t)];
  // « Cuve 05 (25,0 hL) + Cuve 06 » : chaque morceau, sans le volume
  return uniq(t.split(/ \+ | ; |, /).flatMap((x) => { const y = x.trim(); const z = y.replace(/ \([^()]*\)$/, ''); return [...(M.get(y) || M.get(z) || [])]; }));
}
function regSiteLot(db, R, I, code) {
  const c = String(code || '').trim(); if (!c) return []; if (I.vus.has(c)) return I.vus.get(c); let out = [];
  if (I.finis.has(c)) out = siteElementListe(db, 'fini', I.finis.get(c), R); if (!out.length) out = uniq((I.lots.get(c) || []).flatMap((id) => siteElementListe(db, 'lot', id, R)));
  if (!out.length && / \+ /.test(c)) out = uniq(c.split(' + ').flatMap((x) => regSiteLot(db, R, I, x))); I.vus.set(c, out); return out;
}
// sites d'une ligne ; [] = inconnu
function regSiteLigne(db, R, g, i, I, C) {
  const row = g.rows[i]; if (C.site >= 0) { const n = String(row[C.site] || '').trim(); if (n) return I.S.has(n) ? [I.S.get(n)] : regSiteCellule(I, n, new Map([...I.S].map(([k, v]) => [k, [v]]))); if (g.comptes) return []; }
  const L = uniq(C.lieux.flatMap((j) => regSiteCellule(I, row[j], I.N))); if (L.length) return L;
  const e = row.ecr || null; const l = (g.liens || [])[i] || null; const kind = REG_SITE_KINDS[e ? e[0] : l ? l.kind : '']; const x = !kind ? null : e ? e[1] : kind === 'op' ? I.ops.get(l.id) : kind === 'habillage' ? I.habs.get(l.id) : I.finis.get(l.id);
  if (x) { const s = siteElementListe(db, kind, x, R); if (s.length) return s; if (kind === 'op' && x.type === 'apport' && I.marcs.has(x.id)) { const m = uniq(I.marcs.get(x.id).flatMap((o) => siteElementListe(db, 'op', o, R))); if (m.length) return m; } }
  for (const j of C.lots) { const s = regSiteLot(db, R, I, row[j]); if (s.length) return s; }
  return [];
}
/* registre réduit à un site → copie { …, siteId, siteNom, sansSite } ; `siteEntier: true` quand il n'est pas tenu par site ; site vide : tel quel */
function regSiteFiltrer(db, R, g, siteId, index) {
  if (!g || !siteId) return g; const s = (db.sites || []).find((x) => x && x.id === siteId); if (!s) return g; if (REG_SITE_ENTIER.includes(g.id)) return { ...g, siteEntier: true, siteNom: s.nom, siteId };
  const H = g.headers || []; const ix = (f) => H.map((h, i) => (f(h) ? i : -1)).filter((i) => i >= 0);
  const C = { site: H.indexOf('Site'), lieux: ix((h) => REG_SITE_COLS_LIEU.test(h) || (g.id === 'contenants' && h === 'Nom') || (g.id === 'stocks' && h === 'Désignation')), lots: ix((h) => REG_SITE_COLS_LOT.includes(h) || /^Lot \/ n/.test(h) || (['lots', 'lotsfinis', 'mises', 'habillages'].includes(g.id) && ['Code', 'Code lot fini', 'N° de lot'].includes(h))) };
  const I = index || regSiteIndex(db); const n = (g.rows || []).length; const garde = []; let sans = 0;
  for (let i = 0; i < n; i += 1) { const S = regSiteLigne(db, R, g, i, I, C); if (!S.length) sans += 1; else if (S.includes(siteId)) garde.push(i); }
  const out = { ...g, siteId, siteNom: s.nom, sansSite: sans }; Object.keys(g).forEach((k) => { if (Array.isArray(g[k]) && ['rows', 'liens', 'manques'].includes(k) && g[k].length === n) out[k] = garde.map((i) => g[k][i]); });
  if (Array.isArray(g.aCompleterLignes)) { const P = new Map(garde.map((i, j) => [i, j])); out.aCompleterLignes = g.aCompleterLignes.filter((i) => P.has(i)).map((i) => P.get(i)); out.aCompleter = out.aCompleterLignes.length; }
  if (Array.isArray(g.comptes)) out.comptes = g.comptes.filter((c) => c.siteId === siteId);
  return out;
}
// ligne « Site(s) » des mentions (papier, PDF, tableur) : le site choisi, et ce qui n'est pas montré
function regSiteMentions(L, g) {
  if (!g || !g.siteId) return L; const t = g.siteEntier ? 'tous (registre non tenu par site)' : `${g.siteNom}${g.sansSite ? ` — ${g.sansSite} ligne(s) sans site connu, non montrée(s)` : ''}`;
  return L.map(([k, v]) => (k === 'Site(s)' ? [k, t] : [k, v]));
}
// colonne « Campagne » retirée quand la période est une seule campagne (elle est déjà dite dans l'en-tête et les mentions)
function regSansCampagne(g, P) {
  if (!g || !P || !['camp', 'campagne'].includes(P.mode) || !Array.isArray(g.headers)) return g; const j = g.headers.indexOf('Campagne'); if (j < 0 || !(g.rows || []).length || new Set(g.rows.map((r) => r[j])).size > 1) return g;
  const sans = (r) => regEcrGarder(r, r.filter((v, i) => i !== j)); return { ...g, headers: g.headers.filter((h, i) => i !== j), rows: g.rows.map(sans) };
}
