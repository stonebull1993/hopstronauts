/* ---------- playing the trick shots ----------
   One hop, as many tries as you like. The shot you just made stays on the sliders, so every try is a small correction of the last.
   There is no wind and no luck: the same sliders and a perfect tap always give the same hop. A mistimed tap drifts, but the sliders keep the plan. */
const inTrick=()=>mode=='tricks',tricks=()=>LEVELS.map((l,i)=>i).filter(i=>LEVELS[i].trick);
let trail=[],trailN=0; // the last hop leaves a line of dots, so you can see what to change
let stepsOpen=false; // the list of steps stays folded away until it is tapped
let tries=0,trickOn=0; // tries on this puzzle so far, and how many steps this hop has done
// has this step been done? b is the flight being worked out, so the aiming guide agrees with the real thing
const stepDone=(id,b)=>used.has(id)||id[0]=='s'&&b?.sl?.includes(+id.slice(1))||id[0]=='q'&&b?.gz?.includes(+id.slice(1));
const shut=b=>inTrick()&&!C.steps.every(s=>stepDone(s[0],b)); // the hatch stays shut until every step is done
const trickBest=l=>+keep('trick.'+l.id)||0,trickOpen=i=>{const a=tricks(),k=a.indexOf(i);return k<1||trickBest(LEVELS[a[k-1]])>0};
const trickStars=n=>n?n<4?3:n<11?2:1:0,starRow=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function drawTricks(){const a=tricks();$('#tricklist').innerHTML=a.map((i,k)=>{const l=LEVELS[i],n=trickBest(l),open=trickOpen(i);return`<button data-i="${i}" ${open?'':'disabled'}><i>${k+1}</i><span><b>${open?l.name:'Locked'}</b><small>${open?l.how:`Solve number ${k} first`}</small></span><em aria-label="${trickStars(n)} of 3 stars">${open?starRow(trickStars(n)):''}</em></button>`}).join('')}
function startTrick(i){quest=tricksUp=stepsOpen=false;trail=[];mistap='';if(lv!=i)load(i);start(1);mode='tricks';legs=1;tries=1;freshTry();set('aim')}
// put the dog back on the pad. The sliders keep the last shot
function freshTry(){const p=P[0];Object.assign(p,{shots:9,pos:fresh(),cup:false,done:false,jets:0,grips:0,pts:0,bag:bagNew()});tidy();begin();gust=[0,0];trickOn=0}
function nextTry(){const k=[planYaw,lastPow,loft,curve];tries++;freshTry();yaw=k[0];pow=setPow=k[1];setLoft(k[2]);setCurve(k[3]);ui()}
function trickWon(){const was=trickBest(C);if(!was||tries<was)keep('trick.'+C.id,tries);P[0].done=true;trickResult();set('result')}
// called after every physics step: cheer as each step is done
function trickStep(){const n=C.steps.filter(s=>used.has(s[0])).length;if(n>trickOn){trickOn=n;pop(n==C.steps.length?'Hatch open!':`${n} of ${C.steps.length}`);note(pitch(n*2+2),.35,'triangle',pitch(n*2+2)*1.5,.18);ui()}}
function trickResult(){const n=trickStars(tries),a=tricks(),k=a.indexOf(lv),last=k==a.length-1;
  $('#stars').textContent=starRow(n);txt('#result h2',tries==1?'First try!':last?'Top dog!':'Nailed it!');$('#legnote').hidden=false;txt('#legnote',`${C.name}, solved on try ${tries}. Best: ${trickBest(C)}.${n<3?' Three tries or fewer earns three stars.':''}`);$('#rank').innerHTML='';
  $('#waitlead').hidden=true;$('#next').hidden=last;if(!last)txt('#next',`Trick ${k+2}: ${LEVELS[a[k+1]].name}`);$('#again').hidden=false;txt('#again','Try again');txt('#menu','All tricks')}
let tricksUp=false;const showTricks=v=>{tricksUp=v;ui()};
$('#gotricks').onclick=()=>{wake();showTricks(true);$('#tricks .roll').scrollTop=0};$('#trickback').onclick=()=>showTricks(false);
$('#tricklist').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){wake();startTrick(+b.dataset.i)}};
$('#board').onclick=e=>{if(!inTrick()||!e.target.closest('button'))return;stepsOpen=!stepsOpen;note(stepsOpen?620:480,.08,'triangle',stepsOpen?780:380,.08);drawBoard();$('#board button').focus({preventScroll:true})};
function leaveTricks(open){paused=false;mode=set_.mode;pos=fresh();if(LEVELS[lv].trick)load(0);nup=SN;P=[];tricksUp=open;set('title')}
