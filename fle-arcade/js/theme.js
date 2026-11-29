/*
 * FLE ARCADE — theme.js
 * Thème clair / foncé.
 * - Chargé dans le <head> pour appliquer le thème AVANT l'affichage (pas de clignotement).
 * - Le choix de l'élève (bouton « Clair / Foncé ») est mémorisé sur cet appareil
 *   (localStorage, clé « fle-arcade-theme »). C'est la SEULE information mémorisée :
 *   le mot « clair » ou « fonce », rien de personnel, rien n'est envoyé.
 * - Sans choix de l'élève, le thème par défaut vient de configuration.json (« theme » : fonce, clair ou auto).
 */
(function (racine) {
  'use strict';

  var FLE = racine.FLE = racine.FLE || {};
  var CLE = 'fle-arcade-theme';
  var COULEURS_BARRE = { fonce: '#16122e', clair: '#f3f0ff' };
  var doc = document.documentElement;
  var preferenceParDefaut = 'fonce';
  var requeteSysteme = racine.matchMedia ? racine.matchMedia('(prefers-color-scheme: light)') : null;

  function lireChoix() {
    try { var v = racine.localStorage.getItem(CLE); return v === 'clair' || v === 'fonce' ? v : null; }
    catch (e) { return null; } // stockage bloqué : on garde simplement le thème par défaut
  }
  function enregistrerChoix(v) {
    try { racine.localStorage.setItem(CLE, v); } catch (e) { /* rien */ }
  }

  /** « auto » suit le réglage clair/foncé de l'ordinateur. */
  function resoudre(preference) {
    if (preference === 'auto') return requeteSysteme && requeteSysteme.matches ? 'clair' : 'fonce';
    return preference === 'clair' ? 'clair' : 'fonce';
  }

  function actuel() { return doc.getAttribute('data-theme') === 'clair' ? 'clair' : 'fonce'; }

  function majBoutons() {
    var t = actuel();
    var cible = t === 'clair' ? 'fonce' : 'clair';
    document.querySelectorAll('[data-bouton-theme]').forEach(function (b) {
      b.innerHTML = (FLE.icone ? FLE.icone(cible === 'clair' ? 'soleil' : 'lune') : '') +
        '<span class="texte-theme">' + (cible === 'clair' ? 'Clair' : 'Foncé') + '</span>';
      b.setAttribute('aria-label', cible === 'clair' ? 'Passer au thème clair' : 'Passer au thème foncé');
      b.title = b.getAttribute('aria-label');
    });
  }

  function appliquer(theme) {
    doc.setAttribute('data-theme', theme === 'clair' ? 'clair' : 'fonce');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', COULEURS_BARRE[actuel()]);
    if (document.readyState !== 'loading') majBoutons();
  }

  /** Appelé quand configuration.json est chargé. */
  function definirDefaut(preference) {
    preferenceParDefaut = preference === 'clair' || preference === 'auto' ? preference : 'fonce';
    if (!lireChoix()) appliquer(resoudre(preferenceParDefaut));
  }

  function basculer() {
    var nouveau = actuel() === 'clair' ? 'fonce' : 'clair';
    enregistrerChoix(nouveau);
    appliquer(nouveau);
  }

  // Thème appliqué tout de suite (avant l'affichage de la page).
  appliquer(lireChoix() || 'fonce');

  if (requeteSysteme && requeteSysteme.addEventListener) {
    requeteSysteme.addEventListener('change', function () {
      if (!lireChoix() && preferenceParDefaut === 'auto') appliquer(resoudre('auto'));
    });
  }

  document.addEventListener('DOMContentLoaded', majBoutons);
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-bouton-theme]');
    if (b) basculer();
  });

  FLE.theme = { actuel: actuel, appliquer: appliquer, basculer: basculer, definirDefaut: definirDefaut, CLE: CLE };
})(typeof globalThis !== 'undefined' ? globalThis : window);
