/* ---------- scenery ---------- */
// everything tall enough to hide the frog is tagged, so it can leave the picture when it is in the way. What is taller than the frog is also solid (see solid() in place.js); small plants only rustle
const up2=(m,y)=>[0,1,2].map(e=>m[12+e]+m[4+e]*y),tall=(w,m,...b)=>{const lo=min(...b.map(([y,r])=>y-r)),hi=max(...b.map(([y,r])=>y+r));w.tag(up2(m,(lo+hi)/2),max((hi-lo)/2,...b.map(q=>q[1])))};
const TALL={puff:s=>[[1.5*s,.95*s]],cactus:s=>[[.8*s,.75*s]],spire:s=>[[.6*s,.7*s],[1.6*s,.5*s]],arch:s=>[[.8*s,1.35*s]],shroom:s=>[[.7*s,.65*s]],pine:s=>[[.6*s,.65*s],[1.4*s,.5*s]],hut:s=>[[.6*s,1.05*s],[1.3*s,.7*s]]};
const noise=n=>sin(n[0]*3.1+n[1]*1.7)+sin(n[1]*3.7-n[2]*2.3+1)+sin(n[2]*3.3+n[0]*2.1+2);
const onFeat=(g,m)=>GEAR.some(q=>W3&&q.at&&hypot(q.at[0]-g.x,q.at[1]-g.z)<2.6)||ITEMS.some(q=>W3?hypot(q.x-g.x,q.z-g.z)<1.5:q.i==g.i&&dot(q.n,g.n)>.93)||FE.some(f=>{if(!f.pa.ok(g))return false;const[u,w]=f.pa.inv(g),l=f.len||(f.t=='chimes'?f.w0+f.n*f.gap:0),r=(f.r||(f.t=='belt'?f.wide+.3:f.t=='posts'?big(3.2,1.9):f.t=='seesaw'?f.L/2+.5:1.4))+m;return l?abs(u)<r&&w>-m&&w<l+m:hypot(u,w)<r});
const lit=(c,f)=>c.map(v=>clamp(v*f,0,1));
// small props. pal is three quiet shades taken from the ground, so scenery stays behind the items
const PROP={
  hydrant(w,m,s){const c='#7486bd',d='#8f9fd0';w.lathe(M(m,S(s*.42)),[[1.05,0],[1.05,.3],[.72,.36],[.7,1.5],[.92,1.56],[.92,1.8],[.6,2.2],[0,2.36]],[c,c,c,c,d,d,d,d],10);for(const a of[0,PI/2,PI])w.lathe(M(m,RY(a),T(.28*s,.42*s,0),RZ(-PI/2),S(s*.42)),[[.36,0],[.36,.34],[0,.4]],d,7)},
  bowl(w,m,s){w.lathe(M(m,S(s*.55)),[[1.15,0],[.9,.5],[.8,.5],[.68,.28],[0,.28]],['#5f7fc4','#7f9ad8','#7f9ad8','#8a5a3c','#8a5a3c'],14);for(let j=0;j<5;j++)w.ball(M(m,RY(j*1.3),T(.2*s,.2*s,0),S(.1*s)),j%2?'#a8744c':'#8f5f3e',5,4)},
  ball(w,m,s){w.ball(M(m,T(0,.24*s,0),S(.26*s)),'#9db45e',9,6);w.hoop(M(m,T(0,.24*s,0),RX(.9)),.24*s,.03*s,'#e8ecd8',12,4)},
  kennel(w,m,s,p){const wall='#c9a27c',edge='#a87f5a',roof='#8f5f8a';w.box(M(m,T(0,0,.05*s)),.72*s,.72*s,.8*s,wall);for(const a of[-1,1]){const q=M(m,T(a*.44*s,.93*s,.05*s),RZ(-a*.72));w.box(q,.66*s,.1*s,.95*s,a>0?roof:shade(roof,.12))}
    const k=hex(edge);for(const z of[-.74,.84]){const o=[[-.72,.72,z],[.72,.72,z],[0,1.3,z]].map(v=>w.vert([0,1,2].map(e=>m[e]*v[0]*s+m[4+e]*v[1]*s+m[8+e]*v[2]*s+m[12+e]),nrm([0,1,2].map(e=>m[8+e]*Math.sign(z))),k));w.i.push(...o)}
    w.ball(M(m,T(0,.34*s,-.76*s),S(.3*s,.38*s,.05*s)),'#3a2a44',12,7);w.tube([[-.16,.98,-.79],[.16,.98,-.79]].map(v=>[0,1,2].map(e=>m[e]*v[0]*s+m[4+e]*v[1]*s+m[8+e]*v[2]*s+m[12+e])),.05*s,'#fff2dc',6);for(const x of[-.18,.18])for(const y of[.94,1.02])w.ball(M(m,T(x*s,y*s,-.79*s),S(.065*s)),'#fff2dc',6,4)},
  tuft(w,m,s,p){for(let j=0;j<4;j++)w.lathe(M(m,RY(j*1.6),T(.12,0,0),RZ(-.35),S(.08,(.5+rnd()*.3)*s,.08)),[[1,0],[0,1]],j%2?p[2]:p[1],4)},
  bush(w,m,s,p){for(let j=0;j<4;j++)w.ball(M(m,RY(j*1.7),T(.34*s,.22*s,0),S((.42-.04*j)*s,.36*s,.4*s)),p[j%3],7,4)},
  puff(w,m,s,p){w.lathe(M(m,S(.12*s,1.2*s,.12*s)),[[1.4,0],[.8,1]],p[3],5);w.ball(M(m,T(0,1.45*s,0),S(.62*s)),p[1],8,5);w.ball(M(m,T(.34*s,1.75*s,.1),S(.4*s)),p[2],7,4);w.ball(M(m,T(-.36*s,1.6*s,-.1),S(.36*s)),p[0],7,4)},
  pebbles(w,m,s,p){for(let j=0;j<4;j++)w.ball(M(m,RY(j*1.5+.3),T(.3*s*(.5+j*.25),.05,0),S((.2-.03*j)*s,.13*s,.17*s)),j%2?p[4]:p[5],6,4)},
  crater(w,m,s,p){w.lathe(M(m,S(s*.9)),[[1.15,0],[1,.2],[.72,.18],[.6,.02],[0,.02]],[p[2],p[2],p[1],p[0],p[0]],12)},
  cactus(w,m,s,p){w.lathe(M(m,S(.2*s,1.5*s,.2*s)),[[1,0],[1.1,.5],[1,.9],[0,1]],[p[0],p[1],p[1],p[2]],7);for(const a of[-1,1]){const h=.55+rnd()*.35;w.ball(M(m,T(a*.36*s,h*s,0),S(.24*s,.12*s,.12*s)),p[1],6,4);w.lathe(M(m,T(a*.52*s,h*s,0),S(.13*s,.5*s,.13*s)),[[1,0],[1,.8],[0,1]],p[1],6)}},
  spire(w,m,s,p){for(let j=0;j<3;j++)w.lathe(M(m,T(j*.42*s-.42*s,0,(j%2)*.3*s),RZ((j-1)*-.18),S(.32*s,(1+(j==1?1.1:.2)+rnd()*.4)*s,.32*s)),[[1,0],[.8,.55],[.3,.85],[0,1]],[p[0],p[1],p[2],p[2]],6)},
  arch(w,m,s,p){const o=[];for(let i=0;i<=7;i++){const a=i/7*PI;o.push([0,1,2].map(e=>m[e]*cos(a)*1.1*s+m[4+e]*sin(a)*1.25*s+m[12+e]))}w.tube(o,.24*s,p[1],6);w.ball(M(m,T(1.1*s,.1,0),S(.42*s,.3*s,.4*s)),p[0],7,4);w.ball(M(m,T(-1.1*s,.1,0),S(.42*s,.3*s,.4*s)),p[0],7,4)},
  shroom(w,m,s,p){for(let j=0;j<2;j++){const q=s*(j?.55:1),x=j?.6*s:0;w.lathe(M(m,T(x,0,j*.2),S(.14*q,.7*q,.14*q)),[[1.2,0],[.8,1]],p[5],6);w.lathe(M(m,T(x,.62*q,j*.2),S(.55*q,.4*q,.55*q)),[[1,0],[.85,.55],[.4,.95],[0,1]],[p[0],p[1],p[2],p[2]],9)}},
  fern(w,m,s,p){for(let j=0;j<6;j++){const o=[];for(let i=0;i<=3;i++){const u=i/3,a=j*1.05;o.push([0,1,2].map(e=>m[e]*cos(a)*u*.8*s+m[4+e]*(u*.9-u*u*.65)*s*1.2+m[8+e]*sin(a)*u*.8*s+m[12+e]))}w.tube(o,u=>.09*s*(1-u)+.012,j%2?p[2]:p[1],4)}},
  log(w,m,s,p){w.lathe(M(m,T(-.6*s,.2*s,0),RZ(-PI/2),S(.22*s,1.2*s,.22*s)),[[0,0],[1,0],[1,1],[0,1]],[p[5],p[3],p[3],p[5]],8);w.ball(M(m,T(.1*s,.38*s,.1*s),S(.2*s,.09*s,.2*s)),p[2],6,4)},
  pine(w,m,s,p){w.lathe(M(m,S(.12*s,.5*s,.12*s)),[[1,0],[1,1]],p[3],5);for(let j=0;j<3;j++)w.lathe(M(m,T(0,(.35+j*.45)*s,0),S((.62-j*.16)*s,.75*s,(.62-j*.16)*s)),[[0,0],[1,0],[0,1]],[p[0],p[1],j==2?'#f4f2ff':p[2]],7)},
  lamp(w,m,s,p){w.lathe(M(m,S(.07,2.6,.07)),[[2.2,0],[1,.05],[1,1]],'#4a4470',6);w.ball(M(m,T(0,2.7,0),S(.24)),'#fff3c4',8,6)},
  planter(w,m,s,p){w.box(m,.62*s,.42*s,.34*s,'#8f86a8');for(let j=-1;j<2;j++)w.ball(M(m,T(j*.38*s,.56*s,0),S(.27*s)),j?'#4f9a78':'#62ad88',7,5)},
  hut(w,m,s,p){w.lathe(M(m,S(.75*s,.8*s,.75*s)),[[1,0],[1,1]],p[5],10);w.lathe(M(m,T(0,.75*s,0),S(1.05*s,.8*s,1.05*s)),[[0,0],[1,0],[.45,.55],[0,1]],[p[0],p[0],p[1],p[1]],10);w.box(M(m,T(0,0,-.72*s)),.2*s,.46*s,.06*s,p[3]);w.ball(M(m,T(.42*s,.45*s,-.62*s),S(.12*s,.12*s,.05*s)),'#fff0c0',7,4);w.box(M(m,T(.4*s,1*s,.1*s)),.09*s,.5*s,.09*s,p[4])}
};
for(const k in TALL){const f=PROP[k];PROP[k]=(w,m,s,p)=>{const b=TALL[k](s),[y,r]=b.at(-1);tall(w,m,...b);if(k=='hut'||y+r>=2)k=='arch'?solidArch(m,s):solid(up2(m,.2),up2(m,y),b[0][1]*.82,k=='hut'?'hut':k=='kennel'?'house':k=='spire'||k=='cactus'?'rock':'tree');else SOFT.push({p:up2(m,y*.6),r:r+.2,c:p[1]});f(w,m,s,p);w.tag()}}
const solidArch=(m,s)=>{for(const x of[-1.1,1.1]){const o=[0,1,2].map(e=>m[12+e]+m[e]*x*s);solid(o,[0,1,2].map(e=>o[e]+m[4+e]*.8*s),.3*s,'rock')}};
const palette=(k,trunk='#7a5140')=>[shade(k[1],-.34),shade(k[0],-.14),shade(k[2]||k[0],.12),trunk,shade(k[0],-.5),shade(k[2]||k[0],.5)];
const THEMES={meadow:['tuft','tuft','tuft','bush','puff','pebbles','log','hut'],desert:['cactus','cactus','arch','pebbles','spire','crater'],shroom:['shroom','shroom','tuft','pebbles','fern'],rock:['crater','crater','spire','pebbles','pebbles'],jungle:['fern','fern','puff','bush','tuft','log'],snow:['pine','pine','pebbles','spire','bush'],town:['hut','hut','tuft','bush','puff','pebbles'],city:['bush','planter','lamp','planter','tuft'],light:['puff','puff','tuft','shroom','pebbles']};
const CALM=['tuft','tuft','pebbles','ball','bowl']; // trick shots: nothing you could bounce off by accident
function ballOf(w,c,r,N,col){for(let f=0;f<6;f++)for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const pt=(a,b)=>{const u=Math.tan((a/N*2-1)*PI/4),v=Math.tan((b/N*2-1)*PI/4),s=f&1?1:-1;return nrm([[s,u,v],[u,s,v],[u,v,s]][f>>1])};
  const m=pt(i+.5,j+.5),k=col(m,i,j),o=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)].map(n=>w.vert(add(c,n,r),n.map(v=>v*2),k));w.i.push(o[0],o[1],o[2],o[0],o[2],o[3])}}
function shipHatch(w){const m=frame(HP,SF,HN);w.lathe(m,[[3.3,-.12],[3.3,.05],[2.75,.12]],[ROLE.ink,'#ffffff',ROLE.ink],30);w.lathe(m,[[2.6,-.1],[2.45,.35],[2,.4],[1.75,.12],[0,.1]],['#ffffff','#ffffff',ROLE.ink,'#1fe0d0','#c8fff4'],30);
  for(let i=0;i<6;i++){const a=i/6*2*PI+.3;w.ball(M(m,RY(a),T(2.6,.25,0),S(.4,.28,.4)),i%2?ROLE.score:'#ffffff',9,6)}
  for(let i=0;i<3;i++){const q=M(m,RY(i/3*2*PI+1.6),T(3.5,0,0),RZ(-.25));w.tag(up2(q,1.1),1.1);w.lathe(M(q,S(.3)),[[1,0],[.9,1.6],[.9,1.6],[.9,3.2],[.9,3.2],[.9,5],[1.5,5.3],[1.5,6.1],[0,7]],['#ffffff','#ffffff',ROLE.ink,ROLE.ink,'#ffffff','#ffffff',ROLE.score,ROLE.score,ROLE.score],9)}w.tag()}
const far=(w,c,r,k,tilt=.4)=>w.lathe(M(T(...c),RZ(tilt),S(r)),Array.from({length:19},(_,j)=>[sin(j/18*PI),-cos(j/18*PI)]),k,28);
const halo=(w,c,r,k,a=1.35,b=1.9)=>w.lathe(M(T(...c),RZ(.5),RX(.3),S(r)),[[a,0],[a,.01],[b,.01],[b,0],[a,0]],k,52);
// the doghouse behind the hatch, door towards the player. Solid, so it also stops a shot that runs long
const SF_at=n=>flat(sub(HP,SP),n),bigKennel=(w,p,n)=>{const f=SF_at(n),m=M(frame(p,f,n),RY(PI));w.tag(up2(m,big(1.5,1.1)),big(2.6,1.9));PROP.kennel(w,m,big(2.6,1.9));w.tag();for(const x of[-.8,0,.8])solid(up2(M(m,T(x,0,0)),.8),up2(M(m,T(x,0,0)),big(2.2,1.6)),big(1,.7),'house')};
function buildSpace(){
  const keep=[[C.start[0],SN],[C.hatch[0],HN],...C.jelly.map(j=>[j[0],nrm(j[1])])];
  PL.forEach((q,pi)=>{const w=new Mesh();
    if(q.sun)ballOf(w,q.c,q.r,18,m=>hex(noise(m.map(v=>v*1.6))>.5?'#fff2a0':noise(m)>-.4?'#ffb52e':'#ff9420'));
    else if(q.water){const k=q.k.map(hex);ballOf(w,q.c,q.r,18,m=>{const h=noise(m.map(v=>v*1.8+.5));return h>1.5?k[2]:h<-1.3?hex(shade(q.k[1],-.16)):k[h>0?0:1]});for(let i=0;i<7;i++){const n=nrm([sin(i*2.4+1),.2+.5*cos(i*1.7),cos(i*2.4+1)]);w.lathe(M(frame(spot(pi,n,.02),[0,0,-1],n),RY(i),S(.42+.1*(i%3),1,.42+.1*(i%3))),[[0,.03],[.94,.03],[1,.06],[1,0]],['#4f9f63','#4f9f63','#8fd08a','#3b8550'],11)}}
    else if(q.push){w.lathe(M(T(...q.c),RZ(.5),S(q.r)),Array.from({length:25},(_,j)=>[sin(j/24*PI),-cos(j/24*PI)]),Array.from({length:25},(_,j)=>(j>>2)&1?ROLE.bounce:'#ffffff'),22)}
    else{const k=q.k.map(hex),deep=hex(shade(q.k[1],-.22)),pal=palette(q.k),th=C.trick?CALM:C.trial?[...THEMES[q.th||'meadow'],'hydrant','bowl','ball']:THEMES[q.th||'meadow'];
      ballOf(w,q.c,q.r,17,(m,i,j)=>{const h=noise(m)+.55*noise(m.map(v=>v*2.6+1)),c=h>1.75?k[2]:h<-1.7?deep:k[(i+j)&1];return lit(c,.95+.05*sin(h*3))});
      for(let i=0,n0=floor(q.r*q.r*1.05);i<n0;i++){const z=rnd()*2-1,a=rnd()*2*PI,n=[sqrt(1-z*z)*cos(a),z,sqrt(1-z*z)*sin(a)],top=n[1]>.35;if(keep.some(([k,m])=>k==pi&&dot(m,n)>.86)||onFeat({i:pi,n},.7))continue;
        const kind=th[floor(rnd()*th.length)];PROP[C.trial&&kind=='hut'?'kennel':kind](w,M(frame(spot(pi,n,-.04),[0,0,-1],n),RY(rnd()*6)),(top?.62:1.05)*(.75+rnd()*.5),pal)}
      if(q.ring)for(const[a,b,c]of[[1.45,1.72,shade(q.k[0],.35)],[1.76,1.82,shade(q.k[1],-.3)],[1.86,2.05,shade(q.k[2],.4)],[2.1,2.16,shade(q.k[0],-.1)]])w.lathe(M(T(...q.c),RZ(.35),RX(.2),S(q.r)),[[a,0],[a,.02],[b,.02],[b,0],[a,0]],c,48);
      if(pi==C.start[0])for(const v of[[.75,.62,.3],[.62,.55,.56],[-.7,.6,.35]]){const n=nrm(v);if(!onFeat({i:pi,n},1))PROP[C.trial?'kennel':'hut'](w,M(frame(spot(pi,n),[0,0,-1],n),RY(.6)),1,pal)}
      if(pi==C.hatch[0]){shipHatch(w);if(C.trial){const a=.82,n=nrm(add(HN.map(v=>v*cos(a)),SF_at(HN),sin(a)));bigKennel(w,spot(pi,n),n)}}}
    chunks.push({...up(w,false),glow:q.sun?1.1:0,det:q.push||q.sun?0:1})});
  const w=new Mesh(); // far scenery, never touched by a shot. Kept a little hazy
  far(w,[46,18,62],22,['#c47a5e','#cf8f68','#b9695a','#d8a878','#c98a62']);halo(w,[46,18,62],22,['#d8c39a','#b98aa8']);far(w,[-58,30,-120],20,['#3a86b4','#3478a8','#5aa3b8','#2f6c9c']);far(w,[64,-20,-130],16,['#a85a98','#b56fa6','#96508c']);far(w,[-50,-24,20],10,['#b89a4e','#c8ad66']);far(w,[-34,34,40],5,['#6d9c56','#86b068']);
  for(let i=0;i<100;i++){const a=rnd()*2*PI,r=36+rnd()*30,s=.3+rnd()*rnd()*2,x=cos(a)*r,z=-38+sin(a)*r*1.5,m=M(T(x,(rnd()-.5)*(i%3?16:54)-4,z),RX(rnd()*6),RY(rnd()*6),S(s,s*.7,s*.85)),k=['#6a5fa8','#8a6a92','#5a7fa8','#97806a'][i%4];w.ball(m,k,7,4);if(s>1)w.ball(M(m,T(.5,.45,.3),S(.4)),shade(k,-.3),6,4)}
  chunks.push({...up(w,false),glow:0,dim:1})}
function tree(w,m,s,k,pines,alt){
  tall(w,m,...pines?[[1.4*s,1.6*s],[2.7*s,1.25*s],[4*s,.8*s]]:[[3.1*s,2*s]]);
  if(pines){solid(m.slice(12,15),up2(m,1.2*s),.3*s,'tree');solid(up2(m,1.7*s),up2(m,1.7*s),1.25*s,'tree');solid(up2(m,3*s),up2(m,4*s),.75*s,'tree')}else{solid(m.slice(12,15),up2(m,2*s),.34*s,'tree');solid(up2(m,3.1*s),up2(m,3.1*s),1.7*s,'tree')}
  if(pines){w.lathe(M(m,S(.28*s,1.6*s,.28*s)),[[1,0],[.8,1]],k.trunk,6);for(let j=0;j<4;j++)w.lathe(M(m,T(0,(.95+j*.95)*s,0),S((1.8-j*.38)*s,1.55*s,(1.8-j*.38)*s)),[[0,0],[1,0],[.62,.38],[.5,.4],[0,1]],[k.leaf[1],k.leaf[0],k.leaf[0],j>1?'#eef0ff':k.leaf[2],j>1?'#ffffff':k.leaf[2]],9)}
  else{w.lathe(M(m,S(.32*s,2.4*s,.32*s)),[[1.5,0],[.85,.3],[.75,1]],k.trunk,7);for(const a of[0,2.3])w.tube([[0,1.5],[.5,2.1],[.8,2.5]].map(([x,y])=>[0,1,2].map(e=>m[e]*cos(a)*x*s+m[4+e]*y*s+m[8+e]*sin(a)*x*s+m[12+e])),.1*s,k.trunk,5);
    const c=M(m,T(0,3.1*s,0)),L=alt?k.leaf2:k.leaf;w.ball(M(c,S(1.45*s)),L[0],9,6);for(let j=0;j<5;j++)w.ball(M(c,RY(j*1.26+.4),T(1.02*s,(j%3-.8)*.5*s,0),S((.84-.06*(j%3))*s)),L[1+j%2],7,4);w.ball(M(c,T(.1,1*s,0),S(.8*s)),L[2],8,5)}w.tag()}
const CITY=['#5f6f9c','#8a6a8e','#4f7f8c','#a08a78','#6d6496','#7a8a9a'];
const nearBlock=(x,z,m)=>(C.blocks||[]).some(b=>x>b[0]-m&&x<b[1]+m&&z>b[2]-m&&z<b[3]+m);
const wp=(x,z,y)=>{const n=up3(x,z),r=C.R+y;return[n[0]*r,n[1]*r-C.R,n[2]*r]};
// one building: walls with lit windows, a pale rim, a tiled roof
function tower(w,[x0,x1,z0,z1,h,col],id,base=-1){const k=hex(col),lite2=hex('#ffe9a8'),dark=hex(shade(col,-.45)),rim=hex(shade(col,.55)),q=(a,n,c)=>{const o=a.map(p=>w.vert(p,n,c));w.i.push(o[0],o[1],o[2],o[0],o[2],o[3])};
  const sides=[[x0,z1,x1,z1,[0,1]],[x1,z1,x1,z0,[1,0]],[x1,z0,x0,z0,[0,-1]],[x0,z0,x0,z1,[-1,0]]];
  for(const[a,b,c,d,o]of sides){const L=hypot(c-a,d-b),n=max(1,Math.round(L/3.1)),fl=max(1,Math.round((h-base)/3.3)),N=nrm(sub(wp((a+c)/2+o[0],(b+d)/2+o[1],h),wp((a+c)/2,(b+d)/2,h)));
    for(let i=0;i<n;i++)for(let j=0;j<fl;j++){const at=(u,v,e=0)=>wp(mix(a,c,(i+u)/n)+o[0]*e,mix(b,d,(i+u)/n)+o[1]*e,mix(base,h,(j+v)/fl)),f=lit(k,.8+.2*(j+1)/fl);q([at(0,0),at(1,0),at(1,1),at(0,1)],N,f);const on=(i*7+j*5+id*3)%5<3;q([at(.2,.24,.04),at(.8,.24,.04),at(.8,.76,.04),at(.2,.76,.04)],N,on?lite2:dark)}
    const e=(u,y,m)=>wp(mix(a,c,u)+o[0]*m,mix(b,d,u)+o[1]*m,y);for(let i=0;i<n;i++)q([e(i/n,h-.45,.14),e((i+1)/n,h-.45,.14),e((i+1)/n,h+.02,.14),e(i/n,h+.02,.14)],N,rim)}
  const nx=max(1,Math.round((x1-x0)/3)),nz=max(1,Math.round((z1-z0)/3)),t0=hex(shade(col,.22)),t1=hex(shade(col,.3));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const X=u=>mix(x0-.14,x1+.14,u/nx),Z=u=>mix(z1+.14,z0-.14,u/nz),edge=i==0||j==0||i==nx-1||j==nz-1,n=up3(X(i+.5),Z(j+.5)).map(v=>v*2);q([wp(X(i),Z(j),h),wp(X(i+1),Z(j),h),wp(X(i+1),Z(j+1),h),wp(X(i),Z(j+1),h)],n,(i+j)&1?t0:t1)}}
const skyline=(w,x,z,wd,dp,h,col)=>tower(w,[x-wd/2,x+wd/2,z-dp/2,z+dp/2,h,shade(col,-.12)],floor(abs(z)),-7);
function buildWorld(){
  const st=1.5,k=C.k,cs=Object.fromEntries(['fair','moss','sand','ice','wild','shore'].map(n=>[n,(k[n]||k.moss).map(hex)])),z0=C.start[1]+16.5,z1=C.hatch[1]-18,rows=Math.ceil((z0-z1)/st),per=13,pal=palette(k.moss,k.trunk),wildPal=palette(k.wild,k.trunk),pine=C.pines;
  const shoreAt=(x,z)=>C.ponds.some(p=>oval(x,z,p.o)<1.66&&!(p.swim&&land(x,z)>p.y+1)),grain=(x,z)=>.955+.045*sin(x*.31+z*.17)+.03*sin(x*.9-z*.7+1);
  for(let r0=0;r0<rows;r0+=per){const w=new Mesh();
    for(let r=r0;r<min(rows,r0+per);r++){const z=z0-r*st;for(let x=-34.5;x<34.4;x+=st){
      const X=x+st/2,Z=z-st/2,wild=abs(X)>28.6||Z>C.start[1]+11||Z<C.hatch[1]-13,g=wild?'wild':shoreAt(X,Z)?'shore':kindAt(X,Z),set=cs[g];
      const n=slope(X,Z),hi=clamp(land(X,Z)*.022,-.06,.1),rim=g=='fair'&&pathGap(X,Z)>C.wide-1.3&&hypot(X-C.hatch[0],Z-C.hatch[1])>9?.93:1,c=lit(g=='fair'?set[(floor(X/4.5)+floor(Z/4.5))&1]:set[floor(rnd()*set.length)],(grain(X,Z)+hi)*rim);
      const n2=n.map(v=>v*2),o=[[x,z],[x+st,z],[x+st,z-st],[x,z-st]].map(([a,b])=>{const u=up3(a,b),q=C.R+street(a,b);return w.vert([u[0]*q,u[1]*q-C.R,u[2]*q],n2,c)});w.i.push(o[0],o[1],o[2],o[0],o[2],o[3])}}
    const za=z0-r0*st,zb=za-per*st,at=(x,z,h=-.05,a=rnd()*6)=>M(frame(surfAt(x,z,h),SF,up3(x,z)),RY(a)),here=z=>z<=za&&z>zb,free1=(x,z,m)=>!nearBlock(x,z,m)&&!(inPond(x,z)&&land(x,z)<inPond(x,z).y+.5)&&hypot(x-C.start[0],z-C.start[1])>4&&hypot(x-C.hatch[0],z-C.hatch[1])>6.5&&!onFeat({x,z},m)&&!C.jelly.some(j=>hypot(x-j[0],z-j[1])<j[2]+1.4);
    let inland=THEMES[C.city?'city':C.inland||(pine?'snow':'jungle')];if(C.trial)inland=[...inland,'hydrant','ball'];if(C.trick)inland=CALM;
    for(let i=0;i<44;i++){const x=rnd()*60-30,z=za-rnd()*(za-zb),g=kindAt(x,z);if(z<z1+3||g=='sand'||g=='ice'||!free1(x,z,1))continue;const edge=abs(x)>27.5;
      if(g=='fair'){if(i%2)PROP.tuft(w,at(x,z),.34,[0,shade(k.fair[1],-.16),shade(k.fair[0],-.08)])}
      else PROP[edge?(C.city?['planter','lamp','bush','planter']:['spire','pebbles','bush','arch'])[i%4]:inland[floor(rnd()*inland.length)]](w,at(x,z),edge?1.1:.62+rnd()*.4,edge?wildPal:pal)}
    for(let i=0;i<C.path.length-1;i++){const[a,b]=C.path[i],[c,d]=C.path[i+1],L=hypot(c-a,d-b);for(let s=0;s<L;s+=2.1)for(const e of[-1,1]){const x=a+(c-a)*s/L+e*(d-b)/L*-C.wide,z=b+(d-b)*s/L+e*(c-a)/L*C.wide;if(here(z)&&abs(pathGap(x,z)-C.wide)<.5&&free1(x,z,.6)&&!shoreAt(x,z)&&kindAt(x+e*.01,z)!='sand')w.ball(M(at(x,z,0),S(.26+rnd()*.12,.17,.24)),i+s&1?k.kerb:shade(k.kerb,-.12),6,4)}} // stones along the path
    for(const p of C.ponds){const[a,b,rx,rz]=p.o;for(let i=0;i<34;i++){const q=i/34*2*PI,m=1.13+rnd()*.1,x=a+cos(q)*rx*m,z=b+sin(q)*rz*m;if(!here(z)||onFeat({x,z},.8))continue;
      if(p.glow)w.lathe(M(at(x,z,-.2),RZ(rnd()*.5-.25),S(.3,.9+rnd()*1,.3)),[[1,0],[.7,.5],[0,1]],[ROLE.ink,shade(k.shore[0],-.2),ROLE.danger],5);
      else if(i%3)for(let j=0;j<3;j++){w.lathe(M(at(x+j*.22,z,-.1,0),RZ((j-1)*.16),S(.045,1.2+rnd()*.6,.045)),[[1,0],[.7,1]],pal[1],4);if(j==1)w.ball(M(at(x+.22,z,1.25,0),S(.09,.24,.09)),k.trunk,5,4)}
      else PROP.pebbles(w,at(x,z),1.3,pal)}
      if(!p.glow)for(let i=0;i<9;i++){const q=i*2.4,u=.35+.1*(i%6),x=a+cos(q)*rx*u,z=b+sin(q)*rz*u;if(!here(z)||onFeat({x,z},1.2))continue;const n=up3(x,z),r=C.R+p.y+.04;w.lathe(M(frame([n[0]*r,n[1]*r-C.R,n[2]*r],SF,n),RY(q),S(.7+.1*(i%3),1,.7+.1*(i%3))),[[0,.03],[.94,.03],[1,.07],[1,0]],[pal[1],pal[1],pal[2],pal[0]],11)}}
    for(const s of[-29,29])for(let z=Math.ceil(za/7)*7-7;z>zb;z-=7){const m=at(s,z,0);w.lathe(M(m,S(.16,1.5,.16)),[[1,0],[1,.6],[1,.6],[1,1],[0,1]],['#ffffff','#ffffff',ROLE.danger,ROLE.danger,ROLE.danger],7)} // out-of-bounds posts
    C.trees.forEach(([x,z,s],i)=>here(z)&&tree(w,at(x,z),s,k,pine,i%3==1));
    C.stones.forEach(([x,z,r])=>here(z)&&(w.tag(surfAt(x,z,r*.6),r*1.15),w.ball(M(at(x,z,r*.35),S(r)),k.rock,10,7),w.ball(M(at(x+r*.75,z+.5,.12),S(r*.42)),shade(k.rock,-.18),7,5),w.ball(M(at(x-r*.2,z-r*.1,r*1.12),S(r*.62,r*.28,r*.6)),pal[2],8,4),w.tag()));
    if(C.city)for(const s of[-1,1])for(let z=za-5,i=0;z>zb;z-=9.5,i++)skyline(w,s*(37+rnd()*2),z,8+rnd()*3,8,10+rnd()*16,CITY[(i+r0+(s>0?2:0))%CITY.length]);
    else for(const s of[-1,1])for(let z=za-3,i=0;z>zb;z-=5.4,i++)tree(w,at(s*(30.4+rnd()*1.4),z),1.2+rnd()*1.2,k,pine,(i+r0)%2);
    if(here(C.hatch[1])){shipHatch(w);if(C.trial){const x=C.hatch[0],z=C.hatch[1]-5.4;bigKennel(w,surfAt(x,z,-.1),up3(x,z))}}
    if(!C.city&&here(C.start[1]-3))for(const[x,z,s]of[[-8,-1,1.5],[-12,3,1.2],[-10,-6,1.1],[10,3,1.3]])if(free1(C.start[0]+x,C.start[1]+z,1.6))PROP[C.trial?'kennel':'hut'](w,at(C.start[0]+x,C.start[1]+z,0,x<0?-2.2:2.4),s,palette(k.wild,k.trunk));
    const zt0=C.hatch[1]-13.6;if(!C.city&&here(zt0))for(const x of[-21,-14,-3,6,17,23])PROP[C.trial?'kennel':'hut'](w,at(x,zt0-rnd()*.8,-.2,PI+rnd()*.5),1.5+rnd()*.6,palette(x%2?k.wild:k.leaf,k.trunk)); // the village behind the hatch
    chunks.push({...up(w,false),glow:0,det:1})}
  if(C.blocks){const rows=new Map();for(const b of C.blocks){const k=floor((b[2]+b[3])/40);rows.has(k)?rows.get(k).push(b):rows.set(k,[b])}for(const l of rows.values())l.forEach((b,i)=>{const w=new Mesh();tower(w,b,i);chunks.push({...up(w,false),glow:0,det:0,box:b})})}
  {const w=new Mesh();ballOf(w,[0,-C.R,0],C.R-5,26,(m,i,j)=>lit(cs.wild[noise(m.map(v=>v*2))>.9?2:(i+j)&1],.94));
    for(let i=0;i<34;i++){const s=i%2?1:-1,a=rnd(),x=s*(44+rnd()*24),z=(a*2-1)*(C.map.l+22),n=up3(x,z),r=C.R-5.6,h=7+rnd()*11,b=6+rnd()*7,m=M(frame([n[0]*r,n[1]*r-C.R,n[2]*r],SF,n),RY(rnd()*6),S(b,h,b)),c=k.hills[i%k.hills.length];if(C.city){w.box(M(m,S(1/b,1/h,1/b)),4+rnd()*3,h*(1.2+rnd()),4+rnd()*3,shade(c,(i%3-1)*.08));continue}w.lathe(m,[[1.1,0],[.86,.35],[.5,.74],[.3,.86],[0,1]],[shade(c,-.18),c,c,pine?'#ffffff':shade(c,.2),pine?'#ffffff':shade(c,.28)],9)}
    chunks.push({...up(w,false),glow:0,dim:1,det:1})}
  {const w=new Mesh();if(pine){far(w,[-70,46,-150],20,['#c9a2c4','#b78ab6','#d8bcd4']);halo(w,[-70,46,-150],20,['#a8b4e0','#b09ad0']);far(w,[80,64,-120],8,['#8aa8d8','#7a98cc'])}
    else{far(w,[70,52,-150],22,['#d89a72','#e0ab84','#cc8a66','#e6bb98']);halo(w,[70,52,-150],22,['#ead8b8','#d8a898']);far(w,[-74,66,-110],9,['#a99ad0','#988ac4']);
      for(let i=0;i<12;i++){const c=add(surfAt((i%2?1:-1)*(48+i*4),sin(i*2.4)*60-15),[0,1,0],24+i*2.2);for(let j=0;j<5;j++)w.ball(M(T(c[0]+j*3.2-6,c[1]+(j%2)*1.1,c[2]+j%3),S(3.6-abs(j-2)*.7,2-abs(j-2)*.2,2.8)),j%2?'#ffffff':'#fff4ea',9,5)}}
    chunks.push({...up(w,false),glow:pine?0:.1,dim:1})}
  for(const p of C.ponds){const w=new Mesh(),[a,b,rx,rz]=p.o,n=36,pt=(u,q)=>{const x=a+cos(q)*rx*1.22*u,z=b+sin(q)*rz*1.22*u,d=up3(x,z),r=C.R+p.y;return[[d[0]*r,d[1]*r-C.R,d[2]*r],d]},c0=hex(p.c),c1=hex(p.edge);
    for(let i=0;i<8;i++)for(let j=0;j<=n;j++){const[v,d]=pt(i/7,j/n*2*PI);w.vert(v,d,lerp(c0,c1,sst(.45,.86,i/7+.05*sin(j*2.1+i))))}for(let i=0;i<7;i++)for(let j=0;j<n;j++){const o=i*(n+1)+j;w.i.push(o,o+n+1,o+1,o+1,o+n+1,o+n+2)}
    waters.push({...up(w,false),glow:p.lum||p.glow||.1})}
}
/* the gravity map: lines of equal pull round every planet, like height lines on a hiking map. Packed close together = pulls hard */
const PULL=[[1.6,'#4fd8ff',.09],[3,'#7fa2ff',.12],[6,'#ffd23c',.15],[11,'#ff8a2a',.19],[18,'#ff3d8b',.24]],pullTint=g=>g<9?PULL[0][1]:g<18?PULL[2][1]:PULL[4][1];
// the sheet the lines are drawn on. It runs through the middle of every planet, rising and falling between them
const fieldY=(x,z)=>{if(C.sling)return C.field;let a=0,b=0;for(const q of PL){const w=1/((x-q.c[0])**2+(z-q.c[2])**2+1)**2;a+=w*q.c[1];b+=w}return a/b};
// Gravity on or off, for any space level. auto: only where the level is about gravity. Trick shots always decide for themselves
const gravOn=()=>!W3&&(C.trick||set_.grav=='auto'?C.field!=null:set_.grav=='on'),showField=()=>{if(gravOn()&&!chunks.some(m=>m.field))fieldMap()};
const flipGrav=()=>{const v=!gravOn();set_.grav=v?'on':'off';opts();showField();note(v?440:660,.16,'triangle',v?880:330,.12);pop(v?'Gravity on':'Gravity off');ui()};
function fieldMap(){const w=new Mesh(),m=C.map,s=.8,x0=m.c[0]-m.w-6,z0=m.c[2]-m.l-6,nx=floor((m.w*2+12)/s),nz=floor((m.l*2+12)/s),g=new Float32Array((nx+1)*(nz+1)),P0=(i,j)=>{const x=x0+i*s,z=z0+j*s;return[x,fieldY(x,z),z]};
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const p=P0(i,j);g[j*(nx+1)+i]=PL.some(q=>hypot(p[0]-q.c[0],p[2]-q.c[2])<q.r-.8)?99:len(pull(p))}
  for(const[lvl,col,w0]of PULL){const c=hex(col),wd=w0*1.5;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],v=q.map(([a,b])=>g[b*(nx+1)+a]-lvl),x=[];
    for(let k=0;k<4;k++){const a=v[k],b=v[(k+1)%4];if(a>0!=b>0)x.push(lerp(P0(...q[k]),P0(...q[(k+1)%4]),a/(a-b)))}
    for(let k=0;k+1<x.length;k+=2){const[a,b]=[x[k],x[k+1]],d=nrm(sub(b,a)),n=[-d[2]*wd/2,0,d[0]*wd/2],o=w.n;for(const[p,e]of[[a,1],[a,-1],[b,1],[b,-1]])w.vert(add(p,n,e),[0,1,0],c);w.i.push(o,o+1,o+2,o+2,o+1,o+3)}}}
  chunks.push({...up(w,false),glow:1.1,dim:1,field:1})}
function load(i){
  lv=i;C=LEVELS[i];W3=C.kind=='world';[...chunks,...waters].forEach(free);chunks=[];waters=[];seed=11+i*97;taken.clear();HARD.clear();SOFT=[];camOpt=0;FE=[];FLAT=[];ride=null;
  if(W3)FLAT=(C.feats||[]).filter(f=>f.at&&!(C.blocks&&nearBlock(...f.at,4))&&['disc','posts','seesaw','bloom'].includes(f.t)).map(f=>[...f.at,f.t=='bloom'?1.4:3.1,land(...f.at)]);
  if(W3){PL=[{c:[0,-C.R,0],r:C.R,k:C.k.moss}];const[sx,sz]=C.start,[hx,hz]=C.hatch;SP=surfAt(sx,sz);SN=up3(sx,sz);HP=surfAt(hx,hz);HN=up3(hx,hz);SF=flat(sub(HP,SP),SN);
    jellyAt=C.jelly.map(([x,z,r])=>({p:surfAt(x,z,r*.45),n:up3(x,z),r}));DISH=C.dish.map(([x,z,h])=>surfAt(x,z,h));RING=C.rings.map(([x,z,h,a,b])=>({p:surfAt(x,z,h),to:surfAt(a,b)}));
    SOLID=[...C.trees.map(([x,z,s])=>({p:surfAt(x,z,(C.pines?2.4:3.1)*s),r:1.75*s,e:.25,tree:1})),...C.stones.map(([x,z,r])=>({p:surfAt(x,z,r*.35),r,e:.5}))];
    LIFT=(C.lift||[]).map(([x,z,h])=>({x,z,h,p:surfAt(x,z),n:up3(x,z)}));C.map={c:[0,0,0],w:30,l:(C.start[1]-C.hatch[1])/2+7}}
  else{PL=C.planets;SN=nrm(C.start[1]);SP=spot(C.start[0],SN);HN=nrm(C.hatch[1]);HP=spot(C.hatch[0],HN);SF=flat(sub(HP,SP),SN);
    jellyAt=C.jelly.map(([i,n,r])=>({p:spot(i,n,r*.45),n:nrm(n),r}));DISH=C.dish;RING=C.rings.map(([x,y,z,i])=>({p:[x,y,z],to:spot(i,[0,1,0])}));SOLID=[];LIFT=[]}
  makeFeats();makeGear();(W3?buildWorld:buildSpace)();showField();bakeFeats();tags();
  for(const s of SOLID)if(!s.tree){solid(s.p,s.p,s.r,'rock')}for(let i=0;i<3;i++){const m=M(frame(HP,SF,HN),RY(i/3*2*PI+1.6),T(3.5,0,0),RZ(-.25));solid(m.slice(12,15),up2(m,1.9),.3,'post')}if(W3)for(const s of[-29,29])for(let z=Math.ceil((C.start[1]+16.5)/7)*7;z>C.hatch[1]-18;z-=7)solid(surfAt(s,z),surfAt(s,z,1.5),.16,'post');
  for(const f of FE){if(f.t=='tube')f.way.forEach((w,q)=>{for(let k=q?f.fork:1;k<w.pts.length;k++)if(w.d[k-1]>2.4&&w.d[k]<w.d.at(-1)-2)solid(w.pts[k-1],w.pts[k],big(1.2,1),'tube')});if(f.esc)for(let s=0;s<f.len-1;s+=1.5){const a=add(f.pa.pt(0,s),f.pa.nAt(0,s),-.5),b=add(f.pa.pt(0,min(f.len,s+1.5)),f.pa.nAt(0,s),-.5);if(near(a).gap>1.6)solid(a,b,.35,'belt')}if(f.t=='belt'&&f.out.length>1){const e=f.pa.pt(big(2.6,1.7),f.len-.4,0);solid(e,add(e,f.pa.nAt(0,f.len),big(2.2,1.4)),big(.4,.26),'post')}}
  solidGear();
  DEW=C.trails.flatMap(a=>{const[p,n,y,pw,l]=W3?[surfAt(a[0],a[1],R),up3(a[0],a[1]),...a.slice(2)]:[spot(a[0],a[1],R),nrm(a[1]),...a.slice(2)],q=trace(p,kick(heading(p,n),n,y,pw,l>4?l:PRESET[l]),6,(W3?a[5]:a[5])||0,n),k=min(6,floor(q.length/11));return Array.from({length:k},(_,j)=>q[floor((j+1.6)/(k+1.6)*q.length)])});
  gust=[0,0];pos=fresh();nup=SN;DEW=DEW.filter(p=>{if(!C.blocks)return true;const[x,z]=coords(p),y=hypot(p[0],p[1]+C.R,p[2])-C.R;return y>(roofAt(x,z)??-9)+.3});eye=add(add(pos,SF,5.6),SN,2);at=add(pos,SN,.5);cu=[...SN];DEW.push(...featDew());drawMini()}

