// Œnotrack — démarrage du site (0.208.0-alpha.1, audit L8-02, L8-04, L8-05) : la page est petite, le programme, les données de référence et les
// langues sont des fichiers à part (tools/site-fichiers.cjs). Modèle rempli par build.mjs (valeurs __…__) et écrit dans la page.
// - appareil où Œnotrack est déjà installé (service worker aux commandes) : les fichiers viennent de la copie de l'appareil, sans attendre ;
// - première visite : ils sont pris en montrant l'avancement, puis lancés dans l'ordre ;
// - rien ne se lance à moitié : le moteur et l'interface commencent par vérifier que tout est arrivé (exige) ; sinon un écran le dit, avec
//   « Réessayer ». La base de l'appareil n'est ni lue ni écrite ici (seulement : existe-t-elle ? pour garder le français de qui l'utilisait déjà) ;
// - chaque fichier est contrôlé par son empreinte (integrity) et la page cite les siens : jamais deux versions mêlées.
(function () {
  'use strict';
  const F = __FICHIERS__; // { v, programme: [[nom, adresse, empreinte, octets]], langues: { cles: […], en: […]… } }
  __LANGUE__
  const CLES_BASE = __CLES_BASE__;
  const SILENCE_MS = 45000; // plus rien reçu pendant ce temps : nouvel essai du fichier
  const ESSAIS = 3; const MARQUE = 'Œnotrack : fichier manquant';
  const TEXTES = {
    fr: ['Chargement d’Œnotrack…', 'Première ouverture : Œnotrack s’installe sur cet appareil. Il s’ouvrira ensuite tout de suite, même sans réseau.', 'Le réseau est lent : laissez cette page ouverte, le chargement continue.', 'Œnotrack n’a pas pu s’ouvrir', 'Il manque une partie de l’application : elle n’est pas arrivée, ou pas entière. Rien n’a été ouvert ni modifié : les données de cet appareil sont intactes.', 'Vérifiez le réseau, puis réessayez.', 'Réessayer', 'Partie manquante :'],
    en: ['Loading Œnotrack…', 'First opening: Œnotrack is being installed on this device. After that it will open at once, even without a network.', 'The network is slow: keep this page open, loading continues.', 'Œnotrack could not open', 'Part of the application is missing: it did not arrive, or not completely. Nothing was opened or changed: the data on this device is intact.', 'Check the network, then try again.', 'Try again', 'Missing part:'],
    es: ['Cargando Œnotrack…', 'Primera apertura: Œnotrack se está instalando en este dispositivo. Después se abrirá enseguida, incluso sin red.', 'La red es lenta: deje esta página abierta, la carga continúa.', 'Œnotrack no se ha podido abrir', 'Falta una parte de la aplicación: no ha llegado, o no entera. No se ha abierto ni modificado nada: los datos de este dispositivo están intactos.', 'Compruebe la red y vuelva a intentarlo.', 'Reintentar', 'Parte que falta:'],
    it: ['Caricamento di Œnotrack…', 'Prima apertura: Œnotrack si sta installando su questo dispositivo. Poi si aprirà subito, anche senza rete.', 'La rete è lenta: lasci aperta questa pagina, il caricamento continua.', 'Œnotrack non si è potuto aprire', 'Manca una parte dell’applicazione: non è arrivata, o non intera. Nulla è stato aperto né modificato: i dati di questo dispositivo sono intatti.', 'Controlli la rete, poi riprovi.', 'Riprova', 'Parte mancante:'],
    de: ['Œnotrack wird geladen…', 'Erstes Öffnen: Œnotrack wird auf diesem Gerät installiert. Danach öffnet es sich sofort, auch ohne Netz.', 'Das Netz ist langsam: Lassen Sie diese Seite offen, das Laden geht weiter.', 'Œnotrack konnte nicht geöffnet werden', 'Ein Teil der Anwendung fehlt: Er ist nicht oder nicht vollständig angekommen. Es wurde nichts geöffnet oder geändert: Die Daten auf diesem Gerät sind unversehrt.', 'Prüfen Sie das Netz und versuchen Sie es erneut.', 'Erneut versuchen', 'Fehlender Teil:'],
    pt: ['A carregar o Œnotrack…', 'Primeira abertura: o Œnotrack está a instalar-se neste dispositivo. Depois abrirá de imediato, mesmo sem rede.', 'A rede está lenta: deixe esta página aberta, o carregamento continua.', 'O Œnotrack não conseguiu abrir', 'Falta uma parte da aplicação: não chegou, ou não chegou inteira. Nada foi aberto nem alterado: os dados deste dispositivo estão intactos.', 'Verifique a rede e tente novamente.', 'Tentar novamente', 'Parte em falta:'],
  };
  const D = document; const W = window; const racine = D.getElementById('root');
  const lg = (function () {
    let stockee = null; let base = false; let nav = [];
    try { stockee = W.localStorage.getItem(LANGUE_KEY); base = CLES_BASE.some((k) => !!W.localStorage.getItem(k)); } catch (e) { /* stockage refusé */ }
    try { nav = navigator.languages && navigator.languages.length ? Array.from(navigator.languages) : [navigator.language]; } catch (e) { /* ignoré */ }
    return langueInitiale({ stockee, base, navigateur: nav });
  })();
  const T = TEXTES[lg] || TEXTES.fr; try { D.documentElement.lang = lg; } catch (e) { /* ignoré */ }

  /* ---------- ce qui est arrivé ---------- */
  const recus = {}; const parties = {}; const ranges = {}; let panne = false; const pannes = [];
  const fichiersLangue = (id) => (id === 'fr' || !F.langues[id] ? [] : F.langues.cles.concat(F.langues[id]));
  const requis = { moteur: F.programme.map((x) => x[0]).filter((n) => !/^(moteur|interface|react|reactDom)$/.test(n)), interface: ['moteur'] };
  // langue entière : toutes ses tranches, chacune avec les textes français auxquels elle répond ; null sinon
  function lirePartie(id) {
    const A = parties.cles || []; const B = parties[id] || []; const n = F.langues.cles.length; const R = [];
    for (let i = 0; i < n; i += 1) { const c = A[i]; const x = B[i]; if (!c || !x || c.id !== x.id || c.t.length !== x.t.length || c.m.length !== x.m.length) return null; R.push({ ct: c.t, cm: c.m, t: x.t, m: x.m }); }
    return R;
  }
  function manquants(nom) {
    const L = (requis[nom] || []).filter((n) => !recus[n]); if (!W.React || !W.ReactDOM) L.unshift('react');
    if (lg !== 'fr' && !lirePartie(lg)) L.push(`langue ${lg}`); return L;
  }
  W.OENOTRACK_DEMARRAGE = {
    version: F.v,
    recu(nom) { recus[nom] = true; },
    langue(id, i, cle, t, m) { (parties[id] = parties[id] || [])[i] = { id: cle, t, m }; },
    parties: lirePartie,
    // 0.209.0-alpha.1 : fichier utile à une seule fenêtre (index du code de « Comment faire ? »), pris à la demande et contrôlé comme les autres
    ranger(nom, x) { ranges[nom] = x; },
    charger(nom) {
      if (ranges[nom]) return Promise.resolve(ranges[nom]); const x = F[nom]; if (!x || !Array.isArray(x)) return Promise.reject(new Error('fichier inconnu'));
      return prendre(x, 0).then(() => lancer(x)).then(() => { if (!ranges[nom]) throw new Error('fichier incomplet'); return ranges[nom]; }).catch((e) => { const i = pannes.indexOf(nom); if (i >= 0) pannes.splice(i, 1); throw e; });
    },
    exige(nom) { const L = manquants(nom); if (L.length || pannes.length) { enPanne(pannes.concat(L)); throw new Error(`${MARQUE} (${nom})`); } },
    // autre langue choisie dans l'application : ses fichiers, puis promesse tenue quand elle est entière
    chargerLangue(id) {
      if (lirePartie(id)) return Promise.resolve(true); const L = fichiersLangue(id); if (!L.length) return Promise.reject(new Error('langue inconnue'));
      const A = L.filter((x) => !recus[x[0]]); return Promise.all(A.map((x) => prendre(x, 0))).then(() => Promise.all(A.map(lancer))).then(() => { if (!lirePartie(id)) throw new Error('langue incomplète'); return true; });
    },
  };

  /* ---------- écran ---------- */
  const el = (nom, style, texte, dans) => { const x = D.createElement(nom); if (style) x.style.cssText = style; if (texte) x.textContent = texte; if (dans) dans.appendChild(x); return x; };
  const cadre = () => { racine.textContent = ''; return el('div', 'padding:24px;max-width:560px;font:16px/1.5 system-ui,sans-serif', '', racine); };
  let barre = null; let chiffre = null; let vu = -1;
  function montrerAvance() {
    const c = cadre(); c.setAttribute('data-demarrage', 'charge'); el('p', 'margin:0 0 10px', T[0], c);
    const b = el('div', 'height:8px;border-radius:4px;background:rgba(128,128,128,.28);overflow:hidden', '', c); b.setAttribute('role', 'progressbar'); b.setAttribute('aria-label', T[0]); b.setAttribute('aria-valuemin', '0'); b.setAttribute('aria-valuemax', '100');
    barre = el('div', 'height:100%;width:0;background:#8C6E2F', '', b); chiffre = el('p', 'margin:6px 0 14px;font-variant-numeric:tabular-nums', '', c); el('p', 'margin:0;font-size:14px;opacity:.85', T[1], c); avancer();
  }
  const total = {}; const lus = {}; // octets par fichier (attendus, reçus)
  function avancer() {
    let a = 0; let b = 0; Object.keys(total).forEach((k) => { b += total[k]; a += Math.min(total[k], lus[k] || 0); });
    const p = Math.min(99, Math.floor((a * 100) / (b || 1))); if (!barre || p === vu) return; vu = p; barre.style.width = `${p}%`; barre.parentNode.setAttribute('aria-valuenow', String(p)); chiffre.textContent = `${p} %`;
  }
  function enPanne(noms) {
    if (panne) return; panne = true; barre = null; try { W.sessionStorage.setItem(A_REPRENDRE, noms.join(',')); } catch (e) { /* ignoré */ } const c = cadre(); c.setAttribute('data-demarrage', 'panne'); c.setAttribute('role', 'alert');
    el('h1', 'font-size:20px;margin:0 0 10px', T[3], c); el('p', 'margin:0 0 10px', T[4], c); el('p', 'margin:0 0 14px', T[5], c);
    const b = el('button', 'font:inherit;font-weight:600;padding:10px 18px;min-height:44px;border:0;border-radius:8px;background:#1E242B;color:#fff;cursor:pointer;outline:1px solid rgba(255,255,255,.35)', T[6], c); b.type = 'button'; b.setAttribute('data-demarrage-reessayer', ''); b.onclick = () => { b.disabled = true; b.textContent = '…'; reessayer(); };
    el('p', 'margin:16px 0 0;font-size:13px;opacity:.8', `${T[7]} ${Array.from(new Set(noms)).join(', ')} · ${F.v}`, c); W.addEventListener('online', reessayer, { once: true }); try { b.focus(); } catch (e) { /* ignoré */ }
  }
  // d'abord la version suivante si elle est prête (la copie de cet appareil est peut-être abîmée), puis la page de nouveau
  function reessayer() {
    const recharger = () => { try { W.location.reload(); } catch (e) { /* ignoré */ } }; const sw = navigator.serviceWorker; if (!sw || !sw.controller) { recharger(); return; }
    let h = setTimeout(recharger, 8000); const bientot = (ms) => { clearTimeout(h); h = setTimeout(recharger, ms); };
    sw.addEventListener('controllerchange', recharger);
    sw.getRegistration().then((reg) => {
      if (!reg) { recharger(); return null; }
      const appliquer = (w) => { w.postMessage({ type: 'SKIP_WAITING' }); bientot(3000); }; if (reg.waiting) { appliquer(reg.waiting); return null; }
      return reg.update().then(() => {
        const w = reg.installing || reg.waiting; if (!w) { recharger(); return; } if (w.state === 'installed') { appliquer(w); return; }
        bientot(60000); w.addEventListener('statechange', () => { if (w.state === 'installed') appliquer(w); else if (w.state === 'redundant') recharger(); });
      });
    }).catch(recharger);
  }
  // l'arrêt voulu (exige) est déjà dit à l'écran : pas une seconde fois dans le bandeau d'erreur
  const fatal = W.__fatalAjouter; W.__fatalAjouter = (t) => { if (String(t).indexOf(MARQUE) < 0 && fatal) fatal(t); };

  /* ---------- fichiers ---------- */
  // fichier refusé à l'ouverture d'avant (empreinte différente) : le navigateur en garde peut-être une mauvaise copie — redemandé au site, sans elle
  const A_REPRENDRE = 'oenotrack-demarrage-reprendre'; let reprendre = [];
  try { reprendre = String(W.sessionStorage.getItem(A_REPRENDRE) || '').split(',').filter(Boolean); W.sessionStorage.removeItem(A_REPRENDRE); } catch (e) { /* ignoré */ }
  const attendre = (ms) => new Promise((r) => { setTimeout(r, ms); });
  // reçoit un fichier en entier (il reste dans le cache du navigateur, où lancer() le reprend) ; une page à la place d'un fichier est refusée
  function prendre(x, essai) {
    const [nom, adresse, , octets] = x; const c = W.AbortController ? new AbortController() : null; let h = null; let n = 0;
    const veiller = () => { clearTimeout(h); h = setTimeout(() => { if (c) c.abort(); }, SILENCE_MS); }; const compter = (k) => { n += k; lus[nom] = n; avancer(); veiller(); };
    veiller();
    return fetch(adresse, { cache: essai ? 'reload' : 'default', credentials: 'same-origin', signal: c ? c.signal : undefined }).then((rep) => {
      if (!rep.ok || /text\/html/i.test(rep.headers.get('content-type') || '')) throw new Error(`${nom} : ${rep.status}`);
      if (!rep.body || !rep.body.getReader) return rep.arrayBuffer().then((b) => compter(b.byteLength));
      const l = rep.body.getReader(); const suite = () => l.read().then((r) => { if (r.done) return null; compter(r.value.length); return suite(); }); return suite();
    }).then(() => { clearTimeout(h); if (octets && n !== octets) throw new Error(`${nom} : ${n} octets sur ${octets}`); }).catch((e) => {
      clearTimeout(h); lus[nom] = 0; if (essai + 1 < ESSAIS) return attendre(600 * (essai + 1)).then(() => prendre(x, essai + 1)); pannes.push(nom); throw e;
    });
  }
  // les données, le moteur et l'interface disent eux-mêmes qu'ils ont fini (recu, à leur dernière ligne) : un fichier arrêté en route ne compte pas
  // lance un fichier ; async = false : chargés ensemble, exécutés dans l'ordre où ils sont posés
  function lancer(x) {
    return new Promise((oui, non) => {
      const s = D.createElement('script'); s.src = x[1]; s.async = false; s.crossOrigin = 'anonymous'; s.integrity = x[2];
      s.onload = () => { if (/^(react|langue-)/.test(x[0])) recus[x[0]] = true; oui(); }; s.onerror = () => { s.remove(); non(new Error(x[0])); }; D.head.appendChild(s);
    });
  }
  function ouvrir(L) {
    const P = L.map((x) => lancer(x).catch(() => { pannes.push(x[0]); }));
    Promise.all(P).then(() => { if (!recus.interface) enPanne(pannes.length ? pannes : [recus.moteur ? 'interface' : 'moteur']); });
  }
  const programme = F.programme.slice(0, 2).concat(fichiersLangue(lg), F.programme.slice(2)); // React, langue, données, moteur, interface
  const sw = navigator.serviceWorker;
  if ((sw && sw.controller) || !W.fetch) { ouvrir(programme); setTimeout(() => { if (!recus.interface) enPanne(manquants('interface')); }, 2 * SILENCE_MS); return; }
  programme.forEach((x) => { if (x[3]) total[x[0]] = x[3]; });
  const montrer = setTimeout(montrerAvance, 500); const lent = setTimeout(() => { if (barre) el('p', 'margin:12px 0 0;font-size:14px', T[2], barre.parentNode.parentNode); }, 20000);
  Promise.all(programme.map((x) => prendre(x, reprendre.includes(x[0]) ? 1 : 0))).then(() => { clearTimeout(montrer); clearTimeout(lent); ouvrir(programme); }, () => { clearTimeout(montrer); clearTimeout(lent); enPanne(pannes); });
})();
