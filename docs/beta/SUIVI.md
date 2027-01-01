# Problèmes connus et signalements

## Tenir la liste à jour (`suivi.json`)

`suivi.json`, à la racine du dépôt, est lu par l’application (« Problèmes connus »). Pas besoin d’une nouvelle version : le changer suffit.
Chaque site lit **son propre** fichier (`docs/deux-sites`) : sur `main` il apparaît au site de test, sur `validee` à oenotrack.fr. Une demande de
fusion vers `validee` qui ne touche que ce fichier ne publie aucune nouveauté ; elle suit la même règle : accord du vigneron. Les appareils le
relisent à l’ouverture de la page ; hors ligne, ils montrent la dernière copie.

```json
{
  "format": "oenotrack-suivi",
  "version": 1,
  "maj": "2026-12-31",
  "problemes": [
    { "n": "P1", "titre": "Titre court, en français", "titres": { "en": "Short title" }, "etat": "encours",
      "version": "", "le": "2026-12-31", "numeros": ["OE-7K3M9Q"] }
  ]
}
```

- `n` : `P` et un nombre, jamais réutilisé. `etat` : `signale`, `encours` ou `corrige`. `version` : la version qui corrige. `le` : dernier changement.
- `titres` est facultatif (`en`, `es`, `it`, `de`, `pt`) ; sans lui, le titre reste en français.
- `numeros` : numéros des signalements reçus. Chacun retrouve ainsi l’état du sien dans « Mes signalements ».
- Aucun nom, adresse ni détail venu d’un utilisateur. Une faille de sécurité ne s’écrit ici qu’une fois corrigée et en ligne.
- Une ligne mal écrite est ignorée. Contrôle : essai du moteur « 290.3 — suivi.json du site ».

## L’envoi (`functions/api/signalement.js`)

Le relais du site remet le message à la boîte feedback@oenotrack.fr par le serveur d’envoi d’OVHcloud (port 465, TLS).

Ces variables vont dans le projet **`oenotrack-valide`** (oenotrack.fr). Dans le projet `oenotrack`, elles ne servent qu’à essayer l’envoi.

| Variable (Cloudflare Pages, Production seulement) | Obligatoire | Valeur |
|---|---|---|
| `SIGNALEMENT_SMTP_MOT_DE_PASSE` (secret) | oui | mot de passe de la boîte qui envoie |
| `SIGNALEMENT_SMTP_UTILISATEUR` | non | boîte qui envoie, si ce n’est pas feedback@oenotrack.fr |
| `SIGNALEMENT_SMTP_SERVEUR` | non | serveur d’envoi, si ce n’est pas smtp.mail.ovh.net |
| `SIGNALEMENTS` (espace KV) | conseillé | compteurs partagés contre les abus |

Un nom de domaine chez OVHcloud donne au moins une boîte « Zimbra Starter ». S’il n’y en a qu’une, en faire contact@oenotrack.fr, créer
feedback@oenotrack.fr comme alias ou redirection vers elle, et mettre `SIGNALEMENT_SMTP_UTILISATEUR` à contact@oenotrack.fr. Pas de réponse
automatique sur feedback@ : les adresses laissées par les utilisateurs ne sont pas vérifiées.

**État au 01/01/2027** : réglé sur oenotrack.fr et essayé (message reçu). feedback@ est un alias de contact@ ; `SIGNALEMENT_SMTP_UTILISATEUR` vaut
contact@oenotrack.fr, le secret est le mot de passe de cette boîte (le changer chez OVHcloud = le changer aussi dans Cloudflare, puis relancer le
site), et l’espace `SIGNALEMENTS` est relié. Le site de test n’a rien de tout cela : il propose de copier le message ou d’ouvrir la messagerie.

Sans mot de passe, le relais répond « non prêt » et l’application propose de copier le message ou d’ouvrir la messagerie. Le destinataire est écrit
dans le code : aucun réglage ne permet d’écrire ailleurs. Limites : 5 envois par dix minutes et 15 par jour pour une adresse Internet, 150 par jour en
tout.

### Pourquoi le serveur d’OVHcloud plutôt que l’envoi de Cloudflare (documentation relue le 31/12/2026)

| | Serveur d’OVHcloud, par `cloudflare:sockets` (retenu) | Email Sending de Cloudflare |
|---|---|---|
| Coût | compris avec la boîte | gratuit vers une adresse vérifiée du compte |
| Réglages | un secret | domaine à inscrire, adresse à vérifier, jeton d’API à créer |
| DNS | rien à changer | enregistrements ajoutés sous `cf-bounce` ; DMARC `p=reject` ajouté s’il n’y en a pas |
| État | API publiée des Workers ; le port 25 est fermé, pas le 465 | bêta ; pas de liaison documentée pour Pages |
| Risque | le secret ouvre aussi la boîte | courriels d’OVHcloud refusés si DKIM et DMARC ne sont pas prêts |
