/*
 * Jouons ensemble — prof.js
 * L'écran du tableau : le professeur se connecte, lance une partie et la pilote.
 * La page est publique, mais elle ne sert à rien sans le bon compte Google :
 * ce sont les règles de Firebase (regles-firebase.json) qui refusent les autres comptes.
 */
(function (racine) {
  'use strict';
  var JE = racine.JE = racine.JE || {};
  var e = function (t) { return JE.echapper(t); };
  var DUREES = [[0, 'Sans chrono'], [20, '20 secondes'], [30, '30 secondes'], [45, '45 secondes'], [60, '1 minute']];
  var UN_JOUR = 24 * 3600 * 1000;

  /* La voix ---------------------------------------------------------------- */
  function voixFrancaise() {
    var v = racine.speechSynthesis ? racine.speechSynthesis.getVoices().filter(function (x) { return /^fr/i.test(x.lang); }) : [];
    return v.filter(function (x) { return /BE/i.test(x.lang); })[0] || v.filter(function (x) { return /FR/i.test(x.lang.slice(3)); })[0] || v[0] || null;
  }
  function dire(phrase) {
    if (!racine.speechSynthesis) return;
    racine.speechSynthesis.cancel();
    var u = new racine.SpeechSynthesisUtterance(phrase), v = voixFrancaise();
    u.lang = v ? v.lang : 'fr-FR'; if (v) u.voice = v; u.rate = 0.85;
    racine.speechSynthesis.speak(u);
  }
  function taire() { if (racine.speechSynthesis) racine.speechSynthesis.cancel(); }

  /** @param {Element} zone  @param {object} T transport  @param {{urlEleve:string, qr?:Function, demo?:boolean}} options */
  JE.monterProf = function (zone, T, options) {
    var S = { code: null, partie: null, vue: '', arrets: [], horloge: null, occupe: false, banques: {} };
    zone.classList.add('je-prof');
    if (racine.speechSynthesis) racine.speechSynthesis.getVoices(); // la liste des voix se charge en avance

    function dessiner(cle, html) { if (S.vue === cle) return false; S.vue = cle; JE.afficher(zone, '<div class="je-page">' + html + '</div>'); return true; }
    function clic(sel, f) { zone.querySelectorAll(sel).forEach(function (b) { b.addEventListener('click', function () { f(b); }); }); }
    function alerte(texte) { var a = zone.querySelector('.je-alerte'); if (a) a.textContent = texte; }
    function rate(err) { if (racine.console) console.error('[Jouons ensemble]', err); alerte('Ça n’a pas marché. Vérifie la connexion Internet et réessaie.'); }
    function quitter() { S.arrets.forEach(function (f) { f(); }); S.arrets = []; clearInterval(S.horloge); taire(); S.code = null; S.partie = null; }

    /* 1. Connexion ---------------------------------------------------------- */
    function ecranConnexion(message) {
      quitter(); S.vue = '';
      dessiner('connexion', '<div class="je-carte je-centre"><h1>Jouons ensemble</h1><p>Cette page est réservée au professeur.</p>' +
        '<button type="button" class="btn btn-3d btn-jouer btn-geant" data-google>Se connecter avec Google</button><p class="je-alerte" role="alert">' + e(message || '') + '</p>' +
        '<p><a href="' + e(options.urlEleve) + '">Je suis élève</a></p></div>');
      clic('[data-google]', function () {
        T.connecterProf().catch(function (err) {
          if (err && /popup-closed|cancelled-popup/.test(err.code || '')) return;
          if (racine.console) console.error('[Jouons ensemble]', err);
          alerte(err && err.code === 'auth/popup-blocked' ? 'Le navigateur a bloqué la fenêtre de Google. Autorise-la et réessaie.' : 'La connexion n’a pas marché. Réessaie.');
        });
      });
    }

    /* 2. Accueil du professeur ---------------------------------------------- */
    function ecranAccueil() {
      quitter(); S.vue = '';
      dessiner('chargement', '<p class="je-carte je-centre">Chargement…</p>');
      Promise.all([T.lire('banques'), T.lire('parties')]).then(function (r) {
        S.banques = r[0] || {};
        var parties = r[1] || {}, reprises = [];
        Object.keys(parties).forEach(function (c) {
          var p = parties[c];
          // Une partie oubliée est effacée après un jour : aucune donnée d'élève ne reste.
          if (!p.prive || !p.prive.cree || T.maintenant() - p.prive.cree > UN_JOUR) T.ecrire('parties/' + c, null).catch(rate);
          else reprises.push([c, p]);
        });
        var ids = Object.keys(S.banques);
        S.vue = '';
        dessiner('accueil', '<header class="je-haut"><h1>Jouons ensemble</h1><button type="button" class="btn btn-sombre" data-deconnexion>Se déconnecter</button></header>' +
          (reprises.length ? '<section class="je-carte"><h2>Partie en cours</h2>' + reprises.map(function (x) {
            return '<p class="je-rang"><span>Code <b>' + e(x[0]) + '</b> · ' + e(x[1].prive.titre) + ' · ' + 'joueurs : ' + Object.keys(x[1].joueurs || {}).length + '</span>' +
              '<span><button type="button" class="btn btn-jouer" data-reprendre="' + e(x[0]) + '">Reprendre</button> <button type="button" class="btn btn-sombre" data-effacer="' + e(x[0]) + '">Effacer</button></span></p>';
          }).join('') + '</section>' : '') +
          '<form class="je-carte" id="je-lancer"><h2>Nouvelle partie</h2>' + (ids.length ? '<div class="je-series">' + ids.map(function (id, i) {
            var b = S.banques[id];
            return '<label class="je-serie"><input type="radio" name="banque" value="' + e(id) + '"' + (i === 0 ? ' checked' : '') + '><span><b>' + e(b.titre) + '</b><br>' + b.questions.length + ' questions' + (b.niveau ? ' · ' + e(b.niveau) : '') + '</span></label>';
          }).join('') + '</div>' +
          '<div class="je-reglages"><label>Temps par question <select name="duree" class="je-champ">' + DUREES.map(function (d) { return '<option value="' + d[0] + '"' + (d[0] === 45 ? ' selected' : '') + '>' + d[1] + '</option>'; }).join('') + '</select></label>' +
          '<label class="je-case"><input type="checkbox" name="bonus"> Bonus pour les réponses rapides</label></div>' +
          '<button class="btn btn-3d btn-jouer btn-geant">Ouvrir la partie</button>' : '<p>Aucune série de questions pour le moment. Ajoute un fichier de questions pour commencer.</p>') + '<p class="je-alerte" role="alert"></p></form>' +
          (options.demo ? '' : '<section class="je-carte"><h2>Mes questions</h2><p>Les questions et les réponses sont gardées dans Firebase. Toi seul peux les lire.</p>' +
            '<label class="btn btn-sombre">Ajouter un fichier de questions<input type="file" accept=".json,application/json" class="sr-only" data-fichier></label><p id="je-import" role="status"></p></section>'));

        clic('[data-deconnexion]', function () { T.deconnecter(); });
        clic('[data-reprendre]', function (b) { ouvrir(b.dataset.reprendre); });
        clic('[data-effacer]', function (b) { T.ecrire('parties/' + b.dataset.effacer, null).then(ecranAccueil, rate); });
        zone.querySelector('#je-lancer').addEventListener('submit', function (ev) { ev.preventDefault(); creer(ev.target); });
        var fichier = zone.querySelector('[data-fichier]');
        if (fichier) fichier.addEventListener('change', function () { if (fichier.files[0]) importer(fichier.files[0]); });
      }).catch(function (err) {
        if (racine.console) console.error('[Jouons ensemble]', err);
        if (/permission/i.test(String(err && (err.code || err.message)))) {
          S.refus = 'Ce compte Google n’a pas accès à la page du professeur.';
          T.deconnecter();
        } else {
          S.vue = '';
          dessiner('panne', '<div class="je-carte je-centre"><h1>Pas de connexion</h1><p>Firebase ne répond pas. Vérifie Internet ou le wifi de l’école.</p><button type="button" class="btn btn-3d btn-jouer" data-encore>Réessayer</button></div>');
          clic('[data-encore]', ecranAccueil);
        }
      });
    }

    function importer(fichier) {
      var info = zone.querySelector('#je-import');
      fichier.text().then(function (t) {
        var b; try { b = JSON.parse(t); } catch (err) { b = null; }
        var erreurs = JE.verifierBanque(b);
        if (erreurs.length) { info.textContent = erreurs.slice(0, 4).join(' '); return; }
        return T.ecrire('banques/' + b.id, b).then(ecranAccueil);
      }).catch(function (err) { rate(err); info.textContent = 'Le fichier n’a pas pu être ajouté. Réessaie.'; });
    }

    /* 3. Créer et ouvrir une partie ------------------------------------------ */
    function creer(f) {
      var choix = f.querySelector('[name=banque]:checked');
      if (!choix || S.occupe) return;
      S.occupe = true;
      var b = S.banques[choix.value], duree = Number(f.duree.value), bonus = f.bonus.checked;
      (function essayer(n) {
        var code = String(1000 + Math.floor(Math.random() * 9000));
        return T.lire('parties/' + code + '/prive/cree').then(function (pris) {
          if (pris && n < 20) return essayer(n + 1);
          if (pris) throw new Error('Aucun code libre');
          return T.ecrire('parties/' + code, {
            etat: { phase: 'attente', titre: b.titre, total: b.questions.length },
            prive: { cree: T.HEURE, titre: b.titre, questions: b.questions, duree: duree, bonus: bonus }
          }).then(function () { ouvrir(code); });
        });
      })(0).catch(rate).then(function () { S.occupe = false; });
    }

    function ouvrir(code) {
      quitter(); S.code = code; S.vue = '';
      S.arrets.push(T.suivre('parties/' + code, function (p) {
        if (!p || !p.etat || !p.prive) { if (S.code) ecranAccueil(); return; }
        S.partie = p; montrer();
      }, rate));
      S.arrets.push(T.suivreReseau(function (ok) { zone.classList.toggle('je-hors-ligne', !ok); }));
      S.horloge = setInterval(battre, 200);
    }

    function chemin() { return 'parties/' + S.code; }
    function changer(valeurs) {
      if (S.occupe) return Promise.resolve();
      S.occupe = true;
      return T.modifier(chemin(), valeurs).catch(rate).then(function () { S.occupe = false; });
    }
    function poser(i) {
      var P = S.partie.prive, cle = 'q' + i, v = {};
      v.etat = { phase: 'question', titre: P.titre, total: P.questions.length, index: i, cle: cle, debut: T.HEURE, duree: P.duree, question: JE.questionPublique(P.questions[i]) };
      v['prive/debuts/' + cle] = T.HEURE;
      v['reponses/' + cle] = null;
      return changer(v);
    }
    function corriger() {
      var E = S.partie.etat, sc = JE.calculer(S.partie, E.index);
      Object.keys(sc).forEach(function (u) { sc[u].pour = E.cle; });
      return changer({ scores: Object.keys(sc).length ? sc : null, 'etat/solution': JE.solution(S.partie.prive.questions[E.index]), 'etat/phase': 'resultat' });
    }
    function suite() {
      var E = S.partie.etat;
      if (E.index + 1 < E.total) return poser(E.index + 1);
      return changer({ 'etat/phase': 'fin' });
    }

    /** Toutes les 200 ms : le chrono, et la fin de la question. */
    function battre() {
      var p = S.partie; if (!p || p.etat.phase !== 'question' || S.occupe) return;
      var nb = Object.keys(p.joueurs || {}).length, rep = Object.keys((p.reponses || {})[p.etat.cle] || {}).filter(function (u) { return (p.joueurs || {})[u]; }).length;
      var reste = p.etat.duree ? p.etat.duree - (T.maintenant() - p.etat.debut) / 1000 : null, c = zone.querySelector('.je-chrono');
      if (c && reste !== null) { c.textContent = Math.max(0, Math.min(p.etat.duree, Math.ceil(reste))); c.classList.toggle('je-vite', reste <= 5); }
      if ((nb && rep >= nb) || (reste !== null && reste < -0.6)) corriger();
    }

    /* 4. Les écrans du tableau ------------------------------------------------ */
    function montrer() {
      var E = S.partie.etat;
      if (E.phase === 'attente') montrerAttente();
      else if (E.phase === 'question') montrerQuestion();
      else if (E.phase === 'resultat') montrerResultat();
      else if (E.phase === 'classement') montrerClassement();
      else montrerFin();
    }
    function joueurs() { return S.partie.joueurs || {}; }

    function montrerAttente() {
      var adresse = options.urlEleve + '?code=' + S.code;
      if (dessiner('attente', '<div class="je-salle"><section class="je-carte je-centre je-acces"><h1>' + e(S.partie.prive.titre) + '</h1>' +
        (options.qr ? '<div class="je-qr" role="img" aria-label="QR code pour rejoindre la partie">' + options.qr(adresse) + '</div><p class="je-adresse">' + e(options.urlEleve.replace(/^https?:\/\//, '')) + '</p>' : '') +
        '<p>Code de la partie</p><p class="je-code">' + e(S.code) + '</p></section>' +
        '<section class="je-carte je-joueurs"><h2><span id="je-nb"></span></h2><ul id="je-liste" aria-live="polite"></ul><p class="je-note">Touche un pseudo pour le retirer.</p><p class="je-alerte" role="alert"></p>' +
        '<div class="je-boutons"><button type="button" class="btn btn-sombre" data-annuler>Annuler</button><button type="button" class="btn btn-3d btn-jouer btn-geant" data-commencer>Commencer</button></div></section></div>')) {
        clic('[data-commencer]', function () { poser(0); });
        clic('[data-annuler]', terminer);
        zone.querySelector('#je-liste').addEventListener('click', function (ev) {
          var b = ev.target.closest('[data-uid]'), v = {};
          if (b) { v['joueurs/' + b.dataset.uid] = null; changer(v); }
        });
      }
      var J = joueurs(), ids = Object.keys(J);
      zone.querySelector('#je-nb').textContent = ids.length === 0 ? 'En attente des joueurs…' : ids.length === 1 ? '1 joueur' : ids.length + ' joueurs';
      zone.querySelector('#je-liste').innerHTML = ids.map(function (u) {
        return '<li><button type="button" data-uid="' + e(u) + '" aria-label="Retirer ' + e(J[u].pseudo) + '">' + JE.avatar(J[u].avatar) + ' ' + e(J[u].pseudo) + '</button></li>';
      }).join('');
      zone.querySelector('[data-commencer]').disabled = !ids.length;
    }

    /** Le haut du tableau et la question, avec ou sans la correction. */
    function plateau(corrige) {
      var E = S.partie.etat, q = E.question, vraie = S.partie.prive.questions[E.index];
      var attendue = JE.reponseAttendue(vraie), rep = (S.partie.reponses || {})[E.cle] || {}, J = joueurs();
      function nb(v) { return Object.keys(rep).filter(function (u) { return J[u] && rep[u].v === v; }).length; }
      function classe(i) { return corrige ? (String(i) === attendue ? ' je-bonne' : ' je-mauvaise') : ''; }
      function compte(i) { return corrige ? '<em>' + nb(String(i)) + '</em>' : ''; }
      var droite;
      if (q.type === 'ordre') {
        droite = corrige ? '<p class="je-phrase je-solution">' + e(E.solution) + '</p><p class="je-grand je-centre">' + nb(attendue) + ' sur ' + Object.keys(J).length + ' ont trouvé</p>'
          : '<div class="je-mots">' + q.mots.map(function (m) { return '<span class="je-mot">' + e(m) + '</span>'; }).join('') + '</div>';
      } else if (q.type === 'ecoute') {
        droite = '<div class="je-choix je-choix-images">' + q.scenes.map(function (s, i) { return '<div class="je-reponse r' + i + classe(i) + '"><i>' + JE.FORMES[i] + '</i>' + JE.dessiner(s, 'Image ' + (i + 1)) + compte(i) + '</div>'; }).join('') + '</div>';
      } else {
        droite = '<div class="je-choix">' + q.choix.map(function (c, i) { return '<div class="je-reponse r' + i + classe(i) + '"><i>' + JE.FORMES[i] + '</i><span>' + e(c) + '</span>' + compte(i) + '</div>'; }).join('') + '</div>';
      }
      return '<header class="je-haut"><span class="je-pastille">Question ' + (E.index + 1) + ' / ' + E.total + '</span>' +
        '<span class="je-pastille">Code ' + e(S.code) + '</span>' + (corrige ? '' : (E.duree ? '<span class="je-chrono" role="timer">' + E.duree + '</span>' : '') + '<span class="je-pastille" id="je-recues"></span>') + '</header>' +
        '<h1 class="je-consigne">' + e(q.consigne) + '</h1>' + (q.phrase ? '<p class="je-phrase">' + e(q.phrase) + '</p>' : '') +
        (q.type === 'ecoute' ? '<div class="je-ecoute">' + (corrige ? '' : '<button type="button" class="btn btn-3d btn-jouer" data-dire>🔊 Réécouter</button> <button type="button" class="btn btn-sombre" data-lire>Afficher la phrase</button>') + '<p class="je-phrase" id="je-lue">' + (corrige ? e(vraie.phrase) : '') + '</p></div>' : '') +
        '<div class="' + (q.scene ? 'je-duo' : 'je-seul') + '">' + (q.scene ? JE.dessiner(q.scene) : '') + '<div>' + droite +
        (corrige && q.type !== 'ordre' && q.type !== 'ecoute' && E.solution !== (q.choix || [])[vraie.bonne] ? '<p class="je-phrase je-solution">' + e(E.solution) + '</p>' : '') + '</div></div><p class="je-alerte" role="alert"></p>';
    }

    function montrerQuestion() {
      var E = S.partie.etat;
      if (dessiner('question-' + E.cle + '-' + E.debut, plateau(false) + '<div class="je-boutons"><button type="button" class="btn btn-sombre" data-corriger>Voir la réponse</button></div>')) {
        var phrase = S.partie.prive.questions[E.index].phrase;
        if (E.question.type === 'ecoute') dire(phrase);
        clic('[data-dire]', function () { dire(phrase); });
        clic('[data-lire]', function (b) { zone.querySelector('#je-lue').textContent = phrase; b.remove(); });
        clic('[data-corriger]', corriger);
      }
      var rep = (S.partie.reponses || {})[E.cle] || {}, J = joueurs();
      zone.querySelector('#je-recues').textContent = Object.keys(rep).filter(function (u) { return J[u]; }).length + ' / ' + Object.keys(J).length + ' réponses';
    }

    function montrerResultat() {
      var E = S.partie.etat;
      if (dessiner('resultat-' + E.cle, plateau(true) + '<div class="je-boutons"><button type="button" class="btn btn-sombre" data-classement>Classement</button><button type="button" class="btn btn-3d btn-jouer btn-geant" data-suite>' + (E.index + 1 < E.total ? 'Question suivante' : 'Voir le podium') + '</button></div>')) {
        taire();
        clic('[data-suite]', suite);
        clic('[data-classement]', function () { changer({ 'etat/phase': 'classement' }); });
      }
    }

    function classes() {
      var sc = S.partie.scores || {}, J = joueurs();
      return Object.keys(sc).filter(function (u) { return J[u]; }).map(function (u) { return { j: J[u], s: sc[u] }; })
        .sort(function (a, b) { return a.s.rang - b.s.rang || a.j.pseudo.localeCompare(b.j.pseudo, 'fr'); });
    }

    function montrerClassement() {
      var E = S.partie.etat;
      if (dessiner('classement-' + E.cle, '<header class="je-haut"><h1>Classement</h1><span class="je-pastille">Question ' + (E.index + 1) + ' / ' + E.total + '</span></header><ol class="je-classement">' +
        classes().slice(0, 5).map(function (x) { return '<li><b>' + x.s.rang + '</b><span>' + JE.avatar(x.j.avatar) + ' ' + e(x.j.pseudo) + '</span><strong>' + x.s.points + '</strong></li>'; }).join('') +
        '</ol><p class="je-alerte" role="alert"></p><div class="je-boutons"><button type="button" class="btn btn-3d btn-jouer btn-geant" data-suite>' + (E.index + 1 < E.total ? 'Question suivante' : 'Voir le podium') + '</button></div>')) clic('[data-suite]', suite);
    }

    function montrerFin() {
      var P = S.partie, liste = classes(), J = joueurs(), total = Object.keys(J).length || 1;
      var img = function (n) { return '<img src="' + ((JE.images && JE.images[n]) || 'img/' + n + '.webp') + '" alt="">'; };
      var questions = P.prive.questions.map(function (q, i) {
        var rep = (P.reponses || {})['q' + i] || {}, a = JE.reponseAttendue(q);
        return { n: i + 1, t: JE.solution(q), c: q.consigne, ok: Object.keys(rep).filter(function (u) { return J[u] && rep[u].v === a; }).length };
      }).sort(function (a, b) { return a.ok - b.ok || a.n - b.n; });
      if (!dessiner('fin', '<h1 class="je-centre">Bravo à tous !</h1><div class="je-podium">' + img('kika') + [1, 0, 2].map(function (k) {
        var x = liste[k];
        return x ? '<div class="je-marche m' + (k + 1) + '"><span>' + JE.avatar(x.j.avatar) + '</span><b>' + e(x.j.pseudo) + '</b><div>' + ['🥇', '🥈', '🥉'][x.s.rang - 1 < 3 ? x.s.rang - 1 : 2] + '<br>' + x.s.points + '</div></div>' : '';
      }).join('') + img('kiko') + '</div><div class="je-boutons"><button type="button" class="btn btn-sombre" data-bilan>Bilan pour le professeur</button><button type="button" class="btn btn-3d btn-jouer" data-terminer>Terminer et effacer la partie</button></div><p class="je-alerte" role="alert"></p>' +
        '<section class="je-bilan" hidden><div class="je-carte"><h2>Les questions, de la plus difficile à la plus facile</h2><table><tr><th>Question</th><th>Réponse</th><th>Réussite</th></tr>' + questions.map(function (q) {
          return '<tr><td>' + q.n + '. ' + e(q.c) + '</td><td>' + e(q.t) + '</td><td>' + q.ok + ' / ' + total + '</td></tr>';
        }).join('') + '</table></div><div class="je-carte"><h2>Les joueurs</h2><table><tr><th>Pseudo</th><th>Bonnes réponses</th><th>Points</th></tr>' + liste.map(function (x) {
          return '<tr><td>' + JE.avatar(x.j.avatar) + ' ' + e(x.j.pseudo) + '</td><td>' + x.s.justes + ' / ' + P.prive.questions.length + '</td><td>' + x.s.points + '</td></tr>';
        }).join('') + '</table></div></section>')) return;
      clic('[data-bilan]', function (b) { var s = zone.querySelector('.je-bilan'); s.hidden = false; b.disabled = true; s.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
      clic('[data-terminer]', terminer);
    }

    function terminer() {
      var c = chemin();
      T.ecrire(c, null).then(function () { if (S.code) ecranAccueil(); }).catch(rate);
    }

    T.suivreConnexion(function (u) {
      if (u && !u.isAnonymous) return ecranAccueil();
      var m = S.refus; S.refus = null; ecranConnexion(m);
    });
  };
})(window);
