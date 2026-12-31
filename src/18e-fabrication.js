/* ============ QUI A FAIT ŒNOTRACK (demande de l'exploitation, 31/12/2026) ============
   « Indique que l'application a été imaginée par moi mais que c'est une IA (Claude) qui a écrit le code. » Dit à trois endroits de l'application :
   page de présentation, « Code source & licence », Paramètres › Affichage & application ; et dans README.md. Jamais sur un document imprimé,
   un registre ni un rapport (papiers de l'exploitation, pas de l'application). */
const FABRICATION_TEXTES = [
  'Œnotrack a été imaginé par {a}, qui décide de ce que l’application doit faire.',
  'Son code a été écrit par une intelligence artificielle, Claude, de la société Anthropic, d’après ses demandes.',
  'Cette IA a servi à écrire le programme : elle ne reçoit pas vos données. L’assistant IA d’Œnotrack est autre chose ; il reste facultatif.',
];
const fabricationTextes = (auteur) => FABRICATION_TEXTES.map((t) => t.replace('{a}', auteur || 'l’auteur d’Œnotrack'));
