/* ============ PHOTO OU SCAN PRIS DE BIAIS (0.226, chantier a) ============
   Une feuille photographiée à main levée ou passée de travers dans le scanner penche de quelques degrés : les lignes se chevauchent et la
   lecture en perd une partie. L'angle se cherche sur l'encre, comme le quart de tour (17ama) : quand la page est droite, ses lignes laissent
   entre elles des blancs francs ; l'angle qui rend ces blancs les plus nets est celui de la page. Au moindre doute (page déjà droite, peu
   d'encre, angle peu net, second angle presque aussi bon, haut et bas de page qui ne penchent pas pareil, recherche trop longue), rien ne
   bouge : l'image d'origine est lue. */
const HSL_BIAIS_MAX = 8; // degrés : au-delà, ce n'est plus « un peu de biais »
const HSL_BIAIS_LOIN = 15; // recherche plus large que ce qui est redressé : une page bien plus penchée est reconnue comme telle
const HSL_BIAIS_MIN = 0.7; // en dessous, la lecture se fait bien sans redresser
const HSL_BIAIS_MS = 500; // temps laissé à la recherche de l'angle, téléphone compris
const HSL_BIAIS_COTE = 900; // l'angle se cherche sur une petite copie de l'image
/** encre (1 = trait, 0 = papier, W × H) ; o : { temps() horloge en ms, budget en ms }
    → { deg, sur, motif, couche, ms } : deg = de combien la page penche vers la droite (sens des aiguilles d'une montre) ; motif : pourquoi on n'y
    touche pas ; couche : lignes verticales (page tournée d'un quart de tour) */
function hslBiais(encre, W, H, o) {
  const { temps, budget } = o || {}; const t0 = temps ? temps() : 0; const long = () => !!(temps && budget && temps() - t0 > budget);
  const fin = (deg, motif, couche) => ({ deg, sur: !motif, motif: motif || '', couche: !!couche, ms: temps ? Math.round(temps() - t0) : 0 });
  // les lignes peuvent être horizontales ou verticales : le sens où les blancs sont les plus nets est gardé
  const S = [false, true].map((couche) => hslBiaisSens(encre, W, H, couche, long)); if (S.some((x) => x === null)) return fin(0, 'trop long'); if (S[0].n < 600) return fin(0, 'peu d’encre');
  const [x, y] = S[0].force >= S[1].force ? S : [S[1], S[0]]; const { note, gros, couche } = x; const net = (z) => z.gros.reduce((m, v) => (v.t > m.t ? v : m)).deg;
  if (x.force < y.force * 1.2 && Math.abs(net(x) - net(y)) > 0.5) return fin(0, 'sens peu net', couche); // même angle dans les deux sens (bords de la feuille) : il est sûr
  const N = gros.slice(); const mieux = (c) => N.reduce((m, v) => (v[c] > m[c] ? v : m)); const centres = [...new Set(['t', 'a', 'b'].map((c) => mieux(c).deg))];
  for (const c of centres) for (let k = -4; k <= 4; k += 1) if (k) { if (long()) return fin(0, 'trop long', couche); N.push(note(c + k / 10)); }
  const m = mieux('t'); const deg = Math.round(m.deg * 10) / 10; const zero = gros.find((v) => v.deg === 0).t;
  if (Math.abs(deg) < HSL_BIAIS_MIN) return fin(deg, 'droite', couche); if (Math.abs(deg) > HSL_BIAIS_MAX) return fin(deg, 'trop penchée', couche);
  if (m.t < zero * 1.3 || x.force < 2) return fin(deg, 'angle peu net', couche);
  if (gros.some((v) => Math.abs(v.deg - m.deg) > 1.6 && v.t > m.t * 0.8)) return fin(deg, 'deux angles', couche);
  const a = mieux('a'); const b = mieux('b'); if (Math.min(a.a, b.b) > 0.1 * Math.max(a.a, b.b) && Math.abs(a.deg - b.deg) > 1.2) return fin(deg, 'page déformée', couche);
  return fin(deg, '', couche);
}
// netteté des blancs entre les lignes, angle par angle, pour un sens des lignes ; null : trop long
function hslBiaisSens(encre, W, H, couche, tropLong) {
  const long = couche ? H : W; const haut = couche ? W : H; const pas = Math.max(1, Math.round(Math.max(W, H) / HSL_BIAIS_COTE)); const mu = Math.round(long * 0.03); const mv = Math.round(haut * 0.03);
  // points d'encre, bords de l'image écartés (bord de la feuille, ombre du scanner) : u le long des lignes, v en travers
  const U = []; const V = []; for (let v = mv; v < haut - mv; v += pas) for (let u = mu; u < long - mu; u += pas) if (couche ? encre[u * W + v] : encre[v * W + u]) { U.push((u - long / 2) / pas); V.push((v - haut / 2) / pas); }
  const n = U.length; const d = Math.ceil((haut / pas) / 2 + Math.tan(((HSL_BIAIS_LOIN + 1) * Math.PI) / 180) * (long / pas) / 2) + 2; const A = new Float32Array(2 * d + 1); const B = new Float32Array(2 * d + 1);
  // moitié haute (a) et moitié basse (b) à part : une page photographiée en perspective ne penche pas pareil en haut et en bas
  const note = (deg) => { const k = Math.tan((deg * Math.PI) / 180) * (couche ? -1 : 1); A.fill(0); B.fill(0); for (let i = 0; i < n; i += 1) { const q = Math.round(V[i] - U[i] * k) + d; if (V[i] < 0) A[q] += 1; else B[q] += 1; }
    let a = 0; let b = 0; for (let i = 5; i < A.length; i += 1) { a += (A[i] + A[i - 1] + A[i - 2] - A[i - 3] - A[i - 4] - A[i - 5]) ** 2; b += (B[i] + B[i - 1] + B[i - 2] - B[i - 3] - B[i - 4] - B[i - 5]) ** 2; } return { deg, a, b, t: a + b }; };
  const gros = []; if (n >= 600) for (let g = -HSL_BIAIS_LOIN; g <= HSL_BIAIS_LOIN; g += 0.5) { if (tropLong()) return null; gros.push(note(g)); }
  const T = gros.map((v) => v.t).sort((v, w) => v - w); return { couche, n, note, gros, force: T.length ? T[T.length - 1] / Math.max(1, T[T.length >> 1]) : 0 };
}
