/*
 * FLE ARCADE — composants.js
 * Morceaux d'interface réutilisés partout : cartes de jeux, cartes de séquences,
 * vignettes, badges d'état, états vides. Ils produisent du HTML à partir du modèle.
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE = racine.FLE || {};
  var U = FLE.utils;
  var e = U.echapper;
  var I = function (n, c) { return FLE.icone(n, c); };

  var LIBELLES_ETAT = {
    disponible: { texte: 'Disponible', icone: 'check' },
    verrouille: { texte: 'Verrouillé', icone: 'cadenas' },
    prochainement: { texte: 'Bientôt', icone: 'sablier' }
  };

  /** Lien vers la page de jeu, avec l'adresse de retour. */
  function lienJouer(jeu) {
    var depuis = racine.location && racine.location.hash ? racine.location.hash : '#/';
    return 'jouer.html?id=' + encodeURIComponent(jeu.id) + '&depuis=' + encodeURIComponent(depuis);
  }

  function badgeEtat(etat) {
    var l = LIBELLES_ETAT[etat];
    if (!l) return '';
    return '<span class="badge-etat etat-' + etat + '">' + I(l.icone) + '<span>' + l.texte + '</span></span>';
  }

  /** Vignette : l'image du jeu si elle existe, sinon une vignette générique colorée. */
  function vignette(jeu, modele, grande) {
    var type = jeu.type && modele.typesParId.get(jeu.type);
    var iconeType = jeu.bossFinal ? 'couronne' : (type ? type.icone : 'manette');
    var html = '<div class="vignette c-' + e(jeu.couleur) + (grande ? ' vignette-grande' : '') + '">' +
      '<span class="vignette-motif" aria-hidden="true"></span>' +
      '<span class="vignette-icone" aria-hidden="true">' + I(iconeType) + '</span>' +
      (jeu.sequencePrincipale ? '<span class="vignette-seq" aria-hidden="true">S' + e(jeu.sequencePrincipale) + '</span>' : '');
    if (jeu.image) {
      // Si l'image n'existe pas, elle est retirée et la vignette générique reste visible.
      html += '<img src="' + e(jeu.image) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">';
    }
    return html + '</div>';
  }

  function puceSequence(jeu) {
    if (!jeu.sequence) return '';
    return '<span class="puce-seq c-' + e(jeu.couleur) + '"><b>S' + e(jeu.sequence.numero) + '</b> ' + e(jeu.sequence.titre) + '</span>';
  }

  function listeNotions(jeu, modele, max) {
    var noms = jeu.notions.map(function (id) { var n = modele.notionsParId.get(id); return n ? n.libelle : null; }).filter(Boolean);
    if (!noms.length) return '';
    max = max || 3;
    var visibles = noms.slice(0, max);
    var reste = noms.length - visibles.length;
    return '<ul class="puces-notions" aria-label="Notions">' +
      visibles.map(function (n) { return '<li>' + e(n) + '</li>'; }).join('') +
      (reste > 0 ? '<li class="puce-plus" title="' + e(noms.slice(max).join(', ')) + '">+' + reste + '</li>' : '') +
      '</ul>';
  }

  function listeNiveaux(jeu, modele) {
    if (!jeu.niveaux.length) return '';
    return '<ul class="niveaux" aria-label="Niveaux">' + jeu.niveaux.map(function (n) {
      var d = n.difficulte && modele.difficultesParId.get(n.difficulte);
      return '<li class="niveau' + (d ? ' diff-' + e(d.id) : '') + '"' + (d ? ' title="' + e(d.libelle) + '"' : '') + '>' +
        (d ? '<span class="pastille" aria-hidden="true"></span>' : '') + e(n.titre) +
        (d ? '<span class="sr-only"> (' + e(d.libelle) + ')</span>' : '') + '</li>';
    }).join('') + '</ul>';
  }

  /** Difficulté du jeu entier : 1, 2 ou 3 étoiles + le mot (pas seulement une couleur). */
  function badgeDifficulte(jeu, modele) {
    var d = jeu.difficulte && modele.difficultesParId.get(jeu.difficulte);
    if (!d) return '';
    var n = Math.max(1, Math.min(3, d.ordre));
    var etoiles = '';
    for (var i = 1; i <= 3; i++) etoiles += '<span class="etoile-diff' + (i <= n ? ' pleine' : '') + '">★</span>';
    return '<span class="badge-diff diff-' + e(d.id) + '" title="Difficulté : ' + e(d.libelle) + '">' +
      '<span class="etoiles-diff" aria-hidden="true">' + etoiles + '</span>' +
      '<span class="sr-only">Difficulté : </span>' + e(d.libelle) + '</span>';
  }

  function typeDeJeu(jeu, modele) {
    var t = jeu.type && modele.typesParId.get(jeu.type);
    if (!t) return '';
    return '<span class="type-jeu">' + I(t.icone) + e(t.libelle) + '</span>';
  }

  function boutonAction(jeu) {
    var etat = jeu.acces.etat;
    if (etat === 'disponible') {
      return '<a class="btn btn-3d btn-jouer" href="' + e(lienJouer(jeu)) + '">' + I('jouer') + '<span>Jouer<span class="sr-only"> à ' + e(jeu.titre) + '</span></span></a>';
    }
    if (etat === 'verrouille') {
      return '<span class="btn btn-inactif" aria-disabled="true">' + I('cadenas') + '<span>Pas encore ouvert</span></span>';
    }
    return '<span class="btn btn-inactif btn-bientot" aria-disabled="true">' + I('sablier') + '<span>Bientôt</span></span>';
  }

  /** Carte d'un jeu (bibliothèque, parcours, recherche, accueil). */
  function carteJeu(jeu, modele, options) {
    options = options || {};
    var etat = jeu.acces.etat;
    var classes = ['carte-jeu', 'c-' + jeu.couleur, 'etat-' + etat];
    if (jeu.bossFinal) classes.push('est-boss');
    return '<article class="' + classes.join(' ') + '" data-jeu="' + e(jeu.id) + '">' +
      '<div class="carte-jeu-image">' + vignette(jeu, modele) +
        '<div class="carte-jeu-badges">' + badgeEtat(etat) +
          (jeu.nouveaute ? '<span class="badge-nouveau">' + I('etoile') + 'Nouveau</span>' : '') +
        '</div>' +
        (jeu.bossFinal ? '<span class="badge-boss">' + I('couronne') + 'Boss final</span>' : '') +
      '</div>' +
      '<div class="carte-jeu-corps">' +
        '<h3 class="carte-jeu-titre">' + e(jeu.titre) + '</h3>' +
        (jeu.description ? '<p class="carte-jeu-desc">' + e(jeu.description) + '</p>' : '') +
        (options.sansSequence ? '' : puceSequence(jeu)) +
        listeNotions(jeu, modele, options.maxNotions) +
        '<div class="carte-jeu-meta">' + badgeDifficulte(jeu, modele) + typeDeJeu(jeu, modele) + '</div>' +
        listeNiveaux(jeu, modele) +
        '<div class="carte-jeu-action">' + boutonAction(jeu) + '</div>' +
      '</div>' +
    '</article>';
  }

  function grilleJeux(jeux, modele, options) {
    return '<div class="grille-jeux">' + jeux.map(function (j) { return carteJeu(j, modele, options); }).join('') + '</div>';
  }

  /** Statistiques des jeux d'une séquence (pour les cartes du parcours). */
  function statsSequence(seq, modele) {
    var jeux = modele.jeuxDeSequence(seq.numero);
    var s = { total: jeux.length, disponibles: 0, bientot: 0, verrouilles: 0 };
    jeux.forEach(function (j) {
      if (j.acces.etat === 'disponible') s.disponibles++;
      else if (j.acces.etat === 'prochainement') s.bientot++;
      else if (j.acces.etat === 'verrouille') s.verrouilles++;
    });
    return s;
  }

  // Les jeux en préparation ne sont jamais comptés : on annonce seulement « Nouveaux jeux bientôt ».
  function texteNombreJeux(stats, ouverte) {
    if (!stats.total) return 'Pas encore de jeu';
    var morceaux = [];
    if (ouverte) {
      if (stats.disponibles) morceaux.push(U.pluriel(stats.disponibles, 'jeu disponible', 'jeux disponibles'));
    } else {
      var integres = stats.disponibles + stats.verrouilles;
      if (integres) morceaux.push(U.pluriel(integres, 'jeu', 'jeux'));
    }
    if (stats.bientot) morceaux.push('Nouveaux jeux bientôt');
    return morceaux.join(' · ') || 'Aucun jeu disponible';
  }

  /** Carte d'une séquence sur la carte du parcours (un seul lien = un seul arrêt au clavier). */
  function carteSequence(seq, modele) {
    var ouverte = modele.regles.sequenceOuverte(seq.numero);
    var stats = statsSequence(seq, modele);
    var enCours = modele.sequenceEnCours();
    var estEnCours = enCours && enCours.numero === seq.numero;
    return '<li class="etape">' +
      '<a class="carte-seq c-' + e(seq.couleur) + (ouverte ? ' est-ouverte' : ' est-fermee') + (estEnCours ? ' est-en-cours' : '') + '" href="#/parcours/' + e(seq.numero) + '">' +
        '<span class="noeud" aria-hidden="true">' + (ouverte ? e(seq.numero) : I('cadenas')) + '</span>' +
        '<span class="carte-seq-haut">' +
          '<span class="carte-seq-num">Séquence ' + e(seq.numero) + '</span>' +
          (estEnCours ? '<span class="badge-encours">En classe</span>' : '') +
          (ouverte ? '<span class="badge-seq ouverte">' + I('cadenas-ouvert') + 'Ouverte</span>' : '<span class="badge-seq fermee">' + I('cadenas') + 'Fermée</span>') +
        '</span>' +
        '<span class="carte-seq-titre">' + e(seq.titre) + '</span>' +
        (seq.page ? '<span class="carte-seq-periode">Manuel p. ' + e(seq.page) + '</span>' : '') +
        '<span class="carte-seq-mission">' + I('drapeau') + '<span><b>Mission :</b> ' + e(seq.mission) + '</span></span>' +
        '<span class="carte-seq-notions">' + seq.contenus.map(function (c) { return '<span>' + e(c.texte) + '</span>'; }).join('') + '</span>' +
        '<span class="carte-seq-jeux' + (stats.disponibles && ouverte ? ' a-des-jeux' : '') + '">' + I('manette') + texteNombreJeux(stats, ouverte) + '</span>' +
      '</a>' +
    '</li>';
  }

  /** État vide soigné (séquence sans jeu, recherche sans résultat…). */
  function etatVide(icone, titre, texte, actionHtml) {
    return '<div class="etat-vide">' +
      '<span class="etat-vide-icone" aria-hidden="true">' + I(icone) + '</span>' +
      '<p class="etat-vide-titre">' + titre + '</p>' +
      (texte ? '<p class="etat-vide-texte">' + texte + '</p>' : '') +
      (actionHtml || '') +
    '</div>';
  }

  FLE.composants = {
    LIBELLES_ETAT: LIBELLES_ETAT,
    lienJouer: lienJouer,
    badgeEtat: badgeEtat,
    vignette: vignette,
    puceSequence: puceSequence,
    listeNotions: listeNotions,
    listeNiveaux: listeNiveaux,
    typeDeJeu: typeDeJeu,
    badgeDifficulte: badgeDifficulte,
    boutonAction: boutonAction,
    carteJeu: carteJeu,
    grilleJeux: grilleJeux,
    statsSequence: statsSequence,
    texteNombreJeux: texteNombreJeux,
    carteSequence: carteSequence,
    etatVide: etatVide
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
