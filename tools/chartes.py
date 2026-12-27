# Génère les chartes graphiques (« thèmes ») : bloc CSS (variables par thème) dans src/head.html + données JS (src/10d-chartes-donnees.js, lues
# par le moteur des thèmes src/10e-themes.js).
# 0.207.0-alpha.1 (choix de l'exploitation du 26/12/2026) : neuf thèmes, un par type d'utilisateur. Œnotrack et Terroirs gardés ; Domaine
# (id « millesime »), Nature (« bio »), Cave (« nocturne ») et Inox renommés et retouchés — identifiants inchangés, lus par toutes les
# versions ; Négoce, Quai et Lisible ajoutés ; Bordeaux, Cyber-Chai Néon et Nuit du Domaine retirés (CHARTES_RETIREES de 10e : thème le plus
# proche). « repli » = identifiant écrit pour les versions antérieures, qui ne connaissent pas un thème ajouté ; « taille » = texte plus gros.
import json, re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SH_L = '0 1px 2px rgba(0,0,0,.06),0 8px 22px rgba(0,0,0,.08)'
SH_D = '0 1px 2px rgba(0,0,0,.5),0 8px 24px rgba(0,0,0,.45)'
DARK_Q = dict(qconv='#93A6B4', qbio='#6CC48A', qdem='#B795E8')
LIGHT_Q = dict(qconv='#5F7A8A', qbio='#3E8E4E', qdem='#8454B3')
F_MONO = "'IBM Plex Mono',ui-monospace,Menlo,Consolas,monospace"
T = []
T.append(dict(id='oenotrack', nom='Blanc de craie', sous='tout le monde — thème par défaut', nature='light', bands=dict(light='light', dark='dark'),
  desc='Blanc craie, gris ardoise et or champagne. Sobre et très lisible.',
  polices='Inter · Playfair Display', fonts=dict(display="'Inter',system-ui,sans-serif", body="'Inter',system-ui,sans-serif", serif="'Playfair Display',Georgia,serif", mono="'Inter',system-ui,sans-serif"),
  radius=('8px', '10px', '12px'), cepages=dict(chard='#EED484', pn='#9E2A2B', pm='#6D4C6B', autre='#A9B4B0'),
  light=dict(bg='#F9F8F6', surface='#FFFFFF', surface2='#F4F2EE', ink='#1E242B', ink2='#5B636D', line='#E5E2DC', accent='#8C6E2F', accentSoft='#F5EEDF', accentInk='#FFFFFF', gold='#B49249', goldSoft='#F7F0E0',
    ok='#2C7656', okSoft='#E1F2EA', warn='#995C09', warnSoft='#FBEED6', bad='#B53931', badSoft='#FBE2DF', **LIGHT_Q,
    band1='#FFFFFF', band2='#FFFFFF', bandInk='#1E242B', bandInk2='#5B636D', bandGold='#B49249', bandBorder='#E5E2DC', btnPrimHover='#7A5F27',
    shadow='0 1px 2px rgba(30,36,43,.05),0 6px 16px rgba(30,36,43,.06)'),
  dark=dict(bg='#15171B', surface='#1D2026', surface2='#252932', ink='#EEF0F2', ink2='#A3AAB3', line='#323741', accent='#D2B26A', accentSoft='#3A3220', accentInk='#1A1408', gold='#E3C88A', goldSoft='#3A321E',
    ok='#5DC08F', okSoft='#16301F', warn='#E8B04A', warnSoft='#3A2C10', bad='#F07A6E', badSoft='#3D1A17', **DARK_Q,
    band1='#1D2026', band2='#15171B', bandInk='#EEF0F2', bandInk2='#A3AAB3', bandGold='#D2B26A', bandBorder='#2C3038', btnPrimHover='#E3C88A',
    shadow=SH_D),
  extra=""".sheet-title,.sheet-h h2{font-family:var(--font-display);font-weight:650}
.tab[aria-selected="true"]{color:var(--ink);border-bottom-color:var(--gold)}
.num{letter-spacing:0}"""))
T.append(dict(id='millesime', nom='Vieux clos', sous='petit vigneron, domaine familial', nature='light', bands=dict(light='dark', dark='dark'),
  desc='Parchemin, vert vigne et lie-de-vin. Chaleureux, titres à l’ancienne.',
  polices='Lora · Source Sans 3', fonts=dict(display="'Lora',Georgia,serif", body="'Source Sans 3','Segoe UI',system-ui,sans-serif", serif="'Lora',Georgia,serif", mono=F_MONO),
  radius=('6px', '8px', '10px'), cepages=dict(chard='#E3C873', pn='#7C2D36', pm='#B26A62', autre='#9AA39B'),
  light=dict(bg='#F4EFEA', surface='#FCFBF9', surface2='#F0E9E1', ink='#2A2420', ink2='#6B5E54', line='#D9CBBD', accent='#2D4A3E', accentSoft='#E2EBE5', accentInk='#FFFFFF', gold='#7C2D36', goldSoft='#F4E4E6',
    ok='#2F6B4F', okSoft='#DDEDE4', warn='#925A0B', warnSoft='#F6E7C8', bad='#A33A2F', badSoft='#F6DAD5', **LIGHT_Q,
    band1='#2F4F42', band2='#1F362D', bandInk='#F7F1EA', bandInk2='#C9D5CD', bandGold='#E6CFA6', bandBorder='#7C2D36', btnPrimHover='#EFDDBE',
    shadow='0 1px 2px rgba(42,36,32,.07),0 8px 22px rgba(42,36,32,.09)'),
  dark=dict(bg='#151412', surface='#1F1D1A', surface2='#282521', ink='#EFE9E2', ink2='#B4A89D', line='#3A352F', accent='#8CC0A6', accentSoft='#1C2E26', accentInk='#10201A', gold='#D98B97', goldSoft='#3A2227',
    ok='#6CC79A', okSoft='#163023', warn='#E0AE4A', warnSoft='#36290E', bad='#F0786F', badSoft='#3A1815', **DARK_Q,
    band1='#21342B', band2='#131D18', bandInk='#F2ECE4', bandInk2='#B8C7BE', bandGold='#E2C79A', bandBorder='#9E4652', btnPrimHover='#EBD5AE',
    shadow=SH_D),
  extra=".sec-t{font-weight:600}"))
T.append(dict(id='terroirs', nom='Robe pourpre', sous='maison, présentation aux clients', nature='light', bands=dict(light='dark', dark='dark'),
  desc='Bandeau bordeaux, fond gris chaud, étiquettes blanches.',
  polices='Lato', fonts=dict(display="'Lato',Calibri,'Segoe UI',system-ui,sans-serif", body="'Lato',Calibri,'Segoe UI',system-ui,sans-serif", serif="'Lato',Calibri,'Segoe UI',system-ui,sans-serif", mono=F_MONO),
  radius=('2px', '2px', '3px'), cepages=dict(chard='#E6D58A', pn='#8A0B1C', pm='#C27D7A', autre='#9A9A9A'),
  light=dict(bg='#ECEAE6', surface='#FFFFFF', surface2='#F4F2EF', ink='#1F1D1D', ink2='#5E5A59', line='#D8D3CD', accent='#8A0B1C', accentSoft='#F6E3E5', accentInk='#FFFFFF', gold='#C8161D', goldSoft='#FBE4E5',
    ok='#297548', okSoft='#DAEEE0', warn='#915909', warnSoft='#F6E7C8', bad='#AF362E', badSoft='#F7DAD6', **LIGHT_Q,
    band1='#A3111F', band2='#6A0713', bandInk='#FFFFFF', bandInk2='#F3CBD0', bandGold='#FFFFFF', bandBorder='#6A0713', btnPrimHover='#F3EDEC',
    shadow='0 1px 2px rgba(0,0,0,.10),0 6px 18px rgba(0,0,0,.10)'),
  dark=dict(bg='#171415', surface='#221E1F', surface2='#2B2627', ink='#F0ECEB', ink2='#B7ADAC', line='#3B3536', accent='#EC7182', accentSoft='#3B1C22', accentInk='#1A0B0E', gold='#EC7182', goldSoft='#40222A',
    ok='#5DC78B', okSoft='#15301F', warn='#E0AE4A', warnSoft='#36290E', bad='#F0786F', badSoft='#3A1815', **DARK_Q,
    band1='#76091A', band2='#3E040E', bandInk='#FFFFFF', bandInk2='#EDC0C6', bandGold='#FFFFFF', bandBorder='#3E040E', btnPrimHover='#E9E2E1',
    shadow=SH_D),
  extra="""
.topbar{background:linear-gradient(100deg,var(--band1) 0%,var(--bandMid,#8A0B1C) 55%,var(--band2) 100%);border-bottom:0;box-shadow:inset 0 -6px 0 rgba(0,0,0,.12)}
.topbar .btn-primary{color:var(--bandBtn,#8A0B1C)}
.navbar{box-shadow:0 2px 6px rgba(0,0,0,.08)}
.tab{font-weight:400}
.tab[aria-selected="true"]{font-weight:700;border-bottom-color:var(--accent);background:var(--surface2)}
.sec-t{display:inline-block;background:var(--surface);font-weight:400;font-size:1.05rem;padding:3px 12px;border-left:4px solid var(--accent);box-shadow:0 1px 3px rgba(0,0,0,.14)}
.chip{border-radius:3px}
.sheet-h{background:linear-gradient(100deg,var(--band1),var(--bandMid,#8A0B1C) 70%,var(--band2));color:#fff;border-bottom:0}
.sheet-h .text-ink2{color:#F3CBD0}
.sheet-h .btn-ghost{color:#fff}
.sheet-h .btn-ghost:hover{background:rgba(255,255,255,.15)}
.appfoot{background:#5B5757;color:#F2F0EE}
.appfoot-n{background:var(--bandMid,#8A0B1C);color:#fff}"""))
T.append(dict(id='nocturne', nom='Crayère', sous='caviste, cave peu éclairée', nature='dark', bands=dict(light='dark', dark='dark'),
  desc='Basalte et cuivre. Pensé pour travailler en sombre sans être ébloui.',
  polices='DM Sans (chiffres tabulaires)', fonts=dict(display="'DM Sans',system-ui,sans-serif", body="'DM Sans',system-ui,sans-serif", serif="'DM Sans',system-ui,sans-serif", mono="'DM Sans',system-ui,sans-serif"),
  radius=('6px', '8px', '10px'), cepages=dict(chard='#F59E0B', pn='#E11D48', pm='#6366F1', autre='#94A3B8'),
  light=dict(bg='#F5F3F0', surface='#FFFFFF', surface2='#EEEBE6', ink='#1C2026', ink2='#5A616B', line='#DDD8D1', accent='#A3531F', accentSoft='#F6E6DA', accentInk='#FFFFFF', gold='#C77A42', goldSoft='#F7E9DD',
    ok='#2D7554', okSoft='#DDEFE5', warn='#975B0B', warnSoft='#FBEBD3', bad='#B13F35', badSoft='#FBE1DE', **LIGHT_Q,
    band1='#1C2026', band2='#121417', bandInk='#F3F4F6', bandInk2='#9CA3AF', bandGold='#D97736', bandBorder='#D97736', btnPrimHover='#E58A4E',
    shadow='0 1px 2px rgba(28,32,38,.06),0 8px 22px rgba(28,32,38,.08)'),
  dark=dict(bg='#0F1113', surface='#191C21', surface2='#22262D', ink='#F3F4F6', ink2='#A6ADB8', line='#2D333C', accent='#E08A4C', accentSoft='#3A2618', accentInk='#121417', gold='#E8955A', goldSoft='#3B2A1E',
    ok='#63B88E', okSoft='#16291F', warn='#F0B44C', warnSoft='#33280F', bad='#F2685E', badSoft='#3A1A18', **DARK_Q,
    band1='#1C2026', band2='#15181D', bandInk='#F3F4F6', bandInk2='#9CA3AF', bandGold='#D97736', bandBorder='#D97736', btnPrimHover='#E58A4E',
    shadow=SH_D, scheme='dark'),
  extra=""".topbar .btn-primary{color:var(--bandBtn,#121417)}
.num{font-variant-numeric:tabular-nums;font-size:.95em}"""))
T.append(dict(id='inox', nom='Vif-argent', sous='coopérative, grand chai, laboratoire', nature='light', bands=dict(light='dark', dark='dark'),
  desc='Bleu pétrole et vert menthe, chiffres et codes bien détachés.',
  polices='IBM Plex Sans · JetBrains Mono', fonts=dict(display="'IBM Plex Sans',system-ui,sans-serif", body="'IBM Plex Sans',system-ui,sans-serif", serif="'IBM Plex Sans',system-ui,sans-serif", mono="'JetBrains Mono',ui-monospace,Menlo,monospace"),
  radius=('4px', '6px', '8px'), cepages=dict(chard='#E8C547', pn='#B4233C', pm='#7C5CC4', autre='#94A3B8'),
  light=dict(bg='#F1F5F9', surface='#FFFFFF', surface2='#F8FAFC', ink='#0F172A', ink2='#475569', line='#E2E8F0', accent='#0F4C81', accentSoft='#E3EEF8', accentInk='#FFFFFF', gold='#10B981', goldSoft='#D1FAE5',
    ok='#047857', okSoft='#D1FAE5', warn='#B23B08', warnSoft='#FFEDD5', bad='#C81E1E', badSoft='#FEE2E2', **LIGHT_Q,
    band1='#0F4C81', band2='#0B3961', bandInk='#FFFFFF', bandInk2='#BFD3E6', bandGold='#34D399', bandBorder='#10B981', btnPrimHover='#6EE7B7',
    shadow='0 1px 2px rgba(15,23,42,.05),0 4px 12px rgba(15,23,42,.05)'),
  dark=dict(bg='#0E141B', surface='#151D27', surface2='#1B2532', ink='#E6EDF5', ink2='#93A3B5', line='#263445', accent='#5AA9E6', accentSoft='#13283A', accentInk='#06121C', gold='#34D399', goldSoft='#0F2E24',
    ok='#34D399', okSoft='#0F2E24', warn='#FB923C', warnSoft='#3A220F', bad='#F87171', badSoft='#3A1717', **DARK_Q,
    band1='#0F2A44', band2='#0A1C2E', bandInk='#FFFFFF', bandInk2='#A9C0D6', bandGold='#34D399', bandBorder='#10B981', btnPrimHover='#6EE7B7',
    shadow=SH_D),
  extra=""".topbar .btn-primary{color:var(--bandBtn,#064E3B)}
.linkish,.pname,.tankcard .disp,.ctxmenu .disp{font-family:var(--font-mono);letter-spacing:-.01em}"""))
T.append(dict(id='bio', nom='Rosée de mai', sous='bio, biodynamie', nature='light', bands=dict(light='dark', dark='dark'),
  desc='Vert forêt, vert sauge et ocre. Formes très arrondies.',
  polices='Newsreader · Alegreya Sans', fonts=dict(display="'Newsreader',Georgia,serif", body="'Alegreya Sans','Segoe UI',system-ui,sans-serif", serif="'Newsreader',Georgia,serif", mono=F_MONO),
  radius=('14px', '16px', '18px'), cepages=dict(chard='#CDB65A', pn='#8E3B3B', pm='#A0674B', autre='#7FA36B'),
  light=dict(bg='#F0F4F1', surface='#FAFBF9', surface2='#E8EFEA', ink='#1C2B24', ink2='#55665D', line='#D3DED6', accent='#2F6B3E', accentSoft='#DDEBE0', accentInk='#FFFFFF', gold='#B8932A', goldSoft='#F6EECF',
    ok='#1F7350', okSoft='#DCEFE2', warn='#8B5F09', warnSoft='#F7ECCB', bad='#A04B38', badSoft='#F7E1DA', **LIGHT_Q,
    band1='#234E33', band2='#183724', bandInk='#F4F7F2', bandInk2='#BFD1C5', bandGold='#D4AF37', bandBorder='#D4AF37', btnPrimHover='#E2C45E',
    shadow='0 1px 2px rgba(28,43,36,.06),0 8px 22px rgba(28,43,36,.08)'),
  dark=dict(bg='#111A15', surface='#18231D', surface2='#1F2D25', ink='#E8F0EA', ink2='#A3B5AA', line='#2C3D33', accent='#7CC49A', accentSoft='#1A3326', accentInk='#0B1A12', gold='#D4AF37', goldSoft='#3A3115',
    ok='#6FCB8F', okSoft='#173322', warn='#E1B34F', warnSoft='#3A2E12', bad='#E98A72', badSoft='#3D2019', **DARK_Q,
    band1='#173628', band2='#0E2219', bandInk='#F4F7F2', bandInk2='#BFD1C5', bandGold='#D4AF37', bandBorder='#D4AF37', btnPrimHover='#E2C45E',
    shadow=SH_D),
  extra="""h1,h2,h3{font-weight:600}
.chip{border-radius:999px}"""))
T.append(dict(id='negoce', nom='Encre de minuit', sous='négoce, bureau, administratif', nature='light', bands=dict(light='dark', dark='dark'), repli='inox',
  desc='Bleu nuit et laiton, fond neutre, angles nets. Fait pour les longues journées au bureau.',
  polices='Inter', fonts=dict(display="'Inter',system-ui,sans-serif", body="'Inter',system-ui,sans-serif", serif="'Inter',system-ui,sans-serif", mono="'Inter',system-ui,sans-serif"),
  radius=('4px', '4px', '6px'), cepages=dict(chard='#E3CB6E', pn='#97303C', pm='#74588C', autre='#9AA6B5'),
  light=dict(bg='#F5F6F8', surface='#FFFFFF', surface2='#EEF0F4', ink='#141B2D', ink2='#525C70', line='#DFE3EA', accent='#1F2F5C', accentSoft='#E4E8F3', accentInk='#FFFFFF', gold='#9A7630', goldSoft='#F5EEDC',
    ok='#27734F', okSoft='#DFF0E7', warn='#95590A', warnSoft='#FAECD2', bad='#B0322C', badSoft='#F9E0DE', **LIGHT_Q,
    band1='#1F2C55', band2='#141D3A', bandInk='#F5F2EA', bandInk2='#BCC4D8', bandGold='#D3B36A', bandBorder='#A8843A', btnPrimHover='#E3CA8E',
    shadow='0 1px 2px rgba(20,27,45,.05),0 4px 12px rgba(20,27,45,.06)'),
  dark=dict(bg='#0F131D', surface='#171D2A', surface2='#1F2636', ink='#E9ECF3', ink2='#9DA7BA', line='#2B3448', accent='#9DB2F2', accentSoft='#212B4A', accentInk='#0E1428', gold='#D3B36A', goldSoft='#37301C',
    ok='#69C598', okSoft='#163023', warn='#E5B04C', warnSoft='#372A10', bad='#F0807A', badSoft='#3C1A19', **DARK_Q,
    band1='#182142', band2='#0F1529', bandInk='#F5F2EA', bandInk2='#AEB8CF', bandGold='#D3B36A', bandBorder='#A8843A', btnPrimHover='#E3CA8E',
    shadow=SH_D),
  extra=""".topbar .btn-primary{color:var(--bandBtn,#141D3A)}
.num{font-variant-numeric:tabular-nums}"""))
T.append(dict(id='quai', nom='Plein soleil', sous='quai de pesée, plein soleil, gants', nature='light', bands=dict(light='dark', dark='dark'), repli='oenotrack', taille='grande',
  desc='Noir, blanc et jaune, traits épais, texte et boutons plus gros. Se lit en plein soleil et se touche avec des gants.',
  polices='Barlow', fonts=dict(display="'Barlow',system-ui,sans-serif", body="'Barlow',system-ui,sans-serif", serif="'Barlow',system-ui,sans-serif", mono="'Barlow',system-ui,sans-serif"),
  radius=('10px', '10px', '12px'), cepages=dict(chard='#F2C414', pn='#B0132B', pm='#6A3FA0', autre='#6F7A80'),
  light=dict(bg='#FFFFFF', surface='#FFFFFF', surface2='#F0F0F0', ink='#000000', ink2='#333333', line='#8A8A8A', accent='#0B3D1E', accentSoft='#DCEBE1', accentInk='#FFFFFF', gold='#7A5C00', goldSoft='#FFF0B8',
    ok='#0B5A2A', okSoft='#D3F0DD', warn='#7A4300', warnSoft='#FFE3B3', bad='#A30D14', badSoft='#FFD9D9', qconv='#2F5468', qbio='#0B5A2A', qdem='#5B2A94',
    band1='#111111', band2='#000000', bandInk='#FFFFFF', bandInk2='#D6D6D6', bandGold='#FFC400', bandBorder='#FFC400', btnPrimHover='#FFD84D',
    shadow='none'),
  dark=dict(bg='#000000', surface='#111111', surface2='#1E1E1E', ink='#FFFFFF', ink2='#D0D0D0', line='#6B6B6B', accent='#FFC400', accentSoft='#3A2E00', accentInk='#000000', gold='#FFC400', goldSoft='#3A2E00',
    ok='#5FE08F', okSoft='#0E3A1E', warn='#FFB84D', warnSoft='#3F2800', bad='#FF8A80', badSoft='#4A1212', qconv='#A9C6D6', qbio='#5FE08F', qdem='#CBA8FF',
    band1='#111111', band2='#000000', bandInk='#FFFFFF', bandInk2='#D6D6D6', bandGold='#FFC400', bandBorder='#FFC400', btnPrimHover='#FFD84D',
    shadow='none'),
  extra=""".topbar .btn-primary{color:var(--bandBtn,#000000)}
.btn{min-height:48px;border-width:2px;font-weight:600}
.btn-sm{min-height:42px}
.inp{min-height:48px;border-width:2px}
.card,.sheet,.notice{border-width:2px}
.chip{border:1.5px solid currentColor;font-weight:600}
.tab{min-height:50px}"""))
T.append(dict(id='lisible', nom='Grand jour', sous='vue fatiguée, daltonisme', nature='light', bands=dict(light='dark', dark='dark'), repli='oenotrack', taille='grande',
  desc='Lettres faciles à distinguer, texte plus gros, bleu et orange à la place du vert et du rouge.',
  polices='Atkinson Hyperlegible', fonts=dict(display="'Atkinson Hyperlegible',system-ui,sans-serif", body="'Atkinson Hyperlegible',system-ui,sans-serif", serif="'Atkinson Hyperlegible',system-ui,sans-serif", mono="'Atkinson Hyperlegible',system-ui,sans-serif"),
  radius=('8px', '8px', '10px'), cepages=dict(chard='#F0E442', pn='#8C2D04', pm='#5E3C99', autre='#7A8A99'),
  light=dict(bg='#FBFBF8', surface='#FFFFFF', surface2='#F0F2F4', ink='#111418', ink2='#3C444E', line='#98A2AD', accent='#0B4F8A', accentSoft='#DDEBF7', accentInk='#FFFFFF', gold='#9A4200', goldSoft='#FDEBDD',
    ok='#0B4F8A', okSoft='#DDEBF7', warn='#6B4E00', warnSoft='#FFF3C4', bad='#9C2F00', badSoft='#FFE4D4', qconv='#4A5A68', qbio='#0B4F8A', qdem='#5E3C99',
    band1='#0B4F8A', band2='#083B68', bandInk='#FFFFFF', bandInk2='#D5E4F2', bandGold='#FFB067', bandBorder='#FF9433', btnPrimHover='#FFC58F',
    shadow='0 1px 2px rgba(17,20,24,.08)'),
  dark=dict(bg='#101317', surface='#1A1F25', surface2='#242A32', ink='#FFFFFF', ink2='#CDD5DD', line='#64707D', accent='#8CC8FF', accentSoft='#16324B', accentInk='#06182A', gold='#FFB067', goldSoft='#432710',
    ok='#8CC8FF', okSoft='#16324B', warn='#FFDE70', warnSoft='#3F3510', bad='#FFA073', badSoft='#4A2412', qconv='#B9C6D2', qbio='#8CC8FF', qdem='#CDB5FF',
    band1='#0A2B47', band2='#071D31', bandInk='#FFFFFF', bandInk2='#CFE0F0', bandGold='#FFB067', bandBorder='#FF9433', btnPrimHover='#FFC58F',
    shadow='0 1px 2px rgba(0,0,0,.5)'),
  extra=""".topbar .btn-primary{color:var(--bandBtn,#06182A)}
.card,.sheet,.notice,.inp,.btn{border-width:2px}
.chip{border:1.5px solid currentColor}
.linkish{text-decoration:underline;text-underline-offset:3px}
.help,.text-ink2{line-height:1.55}"""))

ORDRE = ['oenotrack', 'terroirs', 'millesime', 'bio', 'nocturne', 'inox', 'negoce', 'quai', 'lisible']
T.sort(key=lambda t: ORDRE.index(t['id']))
TAILLES = dict(normale=1, grande=1.12, tres_grande=1.25)
VARMAP = dict(bg='bg', surface='surface', surface2='surface2', ink='ink', ink2='ink2', line='line', accent='accent', accentSoft='accentSoft', accentInk='accentInk', gold='gold', goldSoft='goldSoft',
  ok='ok', okSoft='okSoft', warn='warn', warnSoft='warnSoft', bad='bad', badSoft='badSoft', qconv='qconv', qbio='qbio', qdem='qdem', band1='band1', band2='band2', bandInk='bandInk', bandInk2='bandInk2',
  bandGold='bandGold', bandBorder='bandBorder', btnPrimHover='btnPrimHover', shadow='shadow')
# 0.61.0-alpha.1 — logo (monogramme Œ, branding/logo/) : trait et bulles par charte et par mode, contraste du trait ≥ 3:1.
# Charte de base « Œnotrack » (choix validé) : ardoise #1E242B et or champagne #B49249 en clair, craie #F9F8F6 et or #E3C88A en sombre
# (les couleurs de la charte, comme les icônes de l'application) ; autres chartes : leur couleur d'accent en clair (choix validé « teinté
# selon la charte »), leur texte principal en sombre, bulles dorées du kit (#D9A441 / #E3B55A).
# En-tête (-bande) : d'après le bandeau — clair (data-band light) = valeurs de la page, sombre = encre du bandeau + or clair.
# 0.65.0-alpha.1 — t doré (--oe-logo-t) du monogramme A1 et du logo complet M1 : kit #B98F45 (clair) / #C9A24E (sombre) ; charte de base
# (choix validé « garder ardoise et champagne ») : or champagne de la charte, plus soutenu que les bulles (#8C6E2F / #D2B26A).
LOGO_OR = dict(light='#D9A441', dark='#E3B55A')
LOGO_T = dict(light='#B98F45', dark='#C9A24E')
LOGO_BASE = dict(light=('#1E242B', '#8C6E2F', '#B49249'), dark=('#F9F8F6', '#D2B26A', '#E3C88A'))
def logo_vars(pal, t, mode):
    if t['id'] == 'oenotrack': trait, tt, bulles = LOGO_BASE[mode]
    else: trait, tt, bulles = (pal['accent'] if mode == 'light' else pal['ink']), LOGO_T[mode], LOGO_OR[mode]
    if t['bands'][mode] == 'light': tb, ttb, bb = trait, tt, bulles
    elif t['id'] == 'oenotrack': tb, ttb, bb = pal['bandInk'], LOGO_BASE['dark'][1], LOGO_BASE['dark'][2]
    else: tb, ttb, bb = pal['bandInk'], LOGO_T['dark'], LOGO_OR['dark']
    return [f'--oe-logo-trait:{trait}', f'--oe-logo-t:{tt}', f'--oe-logo-bulles:{bulles}', f'--oe-logo-trait-bande:{tb}', f'--oe-logo-t-bande:{ttb}', f'--oe-logo-bulles-bande:{bb}']
# 0.85.0-alpha.1 — icônes bicolores d'Œnotrack (SVG en ligne, src/40-icones.jsx) ; variantes pour le bandeau de l'en-tête et pour les
# boutons pleins (accent sur accent) ; jamais de police d'icônes.
# 0.85.0-alpha.2 (demande de l'exploitation : « les couleurs des emojis changent aussi en fonction du thème ») : couleurs de CHAQUE charte —
# accent = couleur d'accent de la charte, accent doux = son or atténué (charte de base inchangée : #8C6E2F / #B49249, #D2B26A / #E3C88A) ;
# quand l'accent se confond avec le texte (écart RVB < ICONES_ECART_MIN : Bordeaux, Biodynamie, Millésime en clair), les deux couleurs
# s'échangent (l'icône reste bicolore) ; bandeau sombre : or du bandeau (bandGold) + or de la charte en mode sombre atténué.
# 0.85.0-alpha.4 : Cyber-Chai — bandInk2 #A3ACBE (texte secondaire du bandeau, avant #8D97AB : 4,3:1 sur les pastilles de l'en-tête).
# 0.85.0-alpha.3 (choix de l'exploitation) : impressions, PDF et fichiers exportés aussi aux couleurs de la charte — --oei-papier-accent /
# --oei-papier-doux = couleurs du mode clair de la charte (papier blanc), dans les deux modes.
ICONES_ECART_MIN = 60
def rgba(h, a):
    h = h.lstrip('#'); return f'rgba({int(h[0:2], 16)},{int(h[2:4], 16)},{int(h[4:6], 16)},{a})'
def ecart(a, b):
    a, b = a.lstrip('#'), b.lstrip('#')
    return sum((int(a[i:i + 2], 16) - int(b[i:i + 2], 16)) ** 2 for i in (0, 2, 4)) ** .5
def icones_couleurs(pal):
    if ecart(pal['accent'], pal['ink']) < ICONES_ECART_MIN: return pal['gold'], pal['accent']
    return pal['accent'], pal['gold']
def icones_vars(pal, t, mode):
    acc, dx = icones_couleurs(pal)
    pa, pd = icones_couleurs(t['light'])  # papier blanc (impression, PDF, fichiers exportés) : couleurs du mode clair, même en sombre
    doux = 0.36 if mode == 'light' else 0.30
    if t['bands'][mode] == 'light': ab, db = acc, rgba(dx, doux)
    else: ab, db = pal['bandGold'], rgba(t['dark']['gold'], 0.30)
    return [f"--oei-accent:{acc}", f"--oei-doux:{rgba(dx, doux)}",
            f"--oei-accent-bande:{ab}", f"--oei-doux-bande:{db}",
            f"--oei-plein:{pal['accentInk']}", f"--oei-plein-doux:{rgba(pal['accentInk'], 0.28)}",
            f"--oei-papier-accent:{pa}", f"--oei-papier-doux:{rgba(pd, 0.36)}"]
PAPIER = ('bg', 'surface', 'surface2', 'ink', 'ink2', 'line', 'accent', 'accentSoft', 'accentInk', 'gold', 'goldSoft', 'ok', 'okSoft', 'warn', 'warnSoft', 'bad', 'badSoft', 'qconv', 'qbio', 'qdem')
def block(sel, pal, t):
    v = [f'--{VARMAP[k]}:{pal[k]}' for k in VARMAP]
    v += logo_vars(pal, t, pal.get('scheme', 'light'))
    v += icones_vars(pal, t, pal.get('scheme', 'light'))
    f = t['fonts']; v += [f"--font-display:{f['display']}", f"--font-body:{f['body']}", f"--font-serif:{f['serif']}", f"--font-mono:{f['mono']}"]
    r = t['radius']; v += [f'--r-btn:{r[0]}', f'--r-card:{r[1]}', f'--r-sheet:{r[2]}']
    if t.get('taille'): v.append(f"--txt:{TAILLES[t['taille']]}")
    v.append(f"color-scheme:{pal.get('scheme', 'light')}")
    return sel + '{\n  ' + '; '.join(v) + ';\n}\n'
css = ['/* === CHARTES (généré par tools/chartes.py) === */\n']
for t in T:
    sel = f':root[data-charte="{t["id"]}"]' + (',:root:not([data-charte])' if t['id'] == 'oenotrack' else '')
    css.append(f'/* {t["nom"]} — {t["sous"]} */\n')
    css.append(block(sel, t['light'], t))
    d = dict(t['dark']); d['scheme'] = 'dark'; l = dict(t['light']); l['scheme'] = 'light'
    css[-1] = block(sel, l, t)
    css.append(block(f':root[data-charte="{t["id"]}"][data-mode="dark"]', d, t))
    # 0.97.0-alpha.1 — papier : un rapport ou une fiche est une feuille blanche, même en mode sombre ; les couleurs de la charte y
    # reprennent leurs valeurs du mode clair (sinon : encadré sombre et texte noir, texte secondaire clair sur blanc)
    css.append(f':root[data-charte="{t["id"]}"][data-mode="dark"] :is(.report,.fiche)' + '{' + '; '.join(f'--{VARMAP[k]}:{l[k]}' for k in VARMAP if k in PAPIER) + '; color-scheme:light}\n')
    if t.get('extra'):
        for line in t['extra'].strip().split('\n'):
            line = line.strip()
            if not line: continue
            sel_, rest = line.split('{', 1)
            css.append(','.join(f':root[data-charte="{t["id"]}"] {s.strip()}' for s in sel_.split(',')) + '{' + rest + '\n')
    for line in (t.get('extra_dark') or '').strip().split('\n'):
        line = line.strip()
        if not line: continue
        sel_, rest = line.split('{', 1)
        css.append(','.join(f':root[data-charte="{t["id"]}"][data-mode="dark"] {s.strip()}' for s in sel_.split(',')) + '{' + rest + '\n')
css.append('/* === FIN CHARTES === */\n')
CSS = ''.join(css)
p = os.path.join(ROOT, 'src', 'head.html'); s = open(p, encoding='utf8').read()
a = s.find('/* === CHARTES'); b = s.find('/* === FIN CHARTES === */\n')
if a < 0:
    a = s.index('/* Charte Œnotrack'); b = s.index('html,body{height:auto}')
    s = s[:a] + CSS + s[b:]
else:
    s = s[:a] + CSS + s[b + len('/* === FIN CHARTES === */\n'):]
open(p, 'w', encoding='utf8').write(s)
js = []
for t in T:
    j = {k: t[k] for k in ('id', 'nom', 'sous', 'desc', 'nature', 'bands', 'polices', 'cepages')}
    j['repli'] = t.get('repli', t['id']); j['taille'] = t.get('taille', 'normale'); j['fonts'] = t['fonts']; j['r'] = t['radius'][1]
    j['light'] = {k: t['light'][k] for k in VARMAP}; j['dark'] = {k: t['dark'][k] for k in VARMAP}
    js.append(j)
open(os.path.join(ROOT, 'src', '10d-chartes-donnees.js'), 'w', encoding='utf8').write('/* ============ THÈMES (chartes graphiques) : données générées par tools/chartes.py — ne pas modifier à la main ============ */\nconst CHARTES = ' + json.dumps(js, ensure_ascii=False, indent=1) + ';\n')
print('thèmes :', len(T), '· CSS', len(CSS), 'octets')
