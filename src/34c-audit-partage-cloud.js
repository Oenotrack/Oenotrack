/* ============ MODE AUDIT › DOSSIER EN LIGNE DE L'AUDITEUR (0.84.0-alpha.1) ============
   Google Drive et OneDrive (connexion déjà donnée pour la synchronisation, mêmes autorisations « drive » et « Files.ReadWrite.All ») :
   dossier à part créé pour l'audit (jamais le dossier de synchronisation), partagé en lecture seule avec l'e-mail de l'auditeur — le
   service lui envoie le lien —, pages déposées et supprimées, accès retiré. Dropbox, dossier de l'ordinateur ou réseau : pas de lien
   (pages téléchargées). Mêmes adresses que la synchronisation : aucun hôte ajouté à la politique de sécurité. */
const auditCloudPossible = (fid) => AUDIT_PARTAGE_FOURNISSEURS.includes(fid);
const auditCloudIgnorerAbsent = async (p) => { try { return await p; } catch (e) { if (e && e.introuvable) return null; throw e; } };
async function auditCloudCreerDossier(fid, nom) {
  if (fid === 'google') { const d = await GD.creerDossier(null, nom); const j = await (await GD.api(`/drive/v3/files/${d.id}?fields=webViewLink&supportsAllDrives=true`)).json(); return { id: d.id, nom: d.nom, lien: j.webViewLink || `https://drive.google.com/drive/folders/${d.id}` }; }
  if (fid === 'onedrive') { const d = await MS.creerDossier(null, nom); const j = await (await MS.api(`${MS.item(d)}?$select=webUrl`)).json(); return { id: d.id, nom: d.nom, driveId: d.driveId, lien: j.webUrl || '' }; }
  throw { autre: true, message: 'Partage en ligne possible avec Google Drive ou OneDrive seulement.' };
}
// partage en lecture seule avec une adresse : identifiant de la permission (le service envoie lui-même le lien par e-mail)
async function auditCloudPartager(fid, dossier, email, message, fin) {
  if (fid === 'google') {
    const r = await GD.api(`/drive/v3/files/${dossier.id}/permissions?${qs({ sendNotificationEmail: 'true', emailMessage: message || '', supportsAllDrives: 'true', fields: 'id' })}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'user', role: 'reader', emailAddress: email }) });
    return (await r.json()).id;
  }
  if (fid === 'onedrive') {
    const r = await MS.api(`${MS.item(dossier)}/invite`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ recipients: [{ email }], requireSignIn: true, sendInvitation: true, roles: ['read'], message: message || '', ...(fin ? { expirationDateTime: fin } : {}) }) });
    const j = await r.json(); const x = (j.value || [])[0] || {}; if (fin && !x.expirationDateTime) AUDIT_FIN_IGNOREE.add(x.id || ''); return x.id || '';
  }
  throw { autre: true, message: 'Service de partage inconnu.' };
}
/* 0.219.0-alpha.1 (contrôle) — date de fin transmise au service, seulement quand sa documentation la permet pour ce compte (lue le
   31/12/2026) ; sinon l'accès est ouvert sans date et Œnotrack rappelle de le retirer, comme avant.
   - Google Drive : expirationTime d'une permission « user » en lecture, un an au plus ; comptes personnels gratuits exclus (annonce Google
     Workspace) : la date est posée après le partage, un refus ne gêne rien ;
   - OneDrive : expirationDateTime d'une invitation, comptes personnels avec abonnement seulement (compte professionnel : liens seulement).
   → { id, fin: true si le service a gardé la date } */
const AUDIT_FIN_IGNOREE = new Set();
const AUDIT_FIN_MAX_JOURS = 364;
// fin de la journée choisie, à l'heure de l'appareil ('' : pas de date, déjà passée, ou au-delà d'un an)
function auditFinService(expireLe, maintenant) {
  if (!isoValide(expireLe)) return ''; const [a, m, j] = expireLe.split('-').map(Number); const t = new Date(a, m - 1, j, 23, 59, 0).getTime(); const t0 = maintenant || Date.now();
  return t > t0 && t - t0 <= AUDIT_FIN_MAX_JOURS * 86400000 ? new Date(t).toISOString() : '';
}
async function auditCloudPartagerJusquau(fid, dossier, email, message, expireLe) {
  const fin = auditFinService(expireLe);
  if (fid === 'google') {
    const id = await auditCloudPartager(fid, dossier, email, message); if (!fin || !id) return { id, fin: false };
    try { const j = await (await GD.api(`/drive/v3/files/${dossier.id}/permissions/${id}?fields=id,expirationTime&supportsAllDrives=true`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'reader', expirationTime: fin }) })).json(); return { id, fin: !!(j && j.expirationTime) }; } catch (e) { return { id, fin: false }; }
  }
  if (fid === 'onedrive') {
    try {
      if (fin && (await MS.typeCompte()) === 'personal') { try { const id = await auditCloudPartager(fid, dossier, email, message, fin); return { id, fin: !!id && !AUDIT_FIN_IGNOREE.has(id) }; } catch (e) { if (!e || !e.autre) throw e; } }
      return { id: await auditCloudPartager(fid, dossier, email, message), fin: false };
    } catch (e) { if (e && e.interdit && cloudPortee('onedrive') === 'application') throw { autre: true, message: 'OneDrive refuse le partage avec l’accès limité au dossier d’Œnotrack. Ouvrez l’accès à vos fichiers (Paramètres › Sauvegarde & Drive), puis recommencez.' }; throw e; }
  }
  return { id: await auditCloudPartager(fid, dossier, email, message), fin: false };
}
async function auditCloudRetirerAcces(fid, dossier, permId) {
  if (!permId) return null;
  if (fid === 'google') return auditCloudIgnorerAbsent(GD.api(`/drive/v3/files/${dossier.id}/permissions/${permId}?supportsAllDrives=true`, { method: 'DELETE' }));
  if (fid === 'onedrive') return auditCloudIgnorerAbsent(MS.api(`${MS.item(dossier)}/permissions/${permId}`, { method: 'DELETE' }));
  return null;
}
async function auditCloudEnvoyer(fid, dossier, nom, blob) {
  if (fid === 'google') return (await GD.envoyer(dossier.id, nom, blob, blob.type || 'text/html')).id;
  if (fid === 'onedrive') return (await MS.envoyer(dossier, nom, blob, blob.type || 'text/html', null, false)).id;
  throw { autre: true, message: 'Service de partage inconnu.' };
}
async function auditCloudSupprimer(fid, dossier, ref) {
  if (!ref) return null;
  if (fid === 'google') return auditCloudIgnorerAbsent(GD.api(`/drive/v3/files/${ref}?supportsAllDrives=true`, { method: 'DELETE' }));
  if (fid === 'onedrive') return auditCloudIgnorerAbsent(MS.api(MS.item({ ...dossier, id: ref }), { method: 'DELETE' }));
  return null;
}
