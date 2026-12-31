/* ============ RECONNAÎTRE LE VRAI ŒNOTRACK (0.205.0-alpha.1, audit L3b-06) ============
   Un faux site copie tout ce que cette page affiche : la seule chose qu'il ne copie pas est l'adresse lue en haut du navigateur. L'application
   rappelle donc, là où un mot de passe se saisit et là où l'on s'installe, quelle adresse lire et quelles demandes ne viennent jamais d'Œnotrack
   (e-mail, SMS, appel, y compris imités par une IA). Rien n'est bloqué : une exploitation peut servir Œnotrack à sa propre adresse.
   Interface : 48d-vrai-site.jsx (VsRappel). Rien dans la base ni sur l'appareil. */
// 0.221.0-beta.1 : l'adresse officielle est oenotrack.fr (18c) ; tant que l'interrupteur est éteint, l'ancienne l'est encore aussi
const vsAdressesOfficielles = () => (adrActive() ? [ADR_NOUVELLE] : [ADR_NOUVELLE, OENOTRACK_SITE]).map(adrNom);
const vsAdresseOfficielle = (hote) => { const h = String(hote || '').toLowerCase(); return vsAdressesOfficielles().includes(h) ? h : adrNom(adrSite()); };
// o = { protocole, hote, installee } → { type: 'officiel' | 'installee' | 'poste' (fichier ou essai sur l'ordinateur) | 'autre', hote, officielle }
function vsLieu(o) {
  const x = o || {}; const hote = String(x.hote || '').toLowerCase(); const officielle = vsAdresseOfficielle(hote); const poste = !/^https?:$/.test(String(x.protocole || '')) || !hote || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(hote);
  // une adresse d'essai (« branche.oenotrack.pages.dev ») n'est pas l'adresse officielle : seule l'adresse exacte compte
  const officiel = hote === officielle && x.protocole === 'https:';
  if (adrEssai(`${x.protocole}//${hote}`)) return { type: 'essai', hote, officielle };
  return { type: poste ? 'poste' : !officiel ? 'autre' : x.installee ? 'installee' : 'officiel', hote, officielle };
}
// phrase affichée sous une demande de mot de passe ('' : rien à dire)
function vsPhrase(l) {
  if (!l || l.type === 'poste') return ''; if (l.type === 'installee') return 'Application installée : ouvrez-la toujours par son icône.';
  if (l.type === 'essai') return `Site de test d’Œnotrack (${l.hote}). Le site officiel : ${l.officielle}.`;
  if (l.type === 'officiel') return `Avant un mot de passe, lisez l’adresse en haut du navigateur : ${l.officielle}, rien d’autre.`;
  return `Cette page est à l’adresse ${l.hote}, pas à l’adresse officielle ${l.officielle}. Continuez seulement si votre exploitation l’a installée là.`;
}
const VS_EQUIPE = 'Personne ne vous demandera ce mot de passe par e-mail, par SMS ni par téléphone, pas même l’éditeur d’Œnotrack.';
const VS_CONSEILS = [
  'Ouvrez Œnotrack par votre icône ou votre favori, jamais par un lien reçu.',
  'L’éditeur ne téléphone pas et n’écrit pas pour demander un mot de passe, un code de secours ou la main sur votre ordinateur.',
  'Un message sans faute ou une voix connue ne prouvent rien : une IA sait les imiter. Raccrochez et rappelez la personne à son numéro habituel.',
  'Le mot de passe de l’équipe ne se saisit qu’une fois par appareil : une demande inattendue doit vous alerter.',
  'Mot de passe saisi au mauvais endroit ? Changez-le tout de suite depuis votre appareil habituel et prévenez l’équipe.',
];
