/* ============ GUIDE ET VISITE DE LA CERTIFICATION BIO (0.215.0-alpha.1) ============ */
{
  GUIDES.push({ id: 'certification-bio', theme: 'intrants', modules: ['params', 'intrants', 'hygiene', 'equipements'], titre: 'Vérifier une certification bio', resume: 'Fournisseurs, partenaires et votre exploitation : état à l’Agence Bio et certificat officiel de la base européenne TRACES.', mots: 'certification bio agence bio traces certificat siret suspendu arrêté fournisseur apporteur partenaire exploitation vérifier organisme',
    etapes: [
      { titre: 'Vérifier un partenaire ou un fournisseur', texte: 'Ouvrez sa fiche, puis « Vérifier la certification bio ». La fenêtre dit ce qui part : le SIRET, sinon le nom. S’il y a plusieurs réponses, choisissez la bonne : rien n’est noté avant.', module: 'params', sub: 'apporteurs', cible: '[data-cb-tout-ouvrir]' },
      { titre: 'Lire le certificat officiel', texte: 'Saisissez le n° du certificat (ex. FR-BIO-10.250-0012345.2025.001), puis « Lire le certificat officiel ». Le document s’ouvre prérempli avec ses dates : relisez-les, puis enregistrez. « Ouvrir dans TRACES » montre l’original.' },
      { titre: 'Votre exploitation', texte: 'Paramètres › Identité de la société : la certification et les certificats de votre exploitation. Ils sont repris dans les dossiers de contrôle et d’audit bio.', module: 'params', sub: 'entreprise', cible: '[data-cb-exploitation]' },
      { titre: 'Tout vérifier', texte: '« 🌿 Vérifier les certifications bio » demande les fiches cochées, l’une après l’autre. Vous pouvez arrêter à tout moment : ce qui est vérifié est gardé. Le bilan montre ce qui a changé et les fiches à regarder.', module: 'params', sub: 'apporteurs', cible: '[data-cb-tout-ouvrir]' },
      { titre: 'Si une certification est suspendue ou arrêtée', texte: 'Une alerte s’affiche à la réception, à l’ajout d’un intrant dans un lot bio et dans la conformité des lots. Elle ne bloque rien. Après trois mois, « Ma journée » propose de revérifier ; ce rappel se désactive dans les seuils.' },
    ] });
  const visite = (id, e) => { const c = VISITE_CHAPITRES.find((x) => x.id === id); if (c) c.etapes.push(e); };
  visite('params', { cible: '[data-cb-exploitation]', titre: 'Certification bio', texte: 'La certification de votre exploitation, vérifiée à l’Agence Bio, et ses certificats lus dans la base européenne TRACES. Le même bouton existe sur la fiche des fournisseurs et des partenaires.', sub: 'entreprise' });
}
