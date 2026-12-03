const G=require('../src/engine.js');
for(const variant of ['salarie','freelance','apprenti+self']){
const cfg=G.defaultConfig('centre');cfg.start='2026-03-01';cfg.seed=7;cfg.vacances='suspendre';
if(variant==='freelance')cfg.staff[1]={role:'moniteur',contract:'freelance',name:'Léo',salary:0,rate:40};
if(variant==='apprenti+self'){cfg.staff[1]={role:'moniteur',contract:'apprenti',name:'Zoé',salary:1100};cfg.teach=true;}
const chk=G.checkConfig(cfg);
const S=G.newGame(cfg);
for(let i=0;i<200;i++){
 for(const h of G.alive(S))h.conds.forEach((c,j)=>{if(!c.treated)G.treat(S,h.id,j)});G.careAll(S);
 for(const k of ['foin','gran','paille']){const c=S.cons[k];const avg=c.length?c.reduce((a,b)=>a+b)/c.length:50;if(avg>0&&S.stock[k].q/avg<8&&!S.orders.some(o=>o.item===k))G.order(S,k,avg*30,'std');}
 const d=G.addDays(S.date,10);if(G.holiday(d)&&G.dow(d)===1&&!S.stages.some(x=>x.start===d)){const type=['poney','galop','cso','rando'][S.stages.length%4];const E=G.stageEstimate(S,type,d,5,10,G.STYPES[type].ref);const r=G.planStage(S,type,d,5,10,G.STYPES[type].ref);console.log(variant,S.date,'plan',type,d,r||'ok','est',E.n,'/',E.demand,'rev',E.rev,'tc',E.teacherCost)}
 G.endDay(S);
}
const cats={};for(const l of S.ledger){cats[l.cat]=(cats[l.cat]||0)+l.amt}
console.log(variant,'money',S.money,'rep',S.rep.toFixed(0),'eleves',S.reprises.reduce((a,R)=>a+R.size,0),'cancel',S.stats.cancel,JSON.stringify({Stages:cats.Stages,Salaires:cats.Salaires,FL:cats['Moniteurs freelance']}),'warn',chk.warn.length);
console.log(S.log.filter(l=>/Stage|stage|Galop|freelance|disponible/.test(l.t)).slice(0,6).map(l=>'   '+l.d+' '+l.t).join('\n'));
}
