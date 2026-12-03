// Assemble les sources de src/ en un seul fichier jouable : dist/ecurie.html
const fs=require('fs'),path=require('path'),src=f=>fs.readFileSync(path.join(__dirname,'src',f),'utf8');
const out=src('shell.html')
 .replace('/*ENGINE*/',()=>src('engine.js').replace("if(typeof module!=='undefined')module.exports=GAME;",''))
 .replace('/*PORTRAIT*/',()=>src('portrait.js'))
 .replace('/*ISO*/',()=>src('iso.js'))
 .replace('/*UI*/',()=>src('ui.js').replace('/*SETUP*/',()=>src('setup.js')));
fs.mkdirSync(path.join(__dirname,'dist'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'dist','ecurie.html'),out);
console.log('dist/ecurie.html',Math.round(out.length/1024),'Ko');
// Copie pour GitHub Pages (source : branche main, dossier /docs)
fs.mkdirSync(path.join(__dirname,'docs'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'docs','index.html'),out);
fs.writeFileSync(path.join(__dirname,'docs','.nojekyll'),'');
