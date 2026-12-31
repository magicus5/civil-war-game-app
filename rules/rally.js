// Divided country: people who live under one side and lean to the other. They join an army of their own side when it stands among them, and go home when it cannot feed them, or leaves.
// The regions, how many men each could give, and their names are data (`divided`), so any war can have its own. Nothing here knows which region it is.
import{happens,clamp,between}from'./chance.js';
import{board,spot,say,other,armiesAt,miles}from'./board.js';
import{strong}from'./battle.js';
import{who,last}from'./people.js';
export const TUNE={base:-4.2,ground:2.4,stir:1.9,own:.55,fear:.95,hunger:1.6,most:.6,sworn:.03,hungry:[0,0,.15,.32],away:.07};
const places=new WeakMap();
export const within=d=>{let l=places.get(d);if(!l){l=d.places||Object.keys(board().places).filter(k=>spot(k).st===d.st);places.set(d,l)}return l};
// the regions around k where side s has friends
export const divided=(w,k,s)=>(w.data.divided||[]).find(d=>d.side===s&&within(d).includes(k));
export const regions=(w,k)=>(w.data.divided||[]).filter(d=>within(d).includes(k));
// what is left there, and how stirred the people are. Made when first asked for, so older saves go on.
export const people=(w,d)=>(w.rally??={})[d.id]??={left:d.men,stir:0};
export const held=(w,d,s)=>{let a=0,b=0;for(const k of within(d)){b+=spot(k).v;if(w.at[k].own===s)a+=spot(k).v}return a/b};
// a victory or a town taken gives them heart, and a defeat takes it away
export function stirUp(w,k,s,n){for(const d of regions(w,k)){const P=people(w,d);P.stir=clamp(P.stir+(d.side===s?n:-n),-1,1.6)}}
// how readily they would come in to army a at k: a sum of named reasons, as everywhere
export function call(w,a,k=a.at,sup=a.sup){const d=divided(w,k,a.s);if(!d||w.at[k].own==='N')return null;const P=people(w,d),p=who(w,a.g),g=held(w,d,a.s),us=w.A.filter(x=>x.s===a.s&&(x===a||miles(x.at,k)<60)).reduce((n,x)=>n+strong(x),0),them=w.A.filter(x=>x.s!==a.s&&miles(x.at,k)<90).reduce((n,x)=>n+strong(x),0);
  const why=[[`how much of ${d.name} your side holds`,TUNE.ground*g],['news of victories and defeats there',TUNE.stir*P.stir],[p?`${last(w,a.g)} is one of their own`:'',p&&p.home===d.st?TUNE.own:0],['the enemy army close by',-TUNE.fear*clamp(them/Math.max(1,us),0,2)],['an army that cannot feed its men',sup>=2?-TUNE.hunger*(sup-1):0]];
  const x=TUNE.base+why.reduce((n,q)=>n+q[1],0),rate=1/(1+Math.exp(-x));return{d,P,why,rate,left:P.left,week:Math.min(P.left*rate,a.k*TUNE.most)}}
const bring=(a,id,n)=>{(a.loc??={})[id]=(a.loc[id]||0)+n};
export const locals=(w,a)=>Object.entries(a.loc||{}).map(([id,k])=>[(w.data.divided||[]).find(d=>d.id===id),k]).filter(q=>q[0]&&q[1]>=.1);
// joining and parting of armies keeps count of them
export function join(a,b){for(const id in a.loc||{})bring(b,id,a.loc[id])}
export function part(a,b){const f=b.k/(a.k+b.k);for(const id in a.loc||{}){const n=a.loc[id]*f;a.loc[id]-=n;bring(b,id,n)}}
// once a week
export function rally(w,tell,men){for(const a of w.A){
    for(const[d,n0]of locals(w,a)){const n=Math.min(n0,a.k*.8),home=within(d).includes(a.at),go=n*Math.max(TUNE.hungry[a.sup]||0,home?0:TUNE.away)*between('rally',.7,1.3),P=people(w,d);a.k-=go;P.left+=go*.6;w.nat[a.s].lost.sick+=go;a.loc[d.id]=Math.max(0,n-go)*(a.sup<2&&home?1-TUNE.sworn:1);a.went0=(a.went0||0)+go;
      if(a.went0>=.8){tell(w,'*','local',`About ${men(a.went0)} ${d.people} have left ${last(w,a.g)} and gone home. ${a.sup>=2?'He could not feed them.':`They joined to fight in ${d.name}, and he has left it.`}`,a.at,a.went0>=3);a.went0=0}}
    if(a.leg&&a.leg.m!=='road'||w.at[a.at].siege&&w.at[a.at].siege.s!==a.s)continue;const c=call(w,a);if(!c)continue;const n=c.week*between('rally',.6,1.4)/Math.max(1,armiesAt(w,a.at,a.s).length);if(n<.05)continue;
    a.q=(a.q*a.k+.14*n)/(a.k+n);a.m=(a.m*a.k+.68*n)/(a.k+n);a.worn=a.worn*a.k/(a.k+n);a.k+=n;c.P.left-=n;bring(a,c.d.id,n);a.came=(a.came||0)+n;
    if(a.came>=1){tell(w,'*','local',`About ${men(a.came)} ${c.d.people} have come in to join ${last(w,a.g)} near ${say(a.at)}.`,a.at,a.came>=3);a.came=0}}
  for(const id in w.rally||{})w.rally[id].stir*=.8}
// what holding k would bring side s, for the men who choose where to go
export const promise=(w,k,s)=>{let v=0;for(const d of regions(w,k)){const P=people(w,d),all=within(d).reduce((n,q)=>n+spot(q).v,0);v+=P.left*(d.side===s?.16:0)*spot(k).v/all}return v};
