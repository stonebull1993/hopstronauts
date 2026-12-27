/* ---------- music: three little loops written for this game, played live by the phone (no recordings) ----------
   Each bar is 16 steps. A digit or letter is a note of the scale (7 = one octave up), - holds it, . is a rest. */
const TUNES={
  space:{bpm:104,root:62,scale:[0,2,4,5,7,9,11],chords:[0,2,3,3,5,4,3,4],lead:['4---7-..9---7-..','6---9-..b---9-..','a---9-..7---5-..','7-5-7-9-a-------','c---9-..7---9-..','b---8-..6---8-..','7---a-..9-7-5-..','6-8-b-8-6-------'],voice:'square',tone:1500,echo:.34,stab:[6,14],kick:[0,8,11],snare:[4,12],bass:'0..0..4.7..4..0.'},
  sunny:{bpm:122,root:67,scale:[0,2,4,5,7,9,11],chords:[0,5,3,4,0,5,3,4],lead:['4.2.4.7.6.4.2...','5.7.9.7.5...4.5.','7.5.3.5.7.9.7...','8...6.8.6.4..6..','4.4.7...9.7.4...','9.7.5.7.9...b.9.','a.9.7.5.7...9.7.','8.6.4.6.8.9.8...'],voice:'triangle',tone:4200,echo:.12,stab:[2,6,10,14],kick:[0,6,8],snare:[4,12],bass:'0...4...7...4.2.'},
  lake:{bpm:110,root:65,scale:[0,2,4,5,7,9,10],chords:[0,3,0,4,5,3,6,4],lead:['7..9b---9..7----','a..9a---7..5----','9..b7---4..7----','8..6b---8-6-4---','c..b9---7..9----','a..c a--9..7----'.replace(' ','-'),'8..6a---8..6----','b..8b---6-8-b---'],voice:'triangle',tone:3600,echo:.4,stab:[3,6,11,14],kick:[0,6,10],snare:[4,12],bass:'0..4..7...4..2..'},
  city:{bpm:118,root:64,scale:[0,2,3,5,7,9,10],chords:[0,0,3,3,5,4,0,6],lead:['7..7.9..b.9.7...','..7.9.b.c-b.9...','a..a.9..7.5.7...','..5.7.9.a-9.7...','c..c.b..9.7.9...','b..b.9..8.6.8...','7.9.b..b.9.7.4..','6..8..a..8..d---'],voice:'square',tone:1900,echo:.18,stab:[3,7,11,14],kick:[0,4,8,12],snare:[4,12],bass:'0.00..7.0.04..7.'},
  frost:{bpm:96,root:69,scale:[0,2,3,5,7,8,10],chords:[0,5,2,6,0,3,5,4],lead:['7...9...b...9.7.','c...9...7...5...','9...b...d...b.9.','a...8...6...8...','b..9..7.9..7..4.','a..7..5.7..a..c.','c...b.9.7...9...','b...8...6.......'],voice:'bell',tone:6000,echo:.42,stab:[4,12],kick:[0,10],snare:[12],bass:'0.....4.....7...'}};
let mus=null; // {out, at, step, name}
const wantsMusic=()=>VOL[set_.music]&&ac&&ac.state=='running'&&document.visibilityState=='visible';
function musicBus(c){const out=c.createGain(),wet=c.createGain(),d=c.createDelay(1),fb=c.createGain(),lim=c.createDynamicsCompressor();out.gain.value=0;fb.gain.value=.34;out.connect(lim).connect(c.destination);wet.connect(d);d.connect(fb).connect(d);d.connect(out);
  const nb=c.createBuffer(1,c.sampleRate*.25,c.sampleRate),q=nb.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=random()*2-1;return{c,out,wet,d,nb}}
const hz=n=>440*2**((n-69)/12);
function voice(b,type,n,at,len,vol,tone,wet=0){const c=b.c,g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=tone;f.connect(g).connect(b.out);if(wet){const s=c.createGain();s.gain.value=wet;g.connect(s).connect(b.wet)}
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.012);g.gain.exponentialRampToValueAtTime(max(.0008,vol*(type=='bell'?.04:.32)),at+len);g.gain.linearRampToValueAtTime(0,at+len+.05);
  for(const[k,a]of type=='bell'?[[1,1],[2.01,.35],[3.9,.12]]:[[1,1]]){const o=c.createOscillator(),v=c.createGain();o.type=type=='bell'?'sine':type;o.frequency.value=hz(n)*k;v.gain.value=a;o.connect(v).connect(f);o.start(at);o.stop(at+len+.06)}}
function hit(b,at,vol,tone,len){const c=b.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b.nb;f.type='highpass';f.frequency.value=tone;g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0008,at+len);s.connect(f).connect(g).connect(b.out);s.start(at);s.stop(at+len+.02)}
function kick1(b,at,vol){const c=b.c,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(130,at);o.frequency.exponentialRampToValueAtTime(45,at+.11);g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0008,at+.17);o.connect(g).connect(b.out);o.start(at);o.stop(at+.2)}
// one step of a tune. The 8 bars go round four ways so it never wears thin: tune, tune up high, chords only, tune with a second voice
function playStep(b,T,n,at){const s=60/T.bpm/4,i=n%16,bar=(n>>4)%8,way=(n>>7)%4,ch=T.chords[bar],note1=d=>T.root+T.scale[((d%7)+7)%7]+12*floor(d/7),deg=x=>parseInt(x,36);at+=i%2?s*.14:0; // a touch of swing
  const L=T.lead[bar],x=L[i];if(/[0-9a-z]/.test(x)&&way!=2){let k=1;while(L[i+k]=='-')k++;const d=deg(x)+(way==1&&bar<4?7:0),len=max(k,1.7)*s*.95;voice(b,T.voice,note1(d),at,len,T.voice=='square'?.085:.2,T.tone,T.echo);if(way==3&&i%4==0)voice(b,'triangle',note1(d-2),at,len,.07,2400,T.echo*.5)}
  if(way==2&&i%2==0)voice(b,T.voice=='bell'?'bell':'triangle',note1(ch+[0,2,4,7,4,2,7,4][i/2]),at,s*1.7,.1,2600,T.echo);
  if(T.stab.includes(i))for(const d of[0,2,4])voice(b,'triangle',note1(ch+d)-(ch+d>5?12:0),at,s*1.3,.055,2200);
  const q=T.bass[i];if(/[0-9]/.test(q))voice(b,'triangle',note1(ch+deg(q))-24-(ch>4?12:0),at,s*1.9,.27,900);
  if(way!=3||bar>1){if(T.kick.includes(i))kick1(b,at,.42);if(T.snare.includes(i))hit(b,at,.1,1800,.11);if(i%4==2||i%4==0&&way%2)hit(b,at,.035,7000,.04)}}
const tuneNow=()=>C.tune||(C.pines?'frost':W3?'sunny':'space');
setInterval(()=>{if(!ac)return;const on=wantsMusic();if(!on){if(mus&&ac.state=='running'){mus.out.gain.setTargetAtTime(0,ac.currentTime,.08);mus.at=0}return}
  if(mus?.c!=ac){mus=musicBus(ac);mus.at=0}const name=tuneNow();if(mus.name!=name||!mus.at||mus.at<ac.currentTime-.3){mus.name=name;mus.n=0;mus.at=ac.currentTime+.12;mus.d.delayTime.value=60/TUNES[name].bpm*.75}
  mus.out.gain.setTargetAtTime((paused||state=='pass'?.34:state=='title'||state=='result'?.85:.68)*VOL[set_.music],ac.currentTime,.25);
  const T=TUNES[name],s=60/T.bpm/4;while(mus.at<ac.currentTime+.22){playStep(mus,T,mus.n++,mus.at);mus.at+=s}},70);
const flipMusic=()=>{set_.music=set_.music=='off'?'on':'off';wake();opts()};
$('#tunes').onclick=flipMusic;

