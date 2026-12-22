/*
 * FLE ARCADE — pwa.js
 * Rend le site « installable » (ajout à l'écran d'accueil d'un téléphone) et lui permet
 * de rouvrir hors connexion les pages et les jeux déjà ouverts une fois.
 * Le travail est fait par sw.js (à la racine du site). Rien n'est collecté.
 */
(function (racine) {
  'use strict';
  if (!('serviceWorker' in racine.navigator)) return;
  // Les « service workers » ne marchent qu'en https (GitHub Pages) ou sur l'ordinateur (localhost).
  var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(racine.location.hostname);
  if (racine.location.protocol !== 'https:' && !local) return;
  racine.addEventListener('load', function () {
    racine.navigator.serviceWorker.register('sw.js').catch(function (err) {
      if (racine.console) console.warn('[FLE ARCADE] Mode hors connexion indisponible :', err);
    });
  });
})(window);
