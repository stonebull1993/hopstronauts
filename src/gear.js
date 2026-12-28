
/* ---------- trial items ----------
   Only on levels that list them: `gear` for things on the course, and extra kinds in `items` for things you carry.
   blow() and gearHit() are used by both step() and predict(), so what you see while aiming is what happens. */
let GEAR=[];const GNAME={gate:'Zoom gate',door:'Warp door',fan:'Fan',gong:'Gong',mill:'Windmill',squirrel:'Squirrel',mail:'Mail robot',box:'Mailbox'},BAG=['tee','glide','mag','star','mull'];
let arm={}; // which carried items are switched on for this shot
const bagNew=()=>[0,0,0,0,0],have=k=>P[cur]?.bag?.[BAG.indexOf(k)]||0,charge=()=>power()*(arm.tee?1.2:1);
const fallK=(v,g,b)=>b.gl&&b.hops==null&&!b.roll&&dot(v,g.n||SN)<0?.5:1,reelIn=(v,d,l,b,h)=>b.mg?l<10?add(v,add(d.map(x=>x/l*min(15,5+l*1.5)),v,-1),min(1,5*h)):v:l<4.5&&len(v)<13?add(v,d,16*h/l):v; // glider: half gravity on the way down. The hatch gently reels in anything slow and close; with a magnet it steers you in from 10 m
function makeGear(){
  const put3=a=>W3?surfAt(a[0],a[1],dryAt(a[0],a[1])-land(a[0],a[1])+a[2]):Array.isArray(a[1])?spot(...a):a;
  GEAR=(C.gear||[]).map((d,i)=>{const p=put3(d.at),n=W3?up3(d.at[0],d.at[1]):near(p).n,f=turn(flat([0,0,-1],n),n,d.dir||0);return{...d,p,n,f:d.up?n:nrm(add(f,n,d.lift||0)),s:crs(f,n),id:'q'+i,r:d.r||2.3,len:d.len||16,push:d.push||26,run:d.run||14,sp:d.sp||(d.t=='mail'?3.2:7.5)}});
  GEAR.forEach((q,i)=>{if(q.t=='door')q.to=GEAR.findIndex((o,k)=>k!=i&&o.t=='door'&&o.key==q.key)})}
// posts, frames and the mill's tower are solid
function solidGear(){for(const q of GEAR){if(q.t=='mill')solid(add(q.p,q.n,-6.4),add(q.p,q.n,-.9),1,'post');if(q.t=='gong')for(const s of[-1,1])solid(add(add(q.p,q.s,s*2),q.n,-2.4),add(add(q.p,q.s,s*2),q.n,1.6),.14,'post')}}
/* things to chase and touch. They never change a hop, so the preview does not need them. Each pays once a level: `taken` holds them from CHASE up */
const CHASE=PICK+500,SOFTGEAR=['fan','squirrel','mail','box'];
function chaseAt(q,tm){ // where a runner is, and which way it faces. It runs to the end, looks about, and runs back
  if(q.t=='box')return{p:q.p,f:q.f,n:q.n,run:0};
  const T=q.run/q.sp,rest=q.t=='squirrel'?1.1:.5,c=((tm+q.at[0]*.7)%(2*(T+rest))+2*(T+rest))%(2*(T+rest)),back=c>T+rest,u=clamp((back?c-T-rest:c)/T,0,1),s=(back?1-u:u)*q.run,moving=u>0&&u<1;
  const a=q.pa??=patch(q.at,q.dir||0),n=a.nAt(0,s),f=a.fwd(0,s);return{p:a.pt(0,s),n,f:back?f.map(v=>-v):f,run:+moving}}
function chase(rad){for(let i=0;i<GEAR.length;i++){const q=GEAR[i];if(!['squirrel','mail','box'].includes(q.t)||taken.has(CHASE+i))continue;const c=chaseAt(q,t),h=q.t=='mail'?1.2:q.t=='box'?1.1:.8;if(len(sub(pos,add(c.p,c.n,h)))>rad+(q.t=='box'?.9:.7))continue;
    taken.add(CHASE+i);bump[q.id]=1;combo();burst(add(c.p,c.n,h),'#5cece6',16,6);
    if(q.t=='squirrel'){gain(100*chain,'Caught the squirrel!'+xN());[0,4,7,12].forEach((k,j)=>note(880*2**(k/12),.12,'square',900*2**(k/12),.07,j*.06))}
    if(q.t=='mail'){const k=['tee','glide','mag','star'][floor(random()*4)];P[cur].bag[BAG.indexOf(k)]++;gain(80*chain,`Special delivery: ${ITEMN[k]}!`);[0,5,9,12].forEach((k,j)=>note(660*2**(k/12),.18,'triangle',660*2**(k/12),.16,j*.08));ui()}
    if(q.t=='box'){const all=GEAR.every((g,k)=>g.t!='box'||taken.has(CHASE+k));note(988,.25,'sine',1318,.16);gain((all?150:25)*chain,(all?'Every mailbox!':'Mailbox')+xN())}}}
function blow(p,v,h){for(const q of GEAR)if(q.t=='fan'){const d=sub(p,q.p),w=dot(d,q.f);if(w<0||w>q.len||len(add(d,q.f,-w))>q.r)continue;v=add(v,q.f,q.push*(1-.6*w/q.len)*h);blownBy=q}return v}
let blownBy=null;
const SPIN=1.15,bladeAt=tm=>tm*SPIN;
function gearHit(p,v,b,tm){for(let i=0;i<GEAR.length;i++){const q=GEAR[i];if(SOFTGEAR.includes(q.t)||b.gz?.includes(i))continue;const d=sub(p,q.p),l=len(d),use=(...k)=>{b.gz=[...(b.gz||[]),...k]};
    if(q.t=='gate'&&l<q.r){use(i);const s=len(v);return{q,p,v:v.map(x=>x*max(1,min(topSpeed()*1.25/s,1.4)))}}
    if(q.t=='door'&&l<1.75){const o=GEAR[q.to];use(i,q.to);b.cv=0;const s=clamp(len(v),10,18);return{q,p:add(o.p,o.f,1.2),v:o.f.map(x=>x*s)}}
    if(q.t=='gong'&&l<1.5+R&&dot(d,v)<0){use(i);b.cv=0;const n=nrm(d),vn=dot(v,n);return{q,p:add(q.p,n,1.5+R),v:add(add(v,n,-1.5*vn),q.n,2),end:'bounce',hard:-vn}}
    if(q.t=='mill'&&tm!=null&&l<5.4&&abs(dot(d,q.f))<.9){const x=dot(d,q.s),y=dot(d,q.n),r=hypot(x,y);if(r<1||r>5)continue;const a=((atan2(y,x)-bladeAt(tm))%(PI/2)+PI/2)%(PI/2),off=min(a,PI/2-a)*r;if(off>.85)continue;
      use(i);b.cv=0;const tan=add(q.s.map(k=>k*-y/r),q.n,x/r);return{q,p,v:add(add(tan.map(k=>k*9),q.n,5),q.f,dot(v,q.f)*-.35),end:'stone'}}}
  return null}
// what a hit does for the player whose shot it is
function gearDone({q,hard=0}){bump[q.id]=1;
  if(q.t=='gate'){note(300,.45,'sawtooth',1100,.1);note(620,.4,'sine',1500,.12);burst(pos,ROLE.move,16,8);gadget(q.id,60,'Zoom gate')}
  if(q.t=='door'){note(900,.5,'sine',200,.18);note(200,.5,'sine',900,.14);burst(q.p,'#b98cff',16,6);burst(pos,'#b98cff',16,7);cdir=nrm(vel);ahead=null;gadget(q.id,70,'Warp door')}
  if(q.t=='gong'){note(196,1.8,'sine',190,.3);note(294,1.4,'sine',288,.16);note(523,.9,'triangle',515,.1);burst(pos,ROLE.score,16,6);gadget(q.id,60+10*min(8,floor(hard/2)),'Gong')}
  if(q.t=='mill'){squash=1;note(150,.3,'square',90,.12);burst(pos,'#ffffff',12,6);gadget(q.id,30,'Swatted')}}
// switch a carried item on or off for the next shot
function toggle(k){if(remote||state!='aim'||swingOn||!have(k)||k=='mull')return;arm[k]=!arm[k];note(arm[k]?560:320,.1,'square',arm[k]?840:240,.07);peek=1.8;ui()}
const spend=()=>{const p=P[cur];for(const k of BAG)if(arm[k]){p.bag[BAG.indexOf(k)]--;if(k=='star')pay=2}};let pay=1;
const BAGTEXT={tee:'20% more power',glide:'Ride a frisbee and fall at half speed',mag:'The hatch pulls you in',star:'This shot pays double',mull:'Do-over: if you get lost, you get the shot back'};
function drawBag(){const p=P[cur],show=state=='aim'&&!looking&&!remote&&!swingOn&&p?.bag?.some(n=>n),e=$('#bag');if(e.hidden==!!show)e.hidden=!show;if(!show)return;
  const s=BAG.map((k,i)=>p.bag[i]?`<button data-k="${k}" aria-pressed="${!!arm[k]}" ${k=='mull'?'class="auto"':''} aria-label="${ITEMN[k]}: ${BAGTEXT[k]}. ${p.bag[i]} left">${ICO(k)}<span>${k=='mull'?'Auto':arm[k]?'On':'Use'}</span></button>`:'').join('');if(e.dataset.s!=s){e.dataset.s=s;e.innerHTML=s}}
press('#bag',t=>{const b=t.closest?.('button');if(b)toggle(b.dataset.k)});
/* models */
const gGate=up((()=>{const m=new Mesh().hoop(RX(PI/2),2.15,.2,['#ffffff',ROLE.move],24,7).hoop(M(T(0,0,.5),RX(PI/2)),2.4,.1,ROLE.ink,24,5);for(let k=0;k<4;k++){const a=k*PI/2+PI/4;m.lathe(M(T(cos(a)*2.45,sin(a)*2.45,.2),RZ(a-PI/2),RX(-PI/2),S(.42,1.2,.2)),[[1,0],[0,1]],ROLE.move,4)}return m})());
const gDoor=up((()=>{const m=new Mesh();m.hoop(M(RX(PI/2),S(1.35,1,1.75)),1,.2,['#ffffff',ROLE.ink],26,7);m.hoop(M(T(0,0,-.02),RX(PI/2),S(1.16,1,1.54)),1,.1,'#a06bff',26,6);m.ball(M(T(0,1.95,0),S(.3)),'#ffd23c',8,6);m.box(T(0,-2.35,0),1,.35,.5,ROLE.ink);return m})());
const gFan=up((()=>{const m=new Mesh();m.hoop(RX(PI/2),1.9,.16,['#ffffff',ROLE.ink],24,6);m.hoop(M(T(0,0,.9),RX(PI/2)),1.75,.12,ROLE.ink,24,5);for(let k=0;k<4;k++)m.tube([[0,0,.95],[cos(k*PI/2)*1.75,sin(k*PI/2)*1.75,.9]],.07,ROLE.ink,5);m.ball(M(T(0,0,.75),S(.5,.5,.6)),'#5a4a9a',12,8);m.lathe(T(0,-2.9,.5),[[1,0],[.8,.25],[.28,.45],[.24,1.1]],[ROLE.ink,'#ffffff','#5a4a9a','#5a4a9a'],14);return m})());
const gBlades=up((()=>{const m=new Mesh();for(let k=0;k<5;k++)m.ball(M(RZ(k*2*PI/5),T(0,.95,0),RY(.5),S(.42,.85,.09)),k%2?ROLE.move:'#ffffff',9,6);m.ball(S(.35,.35,.3),ROLE.ink,9,6);return m})());
const gGong=up((()=>{const m=new Mesh();m.lathe(RX(-PI/2),[[0,-.12],[1.15,-.12],[1.5,-.2],[1.55,0],[1.5,.2],[1.15,.12],[.42,.12],[.36,.3],[0,.34]],['#c98a1c','#e0a52c','#ffd23c','#ffe88a','#ffd23c','#e0a52c','#ffd23c','#fff2b8','#fff2b8'],28);return m})()),gFrame=up((()=>{const m=new Mesh();for(const s of[-1,1])m.tube([[s*2,-2.5,0],[s*2,1.9,0]],.15,ROLE.ink,7).ball(M(T(s*2,1.95,0),S(.26)),ROLE.score,8,6);m.tube([[-2.3,1.75,0],[2.3,1.75,0]],.15,ROLE.score,7);m.tube([[-.9,1.2,0],[-.9,1.75,0]],.05,'#ffffff',4).tube([[.9,1.2,0],[.9,1.75,0]],.05,'#ffffff',4);return m})());
const gMill=up((()=>{const m=new Mesh();m.lathe(T(0,-6.5,1.3),[[1.7,0],[1.55,1.2],[1.2,4.8],[1.15,5.6],[1.5,5.7],[1.3,6.6],[.7,7.4],[0,7.7]],['#fff2dc','#fff2dc','#ffe2bd','#ffe2bd',ROLE.bounce,ROLE.bounce,ROLE.bounce,ROLE.bounce],14);m.ball(M(T(0,-5.2,-.35),S(.5,.8,.16)),ROLE.ink,9,6);m.ball(M(T(0,-2.4,0),S(.34,.4,.14)),'#9fe4ff',9,6);m.tube([[0,0,1],[0,0,-.1]],.2,ROLE.ink,7);return m})());
const gSails=up((()=>{const m=new Mesh();for(let k=0;k<4;k++){const a=M(RZ(k*PI/2));m.box(M(a,T(2.6,-.09,0)),2.4,.18,.08,ROLE.ink);m.box(M(a,T(3.1,.09,-.03)),1.85,.95,.04,k%2?'#ffffff':ROLE.bounce);m.box(M(a,T(3.1,.5,-.09)),1.85,.08,.03,ROLE.ink)}m.ball(S(.42,.42,.3),ROLE.move,10,7);return m})());
const gGet={jet:gGetJet,grip:gGetGrip,shot:gGetShot,
  tee:ringed(m=>{m.ball(M(T(0,.34,0),S(.36)),'#ffffff',12,8);m.lathe(T(0,-.62,0),[[0,0],[.09,.18],[.11,.55],[.3,.66],[.3,.74],[0,.7]],ROLE.bounce,12)}),
  glide:ringed(m=>{m.lathe(M(T(0,0,0),RX(-1.05),S(.85)),[[0,.16],[.62,.16],[.86,.1],[1,-.04],[.94,-.1],[.84,-.02],[0,.04]],['#ffd23c','#ffd23c',ROLE.bounce,ROLE.bounce,ROLE.bounce,'#ffd23c','#ffd23c'],24);m.hoop(M(RX(-1.05),S(.85),T(0,.17,0)),.4,.04,'#ffffff',18,4)}),
  mag:ringed(m=>{const p=[];for(let i=0;i<=12;i++){const a=PI+i/12*PI;p.push([cos(a)*.42,sin(a)*.42-.05,0])}m.tube([[-.42,.5,0],...p,[.42,.5,0]],.17,ROLE.danger,8);for(const s of[-1,1])m.lathe(T(s*.42,.34,0),[[0,0],[.19,0],[.19,.28],[0,.28]],'#ffffff',9)}),
  star:ringed(m=>{m.tube([[-.42,-.2,0],[.42,.2,0]],.15,'#ffd23c',8);for(const[x,y]of[[-.5,-.05],[-.38,-.4],[.5,.05],[.38,.4]])m.ball(M(T(x,y,0),S(.22,.22,.18)),'#ffd23c',9,6)}),
  mull:ringed(m=>{const p=[];for(let i=0;i<=16;i++){const a=.7+i/16*4.9;p.push([cos(a)*.48,sin(a)*.48,0])}m.tube(p,.12,'#25e2da',7);const e=p[0];m.lathe(M(T(e[0]+.02,e[1]-.04,0),RZ(PI*.78),S(.34,.5,.2)),[[1,0],[0,1]],'#25e2da',6)})};
const CARRY='#b98cff';
function drawGear(put,item,one){for(const q of GEAR){const w=bump[q.id]||0,m=M(facing(q.p,q.f,q.n)),spent=used.has(q.id)&&!w;
    if(q.t=='gate'){item(gGate,M(m,S(1+w*.3)),spent?[.6,.55,.7,1]:one,.2,.6);for(let k=0;k<4;k++){const u=(t*1.4+k/4)%1;put(gChev,M(m,T(0,0,1.8-u*4.4),RX(PI/2),S(1.1*sin(u*PI))),[1,.82,.24,1],1)}}
    if(q.t=='door'){item(gDoor,M(m,S(1+w*.25)),one,.2,.6);put(gSwirl,M(m,RX(PI/2),RY(t*3),S(.33,.2,.43)),[.75,.55,1,1],.9);for(let k=0;k<6;k++){const u=(t*.7+k/6)%1,a=k*2.4+t;put(gLow,M(m,T(cos(a)*1.1*(1-u),sin(a)*1.5*(1-u),.6*(1-u)),S(.1)),[.85,.7,1,1],1)}}
    if(q.t=='fan'){item(gFan,m,one,.1,.5);item(gBlades,M(m,RZ(t*11)),one,.15,.5);for(let k=0;k<16;k++){const u=(t*.9+k/16)%1,a=k*2.4,r=.4+(k%5)/5*(q.r-.5);put(gLow,M(m,T(cos(a)*r,sin(a)*r,-u*q.len),S(.06,.06,.55)),[.9,.97,1,1],.9*(1-u)+.1)}}
    if(q.t=='gong'){item(gFrame,m,one,.1,.5);item(gGong,M(m,T(0,1.7,0),RX(sin((1-w)*26)*w*.6),T(0,-1.7,0)),one,.18,.9);if(w)put(gWave,M(m,RX(PI/2),S(1.5+(1-w)*5)),[.2,.95,.9,1],1)}
    if(q.t=='squirrel'||q.t=='mail'){const i=GEAR.indexOf(q),got=taken.has(CHASE+i);if(got&&!w)continue;const c=chaseAt(q,t),b=abs(sin(t*(q.t=='mail'?7:15)))*c.run*(q.t=='mail'?.12:.3)+(1-w)*got*4;item(q.t=='mail'?gMail:gSquir,M(frame(add(c.p,c.n,.05+b),c.f,c.n),RZ(sin(t*7)*.06*c.run),S(big(q.t=='mail'?1.15:1.25,.85)*(got?w:1))),one,.12,.4)}
    if(q.t=='box'){const got=taken.has(CHASE+GEAR.indexOf(q));item(gBox,M(frame(add(q.p,q.n,-1.1),q.f,q.n),RZ(sin((1-w)*24)*w*.25),S(1.35)),got?[.75,.9,.95,1]:one,.12,.5);put(gFlag,M(frame(add(q.p,q.n,-1.1),q.f,q.n),S(1.35),T(.4,1.2,0),RX(got?0:1.5)),one,.2)}
    if(q.t=='mill'){item(gMill,m,one,.05,.3);item(gSails,M(m,T(0,0,-.3),RZ(-bladeAt(t))),one,.1,.4)}}}
// the squirrel, in a turquoise scarf because catching it scores
const gSquir=up((()=>{const m=new Mesh();m.sculpt([{e:[[0,.55,.1],[.34,.42,.36]],col:'#a8693c'},{e:[[0,1.05,-.22],[.3,.27,.3]],col:'#a8693c',k:.1},{e:[[0,.96,-.44],[.15,.12,.14]],col:'#ffe6c4',k:.06},{e:[[0,.5,-.18],[.2,.3,.14]],col:'#ffe6c4',dye:1},{c:[[0,.42,.42],[0,1,.86],.2,.32],col:'#c98552',k:.1},{c:[[0,1,.86],[0,1.62,.72],.32,.24],col:'#c98552',k:.12},{c:[[0,1.62,.72],[0,1.62,.42],.22,.1],col:'#e0a878',k:.1},...[-1,1].flatMap(s=>[{e:[[s*.2,1.36,-.16],[.08,.17,.06]],col:'#8a5230',k:.04},{e:[[s*.24,.2,.02],[.16,.2,.26]],col:'#a8693c',k:.08},{e:[[s*.24,.08,-.2],[.1,.07,.18]],col:'#8a5230',k:.05},{c:[[s*.24,.72,-.12],[s*.12,.62,-.42],.08,.07],col:'#8a5230',k:.05}])],.075);
  m.hoop(T(0,.84,-.1),.27,.08,ROLE.score,14,6);for(const s of[-1,1]){m.ball(M(T(s*.15,1.12,-.46),S(.07,.09,.05)),ROLE.ink,8,6);m.ball(M(T(s*.13,1.15,-.5),S(.025)),'#ffffff',5,4)}m.ball(M(T(0,.99,-.58),S(.05,.04,.04)),ROLE.ink,6,5);m.ball(M(T(0,.6,-.52),S(.13,.15,.13)),'#c98a1c',8,6);m.ball(M(T(0,.7,-.52),S(.15,.07,.15)),'#7a5230',8,5);return m})());
