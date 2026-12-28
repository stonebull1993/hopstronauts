/* ---------- computer players ----------
   They play by the same rules as everyone: they try a number of shots in their head with the same guide you see, pick one, and tap the bar
   with a human wobble. Easy ones think less and wobble more. They only exist in matches on one phone, never online. */
const SMART={easy:{name:'Easy',n:5,turn:.17,pow:.13,good:.1,miss:.9,spins:1,tap:.5,wise:false,combo:0,short:.85},mid:{name:'Medium',n:40,turn:.045,pow:.04,good:.5,miss:.5,spins:2,tap:.32,wise:true,combo:0},hard:{name:'Hard',n:90,turn:.008,pow:.008,good:.9,miss:.25,spins:4.5,tap:.24,wise:true,combo:34}};
const smart=()=>SMART[quest?set_.duel:set_.smart];
// the rival in the campaign, and the colour that stands for each player: in the campaign, the colour of their own suit
const CAT={k:KIND.indexOf('cat'),name:ROOS[KIND.indexOf('cat')]},hue=i=>quest&&crew[i]!=null?PAL[KIND[crew[i]]].suit:TEAM[i].a;
let cpu=[],brain=null,fast=false,holder=-1; // holder: the person who had the phone last
const botTurn=()=>!ON&&!!cpu[cur]&&P.length>1&&!['title','result'].includes(state),theirs=()=>remote||botTurn(); // theirs: nothing to do but watch
const humans=()=>P.filter((_,i)=>!cpu[i]).length;
// after each turn: hand the phone over, or just say whose turn it is
function handOver(){if(!cpu[cur]&&humans()>1&&holder!=cur){holder=cur;return set('pass')}if(!cpu[cur])holder=cur;set('aim');pop(cpu[cur]||humans()>1?who(cur)+"'s turn":'Your turn!')}
const cpuTip=()=>({aim:who(cur)+(brain?.go?brain.go.gain>=250?' is up to something':' is lining up a shot':' is thinking'),dish:who(cur)+' is timing the dish'}[state]||'')+(fast||!['aim','dish'].includes(state)?'':'. Tap to speed up');
const BAD=['water','off','sun','hole','lost','orbit','shut','foe'],settle=q=>q.rest||q;
function worth(q){const e=settle(q),d=len(sub(e.p,HP));return e.kind=='hatch'?-50:BAD.includes(e.kind)||BAD.includes(q.kind)?500+d:q.kind=='crash'?120+d:q.kind=='stone'?60+d:d-(q.kind=='feat'||q.kind=='swim'?7:0)}
const jig=()=>random()+random()-1;
function dream(S){const b=brain.best,near1=b&&brain.n>S.n*(S.combo?.7:.5),k=1-brain.n/S.n; // the second half of the thinking is spent improving the best idea so far
  const c=near1?{...b,y:b.y+jig()*.25*(k+.1),p:clamp(b.p+jig()*.2*(k+.1),.08,1),l:clamp(b.l+jig()*18*(k+.1),12,88)}:{y:jig()*1.5,p:.12+random()*.88,l:14+random()*70,c:random()<.7?0:random()*2-1};
  if(S.short&&!near1)c.p*=S.short; // half asleep: short hops
  const q=predict(pos,kick(bdir,nup,c.y,c.p,c.l,charge()),0,.35,{...shape(),roll:false,cv:c.c}),w=worth(q);brain.n++;if(!b||w<b.w)brain.best={...c,w};if(S.combo&&w<400)brain.all.push({...c,w,q:q.kind+(q.label||''),fun:lure(q)})}
/* Hunting for combos. A Hard player takes its most promising ideas and plays each one out in its head from start to finish: the hops, the rides,
   the treats and the multipliers, with the very same rules as the real thing. Then it keeps the one that pays best, and tries to improve on it.
   What a hop is worth: the points it makes, plus what is still to come from docking with the shots that would be left. She is not greedy
   without end: past 700 a hop is good enough, and with 1500 in the bag she heads for the hatch, so she can be beaten. */
const lure=q=>{let n=0;DEW.forEach((c,i)=>{if(!taken.has(i)&&q.o.some((p,j)=>j%3==0&&len(sub(p,c))<1.6))n+=25});return n+({feat:120,swim:110,bounce:110,hoop:90,dish:110,jelly:80,score:140,hatch:60}[q.kind]||0)};
const toCome=p=>{if(p.cup||p.shots<1)return 0;const need=.5+len(sub(p.pos,HP))/(W3?34:40);return max(0,500+150*(p.shots-need))*(need>p.shots?.25:.94)};
const SOFTP=['fall','down','sel','tilt','ph'];
// everything a hop can change. swap() puts one world aside and brings in another
const world=()=>({state,stateT,t,pos,vel,nup,cdir,from,spin,slow,air,lastJet,chain,used,dz,cool,squash,dewRun,puff,lie,lastPow,shotFrom,taken,hb,shotPts,breath,burn,curve,loft,yaw,pow,setPow,ride,gNow,ahead,pay,arm,bonks,blownBy,trail,trailN,brain,plan,talk,planYaw,mistap,swingOn,follow,P,bump:{...bump},fe:FE.map(f=>SOFTP.map(k=>f[k]))});
function enter2(w){({state,stateT,t,pos,vel,nup,cdir,from,spin,slow,air,lastJet,chain,used,dz,cool,squash,dewRun,puff,lie,lastPow,shotFrom,taken,hb,shotPts,breath,burn,curve,loft,yaw,pow,setPow,ride,gNow,ahead,pay,arm,bonks,blownBy,trail,trailN,brain,plan,talk,planYaw,mistap,swingOn,follow,P}=w);for(const k in bump)delete bump[k];Object.assign(bump,w.bump);FE.forEach((f,i)=>SOFTP.forEach((k,j)=>{if(w.fe[i][j]!==undefined)f[k]=w.fe[i][j]}))}
let plan=null; // the hop being made right now, with its choices for the ride
function dreamStart(c){const w=world();return{c,first:true,n:0,was:P[cur].pts,w:{...w,used:new Set(used),taken:new Set(taken),arm:{...arm},bonks:[],brain:{T:0,wait:0},plan:c,yaw:c.y,pow:c.p,loft:c.l,curve:c.c,P:P.map(p=>({...p,bag:[...p.bag]})),fe:w.fe.map(a=>a.map(v=>Array.isArray(v)?[...v]:v))}}}
// play a dream on for a little while. Returns true when the hop is over
function dreamOn(d,ms,S){const real=world(),end=performance.now()+ms,h=1/120;let done=false;dreaming=true;try{enter2(d.w);if(d.first){d.first=false;launch({perfect:1})}
    for(let i=0;!done;i++){if(i%40==39&&performance.now()>end)break;t+=h;stateT+=h;d.n++;
      if(state=='fly'){if(plan.grip&&!hb.grip&&hb.hops==null&&stateT<.1&&P[cur].grips)useGrip(true);step(h)}else if(state=='ride'){if(d.n%2){steerWell(S,h*2);if(state=='ride')rideStep(h*2)}}else if(state=='dish'){dz.yaw=sin(stateT*1.8)*.8;if(stateT>.6&&abs(dz.yaw)<.07)tapAir()}else done=true;
      if(d.n>4200)done=true}
    if(done){const p=P[cur],rich=d.was>1500,ok=['settle','sink'].includes(state);if(ok)p.pos=[...pos];d.gain=p.pts-d.was;d.value=min(d.gain,rich?p.cup?1e4:200:700)+(p.cup?300:0)+(ok||state=='lost'?toCome(p):0);d.top=chain}else d.w=world()}
  finally{enter2(real);dreaming=false}return done}
const dreamRun=(c,S=SMART.hard)=>{const d=dreamStart(c);while(!dreamOn(d,50,S));return{gain:d.gain,value:d.value,top:d.top}}; // all at once, for the tests
// which idea to play out next: the best of each kind of idea first, then small changes to the winner
function nextIdea(S){const b=brain;b.queue??=(()=>{const by=new Map();for(const c of b.all.sort((x,y)=>(y.fun-y.w*2)-(x.fun-x.w*2))){const l=by.get(c.q)||[];if(l.length<3){l.push(c);by.set(c.q,l)}}const q=[];for(let r=0;r<3;r++)for(const l of by.values())if(l[r])q.push(l[r]);return[b.best,...q].slice(0,floor(S.combo*.6)).map((c,i)=>({...c,grip:i%4==3&&P[cur].grips>0,fork:random()<.5}))})();
  if(b.queue.length)return b.queue.shift();const c=b.win?.c||b.best,k=.7-.55*b.m/S.combo;return{...c,y:c.y+jig()*.12*k,p:clamp(c.p+jig()*.1*k,.08,1),l:clamp(c.l+jig()*12*k,10,90),c:c.c&&random()<.6?clamp(c.c+jig()*.3*k,-1,1):c.c,grip:random()<.12?!c.grip&&P[cur].grips>0:c.grip,fork:random()<.2?!c.fork:c.fork}}
function scheme(S){const b=brain;b.dream??=dreamStart(nextIdea(S));if(!dreamOn(b.dream,5,S))return;const d=b.dream;b.dream=null;b.m++;if(!b.win||d.value>b.win.value)b.win={c:d.c,value:d.value,gain:d.gain}}
function think(dt){if(looking)return;const S=smart();brain??={T:0,n:0,m:0,all:[],best:null,go:null,wait:0};brain.T+=dt;brain.wait-=dt;
  if(state=='aim'){
    if(!brain.go){for(let i=0;i<4&&brain.n<S.n;i++)dream(S);if(brain.n<S.n)return;if(brain.m<S.combo&&brain.T<6)return scheme(S);if(brain.T<1)return;const b=brain.win?{...brain.win.c,gain:brain.win.gain}:brain.best;brain.go={...b,y:b.y+jig()*S.turn,p:clamp(b.p+jig()*S.pow,.05,1)};brain.from=loft;brain.T=0;curve=clamp(b.c,-1,1);showCurve();return ui()}
    const g=brain.go,u=sst(0,.8,brain.T);yaw=g.y*u;setLoft(mix(brain.from,g.l,u));pow=g.p*sst(.4,1.3,brain.T);
    if(brain.T>1.65){loft=g.l;plan=g;brain=null;launch(random()<S.good?{perfect:1}:{off:random()*S.miss,side:random()<.5?-1:1})}return}
  if(state=='dish'){if(stateT>.6&&abs(dz.yaw)<(S.wise?.07:.4))tapAir();return}
  if(state=='fly'&&plan?.grip&&!hb.grip&&hb.hops==null&&stateT<.1&&P[cur].grips)useGrip(true);
  if(state=='fly'&&S.wise&&brain.wait<0){brain.wait=.12;const p=P[cur],a=ahead;if(!a||air<.4||hb.hops!=null||burn)return;const e=settle(a);
    if(BAD.includes(e.kind)||BAD.includes(a.kind)){if(canJet()&&!BAD.includes(settle(predict(pos,[0,0,0],0,.2,{from:[...pos]})).kind))useJet()}
    else if(!S.combo&&a.rest&&p.grips&&!hb.grip&&e.kind!='hatch'&&len(sub(a.p,HP))<len(sub(e.p,HP))-4)useGrip(true);return}
  if(state=='ride')steerWell(S,0)}
// what to do on a ride. dt is only given in a dream, where the clock is not running
function steerWell(S,dt){if(!ride)return;brain??={T:0,n:0,m:0,all:[],best:null,go:null,wait:0};brain.wait-=dt;const r=ride,fun=S.combo>0;
  if(r.k=='belt'){if(!r.seen){r.seen=1;if(r.f.out.length>1&&(fun?!!plan?.fork!=!!r.f.sel:random()<.5))tapAir()}}
  else if(r.k=='tube'){if(!r.set&&r.T>.12)tapAir((fun?r.f.way[1].risk:random()<.5)?innerWidth:0)}
  else if(r.k=='disc'){if(r.sum>2*PI*S.spins&&(r.sum>2*PI*4.8||dot(nrm(discVel()),nrm(sub(HP,pos)))>.5))tapAir()}
  else if(r.k=='foe'){if(r.T>.3+r.taps*S.tap)tapAir()}
  else if(r.k=='swim'){const n=near(pos).n,ball=fun&&breath>1.5?r.f.spots.map((b,k)=>[len(sub(b.p,pos)),b.p,k]).filter(b=>!used.has(r.f.id+'b'+b[2])).sort((a,b)=>a[0]-b[0])[0]:null;r.steer=clamp(dot(crs(r.look,n),flat(sub(ball?ball[1]:HP,pos),n))*2,-1,1);
    if(brain.wait<0){brain.wait=.2;if(breath<.8)return tapAir();if(fun?breath<2.6:r.T>1.4){const e=settle(predict(pos,swimLeap(),0,.7));if(!BAD.includes(e.kind)&&len(sub(e.p,HP))<len(sub(pos,HP)))tapAir()}}}}
