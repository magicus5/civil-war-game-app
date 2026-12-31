// The other president. He gives orders through the same functions as the player, sees what his side could see, and thinks again after every battle.
import{draw,happens,clamp,between,swing,total}from'./chance.js';
import{board,spot,say,roads,link,other,armiesAt,route,lines,miles,month,works,wet,country,coastalPlace}from'./board.js';
import{strong,sides}from'./battle.js';
import{reachOf,entrench,order,halt,raise,merge,split,raid,paceOf,nameFor,dissolve,fortify,stockpile,building}from'./field.js';
import{succeed,the,who,fame,seenSkill,free,senior,cost,rate,last}from'./people.js';
import{favor,court,press,speak,lobby,appoint,sackCost,field,mood,ports}from'./home.js';
import{act,recognitionOdds,offer,weigh,position}from'./abroad.js';
import{decide,openDecisions}from'./war.js';
import{promise}from'./rally.js';
import{unseat,fillDesks,deskOf,rest}from'./staff.js';
const near=(w,k,s,r)=>w.A.filter(a=>a.s===s&&miles(a.at,k)<r);
const sum=(l,f)=>l.reduce((n,x)=>n+f(x),0);
// what scouts would make of an enemy: right on average, wrong in each case
// The report on one army stays the same all month, so asking twice does not change the answer.
export const guess=(w,a)=>{const h=w.nat[other(a.s)].horse,r=((parseInt(a.id.slice(1))*7919+w.t*104729)%1000)/1000;return a.k*(.62+.3*h+r*(.93-.72*h))};
export function worth(w,s,k){const p=spot(k),o=other(s);let v=p.v*p.v*.55;if(w.nat[o].seat===k)v+=s==='U'?8:6;if(w.nat[s].seat===k)v+=20;if(p.own===s&&w.at[k].own===o)v+=2.5+p.v*1.6;v+=roads(k).filter(q=>q[1].rail).length*.45;if(roads(k).some(q=>q[1].river))v+=s==='U'?1.3:.7;if(w.data.ports[k]&&s==='U')v+=w.data.ports[k][1]*1.3;if(s==='C'&&p.own==='U')v*=.42;return v+promise(w,k,s)}
// a small place may matter for where it leads. Seen two marches ahead.
const ahead=(w,s,memo)=>{const g=k=>memo[k]??=w.at[k].own===other(s)&&(w.data.sides[s].hurry||spot(k).own===s)?worth(w,s,k):0;return k=>{let b=0;for(const[n,l]of roads(k))if(l.road||l.river){b=Math.max(b,Math.min(1.7,g(n)*.3));for(const[m,q]of roads(n))if(m!==k&&q.road)b=Math.max(b,Math.min(1,g(m)*.13))}return b}};
// how a fight at k would look to the general who must make it
export function odds(w,a,k,extra=0){const o=other(a.s),D=armiesAt(w,k,o),p=spot(k),g=w.at[k];if(!D.length)return{r:Math.log((strong(a)+extra)/Math.max(.4,g.gar*(1+works(w,k)*.8)*.7))+.2,D};
  const help=w.A.filter(x=>x.s===o&&!D.includes(x)&&!x.goal&&miles(x.at,k)<33);const his=(sum(D,d=>strong(d)*guess(w,d)/d.k)+sum(help,d=>strong(d)*.6)+(g.own===o?g.gar*.5:0))*w.nat[o].kit,dig=Math.max(...D.map(d=>Math.min(d.dug||0,4)))*.07+(g.own===o?works(w,k)*.12:0)+.09,l=link(a.at,k);return{r:Math.log((strong(a)+extra)*w.nat[a.s].kit/his)-dig-(l?.x?.1:0),D,his}}
// how much could fall on the capital within two weeks
// what stands or could soon stand between the capital and the enemy
const cover=(w,k,s,not)=>sum(near(w,k,s,34),a=>a===not||a.goal&&a.goal.to!==k&&miles(a.goal.to,k)>34?0:strong(a))+w.at[k].gar*(.7+.45*works(w,k));
const menace=(w,k,s)=>sum(near(w,k,other(s),175),a=>strong(a)*(miles(a.at,k)<60?1:miles(a.at,k)<110?.7:.4));
const danger=(w,k,s,r=95)=>sum(near(w,k,other(s),r),a=>strong(a)*(miles(a.at,k)<50?1:.6));
export function think(w,s){const N=w.nat[s],o=other(s);
  if(s!==w.me){govern(w,s);posts(w,s)}
  marshal(w,s);covet(w,s);ship(w,s);
  const L=lines(w,s);plan(w,s,w.A.filter(a=>a.s===s),L);
  if(s!==w.me)spades(w,s);
  // cavalry
  const riders=w.A.filter(a=>a.s===s&&a.k>12&&!(a.raid>0));for(const a of riders)if(happens('raid',s==='C'?.2:.05+w.t*.004)){const near=board().links.filter(l=>l.rail&&!w.broke[l.i]&&(w.at[l.a].own===o||w.at[l.b].own===o)&&Math.min(miles(a.at,l.a),miles(a.at,l.b))<130);if(near.length){raid(w,a,near[Math.floor(draw('raid')*near.length)]);break}}}
function plan(w,s,L0,L){const N=w.nat[s],o=other(s),pushy=(s==='U'?.12+clamp((w.t-7)*.022,0,.42):-.02)+clamp((60-N.will)*.004,-.05,.12)*(s==='U'?1:-1)-(wet(w)<.7?.22:0)-(w.t<3&&w.data.sides[s].hurry?-.24:w.t<8?.12:0)+clamp((w.t-Math.max(w.nat[o].moved??0,w.nat[s].moved??0)-1)*.07,0,.45)+(w.data.sides[s].hurry||0)*(wet(w)<.7?.3:1)*clamp((w.t-Math.max(3,N.push??0)-1)*.055,0,.36),claimed={},lead=ahead(w,s,{});
  const seat=N.seat,enemySeat=w.nat[o].seat;
  // who must stay to cover the capital
  const guard=new Set;if(seat){const home=sum(w.A.filter(a=>a.s===s&&a.zone===w.region(seat)),strong),d=Math.max(menace(w,seat,s)*.85-w.at[seat].gar*.4,home*.45);let have=0;for(const a of near(w,seat,s,95).sort((x,y)=>miles(x.at,seat)-miles(y.at,seat))){if(have>=d)break;have+=strong(a);guard.add(a)}if(have<d*.8){const a=L0.filter(a=>!guard.has(a)&&!(a.goal?.to===seat)&&a.zone===w.region(seat)&&!w.at[a.at].siege).sort((x,y)=>miles(x.at,seat)-miles(y.at,seat))[0];if(a&&(reachOf(w,a)[seat]??99)<25&&armiesAt(w,seat,o).length===0){order(w,a,seat,'march');a.busy=w.t;guard.add(a);claimed[seat]=1}}}
  // one great army may cover the capital and march too: leave a part, and free the rest
  if(seat&&(w.data.sides[s].hurry||pushy>.1)){const g=[...guard].filter(a=>!a.goal&&!a.leg&&a.k>34&&miles(a.at,seat)<34&&!w.at[a.at].siege).sort((x,y)=>y.k-x.k)[0];
    if(g){const need=Math.max(menace(w,seat,s)*.5,13)-(cover(w,seat,s,g)),left=clamp(need/(strong(g)/g.k),0,g.k);if(left<g.k*.55){if(left>4&&w.A.filter(a=>a.s===s).length<17){const m=pickMan(w,s,seat,left);if(m){const b=split(w,g,left,m,last(w,m)+'’s command');b.watch=1;guard.add(b);guard.delete(g);if(b.at!==seat)order(w,b,seat,'march')}}else if(left<=4)guard.delete(g)}}}
  for(const a of L0){const k=a.goal?.to||(w.at[a.at].siege?.s===s?a.at:0);if(k)claimed[k]=(claimed[k]||0)+1}
  for(const a of L0.slice().sort((x,y)=>y.k-x.k)){if(!w.A.includes(a))continue;const p=who(w,a.g),bold=p?.bold??.5;if(a.busy===w.t&&a.goal||a.leg&&a.goal)continue;
    a.stance=bold>.7&&a.worn<.3?'strike':a.k<9||danger(w,a.at,s,45)>strong(a)*1.8?'avoid':'hold';
    if(w.at[a.at].siege){const g=w.at[a.at].siege;if(g.s===s)continue;const D=armiesAt(w,a.at,o);if(D.length&&(g.wk>=1)&&strong(a)>sum(D,strong)*.45&&spot(a.at).v<5&&happens('plan',.5)){const out=roads(a.at).find(([n,l])=>l.road&&w.at[n].own===s&&!armiesAt(w,n,o).length);if(out)order(w,a,out[0],'storm')}continue}
    const threat=danger(w,a.at,s,60);
    // too weak, too tired or too hungry: get back to where the bread is
    if((a.sup>=2||a.worn>.5)&&(threat>strong(a)*.9||a.sup>=2)){const safe=Object.entries(reachOf(w,a)).filter(([k,d])=>w.at[k].own===s&&d<14&&w.region(k)===a.zone&&(L.cost[k]??999)<240&&!armiesAt(w,k,o).length).sort((x,y)=>danger(w,x[0],s,50)-danger(w,y[0],s,50)+x[1]-y[1])[0];if(safe&&safe[0]!==a.at&&!guard.has(a)){order(w,a,safe[0],'march');continue}}
    if(a.worn>.38){if(!guard.has(a)||!a.goal)halt(a);continue}
    const alone=!w.A.some(x=>x!==a&&x.s===s&&x.at===a.at&&!x.goal),exposed=alone&&threat>1?Math.min(1,threat/(w.at[a.at].gar*(1+works(w,a.at))+3)/2)*worth(w,s,a.at)*.55:0;
    const R=reachOf(w,a);let best=null,bv=1.35+(w.t*28+w.day-(a.went??-99)<12?.5:0);
    for(const k in R){const d=R[k];if(d>40||k===a.at)continue;const own=w.at[k].own;if(own==='N'&&!N.cross)continue;
      const D=armiesAt(w,k,o);if(k===a.from&&!D.length&&k!==seat&&w.t*28+w.day-(a.went??-99)<24)continue;if(own===s&&!D.length){ // a great city with the enemy near and nobody to hold it
        if(spot(k).v<4||claimed[k]||guard.has(a)||w.region(k)!==a.zone||d>24)continue;const t=danger(w,k,s,120),have=sum(near(w,k,s,60),strong)+w.at[k].gar;if(t<6||have>t*.9||danger(w,a.at,s,110)>t)continue;const v=(4+spot(k).v)*Math.min(1,t/9)-d*.12;if(v>bv){bv=v;best=[k,{r:1},D]}continue}
      // the force that could be there with him: those already sent, and neighbors who could come
      const pal=Math.min(Math.max(20,115-a.k),sum(L0.filter(x=>x!==a&&x.goal?.to===k),x=>x.k)+sum(L0.filter(x=>x!==a&&!x.goal&&!guard.has(x)&&x.worn<.3&&miles(x.at,k)<75),x=>x.k*(x.at===a.at||k===seat?.8:.5)))*(strong(a)/a.k);const q=odds(w,a,k,pal);
      // he who covers the capital may strike only at what threatens it, and only if enough stays behind
      if(guard.has(a)&&(!D.length?miles(k,seat)>32:miles(k,seat)>58||cover(w,seat,s,a)<(menace(w,seat,s)-sum(D,strong))*.6))continue;
      if(seat&&!guard.has(a)&&miles(a.at,seat)<60&&miles(k,seat)>miles(a.at,seat)+15&&cover(w,seat,s,a)<(menace(w,seat,s)-sum(D,strong)-strong(a)*(miles(k,enemySeat||seat)<miles(k,seat)?.45:.1))*.62)continue;
      const c0=L.cost[a.at]===undefined?500:(L.cost[k]??(Math.min(...roads(k).map(([n,l])=>(L.cost[n]??900)+(l.river&&N.navy?l.mi*.8:l.rail?l.mi*1.5:l.mi*4.5)))));const c=a.zone==='T'&&a.k<=country(w,k,s)?Math.min(c0,330):c0;
      const home=w.region(k)===a.zone;if(!home&&d>14)continue;let v=(worth(w,s,k)+(own===o?lead(k):own==='N'?4+lead(k):0))*(home?1:.5)+(D.length?2.2+sum(D,x=>x.worn>.35?2.5:0):0)-d*.17-Math.max(0,c-260)*.028-exposed-(claimed[k]?(D.length?1:6)*claimed[k]:0)-(claimed[k]&&D.length&&k!==seat?Math.max(0,sum(L0.filter(x=>x!==a&&(x.goal?.to===k||x.at===k)),x=>x.k)-90)*.05:0);
      const need=(D.length?.2:.35+(w.at[k].gar>3?.25:0))-pushy-(bold-.5)*.45+Math.max(0,.52-a.q)*1.5;v*=clamp((q.r-need)*2.4+.45,0,1.35);if(D.length&&q.r<need-.1)v=0;
      if(boatsOnly(k,a,w)&&a.k>45)v*=.3;if(k!==seat&&w.at[k].own===o&&spot(k).own!==s){const mine=strong(a)+pal+sum(near(w,k,s,70),x=>x===a?0:strong(x)*.6),his=sum(near(w,k,o,130),x=>D.includes(x)?0:strong(x)*(miles(x.at,k)<70?1:.6));if(his>mine*1.3)v*=.25}v*=between('plan',.72,1.28);if(v>bv){bv=v;best=[k,q,D]}}
    if(best){const[k,q,D]=best,l=link(a.at,k);const how=D.length?(q.r>.75?'storm':q.r<.32&&(p?.move||4)>5.4?'turn':'careful'):'march';const r=order(w,a,k,how);if(r){claimed[k]=(claimed[k]||0)+1;continue}}
    // nothing worth doing here: go where it is needed, or join a larger force
    if(!guard.has(a)&&!a.goal){const front=L0.filter(b=>b!==a&&b.zone===a.zone&&b.k>a.k*.8&&danger(w,b.at,s,75)>strong(b)*.75).sort((x,y)=>miles(a.at,x.at)-miles(a.at,y.at))[0];
      if(threat<strong(a)*.25&&front&&(R[front.at]??99)<16&&miles(a.at,front.at)<190&&happens('plan',.25)&&!coverOnly(w,a,s)){order(w,a,front.at,'march',a.k<front.k*.4?front.id:undefined)}
      else if(threat<1&&spot(a.at).v<3&&happens('plan',.2)){const k=Object.keys(R).filter(k=>w.at[k].own===s&&R[k]<10&&w.region(k)===a.zone&&!armiesAt(w,k,s).length&&danger(w,k,s,130)>danger(w,a.at,s,130)).sort((x,y)=>danger(w,y,s,90)+spot(y).v*3-danger(w,x,s,90)-spot(x).v*3)[0];if(k)order(w,a,k,'march')}}}}
// men who wait with the enemy near had better dig
const spades=(w,s)=>{for(const a of w.A)if(a.s===s)entrench(a,!a.goal&&!a.leg&&a.worn<.45&&danger(w,a.at,s,62)>strong(a)*.55)};
const boatsOnly=(k,a,w)=>roads(k).every(([n,l])=>!l.road||w.at[n].own!==a.s);
const coverOnly=(w,a,s)=>spot(a.at).v>=3&&spot(a.at).own===s&&!!w.data.ports[a.at]&&w.nat[other(s)].navy&&a.k<14;
// after a battle anywhere, the men within reach of it think again
export function replan(w,s,b){const L=lines(w,s),l=w.A.filter(a=>a.s===s&&(b?miles(a.at,b.at)<190:true)&&!w.at[a.at].siege);for(const a of l)if(!a.leg)a.goal=null;const move=l.filter(a=>!a.leg);if(move.length)plan(w,s,move,L);if(s!==w.me)spades(w,s)}
// how many thousand men a side already has shut in on a coast, where only ships can move them
const pent=(w,s,k)=>sum(w.A.filter(a=>a.s===s&&(a.goal?a.goal.to:a.at)===k),a=>a.k);
const shutIn=(w,k,s)=>coastalPlace(k)&&roads(k).every(([n,l])=>!l.road||w.at[n].own!==s);
// raise, join and split forces
function marshal(w,s){const N=w.nat[s],o=other(s),mine=w.A.filter(a=>a.s===s);
  for(const a of mine){a.pri=1;const d=danger(w,a.at,s,80);if(d>strong(a)*1.05)a.pri=2.4;else if(d<1)a.pri=.4}
  for(const a of mine)if(a.k<7&&!a.goal){const b=mine.find(b=>b!==a&&b.at===a.at&&w.A.includes(b));if(b)merge(w,a,b)}
  const cap=s==='U'?11:10;if(N.depot>(s==='U'?26:16)&&w.A.filter(a=>a.s===s).length<cap+Math.min(4,w.t/8)&&happens('plan',.5)){const L=lines(w,s);
    let at;const E=w.region(w.data.sides[s].seat),ask=z=>Math.max(0,...Object.keys(board().places).filter(k=>w.at[k].own===s&&w.region(k)===z&&spot(k).v>=2).map(k=>need(w,k,s)));
    if(N.navy&&happens('plan',ask('W')>ask(E)*.75?.2:.5))at=w.data.bases[s].find(k=>w.at[k]&&w.at[k].own===s&&(!shutIn(w,k,s)||pent(w,s,k)<34));
    at??=Object.keys(board().places).filter(k=>w.at[k].own===s&&(L.cost[k]??999)<150&&!armiesAt(w,k,s).length&&!w.at[k].siege&&spot(k).v>=2).sort((x,y)=>need(w,y,s)-need(w,x,s))[0];
    const g=pickMan(w,s,at,N.depot*.6);if(at&&g){const k=Math.min(N.depot*.6,s==='U'?22:14);N.depot-=k;raise(w,s,at,k,g,nameFor(w,s,at,g))}}}
const need=(w,k,s)=>{const z=w.region(k),f=t=>sum(w.A.filter(a=>a.s===t&&a.zone===z),strong)+4;return f(other(s))/f(s)*({E:1,W:1,T:.45}[z])*6+danger(w,k,s,130)*.06+spot(k).v*.5};
export function pickMan(w,s,at,k=10){const l=free(w,s).filter(g=>k<20||w.P[g].rank>=2);return l.sort((x,y)=>val(w,y,at)-val(w,x,at))[0]}
const val=(w,g,at)=>{const p=w.P[g];return seenSkill(p)+p.rank*.55+p.rep.capital*.5+(at&&p.near===w.region(at)?.6:0)};
// men shut in on the coast with nothing to do there are shipped to where they are wanted
function ship(w,s){for(const a of w.A.filter(a=>a.s===s&&!a.goal&&!a.leg&&a.k>14&&a.worn<.35&&shutIn(w,a.at,s)&&!w.at[a.at].siege)){if(pent(w,s,a.at)<34||w.t*28-(a.went??-99)<50||!happens('plan',.5))continue;const R=reachOf(w,a),f=w.A.filter(b=>b!==a&&b.s===s&&b.k>15&&!b.goal&&R[b.at]<32&&!shutIn(w,b.at,s)).sort((x,y)=>danger(w,y.at,s,90)/strong(y)-danger(w,x.at,s,90)/strong(x))[0],to=f?.at||w.nat[s].seat;if(to&&R[to]<32)order(w,a,to,'march')}}
// a neutral state is a road and a shield. Sooner or later a general or a president reaches for it: more often the side that must stretch a thin line, or the one held up behind it.
const COVET={bold:.09,held:.04};
function covet(w,s){const N=w.nat[s];if(!w.neutral||w.t<2)return;if(!N.cross&&happens('plan',w.data.sides[s].hurry?COVET.held*Math.min(3,1+w.t*.1):COVET.bold))N.cross=1}
function posts(w,s){const N=w.nat[s];for(const a of w.A.filter(a=>a.s===s).sort((x,y)=>y.k-x.k)){const p=who(w,a.g);if(!p||N.fav<1||w.t-(p.took??-9)<(p.rep.capital<-1.2?3:7))continue;const m=(p.rep.press+p.rep.capital*1.4+p.rep.army*.5)/2.9+(seenSkill(p)-5)*.22;if(m<-.05&&happens('posts',.5)||p.rep.capital<-1.4&&happens('posts',.35)||happens('posts',.16)){const urgent=m<-.05;const c=cost(w,a.g);const g=[...a.staff,...free(w,s),...Object.values(N.desk||{}).filter(g=>g&&!w.P[g].indoor)].filter(g=>(w.P[g].rank>=2||a.k<20)&&w.t-(w.P[g].took??-9)>=7).sort((x,y)=>val(w,y,a.at)-val(w,x,a.at))[0];if(g&&val(w,g,a.at)>val(w,a.g,a.at)+(urgent?.35:1.5)&&N.fav>=c){replace(w,a,g,1);return}}}}
export function replace(w,a,g,quiet){const s=a.s,N=w.nat[s],old=a.g,c=old?cost(w,old):0;if(N.fav<c)return false;favor(w,s,-c);if(deskOf(w,g)!=='chief')unseat(w,g);const from=w.A.find(x=>x.g===g&&x!==a);if(from){from.g=null;from.staff=from.staff.filter(x=>x!==g);a.staff=a.staff.filter(x=>x!==g);succeed(w,from)}
  for(const x of w.A)x.staff=x.staff.filter(y=>y!==g);a.staff=a.staff.filter(x=>x!==g);if(old){const P=w.P[old];rest(w,old);rate(w,old,'capital',-.35,'Removed from command');rate(w,old,'press',-.25,'Removed from command');if(P.rep.army>.5){a.m=clamp(a.m-.04*P.rep.army,.05,1)}mood(w,s,-Math.max(0,P.rep.press)*.5,`${P.name} was removed`)}a.g=g;w.P[g].at='army';w.P[g].took=w.t;a.half=0;a.warned=0;a.settle=2;
  w.news.push({t:w.t,wk:1,s:'*',kind:'people',text:`${w.P[g].name} now commands ${the(a.n)}${old?' in place of '+last(w,old):''}.`,at:a.at,big:a.k>25});return true}
// forts where the enemy could come from the sea or is already near, and depots where men go hungry
function build(w,s){const N=w.nat[s],o=other(s);if(N.fav<2)return;const L=lines(w,s);
  const h=w.A.find(a=>a.s===s&&a.sup>=2&&!a.leg&&w.at[a.at].own===s&&(L.cost[a.at]??9999)<1000&&(L.cost[a.at]??0)>210);if(h&&happens('plan',.6)&&stockpile(w,h.at))return;
  if(building(w,s).length>=2||!happens('plan',w.nat[o].navy?.6:.12))return;const l=Object.keys(w.at).filter(k=>w.at[k].own===s&&spot(k).own===s&&!w.at[k].siege&&works(w,k)<2.9&&spot(k).v+(w.data.ports[k]?1:0)>=2);
  const f=k=>spot(k).v+danger(w,k,s,110)*.05-works(w,k)*1.2+(w.nat[o].navy&&coastalPlace(k)?2:0);const k=l.sort((x,y)=>f(y)-f(x))[0];if(k)fortify(w,k)}
function govern(w,s){const N=w.nat[s],o=other(s),U=s==='U';fillDesks(w,s);build(w,s);
  N.war=U?clamp(2+Math.floor(w.t/12),0,4):3;N.tax=U?(w.t>12?3:2):(N.price>3?3:2);N.print=2+(N.owed>.05?1:0);if(U){N.build=w.t<20?3:2;for(const z in N.watch){N.watch[z]=clamp(Math.round(sum(Object.keys(w.data.ports).filter(k=>w.data.ports[k][0]===z&&w.at[k].own===o),k=>w.data.ports[k][1])),0,4)}}else for(const z in N.risk)N.risk[z]=N.runners>.5?3:N.runners>.3?2:1;
  for(const d of openDecisions(w,s)){if(w.decided[d.id])continue;const i=d.mind(w,N,p=>happens('plan',p));if(i>=0)decide(w,s,d.id,i)}
  let n=0;while(N.fav>=2&&n++<3){const st=Object.keys(w.st).filter(k=>w.st[k].side===s&&w.st[k].wear>55).sort((a,b)=>w.st[b].wear*w.st[b].all-w.st[a].wear*w.st[a].all)[0];const r=draw('politics');
    if(N.cab.war.skill<5&&w.t>3&&r<.6){const m=w.bench[s].war.filter(m=>m.since<=w.t).sort((a,b)=>b.skill-a.skill)[0];if(m&&N.fav>=sackCost(N.cab.war)){appoint(w,s,'war',m);w.bench[s].war=w.bench[s].war.filter(x=>x!==m);w.news.push({t:w.t,wk:1,s:'*',kind:'politics',text:`${m.name} is the new ${w.data.sides[s].adj} secretary of war.`});continue}}
    if(st&&r<.55)court(w,s,st);else if(r<.75){const p=w.data.friends[s][r<.65?0:1];const l=w.data.acts[p].filter(a=>(!a.can||a.can(w,s))&&(a.cost||0)<=N.fav&&!['mediate','protest'].includes(a.id));act(w,s,p,l[Math.floor(draw('politics')*l.length)].id)}else speak(w,s)}
  if(w.t>=9&&w.deal>=25&&!(w.swapped>w.t-4)&&happens('politics',.06)&&s!==w.me){w.data.deals[0].go(w,s,1);w.swapped=w.t;w.news.push({t:w.t,wk:1,s:'*',kind:'politics',text:'Both sides have agreed to exchange prisoners.'})}}
