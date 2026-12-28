/* ---------- computer players ----------
   They play by the same rules as everyone: they try a number of shots in their head with the same guide you see, pick one, and tap the bar
   with a human wobble. Easy ones think less and wobble more. They only exist in matches on one phone, never online. */
const SMART={easy:{name:'Easy',n:9,turn:.13,pow:.11,good:.2,miss:.9,spins:1,tap:.5,wise:false},mid:{name:'Medium',n:30,turn:.05,pow:.045,good:.5,miss:.55,spins:2,tap:.32,wise:true},hard:{name:'Hard',n:110,turn:.012,pow:.014,good:.85,miss:.3,spins:3,tap:.24,wise:true}};
let cpu=[],brain=null,fast=false,holder=-1; // holder: the person who had the phone last
const botTurn=()=>!ON&&!!cpu[cur]&&P.length>1&&!['title','result'].includes(state),theirs=()=>remote||botTurn(); // theirs: nothing to do but watch
const humans=()=>P.filter((_,i)=>!cpu[i]).length;
// after each turn: hand the phone over, or just say whose turn it is
function handOver(){if(!cpu[cur]&&humans()>1&&holder!=cur){holder=cur;return set('pass')}if(!cpu[cur])holder=cur;set('aim');pop(cpu[cur]||humans()>1?who(cur)+"'s turn":'Your turn!')}
const cpuTip=()=>({aim:who(cur)+(brain?.go?' is lining up a shot':' is thinking'),dish:who(cur)+' is timing the dish'}[state]||'')+(fast||!['aim','dish'].includes(state)?'':'. Tap to speed up');
const BAD=['water','off','sun','hole','lost','orbit','shut','foe'],settle=q=>q.rest||q;
function worth(q){const e=settle(q),d=len(sub(e.p,HP));return e.kind=='hatch'?-50:BAD.includes(e.kind)||BAD.includes(q.kind)?500+d:q.kind=='crash'?120+d:q.kind=='stone'?60+d:d-(q.kind=='feat'||q.kind=='swim'?7:0)}
function dream(S){const b=brain.best,near1=b&&brain.n>S.n*.5,k=1-brain.n/S.n,g=()=>random()+random()-1; // the second half of the thinking is spent improving the best idea so far
  const c=near1?{y:b.y+g()*.25*(k+.1),p:clamp(b.p+g()*.2*(k+.1),.08,1),l:clamp(b.l+g()*18*(k+.1),12,88),c:b.c}:{y:g()*1.5,p:.12+random()*.88,l:14+random()*70,c:random()<.7?0:random()*2-1};
  const w=worth(predict(pos,kick(bdir,nup,c.y,c.p,c.l,charge()),0,.35,{...shape(),roll:false,cv:c.c}));brain.n++;if(!b||w<b.w)brain.best={...c,w}}
function think(dt){if(looking)return;const S=SMART[set_.smart];brain??={T:0,n:0,best:null,go:null,wait:0};brain.T+=dt;brain.wait-=dt;
  if(state=='aim'){
    if(!brain.go){for(let i=0;i<4&&brain.n<S.n;i++)dream(S);if(brain.n<S.n||brain.T<1)return;const b=brain.best,g=()=>random()+random()-1;brain.go={...b,y:b.y+g()*S.turn,p:clamp(b.p+g()*S.pow,.05,1)};brain.from=loft;brain.T=0;setCurve(b.c);return ui()}
    const g=brain.go,u=sst(0,.8,brain.T);yaw=g.y*u;setLoft(mix(brain.from,g.l,u));pow=g.p*sst(.4,1.3,brain.T);
    if(brain.T>1.65){brain=null;launch(random()<S.good?{perfect:1}:{off:random()*S.miss,side:random()<.5?-1:1})}return}
  if(state=='dish'){if(stateT>.6&&abs(dz.yaw)<(S.wise?.07:.4))tapAir();return}
  if(state=='fly'&&S.wise&&brain.wait<0){brain.wait=.12;const p=P[cur],a=ahead;if(!a||air<.4||hb.hops!=null||burn)return;const e=settle(a);
    if(BAD.includes(e.kind)||BAD.includes(a.kind)){if(canJet()&&!BAD.includes(settle(predict(pos,[0,0,0],0,.2,{from:[...pos]})).kind))useJet()}
    else if(a.rest&&p.grips&&!hb.grip&&e.kind!='hatch'&&len(sub(a.p,HP))<len(sub(e.p,HP))-4)useGrip(true);return}
  if(state!='ride'||!ride)return;const r=ride;
  if(r.k=='belt'){if(!r.seen){r.seen=1;if(r.f.out.length>1&&random()<.5)tapAir()}}
  else if(r.k=='tube'){if(!r.set&&r.T>.12)tapAir(random()<.5?0:innerWidth)}
  else if(r.k=='disc'){if(r.sum>2*PI*S.spins&&dot(nrm(discVel()),nrm(sub(HP,pos)))>.5)tapAir()}
  else if(r.k=='foe'){if(r.T>.3+r.taps*S.tap)tapAir()}
  else if(r.k=='swim'){const n=near(pos).n;r.steer=clamp(dot(crs(r.look,n),flat(sub(HP,pos),n))*2,-1,1);if(brain.wait<0){brain.wait=.2;const e=settle(predict(pos,swimLeap(),0,.7));if(breath<.8||r.T>1.4&&!BAD.includes(e.kind)&&len(sub(e.p,HP))<len(sub(pos,HP)))tapAir()}}}
