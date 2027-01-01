/* ============ VOLUME À 20 °C À L'INVENTAIRE ET À LA RÉCEPTION, PASTEURISATION DE PLUSIEURS LOTS FINIS (0.224) ============
   Suite de 16wk (0.223) : même case décochée au départ, même calcul, mêmes champs gardés — op.jaugeTemp = { tempC, coefPct, mesureL, corrigeL }.
   Le volume enregistré est toujours le volume corrigé, seul lu par le rejeu et par une version antérieure.
   - inventaire de cave : une température pour tous, corrigeable contenant par contenant ; chaque jaugeage garde sa mesure ;
   - réception de vin en cuve : aussi pour les autres contenants de la saisie (même température) ;
   - réception de moûts : une température pour la livraison ; op.jaugeTemp reçoit les totaux et dests [{ cle, contenantId, mesureL, corrigeL }]
     (mesure de chaque cuve, pour rouvrir le formulaire tel que saisi). */
const jaugeTempLire = (db, tempC, coef, champ) => (!hasNum(tempC) ? { msg: 'Indiquez la température du vin dans la cuve.', champ } : !(num(tempC) >= -5 && num(tempC) <= 45) ? { msg: 'Température entre −5 et 45 °C.', champ } : { tempC: num(tempC), coefPct: hasNum(coef) ? num(coef) : jaugeCoef(db) });

/* ---------- inventaire ---------- */
// temps : { actif, tempC (pour tous), par { [contenant]: température } } → { actif, de(contId) }
function inventaireTemps(db, temps) {
  if (!temps || !temps.actif) return null; const par = temps.par || {};
  return { actif: true, de: (cid) => (hasNum(par[cid]) ? jaugeTempLire(db, par[cid], '', `temps.${cid}`) : jaugeTempLire(db, temps.tempC, '', 'temps.tempC')) };
}
// plusieurs lots dans le contenant : l'écart est porté par le lot principal, sa mesure est la sienne (mesure moins les autres lots)
const inventaireJaugeTemp = (jt, brutL, autresL, corrigeL) => ({ tempC: jt.tempC, coefPct: jt.coefPct, mesureL: autresL > 0.005 ? r2(corrigeL * (1 + (jt.coefPct / 100) * (jt.tempC - JAUGE_REF_C))) : r2(brutL), corrigeL });

/* ---------- réceptions ---------- */
const jaugeTempAutre = (jt, volL) => { const corrigeL = jaugeA20(volL, jt.tempC, jt.coefPct); return { volL: corrigeL, jaugeTemp: { tempC: jt.tempC, coefPct: jt.coefPct, mesureL: num(volL), corrigeL } }; };
// réception de moûts : f avec ses volumes corrigés → { f, jt } | { msg, champ } ; case décochée : { f }
function jaugeTempMouts(db, f) {
  if (!(f && f.jt20)) return { f }; const jt = jaugeTempLire(db, f.jtTempC, f.jtCoef, 'jtTempC'); if (jt.msg) return jt;
  return { jt, f: { ...f, entrees: (f.entrees || []).map((e) => ({ ...e, dests: (e.dests || []).map((d) => (num(d.volL) > 0 ? { ...d, volL: String(jaugeA20(d.volL, jt.tempC, jt.coefPct)) } : d)) })) } };
}
// après la mise en forme des moûts : lignes gardées et leur rang dans le formulaire (rangs)
function jaugeTempMoutsSpec(J, f0, lignes, rangs) {
  if (!J.jt) return {}; const dests = [];
  lignes.forEach((l, k) => { const S = ((f0.entrees || [])[rangs[k]] || {}).dests || []; (l.dests || []).forEach((d) => dests.push({ cle: cleLigne(l), contenantId: d.contenantId, mesureL: r2(sum(S.filter((x) => x && x.contenantId === d.contenantId), (x) => num(x.volL))), corrigeL: num(d.volL) })); });
  return { jaugeTemp: { tempC: J.jt.tempC, coefPct: J.jt.coefPct, mesureL: r2(sum(dests, (d) => d.mesureL)), corrigeL: r2(sum(dests, (d) => d.corrigeL)), dests } };
}
// formulaire rouvert : volume mesuré d'un moût dans une cuve (null : pas de mesure gardée, ou volumes changés par une version antérieure)
function jaugeTempMoutDest(op, e, contenantId) { const x = jaugeTempDe(op); const d = x && (Array.isArray(x.dests) ? x.dests : []).find((y) => y && y.cle === cleLigne(e) && y.contenantId === contenantId); return d ? num(d.mesureL) : null; }
// toutes les mesures se retrouvent-elles ? sinon la case reste décochée et les volumes enregistrés sont montrés
const jaugeTempMoutsOk = (op) => !!jaugeTempDe(op) && (op.entrees || []).every((e) => !e || (e.dests || []).every((d) => jaugeTempMoutDest(op, e, d.contenantId) !== null));
