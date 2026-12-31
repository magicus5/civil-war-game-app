// What the men around the table say about an order. They judge from what they can know, so they can be wrong; after a battle their words are remembered.
import{spot,say,roads,link,other,armiesAt,lines,route,miles,wet,works,feed,lasts,reach,watched}from'./board.js';
import{odds,guess,worth}from'./mind.js';
import{strong}from'./battle.js';
import{way,reachOf,paceOf,num,feeOf,men}from'./field.js';
import{who,last,fame}from'./people.js';
import{happens,draw,clamp,curve}from'./chance.js';
export const HOW={careful:['Attack if the ground is fair','He will look first, and draw back from a strong position.'],turn:['March around them','Slower. If it works, they must leave or fight at a disadvantage.'],storm:['Attack whatever you find','No time lost, and no way out if it is a trap.']};
// facts an order runs into. Each has a weight: how much it worries a cautious man.
export function facts(w,a,to,how){const o=other(a.s),r=way(w,a,to),F=[];if(!r)return null;const q=odds(w,a,to),D=q.D,L=lines(w,a.s),p=spot(to);
  let c=L.cost[to];if(c===undefined)c=Math.min(900,...roads(to).map(([n,l])=>(L.cost[n]??900)+(l.sea&&w.nat[a.s].navy?40:l.road?l.mi*4.5:900)));
  const by=r.path.slice(0,-1).map(q=>watched(w,q.to,a.s,a.k)).find(Boolean);if(by&&!D.includes(by))F.push(['past',.5,by.g]);
  if(D.length){const est=D.reduce((n,d)=>n+guess(w,d),0);F.push(['odds',q.r,est]);if(Math.max(...D.map(d=>d.dug||0))>2||works(w,to)>=2)F.push(['works',.5]);if(D.some(d=>d.worn>.3))F.push(['tiredfoe',-.45])}
  else if(w.at[to].own===o&&w.at[to].gar>1.5)F.push(['garrison',q.r<.8?.6:.05,w.at[to].gar]);
  // going back to our own ground, away from the enemy, asks little of tired men, and may be the wise thing
  const own=w.at[to].own===a.s&&!D.length,gap=k=>Math.min(999,...w.A.filter(x=>x.s===o).map(x=>miles(x.at,k))),press=w.A.filter(x=>x.s===o&&miles(x.at,a.at)<62).reduce((n,x)=>n+guess(w,x),0),back=own&&press>1&&gap(to)>gap(a.at)+8,wise=back&&(press>a.k*1.35||a.worn>.25);
  if(wise)F.push(['wise',-.5]);if(a.worn>.25&&!back)F.push(['worn',a.worn*(own?.8:2.1)]);if(a.worn>.25&&D.some(d=>d.worn>.25))F.push(['both',.45]);if(a.q<.45&&D.length)F.push(['green',(.47-a.q)*3]);
  const E=feed(w,a,L,to);if(E.f>=2)F.push(['hungry',E.f>2?.95:.62]);else if(E.land&&lasts(w,to,a.s,E.men)<5)F.push(['bareland',.3]);if(wet(w)<.7&&r.by.includes('road')&&r.days>4)F.push(['mud',.3]);if(r.path.at(-1)&&link(r.path.at(-1).from,to)?.x&&D.length)F.push(['river',.25]);
  const here=a.at,threat=w.A.filter(x=>x.s===o&&miles(x.at,here)<62).reduce((n,x)=>n+guess(w,x),0),left=w.A.filter(x=>x!==a&&x.s===a.s&&x.at===here&&!x.goal).reduce((n,x)=>n+x.k,0)+w.at[here].gar*1.6;
  if(threat>left*1.2&&(spot(here).v>=2||w.nat[a.s].seat&&miles(here,w.nat[a.s].seat)<45)&&!(D.length&&miles(here,to)<62&&D.reduce((n,d)=>n+d.k,0)>threat*.55))F.push(['bare',back?(w.nat[a.s].seat===here?.5:spot(here).v>=4?.3:.05):.55,w.nat[a.s].seat&&miles(here,w.nat[a.s].seat)<45?w.nat[a.s].seat:here]);
  if(w.at[to].own==='N')F.push(['neutral',.5]);
  return{r,q,F,D,cost:c,eat:E}}
let name=g=>g;
const WORDS={
 wise:()=>'That is the right thing. We cannot stand here against them as we are.', odds:(x,est)=>x>.7?`They have perhaps ${num(est)}. We are much the stronger.`:x>.25?`They have perhaps ${num(est)}. The odds favor us.`:x>-.12?`They have perhaps ${num(est)}, and the ground. It could go either way.`:`They have perhaps ${num(est)} and good ground. We would be thrown back.`,
 works:()=>'They have had time to dig.',tiredfoe:()=>'They have not recovered from their last fight. This is the time.',garrison:(x,g)=>x>.3?`The garrison is about ${num(g)}, behind walls. Expect a siege.`:'The garrison cannot hold for long.',
 worn:()=>'The men are worn out. Brigades are led by captains. Give them rest first.',both:()=>'Both armies are wrecks. Another battle now would kill thousands and settle nothing.',green:()=>'The men are new. They can hold a line, but I would not ask them to storm one.',hungry:x=>x>.8?'We could not feed the army there.':'Wagons would have to carry every biscuit. We could not stay long.',past:(x,g)=>`We would be marching past ${g?name(g):'an enemy army'}, with him on our road home.`,bareland:()=>'The farms there will feed us for a few weeks and no more.',mud:()=>'The roads are mud. Guns will sink to the axles.',river:()=>'We must cross a river in their faces.',
 bare:(x,k)=>`That leaves ${say(k)} open, with the enemy close by.`,neutral:()=>'That state is neutral. The side that enters first will be blamed.'};
const SAME=['He is right. I would not do it.','I have the same doubts.','I say the same.'];const GOOD=['I can start at once.','I see nothing against it.','The army is ready.'],EASY=['The road is open.','There is nobody there to stop us.'];
// each voice: {g, word, text, x}. word is Agrees, Warns or Objects.
export function counsel(w,a,to,how){const f=facts(w,a,to,how);if(!f)return null;name=g=>last(w,g);const out=[],voice=(g,bold,first)=>{let x=0,pick=[];for(const[k,v,n]of f.F){const eff=k==='odds'?clamp((.28-v)*1.5,-.7,1.3):v;const fear=eff>0?eff*(1.45-bold):eff*(.6+bold*.6);x+=fear;pick.push([k,v,n,fear])}
    if(how==='storm'&&f.D.length)x+=.35*(1.2-bold);if(how==='turn'&&f.D.length)x-=.08;
    pick.sort((p,q)=>q[3]-p[3]);const word=x>.98?'Objects':x>.42?'Warns':'Agrees';const l=word==='Agrees'?(pick.filter(p=>p[3]<=.12||p[0]==='odds')):pick.filter(p=>p[3]>.1);const used=l.slice(0,first?2:1).filter(p=>!out.some(o=>o.keys.includes(p[0]))||first);
    const text=used.map(p=>WORDS[p[0]](p[1],p[2])).join(' ')||(word!=='Agrees'?SAME[(g||'').length%3]:(f.D.length?GOOD:EASY)[(g||'').length%2]);out.push({g,word,text,x,keys:used.map(p=>p[0])})};
  const p=who(w,a.g);voice(a.g,p?.bold??.5,1);for(const g of a.staff.slice(0,2)){const q=who(w,g);voice(g,q.bold)}
  return{...f,say:out,x:out[0].x}}
// the president has heard the objection. What does the general do?
export function insist(w,a){const p=who(w,a.g);a.warned=1;const r=draw('temper');if(r<.05+(p.rep.capital<-.5?.05:0)+((p.tr||[]).includes('quarrel')?.04:0))return'resigns';if(r<.5){a.half=1;return'half'}return'obeys'}
// an idea of his own, if he has a good one
export function idea(w,a){const p=who(w,a.g);if(!p||a.goal||a.worn>.35||a.sup>1||w.at[a.at].siege)return null;let b=null,bv=2.2;const R=reachOf(w,a);
  for(const k in R){if(R[k]>17||miles(a.at,k)>130||w.region(k)!==a.zone||w.at[k].own!==other(a.s)&&!armiesAt(w,k,other(a.s)).length||w.at[k].own==='N')continue;const q=odds(w,a,k),need=.32-(p.bold-.5)*.6;if(q.r<need)continue;const f=facts(w,a,k);if(!f||f.F.some(x=>x[0]==='bare'&&x[1]>.5&&f.q.r<1||x[0]==='past'||x[0]==='hungry'&&x[1]>.8))continue;const v=worth(w,a.s,k)-R[k]*.16+(q.D.length?1.5:0);if(v>bv){bv=v;b={to:k,q,days:R[k]}}}
  return b}
// or, with too many of the enemy close by, a place to fall back to
export function fallback(w,a){if(a.goal||a.leg||!a.g||w.at[a.at].siege||w.nat[a.s].seat===a.at)return null;const o=other(a.s),foe=k=>w.A.filter(x=>x.s===o&&miles(x.at,k)<62).reduce((n,x)=>n+guess(w,x),0),here=armiesAt(w,a.at,a.s).reduce((n,x)=>n+x.k,0)+w.at[a.at].gar*(.6+.4*works(w,a.at)),e=foe(a.at);if(e<8||e<here*(a.worn>.3?1.25:1.7+(who(w,a.g)?.bold??.5)*1.9))return null;
  const L=lines(w,a.s),R=reachOf(w,a),l=Object.keys(R).filter(k=>k!==a.at&&R[k]<13&&w.at[k].own===a.s&&!armiesAt(w,k,o).length&&foe(k)<e*.6&&feed(w,a,L,k).f<2);const v=k=>foe(k)*.6+R[k]*1.2-spot(k).v*2-armiesAt(w,k,a.s).length*4-works(w,k)*2;const to=l.sort((x,y)=>v(x)-v(y))[0];return to?{to,back:1,e,q:{r:9,D:[]},days:R[to]}:null}

// How an army would eat at k, in words, with what it costs. bad: the player should be told before it happens.
export function larder(w,a,k=a.at,L=lines(w,a.s)){const E=feed(w,a,L,k),lose=men(a.k*feeOf(w,a.s,E.f)),wk=E.land?lasts(w,k,a.s,E.men):0;
  const word=E.f===0?'Well supplied':E.f===1?(E.land?'Living off the country':'Supply strained'):E.f===2?'Short of food':'Starving';
  const text=E.f===0?'Food and powder come up from home.':E.f===1&&E.land?`The farms around ${say(k)} can feed about ${num(E.cap)} men now. They will last him ${wk>=20?'for months':wk<2?'only days':'about '+wk+' weeks'}, longer if he moves on. Recruits cannot reach him.`:E.f===1?'Wagons bring enough, slowly. Tired men recover more slowly here.'
    :`${E.cap!==undefined?`The farms around ${say(k)} can feed only about ${num(E.cap)} of the ${num(E.men)} men there. `:''}He would lose about ${lose} men a week to hunger, sickness and desertion. They fight at ${E.f===2?'four fifths':'little more than half'} of their strength, march slower, and get no rest.`;
  return{...E,word,text,wk,lose,bad:E.f>=2}}
// the nearest places where he would eat well enough
export function larders(w,a,n=2){const L=lines(w,a.s),R=reachOf(w,a);return Object.keys(R).filter(k=>k!==a.at&&R[k]<30&&w.at[k].own===a.s&&!armiesAt(w,k,other(a.s)).length&&feed(w,a,L,k).f<2).sort((x,y)=>R[x]-R[y]).slice(0,n).map(k=>({k,days:R[k]}))}
