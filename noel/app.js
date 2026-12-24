/*
 * Soirée de Noël : tirage des cadeaux, vœux et souvenirs, partage final.
 * Adresses : ./ crée une soirée ; ?s=CODE rejoint ; ?s=CODE&ecran=1 affiche le grand écran.
 * Aucun prénom ni texte n'est dans ce dossier : tout est dans la base (noel/CODE), protégé par regles-firebase.txt.
 */
(function () {
  'use strict';
  var F = window.FirebaseJE, T = window.Tirage;
  var params = new URLSearchParams(location.search);
  var code = (params.get('s') || '').toUpperCase().replace(/[^A-Z]/g, '');
  var ecran = params.get('ecran') === '1';
  var racine = 'noel/' + code;
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var auth, base, uid = null;
  var etat, joueurs = {}, faits = {}, affect = {}, recues = {}, suivis = {};
  var charge = { etat: false, joueurs: false }, roulette = null, tourVu = null, lecteurVu = null, ajout = false;
  var modifie = {}, choix = {}, revote = {}, dernierJeu = 0, jeuVu = null;

  function $(id) { return document.getElementById(id); }
  function e(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function garde(cle, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('noel-' + cle)); localStorage.setItem('noel-' + cle, JSON.stringify(v)); } catch (x) { return null; } }
  function nom(pid) { return joueurs[pid] ? joueurs[pid].nom : 'quelqu’un'; }
  function ids() { return Object.keys(joueurs).filter(function (p) { return joueurs[p] && joueurs[p].nom; }).sort(function (a, b) { return nom(a).localeCompare(nom(b), 'fr'); }); }
  function miens() { return ids().filter(function (p) { return joueurs[p].uid === uid; }); }
  function libres() { return ids().filter(function (p) { return !joueurs[p].uid; }); }
  function hote() { return !!etat && etat.hote === uid && !ecran; }
  function restants() { return ids().filter(function (p) { return !(etat.deja || {})[p]; }); }
  function n(t) { return +String(t).slice(1); }
  function lien() { return location.origin + location.pathname + '?s=' + code; }
  function hasard(liste) { return T.melanger(liste)[0]; }
  function ref(c) { return F.ref(base, racine + (c ? '/' + c : '')); }
  function maj(valeurs) { return F.update(ref(''), valeurs).catch(echec); }
  function echec(x) {
    var refuse = /permission/i.test((x && (x.code || '') + x.message) || '');
    montrerErreur(refuse ? 'La base a refusé cette action. Si personne n’a encore pu ouvrir la soirée, il manque le bloc de règles « noel » dans Firebase.' : 'La connexion a échoué. Vérifie le réseau, puis réessaie.');
    throw x;
  }
  function montrerErreur(t) { $('erreur').textContent = t || ''; $('erreur').hidden = !t; }
  /* Ne remplace une zone que si son contenu change : on n'efface jamais ce que quelqu'un est en train d'écrire. */
  var vus = {};
  function zone(id, html) { if (vus[id] === html) return false; vus[id] = html; $(id).innerHTML = html; return true; }

  /* ---------- Démarrage ---------- */
  function demarrer() {
    var app = F.initializeApp(window.JE_CONFIG.firebase, 'noel');
    auth = F.getAuth(app); base = F.getDatabase(app);
    zone('scene', '<p class="attente">Connexion…</p>');
    auth.authStateReady().then(function () { return auth.currentUser || F.signInAnonymously(auth).then(function (r) { return r.user; }); })
      .then(function (u) {
        uid = u.uid;
        if (!code) return accueil();
        F.onValue(ref('etat'), function (s) { etat = s.val(); charge.etat = true; rendre(); }, function (x) { try { echec(x); } catch (y) { /* déjà affiché */ } });
        F.onValue(ref('joueurs'), function (s) { joueurs = s.val() || {}; charge.joueurs = true; rendre(); });
        F.onValue(ref('faits'), function (s) { faits = s.val() || {}; rendre(); });
      }).catch(function (x) { try { echec(x); } catch (y) { /* déjà affiché */ } });
  }

  function accueil() {
    joueurs = { a: { nom: 'a' }, b: { nom: 'b' }, c: { nom: 'c' }, d: { nom: 'd' }, e: { nom: 'e' }, f: { nom: 'f' } };
    etat = { deja: { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1 } }; guirlande(); etat = null; joueurs = {};
    var pre = '';
    try { pre = decodeURIComponent((location.hash.match(/noms=([^&]*)/) || [])[1] || '').split(',').join('\n'); } catch (x) { /* lien abîmé */ }
    zone('tete', '<h1>Notre soirée de Noël</h1>');
    zone('scene', '<p>Un cadeau, un vœu, un souvenir, puis on recommence. À la fin, chacun découvre les mots écrits pour lui.</p>' +
      '<form data-f="creer"><label for="noms">Qui est là ce soir ? Un prénom par ligne</label><textarea id="noms" rows="8" maxlength="800">' + e(pre) + '</textarea>' +
      '<button class="fort">Créer la soirée</button><p class="petit">L’appareil qui crée la soirée l’anime : c’est lui qui lance les tirages.</p></form>');
  }
  function propres(texte) {
    var vusNoms = {};
    return texte.split(/[\n,;]/).map(function (x) { return x.trim().replace(/\s+/g, ' ').slice(0, 20); }).filter(function (x) {
      var k = x.toLowerCase(); if (!x || vusNoms[k]) return false; vusNoms[k] = true; return true;
    });
  }
  function nouvelId() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function creer(texte) {
    var liste = propres(texte);
    if (liste.length < 2) return montrerErreur('Il faut au moins deux prénoms.');
    montrerErreur('');
    code = ''; var tir = crypto.getRandomValues(new Uint32Array(5));
    for (var i = 0; i < 5; i++) code += 'ABCDEFGHJKLMNPQRSTUVWXYZ'[tir[i] % 24];
    racine = 'noel/' + code;
    var js = {}; liste.forEach(function (x) { js[nouvelId()] = { nom: x }; });
    return F.set(ref('etat'), { hote: uid, phase: 'salon', tour: 0 })
      .then(function () { var v = {}; Object.keys(js).forEach(function (p) { v['joueurs/' + p] = js[p]; }); return F.update(ref(''), v); })
      .then(function () { location.href = lien(); }).catch(echec);
  }

  /* ---------- Abonnements personnels ---------- */
  function suivre() {
    miens().forEach(function (p) {
      if (!suivis['a' + p]) suivis['a' + p] = F.onValue(ref('affectations/' + p), function (s) { affect[p] = s.val() || {}; rendre(); }, function () { arreter('a' + p); });
      if (etat.phase === 'partage' && !suivis['t' + p]) suivis['t' + p] = F.onValue(ref('textes/' + p), function (s) {
        recues[p] = s.val() || {};
        var copie = garde('lettres-' + code) || {}; copie[p] = { nom: nom(p), mots: mots(p) }; garde('lettres-' + code, copie);
        rendre();
      }, function () { arreter('t' + p); });
    });
    Object.keys(suivis).forEach(function (k) {
      var p = k.slice(1);
      if (!joueurs[p] || joueurs[p].uid !== uid || (k[0] === 't' && etat.phase !== 'partage')) arreter(k);
    });
  }
  function arreter(k) { if (suivis[k]) { var f = suivis[k]; suivis[k] = null; f(); } if (k[0] === 'a') delete affect[k.slice(1)]; }
  function mots(p) {
    var r = recues[p] || {};
    return Object.keys(r).sort(function (a, b) { return n(a) - n(b); }).map(function (t) { return { de: nom(r[t].de), voeu: r[t].voeu, souvenir: r[t].souvenir }; });
  }

  /* ---------- Affichage ---------- */
  function rendre() {
    if (!code || !charge.etat || !charge.joueurs) return;
    document.body.classList.toggle('ecran', ecran);
    if (!etat) return finie();
    suivre();
    var moi = miens();
    zone('tete', '<h1>Notre soirée de Noël</h1>');
    animer();
    guirlande();
    if (!roulette) scene(moi);
    zone('ecrire', ecran ? '' : rejoindre(moi));
    zone('votes', ecran || !enJeu() ? '' : votes(moi));
    document.body.classList.toggle('jeu', enJeu());
    ecriture(moi);
    /* À chaque nouvelle question ou classement, on remonte en haut, sauf pour qui est en train d'écrire. */
    var pas = enJeu() ? etat.jeu.q + ':' + !!etat.jeu.montre : '';
    if (jeuVu !== null && pas !== jeuVu && !/^(TEXTAREA|INPUT)$/.test((document.activeElement || {}).tagName)) scrollTo(0, 0);
    jeuVu = pas;
    zone('monde', enJeu() && etat.jeu.montre ? '' : gens());
    zone('aussi', !ecran && moi.length && !ajout && etat.phase !== 'partage' ? '<button data-a="ajout">Quelqu’un n’a pas de téléphone ?</button>' : '');
    regie();
  }
  function finie() {
    var copie = garde('lettres-' + code) || {}, ps = Object.keys(copie);
    ['ecrire', 'votes', 'monde', 'aussi', 'regie'].forEach(function (z) { zone(z, ''); });
    zone('scene', ps.length ? '<h2>La soirée est terminée</h2><p>Tes mots sont toujours gardés sur ce téléphone.</p>' : '<h2>Cette soirée n’existe pas</h2><p>Vérifie le lien, ou rescanne le QR code.</p>');
    zone('lettres', ps.map(function (p) { return enveloppe(p, copie[p].nom, copie[p].mots); }).join(''));
  }

  function animer() {
    var cle = etat.phase === 'cadeau' ? etat.tour + ':' + etat.elu : null, lect = etat.phase === 'partage' ? etat.lecteur || null : null;
    var lancer = null;
    if (tourVu !== null && cle && cle !== tourVu) lancer = etat.elu;
    if (lecteurVu !== null && lect && lect !== lecteurVu) lancer = lect;
    tourVu = cle || (tourVu === null ? '' : tourVu); lecteurVu = lect || '';
    if (!cle && !lect && roulette) { clearInterval(roulette); roulette = null; }
    if (!lancer || calme) return;
    clearInterval(roulette);
    var liste = T.melanger(ids()), i = 0;
    zone('scene', '<div class="tirage"><p>Le sort désigne…</p>' + (lect ? pli : paquet)('<span id="defile"></span>') + '</div>');
    roulette = setInterval(function () {
      var d = $('defile'); if (d) d.textContent = nom(liste[i++ % liste.length]);
      if (i > 24) { clearInterval(roulette); roulette = null; rendre(); }
    }, 110);
  }
  function paquet(etiquette) {
    return '<div class="paquet"><svg viewBox="0 0 320 230" aria-hidden="true"><ellipse cx="160" cy="216" rx="138" ry="12" fill="#082a1f"/>' +
      '<path d="M40 92h240v118q0 6-6 6H46q-6 0-6-6z" fill="#d8342f"/><path d="M200 92h80v118q0 6-6 6h-74z" fill="#b32322"/><path d="M40 92h240v14H40z" fill="#8f1a1c"/>' +
      '<rect x="28" y="62" width="264" height="36" rx="5" fill="#ec4a40"/><path d="M200 62h87q5 0 5 5v26q0 5-5 5h-87z" fill="#cc302c"/>' +
      '<path d="M144 62h32v154h-32z" fill="#f6d9a8"/><path d="M166 62h10v154h-10z" fill="#e3bb7d"/>' +
      '<path d="M158 62C120 62 78 48 84 24c5-20 50-10 74 38z" fill="#f6d9a8"/><path d="M158 62c-22-6-52-14-50-28 2-10 30 0 50 28z" fill="#cf9f5c"/>' +
      '<path d="M162 62c38 0 80-14 74-38-5-20-50-10-74 38z" fill="#efcb92"/><path d="M162 62c22-6 52-14 50-28-2-10-30 0-50 28z" fill="#c4924e"/>' +
      '<rect x="144" y="46" width="32" height="24" rx="8" fill="#fbe7c4"/></svg><strong class="etiquette">' + etiquette + '</strong></div>';
  }
  function pli(prenom) {
    return '<div class="paquet"><svg viewBox="0 0 320 230" aria-hidden="true"><ellipse cx="160" cy="216" rx="138" ry="12" fill="#082a1f"/><rect x="30" y="40" width="260" height="172" rx="6" fill="#f3dfbd"/>' +
      '<path d="M30 206l108-84h44l108 84q0 6-6 6H36q-6 0-6-6z" fill="#fbecd0"/><path d="M30 46q0-6 6-6h248q6 0 6 6L166 134q-6 4-12 0z" fill="#e6c894"/><circle cx="160" cy="124" r="22" fill="#d8342f"/><path d="M160 108l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#fff6e6"/></svg><strong class="etiquette bas">' + prenom + '</strong></div>';
  }
  function scene(moi) {
    var h, r = restants().length;
    if (enJeu()) h = etat.jeu.montre ? classement() : question() + '<p class="compte"><b>' + votants().length + '</b> sur ' + presents().length + ' ont voté.</p>';
    else if (etat.phase === 'salon') {
      h = ecran || hote() ? '<h2>Scannez pour rejoindre la soirée</h2><div class="entree"><div class="qr" role="img" aria-label="QR code pour rejoindre la soirée">' + qr() + '</div><p class="adresse">' + e(lien().replace(/^https?:\/\//, '')) + '</p></div>'
        : moi.length ? '<h2>Bienvenue, ' + e(moi.map(nom).join(' et ')) + '</h2><p>Garde cette page ouverte. Le premier cadeau arrive bientôt.</p>' : '';
    } else if (etat.phase === 'cadeau') {
      var pourMoi = moi.indexOf(etat.elu) >= 0;
      h = '<h2>' + (pourMoi ? 'C’est ton tour, ' + e(nom(etat.elu)) + ' !' : 'C’est au tour de…') + '</h2>' + paquet(e(nom(etat.elu))) + '<p>' + (pourMoi ? 'Va chercher ton cadeau.' : 'Tout le monde regarde le déballage.') + '</p>';
    } else if (etat.phase === 'ecriture') {
      var f = Object.keys(faits['t' + etat.tour] || {}).filter(function (p) { return joueurs[p]; }).length, tot = ids().length;
      h = '<h2>À vos plumes</h2><p class="compte"><b>' + f + '</b> sur ' + tot + ' ont écrit leur vœu et leur souvenir.</p>' + (r ? '' : '<p>Tous les cadeaux sont ouverts.</p>');
    } else {
      var lus = Object.keys(etat.lus || {}).length;
      h = etat.fini ? '<h2>Joyeux Noël et bonne année</h2><p>Tous les mots ont été partagés. Pensez à garder les vôtres.</p>'
        : etat.lecteur ? '<h2>' + (moi.indexOf(etat.lecteur) >= 0 ? 'À toi de partager tes mots' : 'On écoute…') + '</h2>' + pli(e(nom(etat.lecteur))) + '<p>Lecture ' + lus + ' sur ' + ids().length + '</p>'
        : '<h2>Le courrier est arrivé</h2><p>Chacun découvre les mots écrits pour lui. On les lit ensuite à voix haute, à tour de rôle.</p>';
    }
    zone('scene', h);
  }
  function qr() { var q = window.qrcode(0, 'M'); q.addData(lien()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }

  function rejoindre(moi) {
    if (etat.phase === 'partage' && moi.length) return '';
    var l = libres();
    if (moi.length && !ajout) return '';
    return '<section class="carte"><h2>' + (moi.length ? 'Qui écrit aussi sur ce téléphone ?' : 'Qui es-tu ?') + '</h2>' +
      (l.length ? '<div class="noms">' + l.map(function (p) { return '<button data-a="prendre" data-p="' + p + '">' + e(nom(p)) + '</button>'; }).join('') + '</div>' : '') +
      '<form data-f="entrer"><label for="prenom">' + (l.length ? 'Pas dans la liste ? Ajoute un prénom' : 'Prénom') + '</label><div class="ligne"><input id="prenom" maxlength="20" autocomplete="off"><button>Ajouter</button></div></form>' +
      (moi.length ? '<button data-a="ajout">Annuler</button>' : '') + '</section>';
  }

  /* Une carte par texte à écrire. Chaque carte n'est créée qu'une fois ; les suivantes s'ajoutent sans toucher aux autres. */
  function ecriture(moi) {
    var z = $('lettres');
    if (ecran) { zone('lettres', ''); return; }
    if (etat.phase === 'partage') {
      if (vus.lettres === undefined || vus.lettres === '~') { z.innerHTML = ''; }
      zone('lettres', moi.map(function (p) { return enveloppe(p, nom(p), mots(p)); }).join(''));
      return;
    }
    if (vus.lettres !== '~') { z.innerHTML = ''; vus.lettres = '~'; }
    var voulues = {};
    moi.forEach(function (p) {
      Object.keys(affect[p] || {}).forEach(function (t) {
        var fait = (faits[t] || {})[p], k = t + '-' + p, courant = n(t) === etat.tour;
        if (!joueurs[affect[p][t]] || (fait && !modifie[k] && !courant)) return;
        voulues[k] = { p: p, t: t, pour: affect[p][t], fait: fait && !modifie[k], retard: !courant };
      });
    });
    [].slice.call(z.children).forEach(function (c) { var v = voulues[c.dataset.k]; if (!v || c.dataset.fait !== String(!!v.fait) || c.dataset.pour !== v.pour) c.remove(); });
    Object.keys(voulues).sort(function (a, b) { return n(b.split('-')[0]) - n(a.split('-')[0]); }).forEach(function (k) {
      if (z.querySelector('[data-k="' + k + '"]')) return;
      var v = voulues[k], c = document.createElement('section'), qui = moi.length > 1 ? '<p class="petit">' + e(nom(v.p)) + ' écrit</p>' : '';
      c.className = 'carte'; c.dataset.k = k; c.dataset.fait = String(!!v.fait); c.dataset.pour = v.pour; c.dataset.p = v.p; c.dataset.t = v.t;
      var cible = e(nom(v.pour));
      c.innerHTML = v.fait ? qui + '<h2>C’est envoyé</h2><p>Ton mot pour ' + cible + ' reste secret jusqu’à la fin de la soirée.</p><button data-a="modifier">Modifier</button>'
        : qui + '<h2>Pour ' + cible + '</h2>' + (v.retard ? '<p class="petit">Un mot en attente d’un tour précédent.</p>' : '') +
          '<form data-f="ecrire"><label for="v-' + k + '">Ton vœu pour sa nouvelle année</label><textarea id="v-' + k + '" name="voeu" rows="3" maxlength="1500" placeholder="En 2027, je te souhaite…"></textarea>' +
          '<label for="s-' + k + '">Un souvenir avec ' + cible + '</label><textarea id="s-' + k + '" name="souvenir" rows="4" maxlength="1500" placeholder="Je me souviens du jour où…"></textarea>' +
          '<button class="fort">Envoyer mon mot</button></form>';
      z.appendChild(c);
      if (!v.fait) { var b = garde('brouillon-' + code + '-' + k) || {}, f = c.querySelector('form'); f.voeu.value = b.voeu || ''; f.souvenir.value = b.souvenir || ''; }
    });
  }
  function enveloppe(p, prenom, liste) {
    return '<section class="courrier"><h2>Les mots pour ' + e(prenom) + '</h2>' + (liste.length ? liste.map(function (m) {
      return '<article class="carte"><h3>De ' + e(m.de) + '</h3>' + (m.voeu ? '<h4>Son vœu</h4><p class="mot">' + e(m.voeu) + '</p>' : '') + (m.souvenir ? '<h4>Votre souvenir</h4><p class="mot">' + e(m.souvenir) + '</p>' : '') + '</article>';
    }).join('') + '<button data-a="copier" data-p="' + p + '">Copier tous mes mots</button>' : '<p>Aucun mot pour l’instant.</p>') + '</section>';
  }

  /* ---------- Questions « le plus / le moins » ----------
   * etat/jeu = { ouvert, q, montre, passees }. Un vote est rangé dans faits/<q><sens>_<personne choisie>/<votant> = true :
   * les règles déjà publiées l'acceptent, il n'y a rien à changer dans Firebase. */
  function enJeu() { return !!(etat && etat.jeu && etat.jeu.ouvert); }
  function cleVote(sens, pour, q) { return 'q' + (q === undefined ? etat.jeu.q : q) + sens + '_' + pour; }
  function voteDe(p, sens) { return ids().filter(function (x) { return (faits[cleVote(sens, x)] || {})[p]; })[0]; }
  function aVote(p) { return !!(voteDe(p, 'plus') && voteDe(p, 'moins')); }
  function presents() { return ids().filter(function (p) { return joueurs[p].uid; }); }
  function votants() { return presents().filter(aVote); }
  function question() {
    return '<p class="petit">Question ' + (etat.jeu.q + 1) + ' sur ' + window.QUESTIONS.length + '</p><p class="amorce">Qui est le plus / le moins susceptible de…</p><h2>' + e(window.QUESTIONS[etat.jeu.q]) + '</h2>';
  }
  function votes(moi) {
    if (etat.jeu.montre) return '';
    return moi.map(function (p) {
      var k = etat.jeu.q + '-' + p, qui = moi.length > 1 ? '<p class="petit">' + e(nom(p)) + ' vote</p>' : '';
      if (aVote(p) && !revote[k]) return '<section class="carte">' + qui + '<h2>C’est voté</h2><p>Le plus : <b>' + e(nom(voteDe(p, 'plus'))) + '</b><br>Le moins : <b>' + e(nom(voteDe(p, 'moins'))) + '</b></p><button data-a="revoter" data-p="' + p + '">Changer mon vote</button></section>';
      var c = choix[k] || {};
      return '<section class="carte">' + qui + [['plus', 'Le plus'], ['moins', 'Le moins']].map(function (s) {
        return '<h3>' + s[1] + '</h3><div class="noms" role="group" aria-label="' + s[1] + '">' + ids().map(function (x) {
          return '<button data-a="choisir" data-p="' + p + '" data-sens="' + s[0] + '" data-x="' + x + '" aria-pressed="' + (c[s[0]] === x) + '">' + e(nom(x)) + '</button>';
        }).join('') + '</div>';
      }).join('') + '<button class="fort" data-a="voter" data-p="' + p + '"' + (joueurs[c.plus] && joueurs[c.moins] ? '' : ' disabled') + '>Voter</button></section>';
    }).join('');
  }
  /* Du plus au moins : voix « le plus » moins voix « le moins ». À égalité, même rang. */
  function electeurs(sens, x, q) { return Object.keys(faits[cleVote(sens, x, q)] || {}).filter(function (p) { return joueurs[p]; }); }
  function classement() {
    function voix(sens, x) { return electeurs(sens, x).length; }
    var l = ids().map(function (x) { var a = voix('plus', x), b = voix('moins', x); return { x: x, plus: a, moins: b, s: a - b }; });
    l.sort(function (a, b) { return b.s - a.s; });
    var haut = l.length ? l[0].s : 0, bas = l.length ? l[l.length - 1].s : 0, rang = 0;
    return question() + '<div class="tableaux"><div><h3>Pour cette question</h3>' + (l.some(function (v) { return v.plus || v.moins; }) ? '<ol class="classement">' + l.map(function (v, i) {
      if (!i || v.s !== l[i - 1].s) rang = i + 1;
      var bout = v.s === haut && haut > bas ? 'plus' : v.s === bas && haut > bas ? 'moins' : '';
      return '<li class="' + bout + '" style="--i:' + (l.length - i) + '"><i>' + rang + '</i><b>' + e(nom(v.x)) + (bout ? '<em>' + (bout === 'plus' ? 'Le plus !' : 'Le moins !') + '</em>' : '') + '</b><span>' + v.plus + ' « plus » <br>' + v.moins + ' « moins »</span></li>';
    }).join('') + '</ol>' : '<p>Personne n’a voté cette fois.</p>') + '</div>' + accords() + '</div>';
  }
  /* Points des joueurs : pour chaque vote, 1 point par autre joueur qui a choisi la même personne.
   * Tout est recalculé depuis les votes ; les questions passées sans classement ne comptent pas. */
  function pointsDe(q) {
    var pts = {};
    ['plus', 'moins'].forEach(function (s) {
      ids().forEach(function (x) { var v = electeurs(s, x, q); v.forEach(function (p) { pts[p] = (pts[p] || 0) + v.length - 1; }); });
    });
    return pts;
  }
  function accords() {
    var total = {}, ici = pointsDe(etat.jeu.q), rang = 0;
    for (var q = 0; q <= etat.jeu.q; q++) {
      if ((etat.jeu.passees || {})['q' + q]) continue;
      var pts = pointsDe(q); Object.keys(pts).forEach(function (p) { total[p] = (total[p] || 0) + pts[p]; });
    }
    var l = ids().sort(function (a, b) { return (total[b] || 0) - (total[a] || 0); });
    return '<div><h3>' + (etat.jeu.q >= window.QUESTIONS.length - 1 ? 'Classement final des joueurs' : 'Classement des joueurs') + '</h3><p class="petit">1 point par personne qui a voté comme toi, depuis le début.</p><ol class="classement">' + l.map(function (p, i) {
      var t = total[p] || 0; if (!i || t !== (total[l[i - 1]] || 0)) rang = i + 1;
      return '<li class="' + (t && t === total[l[0]] ? 'plus' : '') + '" style="--i:' + (2 * l.length - i) + '"><i>' + rang + '</i><b>' + e(nom(p)) + '</b><span><strong>' + t + (t > 1 ? ' points' : ' point') + '</strong> <br>+' + (ici[p] || 0) + ' cette fois</span></li>';
    }).join('') + '</ol></div>';
  }
  function regieJeu() {
    var manque = presents().length - votants().length, dernier = etat.jeu.q >= window.QUESTIONS.length - 1;
    var pause = '<button data-a="pause">Faire une pause</button>';
    if (!etat.jeu.montre) return '<button class="fort" data-a="montrer"' + (manque ? ' data-sur="Il manque ' + manque + ' vote' + (manque > 1 ? 's' : '') + '. Montrer quand même ?"' : '') + '>Voir le classement</button>' + (dernier ? '' : '<button data-a="suivante" data-sur="Passer sans classement ?">Passer la question</button>') + pause;
    return dernier ? '<button class="fort" data-a="finirJeu">Terminer les questions</button>' : '<button class="fort" data-a="suivante">Question suivante</button>' + pause;
  }
  function boutonJeu() {
    var j = etat.jeu;
    if (j && j.termine) return '';
    var faites = j ? j.q + (j.montre ? 1 : 0) : 0;
    return '<button data-a="jouer">' + (j ? 'Reprendre les questions (' + faites + ' sur ' + window.QUESTIONS.length + ' faites)' : 'Lancer les questions « le plus / le moins »') + '</button>';
  }

  function gens() {
    if (enJeu()) return '<h2>La tablée</h2><ul class="gens">' + ids().map(function (p) {
      var v = aVote(p);
      return '<li class="' + (v ? 'plein' : '') + '"><b>' + e(nom(p)) + '</b><span>' + (v ? 'a voté' : joueurs[p].uid ? 'réfléchit…' : 'pas encore là') + '</span></li>';
    }).join('') + '</ul>';
    var tour = faits['t' + etat.tour] || {};
    return '<h2>' + (etat.phase === 'salon' ? 'Qui est là' : 'La tablée') + '</h2><ul class="gens">' + ids().map(function (p) {
      var s = etat.phase === 'salon' ? (joueurs[p].uid ? 'est là' : 'pas encore là')
        : etat.phase === 'ecriture' ? (tour[p] ? 'a écrit' : 'écrit…')
        : etat.phase === 'partage' ? ((etat.lus || {})[p] ? 'a partagé' : '') : ((etat.deja || {})[p] ? 'a son cadeau' : 'attend son cadeau');
      var plein = etat.phase === 'salon' ? joueurs[p].uid : etat.phase === 'ecriture' ? tour[p] : etat.phase === 'partage' ? (etat.lus || {})[p] : (etat.deja || {})[p];
      return '<li class="' + (plein ? 'plein' : '') + '"><b>' + e(nom(p)) + '</b><span>' + s + '</span></li>';
    }).join('') + '</ul>';
  }
  /* Une ampoule par personne : elle s'allume quand son cadeau est ouvert. */
  function guirlande() {
    var l = ids(), pas = 1000 / Math.max(l.length, 1), c = ['#ffd166', '#ff6b5e', '#8fd3ff', '#ffb3c7'], d = 'M0 14', b = '';
    l.forEach(function (p, i) {
      var x = i * pas, m = x + pas / 2, on = (etat.deja || {})[p] && !(roulette && p === etat.elu);
      d += ' Q' + m + ' 66 ' + (x + pas) + ' 14';
      if (on) b += '<circle cx="' + m + '" cy="60" r="26" fill="' + c[i % 4] + '" opacity=".22"/>';
      b += '<rect x="' + (m - 5) + '" y="36" width="10" height="10" fill="#4d8a74"/><path d="M' + m + ' 80c-16-10-14-34 0-35 14 1 16 25 0 35z" fill="' + (on ? c[i % 4] : '#2c6350') + '"/>';
    });
    var s = $('guirlande'); s.setAttribute('viewBox', '0 0 1000 90'); zone('guirlande', '<path d="' + d + '" fill="none" stroke="#4d8a74" stroke-width="4"/>' + b);
  }

  function regie() {
    if (!hote()) { zone('regie', ''); return; }
    var r = restants().length, h = '', manque = ids().filter(function (p) { return !(faits['t' + etat.tour] || {})[p]; }).length;
    var suivant = '<button class="fort" data-a="tirer"' + (etat.phase === 'ecriture' && manque ? ' data-sur="Il manque ' + manque + ' mot' + (manque > 1 ? 's' : '') + '. Tirer quand même ?"' : '') + '>Tirer le prochain cadeau</button>';
    var partager = '<button class="fort" data-a="partager" data-sur="' + (retards() ? retards() + ' mot(s) manquent. ' : '') + 'Ouvrir le courrier ?">Révéler les vœux et souvenirs</button>';
    if (roulette) h = '<button class="fort" disabled>Tirage en cours…</button>';
    else if (enJeu()) h = regieJeu();
    else if (etat.phase === 'salon') { var pas = libres().length; h = '<button class="fort" data-a="tirer"' + (pas ? ' data-sur="' + pas + ' pas encore là. Commencer ?"' : '') + '>Tirer le premier cadeau</button>'; }
    else if (etat.phase === 'cadeau') h = r || etat.tour < ids().length ? '<button class="fort" data-a="ecrire">Cadeau ouvert, on écrit</button>' + (r ? '<button data-a="autre">Tirer quelqu’un d’autre</button>' : '') : partager;
    else if (etat.phase === 'ecriture') h = r ? suivant : partager;
    else if (etat.fini) h = '<button data-a="effacer" data-sur="Effacer pour tout le monde ?">Effacer la soirée</button>';
    else h = '<button class="fort" data-a="lecteur">' + (Object.keys(etat.lus || {}).length ? (Object.keys(etat.lus).length >= ids().length ? 'Terminer la soirée' : 'Tirer la personne suivante') : 'Tirer qui lit en premier') + '</button>' + (etat.lecteur ? '' : '<button data-a="revenir">Revenir à l’écriture</button>');
    if (!roulette && !enJeu()) h += boutonJeu();
    var detail = $('reglages'), ouvert = detail && detail.open;
    h = '<div class="boutons">' + h + '</div><details id="reglages"><summary>Régler la soirée</summary><p><a href="' + e(lien()) + '&amp;ecran=1" target="_blank" rel="noopener">Ouvrir le grand écran</a> pour une télé ou un ordinateur.</p>' +
      '<p class="petit">« Libérer » permet à quelqu’un de reprendre sa place depuis un autre téléphone.</p><ul>' + ids().map(function (p) {
        return '<li><b>' + e(nom(p)) + '</b>' + (joueurs[p].uid ? '<button data-a="liberer" data-p="' + p + '" data-sur="Libérer ?">Libérer</button>' + (joueurs[p].uid !== uid ? '<button data-a="confier" data-p="' + p + '" data-sur="Lui confier ?">Confier l’animation</button>' : '') : '') + '<button data-a="retirer" data-p="' + p + '" data-sur="Retirer ?">Retirer</button></li>';
      }).join('') + '</ul></details>';
    if (zone('regie', h) && ouvert) $('reglages').open = true;
  }
  function retards() {
    var total = 0;
    Object.keys(faits).filter(function (t) { return /^t\d+$/.test(t); }).forEach(function (t) { total += Object.keys(faits[t]).filter(function (p) { return joueurs[p]; }).length; });
    return Math.max(0, (etat.nbEcritures || 0) * ids().length - total);
  }

  /* ---------- Actions ---------- */
  var actions = {
    tirer: function () {
      var r = restants(); if (!r.length) return;
      var p = hasard(r), v = { 'etat/phase': 'cadeau', 'etat/tour': etat.tour + 1, 'etat/elu': p }; v['etat/deja/' + p] = etat.tour + 1;
      return maj(v);
    },
    autre: function () {
      var r = restants(); if (!r.length) return;
      var p = hasard(r), v = { 'etat/elu': p }; v['etat/deja/' + etat.elu] = null; v['etat/deja/' + p] = etat.tour;
      return maj(v);
    },
    ecrire: function () {
      return F.get(ref('affectations')).then(function (s) {
        var tout = s.val() || {}, deja = {}, l = ids();
        Object.keys(tout).forEach(function (a) { deja[a] = {}; Object.keys(tout[a]).forEach(function (t) { deja[a][tout[a][t]] = true; }); });
        var paires = T.attribuer(l, deja).paires, v = { 'etat/phase': 'ecriture', 'etat/nbEcritures': (etat.nbEcritures || 0) + 1 };
        Object.keys(paires).forEach(function (a) { v['affectations/' + a + '/t' + etat.tour] = paires[a]; });
        return maj(v);
      });
    },
    partager: function () { return maj({ 'etat/phase': 'partage', 'etat/lecteur': null, 'etat/lus': null, 'etat/fini': null }); },
    revenir: function () { return maj({ 'etat/phase': 'ecriture' }); },
    lecteur: function () {
      var r = ids().filter(function (p) { return !(etat.lus || {})[p]; });
      if (!r.length) return maj({ 'etat/fini': true });
      var p = hasard(r), v = { 'etat/lecteur': p }; v['etat/lus/' + p] = true; return maj(v);
    },
    jouer: function () {
      var j = etat.jeu;
      if (!j) return maj({ 'etat/jeu': { ouvert: true, q: 0, montre: false } });
      /* Une question dont le classement a déjà été vu est finie : on reprend à la suivante. */
      var suite = j.montre && j.q < window.QUESTIONS.length - 1;
      return maj({ 'etat/jeu/ouvert': true, 'etat/jeu/q': j.q + (suite ? 1 : 0), 'etat/jeu/montre': suite ? false : j.montre });
    },
    montrer: function () { return maj({ 'etat/jeu/montre': true }); },
    suivante: function () {
      var v = { 'etat/jeu/q': etat.jeu.q + 1, 'etat/jeu/montre': false };
      if (!etat.jeu.montre) v['etat/jeu/passees/q' + etat.jeu.q] = true;
      return maj(v);
    },
    pause: function () { return maj({ 'etat/jeu/ouvert': false }); },
    finirJeu: function () { return maj({ 'etat/jeu/ouvert': false, 'etat/jeu/termine': true }); },
    choisir: function (b) {
      var d = b.dataset, k = etat.jeu.q + '-' + d.p, c = choix[k] = choix[k] || {}, autre = d.sens === 'plus' ? 'moins' : 'plus';
      c[d.sens] = d.x; if (c[autre] === d.x) delete c[autre];
      rendre();
      var ici = document.querySelector('#votes [data-p="' + d.p + '"][data-sens="' + d.sens + '"][data-x="' + d.x + '"]'); if (ici) ici.focus({ preventScroll: true });
    },
    revoter: function (b) {
      var p = b.dataset.p, k = etat.jeu.q + '-' + p;
      choix[k] = { plus: voteDe(p, 'plus'), moins: voteDe(p, 'moins') }; revote[k] = true; rendre();
    },
    voter: function (b) {
      var p = b.dataset.p, k = etat.jeu.q + '-' + p, c = choix[k], v = {};
      ['plus', 'moins'].forEach(function (s) {
        ids().forEach(function (x) { if ((faits[cleVote(s, x)] || {})[p]) v['faits/' + cleVote(s, x) + '/' + p] = null; });
        v['faits/' + cleVote(s, c[s]) + '/' + p] = true;
      });
      delete revote[k];
      return maj(v).catch(function (x) { revote[k] = true; rendre(); throw x; });
    },
    effacer: function () { return F.set(ref(''), null).catch(echec); },
    ajout: function () { ajout = !ajout; rendre(); if (ajout) $('ecrire').scrollIntoView({ block: 'center' }); },
    prendre: function (b) { ajout = false; var v = {}; v['joueurs/' + b.dataset.p + '/uid'] = uid; return maj(v); },
    liberer: function (b) { var v = {}; v['joueurs/' + b.dataset.p + '/uid'] = null; return maj(v); },
    retirer: function (b) { var v = {}; v['joueurs/' + b.dataset.p] = null; v['etat/deja/' + b.dataset.p] = null; return maj(v); },
    confier: function (b) { return maj({ 'etat/hote': joueurs[b.dataset.p].uid }); },
    modifier: function (b) { modifie[b.closest('[data-k]').dataset.k] = true; rendre(); },
    copier: function (b) {
      var c = (garde('lettres-' + code) || {})[b.dataset.p] || { nom: nom(b.dataset.p), mots: mots(b.dataset.p) };
      var t = 'Les mots pour ' + c.nom + ', Noël 2026\n\n' + c.mots.map(function (m) { return 'De ' + m.de + '\nVœu : ' + m.voeu + '\nSouvenir : ' + m.souvenir; }).join('\n\n');
      return navigator.clipboard.writeText(t).then(function () { b.textContent = 'Copié, colle-les dans tes notes'; }, function () { montrerErreur('La copie n’a pas marché. Fais plutôt une capture d’écran.'); });
    }
  };
  function occuper(b, promesse) {
    if (!promesse || !promesse.then) return;
    b.disabled = true;
    promesse.then(function () { b.disabled = false; montrerErreur(''); }, function () { b.disabled = false; });
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
    if (b.dataset.sur && !b.classList.contains('sur')) {
      var avant = b.textContent; b.classList.add('sur'); b.textContent = b.dataset.sur;
      setTimeout(function () { if (b.isConnected && !b.disabled) { b.classList.remove('sur'); b.textContent = avant; } }, 5000);
      return;
    }
    /* Un double appui ne doit pas sauter un classement : le bouton suivant apparaît au même endroit. */
    if (/^(jouer|montrer|suivante|pause|finirJeu)$/.test(b.dataset.a)) { if (Date.now() - dernierJeu < 700) return; dernierJeu = Date.now(); }
    occuper(b, actions[b.dataset.a](b));
  });
  document.addEventListener('input', function (ev) {
    var f = ev.target.closest('[data-f="ecrire"]'); if (!f) return;
    garde('brouillon-' + code + '-' + f.closest('[data-k]').dataset.k, { voeu: f.voeu.value, souvenir: f.souvenir.value });
  });
  document.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target, b = f.querySelector('button');
    if (f.dataset.f === 'creer') occuper(b, creer(f.querySelector('textarea').value));
    if (f.dataset.f === 'entrer') {
      var x = propres(f.querySelector('input').value)[0];
      if (!x) return;
      if (ids().some(function (p) { return nom(p).toLowerCase() === x.toLowerCase(); })) return montrerErreur('Ce prénom est déjà pris. Ajoute une initiale.');
      ajout = false; var v = {}; v['joueurs/' + nouvelId()] = { nom: x, uid: uid }; occuper(b, maj(v));
    }
    if (f.dataset.f === 'ecrire') {
      var c = f.closest('[data-k]').dataset, voeu = f.voeu.value.trim(), souvenir = f.souvenir.value.trim();
      if (!voeu || !souvenir) { montrerErreur('Il faut un vœu et un souvenir, même tout petits.'); return (voeu ? f.souvenir : f.voeu).focus(); }
      var k = c.k, w = {}; w['textes/' + c.pour + '/' + c.t] = { de: c.p, voeu: voeu, souvenir: souvenir }; w['faits/' + c.t + '/' + c.p] = true;
      occuper(b, maj(w).then(function () { delete modifie[k]; rendre(); }));
    }
  });
  demarrer();
})();
