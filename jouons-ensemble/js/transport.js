/*
 * Jouons ensemble — transport.js
 * Fait circuler les données entre l'écran du professeur et les téléphones.
 * Deux versions, avec les mêmes fonctions :
 *   JE.transportFirebase(config, role)  le vrai jeu (Firebase Realtime Database)
 *   JE.transportMemoire(base, uid)      tout dans une seule page, sans Internet (démonstration)
 */
(function (racine) {
  'use strict';
  var JE = racine.JE = racine.JE || {};
  var HEURE = { '.sv': 'timestamp' }; // remplacé par l'heure du serveur

  /** role : « prof » ou « eleve ». Chaque rôle garde sa propre connexion, même dans le même navigateur. */
  JE.transportFirebase = function (config, role) {
    var F = racine.FirebaseJE;
    var app = F.initializeApp(config, 'jouons-ensemble-' + role);
    var auth = F.getAuth(app), base = F.getDatabase(app), decalage = 0;
    F.onValue(F.ref(base, '.info/serverTimeOffset'), function (s) { decalage = s.val() || 0; });
    return {
      HEURE: HEURE,
      maintenant: function () { return Date.now() + decalage; },
      uid: function () { return auth.currentUser && auth.currentUser.uid; },
      suivreConnexion: function (cb) { return F.onAuthStateChanged(auth, cb); },
      connecterProf: function () {
        var g = new F.GoogleAuthProvider();
        g.setCustomParameters({ prompt: 'select_account' });
        return F.signInWithPopup(auth, g);
      },
      connecterEleve: function () {
        return auth.authStateReady().then(function () { return auth.currentUser || F.signInAnonymously(auth); });
      },
      deconnecter: function () { return F.signOut(auth); },
      lire: function (chemin) { return F.get(F.ref(base, chemin)).then(function (s) { return s.val(); }); },
      ecrire: function (chemin, valeur) { return F.set(F.ref(base, chemin), valeur); },
      modifier: function (chemin, valeurs) { return F.update(F.ref(base, chemin), valeurs); },
      suivre: function (chemin, cb, erreur) { return F.onValue(F.ref(base, chemin), function (s) { cb(s.val()); }, erreur); },
      suivreReseau: function (cb) { return F.onValue(F.ref(base, '.info/connected'), function (s) { cb(!!s.val()); }); }
    };
  };

  JE.baseMemoire = function () { return { arbre: {}, suivis: [] }; };
  JE.transportMemoire = function (base, uid) {
    function morceaux(c) { return c.split('/').filter(Boolean); }
    function lire(c) {
      var v = morceaux(c).reduce(function (n, k) { return n === null || n === undefined || typeof n !== 'object' ? null : n[k]; }, base.arbre);
      return v === undefined || v === null ? null : JSON.parse(JSON.stringify(v));
    }
    function dater(v) {
      if (v && typeof v === 'object') {
        if (v['.sv']) return Date.now();
        var n = Array.isArray(v) ? [] : {};
        Object.keys(v).forEach(function (k) { n[k] = dater(v[k]); });
        return n;
      }
      return v;
    }
    function poser(c, v) {
      var m = morceaux(c), fin = m.pop(), n = base.arbre;
      m.forEach(function (k) { if (!n[k] || typeof n[k] !== 'object') n[k] = {}; n = n[k]; });
      if (v === null) delete n[fin]; else n[fin] = dater(v);
    }
    function prevenir() {
      base.suivis.slice().forEach(function (s) {
        var j = JSON.stringify(lire(s.chemin));
        if (j !== s.vu) { s.vu = j; setTimeout(function () { if (base.suivis.indexOf(s) >= 0) s.cb(JSON.parse(j)); }, 0); }
      });
    }
    return {
      HEURE: HEURE,
      maintenant: function () { return Date.now(); },
      uid: function () { return uid; },
      suivreConnexion: function (cb) { setTimeout(function () { cb({ uid: uid, displayName: 'Démo' }); }, 0); return function () {}; },
      connecterProf: function () { return Promise.resolve(); },
      connecterEleve: function () { return Promise.resolve({ uid: uid }); },
      deconnecter: function () { return Promise.resolve(); },
      lire: function (c) { return Promise.resolve(lire(c)); },
      ecrire: function (c, v) { poser(c, v); prevenir(); return Promise.resolve(); },
      modifier: function (c, vs) { Object.keys(vs).forEach(function (k) { poser(c + '/' + k, vs[k]); }); prevenir(); return Promise.resolve(); },
      suivre: function (c, cb) {
        var s = { chemin: c, cb: cb, vu: null };
        base.suivis.push(s); s.vu = JSON.stringify(lire(c));
        setTimeout(function () { if (base.suivis.indexOf(s) >= 0) cb(lire(c)); }, 0);
        return function () { base.suivis = base.suivis.filter(function (x) { return x !== s; }); };
      },
      suivreReseau: function (cb) { cb(true); return function () {}; }
    };
  };
})(window);
