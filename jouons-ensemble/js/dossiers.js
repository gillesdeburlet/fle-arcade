/*
 * Jouons ensemble — dossiers.js
 * Range les quiz de la page du professeur en dossiers.
 *  - Dossiers automatiques : un par séquence du manuel, puis « Grammaire générale » et « Autres quiz ».
 *  - Dossiers du professeur : leurs noms sont gardés dans chaque quiz (banques/<id>/dossiers).
 *    Le quiz reste aussi dans son dossier automatique : supprimer un dossier ne supprime jamais un quiz.
 */
(function (racine) {
  'use strict';
  var JE = racine.JE = racine.JE || {};

  // Quiz sans numéro de séquence dans leur titre. 0 = grammaire générale.
  var PLACES = {
    'prepositions-lieu': 6, 'partitifs': 3, 'passe-compose': 7, 'demonstratifs': 9, 'possessifs': 10, 'etre-avoir': 1, 'gram-pays': 1,
    'pronoms-sujets': 0, 'verbes-pronominaux': 0, 'negation': 0, 'gram-verbes-er': 0, 'gram-articles': 0
  };
  var SEQUENCE = /^Séquence (\d+)\s*[·:–-]\s*/;

  /** Le numéro de séquence d'un quiz, 0 pour la grammaire générale, null si on ne sait pas. */
  JE.sequenceDuQuiz = function (id, b) {
    var m = SEQUENCE.exec(b.titre);
    if (m) return Number(m[1]);
    return Object.prototype.hasOwnProperty.call(PLACES, id) ? PLACES[id] : null;
  };
  JE.titreCourt = function (b) { return String(b.titre).replace(SEQUENCE, ''); };
  JE.estVocabulaire = function (id) { return /^voc-/.test(id); };
  /** Les dossiers du professeur où se trouve un quiz. */
  JE.dossiersDuQuiz = function (b) {
    return Object.values(b.dossiers || {}).filter(function (n) { return typeof n === 'string' && n; });
  };

  /**
   * Tous les dossiers non vides, dans l'ordre d'affichage : ceux du professeur, les séquences, le reste.
   * @param {object} banques  @param {object[]} sequences data/sequences.json (peut être vide)
   * @returns {{cle:string, nom:string, titre:string, couleur:string, perso:boolean, ids:string[]}[]}
   */
  JE.rangerEnDossiers = function (banques, sequences) {
    var tous = {};
    function ajouter(cle, id, infos) { (tous[cle] = tous[cle] || Object.assign({ cle: cle, titre: '', couleur: '', perso: false, ids: [] }, infos)).ids.push(id); }
    Object.keys(banques).sort(function (a, b) {
      return String(banques[a].titre).localeCompare(String(banques[b].titre), 'fr', { numeric: true });
    }).forEach(function (id) {
      var b = banques[id], n = JE.sequenceDuQuiz(id, b);
      JE.dossiersDuQuiz(b).forEach(function (nom) { ajouter('perso:' + nom, id, { nom: nom, perso: true, ordre: -1 }); });
      if (n) {
        var s = (sequences || []).filter(function (x) { return x.numero === n; })[0] || {};
        ajouter('seq:' + n, id, { nom: 'Séquence ' + n, titre: s.titre || '', couleur: s.couleur || '', ordre: n });
      } else if (n === 0) ajouter('generale', id, { nom: 'Grammaire générale', ordre: 1000 });
      else ajouter('autres', id, { nom: 'Autres quiz', ordre: 1001 });
    });
    return Object.keys(tous).map(function (c) { return tous[c]; }).sort(function (a, b) {
      return a.ordre - b.ordre || a.nom.localeCompare(b.nom, 'fr', { numeric: true });
    });
  };

  /**
   * Ce qu'il faut écrire dans « banques » pour enregistrer un dossier du professeur.
   * @param {string|null} ancien nom actuel (null : nouveau dossier)
   * @param {string|null} nouveau nom voulu (null : supprimer le dossier)
   * @param {string[]} ids quiz du dossier
   */
  JE.changementsDossier = function (banques, ancien, nouveau, ids) {
    var v = {};
    Object.keys(banques).forEach(function (id) {
      var avant = JE.dossiersDuQuiz(banques[id]);
      var apres = avant.filter(function (n) { return n !== ancien && n !== nouveau; });
      if (nouveau !== null && ids.indexOf(id) >= 0) apres.push(nouveau);
      if (apres.slice().sort().join('\n') !== avant.slice().sort().join('\n')) v[id + '/dossiers'] = apres.length ? apres : null;
    });
    return v;
  };
})(window);
