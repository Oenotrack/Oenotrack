/* ========== 1.0.0-beta.2 — avant de remplacer toute la base : copie de retour écrite, ou personne prévenue ==========
   Remise à zéro, jeu d'exemple, import d'une sauvegarde, retour à un point de restauration, base du fichier du Drive : la copie qui permet de
   revenir en arrière est écrite d'abord. Si elle ne peut pas l'être (plus de place, stockage refusé), rien n'est remplacé : explication, copie
   proposée dans un fichier, puis seconde confirmation. Base de l'appareil illisible : c'est elle — son texte tel quel — qui est gardée, jamais
   le jeu d'exemple affiché à sa place. */
const SANS_RETOUR_MS = 60000;
// texte brut d'une base illisible : copie proposée en fichier seulement si elle ne semble pas protégée par des identifiants
const baseBruteProtegee = (t) => { try { return securiteActive(JSON.parse(t)); } catch (e) { return /"securite":\{[^{}]*"actif":true|"utilisateurs":\[\{/.test(String(t)); } };
const baseBruteNom = () => `oenotrack-base-illisible-${todayISO()}.json`;
async function pointRetourSur(db, motif, brut) {
  try { return await coffreDelai(pointRetourEcrire(db, motif, brut), SANS_RETOUR_MS); } catch (e) { return false; }
}
function SansRetourCorps({ copie, garder }) {
  const [on, setOn] = useState(!!copie); garder.current = on && !!copie;
  return (<div className="space-y-2" data-sans-retour="arret">
    <p>Avant de remplacer la base, Œnotrack en garde une copie sur cet appareil. Cette copie n’a pas pu être écrite : il manque sans doute de la place.</p>
    <p><b>Rien n’a été remplacé ni effacé.</b></p>
    {copie ? <span data-sans-retour-copie=""><Check checked={on} onChange={setOn} label="Enregistrer d’abord une copie dans un fichier" /></span> : <p>Pour garder une copie, demandez à une personne qui a le droit d’exporter la base.</p>}
  </div>);
}
// → true : la base peut être remplacée (copie de retour écrite, ou seconde confirmation donnée) ; false : rien ne doit changer
async function sansRetourControler({ db, motif, confirm, toast, peutCopier }) {
  const brut = loadDbIllisible() ? erreurBaseTexte() : null;
  if (await pointRetourSur(db, brut ? 'Base illisible de cet appareil' : motif, brut)) return true;
  // jeu d'exemple ou base sans donnée : rien à perdre, rien à demander
  if (!brut && baseVierge(db)) return true;
  const copie = brut ? !baseBruteProtegee(brut) : peutCopier; const garder = { current: false };
  if (!(await confirm({ title: 'Impossible de garder une copie de la base', body: <SansRetourCorps copie={copie} garder={garder} />, ok: 'Continuer', cancel: 'Arrêter', danger: true }))) return false;
  let fichier = '';
  if (garder.current) {
    try {
      const x = brut ? { nom: baseBruteNom(), blob: new Blob([brut], { type: 'application/json' }) } : await (async () => { const y = await logoOccupation(() => sauvBlobComplet(db)); return { nom: y.nom, blob: y.blob }; })();
      const r = await saveFile(x.nom, x.blob, 'application/json'); if (r && r.ok) fichier = x.nom; else toast(r && r.declined ? 'Copie annulée : rien n’a été remplacé.' : failMsg(r), 'bad'); if (!fichier) return false;
    } catch (er) { toast(sauvErreurMessage(er, 0), 'bad'); return false; }
  }
  return confirm({ title: 'Continuer sans retour possible ?', danger: true, ok: 'Continuer sans retour possible', cancel: 'Arrêter',
    body: <div data-sans-retour="confirmer" className="space-y-2">{fichier ? <p><span>Vérifiez que ce fichier est bien dans vos téléchargements :</span>{' '}<b translate="no">{fichier}</b></p> : <p>Aucune copie n’a été enregistrée.</p>}<p>Œnotrack ne pourra pas revenir à la base d’avant.</p></div> });
}
