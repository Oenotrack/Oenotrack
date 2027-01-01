/* ============ NUISIBLES, EAU, FORMATION : LA SUITE (0.222.0) ============
   Trois suites de la 0.220 (34m), sans collection nouvelle.
   1. Postes contre les nuisibles posés un par un sur un plan des bâtiments (préfixe hsp) : un dessin de plus dans plansLieux[].formes, de clé
      'poste:<poste>', toujours en repère. Un poste n'a qu'une place, tous plans confondus : le poser ailleurs le déplace. Son numéro sur le plan
      est le sien (« P3 »). Il se déplace aussi dans Paramètres › Lieux › Plans, comme le matériel (16cz). Le constat de chaque passage colore
      les postes ; rien n'est gardé de cette couleur.
   2. Formations d'une personne sur sa fiche (hsvFormationsDe) : mêmes règles de visibilité que la page de l'Hygiène.
   3. Bulletin d'eau et attestation lus au dépôt : 17am-lecture-hygiene.js.
   Une version antérieure garde les dessins (elle les montre « lieu supprimé ») et le champ ia. */

/* ---------- 1. postes sur un plan ---------- */
const hspCle = (id) => `poste:${id}`;
// numéro écrit sur le plan : « P3 » pour le poste 3, tel quel s'il commence par une lettre
const hspRepere = (x) => { const n = String((x && x.numero) || '?').trim(); return /^\d/.test(n) ? `P${n}` : n; };
function hspLieu(db, id) { const x = hsvDe(db, 'nuisiblesPostes', id); if (!x) return null; const l = hsvLieuNom(db, x); return { cle: hspCle(id), type: 'poste', nom: `n° ${x.numero}${l ? ` · ${l}` : ''}`, zone: '' }; }
// postes en place qu'on peut poser sur les plans d'un site
const hspPosables = (db, siteId) => hsvPostes(db).filter((x) => !x.siteId || x.siteId === siteId);
const hspChoix = (db, siteId) => hspPosables(db, siteId).map((x) => hspLieu(db, x.id));
function hspNumeros(db, E) { const N = {}; E.forEach((f) => { N[f.cle] = hspRepere(hsvDe(db, 'nuisiblesPostes', planPoseId(f.cle))); }); return N; }
// ordre des numéros d'un plan : éléments (nombres), puis postes
const hspNumCompare = (a, b) => { const x = typeof a === 'number'; const y = typeof b === 'number'; return x && y ? a - b : x ? -1 : y ? 1 : frCompareNum(String(a), String(b)); };
// dessins d'un poste, tous plans confondus : [{ p, f }]
const hspPlaces = (db, id) => plansLieux(db).flatMap((p) => planListe(p, 'formes').filter((f) => f && f.cle === hspCle(id)).map((f) => ({ p, f })));
function hspRetirerFormes(db, garde, uid, maintenant) { plansLieux(db).forEach((p) => { const L = planListe(p, 'formes'); const R = L.filter((f) => garde(p, f)); if (R.length !== L.length) { p.formes = R; planLieuxTouche(p, uid, maintenant); } }); }
const hspUnePlace = (db, cle, formeId, uid, maintenant) => hspRetirerFormes(db, (p, f) => !f || f.cle !== cle || f.id === formeId, uid, maintenant);
// dessin d'un poste retiré partout, ou seulement des plans des autres sites
const hspOter = (db, id, siteId, uid, maintenant) => hspRetirerFormes(db, (p, f) => !f || f.cle !== hspCle(id) || (!!siteId && p.siteId === siteId), uid, maintenant);
// poste posé ou déplacé : q = son milieu (parts de 0 à 1 du plan)
function hspPoser(db, planId, id, q, uid, maintenant) {
  const p = planLieuxDe(db, planId); if (!p) return fail('Plan introuvable.'); const x = hsvDe(db, 'nuisiblesPostes', id); if (!x) return fail('Poste introuvable.');
  if (x.siteId && x.siteId !== p.siteId) return fail('Ce poste est sur un autre site que ce plan.');
  if (!Array.isArray(q) || !q.every((v) => Number.isFinite(v))) return fail('Touchez l’endroit du poste sur le plan.');
  const f = planListe(p, 'formes').find((y) => y && y.cle === hspCle(id)); const c = planElementCadre(p, q, 'repere');
  return planFormeSave(db, planId, { ...(f ? { id: f.id } : { cle: hspCle(id) }), ...c, mode: 'repere' }, uid, maintenant);
}
function hspRetirer(db, id, uid, maintenant) { if (!hspPlaces(db, id).length) return fail('Ce poste n’est sur aucun plan.'); hspOter(db, id, '', uid, maintenant); return okr(); }
// lieu dessiné sous un point, s'il peut être le lieu d'un poste
function hspLieuSous(db, p, q) { const l = planLieuSous(db, p, q); return l && elemLieu(db, l.cle) ? l.cle : ''; }
// constats d'un poste, du plus récent au plus ancien : [{ id (passage), date, etat, notes }]
const hspConstats = (db, id) => hsvParDate(hsvTous(db, 'nuisiblesPassages')).flatMap((x) => (x.constats || []).filter((c) => c && c.posteId === id).map((c) => ({ id: x.id, date: x.date, etat: c.etat, notes: c.notes || '' })));
// couleur et signe d'un constat : jamais la couleur seule ; '' = aucun constat
const HSP_ETATS = { rien: ['#3E8E4E', '✓'], consomme: ['#C07A2C', '−'], capture: ['#B3372F', '!'], abime: ['#8454B3', '×'], nonvu: ['#77808A', '?'], '': ['#77808A', ''] };
const HSP_SANS = 'Aucun constat';
// postes d'un plan : [{ f, x, c: [x, y], etat, date }] ; o.postes = ceux à montrer (sinon ceux en place), o.etats = { poste: constat en cours de saisie }, o.fin = constats jusqu'à cette date
function hspPlan(db, p, o) {
  const V = (o && o.postes) || hsvPostes(db); const E = o && o.etats;
  return planListe(p, 'formes').filter((f) => f && planPoseType(f.cle) === 'poste').map((f) => { const x = V.find((y) => y && y.id === planPoseId(f.cle)); if (!x) return null; const k = E ? null : hspConstats(db, x.id).find((y) => !o || !o.fin || y.date <= o.fin); return { f, x, c: planFormeCentre(f), etat: E ? E[x.id] || '' : k ? k.etat : '', date: k ? k.date : '' }; }).filter(Boolean).sort((a, b) => frCompareNum(String(a.x.numero), String(b.x.numero)));
}
// plans où montrer des postes : ceux des sites visés, les plus garnis d'abord ; o.poses = seulement ceux qui en ont
function hspPlans(db, o) {
  const V = (o && o.postes) || hsvPostes(db); const S = new Set(V.map((x) => x.siteId).filter(Boolean)); const tous = !V.length || V.some((x) => !x.siteId); const n = (p) => hspPlan(db, p, { postes: V, etats: {} }).length;
  return plansLieux(db).filter((p) => (tous || S.has(p.siteId)) && (!(o && o.vu) || o.vu(p))).map((p) => ({ p, n: n(p) })).filter((y) => y.n || !(o && o.poses)).sort((a, b) => b.n - a.n);
}
// 0.224 — dossier de contrôle : plans qui portent des postes en place à la fin de la période, avec leur dernier constat à cette date
function hspDossier(db, o) {
  const j = (o && o.jour) || todayISO(); const fin = o && o.fin && o.fin < j ? o.fin : j; const postes = hsvPostes(db, true).filter((x) => (!x.poseLe || x.poseLe <= fin) && (!x.retireLe || x.retireLe > fin));
  return hspPlans(db, { postes, poses: true }).map(({ p }) => ({ p, fin, marques: hspPlan(db, p, { postes, fin }) }));
}
// légende comptée
const hspLegende = (M) => [...HSV_ETATS, ['', HSP_SANS]].map(([id, label]) => ({ id, label, couleur: HSP_ETATS[id][0], signe: HSP_ETATS[id][1], n: M.filter((m) => m.etat === id).length })).filter((e) => e.n);

/* ---------- 2. formations d'une personne ---------- */
// du plus récent au plus ancien : [{ x, actuelle, etat: ok | sansDate | bientot | retard | passee }] ; passée = refaite depuis, ou personne archivée
function hsvFormationsDe(db, operateurId, jour) {
  const j = jour || todayISO(); const A = new Set(hsvFormationsActuelles(db).map((x) => x.id));
  return hsvParDate(hsvTous(db, 'formations').filter((x) => x.operateurId === operateurId)).map((x) => ({ x, actuelle: A.has(x.id), etat: A.has(x.id) ? hsvEtatFin(x.fin, j, HSV_BIENTOT_JOURS) : 'passee' }));
}
