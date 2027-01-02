/* ============ CERTIFICAT BIO LU DANS TRACES (0.215.0-alpha.1) : Cloudflare Pages Function, site officiel ============
   Le certificat d'un opérateur bio est publié par la Commission européenne (base TRACES) en PDF, à une adresse faite de son numéro. Ce site
   ne permet pas à une autre page de le lire (aucun en-tête CORS) : ce relais va le chercher et le rend tel quel à Œnotrack.
     POST { ref: 'FR-BIO-10.250-0012345.2025.001' } → le PDF, ou { error, error_description }
   Il ne peut servir à rien d'autre :
   - une seule adresse, écrite ici ; la page ne donne qu'un numéro, contrôlé caractère par caractère — jamais une adresse ;
   - aucune redirection suivie ; aucun en-tête, cookie ni jeton du visiteur transmis à TRACES ;
   - réponse bornée (5 Mo) et rendue seulement si elle commence comme un PDF ; toujours téléchargée, jamais affichée comme une page du site ;
   - page du même site seulement, demande courte, nombre de demandes par adresse Internet limité (mémoire de la machine : un frein, pas un mur).
   Il ne garde rien et ne note rien. Aucun secret : une préversion (« branche.projet.pages.dev ») peut donc s'en servir, pour elle-même
   seulement (l'origine doit être la sienne), contrairement au relais de Google (google-jeton.js). */

const TRACES = 'https://webgate.ec.europa.eu/tracesnt/directory/publication/organic-operator/';
// pays, sorte, organisme (Espagne : communauté en plus), autorité, opérateur, année, rang — même forme que CB_REF_RE (src/16jwc-certif-bio.js)
const REF = /^[A-Z]{2}-(?:BIO|ÖKO|ØKO|EKO|ECO|ORG)-\d{2,3}(?:-[A-Z]{2,3})?\.\d{3}-\d{7}\.\d{4}\.\d{3}$/;
const TAILLE_DEMANDE = 512; const TAILLE_PDF = 5 * 1024 * 1024; const DELAI_MS = 20000;
const PERIODE_MS = 10 * 60 * 1000; const DEMANDES_MAX = 40; const ADRESSES_MAX = 5000;

const entetes = (type, plus) => ({ ...plus, 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cross-Origin-Resource-Policy': 'same-origin' });
const refus = (message, statut = 400, code = 'demande_refusee', plus = {}) => new Response(JSON.stringify({ error: code, error_description: message }), { status: statut, headers: entetes('application/json; charset=utf-8', plus) });

// seule une page du même site peut s'en servir (le navigateur envoie toujours « Origin » avec un POST)
function origineAdmise(request) {
  const origine = request.headers.get('Origin'); if (!origine) return false;
  const site = request.headers.get('Sec-Fetch-Site'); if (site && site !== 'same-origin') return false;
  try { return origine === new URL(request.url).origin; } catch (e) { return false; }
}
// demandes récentes par adresse Internet (mémoire de cette machine seulement) : { debut, n }
const recentes = new Map();
function compte(request) {
  const ip = request.headers.get('CF-Connecting-IP'); if (!ip) return null; const t = Date.now(); let c = recentes.get(ip);
  if (!c || t - c.debut > PERIODE_MS) {
    c = { debut: t, n: 0 }; recentes.delete(ip); recentes.set(ip, c);
    if (recentes.size > ADRESSES_MAX) { for (const [k, x] of recentes) if (t - x.debut > PERIODE_MS) recentes.delete(k); while (recentes.size > ADRESSES_MAX) recentes.delete(recentes.keys().next().value); }
  }
  c.n += 1; return c;
}
// corps lu morceau par morceau : arrêté dès qu'il dépasse la borne, quelle que soit la taille annoncée ; null = trop gros
async function lireBorne(r) {
  if (Number(r.headers.get('Content-Length') || 0) > TAILLE_PDF) return null;
  if (!r.body) return new Uint8Array(0);
  const L = []; let n = 0; const lecteur = r.body.getReader();
  for (;;) {
    const { done, value } = await lecteur.read(); if (done) break;
    n += value.length; if (n > TAILLE_PDF) { try { await lecteur.cancel(); } catch (e) { /* déjà coupé */ } return null; }
    L.push(value);
  }
  const u = new Uint8Array(n); let i = 0; L.forEach((x) => { u.set(x, i); i += x.length; }); return u;
}

export async function onRequestPost({ request }) {
  // 1.0.0-beta.2 : l'origine d'abord — une demande venue d'un autre site est refusée sans compter pour l'adresse du visiteur
  if (!origineAdmise(request)) return refus('Origine non admise.', 403);
  const c = compte(request);
  if (c && c.n > DEMANDES_MAX) return refus('Trop de demandes : réessayez dans quelques minutes.', 429, 'trop_de_demandes', { 'Retry-After': String(Math.max(1, Math.ceil((c.debut + PERIODE_MS - Date.now()) / 1000))) });
  if (Number(request.headers.get('Content-Length') || 0) > TAILLE_DEMANDE) return refus('Demande trop longue.', 413);
  let d; try { const t = await request.text(); if (t.length > TAILLE_DEMANDE) return refus('Demande trop longue.', 413); d = JSON.parse(t); } catch (e) { return refus('Demande illisible.'); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return refus('Demande illisible.');
  const ref = typeof d.ref === 'string' && d.ref.length <= 60 ? d.ref.normalize('NFC') : '';
  if (!REF.test(ref)) return refus('Numéro de certificat invalide.', 400, 'numero_invalide');
  let r; let u;
  try {
    // « Accept-Language: fr » : TRACES rend le certificat dans cette langue
    r = await fetch(`${TRACES}${encodeURIComponent(ref)}.pdf`, { method: 'GET', redirect: 'manual', headers: { Accept: 'application/pdf', 'Accept-Language': 'fr' }, signal: AbortSignal.timeout(DELAI_MS) });
    if (r.status === 404 || r.status === 410) return refus('Aucun certificat publié sous ce numéro.', 404, 'introuvable');
    if (r.status !== 200) return refus('TRACES ne répond pas comme prévu.', 502, 'traces');
    u = await lireBorne(r);
  } catch (e) { return refus('TRACES ne répond pas.', 502, 'traces'); }
  if (!u) return refus('Document trop volumineux.', 502, 'traces');
  if (u.length < 5 || String.fromCharCode(u[0], u[1], u[2], u[3], u[4]) !== '%PDF-') return refus('TRACES n’a pas rendu un certificat.', 502, 'traces');
  return new Response(u, { status: 200, headers: entetes('application/pdf', { 'Content-Disposition': 'attachment; filename="certificat-bio.pdf"', 'Content-Security-Policy': "default-src 'none'; sandbox" }) });
}

// toute autre méthode : rien (le relais ne se consulte pas par une simple adresse)
export async function onRequest() { return refus('Méthode non admise.', 405); }
