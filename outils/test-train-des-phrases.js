/* Vérifie les phrases du Train des phrases : node outils/test-train-des-phrases.js
   - chaque phrase a un sujet (ou un mot de question qui sert de sujet) et un verbe indispensables ;
   - les wagons mobiles (*) sont à la fin de la phrase écrite et sont optionnels ;
   - un adjectif suit toujours un wagon non mobile ;
   - pas de wagon mobile dans les questions ;
   - la vérification accepte l'ordre normal et refuse l'ordre inversé ;
   - affiche chaque phrase (version longue) pour relecture : node outils/test-train-des-phrases.js --liste */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'jeux', 'train-des-phrases', 'index.html'), 'utf8');
const src = html.match(/<script id="donnees">([\s\S]*?)<\/script>/)[1];
const ctx = { module:{} }; vm.runInNewContext(src, ctx);
const T = ctx.module.exports;
let fails = 0;
const check = (cond, msg) => { if (!cond) { fails++; console.log('✘ ' + msg); } };
const liste = process.argv.includes('--liste');

const parType = {};
T.PHRASES.forEach(ph => {
  parType[ph.type] = (parType[ph.type] || 0) + 1;
  const w = ph.wagons, nom = w.map(x => x.txt).join(' ');
  check(w.some(x => x.f === 'V' && !x.opt), nom + ' : pas de verbe indispensable');
  check(w.some(x => (x.f === 'S' || x.f === 'Q') && !x.opt), nom + ' : pas de sujet');
  check(w.filter(x => !x.opt).length >= 3, nom + ' : moins de 3 wagons indispensables');
  let vuMobile = false;
  w.forEach((x, k) => {
    if (x.mob) { vuMobile = true; check(x.opt, nom + ' : « ' + x.txt + ' » mobile mais indispensable'); }
    else check(!vuMobile, nom + ' : « ' + x.txt + ' » non mobile après un wagon mobile');
    if (x.f === 'A') check(k > 0 && !w[k - 1].mob, nom + ' : adjectif après un wagon mobile');
  });
  if (ph.type === 'question') check(!w.some(x => x.mob), nom + ' : wagon mobile dans une question');
  if (ph.type === 'negation') check(w.filter(x => x.f === 'N').length === 2, nom + ' : la négation doit avoir 2 wagons');
  if (ph.type === 'pronoms') { check(!!ph.ctx, nom + ' : contexte manquant'); check(w.some(x => x.f === 'P'), nom + ' : pas de pronom'); }
  // l'ordre normal est accepté, avec tous les wagons et sans les optionnels
  check(T.verifier(w, w.slice()).ok, nom + ' : ordre normal refusé');
  const core = w.filter(x => !x.opt);
  check(T.verifier(w, core).ok, nom + ' : phrase sans les optionnels refusée');
  check(!T.verifier(w, w.slice().reverse()).ok, nom + ' : ordre inversé accepté');
  // un wagon mobile au début est accepté
  const mob = w.find(x => x.mob);
  if (mob) check(T.verifier(w, [mob].concat(w.filter(x => x !== mob))).ok, nom + ' : « ' + mob.txt + ' » au début refusé');
  // niveaux
  check(T.tirer(ph, 'n1').filter(x => x.opt).length <= 1, nom + ' : trop d’optionnels au niveau 1');
  if (liste) {
    const o = T.ordres(w);
    console.log('[' + ph.type + '] ' + (ph.ctx ? ph.ctx + ' ' : '') + T.ecrire(w, 0, ph.fin).texte + (mob ? '   |   ' + T.ecrire(o.find(x => x.debut > 0).seq, o.find(x => x.debut > 0).debut, ph.fin).texte : '') + '   |   ' + T.ecrire(core, 0, ph.fin).texte);
  }
});
// Quelques phrases écrites attendues
const P = (type, debut) => T.PHRASES.find(p => p.type === type && p.wagons.map(x => x.txt).join(' ').startsWith(debut));
const e = (ph, seq, d) => T.ecrire(seq || ph.wagons, d || 0, ph.fin).texte;
check(e(P('pronoms', "j' en")) === "J'en achète le matin.", 'élision j’en : ' + e(P('pronoms', "j' en")));
check(e(P('question', 'où est-ce que tu')) === 'Où est-ce que tu habites ?', 'question : ' + e(P('question', 'où est-ce que tu')));
check(e(P('negation', "nous n'")) === "Nous n'avons pas de voiture.", 'négation : ' + e(P('negation', "nous n'")));
const ph = P('simple', 'Ahmed'), w = ph.wagons;
const r = T.verifier(w, [w[4], w[0], w[1], w[2], w[3]]);
check(r.ok && e(ph, [w[4], w[0], w[1], w[2], w[3]], r.debut) === 'Le matin, Ahmed achète du pain à la boulangerie.', 'virgule après le temps au début');
check(T.verifier(w, [w[0], w[1], w[2], w[4], w[3]]).ok, 'deux wagons mobiles à la fin dans l’autre ordre');
const chat = P('simple', 'le chat').wagons, r2 = T.verifier(chat, [chat[2], chat[1], chat[0]]);
check(!r2.ok && r2.faux === 0 && r2.attendu.f === 'S', 'la souris mange le chat : refusé, le sujet est attendu en premier');
const r3 = T.verifier(chat, [chat[0], chat[2]]);
check(!r3.ok && r3.manque && r3.manque[0].f === 'V', 'verbe manquant signalé');

console.log(Object.entries(parType).map(([k, v]) => k + ' : ' + v + ' phrases').join(' · '));
console.log(fails ? '\n' + fails + ' problème(s)' : 'Tout est bon ✔');
process.exit(fails ? 1 : 0);
