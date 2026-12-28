/* ---------- game state ---------- */
let remote=false,ON=null,lobby=false; // online play. remote: this turn belongs to someone on another phone, so only watch. ON: the room. lobby: the online screen is up
const keep=(k,v)=>{try{if(v===undefined)return localStorage.getItem('hopstronauts.'+k)||'';localStorage.setItem('hopstronauts.'+k,v)}catch{return''}};
const solo=()=>P.length<2&&!ON,rooName=i=>{const k=crew[i],n=crew.slice(0,i).filter(q=>q==k).length;return ROOS[k]+(n?' '+(n+1):'')}; // two of the same kangaroo: the second gets a number
const who=i=>ON?.name(i)||rooName(i),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
let mode='classic',legs=1,hist=[],breath=0,burn=null,curve=0; // match type, how many levels, points per level so far. Air left for swimming, how long the jetpack has been lifting, and the bend set for the next shot (-1 left, 1 right)
const pointsMode=()=>mode=='points',shotsFor=(l=C)=>pointsMode()?l.par:l.shots0; // points: everyone gets par shots and the hatch sends you round again
let state='title',P=[],cur=0,count=1,taken=new Set(),loft=49,pow=0,yaw=0,t=0,stateT=0,paused=false;
let pos=[0,0,0],vel=[0,0,0],nup=[0,1,0],bdir=[0,0,-1],from=[0,0,0],spin=0,slow=0,air=0,lastJet=-9,chain=0,used=new Set(),dz=null,cool=0,squash=0,parts=[],dewRun=0,puff=0,lie='rock',lastPow=0,shotFrom=0;
let coach=null; // the guided first shots, while they are running
let looking=false,mz=1,pan=[0,0],mapSide=1; // map view: look only, never launches. mz = how close, pan = where, mapSide = seen from above (1) or, in space, from below (-1)
let zoom=0,zt=0,ahead=null,aimAt=null,gust=[0,0],tour=[],tourN=0; // zoom 0 = behind the frog, 1 = whole map
let eye=[2,9,-9],at=[0,7,0],cu=[0,1,0],cdir=[0,0,-1];
const set_={roos:[0,1,2,3],hud:'full',guide:'full',meter:'on',music:'on',sound:'on',mode:'classic',legs:1,n:1,cpu:[0,0,0,0],smart:'mid',duel:'easy',grav:'auto'};try{Object.assign(set_,JSON.parse(localStorage.getItem('hopstronauts.set')||'{}'))}catch{}
if(!Array.isArray(set_.roos)||set_.roos.length!=4||set_.roos.some(k=>!PICKS.includes(k)))set_.roos=[0,1,2,3];crew=[...set_.roos];if(![1,2,3,4].includes(set_.n))set_.n=1;if(!Array.isArray(set_.cpu)||set_.cpu.length!=4)set_.cpu=[0,0,0,0];if(!['easy','mid','hard'].includes(set_.smart))set_.smart='mid';if(!['easy','mid','hard'].includes(set_.duel))set_.duel='easy';if(!['auto','on','off'].includes(set_.grav))set_.grav='auto';count=set_.n;
const bump={}; // springy wobble per gadget
function pull(p,g){ // gravity, plus wind and geysers on world levels
  if(W3){const d=[p[0],p[1]+C.R,p[2]],l=len(d),a=d.map(v=>-v/l*C.G);
    if(C.wind&&g&&g.gap>R+.25){const b=Math.asin(d[0]/l);a[0]+=gust[0]*cos(b);a[1]-=gust[0]*sin(b)*d[1]/l;a[2]+=gust[1]-gust[0]*sin(b)*d[2]/l}return a}
  let a=[0,0,0];for(const q of PL){const x=q.c[0]-p[0],y=q.c[1]-p[1],z=q.c[2]-p[2],l=max(hypot(x,y,z),q.r),k=(q.g||C.G)*(q.r/l)**2/l;a[0]+=x*k;a[1]+=y*k;a[2]+=z*k}
  if(C.hole){const d=sub(C.hole,p),l=max(len(d),1.5);a=add(a,d,70/(l*l*l))}return a}
function steam(p,v,g,h){for(const s of LIFT)if(hypot(g.x-s.x,g.z-s.z)<2&&g.gap<s.h){const u=dot(v,s.n);return[add(v,s.n,min(80*h,max(0,17-u))),s]}return[v,null]}
const kick=(b,n,y,pw,l,k=1)=>{const v=C.V*k*(isRoll(l)?.07+.6*pw:.22+.78*pw),f=turn(b,n,y);return add(f.map(x=>x*v*cos(angle(l))),n,v*sin(angle(l)))};
function trace(p,v,T0,cv=0,up){const o=[],h=1/60,b={hops:null,cv,up};for(let s=0;s<T0;s+=h){v=bend(p,add(v,pull(p),h),{n:up},b,h);p=add(p,v,h);v=swingBy(p,v,b)?.v||v;if(s>.1&&near(p).gap<R)break;o.push(p)}return o}
/* Curve: a shot can bend left or right through the air, by up to CURL radians a second, until the first thing it touches. b.cv is how much */
const CURL=.42;
function bend(p,v,g,b,h){if(!b.cv||b.hops!=null||b.roll)return v;const n=W3?g.n||SN:b.up,a=b.cv*CURL*h;return add(turn(v,n,a),n,dot(v,n)*(1-cos(a)))}
/* Slingshots (space levels with a `sling` list): fly close round one of those planets without touching it, and its pull throws you on faster.
   b.si is the planet being rounded, b.sa how far round so far, b.sl the ones already used this shot */
const SLING={near:4.4,turn:1.1,push:1.32,top:24};
function swingBy(p,v,b){if(!C.sling||b.hops!=null||b.roll)return null;
  for(const i of C.sling){if(b.sl?.includes(i))continue;const q=PL[i],d=sub(p,q.c),l=len(d);
    if(l>q.r+SLING.near||l<q.r+R){if(b.si===i)b.si=null;continue}
    const n=d.map(x=>x/l);if(b.si!==i){b.si=i;b.sa=0}else b.sa+=Math.acos(clamp(dot(n,b.sn),-1,1));b.sn=n;
    if(b.sa>SLING.turn){b.sl=[...(b.sl||[]),i];b.si=null;const s=len(v);return{i,v:v.map(x=>x*max(1,min(SLING.top/s,SLING.push)))}}}
  return null}
/* Touching the ground. Frogs hop: always at least once, and up to three times on clear ground and ice. How hard they hop depends on how
   far the shot flew: a small shot ends in a small hop, a big one in a big hop. b remembers the landing: hops left (null = still in the
   first flight), where the flight began, how strong the hops are, roll, and whether the grip boots are armed */
const HOPS={fair:3,moss:2,sand:1,ice:3,rock:3,stone:2},hopPower=d=>clamp(.4+d/(W3?50:28),.45,1.5),HOPUP=()=>W3?[4.3,3.3,2.3]:[3.3,2.5,1.7];
let hb={hops:null,roll:false,grip:false},shotPts=0;
function touchDown(p,v,g,h,b){const kind=g.b?'stone':W3?kindAt(g.x,g.z):'rock',f=FEEL[kind],n=W3&&!g.b?slope(g.x,g.z):g.n;p=add(p,g.n,R-g.gap);const vn=dot(v,n);b.cv=0;
  if(b.grip)return{p,v:[0,0,0],vn,n,kind,stuck:true};
  const flatV=add(v,n,-vn);
  if(vn<-.7&&!b.roll){const first=b.hops==null;if(first){b.hops=HOPS[kind];b.n0=b.hops;b.str=b.from?hopPower(len(sub(p,b.from))):.8}const str=b.str??.8;
    let k=first?f[4]*.62:kind=='ice'?.88:.64;const s=len(flatV),top=(W3?10:5.5)*mix(.55,1.1,min(1,str));k*=min(1,top/max(s*k,.01));
    if(b.hops>0&&(first||s*k>1.1)){v=add(flatV.map(x=>x*k),n,HOPUP()[min(2,(b.n0??3)-b.hops)]*str*(kind=='sand'?.7:1));b.hops--;return{p,v,vn,n,kind,hop:!first}}
    b.hops=0;return{p,v:flatV.map(x=>x*k*.45),vn,n,kind}}
  if(vn<-3)v=add(flatV.map(x=>x*f[4]),n,-f[3]*vn);
  else{v=add(v,n,-min(0,vn));const s=len(v),k=exp(-(f[1]+(b.roll||kind=='ice'?0:2.5))*h)*max(0,1-f[2]*h/max(s,.01));v=v.map(x=>x*k)}
  return{p,v,vn,n,kind}}
const jellyMin=()=>W3?17:11.5,topSpeed=()=>W3?25:17,offCourse=g=>W3&&(abs(g.x)>30||g.z>C.start[1]+12.5||g.z<C.hatch[1]-14.5);
const hoopR=()=>C.hoop||2.1; // how wide the guide hoops are
const splashAt=g=>{if(!W3||g.b)return;const p=inPond(g.x,g.z);return p&&g.gap+land(g.x,g.z)<p.y+.25?p:null};
// the flight ahead, using the same rules as step(). It ends at the first thing that grabs the frog; after a plain landing it goes on to show the hops
function predict(p,v,a,cd,b,tm=null){const o=[],h=1/120;b={hops:null,from:[...p],...b};let still=0,g=near(p),first=null,out=o,boost=0;
  const end=(kind,n,label)=>{const e={p,kind,n,label,boost};return first?{...first,hop:out,rest:e}:{o,...e}};
  for(let i=0;i<1150;i++){
    v=add(v,pull(p,g),h*fallK(v,g,b));v=bend(p,v,g,b,h);if(GEAR.length)v=blow(p,v,h);if(LIFT.length)v=steam(p,v,g,h)[0];if(a>5)v=v.map(x=>x*exp(-.35*h));p=add(p,v,h);a+=h;cd-=h;const sl=swingBy(p,v,b);if(sl){v=sl.v;boost||=out.length||1}
    if(GEAR.length){const q=gearHit(p,v,b,tm==null?null:tm+i*h);if(q){if(q.end)return end(q.end,null,GNAME[q.q.t]);p=q.p;v=q.v}}if(i%2==0)out.push(p);
    if(C.hole&&len(sub(p,C.hole))<1.5)return end('hole');
    if(jellyAt.some(j=>{const d=sub(p,j.p);return len(d)<j.r+R&&dot(d,v)<0}))return end('jelly');
    const hs=bump1(p,v)||wallHit(p,v);if(hs)return hardHit(hs)?end('crash',null,HITS[hs.s.kind][0]+(inTrick()?'':' −'+CRASH)):end('stone',null,HITS[hs.s.kind][0]);
    if(RING.some((c,k)=>!used.has('r'+k)&&len(sub(p,c.p))<hoopR()))return end('hoop');
    if(DISH.some((c,k)=>cd<0&&!used.has('d'+k)&&len(sub(p,c))<2.5))return end('dish');
    const hd=sub(HP,p),hl=len(hd),sp=len(v),closed=hl<10&&shut(b);if(!closed)v=reelIn(v,hd,hl,b,h);
    if(hl<1.9&&sp<19)return end(closed?'shut':'hatch',HN);
    g=near(p);const f=caught(p,g,cd,tm==null?null:tm+i*h);if(f)return end(f.t=='posts'?'bounce':f.t=='swim'?'swim':f.t=='foe'?'foe':'feat',null,f.foe?FOE[f.foe]+'!':NAME[f.t]);
    const w=splashAt(g);if(w&&!w.swim)return end('water',null,w.msg);if(offCourse(g))return end('off');
    if(g.gap<R){const q=PL[g.i];if(q.sun)return end('sun');if(q.push)return end('push');
      const was=b.hops,c=touchDown(p,v,g,h,b);p=c.p;v=c.v;
      if(c.stuck)return end('stop',c.n,'Sticks here');
      if(!b.roll&&was==null&&!first){const ring=FE.find(f=>f.t=='rings'&&f.pa.ok(g)&&hypot(...f.pa.inv(g))<f.r);first={o,p,boost,kind:ring?'score':'land',n:c.n,label:ring?`Food bowl ×${[5,3,2][min(2,floor(hypot(...ring.pa.inv(g))/ring.r*3))]}`:null};out=[]}
      still=len(v)<1?still+h:0;if(still>.2)return end('stop',c.n)}
    else if(!W3&&g.gap>(C.far||19))return end('lost')}
  return end('orbit')}
const LAND={land:['Lands here','#fff7e2'],stop:['Stops here','#fff7e2'],hatch:['Into the hatch!',ROLE.score],shut:['Hatch is shut','#ff8a78'],score:['Food bowl',ROLE.score],feat:['Ride',ROLE.move],swim:['Dive in!','#6fc3ff'],foe:['Danger zone!','#ff8a78'],bounce:['Fire hydrants','#ff86b6'],jelly:['Squeaky toy','#ff86b6'],push:['Pop planet','#ff86b6'],hoop:['Guide hoop',ROLE.move],dish:['Dish catch',ROLE.move],tree:['Hits a tree','#d8d2ea'],stone:['Hits a boulder','#d8d2ea'],crash:['Hits a building','#ff8a78'],
  hole:['Black hole!','#ff8a78'],sun:['Into the sun!','#ff8a78'],water:['Splash!','#ff8a78'],off:['Off the course!','#ff8a78'],lost:['Lost in space!','#ff8a78'],orbit:['Long orbit','#ffffff']};
const set=s=>{if(s!='fly')burn=null;state=s;stateT=0;ui()};
function pop(s){if(dreaming)return;ON?.tell('e',s);const e=$('#pop');e.textContent=s;e.classList.remove('zip');void e.offsetWidth;e.classList.add('zip')}
function burst(p,col,n=10,sp=6){if(dreaming)return;ON?.tell('b',[p.map(v=>+v.toFixed(1)),col,n,sp]);for(let i=0;i<n&&parts.length<80;i++){const v=nrm([random()-.5,random()-.5,random()-.5]);parts.push({p:[...p],v:v.map(x=>x*sp*(.3+random()*.7)),l:.6+random()*.5,c:hex(col),s:.1+random()*.14})}}
// points rise from the frog as small numbers, where they were earned
let floats=[];function rise(n){if(dreaming)return;ON?.tell('n',n);floats.push({s:(n>0?'+':'−')+abs(n),bad:n<0,p:[...pos],l:1.15,dx:(floats.length%3-1)*22});if(floats.length>9)floats.shift()}
function gain(n,label){if(inTrick()){if(label)pop(label.replace(/ ×\d+$/,''));return}if(n>0){n*=pay;shotPts+=n}P[cur].pts=max(0,P[cur].pts+n);rise(n);if(label)pop(label);ui()}
/* combos: the first thing you use in a shot pays x1, the second x2, the third x3, and so on until the shot ends */
const times=()=>max(1,chain),combo=()=>{chain++;note(pitch(chain),.3,'triangle',pitch(chain)*1.5,.18);return chain},xN=()=>chain>1?` ×${chain}`:'';
function gadget(id,pts,label){if(used.has(id))return;used.add(id);combo();gain(pts*chain,label+xN());if(inTrick())trickStep();ui()}
const power=()=>C.rough&&lie=='moss'?C.rough:FEEL[lie][0]; // long courses have deeper rough
/* the perfect-hit meter: pulling sets how far, then the bar fills and empties. Full = most accurate, never stronger */
let swingOn=false,swing=0,peek=0,setPow=0,follow=null,focus=null,planYaw=0,mistap='';const built=()=>setPow>0&&!remote&&state=='aim'&&!(drag&&!drag.turn); // setPow: power chosen with the slider. It stays until the hop, so the whole shot can be made without pulling back
const BEAT=1.4,sweet=()=>.92+.05*abs(curve),beat=()=>coach?2.1:BEAT,hitAt=s=>.5-.5*cos(s*2*PI/beat());
const aimPow=()=>state!='aim'||looking?0:pow||(peek>0?lastPow||.6:0); // touching the height slider previews the arc
function startSwing(){if(remote)return;swingOn=true;swing=0;ui()}
function strike(s=swing){if(!swingOn||remote)return;swingOn=false;const a=hitAt(s),B=beat(),early=s%B<B/2,k=sweet();launch(a>=k?{perfect:1}:{off:(k-a)/k,side:early?-1:1})}
function launch(hit){
  if(looking||remote||state!='aim')return;swingOn=false;follow=null;const planned=pow;planYaw=yaw;mistap=hit?.off?hit.side<0?'early':'late':'';if(hit?.off){yaw+=hit.side*hit.off*.16;pow*=1-hit.off*.14}
  used.clear();bonks=[];if(talk)talk=null;trail=[];trailN=0;from=[...pos];pay=1;const force=charge();spend();lastPow=planned;shotFrom=len(sub(HP,pos));vel=kick(bdir,nup,yaw,pow,loft,force);cdir=nrm(isRoll(loft)?flat(vel,nup):vel);
  P[cur].shots--;P[cur].n++;coachShot();chain=0;breath=8;shotPts=0;hb={hops:null,roll:isRoll(loft),grip:false,from:[...pos],...shape(),from:[...pos]};arm={};dewRun=0;lastJet=-9;slow=0;air=0;cool=.35;spin=0;pow=setPow=0;note(140,.35,'sine',760,.22);note(90,.2,'triangle',50,.25);burst(pos,lie=='sand'?'#ffe09a':'#ffffff',12,5);set('fly');
  if(hit?.perfect){const big=abs(curve)>=.5;chain=1;gain(big?60:25,big?'Perfect curve!':'Perfect hop!');note(784,.2,'triangle',1568,.16);burst(pos,'#ffd23c',18,7)}else if(hit?.off>(inTrick()?0:.12))pop(hit.side<0?'Early: drifts left':'Late: drifts right')}
const flingDir=()=>turn(dz.mid,dz.n,dz.yaw);
// one tap, two tools: in the air it fires the jetpack, and once you are hopping it arms the grip boots
function tapAir(x=0){
  if(looking||remote)return;
  if(state=='dish'){vel=flingDir().map(v=>v*dz.v);cdir=nrm(vel);cool=.8;hb.hops=null;bump['d'+dz.i]=1;note(260,.3,'triangle',1100,.2);burst(pos,'#36e0ff',14,7);air=0;set('fly');return}
  if(state=='ride')return RIDES[ride.k].tap?.(x);
  if(state=='fly')hb.hops==null&&!hb.roll?burn||useJet():useGrip(true)}
/* the jetpack: one press stops you dead, wherever you are, and lifts you straight up. Then you drop straight down */
const LIFTS={T:.75,v:11.5},canJet=()=>state=='fly'&&!looking&&!remote&&!burn&&P[cur].jets>0;
function useJet(){if(!canJet()||stateT<.12)return false;P[cur].jets--;burn={T:0};vel=[0,0,0];hb={hops:null,roll:false,grip:hb.grip,from:[...pos],cv:0,sl:hb.sl};slow=0;air=min(air,4);ahead=null;squash=1;
  note(420,.45,'sawtooth',160,.09);note(240,.6,'sine',980,.16);burst(add(pos,near(pos).n,-.7),'#ffd23c',14,7);burst(pos,'#d8f6ff',8,4);pop('Jetpack!');ui();return true}
const startJet=useJet;
function thrust(dt){const n=gNow.n||nup,k=max(0,1-burn.T/LIFTS.T);burn.T+=dt;vel=n.map(v=>v*LIFTS.v*k);puff=1; // rises fast, then slows to a stop at the top
  if(floor(burn.T*16)!=floor((burn.T-dt)*16)){note(150+random()*50,.09,'sawtooth',80,.04);burst(add(pos,n,-.7),random()<.5?'#ffd23c':'#ff7a1f',2,3)}
  if(burn.T>=LIFTS.T){burn=null;vel=[0,0,0];ahead=null;ui()}}
// grip boots: the jetpack's opposite number. Arm them and the next plain landing stops dead. A pair is only spent when it sticks
function useGrip(on){const p=P[cur];if(looking||remote||state!='fly'||p.grips<1)return;const v=on||!hb.grip;if(v==hb.grip)return;hb.grip=v;note(v?520:300,.1,'square',v?780:220,.07);ahead=null;ui()}
function sphereHit(c,r,e){const d=sub(pos,c),l=len(d);if(l>r+R)return null;const n=l>.01?nrm(d):[0,1,0];pos=add(c,n,r+R);const vn=dot(vel,n);if(vn>=0)return null;vel=add(vel,n,-(1+e)*vn);return n}
const dishAim=i=>{const c=DISH[i],n=W3?near(c).n:[0,1,0],d=len(sub(HP,c));return{i,yaw:0,n,v:W3?clamp(sqrt(d*C.G/sin(1.1))*.96,9,26):18,mid:W3?nrm(add(flat(sub(HP,c),n).map(v=>v*cos(.55)),n,sin(.55))):nrm(sub(add(HP,HN,3),c))}};
function lost(msg){if(have('mull')){const p=P[cur];p.bag[4]--;p.shots++;p.n--;pop('Do-over! Shot returned');note(440,.4,'triangle',880,.2);return set('lost')}
  gain(-60,msg);note(700,.8,'sine',70,.22);set('lost')}
let gNow={gap:9};
function step(dt){ // one physics tick
  if(burn)thrust(dt);else vel=bend(pos,add(vel,pull(pos,gNow),dt*fallK(vel,gNow,hb)),gNow,hb,dt);if(GEAR.length&&!burn){blownBy=null;vel=blow(pos,vel,dt);if(blownBy&&!used.has(blownBy.id)){note(200,.8,'sawtooth',520,.05);gadget(blownBy.id,40,'Fan')}}if(LIFT.length){const[v,s]=steam(pos,vel,gNow,dt);vel=v;if(s&&!used.has('g'+s.x)){note(300,.6,'sine',1200,.14);gadget('g'+s.x,60,'Geyser')}}
  if(air>5)vel=vel.map(v=>v*exp(-.35*dt)); // long orbits slowly decay
  pos=add(pos,vel,dt);air+=dt;cool-=dt;if(inTrick()&&trailN++%12==0&&trail.length<160)trail.push([...pos]);
  const sl=swingBy(pos,vel,hb);if(sl){vel=sl.v;bump['p'+sl.i]=1;note(180,.7,'sawtooth',900,.1);note(520,.5,'sine',1560,.14);burst(pos,'#ff5fb0',18,8);gadget('s'+sl.i,80,'Slingshot!')}
  if(GEAR.length&&!burn){const q=gearHit(pos,vel,hb,t);if(q){pos=q.p;vel=q.v;gearDone(q)}}
  if(C.hole&&len(sub(pos,C.hole))<1.5){burst(C.hole,'#ff4f8b',20,8);return lost('Swallowed!')}
  jellyAt.forEach((j,i)=>{if(sphereHit(j.p,j.r,.8)){hb.hops=null;hb.roll=false;hb.cv=0;bump['j'+i]=1;const o=dot(vel,j.n),m=jellyMin(),top=topSpeed();if(o<m)vel=add(vel,j.n,m-o);const s=len(vel);if(s>top)vel=vel.map(v=>v*top/s);note(180,.28,'sine',620,.2);note(1250,.13,'square',1900,.05);note(1800,.16,'square',1050,.045,.13);burst(pos,'#ff7ab8',9,5);gadget('j'+i,50,'Squeaky toy')}});
  const hs=bump1(pos,vel)||wallHit(pos,vel);if(hs){pos=hs.p;vel=hs.v;hb.cv=0;bonk(hs);const k=hs.s.kind,h=min(1,-hs.vn/9);if(-hs.vn>1){squash=1;k=='tube'?(note(620,.3,'sine',410,.2*h+.04),note(1240,.18,'sine',830,.07)):note(k=='tree'?240:320,.08,'square',150,.05+.05*h);burst(add(pos,hs.n,-R),k=='tube'?'#8ff0ff':k=='tree'&&W3?C.k.leaf[0]:'#ffffff',6+4*h|0,4)}}
  if(len(vel)>3)for(const s of SOFT)if(abs(s.p[0]-pos[0])<2&&abs(s.p[2]-pos[2])<2&&!dreaming&&t-(s.t0??-9)>2&&len(sub(s.p,pos))<s.r+R){s.t0=t;note(1300,.05,'triangle',500,.03);burst(s.p,s.c,4,3)} // small plants just rustle
  RING.forEach((c,i)=>{if(!used.has('r'+i)&&len(sub(pos,c.p))<hoopR()){bump['r'+i]=1;const d=sub(c.to,pos);
    if(W3){const T0=len(d)/17,n=near(pos).n;vel=add(d.map(v=>v/T0),n,C.G*T0/2)}else vel=nrm(d).map(v=>v*14);
    cdir=nrm(vel);hb.hops=null;hb.cv=0;note(300,.5,'sine',1300,.15);burst(pos,'#ff8a2a',10,5);gadget('r'+i,60,'Guide hoop')}});
  DISH.forEach((c,i)=>{if(cool<0&&!used.has('d'+i)&&len(sub(pos,c))<2.5){dz=dishAim(i);pos=[...c];vel=[0,0,0];cdir=dz.mid;hb.cv=0;bump['d'+i]=1;gadget('d'+i,80,'Dish catch');set('dish')}});
  if(state!='fly')return;
  collect(1.45);
  const hd=sub(HP,pos),hl=len(hd),sp=len(vel);
  const closed=hl<10&&shut(hb);if(!closed)vel=reelIn(vel,hd,hl,hb,dt); // the hatch gently reels you in
  if(closed&&hl<1.9&&!hb.told){hb.told=1;pop('The hatch is still shut')}
  if(!closed&&hl<1.9&&sp<19){pay=1;pos=add(HP,HN,R*.7);vel=[0,0,0];const p=P[cur],n=p.n;const pm=pointsMode();if(pm)combo();const b=pm?200*chain:500+150*p.shots;p.cup=true;[0,4,7,12].forEach((k,i)=>note(523*2**(k/12),.4,'triangle',523*2**(k/12),.18,i*.1));burst(add(HP,HN,1),'#1fe0d0',18,8);burst(add(HP,HN,1),'#ffd23c',24,10);speak('hatch');gain(b,pm?'Docked!'+xN():n==1?'One-hop wonder!':n<C.par?`${C.par-n} under par!`:n==C.par?'Par!':'Docked!');setLook(false);return set('sink')}
  const g=gNow=near(pos),grab=caught(pos,g,cool,t);if(grab)return board(grab);chimeCheck(g);
  const w=splashAt(g);if(w&&!w.swim){burst(pos,w.c,24,9);return lost(w.msg)}if(offCourse(g))return lost('Off the course!');
  if(g.gap<R){const q=PL[g.i];
    if(q.sun){burst(pos,'#ffd23c',26,9);return lost('Toasted!')}
    if(q.push){pos=add(pos,g.n,R-g.gap);const o=dot(vel,g.n);vel=add(vel,g.n,max(12,-.9*o)-o);hb.hops=null;hb.cv=0;bump['p'+g.i]=1;note(150,.3,'sine',700,.28);burst(pos,'#ff3f7f',12,6);return gadget('p'+g.i,50,'Pop planet')}
    const first=hb.hops==null,c=touchDown(pos,vel,g,dt,hb);pos=c.p;vel=c.v;
    if(first&&!hb.roll)ringCheck();
    if(c.stuck){hb.grip=false;P[cur].grips--;squash=1;note(95,.16,'square',60,.16);burst(pos,'#1fe0d0',16,6);pop('Stuck it!');slow=9}
    if(c.hop){squash=.7;note(300,.07,'sine',420,.09)}
    if(c.vn<-3){squash=1;note(130,.09,'sine',70,min(.3,-c.vn*.02));burst(pos,W3?(C.k[c.kind]||C.k.fair)[0]:q.k[2],5,3)}
    slow=len(vel)<1?slow+dt:0;if(slow>.3||air>20){const stuck=slow>5;vel=[0,0,0];nup=g.n;slow=0;const had=shotPts;ringCheck();set('settle');const d=len(sub(HP,pos));if(P[cur].shots&&!stuck&&shotPts==had)pop(`${Math.round(d)} m to go`)}}
  else{if(g.gap>R+.3)slow=0;if(!W3&&g.gap>(C.far||19))lost('Lost in space!')}
}
function endTurn(){
  if(inTrick())return P[cur].cup?trickWon():nextTry();
  const p=P[cur];p.pos=[...pos];if(pointsMode()&&p.cup){p.laps++;if(p.shots>0){p.cup=false;p.pos=fresh();taken=new Set([...taken].filter(i=>i>=PICK))}} // docked with shots to spare: back to the start, and the stars come back
  if(p.cup||p.shots<=0)p.done=true;
  if(ON)return ON.over();
  if(P.every(q=>q.done))return finish();
  let n=cur;do n=(n+1)%P.length;while(P[n].done);const same=n==cur;cur=n;if(!same)setLook(false);begin();if(!same)handOver()}
function begin(){const p=P[cur];brain=null;calmDown();if(!cpu[cur])fast=false;pos=[...p.pos];used.clear();ride=null;hb={hops:null,roll:false,grip:false};cool=0;ahead=null;const g=gNow=near(pos);nup=g.n;lie=W3?kindAt(g.x,g.z):'rock';bdir=heading(pos,nup);yaw=0;pow=setPow=0;curve=0;arm={};pay=1;chain=0;
  gust=newGust(lv);
  swingOn=false;follow=null;peek=0;set('aim')}
LEVELS.forEach(l=>l.shots0=l.par+3);
function tidy(){taken.clear();for(const f of FE){f.fall=f.fall&&[];if('down'in f)f.down=false;if(f.L)f.tilt=-1;if(f.t=='belt')f.sel=0}} // the course as it was at the start
const behind=t=>t.indexOf(min(...t)); // in a longer match, whoever has the fewest points goes first
function start(n,keep){ // keep: the next level of the same match
  setLook(false);zoom=0;paused=false;menuUp=false;count=n;if(!ON){mode=quest?'classic':set_.mode;legs=quest?1:+set_.legs||1}cpu=quest&&!ON?[false,true]:ON||n<2?[]:set_.cpu.slice(0,n).map((c,i)=>i>0&&!!c);feels=[];holder=-1;
  if(!keep||tour.length!=n){tour=Array(n).fill(0);tourN=0;hist=[]}
  if(!ON)crew=quest?[set_.roos[0],CAT.k]:[...set_.roos];
  P=Array.from({length:n},()=>({pts:0,shots:shotsFor(),pos:fresh(),cup:false,done:false,jets:2,grips:2,n:0,laps:0,bag:bagNew()}));
  cur=behind(tour);lastPow=0;tidy();burn=null;setLoft(49);begin();calm?afterIntro():set('intro')}
const afterIntro=()=>ON||P.length<2?set('aim'):handOver();
const best={};LEVELS.forEach(l=>{try{best[l.id]=+localStorage.getItem('hopstronauts.best.'+l.id)||(l.id=='belt'?+localStorage.getItem('hopstronauts.best'):0)||0}catch{best[l.id]=0}});
const starsFor=(l,p)=>l.stars.map(s=>p>=s?'★':'☆').join('');
function finish(){hist.push(P.map(p=>p.pts));P.forEach((p,i)=>tour[i]+=p.pts);tourN++;showResult()}
// the winner takes the stage for the scores
function star(i){cur=i;pos=[...P[i].pos];ride=null;gNow=near(pos);nup=gNow.n;speak('win')}
const bestKey=()=>(pointsMode()?'points.':'')+C.id;LEVELS.forEach(l=>{best['points.'+l.id]=+keep('best.points.'+l.id)||0});
function showResult(){
  const long=legs>1,over=tourN>=legs,score=i=>long?tour[i]:P[i].pts,order=P.map((p,i)=>({...p,i})).sort((a,b)=>score(b.i)-score(a.i)),solo=P.length<2&&!ON,top=score(order[0].i),was=best[bestKey()],tie=order[1]&&score(order[1].i)==top,mine=P[0].pts;
  $('#stars').textContent=solo&&!pointsMode()?starsFor(C,mine):'';
  $('#result h2').textContent=solo?(long?over?`Final score: ${top}`:`Level ${tourN} of ${legs} done`:mine>was&&was?'New best!':pointsMode()?'Out of shots':P[0].cup?'Welcome aboard!':'Out of shots'):tie?over?"It's a tie!":'All square!':who(order[0].i)+(over?' wins!':' leads!');
  txt('#legnote',long?over?`Final standings after ${legs} levels`:`After level ${tourN} of ${legs}. ${solo?'':`${who(behind(tour))} has the lowest score and starts next.`}`:'');$('#legnote').hidden=!long;
  const under=n=>n==C.par?'par':abs(n-C.par)+(n<C.par?' under par':' over par'),how=p=>pointsMode()?`Docked ${p.laps} time${p.laps==1?'':'s'}`:p.cup?`Docked in ${p.n}, ${under(p.n)}`:'Never reached the hatch';
  $('#rank').innerHTML=order.map((p,k)=>`<li><i style="background:${hue(p.i)}"></i><span>${esc(who(p.i))}<small>${cpu[p.i]&&!quest?'Computer. ':''}${long?`This level +${p.pts}. `:''}${how(p)}</small></span>${score(p.i)}</li>`).join('')+(solo&&!long?`<li><span><small>${pointsMode()?'':mine<C.stars[2]?`Next star at ${C.stars.find(s=>mine<s)}. `:'All three stars earned. '}Best so far: ${max(was,mine)}</small></span></li>`:'');
  const nx=LEVELS[(lv+1)%COURSES].name;$('#next').hidden=long&&over;$('#next').textContent=(long?`Level ${tourN+1}: `:'Next: ')+nx;$('#again').hidden=long&&!over;txt('#again',long?'New match':'Play again');txt('#menu',ON?'':menuName());ON?.resultButtons();
  if(solo&&mine>was){best[bestKey()]=mine;keep('best.'+bestKey(),mine)}if(quest)questResult();if(P.length>1&&!tie)star(order[0].i);
  set('result')}
