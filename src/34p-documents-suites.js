/* ============ DOCUMENTS D'UN HABILLAGE, CHAMPS QUI CITENT UNE CUVE OU UN INTRANT (0.224, chantier b) ============
   1. Un habillage ou une mise en carton reçoit ses propres documents : db.docs, cible { type: 'habillage', id }. Droits de cette saisie
      (Dégorgement ou Mise en flacons) ; ils partent avec elle. Une photo d'un champ ajouté (16qe) devient l'un de ces documents.
   2. « Cité par » : opérations, habillages et opérations à réaliser dont un champ « contenant » ou « intrant » cite une cuve ou un produit
      (ou l'un de ses lots). Simple lecture du journal : jamais un mouvement ni un décompte de stock ; rien n'est gardé. */
const HAB_DOC = 'habillage';
const habDocs = (db, id) => docsOf(db, HAB_DOC, id).filter((d) => !d.archive);
const habDocCible = (d) => !!(d && d.cible && d.cible.type === HAB_DOC);
// retirés avec l'habillage → identifiants des fichiers à effacer de l'appareil
function habDocsRetirer(db, id) { const D = docsOf(db, HAB_DOC, id).map((d) => d.id); if (D.length) db.docs = db.docs.filter((d) => !(d && D.includes(d.id))); return D; }
// document parti avec son habillage supprimé (gardeDroits : la suppression de l'habillage est déjà contrôlée)
const habDocParti = (d, apres) => habDocCible(d) && !(apres.habillages || []).some((h) => h && h.id === d.cible.id);

/* ---------- cité par ---------- */
const CITE_MAX = 200;
// cible = { type: 'contenant' | 'intrant', id } → [{ kind: 'op' | 'hab' | 'prev', id, date, titre, champ, nom }], du plus récent au plus ancien
function citePar(db, cible) {
  if (!cible || !cible.id) return []; const T = cible.type; const ids = new Set(T === 'intrant' ? [`p:${cible.id}`, ...(db.arrivages || []).filter((a) => a && a.produitId === cible.id).map((a) => `a:${a.id}`)] : [cible.id]); const out = [];
  const voir = (L, x) => (Array.isArray(L) ? L : []).forEach((c) => { if (!c || c.type !== T || !Array.isArray(c.refs)) return; const V = c.refs.filter((r) => r && ids.has(r.id)); if (V.length) out.push({ ...x, champ: String(c.label || ''), nom: V.map((r) => r.nom).filter(Boolean).join(', ') }); });
  (db.ops || []).forEach((o) => { if (!o || !o.id) return; const x = { kind: 'op', id: o.id, date: o.date || '', titre: opNom(o) }; voir(o.champs, x); (Array.isArray(o.entrees) ? o.entrees : []).forEach((e) => voir(e && e.champs, x)); });
  (db.habillages || []).forEach((h) => { if (h && h.id) voir(h.champs, { kind: 'hab', id: h.id, date: h.date || '', titre: [h.type === 'carton' ? 'Mise en carton' : 'Habillage', h.code].filter(Boolean).join(' ') }); });
  (db.previsions || []).forEach((p) => {
    if (!p || !p.id || p.statut !== 'prevue' || !p.f || !p.f.champs || Array.isArray(p.f.champs)) return; const L = formulaireDe(db, p.sousType || p.type).perso.filter((d) => d.type === T);
    L.forEach((d) => voir([{ type: T, label: d.label, refs: p.f.champs[d.id] }], { kind: 'prev', id: p.id, date: p.date || '', titre: opNom(p) }));
  });
  return out.sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1)).slice(0, CITE_MAX);
}
