/*
 * FLE ARCADE — telephone.js
 * Rubrique « Sur mon téléphone » (#/telephone) : une petite sélection de jeux qui marchent bien
 * sur un téléphone (écran tactile, en portrait).
 * Elle ne contient AUCUN jeu à elle : elle reprend les fiches marquées "telephone": true
 *   - dans data/grammaire.json (jeux de « Grammaire en jeux ») ;
 *   - dans data/jeux.json (catalogue) : ces jeux gardent leurs règles d'accès (verrouillé, bientôt…).
 * Pour ajouter ou retirer un jeu : cocher ou décocher « Proposer sur téléphone » dans l'outil de gestion
 * (catalogue), ou changer "telephone" dans data/grammaire.json.
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE = racine.FLE || {};
  var ADRESSE = '#/telephone';

  function I(n, c) { return FLE.icone(n, c); }

  function vue(modele) {
    // Jeux du catalogue : seulement les fiches visibles et marquées « telephone ».
    var jeuxCatalogue = modele.jeuxVisibles().filter(function (j) { return j.telephone; })
      .sort(function (a, b) {
        // Les jeux jouables d'abord, puis l'ordre du catalogue.
        var ja = a.acces.jouable ? 0 : 1, jb = b.acces.jouable ? 0 : 1;
        return ja !== jb ? ja - jb : a.ordre - b.ordre;
      });

    var html = '<header class="entete-page">' +
      '<h1 tabindex="-1">' + I('smartphone') + 'Sur mon téléphone</h1>' +
      '<p>Des jeux choisis pour bien marcher sur un téléphone : tiens-le droit et joue avec le doigt.</p>' +
    '</header>' +
    '<section class="section" aria-labelledby="t-tel-grammaire">' +
      '<h2 class="titre-section" id="t-tel-grammaire">' + I('grammaire') + 'Grammaire en jeux</h2>' +
      '<div id="telephone-grammaire"><div class="chargement-page" role="status"><span class="roue" aria-hidden="true"></span><span>Chargement…</span></div></div>' +
    '</section>';

    if (jeuxCatalogue.length) {
      html += '<section class="section" aria-labelledby="t-tel-jeux">' +
        '<h2 class="titre-section" id="t-tel-jeux">' + I('manette') + 'D’autres jeux</h2>' +
        FLE.composants.grilleJeux(jeuxCatalogue, modele) +
      '</section>';
    }

    html += '<p class="note-telephone">' + I('info') +
      '<span>Astuce : ajoute FLE ARCADE à l’écran d’accueil de ton téléphone pour l’ouvrir comme une application.</span></p>';

    function apres(racineVue) {
      var zone = racineVue.querySelector('#telephone-grammaire');
      FLE.grammaire.charger('data/').then(function (jeux) {
        var choisis = jeux.filter(function (j) { return j.telephone; });
        zone.innerHTML = choisis.length
          ? '<div class="grille-jeux">' + choisis.map(function (j) { return FLE.grammaire.carte(j, ADRESSE); }).join('') + '</div>'
          : FLE.composants.etatVide('manette', 'Pas encore de jeu de grammaire sur téléphone.', 'Reviens bientôt !');
      }).catch(function (err) {
        if (racine.console) console.error('[FLE ARCADE]', err);
        zone.innerHTML = FLE.composants.etatVide('alerte', 'Les jeux de grammaire ne peuvent pas s’afficher.', 'Réessaie dans un moment.');
      });
    }

    return { titre: 'Sur mon téléphone', html: html, apres: apres };
  }

  FLE.telephone = { vue: vue };
})(typeof globalThis !== 'undefined' ? globalThis : window);
