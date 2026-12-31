/* ============ VISITE ET GUIDES : LE FORMULAIRE S'OUVRE PENDANT L'ÉTAPE (0.219.0-alpha.1, audit L6b-12) ============
   Une étape qui dit « Dans le formulaire… » porte `form` = { type: opération du catalogue, preset? } : la visite ouvre ce formulaire, montre
   le champ dont elle parle, puis le referme à l'étape suivante (68t-questionnaire.jsx). Le formulaire est inerte tant que la visite est là :
   rien n'y est saisi, rien n'est enregistré. Formulaire impossible à ouvrir (droits, autre fenêtre) : l'ancien bouton est montré. */
const VISITE_BOUTON_OP = '[data-nouvelle-op] || [data-groupe]';
const VISITE_FORMS = [ // chapitre, titre de l'étape, opération, champ montré
  ['ops', 'Remplir la cuve', 'transfert', '[data-remplir-transfert]'],
  ['ops', 'Plusieurs contenants', 'sulfitage', '[data-op-autres]'],
  ['ops', 'Formulaire de chaque opération', 'remontage', '.overlay [data-champ-perso]'],
  ['ops', 'Plusieurs mouvements, lies récupérées', 'soutirage', '[data-mouvs]'],
  ['ops', 'Lies et bourbes : filtrer, envoyer', 'filtration_bourbes', '.overlay [data-champ="sources"]'],
];
const GUIDES_FORMS = [ // guide (vide : tous), titre de l'étape, opération, champ montré
  ['', 'À l’entrée des moûts', 'entree_mout', '.overlay .sheet-h'], ['', 'Plusieurs contenants', 'sulfitage', '[data-op-autres]'], ['', 'Ouvrir le mouvement', 'soutirage', '.overlay [data-champ="portionId"]'],
  ['', 'Filtrer les bourbes', 'filtration_bourbes', '.overlay [data-champ="sources"]'], ['', 'Saisir le vin déjà en cave', 'entree_vin', '.overlay [data-champ="origine"]'], ['', 'Entrer le vin déjà en cave', 'entree_vin', '.overlay [data-champ="origine"]'],
  ['', 'Saisir l’ouillage', 'ouillage', '[data-mouvs]'], ['', 'Un onglet par apporteur', 'entree_mout', '[data-ajouter-partenaire]'],
];
const visiteFormPoser = (e, type, cible) => { e.form = { type }; e.cible = `${cible} || ${VISITE_BOUTON_OP}`; };
VISITE_FORMS.forEach(([ch, titre, type, cible]) => { const c = VISITE_CHAPITRES.find((x) => x.id === ch); const e = c && c.etapes.find((x) => x.titre === titre); if (e) visiteFormPoser(e, type, cible); });
GUIDES_FORMS.forEach(([g, titre, type, cible]) => GUIDES.filter((x) => !g || x.id === g).forEach((x) => x.etapes.filter((e) => e.titre === titre && e.module === 'ops').forEach((e) => visiteFormPoser(e, type, cible))));
