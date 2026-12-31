/* ============ SIGNALER UN PROBLÈME, PROBLÈMES CONNUS, DONS (0.220.0-alpha.1) : règles ============
   La personne écrit ce qui s'est passé ; Œnotrack y joint quelques détails techniques, montrés avant l'envoi et retirables un par un. Jamais une
   donnée de la cave, un nom, un compte ni l'adresse d'un dossier : les détails sont faits ici, d'après une liste fermée (SIG_DETAILS), et le
   message d'erreur est filtré une seconde fois (sigErreurFiltre).
   Envoi : 34m-signalement-reseau.js, par le relais du site (config.json › signalement.relais, functions/api/signalement.js). Écrans :
   68xa-signaler.jsx. « Problèmes connus » : suivi.json, à côté d'index.html — changé sans nouvelle version. Dons : config.json › soutien.
   Rien dans la base : la liste de ses signalements reste sur l'appareil. */
const SIG_ADRESSE = 'feedback@oenotrack.fr';
const SIG_GRAVITES = [['bloque', 'Je suis bloqué', 'Bloqué : impossible de continuer'], ['genant', 'C’est gênant', 'Gênant : le travail continue'], ['idee', 'C’est une idée', 'Idée d’amélioration']];
const SIG_DETAILS = [['version', 'Version'], ['ecran', 'Écran ouvert'], ['langue', 'Langue'], ['navigateur', 'Navigateur et système'], ['erreur', 'Dernière erreur technique']];
const SIG_FAIT_MAX = 3000; const SIG_ATTENDU_MAX = 2000; const SIG_ERREUR_MAX = 900; const SIG_IMAGE_MAX = 300 * 1024; // octets de l'image réduite
const SIG_FILE_MAX = 5; const SIG_ENVOYES_MAX = 60; const SIG_ERREUR_AGE_MS = 24 * 3600 * 1000;
// même forme que dans le relais (changer l'une = changer l'autre)
const SIG_EMAIL_RE = /^[A-Za-z0-9][A-Za-z0-9._%+-]{0,63}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/;
const SIG_NUMERO_RE = /^OE-[2-9A-HJ-NP-Z]{6}$/;

// texte du message lui-même, lu par l'éditeur : en français dans toutes les langues (repère de tools/textes-a-traduire.cjs)
const sigFr = (s) => s;

/* ---------- détails techniques ---------- */
const SIG_NAVIGATEURS = { edge: ['Edge', /(?:EdgA?|EdgiOS)\/(\d+)/], samsung: ['Samsung Internet', /SamsungBrowser\/(\d+)/], firefox: ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/], opera: ['Opera', /(?:OPR|Opera)\/(\d+)/], chrome: ['Chrome', /(?:CriOS|Chrome|Chromium)\/(\d+)/], safari: ['Safari', /Version\/(\d+)/] };
const SIG_SYSTEMES = { android: 'Android', ios: 'iPhone ou iPad', windows: 'Windows', macos: 'macOS', linux: 'Linux' };
// « Chrome 130 · Windows » : jamais l'identification complète du navigateur (modèle du téléphone, versions exactes)
function sigNavigateur(ua, tactile, installee) {
  const u = String(ua || ''); const n = SIG_NAVIGATEURS[installNavigateur(u)]; const v = n ? (n[1].exec(u) || [])[1] : '';
  return [n ? `${n[0]}${v ? ` ${v}` : ''}` : 'Navigateur inconnu', SIG_SYSTEMES[installSysteme(u, tactile)] || 'système inconnu', ...(installee ? ['application installée'] : [])].join(' · ');
}
// écran : identifiants du module et de sa page, jamais celui d'une fiche (un identifiant de fiche porte un chiffre)
const sigEcran = (nav) => { const ok = (x) => typeof x === 'string' && /^[a-z][a-z_-]{0,29}$/i.test(x); const n = nav || {}; return ok(n.tab) ? `${n.tab}${ok(n.sub) ? `/${n.sub}` : ''}` : ''; };
// message d'erreur : après le filtre de l'enregistreur, tout ce qui est entre guillemets part (sauf un nom de variable), une adresse ne garde que son
// site, et ce qui ressemble à un n° de lot ou à un nombre long est masqué
function sigErreurFiltre(msg) {
  return stabMessageFiltre(msg).replace(/https?:\/\/([^\s/?#"'<>]+)[^\s"'<>]*/gi, '[$1]')
    .replace(/(^|[^\p{L}\p{N}])(["'«“`‘])(.*)(["'»”`’])(?![\p{L}\p{N}])/gu, (x, avant, o, dedans, f) => (/^[A-Za-z_$][\w$.]{0,40}$/.test(dedans) && !/\d/.test(dedans) ? x : `${avant}[…]`))
    .replace(/\b(?=[\w-]*\d)(?=[\w-]*[A-Za-z])[\w]+(?:-[\w]+)+\b/g, '[…]').replace(/\d{5,}/g, '[…]').replace(/\s+/g, ' ').trim();
}
// dernière erreur de cette session ou de la dernière fermeture inattendue, de moins d'un jour : « message · endroit : fonction ligne:colonne »
function sigErreurDe(stab, maintenant) {
  const o = stabNorm(stab); const t = Date.parse(maintenant || '') || Date.now(); const L = [...o.incidents.flatMap((x) => (Array.isArray(x.erreurs) ? x.erreurs : [])), ...o.erreurs].filter((e) => e && e.msg && t - Date.parse(e.t || '') < SIG_ERREUR_AGE_MS);
  const e = L[L.length - 1]; return e ? sigErreurTexte(e.msg, e.ou) : '';
}
// endroit fait par stabPile : noms de fonctions et positions seulement
function sigErreurTexte(msg, ou) {
  const m = sigErreurFiltre(msg); if (!m) return ''; const o = typeof ou === 'string' && /^[\w$.? :←-]+$/.test(ou) ? ou.trim() : '';
  return sigFr(`${m.slice(0, 380)}${o ? ` · endroit : ${o}` : ''}`).slice(0, SIG_ERREUR_MAX);
}
function sigDetails({ version, construction, nav, langue, ua, tactile, installee, stab, erreur, maintenant }) {
  const c = /^[\w-]{1,40}$/.test(String(construction || '')) ? String(construction) : '';
  return { version: String(version || ''), construction: c, ecran: sigEcran(nav), langue: /^[a-z]{2}$/.test(String(langue || '')) ? langue : '', navigateur: sigNavigateur(ua, tactile, installee), erreur: erreur && erreur.msg ? sigErreurTexte(erreur.msg, erreur.ou) : sigErreurDe(stab, maintenant) };
}
// lignes montrées dans le formulaire : [clé, libellé, valeur] ; une valeur vide n'est pas montrée
const sigDetailsLignes = (d) => SIG_DETAILS.map(([k, l]) => [k, l, k === 'version' && d.version && d.construction ? `${d.version} (${d.construction})` : (d[k] || '')]).filter((x) => x[2]);

/* ---------- signalement ---------- */
const sigTexteNet = (s, max) => String(s || '').replace(/\r\n?/g, '\n').trim().slice(0, max);
function sigControle(f) {
  const x = f || {}; if (!SIG_GRAVITES.some((g) => g[0] === x.gravite)) return fail('Choisissez si vous êtes bloqué, gêné ou si c’est une idée.', { champ: 'gravite' });
  if (sigTexteNet(x.fait, SIG_FAIT_MAX).length < 3) return fail('Dites en quelques mots ce qui s’est passé.', { champ: 'fait' });
  const e = String(x.email || '').trim(); if (e && (e.length > 120 || !SIG_EMAIL_RE.test(e))) return fail('Adresse e-mail incorrecte : corrigez-la ou laissez le champ vide.', { champ: 'email' });
  return okr();
}
// ce qui part, et rien d'autre : retires = { clé d'un détail: true }
function sigCharge(f, details, retires, cle) {
  const x = f || {}; const R = retires || {}; const d = details || {}; const contexte = {}; SIG_DETAILS.forEach(([k]) => { if (!R[k] && d[k]) contexte[k] = d[k]; }); if (contexte.version && d.construction) contexte.construction = d.construction;
  return { demande: 'envoi', cle, gravite: x.gravite, fait: sigTexteNet(x.fait, SIG_FAIT_MAX), attendu: sigTexteNet(x.attendu, SIG_ATTENDU_MAX), email: String(x.email || '').trim(), contexte, ...(x.image ? { image: x.image } : {}), piege: x.piege || '' };
}
// le même signalement en texte : montré avant l'envoi, copié, ou mis dans un message de sa propre messagerie
function sigTexte(c) {
  const L = [sigFr(`Gravité : ${(SIG_GRAVITES.find((g) => g[0] === c.gravite) || ['', '', '-'])[2]}`), '', 'Ce qui s’est passé :', c.fait || '-', '', 'Ce qui était attendu :', c.attendu || '(non dit)', '', sigFr(`Adresse pour la réponse : ${c.email || 'aucune'}`), sigFr(`Image : ${c.image ? 'une image jointe' : 'aucune'}`)];
  const D = sigDetailsLignes(c.contexte || {}); return [...L, ...(D.length ? ['', ...D.map(([, l, v]) => `${l} : ${v}`)] : [])].join('\n');
}
const SIG_MAILTO_MAX = 1700; // au-delà, plusieurs messageries coupent ou refusent le lien
function sigMailto(c) {
  const t = sigTexte({ ...c, image: '' }).replace(/\nImage : aucune/, ''); let corps = t; const url = (b) => `mailto:${SIG_ADRESSE}?subject=${encodeURIComponent('Œnotrack : signaler un problème')}&body=${encodeURIComponent(b.replace(/\n/g, '\r\n'))}`;
  while (url(corps).length > SIG_MAILTO_MAX && corps.length > 200) corps = `${Array.from(corps).slice(0, Math.floor(Array.from(corps).length * 0.85)).join('').replace(/…$/, '')}…`;
  return { url: url(corps), coupe: corps !== t };
}

/* ---------- signalements de cet appareil : envoyés, et ceux qui attendent ---------- */
const sigVide = () => ({ v: 1, envoyes: [], attente: [] });
function sigNorm(o) {
  const x = o && typeof o === 'object' && !Array.isArray(o) ? o : {}; const L = (v) => (Array.isArray(v) ? v.filter((y) => y && typeof y === 'object') : []);
  return { v: 1, envoyes: L(x.envoyes).filter((y) => SIG_NUMERO_RE.test(y.n || '')).slice(0, SIG_ENVOYES_MAX), attente: L(x.attente).filter((y) => y.charge && typeof y.charge === 'object' && /^[0-9a-f]{32}$/.test(y.charge.cle || '')).slice(0, SIG_FILE_MAX) };
}
const sigResume = (t) => { const s = String(t || '').replace(/\s+/g, ' ').trim(); return s.length > 90 ? `${s.slice(0, 89)}…` : s; };
// gardé pour plus tard : même signalement (même clé) remplacé ; au plus SIG_FILE_MAX, jamais un ancien effacé en silence
function sigGarder(o0, charge, le) {
  const o = sigNorm(o0); const reste = o.attente.filter((x) => x.charge.cle !== charge.cle); if (reste.length >= SIG_FILE_MAX) return fail('Cinq signalements attendent déjà sur cet appareil : envoyez-les ou retirez-en un.');
  return okr({ o: { ...o, attente: [...reste, { le, charge }] } });
}
function sigEnvoye(o0, charge, numero, le) {
  const o = sigNorm(o0); const x = { n: numero, le, gravite: charge.gravite, resume: sigResume(charge.fait), version: (charge.contexte || {}).version || '' };
  return { ...o, attente: o.attente.filter((y) => y.charge.cle !== charge.cle), envoyes: [x, ...o.envoyes.filter((y) => y.n !== numero)].slice(0, SIG_ENVOYES_MAX) };
}
const sigRetirerAttente = (o0, cle) => { const o = sigNorm(o0); return { ...o, attente: o.attente.filter((y) => y.charge.cle !== cle) }; };

/* ---------- problèmes connus : suivi.json ---------- */
const SUIVI_ETATS = [['signale', 'Signalé, à étudier', 'warn'], ['encours', 'En cours', 'info'], ['corrige', 'Corrigé', 'ok']];
const SUIVI_MAX = 400; const SUIVI_OCTETS_MAX = 300 * 1024;
// fichier du site → { maj, problemes [{ n, titre, titres, etat, version, le, numeros }] } ; une ligne mal faite est écartée, jamais toute la liste
function suiviLire(j) {
  if (!j || typeof j !== 'object' || Array.isArray(j) || !Array.isArray(j.problemes)) return fail('Liste illisible.'); const vus = new Set(); const t = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');
  const L = j.problemes.slice(0, SUIVI_MAX).map((p) => {
    if (!p || typeof p !== 'object') return null; const n = t(p.n, 12); const titre = t(p.titre, 160); if (!/^P\d{1,5}$/.test(n) || !titre || vus.has(n) || !SUIVI_ETATS.some((e) => e[0] === p.etat)) return null; vus.add(n);
    const titres = {}; if (p.titres && typeof p.titres === 'object') ['en', 'es', 'it', 'de', 'pt'].forEach((k) => { const x = t(p.titres[k], 200); if (x) titres[k] = x; });
    return { n, titre, titres, etat: p.etat, version: /^\d+\.\d+\.\d+(?:-[a-z]+\.\d+)?$/.test(p.version || '') ? p.version : '', le: isoOK(p.le) ? p.le : '', numeros: (Array.isArray(p.numeros) ? p.numeros : []).filter((x) => SIG_NUMERO_RE.test(x)).slice(0, 200) };
  }).filter(Boolean);
  const rang = { encours: 0, signale: 1, corrige: 2 }; L.sort((a, b) => rang[a.etat] - rang[b.etat] || (a.le < b.le ? 1 : a.le > b.le ? -1 : 0) || Number(b.n.slice(1)) - Number(a.n.slice(1)));
  return okr({ maj: isoOK(j.maj) ? j.maj : '', problemes: L });
}
const suiviTitre = (p, lg) => (lg && lg !== 'fr' && p.titres[lg]) || p.titre;
const suiviDe = (suivi, numero) => ((suivi && suivi.problemes) || []).find((p) => p.numeros.includes(numero)) || null;

/* ---------- dons : config.json › soutien ---------- */
// rien d'écrit, ou autre chose qu'une adresse https : null, et rien n'est affiché
function soutienDe(config) {
  const s = config && typeof config === 'object' && config.soutien && typeof config.soutien === 'object' ? config.soutien : {}; const a = typeof s.adresse === 'string' ? s.adresse.trim() : ''; if (!/^https:\/\//i.test(a) || a.length > 300) return null;
  const url = lienNorm(a); if (!url) return null; let u; try { u = new URL(url); } catch (e) { return null; } if (u.username || u.password) return null;
  return { adresse: u.href, hote: u.hostname.replace(/^www\./, ''), nom: (typeof s.nom === 'string' ? s.nom.replace(/\s+/g, ' ').trim().slice(0, 60) : '') || u.hostname.replace(/^www\./, '') };
}
