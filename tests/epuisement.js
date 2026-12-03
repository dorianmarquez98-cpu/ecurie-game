const G=require('../src/engine.js');
const cfg=G.defaultConfig('centre');cfg.start='2025-12-01';cfg.seed=5;cfg.staff=cfg.staff.filter(s=>s.role!=='palefrenier');
const chk=G.checkConfig(cfg);console.log('work',cfg._work,chk.err,chk.warn.filter(w=>/h de travail/.test(w)));
cfg.myHours=13;const S=G.newGame(cfg);
for(let i=0;i<240;i++){for(const h of G.alive(S))h.conds.forEach((c,j)=>{if(!c.treated)G.treat(S,h.id,j)});G.careAll(S);
 for(const k of ['foin','gran','paille']){const c=S.cons[k];const avg=c.length?c.reduce((a,b)=>a+b)/c.length:50;if(avg>0&&S.stock[k].q/avg<8&&!S.orders.some(o=>o.item===k))G.order(S,k,avg*30,'std');}
 if(i%3==0)S.prospects.slice().forEach(p=>G.acceptProspect(S,p.id));G.endDay(S);
 if(i%30==0)console.log(S.date,'horses',G.alive(S).length,'me',S.hist.at(-1).me,'fat',S.me.fat.toFixed(0),'sick',S.me.sick,'julien',S.staff.map(s=>Math.round(s.fat)).join(','))}
console.log(S.log.filter(l=>/Épuisement|démission|arrêt maladie|erreur|Il manque/.test(l.t)).slice(0,6).map(l=>l.d+' '+l.t).join('\n'));
const sc=G.scores(S);console.log('W',sc.W.toFixed(0),'rep',S.rep.toFixed(0));
