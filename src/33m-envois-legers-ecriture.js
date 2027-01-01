/* ============ ENVOIS LÉGERS, SECONDE ÉTAPE : ÉCRIRE COMPRESSÉ DANS LE DOSSIER RELIÉ (0.225.0-alpha.1, docs/grosses-bases/PROPOSITION.md) ============
   Formes, lecture et règle : 33l-envois-legers.js. Ici, ce que cloudSynchroniser (33-cloud) appelle autour d'un envoi, seulement quand l'hôte
   l'annonce (h.envoisLegers) :
   - la forme : à chaque envoi, comprForme demande à comprBascule si le fichier part compressé. Elle vaut pour oenotrack-base.json et pour la copie du
     jour de historique/ (même texte). Synchronisation par fichier, sauvegardes et exports : ancienne forme, toujours ;
   - la liste des appareils : chaque fichier porte sync.appareils = { [marque]: { nom, version, le } }, ce que son auteur sait de l'équipe (90 jours,
     20 appareils). Tous les appareils à jour partagent donc la même liste, prennent la même décision, et la forme ne change pas d'un envoi à
     l'autre. Un appareil qui suit ce dossier depuis peu écrit compressé si le fichier qu'il vient de lire l'est déjà : un autre a attendu les
     quatorze jours. Les versions antérieures ignorent ce champ ;
   - l'annonce : un appareil que l'équipe ne connaît pas encore, ou croit resté sur une ancienne version, réécrit une fois le fichier sans rien y
     changer. Au plus une fois par version ; pas avant dix minutes, pour laisser une vraie saisie s'en charger ; refusée par le service : rien n'est
     dit, nouvel essai un autre jour ; jamais depuis un appareil au jeu d'exemple.

   APPAREIL D'AVANT LA 0.224 APRÈS LA BASCULE (essayé avec les moteurs 0.223 et 0.224)
   - il lit le fichier compressé : refusé, il n'écrit rien, ses saisies restent chez lui et partent quand il est à jour. Les autres ne le voient pas ;
   - il a écrit quand même (envoi parti juste avant de voir le fichier compressé, contenu remplacé exprès, fichier effacé puis recréé) : il redevient
     présent, l'ancienne forme revient dès l'envoi suivant de chaque appareil et y reste trente jours, ou jusqu'à sa mise à jour. C'est ce qui protège
     le mieux ses données : il continue de recevoir et d'envoyer.
   État de l'appareil (oenotrack-cloud), jamais dans la base : compresse (dernier fichier lu ou écrit : 1 compressé), versionConnue (ce que l'équipe sait
   de cet appareil), versionsADire, annonce (version annoncée), annonceDepuis, annonceEssai. */
const COMPR_ANNONCE_MS = 10 * 60000; const COMPR_CONNU_JOURS = 80; // un peu moins que les 90 jours de la liste
const COMPR_FUTUR_MS = 5 * 60000;
// fichier du dossier sous forme compressée, en clair ou chiffrée (d'après son début)
function texteCompresse(texte) {
  const t = typeof texte === 'string' ? texte.slice(0, 400) : ''; const m = FICHIER_TETE_RE.exec(t); if (!m) return false; if (m[1] === COMPR_FORMAT) return true;
  const f = /"formatVersion"\s*:\s*(\d{1,9})/.exec(t); return m[1] === CHIFFRE_FORMAT && !!f && Number(f[1]) === COMPR_CHIFFRE_VERSION;
}
/** Deux listes d'appareils réunies, la seconde venant d'un fichier (rien n'y est cru sans contrôle). Une date à venir (horloge fausse) ne l'emporte jamais
    sur une date passée ; seule, elle est ramenée à maintenant : elle ne retient donc pas l'équipe plus de trente jours. */
function comprVuesReunir(vues, recues, maintenant) {
  const t = Date.parse(maintenant) || Date.now(); const iso = new Date(t).toISOString();
  const net = (L) => { const out = {}; const futur = {}; if (syncEstObj(L)) Object.keys(L).slice(0, 200).forEach((k) => { const x = L[k]; if (SYNC_CLES_PIEGE.includes(k) || k.length > 40 || !syncEstObj(x) || !versionNum(x.version)) return;
    const y = { nom: String(x.nom || '').slice(0, 60), version: String(x.version).slice(0, 40), le: String(x.le || '') }; if (Date.parse(y.le) > t + COMPR_FUTUR_MS) futur[k] = { ...y, le: iso }; else out[k] = y; }); return { out, futur }; };
  const a = net(vues); const b = net(recues); const R = appareilsVersionsReunir(a.out, b.out);
  [a.futur, b.futur].forEach((F) => Object.keys(F).forEach((k) => { if (!R[k]) R[k] = F[k]; })); return appareilsVersionsNoter(R, null, iso);
}
// depuis quand cet appareil suit le dossier : gardé, sauf absent, illisible ou à venir (horloge corrigée depuis)
const comprDepuis = (depuis, maintenant) => { const d = Date.parse(depuis || ''); const t = Date.parse(maintenant) || Date.now(); return d && d <= t + COMPR_FUTUR_MS ? depuis : new Date(t).toISOString(); };

/* ---------- autour d'un envoi : e = état de l'appareil (modifié en place), h = hôte de cloudSynchroniser ---------- */
const comprMaintenant = (h) => cloudServiceMaintenant(h);
const comprBasculeDe = (e, o) => comprBascule({ vues: e.versionsVues, moi: o.moi, depuis: e.versionsDepuis, deja: !!e.compresse, maintenant: Date.parse(o.maintenant) || Date.now(), possible: o.possible });
// → { compresser } de cet envoi
const comprForme = (e, h) => (h.envoisLegers ? comprBasculeDe(e, { moi: h.appareil.tag, maintenant: comprMaintenant(h) }) : { compresser: false });
// fichier du dossier lu : sa forme, et ce que son auteur sait des appareils de l'équipe
function comprRecevoir(e, sync, texte, h) {
  if (!h.envoisLegers) return; e.compresse = texteCompresse(texte) ? 1 : 0;
  const q = comprMaintenant(h); const moi = h.appareil.tag; const recues = sync && syncEstObj(sync.appareils) ? comprVuesReunir(null, sync.appareils, q) : null;
  const V = comprVuesReunir(e.versionsVues, recues, q); const c = recues && recues[moi]; delete V[moi]; e.versionsVues = V;
  if (c && !((Date.parse((e.versionConnue || {}).le) || 0) > (Date.parse(c.le) || 0))) e.versionConnue = { version: c.version, le: c.le };
  // un appareil à mettre à jour que l'auteur du fichier ne connaît pas, ou croit absent
  const ici = comprAppareils(V, { moi, maintenant: Date.parse(q) }).filter((x) => x.etat === 'attendre').map((x) => x.tag); const la = recues ? comprAppareils(recues, { moi, maintenant: Date.parse(q) }).filter((x) => x.etat === 'attendre').map((x) => x.tag) : ici;
  e.versionsADire = ici.some((k) => !la.includes(k)) ? 1 : 0;
}
// auteur d'une version recouverte par notre envoi, ou d'un fichier en double : vu lui aussi
function comprVoir(e, sync, version, h) { if (!h.envoisLegers || !sync || !sync.appareil || sync.appareil === h.appareil.tag) return; const q = comprMaintenant(h); e.versionsVues = comprVuesReunir(appareilsVersionsNoter(e.versionsVues, { appareil: sync.appareil, nom: sync.appareilNom, version: version || sync.version, le: sync.ecritLe }, q), sync.appareils, q); delete e.versionsVues[h.appareil.tag]; }
// liste portée par le fichier envoyé, cet appareil compris
const comprListe = (e, h) => (h.envoisLegers ? { appareils: appareilsVersionsNoter(comprVuesReunir(e.versionsVues, null, comprMaintenant(h)), { appareil: h.appareil.tag, nom: h.appareil.nom, version: APP_VERSION, le: comprMaintenant(h) }, comprMaintenant(h)) } : {});
// envoi abouti
function comprEnvoye(e, texte, h) { if (!h.envoisLegers) return; e.compresse = texteCompresse(texte) ? 1 : 0; e.versionConnue = { version: APP_VERSION, le: comprMaintenant(h) }; e.versionsADire = 0; e.annonce = APP_VERSION; e.annonceDepuis = ''; e.annonceEssai = ''; }
/** Rien à envoyer : faut-il réécrire le fichier pour se faire connaître ? db : base de l'appareil. Note l'essai avant de répondre oui. */
function comprAnnoncer(e, h, db) {
  if (!h.envoisLegers || !e.syncId || e.annonce === APP_VERSION || !db || (db.meta && db.meta.exemple)) return false;
  const q = comprMaintenant(h); const t = Date.parse(q) || Date.now(); const c = e.versionConnue; const connu = !!c && versionNum(c.version) >= COMPR_LIT_NUM && t - (Date.parse(c.le) || 0) < COMPR_CONNU_JOURS * 86400000;
  if (connu && !e.versionsADire) { e.annonceDepuis = ''; return false; }
  const d = Date.parse(e.annonceDepuis || ''); if (!d || d > t) { e.annonceDepuis = q; return false; }
  const jour = String(q).slice(0, 10); if (t - d < COMPR_ANNONCE_MS || e.annonceEssai === jour) return false; e.annonceEssai = jour; return true;
}
/** Où l'on en est, pour Sauvegarde & Drive → { cle: 'actifs' | 'appareils' | 'suivi' | 'navigateur', attendre, absents, le (ISO, ou '') } */
function comprEtat(e, o) {
  const r = comprBasculeDe(e || {}, o); let le = r.le;
  if (r.raison === 'appareils') { const L = r.attendre.map((x) => Date.parse(x.le)); const fin = Date.parse((e && e.versionsDepuis) || '') + COMPR_SUIVI_JOURS * 86400000; const m = Math.max(...L) + COMPR_ABSENT_JOURS * 86400000; le = L.every((x) => x > 0) ? new Date(Math.max(m, !e.compresse && fin ? fin : 0)).toISOString() : ''; }
  return { cle: r.compresser ? 'actifs' : r.raison, attendre: r.attendre, absents: r.absents, le };
}
/* ---------- synchronisation par fichier : mêmes appareils suivis, pour l'information seulement ---------- */
// sync : en-tête du fichier déposé ; version : celle qui l'a écrit ; → liste à garder dans l'état de l'appareil
function syncFichierVersions(vues, sync, version, moi, maintenant) {
  const V = comprVuesReunir(vues, sync && sync.appareils, maintenant); const x = sync && sync.appareil ? { appareil: String(sync.appareil).slice(0, 40), nom: String(sync.appareilNom || '').slice(0, 60), version: version || sync.version, le: Date.parse(sync.ecritLe) <= Date.parse(maintenant) ? sync.ecritLe : maintenant } : null;
  const out = appareilsVersionsNoter(V, x, maintenant); delete out[moi]; return out;
}
const syncFichierListe = (vues, ap, maintenant) => ({ version: APP_VERSION, appareils: appareilsVersionsNoter(vues, { appareil: ap.tag, nom: ap.nom, version: APP_VERSION, le: maintenant }, maintenant) });
// un dossier est relié et synchronisé sur cet appareil (étape de la visite)
function comprDossierRelie() { try { const x = JSON.parse(window.localStorage.getItem('oenotrack-cloud') || 'null'); return !!(x && x.fournisseur && x.dossier && !x.suspendu && x.derniereSync); } catch (e) { return false; } }
