/* ============ CONSULTATION : INTERFACE COMMUNE (0.206.0-alpha.1, audit L6a-02, L6a-05, L6a-09) ============
   Règles : 34i-consultation.js. Une seule règle au lieu d'une retouche par écran :
   - <ModuleDroits mod="hygiene"> pose les droits de la personne autour d'un module (App) ou d'une fiche ;
   - module en lecture : les boutons de création (« ＋ … », règle de libellé du projet) ne sont pas montrés, « Modifier » s'appelle « Voir »,
     « Supprimer… » n'est pas proposé, et une fiche qui sert à enregistrer s'ouvre en consultation : avis en tête, champs non modifiables,
     seul « Fermer » reste ;
   - un bouton ou une fiche qui dépend d'un autre droit le dit : droit="ops" (ou droit="hygiene equipements", un seul suffit) ;
     libre = ne touche pas à la base (ligne d'un calcul, par exemple).
   Hors de <ModuleDroits>, rien ne change. */
const DROITS_LIBRES = { lect: false, ecrit: () => true, suppr: true, profil: '' };
const DroitCtx = createContext(DROITS_LIBRES);
// lectOp : { type, id, preset } — formulaire d'une opération : droits de l'opération (et correction d'une opération enregistrée) au lieu du module
// droit : un droit suffit (« hygiene technique ») — partie d'une page qui ne suit pas le droit du module (liste, réglage)
function ModuleDroits({ mod, lectOp, droit, children }) {
  const { db, uid, secu } = useApp();
  const v = useMemo(() => (!secu ? DROITS_LIBRES : { lect: lectOp ? opLectureSeule(db, uid, lectOp) : droit ? !droitEcrit(db, uid, droit) : consultActive(db, uid, mod), ecrit: (d) => droitEcrit(db, uid, d), suppr: peut(db, uid, 'supprimer'), profil: profilNom(db, uid) }), [db, uid, secu, mod, droit, lectOp && lectOp.type, lectOp && lectOp.id]);
  return <DroitCtx.Provider value={v}>{children}</DroitCtx.Provider>;
}
// 0.226 : partie d'une page montrée seulement à qui peut écrire (flèches, suppressions, ligne d'ajout…) ; droit : droit(s) propre(s)
const SiEcrit = ({ droit, children }) => { const D = useContext(DroitCtx); return (droit ? D.ecrit(droit) : !D.lect) ? children : null; };
// premier texte d'un bouton (les icônes et les fragments compris)
const consultTexte = (x) => (typeof x === 'string' || typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(consultTexte).join('') : x && x.props ? consultTexte(x.props.children) : '');
// gestes d'une page qui écrivent dans la base sans « ＋ » (libellés de la règle du projet) ; dans une fiche, voir CONSULT_ENREGISTRE
const CONSULT_GESTES = /^\s*(?:＋|±|📁|✓|⬆|📍 (?:Ranger|Changer)|⚠ Signaler|📋 Charger|🤖 Proposer|🙈 Masquer du plan|👁 Remettre|(?:Clore|Autre étape|Mettre à jour|Remettre en cours|Prêté|Changer|Dégorger|Remuage|Réception|Enregistrer|Intervention|Rétablir|Dupliquer|Ajouter|Supprimer)(?![a-zà-ÿ]))/;
// ce qu'un bouton devient : ses enfants, ou null = pas montré
// 0.211.0-alpha.1 : une croix nommée « Retirer … » ou « Supprimer … » (aria) est aussi un geste d'écriture
function consultBouton(D, children, droit, libre, aria) {
  if (droit) return D.ecrit(droit) ? children : null;
  if (!D.lect || libre) return children;
  if (children === 'Modifier') return 'Voir';
  const t = consultTexte(children); return CONSULT_GESTES.test(t) || (t.trim() === '✕' && /^(?:Retirer|Supprimer)(?![a-zà-ÿ])/.test(aria || '')) ? null : children;
}
// 0.211.0-alpha.1 : entrées d'un menu « ⋯ » qui écrivent dans la base, sans « ＋ » ni droit propre ; menu d'une ligne qui n'en a pas d'autres = pas montré
const CONSULT_MENU = /^\s*(?:＋|Retirer|Supprimer|Ranger|Masquer|Réafficher|Changer|Modifier|Dupliquer|Sous-emplacement|Plusieurs sous|Annuler|Remettre|Réétiqueter|Déplacer|Proposer un plan|Charger un plan|Joindre|Renommer)(?![a-zà-ÿ])/;
const consultMenuCache = (D, p) => (p.droit ? !D.ecrit(p.droit) : D.lect && !p.libre && CONSULT_MENU.test(consultTexte(p.children)));
function consultMenuVide(D, x) {
  if (!D.lect) return false; if (x === null || x === undefined || typeof x === 'boolean') return true; if (Array.isArray(x)) return x.every((y) => consultMenuVide(D, y));
  if (x.type === Fragment) return consultMenuVide(D, x.props.children); return x.type === MenuItem ? consultMenuCache(D, x.props) : false;
}
// boutons d'une fiche qui écrivent dans la base (libellés de la règle du projet)
const CONSULT_ENREGISTRE = /^\s*(?:✓|＋|📋 Planifier|💾|Enregistrer|Créer|Ajouter|Valider|Appliquer|Supprimer|Retirer|Archiver|Désarchiver|Réactiver|Remettre|Clôturer|Clore|Rattacher|Ranger|Importer|Joindre)/;
const consultEnregistre = (c) => !!c && (c.type === Btn || c.type === 'button') && !c.props.libre && !c.props.droit && (CONSULT_ENREGISTRE.test(consultTexte(c.props.children)) || c.props.kind === 'danger');
const ConsultNotice = ({ profil }) => <div data-consultation-fiche="" className="mb-4"><Notice tone="info" title="Consultation">{`Votre profil « ${profil} » permet de lire cette fiche, pas de l’enregistrer.`}</Notice></div>;
// fiche (Sheet) : { on, footer, D } — droit = droit(s) propres à la fiche, à la place de ceux du module
function useConsultFiche(footer, droit, libre, onClose) {
  const D = useContext(DroitCtx); const lect = !libre && (droit ? !D.ecrit(droit) : D.lect); if (!lect || !footer) return { on: false, footer, D, lect };
  const L = filsPlats(footer); if (!L.some(consultEnregistre)) return { on: false, footer, D, lect };
  const reste = L.filter((c) => !consultEnregistre(c) && !(c && c.props && c.props.onClick === onClose && consultTexte(c.props.children) === 'Annuler'));
  return { on: true, D, lect, footer: <>{reste}{reste.some((c) => c && c.props && consultTexte(c.props.children) === 'Fermer') ? null : <Btn kind="primary" onClick={onClose}>Fermer</Btn>}</> };
}
// 0.211.0-alpha.1 : titre d'une fiche ouverte en consultation — « Voir … » au lieu de « Modifier … » (texte simple, ou premier morceau du titre)
const consultTitre = (t) => (typeof t === 'string' ? t.replace(/^(?:Modifier|Corriger)(?=[  ])/, 'Voir') : t && t.type === Fragment && t.props ? <>{React.Children.map(t.props.children, (c, i) => (i ? c : consultTitre(c)))}</> : t && t.type === 'span' && t.props && typeof t.props.children === 'string' ? React.cloneElement(t, {}, consultTitre(t.props.children)) : t);
// champs d'une fiche en consultation : non modifiables ; documents, liens et onglets restent utilisables
function consultFigerChamps(root) {
  if (!root) return; root.querySelectorAll('.sheet-b input:not([type="hidden"]),.sheet-b select,.sheet-b textarea').forEach((e) => { if (!e.disabled && !e.closest('[data-consultation-libre],[role="tablist"]')) { e.disabled = true; e.setAttribute('data-consultation-fige', ''); } });
}
// phrase de l'avis d'un module en lecture
const consultPhrase = (profil, sauf) => (sauf.length ? `Votre profil « ${profil} » permet de consulter ce module.` : `Votre profil « ${profil} » permet de consulter ce module, pas d’y saisir ni d’y modifier.`);
