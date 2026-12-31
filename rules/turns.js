// Turning points: a neutral state takes a side, a capital falls or comes back. Rules for the kind; names and words are in the war's data (neutral, capital).
// Each one tells the player what changed (a notice stops the clock) and may put a choice before him.
import{clamp,happens}from'./chance.js';
import{board,spot,say,other,armiesAt,miles,roads,coastalPlace}from'./board.js';
import{mood,tally,favor}from'./home.js';
import{sway,near}from'./abroad.js';
import{rate,last,fame}from'./people.js';
import{tell}from'./field.js';
// what a turning point is worth
export const T={near:120,warm:8, // miles around a fallen capital where people lose heart, and months for which the world remembers
  lost:{mood:-6.5,trend:-3,favor:-4,house:-13,price:1.1,kit:.035,spirit:-.07,recruits:.25,states:-7},won:{mood:6.5,trend:4,kit:.03,spirit:.06,house:8}};
// say it on the player's own screen. fx: [side it helps, words]
export function notice(w,n){if(w.me)(w.notices??=[]).push(n)}
// what waits to be shown or asked, in order
export function follow(w){if(!w.me){w.asks=[];return}if(w.notices?.length)w.stop={type:'notice',...w.notices.shift()};else if(w.asks?.length&&!w.over)w.stop={type:'event',...w.asks[0]};return w.stop}
// by: the side that marched in first, or null if the state chose for itself
export function endNeutrality(w,by,k){if(!w.neutral)return;const st=k?spot(k).st:Object.keys(w.st).find(s=>w.st[s].side==='N'),D=w.data.neutral?.[st]||{lean:other(by||'U'),men:{U:0,C:0},near:[]},to=by?other(by):D.lean,from=other(to),S=w.st[st],fx=[];w.neutral=0;
  for(const n in board().places)if(w.at[n].own==='N')w.at[n].own=to;S.side=to;tally(w,to);const a=D.men[to]*(by?1.3:1),b=D.men[from]*(by?.6:1);w.nat[to].depot+=a;w.nat[from].depot+=b;S.stir=0;
  const N=w.data.sides,name=w.data.states[st].name;fx.push([to,`${name} joins ${N[to].short}. Its towns and its ${Math.round(S.pool)},000 men of fighting age are now open to ${N[to].adj} recruiters.`],[to,`About ${Math.round(a)},000 men enlist for ${N[to].short} at once, and about ${Math.round(b)},000 slip away to ${N[from].short}.`]);
  if(by){mood(w,st&&to,8,'Our soil was entered',st);mood(w,to,2,'A neutral state turned to our side');mood(w,by,-2,'Neutral ground was entered first by our army');for(const s of D.near)if(w.st[s])mood(w,w.st[s].side,w.st[s].side===by?-5:3,name+' was entered',s);
    for(const p in w.pow)if(w.pow[p].canRecognize)sway(w,p,by===w.sailor?4:-4,'The march into '+name);w.nat[by].house=clamp(w.nat[by].house-4,0,100);
    fx.push([to,`${N[by].adj} troops came first, so ${N[by].short} takes the blame: at home, in the border states and in Europe.`])}
  else{mood(w,to,2.5,name+' chose our side');mood(w,from,-1.5,name+' chose the other side')}
  fx.push([null,`The way through ${name} is open. Armies of either side can march and be supplied there.`]);
  const head=by?`${N[by].adj} troops enter ${name}`:`${name} chooses ${N[to].short}`,text=by?`They are at ${say(k)}. ${D.entered||''}`:D.chose;tell(w,'*','state',`${head}. ${text}`,k||D.at,1);notice(w,{kind:'neutral',head,text,fx,at:k||D.at,good:to})}
// a government loses the city it sits in
export function capitalFalls(w,s,k,a){const by=a.s,N=w.nat[s],E=w.nat[by],L=T.lost,G=T.won,D=w.data,adj=D.sides[s].adj,first=!N.seatLost,m=first?1:.35,fx=[],name=say(k);
  const l=Object.keys(board().places).filter(n=>w.at[n].own===s&&spot(n).own===s&&spot(n).v>=2&&!armiesAt(w,n,by).length).sort((x,y)=>score(w,y,s,k)-score(w,x,s,k));N.seat=l[0]||null;N.seatLost=(N.seatLost||0)+1;N.fellAt=w.t;
  mood(w,s,L.mood*m,`${name} has fallen`);mood(w,by,G.mood*m,`We took ${name}`);N.trend+=L.trend*m;E.trend+=G.trend*m;N.fav=clamp(N.fav+L.favor,0,9);N.house=clamp(N.house+L.house*m,0,100);E.house=clamp(E.house+G.house*m,0,100);
  const gone=N.depot*L.recruits;N.depot-=gone;N.price*=L.price;N.kit=Math.max(.5,N.kit-L.kit);E.kit+=G.kit*m;
  for(const x of w.A)x.m=clamp(x.m+(x.s===s?L.spirit:G.spirit)*m,.05,1);
  const round=[...new Set(Object.keys(board().places).filter(n=>miles(n,k)<T.near).map(n=>spot(n).st))].filter(q=>w.st[q]?.side===s&&(w.st[q].touchy||1)>=.85);for(const q of round)mood(w,s,L.states*m,`${name} has fallen`,q);
  for(const p in w.pow)if(w.pow[p].canRecognize)sway(w,p,(s===w.sailor?17:-13)*m,`The fall of ${name}`);
  const blame=w.A.filter(x=>x.s===s&&x.g&&x!==a).sort((x,y)=>miles(x.at,k)-miles(y.at,k))[0];if(blame&&miles(blame.at,k)<200){rate(w,blame.g,'press',-1,`${name} was lost`,'loss');rate(w,blame.g,'capital',-1.2,`${name} was lost`,'loss')}if(a.g){rate(w,a.g,'press',1.2,`Took ${name}`,'win');rate(w,a.g,'army',.6,`Took ${name}`,'win');w.P[a.g].rank=Math.max(w.P[a.g].rank,2)}
  fx.push([by,N.seat?`The ${adj} government has fled to ${say(N.seat)}.`:`The ${adj} government has no city left to sit in.`],[by,`Every ${adj} state is shaken${round.length?', most of all '+list(round.map(q=>D.states[q].name)):''}. The money markets have dropped, and Congress is in an uproar.`]);
  if(gone>1)fx.push([by,`About ${Math.round(gone)},000 ${adj} recruits have gone home, and arms and stores were left behind.`]);if(blame&&miles(blame.at,k)<200)fx.push([by,`${last(w,blame.g)} is blamed for not saving the city.`]);
  fx.push([by,s===w.sailor?'London and Paris are asking whether the war is over. Recognition of the other side is far likelier for some months.':'In London and Paris nobody speaks of recognition for the present.'],[by,`${D.sides[s].short[0].toUpperCase()+D.sides[s].short.slice(1)} would sign a peace more readily now than before.`]);
  const head=`${name} has fallen`,text=(D.capital?.[s]||'').replace('{who}',a.g?last(w,a.g):'The enemy');tell(w,'*','capital',`${head}. ${N.seat?`The ${adj} government has fled to ${say(N.seat)}.`:`The ${adj} government has no city left to sit in.`}`,k,1);notice(w,{kind:'capital',head,text,fx,at:k,good:by});
  const Q=D.capital?.asks;if(Q)for(const[q,x]of[['lost',s],['taken',by]]){if(w.me===x)(w.asks??=[]).push({...Q[q],id:q,at:k,by:x,title:Q[q].title.replace('{k}',name),text:Q[q].text.replace('{k}',name)});else D.answers[q](w,w.tools(),happens('politics',.5)?Q[q].opts[0][2]:Q[q].opts[2][2],{at:k,by:x})}}
// a government on the run looks for a large town inland, on a railroad, well away from the enemy but not at the far end of the country
const score=(w,n,s,k)=>spot(n).v*20+Math.min(200,...w.A.filter(a=>a.s!==s).map(a=>miles(n,a.at)))*.7-miles(k,n)*.5-(w.nat[other(s)].navy&&coastalPlace(n)?90:0)+Math.min(4,roads(n).filter(q=>q[1].rail&&w.at[q[0]].own===s).length)*12;
const list=l=>l.length<2?l[0]:l.slice(0,-1).join(', ')+' and '+l.at(-1);
// and takes it back
export function capitalBack(w,s,k){const N=w.nat[s],D=w.data.sides;N.seat=k;mood(w,s,5,`${say(k)} is ours again`);mood(w,other(s),-3,`${say(k)} was lost again`);N.trend+=2;for(const p in w.pow)if(w.pow[p].canRecognize)sway(w,p,s===w.sailor?-9:7,`${say(k)} was retaken`);const head=`${say(k)} is retaken`,text=`The ${D[s].adj} government is going home.`;tell(w,'*','capital',`${head}. ${text}`,k,1);
  notice(w,{kind:'capital',head,text,at:k,good:s,fx:[[s,'Spirits have risen in every state, and Europe has taken note.']]})}
// how much a fallen capital still weighs at the peace table and in foreign cabinets, 1 to 0
export const shock=(w,s)=>{const N=w.nat[s];return N.fellAt===undefined||N.seat===w.data.sides[s].seat?0:clamp(1-(w.t-N.fellAt)/T.warm,0,1)};
