/* ============ CERTIFICATION BIO — DEMANDES AUX SERVICES OFFICIELS (0.215.0-alpha.1) ============
   Moteur : 16jwc. Une demande ne part que sur un geste de la personne (« Vérifier », « Tout vérifier », « Lire le certificat officiel »).
   - Agence Bio : appel direct de l'annuaire public (GET, sans cookie, sans adresse de la page), une seule donnée à la fois : le n° bio, sinon
     le SIRET, sinon le nom ;
   - TRACES : le n° du certificat, par le relais du site (config.json › traces.relais, functions/api/certificat-bio.js). Fichier ouvert seul ou
     site sans relais : le lien officiel seulement.
   Une panne ne fait rien perdre : rien n'est écrit dans la base ici. */
const CB_DELAI_MS = 20000; const CB_REPONSE_MAX = 2 * 1024 * 1024; const CB_PDF_MAX = 5 * 1024 * 1024;
const CB_HORS_LIGNE = 'Pas de connexion Internet : rien n’a été vérifié, rien n’est perdu. Réessayez plus tard.';
const cbHorsLigne = () => typeof navigator !== 'undefined' && navigator && navigator.onLine === false;
// réponse lue morceau par morceau, arrêtée au-delà de la borne ; lève { reseau } (pas de réponse) ou { gros }
async function cbHttp(url, opts, max) {
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null; const w = typeof window !== 'undefined' ? window : {};
  const t = ac ? setTimeout(() => ac.abort(), w.__cbDelaiMs || CB_DELAI_MS) : null;
  try {
    const r = await fetch(url, { ...opts, cache: 'no-store', referrerPolicy: 'no-referrer', ...(ac ? { signal: ac.signal } : {}) });
    if (num(r.headers && r.headers.get && r.headers.get('Content-Length')) > max) throw { gros: true };
    if (!r.body || !r.body.getReader) { const u = new Uint8Array(await r.arrayBuffer()); if (u.length > max) throw { gros: true }; return { r, u }; }
    const L = []; let n = 0; const lecteur = r.body.getReader();
    for (;;) { const x = await lecteur.read(); if (x.done) break; n += x.value.length; if (n > max) { try { await lecteur.cancel(); } catch (e) { /* déjà coupé */ } throw { gros: true }; } L.push(x.value); }
    const u = new Uint8Array(n); let i = 0; L.forEach((x) => { u.set(x, i); i += x.length; }); return { r, u };
  } catch (e) { throw e && e.gros ? e : { reseau: true }; } finally { if (t) clearTimeout(t); }
}

/* ---------- Agence Bio ---------- */
async function cbAgenceDemander(cle, valeur) {
  const url = cbAgenceUrl(cle, valeur); if (!url) return fail('Indiquez le SIRET ou le nom de l’opérateur.'); if (cbHorsLigne()) return fail(CB_HORS_LIGNE, { reseau: true });
  let x; try { x = await cbHttp(url, { method: 'GET', credentials: 'omit', redirect: 'error', headers: { Accept: 'application/json' } }, CB_REPONSE_MAX); } catch (e) { return e && e.gros ? fail('Réponse de l’Agence Bio illisible : réessayez plus tard.') : fail('L’Agence Bio ne répond pas : rien n’a été vérifié. Réessayez plus tard.', { reseau: true }); }
  if (x.r.status === 404) return okr({ operateurs: [], total: 0 }); if (x.r.status === 429) return fail('L’Agence Bio limite le nombre de demandes : réessayez dans quelques minutes.', { reseau: true, attente: true });
  if (!x.r.ok) return fail('L’Agence Bio ne répond pas : rien n’a été vérifié. Réessayez plus tard.', { reseau: true });
  let j; try { j = JSON.parse(new TextDecoder('utf-8').decode(x.u)); } catch (e) { return fail('Réponse de l’Agence Bio illisible : réessayez plus tard.'); } return cbAgenceLire(j);
}
// n° bio, puis SIRET, puis nom : arrêt à la première demande qui trouve quelqu'un → { operateurs, total, par, sur (opérateur sûr ou null) }
async function cbAgenceChercher(db, domaine, id, saisie) {
  const D = cbDemandes(db, domaine, id, saisie); if (!D.length) return fail('Indiquez le SIRET ou le nom de l’opérateur.'); const val = (k) => (D.find((x) => x.cle === k) || {}).valeur || '';
  for (const d of D) {
    const r = await cbAgenceDemander(d.cle, d.valeur); if (!r.ok) return r;
    if (r.operateurs.length) { const c = cbChoisir(r.operateurs, { numeroBio: val('numeroBio'), siret: val('siret') }); return okr({ operateurs: cbRanger(r.operateurs, val('q')), total: r.total, par: d.cle, sur: c.operateur }); }
  }
  return okr({ operateurs: [], total: 0, par: D[D.length - 1].cle, sur: null });
}
const cbPause = (ms) => new Promise((ok) => { setTimeout(ok, ms); });

/* ---------- TRACES, par le relais du site ---------- */
function cbRelaisUrl() {
  const r = gdRelaisChemin(cloudConfig().traces.relais); if (!r || typeof window === 'undefined' || !window.location || !/^https?:$/.test(window.location.protocol)) return '';
  try { return new URL(r, window.location.href).href; } catch (e) { return ''; }
}
// le relais est-il annoncé par ce site ? (config.json attendu ; jamais une demande au relais)
async function cbRelaisPret() { if (cbRelaisUrl()) return true; if (typeof window === 'undefined' || !/^https?:$/.test(window.location.protocol)) return false; try { return await cloudConfigAttendre(() => !!cbRelaisUrl()); } catch (e) { return false; } }
const CB_SANS_RELAIS = 'Ce site ne peut pas lire le certificat à votre place : ouvrez-le dans TRACES, puis joignez-le ici.';
async function cbCertificatDemander(ref) {
  const n = cbRefNorm(ref); if (!n) return fail(cbRefErreur(ref), { champ: 'cbRef' }); if (cbHorsLigne()) return fail(CB_HORS_LIGNE, { reseau: true }); if (!(await cbRelaisPret())) return fail(CB_SANS_RELAIS, { relais: true });
  let x; try { x = await cbHttp(cbRelaisUrl(), { method: 'POST', credentials: 'same-origin', redirect: 'error', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: n }) }, CB_PDF_MAX); } catch (e) { return fail('TRACES ne répond pas : réessayez plus tard, ou ouvrez le certificat dans TRACES.', { reseau: true }); }
  if (x.r.ok && x.u.length > 4 && String.fromCharCode(x.u[0], x.u[1], x.u[2], x.u[3], x.u[4]) === '%PDF-') return okr({ ref: n, octets: x.u });
  let j = {}; try { j = JSON.parse(new TextDecoder('utf-8').decode(x.u)) || {}; } catch (e) { /* page d'erreur de l'hébergeur */ }
  if (j.error === 'introuvable') return fail('Aucun certificat publié sous ce numéro : vérifiez-le (année et rang à la fin).', { champ: 'cbRef', introuvable: true });
  if (j.error === 'trop_de_demandes') return fail('Trop de demandes : réessayez dans quelques minutes.', { attente: true });
  if (x.r.status === 404 || x.r.status === 405) return fail(CB_SANS_RELAIS, { relais: true });
  return fail('TRACES ne répond pas : réessayez plus tard, ou ouvrez le certificat dans TRACES.', { reseau: true });
}
