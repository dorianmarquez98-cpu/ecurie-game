/* ---------- Vue isométrique de la propriété ---------- */
const ISO=(()=>{
const TW=32,TH=16,ZS=3.4,CELL=5;
const ceil=Math.ceil,hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0)/4294967296};
const COAT=[['#9a5128','#6f3416'],['#4a2e1f','#160f0b'],['#8b5a2b','#1a120d'],['#d2ccc3','#8f8a84'],['#211c1a','#0d0b0a'],['#d8b26a','#f2e6c8'],['#c49a62','#2a2019'],['#a5592b','#f4efe6'],['#9c7a72','#3a2a24']];
/* éléments à placer, tirés de la configuration ou de l'état */
function items(fac){const out=[],dm=k=>{const[a,b]=String(k||'20x40').split('x').map(Number);return[a,b]};
 if(+fac.boxes>0){const row=ceil(+fac.boxes/2),len=row*3.6+4;out.push({key:'barn',kind:'barn',label:`Écurie (${fac.boxes} boxes)`,w:Math.max(3,ceil(len/CELL)),h:3,z:4.2})}
 out.push({key:'hay',kind:'hay',label:'Hangar à foin et paille',w:3,h:2,z:6});
 out.push({key:'fum',kind:'fum',label:'Fumière',w:2,h:2,z:1.2});
 for(const s of fac.stabs||[]){const side=Math.max(2,Math.round(Math.sqrt(+s.m2||60)/CELL));out.push({key:'stab:'+s.id,kind:'stab',label:s.name||'Stabulation',w:side,h:Math.max(2,ceil((+s.m2||60)/CELL/CELL/side)),z:4.5,ref:s.id})}
 for(const a of fac.arenas||[]){const[w,l]=dm(a.size);out.push({key:'arena:'+a.id,kind:'arena',label:`${a.name||'Carrière'} ${w} × ${l} m`,w:ceil(l/CELL),h:ceil(w/CELL),z:0,ref:a.id})}
 for(const m of fac.maneges||[]){const[w,l]=dm(m.size);out.push({key:'manege:'+m.id,kind:'manege',label:`${m.name||'Manège'} ${w} × ${l} m`,w:ceil((l+2)/CELL),h:ceil((w+2)/CELL),z:7,ref:m.id})}
 for(const k of fac.works||[]){const[w,l]=dm(k.size);out.push({key:'work:'+k.ready+k.size,kind:'work',label:`Chantier : ${k.kind==='arena'?'carrière':'manège'} ${w} × ${l} m`,w:ceil(l/CELL),h:ceil(w/CELL),z:0})}
 if(fac.rond)out.push({key:'rond',kind:'rond',label:'Rond de longe',w:4,h:4,z:0});
 if(+fac.parking>0){const c=Math.max(4,Math.round(+fac.parking*1.1)),w=Math.max(2,Math.round(Math.sqrt(c*1.6)));out.push({key:'park',kind:'park',label:`Parking (${fac.parking} places)`,w,h:Math.max(2,ceil(c/w)),z:0})}
 if(fac.clubhouse)out.push({key:'club',kind:'club',label:'Club-house',w:3,h:2,z:3.5});
 for(const p of fac.parcels||[]){out.push({key:'parcel:'+p.id,kind:'parcel',label:p.name||'Parcelle',area:Math.max(1,Math.round((+p.ha||.1)*10000/CELL/CELL)),w:0,h:0,z:0,ref:p.id,ptype:p.type})}
 return out}
function dimsOf(it,L){const l=L[it.key]||{};if(it.kind==='parcel'){const r=l.r||1,w=Math.max(1,Math.round(Math.sqrt(it.area*r))),h=Math.max(1,Math.round(it.area/w));return l.rot?[h,w]:[w,h]}return l.rot?[it.h,it.w]:[it.w,it.h]}
function rects(fac,L){return items(fac).filter(it=>L[it.key]).map(it=>{const[w,h]=dimsOf(it,L);return{...it,x:L[it.key].x,y:L[it.key].y,w,h}})}
const hit=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
function freeSpot(placed,w,h,maxW){for(let y=1;y<400;y++)for(let x=1;x<=Math.max(maxW,w+2);x++){const r={x,y,w:w+1,h:h+1};if(!placed.some(p=>hit(r,{x:p.x,y:p.y,w:p.w+1,h:p.h+1})))return{x,y}}return{x:1,y:1}}
function autoLayout(fac,L,force){L=force?{}:{...(L||{})};const all=items(fac);
 const valid=new Set(all.map(i=>i.key));for(const k in L)if(!valid.has(k))delete L[k];
 const order=['barn','stab','hay','fum','club','park','arena','manege','work','rond','parcel'];
 const area=all.reduce((a,it)=>a+(it.kind==='parcel'?it.area:it.w*it.h),0),maxW=Math.max(24,Math.round(Math.sqrt(area)*1.25));
 const placed=rects(fac,L);
 for(const it of all.sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind)||(b.area||0)-(a.area||0))){if(L[it.key])continue;
  if(it.kind==='parcel')L[it.key]={r:1};const[w,h]=dimsOf(it,{[it.key]:L[it.key]||{}});const p=freeSpot(placed,w,h,maxW);L[it.key]={...(L[it.key]||{}),x:p.x,y:p.y};placed.push({...it,x:p.x,y:p.y,w,h})}
 return L}
function bounds(R){let W=30,H=24;for(const r of R){W=Math.max(W,r.x+r.w+3);H=Math.max(H,r.y+r.h+3)}return{W,H}}
/* couleurs */
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),toH=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const A=hx(a),B=hx(b);t=Math.max(0,Math.min(1,t));return toH(A.map((v,i)=>v+(B[i]-v)*t))},shade=(c,f)=>toH(hx(c).map(v=>v*f));
/* le moteur de rendu */
function mount(cv,opt){const ctx=cv.getContext('2d');let z=1,ox=0,oy=0,W=30,H=24,raf=0,last=performance.now(),hour=opt.startHour??9,playing=true,edit=!!opt.edit,sel=null,drag=null,hover=null,ents=new Map(),parts=[],flash=0,dpr=1,fitted=false,curR=null,pointers=new Map(),pinch=null;
 const P=(x,y,h=0)=>[(x-y)*TW/2*z+ox,(x+y)*TH/2*z-h*ZS*z+oy];
 const unP=(sx,sy)=>{const a=(sx-ox)/(TW/2*z),b=(sy-oy)/(TH/2*z);return[(a+b)/2,(b-a)/2]};
 function poly(pts,fill,stroke,lw){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=(lw||1)*Math.max(.6,z);ctx.stroke()}}
 const quad=(x,y,w,h,zz,f,s,lw)=>poly([P(x,y,zz),P(x+w,y,zz),P(x+w,y+h,zz),P(x,y+h,zz)],f,s,lw);
 function resize(){dpr=Math.min(2,window.devicePixelRatio||1);const r=cv.getBoundingClientRect();cv.width=Math.max(1,r.width*dpr);cv.height=Math.max(1,r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);if(!fitted)fit()}
 function fit(){const r=cv.getBoundingClientRect();if(!r.width)return;
  if(opt.focus&&!edit&&!curR)return;
  if(opt.focus&&!edit&&curR){const B=curR.filter(q=>q.kind!=='parcel');if(B.length){const x0=Math.min(...B.map(q=>q.x))-2,y0=Math.min(...B.map(q=>q.y))-2,x1=Math.max(...B.map(q=>q.x+q.w))+2,y1=Math.max(...B.map(q=>q.y+q.h))+2;
   const xa=(x0-y1)*TW/2,xb=(x1-y0)*TW/2,ya=(x0+y0)*TH/2-26,yb=(x1+y1)*TH/2;
   z=Math.max(.25,Math.min(3,Math.min(r.width/(xb-xa)*(r.height>r.width?1.2:1),r.height/(yb-ya))*.95));ox=r.width/2-(xa+xb)/2*z;oy=r.height/2-(ya+yb)/2*z;fitted=true;return}}const sw=(W+H)*TW/2,sh=(W+H)*TH/2+60;z=Math.max(.25,Math.min(3,Math.min(r.width/sw,r.height/sh)*.96));ox=r.width/2-(W-H)*TW/4*z;oy=(r.height-(W+H)*TH/2*z)/2+18*z;fitted=true}
 function daylight(D,h){const m=+D.date.slice(5,7),len=12+4.2*Math.cos((m-6.5)/6*Math.PI)*-1*-1,rise=13-len/2+.6,set=13+len/2+.6;
  if(h<rise-1||h>set+1)return{n:1,dusk:0,rise,set};if(h<rise)return{n:rise-h,dusk:1-(rise-h),rise,set};if(h>set)return{n:h-set,dusk:1-(h-set),rise,set};
  return{n:0,dusk:Math.max(0,1-Math.min(h-rise,set-h)/1.2),rise,set}}
 /* scénario de l'instant */
 function scene(D){const S=D.S,h=hour,wd=S?new Date(S.date+'T12:00:00Z').getUTCDay():3,res={lessons:[],stage:null,host:false,cars:0,vans:0};if(!S)return res;
  const fc=D.today,ok=fc?fc.ok:true;res.host=S.hosted.some(x=>x.d===S.date&&x.status==='prévu');
  const st=S.stages.find(x=>(x.status==='prévu'||x.status==='en cours')&&D.G.daysBetween(x.start,S.date)>=0&&D.G.daysBetween(x.start,S.date)<x.days);
  const hol=D.G.holiday(S.date);
  if(res.host&&h>=8&&h<18){res.vans=Math.round(+S.fac.parking*.9);res.cars=0}
  else{if(st&&ok&&((h>=9&&h<12)||(h>=14&&h<17)))res.stage={n:Math.max(3,st.n||st.places),type:st.type};
   if(ok&&!res.host&&!(hol&&S.policy.vacances==='suspendre'))for(const R of S.reprises.filter(R=>R.day===wd&&R.size>0)){const m=String(R.hour).match(/(\d+)\s*h\s*(\d+)?/);const t=m?+m[1]+(+m[2]||0)/60:14;if(h>=t&&h<t+1)res.lessons.push(R)}
   const owners=S.riders.filter(r=>r.kind==='proprio').length;res.cars=Math.round((res.lessons.reduce((a,R)=>a+R.size,0)*.7)+(res.stage?res.stage.n*.3:0)+(h>=17&&h<20?owners*.35:h>=9&&h<17?owners*.15:0)+(h>=7&&h<19?2:1))}
  return res}
 /* chevaux et personnages */
 function zoneOf(D,hh,R,sc){const S=D.S,G=D.G,day=hour>=7.5&&hour<18.5;
  if(hh.competing||!hh.alive)return null;
  const itm=k=>R.find(r=>r.key===k);
  const home=hh.housing==='stab'?itm('stab:'+hh.stab):hh.housing==='pre'?itm('parcel:'+(G.horseParcel(S,hh)?.id)):itm('barn');
  if(sc.lessonHorses&&sc.lessonHorses.has(hh.id))return{kind:'ride',r:sc.ride};
  if(hh.housing==='box')return hh.out&&day&&hh.pid?{kind:'graze',r:itm('parcel:'+hh.pid)}:{kind:'box',r:home};
  if(hh.housing==='stab')return hh.out&&hh.pid&&day?{kind:'graze',r:itm('parcel:'+hh.pid)}:{kind:'graze',r:home};
  return{kind:hour<6||hour>22?'rest':'graze',r:home}}
 function updateEnts(D,R,sc,dt){const S=D.S;if(!S)return;const A=S.horses.filter(x=>x.alive),seen=new Set();
  const ride=sc.lessons.length?R.find(r=>r.kind==='arena'&&D.today&&D.today.g.ar.find(a=>'arena:'+a.id===r.key&&a.out))||R.find(r=>r.kind==='manege'):null;
  const riders=sc.lessons.reduce((a,L)=>a+L.size,0)+(sc.stage?sc.stage.n:0);
  const club=A.filter(x=>!x.owner&&!x.conds.some(c=>D.G.COND[c.t].noWork)).sort((a,b)=>a.fatigue-b.fatigue).slice(0,Math.min(riders,ride?ride.w*2:0));
  sc.lessonHorses=new Set(club.map(x=>x.id));sc.ride=ride;
  for(const hh of A){seen.add(hh.id);let e=ents.get(hh.id);const zn=zoneOf(D,hh,R,sc);
   if(!e){e={id:hh.id,x:0,y:0,tx:0,ty:0,st:'graze',t:Math.random()*5,dir:1,ph:Math.random()*6,zk:null,i:0};ents.set(hh.id,e)}
   e.zone=zn;const zr=zn&&zn.r;e.coat=hh.coat;e.marks=hh.marks;e.name=hh.name;e.sick=hh.conds.length>0;
   if(!zr){e.hidden=true;continue}e.hidden=zn.kind==='box';
   const key=zn.kind+zr.key;if(e.zk!==key){e.zk=key;const m=zn.kind==='ride'?.7:.5;e.x=zr.x+m+Math.random()*(zr.w-2*m);e.y=zr.y+m+Math.random()*(zr.h-2*m);e.tx=e.x;e.ty=e.y;e.st='graze';e.t=Math.random()*4}
   if(zn.kind==='ride'){const i=[...sc.lessonHorses].indexOf(hh.id),n=sc.lessonHorses.size,per=2*(zr.w+zr.h-2.4),pos=((performance.now()/1000*.55+i*per/n)%per+per)%per,ins=.6;
    let px,py;const a=zr.w-2*ins,b=zr.h-2*ins;if(pos<a){px=zr.x+ins+pos;py=zr.y+ins}else if(pos<a+b){px=zr.x+zr.w-ins;py=zr.y+ins+pos-a}else if(pos<2*a+b){px=zr.x+zr.w-ins-(pos-a-b);py=zr.y+zr.h-ins}else{px=zr.x+ins;py=zr.y+zr.h-ins-(pos-2*a-b)}
    const dx=px-e.x,dy=py-e.y;if(Math.abs(dx-dy)>.001)e.dir=(dx-dy)>0?1:-1;e.x=px;e.y=py;e.st='walk';e.rider=true;e.ph+=dt*9;continue}
   e.rider=false;
   if(zn.kind==='rest'){e.st='rest';continue}
   e.t-=dt;if(e.st==='walk'){const dx=e.tx-e.x,dy=e.ty-e.y,d=Math.hypot(dx,dy),sp=.28*dt;if(d<sp){e.x=e.tx;e.y=e.ty;e.st=Math.random()<.75?'graze':'stand';e.t=4+Math.random()*9}else{e.x+=dx/d*sp;e.y+=dy/d*sp;e.ph+=dt*7}if(Math.abs(dx-dy)>.01)e.dir=(dx-dy)>0?1:-1}
   else if(e.t<=0){const m=.5;e.tx=zr.x+m+Math.random()*Math.max(.1,zr.w-2*m);e.ty=zr.y+m+Math.random()*Math.max(.1,zr.h-2*m);if(Math.hypot(e.tx-e.x,e.ty-e.y)>6){const k=6/Math.hypot(e.tx-e.x,e.ty-e.y);e.tx=e.x+(e.tx-e.x)*k;e.ty=e.y+(e.ty-e.y)*k}e.st='walk'}}
  for(const k of ents.keys())if(!seen.has(k))ents.delete(k)}
 function drawHorse(e,dk){const[sx,sy]=P(e.x,e.y,0),s=z*.95,C=COAT[e.coat%COAT.length]||COAT[0],body=mix(C[0],'#000',dk*.55),dark=mix(C[1],'#000',dk*.55);
  ctx.save();ctx.translate(sx,sy);ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(0,0,8*s,2.6*s,0,0,7);ctx.fill();ctx.scale(e.dir*s,s);
  if(e.st==='rest'){ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(0,-3.2,7.5,3.2,0,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(5,-4);ctx.lineTo(8.5,-9);ctx.lineTo(11.5,-8.4);ctx.lineTo(9,-3);ctx.closePath();ctx.fill();ctx.restore();return}
  const sw=e.st==='walk'?Math.sin(e.ph)*2.2:0,graze=e.st==='graze';
  ctx.strokeStyle=dark;ctx.lineWidth=1.7;ctx.lineCap='round';
  for(const[lx,o]of[[-5,sw],[-3.4,-sw],[4,-sw],[5.6,sw]]){ctx.beginPath();ctx.moveTo(lx,-7);ctx.lineTo(lx+o*.6,-.4);ctx.stroke()}
  ctx.fillStyle=body;ctx.beginPath();ctx.ellipse(0,-9.2,7.6,3.4,0,0,7);ctx.fill();
  ctx.beginPath();if(graze){ctx.moveTo(4.5,-11.5);ctx.lineTo(9.5,-4);ctx.lineTo(11.5,-1.2);ctx.lineTo(13,-2.6);ctx.lineTo(9.6,-8.5);ctx.lineTo(6.5,-7.8)}else{ctx.moveTo(4,-11.8);ctx.lineTo(8.4,-17.6);ctx.lineTo(12.6,-15.4);ctx.lineTo(13.2,-13.6);ctx.lineTo(9.8,-13.4);ctx.lineTo(7,-8.4)}ctx.closePath();ctx.fill();
  ctx.strokeStyle=dark;ctx.lineWidth=1.4;ctx.beginPath();if(graze){ctx.moveTo(4.8,-12.2);ctx.lineTo(9.2,-5.6)}else{ctx.moveTo(4.4,-12.4);ctx.lineTo(8.2,-18)}ctx.stroke();
  ctx.beginPath();ctx.moveTo(-7.2,-10);ctx.quadraticCurveTo(-10.5,-8,-9.5,-3.4);ctx.stroke();
  if(e.marks===2||e.marks===3){ctx.fillStyle='#f4f1ea';if(!graze){ctx.fillRect(10.5,-16,1.2,3)}}
  if(e.rider){ctx.fillStyle='#24467a';ctx.fillRect(-2.2,-17.5,4,6.5);ctx.fillStyle='#e9c9a6';ctx.beginPath();ctx.arc(0,-19.5,1.9,0,7);ctx.fill();ctx.fillStyle='#1d1d1d';ctx.beginPath();ctx.arc(0,-20.2,2,Math.PI,0);ctx.fill();ctx.strokeStyle='#2b2b2b';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(.2,-11.5);ctx.lineTo(.8,-7.5);ctx.stroke()}
  if(e.sick){ctx.fillStyle='#c0392b';ctx.beginPath();ctx.arc(0,-24,2.2,0,7);ctx.fill()}
  ctx.restore()}
 function person(x,y,col,dk){const[sx,sy]=P(x,y,0),s=z;ctx.save();ctx.translate(sx,sy);ctx.scale(s,s);ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(0,0,2.4,1,0,0,7);ctx.fill();ctx.fillStyle=mix('#333','#000',dk);ctx.fillRect(-1.3,-5,1,5);ctx.fillRect(.3,-5,1,5);ctx.fillStyle=mix(col,'#000',dk*.5);ctx.fillRect(-1.8,-10.5,3.6,6);ctx.fillStyle=mix('#e3c3a0','#000',dk*.5);ctx.beginPath();ctx.arc(0,-12,1.7,0,7);ctx.fill();ctx.restore()}
 /* bâtiments */
 function box(x,y,w,h,H0,wall,roof,R,opts={}){const fr=shade(wall,.92),rt=shade(wall,.72),b=opts.b||0,H=b+H0;
  poly([P(x,y+h,b),P(x+w,y+h,b),P(x+w,y+h,H),P(x,y+h,H)],fr);poly([P(x+w,y,b),P(x+w,y+h,b),P(x+w,y+h,H),P(x+w,y,H)],rt);
  if(opts.front)opts.front();
  const along=w>=h,rf=shade(roof,1),rb=shade(roof,.78);
  if(along){const m=y+h/2;poly([P(x,y,H),P(x+w,y,H),P(x+w,m,H+R),P(x,m,H+R)],rb);poly([P(x+w,y,H),P(x+w,y+h,H),P(x+w,m,H+R)],shade(wall,.8));poly([P(x,y+h,H),P(x+w,y+h,H),P(x+w,m,H+R),P(x,m,H+R)],rf,shade(roof,.6),.6)}
  else{const m=x+w/2;poly([P(x,y,H),P(m,y,H+R),P(m,y+h,H+R),P(x,y+h,H)],rb);poly([P(x,y+h,H),P(x+w,y+h,H),P(m,y+h,H+R)],shade(wall,.95));poly([P(m,y,H+R),P(x+w,y,H),P(x+w,y+h,H),P(m,y+h,H+R)],rf,shade(roof,.6),.6)}}
 function fenceSeg(x1,y1,x2,y2,col,hgt){const a=P(x1,y1,0),b=P(x1,y1,hgt),c=P(x2,y2,hgt),d=P(x2,y2,hgt*.55);ctx.strokeStyle=col;ctx.lineWidth=Math.max(.6,z*.9);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.moveTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);const e=P(x1,y1,hgt*.55);ctx.moveTo(e[0],e[1]);ctx.lineTo(d[0],d[1]);ctx.stroke()}
 function perim(r,step=1){const s=[];for(let i=0;i<r.w;i+=step)s.push([r.x+i,r.y,r.x+Math.min(r.w,i+step),r.y],[r.x+i,r.y+r.h,r.x+Math.min(r.w,i+step),r.y+r.h]);for(let i=0;i<r.h;i+=step)s.push([r.x,r.y+i,r.x,r.y+Math.min(r.h,i+step)],[r.x+r.w,r.y+i,r.x+r.w,r.y+Math.min(r.h,i+step)]);return s}
 /* dessin d'une image */
 function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min(.1,(now-last)/1000);if(now-last<30)return;last=now;
  const D=opt.data();if(!D)return;const fac=D.fac;let L=D.layout;const R=rects(fac,L);curR=R;const b=bounds(R);if(b.W!==W||b.H!==H){W=b.W;H=b.H;if(!opt.keepView)fitted=false}if(!fitted)fit();
  if(D.S&&D.S.mode==='reel'&&!edit){const t=new Date();hour=t.getHours()+t.getMinutes()/60}else if(playing&&!edit)hour=(hour+dt*(opt.speed||.22))%24;
  if(opt.onHour)opt.onHour(hour,playing);
  const r=cv.getBoundingClientRect(),S=D.S,wx=D.wx||{code:1,rain:0,tmin:8,tmax:16,wind:10},kind=D.G.wxInfo(wx.code)[1],m=D.date?+D.date.slice(5,7):6;
  const dl=edit?{n:0,dusk:0}:daylight({date:D.date||'2026-06-01'},hour),night=Math.min(1,dl.n),dk=night*.62;
  const snow=kind==='snow'||(D.ground&&D.ground.frozen&&wx.tmin<-3),frost=wx.tmin<0&&hour<10;
  const sky=kind==='storm'?'#59626d':kind==='rain'?'#9aa6b0':kind==='fog'?'#c9cdd0':kind==='cloud'?'#b8c3cb':'#a9d1ef';
  ctx.clearRect(0,0,r.width,r.height);const g=ctx.createLinearGradient(0,0,0,r.height);g.addColorStop(0,mix(mix(sky,'#0d1a2e',night),'#f3a35c',dl.dusk*.35));g.addColorStop(1,mix(mix('#e8eef2','#14202c',night),'#f6c48d',dl.dusk*.3));ctx.fillStyle=g;ctx.fillRect(0,0,r.width,r.height);
  const season=m>=4&&m<=6?'#78b04e':m>=7&&m<=9?((D.ground&&D.ground.soil<18)?'#b4ad5c':'#8bab4e'):m>=10&&m<=11?'#88a055':'#7d9a5a';
  let ground=snow?'#eef2f5':frost?mix(season,'#e9eef2',.5):season;ground=mix(ground,'#0b1420',dk);
  quad(0,0,W,H,0,ground);poly([P(0,H,0),P(W,H,0),P(W,H,-6),P(0,H,-6)],mix('#6b5136','#000',dk));poly([P(W,0,0),P(W,H,0),P(W,H,-6),P(W,0,-6)],mix('#58422c','#000',dk));
  if(edit){ctx.strokeStyle='rgba(0,0,0,.08)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<=W;i++){const a=P(i,0),c=P(i,H);ctx.moveTo(a[0],a[1]);ctx.lineTo(c[0],c[1])}for(let j=0;j<=H;j++){const a=P(0,j),c=P(W,j);ctx.moveTo(a[0],a[1]);ctx.lineTo(c[0],c[1])}ctx.stroke()}
  const sc=edit?{lessons:[],cars:0,vans:0}:scene(D);if(!edit)updateEnts(D,R,sc,dt);
  const st=x=>x&&D.S?x:null,ent=[];
  const bad=edit?new Set(R.filter(a=>R.some(o=>o!==a&&hit(a,o))).map(a=>a.key)):new Set();
  /* sol plat */
  for(const it of R){const dkc=c=>mix(c,'#0b1420',dk);
   if(['barn','hay','club','stab','fum','manege'].includes(it.kind))quad(it.x-.4,it.y-.4,it.w+.8,it.h+.8,0,dkc(snow?'#e3e6e8':'#c9bea6'));
   if(it.kind==='parcel'){const p=S?S.fac.parcels.find(q=>q.id===it.ref):null,gr=p?p.grass:45,mud=p?p.mud:25,pt=it.ptype;
    let c=pt==='hiver'?'#b8a588':mix('#9aa35a','#4f9a3c',gr/70);if(pt==='paddock')c=mix(c,'#a89a6d',.35);c=mix(c,'#7a5a3a',Math.max(0,(mud-30)/90));if(snow)c='#f3f6f8';else if(frost)c=mix(c,'#e9eef2',.45);
    quad(it.x,it.y,it.w,it.h,0,dkc(c));
    if(!snow&&mud>45&&pt!=='hiver'){ctx.fillStyle=dkc(mix('#6e4f31',c,.25));const n=Math.min(14,Math.round(it.w*it.h/18*(mud-40)/60));for(let i=0;i<n;i++){const u=hash(it.key+i),v=hash(i+it.key);const[px,py]=P(it.x+.6+u*(it.w-1.2),it.y+.6+v*(it.h-1.2));ctx.beginPath();ctx.ellipse(px,py,(5+u*9)*z,(2+v*3)*z,0,0,7);ctx.fill()}}
    if(!snow&&pt==='pre'&&gr>35){ctx.fillStyle=dkc('#3f7f31');const n=Math.min(30,Math.round(it.w*it.h/10));for(let i=0;i<n;i++){const u=hash('t'+it.key+i),v=hash(i+'t'+it.key);const[px,py]=P(it.x+.4+u*(it.w-.8),it.y+.4+v*(it.h-.8));ctx.fillRect(px-z,py-2*z,2*z,2*z)}}
    if(p&&!p.open&&!edit){const[cx,cy]=P(it.x+it.w/2,it.y+it.h/2,0);ctx.fillStyle='rgba(180,40,30,.85)';ctx.font=`600 ${Math.max(9,11*z)}px Inter,sans-serif`;ctx.textAlign='center';ctx.fillText('fermé',cx,cy)}
    for(const s of perim(it))ent.push({d:(s[0]+s[2])/2+(s[1]+s[3])/2,f:()=>fenceSeg(s[0],s[1],s[2],s[3],dkc(pt==='hiver'?'#7a5e43':'#e9e4da'),1.4)});
    if(it.ptype==='pre'&&(fac.parcels||[]).find(q=>q.id===it.ref)?.abri)ent.push({d:it.x+it.y+1.5,f:()=>box(it.x+.4,it.y+.4,2,1,2.4,dkc('#8a6040'),dkc('#5d4636'),.8)})}
   if(it.kind==='arena'||it.kind==='work'||it.kind==='rond'){const ar=S&&it.ref?D.today&&D.today.g.ar.find(a=>a.id===it.ref):null,wat=S&&it.ref?(S.ground.aw[it.ref]||0):20,surf=S&&it.ref?S.fac.arenas.find(a=>a.id===it.ref)?.surf:'sable';
    let c=it.kind==='work'?'#a89a86':surf==='herbe'?'#6fa04a':surf==='fibre'?'#cdb488':'#e2c792';c=mix(c,'#8a6c46',Math.min(1,wat/110));if(snow)c='#f1f4f6';else if(D.ground&&D.ground.frozen)c=mix(c,'#e2e8ec',.5);
    if(it.kind==='rond'){const cx=it.x+it.w/2,cy=it.y+it.h/2,pts=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2;pts.push(P(cx+Math.cos(a)*1.8,cy+Math.sin(a)*1.8,0))}poly(pts,dkc(c));for(let i=0;i<24;i+=2){const a=i/24*Math.PI*2,a2=(i+2)/24*Math.PI*2;ent.push({d:cx+cy+Math.cos(a)+Math.sin(a),f:()=>fenceSeg(cx+Math.cos(a)*1.8,cy+Math.sin(a)*1.8,cx+Math.cos(a2)*1.8,cy+Math.sin(a2)*1.8,dkc('#f2efe8'),1.3)})}continue}
    quad(it.x,it.y,it.w,it.h,0,dkc(c));
    if(it.kind==='work'){for(let i=0;i<4;i++){const u=hash(it.key+i);ent.push({d:it.x+it.y+u*it.w,f:()=>box(it.x+u*(it.w-2),it.y+hash(i+it.key)*(it.h-1),1.2,.8,1.6,dkc('#e0b02a'),dkc('#c89a1f'),.2)})}continue}
    if(wat>55&&!snow){ctx.fillStyle=dkc(mix(sky,'#ffffff',.3));const n=Math.min(8,Math.round((wat-50)/6));for(let i=0;i<n;i++){const u=hash(it.key+'p'+i),v=hash('p'+i+it.key);const[px,py]=P(it.x+1+u*(it.w-2),it.y+1+v*(it.h-2));ctx.globalAlpha=.7;ctx.beginPath();ctx.ellipse(px,py,(6+u*10)*z,(2.4+v*3)*z,0,0,7);ctx.fill();ctx.globalAlpha=1}}
    if(ar&&!ar.out&&!edit){const[cx,cy]=P(it.x+it.w/2,it.y+it.h/2,0);ctx.fillStyle='rgba(180,40,30,.85)';ctx.font=`600 ${Math.max(9,11*z)}px Inter,sans-serif`;ctx.textAlign='center';ctx.fillText(ar.why||'fermée',cx,cy)}
    for(const s of perim(it))ent.push({d:(s[0]+s[2])/2+(s[1]+s[3])/2,f:()=>fenceSeg(s[0],s[1],s[2],s[3],dkc('#f6f3ec'),1.2)});
    const jumps=S&&(S.fac.obstacles||sc.host)&&it.w*it.h>=24?Math.min(6,Math.round(it.w*it.h/40)):0;for(let i=0;i<jumps;i++){const u=hash(it.key+'j'+i),v=hash('j'+i+it.key),jx=it.x+1.2+u*(it.w-2.4),jy=it.y+1+v*(it.h-2);ent.push({d:jx+jy,f:()=>{const a=P(jx,jy,0),b2=P(jx,jy,1.3),c2=P(jx+.7,jy,1.3),d2=P(jx+.7,jy,0);ctx.strokeStyle=dkc('#ffffff');ctx.lineWidth=Math.max(1,z*1.3);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b2[0],b2[1]);ctx.moveTo(d2[0],d2[1]);ctx.lineTo(c2[0],c2[1]);ctx.stroke();ctx.strokeStyle=dkc(i%2?'#d0352b':'#2b62c9');ctx.beginPath();const e1=P(jx,jy,1.1),e2=P(jx+.7,jy,1.1),f1=P(jx,jy,.6),f2=P(jx+.7,jy,.6);ctx.moveTo(e1[0],e1[1]);ctx.lineTo(e2[0],e2[1]);ctx.moveTo(f1[0],f1[1]);ctx.lineTo(f2[0],f2[1]);ctx.stroke()}})}}
   if(it.kind==='park'){quad(it.x,it.y,it.w,it.h,0,dkc(snow?'#e8ebee':'#8e9296'));ctx.strokeStyle=dkc('#f1f1f1');ctx.lineWidth=Math.max(.5,z*.7);ctx.beginPath();for(let i=1;i<it.w;i++){const a=P(it.x+i,it.y+.1),c=P(it.x+i,it.y+it.h*.42);ctx.moveTo(a[0],a[1]);ctx.lineTo(c[0],c[1]);const a2=P(it.x+i,it.y+it.h*.58),c2=P(it.x+i,it.y+it.h-.1);ctx.moveTo(a2[0],a2[1]);ctx.lineTo(c2[0],c2[1])}ctx.stroke();
    const slots=[];for(let i=0;i<it.w;i++){slots.push([it.x+i+.5,it.y+it.h*.22],[it.x+i+.5,it.y+it.h*.78])}const nv=Math.min(slots.length,sc.vans||0),nc=Math.min(slots.length-nv,sc.cars||0);
    slots.slice(0,nv+nc).forEach(([vx,vy],i)=>{const van=i<nv,col=van?'#f2f2f0':['#c0392b','#2c5aa0','#e8e8e8','#333','#7f8c8d','#2f7d4f'][Math.floor(hash(it.key+i)*6)];ent.push({d:vx+vy,f:()=>box(vx-.3,vy-(van?.9:.55),.6,van?1.8:1.1,van?2.4:1.3,dkc(col),dkc(shade(col,.7)),.15)})})}
  }
  /* bâtiments et objets en volume */
  for(const it of R){const dkc=c=>mix(c,'#0b1420',dk),cx=it.x+it.w/2,cy=it.y+it.h/2,lit=night>.3?'#ffd27a':null;
   if(it.kind==='barn'){const S2=S,inBox=S2?S2.horses.filter(x=>x.alive&&x.housing==='box'&&(!ents.get(x.id)||ents.get(x.id).hidden)):[];
    ent.push({d:cx+cy,f:()=>box(it.x,it.y,it.w,it.h,3.6,dkc('#a06a3f'),dkc('#5b3a2c'),2.4,{front:()=>{const n=Math.max(1,Math.floor(it.w*CELL/3.6));for(let i=0;i<n;i++){const x0=it.x+(i+.2)*it.w/n,x1=it.x+(i+.8)*it.w/n;poly([P(x0,it.y+it.h,0),P(x1,it.y+it.h,0),P(x1,it.y+it.h,2.4),P(x0,it.y+it.h,2.4)],dkc('#6b4128'));poly([P(x0,it.y+it.h,1.3),P(x1,it.y+it.h,1.3),P(x1,it.y+it.h,2.4),P(x0,it.y+it.h,2.4)],lit||dkc('#2a1b12'));
      const hh=inBox[i];if(hh){const C=COAT[hh.coat%COAT.length];const[hx2,hy2]=P((x0+x1)/2,it.y+it.h,1.55);ctx.fillStyle=mix(C[0],'#000',dk*.5);ctx.beginPath();ctx.ellipse(hx2,hy2,2.2*z,3.2*z,.5,0,7);ctx.fill();ctx.fillStyle=mix(C[1],'#000',dk*.5);ctx.fillRect(hx2-1.6*z,hy2-4.4*z,1.2*z,2*z)}}}})})}
   if(it.kind==='hay'){const S2=S,fb=S2?Math.min(18,Math.round(S2.stock.foin.q/300)):8,pb=S2?Math.min(12,Math.round(S2.stock.paille.q/300)):6;
    ent.push({d:cx+cy,f:()=>{const H2=4.6;for(let i=0;i<fb+pb;i++){const col=i<fb?'#b9a347':'#e6d07a',row=Math.floor(i/6),k=i%6;const bx=it.x+.25+(k%3)*.85,by=it.y+.3+Math.floor(k/3)*.8;box(bx,by,.8,.7,.75,dkc(col),dkc(shade(col,.9)),0,{b:row*.75})}
      for(const[px,py]of[[it.x,it.y+it.h],[it.x+it.w,it.y+it.h],[it.x+it.w,it.y]]){const a=P(px,py,0),c=P(px,py,H2);ctx.strokeStyle=dkc('#5a4636');ctx.lineWidth=Math.max(1,z*1.6);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(c[0],c[1]);ctx.stroke()}
      const m=it.y+it.h/2;poly([P(it.x,it.y,H2),P(it.x+it.w,it.y,H2),P(it.x+it.w,m,H2+1.6),P(it.x,m,H2+1.6)],dkc('#6d7680'));poly([P(it.x,it.y+it.h,H2),P(it.x+it.w,it.y+it.h,H2),P(it.x+it.w,m,H2+1.6),P(it.x,m,H2+1.6)],dkc('#8b949c'),dkc('#5d656c'),.6)}})}
   if(it.kind==='fum')ent.push({d:cx+cy,f:()=>{const pts=[];for(let i=0;i<14;i++){const a=i/14*Math.PI*2;pts.push(P(cx+Math.cos(a)*.9,cy+Math.sin(a)*.9,0))}poly(pts,dkc('#4b3626'));const t=P(cx,cy,1.3);ctx.fillStyle=dkc('#5d4530');ctx.beginPath();ctx.ellipse(t[0],t[1]+3*z,10*z,6*z,0,0,7);ctx.fill()}});
   if(it.kind==='club')ent.push({d:cx+cy,f:()=>box(it.x,it.y,it.w,it.h,3,dkc('#e7dcc6'),dkc('#7b4b3a'),1.8,{front:()=>{for(let i=0;i<3;i++){const x0=it.x+.3+i*.9;poly([P(x0,it.y+it.h,1),P(x0+.6,it.y+it.h,1),P(x0+.6,it.y+it.h,2.2),P(x0,it.y+it.h,2.2)],lit||dkc('#8fb3c9'))}}})});
   if(it.kind==='stab')ent.push({d:cx+cy-.5,f:()=>{const H2=3.4;poly([P(it.x,it.y,0),P(it.x+it.w,it.y,0),P(it.x+it.w,it.y,H2),P(it.x,it.y,H2)],dkc('#7d5636'));poly([P(it.x,it.y,0),P(it.x,it.y+it.h,0),P(it.x,it.y+it.h,H2),P(it.x,it.y,H2)],dkc('#6b4a2f'));quad(it.x,it.y,it.w,it.h,.05,dkc('#d8c27a'))}});
   if(it.kind==='stab')ent.push({d:cx+cy+it.w,f:()=>{const H2=3.4;for(const[px,py]of[[it.x+it.w,it.y],[it.x+it.w,it.y+it.h],[it.x,it.y+it.h]]){const a=P(px,py,0),c=P(px,py,H2);ctx.strokeStyle=dkc('#5a4030');ctx.lineWidth=Math.max(1,z*1.5);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(c[0],c[1]);ctx.stroke()}poly([P(it.x,it.y,H2+1),P(it.x+it.w,it.y,H2+1),P(it.x+it.w,it.y+it.h,H2),P(it.x,it.y+it.h,H2)],dkc('#6f7b84'),dkc('#56616a'),.6)}});
   if(it.kind==='manege'){const busy=sc.lessons.length&&sc.ride&&sc.ride.key===it.key;ent.push({d:cx+cy,f:()=>{box(it.x,it.y,it.w,it.h,5.5,dkc('#d9d4c9'),dkc('#7b858d'),3.2,{front:()=>{poly([P(it.x,it.y+it.h,3.2),P(it.x+it.w,it.y+it.h,3.2),P(it.x+it.w,it.y+it.h,5),P(it.x,it.y+it.h,5)],lit?'#ffe3a1':dkc('#b9c4cc'))}});
    if(busy){const t=P(cx,cy,12);ctx.fillStyle='#1f4fd6';ctx.beginPath();ctx.roundRect(t[0]-38,t[1]-11,76,20,10);ctx.fill();ctx.fillStyle='#fff';ctx.font='600 11px Inter,sans-serif';ctx.textAlign='center';ctx.fillText('Reprise en cours',t[0],t[1]+3)}}})}}
  /* arbres décoratifs */
  for(let i=0;i<Math.round((W+H)*.9);i++){const u=hash('tree'+i),v=hash(i+'tree');let tx=u<.5?u*2*W:(u<.75?.6:W-.6),ty=u<.5?(v<.5?.6:H-.6):v*H;if(u>=.5)tx=u<.75?.6+v*.3:W-.8;const t={x:tx-.5,y:ty-.5,w:1,h:1};if(R.some(r=>hit(t,r)))continue;
   const con=hash('c'+i)<.3,cc=con?'#2f5a3a':m>=10&&m<=11?['#c46a2b','#d89a34','#9b5a2a'][i%3]:(m<=3||m===12)?null:'#4f8a3a';
   ent.push({d:tx+ty,f:()=>{const b0=P(tx,ty,0),b1=P(tx,ty,3);ctx.strokeStyle=mix('#5a4030','#000',dk);ctx.lineWidth=Math.max(1,2*z);ctx.beginPath();ctx.moveTo(b0[0],b0[1]);ctx.lineTo(b1[0],b1[1]);ctx.stroke();
    const sway=Math.sin(performance.now()/700+i)*(wx.wind/40)*z;if(cc){ctx.fillStyle=mix(snow&&con?'#e6edf0':cc,'#0b1420',dk);if(con){ctx.beginPath();ctx.moveTo(b1[0]+sway,b1[1]-16*z);ctx.lineTo(b1[0]-6*z,b1[1]+3*z);ctx.lineTo(b1[0]+6*z,b1[1]+3*z);ctx.fill()}else{ctx.beginPath();ctx.arc(b1[0]+sway,b1[1]-3*z,7*z,0,7);ctx.arc(b1[0]+sway-4*z,b1[1]+0*z,5*z,0,7);ctx.arc(b1[0]+sway+4*z,b1[1]+1*z,5*z,0,7);ctx.fill()}}
    else{ctx.strokeStyle=mix('#6a5242','#000',dk);ctx.lineWidth=Math.max(.6,z*.9);ctx.beginPath();for(let k=0;k<5;k++){ctx.moveTo(b1[0],b1[1]);ctx.lineTo(b1[0]+(k-2)*3*z+sway,b1[1]-(6+k%2*3)*z)}ctx.stroke()}}})}
  /* chevaux, personnes */
  if(!edit){for(const e of ents.values())if(!e.hidden)ent.push({d:e.x+e.y,f:()=>drawHorse(e,dk),e});
   if(sc.ride&&sc.ride.kind==='arena'){const rr=sc.ride;ent.push({d:rr.x+rr.w/2+rr.y+rr.h/2,f:()=>person(rr.x+rr.w/2,rr.y+rr.h/2,'#c0392b',dk)})}
   const barn=R.find(x=>x.kind==='barn'),hay=R.find(x=>x.kind==='hay');if(barn&&hay&&((hour>=7&&hour<9)||(hour>=17&&hour<19))){const t=(performance.now()/9000)%1,k=t<.5?t*2:2-t*2,px=barn.x+barn.w/2+(hay.x+hay.w/2-barn.x-barn.w/2)*k,py=barn.y+barn.h+.6+(hay.y+hay.h+.6-barn.y-barn.h-.6)*k;ent.push({d:px+py,f:()=>person(px,py,'#2f7d4f',dk)})}}
  ent.sort((a,b)=>a.d-b.d).forEach(o=>o.f());
  /* sélection et édition */
  for(const it of R){if(bad.has(it.key))quad(it.x,it.y,it.w,it.h,0,'rgba(200,40,30,.35)','#c0392b',2);
   if(sel===it.key||hover===it.key)quad(it.x,it.y,it.w,it.h,0,edit?'rgba(31,79,214,.12)':null,'#1f4fd6',2);
   if(edit){const[lx,ly]=P(it.x+it.w/2,it.y+it.h/2,0);ctx.font=`600 ${Math.max(10,11*Math.min(z,1.4))}px Inter,sans-serif`;ctx.textAlign='center';const tw=ctx.measureText(it.label).width+12;ctx.fillStyle='rgba(255,255,255,.88)';ctx.beginPath();ctx.roundRect(lx-tw/2,ly-9,tw,18,8);ctx.fill();ctx.fillStyle='#17201b';ctx.fillText(it.label,lx,ly+4)}}
  /* météo */
  if(!edit){const n=Math.round(kind==="rain"||kind==="storm"?Math.min(260,40+wx.rain*12):snow&&kind==="snow"?140:0);
   while(parts.length<n)parts.push({x:Math.random()*r.width,y:Math.random()*r.height,v:.6+Math.random()*.6});parts.length=n;
   ctx.strokeStyle=kind==='snow'?'rgba(255,255,255,.9)':'rgba(220,230,240,.55)';ctx.fillStyle='rgba(255,255,255,.92)';ctx.lineWidth=1;ctx.beginPath();
   for(const p of parts){if(kind==='snow'){p.y+=dt*40*p.v;p.x+=Math.sin(p.y/30)*.4;ctx.moveTo(p.x+1.6,p.y);ctx.arc(p.x,p.y,1.6,0,7)}else{p.y+=dt*520*p.v;p.x-=dt*(60+wx.wind*3)*p.v;ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+3+wx.wind/12,p.y-11)}if(p.y>r.height){p.y=-10;p.x=Math.random()*r.width*1.2}if(p.x<-20)p.x=r.width}
   if(kind==='snow')ctx.fill();else ctx.stroke();
   if(kind==='fog'){ctx.fillStyle='rgba(230,233,235,.45)';ctx.fillRect(0,0,r.width,r.height)}
   if(kind==='storm'){if(Math.random()<.004)flash=1;if(flash>0){ctx.fillStyle=`rgba(255,255,255,${flash*.6})`;ctx.fillRect(0,0,r.width,r.height);flash-=dt*3}}}}
 /* interactions */
 function pick(sx,sy){const D=opt.data();if(!D)return null;if(!edit){let best=null,bd=14*Math.max(1,z);for(const e of ents.values()){if(e.hidden)continue;const[px,py]=P(e.x,e.y,0),dd=Math.hypot(px-sx,py-sy+8*z);if(dd<bd){bd=dd;best=e}}if(best)return{type:'horse',id:best.id}}
  const[wx2,wy2]=unP(sx,sy),R=rects(D.fac,D.layout).filter(r=>wx2>=r.x&&wx2<=r.x+r.w&&wy2>=r.y&&wy2<=r.y+r.h).sort((a,b)=>a.w*a.h-b.w*b.h);return R[0]?{type:'item',key:R[0].key,label:R[0].label}:null}
 function pdown(e){cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.offsetX,e.offsetY]);if(pointers.size===2){const[a,b]=[...pointers.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z,mx:(a[0]+b[0])/2,my:(a[1]+b[1])/2};drag=null;return}
  const p=pick(e.offsetX,e.offsetY);drag={sx:e.offsetX,sy:e.offsetY,ox,oy,moved:false,p};
  if(edit&&p&&p.type==='item'){const D=opt.data(),l=D.layout[p.key];const[wx2,wy2]=unP(e.offsetX,e.offsetY);drag.item=p.key;drag.dx=wx2-l.x;drag.dy=wy2-l.y;sel=p.key;opt.onSelect&&opt.onSelect(p.key)}}
 function pmove(e){if(pointers.has(e.pointerId))pointers.set(e.pointerId,[e.offsetX,e.offsetY]);
  if(pinch&&pointers.size===2){const[a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;zoomAt(mx,my,pinch.z*d/pinch.d/z);ox+=mx-pinch.mx;oy+=my-pinch.my;pinch.mx=mx;pinch.my=my;return}
  if(!drag){const p=pick(e.offsetX,e.offsetY);hover=p&&p.type==='item'?p.key:null;cv.style.cursor=p?(edit?'grab':'pointer'):'default';return}
  const dx=e.offsetX-drag.sx,dy=e.offsetY-drag.sy;if(Math.hypot(dx,dy)>4)drag.moved=true;
  if(drag.item){const D=opt.data(),[wx2,wy2]=unP(e.offsetX,e.offsetY),l=D.layout[drag.item];l.x=Math.max(0,Math.round(wx2-drag.dx));l.y=Math.max(0,Math.round(wy2-drag.dy))}else{ox=drag.ox+dx;oy=drag.oy+dy}}
 function pup(e){pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;if(!drag)return;const d=drag;drag=null;
  if(d.item){opt.onLayout&&opt.onLayout();return}
  if(!d.moved&&d.p&&opt.onPick)opt.onPick(d.p,e.offsetX,e.offsetY);else if(!d.moved&&!d.p&&opt.onPick)opt.onPick(null)}
 function zoomAt(sx,sy,f){const nz=Math.max(.25,Math.min(4,z*f));ox=sx-(sx-ox)*nz/z;oy=sy-(sy-oy)*nz/z;z=nz}
 cv.addEventListener('pointerdown',pdown);cv.addEventListener('pointermove',pmove);cv.addEventListener('pointerup',pup);cv.addEventListener('pointercancel',pup);
 cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.offsetX,e.offsetY,e.deltaY<0?1.12:1/1.12)},{passive:false});
 const ro=new ResizeObserver(resize);ro.observe(cv);resize();raf=requestAnimationFrame(frame);
 return{get cam(){return{z,ox,oy}},set cam(c){if(c){z=c.z;ox=c.ox;oy=c.oy;fitted=true}},zoom:f=>{const r=cv.getBoundingClientRect();zoomAt(r.width/2,r.height/2,f)},fit:()=>{fitted=false},setEdit:v=>{edit=v},select:k=>{sel=k},
  setHour:h=>{hour=h},toggle:()=>{playing=!playing;return playing},get playing(){return playing},get hour(){return hour},
  destroy:()=>{cancelAnimationFrame(raf);ro.disconnect()}}}
return{items,autoLayout,rects,dimsOf,hit,mount,COAT}})();
