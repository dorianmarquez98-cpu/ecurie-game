{
const G=GAME,KEY='ecurie-sim-v1';
function applyTheme(){let t=null;try{t=localStorage.getItem('ecurie-theme')}catch(e){}if(t)document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme}applyTheme();
let S=null,tab='accueil',selH=null,selB=null,moreOpen=false,flash='',confirmNew=false;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur=G.eur,kg=G.fmtKg,DOW=G.DOW;
const pad=n=>String(n).padStart(2,'0');
const todayISO=()=>{const t=new Date();return`${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}`};
const startAccel=()=>{const t=todayISO();return`${+t.slice(0,4)-1}-${t.slice(5,7)}-01`};
const dfmt=(s,o)=>new Date(s+'T12:00:00Z').toLocaleDateString('fr-FR',{timeZone:'UTC',...o});
const dlong=s=>dfmt(s,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const dmed=s=>dfmt(s,{weekday:'short',day:'numeric',month:'short'});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const loadSave=()=>{try{const s=localStorage.getItem(KEY);return s?JSON.parse(s):null}catch(e){return null}};
let CITIES=[['Saumur',47.26,-0.08],['Paris',48.86,2.35],['Lyon',45.76,4.84],['Bordeaux',44.84,-0.58],['Rennes',48.11,-1.68],['Nantes',47.22,-1.55],['Lille',50.63,3.06],['Caen',49.18,-0.37],['Chantilly',49.19,2.47],['Strasbourg',48.57,7.75],['Dijon',47.32,5.04],['Clermont-Ferrand',45.78,3.09],['Limoges',45.83,1.26],['Toulouse',43.6,1.44],['Pau',43.3,-0.37],['Montpellier',43.61,3.88],['Marseille',43.3,5.37],['Nice',43.7,7.27],['Bruxelles',50.85,4.35],['Genève',46.2,6.14]];
const COATS=['#7a4a26','#3a2a1f','#a87a4e','#d8d2c8','#1f1b19'];

/* ---------- Météo réelle ---------- */
async function getJSON(url){const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(t)}}
async function fetchWeather(){const{lat,lon}=S.loc,daily='weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max';
 try{if(S.mode==='accel'){if(S.wx.realOK)return;const lim=G.addDays(todayISO(),-6),e2=G.addDays(S.start,370),end=e2<lim?e2:lim;
   const j=await getJSON(`https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${S.start}&end_date=${end}&daily=${daily}&timezone=auto`);
   G.mergeReal(S,j.daily);S.wx.realOK=true;S.wx.realEnd=end;S.wx.note=`Vraie météo de ${S.loc.name}, rejouée depuis les archives jusqu’au ${dfmt(end,{day:'numeric',month:'long'})}, puis climat simulé.`}
  else{const j=await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=${daily}&past_days=14&forecast_days=8&timezone=auto`);
   G.mergeReal(S,j.daily);S.wx.realOK=true;S.wx.note=`Vraie météo de ${S.loc.name}, mise à jour à ${new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}.`}}
 catch(e){if(!S.wx.realOK)S.wx.note='La vraie météo n’est pas joignable depuis cette page : le jeu utilise un climat simulé pour ta région. Ouvre le fichier du jeu directement dans ton navigateur pour brancher la météo réelle.'}}
function catchUp(){if(S.mode!=='reel')return 0;const t=todayISO();let n=0;if(G.daysBetween(S.date,t)>60)S.date=G.addDays(t,-60);
 while(S.date<t&&!S.over){G.endDay(S);n++}return n}

/* ---------- Dessins ---------- */
const CL='<path d="M7 19h11.5a4.2 4.2 0 0 0 .3-8.4A6.2 6.2 0 0 0 7 11.6 3.7 3.7 0 0 0 7 19z" fill="var(--cloud)" stroke="var(--mute)" stroke-width=".8"/>';
function icon(k,s=28){const sun='<circle cx="12" cy="12" r="4.6" fill="#f2a900"/>'+[0,45,90,135,180,225,270,315].map(a=>`<line x1="12" y1="2.6" x2="12" y2="5.2" stroke="#f2a900" stroke-width="1.8" stroke-linecap="round" transform="rotate(${a} 12 12)"/>`).join('');
 const body={sun,part:`<g transform="translate(1 -1) scale(.75)">${sun}</g>${CL}`,cloud:CL,
  rain:CL+'<path d="M9.5 21.5l-1 2.6M13.5 21.5l-1 2.6M17.5 21.5l-1 2.6" stroke="#3a86d1" stroke-width="1.7" stroke-linecap="round"/>',
  storm:CL+'<path d="M14 18.5l-3 3.6h3l-2 3.2" stroke="#e0a100" stroke-width="1.9" fill="none" stroke-linejoin="round" stroke-linecap="round"/>',
  snow:CL+'<g fill="#7fa6d6"><circle cx="9.5" cy="22" r="1.2"/><circle cx="13.5" cy="23.6" r="1.2"/><circle cx="17.5" cy="22" r="1.2"/></g>',
  fog:'<path d="M4 9h17M3 13h19M5 17h15" stroke="var(--mute)" stroke-width="1.9" stroke-linecap="round"/>'}[k];
 return`<svg viewBox="0 0 26 26" width="${s}" height="${s}" aria-hidden="true">${body}</svg>`}
function mix(a,b,t){t=Math.max(0,Math.min(1,t));const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function scene(o){
 const sky={sun:['#4f9be3','#cfe6fa'],part:['#6fa3d3','#dbe8f3'],cloud:['#8995a0','#d0d6da'],rain:['#5a6872','#a7b2b9'],storm:['#323a44','#6b7480'],snow:['#a7b5c3','#e9eff4'],fog:['#b6bcbf','#e2e5e6']}[o.k];
 let grass=mix('#4d8f3c','#76563a',o.mud/115);if(o.dry)grass=mix(grass,'#b8a65a',.55);if(o.k==='snow')grass=mix(grass,'#eef2f5',.85);else if(o.frost)grass=mix(grass,'#e6edf1',.45);
 const sand=o.k==='snow'?'#edf1f4':o.frozen?'#dfe6ea':mix('#e3c793','#8a6c46',Math.min(1,o.arena/90));
 const hill=mix(grass,'#9fb6c6',.45),dark=o.k==='storm'?'#59616b':o.k==='rain'?'#c9cfd4':'#ffffff';
 const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${dark}" opacity=".95"><ellipse cx="0" cy="10" rx="34" ry="13"/><ellipse cx="22" cy="2" rx="22" ry="17"/><ellipse cx="-16" cy="4" rx="18" ry="13"/><ellipse cx="44" cy="11" rx="20" ry="11"/></g>`;
 let s=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
 <linearGradient id="roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3b2b"/><stop offset="1" stop-color="#3f2a1f"/></linearGradient>
 <symbol id="hz" viewBox="0 0 40 26"><path d="M3.5 11.5c0-3.6 3.6-5.6 9.5-5.6h12.4c2 0 3.6-1.8 4.6-4.6l3-1.3 1.8 1 1.3 3-.9 1.8c-1.1 3-2.4 5-5.1 6.1v2.3l.9 9.8h-2.2l-1.5-8.8H14.1l-1.1 8.8h-2.1l.1-8.9c-2.4 1-3.9 2.8-4.8 6.3L4.6 25H3l1.1-3.3C4.6 18 3.5 15 3.5 11.5z"/><path d="M4 10.5C1.5 12 .6 16 1.2 20.5l1.4-.2C2.4 16.8 3 14 4.8 12.8z"/></symbol></defs>
 <rect width="640" height="300" fill="url(#sky)"/>`;
 if(o.k==='sun'||o.k==='part')s+=`<circle cx="560" cy="58" r="30" fill="#ffd34d"/><circle cx="560" cy="58" r="44" fill="#ffd34d" opacity=".25"/>`;
 if(o.k!=='sun')s+=cloud(120,40,1)+cloud(400,30,.85)+(o.k==='part'?'':cloud(560,70,.9)+cloud(270,72,.7));
 s+=`<path d="M0 158 C90 128 190 150 280 140 S470 120 640 146 V200 H0z" fill="${hill}"/>`;
 if(o.manege)s+=`<rect x="420" y="106" width="200" height="74" fill="#c9cdd0"/><path d="M412 110 Q520 62 628 110z" fill="#7d878f"/><rect x="420" y="150" width="200" height="6" fill="#aab1b6"/><rect x="500" y="140" width="40" height="40" fill="#5c656c"/>`;
 else if(o.building)s+=`<g stroke="#8b939a" stroke-width="3">${[430,470,510,550,590,620].map(x=>`<line x1="${x}" y1="180" x2="${x}" y2="112"/>`).join('')}<line x1="425" y1="114" x2="625" y2="114"/></g>`;
 s+=`<rect x="26" y="112" width="214" height="80" fill="#9b6a43"/><path d="M14 116 L133 70 L252 116z" fill="url(#roof)"/><rect x="26" y="112" width="214" height="7" fill="#7a5233"/>`;
 const nb=Math.min(7,Math.max(3,Math.round(o.boxes/2)));for(let i=0;i<nb;i++){const x=36+i*(194/nb);s+=`<rect x="${x}" y="134" width="${194/nb-8}" height="58" fill="#6c4529"/><rect x="${x}" y="134" width="${194/nb-8}" height="24" fill="#2a1d15"/>`}
 if(o.stab)s+=`<rect x="262" y="140" width="120" height="52" fill="#8a6040"/><path d="M252 144 L322 116 L392 144z" fill="#4a5560"/><rect x="272" y="152" width="100" height="40" fill="#3a2a1f"/>`;
 s+=`<path d="M0 186 H640 V300 H0z" fill="${grass}"/>`;
 if(!o.noArena)s+=`<path d="M372 200 H632 L640 296 H340z" fill="${sand}"/><path d="M372 200 H632 L640 296 H340z" fill="none" stroke="#f6f3ec" stroke-width="4"/>`;
 if(!o.noArena&&o.arena>55&&!o.frozen&&o.k!=='snow')s+=`<g fill="${sky[1]}" opacity=".75"><ellipse cx="430" cy="240" rx="30" ry="6"/><ellipse cx="560" cy="268" rx="40" ry="7"/>${o.arena>72?'<ellipse cx="490" cy="216" rx="26" ry="5"/><ellipse cx="400" cy="280" rx="34" ry="6"/>':''}</g>`;
 s+=`<g stroke="#f6f3ec" stroke-width="3">${Array.from({length:11},(_,i)=>`<line x1="${8+i*34}" y1="198" x2="${8+i*34}" y2="214"/>`).join('')}<line x1="0" y1="203" x2="352" y2="203"/></g>`;
 o.horses.slice(0,9).forEach((c,i)=>{const x=22+(i%5)*64+(i>4?30:0),y=224+(i>4?40:((i*13)%3)*7),f=i%2?-1:1;s+=`<use href="#hz" x="0" y="0" width="52" height="34" fill="${c}" transform="translate(${f<0?x+52:x} ${y}) scale(${f} 1)"/>`});
 if(o.mud>60)s+=`<g fill="#5b412a" opacity=".55"><ellipse cx="90" cy="270" rx="46" ry="8"/><ellipse cx="250" cy="290" rx="60" ry="7"/></g>`;
 if(o.k==='rain'||o.k==='storm'){const n=Math.min(90,20+o.rain*5);let r='';for(let i=0;i<n;i++){const x=(i*73)%640,y=(i*41)%300;r+=`<line x1="${x}" y1="${y}" x2="${x-5}" y2="${y+14}"/>`}s+=`<g stroke="#dfe8ef" stroke-width="1.4" opacity=".7">${r}</g>`}
 if(o.k==='storm')s+=`<path d="M330 70 l-18 40 h16 l-12 34" stroke="#ffe066" stroke-width="4" fill="none" stroke-linejoin="round"/>`;
 if(o.k==='snow'){let r='';for(let i=0;i<70;i++)r+=`<circle cx="${(i*89)%640}" cy="${(i*53)%300}" r="${1.5+(i%3)}"/>`;s+=`<g fill="#fff" opacity=".9">${r}</g>`}
 if(o.k==='fog')s+=`<rect width="640" height="300" fill="#eef0f1" opacity=".45"/>`;
 return`<svg viewBox="0 0 640 300" role="img" aria-label="${esc(o.label)}">${s}</svg>`}
function sceneFromState(){const w=G.getWx(S,S.date),k=G.wxInfo(w.code)[1],Gd=S.ground,ps=S.fac.parcels,mud=ps.length?Math.max(...ps.filter(p=>p.load||p.res).map(p=>p.mud),0):0;
 return scene({k,mud,stab:S.fac.stabs.length>0,noArena:!S.fac.arenas.length,arena:S.fac.arenas.length?Gd.aw[S.fac.arenas[0].id]||0:0,frozen:Gd.frozen,frost:w.tmin<0,rain:w.rain,dry:Gd.soil<15&&[6,7,8,9].includes(G.mon(S.date)),manege:S.fac.maneges.length>0,building:S.fac.works.length>0,boxes:S.fac.boxes,
  horses:G.alive(S).filter(h=>h.out).map(h=>COATS[h.coat]),label:`La cour de l’écurie : ${G.wxInfo(w.code)[0].toLowerCase()}, ${G.alive(S).filter(h=>h.out).length} chevaux au pré`})}
const meter=(v,inv)=>{v=Math.round(Math.max(0,Math.min(100,v)));const c=inv?(v>70?'bad':v>45?'warn':''):(v<35?'bad':v<60?'warn':'');return`<span class="meter ${c}"><i style="width:${v}%"></i></span>`};
const stat=(l,v,inv,txt)=>`<div class="stat"><span>${l}</span>${meter(v,inv)}<b>${txt??Math.round(v)}</b></div>`;
const logList=a=>a.length?`<ul class="log">${a.map(l=>`<li class="${l.k}"><time>${dfmt(l.d,{day:'numeric',month:'short'})}</time><span>${esc(l.t)}</span></li>`).join('')}</ul>`:'<p class="empty">Rien à signaler.</p>';
const HOLN={Toussaint:'de la Toussaint','Noël':'de Noël',Hiver:'d’hiver',Printemps:'de printemps','Été':'d’été'};
const opt=(v,l,cur)=>`<option value="${v}" ${String(v)===String(cur)?'selected':''}>${esc(l)}</option>`;

/* ---------- Structure ---------- */
const TABN=[['accueil','Accueil'],['chevaux','Chevaux'],['boxes','Boxes'],['cavaliers','Cavaliers'],['stages','Stages'],['equipe','Équipe'],['stocks','Stocks'],['concours','Concours'],['installations','Installations'],['finances','Finances'],['journal','Journal'],['options','Options']];
let view=null,isoSel=null,isoEdit=false,isoLastT=-1,isoTC={k:null,v:null};
const spark=(a,inv)=>{if(a.length<2)return'';const lo=Math.min(...a),hi=Math.max(...a),r=hi-lo||1;return`<svg class="spark" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><polyline points="${a.map((v,i)=>`${(i/(a.length-1)*100).toFixed(1)},${(22-(v-lo)/r*20).toFixed(1)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`};
function render(){if(!S)return;const sc=G.scores(S),al=G.alerts(S),reel=S.mode==='reel',hs=S.hist.slice(-60);
 S.layout=ISO.autoLayout(S.fac,S.layout);
 if(!document.getElementById('gshell')){if(view){view.destroy();view=null}
  $('#app').innerHTML=`<div id="gshell"><div id="g-top"></div><section class="hero band"><figure class="iso" id="isofig"><canvas id="isocv" aria-label="Vue animée de la propriété : touche un élément pour le détail"></canvas><div class="isobar" id="isobar"></div><div class="wxchip" id="wxchip"></div><div class="isotip" id="isotip" hidden></div><div class="isoedit" id="isoedit" hidden></div></figure><div class="wx" id="g-wx"></div></section><nav class="tabs scroll" id="g-nav" aria-label="Sections"></nav><main class="band body" id="g-main"></main><div class="mbar" id="g-bar"></div></div>`;mountView()}
 $('#g-top').innerHTML=`<header class="top band"><div class="brand"><h1>${esc(S.name)}</h1><p>${dlong(S.date)} · ${esc(S.loc.name)} · ${reel?'temps réel':'temps accéléré'}</p></div>
 <dl class="kpis"><div><dt>Trésorerie</dt><dd class="${S.money<0?'neg':''}">${eur(S.money)}</dd>${spark(hs.map(h=>h.money))}</div><div><dt>Réputation</dt><dd>${Math.round(S.rep)}<small> / 100</small></dd>${spark(hs.map(h=>h.rep))}</div><div><dt>Bien-être<span class="lg"> chevaux</span></dt><dd>${Math.round(sc.W)}<small> / 100</small></dd>${spark(hs.map(h=>h.W))}</div><div><dt>Satisfaction<span class="lg"> cavaliers</span></dt><dd>${Math.round(sc.RS)}<small> / 100</small></dd>${spark(hs.map(h=>h.RS))}</div></dl>
 <div class="adv">${reel?'<p class="rt">La journée se termine d’elle-même à minuit. Reviens demain pour la suite.</p>':`<button class="btn primary" data-act="next" ${S.over?'disabled':''}>Terminer la journée</button><button class="btn ghost" data-act="week" ${S.over?'disabled':''}>Avancer 7 jours</button>`}</div></header>
 ${S.over?`<section class="over band"><h2>Fin de partie</h2><p>${esc(S.over)}</p><button class="btn primary" data-act="new">Nouvelle partie</button></section>`:''}`;
 $('#g-wx').innerHTML=hero();{const t=G.forecast(S,1)[0].w,[lab]=G.wxInfo(t.code),c=document.getElementById('wxchip');if(c)c.textContent=`${lab} · ${Math.round(t.tmin)}° / ${Math.round(t.tmax)}°`}
 document.getElementById('gshell').dataset.tab=tab;{const f=document.getElementById('isofig');if(f)f.classList.toggle('editing',!!isoEdit)}
 $('#g-nav').innerHTML=TABN.map(([k,l])=>`<button aria-current="${tab===k}" data-act="tab:${k}">${l}${k==='accueil'&&al.length?` <em class="${al.some(a=>a.k==='bad')?'b':''}">${al.length}</em>`:''}</button>`).join('');
 {const MAIN=['accueil','chevaux','boxes','equipe'],more=TABN.filter(([k])=>!MAIN.includes(k)),inMore=!MAIN.includes(tab),nAl=al.length;
  $('#g-bar').innerHTML=`${moreOpen?`<div class="msheet" role="dialog" aria-label="Autres sections">${more.map(([k,l])=>`<button data-act="tab:${k}" aria-current="${tab===k}">${l}</button>`).join('')}</div>`:''}
  ${reel||S.over?'':'<div class="mact"><button class="btn primary" data-act="next">Terminer la journée</button><button class="btn ghost" data-act="week">+ 7 jours</button></div>'}
  <div class="mtabs" role="navigation" aria-label="Sections">${MAIN.map(k=>[k,TABN.find(t=>t[0]===k)[1]]).map(([k,l])=>`<button data-act="tab:${k}" aria-current="${tab===k&&!moreOpen}">${l}${k==='accueil'&&nAl?` <em class="${al.some(a=>a.k==='bad')?'b':''}">${nAl}</em>`:''}</button>`).join('')}<button data-act="more" aria-expanded="${moreOpen}" aria-current="${inMore||moreOpen}">Plus</button></div>`}
 $('#g-main').innerHTML=`${flash?`<div class="flash" role="status">${flash}</div>`:''}${TABS[tab](al)}`;
 isoBar();isoEditBar();flash='';drawCharts();if(tab==='concours')updHost();if(tab==='stages')updStage()}
function isoData(){if(!S)return null;const k=S.date+'|'+S.log.length+'|'+S.ledger.length;if(isoTC.k!==k)isoTC={k,v:G.forecast(S,1)[0]};return{S,G,fac:S.fac,layout:S.layout,wx:G.getWx(S,S.date),today:isoTC.v,ground:S.ground,date:S.date}}
function mountView(){const cv=$('#isocv');if(!cv)return;view=ISO.mount(cv,{data:isoData,startHour:10,speed:.25,focus:matchMedia('(max-width:600px)').matches,onPick:isoPick,onLayout:()=>{save();isoEditBar()},onSelect:k=>{isoSel=k;isoEditBar()},onHour:isoHour,keepView:true})}
const fmtH=h=>`${Math.floor(h)} h ${String(Math.floor(h%1*60)).padStart(2,'0')}`;
function isoHour(h,pl){const t=Math.floor(h*6);if(t===isoLastT)return;isoLastT=t;const e=document.getElementById('isoh');if(e)e.textContent=fmtH(h);const r=document.getElementById('isor');if(r&&document.activeElement!==r)r.value=h.toFixed(1)}
function isoBar(){const b=document.getElementById('isobar');if(!b||!view)return;const reel=S&&S.mode==='reel';
 b.innerHTML=`${reel?'<span class="ib lbl">Heure réelle</span>':`<button class="ib" data-iso="play">${view.playing?'Pause':'Lecture'}</button>`}<b id="isoh">${fmtH(view.hour)}</b>${reel?'':`<input type="range" id="isor" min="0" max="23.9" step="0.1" value="${view.hour.toFixed(1)}" aria-label="Heure de la journée">`}<span class="grow"></span><button class="ib" data-iso="zout" aria-label="Dézoomer">−</button><button class="ib" data-iso="zin" aria-label="Zoomer">+</button><button class="ib" data-iso="fit">Recentrer</button><button class="ib" data-iso="edit" aria-pressed="${isoEdit}">${isoEdit?'Terminer':'Réaménager'}</button><button class="ib" data-iso="big">${document.getElementById('isofig')?.classList.contains('big')?'Réduire':'Plein écran'}</button>`}
function isoCtx(){return S?{fac:S.fac,get L(){return S.layout},set L(v){S.layout=v},save}:{fac:D.fac,get L(){return D.layout},set L(v){D.layout=v},save:saveDraft}}
function overlaps(fac,L){const R=ISO.rects(fac,L),o=[];R.forEach((a,i)=>R.slice(i+1).forEach(b=>{if(ISO.hit(a,b))o.push(`${a.label} et ${b.label}`)}));return o}
function isoEditBar(){const e=document.getElementById('isoedit');if(!e)return;const C=isoCtx(),wiz=!S;if(!isoEdit&&!wiz){e.hidden=true;return}e.hidden=false;
 const it=isoSel&&ISO.items(C.fac).find(x=>x.key===isoSel),ov=overlaps(C.fac,C.L);
 e.innerHTML=`<p>${it?`<b>${esc(it.label)}</b>`:'Glisse un élément pour le déplacer, touche-le pour le choisir.'}</p><div class="row">${it?`<button class="btn sm" data-iso="rot">Pivoter</button>${it.kind==='parcel'?'<button class="btn sm" data-iso="long">Plus long</button><button class="btn sm" data-iso="wide">Plus large</button>':''}`:''}<button class="btn sm ghost" data-iso="auto">Disposition automatique</button>${wiz?'':'<button class="btn sm primary" data-iso="edit">Terminer</button>'}</div>${ov.length?`<p class="badc">Chevauchement : ${esc(ov.slice(0,3).join(' · '))}${ov.length>3?'…':''}</p>`:''}`}
function isoAct(k){const C=isoCtx();
 if(k==='play'&&view){view.toggle();isoBar();return}if(k==='zin'&&view)return view.zoom(1.25);if(k==='zout'&&view)return view.zoom(.8);if(k==='fit'&&view)return view.fit();
 if(k==='big'){const f=document.getElementById('isofig');f.classList.toggle('big');document.body.classList.toggle('noscroll',f.classList.contains('big'));setTimeout(()=>view&&view.fit(),50);isoBar();return}
 if(k==='edit'){isoEdit=!isoEdit;isoSel=null;view&&view.setEdit(isoEdit);view&&view.select(null);hideTip();isoBar();isoEditBar();return}
 const l=isoSel&&C.L[isoSel];
 if(k==='rot'&&l){l.rot=!l.rot}if(k==='long'&&l){l.r=Math.min(6,(l.r||1)*1.3)}if(k==='wide'&&l){l.r=Math.max(.17,(l.r||1)/1.3)}
 if(k==='auto'){C.L=ISO.autoLayout(C.fac,null,true);isoSel=null;view&&view.select(null);view&&view.fit()}
 C.save();isoEditBar()}
const hideTip=()=>{const t=document.getElementById('isotip');if(t)t.hidden=true};
function isoPick(p,sx,sy){const t=document.getElementById('isotip');if(!t||!S)return;if(!p||isoEdit){t.hidden=true;return}
 t.innerHTML=`<button class="x" data-iso="close" aria-label="Fermer">×</button>${tipHTML(p)}`;t.hidden=false;const f=document.getElementById('isofig').getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight;
 t.style.left=Math.max(8,Math.min(f.width-w-8,sx+12))+'px';t.style.top=Math.max(8,Math.min(f.height-h-8,sy-h/2))+'px'}
function tipHTML(p){if(p.type==='horse'){const h=S.horses.find(x=>x.id===p.id);if(!h)return'';const o=h.owner?G.rider(S,h.owner):null;
  return`<div class="tiph">${PORTRAIT.svg(h,56)}<div><b>${esc(h.name)}</b><small>${esc(h.race)} · ${o?esc(o.name):'cheval de club'}</small><small>${esc(G.housingLabel(S,h))}</small></div></div>${stat('Santé',h.health)}${stat('Moral',h.moral)}${stat('Fatigue',h.fatigue,1)}${h.conds.length?`<p class="badc">${h.conds.map(c=>G.COND[c.t].l).join(', ')}</p>`:''}<button class="btn sm" data-act="selh:${h.id}">Voir la fiche</button>`}
 const[k,id]=p.key.split(':'),A=G.alive(S),o=G.occupancy(S),F=S.fac;
 if(k==='parcel'){const q=G.parcel(S,id);if(!q)return'';const on=A.filter(h=>h.pid===id||(h.housing==='pre'&&G.horseParcel(S,h)===q));
  return`<h3>${esc(q.name)}</h3><p class="hint">${G.PTYPE[q.type].l}, ${String(q.ha).replace('.',',')} ha${q.abri?', avec abri':''}</p>${G.PTYPE[q.type].grow?stat('Herbe',q.grass):''}${stat('Boue',q.mud,1)}${G.PTYPE[q.type].grow?stat('Usure',q.damage,1):''}<p class="hint">${on.length?on.map(h=>esc(h.name)).join(', '):'Aucun cheval aujourd’hui.'}</p><button class="btn sm" data-act="ptog:${id}" ${q.regUntil?'disabled':''}>${q.open?'Fermer':'Ouvrir'} la parcelle</button>`}
 if(k==='arena'){const a=F.arenas.find(x=>x.id===id),st=isoTC.v&&isoTC.v.g.ar.find(x=>x.id===id);if(!a)return'';return`<h3>${esc(a.name)}</h3><p class="hint">${G.dims(a.size).lab} · ${G.SURF[a.surf].l}${a.surf!=='herbe'?` · drainage ${a.drain}/3`:''}</p>${stat('Sèche',100-(S.ground.aw[id]||0))}<p>Aujourd’hui : <b class="${st&&st.out?'okc':'badc'}">${st&&st.out?'praticable':st?st.why:'—'}</b></p>${a.surf!=='herbe'&&a.drain<3?`<button class="btn sm" data-act="arena:${id}:drain">Drainer · ${eur(G.arenaWorkCost(a,'drain'))}</button>`:''}`}
 if(k==='barn'){const inn=A.filter(h=>h.housing==='box'&&!h.out);return`<h3>Écurie</h3><p>${o.box} boxes occupés sur ${F.boxes}.</p><p class="hint">${inn.length?'Au box en ce moment : '+inn.map(h=>esc(h.name)).join(', '):'Tous les chevaux du box sont sortis.'}</p>`}
 if(k==='hay'){const aut=x=>{const c=S.cons[x],a=c.length?c.reduce((u,v)=>u+v,0)/c.length:0;return a?Math.floor(S.stock[x].q/a)+' j':'—'};return`<h3>Hangar</h3><p>Foin : ${kg(S.stock.foin.q)} (${aut('foin')})<br>Paille : ${kg(S.stock.paille.q)} (${aut('paille')})<br>Granulés : ${kg(S.stock.gran.q)} (${aut('gran')})</p><button class="btn sm" data-act="tab:stocks">Commander</button>`}
 if(k==='stab'){const x=G.stab(S,id);if(!x)return'';const n=o.stab[id]||0;return`<h3>${esc(x.name)}</h3><p>${n} / ${x.cap} chevaux · ${n?Math.round(x.m2/n):x.m2} m² par cheval</p><p class="hint">${A.filter(h=>h.housing==='stab'&&h.stab===id).map(h=>esc(h.name)).join(', ')||'Vide'}</p>`}
 if(k==='manege'){const m=F.maneges.find(x=>x.id===id);return m?`<h3>${esc(m.name)}</h3><p>${G.dims(m.size).lab}, couvert : toujours praticable.</p>`:''}
 if(k==='park')return`<h3>Parking</h3><p>${F.parking} places, soit environ ${F.parking*3} engagements pour un concours.</p>`;
 if(k==='club')return'<h3>Club-house</h3><p>Les clients s’y retrouvent, la buvette tourne les jours de concours.</p>';
 if(k==='rond')return'<h3>Rond de longe</h3><p>Pour travailler un cheval quand la carrière est fermée.</p>';
 if(k==='fum')return'<h3>Fumière</h3><p>Le fumier des boxes finit ici avant d’être épandu.</p>';
 return`<p>${esc(p.label||'')}</p>`}
function hero(){const fc=G.forecast(S,7),t=fc[0],w=t.w,[lab,k]=G.wxInfo(w.code),Gd=S.ground,out=G.alive(S).filter(h=>h.out).length;
 const nA=S.fac.arenas.length,okA=t.g.ar.filter(a=>a.out).length,nM=S.fac.maneges.length,a0=S.fac.arenas[0];
 const arenaTxt=(!nA?'Aucune':nA===1?(t.g.out?'Praticable':`Fermée : ${t.g.why}`):`${okA} sur ${nA} praticables`)+(nM?` · ${nM>1?nM+' manèges':'manège'}`:'');
 const gp=S.fac.parcels.filter(p=>G.PTYPE[p.type].grow>=1),ha=gp.reduce((a,p)=>a+p.ha,0),grass=ha?gp.reduce((a,p)=>a+p.grass*p.ha,0)/ha:0,used=S.fac.parcels.filter(p=>p.load||p.res),worst=used.sort((a,b)=>b.mud-a.mud)[0];
 return`<div class="now">${icon(k,58)}<div><b>${lab}</b><span>${Math.round(w.tmin)}° / ${Math.round(w.tmax)}° · ${w.rain} mm · vent ${w.wind} km/h</span><span class="src">${w.src==='réel'?'Météo réelle':'Météo simulée'}</span></div></div>
 <ul class="terrain"><li><span>Carrière${nA>1?'s':''}</span>${meter(a0?100-(Gd.aw[a0.id]||0):0)}<b class="${t.ok?'okc':'badc'}">${arenaTxt}</b></li><li><span>Herbe des prés</span>${meter(grass)}<b>${Math.round(grass)} %</b></li><li><span>Boue</span>${meter(worst?worst.mud:0,1)}<b>${worst?`${Math.round(worst.mud)} % (${esc(worst.name)})`:'—'}</b></li><li><span>Sucres de l’herbe</span><i></i><b class="${Gd.sugar==='élevé'?'badc':Gd.sugar==='moyen'?'warnc':''}">${Gd.sugar}</b></li></ul>
 <ol class="fc">${fc.map((f,i)=>{const[l,kk]=G.wxInfo(f.w.code);return`<li><span>${i?dfmt(f.d,{weekday:'short'}):'auj.'}</span>${icon(kk,28)}<b>${Math.round(f.w.tmax)}°</b><small>${Math.round(f.w.tmin)}°</small><small>${f.w.rain>=.5?Math.round(f.w.rain)+' mm':'·'}</small><i class="dot ${f.ok?'':'no'}" title="${f.ok?'Carrière praticable':'Carrière fermée'}"></i><span class="sr">${l}, ${f.ok?'carrière praticable':'carrière fermée'}</span></li>`}).join('')}</ol>
 <p class="note">Point vert : carrière praticable ce jour-là. ${out} chevaux dehors, ${S.fac.parcels.filter(p=>p.open).length} parcelle(s) ouverte(s) sur ${S.fac.parcels.length}. ${esc(S.wx.note||'')}</p>`}

/* ---------- Onglets ---------- */
const TABS={
boxes(){const bx=S.fac.bx,sel=G.boxOf(S,selB)||bx[0],occ=G.boxHorse(S,sel.id),A=G.alive(S),boxed=A.filter(h=>h.housing==='box');
 const warn=h=>{const f=G.rivalNeighbors(S,h)[0];return f?`Ne s’entend pas avec ${f.name}`:G.needsBig(h)&&!G.boxOf(S,h.box)?.big?'Box petit pour ce cheval':''};
 const card=b=>{const h=G.boxHorse(S,b.id),w=h?warn(h):'';return`<button class="bxc${h&&h.out?' out':''}${w?' foe':''}" data-act="selb:${b.id}" aria-pressed="${b.id===sel.id}" aria-label="Box ${b.id}, ${h?esc(h.name):'libre'}${w?', '+esc(w):''}"><span class="bxn"><span>${b.id}</span><span>${b.inf?'infirmerie':b.big?'grand':b.pad?'paddock':''}</span></span>${h?`${PORTRAIT.svg(h,48)}<b>${esc(h.name)}</b><small>${h.out?'Dehors':'Au box'}</small>`:'<span class="bxe">Libre</span>'}${w?`<em>${esc(w)}</em>`:''}</button>`};
 const half=bx.filter(b=>b.id[0]===bx[0].id[0]),rest=bx.filter(b=>!half.includes(b));
 const w=occ?warn(occ):'',sick=occ&&G.wantsInf(occ)&&!sel.inf;
 return`<div class="grid2"><section class="card"><h2>Les boxes</h2><p class="sum">${boxed.length} occupés sur ${bx.length} · ${boxed.filter(h=>h.out).length} dehors en ce moment</p>
 <div class="bxg">${half.map(card).join('')}</div><div class="bxa">Allée centrale</div><div class="bxg">${rest.map(card).join('')}</div>
 <p class="hint">Grand box : 4 × 4 m. Box standard : 3 × 3,5 m. Les chevaux de ${G.BIGKG} kg et plus y sont plus à l’aise.</p></section>
 <section class="card"><p class="hint">Box sélectionné</p><h2>Box ${sel.id}</h2><p class="sum">${sel.big?'4 × 4 m':'3 × 3,5 m'}${sel.inf?' · infirmerie, sol souple':''}${sel.pad?' · paddock attenant':''}</p>
 ${occ?`<p><b>${esc(occ.name)}</b>, ${esc(occ.race)}, ${occ.weight} kg · santé ${Math.round(occ.health)} · moral ${Math.round(occ.moral)}</p>${w?`<p class="badc">${esc(w)}. Échange-le avec un autre cheval.</p>`:''}${sick?'<p class="warnc">Ce cheval est en soins : l’infirmerie l’aiderait à guérir.</p>':''}<p><button class="btn sm" data-act="selh:${occ.id}">Voir la fiche</button></p>`:'<p class="empty">Box libre.</p>'}
 <label class="field"><span>${occ?'Échanger avec':'Installer'}</span><select data-chg="boxput:${sel.id}"><option value="">Choisir un cheval</option>${boxed.filter(h=>h!==occ).map(h=>`<option value="${h.id}">${esc(h.name)} (box ${h.box||'—'})</option>`).join('')}</select></label>
 <p class="hint">Deux chevaux qui ne s’entendent pas côte à côte : coups dans la cloison, moral en baisse, plaies. Un grand cheval dans un petit box se fatigue davantage. Les chevaux en soins guérissent mieux à l’infirmerie.</p></section></div>`},
accueil(al){const y=S.yday,ylog=y?S.log.filter(l=>l.d===y.d):[],wd=G.dow(S.date),today=S.reprises.filter(R=>R.day===wd&&R.size>0),fc=G.forecast(S,1)[0];
 const soon=S.engag.filter(e=>G.daysBetween(S.date,e.d)<=7).sort((a,b)=>a.d<b.d?-1:1);
 return`${timeline()}<div class="grid2"><section class="card"><h2>À faire</h2>${al.length?`<ul class="alerts">${al.map(a=>`<li class="${a.k}"><span>${esc(a.t)}</span><button class="btn sm" data-act="${a.act}">${esc(a.btn)}</button></li>`).join('')}</ul>`:'<p class="empty">Rien d’urgent. Les chevaux te disent merci.</p>'}</section>
 <section class="card"><h2>Décisions du jour</h2>
 <label class="field"><span>Sorties au pré des chevaux au box</span><select data-chg="pol">${opt('auto','Selon la météo',S.policy.sortie)}${opt('toujours','Toujours sortir',S.policy.sortie)}${opt('jamais','Garder au box',S.policy.sortie)}</select></label>
 <h3>Parcelles ouvertes aujourd’hui</h3><ul class="plist">${S.fac.parcels.map(p=>`<li><label class="check"><input type="checkbox" data-chg="popen:${p.id}" ${p.open?'checked':''} ${p.regUntil?'disabled':''}><span>${esc(p.name)}<small>${G.PTYPE[p.type].l}, ${String(p.ha).replace('.',',')} ha · boue ${Math.round(p.mud)} %${G.PTYPE[p.type].grow?` · herbe ${Math.round(p.grass)} %`:''}${p.regUntil?' · regarnissage en cours':''}</small></span></label></li>`).join('')}</ul><p class="hint">« Selon la météo » garde les chevaux au box en cas d’orage, de déluge, de grand gel ou de canicule. Fermer une parcelle détrempée la protège : les chevaux du box n’y sortent plus, ceux qui y vivent restent cantonnés près de l’abri, dans la boue.</p>
 <h3>Reprises d’aujourd’hui</h3>${today.length?`<ul class="list">${today.map(R=>`<li><b>${esc(R.hour)}</b> ${esc(R.label)} · ${R.size} élèves${fc.ok?'':' · <em class="badc">annulée si la carrière reste fermée</em>'}</li>`).join('')}</ul>`:'<p class="empty">Pas de reprise aujourd’hui.</p>'}
 <h3>Concours des 7 prochains jours</h3>${soon.length?`<ul class="list">${soon.map(e=>{const h=S.horses.find(x=>x.id===e.h),r=G.rider(S,e.r);return`<li><b>${dmed(e.d)}</b> ${esc(h?.name)} et ${esc(r?.name)} · ${G.LV[e.lv].n}</li>`}).join('')}</ul>`:'<p class="empty">Aucun engagement.</p>'}
 </section></div>
 <section class="card"><h2>${y?`Bilan du ${dlong(y.d)}`:'Pour commencer'}</h2>${y?`<p class="sum">${y.lessons} reprise(s) données, ${y.cancel} annulée(s), ${y.out} chevaux sortis${y.falls?`, ${y.falls} chute(s)`:''}.</p>`:''}${logList(y?ylog:S.log.slice(0,5))}</section>
 <details class="card help"><summary><h2>Comment ça marche</h2></summary><div class="cols3">
 <div><h3>Une journée</h3><p>Le matin, tu règles les sorties, les rations et le travail. Quand tu termines la journée, la simulation joue la météo, les reprises, l’entraînement, l’alimentation et la santé. Le bilan apparaît ici.</p></div>
 <div><h3>La météo</h3><p>La pluie s’accumule dans le sol. Une carrière détrempée ou gelée annule les reprises. Les prés trop boueux donnent de la gale de boue et des abcès. Après une nuit froide et une journée de soleil, l’herbe se charge en sucres, ce qui expose à la fourbure. La canicule rend le travail dangereux.</p></div>
 <div><h3>Les comptes</h3><p>Le 1er du mois, pensions et forfaits sont encaissés, puis salaires, assurances, énergie et emprunts sont prélevés. Les soins des chevaux de propriétaires leur sont refacturés, ceux des chevaux de club sont à ta charge.</p></div></div></details>`},

chevaux(){const A=G.alive(S),h=A.find(x=>x.id===selH);
 return`${h?horseDetail(h):'<p class="hint">Touche une fiche pour régler la ration, le travail et les soins du cheval.</p>'}<div class="hgrid">${A.map(horseCard).join('')}</div>
 <section class="card"><h2>Marché aux chevaux de club</h2><p class="hint">Renouvelé chaque trimestre. Plus de chevaux de club, c’est plus de reprises possibles sans épuiser la cavalerie.</p>
 <div class="scroll"><table class="stack"><thead><tr><th>Cheval</th><th>Race</th><th>Âge</th><th class="n">CSO</th><th class="n">Dressage</th><th>Caractère</th><th class="n">Prix</th><th></th></tr></thead><tbody>${S.horseMarket.map((m,i)=>`<tr><td><span class="mini">${PORTRAIT.svg(m,40)}</span><b>${esc(m.name)}</b></td><td>${esc(m.race)}${m.lam?' · sensible à la fourbure':''}</td><td>${m.age} ans</td><td class="n">${m.cso}</td><td class="n">${m.dress}</td><td>${m.temper}</td><td class="n">${eur(m.price)}</td><td><button class="btn sm" data-act="buy:${i}">Acheter</button></td></tr>`).join('')||'<tr><td colspan="8">Plus de chevaux à vendre ce trimestre.</td></tr>'}</tbody></table></div></section>`},

cavaliers(){const P=S.riders.filter(r=>r.kind==='proprio'),C=S.riders.filter(r=>r.kind!=='proprio'),A=G.alive(S),cap=G.capacity(S);
 return`${S.prospects.length?`<section class="card"><h2>Demandes de pension</h2><div class="pros">${S.prospects.map(p=>`<article><div class="tiph">${PORTRAIT.svg({...p.horse,owner:1},52)}<h3>${esc(p.name)} et ${esc(p.horse.name)}</h3></div><p>${esc(p.horse.race)}, ${p.horse.age} ans · pension ${p.pens==='box'?'au box':p.pens==='stab'?'en stabulation':'au pré'}${p.travail?' avec travail':''} · ${eur(S.price[p.pens]+(p.travail?S.price.travail:0))} par mois${p.compet?` · veut sortir en ${p.compet}`:''}. Réponse attendue avant le ${dfmt(p.until,{day:'numeric',month:'long'})}.</p><div class="row"><button class="btn primary sm" data-act="accept:${p.id}">Accepter</button><button class="btn ghost sm" data-act="refuse:${p.id}">Refuser</button></div></article>`).join('')}</div></section>`:''}
 <section class="card"><h2>Propriétaires</h2><div class="scroll"><table class="stack"><thead><tr><th>Nom</th><th>Cheval</th><th>Pension</th><th class="n">Niveau</th><th>Satisfaction</th></tr></thead><tbody>${P.map(r=>{const h=S.horses.find(x=>x.id===r.horse);return`<tr><td><b>${esc(r.name)}</b>${r.compet?` · ${r.compet}`:''}${r.inj?` · <span class="badc">blessé(e) ${r.inj} j</span>`:''}</td><td>${h?`<a href="#" data-act="selh:${h.id}">${esc(h.name)}</a>`:'—'}</td><td>${h?esc(G.housingLabel(S,h)):''}${r.travail?' + travail':''} · ${h?eur(G.ownerPrice(S,h,r)):''}</td><td class="n">${Math.round(r.level)}</td><td>${stat('',r.sat)}</td></tr>`}).join('')||'<tr><td colspan="5">Aucun propriétaire.</td></tr>'}</tbody></table></div></section>
 <div class="grid2"><section class="card"><h2>Reprises</h2><div class="scroll"><table class="stack"><thead><tr><th>Jour</th><th>Reprise</th><th class="n">Élèves</th><th>Satisfaction</th></tr></thead><tbody>${S.reprises.slice().sort((a,b)=>((a.day+6)%7)-((b.day+6)%7)).map(R=>`<tr><td>${DOW[R.day]} ${esc(R.hour)}</td><td>${esc(R.label)}</td><td class="n">${R.size} / ${R.cap}</td><td>${stat('',R.sat)}</td></tr>`).join('')}</tbody></table></div><p class="hint">Forfait : ${eur(S.price.forfait)} par élève et par mois. Les élèves contents font venir leurs amis, surtout à la rentrée de septembre.</p></section>
 <section class="card"><h2>Cavaliers de concours</h2><ul class="list">${C.map(r=>`<li><b>${esc(r.name)}</b> · niveau ${Math.round(r.level)}${r.inj?` · <span class="badc">blessé(e) ${r.inj} j</span>`:''}${r.kind==='eleve'?` · satisfaction ${Math.round(r.sat)}`:''}</li>`).join('')}</ul><p class="hint">Les élèves et le moniteur montent les chevaux de club. Le moniteur peut aussi sortir les chevaux de propriétaires.</p></section></div>
 <p class="hint">L’équipe, son planning et les embauches sont dans l’onglet <a href="#" data-act="tab:equipe">Équipe</a>.</p>`},

stocks(){const card=k=>{const st=S.stock[k],c=S.cons[k],avg=c.length?c.reduce((a,b)=>a+b,0)/c.length:0,aut=avg?Math.floor(st.q/avg):null,I=G.ITEMS[k];
  const price=k==='foin'?null:I.p*(k==='paille'?S.market.foin:1);
  return`<section class="card stock"><h2>${k==='foin'?'Foin':k==='gran'?'Granulés':'Paille (litière)'}</h2><p class="big">${kg(st.q)}</p>
  <p class="sum">${avg?`${kg(avg)} par jour · <b class="${aut<3?'badc':aut<7?'warnc':''}">${aut} jours d’autonomie</b>`:'Consommation pas encore mesurée.'}${k==='foin'?`<br>Qualité du stock : ${st.qual} / 100${st.qual<55?' · <span class="warnc">poussiéreux, risque de toux</span>':''}`:''}</p>
  <div class="order"><select id="q-${k}" aria-label="Quantité">${[500,1000,2000,4000,8000].map(q=>opt(q,kg(q),k==='gran'?500:2000)).join('')}</select>
  ${k==='foin'?`<select id="g-foin" aria-label="Qualité">${Object.entries(I.grades).map(([g,v])=>opt(g,`${v.l} · ${(v.p*S.market.foin).toFixed(2).replace('.',',')} €/kg`,'std')).join('')}</select>`:`<span class="pr">${price.toFixed(2).replace('.',',')} €/kg</span>`}
  <button class="btn primary sm" data-act="order:${k}">Commander</button></div><p class="hint">Livraison en ${I.delay} jours environ, payée à la commande.</p></section>`};
 const pend=S.orders.slice().sort((a,b)=>a.d<b.d?-1:1);
 return`${S.market.foin>1.05?`<p class="flash warn">Sécheresse : le fourrage coûte ${Math.round((S.market.foin-1)*100)} % plus cher que d’habitude.</p>`:''}<div class="grid3">${['foin','gran','paille'].map(card).join('')}</div>
 <section class="card"><h2>Autonomie des stocks</h2><div class="fig sm" data-chart="stocks"><svg></svg></div><p class="legend"><i style="background:var(--sand)"></i>Foin <i style="background:var(--amber)"></i>Paille <i style="background:var(--green)"></i>Granulés <i style="background:var(--red)"></i>Seuil de 7 jours</p></section>
 <section class="card"><h2>Livraisons attendues</h2>${pend.length?`<ul class="list">${pend.map(o=>`<li><b>${dmed(o.d)}</b> · ${kg(o.q)} de ${G.ITEMS[o.item].label}</li>`).join('')}</ul>`:'<p class="empty">Aucune commande en cours.</p>'}
 <p class="hint">Un cheval mange environ 1,5 à 2 % de son poids en fourrage par jour. Les chevaux qui sortent sur une bonne herbe en mangent moins, mais leurs rations ne baissent pas toutes seules : à toi de les ajuster dans leurs fiches.</p></section>`},

concours(){const A=G.alive(S),R=S.riders.filter(r=>!r.inj),dates=Object.keys(S.events).filter(d=>d>S.date).sort();
 const evForm=ev=>{const hs=A.filter(h=>!S.engag.some(e=>e.d===ev.d&&e.h===h.id)),rs=R.filter(r=>!S.engag.some(e=>e.d===ev.d&&e.r===r.id));
  return`<form class="evf" id="ev-${ev.id}" data-ev="${ev.id}"><select name="lv" data-chg="est:${ev.id}" aria-label="Épreuve">${ev.lv.map(l=>opt(l,`${G.LV[l].n} · engagement ${G.LV[l].fee} €`,ev.lv[0])).join('')}</select>
  <select name="h" data-chg="est:${ev.id}" aria-label="Cheval">${opt('','Cheval…','')}${hs.map(h=>opt(h.id,h.name+(h.owner?' (propriétaire)':''),'')).join('')}</select>
  <select name="r" data-chg="est:${ev.id}" aria-label="Cavalier">${opt('','Cavalier…','')}${rs.map(r=>opt(r.id,r.name,'')).join('')}</select>
  <button type="button" class="btn primary sm" data-act="engage:${ev.id}">Engager</button><output id="est-${ev.id}" class="est">Choisis un cheval et un cavalier pour voir s’il est prêt.</output></form>`};
 const caps=G.hostCaps(S.fac),hd=[];for(let i=14;i<=35;i++){const d=G.addDays(S.date,i);if([0,6].includes(G.dow(d))&&!S.hosted.some(x=>x.d===d&&x.status==='prévu'))hd.push(d)}
 const okD=['cso','dress'].filter(k=>caps[k].ok),planned=S.hosted.filter(x=>x.status==='prévu'),past=S.hosted.filter(x=>x.status!=='prévu').slice(-6).reverse();
 const hostCard=`<section class="card host"><h2>Organiser un concours chez toi</h2>
 <ul class="caps">${[['cso','CSO'],['dress','Dressage']].map(([k,l])=>`<li class="${caps[k].ok?'ok':'no'}"><b>${l}</b> ${caps[k].ok?`possible jusqu’en ${G.LV[caps[k].maxLv].n} : piste ${esc(caps[k].piste.name)} (${G.dims(caps[k].piste.size).lab}), détente ${esc(caps[k].det.name)}`:`impossible : il faut ${caps[k].need}`}</li>`).join('')}<li><b>Parking</b> ${S.fac.parking} places, soit environ ${caps.maxEntries} engagements au maximum${S.fac.clubhouse?' · club-house ouvert':''}</li></ul>
 ${okD.length?`<div class="hostf"><label class="field"><span>Date</span><select id="h-d" data-chg="hostest">${hd.map(d=>opt(d,dlong(d),hd[0])).join('')}</select></label><label class="field"><span>Discipline</span><select id="h-disc" data-chg="hostest">${okD.map(k=>opt(k,k==='cso'?'CSO':'Dressage',okD[0])).join('')}</select></label><label class="field"><span>Du niveau</span><select id="h-lo" data-chg="hostest">${G.LV.map((L,i)=>opt(i,L.n,0)).join('')}</select></label><label class="field"><span>Au niveau</span><select id="h-hi" data-chg="hostest">${G.LV.map((L,i)=>opt(i,L.n,3)).join('')}</select></label></div>
 <output id="h-est" class="est"></output><button class="btn primary" data-act="host">Déclarer le concours (60 €)</button>`:'<p class="hint">Agrandis tes installations dans l’onglet Installations pour pouvoir en accueillir.</p>'}
 ${planned.length?`<h3>Prévus</h3><ul class="list">${planned.map(H=>`<li><b>${dmed(H.d)}</b> ${H.disc==='cso'?'CSO':'Dressage'} ${G.LV[H.lv[0]].n} à ${G.LV[H.lv[H.lv.length-1]].n} sur ${esc(H.pisteName)} <button class="btn ghost sm" data-act="unhost:${H.id}">Annuler</button></li>`).join('')}</ul>`:''}
 ${past.length?`<h3>Déjà organisés</h3><ul class="list">${past.map(H=>`<li><b>${dmed(H.d)}</b> ${H.disc==='cso'?'CSO':'Dressage'} · ${H.status==='fait'?`${H.entries} partants, net <span class="${H.net<0?'badc':'okc'}">${eur(H.net)}</span>`:'<span class="badc">annulé</span>'}</li>`).join('')}</ul>`:''}</section>`;
 return`${hostCard}<p class="hint">Le résultat dépend du niveau technique du cheval dans la discipline, du niveau du cavalier, de la condition physique, de la fatigue et du moral du cheval, de la météo du jour et d’un peu de chance. Un cheval engagé au-dessus de sa préparation risque surtout la blessure. Vaccins à jour obligatoires.</p>
 ${dates.map(d=>`<section class="card"><h2>${dlong(d)}</h2>${S.events[d].map(ev=>`<div class="ev"><h3>${ev.disc==='cso'?'CSO':'Dressage'} ${ev.home?'<em class="home">chez toi</em>':`à ${esc(ev.place)}`} <small>${ev.home?'pas de transport':`${ev.km} km · camion ${eur(ev.km*2.2)} aller-retour`}</small></h3>${evForm(ev)}</div>`).join('')}</section>`).join('')}
 <div class="grid2"><section class="card"><h2>Engagements</h2>${S.engag.length?`<ul class="list">${S.engag.slice().sort((a,b)=>a.d<b.d?-1:1).map(e=>{const h=S.horses.find(x=>x.id===e.h),r=G.rider(S,e.r),ev=(S.events[e.d]||[]).find(x=>x.id===e.ev),est=h&&r&&ev?G.compEstimate(h,r,ev.disc,e.lv):null;
  return`<li><b>${dmed(e.d)}</b> ${esc(h?.name)} et ${esc(r?.name)} · ${G.LV[e.lv].n}${ev?` ${ev.disc==='cso'?'CSO':'dressage'}`:''}${est?` · <span class="${est.label==='Prêt'?'okc':est.label==='Juste'?'warnc':'badc'}">${est.label}</span>`:''} <button class="btn ghost sm" data-act="unengage:${e.id}">Retirer</button></li>`}).join('')}</ul>`:'<p class="empty">Aucun engagement.</p>'}</section>
 <section class="card"><h2>Derniers résultats</h2>${S.results.length?`<ul class="log">${S.results.slice(0,15).map(r=>`<li class="${r.k}"><time>${dfmt(r.d,{day:'numeric',month:'short'})}</time><span>${esc(r.h)} et ${esc(r.r)}, ${esc(r.lvl)} ${r.disc==='cso'?'CSO':'dressage'} à ${esc(r.place)} : ${esc(r.txt)}</span></li>`).join('')}</ul>`:'<p class="empty">Pas encore de résultat.</p>'}</section></div>`},

installations(){const F=S.fac,Gd=S.ground,A=G.alive(S),o=G.occupancy(S),fc=G.forecast(S,1)[0];
 const per=p=>A.filter(h=>h.pid===p.id||(h.housing==='pre'&&G.horseParcel(S,h)===p)).length;
 const caps=G.hostCaps(F),capTxt=d=>caps[d].ok?`possible jusqu’en ${G.LV[caps[d].maxLv].n}, piste ${esc(caps[d].piste.name)}`:`impossible, il faut ${caps[d].need}`;
 return`<section class="card"><h2>Surfaces de travail</h2><div class="surfs">${F.arenas.map(a=>{const st=fc.g.ar.find(x=>x.id===a.id),dm=G.dims(a.size);return`<article><h3>${esc(a.name)} <small>${dm.lab} · ${G.SURF[a.surf].l}${a.surf!=='herbe'?` · drainage ${a.drain}/3`:''}</small></h3>${stat('Sèche',100-(Gd.aw[a.id]||0))}<p class="sum">${dm.cap} cavaliers en reprise. Aujourd’hui : <b class="${st&&st.out?'okc':'badc'}">${st&&st.out?'praticable':st?st.why:'—'}</b></p>${a.surf!=='herbe'?`<div class="row">${a.drain<3?`<button class="btn sm" data-act="arena:${a.id}:drain">Drainer · ${eur(G.arenaWorkCost(a,'drain'))}</button>`:''}${a.surf==='sable'?`<button class="btn sm" data-act="arena:${a.id}:fibre">Sable fibré · ${eur(G.arenaWorkCost(a,'fibre'))}</button>`:''}</div>`:''}</article>`}).join('')}
 ${F.maneges.map(m=>`<article><h3>${esc(m.name)} <small>${G.dims(m.size).lab} · couvert</small></h3><p class="sum">${G.dims(m.size).cap} cavaliers en reprise. Toujours praticable.</p></article>`).join('')}
 ${F.works.map(w=>`<article class="work"><h3>${w.kind==='arena'?'Carrière':'Manège'} ${G.dims(w.size).lab} <small>en travaux</small></h3><p class="sum">Livraison le ${dfmt(w.ready,{day:'numeric',month:'long'})}.</p></article>`).join('')}</div>
 <p class="sum">Rond de longe : ${F.rond?'oui':'non'} · Parking : ${F.parking} places · Club-house : ${F.clubhouse?'oui':'non'} · Parc d’obstacles : ${F.obstacles?'oui':'non'}</p>
 <p class="hint">Accueillir un CSO : ${capTxt('cso')}. Accueillir un dressage : ${capTxt('dress')}.</p></section>
 <div class="grid3"> <section class="card"><h2>Bâtiments</h2><p class="sum">Boxes : ${o.box} occupés sur ${F.boxes}<br>Abreuvoirs antigel : ${F.water?'oui':'non'}</p>
 ${F.stabs.length?`<h3>Stabulations</h3><ul class="list">${F.stabs.map(x=>{const n=o.stab[x.id]||0,pp=G.parcel(S,x.parcel);return`<li><b>${esc(x.name)}</b> ${n} / ${x.cap} chevaux · ${n?Math.round(x.m2/n)+' m² par cheval':x.m2+' m²'}${n&&x.m2/n<12?' <span class="badc">à l’étroit</span>':''} · accès : ${pp?esc(pp.name):'aucun'}</li>`}).join('')}</ul>`:''}</section>
 <section class="card"><h2>Capacité</h2><p class="sum">${A.length} chevaux au total.<br>Au box : ${o.box} · en stabulation : ${Object.values(o.stab).reduce((a,b)=>a+b,0)} · au pré : ${Object.values(o.pre).reduce((a,b)=>a+b,0)}</p><p class="hint">Repères pour des chevaux vivant dehors à l’année : 1,5 cheval par hectare de pré, 4 par hectare de paddock. Un cheval du box qui sort quelques heures compte pour 0,4.</p></section></div>
 <section class="card"><h2>Parcelles</h2><div class="scroll"><table class="stack"><thead><tr><th>Parcelle</th><th>Type</th><th class="n">Chevaux</th><th>Herbe</th><th>Boue</th><th>Usure du sol</th><th>Ouverte</th><th></th></tr></thead><tbody>${F.parcels.map(p=>`<tr><td><b>${esc(p.name)}</b> · ${String(p.ha).replace('.',',')} ha${p.abri?' · abri':''}</td><td>${G.PTYPE[p.type].l}</td><td class="n">${per(p)}</td><td>${G.PTYPE[p.type].grow?stat('',p.grass):'—'}</td><td>${stat('',p.mud,1)}</td><td>${G.PTYPE[p.type].grow?stat('',p.damage,1):'—'}</td><td><input type="checkbox" class="cb" aria-label="Ouverte" data-chg="popen:${p.id}" ${p.open?'checked':''} ${p.regUntil?'disabled':''}></td><td><button class="btn sm" data-act="dupar:${p.id}" aria-label="Dupliquer ${esc(p.name)}">Dupliquer · ${eur(G.dupCost(p))}</button> ${G.PTYPE[p.type].grow?`<button class="btn sm" data-act="regar:${p.id}" ${G.regSeason(S)&&!p.regUntil?'':'disabled'}>Regarnir · ${eur(400*p.ha)}</button>`:''}</td></tr>`).join('')}</tbody></table></div>
 <p class="hint">Un sol détrempé piétiné s’abîme vite : l’usure fait baisser l’herbe et monter la boue. On herse et on ressème en mars-avril ou en septembre-octobre, la parcelle reste fermée 3 semaines.</p></section>
 <section class="card"><h2>Investissements</h2><ul class="inv">${Object.entries(G.INV).map(([k,I])=>`<li><div><b>${I.l}</b><small>${I.d}</small></div><span class="n">${eur(I.c)}</span><button class="btn sm" data-act="invest:${k}" ${I.ok(S)?'':'disabled'}>Lancer</button></li>`).join('')}</ul></section>
 <div class="grid2"><section class="card"><h2>Banque</h2><p class="sum">Prêt de 50 000 € sur 10 ans, mensualité de 510 €. Deux prêts au maximum.</p>${S.loans.length?`<ul class="list">${S.loans.map(l=>`<li>${l.label} · ${eur(l.m)} par mois · encore ${l.left} mois</li>`).join('')}</ul>`:''}<button class="btn" data-act="loan">Demander un prêt</button></section>
 <section class="card"><h2>Tarifs</h2><div class="prices">${[['box','Pension box'],['stab','Pension stabulation'],['pre','Pension pré'],['travail','Option travail'],['forfait','Forfait cours (par élève)']].map(([k,l])=>`<label class="field"><span>${l} (€/mois)</span><input type="number" id="p-${k}" value="${S.price[k]}" min="0" step="5"></label>`).join('')}</div>
 <p class="hint">Prix de référence : box ${G.BASE.box} €, stabulation ${G.BASE.stab} €, pré ${G.BASE.pre} €, travail ${G.BASE.travail} €, forfait ${G.BASE.forfait} €. Plus cher rapporte plus, mais rend les clients plus exigeants.</p><button class="btn primary" data-act="prices">Appliquer</button></section></div>`},

stages(){const days=[];for(let i=7;i<=90;i++){const d=G.addDays(S.date,i);days.push(d)}const hd=days.filter(d=>G.holiday(d));const def=hd.find(d=>G.dow(d)===1)||hd[0]||days[0];
 const periods=[];let cur=null;for(const d of days){const h=G.holiday(d);if(h&&(!cur||cur.n!==h)){cur={n:h,a:d,b:d};periods.push(cur)}else if(h)cur.b=d;else cur=null}
 const plan=S.stages.filter(x=>x.status==='prévu'||x.status==='en cours'),past=S.stages.filter(x=>x.status==='fini'||x.status==='annulé').slice(-8).reverse(),hol=G.holiday(S.date);
 return`<section class="card"><h2>Vacances scolaires</h2><p class="sum">${hol?`<b>Ce sont les vacances ${HOLN[hol]}.</b> `:''}${periods.length?'Prochaines : '+periods.map(p=>`${p.n} du ${dfmt(p.a,{day:'numeric',month:'long'})} au ${dfmt(p.b,{day:'numeric',month:'long'})}`).join(' · '):'Pas de vacances dans les 3 prochains mois.'}</p>
 <label class="field"><span>Reprises hebdomadaires pendant les vacances</span><select data-chg="vac">${opt('maintenir','Maintenues',S.policy.vacances)}${opt('suspendre','Suspendues (le forfait annuel le prévoit)',S.policy.vacances)}</select></label><p class="hint">Suspendre les reprises libère les chevaux et le moniteur pour les stages, sans mécontenter les élèves.</p></section>
 <section class="card"><h2>Programmer un stage</h2><div class="hostf stagef"><label class="field"><span>Type</span><select id="s-type" data-chg="stest">${Object.entries(G.STYPES).map(([k,T])=>opt(k,T.l,'poney')).join('')}</select></label>
 <label class="field"><span>Premier jour</span><select id="s-d" data-chg="stest">${days.map(d=>opt(d,`${dmed(d)}${G.holiday(d)?' · vacances':''}`,def)).join('')}</select></label>
 <label class="field"><span>Durée</span><select id="s-days" data-chg="stest">${[1,2,3,4,5].map(n=>opt(n,n+' jour'+(n>1?'s':''),5)).join('')}</select></label>
 <label class="field"><span>Places</span><input id="s-places" type="number" min="2" max="20" value="10" data-chg="stest"></label>
 <label class="field"><span>Prix par jour et par stagiaire (€)</span><input id="s-price" type="number" min="10" step="5" value="45" data-chg="stest"></label></div>
 <output id="s-est" class="est"></output><button class="btn primary" data-act="stage">Programmer le stage</button>
 <p class="hint">Chaque stagiaire monte environ deux heures par jour : un cheval de club peut accueillir un stagiaire et demi. Les stages CSO et dressage accueillent aussi des cavaliers avec leur propre cheval. Un stage réussi fait des adeptes, qui s’inscrivent parfois à l’année ; le passage de Galop se termine par un examen.</p></section>
 <div class="grid2"><section class="card"><h2>Stages programmés</h2>${plan.length?`<ul class="list">${plan.map(x=>`<li><b>${dmed(x.start)}</b> ${esc(G.STYPES[x.type].l)} · ${x.days} j · ${x.places} places · ${eur(x.price)}/j${x.status==='en cours'?` · <span class="okc">en cours, ${x.n} stagiaires</span>`:` <button class="btn ghost sm" data-act="unstage:${x.id}">Annuler</button>`}</li>`).join('')}</ul>`:'<p class="empty">Aucun stage programmé.</p>'}</section>
 <section class="card"><h2>Stages passés</h2>${past.length?`<ul class="list">${past.map(x=>`<li><b>${dmed(x.start)}</b> ${esc(G.STYPES[x.type].l)} · ${x.status==='annulé'?'<span class="badc">annulé</span>':`${x.n} stagiaires, satisfaction ${Math.round(x.sat)}${x.exam!=null?`, ${x.exam} Galops obtenus`:''}`}</li>`).join('')}</ul>`:'<p class="empty">Pas encore de stage.</p>'}</section></div>`},

equipe(){const wf=G.workForecast(S,7),P=wf[0].P,me=S.me;
 const cell=(x,p)=>{const st=x.av[p.id].st,h=x.H[p.id]||0;if(st!=='ok')return`<td class="st ${st==='arrêt'?'sick':''}"><span>${st}</span></td>`;const cls=p.kind==='freelance'?'fl':h>10.01||(p.kind!=='me'&&h>7.01)?'ov':p.kind==='me'&&h>8?'ov':'';return`<td class="${cls}"><b>${h?Math.round(h*10)/10+' h':'—'}</b><i style="width:${Math.min(100,h/12*100)}%"></i></td>`};
 const need=wf.reduce((a,x)=>a+x.T.care+x.T.teach+x.T.train+x.T.other,0),miss=wf.reduce((a,x)=>a+x.left.care+x.left.teach+x.left.train+x.left.other,0),myW=wf.reduce((a,x)=>a+(x.H.me||0),0);
 const mondays=[];for(let i=7;i<120;i++){const d=G.addDays(S.date,i);if(G.dow(d)===1)mondays.push(d)}
 return`<section class="card"><h2>Planning des 7 prochains jours</h2><p class="sum">${Math.round(need)} h de travail prévues, dont ${Math.round(myW)} h pour toi${miss>.5?` · <b class="badc">${Math.round(miss*10)/10} h non couvertes</b>`:' · tout est couvert'}.</p>
 <div class="scroll"><table class="plan"><thead><tr><th>Personne</th>${wf.map(x=>`<th>${dfmt(x.d,{weekday:'short',day:'numeric'})}<small>${x.T.nL?x.T.nL+' rep.':''}${x.T.stage?' stage':''}</small></th>`).join('')}</tr></thead><tbody>
 ${P.map(p=>`<tr><th>${esc(p.name)}<small>${G.PKIND[p.kind]}</small></th>${wf.map(x=>cell(x,p)).join('')}</tr>`).join('')}
 <tr class="miss"><th>Non couvert</th>${wf.map(x=>{const m=x.left.care+x.left.teach+x.left.train+x.left.other;return`<td class="${m>.5?'bad':''}">${m>.05?Math.round(m*10)/10+' h':'—'}</td>`}).join('')}</tr></tbody></table></div>
 <p class="hint">Repères par jour : 35 à 40 min par cheval au box, 20 min en stabulation, 10 min au pré (un peu plus l’hiver), 1 h 15 par reprise, 45 min par cheval à travailler, 6 h 30 par journée de stage, 14 h pour un concours organisé, plus l’administratif et l’entretien. Les salariés font 35 h, payées en heures supplémentaires au-delà (+25 % puis +50 %), avec un maximum de 10 h par jour et 48 h par semaine.</p></section>
 <div class="grid2"><section class="card"><h2>Toi</h2>${stat('Fatigue',me.fat,1)}<p class="sum">${me.sick?`<b class="badc">En arrêt maladie encore ${me.sick} jours.</b>`:`Cette semaine : ${Math.round(me.wh)} h travaillées.`}</p>
 <label class="field"><span>Heures par jour que tu acceptes de travailler</span><input type="number" min="4" max="16" value="${S.myMax}" data-chg="mymax"></label>
 <label class="check"><input type="checkbox" data-chg="teach" ${S.teach?'checked':''}><span>Je suis moniteur diplômé et je donne des cours<small>Tu peux enseigner sans payer personne, et servir de tuteur à un apprenti.</small></span></label>
 <h3>Mes heures (90 jours)</h3><div class="fig sm" data-chart="work"><svg></svg></div><p class="legend"><i style="background:var(--blue)"></i>Heures par jour <i style="background:var(--red)"></i>Fatigue (sur 100, échelle de droite)</p></section>
 <section class="card"><h2>L’équipe</h2><ul class="staffl">${S.staff.map(x=>`<li><div class="sh"><b>${esc(x.name)}</b><small>${x.role==='moniteur'?G.CONTRACT[x.contract||'salarie'].l:'Palefrenier'} · ${x.contract==='freelance'?`${eur(x.rate||G.FREERATE)} de l’heure`:`${eur(x.salary)} par mois`}</small></div>
  ${x.contract==='freelance'?'':`${stat('Fatigue',x.fat||0,1)}<p class="hint">${x.sick?`<b class="badc">En arrêt encore ${x.sick} jours.</b> `:''}${Math.round(x.wh||0)} h cette semaine · ${x.leaveLeft??30} jours de congés restants${(x.leave||[]).filter(l=>l.to>=S.date).map(l=>` · congés du ${dfmt(l.from,{day:'numeric',month:'short'})}`).join('')}</p>
  <div class="row"><label class="field inline"><span>Repos</span><select data-chg="off:${x.id}">${[1,2,3,4,5,6,0].map(d=>opt(d,DOW[d],x.off??1)).join('')}</select></label><label class="field inline"><span>Congés</span><select id="lv-${x.id}">${mondays.map(d=>opt(d,'semaine du '+dfmt(d,{day:'numeric',month:'short'}),'')).join('')}</select></label><button class="btn sm" data-act="leave:${x.id}">Poser</button></div>`}
  <button class="btn ghost sm" data-act="fire:${x.id}">${x.contract==='freelance'?'Ne plus faire appel':'Se séparer'}</button></li>`).join('')||'<li class="empty">Personne d’autre que toi.</li>'}</ul>
 <div class="hire"><button class="btn sm" data-act="hire:palefrenier">Palefrenier salarié · 2 150 €/mois</button><button class="btn sm" data-act="hire:moniteur:salarie">Moniteur salarié · 2 700 €/mois</button><button class="btn sm" data-act="hire:moniteur:freelance">Moniteur freelance · 40 €/h</button><button class="btn sm" data-act="hire:moniteur:apprenti">Apprenti BPJEPS · 1 100 €/mois</button></div>
 <p class="hint">Fatigue au-dessus de 75 : risque d’arrêt maladie. Au-dessus de 80 pendant des semaines : risque de démission. Les congés se posent au moins une semaine à l’avance, de préférence hors vacances scolaires.</p></section></div>`},

finances(){const m=S.date.slice(0,7),pm=G.addDays(m+'-01',-1).slice(0,7);
 const sum=p=>{const o={};for(const l of S.ledger)if(l.d.startsWith(p))o[l.cat]=(o[l.cat]||0)+l.amt;return o};const a=sum(m),b=sum(pm),cats=[...new Set([...Object.keys(a),...Object.keys(b)])].sort();
 const tot=o=>Object.values(o).reduce((x,y)=>x+y,0);const mn=p=>dfmt(p+'-01',{month:'long'});
 return`<div class="grid2"><section class="card"><h2>Trésorerie</h2><div class="fig" data-chart="money"><svg></svg></div></section>
 <section class="card"><h2>Bien-être, satisfaction, réputation</h2><div class="fig" data-chart="scores"><svg></svg></div><p class="legend"><i style="background:var(--green)"></i>Bien-être des chevaux <i style="background:var(--blue)"></i>Satisfaction des cavaliers <i style="background:var(--sand)"></i>Réputation</p></section></div>
 ${(()=>{const ms=[];for(let i=11;i>=0;i--){const d=new Date(S.date+'T12:00:00Z');d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-i);ms.push(d.toISOString().slice(0,7))}const v=ms.map(m=>{let a=0,b=0;for(const l of S.ledger)if(l.d.startsWith(m)){if(l.amt>0)a+=l.amt;else b-=l.amt}return[m,a,b]}).filter(x=>x[1]||x[2]);if(!v.length)return'';const mx=Math.max(...v.map(x=>Math.max(x[1],x[2])),1);
 return`<section class="card"><h2>Recettes et dépenses par mois</h2><div class="mbars">${v.map(([m,a,b])=>`<div class="mb"><div class="bars"><i class="in" style="height:${a/mx*100}%" title="Recettes ${eur(a)}"></i><i class="out" style="height:${b/mx*100}%" title="Dépenses ${eur(b)}"></i></div><b class="${a-b<0?'badc':'okc'}">${a-b>=0?'+':''}${Math.round((a-b)/100)/10} k</b><small>${dfmt(m+'-01',{month:'short'})}</small></div>`).join('')}</div><p class="legend"><i style="background:var(--green)"></i>Recettes <i style="background:var(--red)"></i>Dépenses · en dessous, le solde du mois en milliers d’euros</p></section>`})()}
 <section class="card"><h2>Résultat par poste</h2><div class="scroll"><table><thead><tr><th>Poste</th><th class="n">${mn(pm)}</th><th class="n">${mn(m)} (en cours)</th></tr></thead><tbody>${cats.map(c=>`<tr><td>${esc(c)}</td><td class="n ${(b[c]||0)<0?'neg':''}">${eur(b[c]||0)}</td><td class="n ${(a[c]||0)<0?'neg':''}">${eur(a[c]||0)}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td class="n">${eur(tot(b))}</td><td class="n">${eur(tot(a))}</td></tr></tbody></table></div></section>
 <section class="card"><h2>Dernières opérations</h2><div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Opération</th><th>Poste</th><th class="n">Montant</th></tr></thead><tbody>${S.ledger.slice(0,60).map(l=>`<tr><td>${dfmt(l.d,{day:'numeric',month:'short'})}</td><td>${esc(l.label)}</td><td>${esc(l.cat)}</td><td class="n ${l.amt<0?'neg':''}">${eur(l.amt)}</td></tr>`).join('')}</tbody></table></div></section>`},

journal(){return`<section class="card"><h2>Journal de l’écurie</h2>${logList(S.log.slice(0,250))}</section>`},
options(){const th=localStorage.getItem('ecurie-theme')||'auto';return`<section class="card"><h2>Options</h2>
  <label class="field"><span>Thème</span><select data-chg="theme:x">${[['auto','Selon l’appareil'],['light','Clair'],['dark','Sombre']].map(([v,l])=>opt(v,l,th)).join('')}</select></label></section>
  <section class="card"><h2>Sauvegarde</h2><p class="hint">La partie s’enregistre toute seule dans ce navigateur. Pour la reprendre ailleurs, copie le texte de sauvegarde et colle-le dans l’autre navigateur.</p>
  <textarea id="savebox" rows="3" placeholder="Colle ici une sauvegarde à importer"></textarea>
  <div class="row"><button class="btn ghost" data-act="export">Copier la sauvegarde</button><button class="btn ghost" data-act="import">Importer</button></div></section>
  <section class="card danger-zone"><h2>Réinitialiser l’écurie</h2><p class="hint">Efface la partie en cours (chevaux, finances, installations, plan) et te ramène à l’assistant de création. Pense à copier ta sauvegarde avant : il n’y a pas d’annulation possible.</p>
  ${confirmNew?'<p class="badc"><b>Effacer définitivement cette écurie ?</b></p><div class="row"><button class="btn danger" data-act="new">Oui, tout effacer</button><button class="btn ghost" data-act="cancelnew">Annuler</button></div>':'<button class="btn danger" data-act="new">Réinitialiser l’écurie</button>'}</section>`}};

function timeline(){const seg=G.todayPlan(S),lane=[];
 const rows=seg.map(s=>{let r=lane.findIndex(e=>e<=s.a);if(r<0)r=lane.length;lane[r]=s.b;return{...s,r}}),n=lane.length;
 return`<section class="card tl"><h2>Aujourd’hui</h2><div class="tlg" style="height:${n*38}px" role="list">${rows.map(s=>`<div class="tls ${s.k}" role="listitem" title="${esc(s.t)}" style="left:${(s.a-6)/16*100}%;width:${(s.b-s.a)/16*100}%;top:${s.r*38}px">${esc(s.t)}</div>`).join('')}</div>
 <div class="tla" aria-hidden="true">${[6,10,14,18,22].map(h=>`<span>${h} h</span>`).join('')}</div></section>`}
function weekHtml(h){return`<h3>Sa semaine</h3><div class="week">${G.horseWeek(S,h).map((x,i)=>`<div class="wd${i===0?' now':''}"><b>${i===0?'auj.':dfmt(x.d,{weekday:'short'})}</b><span class="${x.out.startsWith('Au box')?'':'okc'}">${esc(x.out)}</span><span>${esc(x.work)}</span></div>`).join('')}</div>`}
function horseCard(h){const o=h.owner?G.rider(S,h.owner):null,late=Object.keys(G.CARE).filter(k=>G.careLeft(S,h,k)<0).length;
 return`<article class="hcard ${h.id===selH?'sel':''}" data-act="selh:${h.id}" tabindex="0"><div class="hh">${PORTRAIT.svg(h,56)}<div><b>${esc(h.name)}</b><small>${esc(h.race)} · ${h.age} ans · ${o?esc(o.name):'cheval de club'}</small></div></div>
 ${stat('Santé',h.health)}${stat('Moral',h.moral)}${stat('Condition',h.fitness)}${stat('Fatigue',h.fatigue,1)}
 <p class="tags"><span>${esc(G.housingLabel(S,h))}</span><span class="${h.corp<35||h.corp>72?'warn':''}">${G.corpLabel(h.corp)}</span>${h.conds.map(c=>`<span class="${c.treated?'warn':'bad'}">${G.COND[c.t].l}${c.treated?` · ${c.left} j`:''}</span>`).join('')}${late?`<span class="warn">${late} soin(s) en retard</span>`:''}${h.lam?'<span>Sensible fourbure</span>':''}</p></article>`}
function horseDetail(h){const o=h.owner?G.rider(S,h.owner):null,need=Math.round(h.weight*.019*10)/10;
 return`<section class="card detail"><div class="dh"><div class="dhp">${PORTRAIT.svg(h,96)}<div><h2>${esc(h.name)}</h2><p class="hint">${PORTRAIT.ROBES[(h.coat||0)%PORTRAIT.ROBES.length].n}${h.marks?', '+PORTRAIT.MARKS[h.marks].toLowerCase():''}</p></div></div><button class="btn ghost sm" data-act="selh:0">Fermer</button></div>
 <p class="tags big"><span>${h.housing==='box'?`Box ${h.box||'—'}`:esc(G.housingLabel(S,h))}</span>${h.housing==='box'?`<span>Sortie : ${h.parcel?esc(G.parcel(S,h.parcel)?.name||'—'):'aucune'}</span>`:''}<span class="${h.corp<35||h.corp>72?'warn':''}">${G.corpLabel(h.corp)}</span>${h.conds.map(c=>`<span class="${c.treated?'warn':'bad'}">${G.COND[c.t].l}</span>`).join('')}${(()=>{const e=S.engag.find(x=>x.h===h.id);return e?`<span>Concours le ${dfmt(e.d,{day:'numeric',month:'short'})}</span>`:''})()}${Object.keys(G.CARE).filter(k=>G.careLeft(S,h,k)<0).map(k=>`<span class="warn">${G.CARE[k].l} en retard</span>`).join('')}${G.rivalNeighbors(S,h).map(f=>`<span class="bad">Voisin de ${esc(f.name)}</span>`).join('')}</p>
 <p class="hint">${esc(h.race)}, ${h.sex.toLowerCase()} de ${h.age} ans, ${h.weight} kg, caractère ${h.temper}${h.lam?', sensible à la fourbure':''} · ${o?`propriétaire : ${esc(o.name)}, pension ${o.pens==='box'?'box':'pré'}${o.travail?' avec travail':''}`:'cheval de club'}</p>
 <div class="cols3"><div><h3>État</h3>${stat('Santé',h.health)}${stat('Moral',h.moral)}${stat('Corps',100-Math.abs(h.corp-52)*2.5,0,G.corpLabel(h.corp))}${stat('Condition',h.fitness)}${stat('Fatigue',h.fatigue,1)}${stat('CSO',h.cso)}${stat('Dressage',h.dress)}
 <p class="hint">${h.housing==='box'?(h.boxDays?`${h.boxDays} jour(s) sans sortir.`:'Est sorti hier.'):h.housing==='stab'?'Vit en groupe en stabulation.':'Vit au pré.'} ${h.bal?`Hier, sa ration couvrait ${Math.round(h.bal*100)} % de ses besoins.`:''}</p></div>
 <div><h3>Programme</h3><label class="field"><span>Travail</span><select data-chg="plan:${h.id}">${[['repos','Repos'],['leger','Léger (balade, longe)'],['normal','Normal'],['intensif','Intensif (préparation concours)']].map(([v,l])=>opt(v,l,h.plan)).join('')}</select></label>
 <label class="field"><span>Discipline travaillée</span><select data-chg="disc:${h.id}">${opt('cso','Saut d’obstacles',h.disc)}${opt('dress','Dressage',h.disc)}</select></label>
 <label class="field"><span>Hébergement${o?' (change le prix de la pension)':''}</span><select data-chg="hous:${h.id}">${opt('box','Box','box:'===h.housing+':'?'box':'')}${S.fac.stabs.map(x=>opt('stab:'+x.id,x.name,h.housing==='stab'&&h.stab===x.id?'stab:'+x.id:'')).join('')}${S.fac.parcels.map(x=>opt('pre:'+x.id,`Au pré : ${x.name}`,h.housing==='pre'&&h.parcel===x.id?'pre:'+x.id:'')).join('')}</select></label>
 ${h.housing==='box'?`<label class="field"><span>Sortie quotidienne</span><select data-chg="turn:${h.id}">${opt('','Pas de sortie',h.parcel||'')}${S.fac.parcels.map(x=>opt(x.id,x.name,h.parcel||'')).join('')}</select></label>`:''}
 <div class="two"><label class="field"><span>Foin (kg/jour)</span><input type="number" min="0" max="20" step="0.5" value="${h.ration.foin}" data-chg="foin:${h.id}"></label><label class="field"><span>Granulés (kg/jour)</span><input type="number" min="0" max="6" step="0.1" value="${h.ration.gran}" data-chg="gran:${h.id}"></label></div>
 <p class="hint">Repère : environ ${need} kg de matière sèche par jour, davantage s’il travaille ou vit dehors par grand froid. ${o?'':'Les chevaux de club font aussi les reprises : sur un jour de cours, pas d’entraînement en plus.'}</p>
 ${o?'':`<button class="btn ghost sm" data-act="sell:${h.id}">Vendre (environ ${eur(G.horseValue(h))})</button>`}</div>
 <div><h3>Soins</h3><table class="care"><tbody>${Object.keys(G.CARE).map(k=>{const left=G.careLeft(S,h,k);return`<tr><td>${G.CARE[k].l}</td><td class="${left<0?'badc':left<10?'warnc':''}">${left<0?`en retard de ${-left} j`:`dans ${left} j`}</td><td><button class="btn sm" data-act="care:${h.id}:${k}">${G.CARE[k].act(h)}${o?'':` · ${G.CARE[k].p(h)} €`}</button></td></tr>`}).join('')}<tr><td>Ostéopathe</td><td>fatigue −20</td><td><button class="btn sm" data-act="osteo:${h.id}">Faire venir${o?'':' · 70 €'}</button></td></tr></tbody></table>
 ${h.conds.length?`<h3>Santé</h3><ul class="list">${h.conds.map((c,i)=>`<li><b>${G.COND[c.t].l}</b>${c.why?` (${esc(c.why)})`:''} · ${c.treated?`en soins, encore ${c.left} j`:`<button class="btn sm danger" data-act="treat:${h.id}:${i}">Appeler le véto</button>`}</li>`).join('')}</ul>`:''}
 ${o?'<p class="hint">Soins refacturés à la propriétaire, mais c’est à toi de les organiser.</p>':''}</div></div>
 ${weekHtml(h)}
 <h3>Les 90 derniers jours</h3><div class="fig sm" data-chart="horse:${h.id}"><svg></svg></div><p class="legend"><i style="background:var(--green)"></i>Santé <i style="background:var(--blue)"></i>Moral <i style="background:var(--sand)"></i>Condition physique</p></section>`}

/* ---------- Graphiques ---------- */
function drawCharts(){document.querySelectorAll('.fig[data-chart]').forEach(f=>{const s=f.querySelector('svg'),draw=()=>chart(s,f.dataset.chart);const ro=new ResizeObserver(draw);ro.observe(f)})}
function chart(s,kind){const W=s.clientWidth,H=s.clientHeight;if(!W||!H)return;let rows,se,lo=0,hi=100,guides=[],right=null,lab=null;
 if(kind.startsWith('horse:')){const h=S.horses.find(x=>x.id===+kind.slice(6));rows=(h&&h.hh||[]).map(v=>({a:v[0],b:v[1],c:v[2]}));se=[['a','var(--green)'],['b','var(--blue)'],['c','var(--sand)']];lab=i=>i===0?`il y a ${rows.length} j`:'aujourd’hui'}
 else{rows=S.hist.slice(kind==='work'?-90:kind==='stocks'?-180:-365);lab=i=>dfmt(rows[i].d,{day:'numeric',month:'short'});
  if(kind==='money'){se=[['money','var(--green)']];lo=Math.min(0,...rows.map(d=>d.money));hi=Math.max(1000,...rows.map(d=>d.money));const p=(hi-lo)*.08;hi+=p;if(lo<0)lo-=p}
  else if(kind==='scores')se=[['W','var(--green)'],['RS','var(--blue)'],['rep','var(--sand)']];
  else if(kind==='stocks'){rows=rows.filter(r=>r.foin!=null);se=[['foin','var(--sand)'],['paille','var(--amber)'],['gran','var(--green)']];hi=Math.max(30,...rows.map(r=>Math.max(r.foin,r.paille,r.gran)));guides=[[7,'var(--red)']]}
  else if(kind==='work'){rows=rows.filter(r=>r.me!=null);se=[['me','var(--blue)']];hi=14;guides=[[8,'var(--mute)'],[10,'var(--amber)']];right=['fat','var(--red)']}}
 if(rows.length<2){s.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" font-size="14" fill="var(--mute)">La courbe apparaît après quelques jours.</text>`;return}
 const P={l:W<520?40:52,r:right?34:10,t:10,b:24},x=i=>P.l+(W-P.l-P.r)*i/(rows.length-1),y=v=>P.t+(H-P.t-P.b)*(1-(v-lo)/(hi-lo)),y2=v=>P.t+(H-P.t-P.b)*(1-v/100);let g='';
 for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4;g+=`<line x1="${P.l}" x2="${W-P.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${P.l-6}" y="${y(v)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${kind==='money'?(Math.abs(v)>=1000?Math.round(v/1000)+' k':Math.round(v)):Math.round(v)}${kind==='work'?' h':kind==='stocks'?' j':''}</text>${right?`<text x="${W-P.r+6}" y="${y2(i*25)+4}" font-size="12" fill="var(--red)">${i*25}</text>`:''}`}
 if(kind==='money'&&lo<0)g+=`<line x1="${P.l}" x2="${W-P.r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--red)" stroke-dasharray="4 4"/>`;
 for(const[v,c]of guides)g+=`<line x1="${P.l}" x2="${W-P.r}" y1="${y(v)}" y2="${y(v)}" stroke="${c}" stroke-dasharray="4 4"/>`;
 const xs=W<520?[0,rows.length-1]:[0,Math.floor((rows.length-1)/2),rows.length-1];
 g+=xs.map(i=>`<text x="${x(i)}" y="${H-6}" text-anchor="${i===0?'start':i===rows.length-1?'end':'middle'}" font-size="12" fill="var(--mute)">${lab(i)}</text>`).join('');
 g+=se.map(([k,c])=>`<path d="${rows.map((d,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(Math.min(hi,d[k])).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/>`).join('');
 if(right)g+=`<path d="${rows.map((d,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y2(d[right[0]]||0).toFixed(1)).join('')}" fill="none" stroke="${right[1]}" stroke-width="2" stroke-dasharray="1 0"/>`;
 s.innerHTML=g}

/* ---------- Actions ---------- */
function advance(n){if(S.mode==='reel'||S.over)return;let done=0;
 for(let i=0;i<n;i++){const top=S.log[0];G.endDay(S);done++;const idx=S.log.indexOf(top),fresh=idx<0?S.log:S.log.slice(0,idx);if(S.over||(n>1&&fresh.some(l=>l.k==='bad')))break}
 if(n>1)flash=done<n?`Avance arrêtée après ${done} jour(s) : un problème demande ton attention.`:'Une semaine s’est écoulée.';
 tab=tab==='journal'?'journal':tab;save();render()}
function updStage(){const o=document.getElementById('s-est');if(!o)return;const t=$('#s-type').value,T=G.STYPES[t],d=$('#s-d').value,days=+$('#s-days').value,pl=+$('#s-places').value,pr=+$('#s-price').value;
 const E=G.stageEstimate(S,t,d,days,pl,pr);
 o.textContent=`${E.hol?`Vacances ${HOLN[E.hol]}`:'Hors vacances scolaires : peu de demande'}. Environ ${E.demand} personnes intéressées à ce prix (prix conseillé ${T.ref} €/jour), ${E.n} inscrits attendus${E.n<Math.min(pl,E.demand)?` : tes ${E.club} chevaux de club ne permettent pas plus`:''}. Recette ${eur(E.rev)}${E.teacherCost?`, moins ${eur(E.teacherCost)} de moniteur freelance`:''}. ${T.surface?'Sans manège, une carrière fermée transforme la journée en théorie.':'Annulée et remboursée en cas de forte pluie.'}${E.noTeacher?' Il te faut un moniteur.':''}`;
 o.className='est '+(E.noTeacher||!E.n?'badc':E.hol?'okc':'warnc')}
function updHost(){const o=document.getElementById('h-est');if(!o)return;const d=$('#h-d').value,disc=$('#h-disc').value,lo=+$('#h-lo').value,hi=Math.min(+$('#h-hi').value,G.hostCaps(S.fac)[disc].maxLv);
 if(lo>hi){o.textContent='Ta piste ne permet pas ces niveaux.';o.className='est badc';return}const lv=[];for(let i=lo;i<=hi;i++)lv.push(i);const B=G.hostBudget(S,disc,lv,d);
 o.textContent=`Estimation : ${B.demand} engagements demandés${B.demand>B.maxE?`, ${B.maxE} acceptés (parking plein)`:''}. Recettes ${eur(B.rec)} d’engagements et ${eur(B.buv)} de buvette ; dépenses ${eur(B.C+60)} (${B.costs.map(c=>c[0].toLowerCase()).join(', ')}). Bénéfice estimé : ${eur(B.net)}. Une pluie forte annule un concours en extérieur si la piste est détrempée.`;o.className='est '+(B.net>=0?'okc':'badc')}
function updEst(id){const f=document.getElementById('ev-'+id),out=document.getElementById('est-'+id);if(!f||!out)return;
 const ev=Object.values(S.events).flat().find(e=>e.id===id),h=S.horses.find(x=>x.id===+f.elements.h.value),r=G.rider(S,+f.elements.r.value),lv=+f.elements.lv.value;
 if(!ev||!h||!r){out.textContent='Choisis un cheval et un cavalier pour voir s’il est prêt.';out.className='est';return}
 const e=G.compEstimate(h,r,ev.disc,lv),warn=[];if(G.careLeft(S,h,'vaccin')<G.daysBetween(S.date,ev.d))warn.push('vaccins périmés le jour J');if(h.conds.some(c=>G.COND[c.t].noWork))warn.push('cheval en soins');if(h.owner&&r.id!==h.owner&&r.kind!=='moniteur')warn.push('ce cavalier ne peut pas monter ce cheval');if(!h.owner&&r.kind==='proprio')warn.push('les propriétaires montent leur propre cheval');
 out.textContent=`${e.label} : performance estimée ${Math.round(e.perf)} pour une difficulté de ${G.LV[lv].diff}, risque de blessure ${Math.round(e.inj*100)} %.${warn.length?' Attention : '+warn.join(', ')+'.':''}`;
 out.className='est '+(warn.length||e.label==='Pas prêt'?'badc':e.label==='Juste'?'warnc':'okc')}
function act(a){const[k,x,y]=a.split(':');let msg='';
 switch(k){
  case'tab':tab=x;moreOpen=false;window.scrollTo(0,0);break;case'more':moreOpen=!moreOpen;break;case'next':advance(1);return;case'week':advance(7);return;
  case'dupar':msg=G.duplicateParcel(S,x)||'Parcelle dupliquée : même surface, même type. Elle apparaît sur le plan.';break;
  case'selb':selB=x;break;
  case'selh':selH=+x||null;tab='chevaux';break;
  case'treat':G.treat(S,+x,+y);msg='Le vétérinaire est passé.';break;
  case'care':G.doCare(S,+x,y);msg='Soin effectué.';break;case'careall':G.careAll(S);msg='Le maréchal, le dentiste et le vétérinaire ont fait leur tournée.';break;case'osteo':G.osteo(S,+x);msg='Séance d’ostéopathie faite.';break;
  case'order':msg=G.order(S,x,+$('#q-'+x).value,x==='foin'?$('#g-foin').value:null);break;
  case'engage':{const f=document.getElementById('ev-'+x);msg=G.engage(S,+x,+f.elements.lv.value,+f.elements.h.value,+f.elements.r.value)||'Engagement enregistré.';break}
  case'unengage':S.engag=S.engag.filter(e=>e.id!==+x);msg='Engagement retiré. Les frais ne sont pas remboursés.';break;
  case'accept':msg=G.acceptProspect(S,+x)||'Nouveau pensionnaire accueilli !';break;
  case'refuse':S.prospects=S.prospects.filter(p=>p.id!==+x);break;
  case'invest':msg=G.invest(S,x)||'C’est lancé.';break;case'arena':msg=G.arenaWork(S,x,y)||'Travaux faits.';break;case'host':{msg=G.hostEvent(S,$('#h-d').value,$('#h-disc').value,+$('#h-lo').value,+$('#h-hi').value)||'Concours déclaré. Il apparaît dans le calendrier : tu peux y engager tes chevaux.';break}case'unhost':G.cancelHost(S,+x);msg='Concours annulé.';break;case'stage':msg=G.planStage(S,$('#s-type').value,$('#s-d').value,+$('#s-days').value,+$('#s-places').value,+$('#s-price').value)||'Stage programmé : les inscriptions sont ouvertes.';break;case'unstage':G.cancelStage(S,+x);msg='Stage annulé.';break;case'ptog':{const q=G.parcel(S,x);if(q&&!q.regUntil){q.open=!q.open;msg=`${q.name} ${q.open?'ouverte':'fermée'}.`}hideTip();break}case'leave':msg=G.poseLeave(S,+x,$('#lv-'+x).value)||'Congés posés.';break;case'regar':msg=G.regarnir(S,x)||'Parcelle hersée et ressemée, fermée 3 semaines.';break;case'loan':msg=G.loan(S)||'Prêt accordé : 50 000 € sur le compte.';break;
  case'hire':msg=G.hire(S,x,y)||'Nouvelle recrue dans l’équipe.';break;case'fire':G.fire(S,+x);msg='Départ enregistré, avec un mois d’indemnité.';break;
  case'buy':msg=G.buyHorse(S,+x)||'Le cheval arrive à l’écurie. Vérifie ses vaccins !';break;case'sell':G.sellHorse(S,+x);selH=null;msg='Cheval vendu.';break;
  case'prices':for(const p of['box','stab','pre','travail','forfait']){const v=Math.round(+$('#p-'+p).value);if(v>0)S.price[p]=v}msg='Nouveaux tarifs appliqués.';break;
  case'export':{const t=$('#savebox');t.value=JSON.stringify(S);t.select();try{navigator.clipboard.writeText(t.value).catch(()=>{})}catch(e){}return}
  case'import':{try{const o=JSON.parse($('#savebox').value);if(!o||!o.horses||!o.date)throw 0;S=G.migrate(o);msg='Sauvegarde chargée.'}catch(e){msg='Ce texte n’est pas une sauvegarde valide.'}break}
  case'new':if(!confirmNew&&!S.over){confirmNew=true;tab='options';break}confirmNew=false;try{localStorage.removeItem(KEY)}catch(e){}S=null;showSetup();return;
  case'cancelnew':confirmNew=false;break}
 if(msg)flash=esc(msg);G.assignBoxes(S);save();render();if(k==='tab'&&x==='accueil')window.dispatchEvent(new Event('resize'))}
function chg(c,el){const[k,x]=c.split(':'),h=x&&/^\d+$/.test(x)?S.horses.find(z=>z.id===+x):null;
 switch(k){case'pol':S.policy.sortie=el.value;break;case'theme':{const v=el.value;try{v==='auto'?localStorage.removeItem('ecurie-theme'):localStorage.setItem('ecurie-theme',v)}catch(e){}applyTheme();break}case'teach':S.teach=el.checked;break;case'mymax':S.myMax=Math.max(4,Math.min(16,+el.value||10));break;case'off':{const st=S.staff.find(z=>z.id===+x);if(st)st.off=+el.value;break}case'vac':S.policy.vacances=el.value;break;case'stest':if(el.id==='s-type')$('#s-price').value=G.STYPES[el.value].ref;updStage();return;case'popen':{const p=G.parcel(S,x);if(p)p.open=el.checked;break}case'hous':flash=esc(G.setHousing(S,h,el.value));break;case'turn':h.parcel=el.value||null;break;
  case'boxput':if(el.value)G.setBox(S,+el.value,x);break;
  case'plan':h.plan=el.value;break;case'disc':h.disc=el.value;break;
  case'foin':h.ration.foin=Math.max(0,Math.min(20,+el.value||0));break;case'gran':h.ration.gran=Math.max(0,Math.min(6,+el.value||0));break;
  case'est':updEst(+x);return;case'hostest':updHost();return}
 save();render()}
document.addEventListener('click',e=>{const iso=e.target.closest('[data-iso]');if(iso){e.preventDefault();if(iso.dataset.iso==='close')hideTip();else isoAct(iso.dataset.iso);return}const b=e.target.closest('[data-act]');if(!b||!S)return;e.preventDefault();if(b.closest('#isotip'))hideTip();act(b.dataset.act)});
document.addEventListener('input',e=>{if(e.target.id==='isor'&&view){view.setHour(+e.target.value);if(view.playing){view.toggle();isoBar()}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const f=document.getElementById('isofig');if(f&&f.classList.contains('big'))isoAct('big');hideTip()}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.hcard')){e.preventDefault();act(e.target.dataset.act)}});
document.addEventListener('change',e=>{const el=e.target.closest('[data-chg]');if(el&&S)chg(el.dataset.chg,el)});

/* ---------- Démarrage ---------- */
/*SETUP*/
async function boot(){S=loadSave();if(S&&S.v===5)G.migrate(S);if(!S||S.v!==6){S=null;showSetup();return}render();await fetchWeather();const n=catchUp();if(n)flash=`${n} jour(s) se sont écoulés depuis ta dernière visite. Le bilan est ci-dessous.`;save();render()}
setInterval(()=>{if(S&&S.mode==='reel'&&todayISO()>S.date){catchUp();fetchWeather().then(()=>{save();render()})}},60000);
boot();
}
