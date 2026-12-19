import {draw,SCENES,clamp} from './scenes.js';
const $=id=>document.getElementById(id),canvas=$('view'),ctx=canvas.getContext('2d');
const p=new URLSearchParams(location.search), reel=p.has('reel'), offline=p.has('render');
if(reel)document.body.classList.add('reel');
const dimensions={low:[360,640],medium:[540,960],high:[1080,1920]};
const scene=SCENES.includes(p.get('scene'))?p.get('scene'):'moon';
const titles={moon:'Where the night blooms',cosmos:'Beyond the quiet stars',aurora:'The sky remembers'};
let config={scene,title:p.get('title')??titles[scene],duration:clamp(Number(p.get('duration'))||20,1,60),quality:dimensions[p.get('q')]?p.get('q'):'medium',code:p.has('code')};
let time=0,playing=!offline,last=performance.now(),recording=false;
function paint(){draw(ctx,{...config,time});$('seek').value=time;$('time').textContent='0:'+String(Math.floor(time)).padStart(2,'0')}
function apply(){let [w,h]=dimensions[config.quality];canvas.width=w;canvas.height=h;$('scene').value=config.scene;$('title').value=config.title;$('duration').value=String(config.duration);$('quality').value=config.quality;$('code').checked=config.code;$('seek').max=config.duration;$('end').textContent='0:'+String(config.duration).padStart(2,'0');const params=new URLSearchParams({reel:'',scene:config.scene,title:config.title,duration:config.duration,q:config.quality});if(config.code)params.set('code','');$('clean').href='?'+params;paint()}
function tick(now){if(playing){time=(time+(now-last)/1000)%config.duration;paint()}last=now;requestAnimationFrame(tick)}
function handle(id,fn){$(id).addEventListener('change',()=>{if(recording)return;fn();apply()})}
handle('scene',()=>{config.scene=$('scene').value;config.title=titles[config.scene];time=0});handle('title',()=>config.title=$('title').value);handle('duration',()=>{config.duration=Number($('duration').value);time=0});handle('quality',()=>config.quality=$('quality').value);handle('code',()=>config.code=$('code').checked);
$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'Pause':'Play'};$('restart').onclick=()=>{time=0;paint()};$('seek').oninput=()=>{time=Number($('seek').value);paint()};
window.setTime=t=>{playing=false;time=clamp(Number(t)||0,0,config.duration);paint();return time};
window.reelReady=true;
$('record').onclick=async()=>{
 if(recording)return;
 if(!canvas.captureStream||!window.MediaRecorder){$('status').textContent='Recording unavailable. Use render.py.';return}
 let stream,rec;try{let mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));if(!mime)throw Error('No supported WebM encoder');stream=canvas.captureStream(30);rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5000000});let chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=()=>{let blob=new Blob(chunks,{type:mime});let url=URL.createObjectURL(blob);let a=document.createElement('a');a.href=url;a.download='cinecode-'+config.scene+'.webm';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);finish('WebM recording saved')};rec.onerror=()=>finish('Recording failed; try render.py');function finish(msg){stream.getTracks().forEach(t=>t.stop());recording=false;document.querySelectorAll('.controls input,.controls select,.controls button,#seek').forEach(el=>el.disabled=false);$('status').textContent=msg}
 recording=true;document.querySelectorAll('.controls input,.controls select,.controls button,#seek').forEach(el=>el.disabled=true);time=0;paint();last=performance.now();playing=true;rec.start();$('status').textContent='Recording '+config.duration+' seconds…';setTimeout(()=>{if(rec.state!=='inactive')rec.stop()},config.duration*1000);
 }catch(e){if(stream)stream.getTracks().forEach(t=>t.stop());recording=false;document.querySelectorAll('.controls input,.controls select,.controls button,#seek').forEach(el=>el.disabled=false);$('status').textContent=e.message}
};
apply();requestAnimationFrame(tick);
