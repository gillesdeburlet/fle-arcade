/*
 * FLE ARCADE — app.js
 * Démarrage de la plateforme (index.html) : charge le catalogue puis lance la navigation.
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE;

  function remplirBarre(modele) {
    // Pilule « En classe : S5 » dans la barre de navigation (si une séquence est mise en avant).
    var zone = document.getElementById('pilule-en-cours');
    var seq = modele.sequenceEnCours();
    if (zone && seq) {
      zone.innerHTML = '<a class="pilule pilule-encours c-' + FLE.utils.echapper(seq.couleur) + '" href="#/parcours/' + seq.numero + '">' +
        FLE.icone('ecole') + '<span>En classe : <b>S' + seq.numero + '</b></span></a>';
    }
  }

  function demarrer() {
    var conteneur = document.getElementById('contenu');
    FLE.catalogue.charger('data/')
      .then(function (modele) {
        FLE.modele = modele;
        if (FLE.theme) FLE.theme.definirDefaut(modele.configuration.theme);
        if (modele.avertissements.length && racine.console) {
          console.warn('[FLE ARCADE] Points à vérifier dans le catalogue :\n- ' + modele.avertissements.join('\n- '));
        }
        // Passerelle avec les jeux : inactive en version 1.0 (aucune collecte).
        if (FLE.passerelle) FLE.passerelle.initialiser(modele.configuration);
        remplirBarre(modele);
        FLE.navigation.demarrer(modele, conteneur);
        document.documentElement.classList.add('est-pret');
      })
      .catch(function (erreur) {
        if (racine.console) console.error('[FLE ARCADE]', erreur);
        var vue = FLE.vues.erreurChargement(erreur);
        conteneur.innerHTML = vue.html;
        document.title = 'Erreur · FLE ARCADE';
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})(window);
