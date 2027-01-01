/* ============ CACHER UNE PAGE OÙ UN TRAVAIL ATTEND : LE DIRE AVANT (0.219.0-alpha.1, audit L6b-07) ============
   Structure & affichage, Modules et Vignoble cachaient un module ou une page sans dire qu'un travail y attendait (déclassements à valider,
   pesées non validées, opérations à réaliser…). Désormais la personne est prévenue (combien, quoi) et décide : jamais un empêchement.
   taTravail(db, R, cle) → [{ quoi, n }] pour un élément de 16oq ; taCaches(avant, apres, uid, R) → éléments qui viennent d'être cachés avec
   leur travail ; taSimuler(db, fn) → base d'essai (réglages et listes recopiés seulement) sur laquelle le changement est joué d'abord.
   Rien dans la base. */
const TA_TEXTES = {
  declass: (n) => `${n} déclassement(s) à valider`, verifier: (n) => `${n} opération(s) à vérifier`, previsions: (n) => `${n} opération(s) à réaliser`,
  pesees: (n) => `${n} pesée(s) non validée(s)`, marcs: (n) => `${n} marc(s) non validé(s)`, echantillons: (n) => `${n} échantillon(s) en attente de résultats`,
  ddm: (n) => `${n} lot(s) d’intrants périmé(s) ou bientôt périmé(s)`, hygiene: (n) => `${n} tâche(s) d’hygiène en retard ou non conforme(s)`, maintenance: (n) => `${n} tâche(s) de maintenance ou de vérification à faire`,
  degustations: (n) => `${n} dégustation(s) en cours`, docs: (n) => `${n} document(s) de fournisseur à renouveler`, fermentations: (n) => `${n} fermentation(s) à surveiller`,
  lattes: (n) => `${n} lot(s) encore sur lattes ou sur pointes`, facon: (n) => `${n} dossier(s) de travail à façon non soldé(s)`, brouillons: (n) => `${n} déclaration(s) en brouillon`, declarations: (n) => `${n} déclaration(s) dont la date est passée`,
  contrats: (n) => `${n} livraison(s) hors contrat`,
};
const taTexte = (x) => (TA_TEXTES[x.quoi] ? TA_TEXTES[x.quoi](x.n) : '');
const taPrevue = (p) => !!p && p.statut === 'prevue';
const taBrouillons = (db, k) => (Array.isArray(db[k]) ? db[k] : []).filter((d) => d && d.statut === 'brouillon').length;
const taDocs = (d) => (db) => ({ docs: fdBadge(db, d) });
const taLattes = (db, R) => ({ lattes: Object.keys((R && R.tir) || {}).filter((id) => R.tir[id] && R.tir[id].nb > 0).length });
// ce qui attend, élément par élément (les pages d'un module comptent aussi quand c'est le module qu'on cache)
const TA_ELEMENTS = {
  'module:previsions': (db) => ({ previsions: (db.previsions || []).filter(taPrevue).length }),
  // dernières vendanges seulement, comme les pastilles du Pressoir
  'module:pressoir': (db) => { const P = (db.ops || []).filter((o) => o && (o.type === 'apport' || (o.type === 'pressurage' && o.sousType !== 'encuvage'))); const an = P.reduce((m, o) => (vendangeAn(o.date) > m ? vendangeAn(o.date) : m), 0);
    return { pesees: pressoirParams(db).registre ? P.filter((o) => o.type === 'apport' && vendangeAn(o.date) === an && !(o.pesee && o.pesee.valide)).length : 0, marcs: marcsDe(db, an).filter((o) => !(o.marc && o.marc.valide)).length }; },
  'module:intrants': (db, R) => ({ ddm: (db.arrivages || []).filter((a) => a && arrivalRest(R, a) > 0.0001 && ['expire', 'bientot'].includes(dluoState(a.dluo).k)).length }),
  'module:hygiene': (db) => ({ hygiene: tachesNonVues(db, planTachesMemo(db, todayISO())).filter((x) => x.origine !== 'maintenance' && (x.etat === 'retard' || x.etat === 'nonconforme')).length }),
  'module:equipements': (db) => ({ maintenance: tachesNonVues(db, equipTaches(db, todayISO(), { memo: true })).length }),
  'module:cave': taLattes, 'module:degorgement': taLattes,
  'module:degustation': (db) => ({ degustations: degOuvertes(db).length }),
  'module:declass': (db) => ({ declass: (db.alertes || []).filter((a) => a && a.statut === 'attente').length }),
  'sub:ops:declass': (db) => ({ declass: (db.alertes || []).filter((a) => a && a.statut === 'attente').length }),
  'sub:ops:facon': (db) => ({ facon: tfActif(db) ? tfDossiers(db).filter((d) => !d.solde).length : 0 }),
  'sub:analyses:echantillons': (db) => ({ echantillons: echEnAttente(db).length }),
  'sub:cuverie:fermentations': (db, R) => ({ fermentations: fermTableau(db, R, todayISO()).aSurveiller }),
  'sub:cave:remise': (db) => ({ brouillons: taBrouillons(db, 'declarationsRemise') }), 'sub:degorgement:transvasage': (db) => ({ brouillons: taBrouillons(db, 'declarationsTransvasage') }),
  'sub:hygiene:maintenance': (db) => ({ maintenance: tachesNonVues(db, planTachesMemo(db, todayISO())).filter((x) => x.origine === 'maintenance').length }),
  'sub:intrants:fourn': taDocs('intrants'), 'sub:hygiene:fournisseurs': taDocs('hygiene'), 'sub:equipements:fournisseurs': taDocs('maintenance'),
  'sub:registres:declarations': (db, R) => ({ declarations: declEcheances(db, R).filter((x) => x.etat === 'retard').length }),
  'option:contrats': (db) => ({ contrats: caActif(db) ? caBadge(db, caCampagneDe(todayISO())).hors || 0 : 0 }),
};
const taUn = (db, R, cle) => { const f = TA_ELEMENTS[cle]; if (!f) return {}; try { return f(db, R) || {}; } catch (e) { return {}; } };
function taTravail(db, R, cle) {
  const M = {}; const ajouter = (o) => Object.keys(o).forEach((k) => { if (o[k] > 0) M[k] = Math.max(M[k] || 0, o[k]); });
  ajouter(taUn(db, R, cle));
  if (String(cle).startsWith('module:')) Object.keys(TA_ELEMENTS).filter((k) => k.startsWith(`sub:${cle.slice(7)}:`)).forEach((k) => ajouter(taUn(db, R, k)));
  if (String(cle).startsWith('op:')) { const id = cle.slice(3); ajouter({ previsions: (db.previsions || []).filter((p) => taPrevue(p) && opFusionVers(((p.f || {}).sousType) || p.type) === id).length }); }
  return Object.keys(TA_TEXTES).filter((k) => M[k]).map((k) => ({ quoi: k, n: M[k] }));
}
// base d'essai : seuls les réglages, les listes et les choix de chacun sont recopiés (les changements de structure n'écrivent que là)
function taSimuler(db, fn) {
  const d = { ...db, settings: clone(db.settings || {}), lists: clone(db.lists || {}), [STRUCTURE_DB]: clone(db[STRUCTURE_DB] || []), entreprise: clone(db.entreprise || {}), audit: [...(db.audit || [])], meta: { ...(db.meta || {}) } };
  try { const r = fn(d); return r && r.ok === false ? null : d; } catch (e) { return null; }
}
const taVu = (db, uid, cle) => { const p = cle.split(':'); if (cle === 'module:declass') return moduleActif(db, 'declass'); return p[0] === 'sub' ? structurePageVisible(db, uid, p[1], p.slice(2).join(':')) : structureVisible(db, uid, cle); };
/* éléments affichés avant et cachés après, avec un travail en attente. Une page cachée avec son module n'est pas répétée ; un même travail
   n'est dit qu'une fois (il est lu sur le premier élément qui le porte) */
function taCaches(avant, apres, uid, R) {
  if (!avant || !apres) return []; const cles = uniq([...Object.keys(TA_ELEMENTS), ...structureEtats(avant).map((e) => e.cle)]).filter((c) => c !== 'module:declass' || moduleActif(avant, 'declass') !== moduleActif(apres, 'declass'));
  const rang = (c) => (c.startsWith('module:') ? 0 : c.startsWith('sub:') ? 1 : 2); const L = cles.filter((c) => taVu(avant, uid, c) && !taVu(apres, uid, c)).sort((a, b) => rang(a) - rang(b)); const mods = L.filter((c) => c.startsWith('module:')).map((c) => c.slice(7));
  const out = []; for (const cle of L) { if (cle.startsWith('sub:') && mods.includes(cle.split(':')[1])) continue; const T = taTravail(avant, R, cle); if (T.length) out.push({ cle, travail: T }); }
  return out;
}
