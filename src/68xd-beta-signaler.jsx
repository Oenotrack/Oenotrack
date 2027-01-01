/* Œnotrack — bêta ouverte : « Signaler » en avant (0.226.0-beta.1 ; demande de l’exploitation : « c’est le but d’une bêta ouverte » ; choix
   validés : bouton dans le bandeau du haut, encadré de la présentation, proposition après plusieurs refus). Tout dépend de l’étape de la version
   (18d-beta.js) ou du site de test, et disparaît de soi-même à la version finale — sauf la proposition après des refus, toujours utile. */
const sigEnAvant = () => !!(adrEssai() || betaOuverte());
// bandeau du haut, à toutes les largeurs (en icône jusqu’à 1 024 px)
function BetaSignalerBouton() {
  if (!sigEnAvant()) return null;
  return <SignalerBouton brut className="btn btn-sm hdr-signaler no-print" title="Signaler un problème ou donner une idée" aria-label="Signaler un problème" data-signaler-haut=""><span aria-hidden="true">💬</span><span className="hdr-signaler-t">Signaler</span></SignalerBouton>;
}
// haut de la page de présentation
function BetaEncadre() {
  if (!betaOuverte()) return null;
  return <aside className="beta-encadre" data-beta-encadre="" aria-label="Bêta ouverte"><div className="beta-encadre-mots"><b>Bêta ouverte : votre avis compte</b><span>Un souci, un mot mal choisi, une idée ? Dites-le en quelques lignes : c’est le but de cette étape.</span></div><div className="flex flex-wrap gap-2"><SignalerBouton /><ProblemesBouton /></div></aside>;
}

/* ---------- après plusieurs refus de suite : « Signaler » proposé dans le message, une fois par quart d’heure ---------- */
const SIG_REFUS_SUITE = { n: 0, le: 0, offert: 0, msg: '' };
const SIG_REFUS_N = 3; const SIG_REFUS_DELAI_MS = 3 * 60000; const SIG_REFUS_PAUSE_MS = 15 * 60000;
// noté à chaque refus (act) ; un enregistrement réussi remet le compte à zéro
function sigRefusNoter(msg, maintenant) {
  const t = maintenant || Date.now(); const R = SIG_REFUS_SUITE; if (t - R.le > SIG_REFUS_DELAI_MS) R.n = 0; if (t - R.le > 400) R.n += 1; R.le = t; R.msg = String(msg || '').slice(0, 300);
}
const sigRefusReussi = () => { SIG_REFUS_SUITE.n = 0; };
// une erreur interne est proposée tout de suite ; un refus, à partir du troisième d’affilée
const sigRefusAProposer = (msg, maintenant) => { const R = SIG_REFUS_SUITE; const t = maintenant || Date.now(); return (/^Erreur interne/.test(String(msg || '')) || R.n >= SIG_REFUS_N) && (!R.offert || t - R.offert < 20000 || t - R.offert > SIG_REFUS_PAUSE_MS); };
function SigRefusLien({ msg }) {
  const [vu] = useState(() => sigRefusAProposer(msg)); useEffect(() => { if (vu && Date.now() - SIG_REFUS_SUITE.offert > SIG_REFUS_PAUSE_MS) SIG_REFUS_SUITE.offert = Date.now(); }, [vu]);
  if (!vu) return null;
  return <button type="button" className="sig-refus" onClick={() => { try { window.dispatchEvent(new CustomEvent('oenotrack-signaler', { detail: { msg: String(msg || '') } })); } catch (e) { /* ignoré */ } }} data-signaler-refus="">Ça ne devrait pas coincer ? Signaler</button>;
}
// App : la fenêtre ouverte depuis un message, qui disparaît avant elle
function SigHote() {
  const [d, setD] = useState(null); useEffect(() => { const h = (e) => setD((e && e.detail) || {}); window.addEventListener('oenotrack-signaler', h); return () => window.removeEventListener('oenotrack-signaler', h); }, []);
  return d ? sigPorter(<SignalerSheet erreur={{ msg: sigFr(`Refus affiché : ${d.msg || ''}`), ou: '' }} onClose={() => setD(null)} />) : null;
}
