/* ---------- trick shots: five one-hop puzzles, each harder than the last ----------
   Same level format as levels.js. `steps` lists what one hop has to do before the hatch opens: [what counts, how it is said].
   j = squeaky toy, s = slingshot round that planet, p = pop planet, r = guide hoop, q = a thing from `gear`.
   The layouts were found by working backwards from a hop that solves them, then checked for how much room for error they leave. The level's `tip` appears after a few tries. */
const COURSES=LEVELS.length;
{const SPACE1={k:[[.05,.07,.26],[.16,.06,.34],[.30,.32,.80],[.08,.52,.66],[.80,.26,.50]],lo:-1,hi:1,neb:1,star:1,a0:[.46,.42,.74],a1:[.62,.66,.96],fog:[80,260,.5]},
  STAGE1={k:[[1,.80,.62],[.36,.30,.78],[1,.94,.86],[1,.76,.80],[1,.84,.52]],lo:-.05,hi:.28,neb:.8,star:0,a0:[.42,.36,.50],a1:[.44,.48,.70],fog:[70,260,.5]},
  GROUND1={fair:['#f2cf8e','#e9c380'],moss:['#6fbf9c','#64b291','#82cbab'],shore:['#5a9f86','#519279'],wild:['#7a6fc4','#6e63b6','#8c82d2'],leaf:['#e0708c','#ea829a','#ffb0b8'],leaf2:['#7a62c4','#8c74d4','#b4a0ec'],trunk:'#7d5a44',kerb:'#fff8e8',rock:'#a8a0b8',hills:['#7f86c4','#9a84c8','#c47f9c','#6f9fb4']},
  world=o=>({kind:'world',G:15,V:29,R:130,wind:0,inland:'meadow',sky:STAGE1,k:GROUND1,ground:{fair:'Clear ground',moss:'Grass'},H:()=>0,wide:4.4,ponds:[],trees:[],stones:[],jelly:[],...o}),
  space=o=>({kind:'space',G:13,V:17,far:26,sky:SPACE1,jelly:[],hole:null,map:{c:[0,2,-28],w:27,l:42},...o});
LEVELS.push(...[
world({id:'t1',name:'First Squeak',how:'Bounce off the squeaky toy, over the wall and into the hatch.',tip:'Lob it onto the top of the toy. Land on the far side of the toy and you fly further.',steps:[['j0','Squeaky toy']],
  start:[0,24],hatch:[0,-13.4],path:[[0,24],[0,7],[0,-13.4]],blocks:[[-11,11,-2.2,3.8,7.8,'#7f8fd0']],jelly:[[0,11,2.8]],
  trees:[[-19,14,1.2],[19,10,1.2],[-17,-14,1.1],[18,-16,1.1]]}),
space({id:'t2',name:'Slingshot Sally',how:'Swing round the pink planet and into the hatch on the other side.',tip:'Aim well to the right of the pink planet, then curve hard left to wrap round it.',steps:[['s1','Swing round the pink planet']],sling:[1],field:0,
  planets:[{c:[0,0,0],r:5.6,k:['#3f9f8a','#37917e','#7fcdb4'],th:'jungle'},{c:[1.98,0,-22.79],r:4.11,g:26,heavy:1,k:['#a83a78','#97306a','#d26aa2'],th:'rock'},{c:[-15.93,1.19,-25.11],r:5.6,k:['#7e6ad0','#705cc2','#ab9ae8'],th:'town'},{c:[-10.67,0,-11.89],r:2.8,g:6,sun:1}],
  start:[0,[0,1,0]],hatch:[2,[.584,.75,-.086]]}),
world({id:'t3',name:'Gate Crasher',how:'Fly through the zoom gate, bounce off the toy, clear the wall.',tip:'The gate only makes you faster, so come through it on the way down. A gentle right curve helps.',steps:[['q0','Zoom gate'],['j0','Squeaky toy']],
  start:[0,34],hatch:[-16.9,-18.2],path:[[0,34],[-4.4,24],[-6.9,14.5],[-16.9,-18.2]],blocks:[[-21.9,-1.9,-6.1,-1.1,9,'#7f8fd0']],jelly:[[-6.9,14.5,2.9]],
  gear:[{t:'gate',at:[-4.4,24,4.9],dir:-.33}],trees:[[-20,26,1.2],[17,26,1.2],[18,4,1.2],[14,-20,1.1]]}),
space({id:'t4',name:'Double Pop',how:'Bounce off both striped planets, then drop into the hatch.',tip:'The dots show where you hit the first one. Hit it on its left side and it throws you left.',steps:[['p1','First pop planet'],['p2','Second pop planet']],
  planets:[{c:[0,0,0],r:5.6,k:['#4a78cc','#3f6cbf','#86a9e6'],th:'rock'},{c:[11.27,7.5,-15.34],r:5.14,g:.01,push:1},{c:[-6.92,4.98,-11.78],r:4.51,g:.01,push:1},{c:[-1.66,3.16,-29.84],r:5.63,k:['#b8604a','#aa543f','#d8926a'],th:'town'}],
  start:[0,[0,1,0]],hatch:[3,[.198,.858,.474]],map:{c:[0,2,-16],w:22,l:28}}),
space({id:'t5',hoop:3.2,name:'The Full Wag',how:'Slingshot, pop planet, guide hoop, squeaky toy, hatch. All in one hop.',tip:'Get the hoop first. It throws you at the toy, and the toy does the rest.',steps:[['s1','Swing round the pink planet'],['p2','Pop planet'],['r0','Guide hoop'],['j0','Squeaky toy']],sling:[1],field:0,
  planets:[{c:[0,0,0],r:5.6,k:['#6fae52','#639f47','#a3d480'],th:'meadow'},{c:[4.83,-.83,-23.45],r:3.6,g:26,heavy:1,k:['#a83a78','#97306a','#d26aa2'],th:'rock'},{c:[17.35,-4.92,-33.89],r:6.36,g:.01,push:1},{c:[5.75,-5.48,-57.02],r:4.7,g:7,k:['#c98a52','#bb7c46','#e2b27e'],th:'desert'},{c:[5.57,7.72,-48.22],r:6.21,k:['#7e6ad0','#705cc2','#ab9ae8'],th:'town'}],
  start:[0,[0,1,0]],hatch:[4,[-.195,.935,.295]],jelly:[[3,[0,1,0],2.52]],rings:[[5.93,1.11,-39.5,3]],map:{c:[0,2,-34],w:27,l:48}})
].map(l=>({trick:1,mag:1,par:1,stars:[1,2,3],idea:'',dish:[],rings:[],foes:[],items:[],trails:[],feats:[],...l})))}
