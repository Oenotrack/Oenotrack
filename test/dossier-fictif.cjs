// Dossier commun simulé, avec des appareils de versions différentes (moteurs gelés ou en cours) : coupures avant et après l'envoi, deux envois au même
// moment, appareils absents ou en consultation (0.225.0-alpha.1, bloc 309). Horloge et hasard fixés ; aucune donnée réelle.
const fs = require('fs'); const path = require('path'); const J = (x) => JSON.parse(JSON.stringify(x));
// moteur d'un dossier de sources (src, ou test/anciennes/<version>)
const charger = (dir) => new Function('React', fs.readdirSync(dir).filter((x) => /^[123].*\.js$/.test(x)).sort().map((x) => fs.readFileSync(path.join(dir, x), 'utf8')).join('\n').replace(/const \{ useState[^\n]*\n/, '')
  + '\n;return { APP_VERSION, normalizeDb, cloudSynchroniser, chiffrerTexte, dechiffrerTexte, enveloppeChiffree, importObj, baseVierge, syncEmpreinte, baseTexteOuvrir: typeof baseTexteOuvrir === "function" ? baseTexteOuvrir : null };')({});
function base(N) { const b = N.normalizeDb(N.baseStrictementVide()); b.contenants = Array.from({ length: 6 }, (_, i) => ({ id: `c${i}`, nom: `Cuve fictive ${i}`, siteId: b.sites[0].id, type: 'cuve', volMax: 1000, notes: '' })); return N.normalizeDb(b); }
/** V : { nom de version: moteur } ; V.ici : moteur en cours (envois légers) ; cfg : { cle, cond (écriture conditionnée par le service), panne (%), depart (ISO), base } */
function dossier(V, cfg) {
  cfg = cfg || {}; const N = V.ici; const k = cfg.cle || null; let g = cfg.graine || 7; const al = (n) => { g = (g * 1103515245 + 12345) % 2147483648; return Math.floor((g / 2147483648) * n); }; const tic = () => new Promise((r) => setImmediate(r));
  const S = { t: Date.parse(cfg.depart || '2027-03-01T08:00:00Z'), texte: null, rev: 0, revs: [], histo: {}, formes: [], panne: cfg.panne || 0, A: [], refus: null, erreurs: {}, al }; let n = 0; const iso = () => new Date(S.t).toISOString();
  const F = { conditionnel: !!cfg.cond,
    infoBase: async () => { await tic(); if (al(100) < S.panne) throw { reseau: true }; return S.texte === null ? null : { rev: String(S.rev) }; },
    lireBase: async () => { await tic(); if (al(100) < S.panne) throw { reseau: true }; return S.texte === null ? null : { texte: S.texte, rev: String(S.rev) }; },
    ecrireBase: async (d, s, rev) => { await tic(); if (S.refus) throw S.refus; const ailleurs = () => S.texte !== null && String(S.rev) !== String(rev); if (ailleurs()) throw { conflit: true }; const avant = String(S.rev); const x = al(100); if (x < S.panne) throw { reseau: true }; // coupé avant
      for (let i = al(3); i > 0; i -= 1) await tic(); if (cfg.cond && ailleurs()) throw { conflit: true }; S.texte = s; S.rev += 1; S.revs.push({ r: String(S.rev), s }); S.formes.push(s); if (x < S.panne * 2) throw { reseau: true }; // coupé après : écrit, sans réponse
      return cfg.cond ? { rev: String(S.rev) } : { rev: String(S.rev), id: 'f', tete: String(S.rev), avant }; },
    ecrases: cfg.cond ? undefined : async (d, w) => { await tic(); const i = S.revs.findIndex((x) => x.r === w.avant); const j = S.revs.findIndex((x) => x.r === w.tete); return i >= 0 && j > i + 1 ? S.revs.slice(i + 1, j).map((x) => x.s) : []; },
    listerDocs: async () => ({}), ecrireHistorique: async (d, nom, s) => { S.histo[nom] = s; } };
  const lire = async (M, s) => { let x = s; const e = M.enveloppeChiffree(x); if (e) x = await M.dechiffrerTexte(k, e); if (M.baseTexteOuvrir) x = await M.baseTexteOuvrir(x); const j = JSON.parse(x); return { db: M.importObj(j.db || j), sync: j.sync || null, version: j.appVersion || '' }; };
  const hote = (a) => { const M = V[a.v]; return { lireLocale: () => a.X, appliquer: (nd) => { a.X = nd; }, vide: (d) => M.baseVierge(d),
    snapLire: async (i) => { const x = a.snaps.find((y) => y.i === i); return x ? JSON.parse(x.d) : null; }, snapEcrire: async (i, d, garde) => { a.snaps = a.snaps.filter((y) => y.i !== i); a.snaps.push({ i, d: JSON.stringify(d) }); while (a.snaps.length > 9) { const p = a.snaps.findIndex((y) => !(garde || []).includes(y.i) && y.i !== i); if (p < 0) break; a.snaps.splice(p, 1); } },
    docLocal: async () => true, docLire: async () => null, docEcrire: async () => {}, appareil: { tag: a.q, nom: `Appareil ${a.q}` }, nouvelId: () => `s${(n += 1)}${a.q}`, maintenant: iso, aujourdhui: () => iso().slice(0, 10), pause: async () => { await tic(); await tic(); await tic(); }, lire: (s) => lire(M, s),
    construire: async (d, sync, L, o) => { const s = JSON.stringify({ format: 'oenotrack-sauvegarde', formatVersion: 1, appVersion: M.APP_VERSION, sync, db: d, fichiers: [] }); if (o && o.compresser) return k ? M.chiffrerTexteCompresse(k, s) : M.compresserTexte(s); return k ? M.chiffrerTexte(k, s) : s; }, ...(M === N ? { envoisLegers: true } : {}) }; };
  const T = { S, F, iso, lire: (s) => lire(N, s === undefined ? S.texte : s), forme: (s) => (N.texteCompresse(s === undefined ? S.texte : s) ? 'C' : '.'), formes: () => S.formes.map((s) => T.forme(s)).join(''),
    appareil: (q, v) => { const a = { q, v: v || 'ici', X: cfg.base ? J(cfg.base) : base(N), e: {}, snaps: [], ajouts: [] }; S.A.push(a); return a; },
    // comme l'interface : l'état de l'appareil est gardé même après un échec
    sync: async (a, o) => { const e = { ...a.e, docsDistants: {}, lignee: [...(a.e.lignee || [])] }; try { const r = await V[a.v].cloudSynchroniser(F, { nom: 'Dossier fictif' }, e, hote(a), o || {}); a.e = e; if (!r.interrompu && !r.attente) a.e.versionsDepuis = N.comprDepuis(a.e.versionsDepuis, iso()); return r; } catch (er) { a.e = e; const m = er && (er.tropRecent ? 'recent' : er.reseau ? 'reseau' : er.message || '?'); S.erreurs[m] = (S.erreurs[m] || 0) + 1; return { erreur: m }; } },
    saisir: (a) => { const id = `n${(n += 1)}${a.q}`; const X = J(a.X); X.contenants.push({ id, nom: `Cuve fictive ${id}`, siteId: X.sites[0].id, type: 'cuve', volMax: 10, notes: 'x'.repeat(al(200)) }); X.meta.modifLe = iso(); a.X = V[a.v].normalizeDb(X); a.ajouts.push(id); return id; },
    jours: (j) => { S.t += j * 86400000; }, minutes: (m) => { S.t += m * 60000; },
    // tous mis à jour, service rétabli : chacun synchronise à son tour ; → rien ne doit manquer nulle part, et tous ont la même base
    finir: async () => { S.panne = 0; S.refus = null; S.A.forEach((a) => { a.v = 'ici'; }); for (let i = 0; i < 8; i += 1) { T.minutes(1); for (const a of S.A) await T.sync(a); } const tous = S.A.flatMap((a) => a.ajouts); const manque = S.A.map((a) => { const la = new Set(a.X.contenants.map((c) => c.id)); return tous.filter((i) => !la.has(i)).length; }); return { saisies: tous.length, manque, egales: new Set(S.A.map((a) => N.syncEmpreinte(a.X))).size === 1, ok: !manque.some(Boolean) && new Set(S.A.map((a) => N.syncEmpreinte(a.X))).size === 1 }; } };
  return T;
}
/** Partie au hasard : app [[marque, version]], jours, pas (tours par jour), absent(q, j), passif(q, j) (lit sans rien saisir), maj(q, j) → version */
async function partie(V, cfg) {
  const T = dossier(V, cfg); const { S } = T; const A = cfg.app.map(([q, v]) => T.appareil(q, v)); for (const a of A) await T.sync(a);
  for (let j = 0; j < cfg.jours; j += 1) { T.jours(1);
    for (let p = 0; p < cfg.pas; p += 1) { T.minutes(1 + S.al(20)); const la = A.filter((a) => !cfg.absent || !cfg.absent(a.q, j)); const sa = la.filter((a) => !cfg.passif || !cfg.passif(a.q, j)); if (sa.length && S.al(3)) T.saisir(sa[S.al(sa.length)]);
      const L = la.filter(() => S.al(2)); if (S.al(2)) await Promise.all(L.map((a) => T.sync(a))); else for (const a of L) await T.sync(a); }
    if (cfg.maj) A.forEach((a) => { const v = cfg.maj(a.q, j); if (v) a.v = v; }); }
  const formes = T.formes(); return { ...(await T.finir()), formes, T };
}
module.exports = { charger, base, dossier, partie };
