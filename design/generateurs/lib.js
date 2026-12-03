const fs=require('fs');
eval(fs.readFileSync(require('path').join(__dirname,'../../src/portrait.js'),'utf8')+';global.PT=PORTRAIT');
exports.PT=global.PT;
exports.head=(t)=>`<!doctype html>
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
button,select,input{font-family:inherit}
</style>
</helmet>`;
exports.foot=(w,h)=>`</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`;
exports.top=(sub)=>`<header style="background:#1c4630;color:#f3f7f2;padding:16px 4vw;display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between"><div><a href="Main.dc.html" style="color:#c2d2c6;font-size:14px;text-decoration:none">← Retour à l’accueil</a><h1 style="margin:2px 0 0;font:600 30px/1.1 Bitter,Georgia,serif">Écurie du Val</h1></div><p style="margin:0;color:#c2d2c6;font-size:14px">${sub}</p></header>`;
exports.card=(t,inner,st='')=>`<section style="border:1px solid #dce2d9;border-radius:16px;padding:20px;min-width:0;${st}"><h2 style="margin:0 0 14px;font:600 22px Bitter,Georgia,serif">${t}</h2>${inner}</section>`;
exports.stat=(l,v,inv,txt)=>{const c=inv?(v>70?'#b42318':v>45?'#985a05':'#2a8a52'):(v<35?'#b42318':v<60?'#985a05':'#2a8a52');return`<div style="display:grid;grid-template-columns:90px minmax(0,1fr) 92px;gap:10px;align-items:center;font-size:14px;margin:6px 0"><span>${l}</span><span style="height:8px;background:#dce2d9;border-radius:5px;overflow:hidden;display:block"><span style="display:block;width:${v}%;height:100%;background:${c};border-radius:5px"></span></span><b style="text-align:right;font-weight:600">${txt??v}</b></div>`};
exports.btn=(t,kind)=>`<button style="height:40px;padding:0 14px;border-radius:10px;border:1px solid ${kind==='p'?'#1f4fd6':kind==='d'?'#b42318':'#dce2d9'};background:${kind==='p'?'#1f4fd6':kind==='d'?'#b42318':'#ffffff'};color:${kind?'#ffffff':'#17201b'};font-weight:600;font-size:14px;white-space:nowrap">${t}</button>`;
exports.field=(l,v,id)=>`<label style="display:grid;gap:4px;margin:0 0 12px;font-size:14px"><span style="font-weight:600">${l}</span><select id="${id}" style="height:44px;border:1px solid #dce2d9;border-radius:10px;padding:0 10px;font-size:15px;background:#fff;color:#17201b"><option>${v}</option></select></label>`;
