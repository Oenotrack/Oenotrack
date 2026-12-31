/* ============ DATE PROPRE DE CHAQUE FICHE, VERSION DE L'APPAREIL QUI ÉCRIT (0.219.0-alpha.1, contrôle des audits L2-05 et L2-13) ============
   1. fichesDater : après une modification acceptée (act, 90-app), chaque fiche dont le contenu a changé reçoit modifLe = l'heure de cet
      appareil (ISO complet). Quand deux appareils ont changé le même champ de la même fiche, la correction la plus récente l'emporte
      (syncGagnantDe, 32-sync), avec ou sans identifiants — avant, sans date sur la fiche, c'était la base modifiée en dernier, pour autre
      chose peut-être. Un seul endroit : jamais une normalisation, une migration, une réunion, un import ni un enregistrement automatique.
      Pas de faux changement : contenu identique → la date d'avant est remise ; une fiche que sa fonction vient déjà de dater n'est pas
      redatée ; une création n'est pas datée (rien à départager). Les opérations gardent leur date de 34e (modifieLe) ; comptes, profils
      et journaux ne sont pas concernés (mise en attente, ajout seul).
      modifLe est lu depuis 0.58 par toutes les versions (jamais un conflit, la date la plus récente est gardée) : une version antérieure
      départage donc aussi avec elle ; elle garde le champ sans le mettre à jour — voir syncFicheNonDatee.
   2. appareilsVersions : version d'Œnotrack de chaque appareil vu dans le dossier commun (état de la synchronisation, jamais la base). */
const FICHE_DATE_CLE = 'modifLe';
const FICHES_NON_DATEES = ['meta', 'ops', 'utilisateurs', 'profils', 'gardeJournal', 'journalPressoir', 'ticketsImprimes', 'fiches']; // en plus de SYNC_MARQUES_HORS
const FICHES_LISTES = ['equipements', 'locaux']; // fiches du matériel rangées dans db.lists
const FICHE_DATE_FRAICHE_MS = 2 * 60000;
// même contenu, date de la fiche mise à part (sans rien construire)
function ficheMemeContenu(a, b) {
  if (a === b) return true; for (const k in a) if (k !== FICHE_DATE_CLE && !csEgal(a[k], b[k])) return false;
  for (const k in b) if (k !== FICHE_DATE_CLE && a[k] === undefined && b[k] !== undefined) return false; return true;
}
// date complète que la fonction d'enregistrement vient de poser elle-même
function ficheDejaDatee(a, x, t) {
  const L = (o) => [o.modifieLe, o.maj && typeof o.maj === 'object' ? o.maj.le : o.maj, o.le, o.modifLe]; const A = L(a);
  return L(x).some((v, i) => typeof v === 'string' && v.length > 10 && v !== A[i] && Math.abs((Date.parse(v) || 0) - t) <= FICHE_DATE_FRAICHE_MS);
}
/** avant : base d'avant ; d : base modifiée (datée sur place) ; maintenant : ISO → nombre de fiches datées */
function fichesDater(avant, d, maintenant) {
  if (!avant || !d) return 0; const iso = maintenant || new Date().toISOString(); const t = Date.parse(iso) || Date.now(); let n = 0;
  const liste = (A, B, cle) => {
    if (A === B || !Array.isArray(A) || !Array.isArray(B) || !A.length) return; const key = cle || ((x) => x.id); let M = null;
    for (let i = 0; i < B.length; i += 1) {
      const x = B[i]; if (!syncEstObj(x)) continue; const id = key(x); if (id === undefined || id === null) continue;
      let a = A[i]; if (!syncEstObj(a) || key(a) !== id) { if (!M) M = parId(A.filter(syncEstObj), key); a = M.get(id); }
      if (!a || a === x) continue;
      if (ficheMemeContenu(a, x)) { if (a[FICHE_DATE_CLE] !== x[FICHE_DATE_CLE]) { if (a[FICHE_DATE_CLE] === undefined) delete x[FICHE_DATE_CLE]; else x[FICHE_DATE_CLE] = a[FICHE_DATE_CLE]; } continue; }
      if (ficheDejaDatee(a, x, t)) continue; x[FICHE_DATE_CLE] = iso; n += 1;
    }
  };
  Object.keys(d).forEach((k) => { if (!FICHES_NON_DATEES.includes(k) && !SYNC_MARQUES_HORS.includes(k)) liste(avant[k], d[k], SYNC_CLES[k]); });
  FICHES_LISTES.forEach((k) => liste((avant.lists || {})[k], (d.lists || {})[k])); return n;
}
// réunion avec une version écrite par un Œnotrack d'avant 0.219 : fiche changée là-bas sans changer de date → sa date ne dit rien
const FICHES_DATEES_DEPUIS = versionNum('0.219.0-alpha.1');
const syncVersionSansDates = (v) => { const n = versionNum(v); return !!n && n < FICHES_DATEES_DEPUIS; };
const syncFicheNonDatee = (ctx, b, r) => !!ctx.sansDatesR && !!b && !!r && !!syncDateElement(b) && syncDateElement(b) === syncDateElement(r);

/* ---------- version de chaque appareil vu dans le dossier commun ---------- */
const VERSION_ANCIENNE_JOURS = 30;
const VERSION_SURE = '0.203.0-alpha.1'; // depuis elle, deux envois au même moment ne se recouvrent plus
const APPAREILS_VERSIONS_MAX = 20; const APPAREILS_VERSIONS_JOURS = 90;
// date de publication d'une version (celle de la version connue la plus proche avant elle)
function versionDate(v) { const n = versionNum(v); if (!n) return ''; const x = CHANGELOG.find((y) => versionNum(y.v) <= n); return x ? x.date : ''; }
/** version très ancienne : d'avant VERSION_SURE, ou publiée plus de VERSION_ANCIENNE_JOURS jours avant celle-ci */
function versionTresAncienne(v) {
  const n = versionNum(v); if (!n || n >= APP_NUM) return false; if (n < versionNum(VERSION_SURE)) return true;
  const a = Date.parse(versionDate(v)); const b = Date.parse(versionDate(APP_VERSION)); return !!a && !!b && b - a > VERSION_ANCIENNE_JOURS * 86400000;
}
// L : { [marque de l'appareil]: { nom, version, le } }
function appareilsVersionsNoter(L, x, maintenant) {
  const out = { ...(syncEstObj(L) ? L : {}) }; if (x && x.appareil && versionNum(x.version)) out[String(x.appareil)] = { nom: String(x.nom || ''), version: String(x.version), le: x.le || maintenant };
  const lim = (Date.parse(maintenant) || Date.now()) - APPAREILS_VERSIONS_JOURS * 86400000; const E = Object.entries(out).filter(([k, v]) => !SYNC_CLES_PIEGE.includes(k) && syncEstObj(v) && (Date.parse(v.le) || 0) >= lim).sort((a, b) => (Date.parse(b[1].le) || 0) - (Date.parse(a[1].le) || 0));
  return Object.fromEntries(E.slice(0, APPAREILS_VERSIONS_MAX));
}
// appareils à mettre à jour, le plus récemment vu d'abord
const appareilsAnciens = (L) => Object.values(syncEstObj(L) ? L : {}).filter((x) => x && versionTresAncienne(x.version)).sort((a, b) => (Date.parse(b.le) || 0) - (Date.parse(a.le) || 0));
