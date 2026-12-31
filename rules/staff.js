// The general staff: four desks a side. A man at a desk helps every army a little and is not in the field. A desk may stand empty.
// The chief may also lead an army. Then he helps the others half as much, and his own army is slower to start.
import{clamp,happens,draw}from'./chance.js';
export const DESKS=['chief','works','supply','camps'];
const NEED={chief:p=>(p.move+p.org+p.fight)/3,works:p=>p.org*.8+p.fight*.2,supply:p=>p.org,camps:p=>p.org*.85+p.fight*.15};
export const fits=(p,d)=>NEED[d](p);
// how much a desk helps, 0 (empty) to 1.1
export function aid(w,s,d){const g=w.nat[s].desk?.[d],p=g&&w.P[g];return p&&['desk','army'].includes(p.at)?clamp((fits(p,d)-2.5)/5.5,.05,1.1)*(p.at==='army'?.5:1):0}
export const doubled=(w,g)=>!!g&&w.nat[w.P[g].side].desk?.chief===g&&w.P[g].at==='army';
// where a man goes when his army is taken from him: back to his desk, if he has one
export const rest=(w,g)=>{w.P[g].at=deskOf(w,g)?'desk':'bench'};
export const deskOf=(w,g)=>{for(const s of['U','C'])for(const d of DESKS)if(w.nat[s].desk?.[d]===g)return d;return null};
export function unseat(w,g){const d=deskOf(w,g);if(!d)return;w.nat[w.P[g].side].desk[d]=null;if(w.P[g].at==='desk')w.P[g].at='bench'}
export function seat(w,s,d,g){const N=w.nat[s];N.desk??={};const old=N.desk[d];if(old===g)return;if(old)unseat(w,old);if(g){const field=d==='chief'&&w.P[g].at==='army';unseat(w,g);N.desk[d]=g;if(!field)w.P[g].at='desk'}}
export const eligible=(w,s)=>Object.keys(w.P).filter(g=>{const p=w.P[g];return p.side===s&&p.at==='bench'&&p.since<=w.t&&!p.cav});
// each month: the work teaches, and a man near the president is known to him
export function monthDesks(w,s){const N=w.nat[s];N.desk??={};for(const d of DESKS){const g=N.desk[d],p=g&&w.P[g];if(!p)continue;if(p.at==='bench')p.at='desk';if(p.at!=='desk'&&!(d==='chief'&&w.A.some(a=>a.g===g))){N.desk[d]=null;continue}p.org=clamp(p.org+.02*(9.5-p.org)/5,1,9.5);p.rep.capital=clamp(p.rep.capital+.03,-3,3)}}
export function fillDesks(w,s){const N=w.nat[s];N.desk??={};for(const d of DESKS){const g=N.desk[d];if(g&&!(d==='chief'&&doubled(w,g)&&eligible(w,s).some(x=>w.P[x].rank===3&&fits(w.P[x],d)>4.5))||!happens('posts',.6))continue;const l=eligible(w,s).filter(g=>d!=='chief'||w.P[g].rank===3);const own=l.filter(g=>w.P[g].indoor);const pick=(own.length?own:l.length>5?l:[]).sort((x,y)=>fits(w.P[y],d)-fits(w.P[x],d))[0];if(pick)seat(w,s,d,pick)}}
// who could lead a new force that forms at k, nearest to hand first: [man, where he is now]. own is the army it is taken from.
const FROM=['own','bench','desk','army'];
export function leaders(w,s,own){const l=[],put=(g,from,a)=>{const p=w.P[g];if(p&&!p.cav&&!p.indoor&&p.since<=w.t&&!l.some(q=>q.g===g))l.push({g,from,a})};
  for(const g of own?.staff||[])put(g,'own',own);for(const g of eligible(w,s))put(g,'bench');for(const d of DESKS){const g=w.nat[s].desk?.[d];if(g&&w.P[g].at==='desk')put(g,'desk')}for(const a of w.A)if(a.s===s&&a!==own)for(const g of a.staff)put(g,'army',a);
  const f=g=>w.P[g].rank*.3+w.P[g].rep.press+w.P[g].rep.army*.5;return l.sort((x,y)=>FROM.indexOf(x.from)-FROM.indexOf(y.from)||f(y.g)-f(x.g))}
// he leaves whatever he was doing. A general in chief keeps his desk and does both.
export function take(w,g){if(deskOf(w,g)!=='chief')unseat(w,g);for(const a of w.A)a.staff=a.staff.filter(x=>x!==g);return g}
