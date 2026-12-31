/* ============ RECHERCHE DES GUIDES EN MOTS SIMPLES (0.203.0-alpha.1, audit n° 5, L6b-06) ============
   « j'ai cassé des bouteilles », « ajouter un salarié », « mot de passe oublié » ne trouvaient rien : il fallait les mots exacts du guide.
   La recherche lit maintenant :
   - sans les petits mots (« j'ai », « des », « faire », « comment »…) ;
   - les mots de la même famille (pluriel, « sulfiter » / « sulfitage ») ;
   - des mots courants (RECH_SYNONYMES : « bouteille » → flacon, « soufre » → sulfitage) ;
   - une faute légère, seulement quand le mot tapé n'existe nulle part ;
   et garde un guide qui répond à plus de la moitié des mots. Tout est dans le code : rien dans la base, rien d'envoyé. */
// petits mots et mots courants : RECH_VIDES, RECH_SYNONYMES (16zazi-recherche-guides-donnees.js)
const RECH_DECOUPES = new Map(); // textes des guides déjà découpés (une frappe ne relit pas tout)
function rechDecouper(s) {
  const k = String(s || ''); const v = RECH_DECOUPES.get(k); if (v) return v; const L = norm(k).replace(/₂/g, '2').replace(/œ/g, 'oe').split(/[^a-z0-9]+/).filter(Boolean);
  if (k.length > 20) { if (RECH_DECOUPES.size > 6000) RECH_DECOUPES.clear(); RECH_DECOUPES.set(k, L); } return L;
}
// pluriel retiré ; deux mots de la même famille : même début, sur les trois quarts du plus court (au moins 5 lettres)
const rechSing = (m) => (m.length > 3 && /[sx]$/.test(m) ? m.slice(0, -1) : m);
function rechFamille(a, b) {
  const x = rechSing(a); const y = rechSing(b); if (x === y) return true; const court = Math.min(x.length, y.length); if (court < 5) return false;
  let n = 0; while (n < court && x[n] === y[n]) n += 1; return n >= 5 && n >= court * 0.75;
}
// nombre de fautes entre deux mots (lettre oubliée, ajoutée, changée ou deux lettres inversées), arrêté au-delà de max
function rechFautes(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1; const D = [];
  for (let i = 0; i <= a.length; i += 1) { D[i] = [i]; let bas = i; for (let j = 1; j <= b.length; j += 1) {
    if (i === 0) { D[0][j] = j; bas = 0; continue; }
    let v = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, D[i - 2][j - 2] + 1);
    D[i][j] = v; bas = Math.min(bas, v); } if (bas > max) return max + 1; }
  return D[a.length][b.length];
}
const RECH_POIDS = [10, 6, 4, 1.5]; // titre, mots-clés, résumé, texte des étapes
const RECH_CHAMPS = (g) => [[g.titre], [g.mots], [g.resume], (g.etapes || []).flatMap((e) => [e.titre, e.texte])];
// guides qui répondent à la recherche, du plus proche au plus lointain ; t = traduction de l'interface ; rangMax 1 : sans le texte des étapes
function guidesRecherche(L, q, t, rangMax) {
  const bruts = uniq(rechDecouper(q)); const mots = bruts.filter((m) => !RECH_VIDES.has(m) && (m.length > 1 || /\d/.test(m)));
  if (!bruts.length) return L; if (!mots.length) return [];
  const tr = typeof t === 'function' ? t : null; const nCh = rangMax === undefined ? 4 : rangMax >= 2 ? 4 : 3;
  const index = L.map((g) => RECH_CHAMPS(g).slice(0, nCh).map((T) => { const S = T.filter(Boolean); const x = S.concat(tr ? S.map((y) => tr(y)) : []); const M = uniq(x.flatMap(rechDecouper)); return { M, txt: ` ${M.join(' ')} ` }; }));
  const vocab = new Set(index.flatMap((I) => I.flatMap((c) => c.M))); RECH_SYNONYMES.forEach(([de]) => de.forEach((x) => vocab.add(x))); const V = [...vocab];
  // un mot tapé → ses formes : [mot, force] (lui-même, mots courants équivalents, sinon les mots connus à une ou deux fautes près)
  const formes = mots.map((m) => {
    const F = [[m, 1]]; const syn = (x, f) => RECH_SYNONYMES.forEach(([de, vers]) => { if (de.some((y) => y === x || rechSing(y) === rechSing(x) || (x.length >= 6 && rechFamille(x, y)))) vers.forEach((v) => F.push([v, f])); }); syn(m, 0.8);
    if (m.length >= 5 && !V.some((v) => v.includes(m) || rechFamille(v, m))) { const max = m.length >= 9 ? 2 : 1; let mieux = max; let P = [];
      V.forEach((v) => { if (v[0] !== m[0] || v.length < 4) return; const n = rechFautes(m, v, mieux); if (n < mieux) { mieux = n; P = [v]; } else if (n === mieux) P.push(v); });
      P.slice(0, 6).forEach((v) => { F.push([v, 0.7]); syn(v, 0.6); }); }
    return F;
  });
  const note = (c, m) => (c.M.includes(m) ? 1 : c.M.some((x) => rechSing(x) === rechSing(m)) ? 0.95 : m.length >= 3 && c.M.some((x) => x.startsWith(m)) ? 0.8 : c.M.some((x) => rechFamille(x, m)) ? 0.75 : m.length >= 4 && c.txt.includes(m) ? 0.4 : 0);
  const notes = formes.map((F) => index.map((I) => { let best = 0; let aussi = 0; I.forEach((c, k) => { const v = F.reduce((a, [m, f]) => Math.max(a, f * note(c, m)), 0) * RECH_POIDS[k]; if (v > 0) aussi += 1; best = Math.max(best, v); }); return best > 0 ? best + 0.3 * (aussi - 1) : 0; }));
  // un mot présent dans presque tous les guides (« cuve », « lot ») compte moins qu'un mot rare
  const rare = notes.map((N) => Math.log(1 + L.length / Math.max(1, N.filter(Boolean).length)) / Math.log(1 + L.length));
  // un tel mot n'est pas exigé non plus, sauf si la recherche n'a que des mots de ce genre
  const courant = notes.map((N) => N.filter(Boolean).length > L.length * 0.3); const exige = courant.every(Boolean) ? courant.map(() => true) : courant.map((x) => !x); const nExige = exige.filter(Boolean).length;
  const R = L.map((g, i) => { const V1 = notes.map((N) => N[i]); return { g, i, n: V1.filter((v, k) => v > 0 && exige[k]).length, total: V1.reduce((a, v, k) => a + v * rare[k], 0) }; })
    .filter((x) => x.n * 2 > nExige).sort((a, b) => b.total - a.total || b.n - a.n || a.i - b.i);
  // les guides très loin du meilleur ne sont pas montrés quand la recherche a plusieurs mots
  const haut = R.length ? R[0].total : 0; return R.filter((x) => mots.length < 2 || x.total >= haut * 0.3).map((x) => x.g);
}

/* ---------- quatre guides demandés tous les jours ---------- */
