/* ============ PLAN D'ACTION APRÈS UN CONTRÔLE OU UN AUDIT (0.223, chantier b) ============
   Ce qu'il reste à corriger : db.audits[].actions = [{ id, pointId?, ecart, action, responsable, echeance, faitLe, notes, par, le, maj, majPar }].
   Une action reste modifiable une fois l'audit clos (c'est après la visite qu'on corrige). Preuve : db.docs, cible { type: 'auditAction', id }.
   Rappel dans « Ma journée », rubrique « Nuisibles, eau, formation et plan d’action » : sept jours avant l'échéance, puis en retard ; sans échéance :
   rappelée dès sept jours après sa saisie. Une version antérieure garde la liste (auditSave ne réécrit que ses propres champs) et ne l'affiche pas. */
const PA_MAX = 200;
const PA_BIENTOT_JOURS = 7;
const PA_DOC = 'auditAction';
const PA_ETATS = { fait: ['faite', 'ok'], retard: ['en retard', 'bad'], bientot: ['bientôt', 'warn'], avenir: ['à faire', 'info'], sansDate: ['sans échéance', 'warn'] };
const paListe = (a) => (a && Array.isArray(a.actions) ? a.actions : []).filter((x) => x && x.id);
const paAudit = (db, id) => (db.audits || []).find((a) => a && a.id === id) || null;
function paDe(db, id) { for (const a of db.audits || []) { const x = paListe(a).find((y) => y.id === id); if (x) return { a, x }; } return null; }
const paEtat = (x, jour) => (x.faitLe ? 'fait' : !isoOK(x.echeance) ? 'sansDate' : x.echeance < jour ? 'retard' : x.echeance <= addDays(jour, PA_BIENTOT_JOURS) ? 'bientot' : 'avenir');
const PA_RANG = { retard: 0, bientot: 1, sansDate: 2, avenir: 3, fait: 4 };
const paTri = (jour) => (p, q) => PA_RANG[paEtat(p, jour)] - PA_RANG[paEtat(q, jour)] || String(p.echeance || '9').localeCompare(String(q.echeance || '9')) || String(p.le || '').localeCompare(String(q.le || ''));
const paRangees = (a, jour) => paListe(a).sort(paTri(jour || todayISO()));
// toutes les actions, tous contrôles et audits confondus → [{ a, x, etat }]
function paToutes(db, jour) { const j = jour || todayISO(); const t = paTri(j); return (db.audits || []).filter(Boolean).flatMap((a) => paListe(a).map((x) => ({ a, x, etat: paEtat(x, j) }))).sort((p, q) => t(p.x, q.x)); }
const paResume = (a, jour) => { const L = paListe(a); const j = jour || todayISO(); return { n: L.length, ouvertes: L.filter((x) => !x.faitLe).length, retard: L.filter((x) => paEtat(x, j) === 'retard').length }; };
const paTxt = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
// texte du point de contrôle relié ('' : aucun, ou point retiré du type d'audit)
const paPoint = (db, a, x) => { const m = x.pointId ? ctrlModele(db, a) : null; const i = m ? m.points.findIndex((p) => p.id === x.pointId) : -1; return i < 0 ? '' : `${i + 1}. ${m.points[i].texte}`; };
function paSave(db, auditId, s, id, uid, maintenant) {
  const a = paAudit(db, auditId); if (!a) return fail('Audit introuvable.'); const o = s || {}; const ex = id ? paListe(a).find((x) => x.id === id) : null; if (id && !ex) return fail('Action introuvable.'); const le = maintenant || new Date().toISOString();
  const ecart = paTxt(o.ecart, 500); if (!ecart) return fail('Écrivez l’écart constaté.', { champ: 'ecart' }); const action = paTxt(o.action, 500); if (!action) return fail('Écrivez l’action à mener.', { champ: 'action' });
  const echeance = paTxt(o.echeance, 10); if (echeance && !isoValide(echeance)) return fail('Échéance invalide.', { champ: 'echeance' });
  const faitLe = paTxt(o.faitLe, 10); if (faitLe && !isoValide(faitLe)) return fail('Date de réalisation invalide.', { champ: 'faitLe' }); if (faitLe && faitLe > todayISO()) return fail('Une action faite ne peut pas porter une date à venir.', { champ: 'faitLe' });
  if (!ex && paListe(a).length >= PA_MAX) return fail(`Au plus ${PA_MAX} actions par audit.`, { champ: 'action' });
  const item = { ecart, action, responsable: paTxt(o.responsable, 120), echeance, faitLe, notes: paTxt(o.notes, 1000), ...(o.pointId ? { pointId: paTxt(o.pointId, 40) } : {}) };
  const L = Array.isArray(a.actions) ? a.actions : [];
  if (ex) { const i = L.indexOf(ex); const y = { ...ex, ...item, maj: le, majPar: uid || '' }; if (!o.pointId) delete y.pointId; a.actions = L.map((x, k) => (k === i ? y : x)); return okr({ id }); }
  const y = { id: nid(db, 'pa'), ...item, par: uid || '', le }; a.actions = [...L, y]; return okr({ id: y.id });
}
function paFaite(db, id, jour, uid, maintenant) { const p = paDe(db, id); return p ? paSave(db, p.a.id, { ...p.x, faitLe: jour === undefined ? todayISO() : jour }, id, uid, maintenant) : fail('Action introuvable.'); }
const paDocs = (db, id) => docsOf(db, PA_DOC, id).filter((d) => !d.archive);
function paDocsRetirer(db, ids) { const S = new Set(ids); const D = (db.docs || []).filter((d) => d && d.cible && d.cible.type === PA_DOC && S.has(d.cible.id)).map((d) => d.id); if (D.length) db.docs = db.docs.filter((d) => !D.includes(d.id)); return D; }
// → docs : fichiers à effacer de l'appareil
function paDelete(db, id) { const p = paDe(db, id); if (!p) return fail('Action introuvable.'); p.a.actions = p.a.actions.filter((x) => !(x && x.id === id)); return okr({ docs: paDocsRetirer(db, [id]) }); }

/* ---------- impression ---------- */
const PA_ENTETES = ['Écart', 'Action', 'Responsable', 'Échéance', 'Fait le', 'Preuve'];
const paLignes = (db, L) => L.map((x) => [x.ecart, [x.action, x.notes].filter(Boolean).join(' — '), x.responsable || '', x.echeance ? fmtDate(x.echeance) : '', x.faitLe ? fmtDate(x.faitLe) : '', paDocs(db, x.id).map(docNom).join(', ')]);

/* ---------- « Ma journée » ---------- */
const PA_SUIVIS_LIBELLE = 'Nuisibles, eau, formation et plan d’action';
const paOuvertes = (db) => (db.audits || []).some((a) => paListe(a).some((x) => !x.faitLe));
function journeeActions(db, jour) {
  return paToutes(db, jour).filter(({ x, etat }) => etat === 'retard' || etat === 'bientot' || (etat === 'sansDate' && String(x.le || '').slice(0, 10) <= addDays(jour, -PA_BIENTOT_JOURS)))
    .map(({ a, x, etat }) => ({ cle: `pa:${x.id}`, sorte: 'action', actionId: x.id, auditId: a.id, etat, date: x.echeance || '', tone: etat === 'retard' ? 'bad' : etat === 'bientot' ? 'info' : 'warn', tri: x.echeance || '9' }));
}
// rubrique « suivis » : les lignes de l'Hygiène pour qui voit l'Hygiène, les actions pour qui voit les contrôles
const journeeSuivisVus = (db, voir) => (voir('hygiene') && !hsvVide(db)) || (voir('trace') && paOuvertes(db));
const journeeSuivisTous = (db, jour, voir) => [...(voir('hygiene') ? journeeSuivis(db, jour) : []), ...(voir('trace') ? journeeActions(db, jour) : [])].sort(journeeTri);
const paPhrase = (db, l) => { const p = paDe(db, l.actionId); return { titre: 'Action à mener après un contrôle', sujet: p ? p.x.action : '', detail: [...(p ? [`${p.a.nom} du ${fmtDate(p.a.date)}`] : []), l.date ? (l.etat === 'retard' ? `échéance passée le ${fmtDate(l.date)}` : `échéance le ${fmtDate(l.date)}`) : 'sans échéance'] }; };

/* ---------- tables communes ---------- */
{ const s = JOURNEE_SECTIONS.find((x) => x.id === 'suivis'); if (s) s.label = PA_SUIVIS_LIBELLE; } JOURNEE_RAPPELS_LIBELLES.suivis = PA_SUIVIS_LIBELLE; JOURNEE_SORTES_ETAT.push('action');
