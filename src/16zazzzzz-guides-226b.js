/* ============ GUIDES : REGISTRES ET CONTRÔLES, SUITES (0.226) ============
   Étapes ajoutées à la fin des guides existants : les images des autres étapes, rangées par rang (GUIDES_IMAGES), ne bougent pas. */
{
  const etape = (id, e) => { const g = GUIDES.find((x) => x.id === id); if (g) g.etapes.push(e); };
  etape('controles-dossiers', { titre: 'Joindre vos certificats au dossier d’un client', texte: 'Dossier « Client ou acheteur » : cochez vos certificats à joindre. Chacun montre sa date de validité, et un certificat expiré est signalé. Les fichiers sont ajoutés à la fin du PDF.', module: 'trace', sub: 'controles' });
  etape('fournisseurs-documents', { titre: 'Déposer le certificat d’un partenaire', texte: 'Paramètres › Partenaires, fiche du vendeur : « 📥 Déposer et lire un certificat » lit le type, le numéro et les dates. Vérifiez, puis « Enregistrer ». « Ma journée » le rappelle 30 jours avant sa fin.', module: 'params', sub: 'apporteurs' });
  etape('bilan-bio', { titre: 'Compter les ventes saisies dans la DRM', texte: 'Des ventes de flacons n’ont été saisies que dans la DRM ? « Rattacher ces ventes à des lots… » les compte dans la revendication du lot choisi. La DRM et les stocks ne changent pas.', module: 'registres', sub: 'bilanbio' });
  etape('structure', { titre: 'Repérer un registre caché mais rempli', texte: '« Afficher ou cacher, module par module » signale les registres cachés qui contiennent des lignes, avec leur nombre. Touchez-en un pour arriver à son interrupteur.', module: 'params', sub: 'structure', cible: '[data-structure-elements]' });
}
