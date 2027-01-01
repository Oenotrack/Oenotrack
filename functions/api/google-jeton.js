/* ============ RELAIS DE CONNEXION GOOGLE (0.95.0-alpha.1) : Cloudflare Pages Function, site officiel ============
   Google ne donne un jeton de renouvellement (« refresh token ») qu'à qui présente le secret de l'application (« client secret »),
   qu'une page web ne peut pas garder. Ce relais, et lui seul, le garde : variable secrète GOOGLE_CLIENT_SECRET du projet Cloudflare
   Pages (jamais dans le dépôt). Il fait trois choses, toutes en POST depuis Œnotrack (même adresse) :
     { grant_type: 'etat' }                                            → { pret } (secret posé ou non) ;
     { grant_type: 'authorization_code', code, code_verifier, redirect_uri, client_id } → jetons de Google (code + PKCE) ;
     { grant_type: 'refresh_token', refresh_token, client_id }         → nouveau jeton d'accès ;
     { grant_type: 'revoke', token }                                    → autorisation retirée chez Google.
   Il ne garde rien, n'écrit rien, ne voit aucune donnée de l'exploitation : le jeton de renouvellement reste dans le coffre chiffré de
   l'appareil, et les fichiers vont directement du navigateur à Google Drive. Un autre hébergement sans ce relais garde la connexion
   d'une heure renouvelée au premier clic (Google Identity Services).
   0.205.0-alpha.1 (audit L3a-13) — limites sans service extérieur ni stockage :
   - nombre de demandes par adresse Internet et par période, plus sévère pour les demandes refusées par Google. Compté dans la mémoire de la
     machine de Cloudflare qui répond : il y en a plusieurs et elles s'effacent, c'est un frein, pas un mur ; rien n'est écrit nulle part ;
     réponse 429 : l'application réessaie plus tard et garde sa connexion ;
   - une adresse de préversion (« branche.projet.pages.dev ») répond « non prêt » : la connexion permanente n'y sert à rien. Une préversion
     exécute toutefois le relais de SA branche : la vraie protection est de ne pas y poser le secret (réglage de Cloudflare Pages) ;
   - un programme peut imiter un navigateur : le relais ne reconnaît pas un jeton volé. Le retirer se fait chez Google (compte Google). */

const GOOGLE_JETON = 'https://oauth2.googleapis.com/token';
const GOOGLE_REVOQUER = 'https://oauth2.googleapis.com/revoke';
const TAILLE_MAX = 8192; // octets d'une demande
const DELAI_GOOGLE_MS = 15000;
const PERIODE_MS = 10 * 60 * 1000; const DEMANDES_MAX = 120; const REFUS_MAX = 20; const ADRESSES_MAX = 5000;
const CHAMPS_RENDUS = ['access_token', 'expires_in', 'refresh_token', 'scope', 'token_type', 'error', 'error_description'];

const reponse = (corps, statut = 200, plus = {}) => new Response(JSON.stringify(corps), {
  status: statut,
  headers: { ...plus, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' },
});
const refus = (message, statut = 400) => reponse({ error: 'demande_refusee', error_description: message }, statut);
const texte = (v, max) => (typeof v === 'string' && v.length > 0 && v.length <= max ? v : '');

// seule une page du même site peut s'en servir (le navigateur envoie toujours « Origin » avec un POST)
function origineAdmise(request) {
  const origine = request.headers.get('Origin'); if (!origine) return false;
  const site = request.headers.get('Sec-Fetch-Site'); if (site && site !== 'same-origin') return false; // posé par le navigateur, absent des plus anciens
  try { return origine === new URL(request.url).origin; } catch (e) { return false; }
}
// adresse d'essai d'une branche ou d'un envoi : « xxx.projet.pages.dev »
const preversion = (request) => { try { return /^[^.]+\.[^.]+\.pages\.dev$/i.test(new URL(request.url).hostname); } catch (e) { return false; } };

// demandes récentes par adresse Internet (mémoire de cette machine seulement) : { debut, n, refus }
const recentes = new Map();
function compte(request) {
  const ip = request.headers.get('CF-Connecting-IP'); if (!ip) return null; const t = Date.now(); let c = recentes.get(ip);
  if (!c || t - c.debut > PERIODE_MS) {
    c = { debut: t, n: 0, refus: 0 }; recentes.delete(ip); recentes.set(ip, c);
    if (recentes.size > ADRESSES_MAX) { for (const [k, x] of recentes) if (t - x.debut > PERIODE_MS) recentes.delete(k); while (recentes.size > ADRESSES_MAX) recentes.delete(recentes.keys().next().value); }
  }
  c.n += 1; return c;
}
const tropDeDemandes = (c) => reponse({ error: 'trop_de_demandes', error_description: 'Trop de demandes : réessayez dans quelques minutes.' }, 429, { 'Retry-After': String(Math.max(1, Math.ceil((c.debut + PERIODE_MS - Date.now()) / 1000))) });

async function versGoogle(url, champs, c) {
  let r;
  try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(champs).toString(), signal: AbortSignal.timeout(DELAI_GOOGLE_MS) }); }
  catch (e) { return refus('Google ne répond pas.', 502); }
  if (c && r.status >= 400 && r.status < 500) c.refus += 1;
  if (url === GOOGLE_REVOQUER) return reponse({ revoque: r.ok }, r.ok ? 200 : 400);
  let j = {}; try { j = await r.json(); } catch (e) { j = {}; }
  const sortie = {}; CHAMPS_RENDUS.forEach((k) => { if (j[k] !== undefined) sortie[k] = j[k]; });
  return reponse(sortie, r.status >= 500 ? 502 : r.status);
}

export async function onRequestPost({ request, env }) {
  // 1.0.0-beta.2 : l'origine d'abord — une demande venue d'un autre site est refusée sans compter pour l'adresse du visiteur
  if (!origineAdmise(request)) return refus('Origine non admise.', 403);
  const c = compte(request); if (c && (c.n > DEMANDES_MAX || c.refus >= REFUS_MAX)) return tropDeDemandes(c);
  const longueur = Number(request.headers.get('Content-Length') || 0); if (longueur > TAILLE_MAX) return refus('Demande trop longue.', 413);
  let d; try { const t = await request.text(); if (t.length > TAILLE_MAX) return refus('Demande trop longue.', 413); d = JSON.parse(t); } catch (e) { return refus('Demande illisible.'); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return refus('Demande illisible.');
  const secret = env && !preversion(request) ? env.GOOGLE_CLIENT_SECRET : '';
  if (d.grant_type === 'etat') return reponse({ pret: !!secret });
  if (!secret) return refus('Relais non configuré (secret Google absent).', 503);
  const clientId = (env.GOOGLE_CLIENT_ID || '').trim() || texte(d.client_id, 200);
  if (d.grant_type !== 'revoke' && !/^[\w.-]+\.apps\.googleusercontent\.com$/.test(clientId)) return refus('Identifiant Google invalide.');
  if (d.grant_type === 'authorization_code') {
    const code = texte(d.code, 2048); const verif = texte(d.code_verifier, 200); const retour = texte(d.redirect_uri, 500);
    if (!code || !/^[\w.~-]{43,128}$/.test(verif)) return refus('Code de connexion invalide.');
    // le retour de Google doit être une page de ce site (sinon le code aurait été demandé par une autre page)
    let ok = false; try { ok = new URL(retour).origin === new URL(request.url).origin; } catch (e) { ok = false; }
    if (!ok) return refus('Adresse de retour non admise.');
    return versGoogle(GOOGLE_JETON, { grant_type: 'authorization_code', code, code_verifier: verif, redirect_uri: retour, client_id: clientId, client_secret: secret }, c);
  }
  if (d.grant_type === 'refresh_token') {
    const rt = texte(d.refresh_token, 2048); if (!rt) return refus('Jeton de renouvellement absent.');
    return versGoogle(GOOGLE_JETON, { grant_type: 'refresh_token', refresh_token: rt, client_id: clientId, client_secret: secret }, c);
  }
  if (d.grant_type === 'revoke') {
    const tk = texte(d.token, 2048); if (!tk) return refus('Jeton absent.');
    return versGoogle(GOOGLE_REVOQUER, { token: tk }, c);
  }
  return refus('Demande inconnue.');
}

// toute autre méthode : rien (le relais ne se consulte pas par une simple adresse)
export async function onRequest() { return refus('Méthode non admise.', 405); }
