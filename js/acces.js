/*
 * FLE ARCADE — acces.js
 * LE module unique qui décide si un jeu est disponible, verrouillé, bientôt disponible ou masqué.
 * Toutes les pages (Accueil, Mon parcours, Je m'entraîne, Tous les jeux, page de jeu)
 * et l'outil de gestion utilisent ce même fichier.
 *
 * ⚠ Ce verrouillage est PÉDAGOGIQUE, pas un contrôle d'accès sécurisé :
 * les fichiers d'un site statique sont publics. Un élève qui connaît l'adresse
 * directe d'un jeu peut l'ouvrir. Voir docs/SCHEMA-DES-DONNEES.md.
 *
 * ORDRE DES RÈGLES (la première règle qui s'applique gagne) :
 *   1. Jeu inexistant ou sans identifiant ............ MASQUÉ
 *   2. Jeu présent dans « jeuxMasques » ............... MASQUÉ
 *   3. Jeu non intégré (statut ≠ « pret » ou chemin invalide) :
 *        - si « afficherJeuxEnDeveloppement » = false  MASQUÉ
 *        - sinon ..................................... BIENTÔT (prochainement)
 *      → un jeu non intégré n'est JAMAIS jouable, même avec un déblocage exceptionnel ou « toutOuvrir ».
 *   4. Jeu présent dans « jeuxVerrouilles » ........... VERROUILLÉ (même si sa séquence est ouverte)
 *   5. Jeu présent dans « jeuxDebloquesExceptionnellement » DISPONIBLE (même si sa séquence est fermée)
 *   6. Séquence principale ouverte (ou « toutOuvrir ») . DISPONIBLE
 *   7. Sinon .......................................... VERROUILLÉ
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE = racine.FLE || {};

  var ETATS = {
    DISPONIBLE: 'disponible',
    VERROUILLE: 'verrouille',
    BIENTOT: 'prochainement',
    MASQUE: 'masque'
  };

  var STATUTS = ['prevu', 'en-developpement', 'pret'];

  /** Messages courts, en français simple, affichés aux élèves. */
  var MESSAGES = {
    'introuvable': 'Ce jeu n’existe pas.',
    'masque': 'Ce jeu n’est pas disponible.',
    'non-integre': 'Ce jeu arrive bientôt.',
    'verrou-individuel': 'Ce jeu n’est pas encore ouvert.',
    'deblocage-exceptionnel': 'Ce jeu est ouvert.',
    'sequence-ouverte': 'Ce jeu est ouvert.',
    'tout-ouvrir': 'Ce jeu est ouvert.',
    'sequence-fermee': 'Cette séquence n’est pas encore ouverte.'
  };

  function versListeNombres(valeur) {
    if (!Array.isArray(valeur)) return [];
    return valeur.map(function (n) { return parseInt(n, 10); }).filter(function (n) { return !isNaN(n); });
  }

  function versListeTextes(valeur) {
    if (!Array.isArray(valeur)) return [];
    return valeur.filter(function (t) { return typeof t === 'string' && t.trim() !== ''; }).map(function (t) { return t.trim(); });
  }

  function cheminValide(chemin) {
    if (FLE.utils && FLE.utils.cheminRelatifValide) return FLE.utils.cheminRelatifValide(chemin);
    return typeof chemin === 'string' && chemin.trim() !== '' && !/^[a-z][a-z0-9+.-]*:/i.test(chemin.trim());
  }

  /** Nettoie la configuration : valeurs par défaut sûres si un champ manque ou est mal écrit. */
  function normaliserConfiguration(brute) {
    var c = brute && typeof brute === 'object' ? brute : {};
    return {
      schema: c.schema || 1,
      mode: typeof c.mode === 'string' ? c.mode : 'pilote',
      sequencesOuvertes: versListeNombres(c.sequencesOuvertes),
      sequenceEnCours: c.sequenceEnCours === null || c.sequenceEnCours === undefined || c.sequenceEnCours === '' ? null : (parseInt(c.sequenceEnCours, 10) || null),
      jeuxVerrouilles: versListeTextes(c.jeuxVerrouilles),
      jeuxDebloquesExceptionnellement: versListeTextes(c.jeuxDebloquesExceptionnellement),
      jeuxMasques: versListeTextes(c.jeuxMasques),
      toutOuvrir: c.toutOuvrir === true,
      afficherJeuxEnDeveloppement: c.afficherJeuxEnDeveloppement !== false,
      theme: c.theme === 'clair' || c.theme === 'auto' ? c.theme : 'fonce',
      personnages: c.personnages && typeof c.personnages === 'object' ? c.personnages : { kiko: null, kika: null },
      // Fonctions des versions futures : toujours désactivées dans la version 1.0.
      suiviStatistiques: false,
      identification: false,
      classements: false
    };
  }

  /** Un jeu est « intégré » si son statut est « pret » et que son chemin est valide. */
  function estIntegre(jeu) {
    return !!jeu && jeu.statut === 'pret' && cheminValide(jeu.url);
  }

  /**
   * Crée l'objet « règles » à partir de la configuration.
   * @param {object} configurationBrute contenu de data/configuration.json
   */
  function creerRegles(configurationBrute) {
    var config = normaliserConfiguration(configurationBrute);
    var masques = new Set(config.jeuxMasques);
    var verrouilles = new Set(config.jeuxVerrouilles);
    var debloques = new Set(config.jeuxDebloquesExceptionnellement);
    var ouvertes = new Set(config.sequencesOuvertes);

    function sequenceOuverte(numero) {
      if (config.toutOuvrir) return true;
      return ouvertes.has(parseInt(numero, 10));
    }

    function resultat(etat, raison) {
      return { etat: etat, raison: raison, jouable: etat === ETATS.DISPONIBLE, message: MESSAGES[raison] || '' };
    }

    function etatJeu(jeu) {
      if (!jeu || typeof jeu.id !== 'string' || !jeu.id) return resultat(ETATS.MASQUE, 'introuvable');
      if (masques.has(jeu.id)) return resultat(ETATS.MASQUE, 'masque');
      if (!estIntegre(jeu)) {
        return config.afficherJeuxEnDeveloppement ? resultat(ETATS.BIENTOT, 'non-integre') : resultat(ETATS.MASQUE, 'non-integre');
      }
      if (verrouilles.has(jeu.id)) return resultat(ETATS.VERROUILLE, 'verrou-individuel');
      if (debloques.has(jeu.id)) return resultat(ETATS.DISPONIBLE, 'deblocage-exceptionnel');
      if (config.toutOuvrir) return resultat(ETATS.DISPONIBLE, 'tout-ouvrir');
      if (sequenceOuverte(jeu.sequencePrincipale)) return resultat(ETATS.DISPONIBLE, 'sequence-ouverte');
      return resultat(ETATS.VERROUILLE, 'sequence-fermee');
    }

    return {
      configuration: config,
      sequenceOuverte: sequenceOuverte,
      etatJeu: etatJeu,
      estJouable: function (jeu) { return etatJeu(jeu).jouable; },
      estVisible: function (jeu) { return etatJeu(jeu).etat !== ETATS.MASQUE; }
    };
  }

  FLE.acces = {
    ETATS: ETATS,
    STATUTS: STATUTS,
    MESSAGES: MESSAGES,
    creerRegles: creerRegles,
    normaliserConfiguration: normaliserConfiguration,
    estIntegre: estIntegre
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
