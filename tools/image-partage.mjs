// Image montrée quand l'adresse d'Œnotrack est partagée (messagerie, réseau social) — 1.0.0-beta.5 : logo complet sur fond ardoise, sans texte (les mêmes
// dans les six langues). Écrit branding/partage/partage.png (1200 × 630), recopiée par tools/pages-publiques.cjs. À refaire seulement si le logo change.
// Usage : node tools/image-partage.mjs
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url); const { chromium } = require('playwright'); const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const svg = fs.readFileSync(path.join(R, 'branding', 'icones', 'svg', 'oenotrack-logo-complet-sombre.svg'), 'utf8').replace(/<\?xml[^>]*>/, '');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<style>body{margin:0;width:1200px;height:630px;display:flex;align-items:center;justify-content:center;background:#1E242B}svg{width:900px;height:auto}</style>${svg}`);
fs.mkdirSync(path.join(R, 'branding', 'partage'), { recursive: true }); await p.screenshot({ path: path.join(R, 'branding', 'partage', 'partage.png') }); await b.close();
