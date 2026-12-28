/* ---------- online play: one phone each, joined by a room code ----------
   The phone whose turn it is runs the shot and sends what it sees about ten times a second (rooms/CODE/live).
   Everyone else plays that back a fraction of a second later. When a shot ends, that phone writes the new state
   of the match (rooms/CODE/game), numbered one higher, and every phone starts the next turn from there. */
const SDK='https://www.gstatic.com/firebasejs/12.17.1/firebase-',LETTERS='BCDFGHJKLMNPQRSTVWXZ',CODEOK=/^[BCDFGHJKLMNPQRSTVWXZ]{4}$/,SEATS=['s0','s1','s2','s3'],LATE=230;
const patient=(p,ms=12000)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('slow')),ms))]);
let fb=null;
async function connect(){
  if(fb)return fb;
  const[A,U,D]=await Promise.all(['app','auth','database'].map(n=>import(SDK+n+'.js')));
  const app=A.getApps().length?A.getApps()[0]:A.initializeApp(FIREBASE),db=D.getDatabase(app),r=p=>D.ref(db,p),uid=(await U.signInAnonymously(U.getAuth(app))).user.uid;
  return fb={uid,get:async p=>(await D.get(r(p))).val(),set:(p,v)=>D.set(r(p),v),on:(p,f,bad)=>D.onValue(r(p),s=>f(s.val()),bad),drop:p=>D.onDisconnect(r(p)),stamp:D.serverTimestamp}}
const say=s=>txt('#onmsg',s||'');
const why=e=>e?.say||(/permission/i.test(e?.code+' '+e?.message)?'The game database refused. Its rules may not be set up yet.':'Could not connect. Check your internet and try again.');
const oops=s=>Object.assign(Error(s),{say:s});
let busy=false;
async function enter(code,name){ // no code = start a new room
  if(busy)return;name=name.replace(/[^\p{L}\p{N} ._'-]/gu,'').trim().slice(0,12);if(!name){say('Type your name first.');return $('#nick').focus()}
  if(code!=null&&!CODEOK.test(code)){say('Room codes are four letters.');return $('#code').focus()}
  busy=true;for(const b of['#mk','#jn'])$(b).disabled=true;say(code?'Joining...':'Making a room...');keep('name',name);
  try{const f=await patient(connect(),20000);let key='s0';const seat={uid:f.uid,name,on:true};
    if(code==null){
      for(let i=0;;i++){code=Array.from({length:4},()=>LETTERS[floor(random()*LETTERS.length)]).join('');if(!await patient(f.get(`rooms/${code}/made`)))break;if(i>8)throw Error('busy')}
      await patient(f.set('rooms/'+code,{made:f.stamp(),host:f.uid,seats:{s0:seat},game:{n:0,data:JSON.stringify({ph:'lobby',lv,md:set_.mode,lg:+set_.legs||1})}}))}
    else for(let go=0;;go++){
      const r=await patient(f.get('rooms/'+code));if(!r?.host||!r.game)throw oops('No room has that code. Check the letters.');
      const s=r.seats||{},open=/"ph":"lobby"/.test(r.game.data),same=k=>s[k]&&!s[k].on&&String(s[k].name).toLowerCase()==name.toLowerCase();
      key=SEATS.find(k=>s[k]?.uid==f.uid)||SEATS.find(same)||SEATS.find(k=>!s[k])||(open&&SEATS.find(k=>!s[k].on));
      if(!key)throw oops('That room is full. Four players is the limit.');
      try{await patient(f.set(`rooms/${code}/seats/${key}`,seat));break}catch(e){if(go>2)throw e}} // someone took that seat first: look again
    ON=room(f,code,key);say('')}
  catch(e){console.warn('online',e);say(why(e))}
  busy=false;for(const b of['#mk','#jn'])$(b).disabled=false;ui()}
const newGust=l=>{const a=random()*2*PI,s=(1+random()*2.4)*(LEVELS[l].wind||.6);return[+(cos(a)*s).toFixed(3),+(sin(a)*s*.7).toFixed(3)]};
const r3=a=>a.map(v=>+v.toFixed(3)),r2=a=>a.map(v=>+v.toFixed(2)),fine=(a,n)=>{if(!Array.isArray(a)||a.length!=n||!a.every(Number.isFinite))throw Error('bad data');return a},num=(v,a,b)=>Number.isFinite(v)?clamp(v,a,b):a;
function room(f,code,me){
  const base='rooms/'+code+'/',offs=[];
  let seats={},host='',game=null,n=-1,posting=-1,seen=null,up=true,buf=[],gap0=null,fx={},sentAt=0,sentS='',heardAt=0,awayAt={},was='',mine=49,shy=false,skipShown=false,lock=null,gone=false;
  const key=i=>game?.who?.[i],here=k=>!!seats[k]?.on,leadKey=()=>SEATS.find(k=>seats[k]?.uid==host&&here(k))||SEATS.find(here);
  const quietly=fn=>{shy=true;fn();shy=false};
  const post=g=>{posting=n+1;f.set(base+'game',{n:n+1,data:JSON.stringify(g)}).catch(()=>{posting=-1})}; // numbered, so two phones can never both write the same turn
  const awake=async()=>{try{if(game?.ph=='play'&&document.visibilityState=='visible'&&!lock)(lock=await navigator.wakeLock.request('screen')).onrelease=()=>{lock=null}}catch{}};
  const shown=()=>{awake()};document.addEventListener('visibilitychange',shown);
  // the whole match in one small note
  const pack=()=>({ph:'play',m:game.m,lv,who:game.who,cur,k:game.k+1,P:P.map(p=>[p.pts,p.shots,r3(p.pos),+p.cup,+p.done,p.jets,p.grips,p.n,p.laps,p.bag]),md:mode,lg:legs,h:hist,tk:[...taken],dn:FE.filter(f=>f.down).map(f=>f.i),bs:FE.filter(f=>f.sel).map(f=>f.i),tx:FE.map(f=>f.ph?+f.ph.toFixed(2):0),t:+t.toFixed(2),g:newGust(lv),tour,tn:tourN,rk:mine2(crew,game.who)});
  const mine2=(k,w)=>w.map((q,i)=>q==me?set_.roos[0]:k[i]??i),kinds=(k,w)=>mine2(w.map((_,i)=>cast(k?.[i])?k[i]:i),w),cast=k=>PICKS.includes(k); // each phone fills in its own kangaroo; the rest is what the others said
  const result=g=>({...g,ph:'result',tour:g.P.map((p,i)=>(g.tour[i]||0)+p[0]),tn:g.tn+1,h:[...(g.h||[]),g.P.map(p=>p[0])]});
  const nextUp=(g,from,skip)=>{const N=g.P.length;for(let k=1;k<=N;k++){const i=(from+k)%N;if(!g.P[i][4]&&i!=skip&&(here(g.who[i])||g.who[i]==me))return i}return-1};
  function take(v){ // a new turn, a new match, a result or back to the lobby
    if(!v||v.n===n)return;let g;try{g=JSON.parse(v.data);if(!LEVELS[g.lv]||LEVELS[g.lv].trick)throw 0;if(g.ph!='lobby'){if(!Array.isArray(g.who)||g.who.length!=g.P.length||!g.P.length||g.P.length>4||!g.P[g.cur])throw 0;g.P.forEach(p=>{if(p[2])fine(p[2],3)});fine(g.g,2)}}catch{return}
    n=v.n;const old=game;game=g;buf=[];gap0=null;fx={};sentS='';heardAt=performance.now();if(!(paused&&old?.m==g.m&&g.ph=='play'))paused=false;mode=MODES[g.md]?g.md:'classic';legs=g.lg==4?4:1;hist=Array.isArray(g.h)?g.h.slice(0,8).map(a=>Array.isArray(a)?a.map(x=>num(x,0,1e7)):[]):[];
    if(g.ph=='lobby'){remote=false;seen=null;setLook(false);if(lv!=g.lv)load(g.lv);else{pos=fresh();nup=SN}ride=null;lobby=true;return set('title')}
    lobby=false;if(document.activeElement?.blur)document.activeElement.blur();if(lv!=g.lv)load(g.lv);const newOne=g.m!=seen||state=='title',before=P;seen=g.m;if(!remote&&old?.ph=='play')mine=loft;
    remote=g.ph=='play'&&g.who[g.cur]!=me;if(newOne)quietly(()=>{const m=mine;start(g.P.length,true);mine=m});
    crew=kinds(g.rk,g.who);P=g.P.map((q,i)=>({pts:num(q[0],0,1e6),shots:num(q[1],0,20),pos:q[2]?[...q[2]]:fresh(),cup:!!q[3],done:!!q[4],jets:num(q[5],0,9),grips:num(q[6],0,9),n:num(q[7],0,60),laps:num(q[8],0,60),bag:BAG.map((_,k)=>num(q[9]?.[k],0,9)),fly:!newOne&&before[i]?.fly||null}));
    count=P.length;tour=g.tour.map(x=>num(x,0,1e7));tourN=num(g.tn,0,999);taken=new Set(g.tk);if(Number.isFinite(g.t)&&abs(t-g.t)>.4)t=g.t;
    FE.forEach((f,i)=>{if(f.t=='domino'&&!f.down&&g.dn.includes(i)){f.down=true;if(!f.fall.length)f.fall=Array(f.n).fill(-9)}if(f.t=='belt')f.sel=g.bs.includes(i)?1:0;if(f.t=='taxi')f.ph=num(g.tx?.[i],-1e6,1e6)});
    cur=g.cur;if(g.ph=='result'){pos=[...P[cur].pos];nup=near(pos).n;ride=null;return quietly(showResult)}
    quietly(()=>{setLook(false);setLoft(mine);setCurve(0);begin();gust=[...g.g];if(newOne&&!g.k&&!calm)set('intro');else if(old?.cur!=cur||newOne||g.P.length<2)hello()});awake();ui()}
  function hello(){quietly(()=>{const p=P[cur];pop((remote?name(cur)+"'s turn":'Your turn!')+(p.n?'':` Par ${C.par}`));if(!remote){note(660,.14,'triangle',660,.14);note(880,.22,'triangle',880,.14,.13)}})}
  const name=i=>game&&game.ph!='lobby'?seats[key(i)]?.name||'Player '+(i+1):'';
  // what everyone else needs in order to see this shot
  function snap(){const p=P[cur],x=fx;fx={};const o={s:state,t:+t.toFixed(3),p:r3(pos),v:r2(vel),c:r3(cdir),y:+yaw.toFixed(3),o:+pow.toFixed(2),l:loft,cv:curve,ar:BAG.filter(k=>arm[k]),rk:set_.roos[0],h:[hb.hops??-1,+hb.roll,+hb.grip],q:+squash.toFixed(1),f:+puff.toFixed(1),u:[p.pts,p.shots,p.jets,p.grips,chain],g:[...taken].slice(game.tk.length),z:[...used].filter(u=>u.includes('c')),b:FE.filter(f=>f.sel).map(f=>f.i)};
    const hot=Object.keys(bump).filter(k=>bump[k]>.82);if(hot.length)o.w1=hot;if(x.a||x.b||x.e||x.l||x.n||x.v)o.x=x;
    if(state=='ride'&&ride)o.r={k:ride.k,f:ride.f.i,T:+ride.T.toFixed(2),s:+(ride.s||0).toFixed(2),a:+(ride.a||0).toFixed(3),rr:+(ride.rr||0).toFixed(2),i:+(ride.tilt||0).toFixed(2),l:r3(ride.look),k0:ride.k0||0};
    if(state=='dish')o.d=[dz.i,+dz.yaw.toFixed(3)];return o}
  function hear(v){if(!remote||typeof v!='string')return;let d;try{d=JSON.parse(v);if(d.n!==n||!['aim',...LIVE,'sink','ride'].includes(d.s))return;fine(d.p,3);fine(d.v,3);fine(d.c,3);fine(d.u,5);fine(d.h,3);fine([d.w,d.t,d.y,d.o,d.l],5);if(d.r&&(!FE[d.r.f]||!RIDES[d.r.k]||!fine(d.r.l,3)))return;if(d.d&&!DISH[d.d[0]])return}catch{return}
    const now=heardAt=performance.now(),off=now-d.w,last=buf.at(-1);if(last&&d.w<last.w){buf=[];gap0=null}
    gap0=gap0==null?off:off<gap0?off:gap0+(off-gap0)*.01;
    if(last&&d.w-last.w>300)buf.push({...last,w:d.w-110,t:d.t-.11,x:null,w1:null}); // after a quiet spell, start moving from where it was
    buf.push(d);if(buf.length>80)buf=buf.slice(-40)}
  function effects(a,T){a.done=true;const x=a.x||{};
    for(const i of a.g||[]){const q=i>=CHASE?GEAR[i-CHASE]&&chaseAt(GEAR[i-CHASE],t).p:i>=PICK?ITEMS[i-PICK]?.p:DEW[i];if(!taken.has(i)&&q){taken.add(i);if(T-a.w<600)burst(q,i>=PICK?'#ffffff':'#ffe45c',i>=PICK?14:5,3)}}used=new Set(a.z||[]);for(const k of(a.w1||[]).slice(0,20))bump[k]=1;FE.forEach((f,i)=>{if(f.t=='belt')f.sel=a.b?.includes(i)?1:0});
    if(a.r?.k=='domino'){const f=FE[a.r.f];if(f.fall&&!f.fall.length)for(let k=0;k<f.n;k++)f.fall[k]=t-a.r.T+max(0,k-a.r.k0)*.19}
    if(T-a.w<600){for(const q of(x.a||[]).slice(0,12))if(Number.isFinite(q[0])&&q[0]>0&&q[1]<3)note(q[0],num(q[1],.02,3),['sine','square','sawtooth','triangle'].includes(q[2])?q[2]:'sine',num(q[3],30,9000),num(q[4],.001,.35),num(q[5],0,2));
      for(const q of(x.b||[]).slice(0,10))if(/^#[0-9a-f]{6}$/i.test(q[1]))burst(fine(q[0],3),q[1],num(q[2],1,30),num(q[3],1,12))}
    if(T-a.w<900)for(const k of(x.v||[]).slice(0,2))if(SAY[k])speak(k);
    if(T-a.w<900)for(const q of(x.n||[]).slice(0,8))if(Number.isFinite(q))rise(Math.round(q));
    if(x.e)pop(String(x.e).slice(0,60));
    if(x.l&&P[x.l[0]]&&FE[x.l[1]]?.t=='seesaw'){const f=FE[x.l[1]],a2=f.pa,path=glide(seesawEnd(f,1),fling(a2.fwd(0,0),a2.nAt(0,0),big(8,4.5),big(10,6)),1);if(path){P[x.l[0]].fly={path,t0:t};P[x.l[0]].pos=[...path.at(-1)]}}}
  function play(){ // show the other phone's shot, a moment behind it
    if(!buf.length||state=='pass'||state=='result')return;const T=performance.now()-gap0-LATE;if(!buf[0].done)effects(buf[0],T);
    while(buf.length>1&&buf[1].w<=T){buf.shift();effects(buf[0],T)}
    const a=buf[0],b=buf[1]||a,u=b==a?0:clamp((T-a.w)/(b.w-a.w||1),0,1),far=len(sub(b.p,a.p))>14,q=far?a:b;
    if(a.s!=state){ride=null;set(a.s)}
    if(b!=a)t=mix(a.t,b.t,u);
    if(['fly','settle','lost'].includes(a.s)&&q!=a){const h=clamp(b.t-a.t,0,.5),u2=u*u,u3=u2*u;pos=a.p.map((p,i)=>(2*u3-3*u2+1)*p+(u3-2*u2+u)*h*a.v[i]+(3*u2-2*u3)*b.p[i]+(u3-u2)*h*b.v[i])}else pos=lerp(a.p,q.p,u);
    vel=lerp(a.v,q.v,u);cdir=nrm(lerp(a.c,q.c,u));if(a.s=='aim'){yaw=mix(a.y,q.y,u);pow=mix(a.o,q.o,u);loft=a.l;curve=num(a.cv,-1,1);arm=Object.fromEntries(BAG.map(k=>[k,Array.isArray(a.ar)&&a.ar.includes(k)]))}else pow=0;if(cast(a.rk)&&crew[cur]!=a.rk)crew[cur]=a.rk;
    hb={hops:a.h[0]<0?null:a.h[0],roll:!!a.h[1],grip:!!a.h[2]};squash=max(squash,a.q||0);puff=max(puff,a.f||0);gNow=near(pos);
    if(a.s=='ride'&&a.r){const r=a.r,e=q.r&&q.r.k==r.k&&q.r.f==r.f?q.r:r;ride={f:FE[r.f],k:r.k,T:r.T,s:mix(r.s,e.s,u),a:mix(r.a,e.a,u),rr:r.rr,tilt:mix(r.i,e.i,u),look:nrm(lerp(r.l,e.l,u))}}else ride=null;
    if(a.s=='dish'&&a.d)dz={...dishAim(a.d[0]),yaw:q.d?mix(a.d[1],q.d[1],u):a.d[1]};
    const p=P[cur],w=a.u;if(p.pts!=w[0]||p.shots!=w[1]||p.jets!=w[2]||p.grips!=w[3]||chain!=w[4]){[p.pts,p.shots,p.jets,p.grips]=w;chain=w[4];ui()}}
  const away=()=>remote&&!here(key(cur))&&performance.now()-(awayAt[key(cur)]||0)>6000,idle=()=>remote&&performance.now()-heardAt>60000;
  const o={code,get live(){return game?.ph=='play'},name,play,lead:()=>leadKey()==me,
    tell(k,v){if(remote||shy||game?.ph!='play')return;if(k=='e'||k=='l')fx[k]=v;else(fx[k]??=[]).length<10&&fx[k].push(v)},
    over(){if(posting>n)return;const g=pack();if(g.P.every(p=>p[4]))return post(result(g));let i=nextUp(g,cur);if(i<0)i=g.P.findIndex(p=>!p[4]);post({...g,cur:i})},
    canSkip:()=>game?.ph=='play'&&remote&&(away()||idle()),
    skip(){if(!o.canSkip()||posting>n)return;const g={...game,k:game.k+1,g:newGust(lv)},i=nextUp(g,cur,cur);if(i>=0)return post({...g,cur:i});post(result({...g,P:g.P.map(p=>[p[0],p[1],p[2]||r3(fresh()),p[3],1,p[5],p[6]])}))}, // nobody else left to play: finish the round
    tip(){if(state=='intro')return'Tap to skip';if(!here(key(cur)))return name(cur)+' lost connection. Waiting for them to come back.';return state=='aim'?name(cur)+(pow>.03?' is lining up a shot':' is aiming'):state=='dish'?name(cur)+' is timing the dish':state=='ride'&&ride?.k=='swim'?name(cur)+' is swimming':''},
    frame(){if(game?.ph!='play')return;if(was=='intro'&&state=='aim')hello();was=state;const s=!!o.canSkip();if(s!=skipShown){skipShown=s;ui()}
      if(remote||!up||state=='intro'||posting>n)return;const now=performance.now();if(now-sentAt<(state=='aim'?140:95))return;
      const d=snap(),{t:_,...rest}=d,k=state=='aim'?JSON.stringify(rest):'';if(k&&k==sentS&&now-sentAt<2500)return;sentAt=now;sentS=k;f.set(base+'live',JSON.stringify({w:Math.round(now),n,...d})).catch(()=>{})},
    begin(l,on){if(!o.lead())return;const who=SEATS.filter(here);if(!who.length||posting>n)return;const g=game,more=on&&g.ph=='result'&&g.lg==4&&g.tn<4,was=k=>more?g.who.indexOf(k):-1,sum=who.map(k=>was(k)<0?0:g.tour[was(k)]||0),pts=(g.md??mode)=='points';
      post({ph:'play',m:floor(random()*1e9),lv:l,who,md:g.md??mode,lg:g.lg??legs,h:more?(g.h||[]).map(a=>who.map(k=>was(k)<0?0:a[was(k)]||0)):[],cur:behind(sum),k:0,P:who.map(()=>[0,pts?LEVELS[l].par:LEVELS[l].shots0,null,0,0,2,2,0,0]),tk:[],dn:[],bs:[],tx:[],t:0,g:newGust(l),tour:sum,tn:more?g.tn:0,rk:who.map((k,i)=>k==me?set_.roos[0]:more?g.rk?.[g.who.indexOf(k)]??i:i)})},
    toLobby(){if(o.lead()&&posting<=n)post({ph:'lobby',lv,md:mode,lg:legs})},pick(l,m=mode,k=legs){if(o.lead()&&posting<=n&&(l!=lv||m!=mode||k!=legs)){set_.mode=m;set_.legs=k;opts();post({ph:'lobby',lv:l,md:m,lg:k})}},
    resultButtons(){const l=o.lead(),mid=legs>1&&tourN<legs;$('#next').hidden=!l||legs>1&&!mid;$('#again').hidden=!l||mid;$('#waitlead').hidden=l;txt('#waitlead',`${seats[leadKey()]?.name||'The host'} picks what's next.`);txt('#menu',l?mid?'End match':'Change match':'Leave room');$('#menu').style.gridColumn=l&&!mid?'':'1/-1'},
    draw(){const l=o.lead(),k=SEATS.filter(k=>seats[k]),on=k.filter(here);txt('#rc',code);$('#seats').innerHTML=SEATS.map(q=>{const s=seats[q],i=on.indexOf(q);return s?`<li class="${s.on?'':'away'}"><i style="background:${i<0?'#a79bc9':TEAM[i].a}"></i>${esc(s.name)}${q==me?' (you)':s.on?'':', away'}</li>`:'<li class="free">Open seat</li>'}).join('');
      drawLevels('#levels2');for(const b of $('#levels2').children){b.disabled=!l;b.querySelector('em').remove()}drawPicks('#picks2',mode,legs,l);txt('#modeText2',matchText(mode,legs,2));$('#startgame').hidden=!l;$('#startgame').disabled=on.length<2;say(l?on.length<2?'Send the link to a friend. You need at least two players.':'':`${seats[leadKey()]?.name||'The host'} picks the match and starts.`)},
    leave(note){if(gone)return;gone=true;offs.forEach(x=>x());document.removeEventListener('visibilitychange',shown);try{lock?.release()}catch{}
      if(!note){f.drop(base+'seats/'+me+'/on').cancel().catch(()=>{});f.set(base+'seats/'+me+(game?.ph=='lobby'?'':'/on'),game?.ph=='lobby'?null:false).catch(()=>{})}
      ON=null;remote=false;lobby=!!note;ride=null;P=[];txt('#menu',menuName());$('#menu').style.gridColumn='';$('#again').hidden=false;$('#waitlead').hidden=true;count=set_.n;if(CODEOK.test(location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search);
      setLook(false);pos=fresh();nup=SN;set('title');say(note||'')}};
  // called once everything above exists
  queueMicrotask(()=>{if(gone)return;const bad=e=>{console.warn('room',e);o.leave(why(e))};if(location.hash!='#test')history.replaceState(null,'','#'+code);
    offs.push(f.on('.info/connected',v=>{up=!!v;if(up){const p=base+'seats/'+me+'/on';f.drop(p).set(false).catch(()=>{});f.set(p,true).catch(()=>{})}if(ON==o)ui()}));
    offs.push(f.on(base+'host',v=>{host=v||'';ui()},bad));
    offs.push(f.on(base+'seats',v=>{for(const k of SEATS)if(v?.[k]&&!v[k].on&&(here(k)||!(k in awayAt)))awayAt[k]=performance.now();seats=v||{};
      if(seats[me]?.uid!=f.uid)return o.leave('Your seat was taken from another phone.');
      if(!seats[me].on&&up)f.set(base+'seats/'+me+'/on',true).catch(()=>{});
      if(state=='result')o.resultButtons();ui()},bad));
    offs.push(f.on(base+'game',take,bad));offs.push(f.on(base+'live',hear,bad))});
  return o}
/* the online screen */
function drawLobby(){drawCrew('#crew2',1);$('#joinbox').hidden=!!ON;$('#roombox').hidden=!ON;$('#onleave').hidden=!ON;$('#onback').setAttribute('aria-label',ON?'Leave room and go back':'Back');if(ON)ON.draw()}
$('#where').hidden=!FIREBASE;$('#nick').value=keep('name')||keep('user');
$('#goonline').onclick=()=>{wake();quest=false;lobby=true;say('');ui();if(!$('#nick').value)$('#nick').focus()};
$('#onback').onclick=$('#onleave').onclick=()=>{if(ON)return ON.leave();lobby=false;say('');ui()};
$('#mk').onclick=()=>{wake();enter(null,$('#nick').value)};
$('#jn').onclick=()=>{wake();enter($('#code').value.trim().toUpperCase(),$('#nick').value)};
$('#code').onkeydown=e=>{if(e.key=='Enter')$('#jn').click()};$('#nick').onkeydown=e=>{if(e.key=='Enter')e.target.blur()};
$('#startgame').onclick=()=>{wake();ON?.begin(lv)};$('#picks2').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)ON?.pick(lv,b.dataset.m||mode,+b.dataset.l||legs)};$('#levels2').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)ON?.pick(+b.dataset.i)};
$('#share').onclick=async()=>{const url=location.origin+location.pathname+'#'+ON.code;try{if(navigator.share)await navigator.share({title:'Cosmutts',text:`Hop into my game. Room code ${ON.code}`,url});else{await navigator.clipboard.writeText(url);txt('#share','Link copied');setTimeout(()=>txt('#share','Share link'),1600)}}catch{}};
function fromLink(){const c=location.hash.slice(1).toUpperCase();if(!FIREBASE||ON||!inside||!CODEOK.test(c))return;quest=false;lobby=true;$('#code').value=c;ui();if($('#nick').value)enter(c,$('#nick').value);else{say('Type your name, then tap Join.');$('#nick').focus()}}
addEventListener('hashchange',fromLink);

