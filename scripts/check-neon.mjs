import assert from 'node:assert/strict';
import { mountNeonRoom } from '../lib/neon-room.js';

// Exercise cache invalidation and scheduling without requiring a GPU or audio.
class Element {
  listeners=new Map();dataset={};attributes={};textContent='';hidden=false;
  addEventListener(type,fn){if(!this.listeners.has(type))this.listeners.set(type,new Set());this.listeners.get(type).add(fn)}
  removeEventListener(type,fn){this.listeners.get(type)?.delete(fn)}
  emit(type,event={}){this.listeners.get(type)?.forEach(fn=>fn(event))}
  setAttribute(key,value){this.attributes[key]=value}
  querySelector(){return this.child}
}
let shadows=0,filters=0,draws=0,canvasCount=0;
function context(){return new Proxy({}, {
  get(_target,key){if(String(key).startsWith('create'))return ()=>({addColorStop(){}});return ()=>{if(key==='drawImage')draws++}},
  set(_target,key,value){if(key==='shadowBlur'&&value>0)shadows++;if(key==='filter'&&value!=='none')filters++;return true},
})}
function canvas(){canvasCount++;return {width:0,height:0,getContext:()=>context()}}
const scene=new Element(),surface=canvas(),audioButton=new Element(),motionButton=new Element(),volumeLabel=new Element(),input=new Element(),status=new Element(),root=new Element(),reduced=new Element();
scene.getBoundingClientRect=()=>({width:1265,height:720,left:0,top:0});
audioButton.child=new Element();motionButton.child=new Element();volumeLabel.child=input;input.value='7';reduced.matches=false;
const nodes={'.nn-scene':scene,canvas:surface,'[data-audio]':audioButton,'[data-motion]':motionButton,'.nn-volume':volumeLabel,'.nn-status':status};root.querySelector=selector=>nodes[selector];
globalThis.window=new Element();window.devicePixelRatio=2;window.matchMedia=()=>reduced;
globalThis.document=new Element();document.hidden=false;document.createElement=()=>canvas();
const pending=new Map();let sequence=0;
globalThis.requestAnimationFrame=fn=>{pending.set(++sequence,fn);return sequence};globalThis.cancelAnimationFrame=id=>pending.delete(id);
function step(time){const callbacks=[...pending.values()];pending.clear();callbacks.forEach(fn=>fn(time))}
let resizeObserver,intersectionObserver;
globalThis.ResizeObserver=class {constructor(fn){this.fn=fn;resizeObserver=this}observe(){}disconnect(){this.disconnected=true}};
globalThis.IntersectionObserver=class {constructor(fn){this.fn=fn;intersectionObserver=this}observe(){}disconnect(){this.disconnected=true}};

const room=mountNeonRoom(root);step(0);const built={shadows,filters,canvasCount};
assert.ok(built.shadows>40&&built.filters>0,'Initial render builds the neon and reflection layers');
for(let t=50;t<=2000;t+=50)step(t);
assert.deepEqual({shadows,filters,canvasCount},built,'Animated frames reuse every blur layer');
resizeObserver.fn();assert.equal(canvasCount,built.canvasCount,'Unchanged size does not rebuild caches');
assert.equal(pending.size,1,'Only one animation loop is scheduled');
room.setQuiet(true);assert.equal(pending.size,0,'Opening a card cancels the animation immediately');
room.setQuiet(false);assert.equal(pending.size,1,'Closing the card resumes animation');
intersectionObserver.fn([{isIntersecting:false}]);assert.equal(pending.size,0,'Offscreen neon sleeps');
intersectionObserver.fn([{isIntersecting:true}]);assert.equal(pending.size,1,'Visible neon wakes');
document.hidden=true;document.emit('visibilitychange');assert.equal(pending.size,0,'Hidden tabs sleep');
document.hidden=false;document.emit('visibilitychange');assert.equal(pending.size,1,'Returning tabs resume');
motionButton.emit('click');step(2100);assert.equal(pending.size,0,'Paused effects have no idle animation loop');
motionButton.emit('click');step(2150);assert.equal(pending.size,1);
let switchedOff=false;
for(let t=2200;t<=50000;t+=50){step(t);switchedOff ||= scene.dataset.power==='off'}
assert.ok(switchedOff,'Random fault still switches off the light after 30–45 active seconds');
assert.deepEqual({shadows,filters,canvasCount},built,'Faults also reuse cached layers');
scene.getBoundingClientRect=()=>({width:390,height:844,left:0,top:0});resizeObserver.fn();step(50100);
assert.ok(canvasCount>built.canvasCount,'A real resize rebuilds the layers');
const resized={shadows,filters,canvasCount};step(50150);assert.deepEqual({shadows,filters,canvasCount},resized);
room.dispose();assert.equal(pending.size,0);assert.ok(resizeObserver.disconnected&&intersectionObserver.disconnected);
assert.equal([...root.listeners.values()].reduce((n,s)=>n+s.size,0),0,'Pointer listeners are removed');
reduced.matches=true;const staticRoom=mountNeonRoom(root);step(50200);assert.equal(pending.size,0,'Reduced motion starts static');staticRoom.dispose();
console.log('Neón: halos y reflejos en caché; sin trabajo durante pausas, tarjetas, pestañas ocultas o fuera de pantalla; fallos aleatorios, resize y limpieza verificados.');
