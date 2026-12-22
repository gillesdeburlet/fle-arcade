/*
 * FLE ARCADE — sw.js (service worker)
 * Rôle : permettre d'installer le site sur un téléphone et de rouvrir hors connexion
 * ce qui a déjà été ouvert une fois.
 *
 * Stratégie « réseau d'abord » : avec Internet, l'élève voit TOUJOURS la dernière version publiée
 * (une mise à jour sur GitHub Pages est visible tout de suite, comme avant).
 * Sans Internet (ou si le réseau ne répond pas en quelques secondes), la copie gardée sur l'appareil est utilisée.
 *
 * Pour vider toutes les copies chez les élèves, il suffit d'augmenter VERSION ci-dessous.
 */
'use strict';

var VERSION = 'fle-arcade-v1';
var DELAI_RESEAU = 6000; // millisecondes avant d'essayer la copie gardée

// Le minimum pour que la plateforme s'ouvre hors connexion.
var A_GARDER = [
  './',
  'index.html',
  'jouer.html',
  'manifest.webmanifest',
  'assets/icones/favicon.svg',
  'assets/icones/icone-192.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION)
      .then(function (cache) { return cache.addAll(A_GARDER); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (noms) {
      return Promise.all(noms.filter(function (n) { return n !== VERSION; }).map(function (n) { return caches.delete(n); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function garder(requete, reponse) {
  // On ne garde que les réponses complètes du site lui-même.
  if (reponse && reponse.ok && reponse.type === 'basic') {
    var copie = reponse.clone();
    caches.open(VERSION).then(function (cache) { cache.put(requete, copie); });
  }
  return reponse;
}

function copieGardee(requete) {
  var page = requete.mode === 'navigate';
  // Pour une page (ex. jouer.html?grammaire=…), les paramètres sont lus par la page : on ignore la partie « ?… ».
  return caches.match(requete, { ignoreSearch: page }).then(function (r) {
    return r || (page ? caches.match('index.html') : undefined);
  });
}

self.addEventListener('fetch', function (event) {
  var requete = event.request;
  if (requete.method !== 'GET') return;
  if (new URL(requete.url).origin !== self.location.origin) return; // rien d'extérieur au site
  if (requete.headers.has('range')) return; // sons et vidéos lus par morceaux : laissés au navigateur

  event.respondWith(new Promise(function (resoudre, rejeter) {
    var fini = false;
    function repondre(r) { if (!fini && r) { fini = true; resoudre(r); } }

    var reseau = fetch(requete).then(function (r) { return garder(requete, r); });

    // Réseau trop lent : on essaie la copie gardée (si elle existe), le réseau continue en arrière-plan.
    var minuteur = setTimeout(function () { copieGardee(requete).then(repondre); }, DELAI_RESEAU);

    reseau.then(function (r) { clearTimeout(minuteur); repondre(r); }, function () {
      clearTimeout(minuteur);
      copieGardee(requete).then(function (r) {
        if (r) repondre(r);
        else if (!fini) { fini = true; rejeter(new TypeError('Hors connexion')); }
      });
    });
  }));
});
