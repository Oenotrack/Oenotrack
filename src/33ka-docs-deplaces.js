/* ============ DOCUMENT D'UN DOSSIER NON CHIFFRÉ MIS À LA PLACE D'UN AUTRE : RECONNU (0.225, chantier c) ============
   Suite de 33k : un fichier chiffré porte l'identifiant de son document, un fichier en clair non. Un document joint à partir de cette version
   garde donc l'empreinte de son contenu : docs[].sha256 (SHA-256 du fichier gardé, comme docs[].garde.original.sha256 d'un PDF désarmé).
   - docAutreContenu(db, d, octets, lire) → le document de la base dont le fichier reçu porte le contenu, à la place de celui de d ; null sinon.
     Deux preuves admises seulement : (1) l'empreinte de d est connue, celle du fichier est différente et c'est celle d'un autre document ;
     (2) la taille n'est pas celle de d et le contenu est, octet pour octet, celui d'un autre document présent sur l'appareil ;
   - un contenu seulement différent (copie désarmée ou remplacée par une version antérieure, fichier retouché) reste reçu comme avant ;
   - reconnu : refusé, puis demandé à l'équipe et remis par un appareil qui a la bonne copie (33k), comme avec le chiffrement.
   Une version antérieure garde docs[].sha256 et ne s'en sert pas ; si elle désarme un PDF sans la mettre à jour, l'empreinte devient celle de
   l'ancienne copie : la preuve (1) reste juste, puisqu'il faut retrouver le contenu d'un AUTRE document. */
const DOC_SHA = new Map(); // empreintes des fichiers rangés pendant la session, lues quand la fiche du document est écrite (docMetaAdd)
async function docShaSuivre(id, blob) {
  try { const s = await sauvEmpreinte(new Uint8Array(await blob.arrayBuffer())); if (s) DOC_SHA.set(String(id), s); else DOC_SHA.delete(String(id)); } catch (e) { DOC_SHA.delete(String(id)); /* sans calcul d'empreinte (page en http) : le document se joint comme avant */ }
}
const docShaDe = (id) => DOC_SHA.get(String(id)) || '';
async function docAutreContenu(db, d, octets, lire) {
  if (!d || !d.id || !octets || !octets.length) return null; const autres = ((db && db.docs) || []).filter((x) => x && x.id && x.id !== d.id);
  if (d.sha256 && autres.some((x) => x.sha256)) { let s = ''; try { s = await sauvEmpreinte(octets); } catch (e) { s = ''; } if (s && s === d.sha256) return null; const o = s && autres.find((x) => x.sha256 === s); if (o) return o; }
  if (!(num(d.taille) > 0) || num(d.taille) === octets.length || !lire) return null;
  for (const x of autres.filter((y) => num(y.taille) === octets.length).slice(0, 5)) {
    try { const b = await lire(x.id); if (!b || b.size !== octets.length) continue; const u = new Uint8Array(await b.arrayBuffer()); if (u.length === octets.length && u.every((v, i) => v === octets[i])) return x; } catch (e) { /* copie illisible : rien n'est prouvé */ }
  }
  return null;
}
const DOC_AUTRE_MSG = 'Ce fichier du dossier est celui d’un autre document : il a été déplacé ou remplacé.';
const DOC_REMISE_MSG = 'Un appareil de l’équipe qui a la bonne copie la remettra à sa prochaine synchronisation.';
// document libéré relu dans le dossier, fichier d'un autre document : demandé à l'équipe (33k) ; → erreur dite à l'ouverture
function docDeplaceErreur(id, nom, dbRef, appliquer, uidRef) {
  const nd = clone(dbRef.current); if (docsRemettreDemander(nd, [id], { uid: (uidRef && uidRef.current) || '' })) appliquer(nd);
  return { enLigne: true, message: `Le fichier de « ${nom} » dans le dossier est celui d’un autre document : il a été déplacé ou remplacé. ${DOC_REMISE_MSG}` };
}
