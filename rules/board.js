// The board: places and the ways between them. Owns who holds each place and which railroads are broken.
import{clamp}from'./chance.js';
export const other=s=>s==='U'?'C':'U';
let B=null; // the fixed part, shared by every war in this session
export function setBoard(map){B={places:map.places,links:map.links,near:{}};for(const k in map.places)B.near[k]=[];
  map.links.forEach((l,i)=>{l.i=i;B.near[l.a].push([l.b,l]);B.near[l.b].push([l.a,l])});
  B.sail={};for(const k in map.places)if(B.near[k].some(q=>q[1].sea)){const d={[k]:0},o=[k];while(o.length){const c=o.shift();for(const[n,l]of B.near[c])if(l.sea&&(d[n]===undefined||d[c]+l.mi<d[n])){d[n]=d[c]+l.mi;o.push(n)}}B.sail[k]=d}
  return B}
// how many thousand men the fleet can put ashore on a hostile coast at once
export const landing=(w,s)=>w.nat[s].navy?8+(w.nat[s].ships||0)*.2:0;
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
// Can this side use this way now, and by what means? Returns [means, days] choices.
export function ways(w,s,from,to,l,k=20,last=false,pace=1){const out=[],me=w.at[from].own===s,you=w.at[to].own===s,neutral=w.at[to].own==='N';
  if(l.road)out.push(['road',l.mi/(12*pace*(k>60?.85:k<15?1.12:1)*(l.hill?.62:1)*wet(w))+(l.x?.5:0)]);
  if(l.rail&&me&&you&&!w.broke[l.i])out.push(['rail',1.5+l.mi/70*Math.max(1,k/30)]);
  if((l.river||l.sea)&&!neutral){const naval=w.nat[s].navy;const past=last||you||l.sea||(w.at[to].gar<.5&&!armiesAt(w,to,other(s)).length);
    if(l.river&&(naval?past&&(me||you):me&&you))out.push(['water',2+l.mi/90]);
    if(l.sea&&naval&&past&&(me||you)&&(you||w.at[to].own==='N'||k<=landing(w,s)))out.push(['water',2.5+l.mi/170]);}
  return out}
// The quickest way for a force of k thousand. Loading a train or a boat is paid once, not at every stop.
export function route(w,s,from,to,{k=20,pace=1,shy=true}={}){
  const best={[from]:0},how={},done=new Set,open=[from];const land=c=>c.endsWith('~')?c.slice(0,-1):c; // '~' marks ships off a hostile coast
  while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(best[open[i]]<best[open[bi]])bi=i;const c=open.splice(bi,1)[0];if(done.has(c))continue;done.add(c);if(c===to)break;const c0=land(c),afloat=c!==c0;
    if(!afloat&&c!==from&&c!==to&&shy&&armiesAt(w,c,other(s)).length)continue; // no marching through an enemy army
    for(const[n0,l]of B.near[c0]){if(afloat&&!l.sea)continue;
      if(w.at[n0].own==='N'&&w.neutral&&n0!==to&&w.at[from].own!=='N')continue;
      const put=(n,m,d)=>{if(done.has(n))return;const load=how[c]?.m===m&&m!=='road'?(m==='rail'?1.5:l.sea?2.5:2):0,v=best[c]+d-load;if(best[n]===undefined||v<best[n]){best[n]=v;how[n]={from:c,m,d:d-load,l};open.push(n)}};
      if(l.sea&&w.nat[s].navy&&w.at[n0].own===other(s)){put(n0+'~','water',2.5+l.mi/170);if(!afloat&&w.at[c0].own!==s&&c0!==from)continue}
      for(const[m,d]of ways(w,s,c0,n0,l,k,n0===to||to===undefined,pace)){if(afloat&&m!=='water')continue;put(n0,m,d)}}}
  for(const n in best)if(n.endsWith('~')){const m=land(n);if(m!==from&&(best[m]===undefined||best[n]<best[m])&&(m===to||to===undefined)){best[m]=best[n];how[m]=how[n]}}
  if(to===undefined)return{best,how};
  if(best[to]===undefined)return null;
  const path=[];for(let c=to;c!==from;c=how[c].from){path.unshift({to:land(c),from:land(how[c].from),m:how[c].m,d:how[c].d,mi:how[c].l.mi});if(c.endsWith('~'))path[0].pass=1}
  return{days:best[to],path,miles:path.reduce((n,p)=>n+p.mi,0),by:[...new Set(path.map(p=>p.m))]}}
// Everywhere a force could be, and in how many days
export const reach=(w,a,pace=1)=>Object.fromEntries(Object.entries(route(w,a.s,a.at,undefined,{k:a.k,pace}).best).filter(q=>!q[0].endsWith('~')));
// Supply spreads out from a side's home cities over ways it holds. The number is cost in "railroad miles".
export function lines(w,s){const cost={},from={},open=[];
  for(const k in B.places){const p=B.places[k];if(w.at[k].own===s&&p.own===s&&p.v>=3&&!w.at[k].siege){cost[k]=0;open.push(k)}}
  const done=new Set;while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(cost[open[i]]<cost[open[bi]])bi=i;const c=open.splice(bi,1)[0];if(done.has(c))continue;done.add(c);
    if(w.at[c].siege&&cost[c]>0)continue;
    if(cost[c]&&armiesAt(w,c,other(s)).length)continue;
    if(w.nat[s].navy&&B.sail[c])for(const n in B.sail[c])if(!done.has(n)&&(w.at[n].own===s||armiesAt(w,n,s).length)){const v=cost[c]+15+.3*B.sail[c][n];if(cost[n]===undefined||v<cost[n]){cost[n]=v;from[n]=c;open.push(n)}}
    for(const[n,l]of B.near[c]){if(done.has(n))continue;const mine=w.at[n].own===s||armiesAt(w,n,s).length;if(!mine||w.at[n].siege&&w.at[n].siege.s!==s&&!(l.sea&&w.nat[s].navy))continue;
      const per=Math.min(l.rail&&w.at[n].own===s&&!w.broke[l.i]?1:99,l.river&&(w.nat[s].navy||w.at[n].own===s&&w.at[c].own===s)?.6:99,l.road?(l.hill?7:4.5)/Math.max(.75,wet(w)):99);if(per>50)continue;
      const v=cost[c]+per*l.mi;if(cost[n]===undefined||v<cost[n]){cost[n]=v;from[n]=c;open.push(n)}}}
  return{cost,from}}
export const FED=['Well supplied','Supply strained','Short of food','Starving'];
export function fed(w,a,L){const c=L.cost[a.at];if(c===undefined)return 3;const v=c*Math.max(1,a.k/80);const f=v<210?0:v<360?1:v<620?2:3;return f===3&&a.k<45?2:f} // small forces live off the country
export const trace=(L,k)=>{const o=[k];while(L.from[k]&&o.length<60)o.push(k=L.from[k]);return o};
export function breakRail(w,l,weeks){w.broke[l.i]=Math.max(w.broke[l.i]||0,weeks)}
export function mend(w){for(const i in w.broke)if(--w.broke[i]<=0)delete w.broke[i]}
export const strongholds=(w,s)=>Object.keys(B.places).filter(k=>w.at[k].own===s&&B.places[k].v>=3);
export const works=(w,k)=>clamp(Math.max(B.places[k].fort,w.at[k].dig||0),0,3);
// what the home guard of a town comes to, without anyone sending it men
export const guardOf=k=>.15+B.places[k].v**2*.13;
