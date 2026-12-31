/* ============ GUIDES ET VISITE : ACHETEURS, CAF INDIVIDUELLE (0.216.0-alpha.1) ============ */
{
  GUIDES.push({ id: 'acheteurs', theme: 'intrants', modules: ['params', 'trace', 'registres'], titre: 'Suivre les acheteurs de moûts, de vins clairs et de flacons', resume: 'Rôles sur la fiche, destinataire proposé, lots reçus par chacun, acheteurs à prévenir en cas de rappel.', mots: 'acheteur client moût vin clair vrac flacon bouteille destinataire rappel prévenir livraison carton qui a acheté',
    etapes: [
      { titre: 'Noter un acheteur', texte: 'Sur la fiche du partenaire, cochez ce qu’il achète : moûts, vins clairs, flacons. Un partenaire peut avoir plusieurs rôles. Notez aussi son téléphone ou son courriel dans « Contact » : ils servent en cas de rappel.', module: 'params', sub: 'apporteurs', cible: '[data-partenaire-nouveau]' },
      { titre: 'Choisir le destinataire', texte: 'Dans une expédition, une vente de flacons, une mise en carton ou un titre de mouvement, les acheteurs qui conviennent viennent en tête. Tout autre partenaire reste possible.' },
      { titre: 'Voir ce qu’un acheteur a reçu', texte: 'Traçabilité › Chercher › « Acheteur » : lots, volumes, flacons, cartons et dates, sans prix. La liste s’imprime et s’exporte en tableur.', module: 'trace', sub: 'acheteur', cible: '[data-trace-filtre="acheteur"]' },
      { titre: 'Relier les noms écrits à la main', texte: 'Un nom identique à celui d’une fiche est reconnu. Pour les autres, « Relier… » ajoute le nom écrit à la fiche du partenaire. Les saisies ne sont pas modifiées.', module: 'trace', sub: 'acheteur', cible: '[data-trace-filtre="acheteur"]' },
      { titre: 'Prévenir les acheteurs d’un lot', texte: 'Sur la fiche d’un lot ou d’un lot fini, « 🔔 Acheteurs à prévenir » donne la liste avec les coordonnées, les lots qui en viennent et les cartons compris. Imprimez-la, ou gardez le rappel dans Traçabilité › Contrôles.' },
    ] });
  GUIDES.push({ id: 'caf-individuelle', theme: 'intrants', modules: ['params', 'registres'], si: (db) => profilAChampagne(db), titre: 'Partenaires en CAF individuelle (CAFI)', resume: 'Le vigneron livre ses raisins, vous les vinifiez à part pour lui : la colonne de l’eDR est proposée d’après ses livraisons.', mots: 'cafi caf individuelle edr comité champagne prestation façon vinification à part livreur',
    etapes: [
      { titre: 'Cocher la CAF individuelle', texte: 'Sur la fiche du partenaire, cochez « Livre ses raisins en CAF individuelle » et indiquez depuis quelles vendanges. Les vendanges d’avant ne changent pas.', module: 'params', sub: 'apporteurs', cible: '[data-partenaire-nouveau]' },
      { titre: 'Vérifier ses livraisons', texte: '« Ses livraisons et ses lots… » liste ses pesées et ses moûts. Une livraison vendue à la maison se règle là, sur sa ligne. Un lot mélangé avec d’autres raisins est signalé.' },
      { titre: 'Contrôler la colonne de l’eDR', texte: 'Registres › Déclarations › Récolte : les kilos conservés pour lui sont proposés dans « CAF individuelle ». Une valeur tapée à la main l’emporte toujours. La CAF collective reste à saisir.' },
      { titre: 'Tenir son compte', texte: 'Ses vins restent à lui. La fiche propose de tenir son compte de propriété ; rien n’est activé sans vous. À vérifier avec le Comité Champagne avant tout dépôt.' },
    ] });
  GUIDES.push({ id: 'archiver-fiche', theme: 'intrants', modules: ['params', 'intrants', 'hygiene', 'equipements'], titre: 'Archiver un partenaire ou un fournisseur', resume: 'Ne plus le voir ni le proposer, sans rien perdre de son historique.', mots: 'archiver archivé masquer cacher retirer ancien partenaire fournisseur marque cessation activité remettre désarchiver supprimer',
    etapes: [
      { titre: 'Archiver une fiche', texte: 'Dans la liste des partenaires ou des fournisseurs, ouvrez « ⋯ », puis « Archiver… ». La fenêtre dit ce qui est encore en cours : contrats, compte de propriété, matériel prêté, produits en stock. Rien n’est arrêté.', module: 'params', sub: 'apporteurs', cible: '[data-partenaire-nouveau]' },
      { titre: 'Ce qui change', texte: 'La fiche n’est plus proposée dans les saisies, et ses rappels de certificat s’arrêtent. L’historique, les registres, les rapports et le rappel d’un lot la citent toujours. Une certification bio suspendue ou arrêtée reste signalée sur les lots concernés.' },
      { titre: 'La retrouver et la remettre', texte: '« Voir les archivés », au-dessus de la liste, montre les fiches archivées. « Remettre » la propose de nouveau partout.' },
      { titre: 'Un nom déjà archivé', texte: 'Si vous tapez le nom d’une fiche archivée, Œnotrack propose de la remettre au lieu d’en créer une seconde. Une fiche qui a servi ne se supprime pas : archivez-la.' },
    ] });
  GUIDES.push({ id: 'citerne-apporteurs', theme: 'vendange', modules: ['ops'], titre: 'Recevoir une citerne de plusieurs apporteurs', resume: 'Un onglet par apporteur, ses analyses, ses documents, et une fiche imprimée par bloc.', mots: 'citerne mvv moût moûts apporteur apporteurs réception fiche exemplaire signature paramètre analyse document onglet compartiment',
    etapes: [
      { titre: 'Un onglet par apporteur', texte: 'Dans « Réception de moûts », « ＋ Apporteur » ajoute un onglet : l’apporteur, son n° de MVV, ses moûts et ses documents. Un moût ajouté reprend l’apporteur de son onglet.', module: 'ops', sub: 'journal', cible: '[data-nouvelle-op] || [data-nouvelle-op-global]' },
      { titre: 'Ajouter un paramètre d’analyse', texte: '« ＋ Paramètre », dans « Analyses du lot », ajoute un paramètre de votre liste, ou un nouveau, à tous les moûts de cette réception. La réception suivante repart avec les paramètres habituels.' },
      { titre: 'Reprendre plus tard', texte: '« Planifier (à réaliser) » garde la saisie, les paramètres ajoutés et les documents de chaque apporteur : vous les retrouvez dans leur onglet à la reprise.' },
      { titre: 'Imprimer la fiche', texte: '« Fiche à remplir » range la citerne par apporteur : son n° de MVV, ses moûts, son total, puis le total reçu. « Ajouter un exemplaire par apporteur » imprime une page à lui remettre et à faire signer, avec ses moûts seulement.' },
    ] });
  const visite = (id, e) => { const c = VISITE_CHAPITRES.find((x) => x.id === id); if (c) c.etapes.push(e); };
  visite('trace', { cible: '[data-trace-filtre="acheteur"]', titre: 'Lots reçus par un acheteur', texte: 'Moûts, vins clairs, flacons et cartons reçus par chaque acheteur, avec leurs dates. Depuis la fiche d’un lot, « 🔔 Acheteurs à prévenir » donne la liste des personnes à appeler.', sub: 'acheteur' });
  visite('params', { cible: '[data-partenaire-nouveau]', titre: 'Partenaires et archives', texte: 'Un partenaire ou un fournisseur avec qui vous ne travaillez plus s’archive par « ⋯ » : il n’est plus proposé, son historique reste. « Voir les archivés » permet de le remettre.', sub: 'apporteurs' });
}
