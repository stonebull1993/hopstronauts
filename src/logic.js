/* ---------- game state ---------- */
let remote=false,ON=null,lobby=false; // online play. remote: this turn belongs to someone on another phone, so only watch. ON: the room. lobby: the online screen is up
const who=i=>ON?.name(i)||TEAM[i].n,esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
let state='title',P=[],cur=0,count=1,taken=new Set(),loft=49,pow=0,yaw=0,t=0,stateT=0,paused=false;
let pos=[0,0,0],vel=[0,0,0],nup=[0,1,0],bdir=[0,0,-1],from=[0,0,0],spin=0,slow=0,air=0,lastJet=-9,chain=1,used=new Set(),dz=null,cool=0,squash=0,parts=[],dewRun=0,puff=0,lie='rock',lastPow=0,shotFrom=0;
let looking=false,mz=1,pan=[0,0]; // map view: look only, never launches. mz = how close, pan = where
let zoom=0,zt=0,ahead=null,aimAt=null,gust=[0,0],tour=[],tourN=0; // zoom 0 = behind the frog, 1 = whole map
let eye=[2,9,-9],at=[0,7,0],cu=[0,1,0],cdir=[0,0,-1];
const set_={hud:'full',guide:'full',meter:'on',music:'on'};try{Object.assign(set_,JSON.parse(localStorage.getItem('hopstronauts.set')||'{}'))}catch{}
const bump={}; // springy wobble per gadget
function pull(p,g){ // gravity, plus wind and geysers on world levels
  if(W3){const d=[p[0],p[1]+C.R,p[2]],l=len(d),a=d.map(v=>-v/l*C.G);
    if(g&&g.gap>R+.25){const b=Math.asin(d[0]/l);a[0]+=gust[0]*cos(b);a[1]-=gust[0]*sin(b)*d[1]/l;a[2]+=gust[1]-gust[0]*sin(b)*d[2]/l}return a}
  let a=[0,0,0];for(const q of PL){const x=q.c[0]-p[0],y=q.c[1]-p[1],z=q.c[2]-p[2],l=max(hypot(x,y,z),q.r),k=(q.g||C.G)*(q.r/l)**2/l;a[0]+=x*k;a[1]+=y*k;a[2]+=z*k}
  if(C.hole){const d=sub(C.hole,p),l=max(len(d),1.5);a=add(a,d,70/(l*l*l))}return a}
function steam(p,v,g,h){for(const s of LIFT)if(hypot(g.x-s.x,g.z-s.z)<2&&g.gap<s.h){const u=dot(v,s.n);return[add(v,s.n,min(80*h,max(0,17-u))),s]}return[v,null]}
const kick=(b,n,y,pw,l,k=1)=>{const v=C.V*k*(isRoll(l)?.07+.6*pw:.22+.78*pw),f=turn(b,n,y);return add(f.map(x=>x*v*cos(angle(l))),n,v*sin(angle(l)))};
function trace(p,v,T0){const o=[],h=1/60;for(let s=0;s<T0;s+=h){v=add(v,pull(p),h);p=add(p,v,h);if(s>.1&&near(p).gap<R)break;o.push(p)}return o}
/* Touching the ground. Frogs hop: after landing they take a few shrinking hops, more on clear ground and ice, fewer on moss, none on sand.
   b remembers the landing: hops left (null = still in the first flight), roll, and whether the grip boots are armed */
const HOPS={fair:3,moss:1,sand:0,ice:3,rock:3,stone:2},HOPUP=()=>W3?[4.3,3.3,2.3]:[3.3,2.5,1.7];
let hb={hops:null,roll:false,grip:false},shotPts=0;
function touchDown(p,v,g,h,b){const kind=g.b?'stone':W3?kindAt(g.x,g.z):'rock',f=FEEL[kind],n=W3&&!g.b?slope(g.x,g.z):g.n;p=add(p,g.n,R-g.gap);const vn=dot(v,n);
  if(b.grip)return{p,v:[0,0,0],vn,n,kind,stuck:true};
  const flatV=add(v,n,-vn);
  if(vn<-.7&&!b.roll){const first=b.hops==null;if(first)b.hops=HOPS[kind];
    let k=first?f[4]*.62:kind=='ice'?.88:.64;const s=len(flatV),top=W3?10:5.5;k*=min(1,top/max(s*k,.01));
    if(b.hops>0&&s*k>1.3){v=add(flatV.map(x=>x*k),n,HOPUP()[3-b.hops]);b.hops--;return{p,v,vn,n,kind,hop:!first}}
    b.hops=0;return{p,v:flatV.map(x=>x*k*.45),vn,n,kind}}
  if(vn<-3)v=add(flatV.map(x=>x*f[4]),n,-f[3]*vn);
  else{v=add(v,n,-min(0,vn));const s=len(v),k=exp(-(f[1]+(b.roll||kind=='ice'?0:2.5))*h)*max(0,1-f[2]*h/max(s,.01));v=v.map(x=>x*k)}
  return{p,v,vn,n,kind}}
const jellyMin=()=>W3?17:11.5,topSpeed=()=>W3?25:17,offCourse=g=>W3&&(abs(g.x)>30||g.z>C.start[1]+12.5||g.z<C.hatch[1]-14.5);
const splashAt=g=>{if(!W3||g.b)return;const p=inPond(g.x,g.z);return p&&g.gap+land(g.x,g.z)<p.y+.25?p:null};
// the flight ahead, using the same rules as step(). It ends at the first thing that grabs the frog; after a plain landing it goes on to show the hops
function predict(p,v,a,cd,b,tm=null){const o=[],h=1/120;b={hops:null,...b};let still=0,g=near(p),first=null,out=o;
  const end=(kind,n,label)=>{const e={p,kind,n,label};return first?{...first,hop:out,rest:e}:{o,...e}};
  for(let i=0;i<1150;i++){
    v=add(v,pull(p,g),h);if(LIFT.length)v=steam(p,v,g,h)[0];if(a>5)v=v.map(x=>x*exp(-.35*h));p=add(p,v,h);a+=h;cd-=h;if(i%2==0)out.push(p);
    if(C.hole&&len(sub(p,C.hole))<1.5)return end('hole');
    if(jellyAt.some(j=>{const d=sub(p,j.p);return len(d)<j.r+R&&dot(d,v)<0}))return end('jelly');
    const hs=bump1(p,v);if(hs)return end('stone',null,HITS[hs.s.kind][0]);
    if(RING.some((c,k)=>!used.has('r'+k)&&len(sub(p,c.p))<2.1))return end('hoop');
    if(DISH.some((c,k)=>cd<0&&!used.has('d'+k)&&len(sub(p,c))<2.5))return end('dish');
    const hd=sub(HP,p),hl=len(hd),sp=len(v);if(hl<4.5&&sp<13)v=add(v,hd,16*h/hl);
    if(hl<1.9&&sp<19)return end('hatch',HN);
    g=near(p);const f=caught(p,g,cd,tm==null?null:tm+i*h);if(f)return end(f.t=='posts'?'bounce':'feat',null,NAME[f.t]);
    const w=splashAt(g);if(w)return end('water',null,w.msg);if(offCourse(g))return end('off');
    if(g.gap<R){const q=PL[g.i];if(q.sun)return end('sun');if(q.push)return end('push');
      const was=b.hops,c=touchDown(p,v,g,h,b);p=c.p;v=c.v;
      if(c.stuck)return end('stop',c.n,'Sticks here');
      if(!b.roll&&was==null&&!first){const ring=FE.find(f=>f.t=='rings'&&f.pa.ok(g)&&hypot(...f.pa.inv(g))<f.r);first={o,p,kind:ring?'score':'land',n:c.n,label:ring?`Score ring ×${[5,3,2][min(2,floor(hypot(...ring.pa.inv(g))/ring.r*3))]}`:null};out=[]}
      still=len(v)<1?still+h:0;if(still>.2)return end('stop',c.n)}
    else if(!W3&&g.gap>19)return end('lost')}
  return end('orbit')}
const LAND={land:['Lands here','#fff7e2'],stop:['Stops here','#fff7e2'],hatch:['Into the hatch!',ROLE.score],score:['Score ring',ROLE.score],feat:['Ride',ROLE.move],bounce:['Pinball posts','#ff86b6'],jelly:['Spring pad','#ff86b6'],push:['Pop planet','#ff86b6'],hoop:['Guide hoop',ROLE.move],dish:['Dish catch',ROLE.move],tree:['Hits a tree','#d8d2ea'],stone:['Hits a boulder','#d8d2ea'],
  hole:['Black hole!','#ff8a78'],sun:['Into the sun!','#ff8a78'],water:['Splash!','#ff8a78'],off:['Off the course!','#ff8a78'],lost:['Lost in space!','#ff8a78'],orbit:['Long orbit','#ffffff']};
const rockAt=()=>{const q=C.rock,a=t*q.s;if(W3)return surfAt(q.x+sin(a)*q.a,q.z,1);const b=PL[q.p],r=b.r+q.d;return add(b.c,[cos(a)*r,sin(a)*r*.75,sin(a)*r*.66])};
const set=s=>{state=s;stateT=0;ui()};
function pop(s){ON?.tell('e',s);const e=$('#pop');e.textContent=s;e.classList.remove('zip');void e.offsetWidth;e.classList.add('zip')}
function burst(p,col,n=10,sp=6){ON?.tell('b',[p.map(v=>+v.toFixed(1)),col,n,sp]);for(let i=0;i<n&&parts.length<80;i++){const v=nrm([random()-.5,random()-.5,random()-.5]);parts.push({p:[...p],v:v.map(x=>x*sp*(.3+random()*.7)),l:.6+random()*.5,c:hex(col),s:.1+random()*.14})}}
function gain(n,label){if(n>0)shotPts+=n;P[cur].pts=max(0,P[cur].pts+n);if(label)pop(`${n>0?'+':'−'}${abs(n)} ${label}`);ui()}
function gadget(id,pts,label){if(used.has(id))return;used.add(id);gain(pts*chain,label+(chain>1?` ×${chain}`:''));chain=min(chain+1,9);note(pitch(chain),.3,'triangle',pitch(chain)*1.5,.18);ui()}
const power=()=>FEEL[lie][0];
/* the perfect-hit meter: pulling sets how far, then the bar fills and empties. Full = most accurate, never stronger */
let swingOn=false,swing=0,peek=0;const BEAT=1.4,SWEET=.92,hitAt=s=>.5-.5*cos(s*2*PI/BEAT);
const aimPow=()=>state!='aim'||looking?0:pow||(peek>0?lastPow||.6:0); // touching the height slider previews the arc
function startSwing(){if(remote)return;swingOn=true;swing=0;ui()}
function strike(s=swing){if(!swingOn||remote)return;swingOn=false;const a=hitAt(s),early=s%BEAT<BEAT/2;launch(a>=SWEET?{perfect:1}:{off:(SWEET-a)/SWEET,side:early?-1:1})}
function launch(hit){
  if(looking||remote||state!='aim')return;swingOn=false;const planned=pow;if(hit?.off){yaw+=hit.side*hit.off*.16;pow*=1-hit.off*.14}
  used.clear();from=[...pos];lastPow=planned;shotFrom=len(sub(HP,pos));vel=kick(bdir,nup,yaw,pow,loft,power());cdir=nrm(isRoll(loft)?flat(vel,nup):vel);
  P[cur].shots--;chain=1;shotPts=0;hb={hops:null,roll:isRoll(loft),grip:false};dewRun=0;lastJet=-9;slow=0;air=0;cool=.35;spin=0;pow=0;note(140,.35,'sine',760,.22);note(90,.2,'triangle',50,.25);burst(pos,lie=='sand'?'#ffe09a':'#ffffff',12,5);set('fly');
  if(hit?.perfect){chain=2;gain(25,'Perfect hop!');note(784,.2,'triangle',1568,.16);burst(pos,'#ffd23c',18,7)}else if(hit?.off>.12)pop(hit.side<0?'Early: drifts left':'Late: drifts right')}
const flingDir=()=>turn(dz.mid,dz.n,dz.yaw);
// one tap, two tools: in the air it fires the jetpack, and once you are hopping it arms the grip boots
function tapAir(x=0){
  if(looking||remote)return;
  if(state=='dish'){vel=flingDir().map(v=>v*dz.v);cdir=nrm(vel);cool=.8;hb.hops=null;bump['d'+dz.i]=1;note(260,.3,'triangle',1100,.2);burst(pos,'#36e0ff',14,7);air=0;set('fly');return}
  if(state=='ride')return RIDES[ride.k].tap?.(x);
  if(state=='fly')hb.hops==null&&!hb.roll?useJet():useGrip(true)}
function useJet(){const p=P[cur];if(looking||remote||state!='fly'||p.jets<1||stateT<.15||t-lastJet<.25)return;p.jets--;lastJet=t;puff=1;vel=vel.map(v=>v*.3);note(420,.35,'sawtooth',90,.08);burst(add(pos,cdir,.8),'#ffffff',14,6);ui()}
// grip boots: the jetpack's opposite number. Arm them and the next plain landing stops dead. A pair is only spent when it sticks
function useGrip(on){const p=P[cur];if(looking||remote||state!='fly'||p.grips<1)return;const v=on||!hb.grip;if(v==hb.grip)return;hb.grip=v;note(v?520:300,.1,'square',v?780:220,.07);ahead=null;ui()}
function sphereHit(c,r,e){const d=sub(pos,c),l=len(d);if(l>r+R)return null;const n=l>.01?nrm(d):[0,1,0];pos=add(c,n,r+R);const vn=dot(vel,n);if(vn>=0)return null;vel=add(vel,n,-(1+e)*vn);return n}
const dishAim=i=>{const c=DISH[i],n=W3?near(c).n:[0,1,0],d=len(sub(HP,c));return{i,yaw:0,n,v:W3?clamp(sqrt(d*C.G/sin(1.1))*.96,9,26):18,mid:W3?nrm(add(flat(sub(HP,c),n).map(v=>v*cos(.55)),n,sin(.55))):nrm(sub(add(HP,HN,3),c))}};
function lost(msg){gain(-60,msg);note(700,.8,'sine',70,.22);set('lost')}
let gNow={gap:9};
function step(dt){ // one physics tick
  vel=add(vel,pull(pos,gNow),dt);if(LIFT.length){const[v,s]=steam(pos,vel,gNow,dt);vel=v;if(s&&!used.has('g'+s.x)){note(300,.6,'sine',1200,.14);gadget('g'+s.x,60,'Geyser')}}
  if(air>5)vel=vel.map(v=>v*exp(-.35*dt)); // long orbits slowly decay
  pos=add(pos,vel,dt);air+=dt;cool-=dt;
  if(C.hole&&len(sub(pos,C.hole))<1.5){burst(C.hole,'#ff4f8b',20,8);return lost('Swallowed!')}
  jellyAt.forEach((j,i)=>{if(sphereHit(j.p,j.r,.8)){hb.hops=null;hb.roll=false;bump['j'+i]=1;const o=dot(vel,j.n),m=jellyMin(),top=topSpeed();if(o<m)vel=add(vel,j.n,m-o);const s=len(vel);if(s>top)vel=vel.map(v=>v*top/s);note(180,.28,'sine',620,.28);burst(pos,'#ff7ab8',9,5);gadget('j'+i,50,'Spring pad')}});
  const hs=bump1(pos,vel);if(hs){pos=hs.p;vel=hs.v;const k=hs.s.kind,h=min(1,-hs.vn/9);if(-hs.vn>1){squash=1;k=='tube'?(note(620,.3,'sine',410,.2*h+.04),note(1240,.18,'sine',830,.07)):note(k=='tree'?240:320,.08,'square',150,.05+.05*h);burst(add(pos,hs.n,-R),k=='tube'?'#8ff0ff':k=='tree'&&W3?C.k.leaf[0]:'#ffffff',6+4*h|0,4)}}
  if(len(vel)>3)for(const s of SOFT)if(abs(s.p[0]-pos[0])<2&&abs(s.p[2]-pos[2])<2&&t-(s.t0??-9)>2&&len(sub(s.p,pos))<s.r+R){s.t0=t;note(1300,.05,'triangle',500,.03);burst(s.p,s.c,4,3)} // small plants just rustle
  if(sphereHit(rockAt(),1.1,.8)&&!used.has('rock')){used.add('rock');note(200,.3,'sawtooth',110,.1);gain(-30,'Grump bump')}
  RING.forEach((c,i)=>{if(!used.has('r'+i)&&len(sub(pos,c.p))<2.1){bump['r'+i]=1;const d=sub(c.to,pos);
    if(W3){const T0=len(d)/17,n=near(pos).n;vel=add(d.map(v=>v/T0),n,C.G*T0/2)}else vel=nrm(d).map(v=>v*14);
    cdir=nrm(vel);hb.hops=null;note(300,.5,'sine',1300,.15);burst(pos,'#ff8a2a',10,5);gadget('r'+i,60,'Guide hoop')}});
  DISH.forEach((c,i)=>{if(cool<0&&!used.has('d'+i)&&len(sub(pos,c))<2.5){dz=dishAim(i);pos=[...c];vel=[0,0,0];cdir=dz.mid;bump['d'+i]=1;gadget('d'+i,80,'Dish catch');set('dish')}});
  if(state!='fly')return;
  collect(1.45);
  const hd=sub(HP,pos),hl=len(hd),sp=len(vel);
  if(hl<4.5&&sp<13)vel=add(vel,hd,16*dt/hl);                       // the hatch gently reels you in
  if(hl<1.9&&sp<19){pos=add(HP,HN,R*.7);vel=[0,0,0];const p=P[cur],n=C.shots0-p.shots,b=500+150*p.shots;p.cup=true;[0,4,7,12].forEach((k,i)=>note(523*2**(k/12),.4,'triangle',523*2**(k/12),.18,i*.1));burst(add(HP,HN,1),'#1fe0d0',18,8);burst(add(HP,HN,1),'#ffd23c',24,10);gain(b,n==1?'One-hop wonder!':n<C.par?`${C.par-n} under par!`:n==C.par?'Par!':'Docked!');setLook(false);return set('sink')}
  const g=gNow=near(pos),grab=caught(pos,g,cool,t);if(grab)return board(grab);chimeCheck(g);
  const w=splashAt(g);if(w){burst(pos,w.c,24,9);return lost(w.msg)}if(offCourse(g))return lost('Off the course!');
  if(g.gap<R){const q=PL[g.i];
    if(q.sun){burst(pos,'#ffd23c',26,9);return lost('Toasted!')}
    if(q.push){pos=add(pos,g.n,R-g.gap);const o=dot(vel,g.n);vel=add(vel,g.n,max(12,-.9*o)-o);hb.hops=null;bump['p'+g.i]=1;note(150,.3,'sine',700,.28);burst(pos,'#ff3f7f',12,6);return gadget('p'+g.i,50,'Pop planet')}
    const first=hb.hops==null,c=touchDown(pos,vel,g,dt,hb);pos=c.p;vel=c.v;
    if(first&&!hb.roll)ringCheck();
    if(c.stuck){hb.grip=false;P[cur].grips--;squash=1;note(95,.16,'square',60,.16);burst(pos,'#1fe0d0',16,6);pop('Stuck it!');slow=9}
    if(c.hop){squash=.7;note(300,.07,'sine',420,.09)}
    if(c.vn<-3){squash=1;note(130,.09,'sine',70,min(.3,-c.vn*.02));burst(pos,W3?C.k[c.kind][0]:q.k[2],5,3)}
    slow=len(vel)<1?slow+dt:0;if(slow>.3||air>20){const stuck=slow>5;vel=[0,0,0];nup=g.n;slow=0;const had=shotPts;ringCheck();set('settle');const d=len(sub(HP,pos));if(P[cur].shots&&!stuck&&shotPts==had)pop(`${Math.round(d)} m to go`)}}
  else{if(g.gap>R+.3)slow=0;if(!W3&&g.gap>19)lost('Lost in space!')}
}
function endTurn(){
  const p=P[cur];p.pos=[...pos];if(p.cup||p.shots<=0)p.done=true;
  if(ON)return ON.over();
  if(P.every(q=>q.done))return finish();
  let n=cur;do n=(n+1)%P.length;while(P[n].done);const same=n==cur;cur=n;if(!same)setLook(false);begin();if(!same)set('pass')}
function begin(){const p=P[cur];pos=[...p.pos];used.clear();ride=null;hb={hops:null,roll:false,grip:false};cool=0;ahead=null;const g=gNow=near(pos);nup=g.n;lie=W3?kindAt(g.x,g.z):'rock';bdir=heading(pos,nup);yaw=0;pow=0;chain=1;
  if(C.wind){const a=random()*2*PI,s=1+random()*2.4;gust=[cos(a)*s,sin(a)*s*.7]}
  swingOn=false;peek=0;set('aim')}
LEVELS.forEach(l=>l.shots0=l.par+3);
function start(n,keep){setLook(false);zoom=0;paused=false;count=n;P=Array.from({length:n},()=>({pts:0,shots:C.shots0,pos:fresh(),cup:false,done:false,jets:2,grips:2}));if(!keep||tour.length!=n){tour=Array(n).fill(0);tourN=0}cur=0;lastPow=0;taken.clear();for(const f of FE){f.fall=f.fall&&[];if('down'in f)f.down=false;if(f.L)f.tilt=-1;if(f.t=='belt')f.sel=0}setLoft(49);begin();if(!calm)set('intro')}
const best={};LEVELS.forEach(l=>{try{best[l.id]=+localStorage.getItem('hopstronauts.best.'+l.id)||(l.id=='belt'?+localStorage.getItem('hopstronauts.best'):0)||0}catch{best[l.id]=0}});
const starsFor=(l,p)=>l.stars.map(s=>p>=s?'★':'☆').join('');
function finish(){P.forEach((p,i)=>tour[i]+=p.pts);tourN++;showResult()}
function showResult(){
  const order=P.map((p,i)=>({...p,i})).sort((a,b)=>b.pts-a.pts),solo=P.length<2&&!ON,top=order[0].pts,was=best[C.id];
  $('#stars').textContent=solo?starsFor(C,top):'';
  $('#result h2').textContent=solo?(top>was&&was?'New best!':P[0].cup?'Welcome aboard!':'Out of shots'):order[1]?.pts==top?"It's a tie!":who(order[0].i)+' wins!';
  const under=n=>n==C.par?'par':abs(n-C.par)+(n<C.par?' under par':' over par');
  $('#rank').innerHTML=order.map(p=>`<li><i style="background:${TEAM[p.i].a}"></i><span>${esc(who(p.i))}<small>${p.cup?`Docked in ${C.shots0-p.shots}, ${under(C.shots0-p.shots)}`:'Never reached the ship'}${tourN>1?`. Tour total ${tour[p.i]}`:''}</small></span>${p.pts}</li>`).join('')+(solo?`<li><span><small>${top<C.stars[2]?`Next star at ${C.stars.find(s=>top<s)}`:'All three stars earned'}. Best so far: ${max(was,top)}</small></span></li>`:'');
  $('#next').hidden=lv>=LEVELS.length-1;if(lv<LEVELS.length-1)$('#next').textContent='Next: '+LEVELS[lv+1].name;ON?.resultButtons();
  if(solo&&top>was){best[C.id]=top;try{localStorage.setItem('hopstronauts.best.'+C.id,top)}catch{}}
  set('result')}

