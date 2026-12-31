// Armies: orders, marching, contact, retreats, sieges, supply. Moves day by day; stops when a player has something to decide.
import{draw,happens,clamp,between,swing}from'./chance.js';
import{board,spot,say,roads,link,armiesAt,other,route,lines,feed,fed,mend,breakRail,miles,wet,works,month,guardOf,plenty}from'./board.js';
import{jockey,fight,grade,strong,sides,pickPlan,KIND,PLANS}from'./battle.js';
import{who,last,the,The,rate,fall,senior,succeed,crew,learn,fame,officers,TRAITS,colonel}from'./people.js';
import{mood}from'./home.js';
import{rally,stirUp,join,part}from'./rally.js';
import{aid,rest,doubled}from'./staff.js';
import{endNeutrality,capitalFalls,capitalBack}from'./turns.js';
export const army=(w,id)=>w.A.find(a=>a.id===id);
export const num=k=>(k<1.5?'about 1,000':Math.round(k)+',000');
export const tell=(w,s,kind,text,at,big)=>w.news.push({t:w.t,wk:Math.min(4,Math.floor(w.day/7)+1),s,kind,text,at,big});
export const paceOf=(w,a)=>{const p=who(w,a.g);return clamp((p?.8+.045*p.move:.9)*(1-.25*a.worn)*[1,1,.92,.75][a.sup||0],.55,1.35)};
let next=1;
export function raise(w,s,at,k,g,name,q){const a={id:'a'+(w.ids=(w.ids||0)+1),s,zone:w.region(at),n:name,g,at,k,q:q??.28,m:.62,worn:0,dug:0,sup:0,staff:[],stance:'hold',pri:1};if(g){w.P[g].at='army'}w.A.push(a);if(g)crew(w,a);return a}
export function dissolve(w,a,to){for(const g of officers(w,a))if(w.P[g].at==='army')rest(w,g);w.A=w.A.filter(x=>x!==a);for(const x of w.A)if(x.goal?.mate===a.id)x.goal=null}
export function merge(w,a,b){const k=a.k+b.k,mix=f=>(a[f]*a.k+b[f]*b.k)/k;for(const f of['q','m','worn'])b[f]=mix(f);b.k=k;join(a,b);b.dug=Math.min(b.dug,1);const l=senior(w,[...new Set([...officers(w,a),...officers(w,b)])]);w.A=w.A.filter(x=>x!==a);
  if(l[0]&&(!b.g||w.P[l[0]].rank>w.P[b.g].rank))b.g=l[0];for(const x of w.A)if(x.meet===a.id)x.meet=b.id===x.id?null:b.id;
  b.staff=l.filter(g=>g!==b.g).slice(0,4);for(const g of l)if(g!==b.g&&!b.staff.includes(g))rest(w,g);for(const x of w.A)if(x.goal?.mate===a.id)x.goal=null;return b}
export function split(w,a,n,g,name){n=clamp(n,1,a.k-1);a.k-=n;const inStaff=a.staff.includes(g);a.staff=a.staff.filter(x=>x!==g);const b=raise(w,a.s,a.at,n,g,name,a.q);part(a,b);b.m=a.m;b.worn=a.worn;b.sup=a.sup;if(a.leg){b.leg={...a.leg};b.goal=a.goal&&{...a.goal};b.path=(a.path||[]).slice()}return b}
// Part of an army sent to join another. They need no general: their colonels march them, and one of those is named only if they have to fight (see charge).
export function detach(w,a,n,b,g){n=clamp(n,.5,a.k-1);if(a.at===b.at&&!a.leg&&!b.leg){const k=n+b.k;for(const f of['q','m','worn'])b[f]=(a[f]*n+b[f]*b.k)/k;a.k-=n;b.k=k;return b}
  const x=split(w,a,n,g||null,g?last(w,g)+'’s command':'Men for '+the(b.n));if(!g)x.draft=1;const to=b.goal&&!b.goal.mate?b.goal.to:b.leg?b.leg.to:b.at;if(!order(w,x,to,'march',b.id)){a.k+=x.k;dissolve(w,x);return null}return x}
// a fight finds them without a commander: the senior colonel steps forward, and is a man of this war from then on
export function charge(w,x){if(x.g)return;x.g=colonel(w,x.s);w.P[x.g].at='army';x.draft=0;const m=x.goal?.mate&&army(w,x.goal.mate);tell(w,x.s,'people',`Colonel ${w.P[x.g].name} has taken charge of ${m?'the men on their way to '+the(m.n):the(x.n)}, with the enemy in front of him.`,x.at,1);x.n=last(w,x.g)+'’s command'}
// an army that is told to dig puts its own men to work: lines of its own first, then the works of the town
export const entrench=(a,on=1)=>{a.digs=on&&!a.goal?1:0};
export const nameFor=(w,s,k,g)=>{const p=spot(k),l=w.data.customs[s],n='Army of '+(l[p.st]||'the '+p.l);return w.A.some(a=>a.n===n)?(g?last(w,g)+'’s command':'Force at '+p.l):n};
// The way to a place, also for an army already on the road: it goes on to the end of this stretch or turns back, whichever is quicker. turn: it must turn around.
export function way(w,a,to){const o={k:a.k,pace:paceOf(w,a),shy:true},l=a.leg;if(!l)return route(w,a.s,a.at,to,o);
  const open=k=>!armiesAt(w,k,other(a.s)).length,on=to===l.to||open(l.to)?route(w,a.s,l.to,to,o):null,back=!l.pass&&(l.m!=='water'||w.at[a.at].own===a.s)&&(to===a.at||open(a.at))?route(w,a.s,a.at,to,o):null,rest=l.d-l.x;
  if(to===undefined){const best={};for(const[r,d]of[[on,rest],[back,l.x]])if(r)for(const k in r.best){const v=r.best[k]+d;if(best[k]===undefined||v<best[k])best[k]=v}return{best}}
  const f=on&&{...on,days:on.days+rest},b=back&&{...back,days:back.days+l.x,turn:1},r=!f?b:!b||f.days<=b.days?f:b;if(!r)return null;return{...r,by:[...new Set([l.m,...r.by])]}}
export const reachOf=(w,a)=>Object.fromEntries(Object.entries(way(w,a).best).filter(q=>!q[0].endsWith('~')));
// give an order. how: storm, careful, turn, or march
export function order(w,a,to,how='careful',mate){if(a.at===to&&!mate&&!a.leg){a.goal=null;return null}const r=way(w,a,to);if(!r)return null;const l=a.leg;a.digs=0;
  a.goal={to,how,mate,foe:armiesAt(w,to,other(a.s))[0]?.id};a.path=r.path;a.chasing=null;if(l){a.goal.foe=to===a.goal.to?a.goal.foe:undefined;if(r.turn)a.leg={to:a.at,from:l.to,m:l.m,d:l.d,x:l.d-l.x};a.meet=null;a.wait=0;a.eta=r.days;return r}
  const p=who(w,a.g),late=Math.max(0,(5.5-(p?.move||4))*.55*between('march',.3,1.3)*(1-.5*aid(w,a.s,'chief'))+(a.half?3.5:0)+(doubled(w,a.g)?1:0)+(w.t*28+w.day-(a.went??-99)<4?.5:1.5+a.k/30)-(p?.bold>.7?.6:0));a.meet=null;a.wait=late;const sore=Math.max(0,(a.sore||0)-w.t*28-w.day);a.wait+=sore;a.eta=r.days+a.wait;return r}
// Follow an army that has slipped away, at once and by forced marches. Whether he can be overtaken is settled now, by legs, horsemen and how tired the pursuers are.
export const catchOdds=(w,a,e)=>{const p=who(w,a.g),q=who(w,e.g);return clamp(.42+.055*((p?.move||4)-(q?.move||4))+.3*(w.nat[a.s].horse-w.nat[e.s].horse)-.003*(a.k-e.k)-.5*(a.worn-e.worn)-(miles(a.at,e.at)>70?.15:0),.08,.8)};
export function pursue(w,a,e){let r,left;const x=catchOdds(w,a,e);
  if(a.leg){r=a.leg.to===e.at?{path:[],days:0}:route(w,a.s,a.leg.to,e.at,{k:a.k,pace:paceOf(w,a)});if(!r)return null;left=a.leg.d-a.leg.x+r.days;a.goal={to:e.at,how:'storm'};a.path=r.path}
  else{r=order(w,a,e.at,'storm');if(!r)return null;a.wait=Math.min(.5,a.wait);left=r.days+a.wait}
  a.eta=left/1.25;a.runs=(a.runs||0)+1;a.goal.chase=e.id;a.goal.until=w.t*28+w.day+Math.ceil(a.eta)+8;a.chasing=e.id;a.half=0;e.held=0;
  if(happens('chase',x)){e.held=w.t*28+w.day+Math.ceil(a.eta)+3;e.sore=e.held;if(!e.leg)halt(e)}return{...r,odds:x}}
export const halt=a=>{a.goal=null;a.leg=null;a.path=null;a.wait=0};
function reroute(w,a){const r=a.goal&&route(w,a.s,a.at,a.goal.mate?army(w,a.goal.mate)?.at||a.goal.to:a.goal.to,{k:a.k,pace:paceOf(w,a)});if(!r||!r.path.length){halt(a);return}a.path=r.path}
export function day(w){for(const a of w.A.slice())if(a.meet)together(w,a);
  for(const a of w.A.slice().sort(()=>draw('march')-.5)){if(!w.A.includes(a))continue;
    if(!a.goal){if(a.stance==='strike')pounce(w,a);continue}
    if(a.wait>0){a.wait--;continue}
    a.went=w.t*28+w.day;if(a.goal.chase){a.worn=clamp(a.worn+.008,0,1);const e=army(w,a.goal.chase);if(!e)halt(a);else if(!a.leg&&e.at!==a.goal.to&&!e.leg&&e.at!==a.at){a.goal.to=e.at;reroute(w,a);a.path??=[]}if(!a.goal)continue}
    const sg=w.at[a.at].siege;if(sg&&sg.s!==a.s&&!a.leg&&armiesAt(w,a.at,other(a.s)).length){w.q.push({L:[a.id],at:a.at,from:a.at,how:'storm',out:1});a.dug=0;halt(a);continue}
    if(!a.leg){if(a.goal.mate){const b=army(w,a.goal.mate);if(!b){halt(a);tell(w,a.s,'march',`${The(a.n)} waits at ${say(a.at)}. The army it was to join is no more.`,a.at);continue}if(b.at===a.at&&!b.leg){a.goal=null;merge(w,a,b);tell(w,a.s,'march',`${The(a.n)} has joined ${the(b.n)}, now ${num(b.k)} strong.`,b.at);continue}if(!b.leg&&a.goal.to!==b.at){a.goal.to=b.at;reroute(w,a);if(!a.goal)continue}}
      if(!a.path?.length){if(a.at===a.goal.to)a.goal.mate||halt(a);else reroute(w,a);if(!a.goal||!a.path?.length)continue}
      const p=a.path[0];if(p.m!=='road'&&!p.pass&&p.m==='rail'&&(w.broke[link(a.at,p.to).i]||w.at[p.to].own!==a.s)){reroute(w,a);if(!a.goal)continue}
      const q=a.path.shift();a.leg={to:q.to,from:q.from,m:q.m,d:Math.max(.2,q.d),x:0,pass:q.pass};a.dug=0;if(w.at[a.at].siege?.s===a.s&&armiesAt(w,a.at,a.s).length<1)w.at[a.at].siege=null}
    a.leg.x+=(a.goal.chase?1.25:1)*between('march',.85,1.15);
    const meet=w.A.find(b=>b.s!==a.s&&b.leg&&a.leg.m==='road'&&b.leg.m==='road'&&b.leg.to===a.at&&a.leg.to===b.at&&b.leg.x/b.leg.d+a.leg.x/a.leg.d>=1);
    if(meet){w.q.push({L:[a.id],D:[meet.id],at:a.leg.x/a.leg.d>.5?a.leg.to:a.at,from:a.at,how:a.goal.how});continue}
    while(a.leg&&a.leg.x>=a.leg.d){const over=a.leg.x-a.leg.d;if(!enter(w,a,over))break}}
}
// two forces told to become one where their roads end
export function together(w,a){const b=army(w,a.meet);if(!b){a.meet=null;return}if(a.at===b.at&&!a.leg&&!b.leg&&!a.goal&&!b.goal){const[x,y]=a.k>b.k?[b,a]:[a,b];y.meet=null;merge(w,x,y);tell(w,y.s,'march',`${The(x.n)} has joined ${the(y.n)} at ${say(y.at)}, now ${num(y.k)} strong.`,y.at,1);return}if((a.goal?.to||a.at)!==(b.goal?.to||b.at))a.meet=null}
// come to the end of a stretch. True if the force goes straight on.
function enter(w,a,over){const k=a.leg.to,pass=a.leg.pass;a.from=a.at;
  if(pass){a.at=k;const n=a.path[0];if(!n){a.leg=null;return false}a.path.shift();a.leg={to:n.to,from:k,m:n.m,d:Math.max(.05,n.d),x:over,pass:n.pass};return true}
  const foe=armiesAt(w,k,other(a.s));if(foe.length){a.leg.x=a.leg.d*.98;w.q.push({L:[a.id],at:k,from:a.at,how:a.goal.how});return false}
  const boats=a.leg.m==='water';a.at=k;a.leg=null;arrive(w,a,k,boats);
  if(!a.goal||w.at[k].siege?.s===a.s){if(a.goal?.to!==k&&w.at[k].siege)a.path=null;return false}
  if(a.path?.length&&!a.goal.mate){const n=a.path.shift();a.leg={to:n.to,from:k,m:n.m,d:Math.max(.2,n.d),x:over,pass:n.pass};return true}
  if(k===a.goal.to&&!a.goal.mate){const e=a.goal.chase&&army(w,a.goal.chase);if(e&&w.t*28+w.day<a.goal.until&&miles(e.at,k)<110){a.goal.to=e.leg?e.leg.to:e.at;if(a.goal.to!==k){reroute(w,a);if(a.goal)return false}}halt(a)}return false}
export function violate(w,s,k){return endNeutrality(w,s,k)}
// the strength of a garrison behind its works. Forts count double against men in boats, less as the fleet grows.
const wallOf=(w,k,s,boats)=>w.at[k].gar*(1+works(w,k)*.95)*(boats?1+works(w,k)*.8*clamp(1.6-(w.nat[s].ships||0)/130,0,1.3):1);
// The first weeks go to digging and bringing up guns, longest before a great city.
const siegeOdds=(w,k,kA,gar,wk,fleet)=>Math.min(1,(wk+1)/(spot(k).v>=4?5:3))*clamp(.17*Math.log(kA/(gar*(1+works(w,k)*.8)))-.04*works(w,k)-(spot(k).v>=4?.1:0)+.05*wk+.12*fleet,.01,.85);
// If side s put all it can carry ashore at k today, after how many weeks would the place more likely than not have fallen? 0 is at once; 12 is held for months.
export function holdsOut(w,k,s,n){const P=w.at[k],D=armiesAt(w,k,other(s)),kA=n*.62,wall=wallOf(w,k,s,1);if(D.length&&D.reduce((q,d)=>q+strong(d),0)+P.gar*.6>kA*.55)return 12;if(P.gar<.35||kA*1.4>wall*(4+works(w,k)*2))return 0;let left=1;for(let wk=1;wk<12;wk++){left*=1-siegeOdds(w,k,kA*(1-.01*wk),(P.gar+D.reduce((q,d)=>q+d.k,0))*.93**wk,wk,w.nat[s].ships>90?1:0);if(left<.5)return wk}return 12}
export const coastal=(w,k)=>roads(k).some(q=>q[1].sea);
// building: works rise a level in about nine weeks, or five under a good engineer. A depot takes four weeks.
export const building=(w,s)=>Object.keys(w.at).filter(k=>w.at[k].own===s&&w.at[k].build);
export const depots=(w,s)=>Object.keys(w.at).filter(k=>w.at[k].own===s&&w.at[k].depot);
export const weeksToBuild=(w,s)=>Math.round(9/(1+.8*aid(w,s,'works')));
export function fortify(w,k){const P=w.at[k],N=w.nat[P.own];if(P.build||works(w,k)>=3||N.fav<1||building(w,P.own).length>=4)return false;N.fav-=1;P.build=Math.min(3,Math.floor(works(w,k)+.01)+1);return true}
export function stockpile(w,k){const P=w.at[k],N=w.nat[P.own];if(P.depot||N.fav<1||depots(w,P.own).length>=4)return false;N.fav-=1;P.depot={left:4};return true}
function arrive(w,a,k,boats){const P=w.at[k],p=spot(k);if(P.own==='N')violate(w,a.s,k);if(P.own===a.s)return;
  const wall=wallOf(w,k,a.s,boats),fleet=boats&&w.nat[a.s].navy?1.4:1;if(P.gar<.35||strong(a)*fleet>wall*(4+works(w,k)*2)){a.k-=Math.min(a.k*.05,P.gar*.25);capture(w,k,a);return}
  a.path=null;a.goal=null;if(P.siege?.s===a.s)return; // the lines are already drawn; more men make them stronger
  // too few to shut the place up: he looks at the walls and goes back
  if(strong(a)<P.gar*(.75+works(w,k)*.25)){const n=a.from&&a.from!==k&&w.at[a.from].own!=='N'&&!armiesAt(w,a.from,other(a.s)).length?a.from:escape(w,a.s,k);tell(w,'*','move',`${last(w,a.g)} came up to ${p.l} with ${num(a.k)} men, found the garrison too strong, and drew off.`,k);if(n&&!boats){a.at=n;return}if(n)a.at=n;return}
  P.siege={s:a.s,wk:0};tell(w,a.s,'siege',`${The(a.n)} is before ${p.l}, held by a garrison of ${num(P.gar)}.`,k,p.v>=4);tell(w,other(a.s),'siege',`${p.l} is under siege by ${num(a.k)} men.`,k,p.v>=3)}
export function capture(w,k,a){const P=w.at[k],p=spot(k),was=P.own,lost=P.gar;stirUp(w,k,a.s,.12+.13*p.v);if(was===other(a.s)){w.nat[a.s].moved=w.t;if(p.v>=3)w.nat[a.s].push=w.t}P.own=a.s;P.siege=null;P.build=null;P.depot=null;const leave=p.own===a.s&&p.st!=='x'?Math.min(a.k*.06,.4+p.v*.2):Math.min(a.k*.1,.5+p.v*.45);a.k-=leave;P.gar=leave;P.since=w.t;
  if(lost>1.5){w.nat[was].lost.men+=lost*.8;tell(w,'*','fall',`The garrison of ${p.l}, ${num(lost)} men, has surrendered.`,k)}
  if(p.v>=3||k===w.nat[was]?.seat){mood(w,a.s,p.v*.38,`${p.l} taken`);mood(w,was,-p.v*.42,`${p.l} lost`);if(a.g){rate(w,a.g,'press',.35+p.v*.09,`Took ${p.l}`,'win');rate(w,a.g,'capital',.25,`Took ${p.l}`,'win')}w.nat[a.s].trend+=p.v*.5;w.nat[was].trend-=p.v*.5;tell(w,'*','city',`${p.l} has fallen to ${a.g?last(w,a.g):'the '+w.data.sides[a.s].adj+' army'}.`,k,1)}
  else tell(w,'*','town',`${w.data.sides[a.s].adj} troops hold ${p.l}.`,k);
  if(k===w.nat[was]?.seat)capitalFalls(w,was,k,a);else if(k===w.data.sides[a.s].seat&&p.own===a.s&&w.nat[a.s].seatLost)capitalBack(w,a.s,k)}
// a general left to use his judgment may see an opening
function pounce(w,a){const p=who(w,a.g);if(a.worn>.3||a.sup>1||!happens('open',.05+.12*(p?.bold||.4)))return;
  for(const[n,l]of roads(a.at).sort(()=>draw('open')-.5)){if(!l.road||l.mi>62)continue;const f=armiesAt(w,n,other(a.s));if(!f.length)continue;const mine=strong(a),his=f.reduce((x,b)=>x+strong(b),0)*between('open',.75,1.35)+w.at[n].gar;
    if(mine/his>1.75-.75*(p?.bold||.4)){const r=order(w,a,n,'careful');if(r){a.wait=0;a.home=a.at;tell(w,a.s,'open',`${last(w,a.g)} saw an opening and is moving on ${say(n)} without waiting for word.`,n)}return}}}
// ---- contact: from the first shots of the pickets to the end of the pursuit
const group=(w,c)=>{const L=c.L.map(i=>army(w,i)).filter(Boolean),D=(c.D?c.D.map(i=>army(w,i)):c.out?armiesAt(w,c.at,other(L[0]?.s)):armiesAt(w,c.at,L[0]&&other(L[0].s))).filter(Boolean);return[L,D]};
export function contact(w,c,answer){let[L,D]=group(w,c);if(!L.length)return;if(D.length)for(const x of[...L,...D])charge(w,x);const a=L[0],s=a.s,o=other(s);
  if(!D.length){if(a.leg&&a.goal){a.leg.x=a.leg.d;enter(w,a,0)}return}
  // men beaten yesterday do not stand for a second battle today: they go on back, and leave some behind
  const now=w.t*28+w.day,fled=l=>l.every(x=>now-(x.beat??-99)<3);
  // whoever comes up while a battle is still being fought gets there the next morning
  if(!c.stage&&!c.out&&a.leg&&L.concat(D).some(x=>x.fought===now||x.fought===now-1)&&!a.late){a.wait=1.5;a.late=1;return}a.late=0;
  if(!c.stage&&!c.out){if(fled(L)){for(const x of L)halt(x);return}
    if(fled(D)&&!D.some(d=>d.held>=now)&&escape(w,o,c.at)){let n=0;for(const d of D){const k=d.k*between('fight',.02,.07);d.k-=k;n+=k;retreat(w,d,c.at,a.at)}w.nat[o].lost.men+=n;tell(w,'*','move',`${last(w,D[0].g)} did not wait to be attacked again at ${say(c.at)}. About ${men(n)} stragglers were taken.`,c.at);if(!armiesAt(w,c.at,o).length&&a.leg){a.leg.x=a.leg.d;enter(w,a,0)}offer(w,a,D,c.at,'slip');return}}
  if(!c.stage){c.stage=1;c.met=D.some(d=>d.leg);
    // friends at the same place, and friends near enough to hear the guns
    const fromHere=c.out?[]:w.A.filter(x=>x.s===s&&x!==a&&(x.leg?x.leg.to===c.at&&x.leg.x/x.leg.d>.6:x.at===c.at));const room=l=>l.reduce((n,x)=>n+x.k,0)<115;for(const x of fromHere)if(room(L))L.push(x);c.L=L.map(x=>x.id);c.D=D.map(x=>x.id);c.came=[];
    for(const side of[s,o]){const here=side===s?L:D;for(const x of w.A.filter(x=>x.s===side&&!here.includes(x)&&!(x.goal&&x.leg)&&!w.at[x.at].siege)){const q=link(x.at,c.at)||(side===s&&x.at===a.at?{mi:0,road:1}:null);if(!room(here)||!q||!q.road&&!q.rail)continue;const near=q.mi<=(q.rail&&!w.broke[q.i]&&w.at[x.at].own===side?68:32);if(!near)continue;
      const busy=roads(x.at).some(([n])=>n!==c.at&&armiesAt(w,n,other(side)).length),p=who(w,x.g);if(happens('guns',clamp(.22+.06*(p?.move||4)-(busy?.3:0)-(x.stance==='hold'?.05:0)+(x.at===a.at?.3:0)+.12*aid(w,side,'chief'),.05,.92))){charge(w,x);here.push(x);(side===s?c.L:c.D).push(x.id);c.came.push([side,x.id,x.n,Math.round(x.k)]);halt(x);if(side===o)x.at=c.at;else{x.from=x.at}}}}
    a.moving=!!a.leg;for(const d of D)d.moving=!!d.leg&&d.at!==c.at||!!d.leg;const how=c.how==='turn'&&c.met?'careful':c.how;const J=jockey(w,L,D,c.at,how);c.x=J.x;c.kind=c.out?'meeting':J.kind;c.why=J.why;
    const est=sides(w,L,D,c.at,c.kind),dp=who(w,est.d.g),ap=who(w,est.a.g),fear=est.x+swing('nerve',.25);
    // the one who came may think better of it
    if(!c.out&&c.how!=='storm'&&!c.met&&(c.kind==='front'||c.kind==='ambush')&&(c.kind==='ambush'?happens('nerve',.35):fear<(.12-.75*(ap?.bold||.5))+(c.how==='turn'?.15:0))){
      for(const x of L){halt(x);x.worn=clamp(x.worn+.02,0,1)}note(w,c,L,D,'off',`${last(w,est.a.g)} found the enemy at ${say(c.at)} too well placed, and drew back without a battle.`);if(!D.some(d=>d.stance==='strike'&&d.k*1.1>a.k))return;
      const d=D.find(d=>d.stance==='strike');if(happens('nerve',(who(w,d.g)?.bold||.4)*.5)&&a.at!==c.at)order(w,d,a.at,'careful')&&(d.wait=0);return}
    // the one who is there may give the ground up
    const slipOdds=c.out||c.met?0:dodge(w,D,est,c.kind,c.how);if(happens('nerve',slipOdds)){const caught=J.x>1.5;if(!caught&&escape(w,o,c.at)){for(const d of D)retreat(w,d,c.at);const won=c.kind!=='ambush'||J.x>-1.4;note(w,c,L,D,'slip',c.how==='turn'?`${last(w,est.a.g)} marched around the position at ${say(c.at)}, and ${last(w,est.d.g)} gave it up without a battle.`:`${last(w,est.d.g)} slipped away from ${say(c.at)} before he could be brought to battle.`);
        if(c.how==='turn')rate(w,est.a.g,'capital',.15,'Maneuvered the enemy out of '+say(c.at),'win');if(w.A.includes(a)&&a.leg){a.leg.x=a.leg.d;enter(w,a,0)}for(const d of D)d.sore=Math.max(d.sore||0,w.t*28+w.day+3);offer(w,a,D,c.at,'slip');return}}
    const me=w.me;c.ask=me&&(s===me||o===me)&&w.direct!=='none'&&(w.direct==='all'||est.kA+est.kD>=(w.t<4?25:38)||spot(c.at).v>=4);c.mine=s===me?'a':'d'}
  if(c.ask&&!answer){const E=sides(w,L,D,c.at,c.kind);w.stop={type:'battle',c,at:c.at,role:c.mine,kind:c.kind,why:c.why,came:c.came,kA:E.kA,kD:E.kD,a:E.a.id,d:E.d.id,plans:PLANS[c.mine][c.kind].map(p=>p.slice(0,3)),advice:pickPlan(w,c.mine==='a'?E.a:E.d,c.mine,c.kind)};return}
  const E=sides(w,L,D,c.at,c.kind),pA=c.mine==='a'&&answer||pickPlan(w,E.a,'a',c.kind),pD=c.mine==='d'&&answer||pickPlan(w,E.d,'d',c.kind);
  settle(w,c,L,D,fight(w,L,D,c.at,c.kind,pA,pD))}
// The enemy is not where he was. The player decides whether to follow.
export function offer(w,a,D,at,why){if(a.s!==w.me||w.day>=27||w.stop||!w.A.includes(a))return;const e=D.filter(d=>w.A.includes(d)&&miles(d.at,a.at)<120).sort((x,y)=>y.k-x.k)[0];if(!e||(a.runs||0)>3)return;w.stop={type:'chase',at,to:e.at,a:a.id,e:e.id,why}}
function note(w,c,L,D,kind,text){tell(w,'*','move',text,c.at,L.concat(D).reduce((n,x)=>n+x.k,0)>30);w.shift=1}
function dodge(w,D,est,kind,how){const d=est.d,p=who(w,d.g),st=d.stance,edge=est.x;if(D.some(d=>d.held>=w.t*28+w.day))return 0;let v=st==='avoid'?.78:st==='strike'?.03:.08;v+=clamp(edge*.45,-.3,.4)*(1.25-(p?.bold||.5));if(kind==='caught')v-=.3;if(kind==='side')v+=.07;if(how==='turn')v+=.17;if(d.at===w.nat[d.s].seat)v*=.35;if(spot(d.at).v>=4)v*=.6;if(w.at[d.at].siege)v=0;if(D.some(x=>x.stand))v*=.25;return clamp(v,0,.92)}
export function escape(w,s,k,not){const L=lines(w,s);const o=[];for(const[n,l]of roads(k)){if(!l.road&&!l.rail||n===not||armiesAt(w,n,other(s)).length||w.at[n].siege)continue;const own=w.at[n].own===s;if(!own&&w.at[n].gar>1)continue;if(w.at[n].own==='N')continue;o.push([n,(L.cost[n]??900)+(own?0:400)+l.mi*.6])}return o.sort((x,y)=>x[1]-y[1])[0]?.[0]}
export function retreat(w,d,at,not){halt(d);const n=escape(w,d.s,d.at===at?at:d.at,not);if(!n)return false;d.from=d.at;d.at=n;d.dug=0;if(w.at[n].own==='N')violate(w,d.s,n);if(w.at[n].own!==d.s)capture(w,n,d);return true}
function settle(w,c,L,D,b){const s=L[0].s,o=other(s),p=spot(c.at),W=L.concat(D);b.t=w.t;b.wk=Math.floor(w.day/7)+1;b.k0={a:b.kA,d:b.kD};b.came=c.came;b.ground=c.why;b.fell=[];b.learned=[];b.took=[];b.taken=0;b.names=[b.a.g,b.d.g];b.armies=[b.a.n,b.d.n];
  const share=(l,loss,k)=>{for(const x of l){const f=x.k/k;x.k=Math.max(.2,x.k-loss*f);x.worn=clamp(x.worn+loss/k*1.9+.13,0,1);x.dug=Math.min(x.dug,1);x.q=clamp(x.q+.045,0,.95)}};
  const gar=w.at[c.at].own===o?w.at[c.at].gar:0;share(L,b.lA,b.kA);share(D,b.lD*(1-gar/b.kD*.5),b.kD);
  w.nat[s].moved=w.t;if(b.kA+b.kD>=18)w.nat[s].push=w.t;w.nat[s].lost.men+=b.lA;w.nat[o].lost.men+=b.lD;w.nat[s].lost.m+=b.lA;w.nat[o].lost.m+=b.lD;
  for(const x of W)x.fought=w.t*28+w.day;for(const x of W)x.sore=w.t*28+w.day+(b.won==='-'?3:(b.won==='a')===(L.includes(x))?1:5);const win=b.won==='a'?L:b.won==='d'?D:[],lose=b.won==='a'?D:b.won==='d'?L:[];
  if(b.won!=='-')stirUp(w,c.at,b.won==='a'?s:o,.35+size0(b)*.7);
  for(const x of lose)x.beat=w.t*28+w.day;
  for(const x of win)x.m=clamp(x.m+.05+b.margin*.06,0,1);for(const x of lose)x.m=clamp(x.m-.07-b.margin*.1,.05,1);
  for(const x of W)for(const g of officers(w,x)){const f=fall(w,g,(x===b.a||x===b.d?.035:.02)*(1+b.heat*4)*(g===x.g?.8:1.1),p.l);if(f){b.fell.push([x.s,g,f]);x.staff=x.staff.filter(y=>y!==g);if(x.g===g){succeed(w,x);x.half=0}}}
  // standing: one entry a battle, whatever else he did or said about it
  const size=clamp(Math.log10((b.kA+b.kD)/9),.25,1.15);for(const[l,me]of[[L,'a'],[D,'d']])for(const x of l){const v=b.won==='-'?-.06:b.won===me?1:-1,mag=size*(.35+Math.min(.6,b.margin*.6)),bad=(me==='a'?b.lA/b.kA:b.lD/b.kD)>.22?-.2:0,key=b.won===me?'win':'loss';
    const own=me===(b.a.g===x.g?'a':'d');const say0=(b.won==='-'?'Fought to a draw at ':b.won===me?'Won at ':'Beaten at ')+p.l,right=x.warned&&b.won!==me?', as he had warned':x.warned&&b.won===me?', though he had doubted it':'';
    const gs=b.names[me==='a'?0:1],l2=[[gs===x.g||x===b.a||x===b.d?b.names[me==='a'?0:1]:x.g,1],...x.staff.map(g=>[g,.42])];
    for(const[g,f]of l2){if(!g)continue;const soft=x.warned&&v<0&&f===1?.45:1;rate(w,g,'press',v*mag*f*1.15,say0+right,key);rate(w,g,'army',(v*mag*.7+bad)*f*soft,say0+right,key);rate(w,g,'capital',(v*mag*.75)*f*soft,say0+right,key);const P=w.P[g];const k0=P.known;P.known=clamp(Math.max(P.known+(f===1?.24:.1)*size,f===1&&size>=.3?.34:0),0,1);if(f===1&&k0<.8)b.learned.push([x.s,g,k0]);learn(P,'fight',.16*f);learn(P,'org',.08*f*size);if(b.won===me)P.wins=(P.wins||0)+f;P.fights=(P.fights||0)+1;if(size>.6&&b.won===me&&P.rank<3&&P.wins>=(P.rank===1?1.2:2.4)){P.rank++;tell(w,x.s,'people',`${P.name} has been promoted for ${p.l}.`)}}x.warned=0;x.half=0}
  const imp=size*(1+(p.v>=4?.25:0));for(const[side,me]of[[s,'a'],[o,'d']]){const v=b.won==='-'?-.4:b.won===me?1.2+b.margin*2.2:-1.3-b.margin*2.4;mood(w,side,v*imp*.85,(b.won==='-'?'A drawn battle at ':b.won===me?'Victory at ':'Defeat at ')+p.l);w.nat[side].trend+=(b.won==='-'?0:b.won===me?1:-1)*imp*(1+b.margin)}
  // who holds the field
  if(b.won==='a'){for(const d of D.slice()){const back=retreat(w,d,c.at,L[0].at);if(!back){const n=d.k*between('fight',.55,1);b.taken+=n;w.nat[o].lost.men+=n;d.k-=n;if(d.k<1.2){for(const g of officers(w,d)){if(happens('fate',.6)){w.P[g].at='captured';w.P[g].back=w.t+5+Math.floor(draw('fate')*5)}}dissolve(w,d);b.took.push(d.n)}else{const f=escape(w,o,c.at);d.at=f||w.nat[o].seat||d.at;halt(d);d.dug=0}}}
    for(const x of L){if(x.leg&&x.goal){const f=x.at;x.from=f;x.at=c.at;x.leg=null}else if(x!==L[0])x.at=c.at}if(!armiesAt(w,c.at,o).length){const x=L[0];if(w.at[c.at].own!==s)w.at[c.at].gar>.35&&works(w,c.at)?arrive(w,x,c.at):capture(w,c.at,x);if(w.at[c.at].siege?.s===o)w.at[c.at].siege=null}
    for(const x of L)if(x.goal?.to===c.at&&!x.goal.mate)halt(x);else if(x.goal){x.path=null;x.leg=null}}
  else if(b.won==='d'||!c.siege){for(const x of L){const f=x.at;halt(x);x.leg=null;if(c.out)continue;if(b.won==='d'&&(armiesAt(w,f,o).length||w.at[f].own!==s&&b.margin>.6))retreat(w,x,f)}
    if(b.won!=='d'&&works(w,c.at)>=2&&!c.met&&b.kA>b.kD*1.25&&L[0].at!==c.at){for(const x of L){x.at=c.at;x.leg=null}w.at[c.at].siege={s,wk:0};tell(w,'*','siege',`${last(w,b.a.g)} has settled down to besiege ${p.l}.`,c.at,1);b.siege=1}
    for(const d of D)if(d.leg){halt(d)}}
  for(const x of w.A.slice())if(x.k<.9)dissolve(w,x);
  const g=k=>grade(b,k);b.g={U:g('U'),C:g('C')};const slim={at:c.at,t:b.t,wk:b.wk,kind:b.kind,kA:b.kA,kD:b.kD,lA:b.lA,lD:b.lD,won:b.won,s,r:b.r,margin:b.margin,rout:b.rout,why:b.why,ground:b.ground,names:b.names,armies:b.armies,came:b.came,fell:b.fell,took:b.took,taken:b.taken,g:b.g,pA:b.pA,pD:b.pD,wreck:b.wreck,tiredA:b.tiredA,tiredD:b.tiredD,siege:b.siege,siegeEnd:c.out,learned:b.learned};
  w.battles.push(slim);if(w.battles.length>160)w.battles.shift();
  const v=b.won==='-'?`Drawn battle at ${p.l}`:`${w.data.sides[b.won==='a'?s:o].adj} victory at ${p.l}`;tell(w,'*','battle',`${v}. Union losses ${men(s==='U'?b.lA:b.lD)}, Confederate ${men(s==='C'?b.lA:b.lD)}.`,c.at,b.kA+b.kD>25);
  w.shift=1;w.last=slim;if(w.me&&(b.kA+b.kD>=10||w.direct==='all'))w.stop={type:'report',b:slim}}
export const men=k=>{const n=k*1000;return(n<1000?Math.max(50,Math.round(n/50)*50):n<10000?Math.round(n/100)*100:Math.round(n/500)*500).toLocaleString('en-US')};
const size0=b=>clamp(Math.log10((b.kA+b.kD)/9),.1,1.15);
// What an army's own labor adds to a town's works in a week. Spades and logs cost nothing, but big guns and masonry do, so labor alone goes only so far.
export const BY_HAND=2,labor=(w,a)=>.075*clamp(a.k/22,.15,1.3)*(1+.6*aid(w,a.s,'works'));
// ---- the week: food, sickness, rest, recruits, sieges
export const feeOf=(w,s,sup)=>[.0028,.0055,.016,.05][sup]*(month(w)<3||month(w)===11?1.3:1)+(w.nat[s].price>4?.0012*Math.min(6,w.nat[s].price/4):0)+(100-w.nat[s].will)*.00004;
export function week(w){const ate={};const L={U:lines(w,'U'),C:lines(w,'C')};w.lines=null;mend(w);
  for(const a of w.A.slice()){const F=a.leg&&a.leg.m!=='road'?{f:0}:feed(w,a,L[a.s]);a.sup=F.f;a.land=F.land||0;const p=who(w,a.g),still=!a.goal,N=w.nat[a.s];
    const gone=a.k*feeOf(w,a.s,a.sup);a.k-=gone;N.lost.sick+=gone;
    a.m=clamp(a.m+[.012,-.004,-.03,-.07][a.sup]*(a.sup?1:clamp(1.6-a.m,.2,1))+(p?.rep.army||0)*.004+(N.will-55)*.0002,.05,.97);
    const digs=still&&a.digs&&!a.leg;a.worn=clamp(a.worn-(a.sup>1?0:digs?.035:still?.062:.022)*(a.sup===1?.6:1),0,1);a.dug=still?Math.min(4,a.dug+(month(w)<3?.7:1)*(digs?1.8+.6*aid(w,a.s,'works'):1)):0;
    if(digs){const P=w.at[a.at];if(P.own===a.s&&!P.siege&&a.dug>=3&&works(w,a.at)<BY_HAND)P.dig=Math.min(BY_HAND,works(w,a.at)+labor(w,a))}
    if(a.q<.62)a.q+=.0095*(digs?.6:still?1.25:.7)*((p?.org||4)/5)*(((p?.tr)||[]).includes('martinet')?1.35:1);if(a.raid>0)a.raid--;a.q=Math.min(.95,a.q+(a.q<.62?.004*aid(w,a.s,'camps'):0));if(a.land&&!a.leg)(ate[a.at]??={s:a.s,k:0}).k+=a.k;
    if(p){learn(p,'org',.008);if(!still)learn(p,'move',.012)}if(a.g)crew(w,a);if(a.k<.9)dissolve(w,a)}
  for(const k in w.at){const P=w.at[k];if(ate[k])P.bare=Math.min(.8,(P.bare||0)+.05*ate[k].k/plenty(w,k,ate[k].s));else if(P.bare)P.bare=Math.max(0,P.bare-.02*(month(w)>4&&month(w)<10?1.6:.6));
    if(P.build&&!P.siege&&!armiesAt(w,k,other(P.own)).length){P.dig=Math.min(P.build,Math.max(P.dig||0,spot(k).fort)+1/(9/(1+.8*aid(w,P.own,'works')))+(w.A.some(a=>a.at===k&&a.s===P.own&&a.digs&&!a.leg)?.05:0));if(P.dig>=P.build-.001){tell(w,P.own,'men',`The new works at ${say(k)} are finished.`,k,1);P.build=null}}
    if(P.depot?.left>0&&!P.siege&&--P.depot.left<=0)tell(w,P.own,'men',`The depot at ${say(k)} is stocked. Armies near it will be fed from there.`,k,1)}
  rally(w,tell,men);for(const s of['U','C'])deal(w,s,L[s]);
  for(const k in w.at){const P=w.at[k],g=P.siege;if(!g)continue;const L1=armiesAt(w,k,g.s),D1=armiesAt(w,k,other(g.s));if(!L1.length){P.siege=null;continue}g.wk++;const a=L1.sort((x,y)=>y.k-x.k)[0],kA=L1.reduce((n,x)=>n+strong(x),0),wall=(P.gar+D1.reduce((n,x)=>n+x.k,0));
    a.k-=a.k*.008;P.gar*=.93;const fleet=w.nat[g.s].navy&&w.nat[g.s].ships>90&&roads(k).some(q=>q[1].sea||q[1].river)?1:0;
    if(!D1.length){if(happens('siege',siegeOdds(w,k,kA,P.gar,g.wk,fleet)))capture(w,k,a)}
    else{for(const d of D1){d.sup=Math.max(d.sup,g.wk>3?3:g.wk>1?2:1)}if(kA<wall*.8&&happens('siege',.4)){P.siege=null;for(const x of L1)retreat(w,x,k)||0;tell(w,'*','siege',`The siege of ${say(k)} has been raised.`,k,1)}
      else if(g.wk>=5&&happens('siege',.12+.09*(g.wk-5))){const n=D1.reduce((q,x)=>q+x.k,0);w.nat[other(g.s)].lost.men+=n;for(const d of D1){for(const o of officers(w,d)){w.P[o].at='captured';w.P[o].back=w.t+6;rate(w,o,'press',-1,'Surrendered '+say(k),'loss');rate(w,o,'capital',-.9,'Surrendered '+say(k),'loss')}dissolve(w,d)}
        tell(w,'*','fall',`${say(k)} has surrendered with ${num(n)} men after a siege of ${g.wk} weeks.`,k,1);mood(w,g.s,3.5,`An army captured at ${say(k)}`);mood(w,other(g.s),-4,`An army lost at ${say(k)}`);rate(w,a.g,'press',.9,'Took '+say(k)+' and its army','win');rate(w,a.g,'capital',.8,'Took '+say(k)+' and its army','win');P.gar=0;capture(w,k,a)}}}
  // towns left behind by the armies grow quiet garrisons; a place with nobody near can rise or be retaken by local men
  for(const s of['U','C']){const k=w.nat[s].seat;if(k)w.at[k].dig=Math.min(3,(w.at[k].dig??spot(k).fort)+.045)}
  for(const k in w.at){const P=w.at[k],p=spot(k);if(armiesAt(w,k,P.own).length&&p.v>=2)P.dig=Math.min(2,(P.dig??p.fort)+.03);if(P.own===p.own&&!P.siege&&P.gar<guardOf(k)+(w.nat[P.own]?.seat===k?4:0))P.gar+=guardOf(k)*.12;if(P.own!=='N'&&P.own!==p.own&&P.gar<.35+p.v*.2&&!armiesAt(w,k,P.own).length)P.gar+=.05;}}
// recruits go out from the camps to the armies that can be reached, by need and by the priority the player set
function deal(w,s,L){const N=w.nat[s];if(N.depot<.5)return;const l=w.A.filter(a=>a.s===s&&a.pri>0&&!(a.leg&&a.leg.m!=='road')&&(L.cost[a.at]??999)<420&&!w.at[a.at].siege);const give=Math.min(N.depot-(N.keep||0),N.depot*.42+2);if(give<=0||!l.length)return;const f=a=>a.pri*Math.sqrt(a.k)*(a.want||1),sum=l.reduce((n,a)=>n+f(a),0);
  for(const a of l){const n=Math.min(give*f(a)/sum,a.k*.22+.5);if(n<.05)continue;a.q=(a.q*a.k+(.19+.1*aid(w,s,'camps'))*n)/(a.k+n);a.m=(a.m*a.k+.62*n)/(a.k+n);a.worn=a.worn*a.k/(a.k+n);a.k+=n;N.depot-=n}}
// cavalry against the railroads
export function raid(w,a,l){const s=a.s,o=other(s),cap=Object.values(w.P).filter(p=>p.side===s&&p.cav&&p.since<=w.t&&['bench','army'].includes(p.at)).sort((x,y)=>(y.move+y.fight)-(x.move+x.fight));const p=cap.find(p=>!p.busy||p.busy<w.t)||null,g=p&&Object.keys(w.P).find(k=>w.P[k]===p);a.raid=2;if(p)p.busy=w.t;
  const x=(w.nat[s].horse-w.nat[o].horse)*1.6+((p?.move||4)-5)*.22+.45+(spot(l.a).own===s?.4:-.1)-(w.at[l.a].gar+w.at[l.b].gar)*.09,ok=draw('raid')<1/(1+Math.exp(-x*1.4)),wk=ok?Math.round(between('raid',2,6)):0;
  const line=`${say(l.a)} and ${say(l.b)}`;if(ok){breakRail(w,l,wk);tell(w,'*','raid',`${p?p.name+'’s':w.data.sides[s].adj} cavalry has torn up the railroad between ${line}. Repairs will take about ${wk} weeks.`,l.a);if(g){rate(w,g,'press',.35,'Raid on the railroad near '+say(l.a),'win');p.known=clamp(p.known+.15,0,1);learn(p,'move',.2)}w.nat[s].horse=clamp(w.nat[s].horse+.01,.2,1)}
  else{a.k-=Math.min(.8,a.k*.03);tell(w,s,'raid',`${p?last(w,g)+'’s':'Our'} cavalry was turned back before it reached the railroad between ${line}.`,l.a);if(g)rate(w,g,'press',-.15,'A raid turned back','loss')}return ok}
