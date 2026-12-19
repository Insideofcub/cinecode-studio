import {test} from 'node:test';
import assert from 'node:assert/strict';
import {random,ease,clamp,SCENES} from './scenes.js';
test('seeded random streams are repeatable',()=>{let a=random(43),b=random(43);for(let i=0;i<100;i++)assert.equal(a(),b())});
test('different seeds differ',()=>assert.notEqual(random(1)(),random(2)()));
test('timeline stays bounded',()=>{assert.equal(ease(-1),0);assert.equal(ease(2),1);assert.equal(ease(.5),.5);assert.equal(clamp(4,0,2),2)});
test('three distinct presets',()=>assert.equal(new Set(SCENES).size,3));
import {draw} from './scenes.js';
test('all scenes draw at timeline boundaries and quality settings without non-finite coordinates',()=>{
  const calls=[];
  const gradient={addColorStop(){}};
  const c=new Proxy({canvas:{width:540,height:960},measureText:s=>({width:s.length*12}),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get(o,k){return k in o?o[k]:(...args)=>{for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a),String(k));calls.push(k)}}});
  for(const scene of SCENES)for(const quality of ['low','medium','high'])for(const time of [0,10,20])draw(c,{scene,quality,time,duration:20,title:'Sample',code:true});
  assert.ok(calls.length>100);
});
