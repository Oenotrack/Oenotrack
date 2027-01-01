/* ============ SUITES DES REGISTRES ET CONTRÔLES (0.226) ============
   Écrans : 67l-suites-226.jsx. Certificats de votre exploitation joints au dossier d'un client (à cocher), certificats des partenaires qui
   arrivent à échéance dans « Ma journée », ventes saisies seulement dans la DRM rattachées à un lot pour le bilan par revendication,
   modules et registres cachés qui contiennent quelque chose. */

/* ---------- dossier d'un client : certificats et attestations de l'exploitation ---------- */
const CCE_PIECE = 'c_certifs_expl';
CTRL_PIECES.push([CCE_PIECE, 'Certificats de l’exploitation']);
// fichiers d'un document qui peuvent être remis : ni version précédente, ni fichier signalé
const cceFichiers = (db, id) => fdFichiers(db, id).filter((d) => !d.archive && !(d.garde && d.garde.statut === 'suspect'));
// proposés : les documents rangés sur la fiche de l'exploitation, sauf ceux qu'un plus récent prolonge → [{ x, etat, fichiers }]
function cceListe(db, jour, garder) {
  const t = jour || todayISO(); const G = new Set(garder || []);
  return fdDocs(db, 'exploitation').filter((x) => G.has(x.id) || !fdRemplace(db, x)).map((x) => ({ x, etat: fdEtat(x, t), fichiers: cceFichiers(db, x.id) }))
    .sort((a, b) => frCompareNum(fdTypeNom(a.x.type), fdTypeNom(b.x.type)) || String(b.x.fin || '').localeCompare(String(a.x.fin || '')));
}
const cceChoix = (db, ids) => { const K = new Set(Array.isArray(ids) ? ids : []); return K.size ? cceListe(db, null, [...K]).filter((l) => K.has(l.x.id)).map((l) => l.x.id) : []; };
const cceChoisis = (db, ids, jour) => { const K = new Set(Array.isArray(ids) ? ids : []); return K.size ? cceListe(db, jour, [...K]).filter((l) => K.has(l.x.id)) : []; };
function cceTables(db, ids, jour) {
  return [{ titres: ['Document', 'Organisme', 'N°', 'Valable du', 'Valable jusqu’au', 'État'], lignes: cceChoisis(db, ids, jour).map(({ x, etat }) => [fdTypeNom(x.type), x.organisme || '', x.numero || '', x.debut || '', x.fin || '', CTRL_FD_ETATS[etat] || '']), vide: 'Aucun certificat joint.' }];
}
// ce qui reste à vérifier sur les certificats cochés
function cceManques(db, ids, jour) {
  const L = cceChoisis(db, ids, jour); const out = []; const P = ['params', 'entreprise'];
  const e = L.filter((l) => l.etat === 'expire').length; if (e) out.push(['certexpire', `${e} certificat(s) joint(s) à ce dossier expiré(s).`, ...P]);
  const v = L.filter((l) => l.etat === 'avenir').length; if (v) out.push(['certavenir', `${v} certificat(s) joint(s) à ce dossier pas encore valable(s).`, ...P]);
  const s = L.filter((l) => !l.fichiers.length).length; if (s) out.push(['certfichier', `${s} certificat(s) joint(s) sans fichier rangé : à remettre à part.`, ...P]);
  return out;
}
// documents (fichiers) à ajouter à la fin du PDF du dossier
const cceDocsIds = (db, ids) => cceChoisis(db, ids).flatMap((l) => l.fichiers.map((d) => d.id));

/* ---------- « Ma journée » : certificats des partenaires expirés ou qui expirent bientôt ---------- */
JOURNEE_SECTIONS.push({ id: 'certifs', label: 'Certificats des partenaires', icone: '📜' }); JOURNEE_RAPPELS.push('certifs'); JOURNEE_RAPPELS_LIBELLES.certifs = 'Certificats des partenaires'; JOURNEE_SORTES_ETAT.push('certifpart');
const journeeCertifs = (db, jour) => fdATraiter(db, 'partenaires', jour).map(({ x, etat }) => ({ cle: `cp:${x.id}`, sorte: 'certifpart', docId: x.id, ficheId: x.fournisseurId, nom: (fdFournisseur(db, 'partenaires', x.fournisseurId) || {}).nom || '', type: fdTypeNom(x.type), etat, date: x.fin, tone: etat === 'expire' ? 'bad' : 'warn', tri: x.fin || '' })).sort(journeeTri);

/* ---------- dépôt d'un certificat depuis la fiche d'un partenaire ---------- */
// fid : partenaire déjà choisi ; autreNom = null (rien à dire), '' (son nom n'est pas dans le document) ou le nom d'un autre partenaire cité
function fdDepotLu(db, r, fid, texte, ia) {
  if (!fid) return r; const lu = ia ? ia.fournisseurId || '' : r.fournisseurId || ''; const nom = lu ? (fdFournisseur(db, 'partenaires', lu) || {}).nom || '' : ia ? ia.fournisseurNom || '' : '';
  return { ...r, fournisseurId: fid, archiveId: undefined, luId: lu, autreNom: lu === fid || (!texte && !ia) ? null : nom };
}

/* ---------- bilan par revendication : ventes saisies seulement dans la DRM, rattachées à un lot fini ----------
   db.ventesDrmLots = [{ id, periode, produitId, finiId, nb (flacons de 75 cL, comme la DRM), par, le }]. Rien n'est rattaché d'office ;
   la DRM et les stocks ne changent pas : seul le bilan par revendication compte ces ventes, dans la revendication du lot. */
const vdlListe = (db) => (Array.isArray(db && db.ventesDrmLots) ? db.ventesDrmLots : []).filter((x) => x && x.id && x.finiId && num(x.nb) > 0);
const vdlNb = (x) => num(x.ventesFrance) + num(x.ventesFranceAnt) + num(x.definitives);
const vdlDoc = (p) => (p.type === 'M' ? `DRM ${String(p.mois).padStart(2, '0')}/${p.annee}` : `DRM ${p.campagne ? p.campagne.nom : p.annee}`);
// ventes saisies : une par période et par produit ; une saisie annuelle dont la campagne a des saisies mensuelles n'est pas comptée deux fois
function vdlVentes(db, debut, fin) {
  const S = (db.drmSorties || []).filter((x) => x && x.produitId && vdlNb(x) > 0); const P = drmProduitsDe(db); const L = vdlListe(db);
  return S.map((x) => ({ x, p: drmPeriode(db, x.periode) })).filter(({ p }) => p && p.type !== 'X' && (!debut || p.d2 >= debut) && (!fin || p.d2 <= fin))
    .filter(({ x, p }) => p.type !== 'A' || !S.some((y) => { const q = y.produitId === x.produitId && drmPeriode(db, y.periode); return q && q.type === 'M' && q.d1 >= p.d1 && q.d2 <= p.d2; }))
    .map(({ x, p }) => {
      let reste = vdlNb(x); const lignes = L.filter((l) => l.periode === x.periode && l.produitId === x.produitId).sort((a, b) => (a.id < b.id ? -1 : 1)).map((l) => { const f = (db.lotsFinis || []).find((y) => y && y.id === l.finiId && y.sourceLotId) || null; const nb = f ? Math.min(num(l.nb), reste) : 0; reste -= nb; return { l, f, nb }; });
      return { cle: `${x.periode}|${x.produitId}`, periode: x.periode, produitId: x.produitId, produit: (P.find((y) => y.id === x.produitId) || {}).libelle || '', p, nb: vdlNb(x), rattache: vdlNb(x) - reste, reste, lignes };
    }).sort((a, b) => (a.p.d2 === b.p.d2 ? frCompareNum(a.produit, b.produit) : a.p.d2 < b.p.d2 ? 1 : -1));
}
// ce que le bilan compte : [{ date, lotId, L, nb, doc }] ; jamais plus que la saisie de la DRM
const vdlEffets = (db) => (vdlListe(db).length ? vdlVentes(db).flatMap((v) => v.lignes.filter((y) => y.nb > 0).map((y) => ({ date: v.p.d2, lotId: y.f.sourceLotId, L: y.nb * DRM_BOUTEILLE_L, nb: y.nb, doc: vdlDoc(v.p) }))) : []);
// lots finis de ce produit, avec ce qu'il en reste à la fin de la période (flacons de 75 cL), ventes déjà rattachées déduites
function vdlLots(db, v, sauf) {
  const R = getR(db); const P = drmProduitsDe(db); const cache = {}; const deja = {}; vdlListe(db).filter((l) => l.id !== sauf).forEach((l) => { deja[l.finiId] = (deja[l.finiId] || 0) + num(l.nb); });
  return (db.lotsFinis || []).filter((f) => f && f.id && f.sourceLotId && (!f.date || f.date <= v.p.d2) && drmProduitDuLot(db, P, [R], f.sourceLotId, cache) === v.produitId)
    .map((f) => ({ id: f.id, code: f.code || '', designation: f.designation || '', qualif: qLabel((R.lots[f.sourceLotId] || {}).qualif), reste: Math.max(0, Math.round(finiStockTotal(db, f, v.p.d2) * (num(f.volBouteilleL) || DRM_BOUTEILLE_L) / DRM_BOUTEILLE_L) - num(deja[f.id])) })).sort((a, b) => frCompareNum(a.code, b.code));
}
function vdlSave(db, s, uid, maintenant) {
  const v = vdlVentes(db).find((x) => x.periode === s.periode && x.produitId === s.produitId); if (!v) return fail('Cette vente n’est plus dans la DRM.');
  const f = vdlLots(db, v).find((x) => x.id === s.finiId); if (!f) return fail('Choisissez le lot fini vendu.', { champ: 'finiId' });
  const nb = hasNum(s.nb) ? num(s.nb) : NaN; if (!(nb > 0) || !Number.isInteger(nb)) return fail('Nombre de flacons : entier supérieur à zéro.', { champ: 'nb' });
  const id = `vdl-${hash36(`${v.cle}|${f.id}`)}`; const cur = v.lignes.find((y) => y.l.id === id); const libre = v.reste + (cur ? cur.nb : 0);
  if (nb > libre) return fail(`Il reste ${fmt(libre)} flacon(s) de cette vente à rattacher.`, { champ: 'nb' });
  if (!Array.isArray(db.ventesDrmLots)) db.ventesDrmLots = []; const o = { ...(cur ? cur.l : {}), id, periode: v.periode, produitId: v.produitId, finiId: f.id, nb, par: uid || '', le: maintenant || new Date().toISOString() };
  const i = db.ventesDrmLots.findIndex((x) => x && x.id === id); if (i >= 0) db.ventesDrmLots[i] = o; else db.ventesDrmLots.push(o); return okr({ id, depasse: nb > f.reste + (cur ? cur.nb : 0) });
}
function vdlRetirer(db, id) { if (!vdlListe(db).some((x) => x.id === id)) return fail('Rattachement introuvable.'); db.ventesDrmLots = db.ventesDrmLots.filter((x) => !(x && x.id === id)); return okr(); }

/* ---------- « Afficher ou cacher » : registres cachés qui contiennent des lignes ---------- */
// registres cachés d'après l'arbre de la page (un registre « affiché dès qu'il contient des lignes » n'est pas caché) → [{ id, label, carte }]
const scrCaches = (A) => structureArbreLignes(A).filter((l) => l.groupe === 'registres' && !l.montre).map((l) => ({ id: l.cle.slice(9), cle: l.cle, label: l.label, carte: l.carte }));
// ceux qui ont des lignes, d'après les nombres déjà comptés { id: { n } }
const scrPleins = (L, nb) => L.filter((x) => nb && nb[x.id] && nb[x.id].n > 0).map((x) => ({ ...x, n: nb[x.id].n }));
