/* ============ SIGNALER UN PROBLÈME — ENVOI ET LISTES DE L'APPAREIL (0.220.0-alpha.1) ============
   Règles : 18c-signalement.js. Un signalement ne part que sur un geste de la personne, vers le relais du site ; sans relais, hors ligne ou en cas de
   refus, il est gardé sur l'appareil (secret « signalements » du coffre, chiffré ; sans coffre : localStorage) et n'est envoyé plus tard qu'après
   son accord. suivi.json est lu quand la page « Problèmes connus » s'ouvre ; sa dernière copie sert hors ligne. */
const SIG_CLE = 'oenotrack-signalements'; const SIG_SUIVI_CLE = 'oenotrack-suivi'; const SIG_SECRET = 'signalements'; const SIG_DELAI_MS = 40000; const SIG_SUIVI_DELAI_MS = 15000;
const SIG_GARDE_IMAGE_MAX = 900 * 1024; // caractères : au-delà, l'image n'est pas gardée avec un signalement en attente (place de l'appareil)
const sigCoffre = () => typeof coffrePret === 'function' && coffrePret();
function sigStockLire() {
  let ls = null; try { ls = JSON.parse(window.localStorage.getItem(SIG_CLE) || 'null'); } catch (e) { ls = null; }
  if (!sigCoffre()) return sigNorm(ls); const c = sigNorm(coffreSecret(SIG_SECRET)); if (!ls) return c;
  // écrit sans coffre (écran d'erreur d'avant l'ouverture) : réuni dans le coffre
  const l = sigNorm(ls); const o = sigNorm({ envoyes: [...l.envoyes.filter((x) => !c.envoyes.some((y) => y.n === x.n)), ...c.envoyes], attente: [...c.attente, ...l.attente.filter((x) => !c.attente.some((y) => y.charge.cle === x.charge.cle))] });
  if (sigStockEcrire(o)) { try { window.localStorage.removeItem(SIG_CLE); } catch (e) { /* relu la prochaine fois */ } } return o;
}
function sigStockEcrire(o) {
  const vide = !o.envoyes.length && !o.attente.length;
  try { if (sigCoffre()) return coffreSecretEcrire(SIG_SECRET, vide ? null : o) !== false; if (vide) window.localStorage.removeItem(SIG_CLE); else window.localStorage.setItem(SIG_CLE, JSON.stringify(o)); return true; } catch (e) { return false; }
}
const sigPrevenir = () => { try { window.dispatchEvent(new Event('oenotrack-signalements')); } catch (e) { /* ignoré */ } };
const sigCleNeuve = () => { const u = new Uint8Array(16); crypto.getRandomValues(u); return Array.from(u).map((x) => x.toString(16).padStart(2, '0')).join(''); };

/* ---------- relais du site ---------- */
function sigRelaisUrl() {
  const c = CLOUD_CONFIG_FICHIER && typeof CLOUD_CONFIG_FICHIER === 'object' ? CLOUD_CONFIG_FICHIER.signalement : null; const r = gdRelaisChemin(c && typeof c === 'object' ? c.relais : ''); if (!r || typeof window === 'undefined' || !window.location || !/^https?:$/.test(window.location.protocol)) return '';
  try { const u = new URL(r, window.location.href); return u.origin === window.location.origin ? u.href : ''; } catch (e) { return ''; }
}
async function sigDemander(corps, delai) {
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null; const t = ac ? setTimeout(() => ac.abort(), delai || SIG_DELAI_MS) : null;
  try { const r = await fetch(sigRelaisUrl(), { method: 'POST', credentials: 'omit', redirect: 'error', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps), ...(ac ? { signal: ac.signal } : {}) }); const s = await r.text(); let j = {}; try { j = JSON.parse(s.slice(0, 4000)) || {}; } catch (e) { /* page de l'hébergeur */ } return { statut: r.status, j }; } finally { if (t) clearTimeout(t); }
}
// l'envoi direct est-il possible ? 'pret' | 'secours' (site sans relais, relais sans réglage, fichier ouvert seul) | 'horsligne' — rien de la personne ne part
async function sigEtat() {
  if (typeof navigator !== 'undefined' && navigator && navigator.onLine === false) return 'horsligne';
  if (!sigRelaisUrl()) { if (typeof window === 'undefined' || !/^https?:$/.test(window.location.protocol)) return 'secours'; try { await cloudConfigAttendre(() => !!sigRelaisUrl()); } catch (e) { return 'horsligne'; } if (!sigRelaisUrl()) return 'secours'; }
  try { const x = await sigDemander({ demande: 'etat' }, 12000); return x.statut === 200 && x.j.pret === true ? 'pret' : 'secours'; } catch (e) { return typeof navigator !== 'undefined' && navigator.onLine === false ? 'horsligne' : 'secours'; }
}
const SIG_REFUS = 'Le signalement n’a pas pu partir. Il est gardé sur cet appareil : réessayez plus tard, copiez-le ou ouvrez votre messagerie.';
const SIG_REFUS_ATTENTE = 'Trop de signalements envoyés : le vôtre est gardé sur cet appareil, réessayez plus tard.';
const SIG_INCERTAIN = 'La connexion s’est coupée pendant l’envoi : le signalement est peut-être arrivé. Il est gardé ici ; renvoyé, il porte le même numéro.';
// envoi d'un signalement → okr({ numero }) ou fail(message, { garder: bool, champ? })
async function sigEnvoyer(charge) {
  if (!sigRelaisUrl()) return fail(SIG_REFUS, { garder: true }); let x; try { x = await sigDemander(charge); } catch (e) { return fail(SIG_INCERTAIN, { garder: true }); }
  if (x.statut === 200 && x.j.ok === true && SIG_NUMERO_RE.test(x.j.numero || '')) return okr({ numero: x.j.numero });
  if (x.statut === 429) return fail(SIG_REFUS_ATTENTE, { garder: true }); if (x.j.error === 'incertain') return fail(SIG_INCERTAIN, { garder: true });
  if (x.statut === 400 && ['fait', 'email', 'image'].includes(x.j.champ)) return fail(x.j.champ === 'email' ? 'Adresse e-mail incorrecte : corrigez-la ou laissez le champ vide.' : x.j.champ === 'image' ? 'Cette image n’est pas acceptée : retirez-la ou choisissez-en une autre.' : 'Dites en quelques mots ce qui s’est passé.', { champ: x.j.champ });
  return fail(SIG_REFUS, { garder: true });
}
// gardé sur l'appareil → okr({ sansImage }) ; image trop lourde ou place refusée : gardé sans elle, et dit
function sigMettreEnAttente(charge) {
  const essai = (c) => { const r = sigGarder(sigStockLire(), c, new Date().toISOString()); if (!r.ok) return r; return JSON.stringify(r.o.attente).length <= SIG_GARDE_IMAGE_MAX && sigStockEcrire(r.o) ? okr() : null; };
  let r = essai(charge); if (r) { sigPrevenir(); return r.ok ? okr({ sansImage: false }) : r; } if (!charge.image) return fail('Ce signalement n’a pas pu être gardé sur cet appareil : copiez-le.');
  const c = { ...charge }; delete c.image; r = essai(c); sigPrevenir(); return r && r.ok ? okr({ sansImage: true }) : r || fail('Ce signalement n’a pas pu être gardé sur cet appareil : copiez-le.');
}
function sigNoterEnvoye(charge, numero) { const ok = sigStockEcrire(sigEnvoye(sigStockLire(), charge, numero, new Date().toISOString())); sigPrevenir(); return ok; }

/* ---------- problèmes connus ---------- */
const sigSuiviGarde = () => { try { const g = JSON.parse(window.localStorage.getItem(SIG_SUIVI_CLE) || 'null'); const r = g && suiviLire(g.j); return r && r.ok ? { ...r, luLe: g.le || '' } : null; } catch (e) { return null; } };
// → { suivi | null, frais (lu à l'instant) } ; panne, ou fichier ouvert seul : la dernière copie de l'appareil
async function sigSuiviCharger() {
  const garde = () => ({ suivi: sigSuiviGarde(), frais: false }); if (typeof window === 'undefined' || !/^https?:$/.test(window.location.protocol) || cloudIntegre()) return garde();
  try {
    const o = { cache: 'no-store', credentials: 'omit' }; if (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) o.signal = AbortSignal.timeout(SIG_SUIVI_DELAI_MS);
    const r = await fetch('suivi.json', o); if (!r.ok) return garde(); const s = await r.text(); if (s.length > SUIVI_OCTETS_MAX) return garde(); const j = JSON.parse(s); const x = suiviLire(j); if (!x.ok) return garde();
    const le = new Date().toISOString(); try { window.localStorage.setItem(SIG_SUIVI_CLE, JSON.stringify({ le, j })); } catch (e) { /* pas de copie : relu la prochaine fois */ } return { suivi: { ...x, luLe: le }, frais: navigator.onLine !== false };
  } catch (e) { return garde(); }
}
