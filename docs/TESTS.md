# Checklist de tests

## A. Tests réellement exécutés (28 novembre 2026)

Environnement : Google Chrome (moteur Chromium, sans interface) sous Linux, piloté automatiquement ; écran simulé 1366 × 768 (et 1280 × 600, 390 × 844).
Le site était servi **dans un sous-dossier** (`/site-test/`), comme sur GitHub Pages.
Pour tester les jeux jouables, verrouillés, masqués, etc., une **copie de test** des données a été utilisée (fiches de test pointant vers `jeux/modele-de-jeu/`). Les fichiers livrés n'ont pas ces fiches.

**Résultat : 111 tests, 111 réussis** (41 tests des modules + 56 tests dans Chrome + 14 tests de l'outil de gestion).

### Données et règles (41 tests)
- [x] Les 15 séquences : ordre, titres, périodes, pages, couleurs, contenus identiques au cahier des charges
- [x] Chaque contenu renvoie à une notion existante ; notions partagées sans doublon (`depuis`, `il-faut`, `devoir`)
- [x] Aucun jeu livré n'est jouable (aucun fichier de jeu fourni)
- [x] Les 7 règles d'accès et leurs priorités (verrou > déblocage ; masqué et non intégré jamais jouables ; `toutOuvrir`)
- [x] Chemins dangereux refusés (`https://…`, `javascript:…`, `/…`, `../…`)
- [x] Recherche « nombres » → les 3 jeux concernés ; insensible aux majuscules et aux accents ; synonymes
- [x] Filtres séquence, notion, catégorie, compétence, type, difficulté, disponibilité ; tris
- [x] Données mal écrites, doublons, image invalide → valeurs par défaut + avertissements
- [x] Passerelle inactive ; validation de l'origine, de la source et du format des messages

### Plateforme dans Chrome (56 tests)
- [x] Accueil : titre, phrase, 3 cartes ; nouveautés et sélection calculées depuis le catalogue ; séquence en classe
- [x] Mon parcours : 15 séquences sur un seul chemin, sans découpage en périodes ; numéro, titre, page, mission, notions, nombre de jeux, état
- [x] Séquence fermée : cadenas + « Cette séquence n'est pas encore ouverte. » + aucun bouton Jouer
- [x] Zone « Boss final » distincte ; séquence sans jeu : état vide
- [x] Aucun nombre de jeux à venir affiché (seulement « Nouveaux jeux bientôt »), dans toutes les vues
- [x] Déblocage exceptionnel fonctionne ; jeu en développement débloqué reste « Bientôt »
- [x] Dans les 4 espaces : aucun lien de lancement vers un jeu verrouillé, bientôt ou masqué
- [x] Je m'entraîne : seulement les jeux accessibles ; notion « Les nombres » ; compétence + notion ; message sans résultat ; Réinitialiser ; lien direct `#/entrainement/heure`
- [x] Tous les jeux : recherche, filtres combinés, compte des résultats, réinitialisation, tris
- [x] Image manquante → vignette générique ; image présente → affichée
- [x] Page de jeu : verrouillé / masqué / en développement → pas de lancement, même par l'adresse `jouer.html?id=…`
- [x] Le jeu n'est chargé qu'au clic sur « Commencer »
- [x] Jeu chargé dans le cadre ; **le clavier fonctionne dans le jeu** (flèches) ; boutons Plein écran et Recommencer présents
- [x] Retour vers FLE ARCADE, à la page d'origine ; paramètre de retour malveillant ignoré
- [x] Fichier de jeu absent → message d'erreur + Réessayer ; mode « lancement direct »
- [x] Clavier : lien d'évitement, menu, focus visible, focus déplacé sur le titre, cartes de séquences accessibles
- [x] Boutons ≥ 44 px ; pas de défilement horizontal en 1366 × 768 ; navigation en bas en 390 px
- [x] Préférence « réduire les animations » respectée
- [x] Aucune requête externe ; aucun cookie ; seul le choix du thème est mémorisé ; aucune erreur JavaScript
- [x] Thèmes : foncé par défaut ; bouton « Clair / Foncé » ; choix retrouvé après rechargement et sur la page de jeu ; thème par défaut lu dans la configuration
- [x] **Contraste mesuré automatiquement sur tous les textes** (fonds unis et semi-transparents) des 6 écrans principaux, dans les deux thèmes : seuils WCAG AA respectés (4,5:1, ou 3:1 pour les grands textes). Les textes posés sur un dégradé ou une image ne sont pas mesurables automatiquement.
- [x] Barre du haut sans chevauchement ni débordement de 1366 à 961 px de large
- [x] Une modification de `jeux.json` apparaît dans toutes les vues et la page de jeu
- [x] JSON invalide → page d'erreur claire ; ouverture par double-clic → explication « serveur local »
- [x] `afficherJeuxEnDeveloppement: false` → fiches « Bientôt » cachées

### Outil de gestion (14 tests)
- [x] Fonctionne ouvert par double-clic (`file://`) ; import des 4 fichiers
- [x] Ajout d'un jeu : validation des erreurs (titre, identifiant en double) ; fiche complète
- [x] « Vu par les élèves » recalculé ; modification d'une fiche ; ouverture des séquences 1 à 6 ; thème par défaut
- [x] Export : noms `jeux.json` / `configuration.json`, JSON valide, contenu correct
- [x] Fichiers exportés déposés dans `data/` → le nouveau jeu apparaît et se lance dans la plateforme

## B. À tester par toi (non testable ici)

- [ ] **Sur un Chromebook d'élève réel** : fluidité des animations et du défilement, temps d'ouverture, lisibilité dans les deux thèmes (l'écran et la lumière de la classe changent beaucoup le rendu).
- [ ] **Polices** : le test automatique ne disposait pas d'Arial Black ni de Trebuchet MS (police de remplacement utilisée). Sur Windows/macOS, elles sont présentes. Sur ChromeOS, elles sont **généralement absentes** : Chrome utilise alors une police de remplacement (comme dans tes jeux). Vérifie que le rendu te convient.
- [ ] **Sur le réseau de l'école** : l'adresse `github.io` n'est pas bloquée.
- [ ] **Depuis Google Classroom** : le lien s'ouvre bien (dans un nouvel onglet).
- [ ] **Plein écran** : le bouton fonctionne sur Chromebook (le test automatique vérifie seulement sa présence) ; touche Échap pour sortir.
- [ ] **Son des jeux** dans le cadre FLE ARCADE (haut-parleurs réels).
- [ ] **Pavé tactile et écran tactile** des Chromebooks.
- [ ] **Chaque vrai jeu** une fois intégré : clavier, son, glisser-déposer, sauvegarde locale du jeu, dans le cadre ET en plein écran.
- [ ] **Publication GitHub Pages** réelle : chemins et majuscules des fichiers.
- [ ] **Lecteur d'écran** (ChromeVox) si un élève en a besoin.
- [ ] **Safari / Firefox** (secondaire) et tablette / smartphone.

## C. Checklist rapide après chaque mise à jour

1. L'accueil s'ouvre (pas de page « Oups »).
2. Les séquences ouvertes affichent « Ouverte » ; les autres un cadenas.
3. Le nouveau jeu apparaît dans sa séquence, dans « Tous les jeux » et dans « Je m'entraîne » (si sa séquence est ouverte).
4. « Jouer » → « Commencer » → le jeu se charge ; le clavier et le son fonctionnent ; « FLE ARCADE » ramène à la plateforme.
5. Un jeu verrouillé n'a de bouton « Jouer » nulle part.
