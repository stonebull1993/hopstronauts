/* ---------- sound: short synthesised notes ---------- */
let dreaming=false; // true while a computer player plays a hop out in its head: nothing may be seen or heard
let ac,sfxBus=null,hush=null,askedAt=0;
const VOL={on:1,low:.45,off:0};
function note(f,d=.18,type='triangle',to=f,v=.16,at=0){if(dreaming)return;ON?.tell('a',[f,d,type,to,v,at]);if(!ac||set_.sound=='off')return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(max(30,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(sfx());o.start(t);o.stop(t+d)}
function sfx(){if(sfxBus?.c!=ac){const g=ac.createGain(),l=ac.createDynamicsCompressor();l.threshold.value=-9;l.ratio.value=9;l.attack.value=.002;g.connect(l).connect(ac.destination);sfxBus={c:ac,g}}sfxBus.g.gain.value=1.9*VOL[set_.sound];return sfxBus.g}
// a tenth of a second of silence, only for older iPhones that need a media element playing before they let web sound through
const quietClip=()=>{const n=800,b=new Uint8Array(44+n).fill(128),d=new DataView(b.buffer),s=(o,t)=>[...t].forEach((c,i)=>{b[o+i]=c.charCodeAt()});s(0,'RIFF');d.setUint32(4,36+n,true);s(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);s(36,'data');d.setUint32(40,n,true);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))};
/* Phones start with sound locked. It opens on a finished tap, never on the first touch, and can lock again after a call, a text or
   a look at another app. So every tap checks, and if the sound is still stuck a moment later the next tap builds it afresh. */
const wake=()=>{try{
  const want=set_.music=='off'&&set_.sound=='off'?'ambient':'playback'; // "playback" is what lets an iPhone in silent mode be heard
  if(navigator.audioSession){if(navigator.audioSession.type!=want)navigator.audioSession.type=want}
  else if(want=='playback'&&/iP(hone|ad|od)/.test(navigator.userAgent)&&!hush){hush=new Audio(quietClip());hush.loop=true;hush.play().catch(()=>{hush=null})}
  const now=performance.now();if(ac&&ac.state!='running'&&askedAt&&now-askedAt>700){ac.close().catch(()=>{});ac=null}
  ac??=new(window.AudioContext||webkitAudioContext)();if(ac.state!='running'){askedAt=now;ac.resume().then(()=>{askedAt=0}).catch(()=>{})}else askedAt=0}catch{}};
for(const e of['touchend','pointerup','click','keydown'])addEventListener(e,wake,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{const on=document.visibilityState=='visible';if(ac)(on?ac.resume():ac.suspend()).catch(()=>{});if(hush)on?hush.play().catch(()=>{hush=null}):hush.pause()});
const SC=[0,2,4,7,9,12,14,16,19,21,24],pitch=i=>392*2**(SC[min(i,10)]/12);

