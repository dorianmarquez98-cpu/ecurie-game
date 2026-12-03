/* ---------- Portraits de chevaux ---------- */
const PORTRAIT=(()=>{
const ROBES=[{n:'Alezan',b:'#9a5128',m:'#7a3a18'},{n:'Bai brun',b:'#4a2e1f',m:'#160f0b'},{n:'Bai',b:'#8b5a2b',m:'#1a120d'},{n:'Gris',b:'#d2ccc3',m:'#8f8a84'},{n:'Noir',b:'#211c1a',m:'#0d0b0a'},{n:'Palomino',b:'#d8b26a',m:'#f2e6c8'},{n:'Isabelle',b:'#c49a62',m:'#2a2019'},{n:'Pie alezan',b:'#a5592b',m:'#f4efe6',pie:1},{n:'Aubère',b:'#9c7a72',m:'#5a3e36'}];
const MARKS=['Aucune','Étoile','Liste','Belle face'];
const PONEY=['Connemara','Poney Welsh','Shetland','Poney français de selle','Fjord','Haflinger'],LOURD=['Cob normand','Frison','Mérens'],ARABE=['Pur-sang arabe','Anglo-arabe'];
const type=r=>PONEY.includes(r)?'poney':LOURD.includes(r)?'lourd':ARABE.includes(r)?'arabe':'sport';
const sh=(c,f)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('');
const HALTER=['#c0392b','#2f7d4f','#7b3fa0','#d68910','#16808c'];
let uid=0;
function svg(h,size=96){const R=ROBES[(h.coat??0)%ROBES.length],t=type(h.race),id='pt'+(uid++),b=R.b,dk=sh(b,.72),lt=sh(b,1.18),mane=R.m;
 const k={poney:{nose:82,jaw:62,ear:.8,neck:0},lourd:{nose:86,jaw:66,ear:.9,neck:-4},arabe:{nose:84,jaw:60,ear:1,neck:2},sport:{nose:88,jaw:64,ear:1,neck:0}}[t];
 const fh=t==='arabe'?'C58 22 70 44 '+k.nose+' 58':t==='lourd'?'C62 22 76 42 '+k.nose+' 58':'C62 26 76 44 '+k.nose+' 58';
 const head=`M${4+k.neck} 100 L${5+k.neck} 60 C${10+k.neck} 38 26 24 44 18 L${47} ${18-13*k.ear} L53 16 ${fh} C${k.nose+4} 64 ${k.nose+2} 72 ${k.nose-4} 73 L${k.nose-12} 73 C${k.nose-16} 71 ${k.nose-19} 68 ${k.nose-23} 67 C58 ${k.jaw+4} 50 ${k.jaw} 46 ${k.jaw+2} C40 74 ${38-k.neck} 88 ${40-k.neck} 100 Z`;
 const owner=h.owner!=null,hal=owner?HALTER[(+h.owner||0)%HALTER.length]:'#1f4fd6',bg=owner?'#f3e7d9':'#e2e9fb';
 const marks=h.marks|0,white='#f6f3ee';
 let m='';if(marks===1)m=`<path d="M58 25 l3 -4 l3 4 l-3 4z" fill="${white}"/>`;
 if(marks===2)m=`<path d="M57 24 C62 30 74 44 ${k.nose-3} 60 L${k.nose-6} 62 C70 48 60 34 55 27z" fill="${white}"/>`;
 if(marks===3)m=`<path d="M53 18 C62 22 76 40 ${k.nose+1} 58 C${k.nose+2} 64 ${k.nose} 70 ${k.nose-6} 71 C${k.nose-8} 62 66 42 52 26z" fill="${white}"/>`;
 const pie=R.pie?`<ellipse cx="18" cy="82" rx="12" ry="16" fill="${white}"/><ellipse cx="34" cy="96" rx="9" ry="8" fill="${white}"/>`:'';
 const dap=R.n==='Gris'?[[24,70],[30,84],[16,90],[36,64],[44,76]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="${lt}" opacity=".7"/>`).join(''):'';
 const crest=Array.from({length:9},(_,i)=>{const u=i/8,x=6+k.neck+u*(42-6-k.neck),y=62-u*(62-20),dx=-6-(t==='poney'||t==='lourd'?3:0);return`<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${dx} ${-2} ${dx-1} ${6}" stroke="${mane}" stroke-width="${t==='lourd'?5:4}" stroke-linecap="round" fill="none"/>`}).join('');
 const fore=t==='poney'||t==='lourd'?`<path d="M46 16 C50 22 52 30 50 36 C55 30 56 22 53 16z" fill="${mane}"/>`:`<path d="M47 16 C50 21 51 26 50 30 C53 25 54 20 52 16z" fill="${mane}"/>`;
 return`<svg viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${R.n}"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath><radialGradient id="${id}g" cx=".55" cy=".45" r=".6"><stop offset="0" stop-color="${lt}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs>
 <g clip-path="url(#${id})"><rect width="100" height="100" fill="${bg}"/><circle cx="78" cy="22" r="30" fill="#ffffff" opacity=".45"/>
 <path d="${head}" fill="url(#${id}g)" stroke="${dk}" stroke-width="1.2"/>${pie}${dap}
 <path d="M48 ${k.jaw+1} C54 ${k.jaw-6} 64 ${k.jaw-4} ${k.nose-22} ${k.jaw+3}" fill="none" stroke="${dk}" stroke-width="1.4" opacity=".6"/>
 <path d="M43 20 L44 ${21-14*k.ear} L49 17z" fill="${dk}"/>${m}
 ${crest}${fore}
 <ellipse cx="60" cy="33" rx="3.6" ry="2.7" fill="#1a1412"/><circle cx="61.2" cy="32" r="1" fill="#fff"/>
 <ellipse cx="${k.nose-1}" cy="63" rx="2.4" ry="1.6" fill="${sh(b,.45)}"/><path d="M${k.nose-12} 71.5 q4 1.5 8 0" stroke="${sh(b,.45)}" stroke-width="1.1" fill="none"/>
 <path d="M${k.nose-11} 52 L${k.nose-15} 70" stroke="${hal}" stroke-width="3.2" stroke-linecap="round"/><path d="M${k.nose-13} 55 L49 26" stroke="${hal}" stroke-width="2.6" stroke-linecap="round"/><path d="M49 24 L41 33" stroke="${hal}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${k.nose-13}" cy="57" r="1.8" fill="#d9d2c2"/>
 ${h.conds&&h.conds.length?'<circle cx="86" cy="86" r="9" fill="#c0392b"/><path d="M86 81v10M81 86h10" stroke="#fff" stroke-width="3"/>':''}</g></svg>`}
return{ROBES,MARKS,svg,type}})();
