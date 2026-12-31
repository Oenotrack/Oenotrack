/* ============ GUIDES ET VISITE : NOUVEAUTÉS DES 0.222 ET 0.223 (0.224.0-alpha.1) ============
   Étapes ajoutées à la fin des guides existants : les images des autres étapes, rangées par rang (GUIDES_IMAGES), ne bougent pas. Le guide des
   nuisibles garde ses cinq étapes, au texte complété. Chargé après les guides : aucun guide nouveau, aucun lien changé. */
{
  const etape = (id, e) => { const g = GUIDES.find((x) => x.id === id); if (g) g.etapes.push(e); };
  const texte = (id, titre, t) => { const g = GUIDES.find((x) => x.id === id); const e = g && g.etapes.find((x) => x.titre === titre); if (e) e.texte = t; };
  const visite = (id, e) => { const c = VISITE_CHAPITRES.find((x) => x.id === id); if (c) c.etapes.push(e); };

  // contrôles, audits, rappels
  etape('controles-dossiers', { titre: 'Suivre les écarts jusqu’au bout', texte: '« Plan d’action : reste à faire », sur cette page, réunit les actions de tous vos audits et contrôles, avec leur responsable et leur échéance. Celles qui arrivent à échéance sont aussi dans « Ma journée ».', module: 'trace', sub: 'controles', cible: '[data-pa] || [data-controles]' });
  etape('audit-partage', { titre: 'Tenir le plan d’action', texte: 'Dans l’audit, « ＋ Action » : l’écart constaté, ce qu’il faut faire, le responsable et l’échéance. Une fois l’action faite, notez la date et joignez la preuve. Le plan s’imprime avec l’audit.', module: 'trace', sub: 'audit', cible: '[data-pa-nouvelle] || [data-audits]' });
  etape('rappel-lot', { titre: 'Produit d’hygiène rappelé', texte: 'Bouton « Produit d’hygiène » : les cuves, le matériel, les lieux et les vins concernés sont retrouvés d’après les dates d’emploi, même sans n° de lot noté. Aussi depuis la fiche du produit : « Rappel de ce produit… ».', module: 'trace', sub: 'rappel', cible: '[data-rappel-mode="hygiene"] || [data-rappel]' });
  texte('lots-hygiene-maintenance', 'Répondre au rappel d’un lot', 'Tapez le n° du lot dans la recherche : ses réceptions, chaque utilisation et les vins passés ensuite. La page s’imprime. Sans n° de lot noté, prenez « Rappel de ce produit… » sur la fiche du produit.');

  // nuisibles, eau, formation : cinq étapes gardées
  texte('nuisibles-eau-formation', 'Noter un passage', '« ＋ Passage » : date, intervenant, produit, action corrective, prochaine visite. Posez vos postes sur le plan du bâtiment, puis touchez-les pour noter le constat ; un bouton marque « Rien à signaler » pour les autres.');
  texte('nuisibles-eau-formation', 'Suivre l’eau', 'Sujet « Eau » : vos points d’eau et leurs analyses, avec le résultat du laboratoire. Un bulletin en PDF ou en photo est lu sur votre appareil : cochez ce qui est juste. Une eau non conforme est rappelée jusqu’à une action notée.');
  texte('nuisibles-eau-formation', 'Noter une formation', 'Sujet « Formation du personnel » : qui, quoi, date, fin de validité. Une attestation, même en photo, est lue sur votre appareil. Ces lignes, ici et sur la fiche de la personne, sont réservées à qui saisit en Hygiène ou gère les comptes.');
  texte('nuisibles-eau-formation', 'Rappels et contrôle', 'Ce qui est à renouveler apparaît dans « Ma journée ». Le dossier « Services d’hygiène » reprend les trois sujets et le plan des postes ; il ne donne le nom des personnes formées que si vous cochez la case.');

  // vendanges, partenaires
  etape('caf-individuelle', { si: (db) => pcActif(db), titre: 'Relire avant la déclaration', texte: 'Registres › Vins de vos clients : le compte du vigneron suit ses marcs et ses moûts. Comparez-le à la colonne « CAF individuelle » de la récolte avant de déposer.', module: 'registres', sub: 'comptes', cible: '[data-comptes]' });
  etape('presse-ailleurs', { titre: 'Reprendre une liste de centres', texte: 'Vous avez déjà la liste dans un tableur ? « 📥 Importer un tableur… », à côté de « Centres de pressurage » : chaque ligne passe par une revue, rien n’est écrit sans votre accord.', module: 'params', sub: 'apporteurs', cible: '[data-imp-ouvrir="centres"] || [data-centre-nouveau]' });
  etape('reprendre-fichiers', { titre: 'Les centres de pressurage', texte: 'Même page que les partenaires, bouton à côté de « Centres de pressurage » : nom, commune, n° d’agrément et contact, avec la même revue.', module: 'params', sub: 'apporteurs', cible: '[data-imp-ouvrir="centres"] || [data-centre-nouveau]' });

  // opérations et formulaires
  etape('formulaires', { titre: 'Champ photo, contenant ou intrant', texte: '« ＋ Ajouter un champ » propose aussi une photo, jointe à la saisie, un contenant ou un intrant. Un intrant cité ainsi n’est pas décompté du stock. La fiche de la cuve ou du produit dit où il est cité.', module: 'ops', sub: 'catalogue' });
  etape('fiche-lot', { titre: 'Voir où la cuve est citée', texte: '« Cité par », au bas de la fiche d’une cuve : les saisies qui la nomment dans un de vos champs, même si elle n’a pas reçu de vin ce jour-là. La fiche d’un produit a la même liste.', module: 'cuverie', sub: 'plan', cible: '.planwrap || [data-cuverie-vide]' });
  etape('operation', { titre: 'Cocher le matériel habituel', texte: 'Le matériel pris les dernières fois pour cette opération est proposé en un geste. Avec plusieurs sites, seul celui du site de la cuve choisie est proposé. Rien n’est coché à votre place.', module: 'ops', sub: 'journal' });

  // habillage, mise en carton
  etape('cave-degorgement', { titre: 'Joindre un document à l’expédition', texte: 'Bon de livraison, contre-étiquette ou photo de la palette : « Documents joints » dans l’habillage ou la mise en carton, ou « 📎 » sur sa ligne. La recherche et le rapport de traçabilité les retrouvent.', module: 'degorgement', sub: 'habillage', cible: '[data-habillages]' });
  etape('ma-journee', { titre: 'Analyses attendues et actions à mener', texte: 'Un lot qui attend une analyse à son stade a sa ligne, avec « Saisir l’analyse ». Les actions décidées après un contrôle ou un audit sont rappelées à leur échéance.' });

  // visite guidée
  visite('trace', { cible: '[data-pa] || [data-controles]', titre: 'Plan d’action', texte: 'Après un contrôle ou un audit : ce qu’il reste à corriger, par qui et pour quand. Une action faite garde sa preuve.', sub: 'controles' });
  visite('trace', { cible: '[data-rappel-mode="hygiene"] || [data-rappel]', titre: 'Rappel d’un produit', texte: 'Un lot d’intrant, un lot de vin ou un produit d’hygiène rappelé : ce qui est touché s’affiche, avec les clients à prévenir.', sub: 'rappel' });
}
