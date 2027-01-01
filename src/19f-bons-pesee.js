/* ============ BONS DE PESÉE (0.226) : plusieurs parcelles sur un bon, n° proposé, doublons, registre d'un site, mot « adhérent » ============
   1. Plusieurs parcelles, un seul bon. Forme choisie : UNE PESÉE PAR PARCELLE, reliées par pesee.bon = { id, rang, nb, kg, brutKg?, tareKg?, lu? }
      (chargement pesé en une fois ; le même sur chacune). Chaque pesée garde son n° au registre, sa parcelle, son cépage et ses kilos : reste à
      presser, composition, rendement, contrats, déclarations et alertes suivent chaque parcelle sans rien de neuf. Une version antérieure voit
      des pesées ordinaires, aux mêmes kilos et au même n° de bon ; elle garde « bon » (ce que peseeSave ne saisit pas est gardé). Le poids
      brut et la tare restent sur le bon : sur une pesée, ils seraient retirés (brut − tare ≠ poids de la parcelle).
   2. N° de bon (ops[].ref, champ d'avant) proposé à la suite par campagne : préfixe et nombre de chiffres réglables
      (settings.pressoir.bons = { mode: oui | non, prefixe, chiffres }). Sans réglage, rien n'est proposé à une exploitation qui écrit déjà
      d'autres n° ; un n° tapé est toujours gardé. Un doublon se signale (formulaire, Pesées, bilan, journal des conflits), jamais un refus.
   Rien n'est recalculé sur les pesées d'avant. */
const BON_DEFAUT = { prefixe: 'B', chiffres: 4 };
const BON_LIGNES_MAX = 30;
const BON_MODES = [['auto', 'Si vos bons n’ont pas déjà d’autres numéros'], ['oui', 'Toujours'], ['non', 'Jamais']];
const bonCle = (s) => norm(String(s || '')).replace(/\s+/g, '');
const bonCampagne = (date) => caCampagneDe(date); // vendanges de la campagne : d'août à juillet
function bonReglage(db) {
  const s = (((db && db.settings) || {}).pressoir || {}).bons || {}; const ch = Math.round(num(s.chiffres));
  return { mode: ['oui', 'non'].includes(s.mode) ? s.mode : 'auto', prefixe: s.prefixe === undefined ? BON_DEFAUT.prefixe : String(s.prefixe).slice(0, 10), chiffres: ch >= 1 && ch <= 8 ? ch : BON_DEFAUT.chiffres };
}
function bonReglageSet(db, s) {
  const g = { ...bonReglage(db), ...(s || {}) }; const prefixe = String(g.prefixe == null ? '' : g.prefixe).trim(); const ch = Math.round(num(g.chiffres));
  if (prefixe.length > 10) return fail('Préfixe : 10 caractères au plus.', { champ: 'bonPrefixe' });
  if (/\d$/.test(prefixe)) return fail('Le préfixe ne peut pas finir par un chiffre (le numéro le suit).', { champ: 'bonPrefixe' });
  if (!(ch >= 1 && ch <= 8)) return fail('Longueur du numéro : de 1 à 8 chiffres.', { champ: 'bonChiffres' });
  const P = db.settings.pressoir || {}; const b = { ...(P.bons || {}), prefixe, chiffres: ch }; if (g.mode === 'oui' || g.mode === 'non') b.mode = g.mode; else delete b.mode;
  db.settings.pressoir = { ...P, bons: b }; return okr();
}
// rang d'un n° écrit dans ce format, sinon 0
function bonRang(ref, g) { const s = bonCle(ref); const p = bonCle(g.prefixe); if (!s || !s.startsWith(p)) return 0; const m = s.slice(p.length).match(/^0*(\d{1,12})$/); return m ? Number(m[1]) : 0; }
const bonOps = (db) => ((db && db.ops) || []).filter((o) => o && o.type === 'apport' && String(o.ref || '').trim());
// n° suivant de la campagne : pesées, ventes de raisins et pesées annulées (leur n° n'est pas réattribué)
function bonSuivant(db, date) {
  const g = bonReglage(db); const a = bonCampagne(date); if (!a) return ''; let n = 0;
  bonOps(db).forEach((o) => { const r = bonRang(o.ref, g); if (r > n && bonCampagne(o.date) === a) n = r; });
  (db.journalPressoir || []).forEach((j) => { if (!j || j.objet !== 'pesee' || j.action !== 'annulation' || !j.avant) return; const r = bonRang(j.avant.ref, g); if (r > n && bonCampagne(j.avant.date) === a) n = r; });
  return `${g.prefixe}${pad(n + 1, g.chiffres)}`;
}
// n° proposé pour une nouvelle saisie, '' = rien à proposer (réglage, ou autres n° déjà écrits dans cette campagne ou la précédente)
function bonPropose(db, date) {
  const g = bonReglage(db); if (g.mode === 'non') return ''; const a = bonCampagne(date); if (!a) return '';
  if (g.mode === 'auto' && bonOps(db).some((o) => { const c = bonCampagne(o.date); return (c === a || c === a - 1) && !bonRang(o.ref, g); })) return '';
  return bonSuivant(db, date);
}
/* deux saisies au même n° : le même bon si elles sont reliées, ou si c'est la même livraison (même jour, même apporteur, même quai — l'usage
   d'avant pour plusieurs parcelles) ; sinon un doublon */
const bonLivraison = (o) => { const p = o.pesee || {}; if (p.bon && p.bon.id) return `b|${p.bon.id}`; return [o.date, estVenteRaisins(o) ? `v|${(o.venteRaisins || {}).acheteurId || ''}` : o.apporteurId || '', (p.quai || {}).ap || ''].join('|'); };
// → [{ ref, annee, ops }]
function bonsDoublons(db, annee) {
  const m = new Map(); bonOps(db).forEach((o) => { const a = bonCampagne(o.date); if (annee && a !== annee) return; const k = `${a}|${bonCle(o.ref)}`; if (!m.has(k)) m.set(k, { ref: String(o.ref).trim(), annee: a, ops: [] }); m.get(k).ops.push(o); });
  return [...m.values()].filter((x) => x.ops.length > 1 && uniq(x.ops.map(bonLivraison)).length > 1);
}
// n° tapé déjà porté par une autre livraison de la campagne → la saisie trouvée, sinon null (o : saisie en cours { id?, date, ref, apporteurId, pesee })
function bonDejaPris(db, o) {
  const k = bonCle(o && o.ref); const a = bonCampagne(o && o.date); if (!k || !a) return null; const l = bonLivraison(o);
  return bonOps(db).find((x) => x.id !== o.id && bonCle(x.ref) === k && bonCampagne(x.date) === a && bonLivraison(x) !== l) || null;
}
const bonOpTexte = (o) => `${estVenteRaisins(o) ? 'vente de raisins' : `pesée n° ${regNum(o) || '?'}`} du ${fmtDate(o.date)}`;

/* ---------- plusieurs parcelles sur un bon ---------- */
const BON_LIGNE_CLES = ['parcelleId', 'cruId', 'cepageId', 'complantation', 'appellationId', 'qualifId', 'mention'];
const bonLigneNeuve = (f, cle) => ({ cle, parcelleId: '', cruId: f.cruId || '', cepageId: f.cepageId || '', complantation: [], appellationId: f.appellationId || '', qualifId: f.qualifId || 'conv', mention: '', val: '' });
const bonDe = (o) => (o && o.pesee && o.pesee.bon && o.pesee.bon.id ? o.pesee.bon : null);
// pesées d'un même bon, dans l'ordre de la saisie ([o] pour une pesée seule)
function bonPesees(db, o) { const b = bonDe(o); if (!b) return o ? [o] : []; return (db.ops || []).filter((x) => { const y = bonDe(x); return y && y.id === b.id; }).sort((x, y) => num(bonDe(x).rang) - num(bonDe(y).rang)); }
const bonNums = (L) => (L || []).map((o) => regNum(o) || '—').join(', ');
// poids net du chargement d'après le formulaire
const bonNet = (f) => { const b = hasNum(f.brutKg) ? num(f.brutKg) : null; const t = hasNum(f.tareKg) ? num(f.tareKg) : null; return b !== null && t !== null ? r2(b - t) : hasNum(f.kg) ? num(f.kg) : 0; };
/* répartition : chaque parcelle ajoutée reçoit ses kilos (ou sa part en %, au kilo près) ; la première garde le reste, la somme est toujours
   le poids pesé → { net, premier, kg: [par ligne], msg?, champ? } */
function bonRepartir(f) {
  const L = Array.isArray(f.bonLignes) ? f.bonLignes : []; const net = bonNet(f); const pct = f.bonMode === 'pct'; const kg = []; let pris = 0; let msg = ''; let champ = '';
  L.forEach((l, i) => { const v = hasNum(l.val) ? num(l.val) : 0; const k = pct ? Math.round((net * v) / 100) : r2(v); kg.push(k); pris += k; if (!msg && !(k > 0)) { msg = pct ? 'Indiquez la part de cette parcelle (%).' : 'Indiquez les kilos de cette parcelle.'; champ = `bonLignes.${i}.val`; } });
  const premier = r2(net - pris);
  if (!msg && L.length && net > 0 && !(premier > 0)) { msg = `Les parcelles ajoutées prennent ${fmt(pris)} kg sur ${fmt(net)} kg : il ne reste rien pour la première.`; champ = `bonLignes.${L.length - 1}.val`; }
  return { net, premier, kg, ...(msg ? { msg, champ } : {}) };
}
// écart entre le chargement pesé et la somme de ses pesées (une pesée corrigée ou annulée depuis)
function bonEcart(db, o) { const b = bonDe(o); if (!b || !(num(b.kg) > 0)) return 0; const e = r2(num(b.kg) - sum(bonPesees(db, o), (x) => num(x.kg))); return Math.abs(e) > 0.01 ? e : 0; }
// tout ou rien : listes de la base remises comme avant
function bonPhoto(db) { const avant = {}; Object.keys(db).forEach((k) => { avant[k] = Array.isArray(db[k]) ? db[k].slice() : k === 'meta' ? { ...db[k] } : db[k]; }); return () => { Object.keys(db).forEach((k) => { if (!(k in avant)) delete db[k]; }); Object.assign(db, avant); }; }
/* enregistrement d'une pesée, seule ou répartie (tout ou rien) → okr({ op (la première), ops }) ; correction : ce qui est commun au bon (date,
   heure, apporteur, n° de bon, balance, site) suit sur ses autres pesées, avec le même motif */
function peseeBonSave(db, f, id, ctx) {
  ctx = ctx || {}; const L = !id && Array.isArray(f.bonLignes) ? f.bonLignes : [];
  // n° proposé et jamais touché : relu au moment d'enregistrer (une autre pesée a pu le prendre entre-temps)
  const g = id ? f : bonRefFrais(db, f);
  if (id) return bonCorriger(db, g, id, ctx);
  if (!L.length) { const r = peseeSave(db, g, null, ctx); return r.ok ? okr({ op: r.op, ops: [r.op] }) : r; }
  if (L.length >= BON_LIGNES_MAX) return fail(`Au plus ${BON_LIGNES_MAX} parcelles sur un bon.`, { champ: 'bonLignes' });
  const s0 = peseeSpec(db, g); if (!s0.ok) return s0; const R = bonRepartir(g); if (R.msg) return fail(R.msg, { champ: R.champ });
  const remettre = bonPhoto(db);
  const refus = (r, i) => { remettre(); return i ? fail(`Parcelle ${i + 1} du bon : ${r.msg}`, { champ: BON_LIGNE_CLES.includes(r.champ) ? `bonLignes.${i - 1}.${r.champ}` : 'bonLignes' }) : r; };
  const sans = { brutKg: '', tareKg: '', lu: undefined }; const lu = peseeLuGarde(g, s0.spec.pesee, null); const ops = [];
  for (let i = 0; i <= L.length; i += 1) {
    const l = i ? L[i - 1] : null; const y = { ...g, ...sans, kg: String(i ? R.kg[i - 1] : R.premier) };
    if (l) { BON_LIGNE_CLES.forEach((k) => { y[k] = Array.isArray(l[k]) ? [...l[k]] : l[k] === undefined ? '' : l[k]; }); y.caisses = ''; if (!y.qualifId) y.qualifId = 'conv'; } // caisses : comptées une fois, avec la première
    const r = peseeSave(db, y, null, ctx); if (!r.ok) return refus(r, i); ops.push(r.op);
  }
  const b = { id: ops[0].id, nb: ops.length, kg: R.net, ...(s0.spec.pesee.brutKg !== undefined ? { brutKg: s0.spec.pesee.brutKg } : {}), ...(s0.spec.pesee.tareKg !== undefined ? { tareKg: s0.spec.pesee.tareKg } : {}), ...(Object.keys(lu).length ? { lu } : {}) };
  ops.forEach((o, i) => { o.pesee.bon = { ...b, rang: i + 1 }; }); return okr({ op: ops[0], ops });
}
const bonRefFrais = (db, f) => (f.refAuto && f.ref === f.refAuto ? { ...f, ref: bonPropose(db, f.date) || f.ref } : f);
const BON_COMMUNS = ['heure', 'balanceId', 'siteId'];
function bonCorriger(db, f, id, ctx) {
  const o0 = (db.ops || []).find((o) => o && o.id === id); const freres = o0 && bonDe(o0) ? bonPesees(db, o0).filter((x) => x.id !== id) : []; const av = o0 ? clone(o0) : null;
  const remettre = freres.length ? bonPhoto(db) : null; const r = peseeSave(db, f, id, ctx); if (!r.ok || !freres.length) return r.ok ? okr({ op: r.op, ops: [r.op] }) : r;
  const P = r.op.pesee || {}; const A = av.pesee || {}; const bouge = ['date', 'apporteurId', 'ref'].filter((k) => (av[k] || '') !== (r.op[k] || '')); const bougeP = BON_COMMUNS.filter((k) => (A[k] || '') !== (P[k] || '')); const suivies = [];
  if (bouge.length || bougeP.length) for (const x of freres) {
    const s = { ...clone(x), pesee: { ...x.pesee } }; ['id', 'seq', 'av'].forEach((k) => { delete s[k]; }); bouge.forEach((k) => { s[k] = r.op[k] || ''; }); bougeP.forEach((k) => { if (P[k]) s.pesee[k] = P[k]; else delete s.pesee[k]; });
    const q = opSave(db, s, x.id, { motif: ctx.motif, par: ctx.par, maintenant: ctx.maintenant, ...(ctx.forcer ? { forcer: true } : {}) }); if (!q.ok) { remettre(); return fail(`Pesée n° ${regNum(x) || '?'} du même bon : ${q.msg}`, { champ: q.champ, ...(q.confirmer ? { confirmer: q.confirmer, dependants: q.dependants } : {}) }); } suivies.push(q.op);
  }
  return okr({ op: r.op, ops: [r.op, ...suivies] });
}
// formulaire d'une pesée enregistrée : même contrôle qu'à la saisie pour chaque parcelle ajoutée (appellation, cru, cépage), sans doublon de phrase
function bonLigneAlertes(db, f, i) { const l = (f.bonLignes || [])[i]; if (!l) return []; const t = { ...f, ...Object.fromEntries(BON_LIGNE_CLES.map((k) => [k, l[k]])) }; return peseeAppellationAlertes(db, t); }

/* ---------- tickets ---------- */
// un ticket par bon : la première pesée le porte ; ids de toutes les pesées imprimées (notées ensemble)
function bonTickets(db, L) { const vus = new Set(); return (L || []).filter((o) => { const b = bonDe(o); if (!b) return true; if (vus.has(b.id)) return false; vus.add(b.id); return true; }); }
const bonTicketIds = (db, L) => uniq((L || []).flatMap((o) => bonPesees(db, o).map((x) => x.id)));
/* formats du ticket, choix de l'appareil (oenotrack-quai.format, absent = A4) : mm ; h = 0 : rouleau, longueur du contenu */
const TICKET_FORMATS = [{ id: 'a4', label: 'Feuille A4' }, { id: 'r80', label: 'Rouleau 80 mm', l: 80, h: 0, marge: 4 }, { id: 'e100', label: 'Étiquette 100 × 150 mm', l: 100, h: 150, marge: 5 }];
const ticketFormat = (id) => TICKET_FORMATS.find((x) => x.id === id) || TICKET_FORMATS[0];

/* ---------- registre des pesées d'un site (exports du Pressoir) ---------- */
// pesées annulées : site noté à l'annulation (0.226), sinon celui de la balance ; sans site connu, gardées — la suite des n° reste lisible
function bonSiteAnnulee(db, j) { const a = (j && j.avant) || {}; return quaiSiteOk(db, a.siteId) || quaiSiteOk(db, (equipementsDe(db).find((e) => e && e.id === a.balanceId) || {}).siteId); }
function pressoirExportSite(db, siteId) {
  if (!siteId) return db; const d = pressoirDuSite(db, siteId); return { ...d, journalPressoir: (db.journalPressoir || []).filter((j) => { if (!j || j.objet !== 'pesee' || j.action !== 'annulation') return true; const s = bonSiteAnnulee(db, j); return !s || s === siteId; }) };
}
const pressoirFichier = (db, quoi, annee, siteId) => { const s = siteId ? norm(quaiSiteNom(db, siteId)).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : ''; return `${quoi}-${annee}${s ? `-${s}` : ''}.csv`; };

/* ---------- mot employé pour l'apporteur, selon la structure déclarée (Paramètres › Structure) ----------
   coopérative seule : « Adhérent » ; négoce seul : « Vendeur » ; les deux, vigneron ou prestataire, ou rien de déclaré : « Apporteur ». Sur
   un ticket, une coopérative dit « Adhérent » à ses associés seulement. Les registres et fichiers exportés gardent « Apporteur ». */
const APPORTEUR_MOTS = { apporteur: { un: 'Apporteur', tous: 'Tous les apporteurs', des: 'Pesées de l’apporteur', sign: 'Signature de l’apporteur', remettre: 'À remettre à l’apporteur' }, adherent: { un: 'Adhérent', tous: 'Tous les adhérents', des: 'Pesées de l’adhérent', sign: 'Signature de l’adhérent', remettre: 'À remettre à l’adhérent' }, vendeur: { un: 'Vendeur', tous: 'Tous les vendeurs', des: 'Pesées du vendeur', sign: 'Signature du vendeur', remettre: 'À remettre au vendeur' } };
function apporteurMotCle(db) { const T = (((db && db.settings) || {}).structure || {}).types; if (!Array.isArray(T)) return 'apporteur'; const c = T.includes('cooperative'); const n = T.includes('negoce'); return c && !n ? 'adherent' : n && !c ? 'vendeur' : 'apporteur'; }
const apporteurMots = (db, a) => { const k = apporteurMotCle(db); return APPORTEUR_MOTS[k === 'adherent' && a && !caAssocieDe(a) ? 'apporteur' : k]; };
