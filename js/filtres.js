/*
 * FLE ARCADE — filtres.js
 * Recherche, filtres combinables et tris. Fonctions pures, utilisées par
 * « Je m'entraîne » et « Tous les jeux » sur le même catalogue.
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE = racine.FLE || {};
  var U = FLE.utils;

  /** Critères vides (aucun filtre). */
  function criteresVides() {
    return {
      texte: '',
      sequence: null,
      periode: null,
      notion: null,
      categorie: null,
      competence: null,
      type: null,
      difficulte: null,     // id de difficulté, ou « non-renseignee »
      disponibilite: null,  // « disponible », « verrouille », « prochainement »
      seulementJouables: false
    };
  }

  /** Vrai si au moins un critère est actif. */
  function estActif(c) {
    return !!(c.texte && c.texte.trim()) || c.sequence !== null || c.periode !== null || c.notion !== null ||
      c.categorie !== null || c.competence !== null || c.type !== null || c.difficulte !== null || c.disponibilite !== null;
  }

  /**
   * Vérifie si une recherche texte correspond à un texte déjà normalisé.
   * Chaque mot cherché doit être présent (ordre libre). Insensible aux majuscules et aux accents.
   * Les mots très courts (« le », « de »…) sont ignorés pour ne pas tout filtrer.
   */
  var MOTS_VIDES = ['le', 'la', 'les', 'l', 'un', 'une', 'des', 'de', 'du', 'd', 'je', 'veux', 'travailler', 'jeu', 'jeux'];
  function motsRecherche(texte) {
    var mots = U.normaliser(texte).replace(/'/g, ' ').split(' ').filter(Boolean);
    var utiles = mots.filter(function (m) { return MOTS_VIDES.indexOf(m) < 0; });
    // Si la recherche ne contient que des petits mots (« du », « des »…), on les garde.
    return utiles.length ? utiles : mots;
  }
  function correspondTexte(texteNormalise, recherche) {
    var mots = motsRecherche(recherche);
    if (!mots.length) return true;
    var cible = ' ' + texteNormalise.replace(/'/g, ' ') + ' ';
    return mots.every(function (m) {
      // Mot de 1 ou 2 lettres : on cherche le mot entier ; sinon un début de mot suffit (« nombre » trouve « nombres »).
      if (m.length <= 2) return cible.indexOf(' ' + m + ' ') >= 0;
      return cible.indexOf(' ' + m) >= 0;
    });
  }

  /**
   * Applique tous les critères (ET logique entre les critères).
   * @param {Array} jeux  liste de jeux préparés par catalogue.js
   * @param {object} c    critères (voir criteresVides)
   * @param {object} modele modèle du catalogue (pour les catégories de notions)
   */
  function appliquer(jeux, c, modele) {
    c = c || criteresVides();
    return jeux.filter(function (j) {
      if (j.acces.etat === 'masque') return false;
      if (c.seulementJouables && !j.acces.jouable) return false;
      if (c.disponibilite && j.acces.etat !== c.disponibilite) return false;
      if (c.sequence !== null && j.sequencesAssociees.indexOf(c.sequence) < 0) return false;
      if (c.periode !== null && !(j.sequence && j.sequence.periode === c.periode)) return false;
      if (c.notion && j.notions.indexOf(c.notion) < 0) return false;
      if (c.categorie && !j.notions.some(function (n) {
        var no = modele.notionsParId.get(n); return no && no.categorie === c.categorie;
      })) return false;
      if (c.competence && j.competences.indexOf(c.competence) < 0) return false;
      if (c.type && j.type !== c.type) return false;
      if (c.difficulte) {
        // La difficulté du jeu entier compte d'abord ; sinon, celle de ses niveaux.
        if (c.difficulte === 'non-renseignee') {
          if (j.difficulte || j.niveaux.some(function (n) { return n.difficulte; })) return false;
        } else if (j.difficulte ? j.difficulte !== c.difficulte : !j.niveaux.some(function (n) { return n.difficulte === c.difficulte; })) return false;
      }
      if (c.texte && !correspondTexte(j.texteRecherche, c.texte)) return false;
      return true;
    });
  }

  /** Notions dont le nom ou un synonyme correspond à la recherche. */
  function notionsCorrespondantes(notions, recherche) {
    if (!recherche || !recherche.trim()) return notions.slice();
    return notions.filter(function (n) { return correspondTexte(n.texteRecherche, recherche); });
  }

  function ordreDifficulte(j) { return j.difficulteOrdre === null || j.difficulteOrdre === undefined ? 99 : j.difficulteOrdre; }
  function comparerSequence(a, b) {
    var sa = a.sequencePrincipale === null ? 999 : a.sequencePrincipale;
    var sb = b.sequencePrincipale === null ? 999 : b.sequencePrincipale;
    if (sa !== sb) return sa - sb;
    if (a.bossFinal !== b.bossFinal) return a.bossFinal ? 1 : -1; // le boss final à la fin de sa séquence
    var da = ordreDifficulte(a), db = ordreDifficulte(b);
    if (da !== db) return da - db; // du plus facile au plus difficile
    return a.ordre - b.ordre;
  }
  function comparerDifficulte(a, b) {
    var da = ordreDifficulte(a), db = ordreDifficulte(b);
    if (da !== db) return da - db;
    return comparerSequence(a, b);
  }
  function comparerAlpha(a, b) {
    return a.titre.localeCompare(b.titre, 'fr', { sensitivity: 'base' });
  }
  function comparerNouveaute(a, b) {
    if (a.nouveaute !== b.nouveaute) return a.nouveaute ? -1 : 1;
    var da = a.dateAjout || '', db = b.dateAjout || '';
    if (da !== db) return da < db ? 1 : -1; // plus récent d'abord
    return comparerSequence(a, b);
  }

  var TRIS = {
    sequence: { libelle: 'Par séquence', comparer: comparerSequence },
    difficulte: { libelle: 'Du plus facile au plus difficile', comparer: comparerDifficulte },
    alpha: { libelle: 'De A à Z', comparer: comparerAlpha },
    nouveaute: { libelle: 'Nouveautés', comparer: comparerNouveaute }
  };

  /** Renvoie une copie triée. */
  function trier(jeux, mode) {
    var t = TRIS[mode] || TRIS.sequence;
    return jeux.slice().sort(t.comparer);
  }

  FLE.filtres = {
    criteresVides: criteresVides,
    estActif: estActif,
    appliquer: appliquer,
    correspondTexte: correspondTexte,
    notionsCorrespondantes: notionsCorrespondantes,
    trier: trier,
    TRIS: TRIS
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
