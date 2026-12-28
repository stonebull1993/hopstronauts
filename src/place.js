/* ---------- places and vectors ---------- */
const R=.6,PRESET=[18.5,49.2,83.1];
// launch height is one slider, 0 to 100. On planets the very bottom is a roll along the ground
const isRoll=l=>W3&&l<4,angle=l=>(isRoll(l)?2:10+.65*l)*PI/180;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],len=a=>hypot(a[0],a[1],a[2]),lerp=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const flat=(v,n)=>{const f=add(v,n,-dot(v,n));return len(f)<.02?nrm(crs(n,abs(n[0])<.9?[1,0,0]:[0,0,1])):nrm(f)};
const turn=(f,n,a)=>add(f.map(v=>v*cos(a)),crs(f,n),sin(a));        // rotate f round n, positive is right
const frame=(p,f,n)=>{f=flat(f,n);const x=crs(f,n);return[...x,0,...n,0,-f[0],-f[1],-f[2],0,...p,1]};
let C=LEVELS[0],lv=0,W3=false,PL=C.planets,HP,HN,SP,SN,SF,DEW=[],jellyAt=[],DISH=[],RING=[],SOLID=[],LIFT=[],chunks=[],waters=[];
const spot=(i,n,h=0)=>add(PL[i].c,nrm(n),PL[i].r+h);
// big-planet coordinates: [x, z] metres on the surface <-> points in space
const up3=(x,z)=>{const b=x/C.R,a=-z/C.R;return[sin(b),cos(b)*cos(a),-cos(b)*sin(a)]};
const coords=p=>{const d=nrm([p[0],p[1]+C.R,p[2]]);return[Math.asin(d[0])*C.R,-atan2(-d[2],d[1])*C.R]};
const surfAt=(x,z,h=0)=>{const n=up3(x,z),r=C.R+land(x,z)+h;return[n[0]*r,n[1]*r-C.R,n[2]*r]};
function pathGap(x,z){let g=1e9;for(let i=0;i<C.path.length-1;i++){const[a,b]=C.path[i],[c,d]=C.path[i+1],u=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);g=min(g,hypot(x-a-u*(c-a),z-b-u*(d-b)))}return g}
// buildings: [left, right, far, near, roof height, wall colour]. The roof is ground; the sides are walls
const roofAt=(x,z)=>{let h=null;for(const b of C.blocks||[])if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&(h==null||b[4]>h))h=b[4];return h};
const land=(x,z)=>C.blocks?roofAt(x,z)??street(x,z):street(x,z);
function street(x,z){ // height of the open ground
  let y=C.H(x,z);const e=max(0,abs(x)-22);y+=e*e*.07;
  const[sx,sz]=C.start,[hx,hz]=C.hatch,ds=hypot(x-sx,z-sz),dh=hypot(x-hx,z-hz);
  if(ds<11)y=mix(1.6,y,sst(4,11,ds));if(dh<17)y=mix(.9+min(dh,14)*.07,y,sst(7,17,dh));
  for(const s of C.sand||[]){const q=oval(x,z,s);if(q<1.6)y-=.55*(1-sst(.3,1.6,q))}
  for(const f of FLAT){const d=hypot(x-f[0],z-f[1]);if(d<f[2]+3)y=mix(f[3],y,sst(f[2],f[2]+3,d))} // level ground under discs, posts and seesaws
  for(const p of C.ponds||[]){const q=oval(x,z,p.o);if(q<1.5)y=mix(p.y-2,y,sst(.45,1.5,q))}
  for(const[a,b,r,h]of C.isles||[]){const d=hypot(x-a,z-b);if(d<r*1.5)y=max(y,mix(h,-4,sst(r*.72,r*1.5,d)))} // islands
  const out=max(sst(30,33.5,abs(x)),sst(C.start[1]+12,C.start[1]+16,z),sst(-C.hatch[1]+14,-C.hatch[1]+18,-z));return mix(y,-6,out)}
const inPond=(x,z)=>(C.ponds||[]).find(p=>oval(x,z,p.o)<1.35);
function kindAt(x,z){if(C.blocks&&roofAt(x,z)!=null)return'fair';if((C.sand||[]).some(s=>oval(x,z,s)<1))return'sand';if((C.ice||[]).some(s=>oval(x,z,s)<1))return'ice';if((C.isles||[]).some(i=>hypot(x-i[0],z-i[1])<i[2]*1.2)||hypot(x-C.hatch[0],z-C.hatch[1])<10||hypot(x-C.start[0],z-C.start[1])<6||pathGap(x,z)<C.wide)return'fair';return'moss'}
function slope(x,z){if(C.blocks)return up3(x,z);const e=.25,b=x/C.R,a=-z/C.R,E=[cos(b),-sin(b)*cos(a),sin(b)*sin(a)],F=[0,-sin(a),-cos(a)],gx=(land(x+e,z)-land(x-e,z))/(2*e),gz=(land(x,z+e)-land(x,z-e))/(2*e);return nrm(add(add(up3(x,z),E,-gx),F,gz))}
// power kept, rolling drag, holding friction, bounce, speed kept on landing
const FEEL={fair:[1,1.2,2.6,.36,.8],moss:[.85,3.2,6.5,.2,.6],sand:[.62,9,13,.04,.25],ice:[1,.22,.5,.3,.95],rock:[1,1.9,3,.34,.68],stone:[1,1.6,3.5,.2,.8]};
const near=p=>{if(W3){const[x,z]=coords(p),b=bridgeAt(x,z);return{i:0,gap:hypot(p[0],p[1]+C.R,p[2])-C.R-(b??land(x,z)),n:up3(x,z),x,z,b:b!=null}}
  let b=0,g=1e9;for(let i=0;i<PL.length;i++){const q=PL[i],d=hypot(p[0]-q.c[0],p[1]-q.c[1],p[2]-q.c[2])-q.r;if(d<g){g=d;b=i}}return{i:b,gap:g,n:nrm(sub(p,PL[b].c))}};
const heading=(p,n)=>flat(sub(HP,p),n);
const fresh=()=>add(SP,SN,R);
/* solid things: rods with round ends (a tree trunk, a stretch of slide, a boulder), filed by place so a lookup is instant */
const HARD=new Map(),CELL=4,cell=(x,y,z)=>floor(x/CELL)+','+floor(y/CELL)+','+floor(z/CELL);let SOFT=[];
// the sides of buildings: push the frog back out and bounce it off
function wallHit(p,v){if(!W3||!C.blocks)return null;const[x,z]=coords(p),y=hypot(p[0],p[1]+C.R,p[2])-C.R;
  for(const b of C.blocks){if(y>b[4]+R*.2)continue;const d=[x-b[0]+R,b[1]+R-x,z-b[2]+R,b[3]+R-z],m=min(...d);if(m<=0||m>1.3)continue;const k=d.indexOf(m),B=x/C.R,A=-z/C.R,E=[cos(B),-sin(B)*cos(A),sin(B)*sin(A)],F=[0,sin(A),cos(A)],n=(k<2?E:F).map(q=>k%2?q:-q),vn=dot(v,n);
    return{p:add(p,n,m),v:vn<0?add(v,n,-1.42*vn):v,n,vn:min(0,vn),s:WALL}}return null}
const WALL={kind:'wall'},HITS={wall:['Hits a wall',.42],belt:['Hits an escalator',.4],tree:['Hits a tree',.25],hut:['Hits a hut',.35],house:['Hits the doghouse',.3],rock:['Hits a rock',.5],post:['Hits a post',.45],tube:['Bounces off the slide',.6]};
function solid(a,b,r,kind){a=[...a];b=[...b];const o={a,b,r,kind,e:HITS[kind][1]},m=r+R+.3,lo=a.map((v,i)=>floor((min(v,b[i])-m)/CELL)),hi=a.map((v,i)=>floor((max(v,b[i])+m)/CELL));
  for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++){const k=x+','+y+','+z,l=HARD.get(k);l?l.push(o):HARD.set(k,[o])}}
// bounce a moving frog off whatever solid thing it has just touched. A frog that starts out inside something is let out, not flung
function bump1(p,v){const l=HARD.get(cell(...p));if(!l)return null;
  for(const s of l){const d=sub(s.b,s.a),k=dot(d,d),u=k?clamp(dot(sub(p,s.a),d)/k,0,1):0,q=sub(p,add(s.a,d,u)),L=len(q),deep=s.r+R-L;if(deep<=0||deep>.55||L<.01)continue;const n=q.map(x=>x/L),vn=dot(v,n);if(vn>=0)continue;
    p=add(p,n,deep);v=add(v,n,-(1+s.e)*vn);if(len(v)<1.6){const g=near(p).n,o=nrm(add(add(n,g,-dot(n,g)),[.31,.07,.22]));v=add(v,o,1.4)} // never come to rest balanced on top of something
    return{p,v,s,n,vn}}return null}
