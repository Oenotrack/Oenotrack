/* ============ VISITE GUIDÉE : FORMULAIRE OUVERT PENDANT UNE ÉTAPE (0.219.0-alpha.1, audit L6b-12) ============
   ouvrir(form) : ouvre le formulaire de l'opération et le rend inerte (ni clic, ni saisie, ni Ctrl + Entrée) ; fermer(suivant) : le referme,
   sauf si l'étape suivante montre le même. Jamais par-dessus une fiche déjà ouverte, jamais sans le droit d'enregistrer une opération.
   Ce fichier ne contient aucun enregistrement : openOp ouvre, fermerOp retire. */
const VISITE_FORM_SEL = '.overlay[role="dialog"]';
function useVisiteFormulaire() {
  const { db, uid, niveau, openOp, fermerOp } = useApp(); const ouvert = useRef(''); const F = useRef({}); F.current = { openOp, fermerOp };
  const cle = (f) => (f && f.type ? JSON.stringify([f.type, f.preset || null]) : '');
  // jamais la fenêtre « Comment faire ? », rouverte à la fin d'un guide pendant que le formulaire se referme
  const geler = () => { if (!ouvert.current) return; document.querySelectorAll(VISITE_FORM_SEL).forEach((x) => { if (x.querySelector('[data-comment-faire]')) return; if (!x.hasAttribute('inert')) x.setAttribute('inert', ''); if (!x.hasAttribute('data-visite-form')) x.setAttribute('data-visite-form', ouvert.current); }); };
  const fermer = (suivant) => { if (!ouvert.current || cle(suivant) === ouvert.current) return false; ouvert.current = ''; F.current.fermerOp(); return true; };
  const ouvrir = async (f) => {
    const k = cle(f); if (!k || ouvert.current === k) return !!k; const d = opDef(db, f.type);
    if (!d || d.interne || niveau('ops') !== 'ecriture' || !opSaisiePermise(db, uid) || document.querySelector(VISITE_FORM_SEL)) return false;
    ouvert.current = k; F.current.openOp(f.type, f.preset); for (let i = 0; i < 12 && !document.querySelector(VISITE_FORM_SEL); i += 1) await visiteAttendre(50); if (ouvert.current !== k) return false; geler(); await visiteAttendre(120); return true;
  };
  useEffect(() => {
    // le formulaire peut redessiner ses zones inertes : il reste gelé tant qu'il est là ; aucune touche n'y valide rien
    const h = setInterval(() => { if (ouvert.current) geler(); }, 200);
    const k = (e) => { if (ouvert.current && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.stopImmediatePropagation(); } };
    window.addEventListener('keydown', k, true); return () => { clearInterval(h); window.removeEventListener('keydown', k, true); if (ouvert.current) { ouvert.current = ''; F.current.fermerOp(); } };
  }, []);
  return { ouvrir, fermer };
}
