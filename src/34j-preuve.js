/* ============ PREUVE : CE QU'UN REGISTRE REMIS DIT DE SES ÉCRITURES, ET CE QUI SURVIT À UN REMPLACEMENT DE LA BASE (0.209.0-alpha.1) ============
   Audit n° 2, paquet 7 (décision J, « le plus franc »). Interface : 67h-ecritures.jsx (section « Avant un remplacement de la base »).
   1. L5-06 — importer une sauvegarde, remettre à zéro, charger le jeu d'exemple ou reprendre les données du dossier relié n'efface plus la
      piste des écritures : preuveGarder(av, nd, o), appelée par baseImportee et baseReinitialisee (30b), securiteRestaurer (32b) et 90-app.
      - même exploitation (une écriture, une correction ou un bloc en commun : preuveMemeBase) et import : corrections, mois validés et dépôts
        de l'appareil restent en place, comme au retour à un point de restauration ; ce que l'import change s'inscrit au journal ;
      - sinon : ce que la nouvelle base ne contient pas est rangé à part, en lecture seule, dans db.ecrituresAvant = [{ id 'eca-…', le,
        motif import|vide|exemple|dossier, fichier?, appareil?, par? | op?, societe, tete (dernière empreinte), mois (dernier mois validé),
        valideLe, n { ecritures, blocs, depots }, ecritures, chaine, depots [{ k (collection), x }] }] — ajout seul, jamais modifié ;
      - dans tous les cas, une ligne du journal des corrections le dit : { kind: 'base', cid, action: 'base', nom, detail }.
      Jamais pour un appareil vierge ni pour le jeu d'exemple. Ni ecrituresAvant ni cette ligne ne comptent comme des données de l'exploitation
      (une base remise à zéro reste vierge). Une version antérieure garde la collection et ne la montre pas.
   2. L5-04, L5-05 — mentions imprimées : regSaisieColonne (« saisi le … » d'une écriture inscrite après son délai), preuveMentions
      (mois validés, date de la validation, empreinte, écarts), preuveVerifier (empreinte lue sur un papier → le bloc de la suite). */
// 0.209.0-alpha.1 (audit L5-29) : venue de 48-acces.jsx ; jour et heure de l'appareil (avant : jour en temps universel, heure de l'appareil)
const fmtDateHeure = (iso) => { if (!iso) return ''; const d = new Date(iso); if (Number.isNaN(d.getTime())) return iso; return `${fmtDate(ecrJour(iso))} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const PREUVE_MOTIFS = { import: 'Sauvegarde importée', vide: 'Base remise à zéro', exemple: 'Jeu d’exemple chargé', dossier: 'Données du dossier relié reprises' };
// documents qui se déposent : une version déposée, ou déposée puis rouverte, fait partie de la piste
const PREUVE_DEPOTS = { drmDeclarations: 'DRM', drmHistorique: 'DRM rouverte', titresMouvement: 'Titre de mouvement', declarationsTirage: 'Déclaration de tirage', declarationsRemise: 'Remise en cercle', declarationsTransvasage: 'Transvasement', declarationsRecolte: 'Déclaration de récolte', declarationsProduction: 'Déclaration de production', declarationsAnnuelles: 'Déclaration annuelle' };
const preuveDepose = (k, x) => k === 'drmDeclarations' || k === 'drmHistorique' || /^depose/.test(String((x && x.statut) || ''));
const preuveDepots = (db) => Object.keys(PREUVE_DEPOTS).flatMap((k) => (Array.isArray(db && db[k]) ? db[k] : []).filter((x) => x && x.id && (preuveDepose(k, x) || (Array.isArray(x.historique) && x.historique.length))).map((x) => ({ k, x })));
const preuveListe = (db, k) => (Array.isArray(db && db[k]) ? db[k].filter((x) => x && x.id) : []);
const preuveAvant = (db) => preuveListe(db, 'ecrituresAvant');
// deux états d'une même exploitation : un bloc, une correction, ou une opération saisie au même instant en commun
function preuveMemeBase(a, b) {
  if (!a || !b || (a.meta || {}).exemple || (b.meta || {}).exemple) return false; const commun = (k) => { const S = new Set(preuveListe(a, k).map((x) => x.id)); return S.size > 0 && preuveListe(b, k).some((x) => S.has(x.id)); };
  if (commun('ecrituresChaine') || commun('ecritures')) return true; const M = new Map(preuveListe(a, 'ops').filter((o) => String(o.saisiLe || '').length > 10).map((o) => [o.id, o.saisiLe])); return M.size > 0 && preuveListe(b, 'ops').some((o) => o.saisiLe && M.get(o.id) === o.saisiLe);
}
// ce qui suit la base quoi qu'il arrive : ce qui a déjà été rangé à part, et les lignes « base remplacée » du journal
function preuveSuivre(av, nd) {
  const A = preuveAvant(av); const J = preuveListe(av, 'ecritures').filter((e) => e.kind === 'base'); if (!A.length && !J.length) return nd; const g = { ...nd };
  ecrSyncReunir(g, { ecrituresAvant: A, ecritures: J }, { ecrituresAvant: nd.ecrituresAvant, ecritures: nd.ecritures }); return g;
}
// dépôts de l'appareil remis dans une base plus ancienne de la même exploitation : un dépôt est un fait, le plus récent l'emporte
function preuveDepotsRemettre(av, nd) {
  let n = 0; preuveDepots(av).forEach(({ k, x }) => {
    const L = Array.isArray(nd[k]) ? nd[k] : []; const y = L.find((z) => z && z.id === x.id); const c = clone(x); const quand = (z) => String(z.maj || z.deposeLe || z.deposeeLe || z.rouvertLe || '');
    if (!y) { nd[k] = [...L, c]; n += 1; } else if (canon(y) !== canon(x) && (!preuveDepose(k, y) || quand(x) >= quand(y))) { nd[k] = L.map((z) => (z === y ? c : z)); n += 1; }
  }); return n;
}
/** av : base remplacée ; nd : nouvelle base ; o = { motif, fichier?, appareil?, par?, op?, maintenant?, comme? (import : base de la même exploitation) } → nouvelle base */
function preuveGarder(av, nd, o) {
  if (!av || !nd) return nd; const x = o || {}; let g = preuveSuivre(av, nd); if ((av.meta || {}).exemple || baseVierge(av)) return g;
  const le = x.maintenant || new Date().toISOString(); const qui = x.par ? { par: x.par } : x.op ? { op: x.op } : {}; const E = ecrEtat(av); const nom = PREUVE_MOTIFS[x.motif] || PREUVE_MOTIFS.import; if (g === nd) g = { ...nd };
  if (x.motif === 'import' && preuveMemeBase(av, nd)) {
    const M = new Map(preuveListe(g, 'ops').map((y) => [y.id, y.modifieLe])); const Ma = new Map(preuveListe(g, 'arrivages').map((y) => [y.id, y.modifieLe]));
    ecrRestaurer(av, g, { ...qui, maintenant: le, motif: `${nom}${x.fichier ? ` (${String(x.fichier).slice(0, 80)})` : ''}` }); preuveDepotsRemettre(av, g);
    // la date de correction reste celle du fichier : seul le journal porte celle de l'import
    [['ops', M], ['arrivages', Ma]].forEach(([k, m]) => preuveListe(g, k).forEach((y) => { const v = m.get(y.id); if (v === undefined) delete y.modifieLe; else y.modifieLe = v; }));
  }
  const deja = { ecritures: new Set(), chaine: new Set(), depots: new Set() }; [...preuveAvant(g)].forEach((a) => { (a.ecritures || []).forEach((y) => deja.ecritures.add(y.id)); (a.chaine || []).forEach((y) => deja.chaine.add(y.id)); (a.depots || []).forEach((y) => deja.depots.add(`${y.k}|${canon(y.x)}`)); });
  preuveListe(g, 'ecritures').forEach((y) => deja.ecritures.add(y.id)); preuveListe(g, 'ecrituresChaine').forEach((y) => deja.chaine.add(y.id)); Object.keys(PREUVE_DEPOTS).forEach((k) => preuveListe(g, k).forEach((y) => deja.depots.add(`${k}|${canon(y)}`)));
  const ecritures = preuveListe(av, 'ecritures').filter((y) => !deja.ecritures.has(y.id)); const chaine = preuveListe(av, 'ecrituresChaine').filter((y) => !deja.chaine.has(y.id)); const depots = preuveDepots(av).filter(({ k, x: y }) => !deja.depots.has(`${k}|${canon(y)}`));
  const der = [...E.mois.values()].pop(); const n = { ecritures: ecritures.length, blocs: chaine.length, depots: depots.length }; let id = '';
  if (n.ecritures || n.blocs || n.depots) {
    const a = { le, motif: PREUVE_MOTIFS[x.motif] ? x.motif : 'import', ...(x.fichier ? { fichier: String(x.fichier).slice(0, 120) } : {}), ...(x.appareil ? { appareil: String(x.appareil).slice(0, 80) } : {}), ...qui, societe: String((av.entreprise || {}).nom || '').slice(0, 120), tete: E.tete, mois: der ? der.mois : '', valideLe: der ? der.le : '', n, ecritures: clone(ecritures), chaine: clone(chaine), depots: clone(depots) };
    id = `eca-${hash36(canon(a))}`; g.ecrituresAvant = [...preuveAvant(g), { id, ...a }];
  }
  const detail = [x.fichier || '', n.ecritures ? `${n.ecritures} correction(s) gardée(s) à part` : '', chaine.length ? `${chaine.length} bloc(s) d’écritures numérotées gardé(s) à part` : '', n.depots ? `${n.depots} déclaration(s) déposée(s) gardée(s) à part` : '', E.tete ? `empreinte d’avant ${E.tete.slice(0, 12)}` : ''].filter(Boolean).join(' · ');
  const e = { kind: 'base', cid: id || 'base', action: 'base', date: ecrJour(le), nom, detail, le, ...qui, ch: [] }; g.ecritures = [...(Array.isArray(g.ecritures) ? g.ecritures : []), { id: `ecv-${hash36(canon(e))}`, ...e }]; return g;
}
// dépôts d'une piste gardée à part : [date, document, n° ou période, état, référence]
const preuveDepotsLignes = (db, a) => ((a && a.depots) || []).map(({ k, x }) => { const p = /^drm/.test(k) ? drmPeriode(db, x.periode) : null; return [x.deposeLe || x.deposeeLe || x.date || '', PREUVE_DEPOTS[k] || k, p ? ctrlPeriodeDrm(p) : x.numero || x.campagne || drmMoisTexte(x.periode) || '', preuveDepose(k, x) && k !== 'drmHistorique' ? 'déposée' : 'rouverte', x.reference || '']; }).sort((p, q) => String(p[0]).localeCompare(String(q[0])));

/* ---------- écriture tardive, dite dans le registre (L5-04) ---------- */
const REG_SAISIE = 'Saisie';
// ligne d'un registre reliée à sa saisie (avant tout tri) ; k : op | hab | exp | arrivage
const regEcr = (row, k, x) => { if (x) row.ecr = [k, x]; return row; };
const regEcrGarder = (avant, row) => { if (avant && avant.ecr) row.ecr = avant.ecr; return row; }; // 0.219.0-alpha.1 : ligne recopiée, toujours reliée à sa saisie
const regEcrDuLien = (db, l) => { if (!l) return null; const e = l.exp ? ecrTrouver(db, 'exp', l.exp) : null; if (e) return ['exp', e]; const x = ECR_KINDS[l.kind] ? ecrTrouver(db, l.kind, l.id) : null; return x ? [l.kind, x] : null; };
// colonne « Saisie » : « saisi le … » des écritures inscrites après leur délai ; absente quand il n'y en a aucune
function regSaisieColonne(db, g) {
  if (!g || !Array.isArray(g.rows) || !g.rows.length || !Array.isArray(g.headers) || g.headers.includes(REG_SAISIE)) return g; const D = ecrDelais(db); let n = 0;
  const T = g.rows.map((r, i) => { const y = r.ecr || regEcrDuLien(db, (g.liens || [])[i]); const z = y ? ecrRetard(db, y[0], y[1], D) : null; if (z) n += 1; return z ? `saisi le ${fmtDate(z.inscrite)}` : ''; }); if (!n) return g;
  g.headers = [...g.headers, REG_SAISIE]; g.rows = g.rows.map((r, i) => regEcrGarder(r, [...r, T[i]])); g.tardives = n; return g;
}

/* ---------- mois validés et empreinte, imprimés (L5-05) ---------- */
// empreinte en groupes de quatre signes, facile à relire et à recopier
const preuveEmpreinte = (h) => (String(h || '').match(/.{1,4}/g) || []).join(' ');
const PREUVE_CLES = { mois: 'Écritures validées', empreinte: 'Empreinte des écritures', ecarts: 'Écarts à expliquer' };
/** P : { du, au } facultatif → [[intitulé, texte]] ; rien quand aucun mois n'a jamais été validé et que la validation est désactivée */
function preuveMentions(db, P) {
  const E = ecrEtat(db); if (!E.mois.size) return ecrValidationActive(db) ? [[PREUVE_CLES.mois, 'aucun mois validé']] : [];
  const M = [...E.mois.keys()].sort(); const d = M[0]; const f = M[M.length - 1]; const der = E.mois.get(f); const p = P || {}; const hors = (p.du && ecrMoisDe(p.du) < d) || (p.au && ecrMoisDe(p.au) > f);
  const L = [[PREUVE_CLES.mois, `${d === f ? ecrMoisTexte(d) : `${ecrMoisTexte(d)} à ${ecrMoisTexte(f)}`}, dernière validation le ${fmtDateHeure(der.le)}${hors ? ' ; le reste de la période n’est pas validé' : ''}`], [PREUVE_CLES.empreinte, `${preuveEmpreinte(E.tete)} (n° 1 – ${E.n})`]];
  const av = preuveAvantPremier(db, d); if (av) L[0][1] += ` ; ${av} écriture(s) d’avant ne sont pas numérotées`;
  const n = ecrAInscrire(db).length; const a = ecrAnomalies(db).filter((x) => x.k !== 'ecarte').length; if (n || a) L.push([PREUVE_CLES.ecarts, a ? 'la suite des écritures a été changée hors d’Œnotrack' : `${n} écriture(s) changée(s) ou ajoutée(s) sans numéro`]); return L;
}
/** empreinte lue sur un papier (au moins huit signes) → { ok, bloc, n, mois, le, tete } ; msg quand elle n'est pas dans la suite d'écritures */
function preuveVerifier(db, texte) {
  const h = String(texte || '').toLowerCase().replace(/\(.*$/, '').replace(/[^0-9a-f]/g, ''); if (h.length < 8) return fail('Recopiez au moins huit signes de l’empreinte imprimée.', { champ: 'empreinte' });
  const E = ecrEtat(db); const i = E.blocs.findIndex((b) => String(b.h).startsWith(h)); if (i >= 0 && !ecrAnomalies(db).some((x) => x.k !== 'ecarte' && E.blocs.indexOf(x.bloc) <= i)) { const b = E.blocs[i]; const m = E.blocs.slice(0, i + 1).filter((x) => x.t === 'mois').map((x) => x.mois).sort().pop() || ''; return okr({ bloc: b, n: b.n0 + b.nb - 1, mois: m, le: b.le, tete: i === E.blocs.length - 1 }); }
  const a = preuveAvant(db).find((y) => (y.chaine || []).some((b) => String(b.h).startsWith(h)) || String(y.tete || '').startsWith(h)); if (a) return fail(`Cette empreinte est celle d’une suite d’avant le ${fmtDate(ecrJour(a.le))} (${(PREUVE_MOTIFS[a.motif] || '').toLowerCase()}).`, { champ: 'empreinte', avant: a.id });
  return fail(i >= 0 ? 'Cette empreinte est connue, mais la suite des écritures a été changée depuis hors d’Œnotrack.' : 'Cette empreinte n’est pas dans la suite des écritures : elles ont changé depuis l’impression, ou le papier vient d’une autre base.', { champ: 'empreinte' });
}
// écritures datées d'avant le premier mois validé : jamais numérotées (L5-28)
const preuveAvantPremier = (db, mois) => { const m = mois || [...ecrEtat(db).mois.keys()].sort()[0]; return m ? ecrToutes(db).filter(([, x]) => isoOK(x.date) && ecrMoisDe(x.date) < m).length : 0; };
