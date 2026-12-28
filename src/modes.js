/* ---------- match types, the scoreboard and the menu ---------- */
let menuUp=false,tab='scores'; // menuUp: the menu opened from the title screen, where there is no match to pause
const total=i=>(legs>1?tour[i]||0:0)+(P[i]?.pts||0),standing=()=>P.map((_,i)=>i).sort((a,b)=>total(b)-total(a)||a-b);
const MODES={classic:['Classic','Reach the hatch. Every shot you save is worth 150.'],points:['Points','Everyone gets par shots. Docking sends you round again. Most points wins.']};
const matchText=(m,l,n)=>`${MODES[m][1]}${l>1?` Four levels, one running total${n>1?', and the lowest score goes first':''}.`:''}`;
// two pairs of buttons: which game, and how many levels. Used on the title screen and in online rooms
function drawPicks(box,m,l,on=true){$(box).innerHTML='<h3>Game type</h3><h3>Length</h3>'+Object.keys(MODES).map(k=>`<button data-m="${k}" aria-pressed="${k==m}">${MODES[k][0]}</button>`).join('')+[1,4].map(k=>`<button data-l="${k}" aria-pressed="${k==l}">${k>1?'Best of 4':'1 level'}</button>`).join('');for(const b of $(box).querySelectorAll('button'))b.disabled=!on}
$('#picks').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m)set_.mode=b.dataset.m;else set_.legs=+b.dataset.l;opts();ui()};
// everyone's points, right under the main card
let boardS='';function drawBoard(){const el=$('#board');if(inTrick()){const bar=`<button aria-expanded="${stepsOpen}"><b>${stepsOpen||tries<4?'Steps':'Steps and hint'}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${stepsOpen?'M5 15l7-7 7 7':'M5 9l7 7 7-7'}"/></svg></button>`,s=bar+(!stepsOpen?'':C.steps.map(([id,n])=>`<div class="${used.has(id)?'did':''}"><u>${used.has(id)?'✓':''}</u><b>${n}</b></div>`).join('')+`<div><u></u><b>Hatch</b></div>${mistap?`<p>Tapped ${mistap}, so it drifted ${mistap=='early'?'left':'right'}. Your sliders kept the plan.</p>`:tries>3?`<p>${C.tip}</p>`:''}`);el.hidden=looking;el.classList.toggle('shut',!stepsOpen);if(s!=boardS){boardS=s;el.innerHTML=s}return}
  el.classList.remove('shut');if(P.length<2){if(!el.hidden)el.hidden=true;return}
  const o=standing(),top=total(o[0]),s=(legs>1?`<small>Level ${min(tourN+1,legs)} of ${legs}</small>`:'')+o.map(i=>`<div class="${i==cur?'on':''}"><i style="background:${hue(i)}"></i><b>${esc(who(i))}</b>${P[i].cup?'<u>In</u>':''}<span class="${top&&total(i)==top?'lead':''}">${total(i)}</span></div>`).join('');
  el.hidden=false;if(s!=boardS){boardS=s;el.innerHTML=s}}
function scoreTable(){
  if(!P.length||state=='title')return`<p>Your best scores</p><table><tr><th></th><th>Classic</th><th>Points</th></tr>${LEVELS.slice(0,COURSES).map(l=>`<tr><td>${l.name}<small>Par ${l.par}</small></td><td>${best[l.id]||'-'}</td><td>${best['points.'+l.id]||'-'}</td></tr>`).join('')}</table>`;
  if(inTrick())return`<p><b>${C.name}</b>, try ${tries}. ${C.how}</p><p>${C.tip}</p>`;
  const done=hist.length,cols=legs>1?Array.from({length:legs},(_,k)=>k):[],o=standing();
  return`<p><b>${C.name}</b>, par ${C.par}. ${MODES[mode][0]}${legs>1?`, level ${min(tourN+1,legs)} of ${legs}`:''}.</p><table><tr><th></th>${cols.map(k=>`<th>L${k+1}</th>`).join('')}<th>${legs>1?'Total':'Points'}</th></tr>${o.map(i=>`<tr><td><i style="background:${hue(i)}"></i>${esc(who(i))}<small>${P[i].cup?'In the hatch':`${P[i].shots} shot${P[i].shots==1?'':'s'} left`}</small></td>${cols.map(k=>`<td>${k<done?hist[k][i]??0:k==done?P[i].pts:'-'}</td>`).join('')}<td><b>${total(i)}</b></td></tr>`).join('')}</table>`}
function drawMenu(){const play=paused,title=!play;for(const b of $('#tabs').children)b.setAttribute('aria-pressed',b.dataset.t==tab);$('#tabscores').hidden=tab!='scores';$('#tabset').hidden=tab!='set';if(tab=='scores')$('#tabscores').innerHTML=scoreTable();
  $('#redo').hidden=!!ON||title;txt('#pause h2',title?'Settings':'Menu');$('#signrow').hidden=!title||!inside;txt('#signname',keep('user'));$('#quit').hidden=title;$('#resume').setAttribute('aria-label',title?'Back':'Back to the game');txt('#quit',ON?'Leave room':quest?'Campaign map':'Leave match')}
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;ui()}};
$('#gear').onclick=()=>{menuUp=true;tab='set';ui()};
const cycle=k=>{set_[k]={on:'low',low:'off',off:'on'}[set_[k]]||'on';wake();opts()};
$('#music').onclick=()=>cycle('music');$('#sound').onclick=()=>{cycle('sound');note(660,.2,'triangle',990,.18)};
$('#tryit').onclick=()=>{wake();const was=set_.sound;if(was=='off')set_.sound='on';setTimeout(()=>{[0,4,7,12].forEach((k,i)=>note(523*2**(k/12),.3,'triangle',523*2**(k/12),.2,i*.12));set_.sound=was;const ok=ac&&ac.state=='running';txt('#tryit',ok?'Playing. Hear it?':'Still locked. Tap again');setTimeout(()=>txt('#tryit','Test the sound'),2600);if(ok)txt('#soundnote','If you hear nothing: turn up the volume while it plays, and check Bluetooth. On an iPhone, also check silent mode.')},260)};
// other players on the map: a dot each on the small map, and their name on the big one. Nobody is shown once they are in the hatch
const onMap=i=>i!=cur&&P[i]&&!P[i].cup&&len(sub(P[i].pos,fresh()))>.5;
function drawOthers(){const live=LIVE.includes(state),mini=!$('#mini').hidden;for(let i=0;i<4;i++){const e=$('#m'+i),on=onMap(i);if(e&&mini){e.setAttribute('fill',hue(i));e.setAttribute('visibility',on?'visible':'hidden');if(on)put2(e,flatXZ(P[i].pos))}chip('#p'+i,on&&P[i].pos,on?who(i):'',live&&on&&zoom>.35,24,TEAM[i].b)}}

