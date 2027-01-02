# Paquet « Œnotrack en ligne » : dist/web/oenotrack-web/ (index.html, app/, vendor/, config.json, README.md, CHANGELOG.md) + zip
import os, json, zipfile, re, shutil
racine = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import hashlib, base64
# 0.208.0-alpha.1 (audit L8-02, L8-04, L8-05) : la page du site est petite ; programme, données de référence et langues sont des fichiers à part,
# nommés par leur empreinte (dist/site/, construit par build.mjs avec le fichier seul) — on vérifie qu'ils viennent bien de la même construction
SITE = os.path.join(racine, 'dist', 'site')
if not os.path.exists(os.path.join(SITE, 'fichiers.json')): raise SystemExit('dist/site absent : lancez d’abord node build.mjs (sans --dev, --source ni --sortie)')
plan = json.load(open(os.path.join(SITE, 'fichiers.json'), encoding='utf8'))
def octets(*x): return open(os.path.join(*x), 'rb').read()
if hashlib.sha256(octets(racine, 'dist', 'cuverie.html')).hexdigest() != plan['seul'] or hashlib.sha256(octets(SITE, 'page.html')).hexdigest() != plan['page']: raise SystemExit('dist/site et dist/cuverie.html ne viennent pas de la même construction — relancez node build.mjs')
for x in plan['fichiers']:
    if 'sha256-' + base64.b64encode(hashlib.sha256(octets(SITE, x['fichier'])).digest()).decode() != x['sri']: raise SystemExit(f"{x['fichier']} : empreinte différente — paquet refusé")
src = octets(SITE, 'page.html').decode('utf8')
# 0.203.0-alpha.1 (audit L3a-02) : le code contient aussi le modèle de la page chiffrée remise à un auditeur ou à un partenaire
# (27b-audit-partage.js), qui doit garder sa politique de sécurité ; il est dans le moteur, la page n'a que la sienne (posée ci-dessous)
CSP_BALISE = '<meta http-equiv="Content-Security-Policy"'
CSP_MODELE = CSP_BALISE + ' content="${'
# 1.0.0-beta.2 : les fiches et rapports enregistrés en page web ont aussi la leur (EXPORT_CSP, 46-fiches.jsx), écrite en toutes lettres
CSP_EXPORT = CSP_BALISE + " content=\"default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'\">"
programme = ''.join(octets(SITE, x['fichier']).decode('utf8') for x in plan['fichiers'] if not x.get('apres'))  # 0.209.0-alpha.1 : l'index du code (« Comment faire ? ») est une donnée
csp_modeles = octets(racine, 'dist', 'cuverie.html').decode('utf8').count(CSP_MODELE)
if CSP_BALISE in src: raise SystemExit('politique de sécurité déjà présente dans la page du site (build.mjs changé ?) — paquet refusé')
if programme.replace("\\'", "'").count(CSP_EXPORT) != 1: raise SystemExit('politique de sécurité des pages enregistrées absente ou changée — paquet refusé')
if not csp_modeles or programme.count(CSP_BALISE) != csp_modeles + 1 or programme.count(CSP_MODELE) != csp_modeles: raise SystemExit('politique de sécurité de la page chiffrée absente ou retirée du code — paquet refusé')
version = re.search(r"const APP_VERSION = '([^']+)'", open(os.path.join(racine, 'src', '10-core.js'), encoding='utf8').read()).group(1)
# 0.61.0-alpha.1 : icônes du site (monogramme Œ, couleurs de la charte de base « Œnotrack » : ardoise, craie, or champagne ; barre du
# navigateur = en-tête de la charte : blanc en clair, ardoise #1D2026 en sombre ; manifeste : ardoise, fond craie) générées par tools/generer-icones.mjs dans branding/icones/web/ depuis branding/logo/svg/
ICONES = os.path.join(racine, 'branding', 'icones', 'web')
ICONES_WEB = ['favicon.ico', 'favicon.svg', 'safari-pinned-tab.svg', 'icone-192.png', 'icone-512.png', 'icone-maskable-512.png', 'apple-touch-icon.png']
dossier = os.path.join(racine, 'dist', 'web', 'oenotrack-web'); os.makedirs(dossier, exist_ok=True)
cfg = os.path.join(dossier, 'config.json')
# identifiants publics du site officiel (config.json de la racine, déclarés chez Google, Microsoft et Dropbox pour https://oenotrack.fr et https://oenotrack.pages.dev ;
# ce ne sont pas des secrets) repris dans le paquet ; CONFIG_VIDE=1 : paquet sans identifiants (autre hébergement, chacun les siens)
cfg_racine = os.path.join(racine, 'config.json')
if os.environ.get('CONFIG_VIDE') or not os.path.exists(cfg_racine):
    if not os.path.exists(cfg) or os.environ.get('CONFIG_VIDE'):
        json.dump({"google": {"clientId": ""}, "microsoft": {"clientId": ""}, "dropbox": {"appKey": ""}}, open(cfg, 'w', encoding='utf8'), indent=2)
else:
    shutil.copy(cfg_racine, cfg)
# 0.220.0-alpha.1 : liste « Problèmes connus », lue par l'application et changée à la racine du dépôt sans nouvelle version (voir docs/beta/SUIVI.md)
shutil.copy(os.path.join(racine, 'suivi.json'), os.path.join(dossier, 'suivi.json')); json.load(open(os.path.join(dossier, 'suivi.json'), encoding='utf8'))
# pages fixes (0.23.0-alpha.1) : informations légales et page d'accueil lisibles sans JavaScript, rendues par Œnotrack lui-même
# (tools/pages-statiques.mjs, Playwright) avec le config.json du paquet ; sans Playwright : SANS_PAGES_FIXES=1
import subprocess
PAGES_FIXES = ['mentions-legales.html', 'confidentialite.html', 'cgu.html', 'licence.html']
noscript = ''
try:
    r = subprocess.run(['node', os.path.join(racine, 'tools', 'pages-statiques.mjs'), dossier], capture_output=True, text=True, timeout=300)
    fa = os.path.join(dossier, 'accueil-noscript.html')
    if r.returncode == 0 and os.path.exists(fa): noscript = open(fa, encoding='utf8').read(); print(r.stdout.strip())
    else: print('pages fixes non générées :', (r.stderr or r.stdout)[-400:])
    if os.path.exists(fa): os.remove(fa)
except Exception as e:
    print('pages fixes non générées :', e)
# 0.219.0-alpha.1 : sans elles, le site n'a plus d'accueil lisible sans JavaScript (moteurs de recherche, Google) — paquet refusé, jamais en silence
if not noscript and os.environ.get('SANS_PAGES_FIXES') != '1': raise SystemExit("accueil sans JavaScript absent : paquet refusé (SANS_PAGES_FIXES=1 pour un paquet d'essai sans Playwright)")
# 0.209.0-alpha.1 : page des étiquettes QR (fiche lisible sans Œnotrack), rangée hors ligne par le service worker comme les pages fixes ; elle a
# sa propre politique de contenu (ni réseau, ni autre script que le sien) et ne dépend d'aucun autre fichier du site
r = subprocess.run(['node', os.path.join(racine, 'tools', 'page-qr.cjs'), os.path.join(dossier, 'qr.html')], capture_output=True, text=True, timeout=120)
if r.returncode: raise SystemExit('page des étiquettes QR non construite — paquet refusé : ' + (r.stderr or r.stdout)[-400:])
print(r.stdout.strip()); PAGES_FIXES.append('qr.html')
# 0.38.0-alpha.1 : chaîne d'approvisionnement — bibliothèques et polices copiées à côté de la page (vendor/, même origine), vérifiées
# (empreintes de src/16r-bibliotheques.js) ; plus aucun CDN contacté par le site ; politique de sécurité du contenu (CSP) stricte
NM = os.environ.get('OENOTRACK_NODE_MODULES') or os.environ.get('OENOTRACK_OUTILS') or '/opt/npm-tools/node_modules'
bibt = open(os.path.join(racine, 'src', '16r-bibliotheques.js'), encoding='utf8').read()
d0 = bibt.index('/*BIB-DEBUT*/'); f0 = bibt.index('/*BIB-FIN*/')
BIB = json.loads(bibt[bibt.index('{', d0):bibt.rindex('}', d0, f0) + 1])
vendor = os.path.join(dossier, 'vendor'); shutil.rmtree(vendor, ignore_errors=True); os.makedirs(vendor)
def pkg(npm): return npm.rsplit('@', 1)[0]
def copie(a, b):
    os.makedirs(os.path.dirname(b), exist_ok=True); shutil.copyfile(a, b)
for nom, b in BIB.items():
    f = os.path.join(NM, pkg(b['npm']), b['fichier']); o = open(f, 'rb').read()
    h = 'sha384-' + base64.b64encode(hashlib.sha384(o).digest()).decode()
    if h != b['sri']: raise SystemExit(f'bibliothèque {nom} : empreinte {h} différente de {b["sri"]} — paquet refusé')
    copie(f, os.path.join(vendor, b['local']))
pdfjs = os.path.join(NM, 'pdfjs-dist')
for sd in ['wasm', 'standard_fonts', 'cmaps']: shutil.copytree(os.path.join(pdfjs, sd), os.path.join(vendor, 'pdfjs', sd), dirs_exist_ok=True)  # 0.58.0-alpha.2 : décodeurs wasm aussi dans BIB_TABLE
for n in ['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js']: copie(os.path.join(NM, 'tesseract.js-core', n), os.path.join(vendor, 'tesseract', 'core', n))
copie(os.path.join(NM, '@tesseract.js-data', 'fra', '4.0.0_best_int', 'fra.traineddata.gz'), os.path.join(vendor, 'tesseract', 'lang', 'fra.traineddata.gz'))
# licences des bibliothèques copiées
for p0 in sorted({pkg(b['npm']) for b in BIB.values()} | {'tesseract.js-core', '@tesseract.js-data/fra'}):
    for ln in ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'LICENCE', 'license']:
        if os.path.exists(os.path.join(NM, p0, ln)): copie(os.path.join(NM, p0, ln), os.path.join(vendor, 'LICENCES', p0.replace('/', '-') + '.txt')); break
# 0.210.0-alpha.1 (audit L7-20) : feuille de style produite par Tailwind ; données de langue de Tesseract (paquet sans fichier de licence : Apache 2.0)
if os.path.exists(os.path.join(NM, 'tailwindcss', 'LICENSE')): copie(os.path.join(NM, 'tailwindcss', 'LICENSE'), os.path.join(vendor, 'LICENCES', 'tailwindcss.txt'))
apache = next((os.path.join(NM, 'tesseract.js', n) for n in ['LICENSE.md', 'LICENSE'] if os.path.exists(os.path.join(NM, 'tesseract.js', n))), None)
if apache: open(os.path.join(vendor, 'LICENCES', 'tesseract-donnees-fra.txt'), 'w', encoding='utf8').write('Tesseract OCR language data (tessdata, French) - https://github.com/tesseract-ocr/tessdata\nCopyright Google Inc. and contributors. Licensed under the Apache License, Version 2.0:\n\n' + open(apache, encoding='utf8').read())
# polices (Fontsource, mêmes familles et graisses que Google Fonts) : sous-ensembles latin et latin étendu, WOFF2
m = re.search(r'<link rel="stylesheet" href="(https://fonts\.googleapis\.com/css2\?[^"]+)">', src)
css = ['/* Œnotrack — polices hébergées avec la page (Fontsource, licence SIL OFL 1.1) */']
for fam in re.findall(r'family=([^&]+)', m.group(1).replace('&amp;', '&')):
    nomf, _, poids = fam.partition(':wght@'); nomf = nomf.replace('+', ' '); dp = nomf.lower().replace(' ', '-')
    for w in poids.split(';'):
        txt = open(os.path.join(NM, '@fontsource', dp, f'{w}.css'), encoding='utf8').read()
        for bloc in re.findall(r'/\* ([\w-]+) \*/\s*(@font-face \{[^}]+\})', txt):
            if not re.search(r'-(latin|latin-ext)-\d+-normal$', bloc[0]): continue
            fw = re.search(r'url\(\./files/([^)]+\.woff2)\)', bloc[1]).group(1)
            copie(os.path.join(NM, '@fontsource', dp, 'files', fw), os.path.join(vendor, 'polices', fw))
            css.append(re.sub(r"src: [^;]+;", f"src: url({fw}) format('woff2');", bloc[1]))
    lic = os.path.join(NM, '@fontsource', dp, 'LICENSE')
    if os.path.exists(lic): copie(lic, os.path.join(vendor, 'LICENCES', f'police-{dp}.txt'))
open(os.path.join(vendor, 'polices', 'polices.css'), 'w', encoding='utf8').write('\n'.join(css) + '\n')
src = src.replace(m.group(0), '<link rel="stylesheet" href="vendor/polices/polices.css">')
for nom in ['react', 'reactDom']:
    if f'vendor/{BIB[nom]["local"]}' not in src: raise SystemExit(f'adresse de {nom} introuvable dans la page')
app = os.path.join(dossier, 'app'); shutil.rmtree(app, ignore_errors=True); shutil.copytree(os.path.join(SITE, 'app'), app)
# 1.0.0-beta.5 : pages publiques (présentation et guides, six langues), robots.txt, sitemap.xml — lues par les moteurs de recherche
PUBLIQUES = ['fr', 'en', 'es', 'it', 'de', 'pt']; PUBLIQUES_RACINE = ['pages.css', 'robots.txt', 'sitemap.xml', 'partage.png']
r = subprocess.run(['node', os.path.join(racine, 'tools', 'pages-publiques.cjs'), dossier], capture_output=True, text=True, timeout=120)
if r.returncode: raise SystemExit('pages publiques non construites — paquet refusé : ' + (r.stderr or r.stdout)[-600:])
print(r.stdout.strip())
# 0.220.0-alpha.1 : images des guides « Comment faire ? » (guides/, écrites par tools/images-guides.mjs) — celles que l'application cite, ni plus ni moins
r = subprocess.run(['node', os.path.join(racine, 'tools', 'images-guides.mjs'), '--verifier'], capture_output=True, text=True, timeout=60)
if r.returncode: raise SystemExit('images des guides à refaire (node tools/images-guides.mjs) — paquet refusé : ' + (r.stderr or r.stdout)[-600:])
guides = os.path.join(dossier, 'guides'); shutil.rmtree(guides, ignore_errors=True); shutil.copytree(os.path.join(racine, 'guides'), guides); print('guides :', r.stdout.strip())
if re.search(r'https://(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|cdn\.tailwindcss\.com|fonts\.googleapis\.com)[^"\']*["\'][^>]*>', src): print('attention : adresse de CDN restante dans l\'en-tête de la page')
# CSP : scripts de la page (empreintes SHA-256 des scripts en ligne) et du site seulement ; connexions limitées aux services utilisés
cfgj = {}
try: cfgj = json.load(open(cfg, encoding='utf8'))
except Exception: cfgj = {}
CONNECT = ["'self'", 'https://api.anthropic.com', 'https://api.openai.com', 'https://generativelanguage.googleapis.com', 'https://api.mistral.ai', 'https://openrouter.ai',
           'https://www.googleapis.com', 'https://oauth2.googleapis.com', 'https://accounts.google.com', 'https://graph.microsoft.com', 'https://login.microsoftonline.com', 'https://login.live.com',
           'https://api.onedrive.com', 'https://*.sharepoint.com', 'https://*.1drv.com', 'https://*.livefilestore.com', 'https://*.microsoftpersonalcontent.com',
           'https://api.dropboxapi.com', 'https://content.dropboxapi.com', 'https://*.dropboxusercontent.com',
           # 0.58.0-alpha.2 (audit A17) : modèle d'IA installé sur l'ordinateur — seulement Ollama (11434) et LM Studio (1234), plus « localhost:* »
           'http://localhost:11434', 'http://localhost:1234', 'http://127.0.0.1:11434', 'http://127.0.0.1:1234', 'https://cadastre.s3.rbx.io.cloud.ovh.net', 'https://data.geopf.fr',
           'https://opendata.agencebio.org', 'https://oenotrack.fr']  # 0.221.0-beta.1 : nouvelle adresse (répond-elle ? config.json seulement) ; 0.215.0-alpha.1 : certification bio d'un opérateur (Agence Bio)
plus = [x for x in ((cfgj.get('securite') or {}).get('connexions') or []) if isinstance(x, str) and re.match(r'^https://[\w*.-]+(:\d+)?$', x)]
def csp_de(page_txt):
    hs = sorted({"'sha256-" + base64.b64encode(hashlib.sha256(x.encode('utf8')).digest()).decode() + "'" for x in re.findall(r'<script>([\s\S]*?)</script>', page_txt)})
    return '; '.join([
        "default-src 'self'", "script-src 'self' " + ' '.join(hs) + " 'wasm-unsafe-eval' https://accounts.google.com/gsi/client", "worker-src 'self' blob:",
        "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style", "font-src 'self' data:", "img-src 'self' data: blob:", "media-src 'self' blob:",
        'connect-src ' + ' '.join(CONNECT + plus), "frame-src 'self' blob: https://accounts.google.com", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "manifest-src 'self'"])
# application installable (0.17.0-alpha.1) : manifeste, icônes, service worker (ouverture sans réseau)
# 0.203.0-alpha.1 (audit L8-01) : repères lus par le service worker — l'empreinte de ce qu'ils encadrent dit que la page est bien Œnotrack de cette version
PAGE_DEBUT, PAGE_FIN = '<!--oenotrack:debut-->', '<!--oenotrack:fin-->'
if PAGE_DEBUT in src or PAGE_FIN in src or PAGE_DEBUT in noscript or PAGE_FIN in noscript: raise SystemExit('repère du service worker déjà présent dans la page — paquet refusé')
empreinte_page = base64.b64encode(hashlib.sha256(src.encode('utf8')).digest()).decode()
# 1.0.0-beta.5 : ce que les moteurs de recherche et les messageries montrent d'oenotrack.fr — repris de la présentation en français (fr/index.html)
pf = open(os.path.join(dossier, 'fr', 'index.html'), encoding='utf8').read()
def reprendre(motif):
    m = re.search(motif, pf)
    if not m: raise SystemExit('présentation publique sans ' + motif + ' — paquet refusé')
    return m.group(0)
TETE_RECHERCHE = '\n'.join([reprendre(r'<title>[^<]+</title>'), reprendre(r'<meta name="description" content="[^"]+">'), '<link rel="canonical" href="https://oenotrack.fr/">'] + re.findall(r'<meta (?:property="og:|name="twitter:)[^>]+>', pf) + [reprendre(r'<script type="application/ld\+json">[\s\S]*?</script>')]).replace('content="https://oenotrack.fr/fr/"', 'content="https://oenotrack.fr/"') + '\n'
page = ('<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,minimum-scale=1,viewport-fit=cover">\n'
        f'{TETE_RECHERCHE}<meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)">\n<meta name="theme-color" content="#1D2026" media="(prefers-color-scheme: dark)">\n'
        '<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="favicon.ico" sizes="16x16 32x32 48x48">\n<link rel="icon" type="image/svg+xml" href="favicon.svg">\n'
        '<link rel="icon" type="image/png" sizes="192x192" href="icone-192.png">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<link rel="mask-icon" href="safari-pinned-tab.svg" color="#1E242B">\n'
        '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Œnotrack">\n'
        '<meta name="oenotrack-bibliotheques" content="vendor/">\n<!--__CSP__-->\n</head>\n<body>\n' + (f'<noscript>{noscript}</noscript>\n' if noscript else '') + PAGE_DEBUT + src + PAGE_FIN + '\n</body>\n</html>\n')
page = page.replace('<!--__CSP__-->', f'<meta http-equiv="Content-Security-Policy" content="{csp_de(page)}">')
if page.count(CSP_BALISE) != 1: raise SystemExit('politique de sécurité : une pour la page attendue — paquet refusé')
open(os.path.join(dossier, 'index.html'), 'w', encoding='utf8', newline='').write(page)
# 0.221.0-beta.1 : même page à l'adresse /passage, servie avec d'autres en-têtes (voir ENTETES) ; jamais rangée hors ligne par le service worker
open(os.path.join(dossier, 'passage.html'), 'w', encoding='utf8', newline='').write(page)
# 0.203.0-alpha.1 (audit L8-02) : limite de l'hébergeur par fichier (mêmes seuils que build.mjs, taille-page.json)
taille = json.load(open(os.path.join(racine, 'tools', 'taille-page.json'), encoding='utf8')); Mio = 1048576
pesees = [('index.html', len(page.encode('utf8')))] + [(x['fichier'], x['octets']) for x in plan['fichiers']]
for nom, pesee in pesees:
    if pesee > taille['arretMio'] * Mio: raise SystemExit(f"{nom} : {pesee / Mio:.1f} Mio — l'hébergeur refuse un fichier de plus de {taille['limiteMio']} Mio (arrêt à {taille['arretMio']} Mio) : il faut l'alléger avant de publier")
nom, pesee = max(pesees, key=lambda x: x[1])
print(f"site : index.html {pesees[0][1] / 1024:.0f} Ko et {len(plan['fichiers'])} fichiers dans app/ ; le plus gros, {nom}, {pesee / Mio:.2f} Mio, marge {taille['limiteMio'] - pesee / Mio:.2f} Mio avant la limite de l'hébergeur ({taille['limiteMio']} Mio)")
# 0.58.0-alpha.2 (audit A17) : en-têtes HTTP du site (Cloudflare Pages lit _headers) — jamais affiché dans un cadre d'un autre site, type des
# fichiers respecté, adresse de la page jamais transmise aux autres sites ; recopié à la racine du dépôt à la livraison
# 0.92.0-alpha.1 (audit de sécurité) : caméra et micro pour ce site seulement (lecteur QR, dictée), ni position, ni paiement, ni USB ; fenêtre
# isolée des sites qui l'ouvrent, sauf les fenêtres de connexion qu'elle ouvre elle-même (Google) ; https imposé pendant un an.
# 0.201.0-alpha.1 : port série pour ce site seulement (balance reliée au quai de pesée, Web Serial) ; la CSP n'a rien à changer.
# La politique de sécurité du contenu complète reste dans la page (balise meta) : en en-tête, un index.html recopié sans son _headers
# bloquerait toute l'application (empreintes des scripts différentes).
ENTETES = ("/*\n  Content-Security-Policy: frame-ancestors 'none'\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: same-origin\n"
           "  Permissions-Policy: camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), serial=(self)\n"
           "  Cross-Origin-Opener-Policy: same-origin-allow-popups\n  Strict-Transport-Security: max-age=31536000\n"
           # 0.208.0-alpha.1 : le nom d'un fichier d'app/ change avec son contenu — gardé par le navigateur sans redemander ; le service worker et
           # l'écran de chargement contrôlent son empreinte et le redemandent s'il est mauvais
           "/app/*\n  Cache-Control: public, max-age=31536000, immutable\n"
           # 0.220.0-alpha.1 : images des guides, même règle (l'empreinte est dans le nom)
           "/guides/*\n  Cache-Control: public, max-age=31536000, immutable\n"
           # 0.222.0-beta.1 : pages légales et page des QR — « no-transform » : l'hébergeur n'y ajoute rien (il brouillait l'adresse de contact et y
           # posait sa mesure d'audience, vus le 31/12/2026) ; la page principale, elle, refuse déjà tout programme ajouté (sa politique de sécurité)
           + "".join(f"/{x[:-5]}*\n  Cache-Control: public, max-age=0, must-revalidate, no-transform\n" for x in PAGES_FIXES) +
           # 1.0.0-beta.5 : pages publiques, même règle
           "".join(f"/{x}/*\n  Cache-Control: public, max-age=0, must-revalidate, no-transform\n" for x in PUBLIQUES) +
           # 0.221.0-beta.1 : page qui reçoit les données de l'ancienne adresse (30g-demenagement.js) — avec l'en-tête du reste du site, le navigateur
           # coupe le lien entre deux adresses différentes et les deux pages ne se voient pas (essayé). « ! » retire ce que « /* » a posé : la règle
           # doit rester après elle. « /passage » et « /passage.html » (l'hébergeur renvoie l'une vers l'autre, et la règle vaut aussi pour ce renvoi)
           "/passage*\n  ! Cross-Origin-Opener-Policy\n"
           # réglages publics du site, lus aussi par l'ancienne adresse pour savoir si la nouvelle répond (18c-adresses.js)
           "/config.json\n  Access-Control-Allow-Origin: *\n"
           # site de test (docs/deux-sites) : une règle qui porte l'adresse entière ne vaut que pour elle
           "https://test.oenotrack.fr/*\n  X-Robots-Tag: noindex, nofollow\n"
           "https://oenotrack.pages.dev/*\n  X-Robots-Tag: noindex, nofollow\n")
open(os.path.join(dossier, '_headers'), 'w', encoding='utf8').write(ENTETES)
# 0.219.0-alpha.1 (audit L3a-16) : _redirects et absent/404.html — le site officiel publie la racine du dépôt, tout ce qui n'est pas du site y répond 404
r = subprocess.run(['node', os.path.join(racine, 'tools', 'chemins-fermes.cjs'), '--ecrire', dossier], capture_output=True, text=True, timeout=60)
if r.returncode: raise SystemExit('chemins fermés non écrits — paquet refusé : ' + (r.stderr or r.stdout)[-400:])
print(r.stdout.strip())
# 0.214.0-alpha.1 : nom et description dans les six langues — membres « *_localized » de la norme (W3C, Web Application Manifest, § 1.15 ; lus par
# Chrome et Edge depuis la version 148) ; un navigateur qui ne les connaît pas garde « name » et « description », en français
MANIFESTE_LANGUES = {
    "en": ("Œnotrack — tank room and winery traceability", "Tank room and winery traceability: tanks, lots, operations, registers, gauging."),
    "es": ("Œnotrack — trazabilidad de depósitos y bodega", "Trazabilidad de depósitos y bodega: depósitos, lotes, operaciones, registros, aforo."),
    "it": ("Œnotrack — tracciabilità di vasche e cantina", "Tracciabilità di vasche e cantina: vasche, lotti, operazioni, registri, stazzatura."),
    "de": ("Œnotrack — Rückverfolgbarkeit für Tankraum und Keller", "Rückverfolgbarkeit für Tankraum und Keller: Tanks, Partien, Arbeitsgänge, Register, Peilung."),
    "pt": ("Œnotrack — rastreabilidade de cubas e adega", "Rastreabilidade de cubas e adega: cubas, lotes, operações, registos, arqueação.")}
manifeste = {"name": "Œnotrack — traçabilité de cuverie et de chai", "short_name": "Œnotrack", "description": "Traçabilité de cuverie et de chai : cuves, lots, opérations, registres, jaugeage.",
             "name_localized": {k: v[0] for k, v in MANIFESTE_LANGUES.items()}, "description_localized": {k: v[1] for k, v in MANIFESTE_LANGUES.items()},
             "lang": "fr", "dir": "ltr", "start_url": "./", "scope": "./", "id": "./", "display": "standalone", "display_override": ["standalone", "minimal-ui"], "orientation": "any",
             "background_color": "#F9F8F6", "theme_color": "#1E242B", "categories": ["business", "productivity"],
             "icons": [{"src": "icone-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"}, {"src": "icone-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
                       {"src": "icone-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}
json.dump(manifeste, open(os.path.join(dossier, 'manifest.webmanifest'), 'w', encoding='utf8'), ensure_ascii=False, indent=2)
for n in ICONES_WEB: shutil.copy(os.path.join(ICONES, n), os.path.join(dossier, n))
empreinte = hashlib.sha1(page.encode('utf8') + b''.join(open(os.path.join(dossier, n), 'rb').read() for n in ICONES_WEB)).hexdigest()[:8]
# polices de la charte par défaut « oenotrack » (head.html : Inter, Playfair Display) et Barlow (courbes, étiquettes QR, toutes chartes)
POLICES_PRECACHE = r'(inter|playfair-display|barlow)-latin'
# 0.203.0-alpha.1 : modèle dans tools/sw-modele.js ; chaque fichier de vendor/ mis en cache porte son empreinte ; page contrôlée par la sienne
def sri(rel): return 'sha256-' + base64.b64encode(hashlib.sha256(open(os.path.join(dossier, rel), 'rb').read()).digest()).decode()
COEUR = ['./manifest.webmanifest', './favicon.ico', './favicon.svg', './safari-pinned-tab.svg', './icone-192.png', './icone-512.png', './icone-maskable-512.png', './apple-touch-icon.png']
LIBS_COEUR = [BIB[n]['local'] for n in ['react', 'reactDom']]
LIBS = sorted([BIB[n]['local'] for n in ['pdflib', 'xlsx', 'pdfjs', 'pdfjsWorker']] + ['polices/polices.css'] + ['polices/' + f for f in os.listdir(os.path.join(vendor, 'polices')) if f.endswith('.woff2') and re.match(POLICES_PRECACHE, f)] + ['pdfjs/wasm/' + f for f in os.listdir(os.path.join(vendor, 'pdfjs', 'wasm')) if f.endswith('.wasm')])
sw = open(os.path.join(racine, 'tools', 'sw-modele.js'), encoding='utf8').read()
for k, v in {'VERSION': version + '-' + empreinte, 'EMPREINTE': empreinte_page, 'COEUR': json.dumps(COEUR), 'PAGES': json.dumps(['./' + x for x in PAGES_FIXES if os.path.exists(os.path.join(dossier, x))]), 'IMAGES': ' '.join(sorted(f[:-5] for f in os.listdir(guides) if f.endswith('.webp'))),
             'LIBS_COEUR': json.dumps([['./vendor/' + x, sri('vendor/' + x)] for x in LIBS_COEUR] + [['./' + x['fichier'], x['sri']] for x in plan['fichiers'] if not x.get('apres')]), 'LIBS': json.dumps([['./vendor/' + x, sri('vendor/' + x)] for x in LIBS] + [['./' + x['fichier'], x['sri']] for x in plan['fichiers'] if x.get('apres')])}.items():
    if sw.count(f'__{k}__') != 1: raise SystemExit(f'modèle du service worker : repère __{k}__ attendu une fois')
    sw = sw.replace(f'__{k}__', v)
open(os.path.join(dossier, 'sw.js'), 'w', encoding='utf8').write(sw)
# README.md (format GitHub, depuis 0.24.0-alpha.1, à la place de LISEZ-MOI.txt) : celui du dépôt, badge de version mis à jour ;
# CHANGELOG.md fabriqué à partir du journal des nouveautés de l'application (tools/changelog.mjs)
rm = os.path.join(racine, 'README.md'); texte = open(rm, encoding='utf8').read()
texte2 = re.sub(r'img\.shields\.io/badge/version-.*?-8C6E2F', 'img.shields.io/badge/version-' + version.replace('-', '--') + '-8C6E2F', texte)
if texte2 != texte: open(rm, 'w', encoding='utf8').write(texte2)
shutil.copy(rm, os.path.join(dossier, 'README.md'))
subprocess.run(['node', os.path.join(racine, 'tools', 'changelog.mjs')], check=True, capture_output=True)
shutil.copy(os.path.join(racine, 'CHANGELOG.md'), os.path.join(dossier, 'CHANGELOG.md'))
if os.path.exists(os.path.join(dossier, 'LISEZ-MOI.txt')): os.remove(os.path.join(dossier, 'LISEZ-MOI.txt'))
# licence et code source de cette version (depuis 0.21.0-alpha.1) : sans les notes de travail ni le test qui lit des documents privés de l'exploitation
shutil.copy(os.path.join(racine, 'LICENCE.txt'), os.path.join(dossier, 'LICENCE.txt'))
EXCLUS_RACINE = {'dist', 'NOTES.md', 'published-fragment.html', '.git', 'node_modules', 'vendor', 'app', 'guides', '.claude', *PUBLIQUES, *PUBLIQUES_RACINE}  # guides/ (0.220) : images refaites par tools/images-guides.mjs ; .claude : outils locaux (copies de travail), jamais dans le code source livré ; app/ (0.208) : construit par build.mjs, comme vendor/
EXCLUS = {os.path.join('test', 't37.mjs')}
nom_src = 'oenotrack-' + version.replace(' ', '-')
cs = os.path.join(dossier, 'code-source.zip')
with zipfile.ZipFile(cs, 'w', zipfile.ZIP_DEFLATED) as z:
    for base, dirs, fichiers in os.walk(racine):
        rel = os.path.relpath(base, racine)
        if rel == '.': dirs[:] = [d for d in dirs if d not in EXCLUS_RACINE]
        dirs[:] = sorted(d for d in dirs if d not in ('__pycache__', 'node_modules', '.git'))
        if rel == 'test': dirs[:] = [d for d in dirs if d != 'anciennes']  # 0.94.0-alpha.1 : moteurs gelés reconstruits depuis test/moteurs-geles/ (archive 4 fois plus petite)
        for f in sorted(fichiers):
            r = os.path.normpath(os.path.join(rel, f))
            if (rel == '.' and f in EXCLUS_RACINE) or r in EXCLUS: continue
            z.write(os.path.join(base, f), f'{nom_src}/{r}')
zp = os.path.join(racine, 'dist', 'web', 'oenotrack-web.zip')
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
    for n in ['index.html', 'passage.html', '_headers', '_redirects', 'absent/404.html', 'config.json', 'suivi.json', 'README.md', 'CHANGELOG.md', 'LICENCE.txt', 'code-source.zip', 'manifest.webmanifest', 'sw.js'] + PUBLIQUES_RACINE + ICONES_WEB + [x for x in PAGES_FIXES if os.path.exists(os.path.join(dossier, x))]: z.write(os.path.join(dossier, n), f'oenotrack-web/{n}')
    for base, _d, fichiers in [y for x in [app, vendor, guides] + [os.path.join(dossier, x) for x in PUBLIQUES] for y in os.walk(x)]:
        for f in sorted(fichiers): q = os.path.join(base, f); z.write(q, 'oenotrack-web/' + os.path.relpath(q, dossier).replace(os.sep, '/'))
print('paquet', version, os.path.getsize(zp) // 1024, 'Ko')
