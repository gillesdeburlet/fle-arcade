/*
 * Jouons ensemble — config.js
 * Configuration Firebase du jeu en direct (voir docs/JOUONS-ENSEMBLE.md).
 * Ce bloc n'est pas secret : ce sont les règles de la base (regles-firebase.json) qui protègent les données.
 * Tant que « firebase » vaut null, la rubrique affiche « Bientôt ».
 */
window.JE_CONFIG = {
  firebase: {
    apiKey: 'AIzaSyBRiuKcLW86dcwXw38Bn8VrRLy6gOZpaGU',
    authDomain: 'jouons-ensemble-2489c.firebaseapp.com',
    databaseURL: 'https://jouons-ensemble-2489c-default-rtdb.europe-west1.firebasedatabase.app',
    projectId: 'jouons-ensemble-2489c',
    appId: '1:133601259605:web:e92eca89c37567a25da4dc'
    // Pas de « measurementId » : le jeu n'utilise pas Google Analytics.
  }
};
