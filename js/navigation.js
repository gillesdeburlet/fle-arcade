/*
 * FLE ARCADE — navigation.js
 * Navigation entre les quatre espaces, avec des adresses en « # » :
 *   #/                  Accueil
 *   #/parcours          Mon parcours
 *   #/parcours/5        Séquence 5
 *   #/entrainement      Je m'entraîne
 *   #/entrainement/heure   Je m'entraîne, notion « heure » déjà choisie
 *   #/jeux              Tous les jeux
 *   #/grammaire         Grammaire en jeux (rubrique à part, data/grammaire.json)
 *   #/telephone         Sur mon téléphone (jeux marqués « telephone » dans les deux fichiers)
 * Les adresses en « # » fonctionnent sur GitHub Pages, même dans un sous-dossier.
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE = racine.FLE || {};

  var ROUTES = [
    { motif: /^\/?$/, espace: 'accueil', vue: function (m) { return FLE.vues.accueil(m); } },
    { motif: /^\/parcours\/?$/, espace: 'parcours', vue: function (m) { return FLE.vues.parcours(m); } },
    { motif: /^\/parcours\/(\d+)\/?$/, espace: 'parcours', vue: function (m, p) { return FLE.vues.sequence(m, parseInt(p[1], 10)); } },
    { motif: /^\/entrainement\/?$/, espace: 'entrainement', vue: function (m) { return FLE.vues.entrainement(m, null); } },
    { motif: /^\/entrainement\/([a-z0-9-]+)\/?$/, espace: 'entrainement', vue: function (m, p) { return FLE.vues.entrainement(m, p[1]); } },
    { motif: /^\/jeux\/?$/, espace: 'jeux', vue: function (m) { return FLE.vues.bibliotheque(m); } },
    { motif: /^\/grammaire\/?$/, espace: 'grammaire', vue: function () { return FLE.grammaire.vue(); } },
    { motif: /^\/telephone\/?$/, espace: 'telephone', vue: function (m) { return FLE.telephone.vue(m); } }
  ];

  var etat = { modele: null, conteneur: null, premiereVue: true };

  function cheminActuel() {
    var h = racine.location.hash || '';
    return h.replace(/^#/, '').split('?')[0] || '/';
  }

  function marquerEspaceActif(espace) {
    document.querySelectorAll('[data-espace]').forEach(function (lien) {
      if (lien.dataset.espace === espace) lien.setAttribute('aria-current', 'page');
      else lien.removeAttribute('aria-current');
    });
  }

  function afficher() {
    var chemin = cheminActuel();
    var route = null, params = null;
    for (var i = 0; i < ROUTES.length; i++) {
      params = chemin.match(ROUTES[i].motif);
      if (params) { route = ROUTES[i]; break; }
    }
    var vue = route ? route.vue(etat.modele, params) : FLE.vues.introuvable();
    marquerEspaceActif(route ? route.espace : null);

    // Chaque vue reçoit un élément neuf : ses écouteurs disparaissent avec elle quand on change de page.
    var elementVue = document.createElement('div');
    elementVue.className = 'vue';
    elementVue.innerHTML = vue.html;
    etat.conteneur.replaceChildren(elementVue);
    document.title = (vue.titre && vue.titre !== 'Accueil' ? vue.titre + ' · ' : '') + 'FLE ARCADE';
    if (typeof vue.apres === 'function') vue.apres(elementVue);

    // Après un changement de page : retour en haut et focus sur le titre (clavier, lecteurs d'écran).
    if (!etat.premiereVue) {
      racine.scrollTo(0, 0);
      var titre = etat.conteneur.querySelector('h1, [role="heading"][aria-level="1"]');
      if (titre) titre.focus({ preventScroll: true });
    }
    etat.premiereVue = false;
  }

  /**
   * Démarre la navigation.
   * @param {object} modele    modèle du catalogue
   * @param {Element} conteneur zone principale de la page
   */
  function demarrer(modele, conteneur) {
    etat.modele = modele;
    etat.conteneur = conteneur;
    racine.addEventListener('hashchange', afficher);
    afficher();
  }

  FLE.navigation = { demarrer: demarrer, afficher: afficher, ROUTES: ROUTES };
})(typeof globalThis !== 'undefined' ? globalThis : window);
