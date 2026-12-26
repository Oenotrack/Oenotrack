/* ============ NOMS DE PERSONNES GARDÉS SUR CET APPAREIL (0.205.0-alpha.1, audit L1-10 / L3a-15) ============
   Trois réglages de l'appareil portaient en clair un nom, un identifiant ou une adresse, même avec le coffre : dernier identifiant de
   connexion (« oenotrack-identifiant »), compte du service de stockage (champs compte et compteAttente de « oenotrack-cloud ») et choix de
   fiche des dégustateurs invités (clés « n:<nom> » de « oenotrack-degustation-niveau »).
   Coffre ouvert : ils sont rangés dans le secret « personnesIci » = { ident?, compte?, compteAttente?, degustateurs? }. La copie en clair,
   laissée par une version antérieure ou réécrite par elle, est reprise (elle est la plus récente) puis effacée.
   Sans coffre (page en http) : comme avant, dit dans Paramètres. */
const PERSONNES_SECRET = 'personnesIci'; const PERSONNES_CLOUD = ['compte', 'compteAttente']; const DERNIER_IDENT_KEY = 'oenotrack-identifiant';
const personnesCoffre = () => typeof coffrePret === 'function' && coffrePret();
const personnesIci = () => ({ ...(coffreSecret(PERSONNES_SECRET) || {}) });
function personnesIciEcrire(patch) {
  const av = personnesIci(); const ap = { ...av, ...patch }; Object.keys(ap).forEach((k) => { if (ap[k] == null || ap[k] === '' || (typeof ap[k] === 'object' && !Object.keys(ap[k]).length)) delete ap[k]; });
  if (JSON.stringify(av) === JSON.stringify(ap)) return true;
  return coffreSecretEcrire(PERSONNES_SECRET, Object.keys(ap).length ? ap : null);
}
// dernier identifiant de connexion
function dernierIdent() {
  try {
    const v = window.localStorage.getItem(DERNIER_IDENT_KEY); if (!personnesCoffre()) return v || '';
    if (v !== null) { if (v) personnesIciEcrire({ ident: v }); window.localStorage.removeItem(DERNIER_IDENT_KEY); }
    return personnesIci().ident || '';
  } catch (e) { return ''; }
}
function dernierIdentEcrire(v) {
  try { if (personnesCoffre()) { personnesIciEcrire({ ident: v || '' }); window.localStorage.removeItem(DERNIER_IDENT_KEY); } else window.localStorage.setItem(DERNIER_IDENT_KEY, v || ''); } catch (e) { /* ignoré */ }
}
// état de la synchronisation : nom et adresse du compte du service à part
function personnesCloudReunir(x) {
  if (!personnesCoffre() || !x || typeof x !== 'object') return x; const clair = PERSONNES_CLOUD.filter((k) => x[k]);
  if (clair.length) { const p = {}; clair.forEach((k) => { p[k] = x[k]; }); personnesIciEcrire(p); return x; }
  if (!x.fournisseur && !personnesIci().compteAttente) return x; const P = personnesIci(); const o = { ...x }; PERSONNES_CLOUD.forEach((k) => { if (P[k]) o[k] = P[k]; }); return o;
}
function personnesCloudSeparer(x) {
  if (!personnesCoffre() || !x || typeof x !== 'object') return x; const p = {}; const o = { ...x }; PERSONNES_CLOUD.forEach((k) => { p[k] = x[k] || null; delete o[k]; }); personnesIciEcrire(p); return o;
}
// choix de fiche par dégustateur : les clés « n:<nom> » (invités sans compte) à part
function personnesDegustReunir(o) {
  if (!personnesCoffre()) return o; const N = Object.keys(o || {}).filter((k) => k.startsWith('n:')); const P = personnesIci().degustateurs || {}; if (!N.length) return { ...o, ...P };
  const D = { ...P }; N.forEach((k) => { D[k] = o[k]; }); personnesIciEcrire({ degustateurs: D }); return { ...o, ...D };
}
function personnesDegustSeparer(o) {
  if (!personnesCoffre()) return o; const D = {}; const r = {}; Object.keys(o || {}).forEach((k) => { if (k.startsWith('n:')) D[k] = o[k]; else r[k] = o[k]; }); personnesIciEcrire({ degustateurs: D }); return r;
}
// au démarrage, coffre ouvert : ce qui est encore en clair est repris tout de suite (68y)
function personnesIciMigrer() {
  if (!personnesCoffre()) return false; const lire = (k) => { try { return JSON.parse(window.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }; const ecrire = (k, v) => { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* la prochaine fois */ } };
  dernierIdent(); let n = 0;
  const C = lire('oenotrack-cloud'); if (C && typeof C === 'object' && PERSONNES_CLOUD.some((k) => C[k])) { const o = personnesCloudReunir(C); ecrire('oenotrack-cloud', personnesCloudSeparer(o)); n += 1; }
  const D = lire(FT_NIVEAU_CLE); if (D && typeof D === 'object' && Object.keys(D).some((k) => k.startsWith('n:'))) { ecrire(FT_NIVEAU_CLE, personnesDegustSeparer(personnesDegustReunir(D))); n += 1; }
  return n > 0;
}
// réinitialisation à vide : identifiant et dégustateurs oubliés (le compte du service reste tant que l'appareil y est connecté)
function personnesIciOublier() { if (personnesCoffre() && coffreSecret(PERSONNES_SECRET)) personnesIciEcrire({ ident: '', degustateurs: null }); }
