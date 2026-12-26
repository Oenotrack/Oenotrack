/* ============ SYNCHRONISATION LÉGÈRE (0.206.0-alpha.1, audit L8-09) ============
   Constat : toutes les 30 secondes, l'appareil relisait et déchiffrait l'instantané de la dernière version, puis calculait l'empreinte de toute
   la base, même quand rien n'avait changé ; et la base entière partait trois secondes après chaque saisie, sur un réseau lent aussi.
   1. Empreinte gardée (syncMemoEmpreinte) : la base affichée n'est jamais modifiée sur place (act en fait une copie) — même objet, même
      empreinte. Deux filets si un code la modifiait quand même : une signature rapide (nombre d'éléments, date de modification, compteur), et
      un calcul refait toutes les dix minutes ou à la demande (« Synchroniser maintenant »). Le moteur et les simulations, qui modifient une
      base sur place, ne s'en servent pas : cloudSynchroniser recalcule l'empreinte quand l'hôte ne donne pas h.empreinte.
   2. Envois regroupés (envoiDelai) : l'attente après la dernière saisie suit la durée du dernier envoi — 3 s sur un réseau rapide, comme
      avant ; au plus 20 s, et jamais plus d'une minute après la première saisie en attente. Envoi aussitôt quand l'application passe en
      arrière-plan, se verrouille, se ferme, ou que le réseau revient.
   Rien de nouveau dans la base ni dans le fichier du dossier : lu et réécrit comme avant par toutes les versions. */
const EMPREINTE_REVOIR_MS = 10 * 60000;
function syncSignature(db) {
  if (!db || typeof db !== 'object') return ''; const m = db.meta || {}; let n = 0; let s = '';
  Object.keys(db).forEach((k) => { n += 1; if (Array.isArray(db[k])) s += `,${db[k].length}`; });
  return `${m.modifLe || ''}|${m.seq || ''}|${n}${s}`;
}
/** Empreinte de la base qui part de l'appareil (syncSortie), gardée pour la dernière base vue. calcul : remplaçable par les tests. */
function syncMemoEmpreinte(calcul) {
  const c = calcul || ((db) => syncEmpreinte(syncSortie(db))); let m = null;
  const connue = (db) => (m && m.db === db && m.sig === syncSignature(db) ? m.e : '');
  // o : { maintenant (ms), revoir : calcul refait dans tous les cas }
  const de = (db, o) => {
    const t = Number(o && o.maintenant) || Date.now(); const e = o && o.revoir ? '' : connue(db);
    if (e && t >= m.le && t - m.le < EMPREINTE_REVOIR_MS) return e;
    m = { db, sig: syncSignature(db), e: c(db), le: t }; return m.e;
  };
  return { connue, de, oublier: () => { m = null; } };
}

const ENVOI_MIN_MS = 3000; const ENVOI_MAX_MS = 20000; const ENVOI_PLAFOND_MS = 60000; const ENVOI_VERROU_MS = 10000;
/**
 * Attente (ms) avant d'envoyer, comptée depuis maintenant.
 * o : { duree (ms du dernier envoi de la base), depuis (ms : première saisie en attente), maintenant (ms) }
 */
function envoiDelai(o) {
  const duree = Math.max(0, Number(o && o.duree) || 0); const attente = Math.min(ENVOI_MAX_MS, Math.max(ENVOI_MIN_MS, Math.round(duree * 2)));
  const t = Number(o && o.maintenant) || Date.now(); const d = Number(o && o.depuis) || t; const reste = ENVOI_PLAFOND_MS - Math.max(0, t - d);
  return Math.max(0, Math.min(attente, reste));
}
// envois espacés parce que le réseau est lent : dit dans Sauvegarde & Drive → null | { secondes, taille (« 2,7 Mo ») }
function envoiLent(x) {
  const ms = Number(x && x.ms) || 0; if (ms * 2 <= ENVOI_MIN_MS) return null; const o = Number(x && x.octets) || 0;
  return { secondes: Math.max(1, Math.round(ms / 1000)), taille: o >= 1048576 ? `${(o / 1048576).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(o / 1024))} Ko` };
}
// fermeture de la page à retenir : des saisies partent en ce moment ou attendent leur envoi, et le service est joignable
function envoiFermetureARetenir(o) {
  if (!o || !o.lie || o.suspendu || o.libre || o.enLigne === false) return false;
  return !!o.aEnvoyer && (!o.statut || o.statut === 'ok' || o.statut === 'synchro');
}
// page rechargée ou quittée par Œnotrack lui-même (verrouillage du coffre, icônes, page de connexion d'un service) : rien n'est retenu
const ENVOI_FERMETURE = { libreJusqua: 0 };
function envoiFermetureLibre() { ENVOI_FERMETURE.libreJusqua = Date.now() + 5000; }
const envoiFermetureEstLibre = () => Date.now() < ENVOI_FERMETURE.libreJusqua;
