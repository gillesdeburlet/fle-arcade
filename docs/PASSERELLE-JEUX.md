# Passerelle entre les jeux et la plateforme (`js/game-bridge.js`)

## Dans la version 1.0 : inactive

- La plateforme **n'écoute aucun message** venant des jeux.
- Rien n'est transmis, collecté, journalisé ni conservé.
- `FLE.passerelle.initialiser()` renvoie toujours `{ actif: false }`, même si `suiviStatistiques` vaut `true` dans `configuration.json`.
- Les jeux actuels n'ont **rien à changer** : la plateforme fonctionne avec des jeux qui ne connaissent pas la passerelle.

Ce document fixe seulement une **convention**, pour adapter les jeux plus tard (versions 3.0 et suivantes) sans tout réécrire.

## Format d'un message envoyé par un jeu

Le jeu, affiché dans l'iframe de `jouer.html`, enverrait :

```js
window.parent.postMessage({
  source: 'fle-arcade-jeu',   // toujours cette valeur
  version: 1,                 // version de la convention
  jeu: 'kika-run',            // identifiant de la fiche (jeux.json)
  type: 'reponse:bonne',      // type d'événement (tableau ci-dessous)
  donnees: { question: 'q3', notion: 'imperatif' }
}, window.location.origin);   // jamais '*'
```

Si le jeu est ouvert seul (`window.parent === window`), il n'envoie rien.

## Types d'événements

| Type | Moment | `donnees` |
|---|---|---|
| `partie:debut` | Début d'une partie | `{ niveau, mode }` |
| `reponse` | Réponse à une question | `{ question, reponse, notion }` |
| `reponse:bonne` | Bonne réponse | `{ question, notion }` |
| `reponse:mauvaise` | Mauvaise réponse | `{ question, reponseDonnee, reponseAttendue, notion }` |
| `indice` | Utilisation d'un indice | `{ question }` |
| `niveau:changement` | Changement de niveau | `{ depuis, vers }` |
| `partie:fin` | Fin d'une partie | `{ resume }` |

## Résumé de partie (`partie:fin`)

| Champ | Type | Contenu |
|---|---|---|
| `jeu` | texte | Identifiant du jeu |
| `niveau` | texte | Identifiant du niveau |
| `versionJeu` | texte | Version du jeu (ex. `1.2`) |
| `mode` | texte | Mode de jeu |
| `score` | nombre | Score |
| `bonnesReponses` | nombre | Nombre de bonnes réponses |
| `reponsesEvaluees` | nombre | Nombre de réponses évaluées |
| `dureeSecondes` | nombre | Durée de la partie |
| `indicesUtilises` | nombre | Nombre d'indices |
| `notions` | liste | Identifiants des notions travaillées |

Aucune donnée personnelle (nom, identifiant d'élève…) ne doit figurer dans un message : l'identité viendra, plus tard, du compte connecté côté plateforme.

## Validation (pour la version qui écoutera les messages)

`FLE.passerelle.validerMessage(evenement, { iframe, jeuId })` accepte un message **seulement si** :

1. **Origine** : `evenement.origin` est exactement l'origine de la plateforme (les jeux sont hébergés sur le même site) ;
2. **Source** : `evenement.source` est la fenêtre de l'iframe du jeu lancé (`iframe.contentWindow`), et pas une autre fenêtre ou un autre onglet ;
3. **Format** : objet ; `source` = `fle-arcade-jeu` ; `version` = 1 ; `type` connu ; `jeu` = identifiant du jeu lancé ; `donnees` est un objet ; message de moins de 10 000 caractères ; résumé conforme (`validerResume`).

Tout autre message doit être ignoré sans erreur. La plateforme ne doit jamais exécuter du contenu reçu par message (pas d'`innerHTML`, pas d'`eval`).

## Activation future (à ne pas faire en 1.0)

1. Ajouter dans `jouer.js` un écouteur `message` qui appelle `validerMessage` ;
2. N'enregistrer que si un compte est connecté et que l'élève a été informé (RGPD) ;
3. Envoyer les résumés vers le serveur de la version 3.0.
