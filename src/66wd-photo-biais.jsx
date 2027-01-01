/* ============ PAGE REDRESSÉE AVANT LA LECTURE (0.226, chantier a) ============
   L'angle est cherché par 17amb sur une petite copie ; l'image n'est tournée que s'il est sûr. Copie seulement : le document joint ne change
   jamais, et rien ne quitte l'appareil. */
const HSL_BIAIS_DERNIER = { deg: 0, sur: false, motif: '', ms: 0 }; // dernier angle cherché (essais, relevé du temps)
function hslBiaisCanvas(canvas) {
  const t0 = performance.now(); const k = Math.min(1, HSL_BIAIS_COTE / Math.max(canvas.width, canvas.height)); const p = document.createElement('canvas'); p.width = Math.max(1, Math.round(canvas.width * k)); p.height = Math.max(1, Math.round(canvas.height * k));
  const x = p.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, p.width, p.height); x.drawImage(canvas, 0, 0, p.width, p.height); hslContraste(p);
  const W = p.width; const H = p.height; const d = x.getImageData(0, 0, W, H).data; const E = new Uint8Array(W * H); for (let i = 0; i < E.length; i += 1) E[i] = d[i * 4] < 128 ? 1 : 0; p.width = 0;
  const r = hslBiais(E, W, H, { temps: () => performance.now(), budget: HSL_BIAIS_MS }); return Object.assign(HSL_BIAIS_DERNIER, r, { ms: Math.round(performance.now() - t0) });
}
// → page droite (nouvelle image) ou, au moindre doute, l'image reçue elle-même
function hslRedresser(canvas) {
  let r = null; try { r = hslBiaisCanvas(canvas); } catch (e) { return canvas; } if (!r.sur) return canvas;
  const a = (-r.deg * Math.PI) / 180; const c = Math.abs(Math.cos(a)); const s = Math.abs(Math.sin(a)); const o = document.createElement('canvas'); o.width = Math.round(canvas.width * c + canvas.height * s); o.height = Math.round(canvas.width * s + canvas.height * c);
  const x = o.getContext('2d', { willReadFrequently: true }); if (!x) return canvas; x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.imageSmoothingQuality = 'high'; x.translate(o.width / 2, o.height / 2); x.rotate(a); x.drawImage(canvas, -canvas.width / 2, -canvas.height / 2); return o;
}
