const fs=require('fs');const iso=require('./iso.js');
eval(fs.readFileSync(require('path').join(__dirname,'../../src/portrait.js'),'utf8')+';global.PT=PORTRAIT');
const head=(t)=>`<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>${t}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bitter:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
body{margin:0;background:#ffffff;color:#17201b;font-family:Inter,system-ui,sans-serif}
a{color:#1f4fd6}a:hover{color:#163aa0}
button{font-family:inherit}
</style>
</helmet>`;
const foot=(w,h)=>`</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;
const spark=(pts)=>`<svg viewBox="0 0 100 24" width="100%" height="22" aria-hidden="true" style="display:block;margin-top:4px"><polyline points="${pts.map((v,i)=>`${(i/(pts.length-1)*100).toFixed(0)},${(22-v*20).toFixed(1)}`).join(' ')}" fill="none" stroke="#a9d8b8" stroke-width="1.6"/></svg>`;
const kpi=(l,v,u,p)=>`<div style="background:rgba(255,255,255,.08);border-radius:12px;padding:10px 14px;min-width:0"><div style="font-size:13px;color:#c2d2c6">${l}</div><div style="font:600 24px/1.2 Bitter,Georgia,serif;white-space:nowrap">${v}<span style="font:400 13px Inter,sans-serif;color:#c2d2c6">${u}</span></div>${spark(p)}</div>`;
const bar=(l,v,c,t)=>`<div style="display:grid;grid-template-columns:150px minmax(0,1fr) 140px;gap:12px;align-items:center;font-size:15px"><span>${l}</span><span style="height:8px;border-radius:5px;background:#dce2d9;overflow:hidden;display:block"><span style="display:block;height:100%;width:${v}%;background:${c};border-radius:5px"></span></span><b style="text-align:right;font-weight:600;color:${t?c:'#17201b'}">${t||v+' %'}</b></div>`;
const ico={sun:'<circle cx="12" cy="12" r="4.6" fill="#f2a900"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.4 5.4l1.8 1.8M16.8 16.8l1.8 1.8M5.4 18.6l1.8-1.8M16.8 7.2l1.8-1.8" stroke="#f2a900" stroke-width="1.8" stroke-linecap="round"/>',cloud:'<path d="M7 19h11.5a4.2 4.2 0 0 0 .3-8.4A6.2 6.2 0 0 0 7 11.6 3.7 3.7 0 0 0 7 19z" fill="#fff" stroke="#56645b" stroke-width=".8"/>'};
ico.part=`<g transform="translate(1 -1) scale(.75)">${ico.sun}</g>${ico.cloud}`;ico.rain=ico.cloud+'<path d="M9.5 21.5l-1 2.6M13.5 21.5l-1 2.6M17.5 21.5l-1 2.6" stroke="#3a86d1" stroke-width="1.7" stroke-linecap="round"/>';
const icon=(k,s)=>`<svg viewBox="0 0 26 26" width="${s}" height="${s}" aria-hidden="true">${ico[k]}</svg>`;
const fc=[['auj.','part',17,6,0,1],['jeu.','sun',19,7,0,1],['ven.','rain',13,8,9,0],['sam.','rain',12,7,4,0],['dim.','cloud',14,6,0,1],['lun.','sun',18,5,0,1],['mar.','part',17,8,1,1]];
const tbtn=(t,p)=>`<button style="height:36px;padding:0 12px;border-radius:9px;border:1px solid rgba(255,255,255,.35);background:${p?'#ffffff':'rgba(20,30,25,.55)'};color:${p?'#17201b':'#ffffff'};font-weight:600;font-size:14px">${t}</button>`;
const quarz={coat:0,marks:2,race:'Selle Français',owner:3,conds:[]};
const svgIso=`<svg viewBox="20 -10 1060 600" width="100%" role="img" aria-label="Vue isométrique de l’écurie : écurie de 14 boxes, hangar, stabulation, parking, carrière avec une reprise en cours, prés avec chevaux" style="display:block">${iso()}</svg>`;
const alert=(k,t,b)=>`<li style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 10px 10px 14px;border-left:4px solid ${k};background:#eef2ec;border-radius:8px;font-size:15px"><span>${t}</span><button style="flex:none;height:40px;padding:0 14px;border-radius:10px;border:1px solid #dce2d9;background:#fff;font-weight:600;font-size:14px">${b}</button></li>`;
const tl=(a,b,l,c,row)=>`<div style="position:absolute;left:${(a-6)/16*100}%;width:${(b-a)/16*100}%;top:${row*40}px;height:32px;background:${c};border-radius:8px;color:#fff;font-size:13px;font-weight:600;display:flex;align-items:center;padding:0 10px;box-sizing:border-box;overflow:hidden;white-space:nowrap">${l}</div>`;
const body=`
<div style="min-height:100vh;background:#ffffff">
<header style="background:#1c4630;color:#f3f7f2;padding:18px 4vw;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,2.2fr) auto;gap:24px;align-items:center">
<div><h1 style="margin:0;font:600 38px/1.1 Bitter,Georgia,serif">Écurie du Val</h1><p style="margin:4px 0 0;color:#c2d2c6;font-size:14px">mercredi 15 avril 2026 · Saumur · temps accéléré</p></div>
<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">${kpi('Trésorerie','31 640 €','',[.2,.3,.25,.4,.35,.5,.45,.6,.55,.7,.65,.8])}${kpi('Réputation','58',' / 100',[.3,.32,.35,.4,.42,.45,.5,.52,.55,.6,.62,.66])}${kpi('Bien-être chevaux','84',' / 100',[.7,.72,.7,.75,.8,.78,.82,.8,.85,.84,.86,.84])}${kpi('Satisfaction cavaliers','67',' / 100',[.5,.55,.52,.6,.58,.62,.6,.65,.66,.64,.68,.67])}</div>
<div style="display:flex;flex-direction:column;gap:8px"><button style="height:44px;padding:0 18px;border-radius:10px;border:0;background:#1f4fd6;color:#fff;font-weight:600;font-size:15px">Terminer la journée</button><button style="height:44px;padding:0 18px;border-radius:10px;border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;font-weight:600;font-size:15px">Avancer 7 jours</button></div>
</header>
<section style="background:#eef2ec;padding:28px 4vw;display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:32px;align-items:start">
<figure style="margin:0;position:relative;border-radius:18px;overflow:hidden;background:linear-gradient(#bcdcf2,#eaf2ea);box-shadow:0 1px 0 #dce2d9">
${svgIso}
<div style="position:absolute;left:12px;right:12px;bottom:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center">${tbtn('Pause')}<b style="background:rgba(20,30,25,.55);color:#fff;border-radius:9px;padding:8px 12px;font-size:14px">14 h 20</b><input type="range" min="0" max="24" value="14" aria-label="Heure de la journée" style="flex:1;min-width:120px;accent-color:#1f4fd6"><button aria-label="Dézoomer" style="width:36px;height:36px;border-radius:9px;border:1px solid rgba(255,255,255,.35);background:rgba(20,30,25,.55);color:#fff;font-size:18px">−</button><button aria-label="Zoomer" style="width:36px;height:36px;border-radius:9px;border:1px solid rgba(255,255,255,.35);background:rgba(20,30,25,.55);color:#fff;font-size:18px">+</button>${tbtn('Réaménager')}${tbtn('Plein écran')}</div>
<div style="position:absolute;top:18px;right:18px;width:250px;background:#ffffff;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:14px">
<div style="display:flex;gap:10px;align-items:center">${PT.svg(quarz,56)}<div><b style="font:600 18px Bitter,Georgia,serif;display:block">Quartz du Val</b><small style="color:#56645b;font-size:13px">Selle Français · Camille Roux</small><small style="color:#56645b;font-size:13px;display:block">Box · sortie aux paddocks</small></div></div>
<div style="display:grid;gap:6px;margin:10px 0;font-size:13px"><div style="display:grid;grid-template-columns:70px 1fr 28px;gap:8px;align-items:center"><span>Santé</span><span style="height:7px;background:#dce2d9;border-radius:4px;overflow:hidden"><span style="display:block;width:92%;height:100%;background:#2a8a52"></span></span><b>92</b></div><div style="display:grid;grid-template-columns:70px 1fr 28px;gap:8px;align-items:center"><span>Moral</span><span style="height:7px;background:#dce2d9;border-radius:4px;overflow:hidden"><span style="display:block;width:78%;height:100%;background:#2a8a52"></span></span><b>78</b></div><div style="display:grid;grid-template-columns:70px 1fr 28px;gap:8px;align-items:center"><span>Fatigue</span><span style="height:7px;background:#dce2d9;border-radius:4px;overflow:hidden"><span style="display:block;width:34%;height:100%;background:#2a8a52"></span></span><b>34</b></div></div>
<a href="Fiche.dc.html" style="display:inline-flex;height:36px;align-items:center;padding:0 12px;border-radius:9px;border:1px solid #dce2d9;color:#17201b;text-decoration:none;font-weight:600;font-size:14px">Voir la fiche</a></div>
</figure>
<div>
<div style="display:flex;gap:14px;align-items:center">${icon('part',60)}<div><b style="display:block;font:600 28px/1.1 Bitter,Georgia,serif">Éclaircies</b><span style="color:#56645b">6° / 17° · 0 mm · vent 14 km/h</span><span style="display:block;color:#56645b;font-size:13px">Météo réelle de Saumur</span></div></div>
<div style="display:grid;gap:10px;margin:20px 0">${bar('Carrière',88,'#2a8a52','Praticable')}${bar('Herbe des prés',58,'#985a05')}${bar('Boue',31,'#2a8a52','31 % (Paddocks)')}${bar('Sucres de l’herbe',80,'#b42318','élevé')}</div>
<ol style="list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;text-align:center">${fc.map(([d,k,mx,mn,r,ok])=>`<li style="background:#fff;border-radius:10px;padding:8px 2px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:13px"><span style="color:#56645b">${d}</span>${icon(k,28)}<b style="font-size:15px">${mx}°</b><small style="color:#56645b">${mn}°</small><small style="color:#56645b">${r?r+' mm':'·'}</small><i style="width:9px;height:9px;border-radius:50%;background:${ok?'#2a8a52':'#b42318'};margin-top:4px"></i></li>`).join('')}</ol>
<p style="font-size:13px;color:#56645b;margin:12px 0 0">Point vert : carrière praticable ce jour-là. Vendredi et samedi, la pluie fermera la carrière : pense aux reprises du samedi.</p>
</div>
</section>
<nav aria-label="Sections" style="display:flex;flex-wrap:wrap;gap:4px;padding:8px 4vw;border-bottom:1px solid #dce2d9">${['Accueil','Chevaux','Cavaliers','Stages','Équipe','Stocks','Concours','Installations','Finances','Journal'].map((t,i)=>`<a href="${t==='Équipe'?'Planning.dc.html':t==='Chevaux'?'Fiche.dc.html':t==='Installations'?'Plan.dc.html':'#'}" style="display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 14px;border-radius:10px;text-decoration:none;font-weight:600;font-size:15px;color:${i?'#56645b':'#17201b'};background:${i?'transparent':'#eef2ec'}">${t}${i?'':'<span style="font-size:12px;background:#b42318;color:#fff;border-radius:9px;padding:1px 7px">3</span>'}</a>`).join('')}</nav>
<main style="padding:28px 4vw;display:grid;gap:20px;max-width:1300px;margin:0 auto">
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px">
<section style="border:1px solid #dce2d9;border-radius:16px;padding:20px"><h2 style="margin:0 0 14px;font:600 22px Bitter,Georgia,serif">À faire</h2><ul style="list-style:none;padding:0;margin:0;display:grid;gap:8px">${alert('#b42318','Herbe sucrée (risque élevé) : Pépite et Gamin sont sensibles à la fourbure','Changer de parcelle')}${alert('#985a05','Planning : il manquera 2,5 h samedi (Sophie en congés)','Planning')}${alert('#985a05','Stock de paille : 6 jours d’autonomie','Commander')}</ul></section>
<section style="border:1px solid #dce2d9;border-radius:16px;padding:20px"><h2 style="margin:0 0 14px;font:600 22px Bitter,Georgia,serif">Aujourd’hui</h2>
<div style="position:relative;height:160px;margin-top:6px">${tl(7,8.5,'Soins et repas','#2c6a45',0)}${tl(8.5,9,'Sorties','#5a8a3a',1)}${tl(9,17,'Chevaux au pré','#86ab52',1)}${tl(10,11,'Travail Sultan','#b07f3a',2)}${tl(14,15,'Galop 1-2','#1f4fd6',2)}${tl(16,17,'Baby poney','#1f4fd6',3)}${tl(18,19,'Galop 3-4','#1f4fd6',2)}${tl(17.5,19,'Rentrée, soins','#2c6a45',3)}
<div style="position:absolute;left:${(14.33-6)/16*100}%;top:-6px;bottom:0;border-left:2px solid #b42318"></div></div>
<div style="display:flex;justify-content:space-between;color:#56645b;font-size:12px;margin-top:4px"><span>6 h</span><span>10 h</span><span>14 h</span><span>18 h</span><span>22 h</span></div></section>
</div>
</main>
</div>
`;
fs.writeFileSync(''+require('path').join(__dirname,'../maquettes/')+'Main.dc.html',head('Écurie du Val — accueil')+body+foot(1440,1100));
console.log(fs.statSync(''+require('path').join(__dirname,'../maquettes/')+'Main.dc.html').size);
