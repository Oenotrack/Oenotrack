// 0.227.0-beta.1 (audit d'ergonomie) : l'en-tête à toutes les largeurs, de 320 à 1920 px — rien ne se recouvre, rien ne s'écrase, campagne lisible,
// recherche ouverte en entier depuis la barre du bas ; cibles au toucher. Données fictives (jeu d'exemple complet).
import { open } from './ui.mjs'; import { mesurer } from './mesures-ecran.mjs';
let ko = 0; const ok = (n, c, x) => { if (!c) ko++; console.log(c ? '✓' : '✗ ÉCHEC', n, x !== undefined && !c ? JSON.stringify(x).slice(0, 700) : ''); };
const F = mesurer.toString();
const largeurs = (a, b, pas) => { const L = []; for (let w = a; w <= b; w += pas) L.push(w); return L; };
const entete = async (page, L, nom, hautMax) => {
  const mal = []; const hauts = new Set();
  for (const w of L) { await page.setViewportSize({ width: w, height: 850 }); await page.waitForTimeout(70);
    const r = await page.evaluate((f) => { const M = eval(`(${f})`); const h = document.querySelector('.topbar .hdr-ligne'); return { haut: Math.round(h.getBoundingClientRect().height), d: M({ racine: '.topbar .hdr-ligne' }).map((x) => `${x.type} ${x.quoi} ${x.px}`), sw: document.documentElement.scrollWidth - innerWidth }; }, F);
    hauts.add(r.haut); if (r.d.length || r.sw > 0) mal.push({ w, ...r }); }
  ok(`en-tête (${nom}) de ${L[0]} à ${L[L.length - 1]} px, ${L.length} largeurs : ni recouvrement, ni champ écrasé, ni débordement`, !mal.length, mal.slice(0, 4));
  ok(`… toujours sur une ligne (${nom})`, Math.max(...hauts) <= hautMax, [...hauts]);
};
const telephone = async () => {
  const { browser, page, errors } = await open({ viewport: { width: 483, height: 1040 }, mobile: true, dark: true, jeu: 'complet', init: "window.__versionEtape = 'beta';" });
  await entete(page, largeurs(320, 760, 11), 'téléphone', 62); await entete(page, largeurs(761, 1024, 24), 'tablette', 72);
  // la campagne se lit en entier : le texte du choix tient dans son champ
  const coupe = []; for (const w of [320, 360, 390, 483, 560]) { await page.setViewportSize({ width: w, height: 850 }); await page.waitForTimeout(90); const q = await page.evaluate(() => { const e = document.querySelector('.hdr-camp select, .hdr-camp .liste-champ'); return e ? { sw: e.scrollWidth, cw: e.clientWidth, t: (e.innerText || e.value || '').trim() } : null; }); if (!q || q.sw > q.cw + 1) coupe.push({ w, q }); }
  ok('la campagne se lit en entier dès 320 px', !coupe.length, coupe);
  await page.setViewportSize({ width: 483, height: 1040 }); await page.waitForTimeout(120); await page.locator('[data-barre-basse-item="recherche"]').click(); await page.waitForTimeout(350);
  const champ = page.locator('[data-recherche-globale] input').first(); const b = await champ.boundingBox(); ok('« Recherche » de la barre du bas ouvre le champ sur toute la largeur, prêt à écrire', b && b.width > 380 && (await champ.evaluate((e) => e === document.activeElement)), b);
  await champ.fill('Cuve'); await page.waitForTimeout(600); ok('… la recherche trouve', (await page.locator('[data-recherche-globale] [role=option]').count()) > 0); await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  ok('aucune erreur (téléphone)', !errors.length, errors.slice(0, 3)); await browser.close();
};
const bureau = async () => {
  const { browser, page, errors } = await open({ viewport: { width: 1440, height: 900 }, jeu: 'complet', init: "window.__versionEtape = 'beta'; localStorage.setItem('oenotrack-langue', 'de');" });
  await entete(page, largeurs(1025, 1920, 41), 'bureau, allemand', 76); ok('aucune erreur (bureau)', !errors.length, errors.slice(0, 3)); await browser.close();
};
await Promise.all([telephone(), bureau()]);
console.log(ko ? `${ko} ÉCHEC(S)` : 'tout passe'); process.exit(ko ? 1 : 0);
