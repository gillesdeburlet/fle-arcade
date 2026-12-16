/* Vérifie les données du Superqualificatif : node outils/test-superqualificatif.js
   - chaque forme d'adjectif n'appartient qu'à un seul adjectif ;
   - le niveau 1 contient bien les 60 cartes de la fiche ;
   - chaque carte-nom a au moins 3 cartes-adjectifs qui s'accordent (personne ne reste bloqué) ;
   - quelques groupes nominaux attendus. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'jeux', 'superqualificatif', 'index.html'), 'utf8');
const src = html.match(/<script id="donnees">([\s\S]*?)<\/script>/)[1];
const ctx = { module:{} }; vm.runInNewContext(src, ctx);
const SQ = ctx.module.exports;
let fails = 0;
const check = (cond, msg) => { if (!cond) { fails++; console.log('✘ ' + msg); } };

const owner = {};
for (const l in SQ.ADJ) SQ.ADJ[l].formes.forEach(f => { check(!owner[f] || owner[f] === l, `« ${f} » appartient à ${owner[f]} et ${l}`); owner[f] = l; });
check(SQ.NIVEAUX.n1.cartes.length === 60, 'niveau 1 : ' + SQ.NIVEAUX.n1.cartes.length + ' cartes au lieu de 60');

for (const id in SQ.NIVEAUX) {
  const lv = SQ.NIVEAUX[id];
  let min = 99;
  lv.noms.forEach(n => {
    const k = lv.cartes.filter(c => SQ.accorde(c, n)).length;
    min = Math.min(min, k);
    check(k >= 3, `${id} : « ${n.mot} » n'a que ${k} adjectif(s) possible(s)`);
  });
  console.log(`${id} : ${lv.cartes.length} cartes-adjectifs, ${lv.noms.length} cartes-noms, au moins ${min} adjectifs possibles par nom`);
}
const N = m => SQ.NIVEAUX.n2.noms.find(x => x.mot === m);
const C = f => SQ.NIVEAUX.n2.cartes.find(c => c.forme === f) || SQ.NIVEAUX.n1.cartes.find(c => c.forme === f);
const eq = (a, b) => check(a === b, `attendu « ${b} », obtenu « ${a} »`);
eq(SQ.groupe(N('homme'), 'vieux', true), 'un vieil homme');
eq(SQ.groupe(N('homme'), 'beau', true), 'un bel homme');
eq(SQ.groupe(N('robe'), 'belle', true), 'une belle robe');
eq(SQ.groupe(N('chaussures'), 'petites', true), 'de petites chaussures');
eq(SQ.groupe(N('voiture'), 'moderne', false), 'une voiture moderne');
eq(SQ.groupe(N('arbres'), 'grands', true), 'de grands arbres');
check(SQ.accorde(C('heureux'), N('garçons')) && SQ.accorde(C('heureux'), N('train')), 'heureux = masc. sing. et plur.');
check(!SQ.accorde(C('gentille'), N('voiture')) === false, 'gentille va avec voiture (pas de critère de sens)');
check(!SQ.accorde(C('gentille'), N('train')), 'gentille ne va pas avec train');
check(SQ.accorde(C('magnifiques'), N('touristes')) && SQ.accorde(C('étrangères'), N('touristes')) && SQ.accorde(C('étrangers'), N('touristes')), 'touristes : masc. ou fém.');
eq(SQ.bonneForme(C('gentille'), N('train')), 'gentil');
eq(SQ.bonneForme(C('beaux'), N('montagnes')), 'belles');
eq(SQ.carteGN(C('heureux')), 'masculin, singulier ou pluriel');
eq(SQ.carteGN(C('calme')), 'masculin ou féminin singulier');
console.log(fails ? fails + ' erreur(s)' : '✔ Tout est bon');
process.exit(fails ? 1 : 0);
