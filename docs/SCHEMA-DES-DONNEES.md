# Schéma des données

Les quatre fichiers de `data/` sont la **seule source** des contenus affichés. Toutes les vues sont générées à partir d'eux.
Les identifiants (`id`) sont **stables** : une fois publiés, ne les modifie plus (ils servent dans les liens, les filtres et la configuration).
Format des identifiants : minuscules sans accents, chiffres, tirets — ex. `articles-partitifs`.

---

## `data/jeux.json`

```json
{
  "schema": 1,
  "types": [ { "id": "runner", "libelle": "Runner", "icone": "course" } ],
  "jeux": [ { …fiche… } ]
}
```

### Fiche d'un jeu

| Champ | Type | Obligatoire | Rôle |
|---|---|---|---|
| `id` | texte | oui | Identifiant unique et stable. Nom conseillé du dossier `jeux/<id>/`. |
| `titre` | texte | oui | Nom affiché. |
| `description` | texte | non | Une phrase courte en français simple. |
| `sequencePrincipale` | nombre 1-15 | oui | Séquence qui **décide de l'ouverture** du jeu. |
| `sequencesAssociees` | liste de nombres | non | Séquences où le jeu apparaît aussi (la principale est ajoutée automatiquement). |
| `notions` | liste d'id | non | Identifiants de `notions.json`. Plusieurs notions possibles. |
| `competences` | liste d'id | non | `comprehension-orale`, `comprehension-ecrite`, `production-orale`, `production-ecrite`. |
| `niveaux` | liste | non | `{ "id": "0-20", "titre": "De 0 à 20", "difficulte": "facile" }`. `difficulte` : `facile`, `moyen`, `difficile` ou `null`. Liste vide = niveaux inconnus (rien n'est affiché). |
| `difficulte` | `facile` / `moyen` / `difficile` ou `null` | non | Difficulté du **jeu entier** : étoiles sur la carte (★ à ★★★), filtre « Difficulté », tri « Du plus facile au plus difficile », et ordre des jeux dans une séquence (facile → difficile, boss final toujours en dernier). |
| `type` | id | non | Un `id` de la liste `types`. |
| `image` | chemin ou `null` | non | Vignette (chemin relatif). Absente ou introuvable → vignette générique. |
| `url` | chemin | oui si « pret » | Fichier HTML du jeu, relatif à la racine : `jeux/kika-run/index.html`. Refusé s'il commence par `http`, `/` ou contient `..`. |
| `lancement` | `iframe` / `direct` | non (`iframe`) | `iframe` : le jeu s'ouvre dans FLE ARCADE. `direct` : le jeu s'ouvre seul, sur toute la page. |
| `statut` | `prevu` / `en-developpement` / `pret` | oui | Statut de **développement**. Seul `pret` (= intégré et testé) peut être joué. |
| `bossFinal` | booléen | non | Affiché dans la zone « Boss final » de la séquence. |
| `nouveaute` | booléen | non | Étiquette « Nouveau » et section « Nouveaux jeux » de l'accueil. |
| `telephone` | booléen | non | `true` : le jeu apparaît aussi dans « Sur mon téléphone » (`#/telephone`), avec ses règles d'accès habituelles. Absent = `false`. |
| `dateAjout` | `AAAA-MM-JJ` ou `null` | non | Tri « Nouveautés ». |

Champs inconnus : ils sont ignorés par la plateforme et conservés par l'outil de gestion.

### Cas particuliers gérés

| Situation | Comportement |
|---|---|
| Image manquante ou introuvable | Vignette générique : couleur de la séquence + pictogramme du type. |
| Niveaux non renseignés | La ligne des niveaux n'est pas affichée ; filtre « Difficulté : Non précisée ». |
| Séquence sans jeu | Carte « Pas encore de jeu » et page de séquence avec un état vide. |
| Fiche en développement | Étiquette « Bientôt », pas de bouton « Jouer ». |
| Fichier de jeu absent sur le serveur | Message « Le jeu ne peut pas être chargé » + bouton Réessayer. |
| Erreur dans un fichier JSON | Page « Oups ! » pour l'élève + détail du fichier fautif pour le professeur. |
| Identifiant en double, notion inconnue, statut inconnu | La fiche est corrigée au mieux ; un avertissement est affiché dans la console du navigateur et dans l'onglet « Exporter » de l'outil. |

## `data/sequences.json`

```json
{
  "periodes": [ { "numero": 1, "titre": "Période 1" } ],
  "sequences": [
    {
      "numero": 1, "titre": "Je me présente", "periode": 1, "page": 4, "couleur": "corail",
      "mission": "Me présenter à la classe et remplir ma fiche d'élève.",
      "contenus": [ { "texte": "Les nombres", "notion": "nombres" } ]
    }
  ]
}
```

- `couleur` : `corail`, `violet`, `turquoise`, `ocre`, `vert`, `marine`.
- `periodes` et `periode` : conservés dans les données (conformes au manuel) mais **non affichés** : la plateforme présente les 15 séquences sans découpage en périodes. Ils pourront resservir plus tard sans rien ressaisir.
- `contenus[].texte` : texte exact du manuel ; `contenus[].notion` : identifiant de `notions.json` (lien vers « Je m'entraîne »).
- Une même notion peut apparaître dans plusieurs séquences (ex. `depuis` en 8 et 12) : il n'y a pas de doublon dans la recherche.

## `data/notions.json`

- `categories` : Grammaire, Conjugaison, Vocabulaire, Actes de parole, Stratégies.
- `competences` : les quatre compétences, avec un verbe d'action (« Écouter », « Lire », « Parler », « Écrire »).
- `difficultes` : Facile, Moyen, Difficile.
- `notions` : `{ "id", "libelle", "categorie", "synonymes": [] }`. Les **synonymes** élargissent la recherche (ex. « partitif », « du », « de la » trouvent `articles-partitifs`). Les séquences d'une notion sont calculées automatiquement.

La recherche ignore les majuscules et les accents (« etre » = « Être »).

## `data/configuration.json`

```json
{
  "mode": "pilote",
  "sequencesOuvertes": [1, 2, 3, 4, 5],
  "sequenceEnCours": 5,
  "jeuxVerrouilles": [],
  "jeuxDebloquesExceptionnellement": [],
  "jeuxMasques": [],
  "toutOuvrir": false,
  "afficherJeuxEnDeveloppement": true,
  "theme": "fonce",
  "personnages": { "kiko": null, "kika": null },
  "suiviStatistiques": false,
  "identification": false,
  "classements": false
}
```

| Champ | Rôle |
|---|---|
| `sequencesOuvertes` | Séquences dont les jeux « prêts » sont jouables. |
| `sequenceEnCours` | Séquence mise en avant sur l'accueil (`null` = la dernière séquence ouverte). |
| `jeuxVerrouilles` | Identifiants de jeux fermés individuellement. |
| `jeuxDebloquesExceptionnellement` | Identifiants de jeux ouverts même si leur séquence est fermée. |
| `jeuxMasques` | Identifiants de jeux invisibles pour les élèves. |
| `toutOuvrir` | Ouvre toutes les séquences. |
| `afficherJeuxEnDeveloppement` | `false` = les fiches non « prêtes » sont cachées au lieu d'afficher « Bientôt ». |
| `theme` | Thème par défaut : `fonce`, `clair` ou `auto` (suit le réglage clair/foncé de l'ordinateur). Si l'élève a choisi lui-même avec le bouton « Clair / Foncé », son choix l'emporte sur cet appareil. |
| `personnages` | Chemins des illustrations de Kiko et Kika (accueil). |
| `suiviStatistiques`, `identification`, `classements` | Réservés aux versions futures. **Toujours ignorés en 1.0** (forcés à `false`). |

## Ordre des règles d'accès (priorités)

Calculé par **un seul module**, `js/acces.js`, utilisé par toutes les pages et par l'outil de gestion.
La **première** règle qui s'applique décide :

| # | Règle | Résultat |
|---|---|---|
| 1 | Fiche inexistante | Masqué |
| 2 | Jeu dans `jeuxMasques` | **Masqué** |
| 3 | Jeu non intégré (`statut` ≠ `pret`, ou chemin invalide) | **Bientôt** (ou Masqué si `afficherJeuxEnDeveloppement` = `false`) |
| 4 | Jeu dans `jeuxVerrouilles` | **Verrouillé** |
| 5 | Jeu dans `jeuxDebloquesExceptionnellement` | **Disponible** |
| 6 | Séquence principale ouverte, ou `toutOuvrir` | **Disponible** |
| 7 | Sinon | **Verrouillé** |

Conséquences :
- un jeu masqué ou non intégré ne devient **jamais** jouable, même avec un déblocage exceptionnel ou `toutOuvrir` ;
- un verrou individuel l'emporte sur un déblocage exceptionnel et sur `toutOuvrir` ;
- c'est la **séquence principale** qui compte : un jeu associé à une séquence ouverte mais dont la séquence principale est fermée reste verrouillé partout ;
- les mêmes règles s'appliquent dans Accueil, Mon parcours, Je m'entraîne, Tous les jeux et sur la page `jouer.html` (qui vérifie encore l'accès avant de charger le jeu).

**Rappel :** ce verrouillage est pédagogique. Les fichiers d'un site statique sont publics ; l'adresse directe d'un jeu reste accessible.

## Adresses utiles

| Adresse | Page |
|---|---|
| `index.html#/` | Accueil |
| `index.html#/parcours` | Mon parcours |
| `index.html#/parcours/5` | Séquence 5 |
| `index.html#/entrainement` | Je m'entraîne |
| `index.html#/entrainement/nombres` | Je m'entraîne, notion « nombres » choisie |
| `index.html#/jeux` | Tous les jeux |
| `index.html#/grammaire` | Grammaire en jeux |
| `index.html#/telephone` | Sur mon téléphone (lien à donner aux élèves qui jouent sur téléphone) |
| `jouer.html?id=kika-run` | Page du jeu « kika-run » |
