let drag=null,pinch=null,tapT=0;const touch=new Map();
const setLook=v=>{if(v)letGo();looking=v;zt=v?1:0;mz=1;pan=[0,0];if(P.length)ui()};
const middle=()=>{const q=[...touch.values()];return[(q[0].x+q[1].x)/2,(q[0].y+q[1].y)/2]};
// slide the map with the finger: metres per pixel depends on how far out the camera is
const slide=(dx,dy)=>{const m=C.map,k=mapSize()*2/innerHeight;pan=[clamp(pan[0]-dx*k,-m.w,m.w),clamp(pan[1]-dy*k*1.08,-m.l+4,m.l-4)]};
const CLOSE=.32,mapZoom=v=>{mz=clamp(v,CLOSE,1);if(mz>.97)pan=pan.map(v=>v*.8)};
const spread=()=>{const[a,b]=[...touch.values()];return max(20,hypot(a.x-b.x,a.y-b.y))};
const letGo=()=>{if(drag?.jet)stopJet();drag=null;swingOn=false;if(pow){pow=0;$('#power i').style.width=0;ui()}};
// fingers are counted everywhere, buttons included, so a squeeze that lands on a button never turns into a shot
addEventListener('pointerdown',e=>{wake();if(paused||$('#hud').hidden)return;const field=e.target==cv;if(e.isPrimary){touch.clear();pinch=null;if(drag)letGo()}
  touch.set(e.pointerId,{x:e.clientX,y:e.clientY});if(field)try{cv.setPointerCapture(e.pointerId)}catch{}
  if(touch.size==2){clearTimeout(tapT);if(drag&&!drag.map&&!drag.steer)yaw=drag.yaw;letGo();pinch={d:spread(),z:mz,m:middle()};return} // second finger: map, not a shot
  if(!field||touch.size>1||pinch)return;
  if(looking){drag={map:1,id:e.pointerId,x:e.clientX,y:e.clientY};return} // map open: a finger only moves the view
  if(state=='intro')return afterIntro();
  if(remote)return; // someone else's shot: look, pinch and pause still work
  if(state=='ride'&&(ride.k=='bloom'||ride.k=='swim')){drag={steer:1,id:e.pointerId,x:e.clientX,y:e.clientY,far:0};return}
  if(state=='fly'&&hb.hops==null&&!hb.roll){drag={jet:1,id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now()};tapT=setTimeout(()=>{if(drag?.jet)startJet()},70);return} // hold: fly the jetpack
  if(state=='fly'||state=='dish'||state=='ride'){const x=e.clientX;tapT=setTimeout(()=>tapAir(x),70);return} // brief wait, in case a pinch is starting
  if(state=='aim'&&swingOn){const s=swing;tapT=setTimeout(()=>strike(s),70);return} // the moment you touch is what counts
  if(state=='aim')drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw}},true);
addEventListener('pointermove',e=>{const f=touch.get(e.pointerId);if(f){f.x=e.clientX;f.y=e.clientY}
  if(pinch){if(touch.size!=2)return;const out=Math.log2(pinch.d/spread());
    if(looking){const m=middle();slide(m[0]-pinch.m[0],m[1]-pinch.m[1]);pinch.m=m;
      if(pinch.z<=CLOSE+.01&&out<-.4){setLook(false);pinch.d=1e-9}  // already as close as it gets: keep spreading to go back
      else mapZoom(pinch.z*2**out)}
    else if(pinch.d>1){zt=clamp(out,0,.3);if(out>.3&&LIVE.includes(state)){setLook(true);pinch={d:spread(),z:1,m:middle()}}}return}
  if(drag?.map){if(e.pointerId==drag.id){slide(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY}return}
  if(drag?.jet){if(e.pointerId==drag.id&&burn){const x=(e.clientX-drag.x)/64,y=(drag.y-e.clientY)/64,l=max(1,hypot(x,y));burn.x=x/l;burn.y=y/l}return}
  if(drag?.steer){if(e.pointerId==drag.id&&ride){const d=e.clientX-drag.x;drag.far=max(drag.far,abs(d));if(drag.far>10)ride.steer=clamp(d/70,-1,1)}return}
  if(!drag||e.pointerId!=drag.id||state!='aim')return;const was=pow>0;pow=clamp((e.clientY-drag.y-14)/min(innerHeight*.3,260),0,1);yaw=clamp(drag.yaw-(e.clientX-drag.x)*.0042,-PI,PI);if(was!=pow>0)ui();$('#power i').style.width=pow*100+'%'});
const lift=(e,ok)=>{touch.delete(e.pointerId);if(!touch.size)pinch=null;if(!looking)zt=0;if(!drag||e.pointerId!=drag.id)return;if(drag.jet){const quick=performance.now()-drag.at<200;drag=null;clearTimeout(tapT);if(!quick)stopJet();else if(!burn)useJet();else burn.tap=.22;return}if(drag.steer){const tapped=ok&&drag.far<=10;drag=null;if(ride)ride.steer=0;if(tapped)tapAir();return}if(ok&&!drag.map&&!looking&&state=='aim'&&pow>.02){drag=null;set_.meter=='on'?startSwing():launch()}else letGo()};
addEventListener('pointerup',e=>lift(e,true));addEventListener('pointercancel',e=>lift(e,false));document.oncontextmenu=e=>{if(!e.target.matches?.('input'))e.preventDefault()};
cv.addEventListener('wheel',e=>{e.preventDefault();if(looking)mapZoom(mz*2**(e.deltaY*.002));else if(e.deltaY>0&&LIVE.includes(state))setLook(true)},{passive:false});
for(const k of['gesturestart','gesturechange'])document.addEventListener(k,e=>e.preventDefault(),{passive:false});
addEventListener('keydown',e=>{if(e.target.matches?.('input'))return;if(e.target.closest?.('button')&&(e.key==' '||e.key=='Enter'))return;const k=e.key;
  if(k==' '&&!looking){e.preventDefault();if(paused)return;wake();if(state=='intro')afterIntro();else if(state=='aim'){if(swingOn)strike();else if(pow>.02)set_.meter=='on'?startSwing():launch()}else tapAir();return}
  if(state=='fly'&&k=='g')return useGrip();if(state=='fly'&&k=='j'&&!e.repeat)return void startJet();
  if(burn&&!remote){const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[k];if(d){[burn.x,burn.y]=d;e.preventDefault();return}}
  if(state=='ride'&&!remote&&(k=='ArrowLeft'||k=='ArrowRight')){const s=k=='ArrowLeft'?-1:1;ride.k=='bloom'||ride.k=='swim'?ride.steer=ride.steer==s?0:s:tapAir(s<0?0:innerWidth);return}
  if(k=='Escape'&&looking)return setLook(false);if(k=='Escape'||k=='p')return pause(!paused);if(paused)return;
  if((k=='m'||k=='M')&&LIVE.includes(state))return setLook(!looking);
  if(looking){const d={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[k];if(d||k==' ')e.preventDefault();if(d)slide(...d);else if(k=='+'||k=='=')mapZoom(mz*.8);else if(k=='-')mapZoom(mz*1.25);return}
  if(state!='aim'||swingOn||remote)return;if(k=='ArrowLeft')yaw=max(-PI,yaw-.03);else if(k=='ArrowRight')yaw=min(PI,yaw+.03);else if(k=='ArrowUp')pow=min(1,pow+.04);else if(k=='ArrowDown')pow=max(0,pow-.04);else if(k=='q'||k=='e'){setLoft(loft+(k=='e'?5:-5));peek=1.8}else return;e.preventDefault();$('#power i').style.width=pow*100+'%';ui()});
addEventListener('keyup',e=>{if(burn&&e.key=='j')stopJet();else if(burn&&e.key.startsWith('Arrow'))burn.x=burn.y=0});
// the button works the same way: hold it, slide to steer
$('#jet').addEventListener('pointerdown',e=>{if(paused||$('#jet').disabled||drag)return;drag={jet:1,id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now()};startJet()});

