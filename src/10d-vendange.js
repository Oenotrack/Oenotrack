/* ============ ANNÉE DES VENDANGES D'UNE DATE (0.226, chantier a) ============
   Une pesée de janvier à juillet (vendange très tardive, vin de glace, raisins passerillés) était rangée dans les vendanges de l'année
   civile. Elle suit désormais la campagne, du 1er août au 31 juillet, comme les contrats d'achat et la déclaration de récolte (caCampagneDe) :
   pesée du 10 janvier 2027 = vendanges 2026. D'août à décembre, rien ne change.
   Numéros : une nouvelle pesée (ou un marc) de janvier à juillet prend la suite de sa vendange ; pesee.serie (marc.serie) garde alors l'année
   de cette suite. Une saisie d'avant la 0.226 n'a pas ce champ : son numéro reste celui de la suite de son année civile, jamais refait.
   Une campagne de l'exploitation qui commence de janvier à juillet (année civile, 1er juillet) fait foi pour les dates qu'elle couvre.
   Vignoble de l'hémisphère sud seulement (Australie) : la vendange est bien celle de l'année civile, comme avant. */
let _vendangeCivile = false; let _vendangeCamps = []; // campagnes qui commencent de janvier à juillet (année civile, 1er juillet…) : elles font foi
function vendangeConfig(db) {
  const p = db && db.settings && db.settings.profilViticole; const R = p ? (Array.isArray(p.regions) && p.regions.length ? p.regions : [p.region]).filter(Boolean) : []; _vendangeCivile = R.length > 0 && R.every((r) => r === 'australie');
  _vendangeCamps = ((db && db.campagnes) || []).filter((c) => c && isoOK(c.debut) && isoOK(c.fin) && c.debut.slice(5, 7) < '08').map((c) => ({ debut: c.debut, fin: c.fin, an: yearOf(c.debut) }));
}
function vendangeAn(iso) {
  const s = String(iso || ''); const a = yearOf(s); if (!a || _vendangeCivile || !/^\d{4}-0[1-7]/.test(s)) return a;
  const c = _vendangeCamps.find((x) => x.debut <= s && x.fin >= s); return c ? c.an : a - 1;
}
const vendangeTardive = (iso) => vendangeAn(iso) !== yearOf(iso);
// année de la suite de numéros d'une pesée ou d'un marc
function regSerie(o) { const x = o && o[regObjetDe(o)]; const s = x ? Number(x.serie) : NaN; return Number.isInteger(s) && s >= 1900 && s <= 2200 ? s : yearOf(o && o.date); }
function regSerieNoter(op, objet, serie) { if (!op[objet]) return; if (serie && serie !== yearOf(op.date)) op[objet].serie = serie; else delete op[objet].serie; }
// numéro donné à une saisie, dans la suite de sa vendange ; renvoie regNumPoser
function regNumDonner(db, op, objet) { const a = vendangeAn(op.date); const p = regNumPoser(db, op[objet], objet, a); regSerieNoter(op, objet, a); return p; }
// saisie annulée : vendange où elle se lit (d'après sa date), sinon année notée au journal
const journalVendange = (j) => (j && j.avant && isoOK(j.avant.date) ? vendangeAn(j.avant.date) : num(j && j.annee));
// numéro d'une autre suite que celle de sa vendange (saisie de janvier à juillet d'avant la 0.226) → année de cette suite, sinon 0
const regAutreSerie = (o) => { const s = regSerie(o); return (regNum(o) || regNum(o) === 0) && s !== vendangeAn(o.date) ? s : 0; };
