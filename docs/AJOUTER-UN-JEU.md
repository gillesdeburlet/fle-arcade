# Ajouter un jeu, modifier une fiche, ouvrir une séquence

Tout se fait avec **l'outil de gestion** : `outils/gestion-catalogue.html`.
Il s'ouvre par un simple double-clic, fonctionne sans Internet et **n'enregistre rien sur le site** :
à la fin, il te donne deux fichiers (`jeux.json` et `configuration.json`) que tu envoies dans le dossier `data/` de ton dépôt GitHub.

## Ouvrir l'outil

1. Dans ton dossier `fle-arcade`, ouvre `outils/` et double-clique sur `gestion-catalogue.html` (avec Chrome).
2. Clique sur **Choisir les fichiers JSON** et sélectionne **les quatre fichiers** de `data/` (`sequences.json`, `notions.json`, `jeux.json`, `configuration.json`). Tu peux les sélectionner ensemble avec **Ctrl** (ou **Cmd** sur Mac).
3. Les quatre cases deviennent vertes ✔ : les onglets apparaissent.

> Travaille toujours à partir des **derniers** fichiers publiés, sinon tu effaces tes modifications précédentes. En cas de doute, télécharge-les d'abord depuis GitHub (ouvre le fichier → bouton de téléchargement « Download raw file »).

---

## 7. Ajouter un nouveau jeu

### a) Préparer le dossier du jeu

1. Choisis un **identifiant** : minuscules, sans accents, mots séparés par des tirets. Ex. : `kika-run`, `course-aux-nombres`.
2. Crée le dossier `jeux/<identifiant>/` et place dedans le fichier HTML du jeu, renommé **`index.html`**, avec ses images et sons.
   - Les chemins à l'intérieur du jeu doivent être relatifs (`images/kika.png`, pas `C:\Users\…`).
   - Respecte les majuscules : sur GitHub Pages, `Kika.png` et `kika.png` sont deux fichiers différents.
3. Tu n'as **pas besoin de modifier ton jeu** : FLE ARCADE l'affiche dans un cadre, avec un bouton de retour et un bouton plein écran. Le clavier, la souris et le son continuent à fonctionner.

> Pour vérifier l'intégration, le dossier `jeux/modele-de-jeu/` contient un petit jeu de test (flèches du clavier + son). Il n'est pas dans le catalogue : les élèves ne le voient pas.

### b) Créer la fiche

1. Onglet **Jeux** → **＋ Ajouter un jeu**.
2. Remplis :
   - **Titre** (l'identifiant se remplit tout seul ; vérifie-le) ;
   - **Type de jeu** et une **courte description** en français simple ;
   - **Séquence principale** : c'est elle qui décide si le jeu est ouvert ou fermé ;
   - **Autres séquences associées** (facultatif) : le jeu apparaîtra aussi dans ces séquences ;
   - **Notions travaillées** : le bouton « Cocher les notions de la séquence » aide à aller vite ; un jeu peut avoir plusieurs notions ;
   - **Compétences** (Écouter, Lire, Parler, Écrire) ;
   - **Niveaux de difficulté** : un par ligne (titre + Facile / Moyen / Difficile). Laisse vide si tu ne les connais pas encore ;
   - **Chemin du fichier HTML** : bouton **Proposer** → `jeux/<identifiant>/index.html` ;
   - **Ouverture du jeu** : « Dans FLE ARCADE » (conseillé). Choisis « Seul, sur toute la page » seulement si le jeu ne fonctionne pas dans le cadre ;
   - **Statut** : « En développement » tant que tu n'as pas testé ; **« Prêt »** quand le fichier est en ligne et testé ;
   - **Vignette** (facultatif) : par exemple `assets/images/kika-run.webp` (format 16:9, moins de 150 Ko). Sans image, une vignette colorée est créée automatiquement ;
   - **Afficher « Nouveau »** : le jeu apparaît dans « Nouveaux jeux » sur l'accueil.
3. **Enregistrer la fiche**. Les erreurs éventuelles s'affichent en rouge en haut de la fiche.

### c) Exporter et publier

1. Onglet **Exporter** : lis la **Vérification** (tout doit être vert).
2. Clique sur **Télécharger jeux.json** et **Télécharger configuration.json**.
   Vérifie que le navigateur n'a pas renommé les fichiers (`jeux (1).json` ✖ → `jeux.json` ✔).
3. Sur GitHub : envoie d'abord le **dossier du jeu** dans `jeux/`, puis les **deux fichiers** dans `data/` (ils remplacent les anciens). Voir [INSTALLATION-ET-PUBLICATION.md](INSTALLATION-ET-PUBLICATION.md), étape 10.
4. Après 1 à 3 minutes, ouvre FLE ARCADE : le jeu apparaît automatiquement dans l'accueil, Mon parcours, Je m'entraîne et Tous les jeux.

**Conseil de test** : laisse d'abord le jeu en « En développement », publie le dossier, puis ouvre directement `…/fle-arcade/jeux/<identifiant>/index.html` pour le tester. Quand tout fonctionne, passe la fiche en « Prêt » et publie `jeux.json`.

## 8. Modifier la fiche d'un jeu

1. Onglet **Jeux** → bouton **Modifier** sur la ligne du jeu.
2. Change ce que tu veux → **Enregistrer la fiche**.
3. Exporte et envoie `jeux.json` (et `configuration.json`).

À éviter : changer **l'identifiant** d'un jeu déjà publié (les liens partagés vers ce jeu ne marcheraient plus). Si tu le fais quand même, l'outil met à jour les listes de verrouillage, mais pense à renommer aussi le dossier du jeu et son chemin.

Supprimer une fiche retire le jeu du catalogue ; le dossier du jeu, lui, reste sur GitHub (supprime-le à la main si nécessaire).

## 9. Débloquer une nouvelle séquence

1. Onglet **Séquences ouvertes**.
2. Le plus simple : « Ouvrir de la séquence 1 à la séquence **6** » → **Appliquer**. Les séquences précédentes restent ouvertes pour la révision.
3. Choisis la **séquence travaillée en classe** (mise en avant sur l'accueil).
4. Onglet **Exporter** → télécharge **configuration.json** → envoie-le dans `data/` sur GitHub.

## Autres réglages utiles

Dans l'onglet **Jeux**, chaque ligne a trois cases :

| Case | Effet |
|---|---|
| **Verrouiller** | Le jeu est fermé, même si sa séquence est ouverte. |
| **Débloquer** | Le jeu est ouvert, même si sa séquence est fermée (exception). Fonctionne seulement pour un jeu « Prêt ». |
| **Masquer** | Le jeu n'apparaît nulle part pour les élèves. |

La colonne **Vu par les élèves** montre immédiatement le résultat, calculé avec les mêmes règles que la plateforme.

Dans **Séquences ouvertes**, la case **« tout ouvrir »** ouvre toutes les séquences (pratique pour une révision générale) ; les jeux verrouillés un par un restent verrouillés.

Dans **Réglages** :
- « Montrer aux élèves les jeux en préparation » : décoche pour cacher toutes les fiches « Bientôt » ;
- **Thème par défaut** : Foncé, Clair, ou « Comme l'ordinateur de l'élève ». Un élève qui a déjà cliqué sur « Clair / Foncé » garde son propre choix sur son appareil ;
- Kiko et Kika : chemin de leurs illustrations pour la page d'accueil (voir `assets/personnages/LISEZMOI.txt`).

## Modifier les fichiers à la main (facultatif)

C'est possible avec n'importe quel éditeur de texte (ou directement sur GitHub, bouton ✏). Attention aux virgules et aux guillemets : une seule erreur empêche la plateforme de s'ouvrir. Pour vérifier, charge les fichiers dans l'outil de gestion : il signale les erreurs. Le format est décrit dans [SCHEMA-DES-DONNEES.md](SCHEMA-DES-DONNEES.md).

Pour **ajouter une notion** ou un **type de jeu**, il faut modifier `data/notions.json` ou la liste `types` de `data/jeux.json` à la main (en gardant des identifiants stables).

## Ajouter un jeu à « Grammaire en jeux »

Cette rubrique est **à part** : ses jeux ne sont pas dans `data/jeux.json`, donc ils n'apparaissent ni dans les séquences, ni dans « Je m'entraîne », ni dans « Tous les jeux ». L'outil de gestion ne la modifie pas encore : on édite `data/grammaire.json` à la main.

1. Dépose le jeu dans `jeux/<identifiant>/index.html` (même règles que pour les autres jeux).
2. Ajoute une fiche dans la liste `jeux` de `data/grammaire.json` :

```json
{
  "id": "match-des-genres",
  "titre": "Le Match des genres",
  "description": "Phrase courte pour l'élève.",
  "notion": "Le masculin et le féminin",
  "themes": ["Professions", "Couleurs"],
  "couleur": "violet",
  "image": null,
  "url": "jeux/match-des-genres/index.html",
  "statut": "pret",
  "nouveaute": true,
  "telephone": true,
  "dateAjout": "2026-12-14"
}
```

- `statut` : `pret` (jouable), `en-developpement` (affiché « Bientôt »), `masque` (invisible).
- `couleur` : `corail`, `violet`, `turquoise`, `ocre`, `vert` ou `marine`.
- Le jeu s'ouvre avec `jouer.html?grammaire=<identifiant>` (le bouton « Jouer » de la rubrique le fait tout seul).
- `telephone` : `true` pour proposer aussi le jeu dans « Sur mon téléphone », `false` sinon.

## Proposer un jeu sur téléphone (« Sur mon téléphone »)

La rubrique « Sur mon téléphone » (`index.html#/telephone`) montre une petite sélection de jeux qui marchent bien sur un téléphone tenu droit, au doigt. Elle n'a pas de jeux à elle : elle reprend les fiches marquées `"telephone": true`.

- **Jeu du catalogue** : dans l'outil de gestion, ouvre la fiche et coche « Proposer sur téléphone ». Le jeu garde ses règles d'accès : s'il est verrouillé, il reste verrouillé sur téléphone aussi. Dans la liste de l'outil, ces jeux ont un 📱.
- **Jeu de « Grammaire en jeux »** : dans `data/grammaire.json`, mets `"telephone": true` (ou `false` pour le retirer).
- Avant de cocher un jeu, essaie-le sur un vrai téléphone, en portrait : il ne doit pas demander de clavier physique ni déborder de l'écran.

Sur un téléphone, le lien « Mon téléphone » apparaît dans la barre du bas et une carte « Sur mon téléphone » en haut de l'accueil. Sur ordinateur, rien ne change.

L'élève peut aussi **installer** FLE ARCADE sur son téléphone (menu du navigateur → « Ajouter à l'écran d'accueil » / « Installer l'application »). L'icône ouvre directement « Sur mon téléphone ». Les jeux déjà ouverts une fois peuvent alors se rouvrir sans Internet. Avec Internet, l'élève voit toujours la dernière version publiée.
