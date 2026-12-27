// Œnotrack — page des étiquettes QR (0.209.0-alpha.1) : affiche la fiche écrite dans le fragment de l'adresse (#…, jamais envoyé au serveur).
// Modèle rempli par tools/page-qr.cjs : lecture commune avec Œnotrack (src/10ba-qr-fiche.js) et pictogrammes du SGH.
// Règles : aucun appel au réseau ; tout texte du QR est posé en texte (textContent), jamais en HTML ; un seul lien vers l'extérieur, en https, avec
// le nom de son site écrit à côté ; le reste (contrôles, longueurs) est dans la lecture commune.
(function () {
  'use strict';
  __FORMAT__
  const PICTOS = __PICTOS__;
  const TEXTES = {
    vide: ['Cette page montre la fiche écrite dans une étiquette imprimée avec Œnotrack. Scannez une étiquette avec l’appareil photo.', 'This page shows the sheet written in a label printed with Œnotrack. Scan a label with the camera.', 'Esta página muestra la ficha escrita en una etiqueta impresa con Œnotrack. Escanee una etiqueta con la cámara.', 'Questa pagina mostra la scheda scritta in un’etichetta stampata con Œnotrack. Inquadri un’etichetta con la fotocamera.', 'Diese Seite zeigt das Blatt, das in einem mit Œnotrack gedruckten Etikett steht. Scannen Sie ein Etikett mit der Kamera.', 'Esta página mostra a ficha escrita numa etiqueta impressa com o Œnotrack. Leia uma etiqueta com a câmara.'],
    abime: ['Ce QR code est abîmé ou incomplet : sa fiche ne peut pas être lue. Scannez-le de nouveau, bien à plat.', 'This QR code is damaged or incomplete: its sheet cannot be read. Scan it again, held flat.', 'Este código QR está dañado o incompleto: no se puede leer su ficha. Escanéelo de nuevo, bien plano.', 'Questo codice QR è rovinato o incompleto: la scheda non si può leggere. Lo inquadri di nuovo, ben disteso.', 'Dieser QR-Code ist beschädigt oder unvollständig: Sein Blatt ist nicht lesbar. Scannen Sie ihn noch einmal, flach gehalten.', 'Este código QR está danificado ou incompleto: a ficha não pode ser lida. Leia-o de novo, bem direito.'],
    version: ['Cette étiquette a été imprimée par une version plus récente d’Œnotrack. Connectez-vous à Internet, puis rechargez la page.', 'This label was printed by a newer version of Œnotrack. Go online, then reload the page.', 'Esta etiqueta se imprimió con una versión más reciente de Œnotrack. Conéctese a Internet y recargue la página.', 'Questa etichetta è stata stampata da una versione più recente di Œnotrack. Si colleghi a Internet, poi ricarichi la pagina.', 'Dieses Etikett wurde mit einer neueren Version von Œnotrack gedruckt. Gehen Sie online und laden Sie die Seite neu.', 'Esta etiqueta foi impressa por uma versão mais recente do Œnotrack. Ligue-se à Internet e recarregue a página.'],
    sans: ['Cette étiquette ne contient pas de fiche : elle s’ouvre dans Œnotrack.', 'This label does not contain a sheet: it opens in Œnotrack.', 'Esta etiqueta no contiene ficha: se abre en Œnotrack.', 'Questa etichetta non contiene una scheda: si apre in Œnotrack.', 'Dieses Etikett enthält kein Blatt: Es öffnet sich in Œnotrack.', 'Esta etiqueta não contém ficha: abre-se no Œnotrack.'],
    ici: ['Œnotrack est sur cet appareil, avec cette fiche.', 'Œnotrack is on this device, with this sheet.', 'Œnotrack está en este dispositivo, con esta ficha.', 'Œnotrack è su questo dispositivo, con questa scheda.', 'Œnotrack ist auf diesem Gerät, mit diesem Blatt.', 'O Œnotrack está neste dispositivo, com esta ficha.'],
    ouvrir: ['Ouvrir la fiche à jour', 'Open the up-to-date sheet', 'Abrir la ficha actualizada', 'Apri la scheda aggiornata', 'Aktuelles Blatt öffnen', 'Abrir a ficha atualizada'],
    ailleurs: ['Œnotrack est sur cet appareil, mais sans cette fiche sous ce nom : étiquette d’une autre cave, nom changé, ou données pas encore reçues.', 'Œnotrack is on this device, but without this sheet under this name: label from another cellar, name changed, or data not received yet.', 'Œnotrack está en este dispositivo, pero sin esta ficha con este nombre: etiqueta de otra bodega, nombre cambiado o datos aún no recibidos.', 'Œnotrack è su questo dispositivo, ma senza questa scheda con questo nome: etichetta di un’altra cantina, nome cambiato o dati non ancora ricevuti.', 'Œnotrack ist auf diesem Gerät, aber ohne dieses Blatt unter diesem Namen: Etikett eines anderen Kellers, Name geändert oder Daten noch nicht empfangen.', 'O Œnotrack está neste dispositivo, mas sem esta ficha com este nome: etiqueta de outra adega, nome alterado ou dados ainda não recebidos.'],
    chercher: ['Chercher quand même dans Œnotrack', 'Look in Œnotrack anyway', 'Buscar de todos modos en Œnotrack', 'Cerca comunque in Œnotrack', 'Trotzdem in Œnotrack suchen', 'Procurar mesmo assim no Œnotrack'],
    fait: ['En cas de doute, la fiche de données de sécurité du fournisseur fait foi.', 'If in doubt, the supplier’s safety data sheet prevails.', 'En caso de duda, prevalece la ficha de datos de seguridad del proveedor.', 'In caso di dubbio, fa fede la scheda di dati di sicurezza del fornitore.', 'Im Zweifel gilt das Sicherheitsdatenblatt des Lieferanten.', 'Em caso de dúvida, prevalece a ficha de dados de segurança do fornecedor.'],
    pied: ['Contenu du QR code, non vérifié par ce site. Rien n’est envoyé : la fiche est dans l’étiquette.', 'Content of the QR code, not checked by this site. Nothing is sent: the sheet is in the label.', 'Contenido del código QR, no verificado por este sitio. No se envía nada: la ficha está en la etiqueta.', 'Contenuto del codice QR, non verificato da questo sito. Non viene inviato nulla: la scheda è nell’etichetta.', 'Inhalt des QR-Codes, von dieser Website nicht geprüft. Es wird nichts gesendet: Das Blatt steht im Etikett.', 'Conteúdo do código QR, não verificado por este site. Nada é enviado: a ficha está na etiqueta.'],
    langue: ['Langue', 'Language', 'Idioma', 'Lingua', 'Sprache', 'Idioma'],
  };
  const NOMS = ['Français', 'English', 'Español', 'Italiano', 'Deutsch', 'Português'];
  const garde = (k) => { try { return window.localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const langueDe = (x) => { const l = String(x || '').slice(0, 2).toLowerCase(); return QF_LANGUES.includes(l) ? l : ''; };
  let lg = langueDe(garde('oenotrack-langue')) || (navigator.languages || [navigator.language]).map(langueDe).find(Boolean) || 'en';
  const main = document.querySelector('main');
  const el = (nom, classe, texte) => { const x = document.createElement(nom); if (classe) x.className = classe; if (texte !== undefined) x.textContent = texte; return x; };
  const T = (k) => TEXTES[k][QF_LANGUES.indexOf(lg)];
  const SVG = 'http://www.w3.org/2000/svg';
  const dessin = ([nom, A, E]) => { const x = document.createElementNS(SVG, nom); Object.keys(A).forEach((k) => x.setAttribute(k, A[k])); (E || []).forEach((y) => x.appendChild(dessin(y))); return x; };
  const lien = (classe, texte, adresse) => { const a = el('a', classe, texte); a.href = adresse; return a; };
  // identifiants contrôlés par la lecture commune : lettres, chiffres, « _ », « . » et « - »
  const versOenotrack = (r) => `./#${r.type}=${encodeURIComponent(r.id)}`;
  const avis = (texte, bouton, second, r) => { const b = el('div', 'avis'); b.appendChild(el('p', '', texte)); if (bouton) { const p = el('p'); p.appendChild(lien(second ? 'bouton second' : 'bouton', bouton, versOenotrack(r))); b.appendChild(p); } return b; };
  function ligne(dl, x) {
    if (x.pictos) { const d = el('dd', 'long pictos'); x.pictos.forEach(([code, nom]) => { const f = el('figure'); if (PICTOS[code]) { const s = dessin(['svg', { viewBox: PICTOS[code][0], 'aria-hidden': 'true' }, PICTOS[code][1]]); f.appendChild(s); } f.appendChild(el('figcaption', '', nom)); d.appendChild(f); }); dl.appendChild(d); return; }
    if (x.mention) { dl.appendChild(el('dd', 'long mention', x.texte)); return; }
    if (x.lien) { const d = el('dd', 'long'); const a = lien('bouton second', x.texte, x.lien.url); a.rel = 'noopener noreferrer'; a.target = '_blank'; a.referrerPolicy = 'no-referrer'; d.appendChild(a); d.appendChild(el('span', 'hote', `${qfTx('exterieur', lg)} : ${x.lien.hote}`)); dl.appendChild(d); return; }
    const long = ['H', 'S', 'C', 'g', 'u'].includes(x.k); if (x.label) dl.appendChild(el('dt', long ? 'long' : '', x.label)); const d = el('dd', long || !x.label ? 'long' : '', x.texte); if (x.donnee) d.setAttribute('translate', 'no'); dl.appendChild(d);
  }
  function montrer() {
    const r = qfLireFragment(window.location.hash); const base = !!garde(QF_BASE_CLE); while (main.firstChild) main.removeChild(main.firstChild); document.documentElement.lang = lg;
    const tete = el('div', 'tete'); tete.appendChild(el('b', '', 'Œnotrack')); const s = el('select'); s.setAttribute('aria-label', T('langue')); QF_LANGUES.forEach((l, i) => { const o = el('option', '', NOMS[i]); o.value = l; o.selected = l === lg; s.appendChild(o); }); s.addEventListener('change', () => { lg = langueDe(s.value) || lg; montrer(); }); tete.appendChild(s); main.appendChild(tete);
    if (!r) { main.appendChild(el('h1', '', 'Œnotrack')); main.appendChild(avis(T('vide'))); return; }
    if (!r.fiche) { main.appendChild(el('h1', '', 'Œnotrack')); main.setAttribute('data-etat', r.erreur); main.appendChild(avis(T(r.erreur), base || r.erreur === 'sans' ? T('chercher') : '', true, r)); return; }
    const F = qfLecture(r.fiche, lg, r.domaine); document.title = `${F.genre} — Œnotrack`; main.setAttribute('data-etat', 'fiche');
    main.appendChild(el('p', 'genre', F.genre)); const h = el('h1', '', F.titre); h.setAttribute('translate', 'no'); main.appendChild(h); main.appendChild(el('p', 'date', F.date));
    if (base) { const ici = qfIci(garde(QF_ICI_CLE), r); const b = avis(T(ici ? 'ici' : 'ailleurs'), T(ici ? 'ouvrir' : 'chercher'), !ici, r); b.setAttribute('data-ici', ici ? 'oui' : 'non'); main.appendChild(b); }
    F.groupes.forEach((g) => { const L = g.lignes.filter((x) => x.k !== 'n'); if (!L.length) return; const b = el('section', g.id === 'danger' ? 'danger' : ''); b.setAttribute('data-groupe', g.id); b.appendChild(el('h2', '', g.titre)); if (g.note) b.appendChild(el('p', 'note', g.note)); const dl = el('dl'); L.forEach((x) => ligne(dl, x)); b.appendChild(dl); main.appendChild(b); });
    const pied = el('footer'); if (r.type === 'produit') pied.appendChild(el('p', '', T('fait'))); pied.appendChild(el('p', '', T('pied'))); main.appendChild(pied);
  }
  window.addEventListener('hashchange', montrer); montrer();
}());
