/*
 * Jouons ensemble — eleve.js
 * L'écran du téléphone : entrer le code, choisir un pseudo, répondre.
 * Un élève ne peut rien lancer ici : il attend que le professeur commence.
 */
(function (racine) {
  'use strict';
  var JE = racine.JE = racine.JE || {};
  var e = function (t) { return JE.echapper(t); };

  function memoire(cle, valeur) {
    try {
      if (valeur === undefined) return racine.sessionStorage.getItem(cle);
      if (valeur === null) racine.sessionStorage.removeItem(cle); else racine.sessionStorage.setItem(cle, valeur);
    } catch (err) { /* stockage indisponible : on continue sans */ }
    return null;
  }

  /** @param {Element} zone  @param {object} T transport  @param {{code?:string, sansMemoire?:boolean}} [options] */
  JE.monterEleve = function (zone, T, options) {
    options = options || {};
    var garder = options.sansMemoire ? function () { return null; } : memoire;
    var S = { code: null, moi: null, etat: undefined, score: null, choix: null, envoi: null, arrets: [], barre: null, vue: '' };
    zone.classList.add('je-eleve');

    function arreter() { S.arrets.forEach(function (f) { f(); }); S.arrets = []; clearInterval(S.barre); }
    function erreurReseau(err) {
      if (racine.console) console.error('[Jouons ensemble]', err);
      return 'La connexion ne marche pas. Vérifie Internet et réessaie.';
    }
    function dessiner(cle, html) { if (S.vue === cle) return false; S.vue = cle; JE.afficher(zone, '<div class="je-page">' + html + '</div>'); return true; }

    /* 1. Le code ----------------------------------------------------------- */
    function ecranCode(message, code) {
      arreter(); S.code = null; S.moi = null; S.etat = undefined; garder('je-code', null); S.vue = '';
      dessiner('code', '<form class="je-carte je-centre"><h1>Jouons ensemble</h1>' +
        '<label class="je-etiquette">Écris le code du tableau<input id="je-code" class="je-champ je-champ-code" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]{4}" required value="' + e(code || '') + '"></label>' +
        '<p class="je-alerte" role="alert">' + e(message || '') + '</p>' +
        '<button class="btn btn-3d btn-jouer btn-geant">Entrer</button></form>');
      var f = zone.querySelector('form');
      f.addEventListener('submit', function (ev) { ev.preventDefault(); entrer(f.querySelector('input').value.trim()); });
    }

    function entrer(code) {
      if (!/^\d{4}$/.test(code)) return ecranCode('Le code a 4 chiffres.', code);
      var b = zone.querySelector('button'); if (b) b.disabled = true;
      T.connecterEleve()
        .then(function () { return Promise.all([T.lire('parties/' + code + '/etat'), T.lire('parties/' + code + '/joueurs/' + T.uid())]); })
        .then(function (r) {
          if (!r[0]) return ecranCode('Ce code n’existe pas. Regarde bien le tableau.', code);
          S.code = code; S.moi = r[1];
          if (S.moi) rejoindre(); else if (r[0].phase === 'fin') ecranCode('Cette partie est finie.'); else ecranPseudo('');
        }).catch(function (err) { ecranCode(erreurReseau(err), code); });
    }

    /* 2. Le pseudo --------------------------------------------------------- */
    function ecranPseudo(message) {
      var choisi = Math.floor(Math.random() * JE.AVATARS.length);
      S.vue = '';
      dessiner('pseudo', '<form class="je-carte je-centre"><h1>Qui es-tu ?</h1>' +
        '<label class="je-etiquette">Choisis un pseudo (pas ton nom de famille)<input id="je-pseudo" class="je-champ" autocomplete="off" maxlength="14" required></label>' +
        '<fieldset class="je-avatars"><legend>Choisis ton animal</legend>' + JE.AVATARS.map(function (a, i) {
          return '<label><input type="radio" name="avatar" value="' + i + '"' + (i === choisi ? ' checked' : '') + '><span>' + a + '</span></label>';
        }).join('') + '</fieldset>' +
        '<p class="je-alerte" role="alert">' + e(message) + '</p>' +
        '<button class="btn btn-3d btn-jouer btn-geant">C’est parti !</button></form>');
      var f = zone.querySelector('form');
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var pseudo = f.querySelector('#je-pseudo').value.trim().slice(0, 14);
        if (!pseudo) return;
        f.querySelector('button').disabled = true;
        var moi = { pseudo: pseudo, avatar: Number(f.querySelector('[name=avatar]:checked').value) };
        T.ecrire('parties/' + S.code + '/joueurs/' + T.uid(), moi).then(function () { S.moi = moi; rejoindre(); })
          .catch(function (err) { erreurReseau(err); ecranPseudo('Impossible d’entrer dans la partie. Réessaie.'); });
      });
    }

    /* 3. La partie --------------------------------------------------------- */
    function rejoindre() {
      var base = 'parties/' + S.code + '/';
      garder('je-code', S.code); S.vue = '';
      dessiner('entree', '<p class="je-carte je-centre">Un instant…</p>');
      S.arrets.push(T.suivre(base + 'etat', function (v) { S.etat = v; montrer(); }, function (err) { ecranCode(erreurReseau(err)); }));
      S.arrets.push(T.suivre(base + 'scores/' + T.uid(), function (v) { S.score = v; montrer(); }));
      S.arrets.push(T.suivre(base + 'joueurs/' + T.uid(), function (v) {
        // Retiré par le professeur (pseudo refusé, par exemple). Si toute la partie est effacée, « etat » s'en occupe.
        if (!v && S.moi && S.etat) { arreter(); S.moi = null; ecranPseudo('Choisis un autre pseudo.'); }
      }));
      S.arrets.push(T.suivreReseau(function (ok) { zone.classList.toggle('je-hors-ligne', !ok); }));
    }

    function bandeau() {
      return '<header class="je-moi"><span>' + JE.avatar(S.moi.avatar) + ' <b>' + e(S.moi.pseudo) + '</b></span><span>' + ((S.score && S.score.points) || 0) + ' points</span></header>';
    }

    function montrer() {
      if (S.etat === undefined || !S.moi) return;
      var E = S.etat;
      if (!E) return ecranCode('La partie est finie. Merci d’avoir joué !');
      if (E.phase === 'attente') {
        return dessiner('attente', bandeau() + '<div class="je-carte je-centre"><span class="je-gros-avatar">' + JE.avatar(S.moi.avatar) + '</span><h1>Tu es dans la partie !</h1><p>Regarde ton pseudo au tableau. Le professeur va commencer.</p></div>');
      }
      if (E.phase === 'question') return montrerQuestion(E);
      clearInterval(S.barre);
      if (E.phase === 'fin') {
        if (!S.score) return;
        return dessiner('fin', bandeau() + '<div class="je-carte je-centre"><span class="je-gros-avatar">' + (S.score.rang <= 3 ? ['🥇', '🥈', '🥉'][S.score.rang - 1] : JE.avatar(S.moi.avatar)) + '</span>' +
          '<h1>Bravo, ' + e(S.moi.pseudo) + ' !</h1><p class="je-grand">' + S.score.justes + (S.score.justes > 1 ? ' bonnes réponses sur ' : ' bonne réponse sur ') + E.total + '</p><p>' + S.score.points + ' points</p></div>');
      }
      // « resultat » et « classement » : le même écran sur le téléphone.
      if (!S.score || S.score.pour !== E.cle) return;
      dessiner('resultat-' + E.cle, bandeau() + '<div class="je-carte je-centre ' + (S.score.juste ? 'je-juste' : 'je-faux') + '">' +
        '<span class="je-gros-avatar" aria-hidden="true">' + (S.score.juste ? '✔' : S.score.repondu ? '✘' : '⏱') + '</span>' +
        '<h1>' + (S.score.juste ? 'Bravo !' : S.score.repondu ? 'Pas cette fois.' : 'Trop tard !') + '</h1>' +
        (S.score.juste ? '<p class="je-grand">+ ' + S.score.gain + ' points</p>' : '') +
        '<p>La bonne réponse :<br><b>' + e(E.solution) + '</b></p></div>');
    }

    function montrerQuestion(E) {
      var q = E.question, chemin = 'parties/' + S.code + '/reponses/' + E.cle + '/' + T.uid();
      if (S.vue === 'question-' + E.cle) return;
      if (S.envoi !== E.cle) {
        // Page rechargée pendant la question : a-t-on déjà répondu ?
        S.envoi = E.cle;
        T.lire(chemin).then(function (r) { if (r && S.etat && S.etat.cle === E.cle && S.etat.phase === 'question') envoye(); }).catch(function () {});
      }
      var corps = '';
      if (q.type === 'ordre') {
        corps = '<div class="je-ligne" aria-label="Ta phrase" aria-live="polite"></div><div class="je-mots">' + q.mots.map(function (m, i) {
          return '<button type="button" class="je-mot" data-mot="' + i + '">' + e(m) + '</button>';
        }).join('') + '</div><button type="button" class="btn btn-3d btn-jouer btn-geant" data-valider disabled>Valider</button>';
      } else if (q.type === 'ecoute') {
        corps = '<div class="je-choix je-choix-images">' + q.scenes.map(function (s, i) {
          return '<button type="button" class="je-reponse r' + i + '" data-v="' + i + '" aria-label="Image ' + (i + 1) + '"><i>' + JE.FORMES[i] + '</i>' + JE.dessiner(s, 'Image ' + (i + 1)) + '</button>';
        }).join('') + '</div>';
      } else {
        corps = '<div class="je-choix">' + q.choix.map(function (c, i) {
          return '<button type="button" class="je-reponse r' + i + '" data-v="' + i + '"><i>' + JE.FORMES[i] + '</i><span>' + e(c) + '</span></button>';
        }).join('') + '</div>';
      }
      dessiner('question-' + E.cle, bandeau() + (E.duree ? '<div class="je-temps"><span></span></div>' : '') +
        '<h1 class="je-consigne">' + e(q.consigne) + '</h1>' + (q.phrase ? '<p class="je-phrase">' + e(q.phrase) + '</p>' : '') +
        (q.scene ? JE.dessiner(q.scene) : '') + corps + '<p class="je-alerte" role="alert"></p>');

      clearInterval(S.barre);
      if (E.duree) {
        var barre = zone.querySelector('.je-temps span');
        var avancer = function () { barre.style.width = 100 * Math.max(0, Math.min(1, 1 - (T.maintenant() - E.debut) / (E.duree * 1000))) + '%'; };
        avancer(); S.barre = setInterval(avancer, 250);
      }

      function envoye() {
        S.vue = 'question-' + E.cle;
        JE.afficher(zone, '<div class="je-page">' + bandeau() + '<div class="je-carte je-centre"><span class="je-gros-avatar">📨</span><h1>Réponse envoyée !</h1><p>Attends les autres joueurs.</p></div></div>');
      }
      function envoyer(v) {
        var boutons = zone.querySelectorAll('button');
        boutons.forEach(function (b) { b.disabled = true; });
        T.ecrire(chemin, { v: v, t: T.HEURE }).then(function () {
          if (S.etat && S.etat.phase === 'question' && S.etat.cle === E.cle) envoye();
        }).catch(function (err) {
          if (!S.etat || S.etat.phase !== 'question' || S.etat.cle !== E.cle) return; // le temps est fini
          erreurReseau(err);
          boutons.forEach(function (b) { b.disabled = false; });
          zone.querySelector('.je-alerte').textContent = 'Ta réponse n’est pas partie. Réessaie.';
        });
      }
      zone.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { envoyer(b.dataset.v); }); });
      if (q.type === 'ordre') {
        var pris = [], ligne = zone.querySelector('.je-ligne'), valider = zone.querySelector('[data-valider]');
        var rafraichir = function () {
          ligne.innerHTML = pris.map(function (k) { return '<button type="button" class="je-mot" data-retirer="' + k + '">' + e(q.mots[k]) + '</button>'; }).join('') || '<span>Touche les mots dans l’ordre.</span>';
          zone.querySelectorAll('[data-mot]').forEach(function (b) { b.classList.toggle('je-pris', pris.indexOf(Number(b.dataset.mot)) >= 0); b.disabled = pris.indexOf(Number(b.dataset.mot)) >= 0; });
          ligne.querySelectorAll('[data-retirer]').forEach(function (b) { b.addEventListener('click', function () { pris = pris.filter(function (k) { return k !== Number(b.dataset.retirer); }); rafraichir(); }); });
          valider.disabled = pris.length !== q.mots.length;
        };
        zone.querySelectorAll('[data-mot]').forEach(function (b) { b.addEventListener('click', function () { pris.push(Number(b.dataset.mot)); rafraichir(); }); });
        valider.addEventListener('click', function () { envoyer(pris.join('-')); });
        rafraichir();
      }
    }

    var depart = options.code || garder('je-code');
    ecranCode('', depart);
    if (depart) entrer(depart);
  };
})(window);
