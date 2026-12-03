// Invariants des boxes : un box précis par cheval, jamais deux chevaux dans le même, migration v5.
const G=require('../src/engine.js');let bad=0;const ko=m=>{bad++;console.log('ÉCHEC',m)};
function check(S,tag){const seen=new Set();
 for(const h of G.alive(S)){if(h.housing==='box'){if(!h.box||!G.boxOf(S,h.box))ko(`${tag} : ${h.name} sans box`);else if(seen.has(h.box))ko(`${tag} : box ${h.box} en double`);else seen.add(h.box)}else if(h.box)ko(`${tag} : ${h.name} a un box sans y être`)}}
for(const kind of['centre','proprio']){const cfg=G.defaultConfig(kind);cfg.start='2025-12-01';cfg.seed=7;const S=G.newGame(cfg);check(S,kind+' départ');
 for(let i=0;i<365;i++){if(i%20===0)S.prospects.slice().forEach(p=>G.acceptProspect(S,p.id));if(i===100)G.invest(S,'boxes');G.endDay(S);G.assignBoxes(S);if(i%30===0)check(S,`${kind} jour ${i}`)}
 const hs=G.alive(S).filter(h=>h.housing==='box');if(hs.length>=2){G.setBox(S,hs[0].id,hs[1].box);check(S,kind+' échange')}
 console.log(kind,'boxes',S.fac.bx.length,'rivalités',S.rivals.length)}
const S=G.newGame(Object.assign(G.defaultConfig('centre'),{start:'2025-12-01',seed:3}));
const old=JSON.parse(JSON.stringify(S));old.v=5;delete old.rivals;delete old.fac.bx;old.horses.forEach(h=>delete h.box);G.migrate(old);if(old.v!==6)ko('migration v5');check(old,'migré');
console.log(bad?bad+' échec(s)':'Boxes : tout est bon.');process.exit(bad?1:0);
