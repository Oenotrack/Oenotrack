/* ============ VISITE GUIDÉE : COPIES DU DOSSIER RELIÉ (0.225, chantier c) ============
   Reste de la 0.203 : « Revenir à une copie du dossier… » a son étape de visite, seulement sur un appareil qui a un dossier relié (état de la
   synchronisation de l'appareil) ; sans ce bouton (personne non administrateur), l'étape est sautée comme toute cible absente. */
function visiteDossierRelie() { try { const e = JSON.parse(localStorage.getItem('oenotrack-cloud') || 'null'); return !!(e && e.fournisseur && e.dossier); } catch (x) { return false; } }
{
  const c = VISITE_CHAPITRES.find((x) => x.id === 'params'); const i = c ? c.etapes.findIndex((e) => e.cible === '[data-chiffrement]') : -1;
  if (i >= 0) c.etapes.splice(i, 0, { cible: '[data-histo-ouvrir]', titre: 'Revenir à une copie du dossier', texte: 'Le dossier relié garde une copie de la base par jour de synchronisation. En cas d’erreur, reprenez celle du jour voulu : un point de restauration est fait avant, et les autres appareils ne changent pas.', sub: 'sauvegarde', si: visiteDossierRelie });
}
