const GAME=(()=>{
const iso=d=>d.toISOString().slice(0,10);
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return iso(d)};
const daysBetween=(a,b)=>Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/864e5);
const dow=s=>new Date(s+'T12:00:00Z').getUTCDay();
const mon=s=>+s.slice(5,7);
const clamp=(x,a=0,b=100)=>x<a?a:x>b?b:x;
function rnd(S){S.seed=(S.seed+0x6D2B79F5)|0;let t=S.seed;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}
const gauss=S=>{const u=rnd(S)||1e-9,v=rnd(S);return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const pick=(S,a)=>a[Math.floor(rnd(S)*a.length)];
const ri=(S,a,b)=>a+Math.floor(rnd(S)*(b-a+1));
const fmtKg=n=>n>=1000?(n/1000).toLocaleString('fr-FR',{maximumFractionDigits:1})+' t':Math.round(n)+' kg';
const eur=n=>Math.round(n).toLocaleString('fr-FR')+' €';
const DOW=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];

/* ---------- Données de référence ---------- */
const ITEMS={
 foin:{label:'foin',delay:4,grades:{eco:{l:'Économique',q:45,p:0.11},std:{l:'Standard',q:70,p:0.16},prem:{l:'Premium dépoussiéré',q:90,p:0.23}}},
 gran:{label:'granulés',delay:2,p:0.52},
 paille:{label:'paille',delay:4,p:0.10}};
const CARE={
 farrier:{l:'Maréchal',int:h=>h.shod?49:63,p:h=>h.shod?95:45,act:h=>h.shod?'Ferrure':'Parage'},
 vaccin:{l:'Vaccin grippe-tétanos',int:()=>365,p:()=>75,act:()=>'Rappel'},
 vermif:{l:'Vermifuge',int:()=>120,p:()=>22,act:()=>'Vermifuger'},
 dentist:{l:'Dentiste',int:()=>365,p:()=>95,act:()=>'Visite'}};
const COND={
 colique:{l:'Colique',vet:190,days:[2,4],hit:25,noWork:1,box:1,fatal:.18},
 fourbure:{l:'Fourbure',vet:260,days:[25,45],hit:20,noWork:1,box:1},
 gale:{l:'Gale de boue',vet:65,days:[8,14],hit:4},
 abces:{l:'Abcès de pied',vet:95,days:[5,10],hit:8,noWork:1},
 toux:{l:'Toux (asthme équin)',vet:120,days:[10,21],hit:6,noWork:1},
 tendinite:{l:'Tendinite',vet:380,days:[60,120],hit:15,noWork:1,box:1},
 coupChaleur:{l:'Coup de chaleur',vet:160,days:[2,5],hit:15,noWork:1,fatal:.05},
 plaie:{l:'Plaie (coup de pied)',vet:110,days:[6,12],hit:6,noWork:1},
 grippe:{l:'Grippe équine',vet:150,days:[10,18],hit:12,noWork:1,box:1}};
const LV=[{n:'Club 2',diff:32,fee:16,prize:0,rep:.8},{n:'Club 1',diff:42,fee:18,prize:0,rep:1},{n:'Club Élite',diff:50,fee:21,prize:0,rep:1.3},{n:'Amateur 3',diff:56,fee:32,prize:150,rep:1.8},{n:'Amateur 2',diff:64,fee:40,prize:300,rep:2.3},{n:'Amateur 1',diff:72,fee:52,prize:600,rep:3},{n:'Pro 2',diff:82,fee:70,prize:1200,rep:4}];
const SIZES=['15x30','20x40','20x60','25x50','30x60','40x60','40x70','50x80','60x90','70x100'];
const dims=k=>{const[w,len]=String(k||'20x40').split('x').map(Number);return{w,len,m2:w*len,lab:`${w} × ${len} m`,cap:Math.max(4,Math.min(20,Math.round(w*len/100)))}};
const ARENA=Object.fromEntries(SIZES.map(k=>{const x=dims(k);return[k,{l:x.lab,cap:x.cap,m2:x.m2}]}));
const SURF={sable:{l:'Sable'},fibre:{l:'Sable fibré'},herbe:{l:'Herbe (avril à octobre)'}};
const PTYPE={pre:{l:'Pré',grow:1,mud:1,cap:1.5},paddock:{l:'Paddock',grow:.35,mud:1.15,cap:4},hiver:{l:'Paddock d’hiver stabilisé',grow:0,mud:.3,cap:8}};
const PLACES=['Saumur','Lamotte-Beuvron','Fontainebleau','Le Pin-au-Haras','Pompadour','Vichy','Deauville','Chantilly','Lignières','Jardy','Le Mans','Cluny','Saint-Lô','Royan','Lisieux','Villers-Cotterêts'];
const FIRST=['Camille','Inès','Thomas','Manon','Lucas','Chloé','Nathalie','Antoine','Julie','Élodie','Romain','Sarah','Pauline','Maxime','Claire','Hélène','Mathis','Laura'];
const LAST=['Roux','Morel','Garnier','Fabre','Lambert','Girard','Bonnet','Dupuis','Marchand','Perrin','Blanc','Guérin','Muller','Henry','Rousseau','Chevalier'];
const HNAMES=['Volcan','Vanille','Rubis','Orage','Diabolo','Sirène','Tango','Jazz','Opale','Nougat','Ébène','Galaxie','Saphir','Zéphyr','Bijou','Iris','Rocky','Utopie','Vivaldi','Quiétude','Hirondelle','Kenzo'];
const RACES=[['Selle Français',540,0],['KWPN',580,0],['Pur-sang',490,0],['Pur-sang arabe',450,0],['Anglo-arabe',490,0],['Trotteur Français',500,0],['Pure race espagnole',520,0],['Lusitanien',520,0],['Hanovrien',590,0],['Quarter Horse',500,0],['Frison',620,0],['Connemara',400,1],['Haflinger',480,1],['Mérens',480,1],['Cob normand',620,1],['Fjord',450,1],['Poney Welsh',330,1],['Shetland',200,1],['Poney français de selle',420,1],['Origine non constatée',500,0]];
const BASE={box:520,stab:380,pre:290,travail:180,forfait:150};

/* ---------- Climat simulé ---------- */
const NORM=[[7,1,.45,5],[9,1,.40,4.5],[13,3,.38,4.5],[16,5,.40,5],[20,9,.42,6],[24,12,.33,6],[27,14,.25,6],[26,14,.28,6.5],[22,11,.32,6],[17,8,.42,6.5],[11,4,.45,6],[8,2,.45,5.5]];
function climate(loc,m){let [tx,tn,p,r]=NORM[m-1];
 if(loc.lat<44.6){tx+=3;tn+=2.5;p*=.7;r*=1.25}
 if(loc.lon>4.5&&loc.lat>45.5){const s=[-2,-1.5,0,.5,1,1.5,1.5,1.5,.5,0,-1,-2][m-1];tx+=s;tn+=s-.5}
 if(loc.lat>49.5){tx-=1;tn-=.5;p*=1.08}
 return{tx,tn,p,r}}
function genDay(S,d){const W=S.wx,m=mon(d),c=climate(S.loc,m);
 W.anom=.72*(W.anom||0)+gauss(S)*2.1;
 const wet=rnd(S)<Math.min(.85,c.p+(W.wet?.22:-.08));W.wet=wet;
 let rain=0;if(wet){rain=-Math.log(1-rnd(S)*.999)*c.r;if(rnd(S)<.25)rain*=.25}
 const tmax=+(c.tx+W.anom+(wet?-1.5:1)+gauss(S)*1.2).toFixed(1);
 const tmin=+(Math.min(tmax-2,c.tn+W.anom*.8+(wet?1:-1)+gauss(S)*1.2)).toFixed(1);
 let wind=Math.max(5,14+gauss(S)*7+(rain>6?10:0)+(m<=3||m>=11?4:0)),code;
 if(m>=5&&m<=9&&tmax>26&&rain>4&&rnd(S)<.5){code=95;wind+=15}
 else if(rain>.3&&tmax<2)code=rain>4?75:71;else if(rain>8)code=65;else if(rain>2)code=63;else if(rain>.3)code=61;else code=pick(S,[0,0,1,2,3,3,45]);
 if(code===45&&wind>20)code=3;
 return{d,tmax,tmin,rain:+rain.toFixed(1),wind:Math.round(wind),code,src:'simulé'}}
function getWx(S,d){const W=S.wx;if(W.days[d])return W.days[d];
 let cur=W.last||addDays(S.start,-1);
 if(cur>=d)return W.days[d]=genDay(S,d);
 while(cur<d){cur=addDays(cur,1);if(!W.days[cur])W.days[cur]=genDay(S,cur)}
 W.last=d;return W.days[d]}
function mergeReal(S,dl){let last=S.wx.last||'';
 for(let i=0;i<dl.time.length;i++){const d=dl.time[i];if(dl.temperature_2m_max[i]==null)continue;
  S.wx.days[d]={d,tmax:dl.temperature_2m_max[i],tmin:dl.temperature_2m_min[i],rain:dl.precipitation_sum[i]??0,wind:Math.round(dl.wind_speed_10m_max[i]??15),code:dl.weather_code[i]??0,src:'réel'};if(d>last)last=d}
 S.wx.last=last;const lw=S.wx.days[last];if(lw)S.wx.anom=lw.tmax-climate(S.loc,mon(last)).tx;S.wx.real=true}
function wxInfo(c){if(c>=95)return['Orage','storm'];if([71,73,75,77,85,86].includes(c))return['Neige','snow'];
 if(c>=61&&c<=67||c>=80&&c<=82)return[c>=65||c===82?'Forte pluie':'Pluie','rain'];if(c>=51&&c<=57)return['Bruine','rain'];
 if(c===45||c===48)return['Brouillard','fog'];if(c===3)return['Couvert','cloud'];if(c===1||c===2)return['Éclaircies','part'];return['Ensoleillé','sun']}

/* ---------- Terrain ---------- */
function groundStep(G,w,fac){const evap=Math.max(0,(w.tmax+w.tmin)/2*.32+w.wind*.04+(w.code<=1?1:0)),m=mon(w.d);
 const soil=clamp(G.soil+w.rain*3-evap*1.5),frozen=w.tmin<-2&&w.tmax<3,storm=w.code>=95,snow=[71,73,75,77,85,86].includes(w.code);
 const ar=(fac.arenas||[]).map(a=>{let water,out,why;
  if(a.surf==='herbe'){water=soil;const season=m>=4&&m<=10;out=!frozen&&!storm&&season&&soil<62&&w.rain<8;why=frozen?'gelée':storm?'orage':!season?'fermée l’hiver':'détrempée'}
  else{const dr=(+a.drain||1)+(a.surf==='fibre'?1.5:0);water=clamp((G.aw&&G.aw[a.id]!=null?G.aw[a.id]:30)+w.rain*3.2-evap*.8-(3+dr*3.5));out=!frozen&&water<70&&w.rain<14&&!storm&&!(snow&&w.rain>2);why=frozen?'gelée':storm?'orage':snow&&w.rain>2?'enneigée':'détrempée'}
  return{id:a.id,water,out,why:out?'':why}});
 const any=ar.some(a=>a.out);
 return{soil,aw:Object.fromEntries(ar.map(a=>[a.id,a.water])),ar,frozen,storm,snow,out:any,why:!ar.length?'aucune carrière':any?'':ar[0].why}}
function forecast(S,n=7){const G={...S.ground,aw:{...S.ground.aw}},res=[];
 for(let i=0;i<n;i++){const d=addDays(S.date,i),w=getWx(S,d),g=groundStep(G,w,S.fac);G.soil=g.soil;G.aw=g.aw;res.push({d,w,g,ok:g.out||S.fac.maneges.length>0})}return res}

/* ---------- Concours organisés ---------- */
function hostCaps(fac){const surf=[...(fac.arenas||[]).map(a=>({...a,indoor:false})),...(fac.maneges||[]).map(m=>({...m,indoor:true,surf:'sable'}))].map(x=>({...x,...dims(x.size)}));
 const choose=okP=>{const P=surf.filter(okP).sort((a,b)=>b.m2-a.m2)[0];if(!P)return{};const det=surf.filter(x=>x!==P&&x.m2>=800).sort((a,b)=>b.m2-a.m2)[0];return{piste:P,det}};
 const c=choose(x=>x.m2>=2400&&Math.min(x.w,x.len)>=35),dr=choose(x=>Math.min(x.w,x.len)>=20&&Math.max(x.w,x.len)>=60),park=+fac.parking||0;
 return{cso:{ok:!!(c.piste&&c.det)&&park>=10,piste:c.piste,det:c.det,maxLv:c.piste&&c.piste.m2>=4000?6:5,need:'une piste d’au moins 40 × 60 m, une seconde surface de détente (20 × 40 m minimum) et 10 places de parking'},
  dress:{ok:!!(dr.piste&&dr.det)&&park>=10,piste:dr.piste,det:dr.det,maxLv:dr.det&&dr.det.m2>=1200?6:5,need:'un rectangle de 20 × 60 m, une seconde surface de détente (20 × 40 m minimum) et 10 places de parking'},
  maxEntries:park*3}}
const OFFICIALS={cso:520,dress:450};
function hostBudget(S,disc,lv,d){const n=lv.length,m=mon(d),season=[3,4,5,6,9,10].includes(m)?1.1:[7,8].includes(m)?.8:.7;
 const demand=Math.round(n*(15+S.rep*.35)*season*(disc==='dress'?.6:1)),maxE=(S.fac.parking||0)*3,entries=Math.min(demand,maxE);
 const fee=lv.reduce((a,l)=>a+LV[l].fee,0)/Math.max(1,n),rec=entries*fee*.85,buv=entries*(S.fac.clubhouse?9:3);
 const costs=[['Officiels (juges, chef de piste)',OFFICIALS[disc]],['Secouristes',300],['Vétérinaire de garde',180],['Personnel en heures supplémentaires',220],['Plaques et lots',entries*4]];
 if(disc==='cso'&&!S.fac.obstacles)costs.push(['Location du parc d’obstacles',380]);
 const C=costs.reduce((a,x)=>a+x[1],0);return{demand,maxE,entries,fee,rec,buv,costs,C,net:rec+buv-C-60}}
function hostEvent(S,d,disc,lo,hi){const c=hostCaps(S.fac)[disc];if(!c.ok)return`Il faut ${c.need}.`;
 const k=daysBetween(S.date,d);if(k<14)return'Il faut déclarer un concours au moins 14 jours à l’avance.';if(k>35)return'Trop loin : 5 semaines au maximum.';
 if(S.hosted.some(x=>x.d===d&&x.status==='prévu'))return'Tu organises déjà un concours ce jour-là.';
 hi=Math.min(hi,c.maxLv);if(lo>hi)return'Ta piste ne permet pas ces niveaux.';
 const lv=[];for(let i=lo;i<=hi;i++)lv.push(i);
 const ev={id:S.nextId++,d,disc,place:S.name,km:0,lv,home:true};(S.events[d]=S.events[d]||[]).push(ev);
 S.hosted.push({id:ev.id,d,disc,lv,piste:c.piste.id,pisteName:`${c.piste.name} (${dims(c.piste.size).lab})`,indoor:c.piste.indoor,status:'prévu'});
 pay(S,-60,`Déclaration du concours du ${d}`,'Concours organisés');return''}
function cancelHost(S,id){const H=S.hosted.find(x=>x.id===id&&x.status==='prévu');if(!H)return;H.status='annulé';S.rep=clamp(S.rep-.5);
 S.events[H.d]=(S.events[H.d]||[]).filter(e=>e.id!==id);S.engag=S.engag.filter(e=>e.ev!==id);S.log.unshift({d:S.date,t:`Tu annules ton concours du ${H.d}. Les cavaliers inscrits sont déçus.`,k:'warn'})}
function resolveHosted(S,d,w,g,L){const H=S.hosted.find(x=>x.d===d&&x.status==='prévu');if(!H)return false;const nm=H.disc==='cso'?'CSO':'dressage';
 const st=H.indoor?null:g.ar.find(a=>a.id===H.piste);
 if(!H.indoor&&(!st||!st.out)){H.status='annulé';pay(S,-Math.round(OFFICIALS[H.disc]*.5+150),'Concours annulé : dédommagement des officiels et des secours','Concours organisés');S.rep=clamp(S.rep-1);
  S.events[d]=(S.events[d]||[]).filter(e=>e.id!==H.id);S.engag=S.engag.filter(e=>e.ev!==H.id);L(`Ton concours de ${nm} est annulé ce matin : piste ${st?st.why:'indisponible'}.`,'bad');return true}
 const B=hostBudget(S,H.disc,H.lv,d);let n=B.entries+ri(S,-3,3);if(w.rain>8&&!H.indoor)n=Math.round(n*.8);n=Math.max(0,Math.min(B.maxE,n));
 const rec=n*B.fee*.85,buv=n*(S.fac.clubhouse?9:3)*(w.rain>8&&!S.fac.clubhouse?.6:1);
 pay(S,rec,`Engagements de ton concours (${n} partants)`,'Concours organisés');pay(S,buv,'Buvette du concours','Concours organisés');
 for(const[l,c]of B.costs)pay(S,-(l==='Plaques et lots'?n*4:c),l,'Concours organisés');
 const net=rec+buv-B.C+(B.entries-n)*4;H.status='fait';H.entries=n;H.net=Math.round(net-60);
 let dr=Math.max(.5,Math.min(2,n/Math.max(1,B.maxE)*2));
 if(B.demand>B.maxE+5){dr-=.4;L(`Parking plein : environ ${B.demand-B.maxE} engagements refusés à ton concours.`,'warn')}
 if(!H.indoor&&st.water>55&&rnd(S)<.3){dr-=2;L('Piste lourde : plusieurs chevaux ont glissé pendant ton concours, les cavaliers râlent.','bad')}
 S.rep=clamp(S.rep+dr);L(`Ton concours de ${nm} : ${n} partants, bénéfice net ${eur(H.net)}.`,H.net>=0?'good':'warn');return true}

/* ---------- Utilitaires d'état ---------- */
const pay=(S,amt,label,cat)=>{amt=Math.round(amt);S.money+=amt;S.ledger.unshift({d:S.date,amt,label,cat});if(S.ledger.length>500)S.ledger.length=500};
const alive=S=>S.horses.filter(h=>h.alive);
const rider=(S,id)=>S.riders.find(r=>r.id===id);
const parcel=(S,id)=>S.fac.parcels.find(p=>p.id===id);
const stab=(S,id)=>S.fac.stabs.find(s=>s.id===id);
function horseParcel(S,h){if(h.housing==='stab'){const s=stab(S,h.stab);return s?parcel(S,s.parcel):null}
 const p=parcel(S,h.parcel);if(p)return p;return h.housing==='pre'?S.fac.parcels[0]||null:null}
const sinceCare=(S,h,k)=>daysBetween(h.care[k],S.date);
const careOverdue=(S,h,k)=>sinceCare(S,h,k)>CARE[k].int(h);
const careLeft=(S,h,k)=>CARE[k].int(h)-sinceCare(S,h,k);
const hw=h=>clamp(h.health*.4+h.moral*.35+clamp(100-Math.abs(h.corp-52)*2.5)*.25);
const corpLabel=c=>c<30?'Maigre':c<42?'Un peu maigre':c<=62?'Bon état':c<=72?'Un peu gras':'Obèse';
const housingLabel=(S,h)=>h.housing==='box'?'Box':h.housing==='stab'?(stab(S,h.stab)?.name||'Stabulation'):(horseParcel(S,h)?.name||'Pré');
function scores(S){const A=alive(S),W=A.length?A.reduce((a,h)=>a+hw(h),0)/A.length:70;
 const ps=[...S.riders.filter(r=>r.kind!=='moniteur').map(r=>[r.sat,1]),...S.reprises.map(R=>[R.sat,Math.max(1,R.size)/3])];
 const tw=ps.reduce((a,p)=>a+p[1],0);return{W,RS:tw?ps.reduce((a,p)=>a+p[0]*p[1],0)/tw:60}}
const capacity=S=>Math.max(0,(S.self??6)-(S.teach?3:0))+12*S.staff.filter(s=>s.role==='palefrenier').length+6*S.staff.filter(s=>s.role==='moniteur'&&s.contract==='apprenti').length;
const hasMoniteur=S=>!!S.teach||S.staff.some(s=>s.role==='moniteur');
const CONTRACT={salarie:{l:'Moniteur salarié',q:1},freelance:{l:'Moniteur freelance',q:.9},apprenti:{l:'Apprenti BPJEPS',q:.8}};
const FREERATE=40;
function teachersToday(S,d){const wk=Math.floor(daysBetween('2024-01-01',d)/7),out=[];if(S.teach)out.push({kind:'self',name:'toi',q:1});
 for(const s of S.staff.filter(s=>s.role==='moniteur')){const c=s.contract||'salarie';
  if(c==='freelance'){if(rnd(S)>=.06)out.push({kind:c,s,name:s.name,q:.9,rate:s.rate||FREERATE});}
  else if(c==='apprenti'){if(wk%3!==0)out.push({kind:c,s,name:s.name,q:.8})}else out.push({kind:c,s,name:s.name,q:1})}
 const tutor=out.some(t=>t.kind==='salarie'||t.kind==='self');return out.filter(t=>t.kind!=='apprenti'||tutor).sort((a,b)=>(a.kind==='freelance')-(b.kind==='freelance')||b.q-a.q)}
function holiday(d){const md=mon(d)*100+(+d.slice(8));
 if(md>=1018&&md<=1102)return'Toussaint';if(md>=1220||md<=104)return'Noël';if(md>=207&&md<=308)return'Hiver';if(md>=404&&md<=503)return'Printemps';if(md>=704&&md<=831)return'Été';return null}
/* ---------- Charge de travail ---------- */
const HRS={box:.6,stab:.35,pre:.15,preWinter:.1,turn:.08,sick:.25,lesson:1.25,train:.75,stage:6.5,host:14,comp:8,admin:1.5,client:.08,arena:.4,manege:.2,ha:.06};
const PKIND={me:'Toi',palefrenier:'Palefrenier',salarie:'Moniteur salarié',freelance:'Moniteur freelance',apprenti:'Apprenti BPJEPS'};
const monday=d=>addDays(d,-((dow(d)+6)%7));
const people=S=>[{id:'me',name:'Toi',kind:'me'},...S.staff.map(s=>({id:s.id,name:s.name,kind:s.role==='moniteur'?(s.contract||'salarie'):'palefrenier',s}))];
function availability(S,d,p,rand,wk){const W=wk?wk[p.id]||0:(p.kind==='me'?S.me.wh:p.s.wh)||0;
 if(p.kind==='me'){if(S.me.sick>0)return{st:'arrêt',cap:0,normal:0};const mx=S.myMax||10;return{st:'ok',cap:mx,normal:Math.min(mx,8)}}
 const s=p.s;if(s.sick>0)return{st:'arrêt',cap:0,normal:0};if((s.leave||[]).some(l=>d>=l.from&&d<=l.to))return{st:'congés',cap:0,normal:0};
 if(p.kind==='freelance'){if(rand&&rand()<.06)return{st:'indisponible',cap:0,normal:0};return{st:'ok',cap:10,normal:10}}
 if(dow(d)===(s.off??1))return{st:'repos',cap:0,normal:0};
 if(p.kind==='apprenti'&&Math.floor(daysBetween('2024-01-01',d)/7)%3===0)return{st:'formation',cap:0,normal:0};
 return{st:'ok',cap:Math.max(0,Math.min(10,48-W)),normal:Math.max(0,Math.min(7,35-W))}}
function dayTasks(S,d,arenaOK=true){const A=alive(S),winter=[11,12,1,2,3].includes(mon(d)),wd=dow(d),hol=holiday(d);
 let care=0;for(const h of A){care+=h.housing==='box'?HRS.box+(h.parcel&&S.policy.sortie!=='jamais'?HRS.turn:0):h.housing==='stab'?HRS.stab:HRS.pre+(winter?HRS.preWinter:0);care+=h.conds.filter(c=>c.treated).length*HRS.sick}
 const hosted=S.hosted.some(x=>x.d===d&&x.status==='prévu'),stage=S.stages.some(x=>(x.status==='prévu'||x.status==='en cours')&&daysBetween(x.start,d)>=0&&daysBetween(x.start,d)<x.days);
 const nL=(hol&&S.policy.vacances==='suspendre')||hosted||!arenaOK?0:S.reprises.filter(R=>R.day===wd&&R.size>0).length;
 const trainN=A.filter(h=>h.plan!=='repos'&&!h.conds.some(c=>COND[c.t].noWork)&&(h.owner?rider(S,h.owner)?.travail:!(nL||stage))).length;
 const comps=new Set(S.engag.filter(e=>e.d===d).map(e=>e.ev)).size;
 return{care,teach:nL*HRS.lesson+(stage?HRS.stage:0),train:trainN*HRS.train,other:HRS.admin+S.riders.filter(r=>r.kind==='proprio').length*HRS.client+S.fac.arenas.length*HRS.arena+S.fac.maneges.length*HRS.manege+S.fac.parcels.reduce((x,p)=>x+p.ha,0)*HRS.ha+(hosted?HRS.host:0)+comps*HRS.comp,nL,stage}}
function allocate(S,d,T,rand,wk){const P=people(S),av={},H={},by={teach:{},care:{},train:{},other:{}};
 for(const p of P){av[p.id]=availability(S,d,p,rand,wk);H[p.id]=0}
 const tutor=P.some(p=>(p.kind==='salarie'||(p.kind==='me'&&S.teach))&&av[p.id].cap>0);
 const can={teach:p=>['salarie','apprenti','freelance'].includes(p.kind)||(p.kind==='me'&&S.teach),train:p=>p.kind!=='palefrenier',care:p=>p.kind!=='freelance',other:p=>p.kind!=='freelance'};
 const prio={teach:['salarie','me','apprenti','freelance'],train:['salarie','apprenti','me','freelance'],care:['palefrenier','apprenti','me','salarie'],other:['me','salarie','palefrenier','apprenti']};
 const left={teach:T.teach,care:T.care,train:T.train,other:T.other};
 for(const phase of['normal','cap'])for(const t of['teach','care','train','other'])for(const k of prio[t])for(const p of P.filter(p=>p.kind===k)){
  if(left[t]<=1e-6)break;if(!can[t](p)||(t==='teach'&&p.kind==='apprenti'&&!tutor))continue;if(p.kind==='freelance'&&t==='train'&&phase==='normal')continue;
  const lim=phase==='normal'?av[p.id].normal:av[p.id].cap,x=Math.min(Math.max(0,lim-H[p.id]),left[t]);if(x<=0)continue;H[p.id]+=x;left[t]-=x;by[t][p.id]=(by[t][p.id]||0)+x}
 return{P,av,H,by,left}}
function workForecast(S,n=7){const fc=forecast(S,n),wk={};people(S).forEach(p=>wk[p.id]=(p.kind==='me'?S.me.wh:p.s.wh)||0);const out=[];
 for(let i=0;i<n;i++){const d=fc[i].d;if(i>0&&dow(d)===1)for(const k in wk)wk[k]=0;const T=dayTasks(S,d,fc[i].ok),a=allocate(S,d,T,null,wk);for(const k in a.H)wk[k]+=a.H[k];out.push({d,T,...a})}return out}
const hourly=s=>(s.salary||0)/151.67;
function weekClose(S,d,L){for(const s of S.staff){const h=s.wh||0;if(s.salary&&h>35){const r=hourly(s),o25=Math.min(h,43)-35,o50=Math.max(0,h-43);const c=o25*r*1.25+o50*r*1.5;pay(S,-c,`Heures supplémentaires — ${s.name} (${Math.round(h-35)} h)`,'Salaires')}
  if(s.fat>80&&!s.sick&&rnd(S)<.1){S.staff=S.staff.filter(x=>x!==s);S.riders=S.riders.filter(r=>r.staff!==s.id);L(`${s.name} démissionne : trop d’heures, trop de fatigue.`,'bad');S.rep=clamp(S.rep-1)}
  s.wh=0}
 S.me.wh=0}
function poseLeave(S,id,from){const s=S.staff.find(x=>x.id===id);if(!s)return'';if(s.contract==='freelance')return'Un freelance gère ses propres congés.';from=monday(from);
 if(daysBetween(S.date,from)<7)return'Pose les congés au moins une semaine à l’avance.';if((s.leaveLeft??30)<6)return`${s.name} n’a plus assez de jours de congés cette année.`;
 const to=addDays(from,6);if((s.leave||[]).some(l=>!(to<l.from||from>l.to)))return'Déjà en congés cette semaine-là.';(s.leave=s.leave||[]).push({from,to});s.leaveLeft=(s.leaveLeft??30)-6;return''}
const STYPES={poney:{l:'Stage poney découverte',lvl:0,ref:45,base:10,surface:true,own:0},galop:{l:'Stage passage de Galop',lvl:1,ref:55,base:8,surface:true,own:.1,exam:true},
 cso:{l:'Stage CSO perfectionnement',lvl:2,ref:65,base:6,surface:true,own:.4},dress:{l:'Stage dressage',lvl:2,ref:60,base:5,surface:true,own:.4},rando:{l:'Randonnée à la journée',lvl:1,ref:50,base:7,surface:false,own:.2}};
function stageEstimate(S,type,start,days,places,price){const T=STYPES[type],hol=holiday(start),A=alive(S);
 const club=A.filter(h=>!h.owner&&!h.conds.some(c=>COND[c.t].noWork)).length,horseMax=Math.floor(club*1.5/(1-T.own||1));
 const demand=Math.round(T.base*(hol?(hol==='Été'?1.6:1.2):.35)*(.5+S.rep/100)*Math.exp(-(price-T.ref)/T.ref*2)*(type==='cso'&&!S.fac.obstacles?.7:1)*(days>=4?.85:1)*1.0);
 const n=Math.max(0,Math.min(places,demand,horseMax));
 const freeOnly=!S.teach&&!S.staff.some(s=>s.role==='moniteur'&&(s.contract||'salarie')==='salarie'),fl=S.staff.find(s=>s.role==='moniteur'&&s.contract==='freelance');
 const teacherCost=freeOnly&&fl?(fl.rate||FREERATE)*6*days:0;
 return{hol,demand,n,horseMax,club,rev:n*price*days,teacherCost,horses:Math.ceil(n*(1-T.own)/1.5),noTeacher:!hasMoniteur(S)}}
function planStage(S,type,start,days,places,price){const T=STYPES[type];if(!T)return'';const k=daysBetween(S.date,start);
 if(k<7)return'Il faut annoncer un stage au moins 7 jours à l’avance pour remplir les places.';if(k>90)return'Trop loin : 3 mois au maximum.';
 if(!hasMoniteur(S))return'Il faut un moniteur pour encadrer un stage.';
 days=Math.max(1,Math.min(5,days|0));places=Math.max(2,Math.min(20,places|0));price=Math.max(10,price|0);
 const end=addDays(start,days-1);if(S.stages.some(x=>x.status!=='fini'&&x.status!=='annulé'&&!(end<x.start||start>addDays(x.start,x.days-1))))return'Un autre stage a déjà lieu sur ces dates.';
 S.stages.push({id:S.nextId++,type,start,days,places,price,status:'prévu',n:0,sat:70});return''}
function cancelStage(S,id){const x=S.stages.find(z=>z.id===id&&z.status==='prévu');if(!x)return;x.status='annulé';S.rep=clamp(S.rep-.3)}
function runStages(S,d,w,g,arenaOK,teachers,club,L){let fee=0;
 for(const st of S.stages.filter(x=>x.status==='prévu'||x.status==='en cours')){const i=daysBetween(st.start,d);if(i<0||i>=st.days)continue;const T=STYPES[st.type];
  if(i===0){const E=stageEstimate(S,st.type,st.start,st.days,st.places,st.price);st.n=Math.max(0,Math.min(st.places,E.horseMax,E.demand+ri(S,-2,2)));st.status='en cours';
   if(!st.n){st.status='annulé';L(`${T.l} annulé : aucun inscrit.`,'warn');continue}
   pay(S,st.n*st.price*st.days,`${T.l} (${st.n} stagiaires × ${st.days} j)`,'Stages');L(`${T.l} : ${st.n} stagiaires arrivent ce matin.`,'good')}
  const t=teachers[0];
  if(!t){pay(S,-st.n*st.price,`Remboursement d’une journée de stage`,'Stages');st.sat-=15;L(`Stage : aucun moniteur disponible aujourd’hui, journée remboursée.`,'bad')}
  else{if(t.kind==='freelance')fee+=t.rate*6;
   const ok=T.surface?arenaOK:!g.storm&&!g.frozen&&w.rain<8;
   if(!ok){if(T.surface){st.sat-=8;L(`Stage : carrière ${g.why||'impraticable'}, journée de théorie et de soins aux poneys. Les stagiaires sont déçus.`,'warn')}
    else{pay(S,-st.n*st.price,'Randonnée annulée : journée remboursée','Stages');st.sat-=10;L('Randonnée annulée à cause de la météo, journée remboursée.','warn')}}
   else{const need=Math.ceil(st.n*(1-T.own)),pool=club.filter(h=>h.uses<2&&h.fatigue<80).sort((a,b)=>a.fatigue-b.fatigue);let k=0;
    for(let j=0;j<need&&pool.length;j++){const h=pool[j%pool.length];if(j>=pool.length*1.5)break;h.uses+=j<pool.length?2:1;h.work+=2;h.fatigue=clamp(h.fatigue+12);h.fitness=clamp(h.fitness+.5*(1-h.fitness/100));k++;
     if(rnd(S)<.004+(w.wind>45?.01:0)+(h.fatigue>70?.01:0)){S.stats.falls++;st.sat-=6;L(`Chute pendant le stage sur ${h.name}.`,'bad')}}
    if(k<need){st.sat-=5;L(`Stage : seulement ${k} chevaux pour ${need} stagiaires à cheval.`,'warn')}
    st.sat+=2*t.q+(T.surface&&g.out&&!S.fac.maneges.length&&(w.rain>3||w.tmax>32||w.tmax<3)?-2:0)}}
  if(i===st.days-1){st.status='fini';st.sat=clamp(st.sat);const dr=Math.max(-1.5,Math.min(2,(st.sat-60)/15));S.rep=clamp(S.rep+dr);
   let txt=`${T.l} terminé : satisfaction ${Math.round(st.sat)} / 100.`;
   if(T.exam&&t){const pr=Math.max(.3,Math.min(.95,.55+(t.q-.8)+(st.sat-60)/100));let ok=0;for(let j=0;j<st.n;j++)if(rnd(S)<pr)ok++;st.exam=ok;S.rep=clamp(S.rep+ok/st.n-.5);txt+=` ${ok} sur ${st.n} obtiennent leur Galop.`}
   if(st.sat>70){const rs=S.reprises.filter(R=>R.lvl===T.lvl&&R.size<R.cap);let nw=ri(S,0,Math.ceil(st.n/7));let added=0;for(const R of rs){while(nw>0&&R.size<R.cap){R.size++;nw--;added++}}if(added)txt+=` ${added} stagiaire(s) s’inscrivent à l’année.`}
   L(txt,st.sat>=60?'good':'warn')}}
 if(fee)pay(S,-fee,'Moniteur freelance — stage','Moniteurs freelance')}

const horseValue=h=>Math.max(800,Math.round((1500+h.cso*45+h.dress*45-Math.max(0,h.age-12)*350-(h.health<60?1500:0))/100)*100);
const ownerPrice=(S,h,r)=>(S.price[h.housing]||0)+(r&&r.travail?S.price.travail:0);
function occupancy(S){const A=alive(S),o={box:A.filter(h=>h.housing==='box').length,stab:{},pre:{}};
 for(const s of S.fac.stabs)o.stab[s.id]=A.filter(h=>h.housing==='stab'&&h.stab===s.id).length;
 for(const p of S.fac.parcels)o.pre[p.id]=A.filter(h=>h.housing==='pre'&&horseParcel(S,h)===p).length;return o}
function freePlace(S,kind){const o=occupancy(S);
 if(kind==='box')return o.box<S.fac.boxes?{housing:'box',parcel:defaultTurnout(S)}:null;
 if(kind==='stab'){const s=S.fac.stabs.find(s=>o.stab[s.id]<s.cap);return s?{housing:'stab',stab:s.id}:null}
 const ps=S.fac.parcels.filter(p=>p.type!=='hiver').map(p=>({p,free:p.ha*PTYPE[p.type].cap-o.pre[p.id]})).filter(x=>x.free>=1).sort((a,b)=>b.free-a.free);
 return ps.length?{housing:'pre',parcel:ps[0].p.id}:null}
const defaultTurnout=S=>(S.fac.parcels.find(p=>p.type==='paddock')||S.fac.parcels.find(p=>p.type==='pre')||S.fac.parcels[0]||{}).id||null;

/* ---------- Boxes : un box précis par cheval ---------- */
const BIGKG=560;
function mkBoxList(n){const out=[],half=Math.ceil(n/2);
 for(let i=0;i<n;i++){const row=i<half?'A':'B';out.push({id:row+(i+1),big:i%3===1||i===half,pad:i===0,inf:i===half&&n>=6})}return out}
const boxOf=(S,id)=>id?S.fac.bx.find(b=>b.id===id)||null:null;
function boxNeighbors(S,id){const bx=S.fac.bx,i=bx.findIndex(b=>b.id===id),r=[];
 for(const d of[-1,1]){const b=bx[i+d];if(b&&b.id[0]===id[0])r.push(b)}return r}
const boxHorse=(S,id)=>S.horses.find(h=>h.alive&&h.housing==='box'&&h.box===id)||null;
const areRivals=(S,a,b)=>S.rivals.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
function rivalNeighbors(S,h){if(h.housing!=='box'||!h.box)return[];
 return boxNeighbors(S,h.box).map(b=>boxHorse(S,b.id)).filter(g=>g&&areRivals(S,h.id,g.id))}
const needsBig=h=>h.weight>=BIGKG;
const wantsInf=h=>h.conds.some(c=>COND[c.t].box);
function assignBoxes(S){const A=alive(S).filter(h=>h.housing==='box'),taken=new Set();
 for(const h of alive(S)){if(h.housing!=='box')h.box=null}
 for(const h of A){const b=boxOf(S,h.box);if(b&&!taken.has(b.id))taken.add(b.id);else h.box=null}
 for(const h of A.filter(x=>!x.box).sort((a,b)=>b.weight-a.weight)){
  const sc=b=>(wantsInf(h)?(b.inf?0:5):(b.inf?6:0))+(needsBig(h)?(b.big?0:4):(b.big?1:0))+boxNeighbors(S,b.id).filter(n=>{const g=boxHorse(S,n.id);return g&&areRivals(S,h.id,g.id)}).length*8;
  const free=S.fac.bx.filter(b=>!taken.has(b.id)).sort((a,b)=>sc(a)-sc(b));
  if(free.length){h.box=free[0].id;taken.add(h.box)}}}
function setBox(S,hid,bid){const h=S.horses.find(x=>x.id===hid&&x.alive),b=boxOf(S,bid);
 if(!h||h.housing!=='box'||!b)return'';const g=boxHorse(S,bid);if(g===h)return'';
 if(g)g.box=h.box;h.box=bid;return''}
function seedRivals(S,h){const others=S.horses.filter(x=>x.alive&&x!==h&&x.housing==='box');
 if(others.length&&rnd(S)<.12){const g=pick(S,others);S.rivals.push([h.id,g.id])}}
function migrate(S){if(S.v===5){S.fac.bx=mkBoxList(S.fac.boxes);S.rivals=[];
  for(const h of S.horses){h.box=null}assignBoxes(S);
  for(const h of S.horses.filter(x=>x.alive))seedRivals(S,h);S.v=6}return S}

function mkHorse(S,p,start){const race=RACES.find(r=>r[0]===p.race)||(p.race?[p.race,p.weight||500,0]:pick(S,RACES));
 const h=Object.assign({id:S.nextId++,race:race[0],age:ri(S,6,16),sex:pick(S,['Hongre','Jument','Hongre']),weight:race[1]+ri(S,-20,20),owner:null,housing:'box',stab:null,parcel:null,health:96,corp:52,moral:70,fitness:40,fatigue:10,cso:40,dress:35,lam:race[2]===1&&rnd(S)<.5,temper:'calme',shod:true,conds:[],boxDays:0,plan:'normal',disc:'cso',out:true,coat:ri(S,0,8),alive:true},p);
 if(!p.plan&&!h.owner)h.plan='leger';
 if(h.marks==null)h.marks=(h.id*7)%4;
 if(!p.ration)h.ration={foin:Math.round(h.weight*.017*2)/2,gran:h.housing==='box'?1.5:.3};
 const st=start||S.date;
 h.care={farrier:addDays(st,-ri(S,5,45)),vaccin:addDays(st,-ri(S,60,330)),vermif:addDays(st,-ri(S,15,100)),dentist:addDays(st,-ri(S,90,350))};
 S.horses.push(h);if(S.rivals&&h.housing==='box')seedRivals(S,h);return h}
const pname=S=>pick(S,FIRST)+' '+pick(S,LAST);
function marketHorses(S){const used=new Set(S.horses.map(h=>h.name));S.horseMarket=[0,1,2].map(()=>{const race=pick(S,RACES),cso=ri(S,25,65),dress=ri(S,25,60),age=ri(S,5,17);
 let nm=pick(S,HNAMES),t=0;while(used.has(nm)&&t++<20)nm=pick(S,HNAMES);used.add(nm);
 const h={name:nm,coat:ri(S,0,8),marks:ri(S,0,3),race:race[0],weight:race[1]+ri(S,-20,20),age,cso,dress,temper:rnd(S)<.3?'vif':'calme',lam:race[2]===1&&rnd(S)<.5};
 h.price=horseValue(h)+ri(S,-3,6)*100;return h})}

/* ---------- Configurations types ---------- */
function defaultConfig(kind){let n=1;const id=()=>'p'+(n++);
 const base={name:'Écurie du Val',loc:{name:'Saumur',lat:47.26,lon:-0.08},mode:'accel',money:30000,myHours:10,
  fac:{boxes:14,water:false,rond:false,arenas:[{id:'a1',name:'Carrière',size:'20x40',surf:'sable',drain:1}],maneges:[],parking:15,clubhouse:false,obstacles:true,stabs:[],parcels:[]},
  horses:[],reprises:[],eleves:[],staff:[],price:{...BASE},
  charges:{assurance:240,energie:380,entretien:260,emprunt:850,fermage:0},stock:{foin:4500,qual:70,gran:700,paille:3500}};
 const P=(name,ha,type,abri)=>{const p={id:id(),name,ha,type,abri};base.fac.parcels.push(p);return p.id};
 const H=(o)=>base.horses.push(Object.assign({name:'',race:'Selle Français',age:10,sex:'Hongre',weight:540,club:true,owner:{name:'',level:50,travail:false,compet:''},housing:'box',stab:'',parcel:'',shod:true,cso:40,dress:35,temper:'calme',lam:false},o));
 if(kind==='vide'){base.name='Mon écurie';base.fac.boxes=10;base.fac.parking=8;base.fac.obstacles=false;P('Pré',3,'pre',true);base.charges={assurance:180,energie:250,entretien:150,emprunt:0,fermage:0};base.stock={foin:2000,qual:70,gran:300,paille:1500};return base}
 if(kind==='proprio'){base.name='Écurie des Chênes';base.fac.boxes=10;base.fac.arenas=[{id:'a1',name:'Carrière',size:'20x60',surf:'fibre',drain:2}];base.fac.parking=10;base.fac.obstacles=false;base.money=20000;
  const pad=P('Paddocks individuels',1.2,'paddock',false),gp=P('Grand pré',4,'pre',true),hv=P('Paddock d’hiver',.3,'hiver',false);
  const own=[['Opale','Sophie Lemaire','KWPN',9,'Jument',575,58,40,62,true,'CSO'],['Tango','Marc Dubois','Selle Français',12,'Hongre',550,50,45,55,false,''],['Vanille','Claire Petit','Pure race espagnole',8,'Jument',510,30,58,60,true,'Dressage'],['Rocky','Julien Faure','Quarter Horse',14,'Hongre',500,30,35,40,false,''],['Iris','Anne Mercier','Hanovrien',7,'Jument',595,55,52,70,true,'CSO'],['Zéphyr','Luc Martin','Anglo-arabe',16,'Hongre',480,40,38,45,false,'']];
  own.forEach(([name,on,race,age,sex,weight,cso,dress,level,travail,compet])=>H({name,race,age,sex,weight,club:false,owner:{name:on,level,travail,compet},housing:'box',parcel:pad,cso,dress}));
  H({name:'Nougat',race:'Haflinger',age:17,sex:'Hongre',weight:480,club:false,owner:{name:'Martine Leroy',level:35,travail:false,compet:''},housing:'pre',parcel:gp,shod:false,cso:25,dress:28,lam:true});
  H({name:'Saphir',race:'Mérens',age:19,sex:'Hongre',weight:470,club:false,owner:{name:'Paul Bonnet',level:40,travail:false,compet:''},housing:'pre',parcel:gp,shod:false,cso:28,dress:26});
  base.staff=[{role:'palefrenier',name:'Kevin',salary:2150}];base.myHours=10;base.charges={assurance:200,energie:320,entretien:220,emprunt:600,fermage:0};base.stock={foin:3500,qual:70,gran:500,paille:3000};return base}
 const gp=P('Grand pré',4,'pre',true),pb=P('Pré du bas',2.5,'pre',false),pad=P('Paddocks',1,'paddock',false);P('Paddock d’hiver',.3,'hiver',false);
 base.fac.stabs=[{id:'s1',name:'Stabulation des poneys',cap:4,m2:60,parcel:pb}];
 H({name:'Pépite',race:'Connemara',age:12,sex:'Jument',weight:390,housing:'stab',stab:'s1',shod:false,cso:36,dress:32,lam:true});
 H({name:'Tornade',race:'Poney Welsh',age:9,sex:'Jument',weight:330,housing:'stab',stab:'s1',shod:false,cso:34,dress:30,temper:'vif'});
 H({name:'Gamin',race:'Cob normand',age:14,sex:'Hongre',weight:610,housing:'stab',stab:'s1',shod:false,cso:30,dress:30,lam:true});
 H({name:'Uranus',race:'Selle Français',age:16,weight:545,parcel:pad,cso:55,dress:40});
 H({name:'Calypso',race:'Trotteur Français',age:11,sex:'Jument',weight:500,parcel:pad,cso:40,dress:45});
 H({name:'Hermès',race:'Anglo-arabe',age:13,weight:485,parcel:pad,cso:50,dress:38,temper:'vif'});
 H({name:'Quartz du Val',age:8,weight:560,club:false,owner:{name:'Camille Roux',level:68,travail:true,compet:'CSO'},parcel:pad,cso:62,dress:45});
 H({name:'Baya',race:'Pure race espagnole',age:10,sex:'Jument',weight:520,club:false,owner:{name:'Inès Morel',level:60,travail:false,compet:'Dressage'},parcel:pad,cso:30,dress:60});
 H({name:'Nirvana',race:'Haflinger',age:15,sex:'Jument',weight:470,club:false,owner:{name:'Martine Leroy',level:35,travail:false,compet:''},housing:'pre',parcel:gp,shod:false,cso:28,dress:30,lam:true});
 H({name:'Sultan',race:'KWPN',age:7,weight:590,club:false,owner:{name:'Thomas Garnier',level:72,travail:true,compet:'CSO'},parcel:pad,cso:55,dress:40,temper:'vif'});
 H({name:'Ulysse',race:'Anglo-arabe',age:18,weight:480,club:false,owner:{name:'Paul Bonnet',level:40,travail:false,compet:''},housing:'pre',parcel:gp,shod:false,cso:30,dress:28});
 base.eleves=[{name:'Léa (Galop 7)',level:58},{name:'Hugo (Galop 6)',level:50},{name:'Jade (Galop 5)',level:45}];
 base.staff=[{role:'palefrenier',name:'Sophie',salary:2150},{role:'moniteur',contract:'salarie',name:'Julien',salary:2700,rate:40}];base.vacances='maintenir';
 base.reprises=[['Galop 3-4',2,'18 h',1,5],['Baby poney',3,'14 h',0,5],['Galop 1-2',3,'16 h',0,6],['Galop 3-4',3,'18 h',1,5],['Adultes loisir',5,'18 h 30',1,5],['Galop 1-2',6,'10 h',0,6],['Galop 5-7',6,'14 h',2,4]].map(([label,day,hour,lvl,size])=>({label,day,hour,lvl,size,cap:8}));
 return base}

/* ---------- Vérification d'une configuration ---------- */
function checkConfig(c){const err=[],warn=[],F=c.fac,H=c.horses,num=x=>+x||0;
 if(!String(c.name||'').trim())err.push('Donne un nom à ton écurie.');
 if(!c.loc)err.push('Choisis une ville pour la météo.');
 const boxN=H.filter(h=>h.housing==='box').length;if(boxN>num(F.boxes))err.push(`${boxN} chevaux sont au box pour ${num(F.boxes)} boxes.`);
 for(const s of F.stabs){const n=H.filter(h=>h.housing==='stab'&&h.stab===s.id).length;if(n>num(s.cap))err.push(`${s.name} : ${n} chevaux pour ${num(s.cap)} places.`);
  if(n&&num(s.m2)/n<12)warn.push(`${s.name} : ${Math.round(num(s.m2)/n)} m² par cheval. On recommande au moins 12 m² de couchage par cheval, sinon les coups et les tensions se multiplient.`);
  if(!F.parcels.some(p=>p.id===s.parcel))warn.push(`${s.name} n’a pas d’accès extérieur : les chevaux y restent enfermés.`)}
 for(const h of H){const nm=h.name||'Un cheval sans nom';
  if(h.housing==='stab'&&!F.stabs.some(s=>s.id===h.stab))err.push(`${nm} est en stabulation, mais laquelle ?`);
  if(h.housing==='pre'&&!F.parcels.some(p=>p.id===h.parcel))err.push(`${nm} vit au pré, mais dans quelle parcelle ?`);
  if(!String(h.name||'').trim())err.push('Un cheval n’a pas de nom.');
  if(!h.club&&!String(h.owner?.name||'').trim())warn.push(`${nm} n’a pas de nom de propriétaire.`)}
 for(const p of F.parcels){const res=H.filter(h=>h.housing==='pre'&&h.parcel===p.id).length,cap=num(p.ha)*PTYPE[p.type].cap;
  if(res>cap+.01)warn.push(`${p.name} : ${res} chevaux à l’année sur ${num(p.ha)} ha, c’est trop (repère : ${Math.floor(cap)}). Le sol va se dégrader vite.`);
  if(num(p.ha)<=0)err.push(`${p.name} n’a pas de surface.`)}
 const noOut=H.filter(h=>h.housing==='box'&&!F.parcels.some(p=>p.id===h.parcel)).length;if(noOut)warn.push(`${noOut} cheval(aux) au box n’ont aucune sortie prévue : moral en baisse et risque de coliques.`);
 const club=H.filter(h=>h.club).length,hasMon=!!c.teach||c.staff.some(s=>s.role==='moniteur');
 if(c.staff.some(s=>s.role==='moniteur'&&s.contract==='apprenti')&&!c.teach&&!c.staff.some(s=>s.role==='moniteur'&&(s.contract||'salarie')==='salarie'))warn.push('Ton apprenti n’a pas de tuteur (moniteur salarié ou toi) : il ne pourra pas enseigner seul.');
 if(c.reprises.length){if(!hasMon)warn.push('Il y a des reprises mais aucun moniteur : elles seront annulées.');
  if(!F.arenas.length&&!F.maneges.length)err.push('Il y a des reprises mais ni carrière ni manège.');
  for(let d=0;d<7;d++){const n=c.reprises.filter(R=>+R.day===d).reduce((a,R)=>a+num(R.size),0);if(n>club*3)warn.push(`Le ${DOW[d]}, ${n} élèves pour ${club} chevaux de club : il en faudrait au moins ${Math.ceil(n/3)} (3 reprises par jour au maximum).`)}
  const cap=Math.max(0,...F.arenas.map(a=>dims(a.size).cap),...F.maneges.map(a=>dims(a.size).cap)),big=c.reprises.filter(R=>num(R.size)>cap);if(big.length)warn.push(`${big.length} reprise(s) dépassent ce que la surface de travail accueille (${cap} cavaliers).`)}
 const needP=Math.ceil(H.filter(h=>!h.club).length*.4+Math.max(0,...c.reprises.map(R=>num(R.size)))*.8+2);if(num(F.parking)<needP)warn.push(`Parking de ${num(F.parking)} places : il en faudrait environ ${needP} aux heures de pointe. Les clients s’agacent.`);
 if(F.arenas.some(a=>a.surf==='herbe')&&!F.arenas.some(a=>a.surf!=='herbe')&&!F.maneges.length&&c.reprises.length)warn.push('Ta seule carrière est en herbe : pas de cours de novembre à mars.');
 {const care=H.reduce((a,h)=>a+(h.housing==='box'?HRS.box+(h.parcel?HRS.turn:0):h.housing==='stab'?HRS.stab:HRS.pre+.05),0)*7,teach=c.reprises.length*HRS.lesson,train=H.filter(h=>!h.club&&h.owner.travail).length*HRS.train*6+H.filter(h=>h.club).length*HRS.train*2,other=(HRS.admin+H.filter(h=>!h.club).length*HRS.client+F.arenas.length*HRS.arena+F.maneges.length*HRS.manege+F.parcels.reduce((x,p)=>x+num(p.ha),0)*HRS.ha)*7;
  const need=care+teach+train+other,staffH=c.staff.reduce((a,s)=>a+(s.role==='moniteur'&&s.contract==='freelance'?0:s.contract==='apprenti'?35*2/3:35),0),fl=c.staff.some(s=>s.contract==='freelance'),me=need-staffH-(fl?teach:0);
  c._work={need:Math.round(need),staffH:Math.round(staffH),me:Math.round(Math.max(0,me))};
  if(me>(num(c.myHours)||10)*7)err.push(`Il faut environ ${Math.round(need)} h de travail par semaine, ton équipe en fournit ${Math.round(staffH)} : il te resterait ${Math.round(me)} h par semaine, plus que ce que tu acceptes de faire (${(num(c.myHours)||10)*7} h). Embauche ou réduis l’activité.`);
  else if(me>55)warn.push(`Il te resterait environ ${Math.round(me)} h de travail par semaine : tenable un temps, mais tu vas t’épuiser.`);
  if(!c.teach&&teach&&!c.staff.some(s=>s.role==='moniteur'))err.push('Il y a des reprises mais personne pour les donner.')}
 /* budget mensuel estimé */
 const P=c.price,rec=[],dep=[];
 const pens=H.filter(h=>!h.club).reduce((a,h)=>a+num(P[h.housing])+(h.owner.travail?num(P.travail):0),0);if(pens)rec.push(['Pensions',pens]);
 const el=c.reprises.reduce((a,R)=>a+num(R.size),0);if(el)rec.push([`Forfaits cours (${el} élèves)`,el*num(P.forfait)]);
 const sal=c.staff.filter(s=>s.contract!=='freelance').reduce((a,s)=>a+num(s.salary),0);if(sal)dep.push(['Salaires',sal]);
 const fl=c.staff.find(s=>s.role==='moniteur'&&s.contract==='freelance');if(fl&&!c.teach&&!c.staff.some(s=>s.role==='moniteur'&&(s.contract||'salarie')==='salarie')){const h=c.reprises.length*52/12*(c.vacances==='suspendre'?.75:1);dep.push([`Moniteur freelance (${Math.round(h)} h de cours)`,h*(num(fl.rate)||FREERATE)])}
 const ch=c.charges;dep.push(['Assurances',num(ch.assurance)],['Eau et électricité',num(ch.energie)+F.maneges.length*120],['Entretien',num(ch.entretien)]);if(num(ch.emprunt))dep.push(['Emprunts',num(ch.emprunt)]);if(num(ch.fermage))dep.push(['Fermage et loyers',num(ch.fermage)]);
 const feed=H.reduce((a,h)=>a+(num(h.weight)*.017*.16+(h.housing==='box'?1.5:.3)*.52+(h.housing==='box'?5.5*.1:h.housing==='stab'?4.5*.1:0))*30.4,0);dep.push(['Alimentation et litière',feed]);
 const care=H.filter(h=>h.club).reduce((a,h)=>a+(h.shod?95*30.4/49:45*30.4/63)+(75+95+66)/12+25,0);if(care)dep.push(['Soins des chevaux de club',care]);
 const R=rec.reduce((a,x)=>a+x[1],0),D=dep.reduce((a,x)=>a+x[1],0);
 return{err,warn,rec,dep,R,D}}

/* ---------- Nouvelle partie ---------- */
function newGame(cfg){const o=JSON.parse(JSON.stringify(cfg)),F=o.fac,num=x=>+x||0;
 const S={v:6,rivals:[],teach:!!o.teach,myMax:Math.max(4,Math.min(16,num(o.myHours)||10)),me:{fat:20,sick:0,wh:0},stages:[],name:String(o.name).trim().slice(0,40),loc:o.loc,mode:o.mode,seed:(o.seed??(Date.now()%2147483647))|0,start:o.start,date:o.start,money:num(o.money),rep:50,self:num(o.self),
  wx:{days:{},anom:0,wet:false,last:null,real:false,note:''},
  fac:{boxes:num(F.boxes),bx:mkBoxList(num(F.boxes)),water:!!F.water,rond:!!F.rond,arenas:F.arenas.map(a=>({id:a.id,name:a.name||'Carrière',size:a.size,surf:a.surf||'sable',drain:num(a.drain)||1})),maneges:F.maneges.map(a=>({id:a.id,name:a.name||'Manège',size:a.size})),parking:num(F.parking),clubhouse:!!F.clubhouse,obstacles:!!F.obstacles,works:[],
   stabs:F.stabs.map(s=>({id:s.id,name:s.name||'Stabulation',cap:num(s.cap),m2:num(s.m2),parcel:s.parcel||null})),
   parcels:F.parcels.map(p=>({id:p.id,name:p.name||'Pré',ha:Math.max(.05,num(p.ha)),type:p.type,abri:!!p.abri,open:true,grass:p.type==='hiver'?0:p.type==='paddock'?25:45,damage:p.type==='hiver'?0:15,mud:30,regUntil:null}))},
  ground:{soil:45,aw:Object.fromEntries(F.arenas.map(a=>[a.id,30])),frozen:false,sugar:'faible'},hosted:[],policy:{sortie:'auto',vacances:o.vacances==='suspendre'?'suspendre':'maintenir'},price:{...BASE,...o.price},charges:{...o.charges},
  stock:{foin:{q:num(o.stock.foin),qual:num(o.stock.qual)||70},gran:{q:num(o.stock.gran)},paille:{q:num(o.stock.paille)}},orders:[],market:{foin:1},
  horses:[],riders:[],reprises:[],staff:[],prospects:[],events:{},engag:[],results:[],horseMarket:[],
  ledger:[],hist:[],log:[],cons:{foin:[],gran:[],paille:[]},loans:[],nextId:1,stats:{falls:0,cancel:0,deaths:0,podiums:0},over:null,yday:null};
 for(const k in S.price)S.price[k]=num(S.price[k]);for(const k in S.charges)S.charges[k]=num(S.charges[k]);
 for(const c of o.horses){let owner=null;
  if(!c.club){const r={id:S.nextId++,kind:'proprio',name:(c.owner.name||'Propriétaire').trim(),level:num(c.owner.level)||50,sat:66,travail:!!c.owner.travail,inj:0,compet:c.owner.compet||''};S.riders.push(r);owner=r.id}
  const h=mkHorse(S,{name:(c.name||'Sans nom').trim(),race:c.race,age:num(c.age)||10,sex:c.sex||'Hongre',weight:num(c.weight)||500,owner,housing:c.housing,stab:c.stab||null,parcel:c.parcel||null,shod:!!c.shod,cso:clamp(num(c.cso)),dress:clamp(num(c.dress)),temper:c.temper||'calme',lam:!!c.lam,disc:num(c.dress)>num(c.cso)?'dress':'cso',coat:c.coat!=null&&c.coat!==''?+c.coat:(S.horses.length*3)%9,marks:c.marks!=null&&c.marks!==''?+c.marks:undefined,plan:owner?'normal':'leger'},o.start);
  if(owner)rider(S,owner).horse=h.id}
 for(const e of o.eleves||[])S.riders.push({id:S.nextId++,kind:'eleve',name:e.name||'Élève',level:clamp(num(e.level)),sat:62,inj:0});
 for(const s of o.staff||[]){const st={off:s.off!=null&&s.off!==''?num(s.off):(s.role==='palefrenier'?0:1),leave:[],leaveLeft:30,fat:20,sick:0,wh:0,id:S.nextId++,role:s.role,name:(s.name||'').trim()||(s.role==='moniteur'?(s.contract==='freelance'?'Moniteur freelance':s.contract==='apprenti'?'Apprenti':'Moniteur'):'Palefrenier'),salary:num(s.salary)};S.staff.push(st);
  if(s.role==='moniteur'){st.contract=s.contract||'salarie';st.rate=num(s.rate)||FREERATE;if(st.contract==='freelance')st.salary=0;S.riders.push({id:S.nextId++,kind:'moniteur',staff:st.id,name:`${st.name} (${st.contract==='apprenti'?'apprenti':'moniteur'})`,level:st.contract==='apprenti'?62:78,sat:70,inj:0})}}
 for(const R of o.reprises||[])S.reprises.push({id:S.nextId++,label:R.label||'Reprise',day:num(R.day),hour:R.hour||'',lvl:num(R.lvl),size:num(R.size),cap:Math.max(num(R.cap),num(R.size)),sat:62});
 S.layout=o.layout?JSON.parse(JSON.stringify(o.layout)):{};
 assignBoxes(S);marketHorses(S);ensureEvents(S);
 const nc=S.horses.filter(h=>!h.owner).length,np=S.riders.filter(r=>r.kind==='proprio').length,ne=S.reprises.reduce((a,R)=>a+R.size,0);
 S.log.unshift({d:S.date,t:`Bienvenue à ${S.name} ! ${S.horses.length} chevaux (${nc} de club, ${np} de propriétaires)${ne?` et ${ne} élèves`:''} comptent sur toi.`,k:'good'});
 return S}

/* ---------- Concours ---------- */
function ensureEvents(S){for(let i=1;i<=35;i++){const d=addDays(S.date,i),wd=dow(d);
  if((wd===6||wd===0)&&!S.events[d]){const n=rnd(S)<.5?1:2,arr=[];
   for(let k=0;k<n;k++){const disc=rnd(S)<.6?'cso':'dress',lo=ri(S,0,3);arr.push({id:S.nextId++,d,disc,place:pick(S,PLACES),km:ri(S,15,140),lv:[...new Set([lo,lo+1,lo+2,Math.min(6,lo+3)])]})}
   S.events[d]=arr}}
 for(const k in S.events)if(k<addDays(S.date,-1))delete S.events[k]}
function compEstimate(h,r,disc,lv){const L=LV[lv],hs=h[disc],form=h.fitness*.6+(100-h.fatigue)*.25+h.moral*.15;
 const perf=.42*hs+.33*r.level+.25*form,margin=perf-L.diff;
 let inj=.01+(h.fitness<L.diff-12?.04:0)+(h.fatigue>55?.04:0)+(L.diff-hs>12?.03:0)+(h.age>16?.01:0);if(disc==='dress')inj*=.5;
 return{perf,margin,inj,label:margin>8?'Prêt':margin>-3?'Juste':'Pas prêt'}}
function engage(S,evId,lv,hid,rid){const ev=Object.values(S.events).flat().find(e=>e.id===evId);if(!ev)return'Épreuve introuvable.';
 if(ev.d<=S.date)return'Trop tard : les engagements ferment la veille.';
 const h=S.horses.find(x=>x.id===hid),r=rider(S,rid);if(!h||!r)return'Choisis un cheval et un cavalier.';
 if(S.engag.some(e=>e.d===ev.d&&(e.h===hid||e.r===rid)))return'Ce cheval ou ce cavalier est déjà engagé ce jour-là.';
 if(h.owner&&r.id!==h.owner&&r.kind!=='moniteur')return'Un cheval de propriétaire ne peut être monté que par sa propriétaire ou le moniteur.';
 if(!h.owner&&r.kind==='proprio')return'Les propriétaires montent leur propre cheval.';
 const L=LV[lv];if(!h.owner)pay(S,-L.fee,`Engagement ${L.n} — ${h.name}`,'Concours');
 S.engag.push({id:S.nextId++,ev:evId,d:ev.d,lv,h:hid,r:rid});return''}
function resolveComps(S,d,w,L){const todays=S.engag.filter(e=>e.d===d);if(!todays.length)return;const done=new Set();
 for(const e of todays){const ev=(S.events[d]||[]).find(x=>x.id===e.ev),h=S.horses.find(x=>x.id===e.h&&x.alive),r=rider(S,e.r),Lv=LV[e.lv];
  if(!ev||!h||!r)continue;
  if(!done.has(ev.id)){done.add(ev.id);pay(S,-Math.round(ev.km*2*1.1),`Transport camion — ${ev.place}`,'Concours')}
  h.competing=true;const res={d,place:ev.place,disc:ev.disc,lvl:Lv.n,h:h.name,r:r.name,txt:'',k:'info'};
  if(h.conds.some(c=>COND[c.t].noWork)){res.txt='Forfait : cheval indisponible.';res.k='warn'}
  else if(careOverdue(S,h,'vaccin')){res.txt='Refusé au contrôle : vaccins pas à jour.';res.k='bad';S.rep=clamp(S.rep-1)}
  else if(r.inj>0){res.txt='Forfait : cavalier blessé.';res.k='warn'}
  else{const est=compEstimate(h,r,ev.disc,e.lv);let perf=est.perf+gauss(S)*7;if(ev.disc==='cso'&&w.rain>8)perf-=4;if(w.tmax>30)perf-=3;const m=perf-Lv.diff;
   const inj=est.inj+(w.rain>10&&ev.disc==='cso'?.02:0);
   if(m>12){const pl=m>22?1:m>17?2:3;res.txt=pl===1?'Victoire !':`${pl}e place !`;res.k='good';S.stats.podiums++;S.rep=clamp(S.rep+Lv.rep);
    const prize=Lv.prize*[1,.6,.4][pl-1];if(prize){if(h.owner)res.txt+=` ${eur(prize)} de gains pour la propriétaire.`;else{pay(S,prize,`Gains concours — ${h.name}`,'Concours');res.txt+=` Gains : ${eur(prize)}.`}}r.sat=clamp(r.sat+12)}
   else if(m>4){res.txt=ev.disc==='cso'?'Sans faute, classé.':'Bonne reprise, classé.';res.k='good';S.rep=clamp(S.rep+Lv.rep*.3);r.sat=clamp(r.sat+5)}
   else if(m>-6){res.txt=ev.disc==='cso'?'Quelques barres, non classé.':'Reprise moyenne, non classé.';r.sat=clamp(r.sat-3)}
   else{res.txt=ev.disc==='cso'?'Éliminé : refus répétés.':'Reprise ratée, abandon.';res.k='bad';S.rep=clamp(S.rep-.5);r.sat=clamp(r.sat-8);
    if(rnd(S)<.12){r.inj=ri(S,10,30);S.stats.falls++;res.txt+=` Chute : ${r.name} arrêté(e) ${r.inj} jours.`}}
   if(rnd(S)<inj){addCond(S,h,ev.disc==='cso'&&rnd(S)<.7?'tendinite':pick(S,['abces','plaie','tendinite']),'effort en concours au-delà de sa préparation',L);res.txt+=' Le cheval s’est blessé.';res.k='bad'}
   h.fatigue=clamp(h.fatigue+22);h[ev.disc]=clamp(h[ev.disc]+1.2);h.moral=clamp(h.moral+(m>4?4:-3));r.level=Math.min(95,r.level+.3);
   if(h.owner){const o=rider(S,h.owner);if(o&&o!==r)o.sat=clamp(o.sat+(m>4?6:-4));if(hasMoniteur(S))pay(S,60,`Coaching concours — ${h.name}`,'Concours')}}
  S.results.unshift(res);if(S.results.length>80)S.results.length=80;
  L(`Concours à ${ev.place} (${Lv.n} ${ev.disc==='cso'?'CSO':'dressage'}) — ${h.name} et ${r.name} : ${res.txt}`,res.k)}
 S.engag=S.engag.filter(e=>e.d!==d)}

/* ---------- Santé ---------- */
function addCond(S,h,t,why,L){const D=COND[t];h.conds.push({t,left:ri(S,D.days[0],D.days[1]),treated:false,age:0,why});h.health=clamp(h.health-D.hit);
 L(`${h.name} : ${D.l.toLowerCase()}${why?` (${why})`:''}. Appelle le vétérinaire.`,'bad')}
function treat(S,hid,ci){const h=S.horses.find(x=>x.id===hid),c=h&&h.conds[ci];if(!c||c.treated)return;const D=COND[c.t];c.treated=true;
 if(h.owner){const o=rider(S,h.owner);S.log.unshift({d:S.date,t:`Vétérinaire pour ${h.name} (${D.l.toLowerCase()}) : ${eur(D.vet)} refacturés à ${o?o.name:'la propriétaire'}.`,k:'info'});if(o)o.sat=clamp(o.sat+(c.age===0?3:0))}
 else pay(S,-D.vet,`Vétérinaire — ${h.name} (${D.l.toLowerCase()})`,'Vétérinaire')}
function doCare(S,hid,k){const h=S.horses.find(x=>x.id===hid);if(!h)return;const C=CARE[k],p=C.p(h);h.care[k]=S.date;
 if(h.owner){const o=rider(S,h.owner);if(o)o.sat=clamp(o.sat+1);S.log.unshift({d:S.date,t:`${C.l} pour ${h.name} : ${eur(p)} refacturés à ${o?o.name:'la propriétaire'}.`,k:'info'})}
 else pay(S,-p,`${C.l} — ${h.name}`,'Soins courants')}
function careAll(S){for(const h of alive(S))for(const k in CARE)if(careLeft(S,h,k)<0)doCare(S,h.id,k)}
function osteo(S,hid){const h=S.horses.find(x=>x.id===hid);if(!h)return;h.fatigue=clamp(h.fatigue-20);h.moral=clamp(h.moral+8);
 if(h.owner)S.log.unshift({d:S.date,t:`Ostéopathe pour ${h.name} : 70 € refacturés.`,k:'info'});else pay(S,-70,`Ostéopathe — ${h.name}`,'Soins courants')}

/* ---------- Actions de gestion ---------- */
function order(S,item,q,grade){q=Math.max(100,Math.round(q));let p,qual=null;
 if(item==='foin'){const g=ITEMS.foin.grades[grade]||ITEMS.foin.grades.std;p=g.p*S.market.foin;qual=g.q}else p=ITEMS[item].p*(item==='paille'?S.market.foin:1);
 const delay=ITEMS[item].delay+(rnd(S)<.15?2:0),cost=q*p;pay(S,-cost,`Commande ${fmtKg(q)} de ${ITEMS[item].label}`,'Alimentation');
 S.orders.push({item,q,qual,d:addDays(S.date,delay)});return`Livraison prévue le ${DOW[dow(addDays(S.date,delay))]} (${delay} jours).`}
const regSeason=S=>[3,4,9,10].includes(mon(S.date));
const INV={
 arena2040:{l:'Nouvelle carrière 20 × 40 m (sable)',c:28000,ok:()=>true,run:S=>{S.fac.works.push({kind:'arena',size:'20x40',surf:'sable',ready:addDays(S.date,30)})},d:'30 jours de travaux.'},
 arena4060:{l:'Grande carrière 40 × 60 m (sable)',c:52000,ok:()=>true,run:S=>{S.fac.works.push({kind:'arena',size:'40x60',surf:'sable',ready:addDays(S.date,45)})},d:'45 jours de travaux. Indispensable pour accueillir un CSO.'},
 manege2040:{l:'Manège couvert 20 × 40 m',c:95000,ok:()=>true,run:S=>{S.fac.works.push({kind:'manege',size:'20x40',surf:'sable',ready:addDays(S.date,75)})},d:'Fini les annulations météo. 75 jours de travaux, +120 €/mois d’électricité.'},
 manege2060:{l:'Manège couvert 20 × 60 m',c:135000,ok:()=>true,run:S=>{S.fac.works.push({kind:'manege',size:'20x60',surf:'sable',ready:addDays(S.date,90)})},d:'Rectangle de dressage complet à l’abri. 90 jours de travaux, +120 €/mois.'},
 parking:{l:'Agrandir le parking (+10 places)',c:6000,ok:()=>true,run:S=>{S.fac.parking+=10},d:'Plus de clients aux heures de pointe, plus d’engagés en concours.'},
 clubhouse:{l:'Club-house et buvette',c:35000,ok:S=>!S.fac.clubhouse,run:S=>{S.fac.clubhouse=true},d:'Les clients restent, la buvette rapporte trois fois plus les jours de concours.'},
 obstacles:{l:'Parc d’obstacles de concours',c:12000,ok:S=>!S.fac.obstacles,run:S=>{S.fac.obstacles=true},d:'Plus besoin d’en louer pour organiser un CSO.'},
 rond:{l:'Rond de longe',c:4500,ok:S=>!S.fac.rond,run:S=>{S.fac.rond=true},d:'Permet un travail léger à normal quand la carrière est fermée (sauf gel et orage).'},
 boxes:{l:'Deux boxes supplémentaires',c:7500,ok:()=>true,run:S=>{const r=S.fac.bx[S.fac.bx.length-1].id[0];for(let i=0;i<2;i++)S.fac.bx.push({id:r+(S.fac.bx.length+1),big:i===0,pad:false,inf:false});S.fac.boxes+=2},d:'Plus de place pour des pensions au box.'},
 stab:{l:'Stabulation de 6 places (90 m²)',c:16000,ok:S=>S.fac.parcels.length>0,run:S=>{S.fac.stabs.push({id:'s'+S.nextId++,name:`Stabulation ${S.fac.stabs.length+1}`,cap:6,m2:90,parcel:defaultTurnout(S)})},d:'Vie en groupe avec accès à une parcelle : excellent pour le moral, moins de paille qu’au box.'},
 water:{l:'Abreuvoirs antigel',c:1800,ok:S=>!S.fac.water,run:S=>{S.fac.water=true},d:'L’eau ne gèle plus : moins de coliques par grand froid.'},
 land:{l:'Louer 2 ha de pré',c:300,ok:()=>true,run:S=>{S.fac.parcels.push({id:'p'+S.nextId++,name:`Pré loué ${S.fac.parcels.filter(p=>p.name.startsWith('Pré loué')).length+1}`,ha:2,type:'pre',abri:false,open:true,grass:40,damage:10,mud:30,regUntil:null});S.charges.fermage=(S.charges.fermage||0)+80},d:'Frais de bail 300 €, puis 80 € de fermage par mois.'}};
function arenaWork(S,id,kind){const a=S.fac.arenas.find(x=>x.id===id);if(!a||a.surf==='herbe')return'Pas possible sur cette carrière.';const m2=dims(a.size).m2;
 if(kind==='drain'){if(a.drain>=3)return'Drainage déjà au maximum.';const c=Math.round((4000+6*m2)/100)*100;pay(S,-c,`Drainage — ${a.name}`,'Investissements');a.drain++;S.ground.aw[a.id]=Math.max(0,(S.ground.aw[a.id]||0)-20);return''}
 if(a.surf==='fibre')return'Déjà en sable fibré.';const c=Math.round(10*m2/100)*100;pay(S,-c,`Sable fibré — ${a.name}`,'Investissements');a.surf='fibre';return''}
const arenaWorkCost=(a,kind)=>{const m2=dims(a.size).m2;return kind==='drain'?Math.round((4000+6*m2)/100)*100:Math.round(10*m2/100)*100};
function invest(S,k){const I=INV[k];if(!I||!I.ok(S))return'Pas possible pour le moment.';pay(S,-I.c,I.l,'Investissements');I.run(S);assignBoxes(S);return''}
const dupCost=p=>Math.round((600+800*p.ha)/100)*100;
function dupName(S,name){const base=String(name).replace(/ \(copie( \d+)?\)$/,'');let n=1,nm;do{nm=base+' (copie'+(n>1?' '+n:'')+')';n++}while(S.fac.parcels.some(p=>p.name===nm));return nm}
function duplicateParcel(S,pid){const p=parcel(S,pid);if(!p)return'';const c=dupCost(p);if(S.money<c)return'Pas assez de trésorerie pour clôturer une parcelle de plus.';
 pay(S,-c,`Clôtures — copie de ${p.name}`,'Investissements');
 S.fac.parcels.push({id:'p'+S.nextId++,name:dupName(S,p.name),ha:p.ha,type:p.type,abri:p.abri,open:true,grass:p.type==='hiver'?0:p.type==='paddock'?25:45,damage:p.type==='hiver'?0:10,mud:30,regUntil:null});return''}
/* ---------- Semaine d’un cheval et frise du jour ---------- */
const PLANTXT={leger:'Balade ou longe',normal:'Travail 45 min',intensif:'Travail 1 h'};
function horseWeek(S,h){const fc=forecast(S,7),o=h.owner?rider(S,h.owner):null,home=horseParcel(S,h);
 return fc.map(({d,w,g,ok})=>{const wd=dow(d),bad=g.storm||w.rain>20||(g.frozen&&w.tmax<-3)||w.tmax>34,rest=h.conds.some(c=>COND[c.t].noWork),boxedC=h.conds.some(c=>COND[c.t].box);
  const eng=S.engag.find(e=>e.d===d&&e.h===h.id);
  let out;if(boxedC)out='Au box (soins)';else if(h.housing==='pre'||h.housing==='stab')out=home?'Dehors':'Au box';
  else if(!home||!home.open||S.policy.sortie==='jamais')out='Au box';else out=S.policy.sortie==='toujours'||!bad?'Dehors':'Au box (météo)';
  let work;if(eng)work='Concours '+LV[eng.lv]?.n;else if(rest)work='Soins';else if(h.plan==='repos')work='Repos';
  else if(!ok&&!S.fac.rond)work='Repos (carrière fermée)';
  else{const R=!h.owner&&S.reprises.find(r=>r.day===wd&&r.size>0&&!(holiday(d)&&S.policy.vacances==='suspendre'));
   work=R?'Reprise '+(R.label||'')+(R.hour?' à '+R.hour:''):o&&!o.travail?'Monté par '+o.name:PLANTXT[h.plan]||'Repos'}
  return{d,out,work}})}
function todayPlan(S){const d=S.date,wd=dow(d),T=dayTasks(S,d),seg=[{a:6,b:9,t:'Soins et repas',k:'care'},{a:9,b:10,t:'Sorties',k:'out'}];
 if(S.hosted.some(x=>x.d===d&&x.status==='prévu'))seg.push({a:8,b:19,t:'Concours organisé',k:'event'});
 else{if(T.train>0)seg.push({a:10,b:12,t:`Travail (${Math.round(T.train/HRS.train)} chevaux)`,k:'train'});
  if(T.stage)seg.push({a:9,b:16,t:'Stage de vacances',k:'event'});
  for(const R of S.reprises.filter(r=>r.day===wd&&r.size>0)){const a=parseInt(R.hour)||14;seg.push({a,b:a+1.25,t:R.label||'Reprise',k:'lesson'})}}
 seg.push({a:17,b:19,t:'Rentrée, soins',k:'care'});return seg.sort((x,y)=>x.a-y.a)}
function regarnir(S,pid){const p=parcel(S,pid);if(!p||p.type==='hiver'||p.regUntil)return'Pas possible sur cette parcelle.';if(!regSeason(S))return'On ressème en mars-avril ou en septembre-octobre.';
 const c=Math.round(400*p.ha);pay(S,-c,`Hersage et regarnissage — ${p.name}`,'Investissements');p.damage=Math.max(0,p.damage-50);p.open=false;p.regUntil=addDays(S.date,21);return''}
function loan(S){if(S.loans.length>=2)return'La banque refuse un troisième prêt.';S.money+=50000;S.ledger.unshift({d:S.date,amt:50000,label:'Prêt bancaire sur 10 ans',cat:'Emprunts'});S.loans.push({label:'Prêt 50 000 €',m:510,left:120});return''}
function hire(S,role,contract){const n=S.staff.filter(s=>s.role===role).length;if(n>=5)return'Équipe déjà complète.';contract=contract||'salarie';
 if(role==='moniteur'&&contract==='apprenti'&&!S.teach&&!S.staff.some(s=>s.role==='moniteur'&&(s.contract||'salarie')==='salarie'))return'Un apprenti a besoin d’un tuteur : un moniteur salarié, ou toi si tu enseignes.';
 const s={off:role==='palefrenier'?0:1,leave:[],leaveLeft:30,fat:20,sick:0,wh:0,id:S.nextId++,role,contract:role==='moniteur'?contract:undefined,name:pick(S,FIRST),salary:role==='moniteur'?{salarie:2700,freelance:0,apprenti:1100}[contract]:2150,rate:FREERATE};S.staff.push(s);
 if(role==='moniteur')S.riders.push({id:S.nextId++,kind:'moniteur',staff:s.id,name:`${s.name} (${contract==='apprenti'?'apprenti':'moniteur'})`,level:contract==='apprenti'?62:ri(S,70,82),sat:70,inj:0});return''}
function fire(S,id){const s=S.staff.find(x=>x.id===id);if(!s)return;if(s.salary)pay(S,-s.salary,`Indemnité de départ — ${s.name}`,'Salaires');
 S.staff=S.staff.filter(x=>x!==s);S.riders=S.riders.filter(r=>r.staff!==id)}
function buyHorse(S,i){const m=S.horseMarket[i];if(!m)return'';const pl=freePlace(S,'box')||freePlace(S,'stab')||freePlace(S,'pre');if(!pl)return'Plus aucune place pour un cheval.';
 pay(S,-m.price,`Achat de ${m.name}`,'Investissements');const h=mkHorse(S,{...m,...pl,shod:pl.housing==='box',health:92,moral:60,fitness:35});
 h.care.vaccin=addDays(S.date,-ri(S,30,200));S.horseMarket.splice(i,1);assignBoxes(S);return''}
function sellHorse(S,hid){const h=S.horses.find(x=>x.id===hid);if(!h||h.owner)return;const v=horseValue(h);pay(S,v,`Vente de ${h.name}`,'Investissements');
 S.horses=S.horses.filter(x=>x!==h);S.engag=S.engag.filter(e=>e.h!==hid)}
function setHousing(S,h,val){const[k,id]=val.split(':'),o=occupancy(S);
 if(k==='box'){if(h.housing!=='box'&&o.box>=S.fac.boxes)return'Plus de box libre.';h.housing='box';h.stab=null;h.parcel=defaultTurnout(S)}
 else if(k==='stab'){const s=stab(S,id);if(!s)return'';if(h.stab!==id&&o.stab[id]>=s.cap)return`${s.name} est pleine.`;h.housing='stab';h.stab=id}
 else{const p=parcel(S,id);if(!p)return'';h.housing='pre';h.parcel=id;h.stab=null}
 assignBoxes(S);return''}
function acceptProspect(S,id){const p=S.prospects.find(x=>x.id===id);if(!p)return'';const pl=freePlace(S,p.pens);if(!pl)return'Plus de place pour ce type de pension.';
 const r={id:S.nextId++,kind:'proprio',name:p.name,level:p.level,sat:65,travail:p.travail,inj:0,compet:p.compet};S.riders.push(r);
 const h=mkHorse(S,{...p.horse,owner:r.id,...pl,shod:p.pens==='box'});r.horse=h.id;S.prospects=S.prospects.filter(x=>x!==p);
 S.log.unshift({d:S.date,t:`${p.horse.name} arrive en pension avec ${p.name}.`,k:'good'});return''}
function leave(S,r,d){const h=S.horses.find(x=>x.id===r.horse);S.riders=S.riders.filter(x=>x!==r);
 if(h){S.horses=S.horses.filter(x=>x!==h);S.engag=S.engag.filter(e=>e.h!==h.id)}S.engag=S.engag.filter(e=>e.r!==r.id);
 S.rep=clamp(S.rep-2);S.log.unshift({d,t:`${r.name} quitte l’écurie${h?` avec ${h.name}`:''} : trop mécontent(e).`,k:'bad'})}

/* ---------- Mois ---------- */
function monthly(S,d){const L=(t,k)=>S.log.unshift({d,t,k}),C=S.charges;
 for(const r of S.riders.filter(r=>r.kind==='proprio')){const h=S.horses.find(x=>x.id===r.horse&&x.alive);if(h)pay(S,ownerPrice(S,h,r),`Pension ${r.name} (${h.name})`,'Pensions')}
 const el=S.reprises.reduce((a,R)=>a+R.size,0);if(el)pay(S,el*S.price.forfait,`Forfaits cours (${el} élèves)`,'Cours');
 for(const s of S.staff)if(s.salary)pay(S,-s.salary,`Salaire ${s.name} (${s.contract==='apprenti'?'apprenti':s.role}), charges comprises`,'Salaires');
 const winter=[11,12,1,2].includes(mon(d));
 if(C.assurance)pay(S,-C.assurance,'Assurances','Charges fixes');
 pay(S,-((C.energie||0)+(winter?Math.round((C.energie||0)*.4):0)+S.fac.maneges.length*120),'Eau et électricité','Charges fixes');
 if(C.entretien)pay(S,-C.entretien,'Entretien et petit matériel','Charges fixes');
 if(C.fermage)pay(S,-C.fermage,'Fermage et loyers','Charges fixes');
 if(C.emprunt)pay(S,-C.emprunt,'Emprunts en cours','Emprunts');
 for(const l of S.loans){pay(S,-l.m,`Mensualité ${l.label}`,'Emprunts');l.left--}S.loans=S.loans.filter(l=>l.left>0);
 for(const r of S.riders.filter(r=>r.kind==='proprio'))if(r.sat<30&&rnd(S)<.6)leave(S,r,d);
 for(const R of S.reprises){let ch=0;if(R.sat<40)ch=-ri(S,1,2);else if(R.sat<50&&rnd(S)<.5)ch=-1;else if(R.sat>58&&S.rep>40&&rnd(S)<.5)ch=1;
  if(mon(d)===9)ch+=Math.max(0,Math.round((S.rep-35)/15+rnd(S)*2));
  if(S.price.forfait>BASE.forfait+15&&rnd(S)<(S.price.forfait-BASE.forfait-15)/60)ch--;
  if(S.price.forfait<BASE.forfait-10&&rnd(S)<.3)ch++;
  const old=R.size;R.size=Math.max(0,Math.min(R.cap,R.size+ch));
  if(R.size<old)L(`${old-R.size} élève(s) quitte(nt) la reprise ${R.label} du ${DOW[R.day]}.`,'warn');if(R.size>old)L(`Nouvel élève dans la reprise ${R.label} du ${DOW[R.day]}.`,'good')}
 if([1,4,7,10].includes(mon(d)))marketHorses(S);
 if(S.money<-40000)S.over='La banque refuse de prolonger le découvert : l’écurie est placée en liquidation judiciaire.';
 else if(S.money<-15000)L('La banque s’inquiète de ton découvert. Réduis les charges ou trouve des recettes.','bad')}

/* ---------- La journée ---------- */
function endDay(S){if(S.over)return;assignBoxes(S);
 const d=S.date,w=getWx(S,d),m=mon(d),wd=dow(d),startLog=S.log.length;const L=(t,k='info')=>S.log.unshift({d,t,k});
 const T={d,lessons:0,cancel:0,falls:0,short:{},out:0};const F=S.fac,G=S.ground;
 for(const wk of F.works.filter(x=>d>=x.ready)){const sz=dims(wk.size).lab;
  if(wk.kind==='arena'){const id='a'+S.nextId++;F.arenas.push({id,name:`Carrière ${sz}`,size:wk.size,surf:wk.surf,drain:2});G.aw[id]=10;L(`La nouvelle carrière ${sz} est prête.`,'good')}
  else{F.maneges.push({id:'m'+S.nextId++,name:`Manège ${sz}`,size:wk.size});L(`Le manège ${sz} est terminé ! Les reprises ne dépendent plus de la météo.`,'good')}}
 F.works=F.works.filter(x=>d<x.ready);
 for(const p of F.parcels)if(p.regUntil&&d>=p.regUntil){p.regUntil=null;p.open=true;L(`${p.name} : la parcelle regarnie est de nouveau ouverte.`,'good')}
 S.orders=S.orders.filter(o=>{if(o.d<=d){const st=S.stock[o.item];if(o.qual!=null)st.qual=Math.round((st.q*st.qual+o.q*o.qual)/Math.max(1,st.q+o.q));st.q+=o.q;L(`Livraison : ${fmtKg(o.q)} de ${ITEMS[o.item].label}.`);return false}return true});
 const g=groundStep(G,w,F);G.soil=g.soil;G.aw=g.aw;G.frozen=g.frozen;
 const arenaOut=g.out,arenaOK=arenaOut||F.maneges.length>0;T.arenaOK=arenaOK;
 const A=alive(S);A.forEach(h=>{h.competing=false;h.uses=0;h.work=0});
 const hostDay=resolveHosted(S,d,w,g,L);T.host=hostDay;
 resolveComps(S,d,w,L);
 const badDay=g.storm||w.rain>20||(g.frozen&&w.tmax<-3)||w.tmax>34;
 /* sorties */
 for(const h of A){const boxed=h.conds.some(c=>COND[c.t].box&&c.treated)||h.conds.some(c=>c.t==='colique'),p=horseParcel(S,h);h.boxed=boxed;
  if(h.housing==='pre')h.out=!boxed&&!!p;
  else if(h.housing==='stab')h.out=!boxed&&!!p&&p.open;
  else h.out=!boxed&&!h.competing&&!!p&&p.open&&(S.policy.sortie==='toujours'||(S.policy.sortie==='auto'&&!badDay));
  h.pid=h.out&&p?p.id:null}
 T.out=A.filter(h=>h.out).length;
 /* parcelles */
 const tm=(w.tmax+w.tmin)/2,gr=(tm>5?Math.min(1,(tm-5)/9):0)*(G.soil>18?1:G.soil/18)*(w.tmax>30?.3:1)*(G.soil>85?.6:1);
 for(const p of F.parcels){p.load=0;p.res=0}
 for(const h of A){const p=h.pid&&parcel(S,h.pid);if(!p)continue;p.load+=h.housing==='pre'?1:h.housing==='stab'?.7:.4;if(h.housing!=='box')p.res++}
 for(const p of F.parcels){const P=PTYPE[p.type],dens=p.load/(Math.max(.05,p.ha)*P.cap)*1.5;p.dens=dens;
  if(P.grow>0){p.grass=clamp(p.grass+gr*3.2*P.grow*(1-p.damage/150)-(p.open?dens*.9:0));
   if(p.open&&G.soil>70)p.damage=clamp(p.damage+dens*(G.soil-70)/25*P.mud);else p.damage=clamp(p.damage-(tm>6?.25:.05)*(p.open?1:3)-(p.load?0:.1))}else p.grass=0;
  p.mud=clamp((G.soil*.65+p.damage*.45)*P.mud)}
 const sugarWx=(gr>.5&&w.tmin<5&&w.code<=2)||(m>=4&&m<=5&&gr>.75)?'élevé':gr>.6?'moyen':'faible';
 const prevSugar=G.sugar;G.sugar=sugarWx;
 const sugarOf=p=>!p||PTYPE[p.type].grow<.3||p.grass<30?'faible':sugarWx==='élevé'&&p.grass<45?'moyen':sugarWx;
 if(sugarWx==='élevé'&&prevSugar!=='élevé'&&A.some(h=>h.lam&&h.out&&sugarOf(parcel(S,h.pid))!=='faible'))L('Herbe très riche en sucres (nuits fraîches, journées ensoleillées) : danger de fourbure pour les chevaux sensibles.','warn');
 /* reprises */
 const WT=dayTasks(S,d,arenaOK),WA=allocate(S,d,WT,()=>rnd(S));T.work=WA;
 const tq={salarie:1,me:1,apprenti:.8,freelance:.9},teachers=Object.keys(WA.by.teach).map(id=>WA.P.find(p=>String(p.id)===id)).filter(Boolean).map(p=>({kind:p.kind==='me'?'self':p.kind,q:tq[p.kind]*(p.kind==='me'&&S.me.fat>70?.85:1),rate:p.s?.rate||FREERATE,name:p.name}));
 const teachH=WT.teach-WA.left.teach;let lessonSlots=Math.floor((teachH-(WT.stage?HRS.stage:0)+1e-6)/HRS.lesson);if(WT.stage&&teachH<HRS.stage-1e-6){teachers.length=0;lessonSlots=Math.floor(teachH/HRS.lesson)}
 const moni=teachers.length>0||lessonSlots>0,hol=holiday(d),usable=[...F.arenas.filter(a=>g.ar.find(x=>x.id===a.id)?.out),...F.maneges],cap=usable.length?Math.max(...usable.map(a=>dims(a.size).cap)):0;
 const owners=S.riders.filter(r=>r.kind==='proprio').length,todayMax=Math.max(0,...S.reprises.filter(R=>R.day===wd).map(R=>R.size)),parkShort=(F.parking||0)<Math.ceil(owners*.4+todayMax*.8+2);
 const club=A.filter(h=>!h.owner&&!h.competing&&!h.conds.some(c=>COND[c.t].noWork)&&h.fatigue<85);
 runStages(S,d,w,g,arenaOK,teachers,club,L);let flFee=0,taught=0;
 for(const R of S.reprises.filter(R=>R.day===wd&&R.size>0)){const nm=`${R.label} (${R.hour})`;
  if(hol&&S.policy.vacances==='suspendre')continue;
  if(!hasMoniteur(S)){R.sat=clamp(R.sat-8);T.cancel++;S.stats.cancel++;L(`Reprise ${nm} annulée : aucun moniteur.`,'bad');continue}
  if(hostDay){R.sat=clamp(R.sat-1);T.cancel++;L(`Reprise ${nm} annulée : les installations accueillent ton concours.`);continue}
  if(!arenaOK){R.sat=clamp(R.sat-4);T.cancel++;S.stats.cancel++;L(`Reprise ${nm} annulée : carrière ${g.why||'impraticable'}.`,'warn');continue}
  if(taught>=lessonSlots){R.sat=clamp(R.sat-8);T.cancel++;S.stats.cancel++;L(`Reprise ${nm} annulée : aucun moniteur disponible à cette heure-là (repos, congés, arrêt ou heures épuisées).`,'bad');continue}taught++;
  const pool=club.filter(h=>h.uses<3).sort((a,b)=>a.uses-b.uses||a.fatigue-b.fatigue),n=Math.min(R.size,pool.length,cap);let q=0;
  for(let i=0;i<n;i++){const h=pool[i];h.uses++;h.work++;h.fatigue=clamp(h.fatigue+(h.uses>2?10:6));h.fitness=clamp(h.fitness+.35*(1-h.fitness/100));q+=h.moral/100-h.fatigue/250;
   const pf=.005+(w.wind>45?.012:0)+(h.fatigue>70?.012:0)+(h.moral<35?.012:0)+(h.boxDays>2?.012:0)+(h.temper==='vif'&&R.lvl===0?.008:0);
   if(rnd(S)<pf){T.falls++;S.stats.falls++;R.sat=clamp(R.sat-10);S.rep=clamp(S.rep-1);
    L(`Chute pendant la reprise ${nm} sur ${h.name}${h.boxDays>2?' : resté au box plusieurs jours, il était très tendu':w.wind>45?' : le vent rendait les chevaux nerveux':h.fatigue>70?' : cheval fatigué':''}.`,'bad')}}
  let ds=(n<R.size?-3:(n&&q/n>.5?1.5:.6))-(parkShort?.6:0);if(arenaOut){if(w.rain>3)ds-=2;if(w.tmax<3)ds-=1;if(w.tmax>32)ds-=2}
  const tt=teachers[0]||{q:.9};ds+=(tt.q-1)*3;
  R.sat=clamp(R.sat+ds);T.lessons++;
  if(n<R.size)L(n===cap&&cap<R.size?`Reprise ${nm} : la surface de travail n’accueille que ${cap} cavaliers pour ${R.size} élèves.`:`Reprise ${nm} : ${n} chevaux pour ${R.size} élèves.`,'warn')}
 for(const p of WA.P.filter(p=>p.kind==='freelance'&&WA.H[p.id]>0))pay(S,-WA.H[p.id]*(p.s.rate||FREERATE),`Moniteur freelance — ${p.s.name}, ${Math.round(WA.H[p.id]*10)/10} h`,'Moniteurs freelance');
 const trainRatio=WT.train?1-WA.left.train/WT.train:1;if(trainRatio<.95&&WT.train>1)L(`Pas assez d’heures pour travailler tous les chevaux : ${Math.round((1-trainRatio)*100)} % des séances sautées.`,'warn');
 /* entraînement */
 for(const h of A){if(h.competing)continue;let I={repos:0,leger:1,normal:2,intensif:3}[h.plan];
  if(h.conds.some(c=>COND[c.t].noWork)||h.fatigue>85||h.uses>0)I=0;
  if(I>0&&(!h.owner||rider(S,h.owner)?.travail)&&rnd(S)>trainRatio)I=0;
  let place=arenaOut?'carrière':F.maneges.length?'manège':null;
  if(I>0&&!place){if(F.rond&&!g.frozen&&!g.storm){place='rond de longe';I=Math.min(I,2)}else if(I===1&&!g.frozen&&!g.storm&&w.rain<10)place='extérieur';else{I=0;h.missed=(h.missed||0)+1}}
  if(I>0){h.fitness=clamp(h.fitness+I*1.1*(1-h.fitness/105));h.fatigue=clamp(h.fatigue+I*7);h[h.disc]=clamp(h[h.disc]+I*.11*(h.moral/80)*(1-h[h.disc]/110));h.work+=I;h.missed=0}
  h.lastPlace=I>0?place:null;
  if(!h.work)h.fitness=clamp(h.fitness-.35);
  h.fatigue=clamp(h.fatigue-(h.work?7:12)-(h.out?3:0));h.I=I}
 /* alimentation */
 const need={foin:0,gran:0,paille:0};
 for(const h of A){need.foin+=h.ration.foin;need.gran+=h.ration.gran;if(h.housing==='box'||h.boxed)need.paille+=h.out?3.5:6.5;else if(h.housing==='stab')need.paille+=4.5}
 const ratio={};for(const k in need){const st=S.stock[k],use=Math.min(st.q,need[k]);ratio[k]=need[k]>0?use/need[k]:1;st.q=Math.round((st.q-use)*10)/10;
  S.cons[k].push(use);if(S.cons[k].length>7)S.cons[k].shift();if(ratio[k]<.999){T.short[k]=true;L(`Rupture de ${ITEMS[k].label} : rations réduites de ${Math.round((1-ratio[k])*100)} %.`,'bad')}}
 const qual=S.stock.foin.qual,careQ=Math.max(0,(WT.care?1-WA.left.care/WT.care:1)*(S.me.fat>80&&WA.H.me>0?.92:1));
 if(WA.left.care>.5)L(`Il manque ${Math.round(WA.left.care*10)/10} h pour les soins : litières, sorties et pansages bâclés.`,'warn');
 /* fatigue des personnes */
 for(const p of WA.P){const h=WA.H[p.id]||0,o=p.kind==='me'?S.me:p.s,st=WA.av[p.id].st;
  if(p.kind==='freelance')continue;
  if(o.sick>0){o.sick--;o.fat=clamp(o.fat-6);if(!o.sick)L(`${p.kind==='me'?'Tu reprends':p.name+' reprend'} le travail.`,'good');continue}
  o.wh=(o.wh||0)+h;o.fat=clamp(o.fat+(st==='ok'?(h>7?(h-7)*2.6:-(7-h)*1.1):-9));
  if(p.kind==='me'){if(o.fat>=100||(o.fat>88&&rnd(S)<.06)){o.sick=ri(S,7,14);o.fat=60;S.rep=clamp(S.rep-1);L(`Épuisement : ton médecin t’arrête ${o.sick} jours. L’équipe doit tenir sans toi.`,'bad')}
   else if(o.fat>75&&rnd(S)<.04){S.stats.falls++;L('La fatigue te fait commettre une erreur : un cheval s’échappe en sortant au pré, plus de peur que de mal.','warn')}}
  else if(o.fat>75&&rnd(S)<(o.fat-75)/600){o.sick=ri(S,3,10);L(`${p.name} est en arrêt maladie ${o.sick} jours (fatigue accumulée).`,'bad')}}
 const flu=A.some(o=>o.conds.some(c=>c.t==='grippe'));
 const stabCount={};for(const h of A)if(h.housing==='stab')stabCount[h.stab]=(stabCount[h.stab]||0)+1;
 for(const h of A){const p=h.pid?parcel(S,h.pid):null,home=horseParcel(S,h),confined=h.housing==='pre'&&home&&!home.open;
  const mudH=p?Math.min(100,p.mud+(confined?20:0)):h.housing==='stab'&&home?home.mud*.5:15;
  const grassKg=p?(p.grass/100)*(h.housing==='pre'?(confined?2:11):h.housing==='stab'?6:5):0;
  const st=h.housing==='stab'?stab(S,h.stab):null,crowd=st&&stabCount[h.stab]?st.m2/stabCount[h.stab]<12:false;
  const shelter=h.housing==='stab'||(h.housing==='pre'&&home&&home.abri);
  const supply=h.ration.foin*ratio.foin*(.85+qual/700)+h.ration.gran*ratio.gran*1.35+grassKg;
  const needE=h.weight*.019*(h.housing==='pre'&&w.tmin<0&&!shelter?1.15:1)*(1+h.work*.06),bal=supply/needE;h.bal=bal;
  h.corp=clamp(h.corp+(bal-1)*1.6-(careOverdue(S,h,'vermif')?.08:0)-(careOverdue(S,h,'dentist')?.05:0));
  const bxo=h.housing==='box'?boxOf(S,h.box):null,foes=rivalNeighbors(S,h),tight=!!bxo&&needsBig(h)&&!bxo.big,infOk=!!bxo&&bxo.inf&&wantsInf(h);
  let dm=0;
  if(foes.length&&!h.out)dm-=1.5*foes.length;
  if(tight&&!h.out){dm-=.4;h.fatigue=clamp(h.fatigue+2)}
  if(infOk)h.health=clamp(h.health+.3);
  if(h.housing==='stab'){h.boxDays=0;dm+=h.out?1.4:.6;if(crowd)dm-=1}
  else{const rest=h.conds.some(c=>COND[c.t].box&&c.treated);if(h.out){h.boxDays=0;dm+=1.2}else if(rest){h.boxDays=Math.min(h.boxDays+1,2);dm-=.8}else{h.boxDays++;dm-=h.boxDays>1?1+h.boxDays*.6:.3}}
  if(T.short.paille&&h.housing!=='pre')dm-=2;if(T.short.foin)dm-=3;if(h.fatigue>75)dm-=2;dm-=(1-careQ)*12;
  if(h.housing==='pre'&&!shelter&&(w.tmax>32||w.rain>12))dm-=1.5;dm+=(66-h.moral)*.06;h.moral=clamp(h.moral+dm);
  const sug=h.out?sugarOf(p):'faible',boxLike=h.housing==='box'&&!h.out;
  const has=t=>h.conds.some(c=>c.t===t),R=[
   ['colique',.0005+(bal<.8?.004:0)+(h.boxDays>3?.002:0)+(w.tmax<0&&!F.water?.003:0)+(h.ration.gran>3.5?.002:0)+(qual<45?.0015:0),bal<.8?'ration insuffisante':h.boxDays>3?'trop de jours au box sans sortir':w.tmax<0&&!F.water?'eau gelée, le cheval a peu bu':h.ration.gran>3.5?'trop de concentrés':''],
   ['fourbure',(h.lam||h.corp>72)&&sug==='élevé'?(h.lam?.025:.01):h.lam&&sug==='moyen'?.004:0,'herbe riche en sucres'],
   ['gale',mudH>62?.005*(h.housing==='box'?1:1.6):0,'pattes en permanence dans la boue'],
   ['abces',(mudH>55?.002:.0005)+(careOverdue(S,h,'farrier')?.004:0)+(1-careQ)*.004,careOverdue(S,h,'farrier')?'pieds pas parés depuis trop longtemps':mudH>55?'sol boueux':''],
   ['toux',boxLike?(qual<55?.004:.0006)+(h.boxDays>3?.001:0)+(1-careQ)*.003:h.housing==='stab'&&qual<55?.0015:0,qual<55?'foin poussiéreux':'confinement au box'],
   ['tendinite',h.work>=2?(h.fatigue>60?.004:0)+(h.fitness<35&&h.I>=3?.006:0)+(G.soil<12&&h.lastPlace==='extérieur'?.003:0)+.0002:0,h.fatigue>60?'travail sur un cheval fatigué':h.fitness<35?'travail intensif sans condition physique':''],
   ['coupChaleur',w.tmax>31&&h.I>=2&&h.lastPlace!=='manège'?.02*(h.I-1)*(h.fitness<40?2:1):0,`travail par ${Math.round(w.tmax)} °C`],
   ['plaie',(p?.0007+(p.dens>1.3?.001:0):0)+(crowd?.002:0)+(foes.length&&!h.out?.004:0),crowd?'stabulation trop petite pour le groupe':foes.length&&!h.out?'coups dans la cloison avec '+foes[0].name:p&&p.dens>1.3?'parcelle surchargée':''],
   ['grippe',careOverdue(S,h,'vaccin')?.0007+(flu?.03:0):(flu?.002:0),flu?'contagion dans l’écurie':'vaccin périmé']];
  for(const [t,pr,why] of R)if(pr>0&&!has(t)&&rnd(S)<pr)addCond(S,h,t,why,L);
  for(const c of h.conds){const D=COND[c.t];c.age++;
   if(c.treated){c.left--;h.health=clamp(h.health+.6)}
   else{h.health=clamp(h.health-D.hit/5);
    if(h.owner&&c.age>=2&&!c.ownerCalled){c.ownerCalled=true;c.treated=true;const o=rider(S,h.owner);if(o){o.sat=clamp(o.sat-15);L(`${o.name} a dû appeler le vétérinaire elle-même pour ${h.name}. Elle est furieuse.`,'bad')}}
    else if(D.fatal&&c.age>=2&&rnd(S)<D.fatal){h.health=0}}}
  h.conds=h.conds.filter(c=>c.left>0);
  if(!h.conds.length)h.health=clamp(h.health+.8);if(h.corp<25)h.health=clamp(h.health-.5);
  if(h.health<=0){h.alive=false;S.stats.deaths++;S.rep=clamp(S.rep-8);L(`${h.name} n’a pas survécu. Toute l’écurie est sous le choc.`,'bad');
   if(h.owner){const o=rider(S,h.owner);if(o){S.riders=S.riders.filter(x=>x!==o);L(`${o.name} quitte l’écurie.`,'bad')}}S.engag=S.engag.filter(e=>e.h!==h.id)}}
 /* cavaliers */
 for(const r of S.riders){if(r.inj>0)r.inj--;
  if(r.kind==='proprio'){const h=S.horses.find(x=>x.id===r.horse&&x.alive);if(!h)continue;
   const overdue=Object.keys(CARE).filter(k=>careOverdue(S,h,k)).length,base=BASE[h.housing]||BASE.box;
   const target=62+(h.health-85)*.5+(h.moral-65)*.35-(h.boxDays>2?10:0)-(h.corp<35||h.corp>75?10:0)-(T.short.foin||T.short.paille?10:0)-overdue*4
    +(r.travail?(h.fitness-50)*.2:0)+(F.maneges.length?6:0)+(F.clubhouse?3:0)-(parkShort?6:0)-(arenaOK?0:4)+(S.rep-50)*.2-((S.price[h.housing]||base)-base)/base*60-(r.travail?(S.price.travail-BASE.travail)/BASE.travail*15:0)-(1-careQ)*20;
   r.sat=clamp(r.sat+(target-r.sat)*.05)}
  else if(r.kind==='eleve')r.sat=clamp(r.sat+(55+(S.rep-50)*.3-r.sat)*.01)}
 for(const R of S.reprises)R.sat=clamp(R.sat+(60+(S.rep-50)*.3-(S.price.forfait-BASE.forfait)/2-R.sat)*.012);
 const sc=scores(S);S.rep=clamp(S.rep+(sc.W-70)*.003+(sc.RS-60)*.003);
 if(S.money<0)pay(S,S.money*.00035,'Agios de découvert','Banque');
 if(m>=6&&m<=9&&G.soil<15){const o=S.market.foin;S.market.foin=Math.min(1.7,o+.004);if(o<1.2&&S.market.foin>=1.2)L('Sécheresse : le prix du foin et de la paille s’envole.','warn')}else S.market.foin=Math.max(1,S.market.foin-.0015);
 const aut=k=>{const c=S.cons[k],a=c.length?c.reduce((x,y)=>x+y,0)/c.length:0;return a?Math.min(99,Math.round(S.stock[k].q/a)):99};S.hist.push({d,money:Math.round(S.money),rep:+S.rep.toFixed(1),W:+sc.W.toFixed(1),RS:+sc.RS.toFixed(1),foin:aut('foin'),paille:aut('paille'),gran:aut('gran'),me:Math.round(WA.H.me*10)/10,team:Math.round(Object.values(WA.H).reduce((a,b)=>a+b,0)*10)/10,fat:Math.round(S.me.fat)});
 for(const h of A)if(h.alive){(h.hh=h.hh||[]).push([Math.round(h.health),Math.round(h.moral),Math.round(h.fitness)]);if(h.hh.length>90)h.hh.shift()}if(S.hist.length>800)S.hist.shift();
 S.yday={...T,d,n:S.log.length-startLog};
 S.date=addDays(d,1);const nd=S.date;
 if(dow(nd)===1)weekClose(S,nd,(t,k)=>S.log.unshift({d:nd,t,k}));
 if(nd.slice(5)==='06-01')for(const s of S.staff)s.leaveLeft=30;
 if(nd.slice(8)==='01')monthly(S,nd);
 if(dow(nd)===1&&S.prospects.length<3){const kinds=['box','box','stab','pre'].filter(k=>freePlace(S,k));
  if(kinds.length&&rnd(S)<.22+(S.rep-50)/120-(S.price.box-BASE.box)/800){const pens=pick(S,kinds),race=pick(S,RACES);
   const p={id:S.nextId++,name:pname(S),level:ri(S,30,75),pens,travail:pens==='box'&&rnd(S)<.4,until:addDays(nd,6),compet:'',
    horse:{name:pick(S,HNAMES),race:race[0],age:ri(S,5,17),weight:race[1]+ri(S,-20,20),cso:ri(S,25,65),dress:ri(S,25,60),temper:rnd(S)<.3?'vif':'calme',coat:ri(S,0,8),lam:race[2]===1&&rnd(S)<.5}};
   p.compet=p.level>55?(p.horse.cso>p.horse.dress?'CSO':'Dressage'):'';p.horse.disc=p.horse.cso>=p.horse.dress?'cso':'dress';
   S.prospects.push(p);S.log.unshift({d:nd,t:`Nouvelle demande de pension (${pens==='box'?'box':pens==='stab'?'stabulation':'pré'}) : ${p.name} et ${p.horse.name}.`,k:'good'})}}
 S.prospects=S.prospects.filter(p=>p.until>=nd);
 ensureEvents(S);
 for(const k in S.wx.days)if(k<addDays(nd,-400))delete S.wx.days[k];
 if(S.log.length>600)S.log.length=600}

/* ---------- Alertes ---------- */
function alerts(S){const out=[],A=alive(S);
 for(const h of A.filter(x=>x.housing==='box')){const f=rivalNeighbors(S,h)[0];if(f&&h.id<f.id)out.push({k:'warn',t:`${h.name} et ${f.name} ne s’entendent pas et sont voisins de box.`,act:'tab:boxes',btn:'Les séparer'});
  const b=boxOf(S,h.box);if(b&&needsBig(h)&&!b.big&&A.filter(x=>x.housing==='box'&&x.weight>=BIGKG).length<=S.fac.bx.filter(x=>x.big).length)out.push({k:'warn',t:`${h.name} (${h.weight} kg) est dans un petit box.`,act:'tab:boxes',btn:'Changer de box'})}
 for(const h of A)h.conds.forEach((c,i)=>{if(!c.treated)out.push({k:'bad',t:`${h.name} : ${COND[c.t].l.toLowerCase()}${c.why?` (${c.why})`:''}`,act:`treat:${h.id}:${i}`,btn:`Appeler le véto${h.owner?'':` (${COND[c.t].vet} €)`}`})});
 const late=[];let lateCost=0;for(const h of A){const ks=Object.keys(CARE).filter(k=>careLeft(S,h,k)<0);if(ks.length){late.push(`${h.name} (${ks.map(k=>CARE[k].l.toLowerCase()).join(', ')})`);if(!h.owner)lateCost+=ks.reduce((a,k)=>a+CARE[k].p(h),0)}}
 if(late.length)out.push({k:'warn',t:`Soins en retard : ${late.join(' · ')}`,act:'careall',btn:`Tout faire (${eur(lateCost)} à ta charge)`});
 for(const k of['foin','gran','paille']){const c=S.cons[k],avg=c.length?c.reduce((a,b)=>a+b,0)/c.length:0,inbound=S.orders.some(o=>o.item===k);
  if(avg>0&&S.stock[k].q/avg<7&&!inbound)out.push({k:S.stock[k].q/avg<3?'bad':'warn',t:`Stock de ${ITEMS[k].label} : ${Math.floor(S.stock[k].q/avg)} jours d’autonomie`,act:'tab:stocks',btn:'Commander'})}
 const fc=forecast(S,2);
 if(!fc[0].ok&&S.reprises.some(R=>R.day===dow(S.date)&&R.size>0))out.push({k:'warn',t:`Carrière ${fc[0].g.why||'impraticable'} aujourd’hui : les reprises seront annulées`,act:'tab:installations',btn:'Voir'});
 if(S.ground.sugar!=='faible'){const lam=A.filter(h=>h.lam&&h.housing!=='box'&&!h.conds.length);if(lam.length)out.push({k:S.ground.sugar==='élevé'?'bad':'warn',t:`Herbe sucrée (risque ${S.ground.sugar}) : ${lam.map(h=>`${h.name} (${housingLabel(S,h)})`).join(', ')} sont sensibles à la fourbure`,act:`selh:${lam[0].id}`,btn:'Changer de parcelle'})}
 if(fc[1]&&fc[1].w.tmin<-2&&!S.fac.water)out.push({k:'warn',t:`Gel annoncé demain (${Math.round(fc[1].w.tmin)} °C) : abreuvoirs à surveiller`,act:'tab:installations',btn:'Voir'});
 if(fc[0].w.tmax>31)out.push({k:'warn',t:`Chaleur (${Math.round(fc[0].w.tmax)} °C) : allège le travail des chevaux qui sortent en carrière`,act:'tab:chevaux',btn:'Plans'});
 for(const p of S.fac.parcels){if(p.open&&p.mud>62&&p.load>0)out.push({k:'warn',t:`${p.name} très boueux (${Math.round(p.mud)} %) : risque de gale de boue, le sol se dégrade`,act:'tab:installations',btn:'Voir'});
  if(p.open&&p.dens>1.3)out.push({k:'warn',t:`${p.name} surchargé : trop de chevaux pour sa surface`,act:'tab:installations',btn:'Voir'})}
 for(const s of S.fac.stabs){const n=A.filter(h=>h.housing==='stab'&&h.stab===s.id).length;if(n&&s.m2/n<12)out.push({k:'warn',t:`${s.name} : ${Math.round(s.m2/n)} m² par cheval, le groupe est à l’étroit`,act:'tab:installations',btn:'Voir'})}
 const wf=workForecast(S,3);const miss=wf.filter(x=>x.left.care>.5||x.left.teach>.5);if(miss.length)out.push({k:'warn',t:`Planning : il manquera des heures ${miss.map(x=>`le ${DOW[dow(x.d)]} (${Math.round((x.left.care+x.left.teach+x.left.train)*10)/10} h)`).join(', ')}`,act:'tab:equipe',btn:'Planning'});
 if(S.me.fat>70)out.push({k:S.me.fat>85?'bad':'warn',t:`Tu es épuisé(e) : fatigue ${Math.round(S.me.fat)} / 100. Lève le pied ou embauche avant l’arrêt maladie.`,act:'tab:equipe',btn:'Planning'});
 for(const s of S.staff)if(s.fat>75&&!s.sick)out.push({k:'warn',t:`${s.name} est à bout (fatigue ${Math.round(s.fat)}) : risque d’arrêt ou de démission`,act:'tab:equipe',btn:'Planning'});
 for(const e of S.engag){const h=S.horses.find(x=>x.id===e.h);if(h&&careOverdue(S,h,'vaccin'))out.push({k:'bad',t:`${h.name} est engagé en concours mais ses vaccins ne sont pas à jour`,act:`care:${h.id}:vaccin`,btn:'Vacciner'})}
  for(const H of S.hosted.filter(x=>x.status==='prévu')){const k=daysBetween(S.date,H.d);if(k>=0&&k<=6&&!H.indoor){const f=forecast(S,k+1)[k];const st=f&&f.g.ar.find(a=>a.id===H.piste);if(st&&!st.out)out.push({k:'warn',t:`Ton concours du ${H.d} : la piste risque d’être ${st.why} d’après les prévisions`,act:'tab:concours',btn:'Voir'})}}
 for(const st of S.stages.filter(x=>x.status==='prévu')){const k=daysBetween(S.date,st.start);if(k>=0&&k<=3)out.push({k:'good',t:`${STYPES[st.type].l} dans ${k?k+' jour(s)':'la journée'} : ${stageEstimate(S,st.type,st.start,st.days,st.places,st.price).n} inscrits attendus`,act:'tab:stages',btn:'Voir'})}
 if(S.prospects.length)out.push({k:'good',t:`${S.prospects.length} demande(s) de pension en attente`,act:'tab:cavaliers',btn:'Voir'});
 if(S.money<0)out.push({k:'bad',t:`Compte à découvert : ${eur(S.money)}`,act:'tab:finances',btn:'Finances'});
 return out}

return{HRS,PKIND,people,dayTasks,allocate,workForecast,poseLeave,monday,CONTRACT,FREERATE,STYPES,holiday,teachersToday,stageEstimate,planStage,cancelStage,SIZES,SURF,dims,hostCaps,hostBudget,hostEvent,cancelHost,arenaWork,arenaWorkCost,addDays,daysBetween,dow,mon,clamp,fmtKg,eur,DOW,ITEMS,CARE,COND,LV,INV,BASE,ARENA,PTYPE,RACES,newGame,defaultConfig,checkConfig,endDay,getWx,mergeReal,wxInfo,forecast,scores,alerts,hw,corpLabel,housingLabel,mkBoxList,boxOf,boxNeighbors,boxHorse,areRivals,rivalNeighbors,needsBig,wantsInf,assignBoxes,setBox,migrate,BIGKG,
 careLeft,careOverdue,compEstimate,engage,treat,doCare,careAll,osteo,order,invest,regarnir,horseWeek,todayPlan,duplicateParcel,dupCost,regSeason,loan,hire,fire,buyHorse,sellHorse,setHousing,acceptProspect,horseValue,capacity,hasMoniteur,alive,rider,parcel,stab,horseParcel,occupancy,ownerPrice,climate}})();
if(typeof module!=='undefined')module.exports=GAME;
