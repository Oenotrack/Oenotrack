/* ============ COEFFICIENTS DE CALCUL : BORNES, RETOUR À L'ORIGINE, TRACE (0.209.0-alpha.1, audit L6b-03) ============
   Cinq réglages communs de Paramètres › Calculs œnologiques, gardés comme avant dans settings (lus par toutes les versions) :
   - une valeur hors des bornes est refusée sous le champ ; une valeur déjà enregistrée hors des bornes est gardée et signalée ;
   - une valeur qui s'écarte de l'origine demande une confirmation (coefConfirmer : ce qui change, chiffré) ;
   - « ↺ Valeur d'origine » remet la valeur d'Œnotrack (enrichissement maximal : celle du vignoble) ;
   - settings.coefsModifs = { [clé]: { v, avant, le, par } } : dernière modification, montrée à côté du champ. Elle ne vaut que tant que la
     valeur du réglage est encore `v` (une version antérieure qui change le coefficient la rend muette, sans rien perdre).
   L'ancienne et la nouvelle valeur sont au journal des accès (34h). */
const COEFS_REGLAGES = [
  { k: 'coefSucre', nom: 'Sucre par point de densité', unite: 'g/L', min: 2, max: 3, origine: () => COEF_SUCRE_DEFAUT, alerte: true },
  { k: 'volBouteilleL', nom: 'Volume d’un flacon', unite: 'L', min: 0.18, max: 3, origine: () => 0.75, alerte: true },
  { k: 'chaptalTAV', nom: 'TAV visé après enrichissement', unite: '% vol', min: 7, max: 15, origine: () => 10.5 },
  { k: 'sucresTapCoef', nom: 'Glucose-fructose pour 1 % vol', unite: 'g/L', min: 16, max: 18.5, origine: () => 16.83, alerte: true },
  { k: 'chaptalMax', nom: 'Enrichissement maximal', unite: '% vol', min: 0, max: 4, origine: (db) => { const m = profilEnrichMax(profilRegions(db)); return m > 0 ? m : 2; }, alerte: true },
  { k: 'jaugeCoef20', nom: 'Dilatation du vin par degré', unite: '%', min: 0.005, max: 0.1, origine: () => JAUGE_COEF_DEFAUT }, // 0.223 : volume jaugé ramené à 20 °C
];
const coefDef = (k) => COEFS_REGLAGES.find((x) => x.k === k) || null;
const coefTexte = (v, unite) => `${String(Math.round(num(v) * 1e6) / 1e6).replace('.', ',')}${unite ? ` ${unite}` : ''}`;
// état d'un réglage : { valeur (null = jamais écrit), origine, modifie, hors, trace: { le, par, avant } | null }
function coefEtat(db, k) {
  const d = coefDef(k); if (!d) return null; const s = (db && db.settings) || {}; const o = d.origine(db); const v = hasNum(s[k]) ? num(s[k]) : null; const t = (s.coefsModifs || {})[k];
  return { valeur: v, origine: o, modifie: v !== null && Math.abs(v - o) > 1e-9, hors: v !== null && (v < d.min || v > d.max), trace: t && typeof t === 'object' && v !== null && num(t.v) === v ? t : null };
}
// message de refus ('' = valeur possible)
function coefRefus(k, v) {
  const d = coefDef(k); if (!d) return 'Réglage inconnu.'; if (!hasNum(v)) return 'Nombre attendu.'; const n = num(v);
  return n < d.min || n > d.max ? `${d.nom} : entre ${coefTexte(d.min)} et ${coefTexte(d.max, d.unite)}.` : '';
}
// faut-il confirmer ? vrai quand un coefficient s'éloigne de sa valeur d'origine
const coefConfirmer = (db, k, v) => { const d = coefDef(k); return !!d && !!d.alerte && Math.abs(num(v) - d.origine(db)) > 1e-9; };
// écart en % avec la valeur d'origine (« +7 % »), '' quand il ne se calcule pas
function coefEcart(db, k, v) { const d = coefDef(k); const o = d ? d.origine(db) : 0; if (!(o > 0)) return ''; const p = ((num(v) - o) / o) * 100; const r = Math.abs(p) < 1 ? Math.round(p * 10) / 10 : Math.round(p); return `${r > 0 ? '+' : r < 0 ? '−' : ''}${String(Math.abs(r)).replace('.', ',')} %`; }
function coefReglageSet(db, k, v, uid, maintenant) {
  const m = coefRefus(k, v); if (m) return fail(m, { champ: `coef:${k}` }); const n = num(v); const s = db.settings || {}; const avant = hasNum(s[k]) ? num(s[k]) : null;
  if (avant !== null && avant === n) return okr({ change: false });
  const T = { ...(s.coefsModifs || {}), [k]: { v: n, avant, le: maintenant || new Date().toISOString(), par: uid || '' } };
  db.settings = { ...s, [k]: n, coefsModifs: T }; return okr({ change: true, avant, valeur: n });
}
function coefOrigine(db, k, uid, maintenant) {
  const d = coefDef(k); if (!d) return fail('Réglage inconnu.'); const o = d.origine(db); const r = coefReglageSet(db, k, o, uid, maintenant); if (!r.ok) return r;
  // enrichissement maximal : de nouveau celui du vignoble (avec plusieurs vignobles, chaque origine retrouve le sien : chaptalMaxPour)
  const pv = db.settings.profilViticole; if (k === 'chaptalMax' && pv && typeof pv === 'object' && !Array.isArray(pv)) db.settings = { ...db.settings, profilViticole: { ...pv, chaptalMax: o } };
  return r;
}
