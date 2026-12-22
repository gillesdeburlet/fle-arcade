/*
 * FLE ARCADE — vues.js
 * Les écrans de la plateforme. Chaque vue reçoit le modèle (catalogue.js)
 * et renvoie { titre, html, apres(conteneur) }. Aucune donnée n'est écrite en dur ici :
 * tout vient de data/.
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE = racine.FLE || {};
  var U = FLE.utils;
  var C = FLE.composants;
  var F = FLE.filtres;
  var e = U.echapper;
  var I = function (n, c) { return FLE.icone(n, c); };

  /* ---------------------------------------------------------------------- */
  /* Accueil                                                                 */
  /* ---------------------------------------------------------------------- */
  function accueil(modele) {
    var visibles = modele.jeuxVisibles();
    var disponibles = visibles.filter(function (j) { return j.acces.jouable; });
    var enCours = modele.sequenceEnCours();
    var nbOuvertes = modele.sequences.filter(function (s) { return modele.regles.sequenceOuverte(s.numero); }).length;

    // Nouveautés : fiches marquées « nouveaute » dans le catalogue.
    var nouveautes = F.trier(visibles.filter(function (j) { return j.nouveaute; }), 'nouveaute').slice(0, 4);
    var idsNouveautes = nouveautes.map(function (j) { return j.id; });

    // Sélection : jeux disponibles, ceux de la séquence en cours d'abord, puis les plus récents dans le manuel.
    var selection = disponibles.filter(function (j) { return idsNouveautes.indexOf(j.id) < 0; }).sort(function (a, b) {
      var ea = enCours && a.sequencesAssociees.indexOf(enCours.numero) >= 0 ? 0 : 1;
      var eb = enCours && b.sequencesAssociees.indexOf(enCours.numero) >= 0 ? 0 : 1;
      if (ea !== eb) return ea - eb;
      if (a.sequencePrincipale !== b.sequencePrincipale) return (b.sequencePrincipale || 0) - (a.sequencePrincipale || 0);
      return a.ordre - b.ordre;
    }).slice(0, 8);

    var bientot = F.trier(visibles.filter(function (j) { return j.acces.etat === 'prochainement'; }), 'sequence')
      .sort(function (a, b) {
        var oa = modele.regles.sequenceOuverte(a.sequencePrincipale) ? 0 : 1;
        var ob = modele.regles.sequenceOuverte(b.sequencePrincipale) ? 0 : 1;
        return oa - ob;
      }).slice(0, 4);

    var perso = modele.configuration.personnages || {};
    var images = ['kiko', 'kika'].filter(function (p) { return typeof perso[p] === 'string' && U.cheminRelatifValide(perso[p]); });

    var html = '' +
      '<section class="hero">' +
        '<div class="hero-texte">' +
          '<h1 class="titre-arcade" tabindex="-1"><span>FLE</span> <span>ARCADE</span></h1>' +
          '<p class="hero-phrase">Bienvenue ! Ici, tu joues pour apprendre le français.</p>' +
          '<ul class="hud" aria-label="En bref">' +
            '<li class="pilule">' + I('carte') + U.pluriel(nbOuvertes, 'séquence ouverte', 'séquences ouvertes') + '</li>' +
            '<li class="pilule">' + I('manette') + U.pluriel(disponibles.length, 'jeu disponible', 'jeux disponibles') + '</li>' +
          '</ul>' +
        '</div>' +
        '<div class="hero-deco' + (images.length ? ' avec-personnages' : '') + '" aria-hidden="true">' +
          (images.length
            ? images.map(function (p) { return '<img class="personnage personnage-' + p + '" src="' + e(perso[p]) + '" alt="" onerror="this.remove()">'; }).join('')
            : '<span class="deco-bouton b1"></span><span class="deco-bouton b2"></span><span class="deco-bouton b3"></span><span class="deco-bouton b4"></span>' +
              '<span class="deco-croix"></span><span class="deco-etoile e1"></span><span class="deco-etoile e2"></span><span class="deco-etoile e3"></span>') +
        '</div>' +
      '</section>' +

      '<nav class="cartes-principales" aria-label="Choisis un espace">' +
        carteEspace('#/parcours', 'carte', 'Mon parcours', 'Je joue en suivant mon manuel.', 'lime') +
        carteEspace('#/entrainement', 'cible', 'Je m’entraîne', 'Je choisis ce que je veux travailler.', 'cyan') +
        carteEspace('#/jeux', 'manette', 'Tous les jeux', 'Je retrouve tous les jeux de FLE ARCADE.', 'rose') +
        carteEspace('#/grammaire', 'grammaire', 'Grammaire en jeux', 'Je joue avec la grammaire.', 'jaune') +
        // Quiz en direct : l'élève entre un code ; seul le professeur peut lancer une partie (docs/JOUONS-ENSEMBLE.md).
        carteEspace('jouons-ensemble/', 'couronne', 'Jouons ensemble', 'J’ai un code : je joue avec ma classe.', 'lime', 'carte-espace-large') +
        // Visible seulement sur un petit écran (téléphone), en premier : voir css/style.css.
        carteEspace('#/telephone', 'smartphone', 'Sur mon téléphone', 'Les jeux qui marchent bien sur mon téléphone.', 'cyan', 'seulement-telephone') +
      '</nav>';

    if (enCours) {
      var stats = C.statsSequence(enCours, modele);
      html += '<section class="section" aria-labelledby="t-encours">' +
        '<h2 class="titre-section" id="t-encours">' + I('ecole') + 'En classe en ce moment</h2>' +
        '<a class="seq-vedette c-' + e(enCours.couleur) + '" href="#/parcours/' + e(enCours.numero) + '">' +
          '<span class="noeud grand" aria-hidden="true">' + e(enCours.numero) + '</span>' +
          '<span class="seq-vedette-texte">' +
            '<span class="surtitre">Séquence ' + e(enCours.numero) + (enCours.page ? ' · Manuel p. ' + e(enCours.page) : '') + '</span>' +
            '<span class="seq-vedette-titre">' + e(enCours.titre) + '</span>' +
            '<span class="seq-vedette-mission">' + I('drapeau') + e(enCours.mission) + '</span>' +
          '</span>' +
          '<span class="seq-vedette-action">' +
            '<span class="seq-vedette-jeux">' + I('manette') + C.texteNombreJeux(stats, modele.regles.sequenceOuverte(enCours.numero)) + '</span>' +
            '<span class="btn btn-3d btn-clair">Voir la séquence' + I('suivant') + '</span>' +
          '</span>' +
        '</a>' +
      '</section>';
    }

    if (nouveautes.length) {
      html += '<section class="section" aria-labelledby="t-nouveaux">' +
        '<h2 class="titre-section" id="t-nouveaux">' + I('etoile') + 'Nouveaux jeux</h2>' +
        C.grilleJeux(nouveautes, modele) + '</section>';
    }

    if (selection.length) {
      html += '<section class="section" aria-labelledby="t-selection">' +
        '<div class="titre-section-ligne"><h2 class="titre-section" id="t-selection">' + I('jouer') + 'À toi de jouer !</h2>' +
        '<a class="lien-fleche" href="#/jeux">Tous les jeux' + I('suivant') + '</a></div>' +
        C.grilleJeux(selection, modele) + '</section>';
    } else {
      html += '<section class="section" aria-labelledby="t-bientot">' +
        '<h2 class="titre-section" id="t-bientot">' + I('sablier') + 'Bientôt dans l’arcade</h2>' +
        (bientot.length
          ? '<p class="intro-section">Les premiers jeux sont en préparation. Reviens bientôt !</p>' + C.grilleJeux(bientot, modele)
          : C.etatVide('manette', 'Les jeux arrivent bientôt.', 'Reviens dans quelques jours !')) +
        '</section>';
    }

    return { titre: 'Accueil', html: html };
  }

  function carteEspace(lien, icone, titre, phrase, accent, classe) {
    return '<a class="carte-espace accent-' + accent + (classe ? ' ' + classe : '') + '" href="' + lien + '">' +
      '<span class="carte-espace-icone" aria-hidden="true">' + I(icone) + '</span>' +
      '<span class="carte-espace-titre">' + titre + '</span>' +
      '<span class="carte-espace-phrase">' + phrase + '</span>' +
      '<span class="carte-espace-fleche" aria-hidden="true">' + I('suivant') + '</span>' +
    '</a>';
  }

  /* ---------------------------------------------------------------------- */
  /* Mon parcours : la carte des 15 séquences                                */
  /* ---------------------------------------------------------------------- */
  function parcours(modele) {
    var html = '<header class="entete-page">' +
      '<h1 tabindex="-1">' + I('carte') + 'Mon parcours</h1>' +
      '<p>Je joue en suivant mon manuel.</p>' +
      '<ul class="legende" aria-label="Légende">' +
        '<li><span class="badge-seq ouverte">' + I('cadenas-ouvert') + 'Ouverte</span> Je peux jouer.</li>' +
        '<li><span class="badge-seq fermee">' + I('cadenas') + 'Fermée</span> Pas encore.</li>' +
      '</ul>' +
    '</header>';

    // Un seul chemin continu de la séquence 1 à la séquence 15 (sans découpage en périodes).
    html += '<h2 class="sr-only">Les ' + modele.sequences.length + ' séquences</h2>' +
      '<ol class="chemin chemin-continu">' + modele.sequences.map(function (s) { return C.carteSequence(s, modele); }).join('') + '</ol>';
    return { titre: 'Mon parcours', html: html };
  }

  /* ---------------------------------------------------------------------- */
  /* Une séquence                                                            */
  /* ---------------------------------------------------------------------- */
  function sequence(modele, numero) {
    var seq = modele.sequencesParNumero.get(numero);
    if (!seq) return introuvable();
    var ouverte = modele.regles.sequenceOuverte(numero);
    var jeux = F.trier(modele.jeuxDeSequence(numero), 'sequence');
    var normaux = jeux.filter(function (j) { return !j.bossFinal; });
    var boss = jeux.filter(function (j) { return j.bossFinal; });
    var index = modele.sequences.indexOf(seq);
    var precedente = modele.sequences[index - 1];
    var suivante = modele.sequences[index + 1];

    function grille(liste) {
      return '<div class="grille-jeux">' + liste.map(function (j) {
        return C.carteJeu(j, modele, { sansSequence: j.sequencePrincipale === numero });
      }).join('') + '</div>';
    }

    var html = '<a class="lien-retour" href="#/parcours">' + I('retour') + 'Mon parcours</a>' +
      '<header class="entete-seq c-' + e(seq.couleur) + '">' +
        '<span class="noeud geant" aria-hidden="true">' + (ouverte ? e(seq.numero) : I('cadenas')) + '</span>' +
        '<div class="entete-seq-texte">' +
          '<p class="surtitre">Séquence ' + e(seq.numero) + (seq.page ? ' · Manuel p. ' + e(seq.page) : '') + '</p>' +
          '<h1 tabindex="-1">' + e(seq.titre) + '</h1>' +
          (ouverte ? '<span class="badge-seq ouverte">' + I('cadenas-ouvert') + 'Ouverte</span>' : '<span class="badge-seq fermee">' + I('cadenas') + 'Fermée</span>') +
        '</div>' +
      '</header>' +
      '<div class="seq-infos">' +
        '<div class="panneau">' +
          '<h2 class="panneau-titre">' + I('drapeau') + 'Ma mission</h2>' +
          '<p class="seq-mission">' + e(seq.mission) + '</p>' +
        '</div>' +
        '<div class="panneau">' +
          '<h2 class="panneau-titre">' + I('livre') + 'J’apprends</h2>' +
          '<ul class="liens-notions">' + seq.contenus.map(function (c) {
            return c.notion
              ? '<li><a href="#/entrainement/' + e(c.notion) + '">' + e(c.texte) + '</a></li>'
              : '<li><span>' + e(c.texte) + '</span></li>';
          }).join('') + '</ul>' +
        '</div>' +
      '</div>';

    if (!ouverte) {
      html += '<div class="bandeau-verrou" role="status">' +
        '<span class="bandeau-verrou-icone" aria-hidden="true">' + I('cadenas') + '</span>' +
        '<div><p class="bandeau-verrou-titre">Cette séquence n’est pas encore ouverte.</p>' +
        '<p>Tu pourras jouer quand la classe arrivera à cette séquence.</p></div>' +
      '</div>';
    }

    if (!jeux.length) {
      html += '<section class="section" aria-labelledby="t-jeux-seq"><h2 class="titre-section" id="t-jeux-seq">' + I('manette') + 'Les jeux</h2>' +
        C.etatVide('manette', 'Pas encore de jeu ici.', 'Les jeux de cette séquence arrivent bientôt.') + '</section>';
    } else {
      if (normaux.length) {
        html += '<section class="section" aria-labelledby="t-jeux-seq"><h2 class="titre-section" id="t-jeux-seq">' + I('manette') + 'Les jeux</h2>' +
          grille(normaux) + '</section>';
      }
      if (boss.length) {
        html += '<section class="zone-boss" aria-labelledby="t-boss">' +
          '<h2 class="titre-section" id="t-boss">' + I('couronne') + 'Boss final</h2>' +
          '<p class="intro-section">Le grand défi de la séquence : utilise tout ce que tu as appris !</p>' +
          grille(boss) + '</section>';
      }
    }

    html += '<nav class="seq-voisines" aria-label="Autres séquences">' +
      (precedente ? '<a class="btn btn-3d btn-sombre" href="#/parcours/' + precedente.numero + '">' + I('retour') + 'Séquence ' + precedente.numero + '</a>' : '<span></span>') +
      (suivante ? '<a class="btn btn-3d btn-sombre" href="#/parcours/' + suivante.numero + '">Séquence ' + suivante.numero + I('suivant') + '</a>' : '<span></span>') +
    '</nav>';

    return { titre: 'Séquence ' + seq.numero + ' — ' + seq.titre, html: html };
  }

  /* ---------------------------------------------------------------------- */
  /* Je m'entraîne                                                           */
  /* ---------------------------------------------------------------------- */
  function entrainement(modele, notionInitiale) {
    var etat = { texte: '', categorie: null, notion: null, competence: null };
    if (notionInitiale && modele.notionsParId.has(notionInitiale)) {
      etat.notion = notionInitiale;
      etat.categorie = modele.notionsParId.get(notionInitiale).categorie;
    }

    var disponibles = modele.jeux.filter(function (j) { return j.acces.jouable; });
    var compteParNotion = {};
    disponibles.forEach(function (j) { j.notions.forEach(function (n) { compteParNotion[n] = (compteParNotion[n] || 0) + 1; }); });

    function premiereSequence(n) { return n.sequences.length ? n.sequences[0] : 99; }
    var notionsTriees = modele.notions.slice().sort(function (a, b) {
      return premiereSequence(a) - premiereSequence(b) || a.libelle.localeCompare(b.libelle, 'fr');
    });

    var html = '<header class="entete-page">' +
        '<h1 tabindex="-1">' + I('cible') + 'Je m’entraîne</h1>' +
        '<p>Je choisis ce que je veux travailler.</p>' +
      '</header>' +
      '<div class="barre-recherche" role="search">' +
        '<label class="champ-recherche" for="recherche-entrainement">' + I('loupe') +
          '<span class="sr-only">Chercher</span>' +
          '<input type="search" id="recherche-entrainement" autocomplete="off" spellcheck="false" placeholder="Je cherche… (ex. : les nombres, l’heure)">' +
        '</label>' +
        '<button type="button" class="btn btn-3d btn-sombre" data-action="reinitialiser">' + I('reinitialiser') + 'Réinitialiser</button>' +
      '</div>' +

      '<section class="section-filtres" aria-labelledby="t-competences">' +
        '<h2 class="titre-filtre" id="t-competences">Je veux…</h2>' +
        '<div class="tuiles-competences" id="zone-competences"></div>' +
      '</section>' +

      '<section class="section-filtres" aria-labelledby="t-notions">' +
        '<h2 class="titre-filtre" id="t-notions">Je veux travailler…</h2>' +
        '<div class="onglets" role="group" aria-label="Catégories" id="zone-categories"></div>' +
        '<div id="zone-notions"></div>' +
      '</section>' +

      '<section class="section resultats" aria-labelledby="titre-resultats">' +
        '<h2 class="titre-section" id="titre-resultats" aria-live="polite"></h2>' +
        '<div id="zone-resultats"></div>' +
      '</section>';

    function htmlCompetences() {
      return modele.competences.map(function (c) {
        var actif = etat.competence === c.id;
        return '<button type="button" class="tuile-competence" data-competence="' + e(c.id) + '" aria-pressed="' + actif + '">' +
          '<span class="tuile-icone" aria-hidden="true">' + I(c.icone) + '</span>' +
          '<span class="tuile-action">' + e(c.action) + '</span>' +
          '<span class="tuile-libelle">' + e(c.libelle) + '</span>' +
        '</button>';
      }).join('');
    }

    function htmlCategories() {
      var boutons = [{ id: null, libelle: 'Tout', icone: 'filtre' }].concat(modele.categories);
      return boutons.map(function (c) {
        var actif = etat.categorie === c.id;
        return '<button type="button" class="onglet" data-categorie="' + e(c.id || '') + '" aria-pressed="' + actif + '">' + I(c.icone) + e(c.libelle) + '</button>';
      }).join('');
    }

    function chip(n) {
      var actif = etat.notion === n.id;
      var nb = compteParNotion[n.id] || 0;
      return '<button type="button" class="chip-notion' + (nb ? '' : ' sans-jeu') + '" data-notion="' + e(n.id) + '" aria-pressed="' + actif + '">' +
        e(n.libelle) +
        (n.sequences.length ? '<span class="chip-seq" aria-hidden="true">S' + n.sequences.join(', S') + '</span>' : '') +
        (nb ? '<span class="chip-compte">' + nb + '<span class="sr-only"> ' + (nb > 1 ? 'jeux' : 'jeu') + '</span></span>' : '<span class="sr-only"> (aucun jeu ouvert)</span>') +
      '</button>';
    }

    function htmlNotions() {
      var liste = F.notionsCorrespondantes(notionsTriees, etat.texte);
      if (etat.notion && !liste.some(function (n) { return n.id === etat.notion; })) liste.unshift(modele.notionsParId.get(etat.notion));
      if (etat.categorie) liste = liste.filter(function (n) { return n.categorie === etat.categorie || n.id === etat.notion; });
      if (!liste.length) return '<p class="aucune-notion">Aucune notion ne correspond à ce mot.</p>';
      if (etat.categorie) return '<div class="chips">' + liste.map(chip).join('') + '</div>';
      return modele.categories.map(function (cat) {
        var dansCat = liste.filter(function (n) { return n.categorie === cat.id; });
        if (!dansCat.length) return '';
        return '<div class="groupe-notions"><h3 class="groupe-titre">' + I(cat.icone) + e(cat.libelle) + '</h3>' +
          '<div class="chips">' + dansCat.map(chip).join('') + '</div></div>';
      }).join('');
    }

    function criteres() {
      var c = F.criteresVides();
      c.texte = etat.texte;
      c.notion = etat.notion;
      c.categorie = etat.notion ? null : etat.categorie;
      c.competence = etat.competence;
      return c;
    }

    function htmlResultats(titre) {
      var c = criteres();
      var tous = F.appliquer(modele.jeux, c, modele);
      var jouables = F.trier(tous.filter(function (j) { return j.acces.jouable; }), 'sequence');
      var bientot = tous.filter(function (j) { return j.acces.etat === 'prochainement'; }).length;
      var fermes = tous.filter(function (j) { return j.acces.etat === 'verrouille'; }).length;
      var filtreActif = F.estActif(c);

      titre.innerHTML = I('manette') + (filtreActif ? 'Résultats' : 'Tous les jeux ouverts') +
        ' <span class="compteur">' + U.pluriel(jouables.length, 'jeu', 'jeux') + '</span>';

      var notes = [];
      if (bientot) notes.push('De nouveaux jeux arrivent bientôt.');
      if (fermes) notes.push(fermes > 1 ? fermes + ' jeux ne sont pas encore ouverts.' : '1 jeu n’est pas encore ouvert.');

      if (!jouables.length) {
        return C.etatVide('loupe',
          filtreActif ? 'Aucun jeu ouvert ne correspond à ta recherche.' : 'Aucun jeu n’est ouvert pour le moment.',
          (notes.length ? e(notes.join(' ')) + '<br>' : '') + (filtreActif ? 'Essaie un autre mot ou une autre notion.' : 'Reviens bientôt !'),
          filtreActif ? '<button type="button" class="btn btn-3d btn-sombre" data-action="reinitialiser">' + I('reinitialiser') + 'Réinitialiser</button>' : '');
      }
      return C.grilleJeux(jouables, modele) + (notes.length ? '<p class="note-resultats">' + I('info') + e(notes.join(' ')) + '</p>' : '');
    }

    function apres(racineVue) {
      var champ = racineVue.querySelector('#recherche-entrainement');
      var zones = {
        competences: racineVue.querySelector('#zone-competences'),
        categories: racineVue.querySelector('#zone-categories'),
        notions: racineVue.querySelector('#zone-notions'),
        resultats: racineVue.querySelector('#zone-resultats'),
        titre: racineVue.querySelector('#titre-resultats')
      };

      // Redessine en gardant le focus clavier sur le même bouton.
      function rafraichir() {
        if (!document.body.contains(champ)) return; // l'élève a déjà changé de page
        var actif = document.activeElement;
        var cle = actif && actif.dataset ? (actif.dataset.notion && 'notion:' + actif.dataset.notion) ||
          (actif.dataset.categorie !== undefined && 'categorie:' + actif.dataset.categorie) ||
          (actif.dataset.competence && 'competence:' + actif.dataset.competence) || null : null;
        zones.competences.innerHTML = htmlCompetences();
        zones.categories.innerHTML = htmlCategories();
        zones.notions.innerHTML = htmlNotions();
        zones.resultats.innerHTML = htmlResultats(zones.titre);
        if (cle) {
          var p = cle.indexOf(':');
          var sel = '[data-' + cle.slice(0, p) + '="' + cle.slice(p + 1).replace(/"/g, '') + '"]';
          var cible = racineVue.querySelector(sel);
          if (cible) cible.focus();
        }
      }

      var minuterie = null;
      champ.addEventListener('input', function () {
        clearTimeout(minuterie);
        minuterie = setTimeout(function () { etat.texte = champ.value; rafraichir(); }, 160);
      });

      racineVue.addEventListener('click', function (ev) {
        var b = ev.target.closest('button');
        if (!b || !racineVue.contains(b)) return;
        if (b.dataset.action === 'reinitialiser') {
          etat = { texte: '', categorie: null, notion: null, competence: null };
          champ.value = '';
          rafraichir();
          champ.focus();
        } else if (b.dataset.competence) {
          etat.competence = etat.competence === b.dataset.competence ? null : b.dataset.competence;
          rafraichir();
        } else if (b.dataset.categorie !== undefined) {
          var cat = b.dataset.categorie || null;
          etat.categorie = cat;
          if (etat.notion && cat && modele.notionsParId.get(etat.notion).categorie !== cat) etat.notion = null;
          rafraichir();
        } else if (b.dataset.notion) {
          etat.notion = etat.notion === b.dataset.notion ? null : b.dataset.notion;
          rafraichir();
        }
      });

      rafraichir();
    }

    return { titre: 'Je m’entraîne', html: html, apres: apres };
  }

  /* ---------------------------------------------------------------------- */
  /* Tous les jeux : la bibliothèque                                         */
  /* ---------------------------------------------------------------------- */
  function bibliotheque(modele) {
    var visibles = modele.jeuxVisibles();
    var notionsUtilisees = {};
    var typesUtilises = {};
    visibles.forEach(function (j) {
      j.notions.forEach(function (n) { notionsUtilisees[n] = true; });
      if (j.type) typesUtilises[j.type] = true;
    });

    function option(valeur, texte) { return '<option value="' + e(valeur) + '">' + e(texte) + '</option>'; }
    function champSelect(id, libelle, options) {
      return '<div class="champ"><label for="' + id + '">' + libelle + '</label><select id="' + id + '">' + options + '</select></div>';
    }

    var optSequences = option('', 'Toutes') + modele.sequences.map(function (s) { return option(s.numero, s.numero + ' · ' + s.titre); }).join('');
    var optNotions = option('', 'Toutes') + modele.categories.map(function (cat) {
      var ns = modele.notions.filter(function (n) { return n.categorie === cat.id && notionsUtilisees[n.id]; });
      if (!ns.length) return '';
      return '<optgroup label="' + e(cat.libelle) + '">' + ns.map(function (n) { return option(n.id, n.libelle); }).join('') + '</optgroup>';
    }).join('');
    var optCompetences = option('', 'Toutes') + modele.competences.map(function (c) { return option(c.id, c.libelle); }).join('');
    var optTypes = option('', 'Tous') + modele.types.filter(function (t) { return typesUtilises[t.id]; }).map(function (t) { return option(t.id, t.libelle); }).join('');
    var optDifficultes = option('', 'Toutes') + modele.difficultes.map(function (d) { return option(d.id, d.libelle); }).join('') + option('non-renseignee', 'Non précisée');
    var optDispo = option('', 'Tous') + option('disponible', 'Disponible') + option('verrouille', 'Verrouillé') + option('prochainement', 'Bientôt');
    var optTri = Object.keys(F.TRIS).map(function (k) { return option(k, F.TRIS[k].libelle); }).join('');

    var html = '<header class="entete-page">' +
        '<h1 tabindex="-1">' + I('manette') + 'Tous les jeux</h1>' +
        '<p>Je retrouve tous les jeux de FLE ARCADE.</p>' +
      '</header>' +
      '<form class="barre-filtres" id="filtres-biblio" role="search" aria-label="Filtres" onsubmit="return false">' +
        '<div class="champ champ-large"><label for="f-texte">Chercher</label>' +
          '<span class="champ-recherche compact">' + I('loupe') + '<input type="search" id="f-texte" autocomplete="off" spellcheck="false" placeholder="Titre, notion…"></span></div>' +
        champSelect('f-sequence', 'Séquence', optSequences) +
        champSelect('f-notion', 'Notion', optNotions) +
        champSelect('f-competence', 'Compétence', optCompetences) +
        champSelect('f-type', 'Type de jeu', optTypes) +
        champSelect('f-difficulte', 'Difficulté', optDifficultes) +
        champSelect('f-dispo', 'Disponibilité', optDispo) +
        champSelect('f-tri', 'Trier', optTri) +
        '<div class="champ champ-bouton"><button type="button" class="btn btn-3d btn-sombre" data-action="reinitialiser">' + I('reinitialiser') + 'Réinitialiser</button></div>' +
      '</form>' +
      '<p class="compte-resultats" id="compte-biblio" aria-live="polite"></p>' +
      '<div id="zone-biblio"></div>';

    function apres(racineVue) {
      var form = racineVue.querySelector('#filtres-biblio');
      var zone = racineVue.querySelector('#zone-biblio');
      var compte = racineVue.querySelector('#compte-biblio');
      var $ = function (id) { return racineVue.querySelector('#' + id); };
      function nombre(v) { return v === '' ? null : parseInt(v, 10); }
      function texteOuNull(v) { return v === '' ? null : v; }

      function rafraichir() {
        if (!document.body.contains(form)) return; // l'élève a déjà changé de page
        var c = F.criteresVides();
        c.texte = $('f-texte').value;
        c.sequence = nombre($('f-sequence').value);
        c.notion = texteOuNull($('f-notion').value);
        c.competence = texteOuNull($('f-competence').value);
        c.type = texteOuNull($('f-type').value);
        c.difficulte = texteOuNull($('f-difficulte').value);
        c.disponibilite = texteOuNull($('f-dispo').value);
        var resultats = F.trier(F.appliquer(modele.jeux, c, modele), $('f-tri').value);
        compte.innerHTML = I('manette') + U.pluriel(resultats.length, 'jeu', 'jeux') + (F.estActif(c) ? ' sur ' + visibles.length : '');
        zone.innerHTML = resultats.length
          ? C.grilleJeux(resultats, modele)
          : C.etatVide('loupe', visibles.length ? 'Aucun jeu ne correspond à ces filtres.' : 'Le catalogue est vide pour le moment.',
              visibles.length ? 'Change un filtre ou clique sur « Réinitialiser ».' : '',
              visibles.length ? '<button type="button" class="btn btn-3d btn-sombre" data-action="reinitialiser">' + I('reinitialiser') + 'Réinitialiser</button>' : '');
      }

      var minuterie = null;
      form.addEventListener('input', function (ev) {
        if (ev.target.id === 'f-texte') { clearTimeout(minuterie); minuterie = setTimeout(rafraichir, 160); }
      });
      form.addEventListener('change', function (ev) { if (ev.target.tagName === 'SELECT') rafraichir(); });
      racineVue.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-action="reinitialiser"]');
        if (!b) return;
        form.reset();
        rafraichir();
        $('f-texte').focus();
      });
      rafraichir();
    }

    return { titre: 'Tous les jeux', html: html, apres: apres };
  }

  /* ---------------------------------------------------------------------- */
  /* Pages d'erreur                                                          */
  /* ---------------------------------------------------------------------- */
  function introuvable() {
    return {
      titre: 'Page introuvable',
      html: C.etatVide('alerte', '<span role="heading" aria-level="1" tabindex="-1">Cette page n’existe pas.</span>', 'Retourne à l’accueil.',
        '<a class="btn btn-3d btn-jouer" href="#/">' + I('maison') + 'Accueil</a>')
    };
  }

  function erreurChargement(erreur) {
    var locale = racine.location && racine.location.protocol === 'file:';
    var detail = erreur && erreur.message ? erreur.message : String(erreur);
    return {
      titre: 'Erreur',
      html: '<div class="erreur-chargement" role="alert">' +
        '<span class="etat-vide-icone" aria-hidden="true">' + I('alerte') + '</span>' +
        '<h1 tabindex="-1">Oups ! L’arcade ne peut pas s’ouvrir.</h1>' +
        '<p>Demande de l’aide à ton professeur.</p>' +
        '<button type="button" class="btn btn-3d btn-jouer" onclick="location.reload()">' + I('reinitialiser') + 'Réessayer</button>' +
        '<details class="details-prof"><summary>Pour le professeur</summary>' +
          '<p>' + e(detail) + '</p>' +
          (locale
            ? '<p><b>La page est ouverte directement depuis un fichier.</b> Les navigateurs bloquent alors la lecture des fichiers JSON. Lance un petit serveur local (voir <code>docs/INSTALLATION-ET-PUBLICATION.md</code>, étape 2) ou utilise l’adresse GitHub Pages.</p>'
            : '<p>Vérifie que les quatre fichiers du dossier <code>data/</code> sont présents et valides (l’outil <code>outils/gestion-catalogue.html</code> peut les vérifier).</p>') +
        '</details>' +
      '</div>'
    };
  }

  FLE.vues = {
    accueil: accueil,
    parcours: parcours,
    sequence: sequence,
    entrainement: entrainement,
    bibliotheque: bibliotheque,
    introuvable: introuvable,
    erreurChargement: erreurChargement
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
