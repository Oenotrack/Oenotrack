/* ============ LES DEUX ADRESSES D'ŒNOTRACK (0.221.0-beta.1) ============
   Le site officiel est https://oenotrack.fr (branche « validee »). https://oenotrack.pages.dev, l'adresse d'avant, reste en service : étiquettes QR
   collées, favoris, applications déjà installées ; elle suit la branche « main » et sert désormais de site de test, comme
   https://test.oenotrack.fr (docs/deux-sites). Un navigateur range les données par adresse : une base saisie sur l'une n'apparaît PAS sur
   l'autre. D'où trois règles :
   - rien ne change tant que l'interrupteur « adresse.active » de config.json est éteint (nom de domaine pas encore relié : aucune panne) ;
   - allumé, l'ancienne adresse propose d'emmener les données (30g-demenagement.js), les nouvelles étiquettes portent la nouvelle adresse, et
     un visiteur sans aucune donnée est conduit à la nouvelle, seulement après avoir vérifié qu'elle répond ;
   - les adresses sont écrites ici, jamais lues dans config.json : un réglage ne peut pas envoyer une base ailleurs. Comparaison exacte
     (protocole, nom, port) : une adresse d'essai « branche.oenotrack.pages.dev » n'est ni l'une ni l'autre.
   www.oenotrack.fr : redirigé chez l'hébergeur ; s'il ne l'était pas, il est traité comme une ancienne adresse. */
const ADR_NOUVELLE = 'https://oenotrack.fr';
const ADR_ANCIENNES = ['https://oenotrack.pages.dev', 'https://www.oenotrack.fr'];
// site de test (docs/deux-sites) : reçoit chaque nouveauté avant le site validé ; ni nouvelle ni ancienne adresse, il ne propose jamais d'emmener ses données
const ADR_TEST = 'https://test.oenotrack.fr';
const adrIci = () => { try { return window.location.origin || ''; } catch (e) { return ''; } };
const adrRole = (origine) => (origine === ADR_NOUVELLE ? 'nouvelle' : ADR_ANCIENNES.includes(origine) ? 'ancienne' : '');
// essais d'interface : window.__adrTest (seulement avec __oenotrackTests)
// l'ancienne adresse compte comme site de test dès l'interrupteur allumé
const adrEssai = (origine, active) => { const dit = (o) => o === ADR_TEST || (o === ADR_ANCIENNES[0] && (active === undefined ? adrActive() : active) === true); if (origine !== undefined) return dit(origine); try { if (window.__oenotrackTests && window.__adrTest === true) return true; } catch (e) { /* hors page */ } return dit(adrIci()); };
const ADR_ESSAI_TEXTES = [
  'Ce site reçoit chaque nouveauté avant le site officiel : il sert à essayer, pas à tenir vos registres.',
  'Les données saisies ici restent ici. Essayez avec le jeu d’exemple, ou avec une copie de votre sauvegarde.',
];
const ADR_ESSAI_DOSSIER = 'Ne reliez pas votre vrai dossier au site de test : ce qui est essayé ici arriverait dans vos vraies données. Créez un dossier à part, par exemple « Œnotrack test ».';
const adrNom = (origine) => String(origine || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '');
// interrupteur du site (config.json › adresse.active) : seulement la valeur true
const adrConfigActive = (config) => !!(config && config.adresse && config.adresse.active === true);
const adrActive = () => { try { return adrConfigActive(CLOUD_CONFIG_FICHIER); } catch (e) { return false; } };
// adresse à écrire et à conseiller : la nouvelle dès l'interrupteur allumé, ou quand on y est déjà
const adrSite = (origine, active) => ((active === undefined ? adrActive() : active) || (origine === undefined ? adrIci() : origine) === ADR_NOUVELLE ? ADR_NOUVELLE : OENOTRACK_SITE);
// adresse des nouvelles étiquettes QR : celle de l'ancien site devient la nouvelle (même page, même élément) ; toute autre reste telle quelle
function adrBaseQr(base, active) {
  const s = String(base || '').trim();
  // étiquette faite sur le site de test : collée dans la cave, elle doit ouvrir le site officiel
  try { const u = new URL(s); if (u.origin === ADR_TEST) return `${adrSite('', active)}${u.pathname}${u.search}${u.hash}`; } catch (e) { /* pas une adresse */ }
  if (!s || !(active === undefined ? adrActive() : active)) return s;
  try { const u = new URL(s); if (!ADR_ANCIENNES.includes(u.origin)) return s; return `${ADR_NOUVELLE}${u.pathname}${u.search}${u.hash}`; } catch (e) { return s; }
}
// la nouvelle adresse sert-elle bien Œnotrack, interrupteur allumé compris ? (même fichier des deux côtés ; panne, 521, autre site : non)
const ADR_SONDE_MS = 8000;
async function adrSonder(fetchFn) {
  const F = fetchFn || (typeof fetch === 'function' ? fetch : null); if (!F) return false;
  try {
    const o = { cache: 'no-store', credentials: 'omit', redirect: 'error', mode: 'cors' }; if (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) o.signal = AbortSignal.timeout(ADR_SONDE_MS);
    const r = await F(`${ADR_NOUVELLE}/config.json`, o); if (!r || !r.ok) return false; return adrConfigActive(await r.json());
  } catch (e) { return false; }
}
// réponse de la sonde retenue pour la page : « emmener » n'est proposé que si la nouvelle adresse sait recevoir (le site de test reçoit une
// version avant le site validé : entre les deux, la page de passage n'existe pas encore là-bas)
const ADR_ETAT = { prete: false, sonde: null };
function adrPreteSonder(fetchFn) {
  if (ADR_ETAT.prete) return Promise.resolve(true);
  if (!ADR_ETAT.sonde) ADR_ETAT.sonde = adrSonder(fetchFn).then((ok) => { ADR_ETAT.prete = ok; ADR_ETAT.sonde = null; return ok; });
  return ADR_ETAT.sonde;
}
// visiteur de l'ancienne adresse conduit à la nouvelle sans rien lui demander : seulement s'il n'a RIEN ici, ni base ni retour de connexion en
// cours, et pas dans l'application installée (son icône mène ici)
const adrConduire = (o) => !!(o && o.role === 'ancienne' && o.active && o.neuf && o.accueil && !o.installee && !/[?&](code|error|state|emmener)=/.test(String(o.recherche || '')));
