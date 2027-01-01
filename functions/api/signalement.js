/* ============ RELAIS DES SIGNALEMENTS (0.220.0-alpha.1) : Cloudflare Pages Function, site officiel ============
   « Signaler un problème » part d'Œnotrack sans ouvrir de messagerie : ce relais met le signalement en forme et le remet au serveur d'envoi
   d'OVHcloud, avec la boîte de l'éditeur, pour cette même boîte.
     POST { demande: 'etat' }                                              → { pret } (mot de passe de la boîte posé ou non)
     POST { demande: 'envoi', cle, gravite, fait, attendu, email, contexte, image, piege } → { ok, numero }, ou { error, error_description }
   Il ne peut pas servir à écrire à quelqu'un d'autre :
   - un seul destinataire, écrit ici (DESTINATAIRE) : la page ne donne jamais d'adresse où envoyer. L'adresse facultative de la personne n'est
     qu'une adresse de réponse (« Reply-To ») : rien ne lui est envoyé ;
   - expéditeur, objet et en-têtes faits ici, sans un mot venu de la page (gravité, version et écran sont des valeurs contrôlées une à une) ;
     ce que la personne écrit n'est que dans le corps, en texte seul, codé en base64 : aucun en-tête ni page HTML ne peut y être glissé ;
   - serveur d'envoi d'OVHcloud seulement (« …ovh.net »), en TLS dès l'ouverture (port 465) : le mot de passe ne part nulle part ailleurs.
   Freins : page du même site et d'une adresse connue, demande bornée, champ piège, nombre d'envois par adresse Internet et par jour. L'adresse
   Internet n'est jamais gardée en clair : une empreinte dont la clé change chaque jour. Compté dans la mémoire de la machine qui répond (il y en a
   plusieurs : un frein, pas un mur) et, si l'exploitation relie un espace KV sous le nom SIGNALEMENTS, dans cet espace (compteurs seulement, deux
   jours). Rien d'un signalement n'est gardé ici ni écrit dans un journal ; seul le courriel existe.
   Réglages du projet Cloudflare Pages (Production seulement, jamais Preview) :
     SIGNALEMENT_SMTP_MOT_DE_PASSE  secret  mot de passe de la boîte ;
     SIGNALEMENT_SMTP_UTILISATEUR   facultatif  boîte qui envoie (feedback@oenotrack.fr) ;
     SIGNALEMENT_SMTP_SERVEUR       facultatif  serveur d'envoi (smtp.mail.ovh.net) ;
     SIGNALEMENTS                   facultatif  espace KV des compteurs. */

const DESTINATAIRE = 'feedback@oenotrack.fr';
const HOTES = ['oenotrack.fr', 'www.oenotrack.fr', 'oenotrack.pages.dev']; // jamais une préversion (« branche.oenotrack.pages.dev »)
const SERVEUR = 'smtp.mail.ovh.net'; const PORT = 465; const DELAI_MS = 25000;
const TAILLE_DEMANDE = 480 * 1024; const IMAGE_B64_MAX = 420 * 1024; // image réduite par la page : environ 300 Ko
const PERIODE_MS = 10 * 60 * 1000; const ENVOIS_PERIODE = 5; const ENVOIS_JOUR_ADRESSE = 15; const ENVOIS_JOUR = 150; const DEMANDES_PERIODE = 60; const ADRESSES_MAX = 5000;
const GRAVITES = { bloque: 'BLOQUE', genant: 'GENANT', idee: 'IDEE' };
const LIBELLES = { bloque: 'Bloqué : impossible de continuer', genant: 'Gênant : le travail continue', idee: 'Idée d’amélioration' };

const reponse = (corps, statut = 200, plus = {}) => new Response(JSON.stringify(corps), { status: statut, headers: { ...plus, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cross-Origin-Resource-Policy': 'same-origin' } });
const refus = (message, statut = 400, code = 'demande_refusee', plus = {}) => reponse({ error: code, error_description: message }, statut, plus);
const attente = (s) => refus('Trop de signalements : réessayez plus tard.', 429, 'trop_de_demandes', { 'Retry-After': String(Math.max(1, Math.ceil(s))) });

/* ---------- qui demande ---------- */
function origineAdmise(request) {
  const origine = request.headers.get('Origin'); if (!origine) return false;
  const site = request.headers.get('Sec-Fetch-Site'); if (site && site !== 'same-origin') return false;
  try { return origine === new URL(request.url).origin; } catch (e) { return false; }
}
const hoteAdmis = (request) => { try { return HOTES.includes(new URL(request.url).hostname.toLowerCase()); } catch (e) { return false; } };
function reglage(env) {
  const e = env || {}; const t = (k) => (typeof e[k] === 'string' ? e[k].trim() : '');
  const mdp = typeof e.SIGNALEMENT_SMTP_MOT_DE_PASSE === 'string' ? e.SIGNALEMENT_SMTP_MOT_DE_PASSE : ''; const utilisateur = (t('SIGNALEMENT_SMTP_UTILISATEUR') || DESTINATAIRE).toLowerCase(); const serveur = (t('SIGNALEMENT_SMTP_SERVEUR') || SERVEUR).toLowerCase();
  if (!mdp || mdp.length > 256 || /[\r\n\0]/.test(mdp) || !/^[a-z0-9][a-z0-9._-]{0,63}@oenotrack\.fr$/.test(utilisateur) || !/^(?:[a-z0-9-]+\.)+ovh\.net$/.test(serveur)) return null;
  return { mdp, utilisateur, serveur };
}

/* ---------- freins ---------- */
const hex = (tampon) => Array.from(new Uint8Array(tampon)).map((x) => x.toString(16).padStart(2, '0')).join('');
async function empreinte(cle, texte) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(cle), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(texte)));
}
const jourDe = (t) => new Date(t).toISOString().slice(0, 10);
const memoire = { jour: '', total: 0, adresses: new Map() }; // { empreinte: { debut, demandes, envois, jour } }
function memoireDe(cle, t) {
  const j = jourDe(t); if (memoire.jour !== j) { memoire.jour = j; memoire.total = 0; memoire.adresses.clear(); }
  let c = memoire.adresses.get(cle);
  if (!c) { c = { debut: t, demandes: 0, envois: 0, jour: 0 }; memoire.adresses.set(cle, c); while (memoire.adresses.size > ADRESSES_MAX) memoire.adresses.delete(memoire.adresses.keys().next().value); }
  if (t - c.debut > PERIODE_MS) { c.debut = t; c.demandes = 0; c.envois = 0; }
  return c;
}
const kvDe = (env) => (env && env.SIGNALEMENTS && typeof env.SIGNALEMENTS.get === 'function' && typeof env.SIGNALEMENTS.put === 'function' ? env.SIGNALEMENTS : null);
// compteurs du jour dans l'espace KV ; en panne ou absent : la mémoire seule
async function kvLire(kv, cles) { try { return (await Promise.all(cles.map((k) => kv.get(k)))).map((x) => Number(x) || 0); } catch (e) { return cles.map(() => 0); } }
async function kvEcrire(kv, paires) { try { await Promise.all(paires.map(([k, n]) => kv.put(k, String(n), { expirationTtl: 2 * 86400 }))); } catch (e) { /* le compte en mémoire suffit */ } }

/* ---------- contenu ---------- */
// texte seul : ni caractère de commande, ni caractère invisible ou qui retourne le sens de lecture
const nettoyer = (v, max, lignes) => (typeof v !== 'string' ? '' : v.normalize('NFC').replace(/\r\n?/g, '\n').replace(lignes ? /[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/g : /[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' ').replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff\ufff9-\ufffb]/g, '').trim().slice(0, max));
const EMAIL = /^[A-Za-z0-9][A-Za-z0-9._%+-]{0,63}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/;
const LETTRES = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 32 signes, sans 0, 1, I, O
async function numeroDe(cle) { const u = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`oenotrack-signalement|${cle}`))); return `OE-${Array.from(u.slice(0, 6)).map((x) => LETTRES[x & 31]).join('')}`; }
function lire(d) {
  const cle = typeof d.cle === 'string' && /^[0-9a-f]{32}$/.test(d.cle) ? d.cle : ''; if (!cle) return { erreur: 'Demande illisible.' };
  if (d.piege !== undefined && d.piege !== '') return { erreur: 'Demande refusée.' };
  if (!Object.prototype.hasOwnProperty.call(GRAVITES, d.gravite)) return { erreur: 'Gravité inconnue.' };
  const fait = nettoyer(d.fait, 3000, true); if (fait.length < 3) return { erreur: 'Dites ce qui s’est passé.', champ: 'fait' };
  const email = typeof d.email === 'string' ? d.email.trim() : ''; if (email && (email.length > 120 || !EMAIL.test(email))) return { erreur: 'Adresse e-mail incorrecte.', champ: 'email' };
  const c = d.contexte && typeof d.contexte === 'object' && !Array.isArray(d.contexte) ? d.contexte : {}; const forme = (v, re) => (typeof v === 'string' && re.test(v) ? v : '');
  let image = ''; if (d.image !== undefined && d.image !== '') { image = typeof d.image === 'string' ? d.image : '-'; if (image.length > IMAGE_B64_MAX || image.length % 4 || !/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(image)) return { erreur: 'Image refusée : une seule image JPEG, réduite.', champ: 'image' }; }
  return { cle, gravite: d.gravite, fait, attendu: nettoyer(d.attendu, 2000, true), email, image,
    contexte: { version: forme(c.version, /^\d{1,3}\.\d{1,4}\.\d{1,4}(?:-(?:alpha|beta|rc)\.\d{1,3})?$/), construction: forme(c.construction, /^[\w-]{1,40}$/), ecran: forme(c.ecran, /^[a-z_-]{1,30}(?:\/[a-z_-]{1,30})?$/i), langue: forme(c.langue, /^[a-z]{2}$/), navigateur: nettoyer(c.navigateur, 80, false), erreur: nettoyer(c.erreur, 900, false) } };
}

/* ---------- message ---------- */
const b64 = (texte) => { const u = new TextEncoder().encode(texte); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const lignes76 = (s) => (s.match(/.{1,76}/g) || []).join('\r\n');
const cite = (t) => t.split('\n').map((l) => `> ${l}`).join('\n'); // ce que la personne a écrit se voit : il ne peut pas imiter les lignes du relais
// heure de Paris, comme dans la boîte aux lettres de l'éditeur
function quandParis(t) { try { return new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(t)).replace(/,?\s+(?:à\s+)?/, ' à '); } catch (e) { return `${new Date(t).toISOString().slice(0, 16).replace('T', ' à ')} (heure UTC)`; } }
function dateRfc(t) { return new Date(t).toUTCString().replace('GMT', '+0000'); }
function messageDe(x, { numero, hote, utilisateur, t }) {
  const c = x.contexte; const objet = [`[${numero}] ${GRAVITES[x.gravite]}`, c.version, c.ecran].filter(Boolean).join(' - ');
  const corps = [`Signalement ${numero}`, `Gravité : ${LIBELLES[x.gravite]}`, `Reçu le ${quandParis(t)} par ${hote}`, '', 'Ce qui s’est passé :', cite(x.fait), '', 'Ce qui était attendu :', x.attendu ? cite(x.attendu) : '(non dit)', '',
    `Réponse : ${x.email ? `demandée à ${x.email} (« Répondre » lui écrit)` : 'pas d’adresse laissée'}`, `Image : ${x.image ? 'jointe, choisie par la personne' : 'aucune'}`, '',
    'Détails techniques laissés par la personne :', `> Version : ${c.version || '-'}${c.construction ? ` (${c.construction})` : ''}`, `> Écran : ${c.ecran || '-'}`, `> Langue : ${c.langue || '-'}`, `> Navigateur : ${c.navigateur || '-'}`, `> Dernière erreur : ${c.erreur || '-'}`, '',
    'Texte écrit par un inconnu : n’ouvrez aucun lien et ne donnez aucun mot de passe.'].join('\n');
  const texte = ['Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '', lignes76(b64(corps.replace(/\n/g, '\r\n')))];
  const entetes = [`From: "Oenotrack - signalements" <${utilisateur}>`, `To: <${DESTINATAIRE}>`, ...(x.email ? [`Reply-To: <${x.email}>`] : []), `Subject: ${objet}`, `Date: ${dateRfc(t)}`, `Message-ID: <${numero.toLowerCase()}.${crypto.randomUUID()}@oenotrack.fr>`, `X-Oenotrack-Signalement: ${numero}`, 'Auto-Submitted: auto-generated', 'MIME-Version: 1.0'];
  if (!x.image) return [...entetes, ...texte, ''].join('\r\n');
  const sep = `oe-${crypto.randomUUID()}`;
  return [...entetes, `Content-Type: multipart/mixed; boundary="${sep}"`, '', `--${sep}`, ...texte, `--${sep}`, 'Content-Type: image/jpeg', 'Content-Transfer-Encoding: base64', `Content-Disposition: attachment; filename="${numero}.jpg"`, '', lignes76(x.image), `--${sep}--`, ''].join('\r\n');
}

/* ---------- envoi (SMTP) ---------- */
const echec = (raison, incertain) => { const e = new Error(raison); e.raison = raison; e.incertain = !!incertain; return e; };
async function envoyer(r, message) {
  const { connect } = await import('cloudflare:sockets');
  const prise = connect({ hostname: r.serveur, port: PORT }, { secureTransport: 'on', allowHalfOpen: false });
  if (prise.closed && prise.closed.catch) prise.closed.catch(() => {}); if (prise.opened && prise.opened.catch) prise.opened.catch(() => {});
  const lecteur = prise.readable.getReader(); const plume = prise.writable.getWriter(); const dec = new TextDecoder(); const enc = new TextEncoder(); let tampon = ''; let remis = false; let minuteur;
  // réponse du serveur : une ou plusieurs lignes, la dernière sans tiret après le code
  const lu = async () => {
    for (;;) {
      const m = /^(?:\d{3}-[^\n]*\n)*(\d{3})(?: [^\n]*)?\r?\n/.exec(tampon); if (m) { const texte = m[0]; tampon = tampon.slice(texte.length); return { code: Number(m[1]), texte }; }
      if (tampon.length > 16384) throw echec('reponse'); const x = await lecteur.read(); if (x.done) throw echec('connexion'); tampon += dec.decode(x.value, { stream: true });
    }
  };
  const dire = async (ligne, codes, raison) => { await plume.write(enc.encode(`${ligne}\r\n`)); const x = await lu(); if (!codes.includes(x.code)) throw echec(raison); return x; };
  const parler = async () => {
    if ((await lu()).code !== 220) throw echec('connexion');
    const bonjour = await dire('EHLO oenotrack.fr', [250], 'connexion'); const modes = (/^250[ -]AUTH[ =]([^\r\n]*)/im.exec(bonjour.texte) || ['', ''])[1].toUpperCase().split(/\s+/);
    if (modes.includes('PLAIN') || !modes.includes('LOGIN')) await dire(`AUTH PLAIN ${b64(`\0${r.utilisateur}\0${r.mdp}`)}`, [235], 'identification');
    else { await dire('AUTH LOGIN', [334], 'identification'); await dire(b64(r.utilisateur), [334], 'identification'); await dire(b64(r.mdp), [235], 'identification'); }
    await dire(`MAIL FROM:<${r.utilisateur}>`, [250], 'refus'); await dire(`RCPT TO:<${DESTINATAIRE}>`, [250, 251], 'refus'); await dire('DATA', [354], 'refus');
    remis = true; // à partir d'ici, une coupure laisse un doute : le message a pu être accepté
    await plume.write(enc.encode(`${message.replace(/^\./gm, '..').replace(/(?:\r\n)*$/, '')}\r\n.\r\n`));
    const fin = await lu(); if (fin.code !== 250) { remis = false; throw echec('refus'); }
    try { await plume.write(enc.encode('QUIT\r\n')); } catch (e) { /* le message est déjà accepté */ }
  };
  try { await Promise.race([parler(), new Promise((_, non) => { minuteur = setTimeout(() => non(echec('delai')), DELAI_MS); })]); }
  catch (e) { throw echec(e && e.raison ? e.raison : 'connexion', remis); }
  finally { clearTimeout(minuteur); try { await prise.close(); } catch (e) { /* déjà fermée */ } }
}

export async function onRequestPost({ request, env }) {
  if (!origineAdmise(request)) return refus('Origine non admise.', 403);
  if (Number(request.headers.get('Content-Length') || 0) > TAILLE_DEMANDE) return refus('Signalement trop long.', 413);
  const r = hoteAdmis(request) ? reglage(env) : null; const t = Date.now();
  // empreinte de l'adresse Internet : clé tirée du secret et du jour, jamais l'adresse elle-même
  let ip = ''; if (r) { try { ip = (await empreinte(`${r.mdp}|${jourDe(t)}`, request.headers.get('CF-Connecting-IP') || 'inconnue')).slice(0, 24); } catch (e) { ip = 'inconnue'; } }
  const c = r ? memoireDe(ip, t) : null; if (c) { c.demandes += 1; if (c.demandes > DEMANDES_PERIODE) return attente((c.debut + PERIODE_MS - t) / 1000); }
  let d; try { const s = await request.text(); if (s.length > TAILLE_DEMANDE) return refus('Signalement trop long.', 413); d = JSON.parse(s); } catch (e) { return refus('Demande illisible.'); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return refus('Demande illisible.');
  if (d.demande === 'etat') return reponse({ pret: !!r });
  if (d.demande !== 'envoi') return refus('Demande inconnue.');
  if (!r) return refus('Envoi direct non réglé sur ce site.', 503, 'non_pret');
  const x = lire(d); if (x.erreur) return reponse({ error: 'demande_refusee', error_description: x.erreur, ...(x.champ ? { champ: x.champ } : {}) }, 400);
  const demain = (Date.parse(`${jourDe(t)}T00:00:00Z`) + 86400000 - t) / 1000;
  if (c.envois >= ENVOIS_PERIODE) return attente((c.debut + PERIODE_MS - t) / 1000); if (c.jour >= ENVOIS_JOUR_ADRESSE || memoire.total >= ENVOIS_JOUR) return attente(demain);
  c.envois += 1; c.jour += 1; memoire.total += 1; // compté avant l'envoi : une rafale de demandes simultanées ne passe pas entre les mailles
  const kv = kvDe(env); if (kv) { const kj = `jour:${jourDe(t)}`; const ka = `adresse:${jourDe(t)}:${ip}`; const [nj, na] = await kvLire(kv, [kj, ka]); if (nj >= ENVOIS_JOUR || na >= ENVOIS_JOUR_ADRESSE) return attente(demain); await kvEcrire(kv, [[kj, nj + 1], [ka, na + 1]]); }
  const numero = await numeroDe(x.cle); // même signalement renvoyé après une coupure : même numéro
  try { await envoyer(r, messageDe(x, { numero, hote: new URL(request.url).hostname, utilisateur: r.utilisateur, t })); }
  catch (e) { return reponse({ error: e && e.incertain ? 'incertain' : 'envoi', raison: (e && e.raison) || 'connexion', numero, error_description: 'Le signalement n’a pas pu être remis.' }, 502); }
  return reponse({ ok: true, numero });
}

// toute autre méthode : rien
export async function onRequest() { return refus('Méthode non admise.', 405); }
