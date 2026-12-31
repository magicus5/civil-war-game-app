// Plays one sample month. Names nobody: all people, places and texts come from month.json.
// Orders are given by dragging armies on the map. travel.js says how far they can get.
// Needs window.game from index.html: the map view, the armies and the towns.
{
const $=i=>document.getElementById(i),MONTH='April 1862',KEY='cwmonth3';
let D,S,tab='';
const fresh=side=>{const d=D[side],c={},v={};for(const o of d.orders)c[o.id]=o.pick;for(const q of d.decisions)c[q.id]=q.pick;for(const p of d.policies)v[p.id]=p.v;
 return{side,c,v,read:[],credit:d.credit,phase:'plan',i:0,week:0,log:[],past:[],trust:[],moves:{},pos:{},k:{},gone:{},extra:[],snap:true,E:null,good:0,loss:0,foe:0,grief:{},wait:null,rep:{},lead:{},out:{},hot:[],shaken:{},battles:[]}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const d=()=>D[S.side],el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const b=(l,f,on)=>{const e=el('button',on?'on':'',l);e.onclick=f;return e};
const add=(p,...k)=>{p.append(...k.filter(Boolean));return p};
// does a set of conditions hold for the choices made so far?
const ok=w=>Object.entries(w||{}).every(([k,v])=>[].concat(v).includes(S.c[k]??'none'));
const mods=m=>(m||[]).reduce((a,[w,n])=>a+(ok(w)?n:0),0);
const stance=(o,a)=>(a.say.find(q=>q[0]==o.who)||[])[1];
const card=([n,v,t],lead)=>{const e=el('div',lead?'lead':'');add(e,el('small','',v),name(n),el('p','',t));return e};
// ---- people: who a name means, what he is thought of, and why that changed
const full=n=>D.people[n]?n:Object.keys(D.people).find(k=>D.people[k].as.includes(n));
const short=g=>D.people[g]?.as[0]||last(g);
const name=(n,t)=>{const f=full(n);if(!f)return el('b','',t||n);const e=b(t||n,()=>person(f));e.className='who';return e};
const note=(n,d,why)=>{const f=full(n);if(f)(S.rep[f]??=[]).push([S.week,d,why])};
const moved=f=>(S.rep[f]||[]).reduce((a,q)=>a+q[1],0),fame=f=>Math.max(0,Math.min(10,D.people[f].st+moved(f)));
const WORD=['In disgrace','Doubted','Respected','Admired','Celebrated'],word=v=>WORD[Math.min(4,v/2|0)];
const bars=v=>{const i=el('i');for(let k=0;k<10;k++)i.append(el('u',k<Math.round(v)?'y':''));return i};
let back=null;const seen=()=>{const f=back;back=null;f?.()};
function person(f){const from=desk.hidden?null:tab,q=D.people[f],v=fame(f),m=moved(f),A=game.A.find(a=>a.g==f),was=back,l=S.rep[f]||[];
 back=was||(from?()=>open(from):()=>{desk.hidden=true});desk.hidden=false;body.textContent='';shown=[];top(body,f,S.out[f]?'Was '+S.out[f]+' this month.':A?`Commands ${A.n}, about ${men(A.k)}.`:q.job||'Holds no army of his own.');
 body.append(el('p','',q.t));if(D.nature[f])body.append(el('p','','Known to be '+D.nature[f]+'.'));
 add(body,el('h3','','Reputation'),add(el('div','tr ten',word(v)),bars(v),el('small','',m>.2?'Higher than when the month began':m<-.2?'Lower than when the month began':'As it was when the month began')));
 body.append(el('h3','','What has moved it'));if(!l.length)body.append(el('p','dim','Nothing yet this month.'));
 for(const[w,d,t]of l)add(body,el('p','rep '+(d>0?'good':d<0?'bad':''),`${w?W[w]+' week. ':''}${t}${d>0?' His name rises.':d<0?' His name suffers.':''}`));
 add(body,el('p','dim','Reputation is what people think of him. It is not always what he is worth.'),add(el('div','opts'),b('Back',seen,1)));desk.scrollTop=0}
const cards=(l,who)=>add(el('div','off'),...l.map(q=>card(q,q[0]==who)));
// ---- planning screens
const desk=$('desk'),body=$('dbody');
function open(t){if(!S)return;back=null;if(S.phase!='plan'&&t!='run')t='run';tab=t;army=null;game.quiet();$('run').hidden=true;
 if(t=='run'){desk.hidden=true;const e=S.phase=='run'&&S.wait&&S.wait.s!='after'&&S.E[S.i];if(e?.at)game.go(e.at[0],e.at[1],e.battle?.9:.5);runView()}else{desk.hidden=false;body.textContent='';shown=[];({mail,gov,council})[t](body);desk.scrollTop=0}bar()}
function shut(){tab='';back=null;army=null;desk.hidden=true;$('run').hidden=true;bar()}
function bar(){const n=d().letters.length-S.read.length,p=S.phase=='plan';for(const[k,l]of[['mail','Dispatches'],['gov','Government'],['council','War council'],['run',p?'Begin the month':late()?'Go on':'The month']]){const e=$('b-'+k);e.textContent=l;if(k=='council'&&p&&pleas().length)e.append(el('u','',pleas().length));if(k=='mail'&&p&&n)e.append(el('u','',n));e.setAttribute('aria-pressed',tab==k);e.disabled=!p&&k!='run'}
 $('side').textContent='You lead '+d().name;$('sub').textContent=p||late()?'Drag an army to give it orders.':'Tap a flag or place. Hold for more.';$('snap').setAttribute('aria-pressed',S.snap);$('field').hidden=!(viewing||S.wait?.s=='report');game.redraw()}
// orders may be given before the month, and again when a battle has changed things
const late=()=>S.phase=='run'&&S.wait?.s=='after',giving=()=>S.phase=='plan'||late();let viewing=null;
const top=(p,h,t)=>add(p,el('h2','',h),el('p','dim',t));
function mail(p){top(p,'Dispatches',MONTH+'. Nothing here has to be answered. Letters from abroad are two weeks old.');
 d().letters.forEach((l,i)=>{const e=el('details','let'+(l.kind=='Newspaper'?' news':''));e.open=false;const s=el('summary');add(s,add(el('span'),el('small','',l.who),el('b','',l.head)),S.read.includes(i)?null:el('u','','New'));add(e,s,el('p','',l.body));
  if(l.go)add(e,b({council:'Take it to the war council',gov:'See the decision'}[l.go]||'Open the country page',()=>D[l.go]||!['council','gov'].includes(l.go)?(shut(),document.querySelector(`#flags [data-k=${l.go}]`).click()):open(l.go)));
  e.ontoggle=()=>{if(e.open&&!S.read.includes(i)){S.read.push(i);s.querySelector(':scope>u')?.remove();save();bar()}};p.append(e)});
 p.append(el('p','dim','The letters are written for this game from what each man knew at the time. They are not quotations.'))}
function slider(p,q){const o=el('p','',q.opts[S.v[q.id]]),r=el('input');r.type='range';r.min=0;r.max=q.opts.length-1;r.value=S.v[q.id];r.id='p-'+q.id;const set=v=>{v=Math.max(0,Math.min(q.opts.length-1,v));r.value=v;S.v[q.id]=v;o.textContent=q.opts[v];save()};r.oninput=()=>set(+r.value);
 const l=el('label','',q.name);l.htmlFor=r.id;const m=b('−',()=>set(+r.value-1)),n=b('+',()=>set(+r.value+1));m.setAttribute('aria-label',q.name+', less');n.setAttribute('aria-label',q.name+', more');add(p,add(el('h3'),l),add(el('div','sl'),m,r,n),o)}
function choice(p,id,opts,done){const w=el('div','opts');for(const[k,l]of opts)w.append(b(l,()=>{S.c[id]=k;save();done()},S.c[id]==k));p.append(w)}
function gov(p){top(p,'Government','Settings stay as you leave them from month to month. Decisions wait for you, and waiting is also a choice.');d().policies.forEach(q=>slider(p,q));
 for(const q of d().decisions){const s=el('section','dec');const draw=()=>{s.textContent='';s.append(el('h3','',q.q));if(q.ask)s.append(cards(q.ask));if(q.note)s.append(el('p','dim',q.note));choice(s,q.id,q.opts,draw)};draw();p.append(s)}
 p.append(el('p','dim','The people in office, and what replacing them would cost, are under your own flag.'))}
// one army's orders. Shared by the war council and by any stop during the month
// favors are shared, so a change on one army's card redraws them all
let shown=[],army=null;const redraw=()=>{shown.forEach(f=>f());game.redraw()};
const TITLE=t=>t[0].toLowerCase()+t.slice(1);
// one army's orders, or a question that stops the clock. 'aims' are the choices open to it now
function order(p,o,aims){const s=el('section','dec');const draw=()=>{s.textContent='';const a=o.aims.find(a=>a.id==S.c[o.id])||aims[0],h=S.c[o.id+'_say'];
  if(aims.length>1){const w=el('div','opts');for(const q of aims)w.append(b(q.l,()=>{if(S.c[o.id]!=q.id){refund(o);S.c[o.id]=q.id;save();redraw()}},q==a));s.append(w)}else s.append(el('p','say',a.l));
  if(a.say.length)s.append(cards(a.say,o.who));
  if(stance(o,a)=='Objects'&&a.plan){const plan=o.aims.find(q=>q.id==a.plan);s.append(el('p','say',`${o.who} commands here, and he objects. What do you say to him?`));const r=el('div','opts'),pick=(k,c)=>{refund(o);S.credit-=c;S.c[o.id+'_say']=k;S.c[o.id+'_cost']=c;save();redraw()},left=S.credit+(S.c[o.id+'_cost']||0);
   const win=b('Win him over (1 favor)',()=>pick('persuade',1),h=='persuade');win.disabled=left<1;add(r,b('Take his plan: '+TITLE(plan.l),()=>{refund(o);S.c[o.id]=a.plan;if(o.name){if(plan.to=='stay')delete S.moves[o.name];else if(a.to=='stay')aimAt(o.name,plan)}save();army?armyView(army):redraw()}),b('Insist',()=>pick('insist',0),h=='insist'),win);
   if(o.next){const n=b(`Put ${o.next} in his place (2 favors)`,()=>pick('replace',2),h=='replace');n.disabled=left<2;r.append(n)}
   add(s,r,el('p','dim',{insist:'He will probably obey. He may do it late, or by halves, or ask to be relieved.',persuade:'You spend a favor and an evening. He goes willingly.',replace:'The new man is willing, but needs weeks to learn the army. The old one has friends.'}[h]||'If you say nothing, that counts as insisting.'),el('p','dim',`Favors left this month: ${S.credit}`))}};
 shown.push(draw);draw();p.append(s)}
function refund(o){S.credit+=S.c[o.id+'_cost']||0;for(const k of['_say','_cost','_how'])delete S.c[o.id+k]}
// ---- armies on the map
// the forces in play now: the starting ones, camps of recruits, and any the player has split off
let base=null;
function muster(){base??=game.A.slice();const L=[...base,...D.pools,...S.extra].filter(a=>!S.gone[a.n]);for(const a of L){a.k0??=a.k;a.g0??=a.g;a.k=S.k[a.n]??a.k0;a.g=S.lead[a.n]??a.g0;a.pace=D.pace[a.g];if(!a.p)a.p=game.px(...(S.pos[a.n]||a.at))}game.A.length=0;game.A.push(...L);setPos()}
const force=n=>game.A.find(a=>a.n==n),men=k=>k+',000 men';
// take n thousand men out of a force and give them a leader of their own
function split(a,n){const used=game.A.map(b=>b.n),g=(D.bench[a.n]||[]).find(g=>!used.includes(title(g))&&!S.out[g]&&!Object.values(S.lead).includes(g))||'Senior officer',at=game.ll(a.p);let name=title(g),i=2;while(used.includes(name))name=title(g)+' '+i++;
 S.extra.push({n:name,s:a.s,g,at:[at[0]-.06,at[1]+.07],k:n,from:a.n,sup:'Supplied',t:'Detached from '+a.n+'.',r:[]});S.k[a.n]=a.k-n;muster();save();return force(name)}
const title=g=>last(g)+'’s command';
function merge(a,b){S.k[b.n]=b.k+a.k;delete S.moves[a.n];const e=entry(a.n);if(e)S.c[e.id]='free';else delete S.c['x:'+a.n];if(S.extra.some(x=>x.n==a.n)){S.extra=S.extra.filter(x=>x.n!=a.n);delete S.k[a.n]}else S.gone[a.n]=1;for(const n in S.moves)if(S.moves[n].mate==a.n)S.moves[n].mate=b.n;for(const e of S.E||[])if(e.join)e.join=e.join.map(n=>n==a.n?b.n:n);muster();save()}
const lose=(n,k)=>{const a=n&&force(n);if(a){S.k[n]=a.k=Math.max(1,a.k-Math.round(k/1000));game.redraw()}};
const ours=a=>a.s==(S.side=='us'?'U':'C'),mi=(a,b)=>{const q=Math.PI/180,x=(b[1]-a[1])*Math.cos((a[0]+b[0])/2*q);return Math.hypot(x,b[0]-a[0])*69};
const entry=n=>d().orders.find(o=>o.army==n);
const last=n=>n.split(' ').at(-1);
// an army's order record: the scripted one, or a plain one made on the spot, with its free move if it has one
function record(a){const e=S.phase=='plan'?entry(a.n):null,m=S.moves[a.n],id=e?e.id:'x:'+a.n,o={...(e||{id,army:a.n,who:short(a.g),pick:'none',aims:[{id:'none',l:'Stay where it is',to:'stay',say:[]}],idle:'No orders. He watches the enemy in front of him.'}),name:a.n,a};
 if(m&&S.c[id]=='free')o.aims=[...o.aims,{id:'free',l:m.mate&&m.join?'Join '+m.mate:m.mate?'Camp beside '+m.mate:'March to '+(m.spot||m.place),to:[],say:m.say,plan:o.pick}];return o}
const place=(q,far)=>{let n=null,t=far||120;for(const k in game.T){const v=mi(q,game.T[k].ll);if(v<t){t=v;n=k}}return n?game.T[n].l:far?'':'open country'};
// the same, as somewhere to go: a town, or a point near one
const spot=q=>place(q,14)||'a point near '+place(q);
const fits=(o,q)=>o.aims.filter(a=>Array.isArray(a.to)&&a.to.some(([x,y,r])=>mi(q,[x,y])<=r));
const pleas=()=>d().orders.filter(o=>o.urge&&force(o.army)&&S.c[o.id]!=o.urge.aim);
const span=w=>w*7<10.5?Math.max(1,Math.round(w*7))+(Math.round(w*7)>1?' days':' day'):`about ${Math.round(w*2)/2} weeks`.replace('.5','½').replace('0½','½');
const by=r=>r.water>25?'by water':r.rail>25?'by rail and road':'by road';
const near=(q,r)=>game.A.filter(b=>!ours(b)&&mi(q,game.ll(b.p))<r);
// what the generals say of a move nobody planned for
function advise(a,q,rt){const V=D.voice,out=[],say=(k,o,who)=>out.push([who||short(a.g),V[k][0],V[k][1].replace(/{(\w)}/g,(_,x)=>o[x])]),foe=near(q,16).reduce((n,b)=>n+b.k,0),r=foe/a.k,bold=D.nature[a.g]=='bold'?1.35:D.nature[a.g]=='careful'?.8:1,far=travel.supply(...game.px(...q),a.s);
 if(foe){if(S.shaken[a.n])say('spent',{});else if(near(q,16).some(b=>S.shaken[b.n]))say('broken',{});
  if(r>1.3*bold)say('strong',{e:foe,n:a.k});else if(r>.75*bold)say('even',{});else say('weak',{})}
 if(far>60)say('hungry',{m:far});else if(far>30&&!out.length)say('thin',{m:far});else if(rt.weeks>2.6&&!out.length)say('far',{});if(!out.length)say(S.shaken[a.n]?'rest':'easy',{});
 const g=bare(a,q);if(g)say('bare',{p:g.p},g.who);return out}
// a place this army was covering, with an enemy near enough to come for it
const bare=(a,q)=>d().guard.find(g=>{const r=g.r||45,at=game.ll(a.p);return mi(at,g.at)<r&&mi(q,g.at)>r&&(g.sea||near(g.at,130).some(b=>!b.pool))&&!game.A.some(b=>b!=a&&ours(b)&&!b.pool&&mi(S.moves[b.n]?.at||game.ll(b.p),g.at)<r)});
// joining friends draws no comment unless it leaves a place open
function joining(a,q){const g=!a.pool&&bare(a,q);return g?[[g.who,D.voice.bare[0],D.voice.bare[1].replace('{p}',g.p)]]:[]}
function give(a,X,Y,rt,quiet){const q=game.ll([X,Y]),o=record(a),f=fits(o,q);refund(o);if(mi(q,game.ll(a.p))<8){delete S.moves[a.n];S.c[o.id]=o.pick;if(o.pick=='none')delete S.c[o.id]}
 else{S.moves[a.n]={at:q,place:place(q),spot:spot(q),wk:rt.weeks,by:by(rt),miles:rt.miles,path:rt.path.map(q=>q.map(Math.round)),fresh:late(),foe:near(q,16).map(b=>b.n),say:f.length?[]:advise(a,q,rt),bare:(g=>g&&!g.sea?g.p:null)(bare(a,q))};const mate=!f.length&&game.A.find(b=>b!=a&&ours(b)&&mi(q,game.ll(b.p))<10);if(mate)Object.assign(S.moves[a.n],{mate:mate.n,join:true,foe:[],say:joining(a,q)});S.c[o.id]=f.length?f[0].id:'free'}
 save();if(quiet)return;const m=S.moves[a.n],w=m&&(f[0]||{say:m.say});if(m&&f.length<2&&!m.mate&&!w.say.some(q=>q[1]!='Agrees')){shut();bar();toast(`${a.n}: ${f[0]?TITLE(f[0].l):m.foe.length?'attack '+m.foe[0]:'to '+m.spot}, ${span(m.wk)} ${m.by}. ${!w.say.length?'':w.say.length>1?'Your generals agree.':w.say[0][0]+' agrees.'}`,'Details',()=>{armyView(a);look(a)})}else{armyView(a);look(a)}}
// a line at the foot of the map with one thing to press
let fade=0;function toast(t,l,f){const e=$('toast');clearTimeout(fade);e.textContent='';add(e,el('span','',t),l?b(l,()=>{e.hidden=true;f()}):null);e.hidden=false;fade=setTimeout(()=>e.hidden=true,7000)}
function cancel(a){const o=record(a),m=S.moves[a.n],c={};for(const k of['','_say','_cost','_how'])c[k]=S.c[o.id+k];refund(o);delete S.moves[a.n];S.c[o.id]=o.pick;if(o.pick=='none')delete S.c[o.id];save();shut();game.redraw();toast(a.n+': order taken back.','Put it back',()=>{S.moves[a.n]=m;for(const k in c)if(c[k]!==undefined)S.c[o.id+k]=c[k];S.credit-=c._cost||0;save();bar();game.redraw()})}
const look=a=>{const q=game.ll(a.p),t=S.moves[a.n]?.at||q;game.go((q[0]+t[0])/2,(q[1]+t[1])/2,Math.min(game.scale,110/Math.max(40,mi(q,t))))};
// send an army where one of its plans points
function aimAt(n,plan){const a=force(n),[la,lo]=plan.to[0],f=travel.reach(a,game.A.filter(b=>!ours(b)));const q=f.near(...game.px(la,lo));if(q){const keep=plan.id;give(a,...q,f.route(...q));S.c[record(a).id]=keep}}
function armyView(a){game.quiet();desk.hidden=true;tab='army';army=a;shown=[];run.hidden=false;run.textContent='';const o=record(a),m=S.moves[a.n];top(run,a.n,`About ${men(a.k)}.`);full(a.g)?run.append(add(el('p','','Commanded by '),name(a.g))):0;
 if(m)add(run,el('p','',`${m.foe.length?'Marches against the enemy':'Marches'} near ${m.place}. ${m.miles} miles ${m.by}, ${span(m.wk)}.`));else run.append(el('p','',o.idle));
 if(m?.mate){const w=el('div','opts');for(const[j,l]of[[true,'Join it, as one army'],[false,'Camp beside it, under his own command']])w.append(b(l,()=>{m.join=j;save();armyView(a)},m.join==j));add(run,el('p','say',m.mate),w)}
 const aims=m?(S.c[o.id]=='free'?o.aims.filter(q=>q.id=='free'):fits(o,m.at)):o.aims.filter(q=>q.to=='stay'||q.id==S.c[o.id]);if(aims.length&&!(aims.length==1&&aims[0].id=='none'))order(run,o,aims);
 if(o.urge&&S.c[o.id]!=o.urge.aim)run.append(el('p','say',`${o.urge.who} asks`),el('p','',o.urge.text));
 const w=el('div','opts');if(m)w.append(b('Take the order back',()=>cancel(a)));if(!m&&(a.k>1||a.pool))w.append(b(a.pool?'Send men to an army':'Send men away, or split the army',()=>divide(a)));if(a.from&&force(a.from)&&!m)w.append(b('Put them back with '+a.from,()=>{merge(a,force(a.from));shut()}));w.append(b('Done',late()?()=>open('run'):shut,1));run.append(w,el('p','dim',m?'Drag again to change it, or tap the army to cancel. Nothing is final until the clock starts.':'Drag the army on the map to send it somewhere.'));fit();bar()}
// how many go, and where to
function divide(a){let n=a.pool?a.k:Math.max(1,a.k>>1);const max=a.pool?a.k:a.k-1;run.textContent='';top(run,a.pool?'Send men':'Send men away',`${a.n}, about ${men(a.k)}.`);const l=el('label','say',''),x=el('input'),list=el('div','opts');l.htmlFor='howmany';x.type='range';x.id='howmany';x.min=1;x.max=max;x.value=n;
 const fill=()=>{list.textContent='';const f=travel.reach({...a,k:n},game.A.filter(b=>!ours(b)));const G=game.A.filter(b=>b!=a&&ours(b)&&!b.pool).map(t=>{const q=f.near(...t.p);return[t,q,q&&f.route(...q)]}).sort((x,y)=>(x[2]?.weeks??9)-(y[2]?.weeks??9));
  for(const[t,q,rt]of G){const e=b('',()=>{const w=n==a.k?a:split(a,n);give(w,...q,rt,true);S.moves[w.n]&&Object.assign(S.moves[w.n],{mate:t.n,join:true,foe:[],say:joining(w,game.ll(t.p))});S.c[record(w).id]='free';save();shut();toast(`${men(n)} will join ${t.n} in ${span(rt.weeks)}.`,'Cancel',()=>{delete S.moves[w.n];delete S.c['x:'+w.n];if(w.from)merge(w,force(w.from));save();bar();game.redraw()})});add(e,el('b','',t.n),el('small','',rt?`${span(rt.weeks)} ${by(rt)}`:'Out of reach this month'));e.disabled=!rt;list.append(e)}
  if(!a.pool)list.append(b('Keep them here as a separate force',()=>{const w=split(a,n);shut();toast(`${w.n} is ready. Drag it where you like.`,'Undo',()=>{merge(w,force(a.n));bar()})}))};
 x.oninput=()=>{n=+x.value;l.textContent=`${men(n)} go${a.k-n?`, ${men(a.k-n)} stay`:''}`};x.onchange=fill;x.oninput();fill();add(run,l,x,el('p','say','Where to?'),list,add(el('div','opts'),b('Back',()=>armyView(a))));fit()}
const show=(a,at)=>{shut();const q=game.ll(a.p);at?game.go((q[0]+at[0])/2,(q[1]+at[1])/2,Math.max(.3,Math.min(1.1,75/Math.max(60,mi(q,at)))),1):game.go(...q,.9,1)};
function council(p){top(p,'War council','Orders are given on the map. Drag an army where you want it. Left alone, a general does as he thinks best.');
 for(const a of game.A.filter(ours)){const o=record(a),m=S.moves[a.n],x=o.aims.find(q=>q.id==S.c[o.id]),s=el('section','dec');add(s,el('h3','',a.n),add(el('p','dim'),name(a.g),`, about ${men(a.k)}`),el('p','',m||S.c[o.id]&&S.c[o.id]!=o.pick?`${x.l}. ${m?span(m.wk)[0].toUpperCase()+span(m.wk).slice(1)+' '+m.by+'.':''}`:o.idle));
  if(o.urge&&S.c[o.id]!=o.urge.aim)s.append(add(el('div','off'),card([o.urge.who,'Asks',o.urge.text],1)));add(s,b('Show on the map',()=>show(a,o.urge?.at)));p.append(s)}
 const L=Object.keys(D.people).filter(f=>D.people[f].s==S.side).sort((x,y)=>fame(y)-fame(x)),w=el('div','opts');p.append(el('h3','','What people think of your generals'));
 for(const f of L){const e=b('',()=>person(f));add(e,el('b','',f),el('small','',word(fame(f))+(S.out[f]?', '+S.out[f]:'')));w.append(e)}p.append(w)}
// a commander overruled: decided when the month begins, never before
function settle(o){const a=o.aims.find(a=>a.id==S.c[o.id]);if(!a||stance(o,a)!='Objects'||!a.plan)return;const h=S.c[o.id+'_say']||'insist',x=Math.random();let t;note(o.who,h=='replace'?-1:0,h=='replace'?'You put another man in his place.':h=='persuade'?'He doubted your order and you won him over.':`You overruled him. He had advised against this: ${a.l}.`);const put=n=>{const f=full(n);if(f&&f!=force(o.army)?.g){S.lead[o.army]=f;muster()}};
 if(h=='replace'){S.c[o.id+'_how']='new';put(o.next);t=`${o.next} takes over from ${o.who}, and spends his first days learning the army.`}
 else if(h=='persuade')t=`${o.who} still doubts the plan, but has given you his word.`;
 else if(x<.1&&o.next){S.c[o.id+'_how']='new';put(o.next);t=`${o.who} has asked to be relieved sooner than carry out your order. ${o.next} takes his place.`}
 else if(x<.6){S.c[o.id+'_how']='slow';t=`${o.who} is carrying out your order slowly. There is always one more thing he needs.`}
 else t=`${o.who} has protested in writing, and is carrying out your order.`;
 S.log.push({t})}
// moves nobody scripted become events of their own
// 'from' is the week they set out after: 0 for the month's own orders, later for orders that follow a battle
function issue(from){const X=[];for(const a of game.A.filter(ours)){const o=record(a),m=S.moves[a.n];if(from&&!m?.fresh)continue;settle(o);if(!m)continue;if(S.c[o.id]!='free'){delete S.moves[a.n];continue}m.fresh=false;const slow=S.c[o.id+'_how']=='slow',w=from+Math.max(1,Math.ceil(m.wk+(slow?1:0))),fill=t=>t.replace('{p}',m.place),foe=game.A.filter(b=>m.foe.includes(b.n)),n=foe.reduce((n,b)=>n+b.k,0),mv=[[a.n,...m.at]],ev={free:a.n,say:m.say,what:'the move to '+m.spot,at:m.at};
  if(w>4)X.push({w:4,p:1,at:m.at,good:{t:`${a.n} is still on the road to ${m.spot} as the month ends.`,mv:[[a.n,...game.ll(m.path[Math.min(m.path.length-1,m.path.length*Math.min(.9,(4-from)/Math.max(.1,w-from))|0)])]]}});
  else if(n){const f=foe[0],mvs=[[[a.n,...game.ll(a.p)]],[],[[f.n,...away(f,a,30)]],[[f.n,...away(f,a,45)]]];
   X.push({...clash(D.field,a,f,n,m.place,mvs),...ev,w,pre:mv,slow})}
  else if(m.mate&&m.join)X.push({w,p:1,join:[a.n,m.mate],at:m.at,good:{t:`${a.k},000 men from ${a.from||a.n} have joined ${m.mate}.`,mv}});
  else X.push({...ev,w,p:1,good:{t:`${a.n} has reached ${m.spot}.`,mv,tag:m.bare?'':'good'}});
  if(m.bare)X.push({...ev,w:Math.min(4,w+1),p:.4,good:{t:`${m.bare} lies open, but the enemy has been slow to see it.`,tag:'good'},bad:{t:`Enemy horsemen have ridden into the ground your army left. ${m.bare} is in an uproar.`,tag:'bad',loss:400}})}
 return X}
const byWeek=l=>l.map((e,i)=>[e,i]).sort((a,b)=>a[0].w-b[0].w||a[1]-b[1]).map(q=>q[0]);
const plan=()=>{S.E=byWeek([...issue(0),...d().events])};
// a battle nobody scripted, built from the data's plain field: a = ours, f = theirs, n = all they have there
const clash=(F,a,f,n,p,mvs)=>{const fill=t=>t.replaceAll('{p}',p);return{battle:true,plain:true,army:a.n,rival:f.n,name:p,foes:n,own:Math.round(Math.min(a.k,n*1.3)*200),foe:Math.round(Math.min(n,a.k*1.3)*200),states:[],intro:[[{},fill(F.intro)]],ground:F.ground,evening:[[{},F.evening]],night:F.night,tiers:F.tiers.map((t,i)=>({...t,t:fill(t.t),mv:mvs[i]}))}};
// ground some miles away from an enemy that an army can really reach
function away(a,from,miles){const q=game.ll(a.p),h=game.ll(from.p),z=miles/Math.max(5,mi(q,h)),P=game.px(q[0]+(q[0]-h[0])*z,q[1]+(q[1]-h[1])*z),f=travel.reach(a,game.A.filter(b=>b.s!=a.s)),g=f.near(...P);return g?game.ll(g):q}
// after a battle the enemy does not stand still either
function stir(){for(const h of S.hot){const a=force(h.a),f=force(h.r);if(!a||!f||h.done||S.moves[h.a]||S.E.slice(S.i).some(e=>e.battle&&(e.rival==h.r||e.army==h.a)))continue;const gap=mi(game.ll(a.p),game.ll(f.p)),x=Math.random();
  const n=game.A.filter(b=>b.s==f.s&&!b.pool&&mi(game.ll(b.p),game.ll(f.p))<30).reduce((n,b)=>n+b.k,0);
  if(gap<60&&n>a.k*(h.won?1.5:1.1)&&x<.45){h.done=1;const p=place(game.ll(a.p));S.E.splice(S.i,0,{...clash(D.hold,a,f,n,p,[[[a.n,...away(a,f,30)]],[],[],[[f.n,...away(f,a,40)]]]),w:S.week,at:game.ll(a.p),pre:[[f.n,...beside(f,a)]]});return}
  if(h.won&&gap<40&&x<.6){h.done=1;const q=away(f,a,35);S.log.push({t:`${f.n} has fallen back toward ${place(q)}.`,tag:'good'});march([[f.n,...q]]);continue}
  const g=game.A.filter(b=>b.s==f.s&&b!=f&&!b.pool).map(b=>[mi(game.ll(b.p),game.ll(f.p)),b]).filter(q=>q[0]>30&&q[0]<200).sort((x,y)=>x[0]-y[0])[0];
  if(h.won&&g&&!h.help){h.help=1;S.log.push({t:`${g[1].n} is marching to help ${f.n}.`});march([[g[1].n,...beside(g[1],f)]]);continue}
  S.log.push({t:gap<60?`${a.n} and ${f.n} are watching each other near ${place(game.ll(a.p))}. Neither has moved.`:`${f.n} has not been seen near ${a.n} this week.`})}}
const beside=(a,b)=>{const q=game.ll(a.p),h=game.ll(b.p),z=Math.min(1,11/Math.max(11,mi(q,h)));return[h[0]+(q[0]-h[0])*z,h[1]+(q[1]-h[1])*z]};
// place armies, at once or by marching there
function setPos(anim){for(const a of game.A){const q=S.pos[a.n]||a.at;game.walk(a,game.px(...q),anim,anim&&S.moves[a.n]?.at==q?S.moves[a.n].path:null)}}
const march=l=>{if(!l?.length)return;for(const[n,x,y]of l)S.pos[n]=[x,y];setPos(true)};
// ---- the month itself
const run=$('run');
const weigh=(n,right,yes,what)=>{S.trust.push([n,right,yes]);note(n,right?.5:-.5,right?(yes?`He backed ${what}, and it worked.`:`He warned against ${what}, and was proved right.`):yes?`He backed ${what}, and it failed.`:`He advised against ${what}, and it worked.`)};
const judge=(id,tag,e)=>{if(!tag)return;if(e.say){for(const[n,v]of e.say)weigh(n,(v=='Agrees')==(tag=='good'),v=='Agrees',e.what);return}if(!id)return;
 const o=[...d().orders,...d().events.filter(e=>e.order).map(e=>e.order)].find(o=>o.id==id),q=d().events.find(e=>e.id==id);if(o&&!o.aims.some(a=>a.id==S.c[id]))return;const l=o?o.aims.find(a=>a.id==S.c[id]).say:S.c[id]==q.opts[0][0]?q.ask:[];
 const what=o?`the plan “${o.aims.find(a=>a.id==S.c[id]).l}”`:`the choice “${q.opts[0][1]}”`;for(const[n,v,,fix]of l){const yes=v.startsWith('Agrees')||v=='For';weigh(n,fix?false:yes==(tag=='good'),yes,what)}};
const hurt=(n,st)=>{S.loss+=n;for(const s of st||[])S.grief[s]=(S.grief[s]||0)+n/st.length};
function result(e,r){S.log.push({t:r.t,tag:r.tag});S.good+=r.tag=='good'?1:r.tag=='bad'?-1:0;hurt(r.loss||0,r.states);judge(e.judges,r.tag,e);march(e.battle||e.free?r.mv:r.mv?.filter(q=>!S.hot.some(h=>h.r==q[0]||h.a==q[0])));if(e.free)delete S.moves[e.free];if(e.join){const[x,y]=e.join.map(force);if(x&&y)merge(x,y)}if(e.at)game.go(e.at[0],e.at[1],e.battle?.9:.5)}
// run events until something needs an answer or the week ends
function advance(){const E=S.E;while(S.i<E.length){const e=E[S.i];if(!ok(e.when)||e.join&&(e.join[0]==e.join[1]||!e.join.every(force))){S.i++;continue}if(e.w>S.week)break;
  if(e.battle&&!(force(e.army)&&force(e.rival))){S.i++;continue}if(e.stop||e.battle){march(e.pre);S.wait=e.battle?{s:'field',g:null,c:1}:{s:'ask'};if(e.at)game.go(e.at[0],e.at[1],e.battle?.9:.5);save();return runView()}
  result(e,Math.random()<(e.p??1)+mods(e.mod)?e.good:e.bad);S.i++}
 S.wait=null;save();runView()}
function nextWeek(){S.past.push(...S.log);S.log=[];if(S.week>=4){S.phase='end';save();return runView()}S.week++;if(S.week==1)plan();else stir();advance()}
const W=['','First','Second','Third','Last'];
function runView(){run.hidden=false;run.textContent='';shown=[];if(S.phase=='plan'){top(run,'Begin the month?','Four weeks will pass. The clock stops only for a battle or for something that cannot wait.');
   const un=d().letters.length-S.read.length,ask=pleas(),bad=game.A.filter(ours).map(a=>record(a)).filter(o=>{const a=o.aims.find(q=>q.id==S.c[o.id]);return!ask.some(q=>q.id==o.id)&&a&&a.say.some(q=>q[1]=='Objects')});
   if(ask.length){run.append(el('p','say','You have not done as these men ask:'));for(const o of ask){const c=card([o.urge.who,'Asks',o.urge.text],1);c.append(b('Show me',()=>show(force(o.army),o.urge.at)));run.append(add(el('div','off'),c))}}
   if(bad.length){run.append(el('p','say','You are going against advice:'));const w=el('div','off');for(const o of bad){const a=o.aims.find(q=>q.id==S.c[o.id]);w.append(card([o.army,a.l,a.say.filter(q=>q[1]=='Objects').map(q=>q[0]).join(' and ')+(a.say.filter(q=>q[1]=='Objects').length>1?' object.':' objects.')]))}run.append(w)}
   add(run,un?el('p','dim',`${un} dispatches are unread. They will keep.`):null,add(el('div','opts'),b('Begin',()=>{S.phase='run';nextWeek();bar()},1),b('Not yet',shut)));return fit()}
 if(S.phase=='end')return reckon();
 const e=S.E[S.i];if(S.wait?.s=='report'){run.hidden=true;return report(S.wait.R)}if(late())return after(S.wait.R);top(run,W[S.week]+' week of April',S.wait?'Something needs your answer.':'Reports');
 for(const l of S.log)run.append(el('p','rep '+(l.tag||''),l.t));if(!S.log.length&&!S.wait)run.append(el('p','','A quiet week.'));
 if(!S.wait)run.append(add(el('div','opts'),b(S.week<4?'Next week':'See how the month ends',nextWeek,1)));
 else if(e.battle)battle(e);
 else{add(run,el('h3','',e.name),el('p','',e.text));if(e.order){S.c[e.order.id]??=e.order.pick;order(run,e.order,e.order.aims);run.append(add(el('div','opts'),b('Send the order',()=>{settle(e.order);S.i++;advance()},1)))}
  else{add(run,el('p','say',e.q),cards(e.ask));const w=el('div','opts');for(const[k,l]of e.opts)w.append(b(l,()=>{S.c[e.id]=k;S.i++;advance()}));run.append(w)}}
 fit()}
const fit=()=>{run.scrollTop=0};
const COMMIT=['Keep a strong reserve. Fewer losses, less force.','Most of the army fights, and some is held back.','Everything goes in. There is nothing left if it fails.'];
function battle(e){const w=S.wait;run.append(el('h3','',(!e.plain||place(e.at,14)?'Battle at ':'Battle near ')+e.name));
 if(w.s=='field'){add(run,el('p','',e.intro.find(q=>ok(q[0]))[1]),el('p','say','Where will you make your fight?'));const o=el('div','opts');for(const g of e.ground){const q=b('',()=>{w.g=g[0];save();runView();run.scrollTop=run.scrollHeight},w.g==g[0]);add(q,el('b','',g[1]),el('small','',g[2]));o.append(q)}
  const t=el('p','',COMMIT[w.c]),r=el('input');r.type='range';r.min=0;r.max=2;r.value=w.c;r.id='commit';r.oninput=()=>{w.c=+r.value;t.textContent=COMMIT[w.c];save()};const l=el('label','say','How much do you put in?');l.htmlFor='commit';
  const go=b('Fight',()=>{w.s='night';save();runView()},1);go.disabled=!w.g;add(run,o,l,r,t,add(el('div','opts'),go))}
 else{add(run,el('p','',e.evening.find(q=>ok(q[0]))[1]),el('p','say','What now?'));const o=el('div','opts');for(const n of e.night)o.append(b(n[1],()=>fight(e,n)));run.append(o)}}
// settle a battle: add up what pushed it either way, draw the luck, and remember why
function fight(e,n){const w=S.wait,a=force(e.army),f=force(e.rival),g=e.ground.find(q=>q[0]==w.g),luck=(Math.random()-.5)*.7,N=Math.log(a.k/(e.foes||f.k))*.3;
 const P=[...(e.plain?[[N,'You had more men on the field.','They had more men on the field.'],[e.slow?-.1:0,'','Your order was carried out late.'],[S.shaken[f.n]?.12:0,'The enemy had not recovered from his last battle.'],[S.shaken[a.n]?-.1:0,'','Your men had not recovered from their last battle.']]
   :[...(e.mod||[]).filter(m=>ok(m[0])).map(m=>[m[1],m[2],m[2]]),[Math.log(a.k/a.k0)*.5,'You had added men before the battle.','You had sent men away before the battle.']]),
  [g[3],`The ground helped you: ${TITLE(g[1])}.`,`You took a risk with the ground: ${TITLE(g[1])}.`],[n[2],`The last order of the day helped: ${TITLE(n[1])}.`,`The last order of the day cost you: ${TITLE(n[1])}.`],[(w.c-1)*.08,'You put everything in.','You kept a strong reserve out of the fight.'],[luck,'Luck was with you.','Luck was against you.']];
 const x=(e.base??.5)+P.reduce((q,p)=>q+p[0],0),k=x<.25?0:x<.55?1:x<.85?2:3,R=()=>.8+Math.random()*.4,own=Math.min(a.k*600,Math.round(e.own*g[4]*n[3]*(.85+w.c*.15)*[1.25,1,.95,.8][k]*R()/100)*100),foe=Math.min(f.k*600,Math.round(e.foe*[.8,1,1.1,1.6][k]*(.85+w.c*.15)*R()/100)*100),big=own+foe>8000,t=e.tiers[k];
 const Q={k,name:e.name,near:!e.plain||place(e.at,14)?'at ':'near ',own,foe,big,army:a.n,rival:f.n,lead:a.g,led:f.g,had:a.k,faced:e.foes||f.k,t:t.t,why:P.filter(p=>Math.abs(p[0])>.03&&(p[0]>0?p[1]:p[2])).sort((p,q)=>Math.abs(q[0])-Math.abs(p[0])).slice(0,4).map(p=>[p[0]>0,p[0]>0?p[1]:p[2]]),fell:[],week:S.week},m0={};for(const p in S.rep)m0[p]=S.rep[p].length;
 S.foe+=foe;for(const q of e.joins||[])if(ok(q[0]))march(q[1]);result(e,{...t,loss:own,states:e.states,mv:[...(e.after&&k?e.after:[]),...t.mv||[]]});
 const z=big?1:.5;note(a.g,[-2,-.8,1,2][k]*z,['He was routed','He was checked','He won','He won a crushing victory'][k]+` ${Q.near}${e.name}.`);note(f.g,[2,1,-.8,-2][k]*z,['He won a crushing victory','He held his own','He was beaten','He was routed'][k]+` ${Q.near}${e.name}.`);
 for(const[u,l]of[[a,own],[f,foe]])fall(u,l/u.k/1000,Q);lose(a.n,own);lose(f.n,foe);
 Q.rep=Object.keys(S.rep).flatMap(p=>S.rep[p].slice(m0[p]||0).filter(q=>q[1]).map(q=>[p,q[1],q[2]]));
 S.log.push({t:`Your losses are about ${num(own)}, and the enemy’s about ${num(foe)}.`});S.shaken[k>1?f.n:a.n]=S.week;S.battles.push(Q);if(!f.pool)S.hot=[...S.hot.filter(h=>h.a!=a.n&&h.r!=f.n),{a:a.n,r:f.n,won:k>1}];S.wait={s:'report',R:Q};muster();save();open('run')}
const num=n=>n.toLocaleString('en-US');
// generals are hit in proportion to the losses around them. If the commander falls, the next man takes the army
function fall(a,rate,Q){if(a.pool)return;const B=(D.bench[a.n]||[]).filter(g=>!S.out[g]&&!game.A.some(b=>b.g==g));for(const g of[a.g,...B]){if(Math.random()>rate*(g==a.g?.25:.2)*(D.nature[g]=='bold'?1.6:1))continue;const how=Math.random()<.4?'killed':'wounded';S.out[g]=how;note(g,0,`He was ${how} ${Q.near}${Q.name}.`);let t=`${g} was ${how}.`;
  if(g==a.g){const e=[...D.us.orders,...D.cs.orders].find(o=>o.army==a.n),h=[full(e?.next),...B].find(q=>q&&!S.out[q]);if(h){S.lead[a.n]=h;t+=` ${h} now commands ${a.n}.`}}Q.fell.push([ours(a),t])}}
// ---- the report: a full screen for a great battle, a plain panel for a small one
const HEAD=['Disaster ','Checked ','Victory ','A crushing victory '];
function report(R,again){const p=$('field'),o=S.side=='us'?['U','C']:['C','U'];p.className='t'+R.k+(R.big?'':' small');p.textContent='';p.hidden=false;let cv;if(R.big)p.append(cv=el('canvas'));const q=el('div','in');p.append(q);
 add(q,el('h2','',HEAD[R.k]+R.near+R.name),el('p','quote',d().cry[R.k]),el('p','',R.t));
 const most=Math.max(R.own,R.foe),row=(l,n,of,c)=>{const e=el('div','lossrow'),i=el('i',c);i.style.width=Math.max(4,n/most*100)+'%';return add(e,el('span','',l),el('b','',num(n)),el('small','',`of about ${num(of*1000)}`),i)};
 add(q,el('h3','','Killed, wounded and missing'),row('Yours',R.own,R.had,o[0]),row('Theirs',R.foe,R.faced,o[1]));
 q.append(el('h3','','Why it went this way'));for(const[y,t]of R.why)q.append(el('p','why '+(y?'up':'down'),t));
 if(R.fell.length){q.append(el('h3','','Generals lost'));for(const[y,t]of R.fell)q.append(el('p','',(y?'':'On their side, ')+t))}
 if(R.rep.length){q.append(el('h3','','What it did to reputations'));for(const[f,v,t]of R.rep)q.append(add(el('p','why '+(v>0?'up':'down')),name(f),' '+t))}
 q.append(add(el('div','opts'),again?b('Back',()=>{viewing=null;open('run')},1):b('What next?',()=>{S.wait={s:'after',R};setPos();save();open('run')},1)));p.scrollTop=0;
 if(cv)fieldArt(cv,{k:R.k,own:o[0],foe:o[1],flag:game.flag(S.side)})}
// ---- what follows a battle: armies close enough to hear of it can be given new orders at once
const NEWS=200,hears=a=>{const e=S.E[S.i];return ours(a)&&(!S.moves[a.n]||S.moves[a.n].fresh)&&mi(game.ll(a.p),e.at)<NEWS};
function after(R){const a=force(R.army),f=force(R.rival),won=R.k>1,G=game.A.filter(b=>S.moves[b.n]?.fresh);run.hidden=false;run.textContent='';shown=[];top(run,'After '+R.name,'The month has stopped. Your armies nearby can be given new orders now, and will act on them in the weeks that are left.');
 const w=el('div','opts');if(a){const v=D.voice[won?(D.nature[a.g]=='careful'?'after_rest':'after_follow'):'after_beaten'];run.append(add(el('div','off'),card([short(a.g),v[0],v[1]],1)));
  if(f&&hears(a)&&!S.moves[a.n]&&!f.pool){const z=travel.reach(a,game.A.filter(b=>!ours(b))),q=z.near(...f.p),rt=q&&z.route(...q);if(rt&&mi(game.ll(a.p),game.ll(f.p))<120)w.append(b(`${won?'Go after':'Attack'} ${f.n}: ${span(rt.weeks)}`,()=>{give(a,...f.p,rt,true);const m=S.moves[a.n];if(m?.say.some(q=>q[1]=='Objects'))armyView(a);else open('run')}))}}
 for(const g of G){const m=S.moves[g.n];w.append(b(`Take back: ${g.n} to ${m.spot}, ${span(m.wk)}`,()=>{cancel(g);open('run')}))}
 add(w,b('Give orders on the map',shut),b(G.length?'Carry on with these orders':'Hold the ground and carry on',()=>{const X=issue(S.week);for(const g of G){const e=entry(g.n);if(e)S.c[e.id]='free'}S.E=[...S.E.slice(0,S.i+1),...byWeek([...X,...S.E.slice(S.i+1)])];S.i++;advance();bar()},1));
 add(run,w,el('p','dim','Armies with a gold ring have the news. Drag one to send it somewhere, or leave it where it is. The enemy may move too.'));fit()}
// ---- the reckoning
function reckon(){const q=d();top(run,'The month in review',MONTH+', as '+q.name);const last=q.papers.find(p=>S.good>=p[0])||q.papers.at(-1);
 run.append(el('p','press',last[1]));const dl=el('dl');for(const[k,v]of[['Your losses in battle','about '+S.loss.toLocaleString('en-US')],['Enemy losses in battle',S.foe?'about '+S.foe.toLocaleString('en-US'):'no great battle']])add(dl,el('dt','',k),el('dd','',v));run.append(dl);
 if(S.battles.length){run.append(el('h3','','Battles'));const w=el('div','opts');for(const R of S.battles){const e=b('',()=>{viewing=R;report(R,1);run.hidden=true});add(e,el('b','',HEAD[R.k]+R.near+R.name),el('small','',`${W[R.week]} week. See the report`));w.append(e)}run.append(w)}
 const F=Object.keys(S.rep).filter(f=>Math.abs(moved(f))>.2&&D.people[f].s==S.side);if(F.length){run.append(el('h3','','Reputations'));const w=el('div','opts');for(const f of F){const e=b('',()=>person(f));add(e,el('b','',f),el('small','',`${moved(f)>0?'Rising':'Falling'}. Now ${word(fame(f)).toLowerCase()}.`));w.append(e)}run.append(w)}
 run.append(el('h3','','War weariness'));for(const s in q.states){let up=(S.grief[s]||0)/5000-Math.sign(S.good)*.3;for(const[w,t,n]of q.effects)if(t==s&&ok(w))up+=n;const v=Math.max(1,Math.min(5,Math.round(q.states[s]+up))),i=el('i');for(let k=1;k<6;k++)i.append(el('u',k<=v?'y':''));add(run,add(el('div','tr',s),i,el('small','',up>.4?'Rising':up<-.2?'Easing':'Steady')))}
 if(S.trust.length){run.append(el('h3','','Who was right'));const m=new Map();for(const[n,r,y]of S.trust)m.set(n,[r,y]);const o=el('div','off');for(const[n,[r,y]]of m)o.append(card([n,r?'Proved right':'Proved wrong',S.out[full(n)]=='killed'?(r?'He was right, and did not live to say so.':'He was mistaken, and did not live to learn it.'):r?(y?'He backed the plan and it worked. His word will count for more.':'He warned you. His word will count for more, and he may remind you.'):(y?'He was sure, and he was mistaken. You will listen more carefully next time.':'He expected failure and did not get it. He will be slower to object.')]));run.append(o)}
 const c=q.carry.filter(k=>ok(k[0]));if(c.length){run.append(el('h3','','What goes with you into May'));const u=el('ul');for(const k of c)u.append(el('li','',k[1]));run.append(u)}
 const det=el('details');add(det,el('summary','','The month week by week'),...S.past.map(l=>el('p','rep '+(l.tag||''),l.t)));
 add(run,det,add(el('div','opts'),b('Play April again',()=>start(S.side),1),b('Play it as the other side',()=>start(S.side=='us'?'cs':'us'))),el('p','dim','A sketch with rough odds, to test the shape of a month. The full game will work out each chance from the state of the war.'));fit()}
function start(side){viewing=null;S=fresh(side);save();muster();shut();open('mail')}
// ---- wiring
for(const k of['mail','gov','council','run'])$('b-'+k).onclick=()=>S&&(tab==k?shut():open(k));$('dclose').onclick=()=>back?seen():shut();$('runx').onclick=shut;
$('flags').addEventListener('click',()=>{if(viewing)viewing=null;shut()},true);
$('side').onclick=()=>{if(!S)return;const o=S.side=='us'?'cs':'us';if(S.phase=='plan'&&!S.read.length||$('side').dataset.sure){delete $('side').dataset.sure;start(o)}else{$('side').dataset.sure=1;$('side').textContent='Start over as '+D[o].name+'?';setTimeout(()=>{delete $('side').dataset.sure;bar()},4000)}};
// ---- dragging, called by the map
let drag=null;const hint=$('hint');
const arrow=(c,P,k)=>{const n=P.length,[x,y]=P[n-1],[u,v]=P[Math.max(0,n-4)],a=Math.atan2(y-v,x-u),r=15*k;c.setLineDash([]);c.beginPath();c.moveTo(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.4);for(const t of[2.6,-2.6])c.lineTo(x+Math.cos(a+t)*r,y+Math.sin(a+t)*r);c.closePath();c.fill()};
$('snap').onclick=()=>{if(!S)return;S.snap=!S.snap;save();bar();toast(S.snap?'Dragged armies now catch on cities and armies.':'Dragged armies now go exactly where you drop them.')};
const line=(c,P)=>{c.beginPath();P.forEach((q,i)=>c[i?'lineTo':'moveTo'](...q));c.stroke()};
window.campaign={hide:()=>{if(tab)shut();$('toast').hidden=true},peek:()=>S,
 can:a=>!!S&&ours(a)&&(S.phase=='plan'||late()&&hears(a)),press:a=>{armyView(a);look(a)},tap:a=>{if(S.moves[a.n])cancel(a);else{armyView(a);look(a)}},
 start(a){shut();$('toast').hidden=true;drag={a,f:travel.reach(a,game.A.filter(b=>!ours(b)))};drag.veil=drag.f.veil();hint.hidden=false;game.redraw()},
 // X,Y in map units, x,y on the screen. Near a city or an army the drag catches on it
 drag(X,Y,x,y){const f=drag.f;let hit=null,best=1;const home=x!=null&&drag.a.xy&&Math.hypot(drag.a.xy[0]-x,drag.a.xy[1]-10-y)<30;
  if(S.snap&&x!=null&&!home){for(const o of game.A)if(o!=drag.a&&o.xy){const v=Math.hypot(o.xy[0]-x,o.xy[1]-10-y)/64;if(v<best){best=v;hit={p:o.p,xy:o.xy,army:o}}}
   const Z=game.scale<.33?2:game.scale<.75?3:4;for(const k in game.T){const t=game.T[k];if(t.z>Z)continue;const q=game.view(t.p),v=Math.hypot(q[0]-x,q[1]-y)/(44-t.z*3);if(v<best){best=v;hit={p:t.p,xy:q,name:t.l}}}}
  if(hit&&hit.p)[X,Y]=hit.p;const q=f.near(X,Y),ll=game.ll([X,Y]),foe=near(ll,16);drag.hit=hit;drag.at=[X,Y];drag.q=q;drag.home=home||!hit&&mi(ll,game.ll(drag.a.p))<4;drag.r=!drag.home&&q?f.route(...q):null;drag.ghost=game.map(x??0,y??0);if(x==null)drag.ghost=[X,Y];
  hint.textContent='';add(hint,el('b','',drag.home?'Stay here':hit?.army?(ours(hit.army)?'To ':'Attack ')+hit.army.n:(foe.length?'Attack near ':'')+(hit?.name||(foe.length?place(ll):spot(ll)))),el('span','',drag.home?'Drop to cancel':drag.r?`${span(drag.r.weeks)} ${by(drag.r)}, ${drag.r.miles} miles`:'Out of reach this month'));game.redraw()},
 drop(ok){const g=drag;drag=null;hint.hidden=true;game.redraw();if(!ok||!g?.at)return;if(g.home){if(S.moves[g.a.n])cancel(g.a);return}if(!g.r)return toast('That is out of reach this month.');if(g.a.from&&g.hit?.army?.n==g.a.from&&g.r.weeks<.2){merge(g.a,g.hit.army);return toast('The men are back with '+g.hit.army.n+'.')}
  give(g.a,...(g.hit||near(game.ll(g.at),16).length?g.at:g.q),g.r)},
 // under the armies, in map units: veil, orders and pencilled pleas
 paint(c,k){if(!S)return;if(drag){c.drawImage(drag.veil,...game.box)}if(!giving())return;c.lineCap=c.lineJoin='round';
  for(const o of S.phase=='plan'?pleas():[]){const a=force(o.army),q=game.px(...o.urge.at);if(!a||drag&&drag.a!=a)continue;c.strokeStyle=c.fillStyle='rgba(40,30,24,.8)';c.lineWidth=2.5*k;c.setLineDash([7*k,7*k]);line(c,[a.p,q]);arrow(c,[a.p,q],k)}
  const go=(P,s)=>{c.setLineDash([]);c.strokeStyle='#f7edcf';c.lineWidth=9*k;line(c,P);c.strokeStyle=c.fillStyle=s=='U'?'#27457a':'#a8382f';c.lineWidth=5*k;line(c,P);arrow(c,P,k)};
  for(const a of game.A)if(S.moves[a.n]&&ours(a)&&drag?.a!=a)go(S.moves[a.n].path,a.s);if(drag?.r)go(drag.r.path,drag.a.s);c.setLineDash([])},
 // over the armies, in screen pixels: marks on men who want something, and the army being dragged
 over(c,scr){if(!S||!giving())return;if(late())for(const a of game.A)if(a.xy&&hears(a)&&drag?.a!=a){const[x,y]=a.xy;for(const[s,l]of[['#2b2018',6],['#ffd76a',3.5]]){c.strokeStyle=s;c.lineWidth=l;c.beginPath();c.ellipse(x,y-6,37,37,0,0,7);c.stroke()}}
  for(const o of S.phase=='plan'?pleas():[]){const a=force(o.army);if(!a?.xy)continue;const[x,y]=a.xy;c.fillStyle='#a8382f';c.beginPath();c.arc(x+21,y-34,11,0,7);c.fill();c.strokeStyle='#fff8e2';c.lineWidth=1.5;c.stroke();c.fillStyle='#fff8e2';c.font='700 17px Georgia,serif';c.textAlign='center';c.fillText('!',x+21,y-33)}
  if(drag?.hit&&!drag.home){const[x,y]=drag.hit.army?drag.hit.xy:scr(drag.hit.p);c.strokeStyle='#fff8e2';c.lineWidth=7;c.beginPath();c.ellipse(x,y-(drag.hit.army?8:0),drag.hit.army?36:17,drag.hit.army?36:17,0,0,7);c.stroke();c.strokeStyle='#a8382f';c.lineWidth=3.5;c.stroke()}
  if(drag?.ghost){const[x,y]=scr(drag.ghost);game.soldier(c,drag.a.s,x,y,1.35)}}};
fetch('month.json').then(r=>r.json()).then(j=>{D=j;try{S=JSON.parse(localStorage.getItem(KEY))}catch{}if(!S||!D[S.side]||S.phase===undefined)S=fresh('us');S=Object.assign(fresh(S.side),S);return game.ready.then(()=>{game.ground(D.ground);muster();bar();if(S.wait?.s=='report')open('run')})}).catch(e=>{console.error(e);$('side').textContent='The sample month did not load'});
}
