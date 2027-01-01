/* ============ DOCUMENT DÉPLACÉ DANS LE DOSSIER : REMIS PAR UN APPAREIL QUI A LA BONNE COPIE (0.211.0-alpha.1) ============
   Reste de l'audit général (L3b-11) : un fichier chiffré mis à la place d'un autre dans documents/ est refusé à la réception depuis la 0.205,
   mais rien ne réparait le dossier. Désormais l'appareil qui le refuse le demande, et le premier appareil de l'équipe qui a la bonne copie la
   remet à sa synchronisation, sans que personne n'ait rien à faire.
   Base : settings.docsARemettre = { [id du document]: { le, par } } — demandes en cours seulement (retirée une fois le document remis ; le
   réglage disparaît quand il est vide) ; réuni élément par élément (SYNC_SOUS_OBJETS). Une version antérieure le garde sans s'en servir.
   État de l'appareil : e.docsRemettre = { [id]: nombre de demandes } — au plus DOCS_REMETTRE_MAX par document (jamais une boucle).
   Sans chiffrement de l'équipe, un fichier déplacé se reconnaît à l'empreinte ou au contenu d'un autre document (33ka, 0.225). */
const DOCS_REMETTRE_MAX = 3; const DOCS_REMETTRE_LOT = 200;
const docsARemettre = (db) => { const r = db && db.settings && db.settings.docsARemettre; return r && typeof r === 'object' && !Array.isArray(r) ? r : {}; };
// demandes de cet appareil (sur une copie de la base) → nombre de demandes nouvelles
function docsRemettreDemander(db, ids, o) {
  const r = { ...docsARemettre(db) }; let n = 0; const connus = new Set((db.docs || []).filter((d) => d && d.id).map((d) => String(d.id)));
  (ids || []).map(String).forEach((id) => { if (!connus.has(id) || r[id] || Object.keys(r).length >= DOCS_REMETTRE_LOT) return; r[id] = { le: (o && o.maintenant) || new Date().toISOString(), ...(o && o.uid ? { par: o.uid } : {}) }; n += 1; });
  if (n) db.settings = { ...(db.settings || {}), docsARemettre: r }; return n;
}
function docsRemettreFaits(db, ids) {
  const r = { ...docsARemettre(db) }; (ids || []).forEach((id) => { delete r[String(id)]; }); db.settings = { ...(db.settings || {}) };
  if (Object.keys(r).length) db.settings.docsARemettre = r; else delete db.settings.docsARemettre; return db;
}
// une demande de cet appareil qui n'est plus dans la base a été servie : le document refusé est relu (même référence chez Google Drive)
function docsRemettreRelire(h, e) {
  const D = docsARemettre(h.lireLocale()); Object.keys(e.docsRemettre || {}).forEach((id) => { if (!D[id] && e.docsRefuses && e.docsRefuses[id]) delete e.docsRefuses[id]; });
}
// une synchronisation : les documents demandés par un autre appareil et présents ici sont remis à leur place (res.docsRemis = nombre)
async function cloudDocsRemettre(f, dossier, e, h, docsR, res) {
  const L = h.lireLocale(); const ids = Object.keys(docsARemettre(L));
  if (!ids.length || !h.docEnvoi || !f.remplacerDoc || (L && L.meta && L.meta.exemple) || (h.interrompu && h.interrompu())) return docsR;
  const parId = new Map((L.docs || []).filter((d) => d && d.id).map((d) => [String(d.id), d])); const faits = [];
  try {
    for (const id of ids) {
      if (h.interrompu && h.interrompu()) break; const d = parId.get(id); if (!d) { faits.push(id); continue; }
      if ((e.docsLiberes && e.docsLiberes[id]) || (e.docsRefuses && e.docsRefuses[id])) continue; const b = await h.docLire(id); if (!b) continue;
      if (!docsR) docsR = await f.listerDocs(dossier); const nom = h.docNom ? h.docNom(d) : docNomDistant(d);
      const ref = await f.remplacerDoc(dossier, nom, await h.docEnvoi(b, id), docsR[nom] || null); docsR[nom] = ref; e.docsDistants[id] = ref; faits.push(id); res.docsRemis = (res.docsRemis || 0) + 1;
    }
  } finally { if (faits.length) h.appliquer(docsRemettreFaits(clone(h.lireLocale()), faits)); }
  return docsR;
}
// après une réception : fichiers d'un autre document refusés → demandés à l'équipe
function cloudDocsDemander(e, h, res) {
  const ids = (res.docsDeplaces || []).filter((id) => ((e.docsRemettre || {})[id] || 0) < DOCS_REMETTRE_MAX); if (!ids.length) return;
  const d = clone(h.lireLocale()); if (docsRemettreDemander(d, ids, { maintenant: h.maintenant(), uid: h.uid || '' })) h.appliquer(d);
  e.docsRemettre = { ...(e.docsRemettre || {}) }; ids.forEach((id) => { e.docsRemettre[id] = (e.docsRemettre[id] || 0) + 1; });
}
