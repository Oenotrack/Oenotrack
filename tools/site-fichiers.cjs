// Découpage de l'application pour le site (0.208.0-alpha.1, audit L8-02, L8-04, L8-05) — le fichier seul (dist/cuverie.html) garde tout dans une
// page ; le site sert une petite page et des fichiers à part, dans app/ :
//   - données de référence (DONNEES) : fichiers de src/ qui ne dépendent d'aucun autre ;
//   - langues : les tables de traduction, une langue par fichier (coupées par tranches de TRANCHE_TABLES tables : une nouvelle version n'ajoute
//     des lignes qu'à la dernière tranche, les autres ne sont pas retéléchargées) ; « cles » = les textes français, communs aux cinq langues ;
//   - moteur (fichiers 1x–3x) puis interface (4x–9x).
// Chaque fichier porte l'empreinte de son contenu dans son nom et dit quand il a fini (OENOTRACK_DEMARRAGE.recu) ; le moteur et l'interface vérifient
// d'abord que tout est là (OENOTRACK_DEMARRAGE.exige, tools/demarrage-modele.js) : aucun calcul ne se fait avec une table absente.
// Utilisé par build.mjs ; essais : test/t315.mjs.
const vm = require('vm'); const crypto = require('crypto');
const DONNEES = [
  ['cahiers', ['16of-cahiers-donnees.js']],
  ['communes', ['16oh-aires-donnees.js']],
  ['appellations', ['16oa-appellations-donnees.js', '16oda-appellations-complements-donnees.js']],
  ['douane', ['16yd-titres-donnees.js']],
  ['catalogues', ['16ka-catalogues-web.js']],
  ['icones', ['16ci-pictos-officiels-donnees.js', '16cj-icones-donnees.js']],
  ['exemple', ['35c-exemple-donnees.js']],
];
const LANGUES = ['en', 'es', 'it', 'de', 'pt']; // colonnes des tables, après le français (LANGUES_TRAD de 17b-langues.js)
const TRANCHE_TABLES = 60; // ne pas changer sans raison : toutes les langues seraient à reprendre
const estTable = (f) => /^17c-traductions\.js$|^17z[^/]*-trad-[^/]+\.js$/.test(f);
const trancheDe = (f) => { const m = /^17z(\d{4})-trad-/.exec(f); return m ? Math.floor(Number(m[1]) / TRANCHE_TABLES) : /^17c-/.test(f) ? 0 : Infinity; }; // nom long (pas encore rangé) : dernière tranche
const empreinte = (t) => crypto.createHash('sha256').update(t, 'utf8').digest();
const nommer = (nom, code) => { const h = empreinte(code); return { nom, fichier: `${nom}-${h.toString('hex').slice(0, 12)}.js`, code, sri: `sha256-${h.toString('base64')}`, octets: Buffer.byteLength(code, 'utf8') }; };

// tables de traduction → [{ t: lignes, m: motifs }] par tranche ; refuse une table qui ferait autre chose qu'ajouter des lignes
function tranches(files, lire) {
  const ctx = vm.createContext({}); const P = []; const B = new Map(); let nt = 0; let nm = 0;
  files.filter(estTable).forEach((f) => {
    const avant = Object.keys(ctx).length; vm.runInContext(lire(f), ctx, { filename: f });
    const { T, M } = vm.runInContext('({ T: TRAD_TABLE, M: TRAD_MOTIFS })', ctx);
    const autres = (lire(f).match(/^(?:const|let|var|function|class)\s+(\w+)/gm) || []).map((x) => x.split(/\s+/)[1]).filter((x) => x !== 'TRAD_TABLE' && x !== 'TRAD_MOTIFS');
    if (autres.length || Object.keys(ctx).length !== avant) throw new Error(`${f} : une table de traduction ne contient que des lignes (trouvé : ${autres.join(', ') || 'variable globale'})`);
    const k = trancheDe(f); if (!B.has(k)) { B.set(k, { t: [], m: [] }); P.push(k); }
    B.get(k).t.push(...T.slice(nt)); B.get(k).m.push(...M.slice(nm)); nt = T.length; nm = M.length;
  });
  if (P.some((k, i) => i && k < P[i - 1])) throw new Error('tables de traduction : ordre des tranches différent de celui des fichiers');
  // une ligne incomplète est ignorée, comme dans tradPreparer (17b-langues.js) ; tools/textes-a-traduire.cjs --controle les refuse de toute façon
  return P.map((k) => { const b = B.get(k); const bon = (r) => Array.isArray(r) && r[0]; return { t: b.t.filter(bon), m: b.m.filter(bon) }; });
}
function fichiersLangues(files, lire) {
  const S = tranches(files, lire); const L = { cles: [] }; LANGUES.forEach((lg) => { L[lg] = []; });
  S.forEach((s, i) => {
    const cl = [s.t.map((r) => r[0]), s.m.map((r) => r[0])]; const id = empreinte(JSON.stringify(cl)).toString('hex').slice(0, 12); // relie les colonnes à leurs textes français
    const ecrire = (nom, a, b) => nommer(`langue-${nom}-${i + 1}`, `OENOTRACK_DEMARRAGE.langue(${JSON.stringify(nom)},${i},${JSON.stringify(id)},${JSON.stringify(a)},${JSON.stringify(b)});\n`);
    L.cles.push(ecrire('cles', cl[0], cl[1]));
    LANGUES.forEach((lg, k) => L[lg].push(ecrire(lg, s.t.map((r) => r[k + 1] || ''), s.m.map((r) => r[k + 1] || ''))));
  });
  return L;
}
// { donnees: [fichier], langues: { cles, en… }, moteur, interface } ; files : src/ trié comme build.mjs ; compacter(texte) → code
function decouper(files, lire, compacter) {
  const pris = new Set(DONNEES.flatMap(([, F]) => F)); const manque = [...pris].filter((f) => !files.includes(f)); if (manque.length) throw new Error(`données de référence introuvables : ${manque.join(', ')}`);
  const double = files.find((f) => /^\s*(?:const|let|var|function)\s+OENOTRACK_DEMARRAGE\b/m.test(lire(f))); if (double) throw new Error(`${double} : le nom OENOTRACK_DEMARRAGE est celui du démarrage du site`);
  const joindre = (F) => F.map((f) => `\n${lire(f)}\n`).join('');
  const donnees = DONNEES.map(([nom, F]) => {
    const code = compacter(joindre(F));
    // chargées avant le moteur : elles doivent se lire seules, sans rien poser d'autre que leurs propres noms
    const ctx = vm.createContext({}); try { vm.runInContext(code, ctx, { filename: nom }); } catch (e) { throw new Error(`données « ${nom} » : elles dépendent d'un autre fichier (${e.message})`); }
    return nommer(nom, `${code.trimEnd()}\nOENOTRACK_DEMARRAGE.recu(${JSON.stringify(nom)});\n`);
  });
  const reste = files.filter((f) => !pris.has(f) && !estTable(f)); const partie = (nom, F) => nommer(nom, `OENOTRACK_DEMARRAGE.exige(${JSON.stringify(nom)});\n${compacter(joindre(F)).trimEnd()}\nOENOTRACK_DEMARRAGE.recu(${JSON.stringify(nom)});\n`);
  return { donnees, langues: fichiersLangues(files, lire), moteur: partie('moteur', reste.filter((f) => f[0] < '4')), interface: partie('interface', reste.filter((f) => f[0] >= '4')) };
}
// D.aide (0.209.0-alpha.1) : index du code pour « Comment faire ? », chargé à la première question seulement (tools/aide-index.cjs)
const tous = (D) => [...D.donnees, D.moteur, D.interface, ...Object.values(D.langues).flat(), ...(D.aide ? [D.aide] : [])];
module.exports = { DONNEES, LANGUES, TRANCHE_TABLES, estTable, trancheDe, tranches, fichiersLangues, decouper, nommer, tous };
