// Vérifie la banque de phrases des jeux de pronoms (identique dans les 2 jeux, élisions, pièges…).
// Usage : node outils/test-banque-pronoms.js jeux/carrefour-pronoms/index.html jeux/pluie-pronoms/index.html
const fs = require('fs');
const get = f => fs.readFileSync(f,'utf8').match(/<script id="banque">([\s\S]*?)<\/script>/)[1];
const A = get(process.argv[2]), B = get(process.argv[3]);
if (A !== B) throw new Error('Banques différentes entre les deux jeux');
const P = new Function(A + '; return PRONOMS;')();
const voy = /^[aeiouyhéèêâîôûœAEIOUYHÉ]/;
let n = 0, err = [];
for (const t of P.TYPES) {
  const seen = new Set();
  for (const raw of t.items) {
    n++;
    const [q, s, a, x] = raw.split('|');
    if (seen.has(q+s)) err.push('doublon ' + raw); seen.add(q+s);
    if (!t.pool.includes(a)) err.push('réponse hors liste ' + raw);
    if ((s.match(/___/g)||[]).length !== 1) err.push('trou ' + raw);
    if (t.id !== 'sujets' && !/\*\*.+\*\*/.test(q)) err.push('pas de groupe mis en valeur ' + raw);
    const apres = s.split('___')[1].trim();
    if (a.endsWith('’') && !voy.test(apres)) err.push('élision devant consonne ' + raw);
    if (['je','le','la'].includes(a) && voy.test(apres)) err.push('pas d’élision devant voyelle ' + raw);
    for (let k = 0; k < 50; k++) {
      const p = P.phrase(t, raw);
      if (p.opts.length !== 4 || new Set(p.opts).size !== 4) err.push('options ' + raw);
      if (p.opts.filter(o => o === a).length !== 1) err.push('bonne réponse ' + raw);
      if (x && x.slice(2).split(',').some(e => p.opts.includes(e))) err.push('piège exclu proposé ' + raw);
    }
  }
}
// tirage : bon nombre, types demandés, répartition
const d = P.tirer(['cod','yen'], 20);
if (d.length !== 20 || d.some(p => !['cod','yen'].includes(p.type.id))) err.push('tirage');
if (d.filter(p => p.type.id === 'cod').length !== 10) err.push('répartition');
const c = (s,a) => P.complete(s,a);
const ex = [[ '___ ai quinze ans.','j’','J’ai quinze ans.'],['Oui, je ___ aime.','l’','Oui, je l’aime.'],['Oui, ___ suis belge.','je','Oui, je suis belge.'],['Oui, il est pour ___.','toi','Oui, il est pour toi.']];
ex.forEach(([s,a,r]) => { if (c(s,a) !== r) err.push('complete ' + c(s,a)); });
console.log(n + ' phrases vérifiées, ' + err.length + ' erreur(s)'); err.forEach(e => console.log(' - ' + e));
process.exit(err.length ? 1 : 0);
