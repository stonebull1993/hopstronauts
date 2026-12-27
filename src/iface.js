/* ---------- interface ---------- */
const txt=(e,s)=>{e=$(e);if(e.textContent!=s)e.textContent=s};
function ui(){
  const play=!['title','result','pass'].includes(state),full=set_.hud=='full';
  $('#title').hidden=state!='title'||lobby;$('#online').hidden=state!='title'||!lobby;$('#result').hidden=state!='result';$('#pass').hidden=state!='pass';$('#hud').hidden=!play;$('#pause').hidden=!paused;
  if(state=='title'){lobby?drawLobby():drawLevels()}$('#redo').hidden=!!ON;txt('#quit',ON?'Leave room':'All levels');$('#skip').hidden=!ON?.canSkip();
  if(!P[cur])return;const c=TEAM[cur],p=P[cur],solo=P.length<2&&!ON;
  $('#who i').style.background=c.a;txt('#who span',who(cur));$('#others').innerHTML=P.length<2?'':P.map((q,i)=>i==cur?'':`<span><i style="background:${TEAM[i].a}"></i>${q.pts}</span>`).join('');txt('#pts',p.pts);$('#pts').hidden=!full;
  $('#shots').innerHTML=Array.from({length:C.shots0},(_,i)=>`<b class="${i<p.shots?'':'x'}"></b>`).join('');$('#shots').setAttribute('aria-label',p.shots+' shots left');txt('#par','Par '+C.par);
  $('#prog').hidden=!solo||!full;if(solo)$('#prog').innerHTML=C.stars.map((s,i)=>`<i><b style="width:${clamp((p.pts-(C.stars[i-1]||0))/(s-(C.stars[i-1]||0)),0,1)*100}%"></b></i>`).join('');
  $('#chain').hidden=chain<2||state=='aim'||state=='intro';txt('#chain','×'+chain);
  $('#lookbar').hidden=!looking;$('#mini').hidden=!full||looking||state=='intro'||state=='sink';$('#wind').hidden=!C.wind||state=='intro'||state=='sink';
  $('#loft').hidden=state!='aim'||looking||swingOn||remote;$('#undo').hidden=!swingOn;$('#power').hidden=state!='aim'||!pow||remote;$('#power').classList.toggle('swing',swingOn);
  $('#jets').innerHTML=[0,1].map(i=>`<b class="${i<p.jets?'':'x'}"></b>`).join('')+[0,1].map(i=>`<i class="${i<p.grips?'':'x'}"></i>`).join('');$('#jets').setAttribute('aria-label',`Jetpack: ${p.jets} left. Grip boots: ${p.grips} left`);
  $('#acts').hidden=state!='fly'||looking||remote;txt('#jet small',p.jets?p.jets+' left':'None left');txt('#grip small',hb.grip?'Ready to stick':p.grips?p.grips+' left':'None left');$('#jet').disabled=!p.jets;$('#grip').disabled=!p.grips;$('#grip').setAttribute('aria-pressed',hb.grip);if(state=='aim'&&!remote)setLoft(loft);
  $('#last').hidden=!lastPow||swingOn;$('#last').style.left=lastPow*100+'%';
  $('#lie').hidden=looking||remote||state!='aim'||!W3||power()==1&&lie!='ice'||pow>0;if(W3)txt('#lie',C.ground[lie]+(power()<1?`: ${Math.round((1-power())*100)}% less power`:': you will slide'));
  $('#brief').hidden=state!='intro';if(state=='intro'){txt('#brief b',C.name);txt('#brief small',`Par ${C.par}. ${C.idea}`)}
  const tip=looking?'Drag to look around. Pinch to zoom.':remote?ON.tip():{intro:'Tap to start',aim:pow?'':p.shots==C.shots0?'Drag down to pull back, slide to aim. Push back up to cancel.':'',fly:'',ride:ride?RIDES[ride.k].tip():'',dish:'Tap to fire when the dish points your way'}[state]||'';
  if(tip||state!='aim')txt('#tip',tip);$('#tip').hidden=!tip&&!(state=='aim'&&pow);
  if(state=='pass')txt('#pass h2',who(cur)+"'s turn")}
function drawLevels(box='#levels'){$(box).innerHTML=LEVELS.map((l,i)=>`<button data-i="${i}" aria-pressed="${i==lv}" class="${l.kind}"><b>${l.name}</b><small>${l.kind=='space'?'Space':'Planet'}, par ${l.par}</small><em aria-label="${starsFor(l,best[l.id]).split('★').length-1} of 3 stars">${starsFor(l,best[l.id])}</em></button>`).join('')}
$('#levels').onclick=e=>{const b=e.target.closest('button');if(!b||+b.dataset.i==lv)return;load(+b.dataset.i);drawLevels();$('#levels').children[lv].focus({preventScroll:true})};
$('#count').onclick=e=>{const b=e.target.closest('button');if(!b)return;count=+b.dataset.n;for(const q of $('#count').children)q.setAttribute('aria-pressed',q==b);txt('#modeText',count<2?'Solo: chase three stars.':`${count} players take turns on one phone.`)};
const pause=v=>{if(['title','result','pass'].includes(state))v=false;if(v)letGo();paused=v;ui()};
$('#play').onclick=()=>{wake();start(count)};$('#again').onclick=()=>{wake();if(ON)return ON.begin(lv);start(count)};$('#next').onclick=()=>{wake();if(ON)return ON.begin(lv+1);load(lv+1);start(count,true)};
$('#menu').onclick=$('#quit').onclick=e=>{paused=false;if(ON)return e.currentTarget.id=='menu'&&ON.lead()?ON.toLobby():ON.leave();pos=fresh();nup=SN;set('title')};$('#ready').onclick=()=>{wake();set('aim')};
$('#resume').onclick=()=>pause(false);$('#redo').onclick=()=>{wake();start(count)};
const opts=()=>{txt('#sound',loud?'On':'Off');{const m=set_.music!='off';txt('#music',m?'On':'Off');$('#tunes').setAttribute('aria-pressed',m);$('#tunes').setAttribute('aria-label',m?'Music is on':'Music is off');$('#tunes line').setAttribute('visibility',m?'hidden':'visible')}txt('#hudset',set_.hud=='full'?'Full':'Clean');txt('#guide',set_.guide=='full'?'Full path':'Half path');txt('#meter',set_.meter=='on'?'On':'Off');try{localStorage.setItem('hopstronauts.set',JSON.stringify(set_))}catch{}};
$('#sound').onclick=()=>{loud=!loud;wake();opts()};$('#hudset').onclick=()=>{set_.hud=set_.hud=='full'?'clean':'full';opts();ui()};$('#meter').onclick=()=>{set_.meter=set_.meter=='on'?'off':'on';opts()};$('#guide').onclick=()=>{set_.guide=set_.guide=='full'?'half':'full';opts()};
const hName=l=>isRoll(l)?'Roll':l<30?'Low':l<66?'Medium':'High';
const setLoft=l=>{loft=clamp(Math.round(l),0,100);const s=$('#height');s.style.setProperty('--v',loft/100);s.setAttribute('aria-valuenow',loft);s.setAttribute('aria-valuetext',hName(loft));txt('#hname','Height: '+hName(loft).toLowerCase())};
{ // height slider: touch anywhere on it, and the dotted arc previews the change
  const s=$('#height');let on=false;const go=e=>{const r=s.getBoundingClientRect();setLoft((e.clientX-r.left-18)/(r.width-36)*100);peek=1.8};
  s.onpointerdown=e=>{on=true;try{s.setPointerCapture(e.pointerId)}catch{}go(e)};s.onpointermove=e=>{if(on)go(e)};s.onpointerup=s.onpointercancel=()=>{on=false};
  s.onkeydown=e=>{const d={ArrowLeft:-4,ArrowDown:-4,ArrowRight:4,ArrowUp:4}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();setLoft(loft+d);peek=1.8}}
// in-game buttons act as the finger lifts, because phones can drop the click that follows a quick drag
let pressed=-1e9;const press=(id,fn)=>{const b=$(id);
  b.onpointerup=e=>{const hit=document.elementFromPoint(e.clientX,e.clientY);if(pinch||!hit||!b.contains(hit))return;pressed=performance.now();fn(hit)};
  b.onclick=e=>{if(performance.now()-pressed>500)fn(e.target)}};
press('#mini',()=>setLook(true));press('#back',()=>setLook(false));press('#home',()=>{mz=1;pan=[0,0]});press('#aimhome',()=>{yaw=0});
press('#undo',()=>letGo());press('#skip',()=>ON?.skip());press('#jet',()=>useJet());press('#grip',()=>useGrip());
for(const id of['#guidebook','#book2'])$(id).onclick=()=>{$('#help').hidden=false;$('#helpok').focus()};$('#helpok').onclick=()=>{$('#help').hidden=true};press('#stop',()=>pause(true));
// the little course map: planets or terrain from above
const flatXZ=p=>W3?coords(p):[p[0],p[2]];
function drawMini(){const o=[],el=(x,z,a,b,f,q='')=>o.push(`<ellipse cx="${x}" cy="${z}" rx="${a}" ry="${b}" fill="${f}" ${q}/>`);let box;
  if(W3){const z0=C.start[1]+9,z1=C.hatch[1]-10;box=[-31,z1,62,z0-z1];o.push(`<rect x="-31" y="${z1}" width="62" height="${z0-z1}" rx="10" fill="${C.k.moss[0]}"/><polyline points="${C.path.map(p=>p.join()).join(' ')}" fill="none" stroke="${C.k.fair[0]}" stroke-width="${C.wide*2}" stroke-linecap="round" stroke-linejoin="round"/>`);
    (C.sand||[]).forEach(s=>el(...s,C.k.sand[0]));(C.ice||[]).forEach(s=>el(...s,C.k.ice[0]));C.ponds.forEach(p=>el(...p.o,p.c));C.trees.forEach(([x,z,s])=>el(x,z,2.3*s,2.3*s,C.k.leaf[0]))}
  else{box=[-29,C.map.c[2]-C.map.l-7,58,C.map.l*2+10];o.push(`<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" rx="10" fill="#1d1147" opacity=".75"/>`);PL.forEach(q=>el(q.c[0],q.c[2],q.r,q.r,q.sun?'#ffc93a':q.push?'#ff3f7f':q.k[0]));if(C.hole)el(C.hole[0],C.hole[2],2.5,2.5,'#000','stroke="#ff4f8b" stroke-width="1.5"')}
  for(const[k,wd]of[[ROLE.ink,4.6],[ROLE.move,2.2]])for(const f of FE)if(f.t=='belt'){const p=[];for(let s=0;s<=f.len;s+=1.5)p.push(flatXZ(f.pa.pt(0,s)).map(v=>v.toFixed(1)).join());f.leaps.forEach(l=>l&&p.length&&o.push(`<polyline points="${[l.pts[0],l.pts[20],l.pts[40]].map(q=>flatXZ(q).map(v=>v.toFixed(1)).join()).join(' ')}" fill="none" stroke="${k}" stroke-width="${wd*.5}" stroke-dasharray="2 2"/>`));o.push(`<polyline points="${p.join(' ')}" fill="none" stroke="${k}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round"/>`)}
  for(const f of FE){if(f.t=='belt')continue;const[x,z]=flatXZ(f.pa.pt(0,(f.len||0)/2));f.t=='rings'?el(x,z,2.8,2.8,'#ffd23c','stroke="#25e2da" stroke-width="1.6"'):el(x,z,1.7,1.7,f.t=='posts'?ROLE.bounce:f.t=='chimes'?ROLE.score:ROLE.move,'stroke="#1d1147" stroke-width=".9"')}
  jellyAt.forEach(j=>{const[x,z]=flatXZ(j.p);el(x,z,1.7,1.7,ROLE.bounce,'stroke="#1d1147" stroke-width=".9"')});
  const h=flatXZ(HP);el(h[0],h[1],4,4,'#1fe0d0','stroke="#1d1147" stroke-width="1.8"');o.push('<circle id="mTo" r="2.6" fill="none" stroke="#fff" stroke-width="1.8" visibility="hidden"/><circle id="mMe" r="4" fill="#fff" stroke="#1d1147" stroke-width="1.8"/>');
  const s=$('#mini svg');s.setAttribute('viewBox',box.join(' '));s.innerHTML=o.join('');s.style.aspectRatio=box[2]+'/'+box[3]}

