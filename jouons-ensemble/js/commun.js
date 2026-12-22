/*
 * Jouons ensemble — commun.js
 * Outils communs à la page des élèves et à la page du professeur.
 */
(function (racine) {
  'use strict';
  var JE = racine.JE = racine.JE || {};

  JE.AVATARS = ['🦊', '🐼', '🐸', '🦁', '🐙', '🐵', '🐯', '🐰', '🐨', '🦄', '🐧', '🐢'];
  JE.FORMES = ['▲', '◆', '●', '■']; // une forme par réponse, en plus de la couleur

  JE.echapper = function (t) {
    return String(t === undefined || t === null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  JE.avatar = function (n) { return JE.AVATARS[n] || JE.AVATARS[0]; };

  /** Remplace le contenu d'une zone et replace le focus sur le titre (clavier, lecteurs d'écran). */
  JE.afficher = function (zone, html, focus) {
    zone.innerHTML = html;
    if (focus !== false) {
      var titre = zone.querySelector('h1, h2');
      if (titre) { titre.tabIndex = -1; titre.focus({ preventScroll: true }); }
    }
  };

  /**
   * Tout est à l'écrit : une ancienne question « ecoute » devient « lis la phrase et choisis l'image ».
   * Les séries déjà gardées dans Firebase n'ont donc pas besoin d'être ajoutées de nouveau.
   */
  JE.mettreAEcrit = function (questions) {
    return questions.map(function (q) {
      return q.type === 'ecoute' ? Object.assign({}, q, { type: 'images', consigne: 'Lis la phrase et choisis la bonne image.' }) : q;
    });
  };

  /** Les séries d'un fichier : un lot « jouons-ensemble-lot » en contient plusieurs. */
  JE.seriesDuFichier = function (contenu) {
    return contenu && contenu.format === 'jouons-ensemble-lot' && Array.isArray(contenu.series) && contenu.series.length ? contenu.series : [contenu];
  };

  /** Vérifie une série de questions importée. @returns {string[]} les erreurs trouvées */
  JE.verifierBanque = function (b) {
    var err = [];
    if (!b || b.format !== 'jouons-ensemble' || !Array.isArray(b.questions) || !b.questions.length) return ['Ce fichier n’est pas une série de questions « Jouons ensemble ».'];
    if (!/^[a-z0-9-]{1,60}$/.test(b.id || '')) err.push('L’identifiant de la série est absent ou mal écrit.');
    if (!b.titre) err.push('Le titre de la série est absent.');
    b.questions.forEach(function (q, i) {
      var n = 'Question ' + (i + 1) + ' : ';
      function bonne(max) { if (!(Number.isInteger(q.bonne) && q.bonne >= 0 && q.bonne < max)) err.push(n + 'la bonne réponse est mal indiquée.'); }
      if (!q.consigne) err.push(n + 'la consigne est absente.');
      if (q.type === 'choix') {
        if (!Array.isArray(q.choix) || q.choix.length < 2 || q.choix.length > 4) err.push(n + 'il faut 2 à 4 réponses.'); else bonne(q.choix.length);
      } else if (q.type === 'images') {
        if (!q.phrase) err.push(n + 'la phrase est absente.');
        if (!Array.isArray(q.scenes) || q.scenes.length < 2 || q.scenes.length > 4) err.push(n + 'il faut 2 à 4 images.'); else bonne(q.scenes.length);
      } else if (q.type === 'vraifaux') {
        if (!q.phrase) err.push(n + 'la phrase est absente.');
        bonne(2);
      } else if (q.type === 'ordre') {
        var m = q.mots, x = q.melange;
        if (!Array.isArray(m) || m.length < 2 || m.length > 8 || !Array.isArray(x) || x.slice().sort().join() !== m.map(function (_, k) { return k; }).join()) err.push(n + 'les mots à remettre en ordre sont mal écrits.');
      } else err.push(n + 'type inconnu.');
    });
    return err;
  };

  /** Ce que les téléphones reçoivent : la question SANS la réponse. */
  JE.questionPublique = function (q) {
    var pub = { type: q.type, consigne: q.consigne };
    if (q.scene) pub.scene = q.scene;
    if (q.type === 'choix') pub.choix = q.choix;
    if (q.type === 'images') { pub.phrase = q.phrase; pub.scenes = q.scenes; }
    if (q.type === 'vraifaux') { pub.phrase = q.phrase; pub.choix = ['Vrai', 'Faux']; }
    if (q.type === 'ordre') pub.mots = q.melange.map(function (k) { return q.mots[k]; });
    return pub;
  };

  /** La réponse attendue, sous la forme envoyée par les téléphones. */
  JE.reponseAttendue = function (q) {
    // « ordre » : les numéros des étiquettes affichées, dans l'ordre de la bonne phrase.
    if (q.type === 'ordre') return q.mots.map(function (_, k) { return q.melange.indexOf(k); }).join('-');
    return String(q.bonne);
  };

  /** Phrase affichée après la réponse. */
  JE.solution = function (q) {
    if (q.explication) return q.explication;
    if (q.type === 'ordre') return q.mots.join(' ');
    if (q.type === 'choix') return q.choix[q.bonne];
    if (q.type === 'vraifaux') return (q.bonne === 0 ? 'Vrai : ' : 'Faux : ') + q.phrase;
    return q.phrase || '';
  };

  /**
   * Calcule les points de tous les joueurs à partir de toutes les réponses reçues.
   * Bonne réponse : 100 points, plus 50 au maximum pour la vitesse (seulement si le bonus est choisi).
   */
  JE.calculer = function (partie, jusqua) {
    var joueurs = partie.joueurs || {}, prive = partie.prive, res = {};
    Object.keys(joueurs).forEach(function (u) { res[u] = { points: 0, justes: 0, juste: false, gain: 0, repondu: false }; });
    for (var i = 0; i <= jusqua; i++) {
      var q = prive.questions[i], rep = (partie.reponses || {})['q' + i] || {}, debut = (prive.debuts || {})['q' + i];
      var attendue = JE.reponseAttendue(q);
      Object.keys(res).forEach(function (u) {
        var r = rep[u], s = res[u], ok = !!r && r.v === attendue, gain = 0;
        if (ok) {
          gain = 100;
          if (prive.bonus && prive.duree && debut) gain += Math.round(50 * Math.max(0, Math.min(1, 1 - (r.t - debut) / (prive.duree * 1000))));
          s.justes++; s.points += gain;
        }
        s.juste = ok; s.gain = gain; s.repondu = !!r;
      });
    }
    var valeurs = Object.keys(res).map(function (u) { return res[u].points; });
    Object.keys(res).forEach(function (u) { res[u].rang = 1 + valeurs.filter(function (v) { return v > res[u].points; }).length; });
    return res;
  };
})(window);
