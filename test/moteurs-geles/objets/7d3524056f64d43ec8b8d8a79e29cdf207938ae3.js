/* ============ MOT DE PASSE DE L'ÉQUIPE : JAUGE ET REFUS DES MOTS DE PASSE ÉVIDENTS (0.205.0-alpha.1, audit L3b-02) ============
   Choix validé par l'exploitation (26/12/2026) : « une jauge et le refus des mots de passe évidents », sans proposition de mots au hasard ;
   un mot de passe déjà en place reste valable (ces règles ne servent qu'à la création et au changement).
   Ce mot de passe protège tout ce qui quitte l'appareil : une personne qui obtient un fichier peut essayer des milliards de mots de passe.
   - mdpEstimer(mdp, noms) → { bits, cause } : ordre de grandeur de ce qu'il faut essayer (puissance de 2), en découpant le mot de passe en
     morceaux — mots courants (MDP_COURANTS), noms de l'exploitation (mdpNoms), suites de touches, répétitions, années et dates comptent
     très peu ; un mot ordinaire compte un peu ; des caractères sans suite comptent plein. Estimation prudente, faite sur l'appareil, sans
     liste téléchargée ni bibliothèque.
   - mdpForce(mdp, noms) → { note 0 à 4, msg } (jauge) ; mdpEvident(mdp, noms) → '' ou la raison du refus.
   Même règle pour le mot de passe de l'appareil (coffre) et celui d'une archive du journal des accès. */
const MDP_BITS_MIN = 24; const MDP_BITS_BON = 42; const MDP_BITS_FORT = 58;
const MDP_COURANTS = ('motdepasse motdepass passe password passwd pass admin administrateur azerty qwerty azertyuiop qwertyuiop bonjour bonsoir salut soleil chocolat doudou loulou coucou chouchou jetaime amour marseille paris lyon bordeaux bourgogne alsace loire provence champagne reims epernay france '
  + 'cave caves cuve cuves cuverie chai vin vins vigne vignes vignoble vigneron vignerons vendange vendanges raisin raisins pressoir bouteille bouteilles flacon tirage degorgement assemblage cuvee millesime chardonnay pinot meunier merlot cabernet brut rose rouge blanc blancs noirs noir grand premier cru crus chateau domaine clos maison coop cooperative '
  + 'oenotrack enotrack equipe societe exploitation secret secrete chiffrement sauvegarde drive google dropbox onedrive ordinateur telephone internet wifi bienvenue welcome letmein iloveyou dragon monkey football princesse princess master superman batman pokemon starwars test essai demo toto titi tata coca maman papa famille '
  + 'janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre lundi mardi mercredi jeudi vendredi samedi dimanche printemps ete automne hiver '
  + 'martin bernard thomas petit robert richard durand dubois moreau laurent simon michel garcia david bertrand roux vincent fournier morel girard andre lefebvre mercier dupont lambert bonnet francois martinez marie jean pierre paul jacques nicolas julien sebastien alexandre antoine camille sophie julie').split(' ');
const MDP_SUITES = ['abcdefghijklmnopqrstuvwxyz', '01234567890', '0123456789', 'azertyuiop', 'qsdfghjklm', 'wxcvbn', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', '147258369', '789456123', 'aqwzsxedcrfvtgbyhnujikolpm', '1q2w3e4r5t6y7u8i9o0p', '1a2z3e4r5t6y7u8i9o0p'];
const MDP_SUITES_TOUTES = MDP_SUITES.flatMap((s) => [s, [...s].reverse().join('')]);
const MDP_LEET = { '@': 'a', 4: 'a', 3: 'e', '€': 'e', 1: 'i', '!': 'i', 0: 'o', 5: 's', $: 's', 7: 't' };
const mdpPlat = (s) => String(s || '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// noms connus de l'exploitation : société, sites, personnes, opérateurs, partenaires principaux — mots d'au moins 3 lettres
function mdpNoms(db) {
  if (!db) return []; const E = db.entreprise || {}; const L = [E.nom, E.marque, E.ville, E.adresse, E.email, ...(db.sites || []).map((x) => x && (x.nom || x.label)), ...(db.utilisateurs || []).flatMap((u) => (u ? [u.nom, u.identifiant] : [])), ...(db.operateurs || []).flatMap((o) => (o ? [o.nom, o.prenom] : []))];
  return uniq(L.filter((x) => typeof x === 'string').flatMap((x) => { const p = mdpPlat(x); const M = p.split(/[^a-z]+/).filter((m) => m.length >= 3 && !['les', 'des', 'fils', 'rue', 'sarl', 'scev', 'earl', 'com', 'and'].includes(m)); const colle = p.replace(/[^a-z]/g, ''); return colle.length >= 4 && colle.length <= 30 ? [...M, colle] : M; }));
}
function mdpEstimer(mdp, noms) {
  const s = mdpPlat(mdp); const N = new Set((noms || []).filter((x) => x && x.length >= 3)); const C = new Set(MDP_COURANTS); const connus = uniq([...N, ...C]).sort((a, b) => b.length - a.length); const leet = [...s].map((c) => MDP_LEET[c] || c).join('');
  if (!s) return { bits: 0, cause: '' };
  // même morceau répété du début à la fin (« abcabcabc », « aaaaaaaaaa »)
  for (let p = 1; p <= s.length / 2; p += 1) { if (s.length % p === 0 && s.slice(0, p).repeat(s.length / p) === s) return { bits: Math.min(20, mdpEstimer(s.slice(0, p), noms).bits + 2), cause: 'suite' }; }
  const vus = new Set(); const poids = { nom: 0, suite: 0, courant: 0 }; let bits = 0; let i = 0; let lettres = '';
  // lettres sans mot connu : un mot ordinaire (voyelles) se trouve dans un dictionnaire ; des lettres sans suite, non
  const mot = () => { if (!lettres) return; const L = lettres; lettres = ''; if (vus.has(L)) { bits += 1; return; } vus.add(L); const n = L.length; const v = (L.match(/[aeiouy]/g) || []).length; bits += n >= 4 && v / n < 0.2 ? 4.2 * n : Math.min(4.7 * n, 8 + 1.2 * (n - 1)); };
  while (i < s.length) {
    const c = s[i]; let run = 1; while (s[i + run] === c) run += 1;
    if (run >= 3) { mot(); bits += 3; poids.suite += run; i += run; continue; }
    const k = connus.find((w) => w.length >= 3 && (s.startsWith(w, i) || (w.length >= 4 && leet.startsWith(w, i))));
    if (k) { mot(); bits += vus.has(k) ? 1 : 5; vus.add(k); if (N.has(k)) poids.nom += k.length; else poids.courant += k.length; i += k.length; continue; }
    let q = 0; for (const x of MDP_SUITES_TOUTES) { let n = Math.min(x.length, s.length - i); while (n > q && n >= 3) { if (x.includes(s.slice(i, i + n))) { q = n; break; } n -= 1; } }
    if (q >= 4 || (q === 3 && /\d/.test(c))) { mot(); bits += 4; poids.suite += q; i += q; continue; }
    if (/[a-z]/.test(c)) { lettres += c; i += 1; continue; }
    mot();
    if (/\d/.test(c)) { const d = s.slice(i).match(/^\d+/)[0]; const an = /^(19|20)\d\d$/; if (an.test(d)) bits += 6; else if (/^(0[1-9]|[12]\d|3[01])(0[1-9]|1[0-2])((19|20)?\d\d)$/.test(d)) bits += 12; else bits += vus.has(d) ? 1 : 3.3 * d.length; vus.add(d); i += d.length; continue; }
    bits += /[\s\-_.,'’]/.test(c) || i === s.length - 1 ? 1 : 4; i += 1;
  }
  mot(); if (/[A-Z]/.test(String(mdp || '').slice(1)) && /[a-z]/.test(String(mdp || ''))) bits += 2;
  const cause = poids.nom && poids.nom >= poids.suite && poids.nom >= poids.courant ? 'nom' : poids.suite > poids.courant ? 'suite' : poids.courant ? 'courant' : ''; return { bits, cause };
}
const MDP_EVIDENT = {
  nom: 'Trop facile à deviner : il reprend le nom de l’exploitation, d’un site ou d’une personne.', suite: 'Trop facile à deviner : suite de touches, de chiffres ou répétition.',
  courant: 'Trop facile à deviner : mots très courants.', '': 'Trop facile à deviner : trop court ou trop simple.',
};
const MDP_CONSEIL = 'Prenez plutôt trois ou quatre mots sans rapport entre eux, ou une phrase à vous.';
function mdpEvident(mdp, noms) { const e = mdpEstimer(mdp, noms); return e.bits < MDP_BITS_MIN ? MDP_EVIDENT[e.cause] : ''; }
function mdpForce(mdp, noms, min) {
  const s = String(mdp || ''); if (s.length < (min || 10)) return { note: 0, msg: `Au moins ${min || 10} caractères.` };
  const e = mdpEstimer(s, noms); if (e.bits < MDP_BITS_MIN) return { note: 1, msg: MDP_EVIDENT[e.cause] };
  return e.bits < MDP_BITS_BON ? { note: 2, msg: 'Suffisant ; un ou deux mots de plus le rendraient solide.' } : e.bits < MDP_BITS_FORT ? { note: 3, msg: 'Solide.' } : { note: 4, msg: 'Très solide.' };
}
