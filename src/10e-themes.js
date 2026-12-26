/* ============ THÈMES (0.207.0-alpha.1) : choix de l'équipe et de chacun, personnalisation, couleurs toujours lisibles ============
   Demande de l'exploitation (26/12/2026) : « révision des thèmes et chartes graphiques […] garder Œnotrack et Terroirs, retirer ceux pas
   adaptés, en ajouter suivant tout type d'utilisateurs et permettre leur personnalisation » ; choix validés : neuf thèmes, « équipe + choix
   personnel » (les documents imprimés gardent le thème de la maison), couleurs, écriture et taille, logo dans le bandeau.
   - thème = { id, couleurs? { principale, bandeau, filet, fond }, police?, taille?, logo? } ;
   - équipe : settings.charte (identifiant connu des versions antérieures) + settings.theme = { …thème, repli, par, le } — `theme` fait foi
     tant que son `repli` est égal à `charte` : une version antérieure qui change la charte l'emporte donc, sans rien effacer ;
   - personne : themesChoix = [{ id (tiré du compte), personne, theme, le }] (sur tous ses appareils, avec des identifiants) ;
   - appareil : THEME_APPAREIL_CLE du navigateur (tablette du quai, par exemple), jamais dans la base ;
   - priorité : appareil, puis personne, puis équipe. Rien d'autre n'est jamais gardé : les couleurs sont calculées à l'affichage. */
const CHARTES_RETIREES = { craie: 'oenotrack', bordeaux: 'terroirs', cyber: 'nocturne', nuit: 'nocturne' };
const charteDef = (id) => CHARTES.find((c) => c.id === id) || CHARTES.find((c) => c.id === CHARTES_RETIREES[id]) || CHARTES[0];
const THEME_APPAREIL_CLE = 'oenotrack-theme-appareil';
const THEMES_DB = 'themesChoix';
const THEME_COULEURS = [['principale', 'Couleur principale'], ['bandeau', 'Fond du bandeau'], ['filet', 'Filet du bandeau'], ['fond', 'Fond des pages']];
const THEME_TAILLES = [['normale', 'Texte normal', 1], ['grande', 'Grand texte', 1.12], ['tres_grande', 'Très grand texte', 1.25]];
const THEME_POLICES = [['inter', 'Inter'], ['barlow', 'Barlow'], ['lato', 'Lato'], ['source', 'Source Sans 3'], ['dm', 'DM Sans'], ['plex', 'IBM Plex Sans'], ['alegreya', 'Alegreya Sans'], ['atkinson', 'Atkinson Hyperlegible']];
const themeHex = (x) => { const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(x || '').trim()); if (!m) return ''; const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1]; return `#${h.toUpperCase()}`; };
const themeRvb = (h) => { const x = themeHex(h) || '#000000'; return [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)); };
const themeDeRvb = (v) => `#${v.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
const themeMele = (a, b, part) => { const x = themeRvb(a); const y = themeRvb(b); return themeDeRvb(x.map((v, i) => v * (1 - part) + y[i] * part)); };
const themeLum = (h) => { const v = themeRvb(h).map((x) => x / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const themeContraste = (a, b) => { const x = themeLum(a); const y = themeLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// couleur rapprochée de `cible` (noir ou blanc) jusqu'à être lisible sur tous les fonds donnés
function themeLisible(c, cible, fonds, min) {
  const x = themeHex(c); if (!x) return ''; let y = x;
  for (let p = 0; p <= 1.0001; p += 0.02) { y = themeMele(x, cible, Math.min(1, p)); if (fonds.every((f) => themeContraste(y, f) >= min)) return y; }
  return y;
}
const themeEncre = (fond) => (themeContraste('#FFFFFF', fond) >= 4.5 ? '#FFFFFF' : themeContraste('#141414', fond) >= 4.5 ? '#141414' : '#000000');
function themeNorm(t) {
  const x = t && typeof t === 'object' ? t : { id: t }; const c = charteDef(x.id); const out = { id: c.id };
  const cs = {}; THEME_COULEURS.forEach(([k]) => { const h = themeHex(x.couleurs && x.couleurs[k]); if (h) cs[k] = h; }); if (Object.keys(cs).length) out.couleurs = cs;
  if (THEME_POLICES.some((p) => p[0] === x.police)) out.police = x.police;
  if (THEME_TAILLES.some((p) => p[0] === x.taille) && x.taille !== c.taille) out.taille = x.taille;
  return out;
}
const themeEstPerso = (t) => !!(t && (t.couleurs || t.police || t.taille));
const themeNom = (t) => charteDef(t && t.id).nom;
// ---- thème de l'équipe ----
const themeRepliDe = (id) => charteDef(id).repli;
function themeEquipe(db) {
  const s = (db && db.settings) || {}; const t = s.theme; const ch = s.charte || 'oenotrack';
  if (t && typeof t === 'object' && t.repli === ch && CHARTES.some((c) => c.id === t.id)) return themeNorm(t);
  return { id: charteDef(ch).id };
}
const themeLogoVoulu = (db) => !!(((db && db.settings) || {}).theme || {}).logo;
function themeEquipeSet(db, t, uid, maintenant) {
  if (!t || !CHARTES.some((c) => c.id === t.id)) return fail('Thème inconnu.');
  const n = themeNorm(t); const av = db.settings.theme && typeof db.settings.theme === 'object' ? { ...db.settings.theme } : {};
  ['couleurs', 'police', 'taille'].forEach((k) => delete av[k]); const repli = themeRepliDe(n.id);
  db.settings.charte = repli;
  db.settings.theme = { ...av, ...n, repli, logo: t.logo === undefined ? !!av.logo : !!t.logo, par: uid || '', le: maintenant || new Date().toISOString() };
  return okr({ theme: n });
}
// ---- choix d'une personne (avec des identifiants : sur tous ses appareils) ----
const themeChoixId = (uid) => `th-${hash36(String(uid || ''))}`;
function themeChoixDe(db, uid) {
  if (!uid || !securiteActive(db)) return null; const x = (Array.isArray(db && db[THEMES_DB]) ? db[THEMES_DB] : []).find((e) => e && e.id === themeChoixId(uid) && e.personne === uid);
  return x && x.theme && CHARTES.some((c) => c.id === x.theme.id) ? themeNorm(x.theme) : null;
}
function themeChoixSet(db, uid, t, maintenant) {
  if (!uid || !securiteActive(db)) return fail('Un thème à soi sur tous ses appareils demande des identifiants : choisissez « Cet appareil ».');
  if (t && !CHARTES.some((c) => c.id === t.id)) return fail('Thème inconnu.');
  if (!Array.isArray(db[THEMES_DB])) db[THEMES_DB] = []; const L = db[THEMES_DB]; const id = themeChoixId(uid); const i = L.findIndex((e) => e && e.id === id);
  if (!t) { if (i >= 0) L.splice(i, 1); return okr({ theme: null }); }
  const el = { id, personne: uid, theme: themeNorm(t), le: maintenant || new Date().toISOString() }; if (i >= 0) L[i] = { ...L[i], ...el }; else L.push(el);
  return okr({ theme: el.theme });
}
// contrôle des droits : chacun ne change que son propre choix (message de refus, sinon '')
function themeGardeRefus(avant, apres, uid) {
  const m = (L) => new Map((Array.isArray(L) ? L : []).filter((e) => e && e.id).map((e) => [e.id, e])); const a = m(avant); const b = m(apres);
  for (const k of new Set([...a.keys(), ...b.keys()])) { const x = a.get(k); const y = b.get(k); if (JSON.stringify(x) !== JSON.stringify(y) && ((x && x.personne !== uid) || (y && (y.personne !== uid || y.id !== themeChoixId(uid))))) return 'chacun ne choisit que son propre thème'; }
  return '';
}
// thème affiché : { theme, source: 'appareil' | 'personne' | 'equipe', equipe }
function themeActif(db, uid, appareil) {
  const equipe = themeEquipe(db); if (appareil && CHARTES.some((c) => c.id === appareil.id)) return { theme: themeNorm(appareil), source: 'appareil', equipe };
  const p = themeChoixDe(db, uid); return p ? { theme: p, source: 'personne', equipe } : { theme: equipe, source: 'equipe', equipe };
}
// ---- couleurs calculées ----
const themeTaille = (t) => { const id = (t && t.taille) || charteDef(t && t.id).taille || 'normale'; return (THEME_TAILLES.find((x) => x[0] === id) || THEME_TAILLES[0])[2]; };
function themePolices(t) {
  const c = charteDef(t && t.id); const p = t && t.police && THEME_POLICES.find((x) => x[0] === t.police); if (!p) return c.fonts;
  const f = `'${p[1]}',system-ui,sans-serif`; return { display: f, body: f, serif: f, mono: /JetBrains|Mono/.test(c.fonts.mono) ? c.fonts.mono : f };
}
// bandeau : très clair (texte sombre) ou assez foncé pour un texte blanc ; une couleur moyenne est assombrie
const themeBandeauClair = (h) => themeLum(h) > 0.7;
function themePalette(t, mode) {
  const c = charteDef(t && t.id); const sombre = mode === 'dark'; const p = { ...(sombre ? c.dark : c.light) }; const cs = (t && t.couleurs) || {}; const cible = sombre ? '#FFFFFF' : '#000000';
  let bande = c.bands[sombre ? 'dark' : 'light'];
  if (cs.fond && !sombre) {
    p.bg = themeLisible(cs.fond, '#FFFFFF', [p.ink], 11); p.surface2 = themeMele(p.surface, p.bg, 0.6); p.line = themeMele(p.bg, p.ink, 0.15);
    p.ink2 = themeLisible(p.ink2, '#000000', [p.bg, p.surface], 4.6);
    ['ok', 'warn', 'bad', 'accent', 'gold'].forEach((k) => { p[k] = themeLisible(p[k], '#000000', [p.bg, p.surface], k === 'gold' ? 3 : 4.5); });
  }
  if (cs.principale) {
    p.accent = themeLisible(cs.principale, cible, [p.bg, p.surface, p.surface2], 4.6); p.accentInk = themeEncre(p.accent);
    p.accentSoft = themeMele(p.surface, p.accent, sombre ? 0.2 : 0.13); p.accent = themeLisible(p.accent, cible, [p.bg, p.surface, p.surface2, p.accentSoft], 4.5);
  }
  if (cs.filet) { p.gold = themeLisible(cs.filet, cible, [p.bg, p.surface], 4.5); p.goldSoft = themeMele(p.surface, p.gold, sombre ? 0.2 : 0.13); p.gold = themeLisible(p.gold, cible, [p.bg, p.surface, p.goldSoft], 4.5); }
  if (cs.bandeau) {
    if (!sombre && themeBandeauClair(cs.bandeau)) { bande = 'light'; p.band1 = themeLisible(cs.bandeau, '#FFFFFF', [p.ink2, p.accent], 4.5); p.band2 = p.band1; p.bandInk = p.ink; p.bandInk2 = p.ink2; p.bandGold = p.gold; p.bandBorder = p.line; p.btnPrimHover = themeMele(p.accent, '#000000', 0.15); } else {
      bande = 'dark'; const b = themeLisible(sombre ? themeMele(cs.bandeau, '#000000', 0.35) : cs.bandeau, '#000000', ['#FFFFFF'], 6.5);
      p.band1 = b; p.band2 = themeMele(b, '#000000', 0.28); p.bandInk = '#FFFFFF'; p.bandInk2 = themeLisible(themeMele('#FFFFFF', b, 0.25), '#FFFFFF', [p.band1], 4.6);
    }
  }
  if (bande === 'dark' && (cs.bandeau || cs.filet)) {
    p.bandGold = themeLisible(cs.filet || (c.bands.light === 'light' ? '#E3C88A' : c.dark.bandGold), '#FFFFFF', [p.band1, p.band2], 4.5); p.bandBorder = cs.filet || p.bandGold; p.btnPrimHover = themeMele(p.bandGold, '#FFFFFF', 0.25);
  }
  return { ...p, bande, bandMid: themeMele(p.band1, p.band2, 0.55), bandBtn: themeEncre(p.bandGold) };
}
// couleurs du logo et des icônes : mêmes règles que tools/chartes.py (contrôlé par les tests)
const THEME_LOGO = { t: { light: '#B98F45', dark: '#C9A24E' }, or: { light: '#D9A441', dark: '#E3B55A' }, base: { light: ['#1E242B', '#8C6E2F', '#B49249'], dark: ['#F9F8F6', '#D2B26A', '#E3C88A'] } };
const themeRgba = (h, a) => `rgba(${themeRvb(h).join(',')},${a})`;
function themeIcones(p) { const e = themeRvb(p.accent).reduce((s, v, i) => s + (v - themeRvb(p.ink)[i]) ** 2, 0) ** 0.5; return e < 60 ? [p.gold, p.accent] : [p.accent, p.gold]; }
function themeLogoVars(t, p, mode) {
  const perso = !!(t.couleurs && t.couleurs.principale); const base = t.id === 'oenotrack' && !perso; const B = THEME_LOGO.base;
  const [tr, tt, bu] = base ? B[mode] : [mode === 'light' ? p.accent : p.ink, THEME_LOGO.t[mode], THEME_LOGO.or[mode]];
  const [tb, ttb, bb] = p.bande === 'light' ? [tr, tt, bu] : base ? [p.bandInk, B.dark[1], B.dark[2]] : [p.bandInk, THEME_LOGO.t.dark, THEME_LOGO.or.dark];
  return { 'oe-logo-trait': tr, 'oe-logo-t': tt, 'oe-logo-bulles': bu, 'oe-logo-trait-bande': tb, 'oe-logo-t-bande': ttb, 'oe-logo-bulles-bande': bb };
}
function themeIconesVars(t, p, mode, maison) {
  const [a, d] = themeIcones(p); const doux = mode === 'light' ? 0.36 : 0.3; const [pa, pd] = themeIcones(themePalette(maison || t, 'light')); const sombre = themePalette(t, 'dark');
  const [ab, db] = p.bande === 'light' ? [a, themeRgba(d, doux)] : [p.bandGold, themeRgba(sombre.gold, 0.3)];
  return { 'oei-accent': a, 'oei-doux': themeRgba(d, doux), 'oei-accent-bande': ab, 'oei-doux-bande': db, 'oei-plein': p.accentInk, 'oei-plein-doux': themeRgba(p.accentInk, 0.28), 'oei-papier-accent': pa, 'oei-papier-doux': themeRgba(pd, 0.36) };
}
const THEME_PAPIER = ['bg', 'surface', 'surface2', 'ink', 'ink2', 'line', 'accent', 'accentSoft', 'accentInk', 'gold', 'goldSoft', 'ok', 'okSoft', 'warn', 'warnSoft', 'bad', 'badSoft', 'qconv', 'qbio', 'qdem'];
function themeVars(t, mode, maison) {
  const p = themePalette(t, mode); const f = themePolices(t); const v = {}; Object.keys(p).forEach((k) => { if (k !== 'bande') v[k] = p[k]; });
  return { ...v, ...themeLogoVars(t, p, mode), ...themeIconesVars(t, p, mode, maison), 'font-display': f.display, 'font-body': f.body, 'font-serif': f.serif, 'font-mono': f.mono, txt: String(themeTaille(t)) };
}
const themeBloc = (v) => Object.keys(v).map((k) => `--${k}:${v[k]}`).join(';');
// feuille de style à ajouter : '' quand le thème affiché est celui de l'équipe, sans personnalisation (les variables sont déjà dans la page)
function themeCss(actif, maison, mode) {
  const memes = actif.id === maison.id && !themeEstPerso(maison) && !themeEstPerso(actif); if (memes) return '';
  const R = ':root[data-charte][data-mode][data-theme-perso]'; const pm = themePalette(maison, 'light'); const f = themePolices(maison); const papier = {};
  THEME_PAPIER.forEach((k) => { papier[k] = pm[k]; });
  const clair = actif.couleurs && actif.couleurs.bandeau && themePalette(actif, mode).bande === 'light' ? `${R}[data-band="light"] .topbar{background:var(--band1)}\n${R}[data-band="light"] body::before{background:var(--band1)}\n` : '';
  return `${clair}${R}{${themeBloc(themeVars(actif, mode, maison))}}\n${R} :is(.report,.fiche){${themeBloc({ ...papier, 'font-display': f.display, 'font-body': f.body, 'font-serif': f.serif, 'font-mono': f.mono })};color-scheme:light}`;
}
// couleurs corrigées pour rester lisibles : [{ cle, voulue, retenue }] (dit à l'écran)
function themeCorrections(t) {
  const cs = (t && t.couleurs) || {}; const p = themePalette(t, 'light'); const R = { principale: p.accent, bandeau: p.band1, fond: p.bg };
  return Object.keys(R).filter((k) => cs[k] && themeHex(cs[k]) !== R[k]).map((k) => ({ cle: k, voulue: themeHex(cs[k]), retenue: R[k] }));
}
// couleurs franches d'un logo (octets RVBA d'une petite image) : au plus quatre, de la plus présente à la moins présente
function themeCouleursLogo(rvba) {
  const cases = new Map(); const n = rvba ? rvba.length : 0;
  for (let i = 0; i + 3 < n; i += 4) {
    if (rvba[i + 3] < 128) continue; const [r, v, b] = [rvba[i], rvba[i + 1], rvba[i + 2]]; const mx = Math.max(r, v, b); const mn = Math.min(r, v, b);
    if (mx > 238 && mn > 225) continue;
    const k = `${r >> 5}|${v >> 5}|${b >> 5}`; const c = cases.get(k) || { n: 0, s: [0, 0, 0], vif: 0 }; c.n += 1; c.s[0] += r; c.s[1] += v; c.s[2] += b; c.vif += (mx - mn) / 255; cases.set(k, c);
  }
  const L = [...cases.values()].map((c) => ({ hex: themeDeRvb(c.s.map((x) => x / c.n)), poids: c.n * (0.25 + c.vif / c.n) })).sort((a, b) => b.poids - a.poids); const out = [];
  L.forEach((x) => { if (out.length < 4 && out.every((h) => themeRvb(h).reduce((s, w, i) => s + (w - themeRvb(x.hex)[i]) ** 2, 0) ** 0.5 > 70)) out.push(x.hex); });
  return out;
}
