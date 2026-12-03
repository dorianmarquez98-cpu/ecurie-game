const G=require('../src/engine.js');
const cfg=G.defaultConfig('centre');cfg.start='2026-03-02';cfg.seed=4;
cfg.fac.arenas.push({id:'a2',name:'Grande carrière',size:'40x60',surf:'fibre',drain:2});cfg.fac.parking=30;
console.log('caps',JSON.stringify(G.hostCaps(cfg.fac),(k,v)=>k==='piste'||k==='det'?(v&&v.name+' '+v.size):v));
const chk=G.checkConfig(cfg);console.log('warn',chk.warn);
const S=G.newGame(cfg);
for(let i=0;i<120;i++){
 const free=Object.keys(S.events).filter(d=>G.daysBetween(S.date,d)>=14&&G.daysBetween(S.date,d)<=20&&G.dow(d)===0&&!S.hosted.some(h=>h.d===d));
 if(free.length&&S.hosted.filter(h=>h.status==='prévu').length<1){const disc=i%2?'cso':'dress';const B=G.hostBudget(S,disc,[1,2,3,4],free[0]);console.log(S.date,'host',free[0],disc,G.hostEvent(S,free[0],disc,1,4)||'ok','est',B.entries,'/',B.maxE,'net',Math.round(B.net))}
 for(const h of G.alive(S))h.conds.forEach((c,j)=>{if(!c.treated)G.treat(S,h.id,j)});G.careAll(S);
 for(const k of ['foin','gran','paille']){const c=S.cons[k];const avg=c.length?c.reduce((a,b)=>a+b)/c.length:50;if(avg>0&&S.stock[k].q/avg<8&&!S.orders.some(o=>o.item===k))G.order(S,k,avg*30,'std');}
 G.endDay(S);
}
console.log(S.hosted.map(h=>`${h.d} ${h.disc} ${h.status} ${h.entries??''} ${h.net??''}`).join('\n'));
console.log(S.log.filter(l=>l.t.includes('concours')||l.t.includes('Parking')).slice(0,8).map(l=>l.d+' '+l.t).join('\n'));
console.log('rep',S.rep.toFixed(1),'money',S.money);
