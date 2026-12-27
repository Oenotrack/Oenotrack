// 0.208.0-alpha.1 (lot i) : liste des intrants à imprimer ou à télécharger — bouton dans Stocks & arrivages et dans Produits & règles, deux nouveaux
// modèles prêts, données ajoutées (dose maximale, revendications non autorisées, DDM des lots, contact alimentaire), regroupements, modèle de l'équipe,
// PDF, Excel, CSV ; QR code de chaque fiche dans les quatre formes et sur la planche d'étiquettes, lu par le lecteur d'Œnotrack et par l'appareil
// photo du téléphone (adresse ouverte) ; fiche récapitulative simple ; téléphone, anglais. Données fictives.
import { open } from './ui.mjs'; import fs from 'fs';
const NM = process.env.OENOTRACK_OUTILS || '/opt/npm-tools/node_modules';
const { PDFDocument } = (await import(`${NM}/pdf-lib/cjs/index.js`)).default; const XLSX = (await import(`${NM}/xlsx/xlsx.js`)).default;
const SC = (process.env.OENOTRACK_TESTS || '/tmp/oenotrack-tests'); fs.mkdirSync(SC + '/shots', { recursive: true }); fs.mkdirSync(SC + '/pdf', { recursive: true });
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 900) : ''); };
const txt = async (l) => ((await l.count()) ? (await l.first().innerText()).replace(/\s+/g, ' ') : '');
const B = JSON.parse(fs.readFileSync(new URL('./fixtures/base-0.177.0-alpha.1-propriete.json', import.meta.url), 'utf8')); B.meta.exemple = false;
const SO2 = B.produits.find((p) => p.id === 'pr42'); Object.assign(SO2, { forme: 'poudre', mention: 'danger', pictos: ['SGH05', 'SGH07'], epi: ['gants', 'lunettes'], phrasesH: 'H302 Nocif en cas d’ingestion', secours: 'Rincer à l’eau (fictif)', urgence: '01 23 45 67 89' });
const fx = JSON.stringify(B);
const init = (lg) => ({ content: `window.claude = { use: async () => null }; window.print = () => { window.dispatchEvent(new Event('beforeprint')); };
  window.BarcodeDetector = class { async detect() { const t = window.__qr; if (!t) return []; window.__qr = ''; return [{ rawValue: t }]; } };
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: async () => { const c = document.createElement('canvas'); c.width = 32; c.height = 32; c.getContext('2d').fillRect(0, 0, 32, 32); return c.captureStream(5); } } });
  if (!localStorage.getItem('t319')) { localStorage.setItem('oenotrack-db-v2', ${JSON.stringify(fx)}); ${lg ? `localStorage.setItem('oenotrack-langue', '${lg}');` : ''} localStorage.setItem('t319', '1'); }` });
const routes = async (route, u) => { if (!/xlsx/.test(u)) return false; await route.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(`${NM}/xlsx/dist/xlsx.full.min.js`) }); return true; };
const O = (page) => ({ db: () => page.evaluate(() => JSON.parse(localStorage.getItem('oenotrack-db-v2'))), haut: () => page.locator('.sheet').last(), w: (n) => page.waitForTimeout(n || 500), R: () => page.locator('[data-lp-rapport]') });
const fichier = async (page, sel, nom) => { const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.locator(sel).last().click()]); const p = `${SC}/pdf/t319-${nom}`; await dl.saveAs(p); await page.waitForTimeout(300); return p; };
const erreurs = [];
async function bureau() {
  const { page, errors } = await open({ https: true, viewport: { width: 1400, height: 1200 }, init: init(), routes, contextOptions: { acceptDownloads: true } }); page.setDefaultTimeout(9000); const { db, haut, w, R } = O(page);
  await page.click('#tab-intrants'); await w(600);
  ok('1. Stocks & arrivages : « Imprimer ou télécharger la liste », une seule fois ; plus de bouton « Fiche récapitulative »', (await page.locator('main [data-liste-produits="intrants"]').count()) === 1 && /^🖨 Imprimer ou télécharger la liste$/.test(await txt(page.locator('[data-liste-produits="intrants"]'))) && (await page.locator('main [data-recap-ouvrir]').count()) === 0);
  await page.locator('[data-liste-produits="intrants"]').click(); await w(900);
  ok('1. liste ouverte avec le filtre de la page (en stock)', /Liste des intrants/.test(await txt(haut().locator('h2'))) && (await page.locator('[data-lp-filtres] input[type=checkbox]').first().isChecked().catch(() => false)) === true && (await R().locator('[data-lp-produit]').count()) > 5);
  // intrants par revendication
  await page.locator('[data-lp-modele="revendications"]').click(); await w(900); let T = await txt(R());
  const G = await R().locator('[data-lp-groupe]').evaluateAll((L) => L.map((e) => e.getAttribute('data-lp-groupe')));
  ok('2. modèle « Intrants autorisés par revendication » : une rubrique par revendication, dose maximale de la rubrique', G.includes('conv') && G.includes('bio') && G.includes('~sec') && (await R().locator('[data-lp-produit="pr44"]').count()) >= 2 && /DOSE MAXIMALE PAR REVENDICATION/i.test(T) && /\d g\/hL/.test(T), [G, T.slice(0, 500)]);
  await page.locator('[data-lp-sec="donnees"]>summary').click(); for (const k of ['interdites', 'lots', 'unite', 'contactAlimentaire']) { await page.locator(`[data-lp-ajouter="${k}"]`).click(); await w(150); } await w(700); T = await txt(R());
  ok('2. données ajoutées : revendications non autorisées, lots avec leur DDM, unité, contact alimentaire', (await R().locator('[data-lp-col]').count()) === 11 && /\w+ : [\d ,]+ (g|kg|mL|L|u) — \d\d\/\d\d\/\d{4}/.test(T), T.slice(0, 600));
  ok('2. jamais de prix ni de montant', !/€|\bprix\b|montant/i.test(await txt(haut())));
  // fichiers
  const x = XLSX.read(fs.readFileSync(await fichier(page, '[data-lp-excel]', 'rev.xlsx'))); const F = XLSX.utils.sheet_to_json(x.Sheets[x.SheetNames[0]], { header: 1 });
  ok('3. Excel : rubrique en première colonne, mêmes données', /Rubrique : Revendication autorisée/.test(F[0][0]) && F[0].includes('Lots en stock et DDM') && F.length > 10, F[0]);
  const csv = fs.readFileSync(await fichier(page, '[data-lp-csv]', 'rev.csv'), 'utf8'); ok('3. CSV : mêmes colonnes', /Revendications non autorisées/.test(csv) && /Métabisulfite/.test(csv));
  const d1 = await PDFDocument.load(fs.readFileSync(await fichier(page, '[data-sortie-pdf]', 'rev.pdf'))); ok('3. PDF en A4 paysage', d1.getPageCount() >= 1 && Math.round((d1.getPage(0).getWidth() * 25.4) / 72) === 297, d1.getPageCount());
  // modèle de l'équipe avec un regroupement nouveau
  await page.locator('[data-lp-sec="produits"]>summary').click(); await page.locator('[data-imp-option="groupe:forme"]').click(); await w(700); ok('4. regroupement par forme', (await R().locator('[data-lp-groupe="poudre"]').count()) === 1 && /Forme non précisée/.test(await txt(R())));
  await page.locator('[data-lp-modele-enregistrer]').click(); await w(300); await haut().locator('[data-lp-modele-nom]').fill('Intrants fictifs 319'); await haut().locator('[data-lp-modele-ok]').click(); await w(700); const m = (await db()).listesProduits.find((y) => y.nom === 'Intrants fictifs 319');
  ok('4. modèle de l’équipe gardé', m && m.domaine === 'intrants' && m.groupe === 'forme' && m.groupePlus === 'forme' && m.champs.includes('interdites'), m);
  // fiche de sécurité, puis QR dans les quatre formes
  await page.locator('[data-lp-modele="securite"]').click(); await w(900); const l = R().locator('[data-lp-produit="pr42"]');
  ok('5. modèle « Fiche de sécurité des intrants » : le plus dangereux d’abord, pictogrammes, protections, secours', (await R().locator('[data-lp-produit]').first().getAttribute('data-lp-produit')) === 'pr42' && (await l.locator('[data-picto-officiel]').count()) === 2 && (await l.locator('[data-picto-iso7010]').count()) === 2 && /H302/.test(await txt(l)) && /Rincer à l’eau \(fictif\)/.test(await txt(l)), await txt(l));
  // 0.209.0-alpha.1 : la fiche lisible sans Œnotrack est écrite d'office (t324) ; ici, l'adresse courte, toujours au choix
  await page.locator('[data-lp-sec="qr"]>summary').click(); await w(300); await page.locator('[data-qf-contenu="court"]').click(); await w(500); const lus = {};
  for (const f of ['rubriques', 'tableau', 'affiche', 'vignettes']) {
    await page.locator(`[data-forme="${f}"]`).click(); await w(900); const n = await R().locator('[data-lp-produit]').count(); const Q = await R().locator('[data-lp-produit] [data-qr]').evaluateAll((L) => L.map((e) => [e.closest('[data-lp-produit]').getAttribute('data-lp-produit'), e.getAttribute('data-qr'), e.querySelectorAll('svg').length, Math.round(e.getBoundingClientRect().width)]));
    lus[f] = Q; ok(`6. ${f} : un QR code dessiné par intrant, lien vers sa fiche`, n > 5 && Q.length === n && Q.every(([id, t, s, l0]) => t.endsWith(`#produit=i.${id}`) && s === 1 && l0 > 20), [n, Q.slice(0, 2)]);
    await R().locator('[data-lp-produit="pr42"]').first().screenshot({ path: `${SC}/shots/t319-qr-${f}.png` });
  }
  ok('6. adresse écrite dans les QR codes montrée sous la liste', /app\.test/.test(await txt(page.locator('[data-qr-adresse-texte]'))) && (await page.locator('[data-lp-qr-code-seul]').count()) === 0);
  await page.locator('[data-lp-planche-ouvrir]').click(); await w(900); const E = await page.locator('[data-lp-etiquette] [data-qr]').evaluateAll((L) => L.map((e) => e.getAttribute('data-qr'))); ok('6. planche d’étiquettes : mêmes QR codes', E.length === lus.vignettes.length && E.every((t) => /#produit=i\./.test(t)), E.length);
  await page.locator('[data-lp-etiquette="pr42"]').first().screenshot({ path: `${SC}/shots/t319-qr-etiquette.png` }); await page.keyboard.press('Escape'); await w(300);
  // fiche récapitulative simple
  await page.locator('[data-recap-ouvrir]').click(); await w(500); ok('7. fiche récapitulative simple : toujours là, depuis la liste', (await page.locator('[data-recap="intrants"] th').count()) === 6); for (let i = 0; i < 3 && (await page.locator('.sheet').count()); i += 1) { await page.keyboard.press('Escape'); await w(300); }
  // appareil photo du téléphone : l'adresse lue s'ouvre
  const adresse = lus.tableau.find((y) => y[0] === 'pr42')[1]; const nom = SO2.nom;
  await page.evaluate((u) => { window.location.href = u; }, adresse); await w(900); ok('8. adresse lue par l’appareil photo : la fiche de l’intrant s’ouvre, adresse nettoyée', (await haut().locator('input').evaluateAll((L, n) => L.some((e) => e.value === n), nom)) && !(await page.evaluate(() => window.location.hash)).includes('produit'), await txt(haut())); await page.screenshot({ path: SC + '/shots/t319-fiche.png' });
  await page.keyboard.press('Escape'); await w(300);
  // lecteur d'Œnotrack : lien, puis code seul
  await page.click('#tab-cuverie'); await w(500);
  for (const [k, t] of [['lien', adresse], ['code seul', 'OENOTRACK:PRODUIT:i.pr42']]) {
    await page.getByRole('button', { name: /Scanner/ }).first().click(); await w(500); await page.evaluate((v) => { window.__qr = v; }, t);  await w(1200);
    ok(`9. lecteur d’Œnotrack (${k}) : la fiche de l’intrant s’ouvre`, (await page.locator('.scan-cadre').count()) === 0 && (await haut().locator('input').evaluateAll((L, n) => L.some((e) => e.value === n), nom)), await txt(haut())); await page.keyboard.press('Escape'); await w(400);
  }
  await page.evaluate(() => { window.location.hash = '#produit=i.absent'; }); await w(500); ok('9. intrant inconnu : dit', /aucun produit de cette base/.test(await txt(page.locator('.toast'))));
  // même bouton dans Produits & règles, documents à imprimer
  await page.click('#tab-intrants'); await w(300); await page.locator('main [role=tab]', { hasText: /Produits & règles/ }).click(); await w(600); ok('10. Produits & règles : le même bouton', (await page.locator('main [data-liste-produits="intrants"]').count()) === 1);
  erreurs.push(...errors); await page.context().browser().close();
}
async function telephone(lg) {
  const { page, errors } = await open({ viewport: { width: 390, height: 844 }, mobile: true, init: init(lg) }); page.setDefaultTimeout(9000); const { w, R } = O(page);
  await page.click('#tab-intrants'); await w(700); const b = page.locator('main [data-liste-produits="intrants"]'); await b.scrollIntoViewIfNeeded(); await b.click(); await w(900); await page.locator('[data-lp-modele="revendications"]').click(); await w(900);
  await page.locator('[data-lp-sec="donnees"]>summary').click(); await w(200); const s = await txt(page.locator('.sheet').last()); const n = lg || 'fr';
  if (lg) ok('11. téléphone, anglais : modèles, données et rubriques traduits', /List of inputs/.test(s) && /Allowed inputs by designation/.test(s) && /Input safety sheet/.test(s) && /Designations not allowed/.test(s) && /Batches in stock and best-before dates/.test(s) && /Dry goods/.test(await txt(R())) && !/Revendication|Intrants|Fiche|Déclaration|Lots en stock/.test(s), s);
  else ok('11. téléphone, français : liste ouverte', /Intrants autorisés par revendication/.test(s) && (await R().locator('[data-lp-produit]').count()) > 5);
  await page.locator('[data-lp-modele="vignettes"]').click(); await w(900); ok(`11. téléphone (${n}) : QR codes sans adresse (page hors du site) : dit`, (await R().locator('[data-qr="OENOTRACK:PRODUIT:i.pr42"]').count()) === 1 && (await page.locator('[data-lp-qr-code-seul]').count()) === 1);
  const L = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); ok(`11. téléphone (${n}) : rien ne dépasse de l’écran`, L <= 0, L); await page.screenshot({ path: `${SC}/shots/t319-tel-${n}.png` });
  erreurs.push(...errors); await page.context().browser().close();
}
// profil « Consultation » : la liste se compose et s'imprime, rien ne s'enregistre ; QR code lu avant la connexion
async function consultation() {
  const { page, errors } = await open({ https: true, viewport: { width: 1400, height: 1100 }, init: init() }); page.setDefaultTimeout(9000); const { w, haut, R } = O(page); const MDP = 'Essai-fictif-319!';
  const pose = await page.evaluate(async (MDP) => { const d = JSON.parse(localStorage.getItem('oenotrack-db-v2')); const h = await mdpEmpreinte(MDP, 1000); const a = securiteActiver(d, { identifiant: 'admin', nom: 'Admin fictif', mdp: h, secours: h }); const r = utilisateurSave(d, { identifiant: 'consult', nom: 'Marc Fictif', profilId: 'pf_consult', mdp: h, doitChanger: false }); localStorage.setItem('oenotrack-db-v2', JSON.stringify(d)); [localStorage, sessionStorage].forEach((x) => x.removeItem('oenotrack-session')); return a.ok && r.ok; }, MDP);
  await page.waitForTimeout(500); await page.reload(); await w(1600); await page.evaluate(() => { window.location.hash = '#produit=i.pr42'; }); await w(300);
  const c = page.locator('[data-connexion]'); const m = c.locator('[data-mdp-afficher]'); if (await m.count()) await m.click(); await c.locator('form input').first().fill('consult'); await c.locator('input[type=password]').first().fill(MDP); await c.locator('button[type=submit]').first().click(); await w(2200);
  ok('12. QR code lu avant la connexion : la fiche s’ouvre une fois connecté, en consultation', pose && (await haut().locator('[data-consultation-fiche]').count()) === 1 && (await haut().locator('input').evaluateAll((L, n) => L.some((e) => e.value === n && e.disabled), SO2.nom)), await txt(haut())); for (let i = 0; i < 3 && (await page.locator('.sheet').count()); i += 1) { await page.keyboard.press('Escape'); await w(300); }
  await page.click('#tab-intrants'); await w(600); await page.locator('main [data-liste-produits="intrants"]').click(); await w(900); await page.locator('[data-lp-sec="donnees"]>summary').click(); await w(200); await page.locator('[data-lp-ajouter="qr"]').click(); await w(700);
  ok('12. consultation : données ajoutées, impression et fichiers permis, aucun modèle à enregistrer', (await R().locator('[data-lp-produit] [data-qr]').count()) > 5 && (await page.locator('[data-lp-excel]').isEnabled()) && (await page.locator('[data-sortie-pdf]').last().isEnabled()) && (await page.locator('[data-lp-modele-enregistrer]').count()) === 0, await txt(haut()));
  erreurs.push(...errors); await page.context().browser().close();
}
await consultation(); await bureau(); await telephone(''); await telephone('en');
ok('aucune erreur de la page', erreurs.length === 0, erreurs);
console.log(ko ? `${ko} ÉCHEC(S)` : 'TOUT PASSE'); process.exit(ko ? 1 : 0);
