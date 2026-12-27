// Glossaire du métier : signale, dans les tables de traduction, un mot écarté pour une notion (docs/glossaire/GLOSSAIRE.md).
// Usage : node tools/glossaire.cjs [--verifier] [--liste]
//   --verifier (ou rien) : code 1 si une ligne emploie un mot écarté ; --liste : les notions, le mot retenu par langue, les mots écartés, les exceptions
// Une ligne est lue quand son français contient la notion (« fr »), sans l'un des cas « sauf » ; seuls les mots « non » sont signalés
// (les autres variantes d'une langue ne le sont pas). Un cas juste se déclare dans EXCEPTIONS, avec sa raison.
const fs = require('fs'); const path = require('path');
const SRC = path.join(__dirname, '..', 'src'); const LANGUES = ['en', 'es', 'it', 'de', 'pt'];
// bornes de mot qui tiennent compte des accents
const mot = (x) => `(?<![\\p{L}])(?:${x})(?![\\p{L}])`;
const NOTIONS = [
  { id: 'sur lattes', fr: 'sur lattes', sauf: 'sur lies',
    mots: { en: 'sur lattes', es: 'en rima', it: 'in catasta', de: 'auf Latten', pt: 'em pilha' },
    non: { en: 'on (?:the )?lees|on (?:the )?laths|on slats|on racks', es: 'sobre (?:las )?lías|sobre listones|en latas', it: 'sui lieviti|sulle fecce|su listelli|sur lattes|sulle doghe', de: 'auf (?:der )?Hefe|sur lattes', pt: 'sobre (?:as )?borras|sobre ripas|em ripas|sur lattes' } },
  { id: 'sur pointes', fr: 'sur pointes', sauf: 'poignett',
    mots: { en: 'sur pointes', es: 'en punta', it: 'in punta', de: 'auf der Spitze', pt: 'em ponta' },
    non: { en: 'on (?:their )?(?:tips|points)', es: 'sobre (?:las )?puntas', it: 'sulle punte', de: 'auf Spitzen', pt: 'sobre (?:as )?pontas|sur pointes' } },
  { id: 'bourbes', fr: 'bourbes', sauf: 'lies?',
    mots: { en: 'settling deposits', es: 'fangos', it: 'fecce di mosto', de: 'Trub', pt: 'borras de mosto' },
    non: { en: 'lees|sludge|solids', es: 'lías|lodos|heces', it: 'fecce di vino|fanghi|feccia', de: 'Hefe|Schlempe', pt: 'borras de vinho|lamas' } },
  { id: 'lies', fr: 'lies', sauf: 'bourbes?|levures?|levain',
    mots: { en: 'lees', es: 'lías', it: 'fecce di vino', de: 'Hefe', pt: 'borras de vinho' },
    non: { en: 'sludge|settling deposits', es: 'fangos|heces|lodos', it: 'fecce di mosto|fanghi', de: 'Trub|Geläger', pt: 'borras de mosto|lamas' } },
  { id: 'apporteur', fr: 'apporteurs?', sauf: 'fournisseurs?|associés?|adhérents?|coopérat\\p{L}*',
    mots: { en: 'grower', es: 'aportador', it: 'conferitore', de: 'Anlieferer', pt: 'viticultor' },
    non: { en: 'suppliers?|contributors?', es: 'proveedor(?:es)?|socios?', it: 'fornitor[ei]|apportator[ei]', de: 'Lieferant(?:en)?|Zulieferer', pt: 'fornecedor(?:es)?|aportador(?:es)?' } },
  { id: 'partenaire', fr: 'partenaires?', sauf: 'associés?|associées?|adhérents?|coopérat\\p{L}*',
    mots: { en: 'partner', es: 'colaborador', it: 'partner', de: 'Partner', pt: 'parceiro' },
    non: { es: 'soci[oa]s?', it: 'soci[oa]?', de: 'Gesellschafter', pt: 'sócios?' } },
  { id: 'vin clair', fr: 'vins? clairs?', sauf: 'gomme|limpid\\p{L}*',
    mots: { en: 'base wine', es: 'vino base', it: 'vino base', de: 'Grundwein', pt: 'vinho base' },
    non: { en: 'clear wines?|still wines?', es: 'vinos? claros?', it: 'vin[oi] chiar[oi]', de: 'klarer? Weine?|Klarweine?', pt: 'vinhos? claros?' } },
  { id: 'marc (charge de pressoir)', fr: '(?:un|le|du|ce|chaque|dernier|n° de) marc|marcs? (?:n°|validés?|chargés?|annulés?|enregistrés?)', sauf: 'chapeau de marc|marcs? de raisins?|jus de presse|pressurages?|presser?|pressées?|décuvage|évacuer|égouttage|séparé du marc|contact avec le marc|pressoir versé|sous-produits|marc est enregistré',
    mots: { en: 'press load', es: 'prensada', it: 'pressata', de: 'Pressladung', pt: 'prensada' },
    non: { en: 'marcs?|pomace', es: 'marcs?|orujos?', it: 'marcs?|vinacce', de: 'Marcs?|Trester|Pressung(?:en)?', pt: 'marcs?|bagaços?|prensagens?' } },
  { id: 'rebêches', fr: 'rebêches?',
    mots: { en: 'rebêches', es: 'rebêches', it: 'rebêches', de: 'Rebêches', pt: 'rebêches' },
    non: { en: 'last pressings?|second pressings?', es: 'últim[oa]s prensad[oa]s', it: 'ultime (?:spremiture|pressature)', de: 'letzte[nr]? Pressung(?:en)?|Nachpresse', pt: 'últimas prensagens' } },
  { id: 'débourbage', fr: 'débourbages?',
    mots: { en: 'settling', es: 'desfangado', it: 'sfecciatura', de: 'Vorklärung', pt: 'defecação' },
    non: { en: 'débourbages?', es: 'débourbages?|desborres?', it: 'débourbages?', de: 'Débourbages?|Entschleimung', pt: 'débourbages?|desborras?|decantação' } },
  { id: 'soutirage', fr: 'soutirages?',
    mots: { en: 'racking', es: 'trasiego', it: 'travaso', de: 'Abstich', pt: 'trasfega' },
    non: { en: 'drawing off|soutirages?', es: 'soutirages?', it: 'svinature?|soutirages?', de: 'Soutirage', pt: 'soutirages?' }, sauf: 'transvasages?|écoulages?' },
  { id: 'ouillage', fr: 'ouillages?',
    mots: { en: 'topping', es: 'relleno', it: 'colmatura', de: 'Beifüllen', pt: 'atesto' },
    non: { en: 'ullag(?:e|ing)|topping[- ]up', es: 'ouillages?|atestado', it: 'rabbocc\\p{L}+|ouillages?', de: 'Auffüllen|Auffüllung(?:en)?|Ouillage', pt: 'ouillages?' } },
  { id: 'tirage', fr: 'tirages?', sauf: 'impression|jet d’encre',
    mots: { en: 'tirage', es: 'tiraje', it: 'tirage', de: 'Tirage', pt: 'tiragem' },
    non: { it: 'tiragg(?:io|i)' } },
  { id: 'liqueur de tirage', fr: 'liqueurs? de tirage',
    mots: { en: 'liqueur de tirage', es: 'licor de tiraje', it: 'liqueur de tirage', de: 'Fülldosage', pt: 'licor de tiragem' },
    non: { en: 'tirage liqueurs?|bottling liqueurs?', es: 'licor(?:es)? de tirage', it: 'sciropp[oi] (?:di tirage|zuccherin[oi])|liquor[ei] di tirage', de: 'Tirage-?[Ll]iköre?|Tirage-?[Ll]iqueurs?|Likör de Tirage', pt: 'licor(?:es)? de tirage' } },
  { id: 'liqueur d’expédition', fr: 'liqueurs? d[’\']expédition',
    mots: { en: 'dosage liqueur', es: 'licor de expedición', it: 'liqueur d’expédition', de: 'Versanddosage', pt: 'licor de expedição' },
    non: { en: 'shipping liqueurs?|expedition liqueurs?', es: 'licor(?:es)? de dosificación', it: 'sciropp[oi] di dosaggio|liquor[ei] di spedizione', de: 'Versand-?[Ll]iköre?|Expeditions-?[Ll]iköre?', pt: 'licor(?:es)? de dosagem' } },
  { id: 'remuage', fr: 'remuages?',
    mots: { en: 'riddling', es: 'removido', it: 'remuage', de: 'Rütteln', pt: 'remuage' },
    non: { es: 'remuages?(?! de)', it: 'remuaggio', de: 'Remuage', pt: 'remuagem|remoção' } },
  { id: 'dégorgement', fr: 'dégorgements?',
    mots: { en: 'disgorging', es: 'degüelle', it: 'sboccatura', de: 'Degorgieren', pt: 'dégorgement' },
    non: { en: 'disgorgements?', es: 'deg[oü]rg\\p{L}*', it: 'dégorgements?|degorgi\\p{L}*', de: 'Enthefen|Enthefung', pt: 'degorgements?|degolas?|degorjamentos?|desgorjamentos?|degolamentos?' } },
  { id: 'revendication', fr: 'revendications?', sauf: 'déclarations?|particulières?|fin de tirage|mentions?|désignations?|labels?|une ligne par transvasage|besoins de revendication',
    mots: { en: 'designation', es: 'reivindicación', it: 'rivendicazione', de: 'Bezeichnung', pt: 'reivindicação' },
    non: { en: 'claims?', es: 'menci(?:ón|ones)', it: 'menzion[ei]', de: 'Auslobung(?:en)?|Beanspruchung(?:en)?', pt: 'menç(?:ão|ões)' } },
  { id: 'contenant', fr: 'contenants?', sauf: 'conteneurs?|conditionnement|cols par|bennes?|déchets?|formats?',
    mots: { en: 'vessel', es: 'recipiente', it: 'contenitore', de: 'Behälter', pt: 'recipiente' },
    non: { en: 'containers?', es: 'contenedor(?:es)?', it: 'recipient[ei]', de: 'Gefäße?', pt: 'contentor(?:es)?' } },
  { id: 'cuve', fr: 'cuves?', sauf: 'bacs?',
    mots: { en: 'tank', es: 'depósito', it: 'vasca', de: 'Tank', pt: 'cuba' },
    non: { en: 'vats?', es: '(?<!pies? de |pie\\(s\\) de |pies? de la )(?:cubas?|tanques?)', it: 'serbato[io]', de: 'Bottich(?:e|en)?|Wannen?', pt: 'tanques?|depósitos?(?= de vinho)' } },
  { id: 'lot de vin', fr: 'lots? (?:finis?|de vin|de tirage|de cuve|d’assemblage)', sauf: 'fournisseurs?|audit|intrants?|produits?|fournitures?|consommables?',
    mots: { en: 'lot', es: 'lote', it: 'lotto', de: 'Partie', pt: 'lote' },
    non: { en: 'batch(?:es)?', es: 'partidas?', it: 'partit[ae] di vino', de: 'Tanklos(?:e|es)?|Fertiglos(?:e|es)?|(?:fertige[nr]?|Wein-?|Tirage-?) ?[Cc]hargen?', pt: 'partidas? de vinho' } },
  { id: 'parcelle', fr: 'parcelles?', sauf: 'cadastr\\p{L}*',
    mots: { en: 'plot', es: 'parcela', it: 'parcella', de: 'Parzelle', pt: 'parcela' },
    non: { en: 'parcels?', it: 'particell[ae]', de: 'Flurstücke?n?', pt: 'talh(?:ão|ões)' } },
  { id: 'flacon', fr: 'flacons?',
    mots: { en: 'bottle', es: 'botella', it: 'bottiglia', de: 'Flasche', pt: 'garrafa' },
    non: { en: 'flasks?|vials?', es: 'frascos?', it: 'flacon[ei]?', de: 'Flakons?', pt: 'frascos?' } },
  { id: 'mise en flacons', fr: 'mises? en flacons?',
    mots: { en: 'bottling', es: 'embotellado', it: 'imbottigliamento', de: 'Abfüllung', pt: 'engarrafamento' },
    non: { es: 'envasado', it: 'messa in bottiglia', de: 'Flaschenfüllung', pt: 'enchimento de garrafas' } },
  { id: 'taille (fraction)', fr: 'cuvées?[^.;]{0,20}(?:et|ou|\\+|,) tailles?',
    mots: { en: 'taille', es: 'taille', it: 'taille', de: 'Taille', pt: 'taille' },
    non: { en: 'second press(?:ings?)?|sizes?', es: 'tamaños?|cortes?', it: 'tagli[ao]?|dimension[ei]', de: 'Größen?', pt: 'tamanhos?|cortes?' } },
  // 0.214.0-alpha.1 : notions restées ouvertes en 0.210
  { id: 'intrant', fr: 'intrants?', sauf: 'additifs?',
    mots: { en: 'input', es: 'insumo', it: 'prodotto enologico', de: 'Behandlungsmittel', pt: 'produto enológico' },
    non: { en: 'additives?|consumables?', es: 'aditivos?|consumibles?', it: 'input|additiv[oi]', de: 'Betriebsmittel\\p{L}*|Zusatzstoff\\p{L}*', pt: 'insumos?|consumíve(?:l|is)|fator(?:es)? (?:de produção|enológicos?)' } },
  { id: 'levain', fr: 'levains?',
    mots: { en: 'yeast starter', es: 'pie de levadura', it: 'pied de cuve', de: 'Hefeansatz', pt: 'pé de levedura' },
    non: { en: 'levains?|leaven|sourdough', es: 'levains?|levadura madre|fermentos?|(?<!pies? de )levadura de tiraje', it: 'lievit[oi] madre|lievit[oi] di tirage|levains?', de: 'Levains?|Gärstarter\\p{L}*|Gäransatz\\p{L}*|Sauerteig', pt: 'levains?|fermentos?' } },
  { id: 'chantier (de tirage, de mise)', fr: 'chantiers?',
    mots: { en: 'run', es: 'jornada', it: 'cantiere', de: 'Einsatz', pt: 'jornada' },
    non: { en: 'sessions?|building sites?|worksites?|jobs?', es: 'obras?|campañas? de (?:tiraje|embotellado)', it: 'session[ei]', de: 'Baustellen?|(?:Abfüll)?[Tt]ermin(?:e|en|s)?|Tirage-Kampagnen?|(?:Abf|F)üllauftr\\p{L}*', pt: 'obras?|estaleiros?|campanhas? de (?:tiragem|engarrafamento)' } },
  { id: 'pressoir', fr: 'pressoirs?', sauf: 'jus de presse|vins? de presse',
    mots: { en: 'press', es: 'prensa', it: 'torchio', de: 'Kelter', pt: 'prensa' },
    non: { en: 'pressoirs?|winepress(?:es)?', es: 'lagar(?:es)?|pressoirs?', it: 'press[ae]|pressoirs?', de: 'Presse|Pressenbuch|Pressenprotokoll|Pressbuch\\p{L}*|Pressoirs?', pt: 'lagar(?:es)?|pressoirs?' } },
  { id: 'chai', fr: 'chais?', sauf: 'caves?|cuveries?|ma[iî]tres? de chai|ouvriers?|opérateurs?|chai à|chai de vertus|chai nocturne|cyber-chai|équipe|site chai',
    mots: { en: 'winery', es: 'bodega', it: 'cantina', de: 'Keller', pt: 'adega' },
    non: { en: 'cellars?|chais?', es: 'cavas?|naves?|chais?', it: 'chais?', de: 'Chai', pt: 'caves?|chais?' } },
  { id: 'cave (page Cave, flacons et emplacements)', fr: 'Cave ›|flacons? en cave|bouteilles? en cave|emplacements? de cave|étapes? de cave', sauf: 'chais?|sorties? de cave|plans? de cave',
    mots: { en: 'cellar', es: 'cava', it: 'cantina', de: 'Keller', pt: 'adega' },
    non: { en: 'wineries|winery|caves?', es: 'bodegas?', it: 'cav[ae]|grott[ae]', de: 'Höhlen?|Weingut', pt: 'caves?' } },
  { id: 'cave (l’exploitation : plan, sorties, inventaire, chef de cave)', fr: 'sorties? de cave|plans? de cave|inventaires? de cave|chefs? de cave', sauf: 'chais?|caves? et|Cave ›|emplacements? de cave',
    mots: { en: 'cellar', es: 'bodega', it: 'cantina', de: 'Keller', pt: 'adega' },
    non: { en: 'wineries|winery|caves?', es: 'cavas?', it: 'cav[ae]|grott[ae]', de: 'Höhlen?|Weingut', pt: 'caves?' } },
];
// Cas justes : [début du français, langue, notion, raison]
const EXCEPTIONS = [
  ['Sur lattes (entreillage)', 'en', 'sur lattes', 'le mot français, expliqué entre parenthèses'],
  ['Autre contenant', 'en', 'contenant', 'conditionnement des flacons : caisse, caisse-palette'],
  ['Autre contenant', 'es', 'contenant', 'conditionnement des flacons : caisse, caisse-palette'],
  ['Autre contenant', 'pt', 'contenant', 'conditionnement des flacons : caisse, caisse-palette'],
  ['＋ Contenant', 'en', 'contenant', 'conditionnement des flacons : caisse, caisse-palette'],
  ['＋ Contenant', 'es', 'contenant', 'conditionnement des flacons : caisse, caisse-palette'],
  ['＋ Contenant', 'pt', 'contenant', 'conditionnement des flacons : caisse, caisse-palette'],
  ['Nombre de contenants {a}', 'en', 'contenant', 'conditionnement des flacons : caisse, caisse-palette'],
  ['Nombre de contenants {a}', 'es', 'contenant', 'conditionnement des flacons : caisse, caisse-palette'],
  ['Nombre de contenants {a}', 'pt', 'contenant', 'conditionnement des flacons : caisse, caisse-palette'],
  ['Analyses › Échantillons › « 📷 Scanner »', 'es', 'flacon', 'flacon d’échantillon du laboratoire'],
  ['Analyses › Échantillons › « 📷 Scanner »', 'it', 'flacon', 'flacon d’échantillon du laboratoire'],
  ['Analyses › Échantillons › « 📷 Scanner »', 'pt', 'flacon', 'flacon d’échantillon du laboratoire'],
  ['ouiller ouillage ouillages', 'en', 'ouillage', 'mots-clés de recherche : tous les synonymes'],
  ['ouiller ouillage ouillages', 'de', 'ouillage', 'mots-clés de recherche : tous les synonymes'],
];
const tables = fs.readdirSync(SRC).filter((f) => /^17[b-z][a-z]*-|^17z\d{4}-trad-/.test(f)).sort();
const enPlus = String(process.env.OENOTRACK_TABLES_EN_PLUS || '').split(':').filter(Boolean); // tables en cours de rédaction, hors de src/
const T = new Function(`${tables.map((f) => fs.readFileSync(path.join(SRC, f), 'utf8')).concat(enPlus.map((f) => fs.readFileSync(f, 'utf8'))).join('\n')}\n;return { TRAD_TABLE, TRAD_MOTIFS };`)();
const lignes = [...T.TRAD_TABLE, ...T.TRAD_MOTIFS].filter((r) => Array.isArray(r) && r.length === 6 && r.every((x) => typeof x === 'string'));
const re = (x, f) => (x ? new RegExp(mot(x), f) : null);
function controler(L = lignes) {
  const N = NOTIONS.map((n) => ({ ...n, rfr: re(n.fr, 'iu'), rsauf: re(n.sauf, 'iu'), rnon: Object.fromEntries(Object.entries(n.non).map(([lg, x]) => [lg, re(x, 'iu')])) }));
  const pb = []; const servies = new Set();
  for (const r of L) for (const n of N) {
    if (!n.rfr.test(r[0]) || (n.rsauf && n.rsauf.test(r[0]))) continue;
    LANGUES.forEach((lg, i) => { const x = n.rnon[lg]; const m = x && x.exec(r[i + 1]); if (!m) return;
      const e = EXCEPTIONS.findIndex((y) => r[0].startsWith(y[0]) && y[1] === lg && y[2] === n.id); if (e >= 0) { servies.add(e); return; }
      pb.push({ lg, notion: n.id, mot: m[0], retenu: n.mots[lg], fr: r[0], tr: r[i + 1], i: m.index }); });
  }
  return { pb, inutiles: EXCEPTIONS.filter((x, i) => !servies.has(i)) };
}
module.exports = { NOTIONS, EXCEPTIONS, LANGUES, controler, lignes };
if (require.main === module) {
  if (process.argv.includes('--liste')) {
    for (const n of NOTIONS) { console.log(`\n${n.id}`); LANGUES.forEach((lg) => console.log(`  ${lg}  ${n.mots[lg]}${n.non[lg] ? `   (écarté : ${n.non[lg].replace(/\(\?[^)]*\)|\\p\{L\}[*+]|\(\?:|[)?\\]/g, '').replace(/\|/g, ', ')})` : ''}`)); }
    console.log(`\nExceptions (${EXCEPTIONS.length})`); EXCEPTIONS.forEach((x) => console.log(`  ${x[1]}  ${x[2]}  « ${x[0].slice(0, 70)} » : ${x[3]}`)); process.exit(0);
  }
  const { pb, inutiles } = controler();
  pb.forEach((x) => console.log(`${x.lg}  ${x.notion} : « ${x.mot} » au lieu de « ${x.retenu} »\n    ${x.fr.slice(0, 110)}\n    …${x.tr.slice(Math.max(0, x.i - 40), x.i + 60)}…`));
  inutiles.forEach((x) => console.log(`Exception qui ne sert plus : « ${x[0]} » (${x[1]}, ${x[2]})`));
  console.log(pb.length || inutiles.length ? `\nGlossaire : ${pb.length} mot(s) écarté(s), ${inutiles.length} exception(s) inutile(s).` : `Glossaire : aucun mot écarté (${NOTIONS.length} notions, ${lignes.length} lignes).`);
  process.exit(pb.length || inutiles.length ? 1 : 0);
}
