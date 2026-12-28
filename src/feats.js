/* ---------- landing features: things on the ground that react when a frog comes down ----------
   Each level lists its own in `feats`. A patch is a little flat map laid on the ground: u metres right, w metres ahead. */
let FE=[],FLAT=[],ride=null;
const dryAt=(x,z)=>{const p=inPond(x,z);return p?max(land(x,z),p.y):land(x,z)};
function patch(at,dir=0){
  if(W3){const[x0,z0]=at,c=cos(dir),s=sin(dir),xz=(u,w)=>[x0+u*c+w*s,z0+u*s-w*c],nAt=(u,w)=>up3(...xz(u,w));
    const pt=(u,w,h=0)=>{const[x,z]=xz(u,w),n=up3(x,z),r=C.R+dryAt(x,z)+h;return[n[0]*r,n[1]*r-C.R,n[2]*r]};
    const o={xz,nAt,pt,ok:()=>true,inv:g=>{const a=g.x-x0,b=g.z-z0;return[a*c+b*s,a*s-b*c]},high:g=>g.gap+land(g.x,g.z)-dryAt(g.x,g.z)};return finish2(o)}
  const[i,up]=at,q=PL[i],n0=nrm(up),f0=turn(flat([0,0,-1],n0),n0,dir),s0=crs(f0,n0),r=q.r;
  const nAt=(u,w)=>nrm(add(add(n0.map(v=>v*cos(w/r)),f0,sin(w/r)).map(v=>v*cos(u/r)),s0,sin(u/r)));
  return finish2({nAt,pt:(u,w,h=0)=>add(q.c,nAt(u,w),r+h),ok:g=>g.i==i,inv:g=>[r*Math.asin(clamp(dot(g.n,s0),-1,1)),r*atan2(dot(g.n,f0),dot(g.n,n0))],high:g=>g.gap})}
// a belt is a smooth line of samples half a metre apart, but answers the same questions as a flat patch
function beltPatch(d){const STEP=.5,raw=[],P0=d.pts,n=P0.length-1,cat=(a,b,c,e,u)=>a.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-e[j])*u*u+(3*b[j]-a[j]-3*c[j]+e[j])*u*u*u)),q=W3?null:PL[d.on];
  for(let i=0;i<n;i++)for(let k=0;k<40;k++)raw.push(cat(P0[max(0,i-1)],P0[i],P0[i+1],P0[min(n,i+2)],k/40));raw.push(P0[n]);
  const lifted=W3&&P0[0].length>2,place=W3?v=>v:v=>nrm(v),dist=W3?(a,b)=>hypot(a[0]-b[0],a[1]-b[1],lifted?a[2]-b[2]:0):(a,b)=>len(sub(a,b))*q.r,S1=[place(raw[0])];let c=0,last=place(raw[0]);
  for(const v of raw.slice(1)){let a=place(v),l=dist(last,a);while(c+l>=STEP){const u=(STEP-c)/l;last=place(last.map((x,j)=>mix(x,a[j],u)));S1.push(last);l=dist(last,a);c=0}c+=l;last=a}
  const L=(S1.length-1)*STEP,up1=W3?s=>up3(s[0],s[1]):s=>s,ground=W3?s=>{const n=up3(s[0],s[1]),r=C.R+(lifted?s[2]:dryAt(s[0],s[1]));return[n[0]*r,n[1]*r-C.R,n[2]*r]}:s=>add(q.c,s,q.r);
  const sm=S1.map((s,i)=>{const a=S1[max(0,i-1)],b=S1[min(S1.length-1,i+1)],N=up1(s),f=flat(sub(ground(b),ground(a)),N);return{s,n:N,p:ground(s),f,r:crs(f,N)}});
  const get=w=>{const k=clamp(w/STEP,0,sm.length-1.001),i=floor(k),u=k-i,a=sm[i],b=sm[i+1],e=w<0?w:w>L?w-L:0;return{p:add(lerp(a.p,b.p,u),a.f,e),n:nrm(lerp(a.n,b.n,u)),f:nrm(lerp(a.f,b.f,u)),r:nrm(lerp(a.r,b.r,u))}};
  const o={len:L,nAt:(u,w)=>get(w).n,pt(u,w,h=0){const g=get(w);if(W3&&u&&!lifted){const[x,z]=coords(add(g.p,g.r,u)),n=up3(x,z),r=C.R+dryAt(x,z)+h;return[n[0]*r,n[1]*r-C.R,n[2]*r]}return add(add(g.p,g.r,u),g.n,h)},ok:g=>W3||g.i==d.on,high:g=>lifted?g.gap+land(g.x,g.z)-S1[o.at(g)][2]:W3?g.gap+land(g.x,g.z)-dryAt(g.x,g.z):g.gap,
    at(g){let b=1e9,k=0;for(let i=0;i<S1.length;i++){const e=(S1[i][0]-g.x)**2+(S1[i][1]-g.z)**2;if(e<b){b=e;k=i}}return k},
    inv(g){let b=1e9,k=0;for(let i=0;i<S1.length;i++){const s=S1[i],e=W3?(s[0]-g.x)**2+(s[1]-g.z)**2:(1-dot(s,g.n))*2*q.r*q.r;if(e<b){b=e;k=i}}const m=sm[k],t0=lifted?up3(g.x,g.z).map((v,j)=>v*(C.R+S1[k][2])-(j==1?C.R:0)):W3?surfAt(g.x,g.z):add(q.c,g.n,q.r),v=sub(t0,m.p);return[dot(v,m.r),k*STEP+dot(v,m.f)]}};
  return finish2(o)}
const finish2=o=>{o.fwd=(u,w)=>flat(sub(o.pt(u,w+.2),o.pt(u,w-.2)),o.nAt(u,w));o.frame=(u,w,h=0,a=0)=>M(frame(o.pt(u,w,h),o.fwd(u,w),o.nAt(u,w)),RY(-a));return o};
const NAME={rings:'Food bowl',belt:'Zoom belt',disc:'Spin disc',taxi:'Taxi bug',chimes:'Chime crystals',domino:'Domino stones',bloom:'Bubble bloom',seesaw:'Seesaw',tube:'Slide tube',posts:'Fire hydrants',swim:'Lake',foe:'Danger zone'};
const FOE={cloud:'Storm cloud',grump:'Vacuum',snap:'Snapper',whirl:'Bath time'},foeHigh={cloud:7.5,grump:3.4,snap:3.4,whirl:1};
// where a foe holds the frog it has caught
const foeAt=f=>f.pa.pt(0,0,{cloud:big(2.3,1.8),grump:1.6,snap:2.6,whirl:.1}[f.foe]);
// things to pick up. Each is taken once a level; `taken` holds stars by number and these from PICK upwards
const PICK=1000,ITEMN={jet:'Jetpack',grip:'Grip boots',shot:'Extra shot',tee:'Power tee',glide:'Frisbee',mag:'Magnet',star:'Golden bone',mull:'Do-over'};let ITEMS=[];
const big=(a,b)=>W3?a:b; // big-planet size, small-planet size
function makeFeats(){
  ITEMS=(C.items||[]).map(([t,a])=>W3?{t,p:surfAt(a[0],a[1],dryAt(a[0],a[1])-land(a[0],a[1])+a[2]),n:up3(a[0],a[1]),x:a[0],z:a[1]}:{t,p:spot(a[0],a[1],a[2]),n:nrm(a[1]),i:a[0]});
  const lakes=W3?(C.ponds||[]).filter(p=>p.swim).map(p=>({t:'swim',at:[p.o[0],p.o[1]],pond:p})):PL.flatMap((q,i)=>q.water?[{t:'swim',at:[i,[0,1,0]],planet:i}]:[]);
  FE=[...(C.feats||[]),...lakes].map((d,i)=>{const f={...d,id:'f'+i,key:d.id,pa:d.t=='belt'?beltPatch(d):patch(d.at||d.from,d.dir||0),i};
    if(d.t=='rings')f.r=d.r||big(4.4,1.9);
    if(d.t=='belt'){f.wide=big(1.35,.85);f.sp=big(11,7.5);f.len=f.pa.len;f.sel=0}
    if(d.t=='disc')f.r=big(2.7,1.55);
    if(d.t=='swim'){f.r=d.pond?1:.1;f.spots=(d.pond||PL[d.planet]).buoys.map(b=>{const n=W3?up3(...b):nrm(b);return{n,p:W3?surfAt(...b,d.pond.y-land(...b)+.1):spot(d.planet,n,.1)}})}
    if(d.t=='belt')f.esc=W3&&d.pts[0].length>2;
    if(d.t=='foe'){f.r=d.reach;f.pa=patch(d.at,0)}
    if(d.t=='taxi')f.ph=0;
    if(d.t=='chimes'){f.gap=big(2,1.1);f.w0=d.from||0}
    if(d.t=='domino'){f.gap=1.9;f.len=(d.n-1)*1.9;f.down=false;f.fall=[]}
    if(d.t=='seesaw'){f.L=big(5.6,3.2);f.tilt=-1}
    if(d.t=='posts'){const r=big(2.1,1.25);f.pr=big(.62,.4);f.at3=[0,1,2].map(k=>[sin(k*2.094)*r,cos(k*2.094)*r])}
    if(d.t=='bloom'){f.top=f.pa.pt(0,0,1.5);f.goal=d.to?(W3?surfAt(...d.to):spot(d.to[0],d.to[1],1)):HP}
    if(d.t=='tube'){const P3=q=>W3?surfAt(q[0],q[1],q[2]??1.2):q.length==3?q:spot(q[0],q[1],1.1),a=[f.pa.pt(0,0,1.2),...d.stem.map(P3)],curve=pts=>{const o=[],n=pts.length-1;for(let s=0;s<n;s++)for(let k=0;k<14;k++){const u=k/14,A=pts[max(0,s-1)],B=pts[s],D=pts[s+1],E=pts[min(n,s+2)];o.push([0,1,2].map(j=>.5*(2*B[j]+(D[j]-A[j])*u+(2*A[j]-5*B[j]+4*D[j]-E[j])*u*u+(3*B[j]-A[j]-3*D[j]+E[j])*u*u*u)))}o.push(pts[n]);return o};
      f.way=[d.left,d.right].map(w=>({risk:!!w.risk,pts:curve([...a,...w.via.map(P3)])}));f.fork=(a.length-1)*14;
      for(const w of f.way){w.d=[0];for(let k=1;k<w.pts.length;k++)w.d.push(w.d[k-1]+len(sub(w.pts[k],w.pts[k-1])))}}
    return f});
  // join the belts up: touching ends simply flow on, and gaps are crossed on a trail of arrows
  const by=k=>FE.find(f=>f.t=='belt'&&f.key==k);
  for(const f of FE)if(f.t=='belt'){f.out=(f.next||[]).map(by);f.leaps=f.out.map(n=>{n.fed=f;const a=f.pa.pt(0,f.len),b=n.pa.pt(0,0),L=len(sub(b,a));if(L<2.4)return null;
      const h=big(.45,.5)*L,c1=add(add(a,f.pa.nAt(0,f.len),h),f.pa.fwd(0,f.len),L*.18),c2=add(add(b,n.pa.nAt(0,0),h),n.pa.fwd(0,0),-L*.18),pts=[],d=[0];for(let k=0;k<=40;k++){const u=k/40,v=1-u;pts.push([0,1,2].map(j=>v*v*v*a[j]+3*v*v*u*c1[j]+3*v*u*u*c2[j]+u*u*u*b[j]));if(k)d.push(d[k-1]+len(sub(pts[k],pts[k-1])))}return{pts,d}})}
}
const along=(w,s)=>{let k=1;while(k<w.d.length-1&&w.d[k]<s)k++;const u=clamp((s-w.d[k-1])/(w.d[k]-w.d[k-1]||1),0,1);return[lerp(w.pts[k-1],w.pts[k],u),nrm(sub(w.pts[k],w.pts[k-1]))]};
function featDew(){const o=[];for(const f of FE){
  if(f.t=='belt'){for(let s=2.5;s<f.len-1;s+=big(7,3.6))o.push(f.pa.pt(0,s,1.1));for(const l of f.leaps)if(l)for(let k=1;k<4;k++)o.push(along(l,l.d.at(-1)*k/4)[0])}
  if(f.t=='tube')for(const w of f.way)if(w.risk){const a=w.d[f.fork],L=w.d.at(-1)-a;for(let k=0;k<6;k++)o.push(along(w,a+L*(.12+k*.15))[0])}
  if(f.t=='bloom'){const d=sub(f.goal,f.top),L=min(len(d)*.8,22),n=f.pa.nAt(0,0),fw=flat(d,n),s=crs(fw,n);for(let k=0;k<6;k++){const m=5+k*L/6,sd=(k%2?1:-1)*(k?3.2:1);
    if(W3){const[x,z]=coords(add(add(f.top,fw,m),s,sd));if(abs(x)<27)o.push(surfAt(x,z,(inPond(x,z)?dryAt(x,z)-land(x,z):0)+7))}else o.push(add(add(add(f.top,nrm(d),m),s,sd),n,2.6))}}
  if(f.t=='swim')for(let k=0;k<4;k++){const a=k*1.571+.5;if(W3){const[x,z,rx,rz]=f.pond.o,u=x+cos(a)*rx*.62,v=z+sin(a)*rz*.62;o.push(surfAt(u,v,f.pond.y-land(u,v)+.7))}else o.push(spot(f.planet,[cos(a)*.75,.55,sin(a)*.75],.7))}}return o}
// dominoes that have fallen over water are a bridge
const bridgeAt=(x,z)=>{for(const f of FE)if(f.down){const[u,w]=f.pa.inv({x,z});if(abs(u)<1.15&&w>-.6&&w<f.len+2)return dryAt(x,z)+.75}return null};
const taxiS=(f,tm)=>{const x=(((tm*1.6+f.ph)%(2*f.len))+2*f.len)%(2*f.len);return x<f.len?[x,1]:[2*f.len-x,-1]};
const seesawEnd=(f,e)=>f.pa.pt(0,e*f.L*.44,R+.12);
// which feature, if any, grabs a frog at p? tm is the clock, or null when planning a shot (the bug keeps walking)
function caught(p,g,cd,tm){
  if(cd>=0)return null;
  for(const f of FE){const a=f.pa;if(f.t=='swim'){if(W3?splashAt(g)==f.pond:g.i==f.planet&&g.gap<R+.1)return f;continue}if(used.has(f.id))continue;
    if(f.t=='foe'){if(f.foe!='whirl'&&a.ok(g)&&g.gap<foeHigh[f.foe]&&hypot(...a.inv(g))<f.r)return f;continue} // a lake lets you back in as long as you have breath
    if(f.t=='bloom'){if(len(sub(p,f.top))<1.9)return f;continue}
    if(f.t=='tube'){if(len(sub(p,f.way[0].pts[0]))<1.9)return f;continue}
    if(f.t=='taxi'){if(tm!=null&&len(sub(p,a.pt(0,taxiS(f,tm)[0],1.2)))<1.8)return f;continue}
    if(!a.ok(g)||f.t=='rings'||f.t=='chimes')continue;
    const h=a.high(g);if(h>(f.t=='belt'?R+.35:2.8)||f.esc&&h<-.9)continue;const[u,w]=a.inv(g);
    if(f.t=='belt'){if(abs(u)<f.wide+.2&&w>-.4&&w<f.len-.4&&!(f.fed?.out.length>1&&f.fed.out[f.fed.sel]!=f&&w<3))return f}
    else if(f.t=='disc'){if(h<R+.4&&hypot(u,w)<f.r)return f}
    else if(f.t=='domino'){if(!f.down&&h<2.5&&abs(u)<1.4&&w>-.9&&w<f.len+.6)return f}
    else if(f.t=='seesaw'){if(h<1.5&&abs(u)<1.05&&abs(w)<f.L/2+.3)return f}
    else if(f.t=='posts'){if(f.at3.some(([x,y])=>hypot(u-x,w-y)<f.pr+R))return f}}
  return null}

/* ---------- rides: what happens while a feature has hold of the frog ---------- */
function release(v,hops=2){vel=v;cdir=nrm(v);cool=.7;air=0;hb.hops=hops;hb.from=[...pos];hb.str=.8;hb.n0=3;ride=null;slow=0;gNow=near(pos);set('fly')}
const fling=(f,n,a,b)=>add(f.map(v=>v*a),n,b);
// a throw the player did not choose must not end in water, the sun or deep space: ease it off until it is safe
const safely=v=>{for(const k of[1,.8,.6,.42,.25])if(glide(pos,v.map(x=>x*k)))return v.map(x=>x*k);return near(pos).n.map(x=>x*2)};
function board(f){hb.cv=0;
  bump[f.id]=1;ride={f,k:f.t,T:0,look:flat(sub(HP,pos),near(pos).n)};hb.grip=false;vel=[0,0,0];const a=f.pa,g=near(pos),q=a.inv(g);
  if(f.t=='belt'){ride.s=max(0,q[1]);ride.u=q[0];ride.links=0;note(240,.5,'sawtooth',620,.07);gadget(f.id,30,'Zoom belt')}
  else if(f.t=='disc'){ride.a=atan2(q[1],q[0]);ride.rr=f.r*.6;ride.sp=2.3;ride.sum=0;gadget(f.id,30,'Spin disc')}
  else if(f.t=='taxi'){[ride.s]=taxiS(f,t);ride.paid=0;gadget(f.id,60,'All aboard')}
  else if(f.t=='domino'){const k0=clamp(Math.round(q[1]/f.gap),0,f.n-1);ride.w=k0*f.gap;ride.k0=k0;ride.hit=0;for(let k=0;k<f.n;k++)f.fall[k]=t+max(0,k-k0)*.19;used.add(f.id);combo();pop('Domino run'+xN());note(300,.1,'square',200,.08)}
  else if(f.t=='bloom'){ride.steer=0;gadget(f.id,40,'Bubble bloom')}
  else if(f.t=='tube'){ride.s=0;ride.side=f.way[0].risk?1:0;ride.set=false;used.add(f.id);combo();note(500,.6,'sine',160,.18)}
  else if(f.t=='posts'){ride.left=3+floor(random()*3);ride.n=0;ride.to=f.at3.reduce((b,[x,y],i)=>hypot(q[0]-x,q[1]-y)<hypot(q[0]-f.at3[b][0],q[1]-f.at3[b][1])?i:b,0);ride.p0=q;ride.leg=.05;ride.T=0;used.add(f.id)}
  else if(f.t=='seesaw'){
    if(q[1]>0){f.tilt=1;pos=seesawEnd(f,1);gadget(f.id,50,'Take a seat');note(200,.2,'sine',120,.2);nup=near(pos).n;ride=null;ringCheck();return set('settle')}
    f.tilt=-1;pos=seesawEnd(f,-1);const seat=seesawEnd(f,1),r=P.findIndex((p,i)=>i!=cur&&!p.done&&len(sub(p.pos,seat))<1.7);gadget(f.id,50,'Seesaw');
    if(r>=0){const path=glide(seat,fling(a.fwd(0,0),a.nAt(0,0),big(8,4.5),big(10,6)),1);if(path){P[r].fly={path,t0:t};P[r].pos=[...path.at(-1)];ON?.tell('l',[r,f.i]);gain(100,ON||botTurn()?`${who(cur)} launched ${who(r)}!`:`You launched ${who(r)}!`)}}}
  else if(f.t=='foe'){used.add(f.id);ride.from=[...pos];ride.taps=0;squash=1;pop(f.foe=='whirl'?'Bath time! Tap fast!':FOE[f.foe]+' got you! Tap fast!');note(160,.35,'sawtooth',70,.16);note(90,.3,'square',60,.1);burst(pos,ROLE.danger,14,6)}
  else if(f.t=='swim'){if(breath<=0)breath=2;ride.steer=0;ride.sec=0;ride.far=0;ride.look=flat(cdir,g.n);burst(pos,'#e8f8ff',20,7);note(520,.4,'sine',150,.2);note(900,.25,'triangle',260,.07,.05);used.has(f.id)?pop('Back in!'):gadget(f.id,30,'Splash!')}
  set('ride')}
// where a launched rival ends up, or null if that would send them into trouble
function glide(p,v,dry){const o=[],h=1/120,b={hops:null};let g=near(p),still=0;for(let i=0;i<900;i++){v=add(v,pull(p,g),h);p=add(p,v,h);const wh=wallHit(p,v);if(wh){p=wh.p;v=wh.v}g=near(p);if(i%2==0)o.push(p);const w=splashAt(g);if(w&&w.swim&&!dry){o.push(p);return o}if(w||dry&&!W3&&PL[g.i].water&&g.gap<R||offCourse(g)||!W3&&(g.gap>14||PL[g.i].sun||PL[g.i].push))return null;
  if(g.gap<R){const c=touchDown(p,v,g,h,b);p=c.p;v=c.v;still=len(v)<1?still+h:0;if(still>.2){o.push(p);return o}}}return null}
const discVel=()=>{const{f,a}=ride,u=cos(a)*ride.rr,w=sin(a)*ride.rr,n=f.pa.nAt(u,w),d=flat(sub(f.pa.pt(u-sin(a)*.3,w+cos(a)*.3),f.pa.pt(u,w)),n);return fling(d,n,big(13.5,7.6),big(12,7.2))};
const swimLeap=()=>fling(ride.look,near(pos).n,big(10.5,8.8),big(9.5,9.2));
const RIDES={
  belt:{tip(){const{f}=ride;return f.out.length>1?`Tap to switch track. Next: ${f.names[f.sel]}`:f.out.length?'Belt line! Tap to hop off':'Tap to hop off'},
    tap(){const{f,s}=ride,p=f.pa;if(f.out.length>1){f.sel=1-f.sel;bump['s'+f.id]=1;note(f.sel?660:520,.12,'square',f.sel?880:700,.08);return ui()}release(fling(p.fwd(0,s),p.nAt(0,s),big(9,4.5),big(6,4)))},
    go(dt){const{f}=ride,p=f.pa;ride.s+=f.sp*dt;ride.u*=exp(-5*dt);const s=ride.s;ride.look=p.fwd(0,min(s,f.len));pos=p.pt(ride.u,min(s,f.len),R+.32);collect(1.7);if(random()<.25)burst(p.pt(0,max(0,s-.8),.3),ROLE.move,1,2);
      if(s<f.len)return;const n=f.out[f.sel],l=f.leaps[f.sel];
      if(!n||used.has(n.id))return release(safely(fling(p.fwd(0,f.len),p.nAt(0,f.len),big(9,4.2),big(4.6,3.3))));
      if(l){ride.k='leap';ride.l=l;ride.s=0;ride.to=n;ride.from=f;note(300,.5,'sine',1100,.16);return ui()}linkBelt(n,s-f.len)}},
  leap:{tip:()=>'Off to the next belt!',go(dt){const{l}=ride;ride.s+=big(17,15)*dt;const[p,d]=along(l,min(ride.s,l.d.at(-1)));pos=add(p,cu,R+.1);ride.look=d;collect(1.9);if(ride.s>=l.d.at(-1))linkBelt(ride.to,0)}},
  disc:{tip:()=>'Each spin adds to your multiplier. Tap to let go!',tap(){note(300,.3,'triangle',1000,.2);release(discVel())},
    go(dt){const{f}=ride;ride.sp+=1.15*dt;const was=floor(ride.sum/(2*PI));ride.a+=ride.sp*dt;ride.sum+=ride.sp*dt;pos=f.pa.pt(cos(ride.a)*ride.rr,sin(ride.a)*ride.rr,R+.3);const n=floor(ride.sum/(2*PI));
      if(n>was){combo();gain(10*chain,'Spin!'+xN())}
      if(n>=5){ride.a+=random()*6;pop('Too dizzy!');release(discVel())}}},
  taxi:{tip:()=>'Tap to hop off',tap(){const{f,s}=ride,p=f.pa;f.ph=s-t*1.6;release(fling(p.fwd(0,s),p.nAt(0,s),big(6,3.5),big(6,4)))},
    go(dt){const{f}=ride,p=f.pa;ride.s=min(f.len,ride.s+big(7.5,4)*dt);const s=ride.s;ride.look=p.fwd(0,s);pos=p.pt(0,s,1.75+abs(sin(t*9))*.08);const m=floor(ride.T/.6);if(m>ride.paid){ride.paid=m;gain(5*times(),'');note(330+m*30,.07,'square',330,.05)}
      if(s>=f.len){f.ph=f.len-t*1.6;release(safely(fling(p.fwd(0,s),p.nAt(0,s),big(7.5,4),big(7,4.6))))}}},
  domino:{tip:()=>'Ride the stones!',go(dt){const{f}=ride,p=f.pa;ride.w+=f.gap/.19*dt;const w=ride.w,k=floor((w-ride.k0*f.gap)/f.gap);ride.look=p.fwd(0,min(w,f.len));pos=p.pt(0,min(w,f.len+1.4),R+.9+abs(sin(w/f.gap*PI))*.7);
      if(k>ride.hit){ride.hit=k;gain(10*times(),`Domino ${k}`);note(pitch(k),.12,'square',pitch(k)*.8,.07);squash=.6}
      if(w>f.len+1.4){f.down=true;release(safely(fling(p.fwd(0,f.len),p.nAt(0,f.len),7,5.5)))}}},
  bloom:{tip:()=>'Riding the wind! Slide to steer, tap to pop',tap(){pop('Pop!');note(900,.15,'sine',300,.2);burst(pos,'#d9fbff',16,6);release(big(ride.look.map(v=>v*2.2),near(pos).n.map(v=>-v*1.5)),null)},
    go(dt){const{f}=ride;let g=near(pos);const n=g.n,air=nrm([gust[0],0,gust[1]]),blow=W3?1:.45,to=nrm(sub(f.goal,pos)),d=W3||g.gap<4?flat(lerp(to,air,blow),n):nrm(lerp(to,air,blow)),s=crs(d,W3||g.gap<4?n:nrm(add(cu,d,-dot(cu,d))));ride.look=d;ride.tilt=mix(ride.tilt||0,ride.steer,1-exp(-6*dt));
      pos=add(add(pos,d,big(4.6+min(3,hypot(...gust))*.8,3.6)*dt),s,ride.tilt*big(5,3.6)*dt);
      if(W3){let[x,z]=coords(pos);x=clamp(x,-27,27);z=clamp(z,C.hatch[1]-10,C.start[1]+9);const lift2=dryAt(x,z)-land(x,z),h=mix(g.gap-lift2,min(7.5,1.8+ride.T*3.4),1-exp(-2.4*dt));pos=surfAt(x,z,lift2+h)}
      else{if(ride.T<1.6)pos=add(pos,n,3.2*dt);g=near(pos);if(g.gap<2&&ride.T>1.6)pos=add(pos,g.n,2-g.gap)}
      collect(2.4);if(ride.T>big(8.5,9)||len(sub(f.goal,pos))<big(6,2.6))RIDES.bloom.tap()}},
  seesaw:{tip:()=>'Hold on!',go(){const{f}=ride;if(ride.T>.42){f.tilt=1;if(!dreaming)setTimeout(()=>{f.tilt=-1},700);note(180,.35,'sine',700,.28);release(safely(fling(f.pa.fwd(0,0),f.pa.nAt(0,0),big(10,5.2),big(10.5,6.4))),null)}}},
  tube:{tip(){const{f}=ride,w=f.way,s=i=>w[i].risk?'risky, +120':'safe, +40';return ride.s<w[0].d[f.fork]?`Tap a side! Left: ${s(0)}. Right: ${s(1)}`:''},
    tap(x){const{f}=ride;if(ride.s<f.way[0].d[f.fork]-.5){ride.side=x<innerWidth/2?0:1;ride.set=true;note(660,.1,'triangle',880,.12);ui()}},
    go(dt){const{f}=ride,w=f.way[ride.side],was=ride.s,k=w.d[f.fork];ride.s+=big(ride.s<k?11:15,ride.s<k?8:11)*dt;const[p,d]=along(w,ride.s);pos=p;ride.look=d;collect(1.7);if(was<k&&ride.s>=k){pop(w.risk?'Risky side!':'Safe side');ui()}
      if(ride.s>=w.d.at(-1)){const n=near(pos).n;gain((w.risk?120:40)*times(),'Slide tube'+xN());burst(pos,'#8ff0ff',14,6);release(safely(fling(flat(d,n),n,big(6,3),big(5,3.2))))}}},
  swim:{tip:()=>'Slide to steer. Tap to leap out!',tap(){burst(pos,'#e8f8ff',18,7);note(260,.3,'sine',1000,.2);squash=.6;release(swimLeap(),null)},
    go(dt){const{f}=ride;breath=max(0,breath-dt);ride.s=breath;ride.tilt=mix(ride.tilt||0,ride.steer,1-exp(-6*dt));let n=gNow.n||near(pos).n;ride.look=turn(flat(ride.look,n),n,ride.tilt*2.3*dt);
      const sp=big(5.6,4.8),p=add(pos,ride.look,sp*dt);ride.far+=sp*dt;
      if(W3){const[x,z]=coords(p);n=up3(x,z);const r=C.R+f.pond.y+.1;if(land(x,z)>f.pond.y-.15){pos=p;return release(fling(flat(ride.look,n),n,5,4.6))}pos=[n[0]*r,n[1]*r-C.R,n[2]*r]}
      else{const q=PL[f.planet];n=nrm(sub(p,q.c));pos=add(q.c,n,q.r+.12);if(ride.far>2*PI*q.r&&!used.has(f.id+'lap'))gadget(f.id+'lap',80,'Round the world!')}
      if(random()<.35)burst(add(pos,ride.look,-.8),'#e8f8ff',1,2.5);
      const s=floor(ride.T);if(s>ride.sec){ride.sec=s;gain(10*times(),'Swim'+xN());note(660,.08,'sine',760,.08)} // every second in the water pays, times the combo
      f.spots.forEach((b,k)=>{if(!used.has(f.id+'b'+k)&&len(sub(pos,b.p))<1.5){bump[f.id+'b'+k]=1;breath=min(8,breath+1.5);burst(b.p,ROLE.bounce,9,5);gadget(f.id+'b'+k,20,'Tennis ball');const d=flat(sub(pos,b.p),n);ride.look=flat(add(ride.look,d,.9),n)}});collect(1.7);
      gNow=near(pos);for(const w of FE)if(w.foe=='whirl'&&!used.has(w.id)){const d=len(sub(pos,w.pa.pt(0,0)));if(d<w.r)return board(w);if(d<w.r+2.4)ride.look=flat(lerp(ride.look,nrm(sub(w.pa.pt(0,0),pos)),1.4*dt),n)} // whirlpools tug before they grab
      const q=caught(pos,gNow,-1,t);if(q&&q.t!='swim')return board(q); // swim into a belt, the bug or the stones and off you go
      if(breath<=0){pop('Out of breath!');note(300,.4,'sine',120,.14);if(W3){let[x,z]=coords(pos);const[a,b]=f.pond.o,l=hypot(x-a,z-b)||1;for(let i=0;i<60&&land(x,z)<f.pond.y+.15;i++){x+=(x-a)/l*.5;z+=(z-b)/l*.5}pos=surfAt(clamp(x,-29,29),z,R)}else pos=add(PL[f.planet].c,n,PL[f.planet].r+R);
        vel=[0,0,0];ride=null;gNow=near(pos);nup=gNow.n;set('settle')}}},
  // grabbed: shaken about, then thrown any old way. Four quick taps and you slip free
  foe:{tip:()=>'Tap fast to wriggle free!',tap(){ride.taps++;squash=.7;note(500+ride.taps*90,.07,'square',700+ride.taps*90,.07);if(ride.taps>=4){pop('Wriggled free!');note(700,.2,'triangle',1400,.18);const n=near(pos).n;release(safely(fling(heading(pos,n),n,big(6,3.4),big(6.5,4.4))))}},
    go(dt){const{f}=ride,h=foeAt(f),n=near(h).n,k=sst(0,.3,ride.T),s=flat(cu,n);pos=add(add(lerp(ride.from,h,k),turn(flat([0,0,1],n),n,ride.T*(f.foe=='whirl'?11:24)),k*(f.foe=='whirl'?1.3:.35)),n,k*.25*sin(ride.T*31));ride.look=turn(flat([1,0,0],n),n,ride.T*9);
      if(ride.T>1.5){const a=random()*2*PI;chain=0;gain(-40,f.foe=='whirl'?'Rinsed off!':`${FOE[f.foe]} throw!`);note(240,.5,'sawtooth',60,.14);release(safely(fling(turn(flat([0,0,-1],n),n,a),n,big(8+random()*4,4+random()*2),big(8.5,5.6))))}}},
  posts:{tip:()=>'Rattle, rattle!',go(dt){const{f}=ride,p=f.pa,q=f.at3[ride.to],dx=q[0]-ride.p0[0],dy=q[1]-ride.p0[1],l=hypot(dx,dy)||1,e=[q[0]-dx/l*(f.pr+R),q[1]-dy/l*(f.pr+R)],u=clamp(ride.T/ride.leg,0,1);pos=p.pt(mix(ride.p0[0],e[0],u),mix(ride.p0[1],e[1],u),R+.35+sin(u*PI)*.35);
      if(u>=1){bump[f.id+ride.to]=1;combo();gain(10*chain,'Ping!'+xN());note(pitch(ride.n*2),.16,'square',pitch(ride.n*2)*1.3,.09);burst(pos,['#ff4f8b','#ffd23c','#1fe0d0'][ride.to],7,5);ride.n++;ride.left--;
        if(ride.left<=0){const n=p.nAt(0,0),o=flat(sub(pos,p.pt(...q)),n);return release(safely(fling(nrm(add(o,ride.look,1.2)),n,big(8,4),big(5.5,3.6))))}
        ride.p0=e;ride.to=(ride.to+1+(random()<.5?1:0))%3;ride.leg=max(.13,.3-ride.n*.045);ride.T=0}}}
};
function linkBelt(n,s){ride={f:n,k:'belt',T:0,s,u:0,look:n.pa.fwd(0,0),links:(ride.links||0)+1};bump[n.id]=1;gadget(n.id,40,`Belt link ${ride.links}`);squash=.5;ui()}
function rideStep(dt){if(looking||!ride)return;ride.T+=dt;const r=ride;RIDES[r.k].go(dt);if(ride==r){gNow=near(pos);if(r.k!='foe')cdir=nrm(ez(cdir,ride.look,3,dt))}}
// score rings: land or stop inside to multiply everything this shot has earned
function ringCheck(){const g=near(pos);for(const f of FE)if(f.t=='rings'&&!used.has(f.id)&&f.pa.ok(g)&&g.gap<R+1){const d=hypot(...f.pa.inv(g))/f.r;if(d<1){used.add(f.id);const n=d<.34?5:d<.67?3:2,b=clamp(shotPts*(n-1),25*n,600);combo();bump[f.id]=1;gain(b,n==5?'Bullseye ×5!':`Food bowl ×${n}`);for(let k=0;k<n;k++)note(pitch(k*2),.2,'triangle',pitch(k*2)*1.5,.14,k*.07);burst(pos,n==5?'#1fe0d0':'#ffd23c',10+n*3,8)}}}
function chimeCheck(g){for(const f of FE)if(f.t=='chimes'&&f.pa.ok(g)&&g.gap<3){const[u,w]=f.pa.inv(g);if(abs(u)<1.35)for(let k=0;k<f.n;k++){const id=f.id+'c'+k;if(!used.has(id)&&abs(w-f.w0-k*f.gap)<f.gap*.55){used.add(id);bump[id]=1;chain++;gain(15*chain,'Chime'+xN());note(pitch(k*2),.5,'sine',pitch(k*2),.2);note(pitch(k*2)*2,.4,'sine',pitch(k*2)*2,.07);burst(f.pa.pt(0,f.w0+k*f.gap,1.4),'#ffffff',5,4);
  let all=true;for(let j=0;j<f.n;j++)all&&=used.has(f.id+'c'+j);if(all)gain(40*chain,'Full chime!'+xN())}}}}
function collect(rad){if(GEAR.length)chase(rad);DEW.forEach((c,i)=>{if(!taken.has(i)&&len(sub(pos,c))<rad){taken.add(i);gain(10*times(),'');note(pitch(dewRun++)*2,.14,'sine',pitch(dewRun)*2,.12);burst(c,'#ffe45c',5,3)}});
  ITEMS.forEach((q,i)=>{if(!taken.has(PICK+i)&&len(sub(pos,q.p))<rad+.7){taken.add(PICK+i);const p=P[cur];q.t=='jet'?p.jets=min(9,p.jets+1):q.t=='grip'?p.grips=min(9,p.grips+1):q.t=='shot'?p.shots++:p.bag[BAG.indexOf(q.t)]++;pop((q.t=='shot'?'':'+1 ')+ITEMN[q.t]+'!');[0,4,9].forEach((k,j)=>note(660*2**(k/12),.16,'triangle',660*2**(k/12),.16,j*.07));burst(q.p,'#ffffff',18,6);ui()}})}

/* ---------- how the features look ---------- */
const TINT={score:['#25e2da','#5cece6','#25e2da','#8ff5f0','#25e2da'].map(hex)};
function bakeFeats(){
  const w=new Mesh();let safeSkin=null,riskSkin=null;
  const quad=(a,b,c,d,n0,k)=>{const n=n0.map(v=>v*2),o=[a,b,c,d].map(p=>w.vert(p,n,k));w.i.push(o[0],o[1],o[2],o[0],o[2],o[3])};
  // the dark plate with a white rim that every item stands on
  const plate=(a,u,v,r,y=.05)=>{const E=[0,.55,.86,.86,1,1.06],K=[ROLE.bed,ROLE.bed,ROLE.white,ROLE.white,ROLE.ink].map(hex);for(let k=0;k<5;k++)for(let i=0;i<30;i++){const p=(e,j)=>a.pt(u+cos(j/30*2*PI)*e*r,v+sin(j/30*2*PI)*e*r,k==4?y-.02:y);quad(p(E[k],i),p(E[k+1],i),p(E[k+1],i+1),p(E[k],i+1),a.nAt(u,v),K[k])}};
  for(const j of C.jelly){const[a,r]=W3?[patch([j[0],j[1]]),j[2]]:[patch([j[0],j[1]]),j[2]];plate(a,0,0,r*1.42)}
  for(const s of LIFT)plate(patch([s.x,s.z]),0,0,2.5);
  for(const f of FE){const a=f.pa;
    if(f.t=='rings'){const K=[ROLE.move,ROLE.ink,ROLE.white,ROLE.ink,ROLE.score,ROLE.ink,ROLE.white].map(hex),E=[0,.31,.355,.64,.685,.96,1.03,1.09];for(let k=0;k<7;k++)for(let i=0;i<40;i++){const p=(r,j)=>a.pt(cos(j/40*2*PI)*r*f.r,sin(j/40*2*PI)*r*f.r,.09);quad(p(E[k],i),p(E[k+1],i),p(E[k+1],i+1),p(E[k],i+1),a.nAt(0,0),K[k])}
      for(let i=0;i<40;i++){const p=(j,h,r)=>a.pt(cos(j/40*2*PI)*r*f.r,sin(j/40*2*PI)*r*f.r,h),hh=big(.5,.26),c=hex(ROLE.score);quad(p(i,.05,1.12),p(i,hh,1.09),p(i+1,hh,1.09),p(i+1,.05,1.12),a.nAt(0,0),c);quad(p(i,hh,1.09),p(i,hh,1.03),p(i+1,hh,1.03),p(i+1,hh,1.09),a.nAt(0,0),hex('#ffffff'));quad(p(i,hh,1.03),p(i,.1,1),p(i+1,.1,1),p(i+1,hh,1.03),a.nAt(0,0),c)} // a rim, so it reads as a food bowl
      for(let i=0;i<22;i++){const g=i*2.4,r=f.r*(.38+(i%4)*.045+(i%3?0:.36));w.ball(M(a.frame(cos(g)*r,sin(g)*r,.16),S(big(.2,.1))),i%2?'#a8744c':'#8f5f3e',6,4)}}
    if(f.t=='belt'){const W0=f.wide,rows=[[-1.42,-1.3,ROLE.ink,.1],[-1.3,-1.06,ROLE.white,.3],[-1.06,1.06,ROLE.bed,.16],[1.06,1.3,ROLE.white,.3],[1.3,1.42,ROLE.ink,.1]];
      for(let s=0;s<f.len;s+=.5){const e=min(f.len,s+.5);for(const[x,y,c,h]of rows)quad(a.pt(x*W0,s,h),a.pt(y*W0,s,h),a.pt(y*W0,e,h),a.pt(x*W0,e,h),a.nAt(0,s),hex(c));
        for(const x of[-1.3,-1.06,1.06,1.3]){const n=a.nAt(0,s);quad(a.pt(x*W0,s,.06),a.pt(x*W0,s,.3),a.pt(x*W0,e,.3),a.pt(x*W0,e,.06),n,hex(ROLE.white))}}
      for(let s=.4;s<f.len;s+=big(2.6,1.7))for(const x of[-1.18,1.18]){const m=a.frame(x*W0,s,.25);w.lathe(M(m,S(big(.2,.13),big(.42,.26),big(.2,.13))),[[1,0],[1,.6],[1,.6],[0,1.1]],[ROLE.ink,ROLE.ink,ROLE.move,ROLE.move],7)} // yellow-capped posts mark the edge from far away
      if(f.esc)for(let s=0;s<f.len;s+=1){const e=min(f.len,s+1),N=a.nAt(0,s).map(v=>-v),q=(u,w,h)=>a.pt(u*W0,w,h);quad(q(-1.36,s,-.42),q(1.36,s,-.42),q(1.36,e,-.42),q(-1.36,e,-.42),N,hex('#2b1f6b'));for(const x of[-1.38,1.38])quad(q(x,s,-.42),q(x,s,.24),q(x,e,.24),q(x,e,-.42),a.nAt(0,s),hex(ROLE.move))
        if(s%5==2){const[x,z]=coords(a.pt(0,s)),y=len(add(a.pt(0,s),[0,C.R,0]))-C.R-.4-land(x,z);if(y>1.5)w.lathe(M(frame(surfAt(x,z),SF,up3(x,z)),S(.24,y,.24)),[[1.7,0],[1,.06],[1,1]],['#4a3f86','#4a3f86','#6a5fb0'],7)}}
      if(W3&&!f.esc)for(let s=0;s<f.len;s+=3){const[x,z]=coords(a.pt(0,s));if(inPond(x,z)&&land(x,z)<dryAt(x,z)-.05)for(const e of[-1.5,1.5])w.ball(M(a.frame(e*W0,s,-.05),S(.55,.42,.75)),'#ffffff',9,6)}} // floats where it crosses water
    if(f.t=='taxi'){for(let s=1.6;s<=f.len-1.6;s+=1.4)if(!W3||!inPond(...a.xz(0,s)))w.lathe(M(a.frame(0,s,.02),S(.3)),[[1.25,0],[1.25,.1],[.85,.2],[0,.24]],[ROLE.ink,ROLE.ink,ROLE.move,ROLE.move],8);for(const s of[0,f.len])plate(a,0,s,big(1.7,1.05))}
    if(f.t=='chimes'){const x=big(1,.62),s0=f.w0-f.gap*.7,s1=f.w0+(f.n-.3)*f.gap;for(let s=s0;s<s1-.01;s+=.5){const e=min(s1,s+.5);for(const[p,q,c]of[[-1.25,-1.05,ROLE.white],[-1.05,1.05,ROLE.bed],[1.05,1.25,ROLE.white]])quad(a.pt(p*x,s,.07),a.pt(q*x,s,.07),a.pt(q*x,e,.07),a.pt(p*x,e,.07),a.nAt(0,s),hex(c))}}
    if(f.t=='domino')plate(a,0,-1.5,1.5);
    if(f.t=='disc')plate(a,0,0,f.r*1.2,.03);
    if(f.t=='bloom'){plate(a,0,0,big(1.8,1.35));w.lathe(M(a.frame(0,0),S(.2,1.3,.2)),[[1.3,0],[.8,1]],'#ffffff',7);for(const s of[-1,1])w.ball(M(a.frame(0,0,.3),RZ(s*.9),T(0,.8,0),S(.3,.8,.12)),ROLE.move,7,5)}
    if(f.t=='foe'){const N=28,wd=big(.34,.2);for(let i=0;i<N;i+=1){const p=(r,j)=>a.pt(cos(j/N*2*PI)*r,sin(j/N*2*PI)*r,.1);quad(p(f.r-wd,i),p(f.r,i),p(f.r,i+1),p(f.r-wd,i+1),a.nAt(0,0),hex(i%2?ROLE.danger:'#ffffff'))}if(f.foe!='whirl')plate(a,0,0,big(1.3,.9),.06)} // red and white ring: keep out
    if(f.t=='seesaw'){plate(a,0,0,f.L*.42);w.lathe(M(a.frame(0,0,.02),S(.8,.75,1)),[[1,0],[.3,1],[0,1]],['#ffffff','#ffffff','#ffffff'],4)}
    if(f.t=='posts'){plate(a,0,0,big(3.4,2));for(const[x,y]of f.at3)w.lathe(M(a.frame(x,y,0),S(f.pr)),[[1.1,0],[1,.25],[.5,.45],[.5,1.1],[.5,1.1],[.5,1.6],[.5,1.6],[.5,2.3]],['#ffffff','#ffffff','#ffffff','#ffffff',ROLE.bounce,ROLE.bounce,'#ffffff','#ffffff'],12)}
    if(f.t=='tube'){plate(a,0,0,big(2.2,1.6));const r=big(1.2,1);f.way.forEach((q,i)=>{const from=i?f.fork-1:0,pts=q.pts.slice(from);for(let k=0;k<pts.length-1;k+=2){const stem=i==0&&k<f.fork,sk=!stem&&q.risk?(riskSkin??=new Mesh()):(safeSkin??=new Mesh());sk.tag(lerp(pts[k],pts[min(pts.length-1,k+2)],.5),r*1.3);sk.tube([pts[k],pts[min(pts.length-1,k+2)]],r,'#ffffff',11)}
        for(let k=0;k<pts.length;k+=5){const d=nrm(sub(pts[min(pts.length-1,k+1)],pts[max(0,k-1)])),end=k==0&&i==0||k+5>=pts.length,stem=i==0&&k<f.fork;w.tag(pts[k],r*1.2);w.hoop(M(facing(pts[k],d),RX(PI/2)),r*1.05,big(.13,.1)*(end?2.1:1),end?[ROLE.move,ROLE.ink]:q.risk&&!stem?ROLE.danger:'#ffffff',end?18:14,5)}});w.tag()}
  }
  chunks.push({...up(w,false),glow:.1});if(safeSkin)waters.push({...up(safeSkin,false),glow:.16,tint:[.62,.82,1,.34]});if(riskSkin)waters.push({...up(riskSkin,false),glow:.16,tint:[1,.42,.34,.38]})}
function drawFeats(put,item,one){
  const arrow=[...hex(ROLE.move),1],shut=[.42,.4,.56,1],g1=1+zoom*.5;
  for(const f of FE){const a=f.pa,on=ride?.f==f,w=wob(f.id);
    if(f.t=='foe'){const h=foeAt(f),n=a.nAt(0,0),spent=used.has(f.id)&&!on,q=!on?0:sst(0,.3,ride.T),face=flat(sub(on&&ride.from||eye,h),n),sz=big(1.25,.9);
      if(f.foe=='whirl'){for(let k=0;k<3;k++)put(gSwirl,M(a.frame(0,0,.12+k*.02),RY(t*(on?7:2.6)+k*2.1),S(f.r*(.3-.07*k))),spent?[.7,.8,.9,1]:one,.4);put(gWave,M(a.frame(0,0,.14),S(f.r*(1-(t*.5)%1))),[1,.6,.5,1],.6);const h=a.pt(0,0,.1);item(gTub,M(frame(add(h,n,sin(t*1.7+f.i)*.08),face,n),RZ(sin(t*1.3)*.05+(on?sin(t*30)*.1:0)),S(big(.95,.7)*(1+(bump[f.id]||0)*.2))),spent?[.7,.78,.88,1]:one,.12,.5);for(let k=0;k<5;k++){const u=(t*.5+k/5)%1,q=k*2.4+t;put(gLow,M(T(...add(add(h,turn(face,n,q),big(1.1,.8)*(.4+u)),n,.8+u*2.2)),S(.16*(1-u)+.04)),[1,1,1,1],.7)}}
      else item(f.foe=='cloud'?gCloud:f.foe=='snap'?gSnap:gRock,M(frame(add(f.foe=='snap'?a.pt(0,0,0):h,n,f.foe=='snap'?0:sin(t*1.6+f.i)*.25+(f.foe=='cloud'?big(2.5,1.7)-q*.3:-q*1.5)),f.foe=='snap'?flat(sub(eye,h),n):face,n),RZ(on?sin(t*40)*.18:sin(t*2+f.i)*.07),S(sz*(1+q*.25+(bump[f.id]||0)*.2)*(spent?.8:1))),spent?[.7,.68,.78,1]:one,.14,.3);
      if(f.foe=='cloud'&&!spent&&(on||sin(t*3.1+f.i*2)>.93))put(gBolt,M(frame(add(h,n,big(1.6,1)),face,n),S(big(1,.7))),one,1)}
    else if(f.t=='swim'){f.spots.forEach((b,k)=>{const w=bump[f.id+'b'+k]||0;item(gBuoy,M(frame(add(b.p,b.n,sin(t*1.7+k*2)*.1),SF,b.n),RZ(sin(t*1.3+k)*.12+sin((1-w)*20)*w*.4),S(big(1,.8)*(1+w*.3))),used.has(f.id+'b'+k)?[.62,.6,.72,1]:one,.16,.6)});if(on){const n=near(pos).n;for(let k=0;k<2;k++){const u=(t*.9+k*.5)%1;put(gWave,M(frame(add(pos,n,.02),SF,n),S(.8+u*2.2,.5,.8+u*2.2)),[.85,.96,1,1],.6*(1-u))}}}
    else if(f.t=='rings'){const q=(t*.45+f.i*.3)%1;put(gWave,M(a.frame(0,0,.15),S(f.r*(1.1+q*.28),1,f.r*(1.1+q*.28))),[1,1,1,1],.7);if(bump[f.id])put(gWave,M(a.frame(0,0,.4+(1-bump[f.id])*2.4),S(f.r*(1+(1-bump[f.id])*.5))),[...hex(ROLE.move),1],1)}
    else if(f.t=='belt'){const open=!(f.fed?.out.length>1)||f.fed.out[f.fed.sel]==f,step=big(1.7,1.15);for(let k=0,n=floor(f.len/step);k<n;k++){const s=(k*step+(open?t*f.sp*.7:0))%(n*step);put(gChev,M(a.frame(0,s,.2),S(f.wide*1.25)),open?arrow:shut,open?.75:0)}
      f.leaps.forEach((l,j)=>{if(!l)return;const ok=f.sel==j||f.out.length<2,L=l.d.at(-1),n=floor(L/2.2);for(let k=0;k<n;k++){const[p,d]=along(l,((k+(ok?t*2.4:0)%1)*L/n)%L);put(gChev,M(facing(p,d,cu),S(1.15)),ok?arrow:shut,ok?.9:.05)}});
      if(f.out.length>1){const n=f.out[f.sel],l=f.leaps[f.sel],e=f.pa.pt(big(2.6,1.7),f.len-.4,0),N=a.nAt(0,f.len),to=l?l.pts[14]:n.pa.pt(0,min(5,n.len)),b=bump['s'+f.id]||0;f.face=nrm(lerp(f.face||a.fwd(0,f.len),flat(sub(to,e),N),.16));item(gSign,M(frame(e,f.face,N),S(big(1.25,.8)*(1+b*.35))),one,.3,.4)}}
    else if(f.t=='disc')item(gDisc,M(a.frame(0,0,.08),RY(on?-ride.a:-t*1.2),S(f.r,f.r*.8,f.r)),one,.12,.5);
    else if(f.t=='taxi'){const[s,d]=on?[ride.s,1]:taxiS(f,t),b=abs(sin(t*(on?12:6)))*.09,m=M(a.frame(0,s,.42+b,d>0?0:PI),S(big(1.05,.82)));item(gBug,m,one,.1,.6);for(const x of[-1,1])for(let k=-1;k<2;k++)put(gLeg,M(m,T(x*.62,.32,k*.7+.05),RY(x>0?sin(t*(on?16:8)+k*2)*.4:PI+sin(t*(on?16:8)+k*2+2)*.4)))}
    else if(f.t=='chimes')for(let k=0;k<f.n;k++){const id=f.id+'c'+k,b=bump[id]||0,rung=used.has(id);item(gChime,M(a.frame(0,f.w0+k*f.gap,0),RZ(sin((1-b)*26)*b*.25),S(big(1.05,.74)*(1+b*.2))),b>.02||rung?[1,.88,.24,1]:[...TINT.score[k%5],1],b>.02?.5+b*.5:rung?.1:.32,1)}
    else if(f.t=='domino')for(let k=0;k<f.n;k++){const q=f.fall[k]==null?0:sst(0,.36,t-f.fall[k]),l=k==f.n-1;item(gSlab,M(a.frame(0,k*f.gap-.2,W3&&q>.5?.15:0),RX(-q*(l?1.5:1.36))),one,.08,.3)}
    else if(f.t=='bloom')item(gBloom,M(a.frame(0,0,1.25),RY(t*.3),S(w*(1.08+sin(t*2)*.05))),one,.14,.3);
    else if(f.t=='seesaw'){f.now=mix(f.now??-1,on?-1:f.tilt,.25);item(gPlank,M(a.frame(0,0,.74),RX(-f.now*.24),S(big(1.1,.8),1.2,f.L)),one,.1,.4)}
    else if(f.t=='posts')f.at3.forEach(([x,y],k)=>{const b=bump[f.id+k]||0;item(gPin,M(a.frame(x,y,f.pr*2.9),RY(t),S(f.pr*(1.3+b*.7))),one,.18+b*.8,.9)})}
  ITEMS.forEach((q,i)=>{if(taken.has(PICK+i)||state=='title')return;item(gGet[q.t],M(frame(add(q.p,q.n,sin(t*2+i)*.12),SF,q.n),RY(t*1.3+i),S(big(1.05,.85))),one,.22,.5);glass.push([gBub,M(T(...add(q.p,q.n,sin(t*2+i)*.12)),S(big(1.2,.98))),[1,1,1,.16],.2,2.4])});
  if(!W3)PL.forEach(q=>{if(q.water)glass.push([gBub,M(T(...q.c),S(q.r*(1.012+.006*sin(t*1.4)))),[.55,.85,1,.26],.16,2.2])});
  if(ride?.k=='bloom')glass.push([gBub,M(T(...pos),S(1.55*(1+sin(t*5)*.03))),[.85,.97,1,.22],.2,2.4]);
}

