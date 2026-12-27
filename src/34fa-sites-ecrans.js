/* ============ DROITS LIMITÉS À UN SITE : LES ÉCRANS SUIVENT (0.211.0-alpha.1) ============
   Complète 34f-sites-droits.js (site d'un élément, refus d'écriture) pour ce que les écrans montrent et proposent (40g-sites-droits.jsx) :
   - siteLotRaison : pourquoi une saisie sur un lot n'est pas proposée — seulement quand AUCUN de ses sites n'est permis ; un lot réparti reste
     utilisable sur ses propres sites ;
   - siteSeanceVisible, siteProjetVisible : séance de dégustation ou projet d'assemblage qui ne porte que sur des vins masqués ;
   - sitesDbEcran, siteTexteEcran : nom d'une cuve ou d'un emplacement d'un site masqué remplacé par « autre site » dans le résumé d'une
     opération, à l'écran seulement — jamais dans un registre, un rapport, un export ni un texte gardé dans la base ;
   - peseeSiteExige, peseeSiteDepart : le site d'une pesée est obligatoire pour une personne limitée à des sites (27/12/2026).
   Rien de nouveau n'est écrit dans la base. */
const SITE_AUTRE = 'autre site';
// aide du réglage : les intrants n'ont pas de site
const SITES_STOCK_COMMUN = 'Le stock d’intrants est commun à toute l’exploitation : il reste visible et utilisable par chacun ; seules les utilisations des autres sites suivent ce réglage.';
function siteLotRaison(db, uid, lotId, R) {
  const L = sitesLimiteDe(db, uid); if (!L || !lotId) return ''; const S = siteElementListe(db, 'lot', lotId, R);
  return S.length && !S.some((id) => sitePermisL(L, id)) ? SITES_MSG.lotSeul(quaiSiteNom(db, S[0])) : '';
}
// raison de ne pas écrire dans un site ('' = permis) — page d'un site : emplacements, plan de cave
const siteIdRaison = (db, uid, siteId) => (sitePermis(db, uid, siteId) ? '' : SITES_MSG.site(quaiSiteNom(db, siteId)));
// plusieurs lots proposés : ceux que la personne peut voir
const siteLotsVisibles = (db, uid, ids, R) => { const L = sitesLimiteDe(db, uid); return !L || !L.masque ? ids : ids.filter((id) => siteElementVisible(db, L, 'lot', id, R)); };
// sites d'une séance de dégustation, d'un projet d'assemblage ; vin sans site connu (échantillon extérieur) : toujours visible
function siteEchDeg(db, e, R) {
  if (!e) return []; if (e.finiId) return siteElementListe(db, 'fini', e.finiId, R);
  if (e.fictifId || e.fictif) { const f = (db.assemblagesFictifs || []).find((x) => x && x.id === e.fictifId) || e.fictif; return siteProjetListe(db, f, R); }
  return siteElementListe(db, 'degEch', e, R);
}
function siteProjetListe(db, f, R) { const S = new Set(); ((f && f.parts) || []).forEach((p) => p && siteElementListe(db, p.contenantId ? 'contenant' : 'lot', p.contenantId || p.lotId, R).forEach((s) => S.add(s))); return [...S]; }
const sitesListeVisible = (L, S) => !L || !L.masque || !S.length || S.some((id) => sitePermisL(L, id));
function siteSeanceVisible(db, uid, d, R) {
  const L = sitesLimiteDe(db, uid); if (!L || !L.masque) return true; const E = ((d && d.echantillons) || []).filter(Boolean);
  return !E.length || E.some((e) => sitesListeVisible(L, siteEchDeg(db, e, R)));
}
const siteEchDegVisible = (db, uid, e, R) => { const L = sitesLimiteDe(db, uid); return !L || !L.masque || sitesListeVisible(L, siteEchDeg(db, e, R)); };
const siteProjetVisible = (db, uid, f, R) => { const L = sitesLimiteDe(db, uid); return !L || !L.masque || sitesListeVisible(L, siteProjetListe(db, f, R)); };
// séance ou projet hors de tous ses sites : raison de ne pas l'ouvrir en saisie
const sitesTousHors = (db, uid, S, kind) => { const L = sitesLimiteDe(db, uid); return !L || !S.length || S.some((id) => sitePermisL(L, id)) ? '' : (SITES_MSG[kind] || SITES_MSG.op)(quaiSiteNom(db, S[0])); };
const siteProjetRaison = (db, uid, f, R) => sitesTousHors(db, uid, siteProjetListe(db, f, R), 'degEch');

/* ---------- alertes et pastilles ---------- */
// déclassement proposé, opération à vérifier, opération prévue en retard : sans ce qui n'est que sur un site masqué
function sitesPastilles(db, uid, R, camp) {
  const L = sitesLimiteDe(db, uid); const vu = (k, x) => !L || !L.masque || siteElementVisible(db, L, k, x, R);
  return {
    alertes: (db.alertes || []).filter((a) => a && a.statut === 'attente' && (!a.lotId || vu('lot', a.lotId))).length,
    verifier: (db.ops || []).filter((o) => (R.warn[o.id] || []).length && !o.verifie && o.date >= camp.debut && o.date <= camp.fin && vu('op', o)).length,
    previsions: (db.previsions || []).filter((p) => previsionEnRetard(p) && vu('prevision', p)).length,
  };
}

/* ---------- noms des cuves d'un site masqué : à l'écran seulement ---------- */
const SITES_DB_ECRAN = new WeakMap(); // base → Map(limite, langue → base d'affichage)
// base d'affichage : mêmes objets, sauf les cuves et les emplacements des sites masqués, nommés « autre site » ; la base reçue n'est pas modifiée
function sitesDbEcran(db, uid, nom) {
  const L = sitesLimiteDe(db, uid); if (!L || !L.masque) return db; const cle = `${[...L.permis].sort().join('|')}#${nom || SITE_AUTRE}`;
  let M = SITES_DB_ECRAN.get(db); if (!M) { M = new Map(); SITES_DB_ECRAN.set(db, M); } if (M.has(cle)) return M.get(cle);
  const N = nom || SITE_AUTRE; const cache = (x) => (x && !sitePermisL(L, x.siteId) ? { id: x.id, siteId: x.siteId, nom: N } : x);
  const out = { ...db, contenants: (db.contenants || []).map(cache), emplacements: (db.emplacements || []).map(cache) }; M.set(cle, out); return out;
}
// texte déjà écrit (résumé gardé d'une opération à réaliser) : noms des cuves et des emplacements masqués remplacés, du plus long au plus court
function siteTexteEcran(db, uid, texte, nom) {
  const L = sitesLimiteDe(db, uid); if (!L || !L.masque || !texte) return texte; const ech = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const T = uniq([...(db.contenants || []), ...(db.emplacements || [])].filter((x) => x && x.nom && !sitePermisL(L, x.siteId)).map((x) => x.nom)).sort((a, b) => b.length - a.length);
  return T.reduce((t, n) => t.replace(new RegExp(`(^|[^\\p{L}\\p{N}])${ech(n)}(?![\\p{L}\\p{N}])`, 'gu'), (m, a) => `${a}${nom || SITE_AUTRE}`), String(texte));
}

/* ---------- site d'une pesée ---------- */
// personne limitée à des sites : le site est obligatoire → refus (fail) ou null ; old : pesée corrigée, une ancienne pesée sans site reste modifiable
function peseeSiteExige(db, uid, s, old) {
  const L = sitesLimiteDe(db, uid); if (!L || (s && s.siteId)) return null; const S = quaiSites(db); if (S.length < 2) return null;
  if (old && !(old.pesee && old.pesee.siteId)) return null;
  return fail('Indiquez le site de la pesée : vos saisies sont limitées à certains sites.', { champ: 'siteId' });
}
// site d'une nouvelle pesée : son seul site, sinon le site proposé s'il est permis, sinon à choisir
function peseeSiteDepart(db, uid, propose) { const L = sitesLimiteDe(db, uid); if (!L) return propose || ''; if (L.ids.length === 1) return L.ids[0]; return propose && L.permis.has(propose) ? propose : ''; }

/* ---------- flacons d'un site masqué ---------- */
// état rejoué sans les flacons des sites masqués (compteurs de la Cave) ; un lot réparti ne garde que les tas des sites de la personne
function sitesRFlacons(db, uid, R) {
  const L = sitesLimiteDe(db, uid); if (!L || !L.masque) return R; const tir = {};
  Object.keys(R.tir || {}).forEach((id) => { const t = R.tir[id]; if (!siteElementVisible(db, L, 'lot', id, R)) return; const tas = (t.tas || []).filter((x) => x && (!x.place || siteElementVisible(db, L, 'emplacement', x.place))); tir[id] = { ...t, tas, nb: t.tas ? sum(tas, (x) => num(x.nb)) : t.nb }; });
  return { ...R, tir };
}
// flacons en cave de ces lots : tous, et sans emplacement précisé
function sitesFlaconsNb(R) { const T = Object.values(R.tir || {}); return { tot: sum(T, (t) => Math.max(0, num(t.nb))), sans: sum(T, (t) => sum((t.tas || []).filter((x) => x && !x.place), (x) => num(x.nb))) }; }
