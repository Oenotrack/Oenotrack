/* ============ CHAMPS AJOUTÉS « PHOTO », « CONTENANT », « INTRANT » (0.223.0-alpha.1) ============
   Trois types de champ d'un formulaire personnalisé, en plus de ceux de 14-formulaires :
   - contenant, intrant : une simple référence — jamais un mouvement, jamais un décompte de stock. Gardé :
     { type, valeur: 'Cuve 1, Cuve 2', refs: [{ id, nom }] } ; un intrant est un produit (p:<id>) ou un lot du fournisseur (a:<id>) ; le nom est
     celui du jour de la saisie ;
   - photo : des images jointes. Gardé { type: 'photo', valeur: noms, pieces: [{ id, nom, mime, taille, date, garde }] } ; le document est créé
     avec l'opération (ou l'opération à réaliser), catégorie « Photo » : cpPhotosJoindre. Retirer une photo du champ d'une opération enregistrée
     laisse le document à l'opération.
   Une version antérieure lit « valeur » comme un texte ; une valeur retapée chez elle revient ici sans identifiant (nom seul).
   Ni valeur par défaut, ni condition d'affichage qui les lise. */
const CP_TYPES_LISTE = ['photo', 'contenant', 'intrant'];
const cpEstListe = (t) => CP_TYPES_LISTE.includes(t);
const CP_REFS_MAX = 40; const CP_PHOTOS_MAX = 12;
const CP_PHOTO_SANS = ['habillage', 'carton']; // formulaires dont la saisie n'est pas une opération du journal : aucun document à y joindre
const cpRefNette = (x) => (x && typeof x === 'object' && (x.id || x.nom) ? { id: String(x.id || '').slice(0, 80), nom: String(x.nom || '').trim().slice(0, 160) } : null);
const cpPieceNette = (x) => { const r = cpRefNette(x); return r ? { ...r, nom: r.nom || 'photo', ...(x.id ? { mime: String(x.mime || ''), taille: num(x.taille), ...(isoOK(x.date) ? { date: x.date } : {}), ...(x.garde && typeof x.garde === 'object' ? { garde: x.garde } : {}) } : {}) } : null; };
// état du formulaire (liste) → ce qui est gardé, ou null
function cpListeValeur(type, v) {
  const vus = new Set(); const L = (Array.isArray(v) ? v : []).map(type === 'photo' ? cpPieceNette : cpRefNette).filter((x) => { if (!x) return false; const k = x.id || `n:${x.nom}`; if (vus.has(k)) return false; vus.add(k); return true; }).slice(0, type === 'photo' ? CP_PHOTOS_MAX : CP_REFS_MAX);
  return L.length ? { valeur: L.map((x) => x.nom || x.id).join(', '), [type === 'photo' ? 'pieces' : 'refs']: L } : null;
}
// ce qui est gardé → état du formulaire (photo : repère « photo » pour cpSansPhotos)
function cpListeEtat(c) {
  const ph = !!c && c.type === 'photo'; const L = c && (ph ? c.pieces : c.refs);
  const R = Array.isArray(L) ? L.map(ph ? cpPieceNette : cpRefNette).filter(Boolean) : String((c && c.valeur) || '').split(',').map((x) => x.trim()).filter(Boolean).map((nom) => ({ id: '', nom }));
  return ph ? R.map((x) => ({ ...x, photo: true })) : R;
}
// « Valider et lot suivant » : les photos restent avec le lot photographié
function cpSansPhotos(champs) { const o = {}; Object.keys(champs || {}).forEach((k) => { const v = champs[k]; if (!(Array.isArray(v) && v.length && v[0] && v[0].photo)) o[k] = v; }); return o; }
// toutes les photos d'une opération enregistrée (champs de l'opération et de chaque moût)
const cpPhotosDe = (op) => [op, ...(Array.isArray(op && op.entrees) ? op.entrees : [])].flatMap((x) => (Array.isArray(x && x.champs) ? x.champs : [])).filter((c) => c && c.type === 'photo' && Array.isArray(c.pieces)).flatMap((c) => c.pieces).filter((p) => p && p.id);
// même chose dans l'état d'un formulaire (opération à réaliser)
const cpPhotosEtat = (f) => [f, ...(Array.isArray(f && f.entrees) ? f.entrees : [])].flatMap((x) => (x && x.champs && !Array.isArray(x.champs) ? Object.values(x.champs) : [])).filter((v) => Array.isArray(v)).flat().filter((p) => p && p.photo && p.id);
// documents « Photo » créés avec la saisie ; une photo déjà jointe ailleurs garde sa place, une photo d'avant (avant) dont le document a été
// supprimé n'est pas recréée
function cpPhotosJoindre(db, pieces, cible, avant) { const V = new Set((avant || []).map((p) => p.id)); const P = (pieces || []).filter((p) => !V.has(p.id) && !(db.docs || []).some((d) => d && d.id === p.id)); if (P.length) docsJoindre(db, P.map((p) => ({ ...p, cat: 'photo' })), cible); return P.length; }

/* ---------- ce que proposent les champs ---------- */
// intrants : lots du fournisseur en stock d'abord, puis produits ; un produit masqué ou épuisé n'est pas proposé (il reste s'il est déjà choisi)
function cpIntrantsProposes(db, R) {
  const P = (db.produits || []).filter((p) => p && p.id && p.actif !== false); const parId = new Map(P.map((p) => [p.id, p]));
  const A = (db.arrivages || []).filter((a) => a && parId.has(a.produitId) && a.numLot && !(parId.get(a.produitId).suiviStock !== false && R && R.arrUsed && arrivalRest(R, a) <= 0));
  return [...P.map((p) => ({ id: `p:${p.id}`, nom: String(p.nom || p.id) })), ...A.map((a) => ({ id: `a:${a.id}`, nom: `${parId.get(a.produitId).nom} · ${a.numLot}` }))].sort((a, b) => frCompareNum(a.nom, b.nom));
}
const cpContenantsProposes = (db) => (db.contenants || []).filter((c) => c && c.id && c.statut !== 'archive').map((c) => ({ id: c.id, nom: contName(db, c.id) }));
