// Vérifications automatiques : chaque modèle d'écurie tourne un an sans erreur,
// la trésorerie reste un nombre, et un joueur attentif ne fait pas faillite.
const G=require('../src/engine.js');let ok=true;
const fail=m=>{ok=false;console.log('ÉCHEC :',m)};
for(const kind of['centre','proprio','vide'])for(const seed of[1,2,3]){
 const cfg=G.defaultConfig(kind);cfg.start='2025-12-01';cfg.seed=seed;
 const chk=G.checkConfig(cfg);if(chk.err.length)fail(`${kind} : la configuration par défaut a des erreurs : ${chk.err.join(' / ')}`);
 const S=G.newGame(cfg);
 try{for(let i=0;i<365&&!S.over;i++){
  for(const h of G.alive(S))h.conds.forEach((c,j)=>{if(!c.treated)G.treat(S,h.id,j)});G.careAll(S);
  for(const k of['foin','gran','paille']){const c=S.cons[k],avg=c.length?c.reduce((a,b)=>a+b)/c.length:50;if(avg>0&&S.stock[k].q/avg<8&&!S.orders.some(o=>o.item===k))G.order(S,k,avg*30,'std')}
  G.endDay(S);G.alerts(S);G.workForecast(S,7)}}catch(e){fail(`${kind}/${seed} : exception ${e.stack}`);continue}
 if(!Number.isFinite(S.money))fail(`${kind}/${seed} : trésorerie invalide`);
 if(S.over)fail(`${kind}/${seed} : faillite avec un joueur attentif`);
 console.log(`${kind.padEnd(8)} graine ${seed} : ${Math.round(S.money).toLocaleString('fr-FR').padStart(9)} €, réputation ${S.rep.toFixed(0)}, ${G.alive(S).length} chevaux, ${S.stats.deaths} mort(s)`)}
console.log(ok?'\nTout est bon.':'\nDes vérifications ont échoué.');process.exit(ok?0:1);
