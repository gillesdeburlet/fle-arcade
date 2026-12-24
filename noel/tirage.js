/* Soirée de Noël : qui écrit à qui (tirage au sort, sans dépendance). */
(function (racine) {
  'use strict';
  function melanger(liste) {
    var a = liste.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /**
   * Donne à chacun une personne différente, jamais soi-même.
   * dejaFait[a][b] vaut true si a a déjà écrit à b. Une paire n'est répétée que s'il est impossible de faire autrement.
   * Rend { auteur: destinataire } ; « complet » dit s'il reste un tour sans répétition.
   */
  function attribuer(ids, dejaFait) {
    var auteurDe = {};
    function placer(a, permis, vus) {
      var choix = melanger(ids);
      for (var i = 0; i < choix.length; i++) {
        var b = choix[i];
        if (b === a || vus[b] || !permis(a, b)) continue;
        vus[b] = true;
        if (!auteurDe[b] || placer(auteurDe[b], permis, vus)) { auteurDe[b] = a; return true; }
      }
      return false;
    }
    function nouveau(a, b) { return !(dejaFait[a] && dejaFait[a][b]); }
    var restants = melanger(ids).filter(function (a) { return !placer(a, nouveau, {}); });
    var complet = !restants.length;
    restants.forEach(function (a) { placer(a, function () { return true; }, {}); });
    var paires = {};
    Object.keys(auteurDe).forEach(function (b) { paires[auteurDe[b]] = b; });
    return { paires: paires, complet: complet };
  }
  racine.Tirage = { melanger: melanger, attribuer: attribuer };
})(typeof window === 'undefined' ? module.exports : window);
