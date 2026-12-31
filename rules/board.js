// The board: places and the ways between them. Owns who holds each place and which railroads are broken.
import{clamp}from'./chance.js';
import{aid}from'./staff.js';
export const other=s=>s==='U'?'C':'U';
let B=null; // the fixed part, shared by every war in this session
export function setBoard(map){B={places:map.places,links:map.links,near:{}};for(const k in map.places)B.near[k]=[];
  map.links.forEach((l,i)=>{l.i=i;B.near[l.a].push([l.b,l]);B.near[l.b].push([l.a,l])});
  B.sail={};for(const k in map.places)if(B.near[k].some(q=>q[1].sea)){const d={[k]:0},o=[k];while(o.length){const c=o.shift();for(const[n,l]of B.near[c])if(l.sea&&(d[n]===undefined||d[c]+l.mi<d[n])){d[n]=d[c]+l.mi;o.push(n)}}B.sail[k]=d}
  return B}
// how many thousand men the fleet can put ashore on a hostile coast at once
export const landing=(w,s)=>w.nat[s].navy?8+(w.nat[s].ships||0)*.075:0;
export const board=()=>B;
export const spot=k=>B.places[k];
export const say=k=>B.places[k].l;
export const roads=k=>B.near[k];
export const link=(a,b)=>B.near[a].find(q=>q[0]===b)?.[1];
export const holds=(w,k)=>w.at[k].own;
export const enemyOf=(w,k,s)=>w.at[k].own===other(s);
export const armiesAt=(w,k,s)=>w.A.filter(a=>a.at===k&&!a.leg&&(!s||a.s===s));
// a straight-line distance in miles
export function miles(a,b){const p=B.places[a].at,q=B.places[b].at,r=Math.PI/180;return Math.hypot((q[1]-p[1])*Math.cos((p[0]+q[0])/2*r),q[0]-p[0])*69}
const cold=m=>[.55,.55,.65,.85,1,1,1,1,1,1,.9,.65][m];
export const month=w=>(w.t+5)%12; // 0 is January
export const wet=w=>cold(month(w));
// Days to load k thousand men with their guns, horses and wagons before a train or boat moves them. The line or the wharf takes only so many a day.
// Measured on two real moves: 25,000 men by rail in about 12 days, and 121,500 by sea in about three weeks.
const LOAD={rail:k=>1.5+k/3,river:k=>1.5+k/7,sea:k=>2.5+k/6.5};
const loadOf=(l,m,k)=>m==='rail'?LOAD.rail(k):l.sea?LOAD.sea(k):LOAD.river(k);
// Can this side use this way now, and by what means? Returns [means, days] choices.
export function ways(w,s,from,to,l,k=20,last=false,pace=1){const out=[],me=w.at[from].own===s,you=w.at[to].own===s,neutral=w.at[to].own==='N';
  if(l.road)out.push(['road',l.mi/(9.5*pace*(k>60?.8:k>30?.92:k<15?1.12:1)*(l.hill?.65:1)*(you?1:.85)*wet(w))+(l.x?.5:0)]);
  if(l.rail&&me&&you&&!w.broke[l.i])out.push(['rail',LOAD.rail(k)+l.mi/110]);
  if((l.river||l.sea)&&!neutral){const naval=w.nat[s].navy;const past=last||you||l.sea||(w.at[to].gar<.5&&!armiesAt(w,to,other(s)).length);
    if(l.river&&(naval?past&&(me||you):me&&you))out.push(['water',LOAD.river(k)+l.mi/90]);
    if(l.sea&&naval&&past&&(me||you)&&(you||w.at[to].own==='N'||k<=landing(w,s)))out.push(['water',LOAD.sea(k)+l.mi/170]);}
  return out}
// An army watches the roads around it. Marching on past one means going carefully, and wagons behind such a place are stopped.
export const watched=(w,k,s,men=0)=>w.A.find(b=>b.s!==s&&b.k>=6&&b.k>men*.4&&b.worn<.7&&!(b.leg&&b.leg.x/b.leg.d>.5)&&!w.at[b.at].siege&&B.near[k].some(([n,l])=>n===b.at&&l.road&&l.mi<=42));
const PAST=5; // days lost for each such place on the way
// The quickest way for a force of k thousand. Loading a train or a boat is paid once, not at every stop.
export function route(w,s,from,to,{k=20,pace=1,shy=true}={}){
  const best={[from]:0},how={},done=new Set,open=[from];const land=c=>c.endsWith('~')?c.slice(0,-1):c; // '~' marks ships off a hostile coast
  const seen={},slow=c=>seen[c]??=watched(w,c,s,k)?PAST:0;
  while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(best[open[i]]<best[open[bi]])bi=i;const c=open.splice(bi,1)[0];if(done.has(c))continue;done.add(c);if(c===to)break;const c0=land(c),afloat=c!==c0;
    if(!afloat&&c!==from&&c!==to&&shy&&armiesAt(w,c,other(s)).length)continue; // no marching through an enemy army
    for(const[n0,l]of B.near[c0]){if(afloat&&!l.sea)continue;
      if(w.neutral&&w.at[from].own!=='N'&&(w.at[n0].own==='N'&&n0!==to&&to!==undefined||w.at[c0].own==='N'))continue; // into a neutral state, but not through it
      const put=(n,m,d)=>{if(done.has(n))return;const load=how[c]?.m===m&&m!=='road'?loadOf(l,m,k):0,v=best[c]+d-load;if(best[n]===undefined||v<best[n]){best[n]=v;how[n]={from:c,m,d:d-load,l};open.push(n)}};
      if(l.sea&&w.nat[s].navy&&w.at[n0].own===other(s)){put(n0+'~','water',LOAD.sea(k)+l.mi/170);if(!afloat&&w.at[c0].own!==s&&c0!==from)continue}
      for(const[m,d]of ways(w,s,c0,n0,l,k,n0===to||to===undefined,pace)){if(afloat&&m!=='water')continue;put(n0,m,d+(c!==from&&m!=='water'&&!armiesAt(w,n0,other(s)).length&&w.at[n0].own!==s?slow(c0):0))}}}
  for(const n in best)if(n.endsWith('~')){const m=land(n);if(m!==from&&(best[m]===undefined||best[n]<best[m])&&(m===to||to===undefined)){best[m]=best[n];how[m]=how[n]}}
  if(to===undefined)return{best,how};
  if(best[to]===undefined)return null;
  const path=[];for(let c=to;c!==from;c=how[c].from){path.unshift({to:land(c),from:land(how[c].from),m:how[c].m,d:how[c].d,mi:how[c].l.mi});if(c.endsWith('~'))path[0].pass=1}
  return{days:best[to],path,miles:path.reduce((n,p)=>n+p.mi,0),by:[...new Set(path.map(p=>p.m))]}}
// Everywhere a force could be, and in how many days
export const reach=(w,a,pace=1)=>Object.fromEntries(Object.entries(route(w,a.s,a.at,undefined,{k:a.k,pace}).best).filter(q=>!q[0].endsWith('~')));
// Supply spreads out from a side's home cities over ways it holds. The number is cost in "railroad miles".
export function lines(w,s){const cost={},from={},open=[];
  const stock=(k,v)=>w.at[k].depot&&w.at[k].depot.left<=0&&w.at[k].own===s?Math.min(v,150):v; // a depot is a town with food and powder piled up in it
  for(const k in B.places){const p=B.places[k];if(w.at[k].own===s&&p.own===s&&p.v>=3&&!w.at[k].siege){cost[k]=0;open.push(k)}}
  const done=new Set;while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(cost[open[i]]<cost[open[bi]])bi=i;const c=open.splice(bi,1)[0];if(done.has(c))continue;done.add(c);
    if(w.at[c].siege&&cost[c]>0)continue;
    if(cost[c]&&armiesAt(w,c,other(s)).length)continue;
    if(w.nat[s].navy&&B.sail[c])for(const n in B.sail[c])if(!done.has(n)&&(w.at[n].own===s||armiesAt(w,n,s).length)){const v=stock(n,cost[c]+15+.3*B.sail[c][n]);if(cost[n]===undefined||v<cost[n]){cost[n]=v;from[n]=c;open.push(n)}}
    const raided=cost[c]>0&&!armiesAt(w,c,s).length&&!!watched(w,c,s,12);
    for(const[n,l]of B.near[c]){if(done.has(n))continue;const mine=w.at[n].own===s||armiesAt(w,n,s).length;if(!mine||w.at[n].siege&&w.at[n].siege.s!==s&&!(l.sea&&w.nat[s].navy))continue;
      const per=Math.min(l.rail&&w.at[n].own===s&&!w.broke[l.i]?1:99,l.river&&(w.nat[s].navy||w.at[n].own===s&&w.at[c].own===s)?.6:99,l.road?(l.hill?7:4.5)/Math.max(.75,wet(w)):99);if(per>50)continue;
      const v=stock(n,cost[c]+per*l.mi+(raided&&!(l.river&&w.nat[s].navy)?170:0));if(cost[n]===undefined||v<cost[n]){cost[n]=v;from[n]=c;open.push(n)}}}
  return{cost,from}}
// What it costs to bring food to k: along the line if there is one, or by wagon and ship from the nearest place on the line if k is still to be taken.
export function haul(w,L,k,s){if(L.cost[k]!==undefined)return L.cost[k];let b=9999;for(const[n,l]of B.near[k])if(l.road&&L.cost[n]!==undefined&&!(w.at[n].siege&&w.at[n].siege.s!==s))b=Math.min(b,L.cost[n]+l.mi*(l.hill?7:4.5)/Math.max(.75,wet(w)));
  if(w.nat[s].navy&&B.sail[k])for(const n in B.sail[k])if(L.cost[n]!==undefined)b=Math.min(b,L.cost[n]+15+.3*B.sail[k][n]);return b}
export const FED=['Well supplied','Supply strained','Short of food','Starving'];
// What the farms around a place can feed, in thousand men: more after the harvest, less in the hills, less where armies have already eaten.
const HARVEST=[.5,.4,.4,.5,.7,.9,1.2,1.3,1.4,1.3,.9,.7];
export const plenty=(w,k,s)=>{const l=B.near[k].filter(q=>q[1].road),hill=l.length?l.filter(q=>q[1].hill).length/l.length:0;return(8+3*B.places[k].v)*HARVEST[month(w)]*(1-.3*hill)*(B.places[k].own===other(s)?.85:1.1)};
export const country=(w,k,s)=>plenty(w,k,s)*(1-(w.at[k].bare||0));
// How an army would eat at k. f: 0 well supplied to 3 starving. land: it lives off the country, which can feed cap thousand of the men there.
export function feed(w,a,L,k=a.at){const crowd=a.k+w.A.reduce((n,x)=>n+(x!==a&&x.s===a.s&&x.at===k&&!x.leg?x.k:0),0),c=haul(w,L,k,a.s)*(1-.22*aid(w,a.s,'supply'))*Math.max(1,crowd/90),f=c<210?0:c<360?1:c<620?2:3;if(f<2)return{f,c};
  const cap=country(w,k,a.s),men=a.k+w.A.reduce((n,x)=>n+(x!==a&&x.s===a.s&&x.at===k&&!x.leg?x.k:0),0),g=men<=cap?1:men<=cap*3?2:3;return{f:Math.min(f,g),land:g<=f?1:0,cap,men,c}}
export const fed=(w,a,L)=>feed(w,a,L).f;
export function lasts(w,k,s,men){const top=plenty(w,k,s);let b=w.at[k].bare||0,n=0;while(n<26&&men<=top*(1-b)){b+=.05*men/top;n++}return n}
export const trace=(L,k)=>{const o=[k];while(L.from[k]&&o.length<60)o.push(k=L.from[k]);return o};
export const coastalPlace=k=>B.near[k].some(q=>q[1].sea);
export function breakRail(w,l,weeks){w.broke[l.i]=Math.max(w.broke[l.i]||0,weeks)}
export function mend(w){for(const i in w.broke)if(--w.broke[i]<=0)delete w.broke[i]}
export const strongholds=(w,s)=>Object.keys(B.places).filter(k=>w.at[k].own===s&&B.places[k].v>=3);
export const works=(w,k)=>clamp(Math.max(B.places[k].fort,w.at[k].dig||0),0,3);
// what the home guard of a town comes to, without anyone sending it men
export const guardOf=k=>.15+B.places[k].v**2*.13;
