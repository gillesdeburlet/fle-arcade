/*
 * FLE ARCADE — utils.js
 * Petites fonctions partagées par toutes les pages (et par l'outil de gestion).
 * Script classique (sans module) : il fonctionne aussi lorsqu'on ouvre un fichier en double-cliquant dessus.
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE = racine.FLE || {};

  /** Échappe un texte avant de l'insérer dans du HTML (protection contre les erreurs de saisie). */
  function echapper(texte) {
    if (texte === null || texte === undefined) return '';
    return String(texte)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Normalise un texte pour la recherche : minuscules, sans accents,
   * apostrophes unifiées, espaces simplifiés. « Être » → « etre ».
   */
  function normaliser(texte) {
    if (texte === null || texte === undefined) return '';
    return String(texte)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/[…]/g, '...')
      .replace(/[^a-z0-9' -]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Vérifie qu'un chemin est relatif et reste dans le site :
   * « jeux/kika-run/index.html » est accepté ;
   * « https://… », « /jeux/… », « ../… » ou « javascript:… » sont refusés.
   */
  function cheminRelatifValide(chemin) {
    if (typeof chemin !== 'string') return false;
    var c = chemin.trim();
    if (!c) return false;
    if (/^[a-z][a-z0-9+.-]*:/i.test(c)) return false; // protocole (http:, javascript:, data:…)
    if (c.charAt(0) === '/' || c.charAt(0) === '\\') return false; // chemin absolu
    if (/(^|[\/\\])\.\.([\/\\]|$)/.test(c)) return false; // remonte hors du site
    if (/[<>"'\s]/.test(c.replace(/ /g, ''))) return false;
    return true;
  }

  /** Identifiant stable : lettres minuscules sans accents, chiffres et tirets. */
  function identifiantValide(id) {
    return typeof id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
  }

  /** Transforme un titre en identifiant : « Kika à la piscine » → « kika-a-la-piscine ». */
  function versIdentifiant(texte) {
    return normaliser(texte).replace(/'/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  /** Accord simple : pluriel(2, 'jeu', 'jeux') → « 2 jeux ». */
  function pluriel(n, singulier, plurielForme) {
    return n + ' ' + (n > 1 ? (plurielForme || singulier + 's') : singulier);
  }

  FLE.utils = {
    echapper: echapper,
    normaliser: normaliser,
    cheminRelatifValide: cheminRelatifValide,
    identifiantValide: identifiantValide,
    versIdentifiant: versIdentifiant,
    pluriel: pluriel
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
