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
const VERSION = 'oenotrack-0.219.0-alpha.1-5c1d1fee';
// page de l'application : une seule adresse demandée (« ./ »), une seule copie (« ./index.html »)
const PAGE_ADRESSE = './';
const PAGE_CLE = './index.html';
const PAGE_EMPREINTE = '5rOnZhplcH5w5tMfjigfAldbxcwP66k+AznnUugNayw='; // SHA-256 (base64) des octets entre les deux repères
const PAGE_MARQUE = '<meta name="oenotrack-bibliotheques"';
const PAGE_DEBUT = '<!--oenotrack:debut-->';
const PAGE_FIN = '<!--oenotrack:fin-->';
const COEUR = ["./manifest.webmanifest", "./favicon.ico", "./favicon.svg", "./safari-pinned-tab.svg", "./icone-192.png", "./icone-512.png", "./icone-maskable-512.png", "./apple-touch-icon.png"];
// 0.58.0-alpha.2 : pages fixes (informations légales) gardées sous leur propre adresse, jamais sous celle de l'application
const PAGES = ["./mentions-legales.html", "./confidentialite.html", "./cgu.html", "./licence.html", "./qr.html"];
// 0.38.0-alpha.1 : bibliothèques et polices servies par le site (vendor/) : mises en cache dès l'installation ; aucun CDN
// 0.38.0-alpha.3 : seules les polices de la charte par défaut sont mises en cache à l'installation (les autres le sont à leur premier
// usage, et gardées d'une version à l'autre). 0.203.0-alpha.1 : chaque fichier avec son empreinte ; LIBS_COEUR : sans eux rien ne s'ouvre
const LIBS_COEUR = [["./vendor/react.production.min.js", "sha256-2Unxw2h67a3O2shSYYZfKbF80nOZfn9rK/xTsvnUxN0="], ["./vendor/react-dom.production.min.js", "sha256-NfT5dPSyvNRNpzljNH+JUuNB+DkJ5EmCJ9Tia5j2bw0="], ["./app/cahiers-9a645b8fc9cb.js", "sha256-mmRbj8nL9REUVPX9yves1mLIQ4gxeD3EDvx02YSpcOw="], ["./app/communes-ed02379a5014.js", "sha256-7QI3mlAUC+cF2tfqthhF4biZWTlbiPdCE//n5WpJoTw="], ["./app/appellations-c12e4bd23457.js", "sha256-wS5L0jRX+f9lt/o8fEVUdq6YWMJtSs5eO8g5HihZFAI="], ["./app/douane-6e8b2cdb519d.js", "sha256-boss21Gdc6hP6NLLRGPd+1DQqtTNx9nr0P3upFPkeag="], ["./app/catalogues-3dc177ceac57.js", "sha256-PcF3zqxXw4CFhYSTwpCYLUhTRUNZsJRxumqlu1rMFVA="], ["./app/icones-172bc5896310.js", "sha256-FyvFiWMQIe8DJlYJc4ImGxB+N9XbCi5nqh5NwPZm3mg="], ["./app/exemple-cfb198715e26.js", "sha256-z7GYcV4m3Xu05IdPRt1MGo8aTMLAoqISOWQgNIZ06yk="], ["./app/moteur-ecc5bc74efd2.js", "sha256-7MW8dO/SO7DkS0BXLNdibp34zQGcCeJZfZBWeqGkqIg="], ["./app/interface-63f83dfc6ba2.js", "sha256-Y/g9/GuiK4bUu49N3dOzNfAiFiESxk0rEMpdsSUDiK0="], ["./app/langue-cles-1-868c2eb11461.js", "sha256-howusRRh/s0fOlrMAFa/9WtOHYECXKsrsp7AkTTG/CI="], ["./app/langue-cles-2-d37a040f62bc.js", "sha256-03oED2K8dlqlaST8EwqngvFEJi15T21TeNv/P6sg5qI="], ["./app/langue-cles-3-e49cbf2728a6.js", "sha256-5Jy/Jyimw9LLjDqyMbq/9uwDom6M+lgYoaLLunB7Fnc="], ["./app/langue-cles-4-ea143768e6d4.js", "sha256-6hQ3aObUW6BT78WYIYWZx5+6DozY3hGKmd1Fil0DA5o="], ["./app/langue-cles-5-daa69938e18b.js", "sha256-2qaZOOGLGj/kMoalMlyLa5R8bubaRABzJA9MXfp+lrY="], ["./app/langue-cles-6-c9cd2433f5e3.js", "sha256-yc0kM/Xjl0EN0AiAzdhCCfWANZwrd6m91MyxCk8zhso="], ["./app/langue-cles-7-c301c275ff58.js", "sha256-wwHCdf9YjuY60090kHYqCP72C0buFvnn0Nl/59EGGLA="], ["./app/langue-en-1-04c254ff9677.js", "sha256-BMJU/5Z35YHlrvIEXADUhKkFZwJkbxAzXWZ0Sbn8gng="], ["./app/langue-en-2-97152ad65fa5.js", "sha256-lxUq1l+lzxtuIcEq2Z0LAPJYaWxRmw1HdVUa6ehhjHc="], ["./app/langue-en-3-0a720444e1d7.js", "sha256-CnIEROHXgOYLPY4NV4RFPh20mmkL9Z5eoY5i6gtc2Ms="], ["./app/langue-en-4-cd7630fc2ae8.js", "sha256-zXYw/CroRcSOFyrEQiYdQ9Rb0QIlAOBnceetPr55r1s="], ["./app/langue-en-5-97d4cd49cd53.js", "sha256-l9TNSc1TkDMu1UH7TqAhYTTHjCiYQrIZzO3GiL3JrOo="], ["./app/langue-en-6-e7fb776df04b.js", "sha256-5/t3bfBLWdHKPzeMei6R5OjnQCFnERQ4/wB4uRp8wOY="], ["./app/langue-en-7-c9acb5d9d223.js", "sha256-yay12dIjOTKfVnptU7sxj9nCkRN2lPHl84chWXjTn8s="], ["./app/langue-es-1-9d9cb5db027b.js", "sha256-nZy12wJ7egxXZLc54QdQ4GU38NZ3uWnS29by4ItKUbc="], ["./app/langue-es-2-bfa732b97030.js", "sha256-v6cyuXAwh4aKKYQ8X9uMvlfsS3r/Qa5scMlp4VpxGiw="], ["./app/langue-es-3-6dcd9cad550e.js", "sha256-bc2crVUO6XuC92djfwXxaClTefsgzXUGdIOQ/UVgIdI="], ["./app/langue-es-4-f34be71b75ff.js", "sha256-80vnG3X/yPE9rxr6kBFVz+8mHCwBDev4lyOMwJ0Dw8M="], ["./app/langue-es-5-2159f0db85b5.js", "sha256-IVnw24W1XWJPUUJp8oLYEP+hVePY9Xgxg0mf0UUWDSY="], ["./app/langue-es-6-c3b1a887e2a9.js", "sha256-w7Goh+Kp7SmVpW5AML8KGQa36OEOrVAghWV/VdipSxw="], ["./app/langue-es-7-8f82212dffd1.js", "sha256-j4IhLf/ROiK1bUEp/cZhwdnRHwvH7vLuVxT+4/WGbeE="], ["./app/langue-it-1-f5b92cf358ef.js", "sha256-9bks81jvQWwd1lmdIJGKzSZhwVdHE3lt5tuz4e/IK4U="], ["./app/langue-it-2-37899b1d649d.js", "sha256-N4mbHWSd9yam6TQQbZv4Hl8737v7q0uM4lRYpcCEN1E="], ["./app/langue-it-3-b29a5479ece6.js", "sha256-sppUeezmgcqS99Hqkvw6VjSGFRZfflBqbxTZrrpGPl0="], ["./app/langue-it-4-3b05c55b03b5.js", "sha256-OwXFWwO1ztExnh4LXg2nEo0VE4J7blAqGLkKNmttXJg="], ["./app/langue-it-5-0e6f179b001f.js", "sha256-Dm8XmwAf/JPaYYYn88v18zeJlKOdAOpvQEYZcp3/ekw="], ["./app/langue-it-6-1950a5ff3706.js", "sha256-GVCl/zcG0QY60NhHQYlAmwhMfwr9pcAFghQQ3gkdXSo="], ["./app/langue-it-7-33e462ed7390.js", "sha256-M+Ri7XOQfMPeoTM8udbPktS6TpGNRgFiU0KDdImyes8="], ["./app/langue-de-1-e61bc09e454c.js", "sha256-5hvAnkVMb1JlGNABfXroTibO+eWJAWRYww4l8O1n2vE="], ["./app/langue-de-2-d7fb497bdf02.js", "sha256-1/tJe98C4+cJcMDjnbtwVX+WIDcwsDcWoxBXuRRmx4g="], ["./app/langue-de-3-bfd8225bace6.js", "sha256-v9giW6zmmFVAWM8TyYmSNntaA4hAN7WgnD0yKJ+3M9w="], ["./app/langue-de-4-5f7e233d14f0.js", "sha256-X34jPRTwEJqY2MkQrIWRquXglMZ1viDCj2YP/X9cj8Y="], ["./app/langue-de-5-fd46979b5837.js", "sha256-/UaXm1g3R0BLqmoBZdn+X12wI9butAHwffLV70LCF2A="], ["./app/langue-de-6-ae67fcf6e6e9.js", "sha256-rmf89ubpkA8ol99OB71wGhjNqgGaTdTTaGz3jP9mykg="], ["./app/langue-de-7-6239457632b9.js", "sha256-YjlFdjK5v6xbemP3WcA3zSAbD6haResM87AoeR5XE4o="], ["./app/langue-pt-1-ca551f596392.js", "sha256-ylUfWWOSuCWMAOsh9w3jaW1+VmxcK5cowRpE1f5KPhc="], ["./app/langue-pt-2-96255ea9fca3.js", "sha256-liVeqfyjY9zwTD/R7NRyPo7+adlbte6r4eH9pPxnJeg="], ["./app/langue-pt-3-59329a90abee.js", "sha256-WTKakKvuqyaFvBU2DIGBMwuanyG0Ao9/8lzG2+T9o14="], ["./app/langue-pt-4-a89fc5a84e75.js", "sha256-qJ/FqE51R6iIcy94yGuW1BrXUF2vs3N+2l79C/V6UF0="], ["./app/langue-pt-5-d2e311750af2.js", "sha256-0uMRdQryUbz4BAu/+C+La0vqyiFXreg4MHyRueQRnU4="], ["./app/langue-pt-6-be91186df4a0.js", "sha256-vpEYbfSgiNJqenGCT8z7M1vCfMxL1WeELW6XzabTx98="], ["./app/langue-pt-7-fc4ed645bd38.js", "sha256-/E7WRb04wmRWrixbcN4erU0zBUuYH9Nswekxe1Z7lNk="]];
const LIBS = [["./vendor/pdf-lib.min.js", "sha256-D5pcrQeUHwgmWGyU4InYm5GMRuXBfPLVo8b2ZuO8aU8="], ["./vendor/pdfjs/build/pdf.min.mjs", "sha256-4L44Y8I8ivIwWxZUj+vVjn+IdKRgJTMX13cc3bwcD20="], ["./vendor/pdfjs/build/pdf.worker.min.mjs", "sha256-BhP0FJDdaqzu16k/u9OMhebWqmBHS2WIxudwnPvhjLM="], ["./vendor/pdfjs/wasm/jbig2.wasm", "sha256-5r7mdySntUNv6BYmOONwjPyNUrY0LbaaSXFeMP8nz9w="], ["./vendor/pdfjs/wasm/openjpeg.wasm", "sha256-AEoOYtuTC6n/KiIhL0VU0LtXoGNagofK9w+YEXzuFLo="], ["./vendor/pdfjs/wasm/qcms_bg.wasm", "sha256-Zj2GEm1fX8scYUkPlDU+KoN1ZguMVJirPrq1o0sIgA4="], ["./vendor/pdfjs/wasm/quickjs-eval.wasm", "sha256-e8rMnyLKz36bI4ZtKm0WOWk9QMfxROQbfGntN7qcvo8="], ["./vendor/polices/barlow-latin-400-normal.woff2", "sha256-sKitN6xF9fsiztRhV223LkTilRB6rXqcinpLrXKP0Ds="], ["./vendor/polices/barlow-latin-500-normal.woff2", "sha256-zXWd+O+e/Jj+4UMHtOtbon8Isfjy860ockMuJciZB6g="], ["./vendor/polices/barlow-latin-600-normal.woff2", "sha256-S1Ld1INrWS3w5IMrgoaVaIPNxlGwFRJr3RjxhLf5DMM="], ["./vendor/polices/barlow-latin-ext-400-normal.woff2", "sha256-EiskvCqQsKvhifUil2i/LpumQTJP4kWbSIUAeWJZNPE="], ["./vendor/polices/barlow-latin-ext-500-normal.woff2", "sha256-P6zfZrYHeMfmRpMBO+d5nmaGskiNrWVSW0A24hGrA+A="], ["./vendor/polices/barlow-latin-ext-600-normal.woff2", "sha256-t/CZxCGWi1g3NLxjHmcGv/j8I5CBEqIZ9fDjf1mwOzI="], ["./vendor/polices/inter-latin-400-normal.woff2", "sha256-iQmQSrbIcuuZQJNIKoiijsos2VkS17b+zXIQOw3Aftw="], ["./vendor/polices/inter-latin-500-normal.woff2", "sha256-83efHvzMS9zfnAoCq5W/a9CS7QnEjAjO3HJYie3R0Z8="], ["./vendor/polices/inter-latin-600-normal.woff2", "sha256-+aBuec06KiCVHA8OKPZt0ObT/ac5EdZAohJcj8t48ho="], ["./vendor/polices/inter-latin-700-normal.woff2", "sha256-b1ZAn9PWS7hffQcLziB0nbLWa21jzsWGzCLRx2G+JJE="], ["./vendor/polices/inter-latin-ext-400-normal.woff2", "sha256-Z0Sn9QnrxqsiCmzU6nfomK3wFPA9iNzaXUXYqf7vtOk="], ["./vendor/polices/inter-latin-ext-500-normal.woff2", "sha256-LG+8QtMVUovrBsEJbfRUh79BhsS3i4ER0SyclR+KzKI="], ["./vendor/polices/inter-latin-ext-600-normal.woff2", "sha256-5L32ewzRXKnhhFCSdb6V25QhldPMKxf2oEUvKt910L8="], ["./vendor/polices/inter-latin-ext-700-normal.woff2", "sha256-FD+VBPE3cBKqPjnJDENU70KcsElLmsDhQ38ageVBIjY="], ["./vendor/polices/playfair-display-latin-600-normal.woff2", "sha256-XSKGlBprAqKTh++pSAmgZPiRdZjq+me5OCYc8Tu4h80="], ["./vendor/polices/playfair-display-latin-700-normal.woff2", "sha256-KEU4UuoWXEe1qUG+AOQYQC4UBwAu2HUH8GKh4xYyj+Y="], ["./vendor/polices/playfair-display-latin-ext-600-normal.woff2", "sha256-z5aFYjdezu2Dtm8rVEWqTs3E1TAN6Ukw2gZDOHepdaE="], ["./vendor/polices/playfair-display-latin-ext-700-normal.woff2", "sha256-7bn12HmzDGF2mLzCiGksM51aCiRkpUdvAAJRleXK0WY="], ["./vendor/polices/polices.css", "sha256-Ef5lw5bwqNXNC0t8/U6aIV74DdEDaTdAjx/csPAqQos="], ["./vendor/xlsx.full.min.js", "sha256-yVBhl8r4CaB1tt7h2g02+xnacVj/6KiOewyWxdhiPJk="], ["./app/aide-44b43c627c82.js", "sha256-RLQ8YnyCCXDrGq3igTUSBBAeyEJpYpVtxvKy8xWzqPs="]];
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
