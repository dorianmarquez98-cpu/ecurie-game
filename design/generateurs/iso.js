// génère un SVG isométrique de la propriété (maquette)
const OX=520,OY=40;
const P=(x,y,z=0)=>[((x-y)*16+OX).toFixed(1),((x+y)*8-z*3.4+OY).toFixed(1)];
const pts=a=>a.map(p=>p.join(',')).join(' ');
const poly=(a,f,s,sw)=>`<polygon points="${pts(a)}" fill="${f}"${s?` stroke="${s}" stroke-width="${sw||1}"`:''}/>`;
const quad=(x,y,w,h,z,f,s,sw)=>poly([P(x,y,z),P(x+w,y,z),P(x+w,y+h,z),P(x,y+h,z)],f,s,sw);
const sh=(c,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
function box(x,y,w,h,H,wall,roof,R){let s=poly([P(x,y+h),P(x+w,y+h),P(x+w,y+h,H),P(x,y+h,H)],sh(wall,.92))+poly([P(x+w,y),P(x+w,y+h),P(x+w,y+h,H),P(x+w,y,H)],sh(wall,.72));
 const m=y+h/2;s+=poly([P(x,y,H),P(x+w,y,H),P(x+w,m,H+R),P(x,m,H+R)],sh(roof,.78))+poly([P(x+w,y,H),P(x+w,y+h,H),P(x+w,m,H+R)],sh(wall,.8))+poly([P(x,y+h,H),P(x+w,y+h,H),P(x+w,m,H+R),P(x,m,H+R)],roof);return s}
function fence(x,y,w,h,c){const a=[P(x,y,1.3),P(x+w,y,1.3),P(x+w,y+h,1.3),P(x,y+h,1.3)];return`<polygon points="${pts(a)}" fill="none" stroke="${c}" stroke-width="1.2"/>`}
function horse(x,y,coat,dir=1,rider=false,graze=false){const[sx,sy]=P(x,y).map(Number);const t=`translate(${sx} ${sy}) scale(${dir*1.1} 1.1)`;
 return`<g transform="${t}"><ellipse cx="0" cy="0" rx="8" ry="2.6" fill="#000" opacity=".2"/><path d="M-5 -7V0M-3.4 -7V0M4 -7V0M5.6 -7V0" stroke="${sh(coat,.6)}" stroke-width="1.7"/><ellipse cx="0" cy="-9.2" rx="7.6" ry="3.4" fill="${coat}"/>${graze?`<path d="M4.5 -11.5L9.5 -4L11.5 -1.2L13 -2.6L9.6 -8.5L6.5 -7.8Z" fill="${coat}"/>`:`<path d="M4 -11.8L8.4 -17.6L12.6 -15.4L13.2 -13.6L9.8 -13.4L7 -8.4Z" fill="${coat}"/>`}<path d="M-7.2 -10Q-10.5 -8 -9.5 -3.4" stroke="${sh(coat,.5)}" stroke-width="1.4" fill="none"/>${rider?'<rect x="-2.2" y="-17.5" width="4" height="6.5" fill="#24467a"/><circle cx="0" cy="-19.5" r="1.9" fill="#e9c9a6"/><path d="M-2 -20.2A2 2 0 0 1 2 -20.2Z" fill="#1d1d1d"/>':''}</g>`}
function tree(x,y,c){const[sx,sy]=P(x,y).map(Number);return`<g><line x1="${sx}" y1="${sy}" x2="${sx}" y2="${sy-10}" stroke="#5a4030" stroke-width="2"/><circle cx="${sx}" cy="${sy-14}" r="7" fill="${c}"/><circle cx="${sx-4}" cy="${sy-11}" r="5" fill="${c}"/><circle cx="${sx+4}" cy="${sy-10}" r="5" fill="${c}"/></g>`}
module.exports=function(o={}){const W=34,H=30;let s='';
 s+=quad(0,0,W,H,0,'#86ab52')+poly([P(0,H),P(W,H),P(W,H,-6),P(0,H,-6)],'#6b5136')+poly([P(W,0),P(W,H),P(W,H,-6),P(W,0,-6)],'#58422c');
 if(o.grid){let g='';for(let i=0;i<=W;i+=2)g+=`M${P(i,0).join(' ')}L${P(i,H).join(' ')}`;for(let j=0;j<=H;j+=2)g+=`M${P(0,j).join(' ')}L${P(W,j).join(' ')}`;s+=`<path d="${g}" stroke="#000" stroke-opacity=".08" fill="none"/>`}
 // cours
 s+=quad(1.6,1.6,19.8,4.8,0,'#cdbf9f');
 // parcelles
 s+=quad(2,13,17,15,0,'#5f9e41')+quad(21,12,11,9,0,'#76a24a')+quad(21,22,11,6,0,'#8d8a55')+quad(22,2,9,7,0,'#a99a6c');
 for(const[x,y]of[[7,18],[12,23],[25,15],[26,24],[24,4]]){const[a,b]=P(x,y);s+=`<ellipse cx="${a}" cy="${b}" rx="${14}" ry="5" fill="#6e4f31" opacity=".45"/>`}
 s+=fence(2,13,17,15,'#efe9de')+fence(21,12,11,9,'#efe9de')+fence(21,22,11,6,'#7a5e43')+fence(22,2,9,7,'#efe9de');
 // carrière + flaques + obstacles
 s+=quad(10,7.5,9,4.5,0,'#e1c690')+fence(10,7.5,9,4.5,'#f8f5ee');
 {const[a,b]=P(14,10.6);s+=`<ellipse cx="${a}" cy="${b}" rx="12" ry="4" fill="#cfe3f2" opacity=".8"/>`}
 for(const[x,y,c]of[[12,8.6,'#d0352b'],[16.5,10.8,'#2b62c9']]){s+=`<path d="M${P(x,y).join(' ')}L${P(x,y,1.3).join(' ')}M${P(x+.7,y).join(' ')}L${P(x+.7,y,1.3).join(' ')}" stroke="#fff" stroke-width="1.4"/><path d="M${P(x,y,1.1).join(' ')}L${P(x+.7,y,1.1).join(' ')}M${P(x,y,.6).join(' ')}L${P(x+.7,y,.6).join(' ')}" stroke="${c}" stroke-width="1.6"/>`}
 // parking + voitures
 s+=quad(2,7.5,7,4,0,'#8e9296');
 for(const[x,y,c]of[[2.5,8,'#c0392b'],[3.5,8,'#2c5aa0'],[5.5,8,'#e8e8e8'],[3.5,10.2,'#333333'],[6.5,10.2,'#2f7d4f']])s+=box(x,y,.6,1.1,1.3,c,sh(c,.7),.15);
 // bâtiments
 s+=box(2,2,10,3,3.6,'#a06a3f','#5b3a2c',2.4);
 for(let i=0;i<5;i++){const x0=2.4+i*2,x1=x0+1.2;s+=poly([P(x0,5,0),P(x1,5,0),P(x1,5,2.4),P(x0,5,2.4)],'#6b4128')+poly([P(x0,5,1.3),P(x1,5,1.3),P(x1,5,2.4),P(x0,5,2.4)],'#2a1b12')}
 {const[a,b]=P(5.0,5,1.55);s+=`<ellipse cx="${a}" cy="${b}" rx="2.4" ry="3.4" fill="#8b5a2b" transform="rotate(25 ${a} ${b})"/>`;const[c2,d2]=P(9.0,5,1.55);s+=`<ellipse cx="${c2}" cy="${d2}" rx="2.4" ry="3.4" fill="#d2ccc3" transform="rotate(25 ${c2} ${d2})"/>`}
 s+=box(13,2,3,2,4.6,'#7d858c','#6d7680',1.6);
 for(let i=0;i<6;i++){const bx=13.3+(i%3)*.85,by=2.4+Math.floor(i/3)*.8;s+=box(bx,by,.8,.7,.75,'#c9b04f','#b9a347',0)}
 s+=box(17,2,4,3,3.4,'#8a6040','#56616a',1.2);
 s+=box(22.6,12.6,2,1,2.4,'#8a6040','#5d4636',.8);
 // arbres
 for(const[x,y,c]of[[0.8,8,'#4f8a3a'],[0.8,14,'#4f8a3a'],[0.8,22,'#2f5a3a'],[33,6,'#4f8a3a'],[33,14,'#3f7a32'],[33,25,'#4f8a3a'],[10,29,'#4f8a3a'],[20,29,'#2f5a3a']])s+=tree(x,y,c);
 // chevaux
 const C=['#9a5128','#4a2e1f','#8b5a2b','#d2ccc3','#211c1a','#d8b26a'];
 for(const[x,y,c,d,g]of[[6,17,0,1,1],[9,20,1,-1,0],[13,16,2,1,1],[15,24,3,-1,1],[5,25,4,1,0],[25,15,5,-1,1],[28,18,0,1,1],[24,24,2,1,0],[27,5,3,-1,1]])s+=horse(x,y,C[c],d,false,g);
 for(const[x,y,c,d]of[[11,8.2,0,1],[18,9,3,-1],[15,11.4,1,-1]])s+=horse(x,y,C[c],d,true);
 {const[a,b]=P(14.5,9.6).map(Number);s+=`<g transform="translate(${a} ${b})"><rect x="-1.8" y="-10.5" width="3.6" height="6" fill="#c0392b"/><rect x="-1.3" y="-5" width="1" height="5" fill="#333"/><rect x=".3" y="-5" width="1" height="5" fill="#333"/><circle cx="0" cy="-12" r="1.7" fill="#e3c3a0"/></g>`}
 if(o.labels)for(const[x,y,t]of o.labels){const[a,b]=P(x,y);const w=t.length*6.4+14;s+=`<g><rect x="${(a-w/2).toFixed(1)}" y="${(b-10).toFixed(1)}" width="${w.toFixed(1)}" height="20" rx="10" fill="#fff" fill-opacity=".92"/><text x="${a}" y="${(+b+4).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" font-weight="600" fill="#17201b">${t}</text></g>`}
 if(o.sel){const[x,y,w,h]=o.sel;s+=quad(x,y,w,h,0,'#1f4fd6','#1f4fd6',2).replace('fill="#1f4fd6"','fill="#1f4fd6" fill-opacity=".12"')}
 if(o.bad){const[x,y,w,h]=o.bad;s+=quad(x,y,w,h,0,'#c0392b','#c0392b',2).replace('fill="#c0392b"','fill="#c0392b" fill-opacity=".3"')}
 return s}
