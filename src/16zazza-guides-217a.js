/* ============ GUIDE ET VISITE DES PARAMÈTRES D'ANALYSE DE CHAQUE STADE (0.217.0-alpha.1) ============ */
{
  GUIDES.push({ id: 'analyses-stades', theme: 'vinif', modules: ['analyses'], titre: 'Choisir les paramètres d’analyse à chaque stade', resume: 'Ce qui est proposé à la saisie pour un moût, un vin en fermentation, un vin clarifié ou sur lattes, et ce qui est attendu.', mots: 'analyse paramètre stade moût fermentation clarifié tirage lattes attendu rappel liste modèle réception pH SO₂ acidité',
    etapes: [
      { titre: 'Ouvrir le réglage', texte: 'Analyses › ⚙ Réglages : un stade par ligne, et la réception des moûts en tête. Un stade « d’origine » reste comme avant : le modèle se choisit à la saisie.', module: 'analyses', sub: 'modeles', cible: '[data-ana-stades]' },
      { titre: 'Choisir la liste d’un stade', texte: '« Modifier », puis pour chaque paramètre : non affiché, affiché ou attendu. Vous pouvez copier la liste d’un autre stade, ou donner la même à plusieurs stades à la fois. « ↺ Valeurs d’origine » revient en arrière.', module: 'analyses', sub: 'modeles', cible: '[data-ana-ouvrir]' },
      { titre: 'Saisir une analyse', texte: 'Choisissez le lot : la liste de son stade à la date du prélèvement s’affiche. Vous pouvez reprendre un modèle, ou ajouter un paramètre à cette seule analyse avec « ＋ Paramètre ».', module: 'analyses', sub: 'saisies', cible: '[data-vg="analyse-nouvelle"]' },
      { titre: 'Ce qui est attendu et manque', texte: 'La fiche du lot et celle de la cuve le rappellent, avec « Saisir ». Seule compte une analyse faite depuis l’entrée du lot dans le stade. Rien n’est bloqué.' },
      { titre: 'Réception et échantillons', texte: 'La liste « Réception des moûts » sert à chaque moût reçu. En prélevant un échantillon, les analyses demandées sont proposées d’après le stade du vin ; un bulletin importé est toujours repris en entier.' },
    ] });
  const c = VISITE_CHAPITRES.find((x) => x.id === 'analyses');
  if (c) c.etapes.push({ cible: '[data-ana-stades]', titre: 'Paramètres de chaque stade', texte: 'Pour chaque stade du vin et pour la réception des moûts, choisissez les paramètres proposés à la saisie. Un paramètre « attendu » est rappelé sur la fiche du lot et de la cuve tant qu’il manque.', sub: 'modeles' });
}
