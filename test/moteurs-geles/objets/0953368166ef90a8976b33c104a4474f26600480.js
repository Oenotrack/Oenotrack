/* ============ DURÉE D'ÉLEVAGE DU CAHIER DES CHARGES : EXPÉDITION, FICHE DU LOT (0.224) ============
   Suite de 16wea (mise en flacons, 0.223) : mêmes textes, mêmes dates, jamais un refus, rien n'est gardé.
   - expédition de vin en vrac : fin de l'élevage (temps en flacons compris quand le texte le compte), puis date de mise en marché ;
   - mise en carton et expédition de flacons : mise en marché du cahier quand il la donne, sinon fin de l'élevage ; pour un effervescent,
     délai depuis le tirage (effDegorgementControle, 16we) ;
   - fiche d'un lot en cuve : date de mise en flacons possible. */
const elvMarcheMsg = (label, date, limite) => `« ${label} » : mise en marché à partir du ${fmtDate(limite)}, ${elvResteTexte(elvReste(date, limite))}.`;
// forme : 'vrac' | 'flacons' → lignes d'elvControle avec { limite, marche (la limite est une date de mise en marché), statut: avant | rappel | ok | texte }
function elvExpedition(db, R, lotIds, date, forme) {
  const lim = (x) => { const v = forme === 'flacons' && x.vente > (x.fin || '') ? x.vente : ''; return { limite: v || x.fin || '', marche: !!v }; };
  return elvControle(db, R, lotIds, date).map((x) => {
    const p = lim(x); const avant = !!p.limite && date < p.limite; const statut = !p.limite ? 'texte' : !avant ? 'ok' : x.partiel ? 'rappel' : 'avant';
    return { ...x, ...p, statut, reste: avant ? elvReste(date, p.limite) : null, autres: x.tous.slice(1).map((y) => ({ pour: y.pour, fin: lim(y).limite })).filter((y) => y.fin && y.fin > date && y.fin !== p.limite),
      msg: avant ? (p.marche ? elvMarcheMsg(x.appellation, date, p.limite) : `« ${x.appellation} » : élevage jusqu’au ${fmtDate(p.limite)} au moins, ${elvResteTexte(elvReste(date, p.limite))}.`) : p.limite ? `« ${x.appellation} » : élevage minimal terminé depuis le ${fmtDate(p.limite)}.` : x.msg };
  });
}
// lignes à dire : tout sauf « terminé » (une expédition ordinaire n'a rien à lire)
const elvADire = (L) => (L || []).filter((x) => x.statut !== 'ok');
// expédition de vin en vrac (opération « Expédition de vin en vrac » seulement : ni distillerie, ni destruction, ni prestation) ; jamais un moût ni des lies
function elvSortieVrac(db, R, catId, portionId, date) {
  const p = catId === 'sortie' && ((R && R.portions) || {})[portionId]; const l = p && (R.lots || {})[p.lotId]; if (!l || !isoOK(date) || lotEstLies(l) || opPhaseLot(db, R, p.lotId) === 'mout') return [];
  return elvADire(elvExpedition(db, R, [p.lotId], date, 'vrac'));
}
// flacons finis mis en carton ou expédiés à une date
function elvFlacons(db, R, fini, date) {
  if (!fini || !fini.sourceLotId || !isoOK(date)) return []; const id = fini.sourceLotId; if (!((R && R.lots) || {})[id]) return [];
  if (anaVinType(db, R, id) !== 'effervescent') return elvADire(elvExpedition(db, R, [id], date, 'flacons'));
  let c = null; try { c = effDegorgementControle(db, R, id, fini.date || date, { fini }); } catch (e) { c = null; } if (!c || !c.marcheDes || date >= c.marcheDes) return [];
  const label = uniq(c.appellations.map((a) => a.label)).join(', '); const src = (c.appellations.find((a) => a.source) || {}).source || '';
  return [{ appId: (c.appellations[0] || {}).appId || '', appellation: label, lotId: id, texte: '', pour: '', fin: '', limite: c.marcheDes, marche: true, vente: c.marcheDes, source: src, statut: 'avant', reste: elvReste(date, c.marcheDes), autres: [], msg: elvMarcheMsg(label, date, c.marcheDes), millesime: c.millesime, tirage: c.tirage }];
}
// source d'une mise en carton { type: 'fini' | 'habillage', id } → lot fini
const elvFiniDeSource = (db, s) => { const x = s && s.id ? habillageSource(db, s) : null; return !x ? null : s.type === 'fini' ? x : habillageFini(db, x); };
// lot encore en cuve : mise en flacons possible à partir de (ou depuis) quelle date
function elvLot(db, R, lotId, jour) { const l = ((R && R.lots) || {})[lotId]; if (!l || !(num((R.lotVol || {})[lotId]) > 0.5) || lotEstLies(l) || (R.tir || {})[lotId]) return []; return elvControle(db, R, [lotId], jour || todayISO()); }
