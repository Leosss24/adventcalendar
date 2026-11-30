/** Canvas neon room, adapted from the approved Nhoa design. No network or calendar data.
 * @param {HTMLElement} root
 */
export function mountNeonRoom(root){
const scene=root.querySelector('.nn-scene');
const canvas=root.querySelector('canvas');
const context=canvas.getContext('2d',{alpha:false});
const audioButton=root.querySelector('[data-audio]');
const motionButton=root.querySelector('[data-motion]');
const volumeLabel=root.querySelector('.nn-volume');
const volumeInput=volumeLabel.querySelector('input');
const status=root.querySelector('.nn-status');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const state={motion:!reduced.matches,intensity:1,flicker:true};
let quiet=false;
const removers=[];
function listen(target,event,handler){target.addEventListener(event,handler);removers.push(()=>target.removeEventListener(event,handler))}
let w=1000,h=660,dpr=1,wall=null,lightLayer=null,lightContext=null,emission=null,last=0,frame=0,dirty=true,visible=true,disposed=false;
let pointer={x:0,y:0},drift={x:0,y:0};
let audio=null,master=null,voices=[],sound=false,starting=false;
let activeClock=0,previousTick=null,faultStarted=null,drive=1,lastGain=-1,audioError='';
const nextInterval=()=>30+Math.random()*15;
let nextFaultAt=nextInterval();
const sparks=new Set(),cracklesPlayed=new Set();
const colors={lilac:'#945CFF',mint:'#3CFFD0',ice:'#D8E5F2'};
const faultCurve=[[0,1],[.07,.06],[.14,0],[.52,0],[.54,.9],[.68,.9],[.72,0],[1.06,0],[1.18,1.22],[1.42,.84],[1.8,1]];
function faultEnvelope(age){if(age<0||age>=1.8)return 1;for(let i=1;i<faultCurve.length;i++){const [t,v]=faultCurve[i], [pt,pv]=faultCurve[i-1];if(age<=t)return pv+(v-pv)*(age-pt)/(t-pt)}return 1}
function clearSparks(){sparks.forEach(s=>{try{s.stop()}catch{}});sparks.clear()}
function crackle(kind='cut'){
 if(!audio||audio.state!=='running'||!sound||!visible||document.hidden||quiet||Number(volumeInput.value)===0)return;
 const duration=kind==='cut'?.32:.23,count=Math.ceil(audio.sampleRate*duration),buffer=audio.createBuffer(1,count,audio.sampleRate),samples=buffer.getChannelData(0);
 let low=0,cluster=.6;const baseFrequency=kind==='cut'?110:155;
 for(let i=0;i<count;i++){
  const t=i/audio.sampleRate,u=t/duration,n=Math.random()*2-1;
  if(i%Math.max(1,Math.floor(audio.sampleRate*.004))===0)cluster=.2+Math.random()*.8;
  low=.76*low+.24*n;const grit=n-low;
  const mains=((t*baseFrequency)%1)*2-1;
  const arc=Math.sin(2*Math.PI*(1500*t-550*t*t/duration));
  const gate=.2+.8*Math.pow(Math.max(0,Math.sin(2*Math.PI*95*t)),3);
  const envelope=Math.min(1,t/.003)*Math.pow(Math.max(0,1-u),1.4);
  samples[i]=Math.tanh((grit*.62*gate+mains*.23+arc*.15)*2.4)*envelope*cluster*.7;
 }
 const source=audio.createBufferSource(),high=audio.createBiquadFilter(),lowPass=audio.createBiquadFilter(),gain=audio.createGain();
 source.buffer=buffer;high.type='highpass';high.frequency.value=230;lowPass.type='lowpass';lowPass.frequency.value=5200;
 gain.gain.value=Number(volumeInput.value)/1000*(kind==='cut'?3.2:2.6);
 source.connect(high);high.connect(lowPass);lowPass.connect(gain);gain.connect(audio.destination);sparks.add(source);
 source.onended=()=>{sparks.delete(source);source.disconnect();high.disconnect();lowPass.disconnect();gain.disconnect()};source.start();
}
function startFault(){if(!state.motion||!state.flicker||reduced.matches||faultStarted!==null)return;faultStarted=activeClock;nextFaultAt=activeClock+nextInterval();cracklesPlayed.clear();audioUI();dirty=true}
function updateFault(){
 if(!state.motion||!state.flicker||reduced.matches){drive=1;return}
 if(faultStarted===null&&activeClock>=nextFaultAt)startFault();
 if(faultStarted===null){drive=1;return}
 const age=activeClock-faultStarted;
 if(age>=1.8){faultStarted=null;drive=1;audioUI();return}
 drive=faultEnvelope(age);
 for(const moment of [0,.54,1.07])if(age>=moment&&!cracklesPlayed.has(moment)){cracklesPlayed.add(moment);crackle(moment===0?'cut':'restart')}
 audioUI();
}
function paintWall(){
 wall=document.createElement('canvas');wall.width=Math.ceil(w*dpr);wall.height=Math.ceil(h*dpr);const c=wall.getContext('2d');c.scale(dpr,dpr);
 let bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#0b080b');bg.addColorStop(.5,'#090b10');bg.addColorStop(1,'#220b06');c.fillStyle=bg;c.fillRect(0,0,w,h);
 const curtain=w*.23;
 for(let x=0;x<curtain;x+=18){let g=c.createLinearGradient(x,0,x+18,0);g.addColorStop(0,'#07090a');g.addColorStop(.48,'#24202b');g.addColorStop(1,'#09070b');c.globalAlpha=.62;c.fillStyle=g;c.fillRect(x,0,18,h*.79)}c.globalAlpha=1;
 c.fillStyle='#0007';c.fillRect(curtain,0,10,h*.79);c.fillStyle='#D8E5F20a';c.fillRect(curtain+10,0,1,h*.79);
 for(let x=curtain+40;x<w;x+=105){c.fillStyle='#D8E5F208';c.fillRect(x,0,1,h*.79);c.fillStyle='#0002';c.fillRect(x+1,0,4,h*.79)}
 let seed=4729;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<9500;i++){const a=rand()*.035;c.fillStyle='rgba(216,229,242,'+a+')';c.fillRect(rand()*w,rand()*h,.4+rand()*1.3,.4+rand()*1.3)}
 const floor=h*.76;let fg=c.createLinearGradient(0,floor,0,h);fg.addColorStop(0,'#09090d');fg.addColorStop(1,'#030506');c.fillStyle=fg;c.fillRect(0,floor,w,h-floor);c.fillStyle='#000';c.fillRect(0,floor, w,3);
 c.strokeStyle='#D8E5F209';c.lineWidth=1;for(let x=-w;x<2*w;x+=150){c.beginPath();c.moveTo(w*.54+(x-w*.54)*.2,floor);c.lineTo(x,h);c.stroke()}
 // A low shelf and records keep the room grounded without competing with text.
 const shelfY=h*.745;c.fillStyle='#040506';c.fillRect(w*.028,shelfY,w*.29,12);c.fillStyle='#141419';c.fillRect(w*.028,shelfY,w*.29,2);
 for(let i=0;i<19;i++){let bw=w*.0105,bh=h*(.10+(i%5)*.008);c.fillStyle=i%4===0?'#20151a':'#0c0e12';c.fillRect(w*.05+i*bw,shelfY-bh,bw-1,bh);c.fillStyle=i%3===0?'#AAA6F521':'#AEF2E214';c.fillRect(w*.05+i*bw+2,shelfY-bh+8,1,bh-15)}
}
function geometry(){const mobile=w<600,wide=w>=1200,r=Math.min(w*(wide?.125:mobile?.41:.22),h*(mobile?.29:.27));return {x:w*(wide?.84:mobile?.5:.75),y:r+(wide?90:mobile?150:142),r}}
function pathCircle(c,x,y,r,a=0,b=Math.PI*2){c.beginPath();c.arc(x,y,r,a,b)}
function tube(c,path,color,width,power){
 const inherited=c.globalAlpha;c.save();c.lineCap='round';c.lineJoin='round';c.globalCompositeOperation='lighter';
 c.globalAlpha=inherited*.10;c.strokeStyle='#626274';c.lineWidth=width*1.15;path(c);c.stroke();
 for(const layer of [{alpha:.22,blur:100,m:8},{alpha:.52,blur:44,m:5.5},{alpha:.94,blur:18,m:2.6},{alpha:1,blur:7,m:1.25}]){c.globalAlpha=inherited*Math.min(1,layer.alpha*power);c.strokeStyle=color;c.lineWidth=width*layer.m;c.shadowColor=color;c.shadowBlur=layer.blur;path(c);c.stroke()}
 c.shadowBlur=5;c.shadowColor='#F4FCFF';c.strokeStyle='#F4FCFF';c.lineWidth=Math.max(1,width*.48);c.globalAlpha=inherited*Math.min(1,power*1.15);path(c);c.stroke();c.restore();
}
function mounting(c,g,dx=0,dy=0){
 const x=g.x+dx,y=g.y+dy,r=g.r;
 c.save();c.fillStyle='#080b10aa';pathCircle(c,x,y,r*1.13);c.fill();c.strokeStyle='#D8E5F21a';c.lineWidth=1;c.stroke();
 for(const a of [.65,2.65,4.4]){c.fillStyle='#D8E5F22d';pathCircle(c,x+Math.cos(a)*r*1.07,y+Math.sin(a)*r*1.07,2.5);c.fill()}
 c.strokeStyle='#020304';c.lineWidth=4;c.beginPath();c.moveTo(x+r*.81,y+r*.74);c.bezierCurveTo(x+r*.95,y+r*1.03,x+r*.72,h*.70,x+r*.86,h*.76);c.stroke();c.restore();
}
function record(c,g,power,dx=0,dy=0){
 const x=g.x+dx,y=g.y+dy,r=g.r;const line=Math.max(2.3,r*.015);
 tube(c,c=>pathCircle(c,x,y,r, -.26,Math.PI*2-.42),colors.lilac,line,power);
 tube(c,c=>pathCircle(c,x,y,r*.94,.16,Math.PI*1.60),colors.lilac,line*.58,power*.56);
 tube(c,c=>pathCircle(c,x,y,r*.31),colors.lilac,line,power);
 tube(c,c=>pathCircle(c,x,y,r*.23),colors.mint,line*.80,power*.78);
 tube(c,c=>pathCircle(c,x,y,r*.72,3.43,4.23),colors.lilac,line*.85,power*.83);
 tube(c,c=>pathCircle(c,x,y,r*.60,3.43,4.16),colors.lilac,line*.75,power*.65);
 tube(c,c=>pathCircle(c,x,y,r*.72,.35,1.10),colors.lilac,line*.85,power*.83);
 tube(c,c=>pathCircle(c,x,y,r*.60,.42,1.07),colors.lilac,line*.75,power*.65);
 tube(c,c=>{c.beginPath();c.moveTo(x-r*.08,y-r*.67);c.bezierCurveTo(x-r*.45,y-r*.88,x+r*.01,y-r*.99,x+r*.25,y-r*.67);c.bezierCurveTo(x+r*.41,y-r*.44,x+r*.52,y-r*.53,x+r*.69,y-r*.37)},colors.mint,line,power*.93);
 tube(c,c=>pathCircle(c,x+r*.81,y-r*.30,r*.17),colors.mint,line,power*.9);
}
function glow(c,x,y,r,color,alpha){c.save();c.globalCompositeOperation='screen';c.globalAlpha=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
// Build expensive shadows and reflections once per size, not once per frame.
function paintEmission(){
 const g=geometry(),light=lightContext;
 light.setTransform(dpr,0,0,dpr,0,0);light.clearRect(0,0,w,h);
 glow(light,g.x,g.y,g.r*2.2,colors.lilac,.36);
 glow(light,g.x+g.r*.7,g.y-g.r*.3,g.r*1.05,colors.mint,.26);
 glow(light,w*.12,h*.39,w*.38,colors.lilac,.065);
 glow(light,w*.12,h*.88,w*.29,colors.mint,.10);
 record(light,g,1);
 emission=document.createElement('canvas');emission.width=canvas.width;emission.height=canvas.height;
 const c=emission.getContext('2d');c.scale(dpr,dpr);c.globalCompositeOperation='lighter';c.drawImage(lightLayer,0,0,w,h);
 c.save();c.beginPath();c.rect(0,h*.764,w,h*.236);c.clip();c.translate(0,h*.76*1.62);c.scale(1,-.62);c.globalAlpha=.63;c.filter='blur(1.6px)';c.drawImage(lightLayer,0,0,w,h);c.restore();
 for(const [x,color,size] of [[g.x-g.r*.75,colors.lilac,.018],[g.x+g.r*.65,colors.mint,.014],[g.x+g.r*.16,colors.lilac,.028]]){
  const beam=c.createLinearGradient(0,h*.764,0,h);beam.addColorStop(0,color+'00');beam.addColorStop(.36,color+'a0');beam.addColorStop(1,color+'00');
  c.save();c.globalAlpha=.4;c.filter='blur(9px)';c.fillStyle=beam;c.fillRect(x-w*size,h*.764,w*size*2,h*.236);c.restore();
 }
 tube(c,c=>{c.beginPath();c.moveTo(w*.40,h*.762);c.lineTo(w*.88,h*.762)},colors.mint,1,.28);
 const mask=c.createLinearGradient(0,0,0,h);mask.addColorStop(0,'#fff');mask.addColorStop(.8,'#fff');mask.addColorStop(1,'#fff0');
 c.globalCompositeOperation='destination-in';c.fillStyle=mask;c.fillRect(0,0,w,h);
 const base=wall.getContext('2d');mounting(base,g);const vignette=base.createRadialGradient(w*.6,h*.4,h*.12,w*.5,h*.46,Math.max(w,h)*.72);vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#000000cd');base.fillStyle=vignette;base.fillRect(0,0,w,h);record(base,g,0);
 const fade=base.createLinearGradient(0,h*.8,0,h);fade.addColorStop(0,'#05060600');fade.addColorStop(1,'#050606');base.fillStyle=fade;base.fillRect(0,h*.8,w,h*.2);
 lightLayer=null;lightContext=null;
}
function draw(time){
 const c=context;c.setTransform(dpr,0,0,dpr,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.save();c.translate(w,0);c.scale(-1,1);c.drawImage(wall,0,0,w,h);
 const t=state.motion?time:3.4,power=(.98+.09*Math.sin(t*.83)+.03*Math.sin(t*1.39))*state.intensity*drive;
 drift.x+=(pointer.x-drift.x)*.045;drift.y+=(pointer.y-drift.y)*.045;
 const dx=state.motion?drift.x*6:0,dy=state.motion?drift.y*4:0;
 c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,power);c.drawImage(emission,dx,dy,w,h);
 if(power>1){c.globalAlpha=Math.min(1,power-1);c.drawImage(emission,dx,dy,w,h)}c.restore();
}
function wake(){if(!disposed&&!frame&&visible&&!document.hidden&&!quiet&&(state.motion||dirty))frame=requestAnimationFrame(loop)}
function suspend(){cancelAnimationFrame(frame);frame=0;previousTick=null}
function resize(){
 const box=scene.getBoundingClientRect(),nextW=Math.max(1,box.width),nextH=Math.max(1,box.height),nextDpr=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(2400000/(nextW*nextH)));
 if(w===nextW&&h===nextH&&dpr===nextDpr&&wall)return;
 w=nextW;h=nextH;dpr=nextDpr;canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);
 lightLayer=document.createElement('canvas');lightLayer.width=canvas.width;lightLayer.height=canvas.height;lightContext=lightLayer.getContext('2d');paintWall();paintEmission();dirty=true;wake();
}
function loop(now){
 frame=0;if(disposed||!visible||document.hidden||quiet){previousTick=null;return}
 if(state.motion){if(previousTick!==null)activeClock+=Math.min(.25,(now-previousTick)/1000);previousTick=now}else previousTick=null;
 if(dirty||state.motion&&now-last>40){updateFault();draw(now/1000);volume();last=now;dirty=false}wake();
}
function render(){motionButton.setAttribute('aria-pressed',String(state.motion));motionButton.querySelector('span').textContent=state.motion?'Pausar efectos':'Activar efectos';if(!state.motion||reduced.matches){faultStarted=null;drive=1;nextFaultAt=activeClock+nextInterval();clearSparks();volume()}audioUI();dirty=true;wake()}
function volume(){if(master&&audio){const target=sound&&visible&&!document.hidden&&!quiet?Number(volumeInput.value)/1000*drive:0;if(Math.abs(lastGain-target)<.000001)return;const now=audio.currentTime;if(master.gain.cancelAndHoldAtTime)master.gain.cancelAndHoldAtTime(now);else master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(target,now,faultStarted===null?.065:.004);lastGain=target}}
function audioUI(){audioButton.setAttribute('aria-pressed',String(sound));audioButton.querySelector('span').textContent=sound?'Silenciar ambiente':'Activar ambiente';volumeLabel.hidden=!sound;const message=audioError||(quiet?'Ambiente en pausa.':sound?'Sonido ambiente activado.':'Sonido ambiente apagado.');if(status.textContent!==message)status.textContent=message;scene.dataset.power=faultStarted===null?'on':drive<.08?'off':'restarting'}
async function setAudio(){
 if(starting||disposed)return;starting=true;audioButton.disabled=true;
 let resumeTimer;
 try{
  if(sound){sound=false;clearSparks();volume();await audio?.suspend()}
  else{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Audio no disponible');
   if(!audio){audio=new Audio();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);for(const [frequency,gain,type] of [[50,.40,'sine'],[100,.24,'sine'],[200,.045,'triangle']]){const o=audio.createOscillator(),v=audio.createGain();o.frequency.value=frequency;o.type=type;v.gain.value=gain;o.connect(v);v.connect(master);o.start();voices.push(o)}const lfo=audio.createOscillator(),lv=audio.createGain();lfo.frequency.value=1.1;lv.gain.value=.32;lfo.connect(lv);lv.connect(voices[1].frequency);lfo.start();voices.push(lfo)}
   await Promise.race([audio.resume(),new Promise((_,reject)=>{resumeTimer=setTimeout(()=>reject(Error('Audio bloqueado')),1500)})]);if(disposed)return;if(audio.state!=='running')throw Error('Audio bloqueado');audioError='';sound=true;lastGain=-1;volume();
  }
  audioUI();
 }catch{if(disposed)return;sound=false;audio?.suspend().catch(()=>{});audioError='Pulsa «Activar ambiente» para escuchar el sonido.';audioUI()}
 finally{clearTimeout(resumeTimer);starting=false;audioButton.disabled=false}
}
listen(audioButton,'click',setAudio);
listen(volumeInput,'input',volume);
listen(motionButton,'click',()=>{state.motion=!state.motion;render()});
listen(root,'pointermove',e=>{if(!state.motion||e.pointerType==='touch')return;const b=scene.getBoundingClientRect();pointer.x=(e.clientX-b.left)/b.width-.5;pointer.y=(e.clientY-b.top)/b.height-.5});
listen(root,'pointerleave',()=>{pointer={x:0,y:0}});
listen(window,'resize',resize);
const observer=new ResizeObserver(resize);observer.observe(scene);
const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;dirty=true;if(visible)wake();else suspend();volume();if(audio&&sound){if(!visible)audio.suspend().catch(()=>{});else if(!document.hidden&&!quiet)audio.resume().catch(()=>{})}});intersection.observe(scene);
listen(document,'visibilitychange',()=>{if(document.hidden)suspend();else wake();volume();if(audio&&sound){if(document.hidden)audio.suspend().catch(()=>{});else if(visible&&!quiet)audio.resume().catch(()=>{})}});
listen(reduced,'change',e=>{if(e.matches){state.motion=false;render()}});
resize();render();


return {
  startAudio(){if(!sound&&!starting&&!disposed)void setAudio()},
  setQuiet(value){quiet=value;if(quiet)suspend();else wake();volume();if(quiet)clearSparks();if(audio&&sound){if(quiet)audio.suspend().catch(()=>{});else if(visible&&!document.hidden)audio.resume().catch(()=>{})}audioUI()},
  dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();intersection.disconnect();removers.forEach(remove=>remove());clearSparks();voices.forEach(v=>{try{v.stop()}catch{}});audio?.close().catch(()=>{})}
};
}
