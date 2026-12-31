/* ============ ÉLEVAGE MINIMAL D'UN VIN TRANQUILLE OU DOUX (0.223) ============
   À la mise en flacons, la durée d'élevage du cahier des charges (textes « el » et « mm » des blocs, 16of) est lue et comparée à la date de
   la mise : « encore n mois », avec le texte cité. Alerte seulement, jamais un refus ; rien n'est gardé.
   - Date de fin : « jusqu'au 15 juin suivant la récolte », « … N+1 », « … de la 2e année », « … de l'année de récolte » ; ce qui est entre
     parenthèses (dénominations) n'est pas compté ; « dont 2 mois en bouteille » avance d'autant la mise possible ;
   - « 18 mois minimum », « ≥ 6 mois à compter de la récolte » : comptés depuis la dernière pesée du lot (au plus tôt), sinon texte seul ;
   - plusieurs vins dans le même cahier (premier cru, grains nobles, dénomination) : le plus court décide de l'alerte, les autres sont dits.
   Le vin sous voile a déjà son contrôle (voileControle, 16lb) ; les effervescents aussi (16we). */

const ELV_MOIS_RE = 'janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[ée]cembre';
// date relative à la récolte lue dans un texte : { mois, jour, an } (an = années après la récolte) ou null
function elvDateTexte(texte, tete) {
  const t = String(texte || '').replace(/[’`]/g, "'").replace(/\([^)]*\)/g, ' '); const re = new RegExp(`${tete}\\s*(1er|\\d{1,2})\\s+(${ELV_MOIS_RE})([^;,]*)`, 'gi'); let m; let best = null;
  while ((m = re.exec(t))) {
    const mois = EFF_MOIS.indexOf(norm(m[2])) + 1; const jour = /^1er$/i.test(m[1]) ? 1 : num(m[1]); const r = norm(m[3]).replace(/['’]/g, "'"); let an = null; let x;
    if ((x = r.match(/n\s*\+\s*(\d+)/))) an = num(x[1]); else if ((x = r.match(/de la (\d+)e annee/))) an = num(x[1]); else if (/annee (suiv|qui suit)/.test(r)) an = 1; else if (/suiv|qui suit/.test(r)) an = mois <= 10 ? 1 : 0; else if (/recolte/.test(r)) an = 0;
    if (an === null || !mois) continue; const d = { mois, jour, an }; if (!best || elvCle(d) > elvCle(best)) best = d;
  }
  return best;
}
const elvCle = (d) => d.an * 10000 + d.mois * 100 + d.jour;
const elvIso = (d, recolte) => (d && recolte ? `${recolte + d.an}-${pad(d.mois)}-${pad(d.jour)}` : '');
// bloc d'un cahier → { texte, fin, flaconsMois, mise (conditionnement permis plus tôt), dureeMois, vente } ou null
function elvBloc(b) {
  const el = String((b && b.el) || '').trim(); const mm = String((b && b.mm) || '').trim(); const plat = el.replace(/[’`]/g, "'"); const fin = elvDateTexte(el, "jusqu.au"); const vente = elvDateTexte(mm, "(?:[àa] partir du|apr[èe]s le|au plus t[ôo]t le|^)");
  const fl = plat.match(/dont (\d+) mois[^;,]*?en bouteilles?/i); const dc = plat.match(/conditionnement possible d[èe]s le ([^)]*)/i); const mise = dc ? elvDateTexte(dc[1], '^') : null;
  let dureeMois = null; if (!fin) { const x = plat.replace(/\([^)]*\)/g, ' ').match(/(?:≥|au moins|plus de)?\s*(\d+)\s*(mois|ans)\b/i); if (x && /bois|f[ûu]t|r[ée]colte|[ée]levage/i.test(plat) && !/lies/i.test(plat) && (/minimum|≥|au moins|plus de/i.test(plat))) dureeMois = num(x[1]) * (/^ans$/i.test(x[2]) ? 12 : 1); }
  return fin || dureeMois || mise ? { texte: el, pour: String((b && b.p) || ''), fin, flaconsMois: fl ? num(fl[1]) : 0, mise, dureeMois, vente, venteTexte: mm } : null;
}
// blocs d'un cahier qui conviennent au vin : tranquille ou doux (vin de liqueur, muté : « v » aussi) ; la dénomination nommée d'abord
function elvBlocs(cdc, couleur, type) {
  const T = cdcBlocs(cdc, { couleur: couleur || '' }).filter((b) => !b.c || !couleur || b.c === CDC_COUL_DE[couleur]); const K = type === 'doux' ? ['d', 'v'] : ['t']; const L = T.filter((b) => b.k && K.includes(b.k)); if (!L.length) return [];
  const d = norm((cdc && cdc.denomination) || ''); const D = d ? L.filter((b) => norm(b.p || '').includes(d) || d.includes(norm(b.p || '').replace(/\s*(blanc|rouge|rose)$/, '').trim() || ' ')) : []; return D.length ? D : L;
}
// date de la dernière pesée (ou réception de moûts, de vin) d'où vient un lot : départ au plus tôt d'une durée
function elvDepart(db, R, lotId) {
  const ids = new Set([lotId, ...ancestors(db, lotId)]); let d = '';
  (db.ops || []).forEach((o) => { if (!o || !isoOK(o.date)) return; if (o.type === 'pressurage' && (ids.has(o.parentLotId) || (o.fractions || []).some((f) => f && ids.has(f.lotId)))) (o.charges || []).forEach((c) => { const a = opDe(db, c.apportId); if (a && a.date > d) d = a.date; }); else if (o.type === 'entree_mout' && (o.lots || []).some((l) => l && ids.has(l.lotId)) && o.date > d) d = o.date; });
  return d;
}
// mois (entamés) ou jours entre la mise et la fin de l'élevage : « encore 5 mois », « encore 12 jours »
function elvReste(date, fin) { if (!isoOK(date) || !isoOK(fin) || date >= fin) return null; const j = Math.round((new Date(`${fin}T00:00:00Z`) - new Date(`${date}T00:00:00Z`)) / 864e5); if (j < 31) return { jours: j }; const m = moisEntre(date, fin); return { mois: ajouterMois(date, m) < fin ? m + 1 : m }; }
const elvResteTexte = (r) => (!r ? '' : r.mois ? `encore ${fmt(r.mois)} mois` : `encore ${fmt(r.jours)} jour(s)`);
// contrôle d'une mise : [{ appellation, texte, pour, fin, mise (au plus tôt), reste, vente, autres [{ pour, fin }], source, statut: avant | ok | texte, msg }]
function elvControle(db, R, lotIds, date) {
  const out = []; if (!isoOK(date)) return out; const vus = new Set();
  uniq((lotIds || []).filter(Boolean)).forEach((id) => {
    const lot = (R.lots || {})[id]; if (!lot) return; const type = anaVinType(db, R, id); if (!type || type === 'effervescent') return; const recolte = effRecolteLot(db, R, id);
    let A = []; try { A = lotAppellations(db, R, id).filter((a) => a.appId && !a.sansIg); } catch (e) { A = []; }
    A.forEach((a) => {
      const cle = `${a.appId}|${lot.couleur || ''}|${type}|${recolte || ''}`; if (vus.has(cle)) return; vus.add(cle); const cdc = cdcDeListe(db, a.appId); if (!cdc) return; const B = elvBlocs(cdc, lot.couleur, type); const L = B.map(elvBloc).filter(Boolean); if (!L.length) return;
      const depart = L.some((x) => x.dureeMois) ? elvDepart(db, R, id) : '';
      const D = L.map((x) => { const fin = elvIso(x.fin, recolte) || (x.dureeMois && depart ? ajouterMois(depart, x.dureeMois) : ''); const mise = elvIso(x.mise, recolte) || (fin && x.flaconsMois ? ajouterMois(fin, -x.flaconsMois) : fin); return { ...x, finLe: fin, miseLe: mise, venteLe: elvIso(x.vente, recolte) }; });
      const avec = D.filter((x) => x.miseLe).sort((x, y) => (x.miseLe < y.miseLe ? -1 : x.miseLe > y.miseLe ? 1 : 0)); const p = avec[0] || D[0]; const partiel = L.length < B.length; // un vin du même cahier n'a pas de durée : simple rappel
      const reste = p.miseLe ? elvReste(date, p.miseLe) : null; const statut = !p.miseLe ? 'texte' : reste ? (partiel ? 'rappel' : 'avant') : 'ok';
      out.push({ appId: a.appId, appellation: a.label, lotId: id, texte: p.texte, pour: p.pour, fin: p.finLe, mise: p.miseLe, flaconsMois: p.flaconsMois, reste, vente: p.venteLe, recolte, source: cdc.source || '', statut, partiel, tous: (avec.length ? avec : [p]).map((x) => ({ pour: x.pour, fin: x.finLe, vente: x.venteLe })) /* 0.224 (16web) */,
        autres: avec.slice(1).filter((x) => x.miseLe !== p.miseLe && x.miseLe > date).map((x) => ({ pour: x.pour, fin: x.miseLe })),
        msg: reste ? `« ${a.label} » : élevage jusqu’au ${fmtDate(p.miseLe)} au moins, ${elvResteTexte(reste)}.` : p.miseLe ? `« ${a.label} » : élevage minimal terminé depuis le ${fmtDate(p.miseLe)}.` : `« ${a.label} » : durée d’élevage à vérifier.` });
    });
  });
  return out;
}
