/* ============ CERTIFICATION BIO VÉRIFIÉE AUX SOURCES OFFICIELLES (0.215.0-alpha.1) ============
   Demande de l'exploitation (27/12/2026) : relier les certificats bio (opérateurs, partenaires, fournisseurs…) à la base européenne TRACES.
   Choix validés : lire le certificat ; fournisseurs des trois listes, partenaires, clients et prestataires, votre exploitation ; bouton et
   rappel au-delà de trois mois ; rien ne part jamais tout seul ; aucune IA.
   Deux sources :
   - Agence Bio (annuaire public des opérateurs bio de France, sans clé) : état de la certification, organisme, date d'engagement, de
     suspension ou d'arrêt. Pas de date de fin de validité. Ses réponses contiennent aussi un gérant, des téléphones, des courriels et des
     adresses : jamais gardés ni montrés (cbOperateur ne reprend que ce qui sert) ;
   - TRACES (Commission européenne) : le certificat en PDF, d'après son numéro. Une page web ne peut pas le lire : relais du site
     (functions/api/certificat-bio.js) ; sans relais, le lien officiel seulement. Le certificat lu devient un document daté de la fiche
     (db.fournisseursDocs, type bio_ue) : ses dates sont à vérifier avant d'enregistrer.
   Ce qui est gardé : un seul champ, `certifBio`, sur la fiche concernée (db.fournisseurs, fournisseursHygiene, fournisseursMaintenance,
   apporteurs, et db.entreprise pour l'exploitation) :
     { source: agencebio | traces, le (jour), quand (date et heure), par, etat, nom, numeroBio, siret, organisme, organismeCode, engagementLe,
       suspensionLe, arretLe, enConversion, lien, ref (n° du certificat), fin (certificat TRACES seulement), avant: { etat, le, par, organisme } | null }
   Tous les champs sont toujours écrits : la synchronisation garde la vérification la plus récente entière (cbSyncRecaler), jamais un mélange.
   Tout ce qui vient d'Internet est hostile : types contrôlés, textes nettoyés et bornés, dates réelles, liens https seulement.
   Un opérateur suspendu ou arrêté : une alerte aux mêmes endroits que l'alerte bio existante (saisie, conformité, bilan), jamais un refus. */

const CB_AGENCE = 'https://opendata.agencebio.org/api/gouv/operateurs/';
const CB_TRACES = 'https://webgate.ec.europa.eu/tracesnt/directory/publication/organic-operator/';
const CB_TRACES_RECHERCHE = `${CB_TRACES}index`;
const CB_DELAI_MOIS = 3;
const CB_REPONSES_MAX = 20;
const CB_EXPLOITATION = 'exploitation';
// documents datés de l'exploitation (son certificat) : même rangement que ceux des fournisseurs et des partenaires
const FD_EXPLOITATION = [CB_EXPLOITATION, 'Votre exploitation', '', '', 'params'];
const CB_DOMAINES = ['intrants', 'hygiene', 'maintenance', 'partenaires', CB_EXPLOITATION];

/* ---------- états ---------- */
const CB_ETATS = {
  certifie: ['certifié bio', 'ok'], conversion: ['en conversion vers le bio', 'info'], suspendu: ['certification suspendue', 'bad'], arrete: ['certification arrêtée', 'bad'],
  noncertifie: ['engagé, pas encore certifié', 'warn'], introuvable: ['non trouvé à l’Agence Bio', ''], inconnu: ['état non communiqué', 'warn'], expire: ['certificat expiré', 'bad'], jamais: ['jamais vérifié', ''],
};
const cbEtatNom = (k) => (CB_ETATS[k] || CB_ETATS.inconnu)[0];
const cbEtatTon = (k) => (CB_ETATS[k] || CB_ETATS.inconnu)[1];
const CB_SOURCES = { agencebio: 'Agence Bio', traces: 'TRACES (Commission européenne)' };

/* ---------- textes reçus ---------- */
// texte d'une seule ligne : ni caractère de contrôle, ni inversion du sens d'écriture, ni balise ; borné
const cbTexte = (v, n = 160) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n).trim();
const cbDate = (v) => { const t = typeof v === 'string' ? v.slice(0, 10) : ''; return isoValide(t) && t >= '1980-01-01' && t <= '2100-12-31' ? t : ''; };
const cbLien = (v) => { const t = typeof v === 'string' ? v.trim() : ''; if (!t || t.length > 400) return ''; try { const u = new URL(t); return u.protocol === 'https:' && !u.username && !u.password && /\.[a-z]{2,}$/i.test(u.hostname) ? u.href : ''; } catch (e) { return ''; } };
const cbSiretNorm = (v) => { const t = siretChiffres(typeof v === 'number' ? String(v) : typeof v === 'string' ? v : ''); return /^\d{14}$/.test(t) ? t : ''; };
const cbNumeroBioNorm = (v) => { const t = String(typeof v === 'number' || typeof v === 'string' ? v : '').trim(); return /^[1-9]\d{0,8}$/.test(t) ? t : ''; };

/* ---------- n° de certificat TRACES ---------- */
// pays, sorte, organisme (Espagne : communauté en plus), autorité, opérateur, année, rang — ex. FR-BIO-10.250-0012345.2025.001
const CB_REF_CORPS = '[A-Z]{2}-(?:BIO|ÖKO|ØKO|EKO|ECO|ORG)-\\d{2,3}(?:-[A-Z]{2,3})?\\.\\d{3}-\\d{7}\\.\\d{4}\\.\\d{3}';
const CB_REF_RE = new RegExp(`^${CB_REF_CORPS}$`);
function cbRefNorm(v) {
  const t = String(v == null ? '' : v).slice(0, 200).normalize('NFC').toUpperCase().replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s*([.-])\s*/g, '$1').trim().replace(/\s+/g, '-').replace(/\.PDF$/, '').replace(/^DE-OKO-/, 'DE-ÖKO-').replace(/^DK-OKO-/, 'DK-ØKO-');
  return CB_REF_RE.test(t) ? t : '';
}
const cbRefErreur = (v) => (!String(v == null ? '' : v).trim() ? 'Indiquez le n° du certificat (ex. FR-BIO-10.250-0012345.2025.001).' : cbRefNorm(v) ? '' : /^[A-Z]{2}-[A-ZÖØ]{3}-\d{2,3}$/i.test(String(v).trim()) ? 'C’est le code de l’organisme : il faut le n° complet du certificat (ex. FR-BIO-10.250-0012345.2025.001).' : 'N° de certificat non reconnu (ex. FR-BIO-10.250-0012345.2025.001).');
// n° écrit dans un texte (certificat, étiquette, note)
function cbRefDansTexte(texte) {
  const t = String(texte == null ? '' : texte).slice(0, 200000).normalize('NFC'); const m = new RegExp(`(?:^|[^A-Za-z0-9])(${CB_REF_CORPS.replace(/\\\./g, '\\s?\\.\\s?')})(?![\\d])`).exec(t); return m ? cbRefNorm(m[1]) : '';
}
const cbOrganismeDeRef = (ref) => { const r = cbRefNorm(ref); return r ? r.split('.')[0] : ''; };
const cbTracesUrl = (ref) => { const r = cbRefNorm(ref); return r ? `${CB_TRACES}${encodeURIComponent(r)}.pdf` : ''; };
// n° porté par un lien de l'annuaire (certains organismes publient l'adresse TRACES du certificat)
function cbRefDeLien(lien) { const l = cbLien(lien); if (!l.startsWith(CB_TRACES)) return ''; let f = l.slice(CB_TRACES.length).split(/[?#]/)[0].replace(/^digitally-signed\//, ''); try { f = decodeURIComponent(f); } catch (e) { return ''; } return cbRefNorm(f); }

/* ---------- Agence Bio : demande et réponse ---------- */
// cle : numeroBio (le plus sûr), siret, q (nom) ; valeur contrôlée, une seule à la fois
function cbAgenceUrl(cle, valeur) {
  const v = cle === 'numeroBio' ? cbNumeroBioNorm(valeur) : cle === 'siret' ? cbSiretNorm(valeur) : cle === 'q' ? cbTexte(valeur, 80) : ''; if (!v || (cle === 'q' && v.length < 2)) return '';
  return `${CB_AGENCE}?${cle}=${encodeURIComponent(v)}&nb=${CB_REPONSES_MAX}`;
}
// état d'un certificat de l'annuaire (les libellés inconnus restent « état non communiqué », jamais devinés)
function cbEtatCertificat(c) {
  const e = plier(cbTexte(c && c.etatCertification, 40)); if (/^non/.test(e)) return 'noncertifie'; if (/^engag/.test(e)) return 'certifie'; if (/^suspen/.test(e)) return 'suspendu'; if (/^(arret|retir)/.test(e)) return 'arrete';
  return !e && cbDate(c && c.dateArret) ? 'arrete' : !e && cbDate(c && c.dateSuspension) ? 'suspendu' : 'inconnu';
}
// un opérateur de la réponse, réduit à ce qui sert (jamais de personne, de téléphone, de courriel ni de rue)
function cbOperateur(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null; const L = (v, n) => (Array.isArray(v) ? v.slice(0, n) : []).filter((x) => x && typeof x === 'object');
  const nom = cbTexte(o.raisonSociale) || cbTexte(o.denominationcourante); const numeroBio = cbNumeroBioNorm(o.numeroBio); if (!nom || !numeroBio) return null;
  const rang = { certifie: 0, suspendu: 1, noncertifie: 2, inconnu: 3, arrete: 4 };
  // plusieurs certificats (organisme changé) : celui en cours, sinon le plus récent
  const C = L(o.certificats, 20).map((c) => ({ etat: cbEtatCertificat(c), organisme: cbTexte(c.organisme, 120), organismeCode: /^[A-Z]{2}-[A-ZÖØ]{3}-\d{2,3}$/.test(cbTexte(c.numeroControleEu, 20)) ? cbTexte(c.numeroControleEu, 20) : '', engagementLe: cbDate(c.dateEngagement), suspensionLe: cbDate(c.dateSuspension), arretLe: cbDate(c.dateArret), lien: cbLien(c.url) }))
    .sort((a, b) => (rang[a.etat] - rang[b.etat]) || String(b.arretLe || b.suspensionLe || b.engagementLe).localeCompare(String(a.arretLe || a.suspensionLe || a.engagementLe)));
  const c = C[0] || { etat: 'inconnu', organisme: '', organismeCode: '', engagementLe: '', suspensionLe: '', arretLe: '', lien: '' };
  const P = L(o.productions, 200).flatMap((p) => L(p.etatProductions, 20).map((e) => cbTexte(e.etatProduction, 10))); const conv = P.some((x) => /^C[123]$/.test(x)); const ab = P.includes('AB');
  const v = L(o.adressesOperateurs, 20).filter((a) => a.active !== false).map((a) => [/^\d{5}$/.test(cbTexte(a.codePostal, 10)) ? cbTexte(a.codePostal, 10) : '', cbTexte(a.ville, 60)].filter(Boolean).join(' ')).filter(Boolean);
  const enseigne = cbTexte(o.denominationcourante);
  return { nom, enseigne: enseigne && fdCleNom(enseigne) !== fdCleNom(nom) ? enseigne : '', numeroBio, siret: cbSiretNorm(o.siret), villes: uniq(v).slice(0, 3), activites: uniq(L(o.activites, 20).map((a) => cbTexte(a.nom, 60)).filter(Boolean)).slice(0, 6), ...c, etat: c.etat === 'certifie' && conv && !ab ? 'conversion' : c.etat, enConversion: c.etat === 'certifie' && conv, ref: cbRefDeLien(c.lien) };
}
// réponse de l'annuaire : { items } ou, pour un n° bio, une simple liste
function cbAgenceLire(j) {
  const L = Array.isArray(j) ? j : j && typeof j === 'object' && Array.isArray(j.items) ? j.items : null; if (!L) return fail('Réponse de l’Agence Bio illisible : réessayez plus tard.');
  const vus = new Set(); const O = L.slice(0, 50).map(cbOperateur).filter((o) => o && !vus.has(o.numeroBio) && vus.add(o.numeroBio)).slice(0, CB_REPONSES_MAX);
  if (L.length && !O.length) return fail('Réponse de l’Agence Bio illisible : réessayez plus tard.');
  const total = Array.isArray(j) ? L.length : Math.max(L.length, Math.round(num(j.nbTotal)) || 0); return okr({ operateurs: O, total });
}
// le bon opérateur, seulement s'il est sûr : n° bio déjà retenu pour la fiche, ou un seul opérateur au SIRET exact ; sinon la personne choisit
function cbChoisir(operateurs, { numeroBio, siret }) {
  const L = operateurs || []; const nb = cbNumeroBioNorm(numeroBio); const s = cbSiretNorm(siret);
  if (nb) { const o = L.find((x) => x.numeroBio === nb); if (o) return { operateur: o, par: 'numeroBio' }; }
  if (s) { const S = L.filter((x) => x.siret === s); if (S.length === 1) return { operateur: S[0], par: 'siret' }; }
  return { operateur: null, par: '' };
}
// ressemblance de deux noms : un mot propre en commun (formes juridiques et mots du métier écartés) ; sert à ranger et à signaler, jamais à choisir
const CB_MOTS_COMMUNS = new Set('sarl sas sasu scea scev earl gaec eurl snc sca scop gfa gmbh srl spa ltd bv nv kg ag slu et de des du la le les the and und fils filles freres pere cie champagne champagnes chateau domaine domaines maison vignoble vignobles cave caves vins vin wine viticulteur viticole exploitation societe ste ets etablissements groupe france'.split(' '));
const cbMotsPropres = (s) => fdCleNom(String(s || '').replace(/œ/gi, 'oe')).split(' ').filter((m) => m.length >= 3 && !CB_MOTS_COMMUNS.has(m));
function cbNomProche(a, b) { const A = cbMotsPropres(a); const B = cbMotsPropres(b); if (!A.length || !B.length) return !!fdCleNom(a) && fdCleNom(a) === fdCleNom(b); return A.some((m) => B.some((n) => n === m || (m.length >= 5 && n.length >= 5 && (n.startsWith(m) || m.startsWith(n))))); }
const cbRanger = (operateurs, nom) => (operateurs || []).map((o, i) => ({ o, i, p: cbNomProche(o.nom, nom) || cbNomProche(o.enseigne, nom) ? 0 : 1 })).sort((a, b) => a.p - b.p || a.i - b.i).map((x) => x.o);

/* ---------- fiche concernée ---------- */
const cbFiche = (db, domaine, id) => (domaine === CB_EXPLOITATION ? (db && db.entreprise) || null : domaine === 'partenaires' ? ((db && db.apporteurs) || []).find((x) => x && x.id === id) || null : FD_DOMAINES_IDS.includes(domaine) ? fdFournisseurDe(db, domaine, id) : null);
const cbNom = (db, domaine, id) => { const f = cbFiche(db, domaine, id); return String((f && f.nom) || '').trim(); };
const cbVerif = (f) => { const v = f && f.certifBio; return v && typeof v === 'object' && !Array.isArray(v) ? v : null; };
const cbSiret = (f) => cbSiretNorm((f || {}).siret) || cbSiretNorm((cbVerif(f) || {}).siret);
// un partenaire coché comme étant l'exploitation elle-même n'est pas un vendeur : sa fiche n'est ni vérifiée en nombre ni rappelée
const cbSuivie = (db, domaine, id) => !(domaine === 'partenaires' && drEstPropre(db, id));
// ce qui part, dans l'ordre : n° bio retenu, SIRET, nom → [{ cle, valeur }]
function cbDemandes(db, domaine, id, saisie) {
  const f = cbFiche(db, domaine, id); if (!f) return []; const s = saisie || {}; const v = cbVerif(f) || {}; const siret = s.siret !== undefined ? cbSiretNorm(s.siret) : cbSiret(f); const nom = cbTexte(s.nom !== undefined ? s.nom : f.nom, 80);
  // SIRET de la fiche changé depuis la vérification : le n° bio retenu désigne peut-être un autre opérateur
  const autre = !!siret && !!cbSiretNorm(v.siret) && siret !== cbSiretNorm(v.siret);
  return [{ cle: 'numeroBio', valeur: s.sansNumero || autre ? '' : cbNumeroBioNorm(v.numeroBio) }, { cle: 'siret', valeur: siret }, { cle: 'q', valeur: nom.length >= 2 ? nom : '' }].filter((x) => x.valeur);
}

/* ---------- vérification gardée ---------- */
const CB_VIDE = { source: '', le: '', quand: '', par: '', etat: '', nom: '', numeroBio: '', siret: '', organisme: '', organismeCode: '', engagementLe: '', suspensionLe: '', arretLe: '', enConversion: false, lien: '', ref: '', fin: '', avant: null };
function cbEcrire(db, domaine, id, x, o) {
  const f = cbFiche(db, domaine, id); if (!f) return fail(domaine === 'partenaires' ? 'Partenaire introuvable.' : domaine === CB_EXPLOITATION ? 'Exploitation introuvable.' : 'Fournisseur introuvable.');
  const quand = (o && o.maintenant) || new Date().toISOString(); const jour = (o && o.jour) || todayISO(); const p = cbVerif(f); const change = p && p.etat && p.etat !== x.etat;
  const avant = change ? { etat: cbTexte(p.etat, 20), le: cbDate(p.le), par: cbTexte(p.par, 60), organisme: cbTexte(p.organisme, 120) } : (p && p.avant) || null;
  const v = { ...CB_VIDE, ...x, le: jour, quand, par: (o && o.uid) || '', avant };
  if (domaine === CB_EXPLOITATION) db.entreprise = { ...db.entreprise, certifBio: v }; else f.certifBio = v;
  return okr({ etat: v.etat, change: !!change });
}
// opérateur de l'annuaire retenu pour la fiche ; le n° de certificat déjà noté est gardé si l'annuaire n'en donne pas et que l'organisme est le même
function cbNoter(db, domaine, id, operateur, o) {
  const op = operateur; if (!op || !op.numeroBio || !CB_ETATS[op.etat]) return fail('Choisissez l’opérateur dans la liste.'); const p = cbVerif(cbFiche(db, domaine, id)) || {};
  const ref = cbRefNorm(op.ref) || (op.organismeCode && cbOrganismeDeRef(p.ref) === op.organismeCode ? p.ref : '');
  return cbEcrire(db, domaine, id, { source: 'agencebio', etat: op.etat, nom: cbTexte(op.nom), numeroBio: cbNumeroBioNorm(op.numeroBio), siret: cbSiretNorm(op.siret), organisme: cbTexte(op.organisme, 120), organismeCode: cbTexte(op.organismeCode, 20), engagementLe: cbDate(op.engagementLe), suspensionLe: cbDate(op.suspensionLe), arretLe: cbDate(op.arretLe), enConversion: !!op.enConversion, lien: cbLien(op.lien), ref }, o);
}
// rien trouvé : la recherche est une trace elle aussi (le SIRET, le n° bio et le certificat déjà notés sont gardés)
function cbNoterIntrouvable(db, domaine, id, o) {
  const p = cbVerif(cbFiche(db, domaine, id)) || {}; return cbEcrire(db, domaine, id, { source: 'agencebio', etat: 'introuvable', siret: cbSiretNorm((o && o.siret) || '') || cbSiretNorm(p.siret), numeroBio: cbNumeroBioNorm(p.numeroBio), ref: cbRefNorm(p.ref) }, o);
}
// certificat TRACES lu : son n° est noté ; il ne dit rien d'une suspension connue de l'annuaire, dont l'état reste
function cbNoterCertificat(db, domaine, id, lu, o) {
  const f = cbFiche(db, domaine, id); if (!f) return fail('Fiche introuvable.'); const ref = cbRefNorm(lu && lu.ref); if (!ref) return fail(cbRefErreur(lu && lu.ref)); const p = cbVerif(f);
  if (p && p.source === 'agencebio' && p.etat && p.etat !== 'introuvable') { const v = { ...p, ref }; if (domaine === CB_EXPLOITATION) db.entreprise = { ...db.entreprise, certifBio: v }; else f.certifBio = v; return okr({ etat: v.etat, change: false }); }
  return cbEcrire(db, domaine, id, { source: 'traces', etat: 'certifie', nom: cbTexte(lu.nom), siret: cbSiretNorm((p || {}).siret), numeroBio: cbNumeroBioNorm((p || {}).numeroBio), organisme: cbTexte(lu.organisme, 120), organismeCode: cbOrganismeDeRef(ref), lien: cbTracesUrl(ref), ref, fin: cbDate(lu.fin) }, o);
}
// SIRET saisi pour un fournisseur ou l'exploitation (un partenaire a son propre champ)
function cbSiretEcrire(db, domaine, id, valeur) {
  const e = siretErreur(valeur); if (e) return fail(e, { champ: 'cbSiret' }); const f = cbFiche(db, domaine, id); if (!f) return fail('Fiche introuvable.'); const s = cbSiretNorm(valeur); const p = cbVerif(f);
  // un autre SIRET désigne un autre opérateur : le n° bio retenu ne vaut plus
  const v = { ...CB_VIDE, ...(p || {}), siret: s, ...(p && cbSiretNorm(p.siret) !== s ? { numeroBio: '' } : {}) }; if (domaine === CB_EXPLOITATION) db.entreprise = { ...db.entreprise, certifBio: v }; else f.certifBio = v; return okr();
}

/* ---------- état, alerte, rappel ---------- */
// → { k, v, depuis, aReverifier, prochaine }
function cbEtat(f, date) {
  const v = cbVerif(f); const t = date || todayISO(); if (!v || !v.etat || !isoOK(v.le)) return { k: 'jamais', v, depuis: '', aReverifier: false, prochaine: '' };
  const k = v.source === 'traces' && isoOK(v.fin) && v.fin < t ? 'expire' : CB_ETATS[v.etat] ? v.etat : 'inconnu'; const prochaine = ajouterMois(v.le, CB_DELAI_MOIS);
  return { k, v, depuis: k === 'suspendu' ? cbDate(v.suspensionLe) : k === 'arrete' ? cbDate(v.arretLe) : '', aReverifier: k !== 'introuvable' && !!prochaine && prochaine <= t, prochaine };
}
// suspendu ou arrêté à cette date : depuis la date publiée, sinon depuis le jour de la vérification
function cbAlerte(f, date) {
  const v = cbVerif(f); if (!v || !['suspendu', 'arrete'].includes(v.etat)) return null; const depuis = cbDate(v.etat === 'suspendu' ? v.suspensionLe : v.arretLe) || cbDate(v.le); if (!depuis || depuis > (date || todayISO())) return null;
  return { k: v.etat, depuis, le: cbDate(v.le) };
}
const cbAlerteTexte = (nom, a) => (a.k === 'suspendu' ? `Certification bio de « ${nom} » suspendue depuis le ${fmtDate(a.depuis)} (Agence Bio, vérifié le ${fmtDate(a.le)}).` : `Certification bio de « ${nom} » arrêtée depuis le ${fmtDate(a.depuis)} (Agence Bio, vérifié le ${fmtDate(a.le)}).`);
const cbDomaineModule = (d) => (d === 'partenaires' || d === CB_EXPLOITATION ? 'params' : fdModule(d));
function cbFiches(db, domaine) { return domaine === CB_EXPLOITATION ? [{ id: CB_EXPLOITATION, f: (db && db.entreprise) || {} }] : (domaine === 'partenaires' ? ((db && db.apporteurs) || []).filter((x) => x && x.id) : fdListeTous(db, domaine)).map((f) => ({ id: f.id, f })); }
// fiches vérifiées il y a plus de trois mois ; certificat de l'exploitation expiré ou à renouveler (il n'est signalé nulle part ailleurs)
function cbRappels(db, date, domaines) {
  const t = date || todayISO(); const out = [];
  (domaines || CB_DOMAINES).forEach((d) => { cbFiches(db, d).forEach(({ id, f }) => { const e = cbEtat(f, t); if (e.aReverifier && cbSuivie(db, d, id)) out.push({ quoi: 'verifier', domaine: d, id, nom: String(f.nom || ''), etat: e.k, le: e.v.le, prochaine: e.prochaine }); });
    if (d === CB_EXPLOITATION) fdATraiter(db, d, t).filter((r) => fdTypeCertificatBio(r.x.type)).forEach((r) => out.push({ quoi: 'certificat', domaine: d, id: r.x.id, nom: fdTypeNom(r.x.type), etat: r.etat, le: '', prochaine: r.x.fin })); });
  return out.sort((a, b) => String(a.prochaine).localeCompare(String(b.prochaine)) || a.nom.localeCompare(b.nom, 'fr'));
}
// fiches proposées à « Tout vérifier » : cochées d'office si déjà vérifiées, ou concernées par le bio (certificat rangé, livraison sous une revendication bio)
function cbAVerifier(db, domaines, date) {
  const t = date || todayISO(); const livreurs = (domaines || []).includes('partenaires') ? new Set(vendeurBioReceptions(db).map((x) => x.pid)) : new Set();
  return (domaines || []).flatMap((d) => cbFiches(db, d).filter((x) => cbSuivie(db, d, x.id) && cbTexte(x.f.nom, 80).length >= 2).map(({ id, f }) => { const e = cbEtat(f, t); const bio = fdDocs(db, d, id).some((x) => fdTypeCertificatBio(x.type)) || (d === 'partenaires' && livreurs.has(id));
    return { domaine: d, id, nom: String(f.nom || ''), siret: cbSiret(f), etat: e.k, le: e.v && e.k !== 'jamais' ? e.v.le : '', coche: e.k === 'jamais' ? bio : e.k !== 'introuvable' || bio, rang: e.aReverifier ? 0 : e.k === 'jamais' && bio ? 1 : e.k !== 'jamais' ? 2 : 3 }; }))
    .sort((a, b) => a.rang - b.rang || a.nom.localeCompare(b.nom, 'fr'));
}

/* ---------- certificat TRACES : lecture du texte du PDF ----------
   Le formulaire est le même dans toutes les langues (I.1 n°, I.3 nom de l'opérateur, I.4 organisme, I.8 validité) ; deux colonnes, donc deux
   rubriques sur une même ligne du texte. Rien n'est enregistré ici. */
const CB_LIB_NOM = 'Nom|Name|Nombre|Nome|Naam'; const CB_LIB_ORG = 'Autorité|Authority|Behörde|Autoridad|Autorità|Autoridade|Autoriteit';
function cbLireTraces(texte) {
  const t = String(texte == null ? '' : texte).slice(0, 60000).normalize('NFC').replace(/[ \t\u00a0\u202f]+/g, ' '); const ref = cbRefDansTexte(t); const i = t.search(/\bI\.\s?3\b/); const T = i >= 0 ? t.slice(i) : t;
  const n = new RegExp(`(?:^|\\n|\\s)(?:${CB_LIB_NOM}) ?:? (.{2,160}?)(?= (?:${CB_LIB_ORG})(?: |$)|\\n|$)`).exec(T); const a = new RegExp(`(?:^|\\n| )(?:${CB_LIB_ORG}) ?:? (?![/(])([^\\n(]{2,140})`).exec(T.replace(new RegExp(`\\bI\\.\\s?4[^\\n]*`), ' '));
  const D = '(\\d{2})[/.](\\d{2})[/.](\\d{4})'; const j = t.search(/\bI\.\s?8\b/); const V = j >= 0 ? t.slice(j) : t;
  const m = new RegExp(`(?:valable|valid|gültig|válid[oa]|valid[oa]|geldig)[^\\d]{0,60}${D}[^\\d]{1,60}?${D}`, 'i').exec(V) || new RegExp(`${D}\\s(?:au|to|zum|bis|hasta el|al|a|tot)\\s${D}`, 'i').exec(V);
  const iso = (d, mo, y) => cbDate(`${y}-${mo}-${d}`); let debut = m ? iso(m[1], m[2], m[3]) : ''; let fin = m ? iso(m[4], m[5], m[6]) : ''; if (debut && fin && fin < debut) { debut = ''; fin = ''; }
  return { ref, nom: n ? cbTexte(n[1]) : '', organisme: a ? cbTexte(a[1], 120) : '', organismeCode: cbOrganismeDeRef(ref), debut, fin };
}
// certificat lu → document proposé pour la fiche, et ce qui est à regarder avant de l'enregistrer (jamais un refus)
function cbDocPropose(db, domaine, id, lu, refDemandee) {
  const ref = cbRefNorm(lu && lu.ref) || cbRefNorm(refDemandee); const nom = cbNom(db, domaine, id); const avis = []; const t = todayISO();
  if (lu && lu.ref && cbRefNorm(refDemandee) && cbRefNorm(lu.ref) !== cbRefNorm(refDemandee)) avis.push({ k: 'numero', texte: `Le document porte un autre numéro : ${lu.ref}.` });
  if (lu && lu.nom && nom && !cbNomProche(lu.nom, nom)) avis.push({ k: 'nom', texte: `Ce certificat est au nom de « ${lu.nom} », pas de « ${nom} » : vérifiez que c’est bien le même opérateur.` });
  if (!lu || !lu.nom) avis.push({ k: 'sansNom', texte: 'Le nom de l’opérateur n’a pas pu être lu : regardez le document.' });
  if (!lu || !lu.debut || !lu.fin) avis.push({ k: 'dates', texte: 'Les dates de validité n’ont pas pu être lues : recopiez-les du document.' }); else if (lu.fin < t) avis.push({ k: 'expire', texte: `Ce certificat a expiré le ${fmtDate(lu.fin)} : demandez le n° du certificat en cours.` });
  const deja = fdDocs(db, domaine, id).find((x) => ref && cbRefNorm(x.numero) === ref) || null;
  return { preset: { fournisseurId: id, type: 'bio_ue', organisme: (lu && lu.organisme) || (lu && lu.organismeCode) || cbOrganismeDeRef(ref), numero: ref, debut: (lu && lu.debut) || '', fin: (lu && lu.fin) || '', notes: ref ? `Source : ${cbTracesUrl(ref)}` : '' }, avis, deja, ref };
}
// n° de certificat le plus récent déjà rangé sur la fiche (documents bio), sinon celui de la vérification
function cbRefConnue(db, domaine, id) {
  const v = cbVerif(cbFiche(db, domaine, id)); const D = fdDocs(db, domaine, id).filter((x) => fdTypeCertificatBio(x.type) && cbRefNorm(x.numero)).sort((a, b) => String(b.fin || '').localeCompare(String(a.fin || ''))); return cbRefNorm(v && v.ref) || (D[0] ? cbRefNorm(D[0].numero) : '');
}

/* ---------- audit et rapports ---------- */
const CB_TITRES = ['Opérateur', 'Rôle', 'État', 'Organisme', 'SIRET', 'N° bio', 'N° du certificat', 'Valable jusqu’au', 'Source', 'Vérifié le'];
const CB_ROLES = { intrants: 'fournisseur d’intrants', hygiene: 'fournisseur de produits d’hygiène', maintenance: 'fournisseur de produits de maintenance', partenaires: 'partenaire', exploitation: 'votre exploitation' };
function cbLigneTableau(db, domaine, id, f, t) {
  const e = cbEtat(f, t); const v = e.v || {}; const D = fdDocs(db, domaine, id).filter((x) => fdTypeCertificatBio(x.type)).sort((a, b) => String(b.fin || '').localeCompare(String(a.fin || ''))); const d = D.find((x) => fdValideLe(x, t)) || D[0] || null;
  return [String(f.nom || ''), CB_ROLES[domaine], e.k === 'jamais' && d ? '' : cbEtatNom(e.k), v.organisme ? `${v.organisme}${v.organismeCode ? ` (${v.organismeCode})` : ''}` : (d && d.organisme) || '', siretTexte(cbSiret(f)), v.numeroBio || '', cbRefNorm(v.ref) || (d && d.numero) || '', (d && d.fin) || v.fin || '', e.k === 'jamais' ? '' : CB_SOURCES[v.source] || '', e.k === 'jamais' ? '' : v.le];
}
// exploitation d'abord, puis les fournisseurs et partenaires vérifiés ou porteurs d'un certificat bio ; o.domaines, o.ids { domaine: Set } pour un rapport
function cbTableau(db, date, o) {
  const t = date || todayISO(); const x = o || {}; const lignes = (x.domaines || [CB_EXPLOITATION, 'partenaires', 'intrants', 'hygiene', 'maintenance']).flatMap((d) => cbFiches(db, d).filter(({ id }) => !x.ids || !x.ids[d] || x.ids[d].has(id)).filter(({ id, f }) => cbSuivie(db, d, id) && (cbEtat(f, t).k !== 'jamais' || fdDocs(db, d, id).some((y) => fdTypeCertificatBio(y.type))))
    .sort((a, b) => String(a.f.nom || '').localeCompare(String(b.f.nom || ''), 'fr')).map(({ id, f }) => cbLigneTableau(db, d, id, f, t)));
  return { titres: CB_TITRES, lignes, vide: 'Aucune certification bio vérifiée ni certificat rangé.' };
}
// ce qui manque à un dossier bio : certificat de l'exploitation
const cbExploitationOk = (db, date) => { const t = date || todayISO(); return fdDocs(db, CB_EXPLOITATION, CB_EXPLOITATION).some((x) => fdTypeCertificatBio(x.type) && fdValideLe(x, t)); };

/* ---------- synchronisation : la vérification la plus récente, entière ---------- */
function cbSyncRecaler(b, l, r, v) {
  const a = cbVerif(l); const c = cbVerif(r); if (!v || !a || !c || canon(a) === canon(c)) return v; const plus = String(c.quand || '') > String(a.quand || '') ? c : a; return canon(v.certifBio) === canon(plus) ? v : { ...v, certifBio: clone(plus) };
}
