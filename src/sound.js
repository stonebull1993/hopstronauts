/* ---------- sound: short synthesised notes ---------- */
let ac,loud=true;
function note(f,d=.18,type='triangle',to=f,v=.16,at=0){ON?.tell('a',[f,d,type,to,v,at]);if(!ac||!loud)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(max(30,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
const wake=()=>{try{ac??=new(window.AudioContext||webkitAudioContext)();if(ac.state!='running')ac.resume().catch(()=>{})}catch{}};
const SC=[0,2,4,7,9,12,14,16,19,21,24],pitch=i=>392*2**(SC[min(i,10)]/12);

