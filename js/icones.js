/*
 * FLE ARCADE — icones.js
 * Pictogrammes de l'interface, dessinés en SVG (aucune ressource externe).
 * Utilisation : FLE.icone('cadenas') renvoie le code SVG à insérer.
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE = racine.FLE || {};

  var TRACES = {
    maison: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    carte: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    cible: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
    manette: '<path d="M7 8h10a5 5 0 0 1 5 5v.5a3.5 3.5 0 0 1-6.3 2.1L15 15H9l-.7.6A3.5 3.5 0 0 1 2 13.5V13a5 5 0 0 1 5-5z"/><path d="M7.5 10.5v3.5M5.75 12.25h3.5"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor"/><circle cx="18" cy="13" r="1" fill="currentColor"/>',
    cadenas: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 15v2.5"/>',
    'cadenas-ouvert': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.8"/>',
    jouer: '<path d="M8 4.5v15l12-7.5z" fill="currentColor"/>',
    retour: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    suivant: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'plein-ecran': '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    'quitter-plein-ecran': '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    loupe: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
    reinitialiser: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3 4v5h5"/>',
    sablier: '<path d="M6 3h12M6 21h12"/><path d="M7 3v3.5l5 5.5 5-5.5V3M7 21v-3.5l5-5.5 5 5.5V21"/>',
    etoile: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    couronne: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><path d="M5 19h14"/>',
    livre: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>',
    oreille: '<path d="M7 9.5a5 5 0 0 1 10 0c0 3.2-3 4-3 7a3 3 0 0 1-5.6 1.5"/><path d="M10 9.5a2 2 0 0 1 4 0"/>',
    micro: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
    crayon: '<path d="M4 20l4.2-1L19 8.2 15.8 5 5 15.8z"/><path d="M13.8 7l3.2 3.2"/>',
    cerveau: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    grammaire: '<path d="M4 8h4.2a2.3 2.3 0 1 1 4.6 0H17v4.2a2.3 2.3 0 1 1 0 4.6V21H4z"/>',
    conjugaison: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    vocabulaire: '<path d="M2.5 19L7 5l4.5 14M4 14.5h6"/><circle cx="17" cy="15.5" r="3.5"/><path d="M20.5 12v7"/>',
    parole: '<path d="M4 4h16v12H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
    voiture: '<path d="M3 16.5V13l2.2-5h13.6L21 13v3.5z"/><path d="M3 13h18"/><circle cx="7.5" cy="17" r="2" fill="currentColor"/><circle cx="16.5" cy="17" r="2" fill="currentColor"/>',
    course: '<circle cx="15" cy="4.5" r="2"/><path d="M7 21l3.5-6 3 2.5V22M5 12l3.5-3.5 4.5.5 3 4h3.5M10.5 15l2-6"/>',
    smartphone: '<rect x="6.5" y="2" width="11" height="20" rx="2.5"/><path d="M10.5 18.5h3"/>',
    telephone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    outil: '<path d="M15 3.5a5 5 0 0 0-4.6 6.9L3.5 17.3V20.5h3.2l6.9-6.9A5 5 0 0 0 20.5 9l-3 3-3-1-1-3 3-3a5 5 0 0 0-1.5-1.5z"/>',
    colis: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10M7.5 5l9 4"/>',
    eclair: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    alerte: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
    filtre: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    tri: '<path d="M7 4v16M3.5 16.5L7 20l3.5-3.5M17 20V4M13.5 7.5L17 4l3.5 3.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    croix: '<path d="M6 6l12 12M18 6L6 18"/>',
    drapeau: '<path d="M5 21V4M5 4h12l-2.5 4.5L17 13H5"/>',
    loupeplus: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5M11 8v6M8 11h6"/>',
    vide: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M8 6V4h8v2M8 12h8"/>',
    soleil: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
    lune: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    ecole: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11.5V16c0 1.7 2.2 3 5 3s5-1.3 5-3v-4.5M21 9v6"/>'
  };

  /**
   * Renvoie le code SVG d'une icône.
   * @param {string} nom  nom de l'icône (voir TRACES)
   * @param {string} [classe] classe CSS supplémentaire
   */
  function icone(nom, classe) {
    var trace = TRACES[nom] || TRACES.manette;
    return '<svg class="icone' + (classe ? ' ' + classe : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" ' +
      'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + trace + '</svg>';
  }

  FLE.icone = icone;
  FLE.icones = { existe: function (nom) { return Object.prototype.hasOwnProperty.call(TRACES, nom); }, noms: Object.keys(TRACES) };
})(typeof globalThis !== 'undefined' ? globalThis : window);
