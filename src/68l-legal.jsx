/* ============ INFORMATIONS LÉGALES (0.21.0-alpha.1, réglage retiré en 0.22.0-alpha.1) : Mentions légales, Confidentialité, CGU, Code source & licence, Réglementation ============
   Moteur : 18-mentions.js. Les coordonnées du site (éditeur, hébergeur, contact) viennent de config.json (rubrique « mentions », déposé
   à côté d'index.html) : elles seront ajoutées à la mise en ligne du site officiel ; une copie mise en ligne par quelqu'un d'autre y met les siennes.
   Pages ouvertes depuis le pied de page, l'écran de connexion ou une adresse directe : …/#mentions-legales, #confidentialite, #cgu, #licence, #reglementation. */
const MENTIONS_KEY = 'oenotrack-mentions';
try { window.localStorage.removeItem(MENTIONS_KEY); } catch (e) { /* ancien réglage de l'appareil (0.21.0-alpha.1), retiré */ }
const mentionsDuFichier = () => ((CLOUD_CONFIG_FICHIER && typeof CLOUD_CONFIG_FICHIER === 'object' && CLOUD_CONFIG_FICHIER.mentions) || null);
const mentionsActives = () => mentionsFusion(mentionsDuFichier());
// relit les mentions quand config.json arrive
function useMentions() {
  const [, setN] = useState(0);
  useEffect(() => { const f = () => setN((x) => x + 1); window.addEventListener('oenotrack-config', f); return () => window.removeEventListener('oenotrack-config', f); }, []);
  return mentionsActives();
}
const legalCadre = () => { try { return window.self !== window.top; } catch (e) { return true; } };
// code source de cette version, déposé avec le site (paquet « Œnotrack en ligne » : code-source.zip)
function useCodeSourceLocal() {
  const [ok, setOk] = useState(false);
  useEffect(() => { if (legalCadre() || !/^https?:$/.test(window.location.protocol)) return undefined; let vivant = true; fetch('code-source.zip', { method: 'HEAD', cache: 'no-store' }).then((r) => { if (vivant) setOk(!!r.ok && !/text\/html/.test(r.headers.get('content-type') || '')); }).catch(() => { /* absent */ }); return () => { vivant = false; }; }, []);
  return ok;
}
// 0.58.0-alpha.2 (audit A5) : adresse saisie dans les mentions → lien http(s) seulement (jamais « javascript: »), sinon texte simple
const Ext = ({ href, children }) => { if (!href) return null; const u = lienNorm(href); return u ? <a className="linkish break-words" href={u} target="_blank" rel="noopener noreferrer">{children || href}</a> : <span className="break-words">{children || href}</span>; };
const Mail = ({ m }) => (m.editeur.email ? <a className="linkish" href={`mailto:${m.editeur.email}`}>{m.editeur.email}</a> : <span className="legal-vide">adresse de contact à compléter</span>);
const AComp = ({ children }) => <span className="legal-vide">{children || 'à compléter'}</span>;
const nomSite = (m) => (m.site ? lienCourt(m.site).replace(/\/…$/, '') : 'ce site');

/* ---------- les textes ---------- */
function MentionsDoc({ m }) {
  const e = m.editeur; const h = m.hebergeur; const manque = mentionsManquantes(m); const part = e.statut === 'particulier';
  return (
    <div className="legal-doc" data-legal="mentions">
      <h2>Mentions légales</h2>
      {manque.length ? <div className="legal-note">Mentions en cours de mise en place : {manque.join(', ')}.</div> : null}
      <p>{m.site ? <><Ext href={m.site}>{nomSite(m)}</Ext> permet</> : 'Ce site permet'} d’utiliser Œnotrack, logiciel gratuit de traçabilité de cuverie et de chai.</p>
      <h3>Éditeur du site</h3>
      {part ? <p>Site édité à titre non professionnel{e.nom ? <> par <b>{e.nom}</b></> : null}.{!e.nom || !e.adresse ? ' Conformément à l’article 1-1 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique, ses coordonnées ont été communiquées à l’hébergeur.' : ''}{e.adresse ? <> Adresse : {e.adresse}.</> : null}</p>
        : <p><b>{e.nom || <AComp>nom ou raison sociale</AComp>}</b>{e.statut === 'association' ? ' (association)' : ''}<br />{e.adresse || <AComp>adresse</AComp>}{e.tel ? <><br />Téléphone : {e.tel}</> : e.statut === 'pro' ? <><br />Téléphone : <AComp /></> : null}{e.immatriculation ? <><br />{e.immatriculation}</> : null}</p>}
      <p>Contact : <Mail m={m} /></p>
      <p>Directeur de la publication : {e.directeur || e.nom || (part ? 'l’éditeur du site' : <AComp />)}</p>
      <h3>Hébergeur</h3>
      {h.nom ? <p><b>{h.nom}</b>{h.details ? <><br />{h.details}</> : null}<br />{h.adresse || <AComp>adresse</AComp>}{h.tel ? <><br />Téléphone : {h.tel}</> : null}{h.web ? <><br /><Ext href={h.web}>{lienCourt(h.web).replace(/\/…$/, '')}</Ext></> : null}</p> : <p><AComp>hébergeur du site à compléter</AComp></p>}
      {legalCadre() ? <p className="legal-petit">Cette copie d’Œnotrack est affichée dans claude.ai (Anthropic) : les mentions ci-dessus concernent le site en ligne.</p> : null}
      <h3>Propriété intellectuelle</h3>
      <p>Œnotrack, son code, son nom et son logo sont protégés par le droit d’auteur : tous droits réservés. Son utilisation est gratuite, dans les conditions de sa licence d’utilisation (voir « Code source &amp; licence »). Les composants d’autres auteurs restent sous leur propre licence.</p>
      <h3>Données personnelles</h3>
      <p>Œnotrack enregistre vos données dans votre navigateur, pas chez l’éditeur : voir la page « Confidentialité ».</p>
      <h3>Signaler un problème</h3>
      <p>Erreur ou idée : « Signaler un problème », en bas de page, sans messagerie à ouvrir. Contenu illicite, faille de sécurité, toute autre demande : écrivez à <Mail m={m} />.</p>
      <p className="legal-petit" data-legal-maj="mentions">Mise à jour : {fmtDate(legalMaj(m, 'mentions'))}.</p>
    </div>
  );
}
function ConfidentialiteDoc({ m }) {
  const h = m.hebergeur;
  return (
    <div className="legal-doc" data-legal="confidentialite">
      <h2>Politique de confidentialité</h2>
      <div className="legal-bref"><b>En bref</b><ul>
        <li>Œnotrack fonctionne dans votre navigateur : tout ce que vous saisissez (contenants, lots, opérations, partenaires, opérateurs, analyses, documents…) est enregistré <b>sur votre appareil</b>, pas sur un serveur de l’éditeur.</li>
        <li>L’éditeur ne reçoit, ne voit ni ne conserve aucune de ces données. Il n’y a pas de compte à créer chez lui.</li>
        <li>Pas de publicité, pas de cookie, aucun programme de suivi dans l’application. L’hébergeur compte seulement les visites du site (partie 2).</li>
        <li>Vos données ne quittent votre appareil que si vous le décidez : sauvegarde, synchronisation avec votre Drive, assistant IA, partage avec un auditeur, dictée vocale, signalement d’un problème.</li>
        <li>La carte du cadastre télécharge des données publiques à la demande : seuls le numéro du département, le code de la commune et son emprise sont envoyés.</li>
      </ul></div>
      <h3>1. Qui est responsable ?</h3>
      <p>Pour la mise à disposition du site : son éditeur{m.editeur.nom ? <> ({m.editeur.nom})</> : null}, joignable à <Mail m={m} />. Pour les données que vous saisissez dans Œnotrack : vous-même (votre exploitation), qui les enregistrez sur vos appareils et décidez de leur usage.</p>
      <h3>2. Données techniques de connexion</h3>
      <p>Pour vous envoyer le site, l’hébergeur{h.nom ? <> ({h.nom})</> : null} reçoit des données techniques : adresse IP, date et heure, fichier demandé, type de navigateur. Il les conserve pour la sécurité et le bon fonctionnement du service et pour ses obligations légales, selon sa propre politique. Base légale : intérêt légitime (faire fonctionner et sécuriser le site).{mentionsHorsUE(m) ? ' Cet hébergeur est situé hors de l’Union européenne.' : ''}</p>
      <p data-legal-audience=""><b>Nombre de visites.</b> À partir de ces mêmes données, l’hébergeur établit des totaux : pages demandées, pays et nombre de visiteurs par jour. L’éditeur consulte seulement ces totaux, pour savoir si le site est utilisé et s’il tient la charge. Ils ne lui disent ni qui vous êtes, ni ce que vous saisissez. Aucun programme de mesure n’est ajouté à l’application, aucun cookie n’est posé, rien n’est lu sur votre appareil pour ce compte. Base légale : intérêt légitime (connaître l’usage du site). Une fois la page chargée, Œnotrack ne signale pas à l’éditeur ce que vous y faites.</p>
      <h3>3. Services sollicités au chargement</h3>
      <p>Œnotrack en ligne (ce site) embarque ses bibliothèques et ses polices : aucun service tiers n’est sollicité au chargement de la page. Le fichier Œnotrack ouvert seul, hors du site, les télécharge depuis des services spécialisés (chaque bibliothèque est vérifiée par son empreinte avant d’être exécutée), qui reçoivent alors votre adresse IP et des informations sur votre navigateur ; ils peuvent être situés hors de l’Union européenne :</p>
      <ul>{SERVICES_CHARGEMENT.map((s) => <li key={s.nom}><b>{s.nom}</b> ({s.societe}) : {s.quoi}, {s.quand}.</li>)}</ul>
      <p>Base légale : intérêt légitime (faire fonctionner l’application). L’application installée les garde ensuite en mémoire sur l’appareil.</p>
      <h3>4. Vos données dans Œnotrack</h3>
      <p>Elles sont enregistrées dans le stockage de votre navigateur (localStorage et IndexedDB : votre base, vos documents joints et vos points de restauration), sur l’appareil utilisé. Elles y sont chiffrées (AES-256) par le coffre de l’appareil, dont la clé ne peut être lue par aucun script ; avec un mot de passe à l’ouverture (Paramètres › Sauvegarde &amp; Drive), elles restent illisibles sans lui. Protégez quand même l’accès à l’appareil et à votre session. Si vous activez les identifiants (Paramètres › Utilisateurs &amp; droits), les mots de passe ne sont jamais conservés, seule leur empreinte l’est (PBKDF2). Durée : jusqu’à ce que vous les effaciez. Les sauvegardes sont des fichiers que vous gardez sous votre responsabilité.</p>
      <p data-legal-effacer=""><b>Tout effacer d’un appareil.</b> « Réinitialiser à vide » (Paramètres › Sauvegarde &amp; Drive) efface les données, les documents et les réglages, mais garde les comptes de l’équipe et leurs droits, et un point de restauration de l’ancienne base, pour pouvoir revenir en arrière. Vous pouvez demander de supprimer aussi ce point au même moment, ou le retirer ensuite (Paramètres › Sécurité des importations). Le dossier relié de votre Drive n’est pas touché : supprimez-le dans votre Drive. Supprimer les données du site dans les réglages du navigateur efface tout de cet appareil.</p>{/* 0.210.0-alpha.1 (audit L7-10) */}
      <h3>5. Si vous enregistrez des personnes</h3>
      <p>Opérateurs, partenaires (apporteurs), utilisateurs : vous êtes responsable de ces données personnelles. Informez les personnes concernées, n’enregistrez que le nécessaire, supprimez ce qui ne sert plus et protégez vos appareils. Œnotrack permet de consulter, corriger, exporter et supprimer ces informations.</p>
      <p data-legal-formation="">Formations du personnel (Hygiène) : nom, formation, dates et attestation restent dans vos données, comme le reste. Elles sont cachées à qui peut seulement lire l’Hygiène, leurs attestations ne sont jamais proposées à un auditeur, et le dossier d’un contrôle ne donne que le nombre de personnes formées, sauf si vous demandez les noms. Notez les formations utiles au travail, jamais un renseignement de santé.</p>
      <h3>6. Synchronisation dans votre Drive (facultatif)</h3>
      <p>Si vous reliez Œnotrack à votre Google Drive, Microsoft OneDrive ou Dropbox, les données sont envoyées directement de votre navigateur vers <b>votre propre compte</b> chez ce service, selon ses conditions ; ces services peuvent traiter les données hors de l’Union européenne. Les autorisations de connexion sont gardées chiffrées sur votre appareil.</p>
      <p data-legal-relais=""><b>Connexion Google permanente.</b> Google ne donne une autorisation durable qu’à travers un serveur. Sur ce site, un relais remplit ce rôle ; il est exécuté par l’hébergeur{h.nom ? <> ({h.nom})</> : null}. Quand vous reliez Google Drive, puis à chaque renouvellement (environ toutes les heures d’utilisation), il reçoit le code de connexion ou l’autorisation de renouvellement, les transmet à Google et rend la réponse à votre navigateur. Il n’enregistre rien et ne voit ni vos fichiers ni vos données ; il compte seulement, en mémoire et pour quelques minutes, les demandes venues d’une même adresse IP, afin de limiter les abus. À l’ouverture, la page demande au relais s’il est prêt, sans rien envoyer de vous. L’autorisation de renouvellement reste chiffrée sur votre appareil. Microsoft et Dropbox n’utilisent pas ce relais.</p>{/* 0.210.0-alpha.1 (audit L7-01) */}
      <p data-legal-script-google="">La fenêtre de connexion de Google, quand elle est nécessaire, est affichée par un programme chargé depuis accounts.google.com : Google reçoit alors votre adresse IP et des informations sur votre navigateur.</p>
      <p data-legal-drive=""><b>Ce qu’Œnotrack fait de l’accès à votre compte</b> Google, Microsoft ou Dropbox, donné dans la fenêtre de connexion du service :</p>
      <ul>
        <li>il lit le nom et l’adresse e-mail du compte, pour indiquer à quel compte il est relié ;</li>
        <li>il affiche des dossiers pour que vous choisissiez le sien : avec l’accès réduit, proposé par défaut, seulement ceux qu’il a créés avec ce compte (Dropbox et OneDrive avec un compte personnel : son propre dossier d’application ; OneDrive avec un compte professionnel ou scolaire, ou si vous le demandez : vos dossiers) ; avec l’accès étendu, que vous demandez exprès, tous vos dossiers et ceux partagés avec vous ;</li>
        <li>dans ce dossier seulement, il lit et écrit ses propres fichiers : les données, leurs copies quotidiennes (dossier « historique ») et les documents joints.</li>
      </ul>
      <p>Il n’ouvre pas vos autres fichiers. Vos données circulent seulement entre votre navigateur et votre compte : elles ne sont transmises ni à l’éditeur ni à des tiers (sauf un document que vous demandez vous-même à votre assistant IA de lire, voir 7), ne servent pas à la publicité, ni à entraîner un modèle d’intelligence artificielle, et ne sont lues par personne d’autre que vous et les personnes avec qui vous partagez le dossier. Vous pouvez retirer cet accès à tout moment : Paramètres › 💾 Sauvegarde &amp; Drive › « Se déconnecter », et dans les réglages de sécurité de votre compte (applications connectées).</p>
      <p>L’utilisation par Œnotrack des informations reçues des API Google respecte la <Ext href="https://developers.google.com/terms/api-services-user-data-policy">Politique relative aux données utilisateur des services d’API Google</Ext>, y compris les exigences d’utilisation limitée.</p>
      <h3>7. Assistant IA (facultatif)</h3>
      <p>Si vous configurez l’assistant (Paramètres › 🤖 Assistant IA) avec <b>votre propre compte et votre clé</b> chez Anthropic (Claude), OpenAI (ChatGPT), Google (Gemini), Mistral AI, OpenRouter ou un autre service (y compris un modèle installé sur votre ordinateur ou votre réseau), ou avec la clé commune de votre équipe, Œnotrack lui envoie des données directement depuis votre navigateur, seulement quand vous le demandez (ou pour la veille automatique, si vous l’activez), et seulement pour les usages activés sur votre appareil. Chaque usage indique ce qu’il envoie, selon trois niveaux :</p>
      <ul>
        <li><b>Niveau 0 — rien de l’exploitation</b> : par exemple une question sur l’utilisation d’Œnotrack, la liste des textes réglementaires à vérifier.</li>
        <li><b>Niveau 1 — un document, une photo ou des noms de vos listes</b> : le texte ou l’image d’un document fournisseur, d’un bulletin d’analyses, d’un certificat de jaugeage, d’une étiquette de produit, avec au besoin la liste des noms de vos produits ; pour la veille des fiches d’un produit, son nom, son fournisseur, sa référence et la date des fiches que vous avez ; pour proposer un plan de nettoyage, les types de contenants et d’équipements, les locaux, les noms des produits d’hygiène et les règles de fréquence ; pour la configuration guidée, la description de l’exploitation que vous saisissez.</li>
        <li><b>Niveau 2 — données de l’exploitation</b> : par exemple une phrase dictée avec les noms de vos contenants et produits, la photo d’une fiche remplie au chai, un ticket de pesée, les résultats d’un bulletin, la chaîne de traçabilité d’un lot, les réponses d’un audit. Ces usages sont désactivés par défaut ; avant le premier envoi de chacun, Œnotrack vous montre ce qui part et vous demande votre accord, que vous pouvez retirer à tout moment. Votre administrateur peut les réserver à un modèle installé sur votre ordinateur ou votre réseau : rien ne sort alors de l’exploitation.</li>
      </ul>
      <p data-legal-aide="">« Comment faire ? » (niveau 0) : votre question, les trois derniers échanges et des extraits de l’application cherchés pour elle sur votre appareil (guides, écrans, règles et messages, notes de version, textes de référence), l’écran ouvert, les modules affichés ou cachés et vos droits ; rien de votre exploitation. Si vous le demandez et l’avez activé (niveau 2), les lots, cuves et stocks dont parle votre question sont joints : ils vous sont montrés avant chaque envoi, sans nom de personne, de client ni de fournisseur. Sans service d’IA, la recherche se fait sur votre appareil et rien n’est envoyé.</p>{/* 0.209.0-alpha.1 */}
      <p data-legal-codif="">Codification des lots depuis vos documents (niveau 2) : la description et le texte des documents joints vous sont montrés avant chaque envoi, et les documents ne sont pas gardés.</p>{/* 0.60.0-alpha.1 */}
      <p data-legal-registres="">Question sur les registres (niveau 2) : votre question et les titres des registres et de leurs colonnes, montrés avant le premier envoi ; jamais une ligne ni une valeur. Le filtre rendu est appliqué sur cet appareil.</p>{/* 0.183.0-alpha.1 */}
      <p data-legal-parcours="">Configuration guidée par questions-réponses (niveau 2) : vos réponses au parcours et les réglages actuels de l’application (vignobles, appellations, types de vins, revendications, fractions, opérations, stades codifiés) vous sont montrés avant le premier envoi ; jamais les partenaires, les personnes, les comptes ni les identifiants douaniers.</p>{/* 0.62.0-alpha.1 */}
      <p data-legal-nettoyage="">Plan de nettoyage depuis vos documents (niveau 2) : le texte ou les images des documents joints (protocoles de nettoyage, fiches techniques, FDS, plans d’équipements), la consigne et l’inventaire de la cave (noms des sites, types de contenants et d’équipements, locaux à nettoyer, noms des produits d’hygiène, règles de fréquence, lignes du plan) vous sont montrés avant chaque envoi ; les documents ne sont pas gardés.</p>{/* 0.67.0-alpha.1 */}
      <p data-legal-docs-fournisseurs="">Certificats et attestations des fournisseurs (niveau 1) : le texte du document déposé, ou l’image des pages d’un document scanné, et les noms de vos fournisseurs de la liste concernée ; rien d’autre de l’exploitation. Les informations lues vous sont montrées avant d’être enregistrées.</p>{/* 0.147.0-alpha.1 */}
      <p data-legal-docs-partenaires="">Certificat déposé pour un partenaire (même usage) : le texte ou l’image du document seulement ; les noms de vos partenaires ne sont pas envoyés.</p>{/* 0.226 */}
      <p data-legal-maintenance="">Plan de maintenance depuis vos documents (niveau 2) : le texte ou les images des documents joints (plans et carnets d’entretien, notices, contrats, rapports), la consigne, les noms, catégories, marques et modèles de votre matériel, les noms des produits de maintenance et les lignes du plan vous sont montrés avant chaque envoi. Sans document (niveau 1) : les noms et catégories du matériel, les noms des produits et les lignes du plan. Liste de produits (niveau 1) : seulement la liste déposée. Les documents ne sont pas gardés, sauf si vous choisissez de les joindre à la fiche du matériel : ils restent alors dans votre base.</p>{/* 0.161.0-alpha.1 */}
      <p data-legal-docs-fournisseurs-maj="">Nouvelles versions des documents des fournisseurs (niveau 1, recherche sur Internet par le service) : le nom du fournisseur et de ses marques revendues, et pour chaque document à renouveler son type, l’organisme, le numéro et les dates ; rien d’autre de l’exploitation. Les résultats vous sont montrés avec leur source ; rien n’est enregistré sans vous.</p>{/* 0.150.0-alpha.1 */}
      <p data-legal-recherche-ligne="">Certificats NSF et notices du matériel (niveau 1, recherche sur Internet par le service) : pour un produit, son nom, son fabricant, sa référence, son n° et sa catégorie NSF ; pour un matériel, son type, sa marque, son modèle et son année de mise en service, jamais le nom que vous lui donnez. Des liens vous sont montrés ; rien n’est téléchargé ni enregistré sans vous.</p>{/* 0.197.0-alpha.1 */}
      <p data-legal-hygiene-lectures="">Bulletin d’analyse d’eau (niveau 1) et attestation de formation (niveau 2, désactivée tant que vous ne l’activez pas) : à votre demande seulement, le texte du document déposé ou l’image de ses pages ; l’attestation porte le nom de la personne formée. La liste de vos opérateurs n’est jamais envoyée. Sans IA, ces documents sont lus sur votre appareil.</p>{/* 0.222.0 */}
      <p data-legal-fiches-produits="">Fiches techniques et FDS des produits (niveau 1) : le texte de la FT et de la FDS déposées, ou l’image des pages d’un document scanné, et le nom du produit ; rien d’autre de l’exploitation. Les informations proposées vous sont montrées avant d’être enregistrées.</p>{/* 0.84.0-alpha.1 */}
      <p data-legal-degustation="">Dégustation et projets d’assemblage (niveau 2) : pour résumer les avis d’un jury, les notes, les critères et les commentaires de chaque essai ; pour une variante du plan des mouvements, les volumes à prélever et le contenu des cuves. Essais, dégustateurs, lots, cuves et sites sont remplacés par des codes ; un commentaire est envoyé tel qu’il est écrit, sans les noms des dégustateurs. Rien n’est enregistré sans un geste de votre part.</p>
      <p data-legal-plan-lieux="">Plan d’un bâtiment redessiné (niveau 1) : seuls l’image du plan que vous avez importé et les noms de vos zones de nettoyage sont envoyés, quand vous le demandez. Fond du plan de cuverie (niveau 1) : seule l’image est envoyée, sans aucune donnée de vos cuves. Le dessin, les pièces, les zones et les cuves proposés sont à cocher et à corriger avant d’être ajoutés. « Nettoyer l’image » se fait sur votre appareil : rien n’est envoyé.</p>
      <p data-legal-plan-impression="">Modèle d’impression du plan de nettoyage (niveau 1) : seul le document de référence que vous désignez (plan déjà mis en forme) est envoyé, jamais le plan de la cave ; il est lu sur l’appareil et n’est pas gardé par le service. La présentation proposée vous est montrée avant d’être appliquée.</p>
      <p data-legal-ia-assistants="">Vous pouvez enregistrer plusieurs assistants sur votre appareil. Un envoi part vers un seul service : celui de l’assistant affiché à côté du bouton (sans liste affichée : votre assistant par défaut, ou l’assistant commun de votre équipe). Un accord donné pour un usage de niveau 2 ne vaut que pour le service montré dans l’aperçu : il est redemandé si vous en changez.</p>
      <p>L’assistant ne fait que proposer : rien n’est enregistré sans votre relecture, et ce qui l’est garde la mention « proposé par l’IA ». Chaque envoi est noté dans un journal gardé sur votre appareil (date, usage, service, taille ; jamais le contenu). Le service les traite selon ses conditions, éventuellement hors de l’Union européenne (États-Unis notamment). La clé reste sur votre appareil, ou chiffrée avec la clé de votre équipe ; l’éditeur n’y a pas accès et ne reçoit rien.</p>
      <p data-legal-dictee=""><b>Dictée vocale.</b> Le bouton 🎤 utilise la reconnaissance vocale de votre navigateur. Selon le navigateur, votre voix est envoyée à son éditeur (Google pour Chrome, Microsoft pour Edge, Apple pour Safari) pour être transcrite, selon ses conditions. Œnotrack ne reçoit que le texte et ne garde aucun son.</p>{/* 0.210.0-alpha.1 (audit L7-08) */}
      <h3>7 bis. Carte du cadastre (facultatif)</h3>{/* 0.55.0-alpha.1 */}
      <p data-legal-carte="">Quand vous cherchez une commune par son nom, Œnotrack envoie le numéro du département à Etalab ; quand vous téléchargez ses données, il envoie le code de la commune à Etalab (cadastre, fichiers hébergés chez OVH) et l’emprise de la commune à l’IGN (aires des AOC viticoles). Ces données publiques restent sur votre appareil. Le fond de carte IGN, s’il est choisi sur la carte (par une personne qui peut modifier les paramètres, après confirmation), envoie à l’IGN la zone affichée. Aucune autre donnée n’est transmise.</p>
      <p data-legal-etiquettes="">Étiquettes QR : la fiche d’une cuve, d’un lot ou d’un produit est écrite dans le QR code lui-même. Toute personne qui scanne l’étiquette peut la lire ; choisissez donc ce qu’elle contient avant d’imprimer. La page qui l’affiche ne reçoit rien : le contenu reste sur l’appareil de la personne qui scanne, et seule la page vide est demandée au site.</p>{/* 0.209.0-alpha.1 */}
      <h3>7 ter. Partage avec un auditeur (facultatif)</h3>{/* 0.84.0-alpha.1 */}
      <p data-legal-audit="">Dans le mode audit, seules les pièces que vous choisissez de communiquer quittent votre appareil : chacune est chiffrée sur votre appareil, puis déposée dans un dossier de votre propre Google Drive ou OneDrive partagé en lecture avec l’adresse e-mail de l’auditeur, ou enregistrée en fichier que vous transmettez vous-même. Le code d’accès n’est jamais gardé ni envoyé par Œnotrack : vous le donnez à l’auditeur à part. Le nom du fichier et du dossier ne contient ni le titre du document ni le nom de l’exploitation. Une copie déjà téléchargée par l’auditeur reste chez lui.</p>
      <h3>7 quater. Certification bio de vos opérateurs (facultatif)</h3>{/* 0.215.0-alpha.1 */}
      <p data-legal-certif-bio="">Rien ne part sans votre geste. « Vérifier la certification bio » envoie à l’Agence Bio (annuaire public des opérateurs bio de France) une seule information à la fois : le n° bio, sinon le SIRET, sinon le nom de l’opérateur. Sa réponse contient aussi des noms de personnes, des téléphones, des courriels et des adresses : Œnotrack ne les montre pas et ne les garde pas ; il retient seulement le nom et le SIRET de l’opérateur, son n° bio, l’organisme certificateur, l’état de la certification, ses dates et le lien publié. « Lire le certificat officiel » envoie le n° du certificat à la base TRACES de la Commission européenne, par un relais de ce site qui ne garde rien ; il compte seulement, en mémoire et pour quelques minutes, les demandes de chaque adresse Internet. « Ouvrir dans TRACES » ouvre leur site dans un nouvel onglet.</p>
      <p data-legal-poste="">Les identifiants et le verrouillage organisent le travail de l’équipe (qui fait quoi, droits par module) : ils ne protègent pas les données contre une personne laissée seule devant un poste ouvert, qui peut lire toute la base avec les outils du navigateur. Ne laissez jamais un visiteur seul devant le poste ; sur un poste partagé, ajoutez le mot de passe de l’appareil (Paramètres › Sauvegarde &amp; Drive).</p>{/* 0.92.0-alpha.1 (audit S-M2) */}
      <h3>7 quinquies. Signaler un problème (facultatif)</h3>{/* 0.220.0-alpha.1 */}
      <p data-legal-signalement="">Rien ne part sans votre geste. « Signaler un problème » envoie à l’éditeur ce que vous écrivez, la gravité choisie, votre adresse e-mail si vous la donnez, l’image si vous en choisissez une, et les détails techniques que vous laissez cochés : version, écran ouvert, langue, navigateur et système, dernière erreur technique. Tout est montré avant l’envoi. Œnotrack n’y joint aucune donnée de votre cave, aucun nom, aucun compte ; une image ou votre texte peuvent en montrer : relisez-les. Le message passe par un relais de ce site, exécuté par l’hébergeur{h.nom ? <> ({h.nom})</> : null}, qui ne le garde pas, puis arrive dans la boîte aux lettres de l’éditeur, chez OVHcloud (France). Le relais compte les envois de chaque adresse Internet pour limiter les abus : il garde une empreinte de cette adresse, jamais l’adresse, pendant deux jours au plus. Un site sans ce relais propose de copier le message ou d’ouvrir votre messagerie.</p>
      <p data-legal-signalement-duree="">Ces messages servent à comprendre et corriger les problèmes, et à vous répondre. Seul l’éditeur les lit. Ils sont effacés une fois le problème réglé, au plus tard un an après leur réception. Base légale : intérêt légitime (corriger le logiciel) ; pour l’adresse e-mail, votre demande de réponse. La liste « Problèmes connus » ne contient aucune donnée d’un utilisateur : un titre, un état, une version, et les numéros des signalements reçus. Le texte et le numéro de vos signalements restent aussi sur votre appareil ; vous pouvez effacer cette liste.</p>
      <p data-legal-soutien="">Dons : si un lien « Soutenir le projet » est affiché, il ouvre le site d’un service de dons extérieur, qui traite seul votre paiement selon ses propres règles. Œnotrack ne lui envoie rien. Un don ne donne aucun droit ni aucune fonction de plus.</p>
      <h3>7 sexies. Changement d’adresse du site</h3>{/* 0.221.0-beta.1 */}
      <p data-legal-adresse="">Le site officiel est oenotrack.fr. L’adresse d’avant, oenotrack.pages.dev, sert désormais aux essais des nouvelles versions. Un navigateur range les données de chacune à part. « Emmener mes données » les copie de l’une à l’autre dans votre navigateur, après votre accord sur les deux pages : rien ne passe par un serveur, et l’éditeur ne reçoit rien. Les connexions à vos services, les clés et les mots de passe de l’appareil ne sont pas copiés. L’ancienne copie reste sur votre appareil, chiffrée comme avant, jusqu’à ce que vous l’effaciez. Avant de vous y conduire, l’ancienne adresse vérifie que la nouvelle répond.</p>
      <h3>8. Cookies et stockage local</h3>
      <p>Œnotrack n’utilise <b>aucun cookie</b>. Il garde dans votre navigateur seulement ce qui est nécessaire au service que vous utilisez : votre base et vos documents ; vos préférences (thème, affichage, choix d’impression) ; votre session et votre identifiant de connexion ; les liaisons avec votre Drive ; le réglage de l’assistant IA et le journal de ses envois (date, usage, service, taille ; jamais le contenu) ; l’enregistreur de stabilité (mémoire utilisée, écran ouvert, messages d’erreur ; jamais une donnée de l’exploitation) ; vos signalements et la liste des problèmes connus ; le cadastre des communes que vous avez téléchargées ; la copie de l’application pour un usage hors connexion. Ces éléments, strictement nécessaires, ne demandent pas de consentement. Vous pouvez les effacer depuis les réglages du navigateur : vos données Œnotrack seront alors supprimées de cet appareil.</p>
      <h3>9. Vos droits</h3>
      <p>Vous disposez des droits d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité (articles 15 à 21 du règlement général sur la protection des données). L’éditeur ne détenant pas vos données Œnotrack, vous les exercez directement dans l’application (consultation, correction, export, suppression). Pour un signalement envoyé (donnez son numéro), les données de connexion ou toute question : <Mail m={m} />. Vous pouvez aussi adresser une réclamation à la CNIL (<Ext href="https://www.cnil.fr">www.cnil.fr</Ext>).</p>
      <h3>10. Sécurité</h3>
      <p>Verrouillez vos appareils, activez les identifiants si plusieurs personnes utilisent Œnotrack, et faites des sauvegardes régulières (Paramètres › 💾 Sauvegarde &amp; Drive).</p>
      <p className="legal-petit" data-legal-maj="confidentialite">Mise à jour : {fmtDate(legalMaj(m, 'confidentialite'))}. Cette politique peut évoluer avec Œnotrack ; la date ci-dessus indique la version en vigueur.</p>
    </div>
  );
}
function CguDoc({ m }) {
  return (
    <div className="legal-doc" data-legal="cgu">
      <h2>Conditions générales d’utilisation</h2>
      <h3>1. Objet</h3>
      <p>Ces conditions encadrent l’utilisation d’Œnotrack sur {m.site ? <Ext href={m.site}>{nomSite(m)}</Ext> : 'ce site'} et de l’application installée depuis ce site. Utiliser Œnotrack vaut acceptation de ces conditions.</p>
      <h3>2. Le service</h3>
      <p>Œnotrack est un logiciel qui aide à enregistrer et tracer le travail de la cuverie et du chai : contenants, lots, opérations, assemblages, tirage, dégorgement, intrants, hygiène, analyses, registres. Il est <b>gratuit</b> et ne demande aucun compte auprès de l’éditeur. C’est une version de test ouverte à tous (<b>bêta ouverte</b>) : elle est complète et utilisable, mais des fonctions peuvent changer et des erreurs subsister.</p>
      <p>Pendant la bêta, gardez vos registres habituels en parallèle et une copie récente de vos données. Les documents réglementaires marqués « expérimental » (DRM, déclarations, titres de mouvement…) sont des préparations : vérifiez chaque valeur avant tout dépôt.</p>
      <h3>3. Accès</h3>
      <p>Une connexion internet est nécessaire pour ouvrir le site la première fois ; l’application installée fonctionne ensuite aussi hors connexion. L’éditeur peut faire évoluer, interrompre ou arrêter le site à tout moment (maintenance, évolution), sans préavis ni indemnité, et ne garantit pas sa disponibilité.</p>
      <h3>4. Vos données et vos sauvegardes</h3>
      <p>Vos données sont enregistrées sur vos appareils. Vous êtes seul responsable de leur conservation et de leurs sauvegardes (Paramètres › 💾 Sauvegarde &amp; Drive) : l’effacement des données du navigateur, un changement d’appareil ou un incident peut les faire disparaître, et l’éditeur ne peut pas les récupérer.</p>
      <h3>5. Bon usage</h3>
      <p>Vous utilisez Œnotrack conformément aux lois et règlements, sans chercher à perturber le site ni à porter atteinte aux droits d’autrui, et dans le respect de sa licence. Vous êtes responsable des informations que vous y saisissez et de la protection des accès (identifiants, mots de passe, appareils).</p>
      <h3>6. Un outil d’aide, pas une obligation remplie</h3>
      <p>Œnotrack ne remplace ni vos registres et déclarations officiels (douane, appellation, certification…), ni les fiches de données de sécurité et fiches techniques des fournisseurs, ni le conseil d’un professionnel. Les calculs, contrôles, alertes, lectures automatiques de documents et suggestions de l’assistant IA sont des aides à vérifier. Les valeurs données en exemple (doses maximales, règles par revendication…) ne sont pas officielles. Vous restez seul responsable de vos pratiques, de vos déclarations et de votre conformité (voir « Réglementation »).</p>
      <h3>7. Services d’autres sociétés</h3>
      <p>Drive (Google, Microsoft, Dropbox), services d’IA et réseaux de diffusion des bibliothèques sont régis par leurs propres conditions. Les frais éventuels (par exemple ceux de l’assistant IA, facturés sur votre compte) sont à votre charge. L’éditeur n’est pas responsable de leur disponibilité ni de leurs traitements.</p>
      <h3>8. Responsabilité</h3>
      <p>Œnotrack est fourni gratuitement, « en l’état », sans garantie d’aucune sorte (absence d’erreur, adéquation à un usage particulier, continuité), dans les limites permises par la loi ; sa licence d’utilisation l’exclut aussi (article 7). Sauf faute lourde ou intentionnelle, l’éditeur, qui le met à disposition à titre non professionnel et gracieux, ne peut être tenu pour responsable des dommages directs ou indirects liés à son utilisation ou à l’impossibilité de l’utiliser : perte de données, erreur de calcul ou de registre, conséquences réglementaires, perte d’exploitation.</p>
      <h3>9. Propriété intellectuelle</h3>
      <p>Œnotrack est protégé par le droit d’auteur : tous droits réservés. Sa licence d’utilisation vous permet de le télécharger, de l’utiliser gratuitement et de lire son code, mais pas de le réutiliser, de le modifier ni de le redistribuer : voir « Code source &amp; licence ».</p>
      <h3>10. Évolution des conditions</h3>
      <p>Ces conditions peuvent être modifiées ; la version en vigueur est celle affichée ici, avec sa date. Continuer à utiliser Œnotrack après une modification vaut acceptation.</p>
      <h3>11. Droit applicable</h3>
      <p>Ces conditions sont soumises au droit français. En cas de différend, une solution amiable sera recherchée en premier lieu (<Mail m={m} />) ; à défaut, les tribunaux français seront compétents.</p>
      <p className="legal-petit" data-legal-maj="cgu">Mise à jour : {fmtDate(legalMaj(m, 'cgu'))}.</p>
    </div>
  );
}
function LicenceDoc({ m }) {
  const depot = m.depot || OENOTRACK_DEPOT; const zip = useCodeSourceLocal();
  const depotLien = depot ? <Ext href={depot}>{depot.replace(/^https?:\/\//, '').replace(/\/$/, '')}</Ext> : null;
  // 0.82.0-alpha.1 : licence d'utilisation « tous droits réservés » (choix de l'auteur) — gratuit pour tous, code visible, ni réutilisation,
  // ni modification, ni redistribution ; contributions avec cession de droits (CLA.md) ; versions jusqu'à 0.81.0-alpha.1 restées sous AGPL
  return (
    <div className="legal-doc" data-legal="licence">
      <h2>Code source &amp; licence</h2>
      <p data-licence-titulaire="">© 2026 <span translate="no">{legalAuteur()}</span>. <b>Tous droits réservés.</b></p>
      <p>Œnotrack est gratuit : tout le monde peut le télécharger, l’utiliser et lire son code. Son code n’est pas un logiciel libre : il ne peut être ni réutilisé, ni modifié, ni redistribué sans l’accord écrit de l’auteur.</p>
      <h3>Qui a fait Œnotrack</h3>
      <p data-licence-fabrication="">Œnotrack a été imaginé par le créateur du projet, qui décide de ce que l’application doit faire. Son code a été écrit par une intelligence artificielle, Claude, de la société Anthropic, d’après ses demandes. Anthropic n’édite pas Œnotrack et n’en est pas responsable.</p>
      <h3>Code source</h3>
      <ul>
        <li>Dépôt : {depotLien || <AComp>adresse du dépôt à compléter</AComp>}</li>
        {zip ? <li><a className="linkish" href="code-source.zip" download>Télécharger le code source de cette version</a> ({APP_VERSION})</li> : null}
        <li>{`Version affichée : Œnotrack ${APP_VERSION}.`}</li>
      </ul>
      <h3>Ce que la licence vous permet, gratuitement</h3>
      <ul data-licence-permis=""><li>télécharger, installer et utiliser Œnotrack sur tous vos appareils, pour tout usage personnel ou professionnel, y compris commercial (exploitation, maison, coopérative, prestataire…) ;</li><li>lire le code source pour comprendre son fonctionnement, en vérifier la sécurité ou la conformité ;</li><li>construire Œnotrack à partir de son code source et en faire des copies de sauvegarde, pour votre seul usage ;</li><li>copier le dépôt (« fork ») dans le seul but de proposer une contribution.</li></ul>
      <h3>Ce qu’elle interdit sans l’accord écrit de l’auteur</h3>
      <ul data-licence-interdit=""><li>réutiliser tout ou partie du code, des textes, des traductions ou des données de référence dans un autre logiciel ou projet ;</li><li>modifier Œnotrack ou en tirer une œuvre dérivée, en dehors d’une contribution ;</li><li>le redistribuer, le vendre, le louer ou le concéder à d’autres, modifié ou non, même gratuitement ;</li><li>le mettre en ligne ou l’héberger pour d’autres (service en ligne) ;</li><li>retirer les mentions de droits d’auteur ou utiliser le nom et le logo « Œnotrack ».</li></ul>
      <p>Les droits que la loi vous reconnaît sans autorisation (copie de sauvegarde, étude du fonctionnement, interopérabilité) restent entiers. Le logiciel est fourni sans garantie (article 7 de la licence). Texte complet : fichier LICENCE.txt du code source (en français, qui fait foi), traduit en anglais dans le fichier LICENSE. Ce résumé n’a pas de valeur juridique : seul le texte de la licence fait foi.</p>
      <h3>Nom et logo « Œnotrack »</h3>
      <p>Le nom « Œnotrack », son logo et ses icônes sont réservés.</p>
      <p data-legal-logo="">Les fichiers du logo et les icônes qui en sont tirées (dossiers branding/logo/ et branding/icones/ du code source) en font partie : ils restent réservés.</p>{/* 0.61.0-alpha.1 */}
      <h3>Versions antérieures</h3>
      <p data-licence-anterieures="">Les versions publiées jusqu’à la version 0.81.0-alpha.1 incluse l’ont été sous licence GNU Affero General Public License version 3 ou ultérieure : les copies déjà obtenues de ces versions restent régies par cette licence. Elle ne s’applique à aucune version publiée ensuite.</p>
      <h3>Composants d’autres auteurs</h3>
      <div className="legal-tableau"><table><thead><tr><th>Composant</th><th>Rôle</th><th>Auteur</th><th>Licence</th></tr></thead><tbody>{COMPOSANTS_TIERS.map((c) => <tr key={c.nom}><td><Ext href={c.web}>{c.nom}</Ext></td><td>{c.role}</td><td>{c.auteur}</td><td>{c.licence}</td></tr>)}</tbody></table></div>
      <p>Ils restent régis par leur propre licence, que la licence d’Œnotrack ne restreint pas.</p>
      <h3>Sources des données de référence</h3>
      <p data-licence-sources="">Œnotrack reprend des informations publiées par d’autres. Elles restent la propriété de leurs auteurs ou relèvent du domaine public ; la licence d’Œnotrack ne porte que sur la façon dont elles sont choisies, mises en forme et rangées ici.</p>
      <div className="legal-tableau"><table><thead><tr><th>Données</th><th>Source</th><th>Relevé le</th></tr></thead><tbody>{sourcesDonnees().map((s) => <tr key={s.id}><td>{s.label}</td><td>{s.source}</td><td>{s.releve ? fmtDate(s.releve) : '—'}</td></tr>)}</tbody></table></div>
      <p>Les noms de produits, de marques, de labels et de sociétés cités appartiennent à leurs titulaires ; leur présence ne vaut ni partenariat ni recommandation. Pour signaler une erreur ou demander un retrait : <Mail m={m} />.</p>
      <h3>Contribuer</h3>
      <p>Remarques, erreurs, propositions d’amélioration : sur le dépôt indiqué plus haut, ou à l’adresse de contact.</p>
      <p><Mail m={m} /></p>
      <p data-licence-cla="">Une modification du code, de la documentation ou des traductions n’est intégrée qu’après l’acceptation, par son auteur, de l’accord de cession de droits du contributeur (fichier CLA.md) : l’auteur d’Œnotrack reste ainsi seul titulaire des droits. Marche à suivre : fichier CONTRIBUTING.md.</p>
    </div>
  );
}
function ReglementationDoc() {
  return (
    <div className="legal-doc" data-legal="reglementation">
      <h2>Réglementation : ce qu’Œnotrack fait, et ne fait pas</h2>
      <p>Œnotrack vous aide à tenir et à retrouver vos informations ; il ne transmet rien à l’administration et ne remplace aucune obligation. En cas de doute, la réglementation et les organismes compétents (douane, INAO, organisme certificateur, interprofession) font foi.</p>
      <h3>Registres et déclarations</h3>
      <p>Les registres d’Œnotrack (entrées et sorties, manipulations, intrants et traitements, bilan matière…) et leurs exports CSV et Excel aident à tenir les registres vitivinicoles prévus par le règlement délégué (UE) 2018/273 et le règlement d’exécution (UE) 2018/274. Les déclarations (récolte, stock, déclarations récapitulatives mensuelles…) restent à faire auprès de la douane ; vérifiez auprès d’elle que la forme de vos registres lui convient.</p>
      <h3>Pratiques œnologiques et revendications</h3>
      <p>Les autorisations et doses maximales enregistrées par revendication sont <b>vos réglages</b> : les valeurs d’exemple ne sont pas officielles. Référez-vous au règlement délégué (UE) 2019/934 (pratiques œnologiques), aux règlements (UE) 2018/848 et d’exécution (UE) 2021/1165 (agriculture biologique), au cahier des charges de votre appellation et, le cas échéant, à celui de Demeter ou de votre certification.</p>
      <h3>Produits et sécurité</h3>
      <p>Le fournisseur doit vous remettre la fiche de données de sécurité (FDS) de chaque produit dangereux et ses mises à jour (règlement (CE) n° 1907/2006, REACH, article 31 ; étiquetage selon le règlement (CE) n° 1272/2008, CLP). La lecture automatique des FDS et la veille par l’assistant IA sont des aides : la FDS du fournisseur fait foi.</p>
      <h3>Hygiène et traçabilité</h3>
      <p>Le journal d’hygiène et la traçabilité des lots et des intrants aident à répondre aux règlements (CE) n° 852/2004 (hygiène des denrées alimentaires, bonnes pratiques d’hygiène) et n° 178/2002 (article 18 : traçabilité). Ils ne remplacent pas votre plan de maîtrise sanitaire.</p>
      <h3>Données personnelles</h3>
      <p>Voir la page « Confidentialité » : vos données restent sur vos appareils, et vous êtes responsable de celles que vous enregistrez sur des personnes.</p>
    </div>
  );
}
const LEGAL_DOCS = { mentions: MentionsDoc, confidentialite: ConfidentialiteDoc, cgu: CguDoc, licence: LicenceDoc, reglementation: ReglementationDoc };

/* ---------- fenêtre des informations légales ---------- */
function LegalSheet({ onglet, onClose }) {
  const m = useMentions(); const [o, setO] = useState(LEGAL_DOCS[onglet] ? onglet : 'mentions'); const ref = useRef(null);
  useEffect(() => { if (LEGAL_DOCS[onglet]) setO(onglet); }, [onglet]);
  const out = useReportOutput(ref, `oenotrack-${(LEGAL_ONGLETS.find((t) => t[0] === o) || [o, o, o])[2]}`);
  const Doc = LEGAL_DOCS[o];
  return (
    <Sheet wide title="Informations légales" sub="Œnotrack — mentions légales, confidentialité, conditions d’utilisation, licence" onClose={onClose}
      footer={<><Btn className="mr-auto" onClick={onClose}>Fermer</Btn><BoutonsSortie out={out} /></>}>
      <SubNav value={o} onChange={setO} items={LEGAL_ONGLETS.map(([id, label]) => ({ id, label }))} />
      {LANGUE !== 'fr' ? <div className="no-print mb-3" data-legal-langue=""><Notice tone="info" title="Texte en français">Seul le texte français fait foi : il est affiché en entier, sans traduction. La traduction proposée par votre navigateur peut vous aider à le lire.</Notice></div> : null}
      <div ref={ref} className="report legal-rapport" lang="fr" translate="no"><Doc m={m} /></div>
    </Sheet>
  );
}
// liens du pied de page et de l'écran de connexion
function LegalLiens({ onOuvrir, className }) {
  return <nav className={cx('legal-liens', className)} aria-label="Informations légales">{LEGAL_ONGLETS.filter((t) => t[0] !== 'reglementation').map(([id, label]) => <button key={id} type="button" onClick={() => onOuvrir(id)}>{label}</button>)}</nav>;
}
