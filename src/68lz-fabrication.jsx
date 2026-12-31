/* Qui a fait Œnotrack (18e-fabrication.js) : page de présentation et Paramètres › Affichage & application */
function FabricationTexte({ className }) {
  return <div className={cx('space-y-2', className)} data-fabrication="">{fabricationTextes(OENOTRACK_AUTEUR).map((t) => <p key={t}>{t}</p>)}</div>;
}
