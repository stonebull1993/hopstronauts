/* ---------- drawing ---------- */
let W=0,Hh=0,PVm=I(),glass=[],ghost=[],LS=I(),tickN=0,stat={draws:0,tris:0};
const ez=(a,b,k,dt)=>lerp(a,b,1-exp(-k*dt)),LIVE=['aim','fly','dish','ride','settle','lost'];
// The dog must stay in view. sight: how much of the line from the dog to a camera spot is clear of the ground, 1 = all of it. Scenery does not count: it leaves the picture
function sight(a,b){
  for(let i=1;i<=8;i++){const h=near(lerp(a,b,i/8)).gap;if(h<(i==8?1.5:.3))return(i-1)/8}
  return 1}
const rate=g=>g<1?g:2;
// when the usual spot is blocked, try higher, then closer, then (unless aiming) round to the side. [distance, extra height, turn]
const SPOTS=[[1,0,0],[1,2.4,0],[.85,4,0],[.7,5.4,0],[.55,6.4,0],[1,9,0],[.45,9,0],[.95,1.5,.6],[.95,1.5,-.6],[.9,3.5,1.1],[.9,3.5,-1.1]];
let camOpt=0,clearT=0;
function seeFrog(e,l,u,aiming,dt,o=pos){const a=add(o,u,.7),b=sub(e,o),at1=([k,h,y])=>add(add(o,y?turn(b,u,y):b,k),u,h),N=aiming?7:SPOTS.length,s0=rate(sight(a,e));
  clearT=s0>=2?clearT+dt:0;if(camOpt>=N||clearT>.45)camOpt=0;let c=at1(SPOTS[camOpt]);
  if((camOpt?rate(sight(a,c)):s0)<2){let best=-1,k=0;for(let i=0;i<N;i++){const q=i?rate(sight(a,at1(SPOTS[i]))):s0;if(q>best+.02){best=q;k=i}if(q>=2)break}camOpt=k;c=at1(SPOTS[k])}
  if(SPOTS[camOpt][2])l=add(o,turn(sub(l,o),u,SPOTS[camOpt][2])); // went round to the side: look from there too
  // turn the lens until the frog sits comfortably inside the picture
  const f=add(o,u,.3),top=innerWidth<innerHeight?.36:.27,off=q=>Math.acos(clamp(dot(nrm(sub(q,c)),nrm(sub(f,c))),-1,1));for(let i=0;i<12&&off(l)>top;i++)l=lerp(l,f,.2);
  return[c,l]}
// Follow: ride along the planned arc. At the far end the camera settles behind the landing and looks at it, and at the near end it is the usual view of the dog.
// The arc is worked out afresh as the sliders move, so the view moves with it
function rideArc(dt,e0,l0,u0){const o=ahead.o,N=o.length-1;if(follow.auto){follow.v=calm?1:min(1,follow.v+dt/clamp(N/115,.8,2.4));follow.u=sst(0,1,follow.v);if(follow.v>=1)follow.auto=false}const f=follow.u;
  const way=i=>sub(o[min(N,i+3)],o[max(0,i-3)]),upAt=p=>{const g=near(p);return W3||g.gap<6?g.n:nrm(add(g.n,[0,1,0],(g.gap-6)*.3))};
  const i=Math.round(f*N),q=o[i],dq=nrm(way(i)),nq=upAt(q);let E=add(add(q,dq,-8),nq,3.2),L=add(q,dq,5),U=nq;focus=f<1?q:ahead.p;
  if(f<.12){const w=sst(0,.12,f);E=lerp(e0,E,w);L=lerp(l0,L,w);U=nrm(lerp(u0,U,w))}
  if(f<.8)return[E,L,U,9];
  const p=ahead.p,n=ahead.n||upAt(p),d=flat(way(N),n),r=ahead.rest?min(16,len(sub(ahead.rest.p,p))):['jelly','push','hoop'].includes(ahead.kind)?9:3; // back off for the little hops that follow, or for something big
  const[e1,l1]=seeFrog(add(add(p,d,-(8+r*.5)),n,5+r*.35),add(p,d,ahead.rest?r*.45:0),n,true,dt,p),w=sst(.8,1,f);return[lerp(E,e1,w),lerp(L,l1,w),nrm(lerp(U,n,w)),mix(9,5,w)]}
const following=()=>state=='aim'&&!!follow&&!looking&&ahead?.o.length>8;
function camera(dt){
  let e,l,u=SN,k=4;
  if(state=='title'){const c=fresh(),f=turn(SF,SN,.42+(calm?0:sin(t*.35)*.3));e=add(add(c,f,6.6),SN,1.2);l=add(c,SN,(stageRoom>.36?.5:.86)-(.5-stageMid)*8.56);if(innerWidth>innerHeight)l=add(add(c,SN,.7),crs(f,SN),-3.1);k=3}
  else if(state=='pass'||state=='result'){const c=pos,n=near(c).n,f=turn(heading(c,n),n,.4+(calm?0:sin(t*.35)*.3));e=add(add(c,f,6.5),n,2);l=add(c,n,-1.5);u=n;k=3}
  else if(state=='intro'){const v=sst(0,5.6,stateT),p=lerp(HP,SP,v),n=W3?near(p).n:[0,1,0],d=flat(sub(HP,SP),n),q=W3?surfAt(...coords(p)):p;
    e=add(add(add(q,d,-13),n,9+(W3?7:11)*sin(v*PI)),crs(d,n),9*sin(v*PI*2));l=add(add(q,d,3),n,2);u=n;k=stateT<.05?99:5}
  else if(state=='sink'){const f=turn(flat([0,0,1],HN),HN,stateT*.8);e=add(add(HP,f,8),HN,4.5);l=add(HP,HN,.8);u=HN;k=3}
  else if(state=='aim'){const f=turn(bdir,nup,yaw);cdir=f;const K=W3?0:sst(.1,.8,-dot(nrm(sub(HP,pos)),nup)); // K: on the underside of a planet the course is below the horizon, so rise up and look down past the edge
    e=add(add(pos,f,-8.5-2.5*K),nup,(W3?4.8:4.2)+15*K);l=add(add(pos,f,7),nup,(W3?1.6:.8)-7*K);u=nup;k=6;
    if(aimPow()&&ahead&&set_.guide=='full'){aimAt=aimAt?ez(aimAt,ahead.p,5,dt):[...ahead.p];const D=min(W3?60:46,len(sub(aimAt,pos))),w=min(1,D/12)*.5; // back off until the landing fits
      e=add(add(pos,f,-8.5-D*(W3?.12:.2)),nup,max(4.2+D*(W3?.3:.36),4.2+15*K));l=lerp(l,add(pos,sub(aimAt,pos),.55),w);k=5}else aimAt=null;if(following()){if(follow.u<.12)[e,l]=seeFrog(e,l,u,true,dt);[e,l,u,k]=rideArc(dt,e,l,u)}}
  else{const g=gNow.n?gNow:near(pos);if(state=='fly'&&len(vel)>3)cdir=nrm(ez(cdir,nrm(vel),2.6,dt));u=W3||g.gap<5?g.n:nrm(add(g.n,[0,1,0],(g.gap-5)*.3));
    const d=state=='dish'||state=='ride',b=W3&&!d?nrm(add(flat(cdir,u).map(v=>v*1.6),cdir)):cdir;e=add(add(pos,b,d?-12:-10.5),cu,state=='ride'?5.2:d?4:4.4);l=add(pos,b,6);k=7;if(ride?.k=='foe'){e=add(add(pos,flat(b,u),big(-13,-9)),u,big(4.5,3.5));l=add(pos,u,.6)}}
  if(!['title','intro','sink'].includes(state)&&!(state=='result'&&P[cur]?.cup)&&zoom<.6&&!following())[e,l]=seeFrog(e,l,u,state=='aim',dt);
  zoom=mix(zoom,LIVE.includes(state)?zt:0,1-exp(-9*dt));
  mzS=mix(mzS,mz,1-exp(-10*dt));panS=ez(panS,pan,14,dt);
  if(zoom>.002){const z=sst(0,1,zoom),pt=innerWidth<innerHeight,x=panS[0],zz=panS[1],D=mapSize(mzS)/tanHalf(); // straight above the part being looked at, with the hatch end up
    let dir;if(W3){const q=zz+(pt?5:-3),n=up3(x,q);mapC=[n[0]*(C.R-5*mzS),n[1]*(C.R-5*mzS)-C.R,n[2]*(C.R-5*mzS)];dir=nrm(add(n,[0,0,1],.2))}else{mapC=[x,2,C.map.c[2]-(pt?0:5)+zz];dir=nrm([0,mapSide,.42])}
    e=lerp(e,add(mapC,dir,D),z);l=lerp(l,mapC,z);u=nrm(lerp(u,[0,0,-1],z));k=mix(k,12,z)}
  if(zoom<.1){const g=near(e);if(g.gap<1.6)e=add(e,g.n,1.6-g.gap)}
  if(len(sub(eye,e))>(state=='title'?14:55)&&zoom<.05){eye=e;at=l;cu=u} // a long way off: cut straight there instead of flying through the planet
  eye=ez(eye,e,k,dt);at=ez(at,l,k*1.3,dt);if(jolt>0)at=add(at,cu,sin(t*70)*jolt*.9);cu=nrm(add(ez(cu,u,state=='intro'?20:3.2,dt),[.0007,0,.0003]));
  if(zoom<.1){const g=near(eye),gp=C.blocks&&W3?g.gap+land(g.x,g.z)-street(g.x,g.z):g.gap;if(gp<1.3)eye=add(eye,g.n,1.3-gp)} // never under the ground, not even on the way
  const pt=innerWidth<innerHeight;lift1=mix(lift1,zoom>.3?0:state=='aim'?(pt?.3:.1):LIVE.includes(state)?.06:0,1-exp(-5*dt))}
let lift1=0; // slides the whole picture up a little, so the frog clears the controls
// while following, the thing being looked at is the landing. Whatever it lands on must stay in the picture, so the clear view stops a little short of it
const frogAt=()=>following()&&focus?add(focus,nrm(sub(eye,focus)),min(2.5,len(sub(eye,focus))*.4)):state=='sink'||state=='result'&&P[cur]?.cup?add(HP,HN,1.6):state=='title'?add(SP,SN,1.2):add(pos,cu,.3);
// a clear view, for moving things: 1 = draw it, 0 = it stands between the lens and the dog, or against the lens. Same rule as CLEAR in render.js.
// What the dog is standing on, or being shaken by, stays
function outOfView(g,m,f,d,L){const k=hypot(m[0],m[1],m[2]),r=g.r*.8*max(k,hypot(m[4],m[5],m[6])),c=g.c,p=[0,1,2].map(e=>m[e]*c[0]+m[4+e]*c[1]+m[8+e]*c[2]+m[12+e]),v=sub(p,eye),a=dot(v,d),o=sub(p,f),l=len(o);
  if(l<r+.6&&dot(o,cu)<.2||ride?.k=='foe'&&l<5)return 1;
  return max(sst(r+.35,r+1.5,len(add(v,d,-clamp(a,0,L)))),sst(L+.35*r,L+r,a))}
// a building in the way goes too, unless the dog is on its roof
function boxed(b,f){const[X,Z]=coords(f);if(X>b[0]&&X<b[1]&&Z>b[2]&&Z<b[3])return false;for(let i=0;i<14;i++){const p=lerp(eye,f,i/14),[x,z]=coords(p);if(x>b[0]-.5&&x<b[1]+.5&&z>b[2]-.5&&z<b[3]+.5&&hypot(p[0],p[1]+C.R,p[2])-C.R<b[4]+.4)return true}return false}
const tanHalf=()=>Math.tan((innerWidth<innerHeight?1.15:.9)/2);
// half the height, in metres, that the map view shows
function mapSize(f=mz){const pt=innerWidth<innerHeight,m=C.map;return max(m.w/(innerWidth/innerHeight),m.l)*(pt?1.27:1.32)*f}
let mapC=[0,0,-37],mzS=1,panS=[0,0];
const wob=id=>{const b=bump[id]||0;return 1+sin((1-b)*22)*b*.22};
const facing=(p,d,n=[0,1,0])=>{d=nrm(d);const x=nrm(crs(d,abs(dot(d,n))>.97?[1,0,0]:n)),y=crs(x,d);return[...x,0,...y,0,-d[0],-d[1],-d[2],0,...p,1]};
const underfoot=p=>{const g=near(p);return W3?slope(g.x,g.z):g.n};
function list(){ // [mesh, matrix, tint, glow, gloss]
  const o=[],one=[1,1,1,1],put=(g,m,c=one,gw=0,gs=0)=>o.push([g,m,c,gw,gs]),item=(g,m,c=one,gw=0,gs=0)=>o.push([g,m,c,gw,gs,1]);glass=[];ghost=[]; // items get an outline, everything else does not
  const alone=state=='title'?(page!='match'||count<2)&&!lobby:solo()||quest,crewAt=i=>state=='title'?page=='gallery'?galK:set_.roos[i]:crew[i],hopper=(i,m,fly,flame,mood)=>{const d=dress(crewAt(i),alone?-1:i,fly);put(d.body,m,one,.05,.45);put(lookOf(crewAt(i),mood||idleLook(crewAt(i),i)),m,one,.06,.6);glass.push([d.glass,m,[1,1,1,.17],.12,2.2]);if(flame)for(const s of[-.24,.24])put(gLow,M(m,T(s,-.9,.6),S(.19,.6*flame,.19)),[1,.75,.2,1],1)};
  jellyAt.forEach((j,i)=>{const w=wob('j'+i)*(1+sin(t*2.2+i)*.03);item(gJelly,M(frame(j.p,[0,0,-1],j.n),S(j.r/sqrt(w),j.r*w,j.r/sqrt(w))),one,.12,.9)});
  DISH.forEach((c,i)=>{const on=state=='dish'&&dz.i==i,n=W3?near(c).n:[0,1,0],d=on?flingDir():turn(nrm(sub(HP,c)),n,sin(t*.9+i)*.5);item(gDish,M(facing(c,d,n),S(wob('d'+i))),one,.08,.6);
    if(on)for(let k=1;k<9;k++)put(gLow,M(T(...add(c,d,k*1.3+(t*3%1.3))),S(.2-.013*k)),[.3,.95,1,1],1)});
  RING.forEach((c,i)=>item(gRing,M(facing(c.p,sub(c.to,c.p)),RZ(t*.8),S(wob('r'+i)*hoopR()/2.1)),one,.2,.6));
  if(C.hole){put(gSph,M(T(...C.hole),S(1.25)),[.06,.02,.14,1]);put(gSwirl,M(T(...C.hole),RX(.5),RZ(.3),RY(t*1.6)),one,.5)}
  for(const s of LIFT){item(gVent,frame(s.p,SF,s.n));for(let i=0;i<22;i++){const u=(t*.8+i/22)%1,a=i*2.4+t,r=.3+u*1.5,f=frame(s.p,SF,s.n);put(gLow,M(f,T(cos(a)*r,.8+s.h*u,sin(a)*r),S(.22+.3*u)),[.85,.97,1,1],.55)}}
  if(!W3)PL.forEach((q,i)=>{if(q.push)for(let k=0;k<12;k++){const z=1-2*(k+.5)/12,a=k*2.4,s=sqrt(1-z*z),u=(t*.7+k*.37)%1;put(gLow,M(T(...add(q.c,[cos(a)*s,z,sin(a)*s],q.r*wob('p'+i)+.3+u*2.6)),S(.2*(1-u))),[1,.35,.6,1],.9)}
    if(q.light)for(let k=0;k<14;k++){const z=1-2*(k+.5)/14,a=k*2.4,s=sqrt(1-z*z),u=(t*.16+k*.37)%1;put(gLow,M(T(...add(q.c,[cos(a)*s,z,sin(a)*s],q.r+.2+u*3.4)),S(.13*sin(u*PI))),[1,1,1,1],.8)} // dust floats off a light planet
    if(q.heavy&&!C.sling)for(let k=0;k<3;k++){const u=1-(t*.45+k/3)%1;put(gWave,M(T(...q.c),RX(.5),RZ(k*1.1),S(q.r*(1.02+u*.38))),[.72,.66,1,1],.35*(1-u))} // rings sink into a heavy one
    if(q.sun)for(let k=0;k<2;k++)glass.push([gBub,M(T(...q.c),S(q.r*(1.1+.09*k+.02*sin(t*2+k)))),[1,.75-.2*k,.25,.2],1,0])});
  if(gravOn())PL.forEach((q,i)=>{const g=abs(q.g||C.G),n=lite?5:Math.round(clamp(g*q.r/6,5,17)),c=[...hex(q.push?'#ff4630':pullTint(g)),1],out=q.r+2+g*.34;
    for(let k=0;k<n;k++){const u=(t*(.08+g*.017)+k*.618)%1,r=q.push?mix(q.r,out,u):mix(out,q.r-.1,u*u),a=k*2.4+i,x=q.c[0]+cos(a)*r,z=q.c[2]+sin(a)*r;put(gLow,M(T(x,fieldY(x,z),z),S((.07+.11*u)*(1+zoom*1.4))),c,1)} // specks fall in, faster and thicker where the pull is strong. Striped planets push them out
    });
  if(C.sling)PL.forEach((q,i)=>{if(C.sling.includes(i)){const used_=used.has('s'+i),hot=hb.si===i&&state=='fly';for(let k=0;k<22;k++){const a=t*(hot?3:.9)+k/22*2*PI,r=q.r+2.6;put(gLow,M(T(q.c[0]+cos(a)*r,C.field+.05,q.c[2]+sin(a)*r),S((k%2?.13:.22)*(1+zoom*1.2))),used_?[.6,.5,.7,1]:k%2?one:[1,.3,.62,1],1)}}});
  DEW.forEach((c,i)=>{if(!taken.has(i)&&!(state=='title'&&len(sub(c,pos))<9))item(gStar,M(T(...add(c,cu,sin(t*2+i)*.12)),RY(t*1.6+i),S(.5)),one,.45,.8)});
  parts.forEach(p=>put(gLow,M(T(...p.p),S(p.s*min(1,p.l*2))),[...p.c,1],.35));
  {const m=frame(HP,SF,HN),up=W3?1.8:1;for(let i=0;i<8;i++){const u=(t*.22+i/8)%1,a=i*2.4+t;put(gLow,M(m,T(cos(a)*1.5,u*11*up,sin(a)*1.5),S(.15*sin(u*PI))),[.6,1,.95,1],1)}glass.push([gBeam,M(m,S(1,up,1)),[1,1,1,(W3?.26:.16)+.04*sin(t*3)],.8,0])}
  drawFeats(put,item,one);drawGear(put,item,one);
  if(!calm&&!lite&&state!='title'){ // a little life in the air: drifting pollen, snow or space dust, always near the camera
    const n=W3?C.pines?70:26:22,bx=W3?34:46,c=C.pines?[1,1,1,1]:W3?[1,.97,.82,1]:[.8,.82,1,1];for(let i=0;i<n;i++){const h=k=>(sin(i*12.9898+k*78.233)*43758.5453%1+1)%1,wr=(v,e)=>e+((v-e)%bx+bx*1.5)%bx-bx/2,fall=W3?(C.pines?2.2:.35):.2;
      put(gLow,M(T(wr(h(1)*bx+t*(C.wind?gust[0]*1.6:.7)+sin(t*.7+i)*.8,eye[0]),wr(h(2)*bx-t*fall*(.7+h(4)),eye[1]),wr(h(3)*bx+t*(C.wind?gust[1]*1.6:.3),eye[2])),S(C.pines?.07+.05*h(4):.05+.03*h(4))),c,.5)}}
  if(!W3){PL.forEach(q=>{if(!lite&&!q.sun&&!q.push)glass.push([gBub,M(T(...q.c),S(q.r*1.045)),[...hex(shade(q.k[2],.35)),.05],.12,1.05])}); // thin air around each planet
    const u=(t*.13)%1,k=floor(t*.13),a=(k*2.4)%6.28;if(u<.12&&!calm)for(let i=0;i<7;i++){const v=u/.12-i*.03;if(v>0)put(gLow,M(T(cos(a)*70-v*60,34+k%3*8-v*16,-60+sin(a)*50-v*20),S(.5-.06*i)),[1,1,1,1],1)}} // now and then, a shooting star
  else if(!C.pines)for(let i=0;i<3;i++){const a=t*.12+i*.5,p=add(surfAt(sin(a+i)*24,-10+cos(a)*40),[0,1,0],15+i*2),f=sin(t*7+i)*.45;for(const s of[-1,1])put(gLeg,M(T(...p),RY(-a),RZ(s>0?f:PI-f),S(1.1,.5,1)))} // birds
  P.forEach((p,i)=>{if(p.fly){const k=floor((t-p.fly.t0)*60);if(k<p.fly.path.length){hopper(i,M(facing(p.fly.path[max(0,k)],[sin(k*.2),0,cos(k*.2)],cu),RX(k*.16),S(R)),true);return}p.fly=null}
    if(i!=cur&&!p.cup&&!['title','result'].includes(state)&&len(sub(p.pos,fresh()))>.5){const n=underfoot(p.pos);hopper(i,M(frame(p.pos,heading(p.pos,n),n),S(R)))}});
  if(inTrick()&&state=='aim')trail.forEach((p,i)=>put(gLow,M(T(...p),S(.1*(1+zoom*2.2*mzS)+(i==trail.length-1?.2:0))),[1,.45,.72,1],.9)); // where the last try went
  if(following()&&focus&&follow.u<1)put(gLow,M(T(...focus),S(.34+sin(t*20)*.05)),[1,1,1,1],1);
  if(ahead&&(state=='fly'||state=='ride'||aimPow())){const half=set_.guide=='half',q=half?ahead.o.slice(0,ahead.o.length*.45|0):ahead.o,big=1+zoom*2.2*mzS,fl=state=='fly'||state=='ride',gapN=zoom>.5?14:7,col=hex(LAND[ahead.kind][1]);
    for(let i=fl?10:4,k=0;i<q.length;i+=gapN,k++){const hot=ahead.boost&&i>=ahead.boost,m=M(T(...q[i]),S((fl?.1:.17)*big*(hot?1.35:1)));put(gLow,m,k%2?one:hot?[1,.3,.62,1]:[1,.82,.24,1],1);if(!W3&&!fl)ghost.push([gGhost,m,[1,1,1,.34],1,0])}
    if(!W3&&!half&&!fl)ghost.push([gGhost,M(T(...ahead.p),S(.42*big)),[...col,.6],1,0]);
    if(!half&&!(fl&&q.length<14)){const n=ahead.n||cu,s=(1.15+sin(t*6)*.12)*(1+zoom*.9);put(gMark,M(frame(add(ahead.p,n,ahead.n?-R+.14:0),SF,n),S(s)),[...col,1],.75);
      if(ahead.hop){const c=['water','off','sun','hole','lost'].includes(ahead.rest.kind)?[1,.31,.54,1]:[.12,.88,.82,1];for(let i=3;i<ahead.hop.length;i+=zoom>.5?9:5)put(gLow,M(T(...ahead.hop[i]),S(.1*big)),c,1);put(gLow,M(T(...ahead.rest.p),S(.3*big)),c,1)} // where the little hops carry you
      if(ahead.n)for(let i=0;i<3;i++)put(gLow,M(T(...add(ahead.p,n,1+i*.7+(t*1.4%.7))),S(.13*big)),[...col,1],1)}}
  const c=state=='title'?page=='match'?min(showRoo,count-1):0:cur,act=acting(crewAt(c)),easy=shotPts>=80?'happy':null;if(burn)glass.push([gBub,M(T(...pos),S(1.5*min(1,burn.T*6)*(1+sin(t*9)*.03))),[.85,.97,1,.24],.2,2.4]);
  if(state=='title'){const n=SN,b=calm?0:abs(sin(t*2.6))*.22;put(gPad,frame(add(SP,n,.03),SF,n),one,0,-1);hopper(c,M(frame(add(SP,n,R+(act.mood?act.h:b)+.15),SF,n),RY(sin(t)*.12-.25+(act.y)),RX(act.tilt),S(R*1.35)),false,0,act.mood||(t%7>5.6?'thrill':null))}
  else if(['intro','aim','pass'].includes(state)){const f=turn(bdir,nup,yaw),q=1-pow*.45,b=pow||calm?0:max(0,sin(t*4))*.1,n=underfoot(pos),m=frame(add(pos,n,(act.mood?act.h:b)-(1-q)*R),f,n);
    put(gPad,frame(add(pos,n,-R+.05),f,n),one,0,-1);hopper(c,M(m,RY(act.y),RX(act.tilt),T(pow?sin(t*50)*.03*pow:0,0,0),S(R/sqrt(q),R*q,R/sqrt(q))),false,0,act.mood||(pow||swingOn?'focus':null))}
  else if(state=='sink'||state=='result'&&P[cur]?.cup){const b=state=='sink'?abs(sin(stateT*5))*exp(-stateT*.6)*1.2:calm?0:abs(sin(t*3))*.3;hopper(c,M(frame(add(HP,HN,R+.15+max(b,act.h)),sub(eye,HP),HN),RY(act.y),S(R*1.3)),false,0,act.mood||'happy')}
  else if(state=='settle'||state=='result'){const n=underfoot(pos);hopper(c,M(frame(add(pos,n,act.h),heading(pos,n),n),RY(act.y),S(R*(state=='result'?1:min(1,.5+stateT*2)))),false,0,act.mood||(state=='result'?P.length>1?'happy':'sad':dizzy>0?'dizzy':easy))}
  else if(state=='fly'){if(hb.gl&&hb.hops==null&&!burn){const n=gNow.n||cu,f=flat(cdir,n);put(gFris,M(frame(add(pos,n,-.95),f,n),RY(t*14),S(1.05)),one,.25,.6)}const q=1-squash*.25,low=gNow.gap<R+.25;const up=hb.hops!=null&&!hb.roll,n=gNow.n||cu;hopper(c,up?M(frame(pos,cdir,n),RX(clamp(-dot(vel,n)*.05,-.3,.3)),S(R/sqrt(q),R*q,R/sqrt(q))):M(facing(pos,len(vel)>.3&&!burn?vel:cdir,cu),RX(burn?0:-spin),S(R/sqrt(q),R*q,R/sqrt(q))),!up&&!low,puff,burn?'focus':dizzy>0?'dizzy':'thrill');
    if(hb.grip)for(let i=0;i<8;i++){const a=i/8*2*PI+t*4;put(gLow,M(T(...add(add(pos,n,-.55),turn(flat(cdir,n),n,a),.62)),S(.11)),[.12,.88,.82,1],1)}}
  else if(state=='ride'){const k=ride.k,n=near(pos).n,spinny=k=='posts'?t*14:0,f=k=='disc'?nrm(discVel()):ride.look;if(k=='swim')hopper(c,M(frame(add(pos,n,.1+sin(t*5)*.05),f,n),RZ(-(ride.tilt||0)*.35+sin(t*9)*.1),RX(-1.2+sin(t*9)*.07),S(R)),true,0,'happy');else hopper(c,M(k=='tube'?facing(pos,f,cu):frame(pos,f,W3||near(pos).gap<5?n:cu),RZ(k=='bloom'?-(ride.tilt||0)*.4:0),RX(spinny),S(R*(k=='tube'?.85:1))),k=='tube'||k=='bloom',0,k=='foe'?'mad':'thrill')}
  else if(state=='dish')hopper(c,M(facing(add(pos,cu,.35),flingDir(),cu),S(R)),false,0,'focus');
  if(dizzy>0&&['fly','settle','ride'].includes(state))for(let i=0;i<5;i++){const n=cu,a=t*5+i/5*2*PI,f=flat(cdir,n);put(gLow,M(T(...add(add(pos,n,1.25*min(1,dizzy*3)),turn(f,n,a),.85)),S(.13)),i%2?[1,1,1,1]:[1,.82,.24,1],1)} // seeing stars
  return o}
// group by model, write everything into one buffer, and hand back one batch per model
function batch(items,start,g){const b=new Map();for(const i of items){const q=b.get(i[0]);q?q.push(i):b.set(i[0],[i])}
  const out=[];let n=start;for(const[m,q]of b){out.push([m,n,q.length,m!=gStar&&(q[0][3]<.3||!!q[0][5]),!!q[0][5]]);for(const[,mt,c,gw,gs]of q){const o=n*IS;if(o+IS>iData.length){const d=new Float32Array(iData.length*2);d.set(iData);iData=d}iData.set(mt,o);iData.set(c,o+16);iData[o+20]=gw;iData[o+21]=gs;n++}}return[out,n]}
const drawBatch=([m,o,n])=>{gl.bindVertexArray(m.a);gl.drawElementsInstanced(gl.TRIANGLES,m.k,gl.UNSIGNED_INT,0,n);stat.draws++;stat.tris+=m.k/3*n};
const drawChunk=m=>{gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.k,gl.UNSIGNED_INT,0);stat.draws++;stat.tris+=m.k/3};
function skyFor(q){const s=C.sky,u=W3?nrm([eye[0],eye[1]+C.R,eye[2]]):[0,1,0];gl.uniform3fv(q.k,s.k.flat());gl.uniform3fv(q.uu,u);gl.uniform4f(q.sk,s.lo,s.hi,s.neb,s.star);gl.uniform3fv(q.eye,eye)}
let scale=min(devicePixelRatio||1,2),slowN=0,slowT=0,lite=false; // lite: a struggling phone drops the extras, never the items
function draw(){
  const w=floor(innerWidth*scale),h=floor(innerHeight*scale);if(w!=W||h!=Hh){cv.width=W=w;cv.height=Hh=h;fit()}
  if(!w||!h)return;stat.draws=stat.tris=0;let items=list();const asp=w/h,fov=asp<1?1.15:.9,V=look(eye,at,cu),PR=persp(fov,asp,.2,460),PV=PVm=(PR[9]=-lift1,mul(PR,V)),frog=frogAt(),open=zoom<.3&&!['intro','sink','title'].includes(state);
  if(open){const d=sub(frog,eye),L=len(d)||1,n=d.map(v=>v/L),keep=q=>{const k=outOfView(q[0],q[1],frog,n,L);if(k<.03)return false;if(k<1)q[1]=q[1].map((v,i)=>i<12?v*k:v);return true};items=items.filter(q=>!q[5]&&q[0]!=gBolt||keep(q));glass=glass.filter(q=>q[0]!=gBub||len(sub(q[1].slice(12,15),frog))<1.8||keep(q))}
  const[solid,n1]=batch(items,0),[clear,n2]=batch(glass,n1),[faint,n3]=batch(ghost,n2);
  gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.bufferData(gl.ARRAY_BUFFER,iData.subarray(0,n3*IS),gl.DYNAMIC_DRAW);
  for(const[m,o]of[...solid,...clear,...faint]){gl.bindVertexArray(m.a);const b=o*IS*4,z=IS*4;for(let i=0;i<4;i++)gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,z,b+i*16);gl.vertexAttribPointer(7,4,gl.FLOAT,false,z,b+64);gl.vertexAttribPointer(8,2,gl.FLOAT,false,z,b+80)}
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);
  if(tickN++%(lite?4:2)==0){ // shadows every other frame
    const f=nrm(sub(at,eye)),SH=mix(W3?38:42,max(34,64*mzS),zoom),c=lerp(add(eye,f,W3?26:30),mapC,zoom),tx=2*SH/SM,sn=c.map(v=>Math.round(v/tx)*tx);LS=mul(ortho(SH,-90,90),look(add(sn,[.45,.8,.35]),sn));
    gl.bindFramebuffer(gl.FRAMEBUFFER,smF);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(dep.p);gl.uniformMatrix4fv(dep.u.VP,false,LS);still();
    for(const m of chunks)if(!m.dim&&!m.glow&&seen(LS,m.c,m.r))drawChunk(m);for(const b of solid)if(b[3])drawBatch(b)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const s=C.sky,fz=mix(1,3,zoom),use=p=>{gl.useProgram(p.p);const q=p.u;gl.uniformMatrix4fv(q.VP,false,PV);gl.uniformMatrix4fv(q.L,false,LS);skyFor(q);gl.uniform3fv(q.a0,s.a0);gl.uniform3fv(q.a1,s.a1);gl.uniform3f(q.fog,s.fog[0]*fz,s.fog[1]*fz,s.fog[2]);gl.uniform1i(q.sm,0);gl.uniform1i(q.nz,1);gl.uniform1f(q.det,0);gl.uniform4f(q.cut,...frog,open?1:0);return q};
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,nzT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,smT);
  const ground=(q,list)=>{for(const m of list){still(undefined,m.glow);gl.uniform1f(q.det,lite?0:m.det||0);drawChunk(m)}gl.uniform1f(q.det,0)};
  const vis=chunks.filter(m=>(!m.field||gravOn())&&seen(PV,m.c,m.r)).map(m=>[len(sub(m.c,eye))-m.r,m]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]); // nearest first, skip what is off screen
  const q=use(main);for(const b of solid)drawBatch(b);ground(q,open?vis.filter(m=>!m.box||!boxed(m.box,frog)):vis);
  gl.useProgram(rim.p);gl.uniformMatrix4fv(rim.u.VP,false,PV);gl.uniform3fv(rim.u.eye,eye);for(const[k,th,c]of lite?[[.0032,.1,ROLE.ink]]:[[.0021,.07,ROLE.white],[.0038,.125,ROLE.ink]]){gl.uniform2f(rim.u.th,k*(1-zoom*.5),th);gl.uniform3fv(rim.u.col,hex(c));for(const b of solid)if(b[4])drawBatch(b)}
  // sky last, so it only fills the gaps
  const F=Math.tan(fov/2),r=[V[0],V[4],V[8]],u=[V[1],V[5],V[9]],z=[-V[2],-V[6],-V[10]];
  gl.useProgram(bg.p);gl.depthMask(false);gl.uniformMatrix4fv(bg.u.VP,false,[...r.map(v=>v*F*asp),0,...u.map(v=>v*F),0,...z.map((v,i)=>v-u[i]*F*lift1),0,...eye,1]);skyFor(bg.u);gl.bindVertexArray(gQuad.a);gl.drawElements(gl.TRIANGLES,3,gl.UNSIGNED_INT,0);stat.draws++;
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);use(main);for(const m of waters)if(seen(PV,m.c,m.r)){still(m.tint||[1,1,1,.88],m.glow,1.3);drawChunk(m)}for(const b of clear)drawBatch(b);
  if(faint.length){gl.depthFunc(gl.GREATER);for(const b of faint)drawBatch(b);gl.depthFunc(gl.LEQUAL)} // the part of the path that is behind a planet shows through it, faintly
  gl.depthMask(true);gl.disable(gl.BLEND)}
/* ---------- labels, compass and small map ---------- */
let wayAt=[0,0];const fit=()=>{const r=$('#way svg').getBoundingClientRect();if(r.width)wayAt=[r.left+r.width/2,r.top+r.height/2]};
addEventListener('resize',()=>{wayAt=[0,0]});
function project(p){const m=PVm,x=m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],y=m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];
  if(w<=.1){const l=hypot(x,y)||1;return{X:(x/l*9+.5)*innerWidth,Y:(.5-y/l*9)*innerHeight,on:false}}
  const X=(x/w*.5+.5)*innerWidth,Y=(.5-y/w*.5)*innerHeight;return{X,Y,on:X>30&&X<innerWidth-30&&Y>105&&Y<innerHeight-60}}
function chip(id,p,text,show,dy=0,col){const e=$(id);let q;const hide=!(show&&p&&(q=project(p)).on);if(e.hidden!=hide)e.hidden=hide;if(hide)return;e.style.transform=`translate(${clamp(q.X,56,innerWidth-56).toFixed(1)}px,${(q.Y+dy).toFixed(1)}px) translate(-50%,-50%)`;if(e.textContent!=text)e.textContent=text;if(col)e.style.background=col}
const clearView=p=>{if(!W3)return true;for(let i=1;i<10;i++)if(near(lerp(eye,p,i/10)).gap<0)return false;return true}; // no label through a hill
const put2=(e,p)=>{const x=p[0].toFixed(1),y=p[1].toFixed(1);if(e.getAttribute('cx')!=x)e.setAttribute('cx',x);if(e.getAttribute('cy')!=y)e.setAttribute('cy',y)};
function marker(){
  {const box=$('#floats');while(box.children.length<floats.length)box.append(document.createElement('span'));for(let i=0;i<box.children.length;i++){const e=box.children[i],f=floats[i],q=f&&project(add(f.p,cu,1.1)),h=!f||!q.on;if(e.hidden!=h)e.hidden=h;if(h)continue;if(e.textContent!=f.s){e.textContent=f.s;e.className=f.bad?'bad':''}e.style.opacity=min(1,f.l*2.6).toFixed(2);e.style.transform=`translate(${(q.X+f.dx).toFixed(1)}px,${(q.Y-14-(1.15-f.l)*48).toFixed(1)}px) translate(-50%,-50%)`}}
  placeTags();drawOthers();drawCoach();if(follow&&!$('#scrub').hidden)$('#scrub i').style.bottom=(follow.u*100).toFixed(1)+'%';
  {const sw=state=='ride'&&ride?.k=='swim',a=$('#air');if(a.hidden==sw)a.hidden=!sw;if(sw)a.firstElementChild.style.width=clamp(ride.s/8,0,1)*100+'%'}
  const live=LIVE.includes(state),full=set_.hud=='full',shot=ahead&&((state=='fly'||state=='ride')&&ahead.o.length>14||aimPow()>0),show=shot&&set_.guide=='full',way=$('#way');
  const hide=!live&&state!='intro';if(way.hidden!=hide)way.hidden=hide;
  if(!hide){if(!wayAt[0])fit();const q=project(HP),d=len(sub(HP,pos));$('#way g').setAttribute('transform',`rotate(${(atan2(q.Y-wayAt[1],q.X-wayAt[0])*180/PI+90).toFixed(1)} 32 32)`);
    const dh=W3?Math.round(len([HP[0],HP[1]+C.R,HP[2]])-len([pos[0],pos[1]+C.R,pos[2]])+R):0;txt('#way b',`Hatch ${Math.round(d)} m`);txt('#way small',dh?`${abs(dh)} m ${dh>0?'up':'down'}`:'')}
  const turned=state=='aim'&&!theirs()&&!pow&&!(peek>0)&&!drag&&!looking&&abs(yaw)>.06;if($('#aimhome').hidden==turned)$('#aimhome').hidden=!turned;
  const overlap=show&&len(sub(ahead.p,HP))<14;
  chip('#mark',add(HP,HN,3),'Hatch',live&&full&&!overlap&&clearView(add(HP,HN,3)));chip('#you',pos,theirs()?who(cur):'You',live&&zoom>.35,24,P[cur]&&TEAM[cur].b);
  chip('#land',show&&ahead.p,show?ahead.label||LAND[ahead.kind][0]:'',show,-34,show?LAND[ahead.kind][1]:'');
  if(swingOn){$('#power i').style.width=hitAt(swing)*100+'%';txt('#tip','Tap when the bar is full')}
  else if(state=='aim'&&built())txt('#hop',show?`Hop ${Math.round(len(sub(ahead.p,pos)))} m`:'Hop');
  else if(state=='aim'&&pow&&!theirs())txt('#tip',show?`Let go to set: ${Math.round(len(sub(ahead.p,pos)))} m`:'Let go to set');
  if(theirs()&&!looking&&(state=='aim'||state=='dish'))txt('#tip',remote?ON.tip():cpuTip());
  if(!$('#mini').hidden){put2($('#mMe'),flatXZ(pos));const m=$('#mTo');m.setAttribute('visibility',show?'visible':'hidden');if(show)put2(m,flatXZ(ahead.p))}
  if(!$('#wind').hidden){const n=near(pos).n,[x,z]=gust,s=hypot(x,z),q=add(pos,add([x,0,0],[0,0,1],z),2),a=project(pos),b=project(add(pos,flat([x,0,z],n),2.5));$('#wind g').setAttribute('transform',`rotate(${(atan2(b.Y-a.Y,b.X-a.X)*180/PI+90).toFixed(0)} 20 20)`);txt('#wind b',!W3?'Solar wind':s<1.7?'Breeze':s<2.6?'Windy':'Gusty')}}
// name tags on the map once you zoom in, coloured by what the thing does
let TAG=[];const ROLEOF={rings:'score',chimes:'score',posts:'bounce',swim:'score',foe:'danger'};
function tags(){const box=$('#tags');box.innerHTML='';TAG=[];const one=(n,p,role)=>{const e=document.createElement('span');e.textContent=n;e.style.background={move:ROLE.move,bounce:'#ff86b6',score:'#5cece6',danger:'#ff8a78',pick:'#ffffff'}[role];e.hidden=true;box.append(e);TAG.push({e,p})};
  for(const f of FE)if(!(f.t=='belt'&&f.fed))one(f.foe?FOE[f.foe]:f.t=='belt'?'Belt line':f.t=='swim'&&!W3?'Water planet':NAME[f.t],f.t=='tube'?f.way[0].pts[0]:f.pa.pt(0,(f.len||0)*(f.t=='belt'?.4:.5)+(f.w0||0),1.5),ROLEOF[f.t]||'move');
  jellyAt.forEach(j=>one('Squeaky toy',add(j.p,j.n,j.r),'bounce'));DISH.forEach(p=>one('Dish',p,'move'));LIFT.forEach(s=>one('Geyser',add(s.p,s.n,1.5),'move'));RING.forEach(c=>one('Guide hoop',c.p,'move'));GEAR.forEach((q,i)=>{const run=['squirrel','mail','box'].includes(q.t);one(GNAME[q.t],q.p,q.t=='gong'||run?'score':q.t=='mill'?'bounce':'move');if(run){TAG.at(-1).i=CHASE+i;TAG.at(-1).q=q}});if(C.sling)C.sling.forEach(i=>one('Slingshot planet',PL[i].c,'move'));ITEMS.forEach((q,i)=>{one(ITEMN[q.t],q.p,'pick');TAG.at(-1).i=PICK+i})}
function placeTags(){const on=looking&&mzS<.66&&zoom>.8,box=$('#tags');if(box.hidden==on)box.hidden=!on;if(!on)return;for(const g of TAG){const q=project(g.q?chaseAt(g.q,t).p:g.p),h=!q.on||taken.has(g.i);if(g.e.hidden!=h)g.e.hidden=h;if(!h)g.e.style.transform=`translate(${q.X.toFixed(0)}px,${(q.Y-20).toFixed(0)}px) translate(-50%,-50%)`}}
let acc=0,key='',jolt=0; // jolt: the picture shakes for a moment after a crash
function tick(dt){
  if(paused&&!ON)return;if(state=='fly'&&!remote&&ahead?.kind=='hatch'&&len(sub(HP,pos))<13&&!calm)dt*=.45; // slow down for the big finish
  t+=dt;stateT+=dt;
  if(remote)ON.play();
  if(state=='fly'){acc=remote?0:acc+dt;while(acc>=1/120&&state=='fly'){step(1/120);acc-=1/120}const g=gNow.gap<R+.25;spin=g?spin+len(vel)*dt/R:mix(spin%(2*PI),.9,1-exp(-3*dt))}
  else acc=0;
  if(!remote){
  if(botTurn())think(dt);
  if(state=='ride')rideStep(dt);
  if(state=='dish'&&looking)stateT-=dt; // the dish waits while you look around
  if(state=='dish'){dz.yaw=sin(stateT*1.8)*.8;if(stateT>8)tapAir()}
  if(state=='settle'&&stateT>.9)endTurn();
  if(state=='lost'&&stateT>1.4){pos=[...from];endTurn()}
  if(state=='sink'&&stateT>2.8)endTurn()}
  if(state=='intro'&&stateT>5.9)afterIntro();
  if(bump.bonk>.95&&dizzy<1.5){dizzy=1.7;if(!calm)jolt=.3}dizzy=max(0,dizzy-dt);jolt=max(0,jolt-dt);if(talk&&(talk.s+=dt)>talk.T)talk=null;feel();fidget(dt);
  for(const k in bump)bump[k]=max(0,bump[k]-dt*1.4);squash=max(0,squash-dt*6);puff=max(0,puff-dt*2);
  floats=floats.filter(f=>(f.l-=dt)>0);
  parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts)p.p=add(p.p,p.v=p.v.map(v=>v*exp(-1.5*dt)),dt);
  const ap=aimPow();peek=max(0,peek-dt);if(swingOn&&!looking){const q=swing;swing+=dt;if(floor(q/beat()+.5)!=floor(swing/beat()+.5))note(1047,.06,'sine',1047,.05)}
  if(ap){const k=[yaw,ap,loft,curve,pos,lv,arm.tee,arm.glide,arm.mag].join();if(k!=key||!ahead){key=k;ahead=predict(pos,kick(bdir,nup,yaw,ap,loft,charge()),0,.35,shape())}} // only re-plan when the aim moves
  else if(state=='fly'&&!remote){if(!ahead||tickN%4==0)ahead=hb.hops==null&&!burn?predict(pos,vel,air,cool,hb,t):null}
  else if(state=='ride'&&!remote&&(ride.k=='disc'||ride.k=='swim')&&!looking){if(tickN%3==0||!ahead)ahead=ride.k=='disc'?predict(pos,discVel(),0,.7,{hops:2}):predict(pos,swimLeap(),0,.7)}else{ahead=null;key=''}
  ON?.frame();camera(dt)}
let last=0,manual=false,skip=false;
function frame1(n){requestAnimationFrame(frame1);if(manual)return;
  if(paused||['title','result','pass'].includes(state)){skip=!skip;if(skip)return} // menus run at half rate to save battery
  const gap=n-last;last=n;
  if(LIVE.includes(state)&&gap<200){slowT+=gap;if(++slowN>=50){if(slowT/slowN>22){if(scale>1.05)scale=max(1,scale*.82);else if(!lite)lite=true;else scale=max(.75,scale*.9)}slowN=slowT=0}} // struggling phone: draw fewer pixels
  for(let i=fast&&botTurn()?3:1;i--;)tick(min(gap/1000||0,.05));draw();marker()}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
// keep a match across a page update
const hot=window.claude?.hot;hot?.snapshot?.(()=>P.length&&!ON&&!['title','result'].includes(state)?{lv,P,cur,count,cpu,quest,tour,tourN,mode,legs,hist,dew:[...taken],down:FE.map(f=>!!f.down)}:{});
const boot=d=>{load(LEVELS[d?.lv]?d.lv:0);opts();if(d?.P?.length){({P,cur,count}=d);mode=MODES[d.mode]?d.mode:'classic';legs=d.legs||1;hist=d.hist||[];cpu=Array.isArray(d.cpu)?d.cpu:[];quest=!!d.quest;P.forEach(p=>{p.jets??=2;p.grips??=2;p.n??=0;p.laps??=0;p.bag??=bagNew();p.fly=null});(d.down||[]).forEach((v,i)=>{const f=FE[i];if(v&&f?.t=='domino'){f.down=true;f.fall=Array(f.n).fill(-9)}});tour=d.tour||Array(count).fill(0);tourN=d.tourN||0;taken=new Set(d.dew);if(P[cur].done||P[cur].shots<1){P[cur].done=true;const n=P.findIndex(p=>!p.done);if(n<0)return set('title');cur=n}begin()}else ui()};
hot?.ready?hot.ready(boot):boot(hot?.data);
fromLink();
requestAnimationFrame(frame1);
if(location.hash=='#test')window.__t={get idea(){return plan},get duel(){return set_.duel},dreamRun,get state0(){return JSON.stringify([state,stateT,t,pos,vel,nup,cdir,chain,[...used],[...taken],shotPts,breath,ride&&ride.k,hb,arm,pay,P,curve,loft,yaw,pow,setPow,cool,air,slow,bump,gust,cur,FE.map(f=>[f.fall,f.down,f.sel,f.tilt,f.ph])])},get talk(){return talk&&{...talk}},get dizzy(){return dizzy},get cpu(){return cpu},set cpu(v){cpu=v},get brain(){return brain},set fast(v){fast=v},get fast(){return fast},speak,VOICE,KIND,ROUTE,syllable,beatsOf,SYL,get dither(){return dither},set dither(v){dither=v},get page(){return page},goTo,playStop,get quest(){return quest},get inside(){return inside},get ac(){return ac},bonk,get stage(){return[stageMid,stageRoom]},get hard(){return[...new Set([...HARD.values()].flat())]},get vel(){return vel},fire(p,v){pos=[...p];vel=[...v];cool=9;gNow=near(pos)},get music(){return mus&&{name:mus.name,n:mus.n,gain:mus.out.gain.value}},get snd(){return{ac:ac?.state||null,sess:navigator.audioSession?.type,set:set_.sound,music:set_.music}},get items(){return ITEMS},get foes(){return FE.filter(f=>f.foe)},get burn(){return burn&&{...burn}},get crew(){return crew},get gear(){return GEAR},toggle,get arm(){return arm},charge,get breath(){return breath},get hist(){return hist},get mode(){return mode},get legs(){return legs},get floats(){return floats.map(f=>f.s)},startJet,dress,chaseAt,stopJet(){},stick(){},land,inPond,coords,kindAt,get C(){return C},get JP(){return jellyAt},get zz(){return mus&&{name:mus.name,n:mus.n,gain:mus.out.gain.value}},get room(){return ON},get remote(){return remote},get dews(){return[...taken]},get camNow(){return{eye:[...eye],opt:camOpt,sight:sight(add(pos,near(pos).n,.7),eye),frog:project(add(pos,cu,.3)),gap:near(eye).gap}},get t(){return t},set manual(v){manual=v},tick,draw(){draw();marker()},start,set,launch,tapAir,load,predict,kick,spot,near,heading,surfAt,LEVELS,stat,pause,set_,ui,get ahead(){return ahead},zoom(v){setLook(v>.5)},get zoomNow(){return zt},get view(){return{looking,mz,pan:[...pan],yaw,pow,zoom}},aim(y,p,l,c=0){yaw=y;pow=p;setLoft(l);setCurve(c);ui()},get curve(){return curve},get coach(){return coach},teach,get side(){return mapSide},begin,get stepsOpen(){return stepsOpen},get follow(){return follow&&{u:follow.u,on:following(),focus,kind:ahead?.kind,p:ahead?.p}},beat,hitAt,sweet,get swingT(){return swing},setShot(y,p,l,c){yaw=y;setLoft(l);setCurve(c);setPower(p);showShot();ui()},get PL(){return PL},step,get hb(){return hb},
  plan(y,p,l,c=0){return predict(pos,kick(bdir,nup,y,p,l,charge()),0,.35,{...shape(),roll:isRoll(l),cv:isRoll(l)?0:c})},strike,startSwing,get swing(){return{on:swingOn,s:swing,fill:hitAt(swing)}},get loft(){return loft},get s(){return{state,pos:[...pos],vel:[...vel],P,cur,taken:taken.size,dew:DEW.length,chain,used:[...used],hp:HP,lie,gust,lv,tour,jets:P[cur]?.jets,grips:P[cur]?.grips,grip:hb.grip,hops:hb.hops,ride:ride?.k,rideT:ride?.T,shotPts,feats:FE.map(f=>f.t),gap:gNow.gap}},
  put(p){P[cur].pos=p;begin()},cam(e,l,u){eye=e;at=l;cu=u;zoom=0},FE:()=>FE,poke(q){pos=[...q];vel=[0,0,0];cool=0},taxi(f){return taxiS(f,t)[0]},useGrip,useJet,get rideObj(){return ride},set lite(v){lite=v},get verts(){return chunks.reduce((a,m)=>a+m.k/3,0)},R};
}
</script>
</body>
</html>
