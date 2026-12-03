const G=require('../src/engine.js');
function run(kind,seed,play=true){
const cfg=G.defaultConfig(kind);cfg.start='2025-12-01';cfg.seed=seed;
const chk=G.checkConfig(cfg);
const S=G.newGame(cfg);
for(let i=0;i<365&&!S.over;i++){
 if(play){
  for(const h of G.alive(S))h.conds.forEach((c,j)=>{if(!c.treated)G.treat(S,h.id,j)});G.careAll(S);
  for(const k of ['foin','gran','paille']){const c=S.cons[k];const avg=c.length?c.reduce((a,b)=>a+b)/c.length:50;if(avg>0&&S.stock[k].q/avg<8&&!S.orders.some(o=>o.item===k))G.order(S,k,avg*30,'std');}
  if(i%3==0)S.prospects.slice().forEach(p=>G.acceptProspect(S,p.id));
 }
 G.endDay(S);
}
const sc=G.scores(S);const cats={};for(const l of S.ledger){cats[l.cat]=(cats[l.cat]||0)+l.amt}
const conds={};for(const l of S.log){const m=l.t.match(/^[^:]+ : (.+?)( \(|\. Appelle)/);if(l.t.includes('Appelle le v')&&m)conds[m[1]]=(conds[m[1]]||0)+1};
console.log(kind,seed,play?'':'NOPLAY','money',Math.round(S.money),'rep',S.rep.toFixed(0),'W',sc.W.toFixed(0),'RS',sc.RS.toFixed(0),'horses',G.alive(S).length,'eleves',S.reprises.reduce((a,R)=>a+R.size,0),JSON.stringify(S.stats),S.over||'');
console.log('  budget R',Math.round(chk.R),'D',Math.round(chk.D),'err',chk.err.length,'warn',chk.warn.length, chk.warn.slice(0,3).join(' | '));
console.log('  conds',JSON.stringify(conds));
console.log('  parcels',S.fac.parcels.map(p=>`${p.name} g${p.grass.toFixed(0)} m${p.mud.toFixed(0)} d${p.damage.toFixed(0)}`).join(' ; '));
return S}
for(const k of ['centre','proprio','vide'])run(k,1);
run('centre',2);run('centre',3,false);
