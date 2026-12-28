/* ---------- the front door ----------
   One shared username and password in front of the menu. It keeps passers-by out, no more than that: the page runs on the visitor's own
   phone, so it is a curtain and not a lock. Nothing typed here is sent anywhere. Only a scrambled form of the two is kept in this file. */
const DOOR={salt:'cosmutts-front-door',rounds:150000,key:'ff825b5344f3853e57ed6ce9e3b2331d1f3daaac727911d2465815cc0311741c'};
let inside=keep('in')==DOOR.key.slice(0,16);
const scramble=async(name,pass)=>{const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(name+'\n'+pass),'PBKDF2',false,['deriveBits']),b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:e.encode(DOOR.salt),iterations:DOOR.rounds,hash:'SHA-256'},k,256);return[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('')};
$('#door').onsubmit=async e=>{e.preventDefault();wake();const n=$('#user').value.trim(),p=$('#word').value.replace(/\s/g,'');if(!n||!p){txt('#doormsg',n?'Type the password.':'Type the username.');return $(n?'#word':'#user').focus()}
  $('#enter').disabled=true;txt('#doormsg','Checking...');let ok=false;try{ok=await scramble(n.toLowerCase(),p)==DOOR.key}catch{txt('#doormsg','This browser cannot check passwords here. Open the game from its https link.');$('#enter').disabled=false;return}
  $('#enter').disabled=false;$('#word').value='';if(!ok){txt('#doormsg','That username and password do not match. Try again.');speak('last',set_.roos[0]);return $('#word').focus()}
  txt('#doormsg','');inside=true;keep('in',DOOR.key.slice(0,16));keep('user',n.slice(0,12));if(!$('#nick').value)$('#nick').value=n.slice(0,12);if(document.activeElement?.blur)document.activeElement.blur();page='home';ui();speak('hi',set_.roos[0]);fromLink()};
$('#peek').onclick=()=>{const w=$('#word'),on=w.type=='password';w.type=on?'text':'password';txt('#peek',on?'Hide':'Show');$('#peek').setAttribute('aria-pressed',on)};
$('#signout').onclick=()=>{inside=false;keep('in','');menuUp=false;page='home';ui()};
/* ---------- the menu ----------
   Home leads to: Campaign, Multiplayer, Trick shots, How to play, Gallery, Store and Settings. page says which one is up. */
let page='home',part=0,galK=0,quest=false; // part: how far through setting up a match. quest: this round is part of the campaign
const CHAPTERS=[{n:'Chapter 1: Crumbs',s:'The first treats came down close to home. So did a cat. Félicette wants every last one, and she is very good at this.',l:['belt','sunny','push','lagoon']},
  {n:'Chapter 2: The far bowls',s:'The trail leads past the ice, over the glowing lakes and up the tallest tower in space. Félicette is already on it.',l:['feather','frost','moon','city']}];
const ROUTE=CHAPTERS.flatMap(c=>c.l).map(id=>LEVELS.findIndex(l=>l.id==id)),beaten=i=>+keep('duel.'+LEVELS[i].id)||0,stopOpen=k=>!k||beaten(ROUTE[k-1])>0; // beaten: 1 star for beating Félicette on Easy, 2 on Medium, 3 on Hard. Any of them opens the next stop
const LADDER=['easy','mid','hard'];
const goTo=p=>{wake();page=p;showRoo=0;talk=null;ui();const r=[...document.querySelectorAll('.sheet:not([hidden]) .roll')][0];if(r)r.scrollTop=0};
function playStop(k){quest=true;const i=ROUTE[k];if(lv!=i)load(i);start(2)}
function drawHome(){
  if(!inside)return;if(page=='match')return drawMatch();if(page=='campaign')return drawCampaign();if(page=='gallery')return drawGallery();
  const n=ROUTE.reduce((a,i)=>a+beaten(i),0),k=ROUTE.filter((_,i)=>stopOpen(i)).length,a=tricks(),won=a.filter(i=>trickBest(LEVELS[i])).length;
  txt('#campnote',n?`Stop ${k} of ${ROUTE.length}. ${n} of ${ROUTE.length*3} stars`:'Outscore the cat to move on');txt('#tricknote',won?`${won} of ${a.length} solved`:`${a.length} puzzles, one hop each`)}
function drawCampaign(){drawCrew('#crew3',1);for(const b of $('#duel').children)b.setAttribute('aria-pressed',b.dataset.k==set_.duel);txt('#duelnote',{easy:'She is only half awake. One star for each win.',mid:'She plays to win. Two stars for each win.',hard:'She goes hunting for big combos. Three stars for each win.'}[set_.duel]);$('#stops').innerHTML=CHAPTERS.map(c=>`<h3>${c.n}</h3><p>${c.s}</p><div class="stops">`+c.l.map(id=>{const k=ROUTE.findIndex(i=>LEVELS[i].id==id),l=LEVELS[ROUTE[k]],open=stopOpen(k),n=beaten(ROUTE[k]);return`<button data-k="${k}" ${open?'':'disabled'}><i>${k+1}</i><span><b>${l.name}</b><small>${open?`${l.kind=='space'?'Space':'Planet'}, par ${l.par}`:`Beat her at stop ${k} first`}</small></span><em aria-label="${n} of 3 stars">${open?starRow(n):''}</em></button>`}).join('')+'</div>').join('')+'<p class="soon">Chapter 3 is still being built.</p>'}
$('#duel').onclick=e=>{const b=e.target.closest('button');if(b){set_.duel=b.dataset.k;opts();speak('hi',CAT.k);ui()}};
$('#stops').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){wake();playStop(+b.dataset.k)}};
// setting up a match, in three steps: who plays, what kind of game, which level
function drawMatch(){count=set_.n;[...$('#steps').children].forEach((b,i)=>{b.setAttribute('aria-current',i==part?'step':'false')});for(const i of[0,1,2])$('#st'+i).hidden=i!=part;for(const b of $('#count').children)b.setAttribute('aria-pressed',+b.dataset.n==count);
  if(part==0){drawSeats();const any=set_.cpu.slice(1,count).some(Boolean);$('#smart').hidden=!any;for(const b of $('#smartpick').children)b.setAttribute('aria-pressed',b.dataset.k==set_.smart);txt('#seatnote',count<2?'Just you. Good for practicing any level.':any?'':'Pass the phone after each shot.')}
  if(part==1){const one=(d,k,on,a,b)=>`<button data-${d}="${k}" aria-pressed="${on}"><b>${a}</b><small>${b}</small></button>`;$('#picks').innerHTML='<h3>Game type</h3>'+Object.keys(MODES).map(k=>one('m',k,k==set_.mode,...MODES[k])).join('')+'<h3>How many levels</h3>'+one('l',1,set_.legs!=4,'1 level','Pick a level, play it once.')+one('l',4,set_.legs==4,'Best of 4',`Four levels in a row, one running total${count>1?'. The lowest score goes first':''}.`)}
  if(part==2){txt('#levelhead',set_.legs==4?'Pick the first level':'Pick a level');drawLevels()}
  txt('#play',part<2?'Next':'Play')}
function drawSeats(){const b=$('#crew');b.classList.toggle('seats',count>1);if(count<2)return drawCrew('#crew',1);
  b.innerHTML=Array.from({length:count},(_,i)=>`<div class="seat"><button data-i="${i}" aria-label="Player ${i+1}: ${ROOS[set_.roos[i]]}. Tap to change"><i style="background:${TEAM[i].a}"></i><b>${ROOS[set_.roos[i]]}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>${i?`<span role="group" aria-label="Who plays ${ROOS[set_.roos[i]]}">${['Person','Computer'].map((n,c)=>`<button data-i="${i}" data-c="${c}" aria-pressed="${!!set_.cpu[i]==!!c}">${n}</button>`).join('')}</span>`:'<em>You</em>'}</div>`).join('')}
$('#steps').onclick=e=>{const b=e.target.closest('button');if(b){part=+b.dataset.s;ui()}};
$('#smartpick').onclick=e=>{const b=e.target.closest('button');if(b){set_.smart=b.dataset.k;opts();ui()}};
$('#play').onclick=()=>{wake();if(part<2){part++;ui();$('#match .roll').scrollTop=0;return}quest=false;start(set_.n)};
$('#gocamp').onclick=()=>goTo('campaign');$('#gomatch').onclick=()=>{part=0;goTo('match')};$('#gogallery').onclick=()=>{galK=set_.roos[0];goTo('gallery');speak('hi',galK)};
$('#matchback').onclick=()=>{if(part)part--;else page='home';ui()};$('#campback').onclick=$('#galback').onclick=()=>goTo('home');
/* the gallery: everyone you can play, up close, with their voices */
const ABOUT={Sally:'First to volunteer, last to read the map.',Belka:'Has never once walked anywhere. Only hops.',Deke:'Says he hates space. Has not missed a launch.',Yuri:'Turns every landing into a performance.',Gordo:'Once slept through a meteor shower.',Mae:'Packs three suits for a two-day trip.',Pocket:'Keeps a spare treat for whoever is last.',Bean:'Laughs before the joke is finished.',Zip:'Practices landings before breakfast.',Flop:'Quiet on the ground, brave in the air.',Rally:'Already knows who is going to win.',
  Ace:'The wise one. When in doubt, ask the beard.',Coda:'Travels with his own plate, just in case.',Sailor:'Big heart, soft ears, very steady landings.',Jax:'The smallest of the crew, and the first out of the door.'};
function drawGallery(){const c=CAST[galK],crewName=c[4]?`${c[3]} ${c[4]}`:`${c[3]} kangaroo`;txt('#galname',c[0]);txt('#galcrew',crewName);txt('#galabout',ABOUT[c[0]]||'');txt('#galn',`${PICKS.indexOf(galK)+1} of ${PICKS.length}`);$('#galpick').disabled=set_.roos[0]==galK;txt('#galpick',set_.roos[0]==galK?`You play as ${c[0]}`:`Play as ${c[0]}`)}
const turnPage=d=>{galK=PICKS[(PICKS.indexOf(galK)+d+PICKS.length)%PICKS.length];ui();speak('hi',galK)};$('#galprev').onclick=()=>turnPage(-1);$('#galnext').onclick=()=>turnPage(1);
for(const[id,k]of[['#galbark','hi'],['#galspin','first'],['#galwhine','last']])$(id).onclick=()=>{wake();speak(k,galK)};
$('#galpick').onclick=()=>{set_.roos[0]=galK;opts();ui()};
// who is standing on the title screen, and a hello for anyone who taps them
const onStage=()=>page=='gallery'?galK:set_.roos[page=='match'?min(showRoo,count-1):0];
cv.addEventListener('click',()=>{if(state=='title'&&!lobby&&!tricksUp&&inside)speak('hi',onStage())});
// the gap between the title and the card is where the dog stands: stageMid is its middle, from 0 at the top of the screen to 1
let stageMid=.27,stageRoom=.3;function measure(){const c=[...document.querySelectorAll('.sheet:not([hidden]) .card:not([hidden])')][0]?.getBoundingClientRect(),h=$('#title').hidden?0:$('#names').getBoundingClientRect().bottom,b=c?c.top:innerHeight;stageRoom=(b-h)/innerHeight;stageMid=stageRoom<.13?.15:(b+h)/2/innerHeight}
addEventListener('resize',()=>{if(state=='title')measure()});
const menuName=()=>quest?'Campaign map':'Change match';
function questResult(){const k=ROUTE.indexOf(lv),end=k==ROUTE.length-1,me=P[0].pts,her=P[1].pts,won=me>her,lvl=LADDER.indexOf(set_.duel)+1,ch=CHAPTERS.findIndex(c=>c.l.at(-1)==C.id);
  if(won&&lvl>beaten(lv))keep('duel.'+C.id,lvl);if(me>best[C.id]){best[C.id]=me;keep('best.'+C.id,me)}const open=!end&&stopOpen(k+1);
  $('#stars').textContent=won?starRow(lvl):'';txt('#result h2',won?`You beat ${CAT.name}!`:me==her?"It's a tie!":`${CAT.name} wins`);$('#next').hidden=!open;if(open)txt('#next','Next stop: '+LEVELS[ROUTE[k+1]].name);
  const s=!won?`${me==her?'So close. ':`She was ${her-me} ahead. `}${open||end?'':'Beat her to open the next stop.'}`:ch>=0?`Chapter ${ch+1} complete!${end?' More stops are on the way.':''}`:lvl<3?'Beat her on Hard for all three stars.':'';txt('#legnote',s);$('#legnote').hidden=!s;txt('#again',won?'Play again':'Rematch')}
// how to play, and the guided shots
const openHelp=()=>{$('#help').hidden=false;$('#help .roll').scrollTop=0;$('#helpok').focus({preventScroll:true})};
$('#guided').onclick=()=>{wake();teach();$('#help').hidden=true;if(state!='title')return pause(false);quest=false;const i=LEVELS.findIndex(l=>l.id=='sunny');if(lv!=i)load(i);start(1)};
