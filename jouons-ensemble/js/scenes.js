/*
 * Jouons ensemble — scenes.js
 * Dessine les images des questions à partir d'une simple description :
 *   { "fond": "rue", "objets": [["arbre", 240, 250, 1], ["kiko", 160, 250, 1]] }
 * Chaque objet : [nom, x, y du sol, taille]. L'image mesure 480 × 300.
 * Les objets sont dessinés dans l'ordre : le dernier est devant les autres.
 * Fonds : « ville », « rue » (vue avec une route au milieu), « maison ».
 */
(function (racine) {
  'use strict';
  var JE = racine.JE = racine.JE || {};
  var T = '#16122e'; // couleur du trait
  var numero = 0;

  function r(x, y, l, h, c, rayon, trait) {
    return '<rect x="' + x + '" y="' + y + '" width="' + l + '" height="' + h + '" rx="' + (rayon || 0) + '" fill="' + c + '" stroke="' + T + '" stroke-width="' + (trait === undefined ? 4 : trait) + '"/>';
  }
  function o(x, y, rx, ry, c, trait) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '" stroke="' + T + '" stroke-width="' + (trait === undefined ? 4 : trait) + '"/>';
  }
  function p(d, c, trait) {
    return '<path d="' + d + '" fill="' + (c || 'none') + '" stroke="' + T + '" stroke-width="' + (trait || 4) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function mot(texte, y, taille, c) {
    return '<text x="0" y="' + y + '" text-anchor="middle" font-family="Trebuchet MS, Arial, sans-serif" font-weight="900" font-size="' + taille + '" fill="' + (c || '#fff') + '">' + texte + '</text>';
  }
  function enfant(nom) {
    return '<image href="' + ((JE.images && JE.images[nom]) || 'img/' + nom + '.webp') + '" x="-36" y="-105" width="72" height="108"/>';
  }
  function magasin(nom, mur, enseigne, store, taille) {
    var s = r(-62, -118, 124, 118, mur, 4) + r(-68, -126, 136, 14, enseigne, 4) +
      r(-56, -106, 112, 24, enseigne, 5) + mot(nom, -88.5, taille || 14.5) +
      r(-52, -58, 58, 38, '#bfefff', 3) + r(16, -62, 34, 62, '#8a5a3a', 3) + o(23, -30, 2.5, 2.5, '#ffd23f', 2);
    for (var i = 0; i < 4; i++) s += r(-56 + i * 17, -74, 17, 17, i % 2 ? '#ffffff' : store, 0, 3);
    return s;
  }

  var DESSINS = {
    kiko: function () { return enfant('kiko'); },
    kika: function () { return enfant('kika'); },
    ecole: function () {
      return p('M-76 -86 L0 -136 L76 -86 Z', '#c4453b') + r(-70, -88, 140, 88, '#ffd98a', 3) +
        o(0, -104, 12, 12, '#fff', 3) + p('M0 -111 V-104 H6', null, 3) +
        r(-42, -80, 84, 24, '#3b5bdb', 5) + mot('ÉCOLE', -62, 17) +
        r(-14, -44, 28, 44, '#8a5a3a', 3) + r(-58, -46, 28, 26, '#bfefff', 3) + r(30, -46, 28, 26, '#bfefff', 3);
    },
    boulangerie: function () { return magasin('BOULANGERIE', '#ffe9c9', '#b8622b', '#ff8a3d', 14); },
    pharmacie: function () {
      return magasin('PHARMACIE', '#eafff2', '#1f8a4c', '#43c46f') +
        p('M-7 -152 h14 v9 h9 v12 h-9 v9 h-14 v-9 h-9 v-12 h9 Z', '#43c46f', 3.5);
    },
    banque: function () {
      var s = p('M-72 -92 L0 -130 L72 -92 Z', '#c9d2f5') + r(-66, -94, 132, 94, '#eef1ff', 2) + r(-46, -90, 92, 24, '#6a40d4', 5) + mot('BANQUE', -72, 17);
      [-56, -34, 24, 46].forEach(function (x) { s += r(x, -60, 11, 54, '#c9d2f5', 2, 3); });
      return s + r(-14, -52, 28, 46, '#5b6490', 3) + r(-72, -8, 144, 8, '#aab4dd', 2);
    },
    parc: function () {
      var s = '<g transform="translate(-62 0) scale(.85)">' + DESSINS.arbre() + '</g><g transform="translate(66 0) scale(.95)">' + DESSINS.arbre() + '</g>';
      for (var i = -3; i <= 3; i++) s += r(i * 26 - 5, -36, 10, 36, '#e3b07f', 3, 3);
      return s + r(-92, -26, 184, 8, '#e3b07f', 2, 3) + r(-38, -80, 76, 28, '#1f8a4c', 6) + mot('PARC', -59.5, 19) + r(-4, -52, 8, 52, '#8a5a3a', 1, 3);
    },
    arbre: function () {
      return r(-9, -52, 18, 52, '#8a5a3a', 3) + o(-22, -66, 26, 24, '#2fb46a') + o(22, -66, 26, 24, '#2fb46a') + o(0, -92, 32, 30, '#3fc77a') +
        '<ellipse cx="0" cy="-70" rx="28" ry="18" fill="#3fc77a"/>';
    },
    voiture: function () {
      return p('M-44 -44 L-28 -72 H20 L42 -44 Z', '#bfefff') + p('M-4 -72 V-44', null, 4) +
        r(-72, -46, 144, 34, '#ff3d81', 12) + o(66, -32, 5, 6, '#ffd23f', 3) + r(-2, -36, 14, 5, '#fff', 2, 2) +
        o(-40, -12, 15, 15, '#3a3560') + o(-40, -12, 6, 6, '#d9dbe8', 2) + o(40, -12, 15, 15, '#3a3560') + o(40, -12, 6, 6, '#d9dbe8', 2);
    },
    bus: function () {
      var s = r(-88, -86, 176, 74, '#ffd23f', 12);
      [-78, -46, -14, 18].forEach(function (x) { s += r(x, -76, 27, 28, '#bfefff', 4, 3); });
      return s + r(52, -76, 26, 60, '#bfefff', 4, 3) + mot('BUS', -26, 17, T) +
        o(-52, -12, 14, 14, '#3a3560') + o(-52, -12, 5, 5, '#d9dbe8', 2) + o(34, -12, 14, 14, '#3a3560') + o(34, -12, 5, 5, '#d9dbe8', 2);
    },
    table: function () { return r(-84, -86, 14, 86, '#a2683a', 2) + r(70, -86, 14, 86, '#a2683a', 2) + r(-98, -100, 196, 18, '#c98a55', 6); },
    chaise: function () {
      return r(-38, -126, 12, 126, '#d12c6a', 4) + r(28, -58, 11, 58, '#d12c6a', 4) + r(-32, -120, 14, 56, '#ff8ab4', 5, 3) + r(-42, -70, 86, 16, '#ff3d81', 6);
    },
    boite: function () { return p('M-60 -66 L-82 -92 L-50 -96 L-34 -70 Z', '#e3b07f') + p('M60 -66 L82 -92 L50 -96 L34 -70 Z', '#e3b07f') + r(-60, -68, 120, 68, '#c98a55', 4) + r(-12, -68, 24, 22, '#ffd98a', 0, 3); },
    ballon: function () { return o(0, -27, 27, 27, '#ff3d81') + p('M-26 -32 Q0 -14 26 -32 M-8 -52 Q-20 -27 -8 -2', null, 3.5) + '<ellipse cx="9" cy="-40" rx="7" ry="4" fill="#fff" opacity=".7"/>'; },
    chat: function () {
      return p('M26 -14 Q52 -14 46 -42', null, 11) + '<path d="M26 -14 Q52 -14 46 -42" fill="none" stroke="#ff8a3d" stroke-width="5" stroke-linecap="round"/>' +
        o(6, -18, 27, 18, '#ff8a3d') + p('M-30 -44 L-29 -66 L-15 -55 Z', '#ff8a3d') + p('M4 -44 L4 -66 L-10 -55 Z', '#ff8a3d') + o(-13, -39, 20, 18, '#ff8a3d') +
        o(-20, -41, 2.5, 3.5, T, 0) + o(-6, -41, 2.5, 3.5, T, 0) + p('M-17 -33 Q-13 -29 -9 -33', null, 2.5) + p('M-33 -37 H-42 M-33 -32 L-41 -29 M7 -37 H16 M7 -32 L15 -29', null, 2);
    }
  };

  var FONDS = {
    ville: '<rect width="480" height="300" fill="#a9e4ff"/><ellipse cx="90" cy="52" rx="42" ry="14" fill="#fff"/><ellipse cx="385" cy="38" rx="52" ry="14" fill="#fff"/><rect y="222" width="480" height="78" fill="#d9d4e8"/><rect y="219" width="480" height="5" fill="' + T + '"/>',
    rue: '<rect width="480" height="300" fill="#a9e4ff"/><rect y="118" width="480" height="182" fill="#d9d4e8"/><rect y="140" width="480" height="26" fill="#5b5678"/><path d="M8 153 H480" stroke="#fff" stroke-width="4" stroke-dasharray="26 20"/>',
    maison: '<rect width="480" height="300" fill="#ffe9c9"/><rect y="222" width="480" height="78" fill="#c9a27c"/><rect y="216" width="480" height="8" fill="#fff" stroke="' + T + '" stroke-width="3"/>'
  };

  /** Fabrique l'image SVG d'une scène. Les noms inconnus sont ignorés, les nombres sont vérifiés. */
  JE.dessiner = function (scene, description) {
    if (!scene || !Array.isArray(scene.objets)) return '';
    var id = 'sc' + (++numero);
    var corps = scene.objets.map(function (ob) {
      if (!Array.isArray(ob) || !Object.prototype.hasOwnProperty.call(DESSINS, ob[0])) return '';
      return '<g transform="translate(' + (Number(ob[1]) || 0) + ' ' + (Number(ob[2]) || 0) + ') scale(' + (Number(ob[3]) || 1) + ')">' + DESSINS[ob[0]]() + '</g>';
    }).join('');
    return '<svg class="je-scene" viewBox="0 0 480 300" role="img" aria-label="' + JE.echapper(description || 'Image de la question') + '">' +
      '<clipPath id="' + id + '"><rect width="480" height="300"/></clipPath><g clip-path="url(#' + id + ')">' +
      (Object.prototype.hasOwnProperty.call(FONDS, scene.fond) ? FONDS[scene.fond] : FONDS.ville) + corps + '</g></svg>';
  };
  JE.DESSINS = Object.keys(DESSINS);
})(window);
