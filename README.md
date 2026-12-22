# FLE ARCADE 1.0

Plateforme web qui rassemble les jeux pédagogiques de FLE (Kiko, Kika et leurs amis) pour une classe DASPA.
Version pilote : une seule classe, aucun compte, aucune base de données, aucune collecte de données.

Les élèves l'ouvrent avec un simple lien (par exemple dans Google Classroom). Le site fonctionne sur Chromebook, Windows et macOS, sans installation.

---

## En bref

| Espace | Ce que fait l'élève |
|---|---|
| **Accueil** | Voit la séquence travaillée en classe, les nouveaux jeux et les jeux disponibles. |
| **Mon parcours** | Suit les 15 séquences du manuel sur un seul chemin continu, comme une carte de niveaux. |
| **Je m'entraîne** | Choisit ce qu'il veut travailler (une notion, « Écouter », « Lire »…), même d'une ancienne séquence. |
| **Tous les jeux** | Parcourt la bibliothèque complète avec des filtres et des tris. |
| **Grammaire en jeux** | Rubrique à part : des jeux de grammaire rapides, pensés aussi pour le téléphone. Ils ne sont pas dans les séquences ni dans « Tous les jeux ». |
| **Jouons ensemble** | Quiz en direct : le professeur lance la partie au tableau, les élèves répondent sur leur téléphone avec un code. Voir [docs/JOUONS-ENSEMBLE.md](docs/JOUONS-ENSEMBLE.md). |
| **Sur mon téléphone** | Petite sélection de jeux qui marchent bien sur téléphone (fiches marquées `telephone`). Visible dans la barre du bas sur un téléphone ; lien direct : `index.html#/telephone`. Le site peut être installé sur l'écran d'accueil. |

**Deux thèmes** : foncé (par défaut) et clair, avec la même palette. L'élève change avec le bouton « Clair / Foncé » en haut de l'écran ; son choix est retenu sur son appareil. Le thème par défaut se règle dans l'outil de gestion (onglet Réglages).

Tout est fabriqué automatiquement à partir de **quatre fichiers** du dossier `data/`.
Pour ajouter un jeu, on ne touche à aucune page : on ajoute une fiche dans `data/jeux.json` (avec l'outil de gestion).

## Démarrage rapide

1. **Tester sur ton ordinateur** : voir [docs/INSTALLATION-ET-PUBLICATION.md](docs/INSTALLATION-ET-PUBLICATION.md), étape 2.
   ⚠ Un double-clic sur `index.html` ne suffit pas : le navigateur bloque alors la lecture des fichiers `data/`. Il faut un petit serveur local, ou directement GitHub Pages.
2. **Publier sur GitHub Pages** : même document, étapes 3 à 6.
3. **Ajouter un jeu, modifier une fiche, ouvrir une séquence** : [docs/AJOUTER-UN-JEU.md](docs/AJOUTER-UN-JEU.md).

## Organisation des fichiers

```
index.html                 Plateforme (les 4 espaces)
jouer.html                 Page de jeu (jouer.html?id=identifiant-du-jeu)
manifest.webmanifest       Fiche d'installation sur téléphone (nom, icônes, page d'ouverture)
sw.js                      Service worker : installation + réouverture hors connexion (réseau d'abord)
.nojekyll                  Fichier vide utile à GitHub Pages (facultatif)
data/
  sequences.json           Les 15 séquences du manuel (titres, missions, contenus, pages, couleurs)
  notions.json             Référentiels : catégories, notions, compétences, difficultés
  jeux.json                LE catalogue central des jeux (+ liste des types de jeux)
  configuration.json       Séquences ouvertes, verrouillages, réglages
  grammaire.json           Rubrique « Grammaire en jeux » (à part du catalogue)
css/style.css              Toute l'apparence (thème foncé + thème clair)
js/
  utils.js                 Petites fonctions communes (recherche sans accents, chemins…)
  icones.js                Pictogrammes (SVG, aucune ressource externe)
  theme.js                 Thème clair / foncé (bouton + thème par défaut)
  acces.js                 ★ Règles d'accès : LE module unique qui décide si un jeu est jouable
  catalogue.js             Lecture et vérification des données
  filtres.js               Recherche, filtres, tris
  composants.js            Cartes de jeux et de séquences
  vues.js                  Les écrans (Accueil, Mon parcours, Je m'entraîne, Tous les jeux)
  navigation.js            Navigation entre les écrans (adresses en #/…)
  grammaire.js             Rubrique « Grammaire en jeux » (#/grammaire)
  telephone.js             Rubrique « Sur mon téléphone » (#/telephone)
  pwa.js                   Active sw.js (site installable)
  app.js                   Démarrage de index.html
  jouer.js                 Démarrage de jouer.html
  game-bridge.js           Passerelle jeux ↔ plateforme : INACTIVE en 1.0 (convention pour plus tard)
assets/
  images/                  Vignettes des jeux (+ vignette générique)
  personnages/             Emplacement des illustrations de Kiko et Kika (à fournir)
  icones/                  Icône du site
  sons/                    Réservé
jeux/
  <identifiant-du-jeu>/    Un dossier par jeu (index.html + ses fichiers)
  modele-de-jeu/           Petit jeu de test (hors catalogue) pour vérifier l'intégration
outils/
  gestion-catalogue.html   Outil local de l'enseignant (ajouter/modifier des jeux, ouvrir des séquences, exporter)
docs/                      Documentation
```

Séparation claire : **données** (`data/`), **interface** (`index.html`, `css/`, `js/vues.js`…), **règles d'accès** (`js/acces.js`), **jeux** (`jeux/`).

## Documentation

| Document | Contenu |
|---|---|
| [INSTALLATION-ET-PUBLICATION.md](docs/INSTALLATION-ET-PUBLICATION.md) | Récupérer les fichiers, tester en local, GitHub, GitHub Pages, Google Classroom, publier une mise à jour, limites de l'hébergement |
| [AJOUTER-UN-JEU.md](docs/AJOUTER-UN-JEU.md) | Ajouter un jeu, modifier sa fiche, débloquer une séquence, verrouiller un jeu |
| [SCHEMA-DES-DONNEES.md](docs/SCHEMA-DES-DONNEES.md) | Format de chaque fichier JSON et ordre des règles de verrouillage |
| [PASSERELLE-JEUX.md](docs/PASSERELLE-JEUX.md) | Convention d'événements pour la communication future jeux ↔ plateforme |
| [EVOLUTIONS.md](docs/EVOLUTIONS.md) | Comment l'architecture prépare les versions 2.0, 3.0 et 4.0 |
| [TESTS.md](docs/TESTS.md) | Checklist de tests : ce qui a été testé, ce qui reste à tester sur un Chromebook |

## Ce que la version 1.0 ne fait pas (volontairement)

Pas d'identification Google, pas de comptes ni de profils, pas de base de données, pas de statistiques, pas d'historique, pas de classement, pas de gestion de plusieurs classes, pas d'interface administrateur sur le serveur, aucun outil de mesure d'audience.
La plateforme n'utilise aucun cookie et ne contacte aucun service externe (pas de police web, pas de bibliothèque en ligne).
La seule information mémorisée est le choix du thème (« clair » ou « foncé ») sur l'appareil de l'élève : ce n'est pas une donnée personnelle et elle n'est envoyée nulle part.

**Exception : « Jouons ensemble »** (dossier `jouons-ensemble/`) a besoin d'Internet et de Firebase (Google). Les élèves n'ont pas de compte : ils donnent un pseudo, effacé avec la partie. Le reste du site ne change pas.

## ⚠ Le verrouillage est pédagogique, pas sécurisé

Fermer une séquence retire le bouton « Jouer » partout dans la plateforme (Mon parcours, Je m'entraîne, Tous les jeux, page de jeu).
Mais un site statique est **public** : un élève qui connaît l'adresse exacte d'un fichier (`…/jeux/kika-run/index.html`) peut l'ouvrir directement.
Un vrai contrôle d'accès demandera des comptes et un serveur (version 2.0).

## Les données de départ

- Les 15 séquences reprennent les titres, missions, contenus et pages du manuel.
- Les 13 jeux prévus ont leur fiche, mais **aucun n'est jouable** : ils sont « prévus » ou « en développement » et s'affichent avec l'étiquette « Bientôt ».
  Un jeu devient jouable quand son fichier est déposé dans `jeux/…`, testé, et que sa fiche passe au statut « prêt ».
- Les descriptions courtes, les notions des boss finaux et les compétences sont des propositions à vérifier dans l'outil de gestion.
- `configuration.json` ouvre les séquences 1 à 5 et met la séquence 5 en avant (valeurs d'exemple du cahier des charges).
