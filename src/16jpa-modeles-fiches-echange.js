/* ============ EXPORT / IMPORT DES MODÈLES DE FICHES SEULS (0.219.0-alpha.1, audit L6b-18) ============
   Même fichier que le catalogue des opérations (16jp : `partiel: true`, aucune opération, aucun formulaire), donc relu aussi par une version
   depuis la 0.179. Un catalogue entier déposé ici ne donne que ses modèles de fiches. Les opérations créées par l'exploitation et citées par un
   modèle sont retrouvées par leur identifiant ou leur nom (`opsNoms`) ; absentes d'ici, le modèle arrive sans ce lien, et la revue le dit. */
const MF_OPS = (t) => uniq([...(Array.isArray(t.types) ? t.types : []), ...(Array.isArray(t.ops) ? t.ops : []), ...(t.auto ? [t.auto] : [])].filter((x) => typeof x === 'string'));
function modelesFichesExporter(db, ids, maintenant) {
  const S = Array.isArray(ids) ? new Set(ids) : null; const M = (db.modelesFiches || []).filter((t) => t && t.id && t.titre && (!S || S.has(t.id))).map((t) => catEchModele(db, t));
  if (!M.length) return fail('Aucun modèle personnalisé à exporter.');
  const noms = {}; M.forEach((t) => MF_OPS(t).forEach((id) => { const o = opDef(db, id); if (o && o.custom) noms[id] = { label: o.label, base: o.base }; }));
  return okr({ n: M.length, data: { format: CAT_ECHANGE_FORMAT, version: CAT_ECHANGE_VERSION, partiel: true, appVersion: APP_VERSION, le: maintenant || new Date().toISOString(), operations: [], formulaires: [], modelesFiches: M, ...(Object.keys(noms).length ? { opsNoms: noms } : {}) } });
}
// modèle utilisable : un titre, des champs et des tableaux de la forme attendue (un fichier retouché à la main ne casse pas l'impression)
const mfOk = (t) => !!t && typeof t.id === 'string' && !!String(t.titre || '').trim() && ['types', 'ops'].every((k) => t[k] === undefined || Array.isArray(t[k])) && Array.isArray(t.champs) && t.champs.every((x) => typeof x === 'string') && Array.isArray(t.tableaux) && t.tableaux.every((x) => x && typeof x === 'object' && typeof x.cols === 'string');
// texte du fichier → { data (modèles seulement, opérations remises à celles d'ici), sansOp { id du modèle: [noms des opérations absentes] }, ecartes }
function modelesFichesLire(db, texte) {
  const r = catalogueLire(texte); if (!r.ok) return fail(/récente/.test(r.msg) ? r.msg : 'Ce fichier ne contient pas de modèles de fiches d’Œnotrack.');
  const tous = r.data.modelesFiches || []; const M = tous.filter(mfOk); if (!M.length) return fail('Ce fichier ne contient aucun modèle de fiche.');
  const N = r.data.opsNoms && typeof r.data.opsNoms === 'object' ? r.data.opsNoms : {}; (r.data.operations || []).forEach((o) => { if (o.custom && !N[o.id]) N[o.id] = { label: o.label, base: o.base }; });
  const L = opList(db); const carte = {}; const nomDe = (id) => String((N[id] || {}).label || id);
  const vers = (id) => { if (carte[id] !== undefined) return carte[id]; const x = N[id]; const ici = opDef(db, id); let v = id;
    if (x) { const y = (ici && ici.custom && ici.base === x.base ? ici : null) || L.find((o) => o.custom && o.base === x.base && norm(o.label) === norm(x.label)); v = y ? y.id : ''; } else if (/^perso/.test(id) && !ici) v = '';
    carte[id] = v; return v; };
  const sansOp = {}; const out = M.map((t) => { const manque = MF_OPS(t).filter((id) => !vers(id)); if (manque.length) sansOp[t.id] = uniq(manque.map(nomDe)); const c = (A) => A.map(vers).filter(Boolean);
    const { auto, ops, ...m } = clone(t); const o = Array.isArray(ops) ? c(ops) : []; return { ...m, ...(Array.isArray(t.types) ? { types: c(t.types) } : {}), ...(auto && vers(auto) ? { auto: vers(auto) } : {}), ...(o.length ? { ops: o } : {}) }; });
  return okr({ data: { ...r.data, operations: [], formulaires: [], partiel: true, modelesFiches: out }, sansOp, ecartes: tous.length - M.length });
}
