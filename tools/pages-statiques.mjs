// Pages fixes du site (0.23.0-alpha.1), rendues par Œnotrack lui-même (Playwright, comme les tests) avec le config.json du paquet :
//   - confidentialite.html, mentions-legales.html, cgu.html, licence.html : informations légales lisibles sans JavaScript
//     (adresses à donner aux écrans de connexion Google, Microsoft et Dropbox, et pour les moteurs de recherche) ;
//   - accueil-noscript.html : la page d'accueil sans JavaScript, insérée par paquet-web.py dans index.html (<noscript>).
// Usage : node tools/pages-statiques.mjs dist/web/oenotrack-web   (appelé par tools/paquet-web.py)
import { open } from '../test/ui.mjs'; import fs from 'fs'; import path from 'path';
const dossier = path.resolve(process.argv[2] || 'dist/web/oenotrack-web');
const conf = fs.existsSync(path.join(dossier, 'config.json')) ? fs.readFileSync(path.join(dossier, 'config.json'), 'utf8') : '{}';
const routes = async (route, u) => {
  if (/config\.json/.test(u)) { await route.fulfill({ contentType: 'application/json', body: conf }); return true; }
  // 0.219.0-alpha.1 : l'archive n'est pas publiée sur le site officiel — la page fixe ne donne que l'adresse du dépôt (l'application, elle, vérifie sa présence)
  if (/code-source\.zip/.test(u)) { await route.fulfill({ status: 404, contentType: 'text/plain', body: '' }); return true; }
  return false;
};
const PAGES = [['mentions', 'mentions-legales', 'Mentions légales'], ['confidentialite', 'confidentialite', 'Politique de confidentialité'], ['cgu', 'cgu', 'Conditions générales d’utilisation'], ['licence', 'licence', 'Code source & licence']];
const echap = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// 0.214.0-alpha.1 : le texte légal reste en français (il fait foi) ; une phrase le dit dans la langue de l'appareil, et les liens de la page la suivent.
// Sans JavaScript, la langue ne peut pas être connue : les cinq phrases sont montrées.
const PHRASES = { en: 'This text is in French: only the French version is authoritative. Your browser’s translation feature can help you read it.', es: 'Este texto está en francés: solo la versión francesa da fe. La traducción de su navegador puede ayudarle a leerlo.', it: 'Questo testo è in francese: fa fede solo la versione francese. La traduzione del vostro browser può aiutarvi a leggerlo.', de: 'Dieser Text ist auf Französisch: Maßgeblich ist allein die französische Fassung. Die Übersetzung Ihres Browsers kann Ihnen beim Lesen helfen.', pt: 'Este texto está em francês: só a versão francesa faz fé. A tradução do seu navegador pode ajudá-lo a lê-lo.' };
const LIENS = { // sous-titre, accueil, puis les pages dans l'ordre de PAGES
  en: ['Tank room and winery traceability', 'Home', 'Legal notice', 'Privacy policy', 'Terms of use', 'Source code & licence'], es: ['Trazabilidad de depósitos y bodega', 'Inicio', 'Aviso legal', 'Política de privacidad', 'Condiciones generales de uso', 'Código fuente y licencia'],
  it: ['Tracciabilità di vasche e cantina', 'Pagina iniziale', 'Note legali', 'Informativa sulla privacy', 'Condizioni generali d’uso', 'Codice sorgente e licenza'], de: ['Rückverfolgbarkeit für Tankraum und Keller', 'Startseite', 'Impressum', 'Datenschutzerklärung', 'Nutzungsbedingungen', 'Quellcode & Lizenz'],
  pt: ['Rastreabilidade de cubas e adega', 'Início', 'Aviso legal', 'Política de privacidade', 'Condições gerais de utilização', 'Código-fonte e licença'] };
const SANS_JS = { en: 'Œnotrack opens in your browser: turn on JavaScript to use it.', es: 'Œnotrack se abre en su navegador: active JavaScript para usarlo.', it: 'Œnotrack si apre nel vostro browser: attivate JavaScript per usarlo.', de: 'Œnotrack öffnet sich in Ihrem Browser: Aktivieren Sie JavaScript, um es zu nutzen.', pt: 'O Œnotrack abre no seu navegador: ative o JavaScript para o usar.' };
const intro = `<div class="legal-note" data-legal-langues="">${Object.entries(PHRASES).map(([k, x]) => `<p lang="${k}">${echap(x)}</p>`).join('')}</div>`;
// même règle que l'application (src/17b-langues.js) ; la base de l'appareil n'est pas lue ici
const b17 = fs.readFileSync(new URL('../src/17b-langues.js', import.meta.url), 'utf8'); const i17 = b17.indexOf('/*LANGUE-DEBUT'); const LANGUE_BLOC = b17.slice(b17.indexOf('*/', i17) + 2, b17.indexOf('/*LANGUE-FIN*/')).trim();
const SCRIPT = `(function(){${LANGUE_BLOC}
var s=null,n=[];try{s=localStorage.getItem(LANGUE_KEY);}catch(e){}try{n=navigator.languages&&navigator.languages.length?Array.from(navigator.languages):[navigator.language];}catch(e){}
var l=langueInitiale({stockee:s,navigateur:n}),T=${JSON.stringify(LIENS)}[l],z=document.querySelector('[data-legal-langues]');
if(l==='fr'){z.remove();return;}z.querySelectorAll('p').forEach(function(p){if(p.lang!==l)p.remove();});
document.querySelectorAll('[data-lien]').forEach(function(e){e.lang=l;e.textContent=T[Number(e.getAttribute('data-lien'))];});})();`;
const CSS = `:root{color-scheme:light dark;--bg:#F9F8F6;--surface:#FFFFFF;--ink:#1E242B;--ink2:#5B636D;--line:#E5E2DC;--accent:#8C6E2F}
@media (prefers-color-scheme:dark){:root{--bg:#15171B;--surface:#1D2026;--ink:#ECEDEF;--ink2:#A7ADB5;--line:#30343B;--accent:#D8B46A}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
a{color:var(--accent)}header,main,footer{max-width:820px;margin:0 auto;padding:16px}
header{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;border-bottom:1px solid var(--line)}header a{font-weight:700;font-size:20px;text-decoration:none;color:var(--ink)}header span{color:var(--ink2);font-size:14px}
h2{font-size:28px;line-height:1.2;margin:12px 0 16px}h3{font-size:18px;margin:22px 0 6px}ul{padding-left:22px}
.legal-bref{border:1px solid var(--line);background:var(--surface);border-radius:8px;padding:10px 16px;margin:0 0 12px}.legal-note{border-left:3px solid var(--accent);padding:6px 12px;background:var(--surface);margin:0 0 12px}
.legal-petit{font-size:13px;color:var(--ink2)}.legal-vide{color:var(--ink2);font-style:italic}table{border-collapse:collapse;width:100%;font-size:14px}th,td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}
footer{border-top:1px solid var(--line);font-size:13px;color:var(--ink2);display:flex;flex-wrap:wrap;gap:6px 16px}footer a{color:inherit}
/* icônes dessinées (src/40-icones.jsx) : sans ces règles, un dessin prend toute la largeur de la page ; mêmes règles que src/head.html */
.oei{display:inline-block;white-space:nowrap;width:1.2em;height:1.08em;vertical-align:-.205em;line-height:1.08em}.oei-svg{display:inline-block;vertical-align:top;width:1.08em;height:1.08em;margin:0 .06em}
.oei-t{display:inline-block;vertical-align:top;width:1.2em;height:1.08em;margin-left:-1.2em;opacity:0;overflow:hidden}.oei-c{fill:currentColor}.oei-a{fill:var(--accent)}.oei-d{fill:var(--accent);fill-opacity:.36}`;
const nav = (cur) => PAGES.map(([, f, t], i) => (f === cur ? `<span data-lien="${i + 2}">${echap(t)}</span>` : `<a href="${f}.html" data-lien="${i + 2}">${echap(t)}</a>`)).join('');
// 0.205.0-alpha.1 (audit L3a-07, L8) : logo au repos — saisi en pleine animation, il changeait la page à chaque construction, et rien ne permettait de
// vérifier que la page publiée vient bien des sources (tools/verifier-publication.cjs)
const init = () => { try { localStorage.setItem('oenotrack-animations', 'reduire'); } catch (e) { /* ignoré */ } };
const { browser, page, errors } = await open({ accueil: true, routes, init, viewport: { width: 1200, height: 900 } });
try {
  for (const [id, fichier, titre] of PAGES) {
    await page.evaluate((h) => { window.location.hash = h; }, `#${fichier}`); await page.waitForTimeout(450);
    const doc = await page.locator('.overlay .legal-doc').first().evaluate((e) => e.innerHTML);
    const html = `<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>${echap(titre)} — Œnotrack</title>\n<meta name="description" content="${echap(titre)} d’Œnotrack, logiciel gratuit de traçabilité de cuverie et de chai">\n<link rel="icon" href="favicon.ico" sizes="16x16 32x32 48x48">\n<link rel="icon" type="image/svg+xml" href="favicon.svg">\n<style>${CSS}</style>\n</head>\n<body>\n<header><a href="./">Œnotrack</a><span data-lien="0">Traçabilité de cuverie et de chai</span></header>\n<main data-page="${id}">\n${intro}\n${doc}\n</main>\n<footer><a href="./" data-lien="1">Accueil</a>${nav(fichier)}</footer>\n<script>${SCRIPT}</script>\n</body>\n</html>\n`;
    fs.writeFileSync(path.join(dossier, `${fichier}.html`), html);
    await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  }
  // page d'accueil sans JavaScript : liens vers les pages fixes, pas de bouton (l'application a besoin de JavaScript)
  const accueil = await page.locator('[data-accueil]').evaluate((root, sansJs) => {
    const c = root.cloneNode(true); const lien = (txt, href) => { const a = document.createElement('a'); a.href = href; a.textContent = txt; return a; };
    const boutons = c.querySelectorAll('[data-accueil-ouvrir]');
    boutons.forEach((b, i) => { const zone = b.closest('.accueil-action'); if (i === 0 && zone) { zone.innerHTML = ''; const p = document.createElement('p'); p.className = 'accueil-js'; p.textContent = 'Œnotrack s’ouvre dans votre navigateur : activez JavaScript pour l’utiliser.'; zone.appendChild(p); Object.entries(sansJs).forEach(([k, x]) => { const q = document.createElement('p'); q.className = 'accueil-js'; q.lang = k; q.textContent = x; zone.appendChild(q); }); } else if (zone) zone.remove(); });
    const fichiers = { 'Mentions légales': 'mentions-legales', 'Confidentialité': 'confidentialite', 'CGU': 'cgu', 'Code source & licence': 'licence' };
    c.querySelectorAll('.legal-liens button').forEach((b) => { const f = fichiers[b.textContent.trim()]; if (f) b.replaceWith(lien(b.textContent, `${f}.html`)); });
    c.querySelectorAll('.accueil-donnees button').forEach((b) => b.replaceWith(lien(b.textContent, 'confidentialite.html')));
    c.querySelectorAll('.accueil-pied a[href^="https://oenotrack.fr"]').forEach((a) => { const s = a.parentElement; if (s) s.innerHTML = s.innerHTML.replace(/ · site officiel : .*$/, ''); });
    c.querySelectorAll('.langue-choix').forEach((x) => x.remove()); // choix de la langue : besoin de JavaScript
    c.removeAttribute('data-accueil'); c.setAttribute('data-accueil-statique', '');
    return c.outerHTML;
  }, SANS_JS);
  fs.writeFileSync(path.join(dossier, 'accueil-noscript.html'), accueil);
  // l'archive du code source répond 404 exprès (plus haut) : le navigateur l'écrit dans sa console, ce n'est pas une erreur de la page
  const vraies = errors.filter((e) => !/Failed to load resource: the server responded with a status of 404/.test(e));
  if (vraies.length) { console.error('erreurs de page :', vraies.slice(0, 3)); process.exitCode = 1; }
  console.log('pages fixes :', PAGES.map((p) => `${p[1]}.html`).join(', '), '+ accueil sans JavaScript');
} finally { await browser.close(); }
