/* ---------- voices: every dog has its own barks, made live by the phone (no recordings) ----------
   f: pitch in Hz. l: how long one bark lasts. m: size of the mouth, small dogs are above 1. b: this dog's own barks.
   In a bark, x is a plain bark, X a big one, y a yip, o a howl, w a sad woo, c a kangaroo's chuff, m a meow, and a dot is a short wait */
const VOICE={corgi:{f:320,l:.13,m:1.2,b:['x.x','X','x.x.y']},dalmatian:{f:265,l:.12,m:1,b:['xxx','x.xx','y.x.x']},frenchie:{f:175,l:.15,m:.85,b:['X','xX','X..X']},husky:{f:235,l:.16,m:.9,b:['x.o','o','ox']},
  beagle:{f:215,l:.16,m:.9,b:['X.o','x.x.o','o']},poodle:{f:390,l:.1,m:1.35,b:['y.y','y..x','yx.y']},schnauzer:{f:225,l:.14,m:.95,b:['x.X','X..X','xx.X']},vizsla:{f:250,l:.13,m:1,b:['x.x','x..x.x','y.X']},
  pittie:{f:160,l:.16,m:.78,b:['X','X.X','x.X']},mutt:{f:430,l:.09,m:1.5,b:['yy','y.y.y','xyxy']},
  classic:{f:300,l:.1,m:1.1,b:['c.c','cc','c..c']},bean:{f:380,l:.09,m:1.3,b:['cc','c.cc','ccc']},zip:{f:340,l:.07,m:1.2,b:['ccc','c.c','cc']},flop:{f:260,l:.12,m:1,b:['c','c..c','c.c']},racer:{f:310,l:.08,m:1.1,b:['cc.c','cc','c.c']},cat:{f:520,l:.42,m:1.5,b:['m','m.m','m']}};
const SYL={x:{l:1,p:[.8,1.5,.7],g:1,n:.55},X:{l:1.45,p:[.7,1.3,.55],g:1.2,n:.8},y:{l:.75,p:[1.05,1.9,1.1],g:.85,n:.35},o:{l:4.4,p:[.85,1.5,1.05],g:.62,soft:1},w:{l:2.1,p:[1.05,1.6,1],g:.5,soft:1},c:{l:.8,p:[.9,1.1,.6],g:.7,n:2.2},m:{l:1,p:[.8,1.25,.7],g:.55,soft:1}};
let hiss=null;const hissOf=c=>{if(hiss?.sampleRate!=c.sampleRate){hiss=c.createBuffer(1,c.sampleRate*.4,c.sampleRate);const q=hiss.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=random()*2-1}return hiss};
// one sound: a buzzy throat and some breath, shaped by a mouth that opens and shuts
function syllable(c,out,v,s,t,l,k=1){const env=c.createGain(),mid=t+l*(s.soft?.35:.28),end=t+l,pk=(s.soft?1:s==SYL.c?.8:.27)*s.g,f=v.f*k;env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(pk,t+(s.soft?l*.22:.012));env.gain.setValueAtTime(pk*.85,t+l*.55);env.gain.exponentialRampToValueAtTime(.001,end);env.connect(out);
  const mouth=[[540,3,1],[1300,4,.55]].map(([hz,q,g])=>{const b=c.createBiquadFilter(),a=c.createGain();b.type='bandpass';b.Q.value=q;hz*=v.m;b.frequency.setValueAtTime(hz*.7,t);b.frequency.linearRampToValueAtTime(hz*(s.soft?1.05:1.45),mid);b.frequency.linearRampToValueAtTime(hz*.62,end);a.gain.value=g*(s.soft?1.1:2);b.connect(a).connect(env);return b});
  const body=c.createGain();body.gain.value=s.soft?.5:.34;body.connect(env);
  const sing=(type,r,to)=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f*r*s.p[0],t);o.frequency.exponentialRampToValueAtTime(f*r*s.p[1],mid);o.frequency.exponentialRampToValueAtTime(f*r*s.p[2],end);to.forEach(n=>o.connect(n));if(s.soft&&l>.3){const w=c.createOscillator(),d=c.createGain();w.frequency.value=6.5;d.gain.value=f*r*.035;w.connect(d).connect(o.frequency);w.start(t);w.stop(end)}o.start(t);o.stop(end)};
  if(s!=SYL.c){sing('sawtooth',1,mouth);if(!s.soft)sing('sawtooth',1.018,mouth)}sing(s.soft?'triangle':'sine',1,[body]);
  if(s.n){const n=c.createBufferSource(),g=c.createGain();n.buffer=hissOf(c);n.loop=true;g.gain.setValueAtTime(s.n,t);g.gain.exponentialRampToValueAtTime(.02,t+l*.7);n.connect(g);mouth.forEach(b=>g.connect(b));n.start(t,random()*.2);n.stop(end)}}
// work out when each sound of a bark starts and ends
const beatsOf=(v,say,at=0)=>{const o=[];let k=1;for(const ch of say){if(ch=='.'){at+=.1;continue}const s=SYL[ch],l=v.l*s.l;o.push([at,at+l,ch,ch=='w'?k:1]);if(ch=='w')k*=.93;at+=l+.04}return o};
const pick1=a=>a[floor(random()*a.length)];
// hatch: landed in the hatch. first: took the lead. last: fell to last place. late: taking too long. win: won the match. yelp: hit a building. hi: just saying hello
const SAY={hatch:v=>pick1(v.b),hi:v=>pick1(v.b),first:v=>v.b[0]+'..'+pick1(v.b),win:v=>v.b[1]+'...'+pick1(v.b),last:v=>v==VOICE.cat?'m..m':'w.w.w.w',late:v=>v.b[0]+'....'+v.b[0],yelp:()=>'y'},DELAY={hatch:.3,late:.4,first:.15,win:.3};
let talk=null,dizzy=0; // talk: what the dog on show is saying right now, and how it moves while it does
function speak(kind,k=crew[cur]){if(dreaming)return;const v=VOICE[KIND[k]];if(!v||!SAY[kind])return;if(!shyly)ON?.tell('v',kind);const b=beatsOf(v,SAY[kind](v),DELAY[kind]||0);
  if(kind!='yelp')talk={kind,k,s:0,b,T:max(b.at(-1)[1]+.45,{first:1.9,win:2.6,late:2.3}[kind]||0)};
  if(ac&&set_.sound!='off'){const out=sfx(),t0=ac.currentTime+.02;for(const[a,z,ch,k2]of b)syllable(ac,out,v,SYL[ch],t0+a,z-a,k2)}}
// how the dog moves while it talks: y turns it, h lifts it, tilt leans it back, mood is its face
function acting(k){if(!talk||talk.k!=k)return{y:0,h:0,tilt:0};const{kind,s,T,b}=talk,on=b.find(q=>s>=q[0]&&s<q[1]),h=on&&!calm?sin((s-on[0])/(on[1]-on[0])*PI)*.2:0;
  if(kind=='last')return{y:0,h:0,tilt:on&&!calm?-.28:0,mood:on?'howl':'sad'};
  if(kind=='late')return{y:PI*.88*sst(0,.32,s)*(1-sst(T-.4,T,s)),h,tilt:0,mood:on?'bark':'mad'};
  const spun=calm||kind!='first'&&kind!='win'?0:2*PI*2*sst(0,1.5,s);return{y:spun,h:h+(spun?abs(sin(s*7))*.3*(1-sst(1.4,1.9,s)):0),tilt:0,mood:on?'bark':'happy'}}
/* how a turn starts: the leader barks and spins, whoever is last whines. Only when that has changed since their last turn */
let felt=false,feels=[];
function feel(){if(felt||state!='aim'||stateT<.35)return;felt=true;if(P.length<2||inTrick()||!P.every(p=>p.n>0||tourN>0))return;
  const all=P.map((_,i)=>total(i)),hi=max(...all),lo=min(...all),mine=all[cur],one=v=>all.filter(x=>x==v).length==1,now=hi==lo?'':mine==hi&&one(hi)?'first':mine==lo&&one(lo)?'last':'';
  if(now&&now!=feels[cur]){const was=shyly;shyly=true;speak(now);shyly=was}feels[cur]=now}
let shyly=false; // true while something every phone works out for itself is happening, so it is not sent twice
/* taking too long: the dog turns round and barks at you. Never while a finger is down or the map is open */
const NAG=[14,32,55];let dither=0,nags=0,touchedAt=0;
addEventListener('pointerdown',()=>{touchedAt=performance.now()},true);addEventListener('pointermove',e=>{if(e.buttons)touchedAt=performance.now()},true);
function fidget(dt){if(state!='aim'||theirs()||looking||coach||swingOn||follow)return;dither+=dt;if(nags<3&&dither>NAG[nags]*(inTrick()?2:1)&&!touch.size&&performance.now()-touchedAt>2500){nags++;speak('late')}}
const calmDown=()=>{felt=false;dither=nags=0;if(talk&&talk.kind!='hatch')talk=null};
/* crashing into a building: a bonk, stars round the head, and points off. Trees, rocks and rails are forgiven */
const CRASH=40,BUILDING=['wall','hut','house'],hardHit=h=>BUILDING.includes(h.s.kind)&&h.vn<-3;let bonks=[];
function bonk(h){if(!hardHit(h)||bonks.length>2||bonks.some(p=>len(sub(p,pos))<6))return;bonks.push([...pos]);bump.bonk=1;note(95,.22,'sine',40,.3);note(420,.35,'triangle',150,.12,.02);note(900,.3,'sine',1500,.05,.12);burst(pos,'#ffd23c',12,6);speak('yelp');if(inTrick())return pop('Bonk!');gain(-CRASH,pick1(['Bonk!','Who put that there?','Right into the wall!','That building was not moving!']))}
