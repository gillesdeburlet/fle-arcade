/*
 * FLE ARCADE — grammaire.js
 * Rubrique « Grammaire en jeux » (#/grammaire).
 * Ses jeux sont décrits dans data/grammaire.json, À PART du catalogue (data/jeux.json) :
 * ils n'apparaissent ni dans les séquences, ni dans « Je m'entraîne », ni dans « Tous les jeux ».
 * Un jeu de la rubrique s'ouvre avec jouer.html?grammaire=<identifiant>.
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE = racine.FLE || {};
  var COULEURS = ['corail', 'violet', 'turquoise', 'ocre', 'vert', 'marine'];
  var STATUTS = ['pret', 'en-developpement', 'masque'];
  var promesse = null;

  function e(t) { return FLE.utils.echapper(t); }
  function I(n, c) { return FLE.icone(n, c); }

  /** Remet une fiche en forme (valeurs manquantes ou inconnues → valeurs sûres). */
  function preparer(f, i) {
    var id = String(f.id || '').toLowerCase();
    if (!/^[a-z0-9-]+$/.test(id)) return null;
    var url = String(f.url || 'jeux/' + id + '/index.html');
    if (!/^jeux\/[a-z0-9\/._-]+$/i.test(url)) return null; // seulement un fichier du site
    return {
      id: id,
      titre: String(f.titre || id),
      description: f.description ? String(f.description) : '',
      notion: f.notion ? String(f.notion) : '',
      themes: Array.isArray(f.themes) ? f.themes.map(String) : [],
      couleur: COULEURS.indexOf(f.couleur) >= 0 ? f.couleur : 'violet',
      image: f.image ? String(f.image) : null,
      url: url,
      statut: STATUTS.indexOf(f.statut) >= 0 ? f.statut : 'en-developpement',
      nouveaute: !!f.nouveaute,
      telephone: f.telephone === true, // proposé dans « Sur mon téléphone » (#/telephone)
      ordre: i
    };
  }

  /** Charge data/grammaire.json (une seule fois). @returns {Promise<Array>} les jeux visibles */
  function charger(base) {
    if (!promesse) {
      promesse = fetch((base || 'data/') + 'grammaire.json', { cache: 'no-cache' })
        .then(function (r) {
          if (!r.ok) throw new Error('Le fichier grammaire.json est introuvable (erreur ' + r.status + ').');
          return r.json();
        })
        .then(function (d) {
          return (d && Array.isArray(d.jeux) ? d.jeux : []).map(preparer)
            .filter(function (j) { return j && j.statut !== 'masque'; });
        });
      promesse.catch(function () { promesse = null; }); // on pourra réessayer
    }
    return promesse;
  }

  function lienJouer(jeu, depuis) {
    return 'jouer.html?grammaire=' + encodeURIComponent(jeu.id) + '&depuis=' + encodeURIComponent(depuis || '#/grammaire');
  }

  function vignette(jeu, grande) {
    return '<div class="vignette c-' + e(jeu.couleur) + (grande ? ' vignette-grande' : '') + '">' +
      '<span class="vignette-motif" aria-hidden="true"></span>' +
      '<span class="vignette-icone" aria-hidden="true">' + I('grammaire') + '</span>' +
      (jeu.image ? '<img src="' + e(jeu.image) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">' : '') +
    '</div>';
  }

  /** Carte d'un jeu de grammaire. @param {string} [depuis] adresse de retour (par défaut #/grammaire) */
  function carte(jeu, depuis) {
    var pret = jeu.statut === 'pret';
    return '<article class="carte-jeu c-' + e(jeu.couleur) + ' etat-' + (pret ? 'disponible' : 'prochainement') + '">' +
      '<div class="carte-jeu-image">' + vignette(jeu) +
        '<div class="carte-jeu-badges">' +
          (pret ? '' : '<span class="badge-etat etat-prochainement">' + I('sablier') + 'Bientôt</span>') +
          (jeu.nouveaute ? '<span class="badge-nouveau">' + I('etoile') + 'Nouveau</span>' : '') +
        '</div>' +
      '</div>' +
      '<div class="carte-jeu-corps">' +
        '<h3 class="carte-jeu-titre">' + e(jeu.titre) + '</h3>' +
        (jeu.description ? '<p class="carte-jeu-desc">' + e(jeu.description) + '</p>' : '') +
        (jeu.notion ? '<span class="puce-seq c-' + e(jeu.couleur) + '">' + e(jeu.notion) + '</span>' : '') +
        (jeu.themes.length ? '<ul class="puces-notions" aria-label="Thèmes">' + jeu.themes.map(function (t) { return '<li>' + e(t) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="carte-jeu-action">' + (pret
          ? '<a class="btn btn-3d btn-jouer" href="' + e(lienJouer(jeu, depuis)) + '">' + I('jouer') + '<span>Jouer<span class="sr-only"> à ' + e(jeu.titre) + '</span></span></a>'
          : '<span class="btn btn-inactif btn-bientot" aria-disabled="true">' + I('sablier') + '<span>Bientôt</span></span>') +
        '</div>' +
      '</div>' +
    '</article>';
  }

  /** La vue #/grammaire (même forme que les autres vues de vues.js). */
  function vue() {
    var html = '<header class="entete-page">' +
      '<h1 tabindex="-1">' + I('grammaire') + 'Grammaire en jeux</h1>' +
      '<p>Des jeux rapides pour s’entraîner à la grammaire, sur l’ordinateur ou sur le téléphone.</p>' +
    '</header>' +
    '<div id="grammaire-liste"><div class="chargement-page" role="status"><span class="roue" aria-hidden="true"></span><span>Chargement…</span></div></div>';

    function apres(racineVue) {
      var zone = racineVue.querySelector('#grammaire-liste');
      charger('data/').then(function (jeux) {
        zone.innerHTML = jeux.length
          ? '<div class="grille-jeux">' + jeux.map(function (j) { return carte(j); }).join('') + '</div>'
          : FLE.composants.etatVide('manette', 'Les jeux de grammaire arrivent bientôt.', 'Reviens dans quelques jours !');
      }).catch(function (err) {
        if (racine.console) console.error('[FLE ARCADE]', err);
        zone.innerHTML = FLE.composants.etatVide('alerte', 'Les jeux de grammaire ne peuvent pas s’afficher.', 'Réessaie dans un moment.');
      });
    }
    return { titre: 'Grammaire en jeux', html: html, apres: apres };
  }

  FLE.grammaire = { charger: charger, vue: vue, vignette: vignette, carte: carte };
})(typeof globalThis !== 'undefined' ? globalThis : window);
