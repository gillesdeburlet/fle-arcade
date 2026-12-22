/*
 * FLE ARCADE — catalogue.js
 * Charge les quatre fichiers de data/ et prépare un « modèle » unique,
 * utilisé par toutes les vues. Ajouter un jeu = modifier data/jeux.json, rien d'autre.
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE = racine.FLE || {};
  var U = FLE.utils;

  var FICHIERS = {
    sequences: 'sequences.json',
    notions: 'notions.json',
    jeux: 'jeux.json',
    configuration: 'configuration.json'
  };

  var COULEURS = ['corail', 'violet', 'turquoise', 'ocre', 'vert', 'marine'];

  /** Erreur de chargement lisible (nom du fichier + explication). */
  function ErreurCatalogue(message, fichier, cause) {
    var e = new Error(message);
    e.name = 'ErreurCatalogue';
    e.fichier = fichier || null;
    e.cause = cause || null;
    return e;
  }

  function chargerFichier(base, nom) {
    var url = base + nom;
    return fetch(url, { cache: 'no-cache' })
      .then(function (reponse) {
        if (!reponse.ok) throw ErreurCatalogue('Le fichier ' + nom + ' est introuvable (erreur ' + reponse.status + ').', nom);
        return reponse.text();
      }, function (cause) {
        throw ErreurCatalogue('Le fichier ' + nom + ' n’a pas pu être lu.', nom, cause);
      })
      .then(function (texte) {
        try { return JSON.parse(texte); } catch (cause) {
          throw ErreurCatalogue('Le fichier ' + nom + ' contient une erreur d’écriture JSON (' + cause.message + ').', nom, cause);
        }
      });
  }

  /**
   * Charge les données depuis le dossier data/ (chemin relatif à la page).
   * @returns {Promise<object>} le modèle préparé
   */
  function charger(base) {
    base = base || 'data/';
    var noms = Object.keys(FICHIERS);
    return Promise.all(noms.map(function (cle) { return chargerFichier(base, FICHIERS[cle]); }))
      .then(function (contenus) {
        var brut = {};
        noms.forEach(function (cle, i) { brut[cle] = contenus[i]; });
        return preparer(brut);
      });
  }

  function liste(valeur) { return Array.isArray(valeur) ? valeur : []; }
  function texte(valeur, defaut) { return typeof valeur === 'string' ? valeur.trim() : (defaut || ''); }
  function entier(valeur) { var n = parseInt(valeur, 10); return isNaN(n) ? null : n; }

  /**
   * Transforme les données brutes en modèle prêt à l'emploi.
   * Fonction pure : elle est aussi utilisée par l'outil de gestion et par les tests.
   */
  function preparer(brut) {
    var avertissements = [];
    var b = brut || {};
    var dataSeq = b.sequences || {};
    var dataNot = b.notions || {};
    var dataJeux = b.jeux || {};

    // --- Référentiels -------------------------------------------------------
    var categories = liste(dataNot.categories).map(function (c) {
      return { id: texte(c.id), libelle: texte(c.libelle, c.id), icone: texte(c.icone, 'grammaire') };
    });
    var categoriesParId = new Map(categories.map(function (c) { return [c.id, c]; }));

    var competences = liste(dataNot.competences).map(function (c) {
      return { id: texte(c.id), libelle: texte(c.libelle, c.id), action: texte(c.action, c.libelle), icone: texte(c.icone, 'livre') };
    });
    var competencesParId = new Map(competences.map(function (c) { return [c.id, c]; }));

    var difficultes = liste(dataNot.difficultes).map(function (d, i) {
      return { id: texte(d.id), libelle: texte(d.libelle, d.id), ordre: entier(d.ordre) || i + 1 };
    }).sort(function (a, b2) { return a.ordre - b2.ordre; });
    var difficultesParId = new Map(difficultes.map(function (d) { return [d.id, d]; }));

    var types = liste(dataJeux.types).map(function (t) {
      return { id: texte(t.id), libelle: texte(t.libelle, t.id), icone: texte(t.icone, 'manette') };
    });
    var typesParId = new Map(types.map(function (t) { return [t.id, t]; }));

    var notions = [];
    var notionsParId = new Map();
    liste(dataNot.notions).forEach(function (n) {
      var id = texte(n.id);
      if (!id) { avertissements.push('Une notion sans identifiant a été ignorée.'); return; }
      if (notionsParId.has(id)) { avertissements.push('La notion « ' + id + ' » est en double : seule la première est gardée.'); return; }
      if (!categoriesParId.has(n.categorie)) avertissements.push('La notion « ' + id + ' » a une catégorie inconnue (« ' + n.categorie + ' »).');
      var notion = {
        id: id,
        libelle: texte(n.libelle, id),
        categorie: texte(n.categorie),
        synonymes: liste(n.synonymes).filter(function (s) { return typeof s === 'string'; }),
        sequences: [] // rempli plus bas à partir de sequences.json
      };
      notion.texteRecherche = U.normaliser([notion.libelle].concat(notion.synonymes).join(' '));
      notions.push(notion);
      notionsParId.set(id, notion);
    });

    // --- Séquences ----------------------------------------------------------
    var periodes = liste(dataSeq.periodes).map(function (p) { return { numero: entier(p.numero), titre: texte(p.titre, 'Période ' + p.numero) }; });
    var sequences = liste(dataSeq.sequences).map(function (s) {
      var numero = entier(s.numero);
      var couleur = COULEURS.indexOf(s.couleur) >= 0 ? s.couleur : 'violet';
      var contenus = liste(s.contenus).map(function (c) {
        if (typeof c === 'string') return { texte: c, notion: null };
        var notionId = texte(c.notion) || null;
        if (notionId && !notionsParId.has(notionId)) avertissements.push('Séquence ' + numero + ' : notion inconnue « ' + notionId + ' ».');
        return { texte: texte(c.texte), notion: notionId };
      });
      var notionIds = [];
      contenus.forEach(function (c) { if (c.notion && notionIds.indexOf(c.notion) < 0) notionIds.push(c.notion); });
      return {
        numero: numero,
        titre: texte(s.titre, 'Séquence ' + numero),
        periode: entier(s.periode),
        page: entier(s.page),
        couleur: couleur,
        mission: texte(s.mission),
        contenus: contenus,
        notions: notionIds
      };
    }).filter(function (s) { return s.numero !== null; })
      .sort(function (a, b2) { return a.numero - b2.numero; });
    var sequencesParNumero = new Map(sequences.map(function (s) { return [s.numero, s]; }));

    sequences.forEach(function (s) {
      s.notions.forEach(function (id) {
        var n = notionsParId.get(id);
        if (n && n.sequences.indexOf(s.numero) < 0) n.sequences.push(s.numero);
      });
    });
    notions.forEach(function (n) { n.sequences.sort(function (a, b2) { return a - b2; }); });

    if (!periodes.length) {
      var nums = [];
      sequences.forEach(function (s) { if (nums.indexOf(s.periode) < 0) nums.push(s.periode); });
      periodes = nums.sort().map(function (n) { return { numero: n, titre: 'Période ' + n }; });
    }

    // --- Règles d'accès -----------------------------------------------------
    var regles = FLE.acces.creerRegles(b.configuration);

    // --- Jeux ---------------------------------------------------------------
    var jeux = [];
    var jeuxParId = new Map();
    liste(dataJeux.jeux).forEach(function (j, ordre) {
      if (!j || typeof j !== 'object') return;
      var id = texte(j.id);
      if (!id) { avertissements.push('Une fiche de jeu sans identifiant a été ignorée.'); return; }
      if (!U.identifiantValide(id)) avertissements.push('L’identifiant « ' + id + ' » devrait contenir seulement des minuscules, des chiffres et des tirets.');
      if (jeuxParId.has(id)) { avertissements.push('Le jeu « ' + id + ' » est en double : seule la première fiche est gardée.'); return; }

      var principale = entier(j.sequencePrincipale);
      if (principale === null || !sequencesParNumero.has(principale)) avertissements.push('Le jeu « ' + id + ' » a une séquence principale inconnue.');
      var associees = liste(j.sequencesAssociees).map(entier).filter(function (n) { return n !== null; });
      if (principale !== null && associees.indexOf(principale) < 0) associees.unshift(principale);

      var notionsJeu = liste(j.notions).filter(function (n) { return typeof n === 'string'; });
      notionsJeu.forEach(function (n) { if (!notionsParId.has(n)) avertissements.push('Le jeu « ' + id + ' » utilise une notion inconnue : « ' + n + ' ».'); });
      var competencesJeu = liste(j.competences).filter(function (c) { return typeof c === 'string'; });
      competencesJeu.forEach(function (c) { if (!competencesParId.has(c)) avertissements.push('Le jeu « ' + id + ' » utilise une compétence inconnue : « ' + c + ' ».'); });

      var niveaux = liste(j.niveaux).map(function (n, i) {
        if (typeof n === 'string') return { id: U.versIdentifiant(n) || 'niveau-' + (i + 1), titre: n, difficulte: null };
        var diff = texte(n.difficulte) || null;
        if (diff && !difficultesParId.has(diff)) { avertissements.push('Le jeu « ' + id + ' » a un niveau avec une difficulté inconnue.'); diff = null; }
        return { id: texte(n.id) || 'niveau-' + (i + 1), titre: texte(n.titre, n.id), difficulte: diff };
      }).filter(function (n) { return n.titre; });

      var statut = FLE.acces.STATUTS.indexOf(j.statut) >= 0 ? j.statut : 'prevu';
      if (j.statut && statut !== j.statut) avertissements.push('Le jeu « ' + id + ' » a un statut inconnu (« ' + j.statut + ' ») : il est traité comme « prevu ».');

      var image = typeof j.image === 'string' && j.image.trim() ? j.image.trim() : null;
      if (image && !U.cheminRelatifValide(image)) { avertissements.push('L’image du jeu « ' + id + ' » doit être un chemin relatif (ex. : assets/images/vignette.png).'); image = null; }
      var url = texte(j.url);
      if (statut === 'pret' && !U.cheminRelatifValide(url)) avertissements.push('Le jeu « ' + id + ' » est « pret » mais son chemin n’est pas valide : il ne sera pas jouable.');

      var difficulte = texte(j.difficulte) || null;
      if (difficulte && !difficultesParId.has(difficulte)) { avertissements.push('Le jeu « ' + id + ' » a une difficulté inconnue (« ' + difficulte + ' »).'); difficulte = null; }

      var type = texte(j.type) || null;
      if (type && !typesParId.has(type)) avertissements.push('Le jeu « ' + id + ' » a un type inconnu (« ' + type + ' »).');

      var jeu = {
        id: id,
        titre: texte(j.titre, id),
        description: texte(j.description),
        sequencePrincipale: principale,
        sequencesAssociees: associees,
        notions: notionsJeu,
        competences: competencesJeu,
        niveaux: niveaux,
        difficulte: difficulte,
        difficulteOrdre: difficulte ? difficultesParId.get(difficulte).ordre : null,
        type: type,
        image: image,
        url: url,
        lancement: j.lancement === 'direct' ? 'direct' : 'iframe',
        statut: statut,
        bossFinal: j.bossFinal === true,
        nouveaute: j.nouveaute === true,
        telephone: j.telephone === true, // proposé dans « Sur mon téléphone » (#/telephone)
        dateAjout: texte(j.dateAjout) || null,
        ordre: ordre
      };
      jeu.sequence = sequencesParNumero.get(principale) || null;
      jeu.couleur = jeu.sequence ? jeu.sequence.couleur : 'violet';
      jeu.acces = regles.etatJeu(jeu);

      var morceaux = [jeu.titre, jeu.description];
      jeu.notions.forEach(function (n) { var no = notionsParId.get(n); if (no) morceaux.push(no.libelle, no.synonymes.join(' ')); });
      jeu.competences.forEach(function (c) { var co = competencesParId.get(c); if (co) morceaux.push(co.libelle, co.action); });
      if (type && typesParId.has(type)) morceaux.push(typesParId.get(type).libelle);
      if (jeu.sequence) morceaux.push(jeu.sequence.titre);
      jeu.niveaux.forEach(function (n) { morceaux.push(n.titre); });
      if (difficulte) morceaux.push(difficultesParId.get(difficulte).libelle);
      if (jeu.bossFinal) morceaux.push('boss final');
      jeu.texteRecherche = U.normaliser(morceaux.join(' '));

      jeux.push(jeu);
      jeuxParId.set(id, jeu);
    });

    return {
      sequences: sequences,
      sequencesParNumero: sequencesParNumero,
      periodes: periodes,
      categories: categories,
      categoriesParId: categoriesParId,
      competences: competences,
      competencesParId: competencesParId,
      difficultes: difficultes,
      difficultesParId: difficultesParId,
      types: types,
      typesParId: typesParId,
      notions: notions,
      notionsParId: notionsParId,
      jeux: jeux,
      jeuxParId: jeuxParId,
      regles: regles,
      configuration: regles.configuration,
      avertissements: avertissements,

      /** Jeux visibles par les élèves (tout sauf les jeux masqués). */
      jeuxVisibles: function () { return jeux.filter(function (j) { return j.acces.etat !== FLE.acces.ETATS.MASQUE; }); },
      /** Jeux visibles liés à une séquence (séquence principale ou associée). */
      jeuxDeSequence: function (numero) {
        return jeux.filter(function (j) { return j.acces.etat !== FLE.acces.ETATS.MASQUE && j.sequencesAssociees.indexOf(numero) >= 0; });
      },
      /** Séquence mise en avant : celle de la configuration, sinon la dernière séquence ouverte. */
      sequenceEnCours: function () {
        var n = regles.configuration.sequenceEnCours;
        if (n && sequencesParNumero.has(n)) return sequencesParNumero.get(n);
        var ouvertes = sequences.filter(function (s) { return regles.sequenceOuverte(s.numero); });
        return ouvertes.length && !regles.configuration.toutOuvrir ? ouvertes[ouvertes.length - 1] : null;
      }
    };
  }

  FLE.catalogue = {
    FICHIERS: FICHIERS,
    COULEURS: COULEURS,
    charger: charger,
    preparer: preparer
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
