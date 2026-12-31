/* ============ EMMENER SES DONNÉES À LA NOUVELLE ADRESSE (0.221.0-beta.1) ============
   Adresses : 18c-adresses.js. Écrans : 68zd-demenagement.jsx.
   PASSAGE DIRECT — un clic sur l'ancienne adresse ouvre https://oenotrack.fr/passage dans un onglet ; les deux pages se parlent par postMessage,
   dans le navigateur (rien ne passe par un serveur) :
     nouvelle → ancienne  pret { vierge, protegee, bilan }     la page est ouverte
     ancienne → nouvelle  bonjour { bilan, version, protegee }  ce qui est proposé
     nouvelle → ancienne  accepte | refuse                      accord donné sur la nouvelle page
     ancienne → nouvelle  base { texte, sha, prefs, docs: n }   puis un document à la fois : doc { i, doc, mime, octets, sha }
     nouvelle → ancienne  recu { i }                            chaque morceau est contrôlé, rangé, puis le suivant part
     ancienne → nouvelle  fin
     nouvelle → ancienne  controle { bilan, docs }              la base est relue sur le disque et recomptée
     de chaque côté       arret { raison }
   Sécurité : l'expéditeur est contrôlé à chaque message — origine exacte ET fenêtre exacte (event.source) —, le destinataire est toujours nommé
   (jamais « * »), un numéro tiré au hasard lie les messages d'un même passage, les types admis dépendent du côté. La personne accepte des deux
   côtés. Jamais envoyés : clés d'API, connexions aux services, mot de passe de l'équipe, clé du coffre (DM_NON_EMMENE les dit).
   La page de passage est servie sans « Cross-Origin-Opener-Policy » (_headers) : avec celle du reste du site, le navigateur coupe le lien entre
   deux adresses différentes et aucune des deux pages ne verrait l'autre.
   APRÈS — l'ancienne copie est gardée, chiffrée comme avant, et marquée « déménagée » (localStorage oenotrack-demenagee) : elle ne s'ouvre plus
   qu'en consultation, pour ne pas saisir des deux côtés. Rien de nouveau dans la base. */
const DM_PROTOCOLE = 'oenotrack-passage-1';
const DM_CLE = 'oenotrack-demenagee'; const DM_TARD_CLE = 'oenotrack-demenagement-tard'; const DM_VU_CLE = 'oenotrack-anciennes-vu'; const DM_TARD_JOURS = 7;
const DM_TYPES = { ancienne: ['pret', 'accepte', 'refuse', 'recu', 'controle', 'arret'], nouvelle: ['bonjour', 'base', 'doc', 'fin', 'arret'] }; // ce que chaque côté accepte de recevoir
const DM_BASE_MAX = 400 * 1024 * 1024; const DM_DOC_MAX = 512 * 1024 * 1024; const DM_DOCS_MAX = 50000;
// « /passage » (l'hébergeur retire « .html »)
const dmPage = (chemin) => /\/passage(?:\.html)?$/.test(String(chemin || ''));
const dmNumero = () => oauthEtatAlea(); // 128 bits au hasard
const dmMessage = (type, id, plus) => ({ ...(plus || {}), protocole: DM_PROTOCOLE, type, id: id || '' });
// message reçu → { type, id, … } ou null. o = { cote: 'ancienne' | 'nouvelle' (côté qui reçoit), fenetre (l'autre page), id (numéro du passage, vide
// tant qu'il n'est pas connu) }
function dmRecevoir(ev, o) {
  if (!ev || !o || !o.fenetre || ev.source !== o.fenetre) return null;
  if (o.cote === 'ancienne' ? ev.origin !== ADR_NOUVELLE : o.cote === 'nouvelle' ? !ADR_ANCIENNES.includes(ev.origin) : true) return null;
  const m = ev.data; if (!m || typeof m !== 'object' || Array.isArray(m) || m.protocole !== DM_PROTOCOLE || !DM_TYPES[o.cote].includes(m.type)) return null;
  if (typeof m.id !== 'string' || (m.type !== 'pret' && m.type !== 'bonjour' && (!o.id || m.id !== o.id))) return null;
  if (m.type === 'bonjour' && (!/^[\w-]{16,64}$/.test(m.id) || (o.id && m.id !== o.id))) return null;
  return m;
}
// ce que l'on compte des deux côtés
const DM_COMPTES = [['operations', 'opérations', (d) => d.ops], ['lots', 'lots', (d) => d.lots], ['finis', 'lots finis', (d) => d.lotsFinis], ['contenants', 'contenants', (d) => d.contenants], ['analyses', 'analyses', (d) => d.analyses], ['hygiene', 'entrées d’hygiène', (d) => d.hygiene], ['documents', 'documents joints', (d) => d.docs]];
const dmEntier = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
function dmBilan(db) { const o = {}; DM_COMPTES.forEach(([k, , f]) => { const L = db ? f(db) : null; o[k] = Array.isArray(L) ? L.length : 0; }); return o; }
const dmBilanNorm = (b) => { const o = {}; DM_COMPTES.forEach(([k]) => { o[k] = dmEntier(b && b[k]); }); return o; };
const dmEcarts = (a, b) => { const A = dmBilanNorm(a); const B = dmBilanNorm(b); return DM_COMPTES.filter(([k]) => A[k] !== B[k]).map(([k, nom]) => ({ cle: k, nom, avant: A[k], apres: B[k] })); };
// réglages de l'appareil utiles à la nouvelle adresse : listes fermées, des deux côtés. Écartés : relevés techniques, contrôle ouvert, identifiant
// de connexion, envois en attente vers un dossier, et tout ce qui touche au coffre, aux sessions et aux services
const DM_PREFS_NON = ['oenotrack-identifiant', 'oenotrack-controle', 'oenotrack-docs-desarmes', 'oenotrack-stabilite', 'oenotrack-ia-journal', 'cuverie-champenoise-db-v1', DM_CLE, DM_TARD_CLE, DM_VU_CLE];
const DM_PREFS_PLUS = ['oenotrack-langue', 'oenotrack-theme', 'oenotrack-animations', 'oenotrack-icones', 'oenotrack-appareil'];
const DM_PREF_MAX = 300000;
const dmPrefAdmise = (k) => typeof k === 'string' && !DM_PREFS_NON.includes(k) && (DM_PREFS_PLUS.includes(k) || appareilPrefAPurger(k));
const dmPrefs = (o) => { const r = {}; if (o && typeof o === 'object' && !Array.isArray(o)) Object.keys(o).forEach((k) => { if (dmPrefAdmise(k) && typeof o[k] === 'string' && o[k].length <= DM_PREF_MAX) r[k] = o[k]; }); return r; };
// base reçue : texte exact, contrôlé par son empreinte, lu comme une sauvegarde (clés piégées retirées), puis rien de plus : même contenu, mêmes
// identifiants, mêmes comptes, même souche — un dossier relié ensuite reconnaît ses éléments
function dmBaseLire(texte) {
  if (typeof texte !== 'string' || !texte || texte.length > DM_BASE_MAX) return fail('Base reçue illisible.');
  const js = jsonSur(texte); if (!js.ok) return fail('Base reçue illisible.');
  let db; try { db = importObj(js.valeur, { sansModeles: true }); gardeBase(db); } catch (e) { return fail((e && e.message) || 'Base reçue illisible.'); }
  return okr({ db });
}
// trace au journal des accès de la base arrivée (identifiants activés)
function dmBaseArrivee(db, o) {
  if (securiteActive(db)) auditAjouter(db, { uid: '', action: 'securite', resume: `Données arrivées de l’ancienne adresse (${adrNom((o && o.de) || ADR_ANCIENNES[0])})`, ...(o && o.appareil ? { appareil: o.appareil } : {}) });
  db.meta.modifLe = db.meta.modifLe || (o && o.maintenant) || new Date().toISOString(); return db;
}
// document annoncé : identifiant sûr, cité par la base, taille bornée
const dmDocOk = (m, ids) => !!(m && typeof m.doc === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(m.doc) && ids.has(m.doc) && m.octets instanceof ArrayBuffer && m.octets.byteLength <= DM_DOC_MAX && /^[0-9a-f]{64}$/.test(String(m.sha || '')));
async function dmEmpreinte(octets) { const h = new Uint8Array(await chSubtle().subtle.digest('SHA-256', octets)); return Array.from(h).map((x) => x.toString(16).padStart(2, '0')).join(''); }
// marque de l'ancienne copie : { le, vers, mode: direct | dossier | fichier, bilan }
const DM_MODES = ['direct', 'dossier', 'fichier'];
const dmMarque = (o) => ({ v: 1, le: o && o.le === '' ? '' : String((o && o.le) || new Date().toISOString()), vers: ADR_NOUVELLE, mode: DM_MODES.includes(o && o.mode) ? o.mode : 'direct', bilan: dmBilanNorm(o && o.bilan) });
// marque illisible : la copie est quand même dite déménagée (mieux vaut le redire que laisser saisir des deux côtés)
function dmMarqueLire(texte) { if (texte == null || texte === '') return null; let j = null; try { j = JSON.parse(texte); } catch (e) { j = null; } return dmMarque(j && typeof j === 'object' ? { ...j, le: isNaN(Date.parse(j.le)) ? '' : j.le } : { le: '' }); }
const dmTardFini = (vuLe, aujourdhui) => { const a = Date.parse(String(vuLe || '')); const b = Date.parse(String(aujourdhui || '')); return !(a <= b && b - a < DM_TARD_JOURS * 86400000); };
// bandeau de l'ancienne adresse → '' | 'emmener' (des données sont ici) | 'aller' (rien que le jeu d'exemple ou une base vide)
const dmBandeau = (o) => (!o || o.role !== 'ancienne' || !o.active || o.demenagee || !dmTardFini(o.tard, o.aujourdhui) ? '' : o.vierge ? 'aller' : 'emmener');
const DM_NON_EMMENE = [
  // un identifiant Google par site (docs/deux-sites) : en accès réduit, Google ne montre à chacun que les dossiers qu'il a créés
  'La connexion à OneDrive, Dropbox ou au dossier réseau : reliez de nouveau le même dossier, il reconnaîtra vos données.',
  'La connexion à Google Drive : votre dossier actuel n’apparaîtra pas à la nouvelle adresse. Créez-y un nouveau dossier, puis choisissez ce nouveau dossier sur vos autres appareils. L’ancien reste dans votre Drive.',
  'Le mot de passe de l’équipe qui chiffre les sauvegardes et le dossier : il sera redemandé.',
  'L’empreinte, le visage ou le code PIN de cet appareil : ils ne valent que pour une adresse. Votre mot de passe ouvrira Œnotrack, puis vous les activerez de nouveau.',
  'Le mot de passe de l’appareil, s’il y en a un, et les clés des assistants IA.',
  'Les points de restauration : ils restent sur l’ancienne copie.',
];
