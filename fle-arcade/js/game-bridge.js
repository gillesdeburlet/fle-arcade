/*
 * FLE ARCADE — game-bridge.js (« passerelle » entre les jeux et la plateforme)
 *
 * ⚠ VERSION 1.0 : CE MODULE EST INACTIF.
 *   - aucun écouteur de messages n'est installé ;
 *   - aucun événement n'est transmis, collecté, journalisé ni conservé.
 * Il définit seulement une CONVENTION (noms d'événements, format, règles de validation)
 * pour adapter les jeux plus tard (versions 3.0 et suivantes). Voir docs/PASSERELLE-JEUX.md.
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE = racine.FLE || {};

  /** Version du format des messages. */
  var VERSION_PROTOCOLE = 1;

  /** Valeur du champ « source » des messages envoyés par un jeu. */
  var SOURCE_JEU = 'fle-arcade-jeu';

  /** Types d'événements standardisés. */
  var EVENEMENTS = {
    DEBUT_PARTIE: 'partie:debut',          // { niveau, mode }
    REPONSE: 'reponse',                     // { question, reponse, notion }
    BONNE_REPONSE: 'reponse:bonne',         // { question, notion }
    MAUVAISE_REPONSE: 'reponse:mauvaise',   // { question, reponseDonnee, reponseAttendue, notion }
    INDICE: 'indice',                       // { question }
    CHANGEMENT_NIVEAU: 'niveau:changement', // { depuis, vers }
    FIN_PARTIE: 'partie:fin'                // { resume } (voir CHAMPS_RESUME)
  };
  var TYPES_VALIDES = Object.keys(EVENEMENTS).map(function (k) { return EVENEMENTS[k]; });

  /** Champs d'un résumé de partie (envoyé avec « partie:fin »). */
  var CHAMPS_RESUME = {
    jeu: 'string',              // identifiant du jeu (= id dans jeux.json)
    niveau: 'string',           // identifiant du niveau
    versionJeu: 'string',       // version du jeu, ex. « 1.2 »
    mode: 'string',             // mode de jeu, ex. « entrainement »
    score: 'number',
    bonnesReponses: 'number',
    reponsesEvaluees: 'number',
    dureeSecondes: 'number',
    indicesUtilises: 'number',
    notions: 'array'            // identifiants de notions (notions.json)
  };

  var TAILLE_MAX = 10000; // caractères : un message plus long est refusé

  function estObjet(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }

  /**
   * Vérifie un résumé de partie. Ne conserve rien : renvoie seulement un diagnostic.
   */
  function validerResume(resume) {
    if (!estObjet(resume)) return { valide: false, raison: 'Le résumé doit être un objet.' };
    var erreurs = [];
    Object.keys(CHAMPS_RESUME).forEach(function (champ) {
      if (!(champ in resume)) return; // les champs sont facultatifs
      var attendu = CHAMPS_RESUME[champ], v = resume[champ];
      if (attendu === 'array' ? !Array.isArray(v) : typeof v !== attendu) erreurs.push(champ);
      if (attendu === 'number' && (typeof v !== 'number' || !isFinite(v) || v < 0)) erreurs.push(champ);
    });
    return erreurs.length ? { valide: false, raison: 'Champs incorrects : ' + erreurs.join(', ') } : { valide: true };
  }

  /**
   * Règles de validation d'un message reçu par postMessage (pour une version future).
   * Un message est accepté seulement si :
   *   1. son ORIGINE est celle de la plateforme (les jeux sont sur le même site) ;
   *   2. sa SOURCE est la fenêtre de l'iframe du jeu lancé (et pas une autre fenêtre) ;
   *   3. son FORMAT est correct : objet, source « fle-arcade-jeu », bonne version,
   *      type connu, identifiant du jeu attendu, données sous forme d'objet, taille limitée.
   * @param {MessageEvent} ev
   * @param {{ iframe: HTMLIFrameElement, jeuId: string, origine?: string }} contexte
   */
  function validerMessage(ev, contexte) {
    if (!ev || !contexte) return { valide: false, raison: 'Contexte manquant.' };
    var origine = contexte.origine || (racine.location && racine.location.origin);
    if (ev.origin !== origine) return { valide: false, raison: 'Origine refusée.' };
    if (!contexte.iframe || ev.source !== contexte.iframe.contentWindow) return { valide: false, raison: 'Source refusée.' };
    var d = ev.data;
    if (!estObjet(d)) return { valide: false, raison: 'Format refusé.' };
    try { if (JSON.stringify(d).length > TAILLE_MAX) return { valide: false, raison: 'Message trop long.' }; }
    catch (err) { return { valide: false, raison: 'Message illisible.' }; }
    if (d.source !== SOURCE_JEU) return { valide: false, raison: 'Source du message inconnue.' };
    if (d.version !== VERSION_PROTOCOLE) return { valide: false, raison: 'Version non prise en charge.' };
    if (TYPES_VALIDES.indexOf(d.type) < 0) return { valide: false, raison: 'Type d’événement inconnu.' };
    if (d.jeu !== contexte.jeuId) return { valide: false, raison: 'Identifiant de jeu inattendu.' };
    if (d.donnees !== undefined && !estObjet(d.donnees)) return { valide: false, raison: 'Données mal formées.' };
    if (d.type === EVENEMENTS.FIN_PARTIE && d.donnees && d.donnees.resume) {
      var r = validerResume(d.donnees.resume);
      if (!r.valide) return r;
    }
    return { valide: true };
  }

  /**
   * Point d'entrée appelé par la plateforme.
   * En version 1.0, il ne fait RIEN : aucun écouteur, aucune collecte, même si
   * « suiviStatistiques » était mis à true par erreur dans configuration.json.
   */
  function initialiser(configuration) {
    void configuration;
    return { actif: false, raison: 'Passerelle inactive dans FLE ARCADE 1.0 : aucune donnée n’est collectée.' };
  }

  FLE.passerelle = {
    VERSION_PROTOCOLE: VERSION_PROTOCOLE,
    SOURCE_JEU: SOURCE_JEU,
    EVENEMENTS: EVENEMENTS,
    CHAMPS_RESUME: CHAMPS_RESUME,
    validerMessage: validerMessage,
    validerResume: validerResume,
    initialiser: initialiser
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
