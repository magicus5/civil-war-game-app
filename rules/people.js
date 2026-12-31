// Soldiers and politicians. Owns their standing, health and posts. Standing has three parts, because the three can disagree:
// press (newspapers and the public), army (the men and officers), capital (the president's circle and the legislature).
import{draw,happens,swing,clamp,between}from'./chance.js';
import{unseat}from'./staff.js';
export const AXES=['press','army','capital'];
export const AXIS={press:'Newspapers and public',army:'His soldiers',capital:'The capital'};
export const TRAITS={ // what a habit does. Numbers multiply gains or losses, or add a push every month
  boaster:{t:'sees to it that his successes are known',win:{press:1.5,capital:.6},loss:{press:.7,capital:1.2}},
  modest:{t:'claims little for himself',win:{press:.7,capital:1.1},loss:{press:.9}},
  quarrel:{t:'quarrels with superiors and equals',month:{capital:-.05}},
  secretive:{t:'tells nobody his plans',month:{capital:-.02},move:.5},
  beloved:{t:'is loved by his men',month:{army:.07},loss:{army:.5}},
  martinet:{t:'drills and punishes hard',month:{army:-.06},drill:1.35},
  patron:{t:'has friends in high places',month:{capital:.05},loss:{capital:.6}},
  politician:{t:'was a politician first, and has voters behind him',loss:{capital:.7},sack:2},
  drinker:{t:'is dogged by talk of drink',loss:{press:1.4}},
  fighter:{t:'fights wherever he is sent',win:{army:1.2}},
  outsider:{t:'has enemies in the old army',win:{press:.8},loss:{capital:1.3}}};
export const who=(w,g)=>w.P[g];
// a force's name inside a sentence
export const the=n=>/^(\S+ )?\S+’s /.test(n)?n:'the '+n;
export const The=n=>{const t=the(n);return t[0].toUpperCase()+t.slice(1)};
export const last=(w,g)=>g?w.data.short?.[g]||w.P[g].name.split(' ').at(-1):'A senior officer';
const trait=(p,k)=>(p.tr||[]).map(t=>TRAITS[t]?.[k]).filter(Boolean);
// one entry for each cause. A second push for the same cause in the same week replaces nothing and is folded in.
export function rate(w,g,ax,d,why,kind){const p=w.P[g];if(!p||!d)return;for(const t of trait(p,kind||'x'))d*=t[ax]||1;
  const v=clamp(p.rep[ax]+d,-3,3);const real=v-p.rep[ax];p.rep[ax]=v;
  const e=p.led.find(e=>e.t===w.t&&e.wk===w.wk&&e.why===why);if(e)e[ax]=(e[ax]||0)+real;else p.led.unshift({t:w.t,wk:w.wk,why,[ax]:real});p.led.length=Math.min(p.led.length,14)}
export const fame=p=>(p.rep.press+p.rep.army+p.rep.capital)/3;
export const seenSkill=p=>{const k=clamp(p.known,0,1),pub=5+fame(p)*1.3;return p.fight*k+pub*(1-k)};
export const free=(w,s)=>Object.keys(w.P).filter(g=>{const p=w.P[g];return p.side===s&&p.at==='bench'&&p.since<=w.t&&!p.cav&&!p.indoor});
export const officers=(w,a)=>[a.g,...a.staff].filter(Boolean);
export const senior=(w,l)=>l.slice().sort((x,y)=>w.P[y].rank-w.P[x].rank||fame(w.P[y])-fame(w.P[x]));
export function learn(p,k,n){p[k]=clamp(p[k]+n*(9.5-p[k])/5,1,9.5)}
// fall in battle
export function fall(w,g,heat,where){const p=w.P[g],r=draw('fate');if(r>heat*(.5+p.bold))return null;
  const dead=happens('fate',.38);p.at=dead?'dead':'wounded';p.back=dead?999:w.t+1+Math.floor(between('fate',1,6));p.note=(dead?'Killed at ':'Wounded at ')+where+'.';
  if(dead&&fame(p)>.4)rate(w,g,'press',.5,'His death in battle');return dead?'killed':'wounded'}
export function monthPeople(w,tell){for(const g in w.P){const p=w.P[g];if(p.at==='dead'||p.at==='retired'||p.since>w.t)continue;
    for(const m of trait(p,'month'))for(const ax in m)p.rep[ax]=clamp(p.rep[ax]+m[ax]*(p.at==='army'?1:.3),-3,3);
    p.rep.press*=.965;p.rep.capital*=.985; // yesterday's news
    if(p.old&&w.t>3&&p.at!=='retired'&&happens('fate',.14)){unseat(w,g);p.at='retired';p.note='Retired, old and unwell.';tell(p.side,'people',`${p.name} has retired. He is too old and too ill to go on.`);continue}
    if(p.at==='wounded'&&w.t>=p.back){p.at='bench';p.note='';tell(p.side,'people',`${p.name} has recovered and asks for a command.`)}
    if(p.at==='captured'&&w.t>=p.back&&w.deal>25){p.at='bench';p.note='';tell(p.side,'people',`${p.name} has been exchanged and is free to serve.`)}
    if(p.at==='army'&&happens('fate',.0035)){const dead=happens('fate',.35);p.at=dead?'dead':'wounded';p.back=w.t+3;p.note=dead?'Died of fever.':'Ill.';vacate(w,g);tell(p.side,'people',dead?`${p.name} has died of fever.`:`${p.name} is ill and must rest for some months.`)}
    if(p.at==='army'&&trait(p,'month').length&&(p.tr||[]).includes('quarrel')&&happens('quarrel',.07)){const a=w.A.find(a=>a.g===g||a.staff.includes(g));if(a){const o=a.g===g?a.staff[0]:a.g;const pair=[g,o].sort().join();if(o&&!(w.t-(w.feud?.[pair]??-99)<8)){(w.feud??={})[pair]=w.t;rate(w,g,'capital',-.3,'A quarrel with '+last(w,o));rate(w,o,'capital',-.15,'A quarrel with '+last(w,g));a.m=clamp(a.m-.03,0,1);tell(p.side,'people',`${last(w,g)} and ${last(w,o)} are quarreling, and each has written to the capital about it.`)}}}}}
export function vacate(w,g){for(const a of w.A){a.staff=a.staff.filter(x=>x!==g);if(a.g===g)succeed(w,a)}}
// When every known officer has a post, someone comes up from the ranks, so an army is never without a commander.
export function colonel(w,s){const n=w.up=(w.up||0)+1,l=w.data.sides[s].ranks,id='up'+n,t=()=>clamp(4.6+swing('talent',1.3),2,8.5);w.P[id]={name:l[(n-1)%l.length],side:s,rank:1,since:w.t,fight:t(),move:t(),org:t(),bold:clamp(.5+swing('talent',.2),.05,.95),tr:[],rep:{press:0,army:0,capital:0},cav:0,known:.05,at:'bench',led:[],wins:0};return id}
export function succeed(w,a){const l=senior(w,a.staff);a.g=l[0]||senior(w,free(w,a.s))[0]||w.A.filter(x=>x!==a&&x.s===a.s&&x.staff.length).sort((x,y)=>y.staff.length-x.staff.length)[0]?.staff.at(-1)||colonel(w,a.s);for(const x of w.A)if(x!==a)x.staff=x.staff.filter(y=>y!==a.g);if(a.g){a.staff=a.staff.filter(x=>x!==a.g);w.P[a.g].at='army';w.P[a.g].post=a.id}return a.g}
export function crew(w,a){const want=a.k<8?1:a.k<25?2:3;while(a.staff.length<want){const l=free(w,a.s).filter(g=>w.P[g].rank<=(w.P[a.g]?.rank||3)&&!(w.P[g].rank===3&&fame(w.P[g])>.3));if(!l.length)break;
    const g=l.sort((x,y)=>score(w,a,y)-score(w,a,x))[0];w.P[g].at='army';a.staff.push(g)}}
const score=(w,a,g)=>fame(w.P[g])+(w.P[g].near===w.region(a.at)?1.5:0)+draw('posts')*1.2;
// How a man would take being passed over or removed: what it costs the president
export function cost(w,g){const p=w.P[g];const x=Math.max(0,p.rep.press)*.8+Math.max(0,p.rep.capital)*.8+Math.max(0,p.rep.army)*.4-Math.max(0,-p.rep.capital)*.5;return clamp(Math.round(1+x*((p.tr||[]).includes('politician')?1.6:1)),0,6)}
export const lead=a=>1; 
export const nature=p=>[p.bold>.72?'bold':p.bold<.34?'careful':null,...(p.tr||[]).map(t=>TRAITS[t]?.t)].filter(Boolean);
export const talent=p=>[swing('talent',.75),swing('talent',.75),swing('talent',.7)];
