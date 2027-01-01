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
