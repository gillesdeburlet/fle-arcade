# Jouons ensemble (quiz en direct)

Le professeur lance une partie au tableau. Les élèves entrent un code sur leur téléphone et répondent.

| Page | Pour qui | Adresse |
|---|---|---|
| `jouons-ensemble/` | Élèves : code, pseudo, réponses. Aucun bouton pour lancer une partie. | carte « Jouons ensemble » de l'accueil, ou QR code |
| `jouons-ensemble/prof.html` | Professeur : connexion Google, lancement, tableau, bilan | à garder en favori (aucun lien dans le site) |

## Qui peut faire quoi

La page du professeur est publique, mais les **règles de Firebase** (`jouons-ensemble/regles-firebase.json`) refusent tout autre compte Google que celui du professeur.

- **Professeur** : tout lire, tout écrire.
- **Élève** : lire la question en cours (sans la réponse), créer son pseudo, répondre une seule fois par question pendant qu'elle est ouverte, lire son propre score.

⚠ Dans ce dépôt public, les règles contiennent `ADRESSE-GOOGLE-DU-PROFESSEUR`. La vraie adresse se met seulement dans la console Firebase.
⚠ Le dépôt est public : **ne jamais y déposer un fichier de questions**, il contient les réponses. Il s'ajoute depuis la page du professeur (« Ajouter des fichiers de questions », plusieurs à la fois si besoin).

## Installation

1. Créer un projet Firebase (formule gratuite Spark) et une **Realtime Database** (mode verrouillé, Belgique `europe-west1`).
2. **Authentication** : activer « Google » et « Anonyme » ; ajouter `gillesdeburlet.github.io` aux domaines autorisés.
3. Coller les règles dans Realtime Database > Règles, avec l'adresse Google du professeur à la place de `ADRESSE-GOOGLE-DU-PROFESSEUR` (4 fois), puis publier.
4. Enregistrer une application Web et copier `firebaseConfig` (avec `databaseURL`) dans `jouons-ensemble/config.js`.

## Format d'un fichier de questions

```json
{
  "format": "jouons-ensemble",
  "id": "exemple",
  "titre": "Exemple",
  "niveau": "A1",
  "questions": [
    { "type": "choix", "consigne": "…", "scene": { "fond": "ville", "objets": [["arbre", 240, 250, 1]] }, "choix": ["…", "…"], "bonne": 0, "explication": "facultatif" },
    { "type": "vraifaux", "consigne": "Vrai ou faux ?", "phrase": "…", "bonne": 1 },
    { "type": "images", "consigne": "Lis la phrase et choisis la bonne image.", "phrase": "…", "scenes": [{ "fond": "maison", "objets": [] }, { "fond": "ville", "objets": [] }], "bonne": 0 },
    { "type": "ordre", "consigne": "Remets en ordre.", "mots": ["Le bus", "est", "là."], "melange": [2, 0, 1] }
  ]
}
```

- Plusieurs séries dans un seul fichier : `{ "format": "jouons-ensemble-lot", "series": [ … ] }`.
- `bonne` commence à 0. Pour `vraifaux` : 0 = vrai, 1 = faux.
- Tout est à l'écrit : pas de question orale (choix du professeur). Une ancienne question « ecoute » est affichée à l'écrit.
- `melange` : l'ordre d'affichage des mots.
- `scene` : objets `[nom, x, y du sol, taille]` sur une image de 480 × 300 ; le dernier est devant. Noms et fonds : voir `js/scenes.js`.

## Dossiers de la page du professeur

- Rangement automatique (`js/dossiers.js`) : un titre qui commence par « Séquence N · » va dans le dossier de cette séquence. Les quiz sans numéro sont placés par leur `id` (table `PLACES`) ; un `id` inconnu va dans « Autres quiz ».
- « Nouveau dossier » : le professeur réunit les quiz de son choix. Le quiz reste aussi dans sa séquence, et supprimer un dossier n'efface aucun quiz.
- Les noms de ces dossiers sont gardés dans Firebase, dans `banques/<id>/dossiers`. Les règles Firebase ne changent pas.

## Points et données

- Bonne réponse : 100 points ; avec le bonus de vitesse, jusqu'à 50 de plus.
- « Terminer et effacer la partie » supprime pseudos, réponses et scores. Une partie oubliée est supprimée à l'ouverture suivante de la page du professeur, si elle a plus d'un jour. Firebase garde un identifiant technique anonyme par appareil (Authentication > Utilisateurs), sans pseudo.

## Bibliothèques incluses

`vendor/firebase.js` (Firebase JS SDK 13.5.1, app + auth + database, regroupés avec esbuild) et `vendor/qrcode.js` (qrcode-generator 2.0.4).
