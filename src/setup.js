/* ---------- Assistant de création ---------- */
const CFGKEY='ecurie-cfg-v2';
let D=null,step=0,cfgMsg='';const openH=new Set();
const STEPS=['L’écurie','Installations','Chevaux','Cours et équipe','Tarifs et stocks','Vérifier'];
const saveDraft=()=>{try{localStorage.setItem(CFGKEY,JSON.stringify(D))}catch(e){}};
const loadDraft=()=>{try{const s=localStorage.getItem(CFGKEY);return s?JSON.parse(s):null}catch(e){return null}};
const uid=p=>p+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);
const getP=p=>p.split('.').reduce((o,k)=>o==null?o:o[k],D);
function setP(p,v){const ks=p.split('.');let o=D;for(let i=0;i<ks.length-1;i++)o=o[ks[i]];o[ks[ks.length-1]]=v}
const LEVELS=[[0,'Débutants (Galop 1-2)'],[1,'Intermédiaires (Galop 3-4)'],[2,'Confirmés (Galop 5 et plus)']];
function F(p,label,o={}){const v=getP(p),t=o.t||'str',re=o.re?' data-re="1"':'',hint=o.hint?`<small class="hint">${o.hint}</small>`:'';
 if(t==='bool')return`<label class="check"><input type="checkbox" data-cfg="${p}" data-t="bool"${re} ${v?'checked':''}><span>${label}${o.hint?`<small>${o.hint}</small>`:''}</span></label>`;
 if(o.sel)return`<label class="field"><span>${label}</span><select data-cfg="${p}" data-t="${t}"${re}>${o.sel.map(([a,b])=>opt(a,b,t==='bool01'?(v?'1':'0'):v??'')).join('')}</select>${hint}</label>`;
 return`<label class="field"><span>${label}</span><input ${t==='num'?`type="number" inputmode="decimal" step="${o.step||1}" min="${o.min??0}"${o.max!=null?` max="${o.max}"`:''}`:`type="text" maxlength="${o.len||40}"`} value="${esc(v??'')}" data-cfg="${p}" data-t="${t}"${re}>${hint}</label>`}
const parcelOpts=(none)=>[...(none?[['',none]]:[]),...D.fac.parcels.map(p=>[p.id,p.name||'Parcelle sans nom'])];

const STEPF=[
()=>`<section class="card"><h2>Partir d’un modèle</h2><p class="hint">Choisis le modèle le plus proche de ton écurie, puis ajuste chaque étape. Choisir un modèle remplace toute la configuration en cours.</p>
 <div class="presets"><button class="btn" data-w="preset:centre"><b>Centre équestre</b><small>Club, propriétaires, stabulation de poneys</small></button><button class="btn" data-w="preset:proprio"><b>Écurie de propriétaires</b><small>Pensions uniquement, pas de cours</small></button><button class="btn" data-w="preset:vide"><b>Partir de zéro</b><small>Un pré, des boxes vides</small></button></div></section>
 <section class="card"><h2>Identité</h2><div class="fgrid">${F('name','Nom de l’écurie')}${F('money','Trésorerie de départ (€)',{t:'num',step:500,min:-50000})}</div>
 <fieldset class="field"><legend>Ville, pour la météo</legend><div class="row"><input id="cq" placeholder="Chercher une ville" aria-label="Chercher une ville"><button type="button" class="btn ghost" data-w="citysearch">Chercher</button></div>
 <select data-w="city" aria-label="Ville">${(D.loc&&!CITIES.some(c=>c[0]===D.loc.name)?[[D.loc.name,D.loc.lat,D.loc.lon]]:[]).concat(CITIES).map(c=>opt(c[0],c[0],D.loc?.name)).join('')}</select><small class="hint" id="cmsg">${D.loc?`Météo de ${esc(D.loc.name)} (${D.loc.lat.toFixed(2)}, ${D.loc.lon.toFixed(2)}).`:''}</small></fieldset>
 <fieldset class="field"><legend>Rythme du temps</legend>
 <label class="radio"><input type="radio" name="mode" value="accel" data-cfg="mode" ${D.mode!=='reel'?'checked':''}><span><b>Temps accéléré</b>Tu avances les journées à ton rythme. On rejoue l’année écoulée avec la vraie météo de ta ville, depuis ${dfmt(startAccel(),{month:'long',year:'numeric'})}.</span></label>
 <label class="radio"><input type="radio" name="mode" value="reel" data-cfg="mode" ${D.mode==='reel'?'checked':''}><span><b>Temps réel</b>Un jour de jeu égale un jour réel, avec la météo de chez toi et ses prévisions. Tu reviens chaque jour.</span></label></fieldset></section>`,

()=>{const f=D.fac;return`<section class="card"><h2>Bâtiments</h2><div class="fgrid">${F('fac.boxes','Nombre de boxes',{t:'num',max:200})}</div>${F('fac.water','Abreuvoirs antigel',{t:'bool',hint:'Sans eux, l’eau gèle par grand froid et les chevaux boivent moins.'})}</section>
 <section class="card"><h2>Carrières</h2><p class="hint">Le sable fibré sèche bien plus vite. Une carrière en herbe ne sert que d’avril à octobre, par temps sec.</p>
 <div class="items">${f.arenas.map((a,i)=>`<article class="item"><div class="fgrid">${F(`fac.arenas.${i}.name`,'Nom')}${F(`fac.arenas.${i}.size`,'Dimensions',{sel:G.SIZES.map(k=>[k,`${G.dims(k).lab} (${G.dims(k).cap} cavaliers)`])})}${F(`fac.arenas.${i}.surf`,'Sol',{sel:Object.entries(G.SURF).map(([k,x])=>[k,x.l])})}${a.surf!=='herbe'?F(`fac.arenas.${i}.drain`,'Drainage',{t:'num',sel:[[1,'Basique'],[2,'Bon'],[3,'Excellent']]}):''}</div><button class="btn ghost sm" data-w="del:arenas:${i}">Supprimer</button></article>`).join('')||'<p class="empty">Pas de carrière.</p>'}</div>
 <button class="btn" data-w="add:arena">Ajouter une carrière</button></section>
 <section class="card"><h2>Manèges couverts</h2><div class="items">${f.maneges.map((m,i)=>`<article class="item"><div class="fgrid">${F(`fac.maneges.${i}.name`,'Nom')}${F(`fac.maneges.${i}.size`,'Dimensions',{sel:G.SIZES.map(k=>[k,`${G.dims(k).lab} (${G.dims(k).cap} cavaliers)`]).slice(0,7)})}</div><button class="btn ghost sm" data-w="del:maneges:${i}">Supprimer</button></article>`).join('')||'<p class="empty">Pas de manège.</p>'}</div>
 <button class="btn" data-w="add:manege">Ajouter un manège</button>${F('fac.rond','Rond de longe',{t:'bool',hint:'Permet de travailler un cheval quand la carrière est fermée, sauf par gel ou orage.'})}</section>
 <section class="card"><h2>Accueil du public</h2><div class="fgrid">${F('fac.parking','Places de parking (voitures, vans, camions)',{t:'num',max:500,re:1})}</div>${F('fac.clubhouse','Club-house et buvette',{t:'bool'})}${F('fac.obstacles','Parc d’obstacles de concours',{t:'bool'})}
 ${(()=>{const c=G.hostCaps(f);return`<ul class="caps">${[['cso','CSO'],['dress','Dressage']].map(([k,l])=>`<li class="${c[k].ok?'ok':'no'}"><b>${l}</b> ${c[k].ok?`tu pourras en organiser jusqu’en ${G.LV[c[k].maxLv].n}, sur ${esc(c[k].piste.name)}`:`pas d’organisation possible : il faut ${c[k].need}`}</li>`).join('')}<li><b>Concours</b> environ ${c.maxEntries} engagements au maximum avec ce parking</li></ul>`})()}</section>
 <section class="card"><h2>Parcelles</h2><p class="hint">Prés, paddocks et paddocks d’hiver. Les chevaux au box y sortent dans la journée, ceux du pré y vivent, les stabulations y ont accès. Repères pour des chevaux dehors à l’année : 1,5 par hectare de pré, 4 par hectare de paddock, 8 par hectare de paddock d’hiver stabilisé.</p>
 <div class="items">${f.parcels.map((p,i)=>`<article class="item"><div class="fgrid">${F(`fac.parcels.${i}.name`,'Nom')}${F(`fac.parcels.${i}.ha`,'Surface (ha)',{t:'num',step:.1,max:500})}${F(`fac.parcels.${i}.type`,'Type',{sel:Object.entries(G.PTYPE).map(([k,t])=>[k,t.l])})}</div><div class="row">${F(`fac.parcels.${i}.abri`,'Abri',{t:'bool'})}<button class="btn ghost sm" data-w="dup:parcels:${i}">Dupliquer</button><button class="btn ghost sm" data-w="del:parcels:${i}">Supprimer</button></div></article>`).join('')}</div>
 <button class="btn" data-w="add:parcel">Ajouter une parcelle</button></section>
 <section class="card"><h2>Stabulations</h2><p class="hint">Les chevaux y vivent en groupe, à l’abri, avec un accès libre à une parcelle. Compte au moins 12 m² de couchage par cheval.</p>
 <div class="items">${f.stabs.map((x,i)=>`<article class="item"><div class="fgrid">${F(`fac.stabs.${i}.name`,'Nom')}${F(`fac.stabs.${i}.cap`,'Places',{t:'num',max:60})}${F(`fac.stabs.${i}.m2`,'Surface couverte (m²)',{t:'num',step:5,max:2000})}${F(`fac.stabs.${i}.parcel`,'Accès extérieur',{sel:parcelOpts('Aucun')})}</div><button class="btn ghost sm" data-w="del:stabs:${i}">Supprimer</button></article>`).join('')||'<p class="empty">Pas de stabulation.</p>'}</div>
 <button class="btn" data-w="add:stab">Ajouter une stabulation</button></section>`},

()=>{const H=D.horses,nb=H.filter(h=>h.housing==='box').length,club=H.filter(h=>h.club).length;
 const hous=h=>h.housing==='box'?'box':h.housing==='stab'?'stab:'+h.stab:'pre:'+h.parcel;
 return`<section class="card"><h2>${H.length} chevaux</h2><p class="sum">${club} de club, ${H.length-club} de propriétaires · boxes : ${nb} sur ${D.fac.boxes}${D.fac.stabs.map(x=>` · ${esc(x.name)} : ${H.filter(h=>h.housing==='stab'&&h.stab===x.id).length} sur ${x.cap}`).join('')}${D.fac.parcels.map(p=>{const n=H.filter(h=>h.housing==='pre'&&h.parcel===p.id).length;return n?` · ${esc(p.name)} : ${n}`:''}).join('')}</p>
 <p class="hint">Touche un cheval pour modifier sa fiche. Niveaux CSO et dressage sur 100 : environ 30 pour un cheval de balade, 45 pour un bon cheval de club, 60 pour un cheval d’Amateur, 80 pour un cheval de Pro.</p>
 <div class="row"><button class="btn" data-w="add:club">Ajouter un cheval de club</button><button class="btn" data-w="add:owner">Ajouter un cheval de propriétaire</button></div></section>
 ${H.map((h,i)=>`<details class="card item hed" data-hi="${i}" ${openH.has(i)?'open':''}><summary><b>${esc(h.name||'Nouveau cheval')}</b><small>${h.club?'Club':esc(h.owner.name||'Propriétaire')} · ${esc(h.race)} · ${h.housing==='box'?'box':h.housing==='stab'?esc(D.fac.stabs.find(x=>x.id===h.stab)?.name||'stabulation ?'):esc('pré : '+(D.fac.parcels.find(x=>x.id===h.parcel)?.name||'?'))}</small></summary><div class="row hact"><button class="btn ghost sm" data-w="dup:${i}">Dupliquer</button><button class="btn ghost sm" data-w="del:horses:${i}">Supprimer</button></div>
 <div class="fgrid">${F(`horses.${i}.name`,'Nom')}${F(`horses.${i}.club`,'Statut',{t:'bool01',sel:[['1','Cheval de club'],['0','Cheval de propriétaire']],re:1})}${F(`horses.${i}.race`,'Race',{sel:G.RACES.map(r=>[r[0],r[0]])})}${F(`horses.${i}.sex`,'Sexe',{sel:[['Hongre','Hongre'],['Jument','Jument'],['Étalon','Étalon']]})}${F(`horses.${i}.age`,'Âge',{t:'num',max:35})}${F(`horses.${i}.weight`,'Poids (kg)',{t:'num',step:10,max:1000})}
 <label class="field"><span>Hébergement</span><select data-w="hous:${i}">${opt('box','Box',hous(h))}${D.fac.stabs.map(x=>opt('stab:'+x.id,x.name,hous(h))).join('')}${D.fac.parcels.map(p=>opt('pre:'+p.id,`Au pré : ${p.name}`,hous(h))).join('')}</select></label>
 ${h.housing==='box'?F(`horses.${i}.parcel`,'Sortie quotidienne',{sel:parcelOpts('Pas de sortie')}):''}
 ${F(`horses.${i}.cso`,'Niveau CSO',{t:'num',max:100})}${F(`horses.${i}.dress`,'Niveau dressage',{t:'num',max:100})}${F(`horses.${i}.temper`,'Caractère',{sel:[['calme','Calme'],['vif','Vif']]})}</div>
 <div class="row">${F(`horses.${i}.shod`,'Ferré',{t:'bool'})}${F(`horses.${i}.lam`,'Sensible à la fourbure',{t:'bool'})}</div>
 ${h.club?'':`<div class="fgrid owner">${F(`horses.${i}.owner.name`,'Propriétaire')}${F(`horses.${i}.owner.level`,'Niveau du cavalier (sur 100)',{t:'num',max:100})}${F(`horses.${i}.owner.compet`,'Concours',{sel:[['','Pas de concours'],['CSO','CSO'],['Dressage','Dressage']]})}${F(`horses.${i}.owner.travail`,'Option travail (le cheval est monté par l’équipe)',{t:'bool'})}</div>`}</details>`).join('')}
 ${H.length>2?'<div class="row"><button class="btn" data-w="add:club">Ajouter un cheval de club</button><button class="btn" data-w="add:owner">Ajouter un cheval de propriétaire</button></div>':''}`},

()=>`<section class="card"><h2>Reprises de la semaine</h2><p class="hint">Chaque reprise dure une heure et mobilise un cheval de club par élève. Un cheval fait au plus trois reprises par jour.</p>
 ${D.reprises.length?`<div class="items">${D.reprises.map((R,i)=>`<article class="item"><div class="fgrid">${F(`reprises.${i}.label`,'Intitulé')}${F(`reprises.${i}.day`,'Jour',{t:'num',sel:[1,2,3,4,5,6,0].map(d=>[d,DOW[d]])})}${F(`reprises.${i}.hour`,'Heure',{len:12})}${F(`reprises.${i}.lvl`,'Niveau',{t:'num',sel:LEVELS})}${F(`reprises.${i}.size`,'Élèves inscrits',{t:'num',max:20})}${F(`reprises.${i}.cap`,'Maximum',{t:'num',max:20})}</div><button class="btn ghost sm" data-w="del:reprises:${i}">Supprimer</button></article>`).join('')}</div>`:'<p class="empty">Pas de cours : écurie de pensions uniquement.</p>'}
 <button class="btn" data-w="add:reprise">Ajouter une reprise</button></section>
 <section class="card"><h2>Élèves qui sortent en concours</h2><p class="hint">Ils montent les chevaux de club en compétition.</p><div class="items">${D.eleves.map((e,i)=>`<article class="item"><div class="fgrid">${F(`eleves.${i}.name`,'Nom')}${F(`eleves.${i}.level`,'Niveau (sur 100)',{t:'num',max:100})}</div><button class="btn ghost sm" data-w="del:eleves:${i}">Supprimer</button></article>`).join('')||'<p class="empty">Aucun.</p>'}</div><button class="btn" data-w="add:eleve">Ajouter un élève</button></section>
 <section class="card"><h2>Équipe</h2><div class="fgrid">${F('myHours','Heures par jour que tu acceptes de travailler',{t:'num',min:4,max:16,hint:'Le jeu calcule chaque jour les heures nécessaires et les répartit entre toi et l’équipe.'})}${F('vacances','Reprises pendant les vacances scolaires',{sel:[['maintenir','Maintenues'],['suspendre','Suspendues, place aux stages']]})}</div>
 ${F('teach','Je suis moniteur diplômé et je donne des cours',{t:'bool',re:1,hint:'Tu enseignes sans payer personne mais tu soignes 3 chevaux de moins.'})}
 <div class="items">${D.staff.map((x,i)=>`<article class="item"><div class="fgrid">${F(`staff.${i}.role`,'Poste',{sel:[['palefrenier','Palefrenier, soigneur'],['moniteur','Moniteur, enseignant']],re:1})}${x.role==='moniteur'?F(`staff.${i}.contract`,'Statut',{sel:[['salarie','Salarié'],['freelance','Freelance, payé à l’heure'],['apprenti','Apprenti BPJEPS en alternance']],re:1}):''}${F(`staff.${i}.name`,'Prénom')}${x.contract==='freelance'?'':F(`staff.${i}.off`,'Jour de repos',{t:'num',sel:[1,2,3,4,5,6,0].map(d=>[d,DOW[d]])})}${x.contract==='freelance'?'':F(`staff.${i}.off`,'Jour de repos',{t:'num',sel:[1,2,3,4,5,6,0].map(d=>[d,DOW[d]])})}${x.role==='moniteur'&&x.contract==='freelance'?F(`staff.${i}.rate`,'Tarif horaire (€)',{t:'num',step:1,max:200}):F(`staff.${i}.salary`,'Coût mensuel charges comprises (€)',{t:'num',step:50,max:10000})}</div><button class="btn ghost sm" data-w="del:staff:${i}">Supprimer</button></article>`).join('')||'<p class="empty">Personne d’autre que toi.</p>'}</div>
 <div class="row"><button class="btn" data-w="add:staff">Ajouter un palefrenier</button><button class="btn" data-w="add:moni">Ajouter un moniteur</button></div>
 <p class="hint">Salarié : toujours présent, il fait aussi travailler les chevaux (environ 2 700 €/mois). Freelance : payé à l’heure de cours ou de stage (souvent 35 à 50 €), parfois indisponible. Apprenti : environ 1 100 €/mois, une semaine sur trois en formation, il doit avoir un tuteur.</p></section>`,

()=>`<section class="card"><h2>Tarifs mensuels</h2><div class="fgrid">${F('price.box','Pension box (€)',{t:'num',step:5})}${F('price.stab','Pension stabulation (€)',{t:'num',step:5})}${F('price.pre','Pension pré (€)',{t:'num',step:5})}${F('price.travail','Option travail (€)',{t:'num',step:5})}${F('price.forfait','Forfait cours, par élève (€)',{t:'num',step:5})}</div>
 <p class="hint">Prix de référence du jeu : box ${G.BASE.box} €, stabulation ${G.BASE.stab} €, pré ${G.BASE.pre} €, travail ${G.BASE.travail} €, forfait ${G.BASE.forfait} €. Au-dessus, les clients deviennent plus exigeants.</p></section>
 <section class="card"><h2>Charges mensuelles</h2><div class="fgrid">${F('charges.assurance','Assurances (€)',{t:'num',step:10})}${F('charges.energie','Eau et électricité (€)',{t:'num',step:10,hint:'+40 % de novembre à février.'})}${F('charges.entretien','Entretien et petit matériel (€)',{t:'num',step:10})}${F('charges.fermage','Fermage et loyers (€)',{t:'num',step:10})}${F('charges.emprunt','Remboursements d’emprunts (€)',{t:'num',step:10})}</div>
 <p class="hint">Les salaires viennent de l’étape Équipe. L’alimentation, la litière et les soins sont payés au fil du jeu.</p></section>
 <section class="card"><h2>Stocks au départ</h2><div class="fgrid">${F('stock.foin','Foin (kg)',{t:'num',step:100})}${F('stock.qual','Qualité du foin',{t:'num',sel:[[45,'Économique, assez poussiéreux'],[70,'Standard'],[90,'Premium dépoussiéré']]})}${F('stock.gran','Granulés (kg)',{t:'num',step:50})}${F('stock.paille','Paille (kg)',{t:'num',step:100})}</div></section>`,

()=>{const c=G.checkConfig(D),solde=c.R-c.D;
 return`<section class="card"><h2>${c.err.length?'À corriger avant d’ouvrir':'Prête à ouvrir'}</h2>
 ${c.err.length?`<ul class="alerts">${c.err.map(t=>`<li class="bad"><span>${esc(t)}</span></li>`).join('')}</ul>`:''}
 ${c.warn.length?`<h3>Points d’attention</h3><ul class="alerts">${c.warn.map(t=>`<li><span>${esc(t)}</span></li>`).join('')}</ul>`:''}
 ${!c.err.length&&!c.warn.length?'<p class="sum okc">Tout est cohérent.</p>':''}</section>
 <section class="card"><h2>Budget mensuel estimé</h2><div class="scroll"><table><tbody>${c.rec.map(([l,v])=>`<tr><td>${esc(l)}</td><td class="n">${eur(v)}</td></tr>`).join('')}${c.dep.map(([l,v])=>`<tr><td>${esc(l)}</td><td class="n neg">${eur(-v)}</td></tr>`).join('')}<tr class="tot"><td>Solde estimé par mois</td><td class="n ${solde<0?'neg':''}">${eur(solde)}</td></tr></tbody></table></div>
 <p class="hint">Hors vétérinaire, investissements et concours. La météo et tes décisions feront le reste.</p></section>
 <section class="card"><h2>Partager ou sauvegarder cette configuration</h2><p class="hint">Copie le texte pour le garder ou l’envoyer, ou colle une configuration reçue puis importe-la.</p>
 <textarea id="cfgbox" rows="3" placeholder="Colle ici une configuration à importer"></textarea><div class="row"><button class="btn ghost" data-w="cfgexport">Copier la configuration</button><button class="btn ghost" data-w="cfgimport">Importer</button></div></section>
 <div class="launch"><button class="btn primary big" data-w="launch" ${c.err.length?'disabled':''}>Ouvrir l’écurie</button></div>`}];

function renderSetup(){$('#app').innerHTML=`<header class="top band wizhead"><div class="brand"><h1>Crée ton écurie</h1><p>Reproduis une écurie que tu connais : installations, chevaux, cavaliers, équipe, tarifs.</p></div><figure class="scene mini">${scene({k:'part',mud:30,arena:20,horses:COATS.concat(COATS.slice(0,3)),boxes:+D.fac.boxes||8,stab:D.fac.stabs.length>0,noArena:!D.fac.arenas.length,manege:D.fac.maneges.length>0,rain:0,label:'Ton écurie'})}</figure></header>
 <nav class="tabs scroll steps" aria-label="Étapes">${STEPS.map((x,i)=>`<button data-step="${i}" aria-current="${i===step}"><span class="num">${i+1}</span> ${x}</button>`).join('')}</nav>
 <main class="band body wiz">${cfgMsg?`<div class="flash" role="status">${cfgMsg}</div>`:''}${STEPF[step]()}<div class="wiznav">${step?`<button class="btn ghost" data-step="${step-1}">Précédent</button>`:'<span></span>'}${step<STEPS.length-1?`<button class="btn primary" data-step="${step+1}">Suivant : ${STEPS[step+1]}</button>`:''}</div></main>`;cfgMsg=''}
function showSetup(){D=loadDraft();if(!D||!D.fac||!D.fac.parcels||!D.fac.arenas)D=G.defaultConfig('centre');step=0;renderSetup()}
function newH(club){return{name:club?'Nouveau cheval':'Nouveau pensionnaire',race:'Selle Français',age:10,sex:'Hongre',weight:540,club,owner:{name:club?'':'Nouveau propriétaire',level:50,travail:false,compet:''},housing:'box',stab:'',parcel:(D.fac.parcels.find(p=>p.type==='paddock')||D.fac.parcels[0]||{}).id||'',shod:true,cso:40,dress:35,temper:'calme',lam:false}}
async function wact(a,el){const[k,x,y]=a.split(':');
 switch(k){
  case'preset':{const keep={loc:D.loc,mode:D.mode};D=G.defaultConfig(x);if(keep.loc)D.loc=keep.loc;D.mode=keep.mode;cfgMsg='Modèle chargé. Ajuste-le étape par étape.';break}
  case'dup':{const o=D.fac[x][+y],c=JSON.parse(JSON.stringify(o));c.id=uid('p');c.name=(o.name||'Parcelle')+' (copie)';D.fac[x].splice(+y+1,0,c);break}
  case'add':if(x==='parcel')D.fac.parcels.push({id:uid('p'),name:`Parcelle ${D.fac.parcels.length+1}`,ha:1,type:'pre',abri:false});
   if(x==='arena')D.fac.arenas.push({id:uid('a'),name:`Carrière ${D.fac.arenas.length+1}`,size:'20x40',surf:'sable',drain:2});
   if(x==='manege')D.fac.maneges.push({id:uid('m'),name:`Manège ${D.fac.maneges.length+1}`,size:'20x40'});
   if(x==='stab')D.fac.stabs.push({id:uid('s'),name:`Stabulation ${D.fac.stabs.length+1}`,cap:6,m2:80,parcel:D.fac.parcels[0]?.id||''});
   if(x==='club'||x==='owner'){D.horses.push(newH(x==='club'));openH.add(D.horses.length-1);setTimeout(()=>document.querySelector(`.hed[data-hi="${D.horses.length-1}"] input`)?.focus(),0)}
   if(x==='reprise')D.reprises.push({label:'Nouvelle reprise',day:3,hour:'14 h',lvl:0,size:6,cap:8});
   if(x==='eleve')D.eleves.push({name:'Élève',level:45});
   if(x==='staff')D.staff.push({role:'palefrenier',name:'',salary:2150});
   if(x==='moni')D.staff.push({role:'moniteur',contract:'salarie',name:'',salary:2700,rate:40});break;
  case'del':{if(x==='horses'){const o=[...openH].filter(v=>v!==+y).map(v=>v>+y?v-1:v);openH.clear();o.forEach(v=>openH.add(v))}const arr=['parcels','stabs','arenas','maneges'].includes(x)?D.fac[x]:D[x],it=arr[+y];arr.splice(+y,1);
   if(x==='parcels'){for(const h of D.horses)if(h.parcel===it.id)h.parcel='';for(const st of D.fac.stabs)if(st.parcel===it.id)st.parcel=''}
   if(x==='stabs')for(const h of D.horses)if(h.stab===it.id){h.stab='';h.housing='box'}break}
  case'dup':{const c=JSON.parse(JSON.stringify(D.horses[+x]));c.name+=' (copie)';D.horses.splice(+x+1,0,c);const o=[...openH].map(v=>v>+x?v+1:v);openH.clear();o.forEach(v=>openH.add(v));openH.add(+x+1);break}
  case'citysearch':{const q=$('#cq').value.trim(),m=$('#cmsg');if(!q)return;m.textContent='Recherche…';
   try{const j=await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=fr&format=json`);const r=(j.results||[]).map(z=>[`${z.name}${z.admin1?', '+z.admin1:''}`,z.latitude,z.longitude]);
    if(!r.length){m.textContent='Aucune ville trouvée.';return}CITIES=r.concat(CITIES.filter(c=>!r.some(z=>z[0]===c[0])));D.loc={name:r[0][0],lat:r[0][1],lon:r[0][2]};cfgMsg=`${r.length} résultat(s) : ${esc(r[0][0])} sélectionnée.`}
   catch(e){m.textContent='Recherche indisponible ici : choisis une ville proche dans la liste.';return}break}
  case'cfgexport':{const t=$('#cfgbox');t.value=JSON.stringify(D);t.select();try{navigator.clipboard.writeText(t.value).catch(()=>{})}catch(e){}return}
  case'cfgimport':{try{const o=JSON.parse($('#cfgbox').value);if(!o||!o.fac||!Array.isArray(o.horses))throw 0;D=o;cfgMsg='Configuration importée.'}catch(e){cfgMsg='Ce texte n’est pas une configuration valide.'}break}
  case'launch':{if(G.checkConfig(D).err.length)return;const c=JSON.parse(JSON.stringify(D));c.start=c.mode==='reel'?todayISO():startAccel();
   S=G.newGame(c);$('#app').innerHTML=`<p class="band loading">Connexion à la météo de ${esc(c.loc.name)}…</p>`;await fetchWeather();tab='accueil';selH=null;save();render();return}}
 saveDraft();renderSetup()}
function wchg(el){if(el.dataset.w){const[k,x]=el.dataset.w.split(':');
  if(k==='city'){const c=CITIES.find(z=>z[0]===el.value)||(D.loc&&D.loc.name===el.value?[D.loc.name,D.loc.lat,D.loc.lon]:null);if(c)D.loc={name:c[0],lat:c[1],lon:c[2]}}
  if(k==='hous'){const h=D.horses[+x],[t,id]=el.value.split(':');h.housing=t;if(t==='stab')h.stab=id;if(t==='pre')h.parcel=id;if(t==='box'){h.stab='';if(!D.fac.parcels.some(p=>p.id===h.parcel))h.parcel=newH(true).parcel}if(t!=='box')h.shod=t==='box'?h.shod:h.shod}
  saveDraft();renderSetup();return}
 const t=el.dataset.t;let v=el.type==='radio'?el.value:t==='bool'?el.checked:t==='num'?(el.value===''?0:+el.value):t==='bool01'?el.value==='1':el.value;
 setP(el.dataset.cfg,v);saveDraft();if(el.dataset.re||el.tagName==='SELECT'||el.type==='checkbox'||el.type==='radio')renderSetup()}
document.addEventListener('click',e=>{if(S)return;const st=e.target.closest('[data-step]');if(st){step=+st.dataset.step;renderSetup();window.scrollTo(0,0);return}
 const b=e.target.closest('button[data-w]');if(b){e.preventDefault();wact(b.dataset.w,b)}});
document.addEventListener('change',e=>{if(S)return;const el=e.target.closest('[data-cfg],select[data-w]');if(el)wchg(el)});
document.addEventListener('toggle',e=>{const d=e.target;if(S||!d.matches||!d.matches('details[data-hi]'))return;d.open?openH.add(+d.dataset.hi):openH.delete(+d.dataset.hi)},true);
document.addEventListener('input',e=>{if(S)return;const el=e.target;if(el.matches('input[data-cfg]')&&el.type!=='checkbox'&&el.type!=='radio'){const t=el.dataset.t;setP(el.dataset.cfg,t==='num'?(el.value===''?0:+el.value):el.value);saveDraft()}});
