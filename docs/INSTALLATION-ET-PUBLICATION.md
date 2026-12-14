# Installation et publication de FLE ARCADE

Ce guide est écrit pour une personne qui n'est pas informaticienne. Suis les étapes dans l'ordre.
Les noms des boutons de GitHub peuvent changer un peu avec le temps ; leur place reste en général la même.

---

## 1. Récupérer les fichiers de la plateforme

1. Télécharge l'archive `fle-arcade-1.0.zip`.
2. Fais un clic droit dessus → **Extraire tout** (Windows) ou double-clic (macOS, Chromebook).
3. Tu obtiens un dossier `fle-arcade` qui contient `index.html`, `README.md` et les dossiers `data`, `css`, `js`, `assets`, `jeux`, `outils`, `docs`.

Ne change pas les noms des dossiers et des fichiers : la plateforme les cherche à ces endroits précis.

## 2. Tester la plateforme sur ton ordinateur

**Pourquoi ne pas double-cliquer sur `index.html` ?** Les navigateurs interdisent à une page ouverte « depuis un fichier » de lire d'autres fichiers (`data/jeux.json`…). La plateforme affiche alors « Oups ! L'arcade ne peut pas s'ouvrir », avec une explication dans « Pour le professeur ». Il faut l'ouvrir à travers un petit serveur local. Ce serveur reste sur ton ordinateur : rien n'est publié.

> L'outil de gestion (`outils/gestion-catalogue.html`), lui, fonctionne avec un simple double-clic.

### Sous Windows

1. Installe Python une seule fois : ouvre le **Microsoft Store**, cherche « Python 3 », clique sur **Obtenir**.
2. Ouvre le dossier `fle-arcade` dans l'Explorateur de fichiers.
3. Clique dans la barre d'adresse du dossier (en haut), écris `cmd` et appuie sur **Entrée**. Une fenêtre noire s'ouvre, déjà placée dans le bon dossier.
4. Écris : `python -m http.server 8000` puis **Entrée**. (Si cela ne marche pas : `py -m http.server 8000`.)
5. Ouvre Chrome et va à l'adresse : **http://localhost:8000**
6. Pour arrêter : ferme la fenêtre noire.

### Sous macOS

1. Ouvre l'application **Terminal** (Applications → Utilitaires).
2. Écris `cd ` (avec un espace), puis fais glisser le dossier `fle-arcade` dans la fenêtre du Terminal, puis **Entrée**.
3. Écris : `python3 -m http.server 8000` puis **Entrée**. (Si macOS propose d'installer des « outils de développement », accepte, puis recommence.)
4. Ouvre Chrome : **http://localhost:8000**
5. Pour arrêter : dans le Terminal, appuie sur **Ctrl + C**.

### Sur Chromebook

Un Chromebook scolaire ne permet généralement pas de lancer un serveur. Le plus simple : publie directement sur GitHub Pages (étapes 3 à 5) et teste à l'adresse obtenue. Tu peux garder le dépôt privé de tes élèves tant que tu ne partages pas le lien (voir « Limites »).

## 3. Créer et configurer un dépôt GitHub

Un « dépôt » est un dossier en ligne qui contient ton site.

1. Va sur **https://github.com** et crée un compte gratuit (**Sign up**). Choisis un nom d'utilisateur sobre : il apparaîtra dans l'adresse du site (ex. `prof-fle-bxl`). Évite ton nom complet si tu préfères rester discret.
2. Une fois connecté, clique sur **+** (en haut à droite) → **New repository**.
3. **Repository name** : `fle-arcade`.
4. Choisis **Public**. (Avec un compte gratuit, GitHub Pages ne publie que les dépôts publics.)
5. Ne coche rien d'autre. Clique sur **Create repository**.
6. Sur la page du dépôt vide, clique sur le lien **uploading an existing file**.
7. Ouvre ton dossier `fle-arcade`, **sélectionne tout son contenu** (pas le dossier lui-même : ce qu'il y a dedans) et fais-le glisser dans la page GitHub. Les sous-dossiers sont conservés.
   - `index.html` doit se retrouver à la racine du dépôt, pas dans un sous-dossier `fle-arcade/`.
   - Le fichier `.nojekyll` est caché sur certains ordinateurs : ce n'est pas grave s'il n'est pas envoyé.
8. En bas, clique sur **Commit changes**. Attends la fin de l'envoi.

## 4. Activer GitHub Pages

1. Dans ton dépôt, clique sur **Settings** (onglet en haut).
2. Dans le menu de gauche, clique sur **Pages**.
3. Sous **Build and deployment** → **Source**, choisis **Deploy from a branch**.
4. Sous **Branch**, choisis **main** et le dossier **/ (root)**, puis **Save**.
5. Attends 1 à 3 minutes, puis recharge la page **Settings → Pages**.

## 5. Obtenir l'adresse de la plateforme

En haut de **Settings → Pages**, GitHub affiche : « Your site is live at … ». L'adresse ressemble à :

**https://ton-nom-utilisateur.github.io/fle-arcade/**

Ouvre-la : FLE ARCADE doit s'afficher. Vérifie les quatre espaces et la page d'un jeu.

## 6. Partager l'adresse dans Google Classroom

1. Ouvre ta classe dans **Google Classroom**.
2. Onglet **Travaux et devoirs** → **Créer** → **Support** (ou un devoir si tu veux).
3. Titre : « FLE ARCADE ». Clique sur **Ajouter** → **Lien**, colle l'adresse, puis **Ajouter le lien**.
4. Clique sur **Publier**.

Astuce : épingle ce support en haut du flux pour que les élèves le retrouvent facilement. Tu peux aussi partager un lien direct vers une séquence, par exemple `…/fle-arcade/#/parcours/5`, ou vers une notion : `…/fle-arcade/#/entrainement/heure`.

Avant la première séance, ouvre le lien **sur un Chromebook d'élève** : certains réseaux scolaires bloquent des sites. Si `github.io` est bloqué, demande à l'administrateur réseau de l'autoriser.

## 7 à 9. Ajouter un jeu, modifier sa fiche, débloquer une séquence

Voir [AJOUTER-UN-JEU.md](AJOUTER-UN-JEU.md).

## 10. Publier une mise à jour

Chaque fois que tu changes quelque chose (nouvelle fiche, séquence ouverte, nouveau jeu) :

1. Dans ton dépôt GitHub, ouvre le dossier concerné (par exemple `data/`).
2. **Add file** → **Upload files**.
3. Fais glisser le ou les fichiers modifiés. Un fichier qui porte le même nom **remplace** l'ancien.
4. **Commit changes**.
5. Attends 1 à 3 minutes. Recharge FLE ARCADE (sur Chromebook : **Ctrl + Maj + R** pour forcer la mise à jour).

Pour suivre la publication : onglet **Actions** du dépôt (un rond vert = publié).

Pour un nouveau jeu : ouvre d'abord le dossier `jeux/`, envoie le dossier du jeu, puis envoie le nouveau `data/jeux.json`.

---

## Limites de l'hébergement retenu (GitHub Pages)

- **Tout est public.** Les fichiers du dépôt et du site sont visibles par n'importe qui sur Internet. N'y mets jamais : noms d'élèves, photos d'élèves, notes, adresses, mots de passe, clés ou informations confidentielles.
- **Le verrouillage est pédagogique.** Une séquence fermée n'affiche pas de bouton « Jouer », mais l'adresse directe d'un fichier de jeu reste accessible à qui la connaît.
- **Délai de mise à jour.** Une modification peut mettre quelques minutes à apparaître (publication + mémoire du navigateur).
- **Pas de serveur.** Le site ne peut rien enregistrer : ni résultats, ni progression. L'outil de gestion fabrique des fichiers que tu envoies toi-même.
- **Limites d'usage.** GitHub Pages convient à un site léger (taille conseillée du site : moins de 1 Go ; usage raisonnable de la bande passante). Garde des images légères (moins de 300 Ko).
- **Conditions d'utilisation.** GitHub Pages est un service gratuit de GitHub (Microsoft) soumis à ses conditions. Vérifie que ton établissement accepte son usage.
- **Indexation.** Les pages demandent aux moteurs de recherche de ne pas les indexer (`noindex`), mais ce n'est pas une protection.

## Mise à jour du code (js/ ou css/) : changer le numéro de version

Les navigateurs gardent en mémoire les fichiers `js/` et `css/` pendant quelques minutes, et parfois plus longtemps. Après une modification de ces fichiers, un élève pourrait donc voir un mélange de l'ancienne et de la nouvelle version (par exemple « Cette page n'existe pas »).
Pour l'éviter, `index.html` et `jouer.html` ajoutent un numéro de version à chaque fichier : `js/vues.js?v=20261214b`. **Quand tu modifies un fichier de `js/` ou de `css/`, change ce numéro partout dans ces deux pages** (rechercher-remplacer). Ce n'est pas nécessaire pour les fichiers `data/` (toujours relus) ni pour les jeux.
