/* ============ GUIDE ET VISITE : SIGNALER UN PROBLÈME (0.220.0-alpha.1) ============ */
{
  GUIDES.push({ id: 'signaler-probleme', theme: 'donnees', modules: ['params'], titre: 'Signaler un problème', resume: 'Écrire à l’éditeur depuis Œnotrack, sans messagerie, et suivre la correction.', mots: 'signaler problème bug erreur panne anomalie idée suggestion amélioration contact éditeur aide feedback numéro suivi problèmes connus don soutenir',
    etapes: [
      { titre: 'Écrire le problème', texte: '« Signaler un problème » se trouve en bas de page, derrière « ⋯ », dans le menu du téléphone, dans « Comment faire ? » et sur les écrans d’erreur. Dites ce que vous faisiez, ce qui s’est passé et ce que vous attendiez.', module: 'params', sub: 'base', cible: '[data-retours]' },
      { titre: 'Vérifier ce qui part', texte: 'Les détails techniques joints sont affichés : décochez ceux que vous ne voulez pas envoyer. « Voir le message exact » montre le message entier. Une image peut montrer des données de votre cave : regardez-la avant.' },
      { titre: 'Envoyer, même plus tard', texte: 'Après l’envoi, vous recevez un numéro. Sans connexion, le message est gardé sur l’appareil ; Œnotrack vous le propose quand la connexion revient, rien ne part tout seul. Si l’envoi direct n’est pas possible, copiez le message ou ouvrez votre messagerie.' },
      { titre: 'Suivre la correction', texte: '« Problèmes connus » montre ce qui est signalé, en cours ou corrigé, et dans quelle version. L’onglet « Mes signalements » garde ceux de cet appareil, avec leur numéro.', module: 'params', sub: 'base', cible: '[data-retours] [data-problemes]' },
    ] });
  const visite = (id, e) => { const c = VISITE_CHAPITRES.find((x) => x.id === id); if (c) c.etapes.push(e); };
  visite('params', { cible: '[data-retours]', titre: 'Signaler un problème', texte: 'Un problème ou une idée : écrivez à l’éditeur d’ici, sans messagerie. Vous recevez un numéro et suivez la correction dans « Problèmes connus ».', sub: 'base' });
}
