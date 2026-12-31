// The war as a whole: how it begins, the clock, and how it ends. See docs/rules-contract.md.
import{draw,happens,clamp,between,swing,curve,total}from'./chance.js';
import{board,setBoard,spot,say,other,armiesAt,month,guardOf,miles,link as link2}from'./board.js';
import{day,week,contact,raise,tell,army,pursue,halt}from'./field.js';
import{monthPeople,rate,talent,fame,succeed,free,the}from'./people.js';
import{monthHome,mood,tally,ledger,vote,rival,field,under,favor}from'./home.js';
import{monthAbroad,sway,near,offer,position,outlook,weigh}from'./abroad.js';
import{think,replan}from'./mind.js';
import{seat,monthDesks}from'./staff.js';
import{endNeutrality,follow,shock}from'./turns.js';
export const NAMES='January February March April May June July August September October November December'.split(' ');
export const dateOf=t=>NAMES[(t+5)%12]+' '+(1861+Math.floor((t+5)/12));
export function begin(data,cast,cabinet,me){const w={v:1,me,t:0,day:0,phase:'plan',data,sailor:'U',neutral:1,at:{},broke:{},A:[],P:{},st:{},pow:{},nat:{},q:[],news:[],battles:[],done:{},decided:{},deal:42,direct:'main',ids:0,story:[]};link(w);
  for(const k in board().places){const p=board().places[k];w.at[k]={own:p.own,gar:guardOf(k)}}for(const s in data.start.take)for(const k of data.start.take[s])w.at[k].own=s;for(const s in data.start.gar)for(const k in data.start.gar[s])w.at[k].gar+=data.start.gar[s][k];
  for(const k in data.states){const s=data.states[k];w.st[k]={side:s.side,home:s.home,all:s.all,pool:s.all*(s.home==='C'?.82:.52)*({MO:.6,MD:.65,KY:.6,TN:.85,VA:.9}[k]||1),wear:s.wear,touchy:s.touchy,led:[]}}
  for(const c of cast){const[f,m,o]=talent(c);w.P[c.key]={name:c.name,side:c.side,home:c.home,rank:c.rank,since:c.since,fight:clamp(c.fight+f,1,9.3),move:clamp(c.move+m,1,9.3),org:clamp(c.org+o,1,9.3),bold:clamp(c.bold+swing('talent',.08),.03,.99),tr:c.tr,rep:{press:c.rep[0],army:c.rep[1],capital:c.rep[2]},near:c.near,cav:c.cav?1:0,indoor:c.indoor?1:0,old:c.old?1:0,known:.12,at:'bench',led:[],wins:0}}
  for(const p in data.powers){const q=data.powers[p];w.pow[p]={tilt:q.tilt+swing('abroad',3),rest:q.rest,mills:q.mills,canRecognize:q.canRecognize,waits:q.waits,cotton:0,led:[]}}
  const cab=s=>Object.fromEntries(Object.entries(cabinet[s]).map(([o,l])=>[o,{...l[0],from:0}]));w.bench={};for(const s of['U','C'])w.bench[s]=Object.fromEntries(Object.entries(cabinet[s]).map(([o,l])=>[o,l.slice(1).map(m=>({...m}))]));
  const base=s=>({seat:data.sides[s].seat,leader:data.sides[s].leader,fav:3,will:60,lost:{men:0,sick:0,m:0},recent:0,trend:0,depot:4,keep:0,price:1,war:2,tax:1,print:2,house:62,draft:0,cab:cab(s),led:[],all:0});
  w.nat={U:{...base('U'),navy:1,kit:.93,horse:.52,ships:42,build:2,watch:{na:2,sa:2,eg:1,wg:2}},C:{...base('C'),kit:.89,horse:.8,runners:.7,cotton:1,risk:{na:2,sa:2,eg:2,wg:2}}};
  for(const s of['U','C']){for(const k in w.st)if(w.st[k].side===s)w.nat[s].all+=w.st[k].all;tally(w,s)}
  for(const[n,s,g,at,k,q,staff]of data.start.armies){const a=raise(w,s,at,k,null,n,q);a.g=g;w.P[g].at='army';a.staff=staff?staff.split(' '):[];for(const x of a.staff)w.P[x].at='army';a.stance=w.P[g].bold>.74?'strike':'hold'}
  for(const s of['U','C'])for(const d in data.start.desk[s])seat(w,s,d,data.start.desk[s][d]);
  tell(w,'*','start','The war has begun.');for(const s of['U','C'])if(s!==me)think(w,s);return w}
// what a saved war leaves out, put back
export function link(w){Object.defineProperty(w,'region',{enumerable:false,configurable:true,value:k=>{const p=spot(k);return p.at[1]>-81.6?'E':['MO','AR','TX','KS'].includes(p.st)||p.at[1]<-91.5?'T':'W'}});Object.defineProperty(w,'stateAt',{enumerable:false,configurable:true,value:k=>spot(k).st});Object.defineProperty(w,'scare',{enumerable:false,configurable:true,value:s=>{const k=w.nat[s].seat;if(!k)return false;const f=(o,r)=>w.A.filter(a=>a.s===o&&miles(a.at,k)<r).reduce((n,a)=>n+a.k,0),e=f(other(s),55);return e>12&&e>(f(s,35)+w.at[k].gar)*.9}});Object.defineProperty(w,'tools',{enumerable:false,configurable:true,value:()=>tools(w)});return w}
export const pack=w=>JSON.stringify(w,(k,v)=>k==='data'?undefined:typeof v==='number'?Math.round(v*1000)/1000:v);
export const unpack=(s,data)=>{const w=JSON.parse(s);w.data=data;for(const s of['U','C'])w.nat[s].desk??={};return link(w)};
// ---- the clock. Returns when a day has passed, or something needs an answer (w.stop), or the month is over (w.phase is 'plan').
export function start(w){w.phase='run';w.day=0;w.q=[];w.news=[];w.shift=0;for(const b of w.battles){delete b.why;delete b.ground;delete b.learned}for(const a of w.A)a.runs=0;w.from=Object.fromEntries(['U','C'].map(s=>[s,{will:w.nat[s].will,price:w.nat[s].price,men:under(w,s)}]))}
export function tick(w){if(w.stop||w.over||w.phase!=='run')return;if(w.me&&(w.notices?.length||w.asks?.length)){follow(w);return}
  if(w.q.length){const c=w.q.shift();contact(w,c);return}
  if(w.shift){w.shift=0;const b=w.last;for(const s of['U','C'])if(s!==w.me&&w.day<26)replan(w,s,b)}
  if(w.day>=28){close(w);return}
  day(w);w.day++;if(w.day%7===0)w.late=1;
  if(w.late&&!w.q.length){w.late=0;week(w);if(w.day<28&&(!w.me||w.day%14===0))for(const s of['U','C'])if(s!==w.me)replan(w,s,null)}
  if(w.me&&!w.stop&&!w.q.length){gone(w);if(!w.stop)alarm(w);if(!w.stop)taken(w)}}
// an army sent against an enemy who has since moved: go on, follow, or stop?
function gone(w){if(w.day>26)return;for(const a of w.A){const g=a.goal;if(a.s===w.me&&a.chasing&&!g){const e=army(w,a.chasing);a.chasing=null;if(e&&!w.at[a.at].siege&&(a.runs||0)<4&&(e.at!==a.at||e.leg)&&e.k>1&&miles(e.at,a.at)<120&&!(a.beat>=w.t*28+w.day-3)){w.stop={type:'chase',at:a.at,to:e.at,a:a.id,e:e.id,why:'gone'};return}}if(a.s!==w.me||!g?.foe||g.chase||g.asked)continue;const e=army(w,g.foe);if(e&&e.at===g.to&&!e.leg||armiesAt(w,g.to,other(a.s)).length)continue;g.asked=1;if(!e||miles(e.at,g.to)>120||miles(e.at,a.at)>140)continue;w.stop={type:'chase',at:g.to,to:e.at,a:a.id,e:e.id,why:'gone'};return}}
// a town that matters has fallen, and the men who took it stand idle
function taken(w){if(w.day>23)return;for(const n of w.news)if(!n.seen&&n.kind==='city'&&n.at){n.seen=1;if(w.A.some(a=>a.s===w.me&&miles(a.at,n.at)<120)){w.stop={type:'after',at:n.at,news:n.text};return}}}
// the player is woken when an enemy army comes close to a city that matters and new orders could still help
function alarm(w){if(w.day>25)return;for(const k in board().places){const p=spot(k);if(w.at[k].own!==w.me||p.v<4&&w.nat[w.me].seat!==k&&!w.data.ports[k]||w.warned?.[k]===w.t)continue;const f=w.A.find(a=>a.s!==w.me&&(a.leg?a.leg.to===k||a.goal?.to===k&&miles(a.at,k)<70:0)&&!a.leg.pass&&a.k>(p.v<4?2:6)&&(p.v>=4||w.nat[w.me].seat===k||a.leg?.m==='water'));if(f){const sea=f.leg?.m==='water'&&(link2(f.leg.from??f.at,k)?.sea?1:2);(w.warned??={})[k]=w.t;const have=w.A.filter(a=>a.s===w.me&&a.at===k);if(have.reduce((n,a)=>n+a.k,0)>f.k*1.2)continue;w.stop={type:'alarm',at:k,k:Math.round(f.k*between('scouts',.8,1.3)),from:f.at,sea};return}}
  // or close to one of his own armies that is too weak to stand
  for(const a of w.A){if(w.stop||a.s!==w.me||a.leg||a.told===w.t||w.at[a.at].siege)continue;const f=w.A.filter(x=>x.s!==w.me&&(x.leg?.to===a.at&&!x.leg.pass)),k=f.reduce((n,x)=>n+x.k,0),here=armiesAt(w,a.at,w.me).reduce((n,x)=>n+x.k,0);if(!f.length||k<here*.9||k<5)continue;a.told=w.t;w.stop={type:'alarm',at:a.at,k:Math.round(k*between('scouts',.8,1.3)),from:f[0].at,army:a.id,sea:f[0].leg.m==='water'&&(link2(f[0].leg.from??f[0].at,a.at)?.sea?1:2)}}}
export function answer(w,v){const s=w.stop;w.stop=null;if(!s)return;
  if(s.type==='alarm')w.stop={type:'after',at:s.at,alarm:1};
  else if(s.type==='chase'){const a=army(w,s.a),e=army(w,s.e);if(v==='press'&&a&&e){pursue(w,a,e)}else if(v==='halt'&&a){if(!a.leg)halt(a);else{a.goal={to:a.leg.to,how:'careful'};a.path=[]}}else if(v==='other')w.stop={type:'after',at:s.at}}
  else if(s.type==='battle'){contact(w,s.c,v)}
  else if(s.type==='report'){if(w.day<26&&w.A.some(a=>a.s===w.me))w.stop={type:'after',at:s.b.at,b:s.b}}
  else if(s.type==='event'){if(w.data.answers[s.id])w.data.answers[s.id](w,tools(w),v,s);w.asks=(w.asks||[]).slice(1);on(w,s)}
  else if(s.type==='notice')on(w,s)}
// the next thing to be shown, or new orders if the month is still running
function on(w,s){if(!follow(w)&&w.phase==='run'&&w.day<26&&!w.over)w.stop={type:'after',at:s.at||w.nat[w.me].seat||w.A.find(a=>a.s===w.me)?.at,turn:1}}
export{follow}
// ---- month's end
function tools(w){const x={mood:(s,d,why)=>mood(w,s,d,why),state:(s,k,d,why)=>w.st[k].side===s&&mood(w,s,d,why,k),sway:(p,d,why)=>sway(w,p,d,why),near:(d,why)=>near(w,d,why),house:(s,d)=>{w.nat[s].house=clamp(w.nat[s].house+d,0,100)},chance:p=>happens('story',p),pick:l=>l[Math.floor(draw('story')*l.length)],seat:s=>w.nat[s].seat?say(w.nat[s].seat):'the capital',stateName:k=>w.data.states[k].name,
    worst:s=>Object.keys(w.st).filter(k=>w.st[k].side===s).sort((a,b)=>w.st[b].wear-w.st[a].wear)[0],tell:(s,head,text,at)=>w.news.push({t:w.t,wk:4,s,kind:'story',head,text,at:at||null}),drain:n=>{w.nat.C.depot=Math.max(0,w.nat.C.depot-n)},thin:(s,f)=>{for(const a of w.A)if(a.s===s)a.k*=1-f},lift:(s,d)=>{for(const a of w.A)if(a.s===s)a.m=clamp(a.m+d,.05,1)},pull:(s,n)=>{const a=w.A.filter(a=>a.s===s).sort((p,q)=>q.k-p.k)[0];if(a)a.k=Math.max(1,a.k-n)},ask:q=>{(w.asks??=[]).push(q)},
    the:n=>the(n),choose:()=>endNeutrality(w,null),arms:(s,n)=>{w.nat[s].depot=Math.max(0,w.nat[s].depot+n)},rate:(g,ax,d,why)=>rate(w,g,ax,d,why)};return x}
export function decide(w,s,id,i){const d=w.data.decisions.find(d=>d.id===id),o=d.opts[i];if(w.decided[id]&&w.decided[id].i===i)return;o.go(w,tools(w));w.decided[id]={i,t:w.t,stay:o.stay?1:0};w.story.push({t:w.t,s,text:d.title+': '+o.l.toLowerCase()+'.'})}
export const openDecisions=(w,s)=>w.data.decisions.filter(d=>d.side===s&&(!w.decided[d.id]||w.decided[d.id].stay)&&d.when(w));
function close(w){for(const s of['U','C'])monthDesks(w,s);monthHome(w);monthAbroad(w,tell);monthPeople(w,(s,k,t)=>tell(w,s,k,t));
  // a man away from the wars too long is asked for by nobody; an unlucky one is asked for by the legislature
  for(const a of w.A){const p=w.P[a.g];if(p&&p.rep.capital<-1.5&&p.rep.press<0&&happens('politics',.3)){tell(w,a.s,'politics',`Members of the legislature demand that ${p.name} be removed.`);mood(w,a.s,-.7,'Demands to remove '+p.name)}}
  const x=tools(w);for(const e of w.data.events){const d=w.done[e.id];if(d!==undefined&&(!e.again||w.t-d<e.again))continue;if(e.when(w)&&happens('story',e.p)){w.done[e.id]=w.t;e.go(w,x)}}
  // the spring after a year's enlistments: the choice cannot wait forever
  for(const d of w.data.decisions)if(d.late&&w.t>=d.late.t&&!w.decided[d.id]&&d.when(w))decide(w,d.side,d.id,d.late.opt);
  if(w.t===1)for(const a of w.A)if(a.s==='U'&&a.q<.4&&a.k>9){a.k*=.8;}
  if(w.t===1)tell(w,'U','men','The three months’ men are going home. The new regiments have signed for three years.');
  polls(w);for(const s of['U','C'])if(w.nat[s].fav>=0){const N=w.nat[s];for(const o in N.cab)if(N.cab[o].from+14<w.t&&happens('politics',.012)){const m=w.bench[s][o].find(m=>m.since<=w.t&&m.name!==N.cab[o].name);if(m){tell(w,s,'politics',`${N.cab[o].name} has resigned.`);w.bench[s][o]=w.bench[s][o].filter(q=>q!==m);N.cab[o]={...m,from:w.t}}}}
  for(const n of w.news)if(n.big||n.kind==='story')w.story.push({t:w.t,s:n.s,text:n.head||n.text,b:n.kind==='battle'?1:0});if(w.story.length>260)w.story.splice(0,w.story.length-260);
  w.past=(w.past||[]).concat({t:w.t,U:[w.nat.U.will,under(w,'U')],C:[w.nat.C.will,under(w,'C')]});
  finish(w);w.t++;w.phase='plan';w.day=0;w.lastNews=w.news;if(!w.over){for(const s of['U','C'])if(s!==w.me)think(w,s)}follow(w)}
function polls(w){const m=month(w),y=1861+Math.floor((w.t+5)/12);if(m!==10)return;
  if(y===1862||y===1866){const N=w.nat.U,V=vote(w,'U',{name:'the opposition',peace:.5});N.house=clamp(N.house+(V.x>0?4:-14),0,100);w.elect={t:w.t,kind:'mid',V};tell(w,'*','vote',V.x>0?`The president’s party has held the House in the fall elections, with ${Math.round(V.share)} percent of the vote.`:`The opposition has gained heavily in the fall elections. Governors and congressmen friendly to the war have lost their places.`,null,1)}
  if(y===1863){const N=w.nat.C,V=vote(w,'C',{name:'critics',peace:.3});N.house=clamp(N.house+(V.x>0?2:-12),0,100);tell(w,'*','vote',V.x>0?'Elections in the South have returned most friends of the government.':'Elections in the South have sent many critics of the government to Congress.',null,1)}
  if(y===1864||y===1868){const N=w.nat.U,R=rival(w,'U'),V=vote(w,'U',R);w.elect={t:w.t,kind:'president',V,R,old:N.leader};if(V.won){tell(w,'*','vote',`${N.leader} is re-elected over ${R.name}, with ${Math.round(V.share)} percent of the vote.`,null,1);mood(w,'U',5,'The election');mood(w,'C',-6,'The enemy’s election');N.house=clamp(N.house+10,0,100)}
    else{tell(w,'*','vote',`${R.name} has defeated ${N.leader}. He takes office in March.`,null,1);w.next={name:R.name,peace:R.peace,t:w.t+4};mood(w,'C',6,'The enemy’s election')}}}
function finish(w){const U=w.nat.U,C=w.nat.C;
  if(w.next&&w.t>=w.next.t){U.leader=w.next.name;U.house=55;w.newMan={t:w.t,peace:w.next.peace};mood(w,'U',4,'A new president');tell(w,'*','vote',`${w.next.name} has taken the oath of office.`,null,1);w.next=null;
    if(w.me!=='U'&&happens('peace',w.newMan.peace*(C.will>34?.85:.4)))w.over={how:'talks',by:'U',t:w.t}}
  const homes=s=>Object.keys(board().places).filter(k=>spot(k).own===s&&spot(k).v>=3),kept=s=>homes(s).filter(k=>w.at[k].own===s).length;
  const lose=(s,why)=>{w.over={how:'defeat',loser:s,why,t:w.t}};
  if(w.over)return;const cf=field(w,'C'),uf=field(w,'U');
  if(kept('C')<=4||!C.seat&&w.t>3)lose('C','land');else if(cf<22&&w.t>14)lose('C','men');else if(C.will<13&&w.t>17&&happens('peace',.22))lose('C','will');
  else if(U.will<13&&w.t>17&&happens('peace',.22))lose('U','will');else if(kept('U')<=7)lose('U','land');else if(uf<25&&w.t>14)lose('U','men');
  else if(w.t>=95)w.over={how:'worn',t:w.t};
  // the computer may offer terms when it is losing heart
  if(!w.over&&w.me&&w.t>10&&!(w.talked>w.t-5)){const o=other(w.me);if(w.nat[o].will<30&&happens('peace',.25)){w.talked=w.t;(w.asks??=[]).push({id:'talks',from:o,title:'An offer to talk',text:`Two men have come through the lines under a white flag. They say that ${w.data.sides[o].short} would like to know your terms.`,opts:[['Open the peace table','Talks are not a promise.','open'],['Send them home','Your side will approve. The door closes for some months.','shut']]})}}}
// What the end meant, for the last page
export function verdict(w){const o=w.over,me=w.me;let win=null,apart=false,terms=o.terms;
  if(o.how==='defeat'){win=other(o.loser);apart=win==='C'}else if(o.how==='treaty'){apart=!!terms.apart;win=apart?'C':'U'}else if(o.how==='talks'){apart=true;win='C'}else{apart=true;win='C'}
  return{win,apart,mine:me===win,months:o.t+1}}

// two
// three
// four
// two
// three
// four
// two
// three
// four
// two
// three
// four
// two
// three
// four
// two
// three
// four
// two
// three
// four
// two
// three
// four
// two
// three
// four
// two
// three
// four
// two
// three
// four