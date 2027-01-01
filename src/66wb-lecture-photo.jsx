/* ============ PHOTO OU SCAN D'UN BULLETIN D'EAU OU D'UNE ATTESTATION : TEXTE LU SUR L'APPAREIL (0.224, chantier b) ============
   Reconnaissance de caractères déjà livrée avec l'application (Tesseract, 57-jauge) : l'image ne quitte jamais l'appareil. L'éclairage d'une
   photo n'est pas égal : l'encre se juge ici par rapport à son voisinage, avant l'effacement des traits du tableau (nettoyerScan). */
const HSL_SCAN_PAGES = 3; const HSL_SCAN_COTE = 2600;
// encre = nettement plus sombre que la moyenne de son voisinage → noir sur blanc
function hslContraste(canvas) {
  const W = canvas.width; const H = canvas.height; const ctx = canvas.getContext('2d', { willReadFrequently: true }); const img = ctx.getImageData(0, 0, W, H); const d = img.data;
  const S = new Float64Array((W + 1) * (H + 1)); const G = new Uint8ClampedArray(W * H);
  for (let y = 0; y < H; y += 1) { let l = 0; for (let x = 0; x < W; x += 1) { const i = (y * W + x) * 4; const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; G[y * W + x] = g; l += g; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + l; } }
  const r = Math.max(12, Math.round(Math.min(W, H) / 60));
  for (let y = 0; y < H; y += 1) {
    const y0 = Math.max(0, y - r); const y1 = Math.min(H, y + r + 1);
    for (let x = 0; x < W; x += 1) { const x0 = Math.max(0, x - r); const x1 = Math.min(W, x + r + 1); const m = (S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0]) / ((x1 - x0) * (y1 - y0));
      const v = G[y * W + x] < m * 0.82 ? 0 : 255; const i = (y * W + x) * 4; d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255; }
  }
  ctx.putImageData(img, 0, 0); return canvas;
}
// une petite image est agrandie, une grande réduite : la lecture se fait bien vers 2 600 points
async function hslImageCanvas(file) {
  const c = await imageCanvas(file); const k = HSL_SCAN_COTE / Math.max(c.width, c.height); if (k > 0.95 && k < 1.1) return c; const z = Math.min(k, 2);
  const o = document.createElement('canvas'); o.width = Math.round(c.width * z); o.height = Math.round(c.height * z); const x = o.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height); c.width = 0; return o;
}
// 0.225 : page tournée d'un ou de plusieurs quarts de tour vers la droite (copie : l'image du document ne change pas)
function hslTourner(canvas, quarts) {
  const o = document.createElement('canvas'); const droit = quarts % 2 === 0; o.width = droit ? canvas.width : canvas.height; o.height = droit ? canvas.height : canvas.width;
  const x = o.getContext('2d', { willReadFrequently: true }); x.translate(o.width / 2, o.height / 2); x.rotate((quarts * Math.PI) / 2); x.drawImage(canvas, -canvas.width / 2, -canvas.height / 2); return o;
}
function hslSensCanvas(canvas) { const W = canvas.width; const H = canvas.height; const d = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data; const E = new Uint8Array(W * H); for (let i = 0; i < E.length; i += 1) E[i] = d[i * 4] < 128 ? 1 : 0; return hslSensLignes(E, W, H); }
// 0.226 : page un peu de biais redressée d'abord (66wd) ; si elle ne se lit pas mieux ainsi, l'image d'origine est lue
const hslOcrPage = async (canvas, n) => {
  const droite = hslRedresser(canvas); if (droite === canvas) return hslOcrCanvas(canvas, n); const texte = await hslOcrCanvas(droite, n); if (hslOcrNote(texte) > HSL_NOTE_FAIBLE) { canvas.width = 0; return texte; }
  const avant = await hslOcrCanvas(canvas, n); return hslOcrNote(avant) > hslOcrNote(texte) ? avant : texte;
};
const hslOcrCanvas = async (canvas, n) => {
  const net = hslContraste(canvas); const lire = async (q) => { const c = hslTourner(net, q); const p = await ocrCanvas(nettoyerScan(c), n, 1); c.width = 0; return hslOcrPropre(fdsTexteDePages([p])); };
  const r = await hslLireRedresse(lire, hslSensCanvas(net)); canvas.width = 0; return r.texte;
};
// → texte lu, ou '' (image illisible, fichier d'un autre type, module injoignable) ; onEtape(texte) : où en est la lecture ; encore() : écran toujours ouvert
async function hslScanTexte(file, onEtape, encore) {
  let texte = '';
  if (estImage(file)) { onEtape('Photo : reconnaissance du texte (la première fois, le module de lecture se télécharge)…'); texte = await hslOcrPage(await hslImageCanvas(file), 1); }
  else if (estPdf(file)) {
    texte = await pdfAvecDocument(file, async (doc) => {
      const T = []; const max = Math.min(doc.numPages, HSL_SCAN_PAGES);
      for (let i = 1; i <= max; i += 1) { if (!encore()) break; onEtape(`Scan : reconnaissance du texte, page ${i} / ${max} (la première fois, le module de lecture se télécharge)…`); const r = await renduPage(await doc.getPage(i), 230); T.push(await hslOcrPage(r.canvas, i)); }
      return T.join('\n');
    });
  }
  texte = hslOcrPropre(texte); return hslOcrLisible(texte) ? texte : '';
}
