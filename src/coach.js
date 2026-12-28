
/* ---------- the guided first shots ----------
   Shot 1 teaches pull, aim, let go and tap. Shot 2 teaches height. Shot 3 teaches the curve. Nothing is locked: every step just says what
   to do next, and moves on when it has been done. It runs once per phone, can be skipped, and can be run again from Settings. */
const HANDS={pull:'down',aim:'side',go:'up',tap:'tap',height:'slide',curve:'slide'};
const teach=()=>{coach={shot:1,yaw0:0};keep('taught','')},endCoach=()=>{coach=null;keep('taught','1');ui()};
if(keep('taught')!='1')teach();
// which step the player is on, worked out from what they are doing right now
function lesson(){
  if(!coach||inTrick()||theirs()||looking||paused||state!='aim')return null;
  if(swingOn)return['tap',4,'Tap when the bar is full','A full bar is a perfect hop.'];
  if(coach.shot==1){
    if(built())return['go',3,'Your shot is set. Tap Hop','Aim, Power, Height and Curve all move it before you go.'];
    if(!drag||!pow)return['pull',1,'Drag down to pull back','Start anywhere on the picture. Pull further to hop further.'];
    if(pow<.3)return['pull',1,'Keep pulling','The further you pull, the further you hop.'];
    if(!coach.aimed){if(abs(yaw-drag.yaw)>.07)coach.aimed=1;return['aim',2,'Slide left or right to aim','The dots show where you will land.']}
    return['go',3,'Let go to lock it in','Changed your mind? Push back up to cancel.']}
  const k=coach.shot==2?'height':'curve';
  if(!coach['#'+k])return k=='height'?['height',0,'Slide Height','Low skims the ground. High floats over things.']:['curve',0,'Pro move: slide Curve','Bend your hop left or right, around whatever is in the way. More curve makes the perfect hit harder.'];
  return pow?null:['pull',0,'Now pull back and hop',k=='height'?'Or slide Power, then tap Hop.':'The dots show the bend.']}
let taughtS='';
function drawCoach(){const l=lesson(),e=$('#coach'),h=$('#hand');if(e.hidden==!!l)e.hidden=!l;$('#hud').classList.toggle('coaching',!!l);if(!l){if(!h.hidden)h.hidden=true;taughtS='';return}
  const[k,n,a,b]=l,s=k+n+a;if(s==taughtS)return;taughtS=s;txt('#coach b',a);txt('#coach p',b);$('#coach .dots').innerHTML=n?[1,2,3,4].map(i=>`<i class="${i<n?'done':i==n?'on':''}"></i>`).join(''):'';txt('#coach em',coach.shot==1?'Your first hop':coach.shot==2?'Second hop: height':'Third hop: curve');
  h.className=HANDS[k];h.hidden=false;const t=k=='height'||k=='curve'?$('#'+k).getBoundingClientRect():null;h.style.left=t?t.left+t.width/2+'px':'50%';h.style.top=t?t.top+t.height/2+'px':'50%'}
const coachShot=()=>{if(coach&&!theirs()&&!inTrick()){coach.shot++;coach.aimed=0;if(coach.shot>3)endCoach()}};
press('#coachskip',endCoach);
$('#replay').onclick=()=>{teach();txt('#replay','Starts on your next shot');setTimeout(()=>txt('#replay','Show me again'),2600)};
