# Futures évolutions

La version 1.0 ne développe **aucune** des fonctions ci-dessous. Ce document explique comment l'architecture permettra de les ajouter sans tout refaire.

## Principes déjà en place

| Choix de la 1.0 | Ce qu'il prépare |
|---|---|
| Un catalogue central (`data/*.json`) lu par `catalogue.js` | Plus tard, les mêmes données pourront venir d'un serveur (API) : seule la fonction `charger()` changera. |
| Un module unique de règles d'accès (`acces.js`) | Le verrouillage sécurisé (2.0) remplacera ou complétera ce module ; les vues n'ont pas à changer. |
| Identifiants stables pour les jeux, notions, compétences, niveaux | Les statistiques (3.0) pourront être regroupées par notion et par compétence. |
| Page de jeu unique (`jouer.html`) + passerelle documentée | Point d'entrée unique pour mesurer les parties (3.0). |
| Réglages futurs déjà nommés dans `configuration.json` (`suiviStatistiques`, `identification`, `classements`) | Interrupteurs prévus, aujourd'hui forcés à `false`. |
| Aucun cookie, aucun service externe ; seul le thème choisi est mémorisé sur l'appareil | Point de départ propre pour l'analyse RGPD. |

## Version 2.0 — comptes et accès sécurisé

- **Identification Google** (Google Workspace for Education) et **comptes élèves**.
- **Plusieurs classes** : chaque classe aurait sa propre configuration (`sequencesOuvertes`, verrous…). Le format actuel de `configuration.json` deviendrait « la configuration d'une classe ».
- **Droits d'accès** : enseignant / élève.
- **Verrouillage sécurisé** : nécessite un hébergement avec serveur ou un service d'authentification ; les fichiers de jeux ne seraient plus servis publiquement.
- Conséquence : GitHub Pages ne suffira plus (il ne peut pas vérifier une identité). Il faudra un hébergement avec serveur ou un service tiers, à choisir avec l'établissement (RGPD, données de mineurs).

## Version 3.0 — suivi pédagogique

- **Statistiques individuelles, historique, progression, analyse des erreurs** : à partir des événements de la passerelle ([PASSERELLE-JEUX.md](PASSERELLE-JEUX.md)).
- **Tableau de bord enseignant**, **suivi des compétences** (grâce aux identifiants de notions et de compétences), **export des résultats**.
- Les jeux devront être adaptés un par un pour envoyer les événements. Un jeu non adapté continuera à fonctionner, simplement sans statistiques.
- Prévoir : information des élèves et des parents, durée de conservation, droit d'accès et d'effacement.

## Version 4.0 — motivation

- **Classements facultatifs** (désactivables par classe), **badges**, **défis collectifs**, **parcours personnalisés**.
- Le futur onglet « Ma progression » s'ajoutera à la navigation (aujourd'hui volontairement absent).

## Ce qu'il faudra modifier (repères techniques)

| Fonction | Fichiers concernés |
|---|---|
| Données venant d'un serveur | `js/catalogue.js` (`charger`) |
| Connexion | nouveau module (ex. `js/session.js`) appelé par `app.js` et `jouer.js` |
| Accès par classe / sécurisé | `js/acces.js` (même interface `etatJeu(jeu)`) + contrôle côté serveur |
| Réception des événements des jeux | `js/game-bridge.js` (écouteur + validation déjà écrite) et `js/jouer.js` |
| Onglet « Ma progression » | `js/navigation.js` (nouvelle route), `js/vues.js` (nouvelle vue), `index.html` (lien de menu) |
