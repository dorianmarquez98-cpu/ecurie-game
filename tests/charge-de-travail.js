const G=require('../src/engine.js');
for(const kind of ['centre','proprio','vide']){
const cfg=G.defaultConfig(kind);cfg.start='2025-12-01';cfg.seed=3;
const chk=G.checkConfig(cfg);console.log(kind,'work',JSON.stringify(cfg._work),'err',chk.err,'warn',chk.warn.filter(w=>/heures|h de travail/.test(w)));
const S=G.newGame(cfg);
const wf=G.workForecast(S,7);console.log(' forecast',wf.map(x=>`${G.DOW[G.dow(x.d)].slice(0,3)} need ${(x.T.care+x.T.teach+x.T.train+x.T.other).toFixed(1)} left ${(x.left.care+x.left.teach+x.left.train+x.left.other).toFixed(1)} me ${x.H.me.toFixed(1)}`).join(' | '));
for(let i=0;i<365&&!S.over;i++){
 for(const h of G.alive(S))h.conds.forEach((c,j)=>{if(!c.treated)G.treat(S,h.id,j)});G.careAll(S);
 for(const k of ['foin','gran','paille']){const c=S.cons[k];const avg=c.length?c.reduce((a,b)=>a+b)/c.length:50;if(avg>0&&S.stock[k].q/avg<8&&!S.orders.some(o=>o.item===k))G.order(S,k,avg*30,'std');}
 G.endDay(S);
}
const cats={};for(const l of S.ledger){cats[l.cat]=(cats[l.cat]||0)+l.amt}
const sc=G.scores(S);const meH=S.hist.slice(-365).reduce((a,h)=>a+h.me,0)/52;
console.log(' money',S.money,'rep',S.rep.toFixed(0),'W',sc.W.toFixed(0),'RS',sc.RS.toFixed(0),'me h/sem',meH.toFixed(0),'fat',S.me.fat.toFixed(0),'staff',S.staff.map(s=>s.name+':'+Math.round(s.fat)).join(','),JSON.stringify(S.stats),'sal',cats.Salaires);
console.log(' ',S.log.filter(l=>/Épuisement|arrêt|démission|Il manque|aucun moniteur disponible|séances sautées|erreur/.test(l.t)).length,'work events;',S.log.filter(l=>/Épuisement|démission|arrêt maladie/.test(l.t)).slice(0,4).map(l=>l.d+' '+l.t).join(' / '));
}
{const cfg=G.defaultConfig('centre');cfg.start='2025-12-01';cfg.seed=3;const S=G.newGame(cfg);
for(let i=0;i<365;i++){for(const h of G.alive(S))h.conds.forEach((c,j)=>{if(!c.treated)G.treat(S,h.id,j)});G.careAll(S);
 for(const k of ['foin','gran','paille']){const c=S.cons[k];const avg=c.length?c.reduce((a,b)=>a+b)/c.length:50;if(avg>0&&S.stock[k].q/avg<8&&!S.orders.some(o=>o.item===k))G.order(S,k,avg*30,'std');}G.endDay(S)}
const r={};for(const l of S.log){const m=l.t.match(/annulée : ([^.(]+)/);if(m)r[m[1].slice(0,40)]=(r[m[1].slice(0,40)]||0)+1;if(/Il manque/.test(l.t))r['manque '+G.DOW[G.dow(l.d)]]=(r['manque '+G.DOW[G.dow(l.d)]]||0)+1}console.log(r)}
