/*
 * FLE ARCADE — jouer.js
 * Page de jeu (jouer.html?id=identifiant-du-jeu).
 * Vérifie l'accès avec le même module que le reste du site (acces.js),
 * puis charge le jeu SEULEMENT quand l'élève clique sur « Commencer ».
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE;
  var U = FLE.utils;
  var e = U.echapper;
  var I = function (n, c) { return FLE.icone(n, c); };

  var DELAI_LENT = 20000; // ms avant d'afficher « le jeu met du temps à charger »

  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(racine.location.search);
  var idJeu = params.get('id') || '';
  var idGrammaire = params.get('grammaire') || ''; // jeu de la rubrique « Grammaire en jeux » (data/grammaire.json)
  var depuis = params.get('depuis') || '';
  var adresseRetour = 'index.html' + (/^#\/[a-z0-9\/-]*$/i.test(depuis) ? depuis : '#/');

  var jeu = null;
  var minuterieLente = null;

  function montrer(id) {
    ['ecran-intro', 'ecran-jeu', 'ecran-message'].forEach(function (x) { $(x).hidden = x !== id; });
    document.body.classList.toggle('en-jeu', id === 'ecran-jeu');
    $('actions-jeu').hidden = id !== 'ecran-jeu';
  }

  function message(icone, titre, texte, detailProf, boutons) {
    $('ecran-message').innerHTML = '<div class="panneau-message">' +
      '<span class="etat-vide-icone" aria-hidden="true">' + I(icone) + '</span>' +
      '<h1 tabindex="-1">' + e(titre) + '</h1>' +
      (texte ? '<p>' + e(texte) + '</p>' : '') +
      '<div class="boutons">' + (boutons || '') +
        '<a class="btn btn-3d btn-jouer" href="' + e(adresseRetour) + '">' + I('retour') + 'Retour à FLE ARCADE</a>' +
      '</div>' +
      (detailProf ? '<details class="details-prof"><summary>Pour le professeur</summary><p>' + detailProf + '</p></details>' : '') +
    '</div>';
    montrer('ecran-message');
    var h = $('ecran-message').querySelector('h1');
    if (h) h.focus();
  }

  function afficherIntro(modele) {
    var C = FLE.composants;
    var acces = jeu.acces;
    document.title = jeu.titre + ' · FLE ARCADE';
    $('titre-barre').textContent = jeu.titre;

    var notions = jeu.notions.map(function (n) { var no = modele.notionsParId.get(n); return no ? no.libelle : null; }).filter(Boolean);
    var bloc;
    if (acces.jouable) {
      bloc = '<button type="button" class="btn btn-3d btn-jouer btn-geant" id="bouton-commencer">' + I('jouer') + 'Commencer</button>' +
        (jeu.lancement === 'direct' ? '<p class="note-direct">' + I('info') + 'Le jeu s’ouvre sur toute la page. Pour revenir, utilise la flèche ← du navigateur.</p>' : '');
    } else if (acces.etat === 'verrouille') {
      bloc = '<div class="bandeau-verrou petit" role="status"><span class="bandeau-verrou-icone" aria-hidden="true">' + I('cadenas') + '</span>' +
        '<div><p class="bandeau-verrou-titre">' + e(acces.message) + '</p><p>Tu pourras jouer bientôt.</p></div></div>';
    } else {
      bloc = '<div class="bandeau-verrou petit bientot" role="status"><span class="bandeau-verrou-icone" aria-hidden="true">' + I('sablier') + '</span>' +
        '<div><p class="bandeau-verrou-titre">Ce jeu arrive bientôt.</p><p>Il est encore en préparation.</p></div></div>';
    }

    $('ecran-intro').innerHTML = '<article class="intro-jeu c-' + e(jeu.couleur) + (jeu.bossFinal ? ' est-boss' : '') + '">' +
      '<div class="intro-jeu-image">' + C.vignette(jeu, modele, true) + '</div>' +
      '<div class="intro-jeu-texte">' +
        (jeu.bossFinal ? '<span class="badge-boss">' + I('couronne') + 'Boss final</span>' : '') +
        '<h1 tabindex="-1">' + e(jeu.titre) + '</h1>' +
        (jeu.description ? '<p class="intro-jeu-desc">' + e(jeu.description) + '</p>' : '') +
        '<div class="intro-jeu-infos">' + C.puceSequence(jeu) + C.badgeDifficulte(jeu, modele) + C.typeDeJeu(jeu, modele) + '</div>' +
        (notions.length ? '<h2 class="intro-sous-titre">' + I('livre') + 'J’apprends</h2><ul class="puces-notions">' + notions.map(function (n) { return '<li>' + e(n) + '</li>'; }).join('') + '</ul>' : '') +
        (jeu.niveaux.length ? '<h2 class="intro-sous-titre">' + I('eclair') + 'Niveaux</h2>' + C.listeNiveaux(jeu, modele) : '') +
        '<div class="intro-jeu-action">' + bloc + '</div>' +
      '</div>' +
    '</article>';
    montrer('ecran-intro');

    var bouton = $('bouton-commencer');
    if (bouton) { bouton.addEventListener('click', lancer); bouton.focus(); }
    else { var h = $('ecran-intro').querySelector('h1'); if (h) h.focus(); }
  }

  /** Vérifie que le fichier du jeu existe (sans le télécharger). */
  function verifierFichier(url) {
    if (racine.location.protocol === 'file:' || !racine.fetch) return Promise.resolve(true);
    return fetch(url, { method: 'HEAD', cache: 'no-cache' })
      .then(function (r) { return r.status !== 404; })
      .catch(function () { return true; }); // en cas de doute, on laisse l'iframe essayer
  }

  function erreurChargement() {
    clearTimeout(minuterieLente);
    $('cadre-iframe').removeAttribute('src');
    message('alerte', 'Le jeu ne peut pas être chargé.', 'Réessaie dans un moment.',
      'Fichier attendu : <code>' + e(jeu.url) + '</code>. Vérifie que ce fichier existe dans le dépôt et que le chemin de la fiche est correct (respecte les majuscules).',
      '<button type="button" class="btn btn-3d btn-sombre" id="bouton-reessayer">' + I('reinitialiser') + 'Réessayer</button>');
    $('bouton-reessayer').addEventListener('click', lancer);
  }

  function lancer() {
    if (!jeu || !jeu.acces.jouable) return; // double vérification : aucun lancement sans autorisation
    if (jeu.lancement === 'direct') { racine.location.href = jeu.url; return; }

    montrer('ecran-jeu');
    var iframe = $('cadre-iframe');
    var chargement = $('chargement');
    chargement.hidden = false;
    $('chargement-lent').hidden = true;
    iframe.title = jeu.titre;

    verifierFichier(jeu.url).then(function (existe) {
      if (!existe) { erreurChargement(); return; }
      iframe.onload = function () {
        if (!iframe.getAttribute('src')) return;
        clearTimeout(minuterieLente);
        chargement.hidden = true;
        // Donne le clavier au jeu (flèches, espace…).
        try { iframe.contentWindow.focus(); } catch (err) { iframe.focus(); }
        iframe.focus();
      };
      iframe.src = jeu.url;
      clearTimeout(minuterieLente);
      minuterieLente = setTimeout(function () { $('chargement-lent').hidden = false; }, DELAI_LENT);
    });
  }

  /* --- Plein écran ------------------------------------------------------- */
  function preparerPleinEcran() {
    var bouton = $('bouton-plein-ecran');
    var cadre = $('cadre-jeu');
    if (!document.fullscreenEnabled || !cadre.requestFullscreen) { bouton.hidden = true; return; }
    function majBouton() {
      var actif = !!document.fullscreenElement;
      bouton.innerHTML = I(actif ? 'quitter-plein-ecran' : 'plein-ecran') + '<span>' + (actif ? 'Quitter le plein écran' : 'Plein écran') + '</span>';
      bouton.setAttribute('aria-pressed', String(actif));
    }
    bouton.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else cadre.requestFullscreen().catch(function () { /* refusé par le navigateur */ });
    });
    document.addEventListener('fullscreenchange', function () {
      majBouton();
      try { $('cadre-iframe').contentWindow.focus(); } catch (err) { /* rien */ }
    });
    majBouton();
  }

  function demarrer() {
    document.querySelectorAll('[data-retour]').forEach(function (a) { a.setAttribute('href', adresseRetour); });
    preparerPleinEcran();
    $('bouton-recharger').addEventListener('click', function () {
      var iframe = $('cadre-iframe');
      if (!iframe.getAttribute('src')) return;
      $('chargement').hidden = false;
      iframe.src = jeu.url;
    });
    $('bouton-ouvrir-direct').addEventListener('click', function () {
      if (jeu && jeu.acces.jouable) racine.location.href = jeu.url;
    });

    if (idGrammaire) { demarrerGrammaire(); return; }

    FLE.catalogue.charger('data/').then(function (modele) {
      if (FLE.theme) FLE.theme.definirDefaut(modele.configuration.theme);
      if (FLE.passerelle) FLE.passerelle.initialiser(modele.configuration); // inactif en 1.0
      jeu = modele.jeuxParId.get(idJeu) || null;
      if (!jeu || jeu.acces.etat === 'masque') {
        message('alerte', 'Ce jeu n’existe pas.', 'Retourne à FLE ARCADE pour choisir un autre jeu.',
          idJeu ? 'Identifiant demandé : <code>' + e(idJeu) + '</code> (absent du catalogue ou masqué).' : '');
        return;
      }
      afficherIntro(modele);
    }).catch(function (err) {
      var vue = FLE.vues && FLE.vues.erreurChargement ? FLE.vues.erreurChargement(err) : null;
      $('ecran-message').innerHTML = vue ? vue.html : '<p>Erreur de chargement.</p>';
      montrer('ecran-message');
    });
  }

  /* --- Jeux de la rubrique « Grammaire en jeux » ------------------------- */
  /* Hors catalogue : pas de séquence ni de verrouillage. Seul le statut « pret » rend le jeu jouable. */
  function demarrerGrammaire() {
    var themeDefaut = FLE.catalogue.charger('data/').then(function (modele) {
      if (FLE.theme) FLE.theme.definirDefaut(modele.configuration.theme);
    }, function () { /* le thème par défaut n'est pas indispensable */ });
    Promise.all([FLE.grammaire.charger('data/'), themeDefaut]).then(function (r) {
      var fiche = r[0].filter(function (j) { return j.id === idGrammaire; })[0];
      if (!fiche) {
        message('alerte', 'Ce jeu n’existe pas.', 'Retourne à FLE ARCADE pour choisir un autre jeu.',
          'Identifiant demandé : <code>' + e(idGrammaire) + '</code> (absent de data/grammaire.json ou masqué).');
        return;
      }
      var pret = fiche.statut === 'pret';
      jeu = { titre: fiche.titre, url: fiche.url, lancement: 'iframe', acces: { jouable: pret, etat: pret ? 'disponible' : 'prochainement' } };
      document.title = fiche.titre + ' · Grammaire en jeux · FLE ARCADE';
      $('titre-barre').textContent = fiche.titre;
      $('ecran-intro').innerHTML = '<article class="intro-jeu c-' + e(fiche.couleur) + '">' +
        '<div class="intro-jeu-image">' + FLE.grammaire.vignette(fiche, true) + '</div>' +
        '<div class="intro-jeu-texte">' +
          '<h1 tabindex="-1">' + e(fiche.titre) + '</h1>' +
          (fiche.description ? '<p class="intro-jeu-desc">' + e(fiche.description) + '</p>' : '') +
          '<div class="intro-jeu-infos"><span class="puce-seq c-' + e(fiche.couleur) + '">' + I('grammaire') + ' Grammaire en jeux</span></div>' +
          (fiche.notion ? '<h2 class="intro-sous-titre">' + I('livre') + 'J’apprends</h2><ul class="puces-notions"><li>' + e(fiche.notion) + '</li></ul>' : '') +
          (fiche.themes.length ? '<h2 class="intro-sous-titre">' + I('eclair') + 'Thèmes</h2><ul class="puces-notions">' + fiche.themes.map(function (t) { return '<li>' + e(t) + '</li>'; }).join('') + '</ul>' : '') +
          '<div class="intro-jeu-action">' + (pret
            ? '<button type="button" class="btn btn-3d btn-jouer btn-geant" id="bouton-commencer">' + I('jouer') + 'Commencer</button>'
            : '<div class="bandeau-verrou petit bientot" role="status"><span class="bandeau-verrou-icone" aria-hidden="true">' + I('sablier') + '</span>' +
              '<div><p class="bandeau-verrou-titre">Ce jeu arrive bientôt.</p><p>Il est encore en préparation.</p></div></div>') +
          '</div>' +
        '</div>' +
      '</article>';
      montrer('ecran-intro');
      var bouton = $('bouton-commencer');
      if (bouton) { bouton.addEventListener('click', lancer); bouton.focus(); }
    }).catch(function (err) {
      if (racine.console) console.error('[FLE ARCADE]', err);
      message('alerte', 'Le jeu ne peut pas être chargé.', 'Réessaie dans un moment.', e(err && err.message ? err.message : String(err)));
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})(window);
