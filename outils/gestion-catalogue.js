/*
 * FLE ARCADE — outil de gestion du catalogue (usage local, enseignant).
 * Fonctionne sans serveur : on peut ouvrir gestion-catalogue.html en double-cliquant.
 * Il lit les fichiers JSON choisis, permet de les modifier dans le navigateur,
 * puis fabrique des fichiers à télécharger. IL N'ENREGISTRE RIEN SUR LE SITE.
 */
(function () {
  'use strict';

  var FLE = window.FLE;
  var U = FLE.utils;
  var e = U.echapper;
  var $ = function (id) { return document.getElementById(id); };

  var NOMS = ['sequences', 'notions', 'jeux', 'configuration'];
  var donnees = { sequences: null, notions: null, jeux: null, configuration: null };
  var modifie = false;
  var exportes = { jeux: false, configuration: false };
  var indexEdition = -1; // -1 = nouveau jeu

  /* ---------------------------------------------------------------- outils */
  function toast(texte) {
    var t = $('toast');
    t.textContent = texte; t.hidden = false;
    clearTimeout(toast.minuterie);
    toast.minuterie = setTimeout(function () { t.hidden = true; }, 2600);
  }

  function marquerModifie() {
    modifie = true;
    exportes = { jeux: false, configuration: false };
    var el = $('etat-modif');
    el.textContent = 'Modifications non exportées';
    el.classList.add('modifie');
    rafraichirExport();
  }

  window.addEventListener('beforeunload', function (ev) {
    if (modifie) { ev.preventDefault(); ev.returnValue = ''; }
  });

  /** JSON lisible : les petites listes (nombres, textes) restent sur une ligne. */
  function joli(valeur, retrait) {
    retrait = retrait || '';
    var suivant = retrait + '  ';
    if (Array.isArray(valeur)) {
      if (!valeur.length) return '[]';
      var simples = valeur.every(function (v) { return v === null || typeof v !== 'object'; });
      if (simples) {
        var ligne = '[' + valeur.map(function (v) { return JSON.stringify(v); }).join(', ') + ']';
        if (ligne.length < 90) return ligne;
      }
      return '[\n' + valeur.map(function (v) { return suivant + joli(v, suivant); }).join(',\n') + '\n' + retrait + ']';
    }
    if (valeur && typeof valeur === 'object') {
      var cles = Object.keys(valeur);
      if (!cles.length) return '{}';
      return '{\n' + cles.map(function (k) { return suivant + JSON.stringify(k) + ': ' + joli(valeur[k], suivant); }).join(',\n') + '\n' + retrait + '}';
    }
    return JSON.stringify(valeur);
  }

  function config() { return donnees.configuration; }
  function listeJeux() { return donnees.jeux.jeux; }
  function ensureListe(cle) { if (!Array.isArray(config()[cle])) config()[cle] = []; return config()[cle]; }

  function regles() { return FLE.acces.creerRegles(config()); }

  /* ------------------------------------------------------------ chargement */
  function reconnaitre(nomFichier, contenu) {
    var nom = (nomFichier || '').toLowerCase();
    for (var i = 0; i < NOMS.length; i++) if (nom.indexOf(NOMS[i]) === 0) return NOMS[i];
    if (contenu && typeof contenu === 'object') {
      if (Array.isArray(contenu.jeux)) return 'jeux';
      if (Array.isArray(contenu.notions)) return 'notions';
      if (Array.isArray(contenu.sequences)) return 'sequences';
      if ('sequencesOuvertes' in contenu) return 'configuration';
    }
    return null;
  }

  function verifierStructure(cle, contenu) {
    if (!contenu || typeof contenu !== 'object' || Array.isArray(contenu)) return 'Ce fichier ne contient pas un objet JSON.';
    if (cle === 'jeux' && !Array.isArray(contenu.jeux)) return 'Il manque la liste « jeux ».';
    if (cle === 'notions' && !Array.isArray(contenu.notions)) return 'Il manque la liste « notions ».';
    if (cle === 'sequences' && !Array.isArray(contenu.sequences)) return 'Il manque la liste « sequences ».';
    return null;
  }

  function afficherEtatFichiers(messages) {
    $('etat-fichiers').innerHTML = NOMS.map(function (n) {
      var ok = !!donnees[n];
      return '<div class="fichier ' + (ok ? 'ok' : 'manque') + '">' + (ok ? '✔ ' : '✖ ') + n + '.json</div>';
    }).join('');
    $('message-chargement').innerHTML = (messages || []).map(e).join('<br>');
    var complet = NOMS.every(function (n) { return donnees[n]; });
    $('espace-travail').hidden = !complet;
    if (complet) { preparerEspace(); }
  }

  function integrer(cle, contenu, messages) {
    var erreur = verifierStructure(cle, contenu);
    if (erreur) { messages.push(cle + '.json : ' + erreur); return; }
    donnees[cle] = contenu;
  }

  $('choix-fichiers').addEventListener('change', function (ev) {
    var fichiers = Array.prototype.slice.call(ev.target.files || []);
    var messages = [];
    Promise.all(fichiers.map(function (f) {
      return f.text().then(function (texte) {
        var contenu;
        try { contenu = JSON.parse(texte); } catch (err) { messages.push(f.name + ' : erreur d’écriture JSON (' + err.message + ').'); return; }
        var cle = reconnaitre(f.name, contenu);
        if (!cle) { messages.push(f.name + ' : fichier non reconnu.'); return; }
        integrer(cle, contenu, messages);
      });
    })).then(function () {
      modifie = false;
      afficherEtatFichiers(messages.length ? messages : ['Fichiers chargés.']);
      ev.target.value = '';
    });
  });

  if (location.protocol === 'http:' || location.protocol === 'https:') {
    $('charger-site').hidden = false;
    $('charger-site').addEventListener('click', function () {
      var messages = [];
      Promise.all(NOMS.map(function (n) {
        return fetch('../data/' + n + '.json', { cache: 'no-cache' })
          .then(function (r) { if (!r.ok) throw new Error('erreur ' + r.status); return r.json(); })
          .then(function (c) { integrer(n, c, messages); })
          .catch(function (err) { messages.push(n + '.json : ' + err.message); });
      })).then(function () { modifie = false; afficherEtatFichiers(messages.length ? messages : ['Fichiers chargés depuis le site.']); });
    });
  }

  /* --------------------------------------------------------------- onglets */
  var onglets = ['tab-jeux', 'tab-seq', 'tab-reglages', 'tab-export'];
  function choisirOnglet(id) {
    onglets.forEach(function (t) {
      var actif = t === id;
      var b = $(t);
      b.setAttribute('aria-selected', String(actif));
      b.tabIndex = actif ? 0 : -1;
      $(b.getAttribute('aria-controls')).hidden = !actif;
    });
    if (id === 'tab-export') rafraichirExport();
  }
  onglets.forEach(function (t, i) {
    $(t).addEventListener('click', function () { choisirOnglet(t); });
    $(t).addEventListener('keydown', function (ev) {
      var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      var cible = onglets[(i + d + onglets.length) % onglets.length];
      choisirOnglet(cible); $(cible).focus();
    });
  });

  /* ------------------------------------------------------------- espace */
  function sequences() { return (donnees.sequences.sequences || []).slice().sort(function (a, b) { return a.numero - b.numero; }); }
  function titreSequence(n) { var s = sequences().filter(function (x) { return x.numero === n; })[0]; return s ? s.titre : '?'; }

  function preparerEspace() {
    rafraichirListe();
    rafraichirSequences();
    rafraichirReglages();
    rafraichirExport();
  }

  /* ----------------------------------------------------------- liste jeux */
  var LIBELLES_STATUT = { 'prevu': 'Prévu', 'en-developpement': 'En développement', 'pret': 'Prêt' };
  var LIBELLES_ETAT = { disponible: 'Disponible', verrouille: 'Verrouillé', prochainement: 'Bientôt', masque: 'Masqué' };
  var RAISONS = {
    'masque': 'dans la liste des jeux masqués',
    'non-integre': 'pas encore « prêt »',
    'verrou-individuel': 'verrouillé individuellement',
    'deblocage-exceptionnel': 'déblocage exceptionnel',
    'sequence-ouverte': 'séquence ouverte',
    'tout-ouvrir': 'mode « tout ouvrir »',
    'sequence-fermee': 'séquence fermée',
    'introuvable': 'fiche incomplète'
  };

  var DIFF_ETOILES = { facile: '★', moyen: '★★', difficile: '★★★' };
  function rafraichirListe() {
    var r = regles();
    var filtre = U.normaliser($('filtre-jeux').value);
    var verr = ensureListe('jeuxVerrouilles'), deb = ensureListe('jeuxDebloquesExceptionnellement'), masq = ensureListe('jeuxMasques');
    var lignes = listeJeux().map(function (j, i) {
      if (filtre && U.normaliser([j.titre, j.id, j.description].join(' ')).indexOf(filtre) < 0) return '';
      var a = r.etatJeu(j);
      var non = a.raison === 'non-integre' && !config().afficherJeuxEnDeveloppement;
      return '<tr>' +
        '<td><b>' + e(j.titre || '(sans titre)') + '</b>' + (j.bossFinal ? ' 👑' : '') + (j.telephone ? ' <span title="Proposé sur téléphone">📱</span>' : '') + (DIFF_ETOILES[j.difficulte] ? ' <span title="Difficulté">' + DIFF_ETOILES[j.difficulte] + '</span>' : '') + '<span class="id">' + e(j.id) + '</span></td>' +
        '<td>' + e(j.sequencePrincipale) + '</td>' +
        '<td>' + e(LIBELLES_STATUT[j.statut] || j.statut || '—') + '</td>' +
        '<td><span class="pastille p-' + a.etat + '">' + LIBELLES_ETAT[a.etat] + '</span><span class="raison">' + e(non ? 'en préparation (non affiché)' : RAISONS[a.raison] || '') + '</span></td>' +
        '<td class="bascules">' +
          '<label><input type="checkbox" data-liste="jeuxVerrouilles" data-id="' + e(j.id) + '"' + (verr.indexOf(j.id) >= 0 ? ' checked' : '') + '> Verrouiller</label>' +
          '<label><input type="checkbox" data-liste="jeuxDebloquesExceptionnellement" data-id="' + e(j.id) + '"' + (deb.indexOf(j.id) >= 0 ? ' checked' : '') + '> Débloquer</label>' +
          '<label><input type="checkbox" data-liste="jeuxMasques" data-id="' + e(j.id) + '"' + (masq.indexOf(j.id) >= 0 ? ' checked' : '') + '> Masquer</label>' +
        '</td>' +
        '<td><div class="ligne"><button type="button" class="btn btn-petit" data-modifier="' + i + '">Modifier</button>' +
        '<button type="button" class="btn btn-petit btn-danger" data-supprimer="' + i + '" aria-label="Supprimer ' + e(j.titre) + '">Supprimer</button></div></td>' +
      '</tr>';
    }).join('');
    $('liste-jeux').innerHTML = lignes || '<tr><td colspan="6" class="doux">Aucun jeu.</td></tr>';
  }

  $('filtre-jeux').addEventListener('input', rafraichirListe);

  $('liste-jeux').addEventListener('change', function (ev) {
    var c = ev.target;
    if (!c.dataset.liste) return;
    var liste = ensureListe(c.dataset.liste);
    var pos = liste.indexOf(c.dataset.id);
    if (c.checked && pos < 0) liste.push(c.dataset.id);
    if (!c.checked && pos >= 0) liste.splice(pos, 1);
    marquerModifie();
    rafraichirListe();
    var retour = document.querySelector('[data-liste="' + c.dataset.liste + '"][data-id="' + c.dataset.id + '"]');
    if (retour) retour.focus();
  });

  $('liste-jeux').addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.modifier !== undefined) ouvrirFiche(parseInt(b.dataset.modifier, 10));
    if (b.dataset.supprimer !== undefined) {
      var i = parseInt(b.dataset.supprimer, 10);
      var j = listeJeux()[i];
      if (!window.confirm('Supprimer la fiche « ' + (j.titre || j.id) + ' » du catalogue ?\n(Le dossier du jeu n’est pas supprimé.)')) return;
      listeJeux().splice(i, 1);
      ['jeuxVerrouilles', 'jeuxDebloquesExceptionnellement', 'jeuxMasques'].forEach(function (cle) {
        var l = ensureListe(cle), p = l.indexOf(j.id); if (p >= 0) l.splice(p, 1);
      });
      marquerModifie(); rafraichirListe(); toast('Fiche supprimée.');
    }
  });

  /* ------------------------------------------------------------ fiche jeu */
  var dialogue = $('dialogue-jeu');

  function optionsSequences(select, avecVide, valeur) {
    select.innerHTML = (avecVide ? '<option value="">' + avecVide + '</option>' : '') + sequences().map(function (s) {
      return '<option value="' + s.numero + '"' + (s.numero === valeur ? ' selected' : '') + '>' + s.numero + ' · ' + e(s.titre) + '</option>';
    }).join('');
  }

  function notionsParCategorie() {
    var cats = donnees.notions.categories || [];
    return cats.map(function (c) {
      return { categorie: c, notions: (donnees.notions.notions || []).filter(function (n) { return n.categorie === c.id; }) };
    });
  }

  function dessinerNotions(cochees) {
    var filtre = U.normaliser($('j-notions-filtre').value);
    $('j-notions').innerHTML = notionsParCategorie().map(function (g) {
      var ns = g.notions.filter(function (n) { return !filtre || U.normaliser(n.libelle + ' ' + (n.synonymes || []).join(' ')).indexOf(filtre) >= 0 || cochees.indexOf(n.id) >= 0; });
      if (!ns.length) return '';
      var nb = ns.filter(function (n) { return cochees.indexOf(n.id) >= 0; }).length;
      return '<details class="categorie"' + (nb || filtre ? ' open' : '') + '><summary>' + e(g.categorie.libelle) + (nb ? ' (' + nb + ')' : '') + '</summary><div class="cases">' +
        ns.map(function (n) { return '<label><input type="checkbox" name="j-notion" value="' + e(n.id) + '"' + (cochees.indexOf(n.id) >= 0 ? ' checked' : '') + '> ' + e(n.libelle) + '</label>'; }).join('') +
        '</div></details>';
    }).join('');
  }
  function notionsCochees() { return Array.prototype.map.call(document.querySelectorAll('input[name=j-notion]:checked'), function (c) { return c.value; }); }
  // On garde en mémoire les notions cochées même quand le filtre les cache.
  var memoireNotions = [];
  $('j-notions').addEventListener('change', function (ev) {
    if (ev.target.name !== 'j-notion') return;
    var p = memoireNotions.indexOf(ev.target.value);
    if (ev.target.checked && p < 0) memoireNotions.push(ev.target.value);
    if (!ev.target.checked && p >= 0) memoireNotions.splice(p, 1);
  });
  $('j-notions-filtre').addEventListener('input', function () { dessinerNotions(memoireNotions); });
  $('j-notions-seq').addEventListener('click', function () {
    var n = parseInt($('j-seq').value, 10);
    var s = sequences().filter(function (x) { return x.numero === n; })[0];
    if (!s) return;
    (s.contenus || []).forEach(function (c) { if (c.notion && memoireNotions.indexOf(c.notion) < 0) memoireNotions.push(c.notion); });
    dessinerNotions(memoireNotions);
  });

  function ligneNiveau(n) {
    var diffs = donnees.notions.difficultes || [];
    return '<div class="niveau-ligne">' +
      '<input type="text" data-n="titre" placeholder="Titre (ex. De 0 à 20)" value="' + e(n.titre || '') + '" aria-label="Titre du niveau">' +
      '<input type="text" data-n="id" placeholder="identifiant" value="' + e(n.id || '') + '" spellcheck="false" aria-label="Identifiant du niveau">' +
      '<select data-n="difficulte" aria-label="Difficulté"><option value="">Difficulté ?</option>' + diffs.map(function (d) {
        return '<option value="' + e(d.id) + '"' + (n.difficulte === d.id ? ' selected' : '') + '>' + e(d.libelle) + '</option>';
      }).join('') + '</select>' +
      '<button type="button" class="btn btn-petit btn-danger" data-retirer-niveau aria-label="Retirer ce niveau">✕</button>' +
    '</div>';
  }
  $('j-ajouter-niveau').addEventListener('click', function () {
    $('j-niveaux').insertAdjacentHTML('beforeend', ligneNiveau({}));
    var champs = $('j-niveaux').querySelectorAll('[data-n=titre]');
    champs[champs.length - 1].focus();
  });
  $('j-niveaux').addEventListener('click', function (ev) {
    if (ev.target.closest('[data-retirer-niveau]')) ev.target.closest('.niveau-ligne').remove();
  });
  $('j-niveaux').addEventListener('input', function (ev) {
    if (ev.target.dataset.n !== 'titre') return;
    var idChamp = ev.target.parentNode.querySelector('[data-n=id]');
    if (!idChamp.dataset.touche) idChamp.value = U.versIdentifiant(ev.target.value);
  });
  $('j-niveaux').addEventListener('change', function (ev) { if (ev.target.dataset.n === 'id') ev.target.dataset.touche = '1'; });

  var idTouche = false;
  $('j-titre').addEventListener('input', function () {
    if (indexEdition < 0 && !idTouche) $('j-id').value = U.versIdentifiant($('j-titre').value);
  });
  $('j-id').addEventListener('input', function () { idTouche = $('j-id').value.trim() !== ''; });
  $('j-url-auto').addEventListener('click', function () {
    var id = $('j-id').value.trim();
    if (id) $('j-url').value = 'jeux/' + id + '/index.html';
  });

  function apercuImage() {
    var chemin = $('j-image').value.trim();
    var img = $('j-image-apercu'), msg = $('j-image-msg');
    if (!chemin) { img.hidden = true; msg.textContent = 'Sans image, une vignette générique colorée s’affiche.'; return; }
    if (!U.cheminRelatifValide(chemin)) { img.hidden = true; msg.textContent = '⚠ Le chemin doit être relatif (ex. assets/images/vignette.png).'; return; }
    img.onload = function () { img.hidden = false; msg.textContent = 'Image trouvée.'; };
    img.onerror = function () { img.hidden = true; msg.textContent = 'Image introuvable ici (normal si tu ne l’as pas encore déposée) : la vignette générique sera utilisée.'; };
    img.src = '../' + chemin;
  }
  $('j-image').addEventListener('change', apercuImage);

  function ouvrirFiche(index) {
    indexEdition = index;
    idTouche = index >= 0;
    var j = index >= 0 ? listeJeux()[index] : {
      id: '', titre: '', description: '', sequencePrincipale: (config().sequenceEnCours || 1), sequencesAssociees: [],
      notions: [], competences: [], niveaux: [], difficulte: null, type: null, image: null, url: '', lancement: 'iframe',
      statut: 'en-developpement', bossFinal: false, nouveaute: true, telephone: false, dateAjout: new Date().toISOString().slice(0, 10)
    };
    $('titre-dialogue').textContent = index >= 0 ? 'Modifier : ' + (j.titre || j.id) : 'Nouveau jeu';
    $('erreurs-form').hidden = true;
    $('j-titre').value = j.titre || '';
    $('j-id').value = j.id || '';
    $('j-desc').value = j.description || '';
    $('j-type').innerHTML = '<option value="">(non précisé)</option>' + (donnees.jeux.types || []).map(function (t) {
      return '<option value="' + e(t.id) + '"' + (t.id === j.type ? ' selected' : '') + '>' + e(t.libelle) + '</option>';
    }).join('');
    $('j-difficulte').innerHTML = '<option value="">(non précisée)</option>' + (donnees.notions.difficultes || []).map(function (d) {
      return '<option value="' + e(d.id) + '"' + (d.id === j.difficulte ? ' selected' : '') + '>' + e(d.libelle) + '</option>';
    }).join('');
    optionsSequences($('j-seq'), null, parseInt(j.sequencePrincipale, 10));
    $('j-assoc').innerHTML = sequences().map(function (s) {
      var c = (j.sequencesAssociees || []).indexOf(s.numero) >= 0 && s.numero !== j.sequencePrincipale;
      return '<label title="' + e(s.titre) + '"><input type="checkbox" name="j-assoc" value="' + s.numero + '"' + (c ? ' checked' : '') + '> ' + s.numero + '</label>';
    }).join('');
    $('j-comp').innerHTML = (donnees.notions.competences || []).map(function (c) {
      return '<label><input type="checkbox" name="j-comp" value="' + e(c.id) + '"' + ((j.competences || []).indexOf(c.id) >= 0 ? ' checked' : '') + '> ' + e(c.libelle) + '</label>';
    }).join('');
    memoireNotions = (j.notions || []).slice();
    $('j-notions-filtre').value = '';
    dessinerNotions(memoireNotions);
    $('j-niveaux').innerHTML = (j.niveaux || []).map(function (n) { return ligneNiveau(typeof n === 'string' ? { titre: n } : n); }).join('');
    $('j-niveaux').querySelectorAll('[data-n=id]').forEach(function (c) { c.dataset.touche = '1'; });
    $('j-url').value = j.url || '';
    document.querySelectorAll('input[name=j-lancement]').forEach(function (r) { r.checked = r.value === (j.lancement === 'direct' ? 'direct' : 'iframe'); });
    document.querySelectorAll('input[name=j-statut]').forEach(function (r) { r.checked = r.value === (j.statut || 'prevu'); });
    $('j-image').value = j.image || '';
    apercuImage();
    $('j-boss').checked = j.bossFinal === true;
    $('j-nouveau').checked = j.nouveaute === true;
    $('j-telephone').checked = j.telephone === true;
    $('j-date').value = j.dateAjout || '';
    dialogue.showModal();
    $('j-titre').focus();
  }

  $('ajouter-jeu').addEventListener('click', function () { ouvrirFiche(-1); });
  document.querySelectorAll('[data-fermer]').forEach(function (b) { b.addEventListener('click', function () { dialogue.close(); }); });

  function lireFiche() {
    var principale = parseInt($('j-seq').value, 10);
    var assoc = [principale].concat(Array.prototype.map.call(document.querySelectorAll('input[name=j-assoc]:checked'), function (c) { return parseInt(c.value, 10); })
      .filter(function (n) { return n !== principale; })).sort(function (a, b) { return a - b; });
    var niveaux = Array.prototype.map.call($('j-niveaux').querySelectorAll('.niveau-ligne'), function (l) {
      var titre = l.querySelector('[data-n=titre]').value.trim();
      var id = l.querySelector('[data-n=id]').value.trim() || U.versIdentifiant(titre);
      var diff = l.querySelector('[data-n=difficulte]').value || null;
      return { id: id, titre: titre, difficulte: diff };
    }).filter(function (n) { return n.titre; });
    var statut = (document.querySelector('input[name=j-statut]:checked') || {}).value || 'prevu';
    var lancement = (document.querySelector('input[name=j-lancement]:checked') || {}).value || 'iframe';
    return {
      id: $('j-id').value.trim(),
      titre: $('j-titre').value.trim(),
      description: $('j-desc').value.trim(),
      sequencePrincipale: principale,
      sequencesAssociees: assoc,
      notions: memoireNotions.slice(),
      competences: Array.prototype.map.call(document.querySelectorAll('input[name=j-comp]:checked'), function (c) { return c.value; }),
      niveaux: niveaux,
      difficulte: $('j-difficulte').value || null,
      type: $('j-type').value || null,
      image: $('j-image').value.trim() || null,
      url: $('j-url').value.trim(),
      lancement: lancement,
      statut: statut,
      bossFinal: $('j-boss').checked,
      nouveaute: $('j-nouveau').checked,
      telephone: $('j-telephone').checked,
      dateAjout: $('j-date').value || null
    };
  }

  function validerFiche(f) {
    var erreurs = [];
    if (!f.titre) erreurs.push('Le titre est obligatoire.');
    if (!f.id) erreurs.push('L’identifiant est obligatoire.');
    else if (!U.identifiantValide(f.id)) erreurs.push('L’identifiant doit contenir seulement des minuscules sans accents, des chiffres et des tirets (ex. kika-run).');
    else if (listeJeux().some(function (j, i) { return j.id === f.id && i !== indexEdition; })) erreurs.push('Un autre jeu utilise déjà l’identifiant « ' + f.id + ' ».');
    if (isNaN(f.sequencePrincipale)) erreurs.push('Choisis la séquence principale.');
    if (f.url && !U.cheminRelatifValide(f.url)) erreurs.push('Le chemin du jeu doit être relatif (ex. jeux/kika-run/index.html), sans « http », sans « / » au début et sans « .. ».');
    if (f.statut === 'pret' && !f.url) erreurs.push('Un jeu « prêt » doit avoir le chemin de son fichier HTML.');
    if (f.image && !U.cheminRelatifValide(f.image)) erreurs.push('Le chemin de la vignette doit être relatif (ex. assets/images/vignette.png).');
    var idsNiveaux = {};
    f.niveaux.forEach(function (n) {
      if (!U.identifiantValide(n.id)) erreurs.push('Niveau « ' + n.titre + ' » : identifiant invalide.');
      if (idsNiveaux[n.id]) erreurs.push('Deux niveaux ont le même identifiant (« ' + n.id + ' »).');
      idsNiveaux[n.id] = true;
    });
    return erreurs;
  }

  $('form-jeu').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var fiche = lireFiche();
    var erreurs = validerFiche(fiche);
    if (erreurs.length) {
      $('erreurs-form').innerHTML = '<b>À corriger :</b><ul>' + erreurs.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>';
      $('erreurs-form').hidden = false;
      $('erreurs-form').scrollIntoView({ block: 'nearest' });
      return;
    }
    if (indexEdition >= 0) {
      var ancien = listeJeux()[indexEdition];
      // On garde les champs inconnus de l'outil (ajoutés à la main).
      var fusion = {};
      Object.keys(ancien).forEach(function (k) { fusion[k] = ancien[k]; });
      Object.keys(fiche).forEach(function (k) { fusion[k] = fiche[k]; });
      if (ancien.id !== fiche.id) {
        ['jeuxVerrouilles', 'jeuxDebloquesExceptionnellement', 'jeuxMasques'].forEach(function (cle) {
          var l = ensureListe(cle), p = l.indexOf(ancien.id); if (p >= 0) l[p] = fiche.id;
        });
      }
      listeJeux()[indexEdition] = fusion;
    } else {
      listeJeux().push(fiche);
    }
    dialogue.close();
    marquerModifie();
    rafraichirListe();
    toast('Fiche enregistrée (pense à exporter).');
  });

  /* ------------------------------------------------------------ séquences */
  function rafraichirSequences() {
    var ouvertes = ensureListe('sequencesOuvertes');
    $('grille-seq').innerHTML = sequences().map(function (s) {
      var o = ouvertes.indexOf(s.numero) >= 0;
      return '<label class="case-seq' + (o ? ' ouverte' : '') + '"><input type="checkbox" data-seq="' + s.numero + '"' + (o ? ' checked' : '') + '>' +
        '<span class="num">' + s.numero + '</span><span>' + e(s.titre) + '</span></label>';
    }).join('');
    $('jusqua').innerHTML = sequences().map(function (s) { return '<option value="' + s.numero + '">' + s.numero + '</option>'; }).join('');
    var max = ouvertes.length ? Math.max.apply(null, ouvertes) : 1;
    $('jusqua').value = String(max);
    optionsSequences($('seq-en-cours'), 'Automatique (dernière séquence ouverte)', config().sequenceEnCours);
    $('tout-ouvrir').checked = config().toutOuvrir === true;
  }
  $('grille-seq').addEventListener('change', function (ev) {
    var n = parseInt(ev.target.dataset.seq, 10);
    if (isNaN(n)) return;
    var l = ensureListe('sequencesOuvertes'), p = l.indexOf(n);
    if (ev.target.checked && p < 0) l.push(n);
    if (!ev.target.checked && p >= 0) l.splice(p, 1);
    l.sort(function (a, b) { return a - b; });
    ev.target.closest('.case-seq').classList.toggle('ouverte', ev.target.checked);
    marquerModifie(); rafraichirListe();
  });
  $('appliquer-jusqua').addEventListener('click', function () {
    var n = parseInt($('jusqua').value, 10);
    config().sequencesOuvertes = sequences().map(function (s) { return s.numero; }).filter(function (x) { return x <= n; });
    marquerModifie(); rafraichirSequences(); rafraichirListe(); toast('Séquences 1 à ' + n + ' ouvertes.');
  });
  $('tout-fermer').addEventListener('click', function () {
    config().sequencesOuvertes = [];
    marquerModifie(); rafraichirSequences(); rafraichirListe(); toast('Toutes les séquences sont fermées.');
  });
  $('seq-en-cours').addEventListener('change', function () {
    config().sequenceEnCours = $('seq-en-cours').value ? parseInt($('seq-en-cours').value, 10) : null;
    marquerModifie();
  });
  $('tout-ouvrir').addEventListener('change', function () {
    config().toutOuvrir = $('tout-ouvrir').checked;
    marquerModifie(); rafraichirListe();
  });

  /* ------------------------------------------------------------- réglages */
  function rafraichirReglages() {
    $('afficher-dev').checked = config().afficherJeuxEnDeveloppement !== false;
    $('theme-defaut').value = ['clair', 'auto'].indexOf(config().theme) >= 0 ? config().theme : 'fonce';
    var p = config().personnages || {};
    $('perso-kiko').value = p.kiko || '';
    $('perso-kika').value = p.kika || '';
  }
  $('afficher-dev').addEventListener('change', function () {
    config().afficherJeuxEnDeveloppement = $('afficher-dev').checked;
    marquerModifie(); rafraichirListe();
  });
  $('theme-defaut').addEventListener('change', function () {
    config().theme = $('theme-defaut').value;
    marquerModifie();
  });
  ['kiko', 'kika'].forEach(function (nom) {
    $('perso-' + nom).addEventListener('change', function () {
      var v = $('perso-' + nom).value.trim();
      if (v && !U.cheminRelatifValide(v)) { toast('Chemin invalide : utilise un chemin relatif.'); return; }
      config().personnages = config().personnages || {};
      config().personnages[nom] = v || null;
      marquerModifie();
    });
  });
  $('nettoyer').addEventListener('click', function () {
    var ids = listeJeux().map(function (j) { return j.id; });
    var retires = 0;
    ['jeuxVerrouilles', 'jeuxDebloquesExceptionnellement', 'jeuxMasques'].forEach(function (cle) {
      var avant = ensureListe(cle).length;
      config()[cle] = ensureListe(cle).filter(function (id) { return ids.indexOf(id) >= 0; });
      retires += avant - config()[cle].length;
    });
    if (retires) marquerModifie();
    toast(retires ? retires + ' identifiant(s) retiré(s).' : 'Rien à nettoyer.');
  });

  /* ------------------------------------------------------------- export */
  function configExport() {
    // Les fonctions futures restent toujours désactivées dans la version 1.0.
    var c = config();
    c.suiviStatistiques = false; c.identification = false; c.classements = false;
    return c;
  }
  function texteFichier(cle) { return joli(cle === 'configuration' ? configExport() : donnees[cle]) + '\n'; }

  function rafraichirExport() {
    if (!NOMS.every(function (n) { return donnees[n]; })) return;
    $('apercu-jeux').value = texteFichier('jeux');
    $('apercu-configuration').value = texteFichier('configuration');
    var modele = FLE.catalogue.preparer({ sequences: donnees.sequences, notions: donnees.notions, jeux: donnees.jeux, configuration: config() });
    var stats = { disponible: 0, verrouille: 0, prochainement: 0, masque: 0 };
    modele.jeux.forEach(function (j) { stats[j.acces.etat]++; });
    var ids = listeJeux().map(function (j) { return j.id; });
    var inconnus = [];
    ['jeuxVerrouilles', 'jeuxDebloquesExceptionnellement', 'jeuxMasques'].forEach(function (cle) {
      ensureListe(cle).forEach(function (id) { if (ids.indexOf(id) < 0) inconnus.push(id + ' (' + cle + ')'); });
    });
    var avert = modele.avertissements.concat(inconnus.map(function (x) { return 'Identifiant inconnu dans la configuration : ' + x; }));
    $('rapport').innerHTML =
      '<p>' + modele.jeux.length + ' fiche(s) : <b>' + stats.disponible + '</b> disponible(s), <b>' + stats.verrouille + '</b> verrouillée(s), <b>' +
      stats.prochainement + '</b> bientôt, <b>' + stats.masque + '</b> masquée(s). Séquences ouvertes : ' +
      (config().toutOuvrir ? 'toutes' : (ensureListe('sequencesOuvertes').join(', ') || 'aucune')) + '.</p>' +
      (avert.length
        ? '<p style="color:var(--jaune);font-weight:700;margin-top:.5rem">Points à vérifier :</p><ul class="liste-avert">' + avert.map(function (a) { return '<li>' + e(a) + '</li>'; }).join('') + '</ul>'
        : '<p class="ok-msg" style="margin-top:.5rem">✔ Aucun problème détecté. Les fichiers sont valides.</p>');
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-telecharger]');
    if (t) {
      var cle = t.dataset.telecharger;
      var blob = new Blob([texteFichier(cle)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = cle + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      toast(cle + '.json téléchargé.');
      exportes[cle] = true;
      if (exportes.jeux && exportes.configuration) {
        modifie = false;
        $('etat-modif').textContent = 'Fichiers exportés';
        $('etat-modif').classList.remove('modifie');
      }
    }
    var c = ev.target.closest('[data-copier]');
    if (c) {
      var texte = texteFichier(c.dataset.copier);
      (navigator.clipboard ? navigator.clipboard.writeText(texte) : Promise.reject())
        .then(function () { toast('Copié dans le presse-papiers.'); })
        .catch(function () { var z = $('apercu-' + c.dataset.copier); z.select(); toast('Sélectionné : fais Ctrl + C.'); });
    }
  });

  afficherEtatFichiers([]);
})();
