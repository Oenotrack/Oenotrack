/* ============ FICHE « RÉCEPTION DE MOÛTS » À PLUSIEURS APPORTEURS (0.216.0-alpha.1) ============
   Une citerne peut réunir les moûts de plusieurs apporteurs, chacun avec son n° de MVV (onglets de la 0.34). La fiche imprimée les range :
   un bloc par apporteur (nom, n° de MVV ou de bon, ses moûts, son total), puis le total reçu ; un seul apporteur : fiche d'avant.
   Chaque ligne préremplie (ficheRows0, 46-fiches) porte _bloc = { apps: [{ id, nom, part }], ref } et _volL (litres).
   Exemplaire d'un apporteur : ses moûts seulement, dans un tableau réduit — jamais le nom, les n° ni les volumes des autres, ni ce que
   contiennent les cuves de la cave. Un compartiment partagé y est compté à sa part. */
const FICHE_REC_VIERGE_MAX = 6;
const ficheRecNom = (b) => ((b && b.apps) || []).map((a) => `${a.nom}${b.apps.length > 1 ? ` (${fmt(a.part * 100, Math.abs(a.part * 100 - Math.round(a.part * 100)) < 0.05 ? 0 : 1)} %)` : ''}`).join(' + ');
// apporteurs d'un moût du formulaire : les siens, sinon celui de son onglet
function ficheRecApps(db, e, onglet) {
  return ligneApporteurs({ apporteurs: ((e && e.apporteurs) || []).filter((a) => a && a.id) }, { apporteurId: (onglet && onglet.apporteurId) || '' }).map((a) => ({ id: a.id, nom: apporteurName(db, a.id), part: a.part }));
}
// blocs dans l'ordre des moûts : mêmes apporteurs, mêmes parts et même n° de document
function ficheRecBlocs(rows) {
  const B = [];
  (rows || []).forEach((r) => {
    const b = r && r._bloc; if (!b) return; const cle = `${b.apps.map((a) => `${a.id}:${Math.round(a.part * 1000)}`).join('+')}|${norm(b.ref)}`;
    let x = B.find((y) => y.cle === cle); if (!x) { x = { cle, nom: ficheRecNom(b), ref: b.ref || '', rows: [], volL: 0 }; B.push(x); }
    x.rows.push(r); x.volL += num(r._volL);
  });
  B.forEach((b) => { b.presses = ficheRecPresses(b.rows); }); // 0.222
  return B;
}
// 0.222 : pressurages chez un tiers des moûts listés, une phrase par apporteur (31k ctFichePresse)
const ficheRecPresses = (rows) => uniq((rows || []).map((r) => (r && r._presse ? r._presse.texte : '')).filter(Boolean));
// n blocs à remplir à la main (fiche vierge)
const ficheRecBlocsVierges = (n) => Array.from({ length: clamp(parseInt(n, 10) || 0, 0, FICHE_REC_VIERGE_MAX) }, (_, i) => ({ cle: `v${i}`, nom: '', ref: '', rows: [], volL: 0, vierge: true }));
// exemplaires : un par apporteur connu, dans l'ordre des moûts
function ficheRecExemplaires(rows) {
  const E = [];
  (rows || []).forEach((r) => {
    const b = r && r._bloc; if (!b) return;
    b.apps.forEach((a) => {
      let x = E.find((y) => y.id === a.id); if (!x) { x = { id: a.id, nom: a.nom, refs: [], rows: [], volL: 0 }; E.push(x); }
      if (b.ref && !x.refs.includes(b.ref)) x.refs.push(b.ref); const v = num(r._volL) * a.part; x.volL += v;
      x.rows.push({ comp: r.comp, origine: r.origine, numLot: r.numLot, vol: v > 0 ? fmt(v / 100, 2) : '', ech: '☐', _part: a.part < 0.9995 ? a.part : null, ...(r._presse && r._presse.pid === a.id ? { _presse: r._presse } : {}) }); // 0.222 : seulement son propre pressurage
    });
  });
  return E;
}
// modèle de l'exemplaire : présentation (logo, couleurs, taille) du modèle de la cave, contenu fixe
function ficheRecModeleExemplaire(tpl) {
  return { ...tpl, _perso: false, titre: 'Réception de moûts', sous: 'Exemplaire de l’apporteur', orientation: tpl.orientation || 'paysage', remarque: false, saisie: false, visaResp: false, notes: '', exemplaire: true,
    champs: ['Date {date}', 'Heure d’arrivée', 'Apporteur {expediteur}', 'N° de MVV ou de bon {document}', 'Transporteur', 'Immatriculation {immat}'],
    tableaux: [{ titre: '', fill: 'reception', lignes: 4, zebre: false, fixes: '', cols: 'Compart. {comp}\nOrigine (fraction · cépage · cru · millésime) {origine}\nN° de lot {numLot}\nVolume reçu (hL)\n  prévu {vol}\n  relevé\nObservations' }] };
}
