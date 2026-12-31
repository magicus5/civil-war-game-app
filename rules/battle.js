// Finding the better ground, and the battle that follows. Changes armies and standing only through what it returns and rate().
import{swing,draw,happens,clamp,total,between}from'./chance.js';
import{spot,roads,link,works,armiesAt,other,wet,miles}from'./board.js';
import{who,last,senior}from'./people.js';
export const strong=a=>a.k*(.55+.75*a.q)*(.65+.6*a.m)*(1-.42*a.worn)*[1,.95,.82,.6][a.sup||0];
const chief=(w,l)=>{const s=l.slice().sort((x,y)=>(who(w,y.g)?.rank||0)-(who(w,x.g)?.rank||0)||y.k-x.k);return s[0]};
const scouts=(w,l)=>w.nat[l[0].s].horse*(l.some(a=>a.raid>0)?.55:1);
const skill=(p,k)=>p?p[k]:4;
// Who gets the better position when two forces feel for one another. Positive favors the one who came. Every push has its reason.
export function jockey(w,L,D,at,how){const a=chief(w,L),d=chief(w,D),pa=who(w,a.g),pd=who(w,d.g),kA=L.reduce((n,x)=>n+x.k,0),kD=D.reduce((n,x)=>n+x.k,0),why=[],put=(t,v)=>{if(Math.abs(v)>.04)why.push([t,v])};
  put('skill in maneuver',.24*(skill(pa,'move')-skill(pd,'move'))+((pa?.tr||[]).includes('secretive')?.35:0)-((pd?.tr||[]).includes('secretive')?.2:0));
  put('cavalry and scouting',.9*(scouts(w,L)-scouts(w,D)));
  put('the people of the country, who tell what they see',spot(at).own===a.s?.4:spot(at).own===d.s?-.4:0);
  put('numbers, which are slow on narrow roads',clamp(-.28*Math.log(kA/kD),-.4,.3));
  put('ways round the position',.09*(roads(at).filter(q=>q[1].road).length-3));
  const l=a.from&&link(a.from,at);if(l?.x)put('a river to cross in his face',-.45);if(l?.hill)put('few passes through the mountains',-.25);if(l&&!l.road)put('landing from boats',-.35);
  if(d.moving)put('the other was on the march too',.35);
  put('tired men',-.5*(a.worn-d.worn));if(wet(w)<.7)put('mud',-.25);
  if(how==='turn')put('time spent on a wide march',.35);if(how==='storm')put('no time spent looking',-.5);
  put('the choice of where to strike',.12);const luck=swing('ground',.62);why.push(['luck',luck]);const x=total(why);
  return{x,why:why.sort((p,q)=>Math.abs(q[1])-Math.abs(p[1])),a,d,met:d.moving,
    kind:d.moving?(x>.75?'caught':x<-.75?'ambush':'meeting'):x>1.2?'caught':x>.35?'side':x>-.8?'front':'ambush'}}
export const KIND={caught:'caught him strung out and facing the wrong way',side:'came in on his weaker side',front:'found him ready, on ground he had chosen',ambush:'walked into a trap',meeting:'ran into him on the road, with neither side ready'};
// how much the defender's ground is worth in each case
const HOLD={caught:-.1,side:.45,front:1,ambush:1.15,meeting:.15};
export const PLANS={ // [label, words, strength, blood, risk (spread)]
  a:{caught:[['press','Press him before he can form','Everything goes in at once.',.08,1.15,.14],['cut','Cut the road behind him','Slower. More prisoners if it works.',.0,1,.24],['steady','Bring up the whole army first','Safe, and gives him time.',-.05,.85,.1]],
    side:[['flank','Roll up his flank','Wins big or comes apart.',.05,1.05,.26],['both','Hold his front and strike the side','Needs men, and a staff that can manage it.',.03,1,.16],['guns','Let the guns work first','Fewer men lost, less gained.',-.03,.75,.1]],
    front:[['storm','Storm the lines','Costly. It has worked before, though not often.',-.02,1.45,.16],['feel','Feel for a weak place','Slower. The generals prefer it.',0,1,.18],['demo','Threaten, and keep most men back','A small battle, and little chance of a large result.',-.12,.45,.1]],
    ambush:[['cut','Fight a way out','Hard on everyone.',0,1.2,.2],['back','Hold him off and draw back','Saves the army and gives up the day.',-.06,.6,.08],['turn','Turn and strike at the trap','Reckless. It might surprise him.',-.04,1.35,.32]],
    meeting:[['high','Race for the high ground','A good place to fight from, if you get there.',.03,.95,.2],['fast','Attack as each unit comes up','Gives him no time. Confused fighting.',.02,1.25,.24],['form','Form a line and wait','Steady. Lets him choose.',-.01,.85,.1]]},
  d:{caught:[['stand','Stand where you are','Buys hours for the rest.',0,1.15,.14],['away','Get the army away','Gives up the ground and some of the baggage.',-.05,.6,.1],['strike','Strike back at once','He does not expect it.',-.03,1.35,.3]],
    side:[['refuse','Bend the line back to face him','The drill book answer.',.02,1,.12],['reserve','Throw in the reserve','Costly. It may stop him cold.',.04,1.2,.2],['away','Fall back in good order','Keeps the army.',-.04,.6,.08]],
    front:[['works','Meet him from behind earthworks','Let him pay for every yard.',.05,.9,.1],['counter','Hold, then strike when he tires','Asks a lot of tired men.',.03,1.1,.22],['away','Slip away tonight','Gives up the ground. Costs little.',-.04,.45,.08]],
    ambush:[['spring','Spring the trap','Everything at once, from two sides.',.07,1.2,.2],['works','Stay in the lines and let him come','Safe.',.03,.9,.1],['chase','Let him find it, then follow him','Fewer lost on both sides.',-.02,.7,.14]],
    meeting:[['high','Race for the high ground','A good place to fight from, if you get there.',.03,.95,.2],['fast','Attack as each unit comes up','Gives him no time. Confused fighting.',.02,1.25,.24],['form','Form a line and wait','Steady. Lets him choose.',-.01,.85,.1]]}};
export const plan=(role,kind,id)=>PLANS[role][kind].find(p=>p[0]===id)||PLANS[role][kind][0];
export function pickPlan(w,a,role,kind){const l=PLANS[role][kind],b=(who(w,a.g)?.bold??.5)+swing('fight',.18)-a.worn*.35;const s=l.slice().sort((p,q)=>p[4]-q[4]);return s[b<.36?0:b<.72?1:2][0]}
// Both sides' strength as numbers with reasons. Used for the battle itself and, with guesses for the enemy, for advice.
// past about a hundred thousand, men stand in the rear with no road to the front
const front=k=>k<=100?1:(100+(k-100)*.5)/k;
export function sides(w,L,D,at,kind){const a=chief(w,L),d=chief(w,D),EA=L.reduce((n,x)=>n+strong(x),0)*w.nat[a.s].kit,g=w.at[at],held=g.own===d.s,ED=(D.reduce((n,x)=>n+strong(x),0)+(held?g.gar*.6:0))*w.nat[d.s].kit,why=[],put=(t,v)=>{if(Math.abs(v)>.035)why.push([t,v])};
  const kA=L.reduce((n,x)=>n+x.k,0),kD=D.reduce((n,x)=>n+x.k,0)+(held?g.gar:0);
  const crowd=Math.log(front(kA)/front(kD));put('numbers',Math.log(kA/kD));put('more men than the ground could use',crowd);
  put('training, spirit, arms and food',Math.log(EA/ED)-Math.log(kA/kD));
  const pa=who(w,a.g),pd=who(w,d.g),big=(p,k)=>k>14+skill(p,'org')*11?-.1:0;
  put('the generals',.055*(skill(pa,'fight')-skill(pd,'fight'))+big(pa,kA)-big(pd,kD));
  const dig=clamp(Math.max(0,...D.map(x=>x.dug||0)),0,4)*.075+(held?works(w,at)*.13:0)+.1,l=a.from&&link(a.from,at);
  put(kind==='caught'?'the defender caught out of his lines':'the defender’s ground and works',-dig*HOLD[kind]-(kind==='front'?(l?.x?.12:0)+(l?.hill?.08:0):0)+(kind==='caught'?.12:0)+(kind==='ambush'?-.14:0));
  const raw=L.reduce((n,x)=>n+x.q*x.k,0)/kA;if(raw<.47)put('raw troops on the attack',-(.47-raw)*1.15);
  if(a.half)put('orders half-heartedly obeyed',-.09);if(l&&!l.road)put('the guns of the fleet',.12);
  return{a,d,kA,kD,EA,ED,why,x:total(why)}}
export function fight(w,L,D,at,kind,pA,pD){const S=sides(w,L,D,at,kind),{a,d,kA,kD}=S,why=S.why;const PA=plan('a',kind,pA),PD=plan('d',kind,pD);
  const pv=PA[3]-PD[3];if(Math.abs(pv)>.03)why.push(['the plans of the two commanders',pv]);
  const spread=.09+Math.hypot(PA[5],PD[5])*.75,luck=swing('fight',spread);why.push(['the luck of the day',luck]);const r=total(why);
  const tiredA=L.reduce((n,x)=>n+x.worn*x.k,0)/kA,tiredD=D.reduce((n,x)=>n+x.worn*x.k,0)/Math.max(.1,kD),wreck=1+1.3*(tiredA+tiredD)/2+1.9*Math.min(tiredA,tiredD),green=(L.concat(D).reduce((n,x)=>n+x.q*x.k,0)/(kA+kD));
  const heat=.112*PA[4]*PD[4]*wreck*(.55+.75*green)*between('fight',.82,1.2)*(kind==='meeting'?1.05:1)*(Math.min(kA,kD)<6?.8:1);
  const uphill=kind==='front'||kind==='ambush'?1.22:1,cap=.3;
  let lA=Math.min(kA*clamp(heat*Math.exp(-.45*r)*uphill,.004,cap),kD*.42*clamp(5*kD/kA,.25,1)),lD=Math.min(kD*clamp(heat*Math.exp(.45*r)*(kind==='caught'?1.25:1),.004,cap),kA*.42*clamp(5*kA/kD,.25,1));
  const edge=.07+.38*Math.min(tiredA,tiredD); // two tired armies seldom settle anything
  const slip=['away','back','demo'].includes(PD[0])&&r<.5,won=r>edge?'a':r<-edge?'d':slip?'a':'-';
  const margin=Math.abs(r);let rout=0;if(won!=='-'&&margin>.42){const fresh=won==='a'?tiredA:tiredD;rout=clamp((margin-.42)*.22*(1.2-fresh*1.4),0,.12)*(['away','back'].includes((won==='a'?PD:PA)[0])?.3:1);if(won==='a')lD+=kD*rout;else lA+=kA*rout}
  // even a rout costs the winner something
  if(won==='a')lA=Math.max(lA,Math.min(lD*.26,kA*.2));if(won==='d')lD=Math.max(lD,Math.min(lA*.2,kD*.2));
  return{at,kind,a,d,kA,kD,lA,lD,r,won,margin,rout,why:why.sort((p,q)=>Math.abs(q[1])-Math.abs(p[1])),pA:PA[0],pD:PD[0],wreck,tiredA,tiredD,heat}}
// 0 disaster, 1 setback, 2 victory, 3 crushing victory, as the given side sees it
export function grade(b,s){const me=b.a.s===s?'a':'d',mine=me==='a'?b.lA/b.kA:b.lD/b.kD,his=me==='a'?b.lD/b.kD:b.lA/b.kA;if(b.won==='-')return 1;const v=b.won===me;const big=b.margin>.5||b.taken>3||(v?his:mine)>.24;const left=['away','back'].includes(me==='a'?b.pA:b.pD);return v?(big?3:2):big&&!(left&&mine<.3&&!(b.taken>3))?0:1}
