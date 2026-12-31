/* ============ GUIDE ET VISITE « METTRE SES APPAREILS À JOUR » (0.225.0-alpha.1) ============ envois légers : 33l, 33m, 68gf */
{
  const cible = (c) => ({ module: 'params', sub: 'sauvegarde', cible: guideParam('sauvegarde', c) });
  GUIDES.push({ id: 'appareils-a-jour', theme: 'donnees', modules: [], titre: 'Mettre ses appareils à jour', resume: 'Une version récente partout : les saisies circulent bien, et les envois vers le dossier commun sont plus petits.',
    mots: 'mise à jour mettre à jour version ancienne récente appareil téléphone tablette ordinateur envois légers envoi léger lent compressé plus petit dossier partagé synchronisation fichier cuverie.html absent', etapes: [
      { titre: 'Voir la version de chacun', texte: 'Paramètres › Sauvegarde & Drive : la liste des appareils du dossier donne leur version et ceux qui sont à mettre à jour.', ...cible('[data-appareils-prets] || [data-sync-section]') },
      { titre: 'Mettre un appareil à jour', texte: 'Sur l’appareil en retard, ouvrez Œnotrack avec une connexion, fermez-le, puis ouvrez-le de nouveau. La version est écrite en bas de l’écran.' },
      { titre: 'Œnotrack ouvert depuis un fichier', texte: 'Le rouvrir ne suffit pas. Remplacez votre fichier par le plus récent, au même endroit et sous le même nom. Faites d’abord une sauvegarde.', ...cible('[data-sync-section]') },
      { titre: 'Les envois légers', texte: 'Quand tous les appareils sont à jour, les fichiers envoyés deviennent beaucoup plus petits. Œnotrack attend deux semaines, pour repérer chaque appareil. Rien à régler : la date est affichée ici.', ...cible('[data-envois-legers] || [data-sync-section]') },
      { titre: 'Un appareil resté longtemps éteint', texte: 'Au-delà de 30 jours, il ne retient plus les autres. À son retour il ne lit plus le dossier : mettez-le à jour. Ses saisies restent dessus et partent ensuite.', ...cible('[data-appareils-prets] || [data-sync-section]') },
    ] });
  const c = VISITE_CHAPITRES.find((x) => x.id === 'params');
  if (c) c.etapes.push({ cible: '[data-envois-legers]', si: () => comprDossierRelie(), titre: 'Mettre ses appareils à jour', texte: 'Les appareils qui utilisent votre dossier, avec leur version. Quand tous sont à jour, les envois deviennent beaucoup plus petits.', sub: 'sauvegarde' });
}
