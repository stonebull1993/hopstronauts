const ICO=(k,on=1)=>`<svg class="ic${on?'':' x'}" viewBox="0 0 48 48" aria-hidden="true"><use href="#i-${k}"/></svg>`;
/* ---------- interface ---------- */
const txt=(e,s)=>{e=$(e);if(e.textContent!=s)e.textContent=s};
function ui(){
  const play=!['title','result','pass'].includes(state),full=set_.hud=='full';
  $('#title').hidden=state!='title'||lobby||tricksUp;$('#tricks').hidden=state!='title'||!tricksUp;if(state=='title'&&tricksUp)drawTricks();$('#hud').classList.toggle('trick',inTrick());$('#online').hidden=state!='title'||!lobby;$('#result').hidden=state!='result';$('#pass').hidden=state!='pass';$('#hud').hidden=!play;$('#pause').hidden=!paused&&!menuUp;if(paused||menuUp)drawMenu();
  if(state=='title'){if(lobby)drawLobby();else{drawCrew('#crew',count);drawLevels();drawPicks('#picks',set_.mode,+set_.legs);txt('#modeText',matchText(set_.mode,+set_.legs,count))}}$('#skip').hidden=!ON?.canSkip();
  if(!P[cur])return;const c=TEAM[cur],p=P[cur],solo=P.length<2&&!ON;
  $('#who i').style.background=solo?PAL[KIND[crew[cur]]].suit:c.a;txt('#who span',who(cur));drawBoard();txt('#pts',inTrick()?'Try '+tries:total(cur));$('#pts').hidden=!full;
  $('#shots').innerHTML=Array.from({length:max(shotsFor(),p.shots)},(_,i)=>`<b class="${i<p.shots?'':'x'}"></b>`).join('');$('#shots').setAttribute('aria-label',p.shots+' shots left');txt('#par','Par '+C.par);
  $('#prog').hidden=!solo||!full||pointsMode();if(solo)$('#prog').innerHTML=C.stars.map((s,i)=>`<i><b style="width:${clamp((p.pts-(C.stars[i-1]||0))/(s-(C.stars[i-1]||0)),0,1)*100}%"></b></i>`).join('');
  $('#chain').hidden=chain<1||state=='aim'||state=='intro';txt('#chain b','×'+times());txt('#chain small',shotPts?`Combo. +${shotPts}`:'Combo');
  $('#lookbar').hidden=!looking;$('#mini').hidden=!full||looking||state=='intro'||state=='sink';$('#wind').hidden=state=='intro'||state=='sink';
  $('#loft').hidden=state!='aim'||looking||swingOn||remote;$('#undo').hidden=!swingOn;$('#power').hidden=state!='aim'||!pow||remote||built()&&!swingOn;{const b=built()&&!looking;$('#hop').hidden=!b;$('#hop').classList.toggle('now',swingOn);$('#loft').classList.toggle('built',b);if(b&&swingOn)txt('#hop','Tap!');const f=state=='aim'&&!remote&&!looking&&set_.guide=='full'&&pow>.02&&(b&&!swingOn||swingOn&&!setPow);$('#follow').hidden=!f;$('#go').hidden=!b&&!f;$('#follow').setAttribute('aria-pressed',!!follow);txt('#follow span',follow?'Done':'Follow');$('#scrub').hidden=!f||!follow}if(state=='aim'&&!remote)showShot();$('#power').classList.toggle('swing',swingOn);
  $('#jets').innerHTML=`${ICO('jet',p.jets)}<span>${p.jets}</span>${ICO('boot',p.grips)}<span>${p.grips}</span>`;$('#jets').setAttribute('aria-label',`Jetpack: ${p.jets} left. Grip boots: ${p.grips} left`);
  $('#acts').hidden=state!='fly'||looking||remote;txt('#jet small',p.jets?p.jets+' left':'None left');txt('#grip small',hb.grip?'Ready to stick':p.grips?p.grips+' left':'None left');$('#jet').disabled=!p.jets;$('#grip').disabled=!p.grips;$('#grip').setAttribute('aria-pressed',hb.grip);if(state=='aim'&&!remote)setLoft(loft);$('#power em').style.width=(1-sweet())*100+1+'%';$('#flip').hidden=W3;
  drawBag();$('#last').hidden=!lastPow||swingOn;$('#last').style.left=lastPow*100+'%';
  $('#lie').hidden=looking||remote||state!='aim'||!W3||power()==1&&lie!='ice'||pow>0;if(W3)txt('#lie',C.ground[lie]+(power()<1?`: ${Math.round((1-power())*100)}% less power`:': you will slide'));
  $('#brief').hidden=state!='intro';if(state=='intro'){txt('#brief b',C.name);txt('#brief em',`Par ${C.par}`);txt('#brief u',`${shotsFor()} shots each`.replace(P.length<2?' each':'#',''));txt('#brief small',(P.length>1?`${who(cur)} goes first${tourN?' with the lowest score':''}. `:'')+(pointsMode()?MODES.points[1]:C.idea));txt('#brief i',legs>1?`Level ${tourN+1} of ${legs}`:MODES[mode][0])}
  const tip=looking?'Drag to look around. Pinch to zoom.':remote?ON.tip():{intro:'Tap to start',aim:follow&&!slid?'Slide up to fly to the landing. Slide down to come back.':pow?'':inTrick()?C.how:!p.n?'Pull back to hop, or set the sliders.':'',fly:'',ride:ride?RIDES[ride.k].tip():'',dish:'Tap to fire when the dish points your way'}[state]||'';
  if(tip||state!='aim')txt('#tip',tip);$('#tip').hidden=!tip&&!(state=='aim'&&pow)||built()&&!swingOn&&!(follow&&!slid);
  if(state=='pass'){txt('#pass h2',who(cur)+"'s turn");txt('#pass p',`${C.name}, par ${C.par}. ${p.shots} shot${p.shots==1?'':'s'} left. Pass the phone, then tap.`)}}
function drawLevels(box='#levels'){$(box).innerHTML=LEVELS.slice(0,COURSES).map((l,i)=>`<button data-i="${i}" aria-pressed="${i==lv}" class="${l.kind}"><b>${l.name}</b><small>${l.trial?'Trial, ':l.kind=='space'?'Space, ':'Planet, '}par ${l.par}</small><em aria-label="${starsFor(l,best[l.id]).split('★').length-1} of 3 stars">${starsFor(l,best[l.id])}</em></button>`).join('')}
$('#levels').onclick=e=>{const b=e.target.closest('button');if(!b||+b.dataset.i==lv)return;load(+b.dataset.i);drawLevels();$('#levels').children[lv].focus({preventScroll:true})};
$('#count').onclick=e=>{const b=e.target.closest('button');if(!b)return;count=+b.dataset.n;for(const q of $('#count').children)q.setAttribute('aria-pressed',q==b);ui()};
// who plays which kangaroo: one button each. Tap to change
function drawCrew(box,n){$(box).innerHTML=Array.from({length:n},(_,i)=>`<button data-i="${i}" aria-label="${n>1?`Player ${i+1}: `:''}${ROOS[set_.roos[i]]}. Tap to change"><i style="background:${n>1?TEAM[i].a:PAL[KIND[set_.roos[i]]].suit}"></i><b>${ROOS[set_.roos[i]]}${n>1?'':`<small>${CAST[set_.roos[i]].slice(3).join(' ')}</small>`}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`).join('')}
let showRoo=0;for(const id of['#crew','#crew2'])$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;set_.roos[i]=(set_.roos[i]+1)%ROOS.length;showRoo=i;opts();note(520,.12,'triangle',780,.14);ui();$(id).children[i]?.focus({preventScroll:true})};
const pause=v=>{if(['title','result','pass'].includes(state))v=false;if(v){letGo();tab='scores'}paused=v;menuUp=false;ui()};
$('#play').onclick=()=>{wake();start(count)};$('#again').onclick=()=>{wake();if(inTrick())return startTrick(lv);const l=legs>1?(lv+1)%COURSES:lv;if(ON)return ON.begin(l);if(l!=lv)load(l);start(count)};$('#next').onclick=()=>{wake();if(inTrick())return startTrick(lv+1);const l=(lv+1)%COURSES,on=tourN<legs;if(ON)return ON.begin(l,on);load(l);start(count,on)};
$('#menu').onclick=$('#quit').onclick=e=>{if(inTrick())return leaveTricks(true);paused=false;if(ON)return e.currentTarget.id=='menu'&&ON.lead()?ON.toLobby():ON.leave();pos=fresh();nup=SN;set('title')};$('#ready').onclick=()=>{wake();set('aim')};
$('#resume').onclick=()=>{if(menuUp){menuUp=false;return ui()}pause(false)};$('#redo').onclick=()=>{wake();if(inTrick()){paused=false;return startTrick(lv)}start(count)};
const LOUD={on:'Loud',low:'Quiet',off:'Off'},opts=()=>{txt('#sound',LOUD[set_.sound]);{const m=set_.music!='off';txt('#music',LOUD[set_.music]);$('#tunes').setAttribute('aria-pressed',m);$('#tunes').setAttribute('aria-label',m?'Music is on':'Music is off');$('#tunes line').setAttribute('visibility',m?'hidden':'visible')}txt('#hudset',set_.hud=='full'?'Full':'Clean');txt('#guide',set_.guide=='full'?'Full path':'Half path');txt('#meter',set_.meter=='on'?'On':'Off');try{localStorage.setItem('hopstronauts.set',JSON.stringify(set_))}catch{}};
$('#hudset').onclick=()=>{set_.hud=set_.hud=='full'?'clean':'full';opts();ui()};$('#meter').onclick=()=>{set_.meter=set_.meter=='on'?'off':'on';opts()};$('#guide').onclick=()=>{set_.guide=set_.guide=='full'?'half':'full';opts()};
const hName=l=>isRoll(l)?'Roll':l<30?'Low':l<66?'Medium':'High';
const cName=c=>{const a=abs(c);return a?(a<.4?'Slight ':a<.8?'':'Hard ')+(c<0?'left':'right'):'Straight'},capital=s=>s[0].toUpperCase()+s.slice(1);
const setLoft=l=>{loft=clamp(Math.round(l),0,100);const s=$('#height');s.style.setProperty('--v',loft/100);s.setAttribute('aria-valuenow',loft);s.setAttribute('aria-valuetext',hName(loft));txt('#hname small',isRoll(loft)?hName(loft):`${hName(loft)} ${loft}`);showCurve()};
const showCurve=()=>{const s=$('#curve'),r=isRoll(loft);s.style.setProperty('--v',(curve+1)/2);s.setAttribute('aria-valuenow',Math.round(curve*100));s.setAttribute('aria-valuetext',cName(curve));s.classList.toggle('dull',r);txt('#cname small',r?'Not on a roll':curve?`${Math.round(abs(curve)*100)}% ${curve>0?'right':'left'}`:'Straight')};
// the power slider and the aim wheel. The wheel turns without end and clicks home when it points at the hatch
const showShot=()=>{const s=$('#pull');s.style.setProperty('--v',pow);const n=Math.round(pow*200)/2;s.setAttribute('aria-valuenow',n);s.setAttribute('aria-valuetext',n?n+'%':'Not set');txt('#pname small',n?n+'%':'Pull or slide');
  const w=$('#turn'),d=Math.round(yaw*360/PI)/2,l=!d?'At the hatch':abs(d)+'° '+(d>0?'right':'left');w.style.setProperty('--x',(yaw*WHEEL).toFixed(1)+'px');w.setAttribute('aria-valuenow',d);w.setAttribute('aria-valuetext',l);txt('#tname small',l)};
const WHEEL=300,setPower=v=>{const was=setPow>0;pow=setPow=v<.03?0:min(1,v);if(!setPow)follow=null;$('#power i').style.width=pow*100+'%';showShot();if(was!=setPow>0)ui()};
let wheel=0;const setAim=v=>{wheel=clamp(v,-PI,PI);yaw=abs(wheel)<.022?0:wheel;showShot()};
const setCurve=c=>{curve=abs(c)<.1?0:clamp(+c.toFixed(2),-1,1);showCurve()}; // a dead spot in the middle, so straight is easy to find
const shape=()=>({roll:isRoll(loft),cv:isRoll(loft)?0:curve,up:[...nup],gl:!!arm.glide,mg:!!arm.mag||!!C.mag}); // everything about a shot besides its direction and speed
// height and curve sliders: touch anywhere on one, and the dotted arc previews the change
for(const[id,to,by]of[['#pull',v=>setPower(clamp(v,0,1)),d=>setPower(pow+d*.01)],['#height',v=>setLoft(v*100),d=>setLoft(loft+d*4)],['#curve',v=>setCurve(v*2-1),d=>setCurve(clamp((Math.round(curve*10)+d)/10,-1,1)||0)]]){
  const s=$(id);let on=false;const go=e=>{const r=s.getBoundingClientRect();to((e.clientX-r.left-18)/(r.width-36));peek=1.8;if(coach)coach[id]=1};
  s.onpointerdown=e=>{on=true;try{s.setPointerCapture(e.pointerId)}catch{}go(e)};s.onpointermove=e=>{if(on)go(e)};s.onpointerup=s.onpointercancel=()=>{on=false};
  s.onkeydown=e=>{const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();by(d);peek=1.8;if(coach)coach[id]=1}}
{const w=$('#turn');let x=null;w.onpointerdown=e=>{x=e.clientX;wheel=yaw;try{w.setPointerCapture(e.pointerId)}catch{}};w.onpointermove=e=>{if(x==null)return;setAim(wheel+(e.clientX-x)/WHEEL);x=e.clientX;peek=1.8};w.onpointerup=w.onpointercancel=()=>{x=null};
  w.onkeydown=e=>{const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();wheel=yaw;setAim(yaw+d*PI/180);peek=1.8}}
// the arrows beside each slider: one tap is one small step, finer than a finger can slide. Hold to keep going.
// Each step lands on a round number, so a shot can be read out and set again
const stepTo=(v,s,d)=>(d>0?floor(v/s+1e-6)+1:Math.ceil(v/s-1e-6)-1)*s;
const NUDGE={turn:d=>{yaw=wheel=clamp(stepTo(yaw*180/PI,.5,d),-180,180)*PI/180||0;showShot()},pull:d=>setPower(pow>0?clamp(stepTo(pow*100,.5,d),0,100)/100:d>0?.05:0),
  height:d=>setLoft(loft+d),curve:d=>{curve=clamp(Math.round(stepTo(curve*100,2,d))/100,-1,1)||0;showCurve()}};
for(const b of document.querySelectorAll('.nudge')){const id=b.dataset.for,d=+b.dataset.d,go=()=>{if(state!='aim'||remote||looking||swingOn)return stop();NUDGE[id](d);peek=1.8;if(coach)coach['#'+id]=1;note(d>0?760:640,.03,'triangle',d>0?800:600,.05)};let hold=0;const stop=()=>{clearTimeout(hold);hold=0};
  b.onpointerdown=e=>{try{b.setPointerCapture(e.pointerId)}catch{}wake();go();stop();const again=()=>{go();if(hold)hold=setTimeout(again,70)};hold=setTimeout(again,380)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=stop;b.onclick=e=>{if(!e.detail)go()}}
// in-game buttons act as the finger lifts, because phones can drop the click that follows a quick drag
let pressed=-1e9;const press=(id,fn)=>{const b=$(id);
  b.onpointerup=e=>{const hit=document.elementFromPoint(e.clientX,e.clientY);if(pinch||!hit||!b.contains(hit))return;pressed=performance.now();fn(hit)};
  b.onclick=e=>{if(performance.now()-pressed>500)fn(e.target)}};
press('#mini',()=>setLook(true));press('#back',()=>setLook(false));press('#home',()=>{mz=1;pan=[0,0]});press('#flip',()=>{mapSide=-mapSide;pan=[0,0]});press('#aimhome',()=>{yaw=0;showShot()});
press('#undo',()=>letGo());{ // tap Follow, or press it and push the thumb up without letting go
  const b=$('#follow');let y=null,moved=false;b.onpointerdown=e=>{y=e.clientY;moved=false;try{b.setPointerCapture(e.pointerId)}catch{}};
  b.onpointermove=e=>{if(y==null)return;if(!moved){if(abs(e.clientY-y)<8)return;moved=true;if(!follow)startFollow(false)}scrub(e.clientY-y);y=e.clientY};
  b.onpointerup=()=>{const tap=y!=null&&!moved;y=null;if(tap){wake();toggleFollow()}};b.onpointercancel=()=>{y=null};b.onclick=e=>{if(!e.detail)toggleFollow()}}
{const h=$('#hop');let hit=-1e9;h.addEventListener('pointerdown',()=>{if(swingOn){hit=performance.now();strike()}});press('#hop',()=>{if(performance.now()-hit>700)go()})} // the second tap counts the moment it touches
press('#skip',()=>ON?.skip());press('#grip',()=>useGrip());
for(const id of['#guidebook','#book2'])$(id).onclick=()=>{$('#help').hidden=false;$('#help .roll').scrollTop=0;$('#helpok').focus({preventScroll:true})};$('#helpok').onclick=()=>{$('#help').hidden=true};press('#stop',()=>pause(true));
// the little course map: planets or terrain from above
const flatXZ=p=>W3?coords(p):[p[0],p[2]];
function drawMini(){const o=[],el=(x,z,a,b,f,q='')=>o.push(`<ellipse cx="${x}" cy="${z}" rx="${a}" ry="${b}" fill="${f}" ${q}/>`);let box;
  if(W3){const z0=C.start[1]+9,z1=C.hatch[1]-10;box=[-31,z1,62,z0-z1];o.push(`<rect x="-31" y="${z1}" width="62" height="${z0-z1}" rx="10" fill="${C.k.moss[0]}"/><polyline points="${C.path.map(p=>p.join()).join(' ')}" fill="none" stroke="${C.k.fair[0]}" stroke-width="${C.wide*2}" stroke-linecap="round" stroke-linejoin="round"/>`);
    (C.sand||[]).forEach(s=>el(...s,C.k.sand[0]));(C.ice||[]).forEach(s=>el(...s,C.k.ice[0]));C.ponds.forEach(p=>el(...p.o,p.c));(C.blocks||[]).forEach(b=>o.push(`<rect x="${b[0]}" y="${b[2]}" width="${b[1]-b[0]}" height="${b[3]-b[2]}" rx="1" fill="${shade(b[5],b[4]*.035-.1)}" stroke="#fff" stroke-opacity=".5" stroke-width=".7"/>`));(C.isles||[]).forEach(i=>el(i[0],i[1],i[2],i[2],C.k.fair[0]));C.trees.forEach(([x,z,s])=>el(x,z,2.3*s,2.3*s,C.k.leaf[0]))}
  else{box=[-29,C.map.c[2]-C.map.l-7,58,C.map.l*2+10];o.push(`<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" rx="10" fill="#1d1147" opacity=".75"/>`);PL.forEach(q=>el(q.c[0],q.c[2],q.r,q.r,q.sun?'#ffc93a':q.push?'#ff3f7f':q.k[0]));if(C.hole)el(C.hole[0],C.hole[2],2.5,2.5,'#000','stroke="#ff4f8b" stroke-width="1.5"')}
  for(const[k,wd]of[[ROLE.ink,4.6],[ROLE.move,2.2]])for(const f of FE)if(f.t=='belt'){const p=[];for(let s=0;s<=f.len;s+=1.5)p.push(flatXZ(f.pa.pt(0,s)).map(v=>v.toFixed(1)).join());f.leaps.forEach(l=>l&&p.length&&o.push(`<polyline points="${[l.pts[0],l.pts[20],l.pts[40]].map(q=>flatXZ(q).map(v=>v.toFixed(1)).join()).join(' ')}" fill="none" stroke="${k}" stroke-width="${wd*.5}" stroke-dasharray="2 2"/>`));o.push(`<polyline points="${p.join(' ')}" fill="none" stroke="${k}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round"/>`)}
  for(const f of FE){if(f.t=='belt'||f.t=='swim')continue;const[x,z]=flatXZ(f.pa.pt(0,(f.len||0)/2));f.t=='rings'?el(x,z,2.8,2.8,'#ffd23c','stroke="#25e2da" stroke-width="1.6"'):f.foe?el(x,z,f.r,f.r,ROLE.danger,'fill-opacity=".45" stroke="#ff4630" stroke-width="1"'):el(x,z,1.7,1.7,f.t=='posts'?ROLE.bounce:f.t=='chimes'?ROLE.score:ROLE.move,'stroke="#1d1147" stroke-width=".9"')}
  jellyAt.forEach(j=>{const[x,z]=flatXZ(j.p);el(x,z,1.7,1.7,ROLE.bounce,'stroke="#1d1147" stroke-width=".9"')});
  GEAR.forEach(q=>{if(q.t=='squirrel'||q.t=='mail')return;const[x,z]=flatXZ(q.p);el(x,z,1.7,1.7,q.t=='gong'||q.t=='box'?ROLE.score:q.t=='mill'?ROLE.bounce:q.t=='door'?'#a06bff':ROLE.move,'stroke="#1d1147" stroke-width=".9"')});
  ITEMS.forEach(q=>{const[x,z]=flatXZ(q.p);el(x,z,1.5,1.5,'#ffffff','stroke="#1d1147" stroke-width=".9"')});
  const h=flatXZ(HP);el(h[0],h[1],4,4,'#1fe0d0','stroke="#1d1147" stroke-width="1.8"');TEAM.forEach((c,i)=>o.push(`<circle id="m${i}" r="3.2" fill="${c.a}" stroke="#fff" stroke-width="1.4" visibility="hidden"/>`));o.push('<circle id="mTo" r="2.6" fill="none" stroke="#fff" stroke-width="1.8" visibility="hidden"/><circle id="mMe" r="4" fill="#fff" stroke="#1d1147" stroke-width="1.8"/>');
  const s=$('#mini svg');s.setAttribute('viewBox',box.join(' '));s.innerHTML=o.join('');s.style.aspectRatio=box[2]+'/'+box[3]}

