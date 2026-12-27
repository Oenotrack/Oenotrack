// Œnotrack — service worker : l'application s'ouvre même sans réseau (cave, vignes)
// Modèle rempli par tools/paquet-web.py (valeurs __…__) → sw.js du site. Essais : test/t38.mjs, t73.mjs, t119.mjs, t301.mjs, t315.mjs.
// 0.58.0-alpha.2 : mise à jour silencieuse au démarrage — une nouvelle version se télécharge en arrière-plan et attend : elle ne prend
// jamais le contrôle en pleine session ; la page la fait appliquer au démarrage suivant (message SKIP_WAITING, un seul rechargement,
// 68j-installation.jsx). L'ancienne copie hors ligne reste tant que la nouvelle n'est pas complète : installation ratée = annulée,
// anciens caches effacés seulement à l'activation d'une version complète.
// 0.203.0-alpha.1 (audit L8-01, L8-05, L8-06) :
// - l'application est toujours servie depuis sa copie, tout de suite, quel que soit le réseau ; la nouvelle version arrive par sw.js ;
// - la copie de l'application n'est écrite qu'ici, à l'installation, après contrôle (marque du site et empreinte SHA-256 de la page) :
//   une page d'erreur, un 404 ou la page de quelqu'un d'autre à la même adresse ne la remplace jamais ;
// - la page est prise une seule fois : celle que le navigateur vient de recevoir est reprise de son cache quand l'empreinte correspond.
// 0.208.0-alpha.1 (audit L8-02, L8-05) : le programme, les données de référence et les langues sont des fichiers à part (app/), nommés par leur
// empreinte et rangés avec React dans LIBS_COEUR — installation tout ou rien : la page et tous ses fichiers, ou l'ancienne version. Un fichier
// déjà gardé par la version précédente et resté le même est repris de sa copie, après contrôle : seuls les fichiers changés sont téléchargés.
const VERSION = 'oenotrack-0.212.0-alpha.1-13fcd9de';
// page de l'application : une seule adresse demandée (« ./ »), une seule copie (« ./index.html »)
const PAGE_ADRESSE = './';
const PAGE_CLE = './index.html';
const PAGE_EMPREINTE = 'sPaDuchnnFG5l5efyh7BASxynf0PMpeYc1WBmcLg0sQ='; // SHA-256 (base64) des octets entre les deux repères
const PAGE_MARQUE = '<meta name="oenotrack-bibliotheques"';
const PAGE_DEBUT = '<!--oenotrack:debut-->';
const PAGE_FIN = '<!--oenotrack:fin-->';
const COEUR = ["./manifest.webmanifest", "./favicon.ico", "./favicon.svg", "./safari-pinned-tab.svg", "./icone-192.png", "./icone-512.png", "./icone-maskable-512.png", "./apple-touch-icon.png"];
// 0.58.0-alpha.2 : pages fixes (informations légales) gardées sous leur propre adresse, jamais sous celle de l'application
const PAGES = ["./mentions-legales.html", "./confidentialite.html", "./cgu.html", "./licence.html", "./qr.html"];
// 0.38.0-alpha.1 : bibliothèques et polices servies par le site (vendor/) : mises en cache dès l'installation ; aucun CDN
// 0.38.0-alpha.3 : seules les polices de la charte par défaut sont mises en cache à l'installation (les autres le sont à leur premier
// usage, et gardées d'une version à l'autre). 0.203.0-alpha.1 : chaque fichier avec son empreinte ; LIBS_COEUR : sans eux rien ne s'ouvre
const LIBS_COEUR = [["./vendor/react.production.min.js", "sha256-2Unxw2h67a3O2shSYYZfKbF80nOZfn9rK/xTsvnUxN0="], ["./vendor/react-dom.production.min.js", "sha256-NfT5dPSyvNRNpzljNH+JUuNB+DkJ5EmCJ9Tia5j2bw0="], ["./app/cahiers-9a645b8fc9cb.js", "sha256-mmRbj8nL9REUVPX9yves1mLIQ4gxeD3EDvx02YSpcOw="], ["./app/communes-ed02379a5014.js", "sha256-7QI3mlAUC+cF2tfqthhF4biZWTlbiPdCE//n5WpJoTw="], ["./app/appellations-c12e4bd23457.js", "sha256-wS5L0jRX+f9lt/o8fEVUdq6YWMJtSs5eO8g5HihZFAI="], ["./app/douane-6e8b2cdb519d.js", "sha256-boss21Gdc6hP6NLLRGPd+1DQqtTNx9nr0P3upFPkeag="], ["./app/catalogues-3dc177ceac57.js", "sha256-PcF3zqxXw4CFhYSTwpCYLUhTRUNZsJRxumqlu1rMFVA="], ["./app/icones-172bc5896310.js", "sha256-FyvFiWMQIe8DJlYJc4ImGxB+N9XbCi5nqh5NwPZm3mg="], ["./app/exemple-7b1826ce8f43.js", "sha256-exgmzo9D2WmIVhIghPZQhUSFezB6BxJz3Lf/EtCpQJo="], ["./app/moteur-0eb8a8204ef5.js", "sha256-DrioIE71ySCLihx7JTKJ57zjVRloHEXDWox1hF/2IAI="], ["./app/interface-8e59d1419891.js", "sha256-jlnRQZiRb9nL/kmd0kFQCSHVtn5KB0ei6jE9Bf7Bw/M="], ["./app/langue-cles-1-868c2eb11461.js", "sha256-howusRRh/s0fOlrMAFa/9WtOHYECXKsrsp7AkTTG/CI="], ["./app/langue-cles-2-d37a040f62bc.js", "sha256-03oED2K8dlqlaST8EwqngvFEJi15T21TeNv/P6sg5qI="], ["./app/langue-cles-3-e49cbf2728a6.js", "sha256-5Jy/Jyimw9LLjDqyMbq/9uwDom6M+lgYoaLLunB7Fnc="], ["./app/langue-cles-4-ea143768e6d4.js", "sha256-6hQ3aObUW6BT78WYIYWZx5+6DozY3hGKmd1Fil0DA5o="], ["./app/langue-cles-5-b276320e4882.js", "sha256-snYyDkiCWbIBZc/dkVf/gPxfaK2KcatKukxtE/ThqYQ="], ["./app/langue-en-1-fbbfcd3af3e3.js", "sha256-+7/NOvPjMFDHG5SeLrHav7n0BMXev3k98LSpLgqQk6Y="], ["./app/langue-en-2-11223734ade8.js", "sha256-ESI3NK3obwAhZE5wcMS6qaSxvgZPFPc5THMwBIDu1e0="], ["./app/langue-en-3-dd708d3313cc.js", "sha256-3XCNMxPMs/oOlEVM910mm9lMcTA5XrgdPmIPJrJZye8="], ["./app/langue-en-4-ce642ad2ff71.js", "sha256-zmQq0v9xLnSAToIxjRSJRpEp25DiFlUggX9Vd9lptZM="], ["./app/langue-en-5-d51fb35cf0dd.js", "sha256-1R+zXPDdyHs9yw5pP/RWCgrp1QpQmiwvh3Bp+NFvLdY="], ["./app/langue-es-1-f72c279343b2.js", "sha256-9ywnk0OyyWaZcCzb9hCFIOteXNpnavMnKW4auV4pQkc="], ["./app/langue-es-2-b50cd84eeb5c.js", "sha256-tQzYTutcX/U+n46ptI9L2hcadce6SjqLJ5SWK0ulspE="], ["./app/langue-es-3-bd13410285be.js", "sha256-vRNBAoW+HgAj2WVUWd2lI9/pvw2oeNcTViJUV/ts0Eo="], ["./app/langue-es-4-dc260d71bdc0.js", "sha256-3CYNcb3APWtBKhzgSbOByu75d2UKkCxOqp0yy3Z7MW8="], ["./app/langue-es-5-a7efcd4fd172.js", "sha256-p+/NT9Fy5tZ/1QEWRG5kx87R11BtdBY+D0XcwBClGwU="], ["./app/langue-it-1-e5651c674b72.js", "sha256-5WUcZ0tyV3roRCDRq9ZkN+1QYg32kNuVafboTYwwYn4="], ["./app/langue-it-2-1dcc02457774.js", "sha256-HcwCRXd0ScXqLLS5aB6Z69OqH0y6PYeQg2rxkCnQZs4="], ["./app/langue-it-3-74e78f63fccd.js", "sha256-dOePY/zNWjelqQ2gEm+l97bRvkZw6DarKZHNtYlA45Q="], ["./app/langue-it-4-539f54fe29ff.js", "sha256-U59U/in/MnxnmOS2d+3wiZKIfq1e4HDyyDaUAjtecBw="], ["./app/langue-it-5-3667481f507a.js", "sha256-NmdIH1B6MMMYuA0f0/szoT5f37znBhRsCqv1D9CyD5Y="], ["./app/langue-de-1-800b1a72b1bf.js", "sha256-gAsacrG/MxSDBbrxJrNzDZQG4C0xDEzxdQqVi2NJyOU="], ["./app/langue-de-2-903b7137d2ec.js", "sha256-kDtxN9Ls1sWcibDWR2oa/lyu+tOvR+gaP93iHmfNJfE="], ["./app/langue-de-3-7a0298f38c4c.js", "sha256-egKY84xMj/JdAqhZPHmLM5+V5AQmtDblED6QHTtaVk8="], ["./app/langue-de-4-297ec2ed38fd.js", "sha256-KX7C7Tj9yRm8WKEiq/KtzXARPaoHEWhYKKnp0GNjYy8="], ["./app/langue-de-5-e91bdae284e7.js", "sha256-6Rva4oTncBDLC0Zhez5/wGHzOub193LugOyVy0xz3J4="], ["./app/langue-pt-1-545e654c4e22.js", "sha256-VF5lTE4i7ywO7y6EpR482sNjabxdjzB7Y8TtLRSSxpw="], ["./app/langue-pt-2-9123bdc477fc.js", "sha256-kSO9xHf8kAMrIVtQW6z6Ka+5D5EkUo424PgeWAKBbRg="], ["./app/langue-pt-3-b2960446c60e.js", "sha256-spYERsYOFa4g4HXSvZbI05x13iLPUEfXhKvJQsk5vtM="], ["./app/langue-pt-4-774c1fa42617.js", "sha256-d0wfpCYXcZk8K5L25mKFqQSgx8AT0+aBEoxwrNbUqL8="], ["./app/langue-pt-5-42e244256e09.js", "sha256-QuJEJW4JgPzk5SnQ8LP/C/Q9ijGZ2EE66jJlpkaOKQg="]];
const LIBS = [["./vendor/pdf-lib.min.js", "sha256-D5pcrQeUHwgmWGyU4InYm5GMRuXBfPLVo8b2ZuO8aU8="], ["./vendor/pdfjs/build/pdf.min.mjs", "sha256-4L44Y8I8ivIwWxZUj+vVjn+IdKRgJTMX13cc3bwcD20="], ["./vendor/pdfjs/build/pdf.worker.min.mjs", "sha256-BhP0FJDdaqzu16k/u9OMhebWqmBHS2WIxudwnPvhjLM="], ["./vendor/pdfjs/wasm/jbig2.wasm", "sha256-5r7mdySntUNv6BYmOONwjPyNUrY0LbaaSXFeMP8nz9w="], ["./vendor/pdfjs/wasm/openjpeg.wasm", "sha256-AEoOYtuTC6n/KiIhL0VU0LtXoGNagofK9w+YEXzuFLo="], ["./vendor/pdfjs/wasm/qcms_bg.wasm", "sha256-Zj2GEm1fX8scYUkPlDU+KoN1ZguMVJirPrq1o0sIgA4="], ["./vendor/pdfjs/wasm/quickjs-eval.wasm", "sha256-e8rMnyLKz36bI4ZtKm0WOWk9QMfxROQbfGntN7qcvo8="], ["./vendor/polices/barlow-latin-400-normal.woff2", "sha256-sKitN6xF9fsiztRhV223LkTilRB6rXqcinpLrXKP0Ds="], ["./vendor/polices/barlow-latin-500-normal.woff2", "sha256-zXWd+O+e/Jj+4UMHtOtbon8Isfjy860ockMuJciZB6g="], ["./vendor/polices/barlow-latin-600-normal.woff2", "sha256-S1Ld1INrWS3w5IMrgoaVaIPNxlGwFRJr3RjxhLf5DMM="], ["./vendor/polices/barlow-latin-ext-400-normal.woff2", "sha256-EiskvCqQsKvhifUil2i/LpumQTJP4kWbSIUAeWJZNPE="], ["./vendor/polices/barlow-latin-ext-500-normal.woff2", "sha256-P6zfZrYHeMfmRpMBO+d5nmaGskiNrWVSW0A24hGrA+A="], ["./vendor/polices/barlow-latin-ext-600-normal.woff2", "sha256-t/CZxCGWi1g3NLxjHmcGv/j8I5CBEqIZ9fDjf1mwOzI="], ["./vendor/polices/inter-latin-400-normal.woff2", "sha256-iQmQSrbIcuuZQJNIKoiijsos2VkS17b+zXIQOw3Aftw="], ["./vendor/polices/inter-latin-500-normal.woff2", "sha256-83efHvzMS9zfnAoCq5W/a9CS7QnEjAjO3HJYie3R0Z8="], ["./vendor/polices/inter-latin-600-normal.woff2", "sha256-+aBuec06KiCVHA8OKPZt0ObT/ac5EdZAohJcj8t48ho="], ["./vendor/polices/inter-latin-700-normal.woff2", "sha256-b1ZAn9PWS7hffQcLziB0nbLWa21jzsWGzCLRx2G+JJE="], ["./vendor/polices/inter-latin-ext-400-normal.woff2", "sha256-Z0Sn9QnrxqsiCmzU6nfomK3wFPA9iNzaXUXYqf7vtOk="], ["./vendor/polices/inter-latin-ext-500-normal.woff2", "sha256-LG+8QtMVUovrBsEJbfRUh79BhsS3i4ER0SyclR+KzKI="], ["./vendor/polices/inter-latin-ext-600-normal.woff2", "sha256-5L32ewzRXKnhhFCSdb6V25QhldPMKxf2oEUvKt910L8="], ["./vendor/polices/inter-latin-ext-700-normal.woff2", "sha256-FD+VBPE3cBKqPjnJDENU70KcsElLmsDhQ38ageVBIjY="], ["./vendor/polices/playfair-display-latin-600-normal.woff2", "sha256-XSKGlBprAqKTh++pSAmgZPiRdZjq+me5OCYc8Tu4h80="], ["./vendor/polices/playfair-display-latin-700-normal.woff2", "sha256-KEU4UuoWXEe1qUG+AOQYQC4UBwAu2HUH8GKh4xYyj+Y="], ["./vendor/polices/playfair-display-latin-ext-600-normal.woff2", "sha256-z5aFYjdezu2Dtm8rVEWqTs3E1TAN6Ukw2gZDOHepdaE="], ["./vendor/polices/playfair-display-latin-ext-700-normal.woff2", "sha256-7bn12HmzDGF2mLzCiGksM51aCiRkpUdvAAJRleXK0WY="], ["./vendor/polices/polices.css", "sha256-Ef5lw5bwqNXNC0t8/U6aIV74DdEDaTdAjx/csPAqQos="], ["./vendor/xlsx.full.min.js", "sha256-yVBhl8r4CaB1tt7h2g02+xnacVj/6KiOewyWxdhiPJk="], ["./app/aide-60c1f23c9a14.js", "sha256-YMHyPJoU48tJn82lo/RXJayGWgLAE6j41h5/pAGcCVI="]];
const DELAI_RESEAU_MS = 3000; // réglages du site et pages fixes : le réseau d'abord, mais jamais plus de 3 secondes si une copie existe

/* ---------- contrôle de ce qui est mis en cache ---------- */
const typeDe = (rep) => String((rep && rep.headers && rep.headers.get('content-type')) || '').toLowerCase();
const estHtml = (rep) => /^text\/html/.test(typeDe(rep));
const saine = (rep) => !!rep && rep.ok && rep.status === 200 && rep.type !== 'opaque';
// réponse rangée telle quelle, mais sans trace de redirection (une réponse redirigée ne peut pas servir à ouvrir une page)
const copieDe = (rep, corps) => { const h = new Headers(rep.headers); ['content-encoding', 'content-length', 'transfer-encoding'].forEach((k) => h.delete(k)); return new Response(corps, { status: 200, headers: h }); };
// place d'un texte simple dans des octets (sans décoder la page) ; aLaFin : la dernière
function place(u, texte, aLaFin) {
  const m = new TextEncoder().encode(texte); const n = u.length - m.length;
  const ici = (i) => { for (let k = 0; k < m.length; k += 1) if (u[i + k] !== m[k]) return false; return true; };
  if (aLaFin) { for (let i = u.lastIndexOf(m[0], n); i >= 0; i = i ? u.lastIndexOf(m[0], i - 1) : -1) if (ici(i)) return i; return -1; }
  for (let i = u.indexOf(m[0]); i >= 0 && i <= n; i = u.indexOf(m[0], i + 1)) if (ici(i)) return i;
  return -1;
}
async function pageEstOenotrack(corps) {
  const u = new Uint8Array(corps); const a = place(u, PAGE_DEBUT); const b = place(u, PAGE_FIN, true); if (a < 0 || b <= a) return false;
  if (place(u.subarray(0, a), PAGE_MARQUE) < 0) return false;
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', u.subarray(a + PAGE_DEBUT.length, b)));
  return btoa(String.fromCharCode(...h)) === PAGE_EMPREINTE;
}
// page de cette version : d'abord celle que le navigateur a déjà (aucun nouveau téléchargement), sinon le réseau ; refusée = installation annulée
async function prendrePage() {
  for (const cache of ['force-cache', 'no-cache']) {
    try { const rep = await fetch(PAGE_ADRESSE, { cache }); if (saine(rep) && estHtml(rep)) { const corps = await rep.arrayBuffer(); if (await pageEstOenotrack(corps)) return copieDe(rep, corps); } } catch (e) { /* essai suivant */ }
  }
  throw new Error('page de l’application absente ou différente de celle de cette version');
}
// même fichier déjà gardé par une autre version de cet appareil : repris de sa copie, seulement si son empreinte est celle attendue
async function dejaLa(adresse, empreinte) {
  if (!/^sha256-/.test(empreinte || '')) return null;
  try {
    for (const k of await caches.keys()) {
      if (!k.startsWith('oenotrack-') || k === VERSION) continue;
      const rep = await (await caches.open(k)).match(adresse); if (!rep || estHtml(rep)) continue; const corps = await rep.arrayBuffer();
      const h = new Uint8Array(await crypto.subtle.digest('SHA-256', corps)); if (`sha256-${btoa(String.fromCharCode(...h))}` === empreinte) return copieDe(rep, corps);
    }
  } catch (e) { /* copie illisible : le réseau */ }
  return null;
}
// fichier du site : jamais une page à la place d'une image ou d'un script ; empreinte contrôlée par le navigateur quand elle est connue
async function prendre(adresse, empreinte) {
  const garde = await dejaLa(adresse, empreinte); if (garde) return garde;
  const o = empreinte ? { integrity: empreinte } : {}; let err = null;
  for (const cache of empreinte ? ['default', 'reload'] : ['no-cache']) {
    try { const rep = await fetch(adresse, { ...o, cache }); if (!saine(rep) || estHtml(rep)) throw new Error(`fichier refusé : ${adresse}`); return copieDe(rep, await rep.arrayBuffer()); } catch (e) { err = e; }
  }
  throw err;
}
// page fixe : écrite par tools/pages-statiques.mjs
async function prendreFixe(adresse) {
  const rep = await fetch(adresse, { cache: 'no-cache' }); const corps = await rep.arrayBuffer();
  if (!fixeEstBonne(rep, corps)) throw new Error(`page refusée : ${adresse}`); return copieDe(rep, corps);
}
const fixeEstBonne = (rep, corps) => saine(rep) && estHtml(rep) && place(new Uint8Array(corps), '<main data-page="') >= 0;

/* ---------- installation : le cœur doit être complet et contrôlé (sinon elle échoue et l'ancienne version reste) ---------- */
self.addEventListener('install', (e) => { e.waitUntil((async () => {
  const c = await caches.open(VERSION);
  try {
    await Promise.all([prendrePage().then((r) => c.put(PAGE_CLE, r)), ...COEUR.map((u) => prendre(u).then((r) => c.put(u, r))), ...LIBS_COEUR.map(([u, h]) => prendre(u, h).then((r) => c.put(u, r)))]);
  } catch (err) { await caches.delete(VERSION); throw err; }
  // autres bibliothèques, polices et pages fixes : au mieux
  await Promise.all([...LIBS.map(([u, h]) => prendre(u, h).then((r) => c.put(u, r)).catch(() => null)), ...PAGES.map((u) => prendreFixe(u).then((r) => c.put(u, r)).catch(() => null))]);
})()); });
// appliquée seulement à la demande de la page, au démarrage, quand elle est seule ouverte (aucun autre onglet en pleine session)
self.addEventListener('message', (e) => { if (!e.data || e.data.type !== 'SKIP_WAITING') return; e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => (L.length <= 1 ? self.skipWaiting() : null))); });
// polices déjà utilisées (autre charte) reprises de l'ancienne version avant son effacement : elles restent disponibles hors ligne
const reprendre = (k) => Promise.all([caches.open(k), caches.open(VERSION)]).then(([a, n]) => a.keys().then((rs) => Promise.all(rs.filter((r) => /\/vendor\/polices\/[^/]+\.woff2$/.test(new URL(r.url).pathname)).map((r) => n.match(r).then((x) => x || a.match(r).then((rep) => rep && !estHtml(rep) && n.put(r, rep))))))).catch(() => null);
const complete = () => caches.open(VERSION).then((c) => c.match(PAGE_CLE)).then((x) => !!x).catch(() => false);
self.addEventListener('activate', (e) => { e.waitUntil(complete().then((ok) => (ok ? caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('oenotrack-') && k !== VERSION).map((k) => reprendre(k).then(() => caches.delete(k))))) : null)).then(() => self.clients.claim())); });

/* ---------- réponses ---------- */
const RACINE = new URL('./', self.location.href).pathname;
const ranger = (cle, rep) => caches.open(VERSION).then((c) => c.put(cle, rep)).catch(() => null);
const copie = (cle, o) => caches.open(VERSION).then((c) => c.match(cle, o)).then((x) => x || caches.match(cle, o)).catch(() => undefined);
// le réseau d'abord, au plus DELAI_RESEAU_MS quand une copie existe ; seule une bonne réponse remplace la copie, une mauvaise laisse la copie servir
function reseauPuisCopie(r, cle, bonne) {
  const net = fetch(r).then(async (rep) => {
    if (rep.type === 'opaqueredirect') return { rep, bon: true };
    const corps = await rep.clone().arrayBuffer(); const bon = bonne(rep, corps); if (bon) await ranger(cle, copieDe(rep, corps)); return { rep, bon };
  });
  // pas de waitUntil : une demande restée sans réponse garderait ce service worker occupé et retarderait l'activation de la nouvelle version
  const secours = (rep) => copie(cle, { ignoreSearch: true }).then((x) => x || rep || Response.error());
  return Promise.race([net.then((x) => (x.bon ? x.rep : secours(x.rep)), () => secours(null)),
    new Promise((res) => { setTimeout(res, DELAI_RESEAU_MS); }).then(() => copie(cle, { ignoreSearch: true })).then((x) => x || net.then((y) => y.rep, () => Response.error()))]);
}
const configEstBonne = (rep, corps) => { if (!saine(rep) || estHtml(rep)) return false; try { const j = JSON.parse(new TextDecoder().decode(corps)); return !!j && typeof j === 'object'; } catch (e) { return false; } };
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (u.origin !== self.location.origin || !u.pathname.startsWith(RACINE)) return; // Google Drive, OneDrive, Dropbox, services d'IA : jamais interceptés
  const ch = u.pathname.slice(RACINE.length); if (/^api\//.test(ch) || /^sw\.js$|\.zip$/.test(ch)) return;
  // l'application : sa copie tout de suite, jamais le réseau d'abord (la nouvelle version arrive derrière et attend le démarrage suivant)
  if (ch === '' || ch === 'index.html') { e.respondWith(copie(PAGE_CLE).then((x) => x || fetch(r))); return; }
  if (/(^|\/)config\.json$/.test(ch)) { e.respondWith(reseauPuisCopie(r, './config.json', configEstBonne)); return; }
  // page fixe, avec ou sans « .html » (certains hébergeurs le retirent de l'adresse)
  const fixe = PAGES.find((p) => p === `./${ch}` || p === `./${ch}.html`); if (fixe) { e.respondWith(reseauPuisCopie(r, fixe, fixeEstBonne)); return; }
  if (r.mode === 'navigate') return;
  // fichier du cœur absent de la copie (effacé par le navigateur) : repris du réseau avec son empreinte, et rangé de nouveau ; jamais celui d'une autre version
  const coeur = LIBS_COEUR.find(([x]) => x === `./${ch}`);
  if (coeur) { e.respondWith(copie(r).then((x) => x || prendre(coeur[0], coeur[1]).then((rep) => { ranger(r, rep.clone()); return rep; }, () => Response.error()))); return; }
  // autres fichiers (vendor/, icônes) : la copie d'abord ; rangés à leur premier usage, jamais une page à la place d'un fichier
  e.respondWith(copie(r).then((x) => x || fetch(r).then((rep) => { if (saine(rep) && !estHtml(rep)) ranger(r, rep.clone()); return rep; })));
});
