
/* ---------- the characters ----------
   Each one is sculpted from a short list of soft shapes that melt into each other, and turned into a mesh the first time it is needed.
   e: an egg shape [centre, radii, turn].  c: a limb [from, to, thickness there, thickness here].  k: how softly it melts into the rest.
   dye: a shape that only colours what it covers. -z is forward, y is up, and the soles of the feet are at y = -1 */
function eggOrLimb(q,X,Y,Z){
  if(q.e){const[c,r,m]=q.e;let x=X-c[0],y=Y-c[1],z=Z-c[2];if(m){const a=m[0]*x+m[1]*y+m[2]*z,b=m[4]*x+m[5]*y+m[6]*z;z=m[8]*x+m[9]*y+m[10]*z;x=a;y=b}
    x/=r[0];y/=r[1];z/=r[2];const a=sqrt(x*x+y*y+z*z);x/=r[0];y/=r[1];z/=r[2];const b=sqrt(x*x+y*y+z*z);return b<1e-6?-min(r[0],r[1],r[2]):a*(a-1)/b}
  const[a,b,r,s]=q.c,x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],i=X-a[0],j=Y-a[1],k=Z-a[2];let u=(i*x+j*y+k*z)/(x*x+y*y+z*z);u=u<0?0:u>1?1:u;const e=i-x*u,f=j-y*u,g=k-z*u;return sqrt(e*e+f*f+g*g)-r-(s-r)*u}
const skinOf=parts=>{const S1=parts.filter(q=>!q.dye);return(x,y,z)=>{let d=9;for(const q of S1){const e=eggOrLimb(q,x,y,z),k=q.k??.12,g=k-abs(d-e);d=e<d?e:d;if(g>0)d-=g*g/k*.25}return d}};
Mesh.prototype.sculpt=function(parts,cell=.085){
  const S1=parts.filter(q=>!q.dye).map(q=>({...q,rgb:hex(q.col),k:q.k??.12})),D1=parts.filter(q=>q.dye).map(q=>({...q,rgb:hex(q.col)}));
  const F=(x,y,z)=>{let d=9;for(let i=0;i<S1.length;i++){const q=S1[i],e=eggOrLimb(q,x,y,z),k=q.k,g=k-abs(d-e);d=e<d?e:d;if(g>0)d-=g*g/k*.25}return d};
  const paint=p=>{let c=[0,0,0],W=0,m=9;const e=S1.map(q=>eggOrLimb(q,...p));for(const v of e)m=min(m,v);S1.forEach((q,i)=>{const w=exp((m-e[i])*70);if(w>.01){c=add(c,q.rgb,w);W+=w}});c=c.map(v=>v/W);
    for(const q of D1){const u=sst(.018,-.018,eggOrLimb(q,...p));if(u)c=lerp(c,q.rgb,u)}return c}; // edges between colours are softened by a hair, so they never look like saw teeth
  let lo=[9,9,9],hi=[-9,-9,-9];for(const q of S1){const r=q.e?max(...q.e[1]):max(q.c[2],q.c[3]);for(const c of q.e?[q.e[0]]:[q.c[0],q.c[1]])for(let i=0;i<3;i++){lo[i]=min(lo[i],c[i]-r);hi[i]=max(hi[i],c[i]+r)}}
  lo=lo.map(v=>v-cell*1.5);const B=4,n=hi.map((v,i)=>Math.ceil((v+cell*1.5-lo[i])/cell/B)*B+1),at=(i,j,k)=>(k*n[1]+j)*n[0]+i,g=new Float32Array(n[0]*n[1]*n[2]).fill(9),id=new Int32Array(g.length).fill(-1),far=B*cell*1.25;
  for(let K=0;K<n[2]-1;K+=B)for(let J=0;J<n[1]-1;J+=B)for(let Q=0;Q<n[0]-1;Q+=B){const h=B/2*cell,d=F(lo[0]+Q*cell+h,lo[1]+J*cell+h,lo[2]+K*cell+h),skip=abs(d)>far; // nothing of the surface in this block: do not look closer
    for(let k=K;k<=K+B;k++)for(let j=J;j<=J+B;j++)for(let i=Q;i<=Q+B;i++){const a=at(i,j,k);if(g[a]==9)g[a]=skip?d:F(lo[0]+i*cell,lo[1]+j*cell,lo[2]+k*cell)}}
  const tilt=p=>{const h=.012,d=F(...p);return[d,nrm([F(p[0]+h,p[1],p[2])-d,F(p[0],p[1]+h,p[2])-d,F(p[0],p[1],p[2]+h)-d])]},v=new Float32Array(8);
  for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){let x=0,y=0,z=0,c=0,neg=0;for(let q=0;q<8;q++){v[q]=g[at(i+(q&1),j+(q>>1&1),k+(q>>2))];if(v[q]<0)neg++}if(!neg||neg>7)continue;
    for(let a=0;a<8;a++)for(let b=1;b<8;b*=2)if(!(a&b)&&v[a]<0!=v[a|b]<0){const u=v[a]/(v[a]-v[a|b]);x+=(a&1)+(b==1?u:0);y+=(a>>1&1)+(b==2?u:0);z+=(a>>2)+(b==4?u:0);c++}
    let p=[lo[0]+(i+x/c)*cell,lo[1]+(j+y/c)*cell,lo[2]+(k+z/c)*cell],[d,m]=tilt(p);p=add(p,m,-d);[d,m]=tilt(p);id[at(i,j,k)]=this.vert(p,m,paint(p))}
  const quad=(a,b,c,d,f)=>{if(min(a,b,c,d)<0)return;f?this.i.push(a,b,c,a,c,d):this.i.push(a,c,b,a,d,c)};
  for(let k=1;k<n[2]-1;k++)for(let j=1;j<n[1]-1;j++)for(let i=1;i<n[0]-1;i++){const s=g[at(i,j,k)]<0;
    if(s!=g[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],s);
    if(s!=g[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],s);
    if(s!=g[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],s)}
  return this};
// who you can play: name, shape, and the face they pull when nothing is happening
// the dogs are in two crews, the Cosmutts and the Wagstronauts, and carry the first names of people, and one dog, who really went to space
const CAST=[['Sally','corgi','happy','Cheerful','Cosmutt'],['Belka','dalmatian','thrill','Excitable','Cosmutt'],['Deke','frenchie','mad','Grumpy','Wagstronaut'],['Yuri','husky','smirk','Dramatic','Wagstronaut'],['Gordo','beagle','sleepy','Sleepy','Cosmutt'],['Mae','poodle','smirk','Fancy','Wagstronaut'],
  ['Pocket','classic','calm','Kind'],['Bean','bean','happy','Bubbly'],['Zip','zip','focus','Serious'],['Flop','flop','sad','Shy'],['Rally','racer','smirk','Cocky']],ROOS=CAST.map(c=>c[0]),KIND=CAST.map(c=>c[1]);
const PAL={corgi:{fur:'#e08a3c',cream:'#fff6e6',ear:'#ff9fb0',suit:'#12a89f',trim:'#fff6e6',boot:'#3b2f86',dark:'#b8641f'},
 dalmatian:{fur:'#f4f1ea',cream:'#ffffff',ear:'#2a2438',suit:'#ffc933',trim:'#3b2f86',boot:'#3b2f86',dark:'#2a2438'},
 frenchie:{fur:'#d6ae82',cream:'#5e4a4a',ear:'#ff9fb0',suit:'#ff5a86',trim:'#fff6e6',boot:'#1d1147',dark:'#4a383a'},
 husky:{fur:'#66768f',cream:'#ffffff',ear:'#ffb3c4',suit:'#7a4fe0',trim:'#d9fbff',boot:'#1d1147',dark:'#2f3a50'},
 beagle:{fur:'#b8683a',cream:'#fff6e6',ear:'#8a4526',suit:'#3f6bff',trim:'#ffe45c',boot:'#5a4a9a',dark:'#4a2a20'},
 poodle:{fur:'#8a5a46',cream:'#b98a70',ear:'#6e4433',suit:'#00b98a',trim:'#ffe45c',boot:'#1d1147',dark:'#4a2c22'},
 classic:{fur:'#c9824a',cream:'#ffe6c4',ear:'#ff9fb0',suit:'#ff7a1f',trim:'#fff6e6',boot:'#3b2f86'},
 bean:{fur:'#a9b4c9',cream:'#f6f8ff',ear:'#ffb3c4',suit:'#3f6bff',trim:'#ffe45c',boot:'#1d1147'},
 zip:{fur:'#b5533c',cream:'#ffd9b0',ear:'#ff9f8a',suit:'#00b98a',trim:'#fff6e6',boot:'#ffd23c'},
 flop:{fur:'#e0b57e',cream:'#fff3dc',ear:'#ff9fb0',suit:'#ff3f9a',trim:'#d9fbff',boot:'#5a4a9a'},
 racer:{fur:'#6f5a7e',cream:'#e9dcf2',ear:'#ff9fc4',suit:'#fff6e6',trim:'#ff4630',boot:'#1d1147'}};
const both=f=>[-1,1].flatMap(f);
// team: the player's colour, so everyone can be told apart. Without one, a kangaroo wears its own colours
function design(kind,air,team){const c={...PAL[kind]},m=new Mesh(),P=[],g=new Mesh();const ink='#1d1147';if(team)kind=='racer'?c.trim=team.a:(c.suit=team.a,c.trim=team.b);
  const face={dark:c.dark||shade(c.fur,-.45),fur:c.fur},eye=(x,y,z,r,iris)=>Object.assign(face,{x,y,z,r,iris});
  const tanks=(x,y,z,r,h,col,cap)=>{for(const s of[-1,1]){m.lathe(M(T(s*x,y,z),S(r)),[[0,0],[.85,.08],[1,.35],[1,h],[.72,h+.45],[0,h+.62]],[col,col,col,col,cap,cap],16);m.lathe(M(T(s*x,y,z),S(r)),[[.5,.05],[.86,-.62],[.7,-.6],[.35,0]],['#5a4a9a','#5a4a9a','#8f86c9','#8f86c9'],14);m.lathe(M(T(s*x,y+r*h*.55,z),S(r)),[[1.0,-.14],[1.06,-.1],[1.06,.1],[1.0,.14]],cap,16)}};
  const legs=(x,w,foot,thigh)=>{both(s=>{if(air){P.push({e:[[s*x,-.6,.26],[w,thigh,w*1.25],RX(.55)],col:c.suit,k:.16},{c:[[s*x*1.02,-.82,.42],[s*x*1.06,-1.12,.68],.15,.11],col:c.suit,k:.1},{e:[[s*x*1.12,-1.36,.44],[.15,.12,foot*.72],RX(-.95)],col:c.boot,k:.07},{e:[[s*x*1.17,-1.36-foot*.5,.44-foot*.36],[.17,.13,.2],RX(-.95)],col:c.trim,k:.05})}
      else P.push({e:[[s*x,-.46,.16],[w,thigh,w*1.4],RX(-.35)],col:c.suit,k:.16},{c:[[s*x*1.03,-.66,.36],[s*x*1.04,-.84,.2],.15,.12],col:c.suit,k:.1},{e:[[s*x*1.08,-.87,-foot*.34],[.165,.13,foot*.82]],col:c.boot,k:.07},{e:[[s*x*1.1,-.865,-foot*.98],[.18,.135,.2]],col:c.trim,k:.05});return[]})};
  const arms=(x,y,z,r,up)=>{both(s=>{const h=air?[s*(x+.42),y+.34,z-.18]:[s*(x+.03),y-.22+(up||0),z-.4];P.push({c:[[s*x*.86,y,z],h,r,r*.85],col:c.suit,k:.12},{e:[h,[r*1.25,r*1.2,r*1.25]],col:c.trim,k:.03});return[]})};
  const tail=(pts,col)=>{for(let i=0;i<pts.length-1;i++)P.push({c:[pts[i].slice(0,3),pts[i+1].slice(0,3),pts[i][3],pts[i+1][3]],col:col||c.fur,k:.12})};
  const ear=(s,at,r,tilt,lean=-.1)=>{const q=M(RZ(s*tilt),RX(lean)),q2=[q[0],q[4],q[8],0,q[1],q[5],q[9],0,q[2],q[6],q[10],0,0,0,0,1],inv=q;P.push({e:[at,r,inv],col:c.fur,k:.08},{e:[[at[0],at[1]-.02,at[2]-r[2]*.95],[r[0]*.6,r[1]*.74,r[2]*.75],inv],col:c.ear,dye:1})};
  const nose=(y,z,r)=>{m.ball(M(T(0,y,z),S(r*1.25,r*.85,r)),ink,12,8);m.ball(M(T(-r*.35,y+r*.4,z-r*.6),S(r*.3)),'#ffffff',6,5)};
  const smile=(y,z,w)=>Object.assign(face,{my:y,mz:z,mw:w});
  const ring=(y,r,col,z=0)=>m.lathe(T(0,y,z),[[r*.84,-.1],[r,-.05],[r,.06],[r*.84,.11]],col,26);
  const glass=(ctr,r)=>g.ball(M(T(...ctr),S(...r)),'#c8f6ff',30,20);
  if(kind=='classic'){
    P.push({e:[[0,-.22,.06],[.52,.56,.46]],col:c.suit,k:.1});legs(.42,.27,.62,.36);arms(.46,.02,-.16,.125);tail([[0,-.46,.38,.3],[0,-.76,.86,.22],[0,-.86,1.36,.14],[0,-.7,1.78,.09],[0,-.45,1.98,.07]]);
    P.push({e:[[0,-.27,-.4],[.3,.24,.12]],col:c.trim,k:.05},{c:[[-.24,-.12,-.47],[.24,-.12,-.47],.05,.05],col:c.boot,k:.02});
    P.push({e:[[0,.8,.02],[.47,.44,.44]],col:c.fur,k:.1},{c:[[0,.68,-.26],[0,.62,-.56],.27,.19],col:c.cream,k:.14},{e:[[0,.52,-.2],[.3,.2,.3]],col:c.cream,k:.12});both(s=>(ear(s,[s*.33,1.47,.1],[.2,.5,.09],.3),[]));
    eye(.25,.88,-.37,.12);nose(.71,-.74,.085);smile(.545,-.72,.12);ring(.3,.62,'#ffffff');glass([0,.8,-.08],[.84,.8,.86]);both(s=>(m.lathe(M(T(s*.315,1.53,.075),RZ(-s*.3),RX(.1),S(1.14,1,.78)),[[.15,-.06],[.24,-.045],[.26,.01],[.235,.06],[.15,.075]],c.trim,24),[]));
    tanks(.24,-.42,.52,.2,2.5,'#ffffff',c.suit)}
  if(kind=='bean'){
    P.push({e:[[0,-.18,.04],[.66,.7,.6]],col:c.suit,k:.12});legs(.46,.24,.72,.28);arms(.62,.0,-.18,.11);tail([[0,-.5,.5,.3],[0,-.78,.92,.23],[0,-.85,1.32,.17],[0,-.72,1.58,.12]]);
    P.push({e:[[0,-.2,-.47],[.34,.34,.14]],col:c.trim,k:.05});
    P.push({e:[[0,.72,.02],[.54,.45,.48]],col:c.fur,k:.16},{c:[[0,.62,-.3],[0,.57,-.56],.27,.2],col:c.cream,k:.14});both(s=>(ear(s,[s*.36,1.29,.06],[.2,.36,.1],.42),[]));
    eye(.29,.8,-.4,.125);nose(.67,-.75,.09);smile(.5,-.73,.1);ring(.3,.72,c.trim);glass([0,.98,-.06],[.86,.92,.9]);
    m.lathe(M(T(0,-.5,.62),S(.3)),[[0,0],[.85,.08],[1,.35],[1,1.9],[.72,2.4],[0,2.6]],['#ffffff','#ffffff','#ffffff','#ffffff',c.trim,c.trim],18);m.lathe(M(T(0,-.5,.62),S(.3)),[[.5,.05],[.8,-.5],[.62,-.5],[.35,0]],'#5a4a9a',14);both(s=>(m.ball(M(T(s*.26,-.22,.64),RZ(s*.5),S(.2,.08,.12)),c.trim,10,7),[]))}
  if(kind=='zip'){
    P.push({e:[[0,-.18,.08],[.38,.56,.36],RX(.12)],col:c.suit,k:.1});legs(.36,.23,.78,.44);arms(.36,.1,-.12,.1,.08);tail([[0,-.42,.34,.25],[0,-.72,.84,.18],[0,-.88,1.36,.12],[0,-.8,1.88,.085],[0,-.46,2.2,.06]]);
    P.push({e:[[0,-.16,.05],[.07,.9,.9],RZ(.75)],col:c.trim,dye:1});
    P.push({e:[[0,.82,.02],[.4,.4,.42]],col:c.fur,k:.1},{c:[[0,.72,-.24],[0,.62,-.74],.24,.14],col:c.cream,k:.14});both(s=>(ear(s,[s*.23,1.66,.14],[.14,.64,.08],.12,.05),[]));
    eye(.22,.9,-.36,.11);nose(.7,-.89,.075);smile(.555,-.82,.09);ring(.34,.55,c.boot);glass([0,.82,-.16],[.74,.72,.86]);both(s=>(g.ball(M(T(s*.235,1.68,.13),RZ(-s*.12),S(.24,.76,.19)),'#c8f6ff',18,14),[]));
    tanks(.17,-.36,.46,.15,3.2,c.boot,'#ffffff');both(s=>(m.ball(M(T(s*.42,-.16,.5),RZ(s*.95),S(.05,.3,.17)),'#ff4630',10,8),[]))}
  if(kind=='flop'){
    P.push({e:[[0,-.3,.04],[.48,.5,.44]],col:c.suit,k:.1});legs(.4,.25,.55,.3);arms(.42,-.08,-.16,.115);tail([[0,-.52,.42,.28],[0,-.8,.84,.2],[0,-.84,1.28,.14],[0,-.58,1.6,.1]]);
    P.push({e:[[0,-.3,-.38],[.24,.24,.12]],col:c.trim,k:.05});
    P.push({e:[[0,.78,.0],[.6,.55,.55]],col:c.fur,k:.1},{c:[[0,.62,-.36],[0,.55,-.64],.27,.19],col:c.cream,k:.13},{e:[[.3,.95,-.36],[.27,.29,.3]],col:'#b9794a',dye:1});
    ear(-1,[-.36,1.5,.08],[.18,.46,.09],.22);P.push({e:[[.46,1.28,.02],[.17,.24,.1],RZ(.5)],col:c.fur,k:.08},{e:[[.78,1.13,-.06],[.17,.32,.09],RZ(1.75)],col:'#b9794a',k:.1});
    eye(.28,.82,-.47,.15);nose(.65,-.82,.09);smile(.485,-.79,.1);ring(.24,.62,c.trim);glass([0,.92,-.04],[1.12,1.06,1.06]);
    for(const s of[-1,1])m.ball(M(T(s*.47,.62,-.4),S(.09,.06,.05)),'#ff8fab',8,6);
    P.push({e:[[0,-.16,.62],[.44,.42,.24]],col:'#ffffff',k:.04},{e:[[0,-.3,.8],[.28,.2,.1]],col:c.suit,k:.03},{c:[[-.4,.16,.5],[-.42,.05,-.16],.055,.055],col:'#ffffff',k:.04},{c:[[.4,.16,.5],[.42,.05,-.16],.055,.055],col:'#ffffff',k:.04});for(const s of[-1,1])m.lathe(M(T(s*.2,-.62,.62),S(.15)),[[.5,.05],[.9,-.62],[.7,-.6],[.35,0]],'#5a4a9a',14)}
  if(kind=='racer'){
    P.push({e:[[0,-.2,.05],[.5,.56,.45]],col:c.suit,k:.1});legs(.42,.29,.6,.38);arms(.45,.04,-.16,.135,.06);tail([[0,-.46,.4,.3],[0,-.76,.86,.22],[0,-.85,1.36,.14],[0,-.66,1.76,.09]]);
    P.push({e:[[0,-.1,0],[.13,.7,.7]],col:c.trim,dye:1});
    P.push({e:[[0,.78,.0],[.46,.43,.43]],col:c.fur,k:.1},{c:[[0,.68,-.24],[0,.6,-.58],.26,.18],col:c.cream,k:.14});both(s=>(ear(s,[s*.36,1.52,.26],[.16,.46,.085],.3,.42),[]));
    P.push({e:[[0,.93,.14],[.66,.6,.62]],col:c.trim,k:.03},{e:[[0,.93,.14],[.14,.7,.8]],col:'#ffffff',dye:1},{e:[[0,.7,-.62],[.6,.44,.42]],col:c.fur,dye:1});
    eye(.24,.8,-.42,.115);nose(.69,-.75,.085);smile(.525,-.72,.11);ring(.28,.6,ink);g.ball(M(T(0,.76,-.1),S(.68,.52,.72)),'#ffe9a8',26,16);
    tanks(.27,-.46,.54,.24,2.1,c.trim,ink);m.box(T(0,-.2,.55),.26,.34,.24,ink)}
  // ---- the dogs: a kangaroo's feet, tail and pocket, with a dog on top
  const pouch=()=>P.push({e:[[0,-.27,-.4],[.3,.24,.12]],col:c.trim,k:.05},{c:[[-.24,-.12,-.47],[.24,-.12,-.47],.05,.05],col:c.boot,k:.02}),dye=(p,r,col,m)=>P.push({e:[p,r,m],col,dye:1}),pair=f=>{for(const q of[-1,1])f(q)};
  if(kind=='corgi'){
    P.push({e:[[0,-.26,.06],[.58,.54,.5]],col:c.suit,k:.1});legs(.44,.28,.5,.32);arms(.5,-.02,-.18,.125);tail([[0,-.46,.4,.3],[0,-.76,.86,.23],[0,-.84,1.3,.16],[0,-.62,1.62,.12]]);pouch();
    P.push({e:[[0,.78,.02],[.56,.46,.47]],col:c.fur,k:.1},{c:[[0,.66,-.26],[0,.6,-.6],.27,.18],col:c.cream,k:.13},{e:[[0,.5,-.16],[.36,.2,.32]],col:c.cream,k:.12});pair(q=>{ear(q,[q*.38,1.42,.06],[.23,.44,.09],.34);dye([q*.42,.6,-.22],[.2,.2,.3],c.cream)});dye([0,1,-.34],[.085,.36,.3],c.cream);
    eye(.27,.86,-.4,.115);nose(.69,-.77,.09);smile(.525,-.75,.13);ring(.28,.66,'#ffffff');glass([0,.8,-.08],[.88,.8,.88]);pair(q=>m.lathe(M(T(q*.385,1.5,.05),RZ(-q*.34),RX(.1),S(1.2,1,.78)),[[.15,-.06],[.24,-.045],[.26,.01],[.235,.06],[.15,.075]],c.trim,24));tanks(.24,-.42,.54,.2,2.4,'#ffffff',c.suit)}
  if(kind=='dalmatian'){
    P.push({e:[[0,-.2,.06],[.47,.58,.42]],col:c.suit,k:.1});legs(.4,.25,.66,.38);arms(.41,.04,-.16,.115);tail([[0,-.46,.38,.27],[0,-.76,.86,.18],[0,-.86,1.38,.12],[0,-.66,1.82,.085],[0,-.36,2,.065]]);pouch();
    P.push({e:[[0,.8,.02],[.46,.44,.45]],col:c.fur,k:.1},{c:[[0,.68,-.24],[0,.6,-.64],.25,.18],col:c.cream,k:.14});pair(q=>P.push({e:[[q*.5,1.08,.06],[.17,.2,.13],RZ(q*.6)],col:c.ear,k:.07},{e:[[q*.68,.8,.02],[.12,.3,.17],RZ(q*.22)],col:c.ear,k:.1}));
    for(const[x,y,z,r]of[[.3,1.05,-.34,.15],[-.3,1.12,-.2,.09],[-.08,1.22,-.12,.08],[.04,1.16,.24,.13],[-.24,.96,.36,.12],[.28,.74,.36,.1],[-.44,.74,-.12,.08],[.16,.62,-.58,.05],[-.17,.67,-.5,.045],[-.12,.55,-.62,.035]])dye([x,y,z],[r,r,r],c.dark);for(const[y,z,r]of[[-.62,.66,.11],[-.78,1.04,.09],[-.8,1.4,.08],[-.52,1.84,.07]])pair(q=>dye([q*.12,y+.08,z],[r,r,r],c.dark));
    eye(.24,.88,-.38,.125);nose(.68,-.81,.09);smile(.52,-.79,.13);ring(.3,.6,c.trim);glass([0,.88,-.08],[1,.9,.94]);tanks(.22,-.4,.5,.18,2.8,c.trim,'#ffffff')}
  if(kind=='frenchie'){
    P.push({e:[[0,-.24,.05],[.64,.6,.54]],col:c.suit,k:.12});legs(.48,.3,.5,.32);arms(.6,.02,-.18,.15);tail([[0,-.5,.46,.3],[0,-.78,.86,.24],[0,-.84,1.22,.17],[0,-.68,1.46,.12]]);pouch();
    P.push({e:[[0,.76,.04],[.6,.47,.46]],col:c.fur,k:.1},{e:[[0,.62,-.36],[.33,.2,.2]],col:c.cream,k:.1});pair(q=>{P.push({e:[[q*.17,.54,-.46],[.19,.16,.15]],col:c.cream,k:.05});ear(q,[q*.44,1.38,.06],[.21,.38,.1],.42)});dye([0,.98,-.42],[.055,.24,.2],shade(c.fur,.45));
    eye(.31,.86,-.38,.13);nose(.69,-.57,.1);smile(.47,-.6,.15);face.teeth=1;ring(.26,.74,ink);for(let k=0;k<10;k++){const a=k/10*2*PI;m.lathe(M(T(cos(a)*.74,.26,sin(a)*.74),RY(-a),RZ(-PI/2)),[[.06,0],[0,.16]],'#e8e4f4',7)}glass([0,.92,-.02],[.92,.9,.9]);
    m.lathe(M(T(0,-.52,.62),S(.3)),[[0,0],[.85,.08],[1,.35],[1,1.9],[.72,2.4],[0,2.6]],[ink,ink,ink,ink,c.suit,c.suit],18);m.lathe(M(T(0,-.52,.62),S(.3)),[[.5,.05],[.85,-.6],[.65,-.6],[.35,0]],'#8f86c9',14)}
  if(kind=='husky'){
    P.push({e:[[0,-.2,.06],[.54,.6,.48]],col:c.suit,k:.1});legs(.44,.28,.64,.38);arms(.48,.04,-.16,.13);tail([[0,-.46,.4,.3],[0,-.74,.84,.27],[0,-.74,1.3,.25],[0,-.4,1.62,.2],[0,-.06,1.62,.1]]);dye([0,-.05,1.66],[.3,.24,.3],c.cream);pouch();
    P.push({e:[[0,.8,.02],[.52,.47,.47]],col:c.fur,k:.1},{c:[[0,.67,-.26],[0,.6,-.66],.26,.16],col:c.cream,k:.14},{e:[[0,.54,-.14],[.4,.22,.32]],col:c.cream,k:.12});pair(q=>{P.push({c:[[q*.32,1.08,.06],[q*.42,1.68,.1],.2,.035],col:c.fur,k:.1},{c:[[q*.33,1.12,-.1],[q*.41,1.55,-.02],.12,.02],col:c.ear,dye:1});dye([q*.24,.7,-.36],[.24,.26,.24],c.cream);dye([q*.17,1.06,-.4],[.1,.1,.2],c.cream)});
    eye(.25,.87,-.42,.12,'#4fc3ff');nose(.68,-.81,.085);smile(.53,-.77,.13);ring(.29,.66,c.trim);glass([0,.98,-.08],[.94,.98,.96]);tanks(.25,-.42,.54,.21,2.5,'#ffffff','#4fc3ff')}
  if(kind=='beagle'){
    P.push({e:[[0,-.28,.06],[.56,.54,.5]],col:c.suit,k:.1});legs(.43,.27,.56,.34);arms(.49,-.06,-.16,.12);tail([[0,-.5,.4,.28],[0,-.78,.86,.2],[0,-.84,1.34,.14],[0,-.56,1.72,.11],[0,-.3,1.8,.09]]);dye([0,-.3,1.82],[.2,.2,.2],c.cream);dye([0,-.6,1],[.4,.22,.7],c.dark);pouch();
    P.push({e:[[0,.78,.02],[.5,.46,.47]],col:c.fur,k:.1},{c:[[0,.66,-.26],[0,.57,-.62],.27,.2],col:c.cream,k:.13},{e:[[0,.5,-.2],[.32,.2,.3]],col:c.cream,k:.12});dye([0,1.02,-.36],[.09,.36,.3],c.cream);pair(q=>P.push({e:[[q*.54,.94,.04],[.15,.2,.18],RZ(q*.3)],col:c.ear,k:.07},{e:[[q*.67,.52,.0],[.115,.42,.24],RZ(q*.12)],col:c.ear,k:.12}));
    eye(.25,.86,-.41,.12);nose(.67,-.82,.1);smile(.49,-.77,.12);ring(.2,.66,c.trim);glass([0,.82,-.06],[1.02,.94,.98]);
    P.push({e:[[0,-.2,.64],[.42,.4,.24]],col:c.trim,k:.03},{e:[[0,-.32,.83],[.26,.18,.09]],col:'#ffffff',k:.03});pair(q=>m.lathe(M(T(q*.2,-.58,.64),S(.15)),[[.5,.05],[.9,-.62],[.7,-.6],[.35,0]],'#5a4a9a',14))}
  if(kind=='poodle'){
    P.push({e:[[0,-.18,.06],[.42,.56,.38]],col:c.suit,k:.1});legs(.38,.24,.66,.4);arms(.38,.06,-.14,.105);tail([[0,-.44,.36,.24],[0,-.72,.82,.15],[0,-.78,1.3,.1],[0,-.42,1.66,.08]]);const puff=(p,r,n=7)=>{P.push({e:[p,[r*.8,r*.8,r*.8]],col:c.fur,k:.04});for(let k=0;k<n;k++){const y=1-2*(k+.5)/n,a=k*2.4,q=sqrt(1-y*y);P.push({e:[[p[0]+cos(a)*q*r*.6,p[1]+y*r*.6,p[2]+sin(a)*q*r*.6],[r*.5,r*.5,r*.5]],col:k%2?c.fur:shade(c.fur,.1),k:.03})}};puff([0,-.2,1.78],.25);pouch();
    P.push({e:[[0,.76,.02],[.42,.4,.42]],col:c.fur,k:.1},{c:[[0,.66,-.24],[0,.58,-.74],.2,.125],col:c.cream,k:.12});puff([0,1.24,.06],.42,11);pair(q=>puff([q*.56,.72,.06],.28,8));
    eye(.21,.84,-.38,.11);face.lash=1;nose(.65,-.87,.08);smile(.52,-.82,.1);ring(.28,.58,c.trim);glass([0,1,-.1],[1,1.02,.98]);tanks(.18,-.36,.46,.16,2.9,'#ffffff',c.trim);
    pair(q=>m.ball(M(T(q*.16,.2,-.52),RZ(q*.5),S(.17,.11,.07)),'#ff4f8b',10,7));m.ball(M(T(0,.2,-.56),S(.07)),c.trim,8,6)}
  const skin=skinOf(P);face.onSkin=(x,y)=>{for(let h=y;h>y-.4;h-=.02)for(let z=-.95,n=0;z<.1&&n<40;n++){const d=skin(x,h,z);if(d<.012)return[x,h,z-.012];z+=max(d*.8,.01)}return[x,y,face.z]}; // the point on the front of the head at x, y, or just below it
  return{body:up(m.sculpt(P,window.FINE||.085)),glass:up(g),face}}
/* faces. brow: how far the inner and outer ends move up, for [left, right]. eye: size. Every mood has its own little mesh, made when first needed */
const MOOD={calm:{brow:[[0,0],[0,0]],mouth:'smile'},focus:{brow:[[-.07,.03],[-.07,.03]],eye:.88,mouth:'tongue'},thrill:{brow:[[.12,.1],[.12,.1]],eye:1.15,mouth:'open'},mad:{brow:[[-.13,.08],[-.13,.08]],eye:.92,lid:.35,mouth:'frown'},sad:{brow:[[.12,-.06],[.12,-.06]],mouth:'frown'},
  happy:{brow:[[.08,.05],[.08,.05]],shut:1,mouth:'open'},blink:{brow:[[0,0],[0,0]],shut:-1,mouth:'smile'},sleepy:{brow:[[.03,-.03],[.03,-.03]],lid:.62,mouth:'smile'},smirk:{brow:[[-.06,.02],[.11,.13]],mouth:'smirk'}};
function makeFace(f,mood){const o=MOOD[mood],m=new Mesh(),ink='#1d1147',r=f.r*(o.eye||1);
  [-1,1].forEach((s,k)=>{const x=s*f.x,z=f.z,[a,b]=o.brow[k];
    if(o.shut)m.tube([-1,-.5,0,.5,1].map(u=>[x+u*r,f.y+(1-u*u)*r*.7*o.shut-(o.shut>0?r*.1:-r*.3),z-r*(.62-.18*u*u)]),.032,ink,6);
    else{m.ball(M(T(x,f.y,z),S(r,r*1.18,r*.62)),f.iris?'#ffffff':ink,14,10);if(f.iris){m.ball(M(T(x-s*r*.08,f.y,z-r*.22),S(r*.74,r*.86,r*.5)),f.iris,12,8);m.ball(M(T(x-s*r*.08,f.y,z-r*.42),S(r*.42,r*.52,r*.38)),ink,10,7)}
      m.ball(M(T(x-r*.28,f.y+r*.42,z-r*(f.iris?.72:.5)),S(r*.33)),'#ffffff',8,6);m.ball(M(T(x+r*.3,f.y-r*.4,z-r*.52),S(r*.16)),'#ffffff',6,5);
      if(o.lid){const h=r*1.18*o.lid*2;m.lathe(M(T(x,f.y+r*1.24-h,z-.004),S(r*1.1,1,r*.78)),[[1,0],[1,.01],[.86,h*.5],[.5,h*.85],[0,h]],f.fur,16)}
      if(f.lash)for(const u of[0,1])m.tube([[x+s*r*.8,f.y+r*(.5+u*.5),z-r*.2],[x+s*r*1.35,f.y+r*(.8+u*.75),z-r*.25]],.022,ink,5)}
    const top=f.y+f.r*1.2+.085,w=f.r*1.05,pts=[-1,-.6,-.15,.35,.8].map(u=>f.onSkin(x+s*w*u,top+mix(a,b,(u+1)/1.8)+.03*(1-u*u)));m.tube(pts,u=>.047-.02*u,f.dark,7);m.ball(M(T(...pts[0]),S(.047)),f.dark,7,5);m.ball(M(T(...pts[4]),S(.028)),f.dark,6,4)});
  const y=f.my,z=f.mz,w=f.mw,line=p=>m.tube(p,.021,ink,5);
  if(o.mouth=='smile')line([[-w,y+.05,z+.05],[-w*.45,y-.01,z],[0,y+.02,z-.01],[w*.45,y-.01,z],[w,y+.05,z+.05]]);
  if(o.mouth=='smirk')line([[-w*.7,y,z+.03],[0,y,z-.01],[w*.6,y+.02,z+.01],[w*1.1,y+.09,z+.07]]);
  if(o.mouth=='frown')line([[-w,y-.06,z+.05],[-w*.5,y+.01,z+.01],[0,y+.03,z],[w*.5,y+.01,z+.01],[w,y-.06,z+.05]]);
  if(o.mouth=='tongue'){line([[-w*.8,y+.03,z+.04],[0,y,z-.01],[w*.8,y+.03,z+.04]]);m.ball(M(T(w*.55,y-.055,z-.02),RZ(.25),S(.055,.085,.035)),'#ff6f8b',9,7)}
  if(o.mouth=='open'){m.ball(M(T(0,y-.045,z+.05),S(w*.95,w*.8,.1)),'#6b1230',14,9);m.ball(M(T(0,y-.045-w*.36,z+.015),S(w*.6,w*.42,.085)),'#ff6f8b',12,8);line([[-w,y+.05,z+.05],[-w*.45,y+.03,z-.02],[0,y+.045,z-.03],[w*.45,y+.03,z-.02],[w,y+.05,z+.05]])}
  if(f.teeth&&o.mouth!='open')for(const s of[-1,1])m.lathe(T(s*w*.5,y,z-.005),[[.032,0],[.006,.075]],'#ffffff',7);
  return up(m)}
let crew=[0,1,2,3]; // which character each player is
const wardrobe={},dress=(k,i,air)=>wardrobe[[k,i,+!!air]]??=design(KIND[k],air,TEAM[i]);
const lookOf=(k,mood)=>{const d=dress(k,-1,false);return(d.faces??={})[mood]??=makeFace(d.face,mood)},idleLook=(k,n=0)=>(t*.29+n*.37+k*.13)%1<.045?'blink':CAST[k][2];
