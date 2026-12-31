/* ============ ACCÈS RETIRÉS ICI, QU'UNE BASE REPRISE RENDRAIT (0.225, chantier c) ============
   Règle de l'exploitation : un retrait s'applique tout de suite ; ce qui redonne un accès attend un administrateur qui le choisit.
   La 0.211 gardait désactivé un compte désactivé ici quand un administrateur importait une sauvegarde. Manquaient : un compte supprimé, un
   appareil (clé d'accès) dont l'accès a été retiré, la reprise d'un dossier par un administrateur, un appareil où les identifiants sont
   éteints — et rien ne le disait à l'écran.
   - accesRetraitsGarder(av, g, o) : av = base de l'appareil, g = base reprise (modifiée) → retraits gardés, notés dans meta.syncRetraits avec
     garde: true (même liste et mêmes gestes que 32f : « C'est voulu » ou « Rétablir… », administrateurs seulement ; propre à l'appareil) ;
   - un accès rendu depuis par un administrateur (journal de la base reprise plus récent que le retrait) revient normalement ;
   - un administrateur actif au moins reste dans la base reprise ;
   - retour à un point de restauration : comptes et droits restent ceux d'aujourd'hui (34k) ; accesPointGardes ne sert qu'à le dire.
   Mots de passe, profils et sites d'une sauvegarde importée : ceux du fichier, comme avant. */
const accesMemePersonne = (a, u) => !!a && !!u && (a.identifiant === u.identifiant || (!!a.nom && a.nom === u.nom));
// accès rendu dans la base reprise après la date du retrait (écrit au journal) : le choix le plus récent d'un administrateur
const accesRenduDepuis = (journal, id, le, re) => journal.some((a) => a && a.type === 'utilisateur' && a.cibleId === id && String(a.date) > String(le || '~') && re.test(a.resume || ''));
// comptes et appareils retirés sur av et rendus par g (journal : celui de la base reprise) → [{ id, nom, quoi, compte (à désactiver), retireLe, cles [ids] }] ; ne modifie rien
function accesRetraitsRendus(av, g, journal) {
  if (!av || !g || !securiteActive(g) || !Array.isArray(g.utilisateurs)) return []; const A = new Map(((av.utilisateurs) || []).filter((u) => u && u.id).map((u) => [u.id, u]));
  const J = ((av.audit) || []).filter((a) => a && a.type === 'utilisateur' && a.cibleId); const JR = journal || g.audit || []; const out = [];
  g.utilisateurs.forEach((u) => {
    if (!u || !u.id) return; const a = A.get(u.id); const x = { id: u.id, nom: u.nom || u.identifiant || u.id, quoi: [], cles: [] };
    if (accesActif(u)) {
      if (a && !accesActif(a) && accesMemePersonne(a, u)) { const le = accesRetireLe(av, a); if (!le || !accesRenduDepuis(JR, u.id, le, /— réactivé/)) { x.compte = true; x.retireLe = le; x.quoi.push('compte gardé désactivé'); } }
      else if (!a) { const s = J.filter((y) => y.action === 'suppression' && y.cibleId === u.id && String(y.resume || '').includes(`(${u.identifiant})`)).pop(); if (s && !JR.some((y) => y && y.id === s.id)) { x.compte = true; x.retireLe = String(s.date || ''); x.quoi.push('compte supprimé ici : gardé désactivé'); } }
    }
    if (a && accesMemePersonne(a, u)) {
      const ka = new Map(accesCles(a).map((k) => [k.id, k]));
      accesCles(u).forEach((k) => {
        if (k.acceptee === false) return; const l = ka.get(k.id); let le = '';
        if (l) { if (l.acceptee !== false || !l.revoqueLe) return; le = String(l.revoqueLe); }
        else { const r = J.filter((y) => y.action === 'cle' && y.cibleId === u.id && String(y.resume || '').startsWith(`Clé d’accès retirée : ${k.nom}`)).pop(); if (!r || JR.some((y) => y && y.id === r.id)) return; le = String(r.date || ''); }
        if (accesRenduDepuis(JR, u.id, le, /^Appareil accepté : /)) return;
        x.cles.push({ id: k.id, revoqueLe: le, ...(l && l.revoquePar ? { revoquePar: l.revoquePar } : {}) }); x.quoi.push(`accès de l’appareil gardé retiré : ${k.nom || '?'}`);
      });
    }
    if (x.quoi.length) out.push(x);
  });
  return out;
}
function accesRetraitsPoserIci(utilisateurs, L, maintenant) {
  const M = new Map(L.map((x) => [x.id, x]));
  return utilisateurs.map((u) => { const x = u && M.get(u.id); if (!x) return u; const v = clone(u); if (x.compte) { v.actif = false; v.retireLe = x.retireLe || maintenant; }
    if (x.cles.length) v.cles = v.cles.map((k) => { const c = k && x.cles.find((y) => y.id === k.id); return c ? { ...k, acceptee: false, revoqueLe: c.revoqueLe || maintenant, ...(c.revoquePar ? { revoquePar: c.revoquePar } : {}) } : k; }); return v; });
}
/** o : { maintenant, source, uid, appareil, journal (journal de la base reprise, quand g.audit réunit déjà les deux) } → retraits gardés [{ cle, cibleId, nom, quoi, avant, garde }] ([] : rien à garder) */
function accesRetraitsGarder(av, g, o) {
  const le = (o && o.maintenant) || new Date().toISOString(); let L = accesRetraitsRendus(av, g, o && o.journal); if (!L.length) return [];
  let U = accesRetraitsPoserIci(g.utilisateurs, L, le);
  if (!adminsActifs({ ...g, utilisateurs: U }).length) { L = L.filter((x) => !estAdmin(g, x.id)); if (!L.length) return []; U = accesRetraitsPoserIci(g.utilisateurs, L, le); }
  const avant = new Map(g.utilisateurs.filter((u) => u && u.id).map((u) => [u.id, u])); g.utilisateurs = U; const source = String((o && o.source) || '').slice(0, 120);
  const N = L.map((x) => { const u = avant.get(x.id); const a = {}; if (x.compte) { a.actif = u.actif === undefined ? null : u.actif; a.retireLe = null; } if (x.cles.length) a.cles = clone(u.cles); return { id: `sr${hash36(`garde|${x.id}|${x.quoi.join('|')}|${le}`)}`, le, source, cle: 'utilisateurs', cibleId: x.id, nom: x.nom, quoi: x.quoi, avant: a, garde: true }; });
  if (!Array.isArray(g.audit)) g.audit = [];
  N.forEach((r) => g.audit.push({ id: `aur${hash36(r.id)}`, date: le, uid: (o && o.uid) || '', action: 'securite', type: 'utilisateur', cibleId: r.cibleId, resume: accesRetraitJournal('Accès retiré, gardé retiré à la reprise d’une base', r), ...(o && o.appareil ? { appareil: o.appareil } : {}) }));
  g.meta = { ...(g.meta || {}), syncRetraits: [...syncRetraitsDe(g), ...N].slice(-ACCES_RETRAITS_MAX) }; return N;
}
const accesGardesDe = (db) => syncRetraitsDe(db).filter((r) => r.garde);
// noms des personnes concernées (affichage) ; av gardé tel quel
const accesRetraitsNoms = (av, g) => accesRetraitsRendus(av, g).map((x) => x.nom);
const accesGardesMsg = (noms) => (noms && noms.length ? ` Accès toujours retirés : ${noms.slice(0, 6).join(', ')}${noms.length > 6 ? '…' : ''}.` : '');
