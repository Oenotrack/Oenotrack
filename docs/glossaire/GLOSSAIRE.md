# Glossaire du métier, un seul mot par notion et par langue

> **Ce glossaire n’a pas été relu par un professionnel de chaque langue.** Il a été établi à partir de textes publics et des traductions déjà présentes dans Œnotrack. Les lignes marquées « à relire » sont les plus fragiles. Avant de remettre un document à une administration dans une autre langue, faites relire ses termes.

**À quoi il sert.** Dans une langue, une notion du chai porte toujours le même mot, à l’écran comme sur les papiers. Le français est la référence : il ne change jamais ici.

**Contrôle.** `node tools/glossaire.cjs --verifier` signale les mots écartés dans les tables de traduction (code 1) ; `--liste` montre les notions contrôlées et les exceptions. Changer un mot retenu : le changer ici, dans `tools/glossaire.cjs`, puis dans les tables `src/17*-trad-*.js`.

**Ordre de choix.** 1. le mot du Comité Champagne ; 2. le mot des règlements européens ; 3. le mot déjà majoritaire dans Œnotrack ; 4. le mot français quand le métier le garde tel quel.

**Sources consultées en décembre 2026.**

- Glossaire multilingue du Comité Champagne (français, anglais, espagnol, italien, allemand ; il n’existe pas en portugais) : noté **C**.
- Règlements (UE) n° 1308/2013, 2018/273, 2019/33 et 2019/934, dans les six langues : notés **UE**.
- Sans lettre : usage retenu d’après les tables d’Œnotrack, sans source publique citée.

« Écarts » dit franchement où le mot retenu n’est pas celui de ces sources.

## Vendange et pressurage

| Français | Sens | Anglais | Espagnol | Italien | Allemand | Portugais | Mots écartés et pourquoi ; écarts |
|---|---|---|---|---|---|---|---|
| apporteur | personne ou société qui livre des raisins ou des moûts | grower | aportador | conferitore | Anlieferer | viticultor | supplier, proveedor, fornitore, Lieferant, fornecedor : c’est le fournisseur de produits. socio : c’est l’associé. |
| récoltant | vigneron qui déclare sa propre récolte | grower | viticultor | viticoltore | Winzer | viticultor | — |
| associé coopérateur | membre d’une cave coopérative | member | socio | socio | Mitglied | sócio, associado | partner : c’est le partenaire commercial. |
| partenaire | société ou personne avec qui la cave travaille (tous rôles) | partner | colaborador | partner | Partner | parceiro | socio, sócio, Gesellschafter : ce sont des associés. |
| fournisseur | qui vend intrants, matières sèches ou matériel | supplier | proveedor | fornitore | Lieferant | fornecedor | — |
| récolte / vendanges | raisins récoltés / période de cueillette | harvest | cosecha / vendimia (C) | raccolta / vendemmia (C) | Ernte / Lese | colheita / vindima | — |
| marc (unité) | charge d’un pressoir, 4 000 kg en Champagne | press load | prensada | pressata | Pressladung | prensada | pomace, orujo, vinacce, Trester, bagaço : c’est le résidu. pressing, Pressung, prensagem : c’est l’action. **Écart, à relire** : le Comité garde « Marc » dans toutes les langues ; le mot a été traduit parce que « marc » désigne aussi le résidu. |
| marc (résidu) | peaux et pépins après le pressurage | pomace | orujo (UE) | vinacce | Trester (UE) | bagaço (UE) | **Écart** : le texte anglais de l’UE dit « grape marc ». |
| pressurage | action de presser les raisins | pressing (C) | prensado (C) | pressatura (C) | Pressung | prensagem | Écart : « Keltern » en allemand au Comité. |
| cuvée | première fraction, la meilleure | cuvée (C) | cuvée (C) | cuvée (C) | Cuvée (C) | cuvée | Jamais traduit. |
| taille | fraction qui suit la cuvée | taille (C) | taille | taille (C) | Taille (C) | taille | size, corte, taglio, Größe, tamanho : mot à mot sans rapport. |
| rebêches | fin du pressurage, à livrer à la distillation | rebêches | rebêches | rebêches | Rebêches | rebêches | last pressings, ultime spremiture, letzte Pressung : trop vagues pour une obligation propre à la Champagne. |
| parcelle | morceau de vigne suivi par l’exploitation | plot (C : vine plot) | parcela (C) | parcella (C) | Parzelle (C) | parcela | parcel, particella, Flurstück : gardés pour la parcelle du cadastre. |
| pressoir | la machine, et la page Pressoir | press | prensa | torchio | Kelter | prensa | pressa, Presse, lagar : un second mot pour la même machine ; la page et la machine portent le même nom. **À relire** : « pressa » en italien et « Presse » en allemand se disent aussi pour une machine moderne. |
| cru | village ou terroir classé | cru (C) | cru (C) | cru (C) | Cru (C) | cru | Jamais traduit. |

## Moûts et vins en cave

| Français | Sens | Anglais | Espagnol | Italien | Allemand | Portugais | Mots écartés et pourquoi ; écarts |
|---|---|---|---|---|---|---|---|
| débourbage | laisser déposer le moût, puis l’en séparer | settling (C) | desfangado (C) | sfecciatura (C) | Vorklärung (C) | defecação | Entschleimung, decantação, desborra : plusieurs mots pour la même opération. Portugais à relire. |
| bourbes | dépôt du **moût** | settling deposits | fangos (C) | fecce di mosto (C : fecce) | Trub | borras de mosto | lees, lías, Hefe : ce sont les lies, donc un dépôt de vin. sludge, lodos : boues. **Écarts, à relire** : « Bourbes » en anglais et « Schlempe » en allemand au Comité (« Schlempe » désigne aussi la vinasse de distillerie). |
| lies | dépôt du **vin** (levures mortes) | lees (C, UE) | lías (C, UE) | fecce di vino (UE) | Hefe | borras de vinho (UE) | fangos, heces, lodos, Geläger. **Écart** : les textes allemands de l’UE disent « Weintrub » ou « Trub ». |
| sur lies | élevage du vin au contact de ses lies | on lees | sobre lías | sui lieviti | auf der Hefe | sobre borras | Jamais pour « sur lattes » : c’était un contresens. |
| soutirage | séparer un vin clair de son dépôt en le changeant de cuve | racking (C) | trasiego (C) | travaso (C) | Abstich (C) | trasfega | drawing off, svinatura : ce serait l’écoulage. |
| ouillage | compléter un fût ou une cuve | topping | relleno | colmatura | Beifüllen | atesto | topping-up, ullage : deux écritures de trop, et « ullage » désigne le vide. Auffüllen, rabbocco. |
| vin clair | vin tranquille destiné à la prise de mousse | base wine | vino base | vino base | Grundwein | vinho base | clear wine, vino claro, klarer Wein : veut dire limpide. |
| vin clarifié | vin débarrassé de ses lies | clarified wine | vino clarificado | vino chiarificato | geklärter Wein | vinho clarificado | — |
| cuve | grand récipient fixe | tank | depósito | vasca | Tank | cuba | vat, serbatoio, Bottich, tanque. Espagnol : « pie de cuba » (levain) reste tel quel. |
| contenant | cuve, fût, citerne… : tout récipient de vin | vessel | recipiente | contenitore | Behälter | recipiente | container, contenedor, contentor : gardés pour les caisses et caisses-palettes. |
| chai | bâtiment où l’on fait et garde le vin | winery | bodega | cantina | Keller | adega | cellar : gardé pour la cave, pour les métiers (maître de chai : cellar master) et pour « chai à fûts » (barrel cellar). nave, chai. |
| cave (page Cave) | lieu où reposent les flacons, et leurs emplacements | cellar | cava | cantina | Keller | adega | winery : c’est l’exploitation. Espagnol : « bodega » est déjà le nom de la page Cuverie. Portugais : « cave » se dit aussi, mais la page s’appelle « Adega ». |
| cave (l’exploitation) | plan de cave, sortie de cave, inventaire de cave, chef de cave | cellar | bodega | cantina | Keller | adega | cava : gardé pour la page Cave et les flacons. |
| lot (de vin) | vin suivi sous un même numéro | lot | lote | lotto | Partie | lote | batch, Charge : gardés pour le lot du fournisseur. Los. |
| intrant | tout ce qui entre dans le vin ou sert à le faire : levures, SO₂, colles, sucre… | input (C) | insumo (C) | prodotto enologico | Behandlungsmittel | produto enológico | additive, Zusatzstoff, additivo : un additif n’est qu’une sorte d’intrant. Betriebsmittel : dit aussi l’engrais ou le carburant. insumo en portugais : usage du Brésil. consumível, fator de produção. **Écarts** : « input » en italien et « Zugabe » en allemand au Comité. |
| lot du fournisseur | numéro imprimé par le fabricant d’un produit | batch | lote | lotto | Charge | lote | — |
| revendication | ce que le vin vise : bio, HVE, biodynamie… | designation | reivindicación | rivendicazione | Bezeichnung | reivindicação | claim, Beanspruchung : gardés pour la déclaration de revendication. Auslobung, mención, menzione, menção : mentions d’étiquette. **À relire** : « designation » et « Bezeichnung » peuvent faire penser à l’appellation d’origine. |

## Prise de mousse et expédition

| Français | Sens | Anglais | Espagnol | Italien | Allemand | Portugais | Mots écartés et pourquoi ; écarts |
|---|---|---|---|---|---|---|---|
| tirage | mise en flacons pour la prise de mousse | tirage (C) | tiraje (C) | tirage (C) | Tirage (C) | tiragem (UE) | bottling, Abfüllung : c’est la mise en flacons d’un vin fini. tiraggio. |
| levain (de tirage) | vin, sucre et levures multipliées, préparés avant le tirage | yeast starter | pie de levadura | pied de cuve | Hefeansatz | pé de levedura | lievito, levadura, fermento : c’est la levure elle-même. levadura madre, lievito madre : c’est le levain du boulanger. Gärstarter. En italien, « pied de cuve » sert aussi pour le pied de cuve de fermentation. |
| pied de cuve | moût en fermentation qui ensemence une cuve | starter | pie de cuba | pied de cuve | Starter, Pied de cuve | pé de cuba | — |
| chantier (de tirage, de mise) | une ou plusieurs journées de travail sur une ligne, en interne ou avec un prestataire | run | jornada | cantiere | Einsatz | jornada | session, campaña, campanha (déjà le mot de la campagne de vendange), obra, Termin. Italien : « cantiere » se dit bien d’une équipe et de sa ligne au travail, pas seulement d’une construction. **À relire** : « jornada » pour un chantier de plusieurs jours. |
| liqueur de tirage | vin, sucre et levures ajoutés au tirage | liqueur de tirage (C) | licor de tiraje (C) | liqueur de tirage (C) | Fülldosage (UE) | licor de tiragem (UE) | Écarts : « tirage liqueur » dans les textes anglais de l’UE ; « Liqueur de Tirage » en allemand au Comité. |
| liqueur d’expédition | liqueur ajoutée au dégorgement | dosage liqueur | licor de expedición (C) | liqueur d’expédition (C) | Versanddosage (UE) | licor de expedição | Écarts : « expedition liqueur » dans les textes anglais de l’UE ; « Liqueur de dosage » au Comité. |
| sur lattes | flacons couchés en tas, pendant la prise de mousse et le vieillissement | sur lattes (C) | en rima (C : en rimas) | in catasta | auf Latten (C) | em pilha | on lees, sobre lías, sui lieviti, auf der Hefe : veut dire « sur lies ». on laths, sobre ripas : mot à mot. Écart : « Sur lattes » en italien au Comité. Portugais à relire. |
| sur pointes | flacons tête en bas, dépôt dans le col | sur pointes (C) | en punta (C) | in punta | auf der Spitze | em ponta | on tips, sulle punte. Écarts : « Sur pointes » en italien et « Auf Zacken » en allemand au Comité. Portugais à relire. |
| remuage | amener le dépôt dans le col | riddling (C) | removido (C) | remuage (C) | Rütteln (C) | remuage | remuagem, remuaggio. |
| dégorgement | ouvrir le flacon et expulser le dépôt | disgorging (UE) | degüelle (C, UE) | sboccatura (UE) | Degorgieren (C, UE) | dégorgement (UE) | degola, degorjamento : inventés. Écarts au Comité : « Disgorgement » en anglais, « Dégorgement » en italien. |
| flacon | bouteille, quelle que soit sa taille | bottle | botella | bottiglia | Flasche | garrafa | flacone, frasco, vial : petit flacon de laboratoire, gardé pour les échantillons. |
| mise en flacons | mise en bouteille d’un vin fini | bottling | embotellado | imbottigliamento | Abfüllung | engarrafamento | tirage : c’est la prise de mousse. |

## Points laissés ouverts

Ces notions gardent encore plusieurs mots selon l’écran, faute d’un choix sûr :

- **cuverie** : tank room, cellar ; bodega, sala de depósitos ; cantina, tinaia ; Tankkeller, Tankraum ; adega, cubaria ;
- **liqueur** seule en allemand : Likör ou Liqueur ;
- **fût** : le mot italien « botte » désigne aussi un grand contenant.

Les papiers qui ont un nom officiel (registres, déclarations, titres de mouvement) sont à relire en premier.
