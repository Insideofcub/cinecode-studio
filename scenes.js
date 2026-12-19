// Original, seeded, asset-free procedural artwork. Coordinates use a 540x960 stage.
export const SCENES=['moon','cosmos','aurora'];
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export function random(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
const W=540,H=960;
const r=random(92313);
const stars=Array.from({length:330},()=>[r()*W,r()*620,r()*1.7+.25,r()*6.28]);
const flowers=Array.from({length:470},()=>({x:(r()-.5)*80,z:r()*95+1,h:.25+r()*1.4,s:.16+r()*.33,p:r()*6.28,c:r()}));
const motes=Array.from({length:150},()=>[r()*W,r()*H,r()*3+1,r()*6.28]);
const rock=[...Array(5)].map((_,i)=>Array.from({length:35},(_,j)=>[j*18,410+i*60+Math.sin(j*.65+i)*22+Math.sin(j*.23+i*2)*38+r()*19]));
function gradient(c,colors){let g=c.createLinearGradient(0,0,0,H);colors.forEach(([p,col])=>g.addColorStop(p,col));c.fillStyle=g;c.fillRect(0,0,W,H)}
function disc(c,x,y,rad,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(.01,rad),0,Math.PI*2);c.fill()}
function glow(c,x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function skyStars(c,t,strength=1){for(const [x,y,s,p] of stars){c.globalAlpha=strength*(.25+.6*(.5+.5*Math.sin(t*.7+p)));disc(c,x,y,s,'#d9fffb')}c.globalAlpha=1}
function mountains(c,t){for(let i=0;i<rock.length;i++){c.fillStyle=['#334453','#253a48','#192e3c','#142933','#10272b'][i];c.beginPath();c.moveTo(0,H);for(const [x,y] of rock[i])c.lineTo(x,y+Math.sin(t*.12)*i*2);c.lineTo(W,H);c.closePath();c.fill()}}
function moon(c,t,q){
 const u=ease(t), horizon=475;
 gradient(c,[[0,'#071020'],[.42,'#234656'],[.63,'#647f79'],[1,'#102d2b']]);
 skyStars(c,t*20,.7);let mx=390-45*u,my=170-44*u;
 glow(c,mx,my,160,'#8de0de40');disc(c,mx,my,50,'#dcf5e4');disc(c,mx+20,my-12,45,'#132b40');
 mountains(c,t*20);
 let ground=c.createLinearGradient(0,horizon,0,H);ground.addColorStop(0,'#1e3838');ground.addColorStop(1,'#051c20');c.fillStyle=ground;c.fillRect(0,horizon+125,W,H);
 // Perspective projection of a curved illuminated path through a planted meadow.
 const cx=Math.sin(u*2.6)*4, travel=u*12;
 const proj=(x,y,z)=>{let d=z+6;return [270+(x-cx)*490/d,horizon+(2.5-y)*490/d,490/d]};
 c.beginPath();for(let j=90;j>=1;j--){let p=proj(Math.sin(j*.12)*3-1.2,0,j);c.lineTo(p[0],p[1]+115)}for(let j=1;j<=90;j++){let p=proj(Math.sin(j*.12)*3+1.2,0,j);c.lineTo(p[0],p[1]+115)}c.closePath();c.fillStyle='#365251';c.fill();
 const visible=flowers.filter((_,i)=>q!=='low'||i%2===0).map(f=>({...f,d:f.z-travel})).filter(f=>f.d>1).sort((a,b)=>b.d-a.d);
 for(const f of visible){if(Math.abs(f.x-Math.sin(f.d*.12)*3)<1.8)continue;let [x,y,s]=proj(f.x,0,f.d);y+=115;if(x< -80||x>620||y>1050)continue;let h=f.h*s,sz=Math.min(40,f.s*s),tip=x+Math.sin(t*11+f.p)*h*.12,ty=y-h; c.strokeStyle='#477c6e';c.lineWidth=Math.max(.8,sz*.1);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-h*.06,y-h*.54,tip,ty);c.stroke();
  c.fillStyle='#427d71'; c.beginPath();c.ellipse(x+sz*.2,y-h*.45,sz*.7,sz*.18,-.7,0,6.283);c.fill();
  let col=f.c<.34?'#a2f5d9':f.c<.7?'#c8b7ff':'#ffbc95';if(sz>4)glow(c,tip,ty,sz*1.8,col+'29');
  for(let k=0;k<6;k++){let a=k*Math.PI/3+f.p; c.fillStyle=col;c.beginPath();c.ellipse(tip+Math.cos(a)*sz*.5,ty+Math.sin(a)*sz*.34,sz*.53,sz*.25,a,0,Math.PI*2);c.fill()}disc(c,tip,ty,sz*.25,'#fff3bc');
 }
 for(const [x,y,s,p] of motes){let xx=(x+Math.sin(t*9+p)*20+W)%W, yy=(y-t*95+H)%H;if(yy<460)continue;let a=.3+.6*Math.pow(Math.sin(p+t*18),2);c.globalAlpha=a;glow(c,xx,yy,s*4,'#c0ffbb60');disc(c,xx,yy,s*.65,'#e2ffbc')}c.globalAlpha=1;
}
function cosmos(c,t,q){
 gradient(c,[[0,'#060919'],[.45,'#171137'],[1,'#051525']]);skyStars(c,t*20,1);
 for(let i=0;i<7;i++){let a=i*.85+t*1.3;glow(c,270+Math.cos(a)*180,440+Math.sin(a)*220,190,['#773cc22b','#2ea9cb28','#f77b6422'][i%3])}
 let px=270+Math.sin(t*4)*40,py=425-t*65,pr=110+35*ease(t);
 c.save();c.translate(px,py);c.rotate(-.23);c.strokeStyle='#9cdbff50';c.lineWidth=2;
 for(let j=0;j<13;j++){c.beginPath();c.ellipse(0,0,pr*1.4+j*4,pr*.35+j*1.3,0,0,Math.PI*2);c.stroke()}c.restore();
 glow(c,px,py,pr*1.6,'#49b0ff44');
 let g=c.createRadialGradient(px-pr*.4,py-pr*.6,0,px,py,pr);g.addColorStop(0,'#c4f1f7');g.addColorStop(.3,'#477da7');g.addColorStop(.72,'#1f365f');g.addColorStop(1,'#0a1028');disc(c,px,py,pr,g);
 c.save();c.beginPath();c.arc(px,py,pr,0,7);c.clip();c.globalAlpha=.18;for(let i=0;i<14;i++){c.strokeStyle=i%2?'#e8c2fd':'#7ce5db';c.lineWidth=2+i%4;c.beginPath();c.moveTo(px-pr,py-pr+i*19);c.bezierCurveTo(px-40,py-pr+i*19+25,px+55,py-pr+i*19-30,px+pr,py-pr+i*19+15);c.stroke()}c.restore();
 for(let i=0;i<(q==='low'?85:150);i++){let [x,y,s,p]=motes[i];let a=p+t*3,rad=pr*1.65+(x/W)*90;let xx=px+Math.cos(a)*rad,yy=py+Math.sin(a)*rad*.39;c.globalAlpha=.4+.5*(.5+.5*Math.sin(p+t*20));disc(c,xx,yy,s*.65,'#b7ebff')}c.globalAlpha=1;
}
function aurora(c,t,q){
 gradient(c,[[0,'#040d23'],[.5,'#123b49'],[.7,'#254858'],[1,'#091b30']]);skyStars(c,t*20,1);
 c.save();c.globalCompositeOperation='screen';for(let k=0;k<(q==='low'?12:28);k++){let g=c.createLinearGradient(0,90,0,590);g.addColorStop(0,'#68ffe000');g.addColorStop(.55,k%3?'#3ff7a922':'#8ca2ff21');g.addColorStop(1,'#42e4bb00');c.fillStyle=g;c.beginPath();for(let x=0;x<=W;x+=9){let y=190+Math.sin(x*.012+t*4+k*.1)*65+Math.sin(x*.027+k*.09-t*3)*24+k*2;c.lineTo(x,y)}for(let x=W;x>=0;x-=9){let y=395+Math.sin(x*.012+t*4+k*.1)*88+Math.sin(x*.027+k*.09-t*3)*24+k*2;c.lineTo(x,y)}c.closePath();c.fill()}c.restore();
 mountains(c,t*20);let lake=c.createLinearGradient(0,660,0,H);lake.addColorStop(0,'#1b414d');lake.addColorStop(1,'#071d32');c.fillStyle=lake;c.fillRect(0,670,W,290);
 for(let i=0;i<95;i++){let y=680+i*3,amp=(y-660)*.7,x=270+Math.sin(i*.53+t*6)*amp*.5;c.strokeStyle=i%3?'#54debc19':'#8dd8e246';c.beginPath();c.moveTo(x-amp,y);c.lineTo(x+amp,y);c.stroke()}
 for(const [x,y,s,p] of motes){let yy=(y+t*70)%H;disc(c,(x+Math.sin(p+t*5)*16+W)%W,yy,s*.5,'#cceafa80')}
}
const codeLines=['const world = seed(92313);','const time = frame / fps;','const camera = path(time);','render(world, camera, time);'];
export function draw(c,{scene='moon',time=0,duration=20,title='',quality='medium',code=false}={}){
 const t=clamp(time/duration,0,1);c.save();c.scale(c.canvas.width/W,c.canvas.height/H);c.clearRect(0,0,W,H);
 ({moon,cosmos,aurora}[scene]||moon)(c,t,quality);
 let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0005');g.addColorStop(.35,'#0000');g.addColorStop(.7,'#0000');g.addColorStop(1,'#0009');c.fillStyle=g;c.fillRect(0,0,W,H);
 if(title){c.globalAlpha=ease(t*9)*ease((1-t)*12);c.textAlign='center';c.fillStyle='#f4f6ee';c.font='italic 30px Georgia, serif';let words=title.split(/\s+/),lines=[''];for(const w of words){let i=lines.length-1;let line=(lines[i]+' '+w).trim();if(c.measureText(line).width>440&&lines[i])lines.push(w);else lines[i]=line}let y=code?95:790;for(const line of lines){c.fillText(line,270,y,440);y+=38}c.globalAlpha=1}
 if(code){c.fillStyle='#080d18e8';c.fillRect(22,770,496,162);c.fillStyle='#a3e1dc';c.font='13px monospace';c.textAlign='left';c.fillText('CINECODE • SCENE ENGINE',37,793);c.fillStyle='#c4d1ea';let chars=Math.floor(t*140);for(let i=0;i<codeLines.length;i++){let str=codeLines[i].slice(0,Math.max(0,chars));c.fillText(str,37,817+i*23);chars-=codeLines[i].length}}
 c.restore();
}
