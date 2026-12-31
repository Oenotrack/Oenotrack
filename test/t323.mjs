// 0.209.0-alpha.1 (lot C) : « Comment faire ? » — une question, des extraits cherchés sur l'appareil (guides, visite, écrans et messages lus dans
// le code), une réponse qu'on suit. Sans IA : guides et étapes, écrans, messages ; avec IA (service simulé, aucun réseau) : extraits envoyés et
// rien de l'exploitation, étapes reliées aux guides, sources, nom inventé signalé, seconde recherche, données jointes seulement après l'aperçu,
// historique en mémoire, index illisible, modèle de l'ordinateur, anglais, téléphone. Jeu d'exemple (fictif).
import { open } from './ui.mjs'; import fs from 'fs';
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 1200) : ''); };
const txt = async (l) => ((await l.count()) ? (await l.first().innerText()).replace(/\s+/g, ' ') : ''); const w = (p, ms = 400) => p.waitForTimeout(ms); const ov = (p) => p.locator('.overlay').last();
const IA = { fournisseur: 'anthropic', cles: { anthropic: 'sk-ant-essai' }, modeles: { anthropic: 'modele-essai' }, usages: {}, consentements: {} };
const init = (c, lg) => `try { ${c ? `if (!localStorage.getItem('oenotrack-ia')) localStorage.setItem('oenotrack-ia', ${JSON.stringify(JSON.stringify(c))});` : ''} ${lg ? `if (!localStorage.getItem('oenotrack-langue')) localStorage.setItem('oenotrack-langue', '${lg}');` : ''} } catch (e) {}`;
// service simulé : la réponse dépend de la question et des extraits reçus (codes lus dans la demande)
const envois = []; const contenu = (b) => (b.messages || []).map((m) => (typeof m.content === 'string' ? m.content : (m.content || []).map((c) => c.text || '').join('\n'))).join('\n');
const question = (t) => (/Question de l’utilisateur :\s*<question>\s*([\s\S]*?)\s*<\/question>/.exec(t) || [])[1] || ''; const code = (t, re) => (re.exec(t) || [])[1] || '';
const repondre = (t) => {
  const q = question(t);
  if (/sulfitage|sulphit/i.test(q)) {
    const G = code(t, /titre="(G\d+) ·/); const E = code(t, /titre="([EM]\d+) ·/);
    return { reponse: 'Ouvrez les opérations, choisissez « Sulfitage », puis « ✓ Valider ». Le bouton « Turbo-soufre magique » n’existe pas.', etapes: [{ texte: 'Ouvrez le choix des opérations.', source: `${G}.1`, module: null, sub: null }, { texte: 'Remplissez le formulaire.', source: `${G}.2`, module: null, sub: null }, { texte: 'Relisez le journal.', source: E, module: 'ops', sub: 'journal' }, { texte: 'Étape vers un module inconnu.', source: 'G99.1', module: 'module-inconnu', sub: null }], sources: [G, E, 'E99'], suffisant: true, chercher: [], donnees: false };
  }
  if (/zorglub/i.test(q)) return /seconde recherche/.test(t) ? { reponse: 'Trouvé à la seconde recherche.', etapes: [], sources: [code(t, /titre="([A-Z]\d+) ·/)], suffisant: false, chercher: ['tirage'], donnees: false } : { reponse: 'Je ne trouve pas.', etapes: [], sources: [], suffisant: false, chercher: ['dégorgement', 'pointes'], donnees: false };
  if (/reste/i.test(q)) return { reponse: /jointes avec son accord/.test(t) ? 'D’après vos données : du vin est en cave.' : 'Regardez dans la Cuverie.', etapes: [], sources: [], suffisant: true, chercher: [], donnees: true };
  return { reponse: 'Réponse fictive.', etapes: [], sources: [], suffisant: true, chercher: [], donnees: false };
};
const routes = async (route, u) => {
  const local = u.startsWith('http://localhost:11434/'); if (!u.startsWith('https://api.anthropic.com/') && !local) return false;
  const ouvert = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; if (route.request().method() === 'OPTIONS') { await route.fulfill({ status: 204, headers: ouvert }); return true; }
  const b = JSON.parse(route.request().postData() || '{}'); const t = contenu(b); envois.push({ t, sys: local ? '' : String(b.system || ''), local }); const r = JSON.stringify(repondre(t));
  await route.fulfill({ contentType: 'application/json', headers: ouvert, body: JSON.stringify(local ? { choices: [{ message: { content: r }, finish_reason: 'stop' }] } : { content: [{ type: 'text', text: r }], stop_reason: 'end_turn' }) }); return true;
};
const ouvrir = async (p) => { await p.locator('[data-aide-bouton]').first().click(); await w(p); }; const champ = (p) => ov(p).locator('[data-guides-recherche]');
const demander = async (p, q, n) => { await champ(p).fill(q); await w(p, 200); await p.locator('[data-ia-bouton="aide"]').click(); await p.waitForSelector(`[data-aide-echange="${n}"]`, { timeout: 20000 }).catch(() => {}); await w(p, 200); };
const largeur = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

/* ---------- 1. sans IA ---------- */
{
  const { browser, page, errors } = await open({ routes, viewport: { width: 1360, height: 950 } }); page.setDefaultTimeout(12000);
  await page.click('#tab-intrants'); await w(page); await ouvrir(page); const F = ov(page); const t0 = await txt(F);
  ok('1. la question vient d’abord ; sans IA, c’est dit : tout se cherche sur l’appareil, rien n’est envoyé', /votre question/i.test(t0) && t0.search(/votre question/i) < t0.search(/pour l’écran ouvert/i) && /rien n’est envoyé/.test(await txt(F.locator('[data-aide-sans-ia]'))) && (await page.locator('[data-assistant-aide], [data-aide-envoyer]').count()) === 0, t0.slice(0, 400));
  ok('1. guides de l’écran ouvert en premier, puis tous les thèmes', (await F.locator('[data-guides-ecran="intrants"] [data-guide-ecran]').count()) > 0 && (await F.locator('[data-guides-tuile]').count()) >= 7);
  await F.locator('[data-aide-exemples] button').first().click(); await w(page, 200); ok('1. un exemple remplit la question ; les guides proches s’affichent en tapant', (await champ(page).inputValue()).length > 10 && (await F.locator('[data-guides-resultats]').count()) === 1);
  ok('1. l’index du code n’est pas lu tant que rien n’est demandé', await page.evaluate(() => AIDE_INDEX.data === null && !AIDE_INDEX.promesse));
  await champ(page).fill('Pourquoi mon dégorgement est-il refusé, bouteilles pas sur pointes ?'); await champ(page).press('Enter'); await page.waitForSelector('[data-aide-trouve]', { timeout: 20000 }).catch(() => {}); await w(page, 200);
  const r = await txt(F.locator('[data-aide-trouve]')); ok('1. « Pourquoi… refusé ? » : un guide avec ses étapes, et le message de refus lu dans l’application', (await F.locator('[data-aide-trouve-guide]').count()) > 0 && /Message de refus/i.test(r) && /sur pointes/.test(r), r.slice(0, 900)); ok('1. … ce que disent les messages vient en premier, avant les guides', /^Ce que disent les écrans et les messages/i.test(r) && /sur pointes/.test(r.slice(0, 500)), r.slice(0, 700));
  ok('1. ce qui s’affiche se lit : ni code ni nom de fonction', !!r && !/⟨|=>|function|\bconst\b|\$\{/.test(r), r); await page.screenshot({ path: `${SC}/shots/t323-sans-ia.png` });
  await F.locator('[data-aide-montrer]').first().click(); await w(page, 1500); const retour = page.locator('button', { hasText: /Revenir à la réponse/ }); ok('1. « Me montrer » désigne l’étape à l’écran et propose de revenir à la réponse', (await retour.count()) > 0, (await txt(page.locator('body'))).slice(-400)); await page.screenshot({ path: `${SC}/shots/t323-montrer.png` });
  if (await retour.count()) await retour.first().click(); else await page.keyboard.press('Escape'); await w(page, 600); ok('1. … la question et la réponse sont encore là', /pas sur pointes/.test(await txt(page.locator('[data-aide-echange]'))));
  const ouvrirE = page.locator('[data-aide-ouvrir]').first(); const vers = await ouvrirE.getAttribute('data-aide-ouvrir'); await ouvrirE.click(); await w(page, 800); const la = await page.evaluate(() => { const e = document.querySelector('.menu-lat-item[aria-current="page"], #tab-params[aria-current="page"]'); return e ? e.id : ''; }); ok('1. « Ouvrir l’écran » ouvre le module et ferme la fenêtre', (await page.locator('.overlay').count()) === 0 && la === `tab-${vers.split('|')[0]}`, [vers, la]);
  await ouvrir(page); await champ(page).fill('zzzqqq wwwxxx'); await champ(page).press('Enter'); await page.waitForSelector('[data-aide-rien]', { timeout: 20000 }).catch(() => {}); ok('1. rien trouvé : dit clairement, avec un conseil', /essayez avec d’autres mots/.test(await txt(page.locator('[data-aide-rien]'))));
  ok('1. questions précédentes repliées, rien d’enregistré sur l’appareil', (await page.locator('[data-aide-avant="1"]').count()) === 1 && !JSON.stringify(await page.evaluate(() => ({ ...localStorage, ...sessionStorage }))).includes('pas sur pointes ?'));
  await page.locator('[data-aide-effacer]').click(); await w(page, 200); ok('1. « Effacer mes questions »', (await page.locator('[data-aide-echange]').count()) === 0);
  ok('1. aucun envoi, aucune erreur', !envois.length && !errors.length, errors); await browser.close();
}

/* ---------- 2. avec IA ---------- */
{
  const { browser, page, errors } = await open({ init: init(IA), routes, jeu: 'complet', viewport: { width: 1360, height: 950 } }); page.setDefaultTimeout(15000);
  const X = await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const P = Object.values(replay(JSON.parse(JSON.stringify(d))).portions).filter((x) => x.vol > 100); const c = d.contenants.find((y) => y.statut !== 'archive' && /\d/.test(y.nom) && P.some((x) => x.contenantId === y.id)); return { cuve: c.nom, lot: d.lots.find((l) => l.id === P.find((x) => x.contenantId === c.id).lotId).code, noms: [d.settings.entreprise && d.settings.entreprise.nom, ...d.apporteurs.map((a) => a.nom), ...d.lots.map((l) => l.code), ...d.operateurs.map((o) => o.nom)].filter((n) => n && n.length > 5) }; });
  await ouvrir(page); ok('2. avec un service réglé : ce qui part est dit avant la première question', /Rien de votre exploitation n’est envoyé/.test(await txt(page.locator('[data-aide-envoie]'))) && (await page.locator('[data-assistant-aide]').count()) === 1);
  await demander(page, 'Comment enregistrer un sulfitage ?', 0); const e0 = envois[0] || { t: '', sys: '' };
  ok('2. la demande porte des extraits de l’application : guides, écrans ou règles lus dans le code', envois.length === 1 && /titre="G\d+ ·/.test(e0.t) && /titre="[EM]\d+ ·/.test(e0.t) && /Écran ouvert/.test(e0.t) && /Modules affichés/.test(e0.t), e0.t.slice(0, 700));
  ok('2. … taille bornée (moins de 40 000 signes), et non toute la documentation', e0.t.length > 6000 && e0.t.length < 40000, e0.t.length); const fuite = X.noms.filter((n) => e0.t.includes(n) || e0.sys.includes(n)); ok('2. … aucun lot, partenaire, opérateur ni nom de l’exploitation', X.noms.length > 20 && !fuite.length, fuite);
  const R = page.locator('[data-aide-reponse="complete"]'); ok('2. réponse en étapes numérotées ; module inconnu sans bouton', (await R.locator('[data-aide-etape]').count()) === 4 && (await R.locator('[data-aide-etape="3"] button').count()) === 0 && (await R.locator('[data-aide-ouvrir]').count()) >= 1, await txt(R));
  ok('2. une étape tirée d’un guide se fait montrer', (await R.locator('[data-aide-montrer]').count()) >= 1); ok('2. nom inventé signalé, noms réels non signalés', (await R.locator('[data-aide-inconnus="1"]').count()) === 1 && (await R.locator('[data-aide-inconnu="Turbo-soufre magique"]').count()) === 1 && /ne connaît pas/.test(await txt(R)), await txt(R));
  await R.locator('[data-aide-sources] summary').click(); ok('2. sources citées : seulement celles envoyées', (await R.locator('[data-aide-source]').count()) === 2 && /D’où vient cette réponse \(2\)/.test(await txt(R.locator('[data-aide-sources]')))); await page.screenshot({ path: `${SC}/shots/t323-ia.png` });
  // seconde recherche, une seule
  const n1 = envois.length; await demander(page, 'Mes flacons font zorglub, que faire ?', 1); const S = envois.slice(n1); ok('2. l’assistant dit qu’il lui manque quelque chose : une seconde recherche avec ses mots, une seule', S.length === 2 && /seconde recherche/.test(S[1].t) && /pointes/.test(S[1].t) && S[1].t !== S[0].t, S.map((x) => x.t.length));
  ok('2. … réponse encore incomplète : dit clairement', (await page.locator('[data-aide-echange="1"] [data-aide-partielle]').count()) === 1); ok('2. … l’échange d’avant, question et réponse, accompagne la question', S.length > 0 && /Comment enregistrer un sulfitage/.test(S[0].t) && /Échanges précédents/.test(S[0].t) && /<reponse>\s*Ouvrez les opérations/.test(S[0].t)); ok('2. historique : la question d’avant est repliée', (await page.locator('[data-aide-avant="1"]').count()) === 1);
  // données de l'exploitation : jamais d'office
  await champ(page).fill(`Combien reste-t-il dans ${X.cuve} ?`); await w(page, 300); ok('2. question sur une cuve : l’assistant dit qu’il ne la voit pas (usage à part, désactivé)', (await page.locator('[data-aide-donnees="inactif"]').count()) === 1, X.cuve);
  await page.locator('[data-aide-donnees] summary').click(); await page.locator('[data-ia-activer="aideDonnees"]').click(); await w(page, 400); ok('2. … activé sur place : une case à cocher, décochée', (await page.locator('[data-aide-donnees="possible"]').count()) === 1 && !(await page.locator('[data-aide-joindre] input').isChecked()));
  const n2 = envois.length; await page.locator('[data-ia-bouton="aide"]').click(); await page.waitForSelector('[data-aide-echange="2"]').catch(() => {}); await w(page, 200); ok('2. … case décochée : aucune donnée ne part', envois.length === n2 + 1 && !envois[n2].t.includes(X.lot) && !/jointes avec son accord/.test(envois[n2].t));
  await page.locator('[data-aide-avec-donnees]').click(); await page.waitForSelector('[data-ia-apercu="aideDonnees"]').catch(() => {}); const ap = await txt(page.locator('[data-ia-apercu]')); ok('2. « Redemander avec mes lots… » : aperçu complet avant l’envoi, rien n’est encore parti', envois.length === n2 + 1 && ap.includes(X.lot), ap.slice(0, 500));
  await ov(page).locator('button', { hasText: 'Annuler' }).first().click(); await w(page, 500); ok('2. … « Annuler » : rien n’est envoyé, l’ancienne réponse reste', envois.length === n2 + 1 && (await page.locator('[data-aide-echange="2"]').count()) === 1);
  await page.locator('[data-aide-avec-donnees]').click(); await page.waitForSelector('[data-ia-apercu="aideDonnees"]').catch(() => {}); ok('2. … l’accord est redemandé à chaque fois (pas de « ne plus demander »)', !/ne plus demander/i.test(await txt(ov(page)))); await ov(page).locator('button', { hasText: /Envoyer/ }).first().click(); await page.waitForSelector('[data-aide-echange="3"]').catch(() => {}); await w(page, 200);
  ok('2. … envoyé après accord : la cuve et son lot, et la réponse s’en sert', envois.length === n2 + 2 && /jointes avec son accord/.test(envois[n2 + 1].t) && envois[n2 + 1].t.includes(X.lot) && /D’après vos données/.test(await txt(page.locator('[data-aide-echange="3"]'))));
  // index illisible
  await page.evaluate(() => { AIDE_INDEX.data = null; AIDE_INDEX.promesse = null; const e = document.getElementById('aide-code'); window.__idx = e.textContent; e.textContent = '!!'; }); await demander(page, 'Où est la DRM ?', 4); ok('2. index illisible : la réponse vient des guides, et c’est dit', (await page.locator('[data-aide-echange="4"] [data-aide-sans-code]').count()) === 1 && !/titre="[EM]\d+ ·/.test(envois[envois.length - 1].t));
  await page.evaluate(() => { document.getElementById('aide-code').textContent = window.__idx; }); await demander(page, 'Et le registre ?', 5); ok('2. … nouvel essai à la question suivante', (await page.locator('[data-aide-echange="5"]').count()) === 1 && (await page.locator('[data-aide-echange="5"] [data-aide-sans-code]').count()) === 0);
  ok('2. rien d’enregistré : ni question ni réponse', !/zorglub|D’après vos données/.test(JSON.stringify(await page.evaluate(() => ({ ...localStorage }))))); ok('2. aucune erreur', !errors.length, errors); await browser.close();
}

/* ---------- 3. modèle de l'ordinateur ---------- */
{
  const c = { fournisseur: 'perso', cles: {}, modeles: { perso: 'essai-local' }, url: 'http://localhost:11434/v1', local: { outil: 'ollama', url: 'http://localhost:11434/v1', modele: 'essai-local' }, usages: {}, consentements: {} };
  const { browser, page, errors } = await open({ init: init(c), routes }); page.setDefaultTimeout(15000); await ouvrir(page); const n = envois.length; await demander(page, 'Comment enregistrer un sulfitage ?', 0); const e = envois[n];
  ok('3. modèle installé sur l’ordinateur : envoi réduit (moins de 14 000 signes), même recherche', !!e && e.local && e.t.length < 14000 && /titre="G\d+ ·/.test(e.t), e && e.t.length); ok('3. aucune erreur', !errors.length, errors); await browser.close();
}

/* ---------- 4. anglais, téléphone ---------- */
{
  const { browser, page, errors } = await open({ init: init(IA, 'en'), routes, viewport: { width: 390, height: 844 }, mobile: true }); page.setDefaultTimeout(20000);
  await page.locator('[data-barre-basse-item="menu"]').waitFor({ timeout: 60000 }); await w(page, 1500); await ouvrir(page); const t = await txt(ov(page)); ok('4. téléphone, anglais : question, bouton et phrase traduits', /Your question/i.test(t) && !/Votre question|Demander|Pour l’écran ouvert|Rien de votre exploitation/i.test(t), t.slice(0, 600)); ok('4. … rien ne dépasse de l’écran', await largeur(page));
  const n = envois.length; await demander(page, 'How do I record a sulphiting?', 0); const e = envois[n] || { t: '', sys: '' }; ok('4. question en anglais : les bons extraits sont trouvés, réponse demandée en anglais', /ulfit|ulphit/.test(e.t.split('Question de l’utilisateur')[0]) && /titre="G\d+ ·/.test(e.t) && /en anglais/.test(e.sys), e.t.slice(0, 500));
  const r = await txt(page.locator('[data-aide-echange="0"]')); ok('4. réponse : boutons et avis traduits', /Open the screen/.test(r) && !/Ouvrir l’écran|À vérifier à l’écran|D’où vient/.test(r), r); ok('4. … rien ne dépasse de l’écran', await largeur(page)); await page.screenshot({ path: `${SC}/shots/t323-tel.png` });
  await champ(page).fill('why is my transfer refused'); await page.locator('[data-aide-chercher]').click(); await page.waitForSelector('[data-aide-trouve]', { timeout: 20000 }).catch(() => {}); const s = await txt(page.locator('[data-aide-trouve]')); ok('4. recherche sans IA en anglais : guides et messages traduits, sans envoi', s.length > 80 && !/Message de refus|Ce que disent|Me montrer/i.test(s) && envois.length === n + 1 && await largeur(page), s.slice(0, 700));
  ok('4. aucune erreur', !errors.length, errors); await browser.close();
}
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
