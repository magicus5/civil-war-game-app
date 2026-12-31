// The home front: opinion, money, men, the blockade, the cabinet and the legislature. Owns every fact in w.nat and w.st except capitals.
import{draw,happens,clamp,between,swing,curve}from'./chance.js';
import{board,spot,say,other}from'./board.js';

export const ledger=(o,w,d,why,n=16)=>{o.led??=[];const e=o.led.find(e=>e[0]===w.t&&e[2]===why);if(e)e[1]+=d;else o.led.unshift([w.t,d,why]);o.led.length=Math.min(o.led.length,n)};
const mine=(w,s)=>Object.keys(w.st).filter(k=>w.st[k].side===s);
// opinion in every state of one side. A state may be named to move it alone.
export function mood(w,s,d,why,st){if(!d)return;for(const k of st?[st]:mine(w,s))w.st[k].wear=clamp(w.st[k].wear-d*(d>0?clamp(w.st[k].wear/35,.25,1.2):clamp((108-w.st[k].wear)/70,.25,1.1)),0,100);if(st)ledger(w.st[st],w,d,why,8);else ledger(w.nat[s],w,d,why);tally(w,s)}
export function tally(w,s){let n=0,p=0;for(const k of mine(w,s)){n+=(100-w.st[k].wear)*w.st[k].all;p+=w.st[k].all}w.nat[s].will=p?n/p:0;return w.nat[s].will}
export function favor(w,s,d){w.nat[s].fav=clamp(w.nat[s].fav+d,0,9)}
export const minister=(w,s,o)=>w.nat[s].cab[o];
const able=(w,s,o)=>((minister(w,s,o)?.skill||4)-5)*.04; // -0.16 to +0.16
export const field=(w,s)=>w.A.filter(a=>a.s===s).reduce((n,a)=>n+a.k,0);
export const under=(w,s)=>field(w,s)+Object.keys(w.at).reduce((n,k)=>n+(w.at[k].own===s?w.at[k].gar:0),0)+w.nat[s].depot;
export const ports=(w,s)=>Object.keys(board().places).filter(k=>spot(k).own===s&&w.at[k].own===s&&w.data.ports[k]);
// how tightly each station is watched, 0 to 0.95
export function watch(w){const o={},N=w.nat[w.sailor],P=ports(w,other(w.sailor)),sh=N.watch,sum=Object.keys(sh).reduce((n,z)=>n+(P.some(k=>w.data.ports[k][0]===z)?sh[z]+.4:0),0)||1;
  for(const z in sh){const here=P.filter(k=>w.data.ports[k][0]===z),ships=N.ships*(sh[z]+.4)/sum;o[z]=here.length?clamp(ships/(here.length*58),0,1)**.8*.95:1}return o}
export function trade(w){const s=other(w.sailor),N=w.nat[s],W=watch(w);let got=0,top=0,lost=0;for(const k in w.data.ports)top+=w.data.ports[k][1];
  for(const k of ports(w,s)){const[z,v]=w.data.ports[k],r=(N.risk[z]??2)/4,catchp=W[z]*(.35+.5*r);got+=v*(.25+.95*r)*(1-catchp)*(1-W[z]*.45);lost+=v*r*catchp*.055}
  const ground=w.data.back.filter(k=>w.at[k].own===s).length*.035;return{got:clamp(got/top*(.35+.65*N.runners)+ground,0,1.2),lost:lost/top*6,watch:W}}
export function monthHome(w,tell){const T=trade(w);for(const s of['U','C']){const N=w.nat[s],O=w.nat[other(s)],n=under(w,s),sail=s===w.sailor;
    // money, in millions a month
    const homes=Object.keys(board().places).filter(k=>spot(k).own===s&&spot(k).v>=3),kept=homes.filter(k=>w.at[k].own===s).length/homes.length;
    const yard=Object.values(w.at).filter(P=>P.own===s&&(P.build||P.depot)).length*(sail?1.2:.6);const pay=(sail?.105*n*(.6+.4*N.price):.075*n*Math.sqrt(N.price)),make=N.war*(sail?5:2.2),fleet=sail?1+N.build*3.4:0,need=pay+make+fleet+yard;
    const tax=(sail?13+N.tax*8:1.5+N.tax*3.4)*(.45+.55*kept)*(N.will/65)*(1+able(w,s,'treasury')),abroad=sail?5:T.got*9*(N.cotton??1);
    const loan=Math.max(0,(sail?34:13)*clamp((N.will-22)/42,0,1.25)*(1+able(w,s,'treasury')*2)*(sail?1:Math.max(.15,1-w.t*.022))+(N.loan||0));
    const gap=Math.max(0,need-tax-abroad-loan),paper=gap*(.25+.1875*N.print),owed=gap-paper;N.owed=owed/need;
    const rise=paper/(sail?1250:185*(1+N.price/9))+(sail?0:.012*(1-T.got))+N.war*(sail?.0006:.0025)-(gap?0:.004);N.price=clamp(N.price*(1+rise),1,150);N.book={pay,make,fleet,need,tax,abroad,loan,paper,owed,rise};
    if(N.owed>.08)for(const a of w.A)if(a.s===s)a.m=clamp(a.m-N.owed*.09,.05,1);
    // arms
    const shops=w.data.shops[s].filter(k=>w.at[k].own===s).length/w.data.shops[s].length;const aim=sail?.9+.038*N.war:.79+.028*N.war+.095*Math.min(1,T.got)+.075*shops;N.kit+=(aim*(1-N.owed*.25)+able(w,s,'war')*.35-N.kit)*.16;
    N.horse+=((sail?.52+Math.min(.36,w.t*.013):.8-Math.max(0,w.t-26)*.012)-N.horse)*.12;
    // men
    let raised=0;for(const k of mine(w,s)){const S=w.st[k],hold=S.home===s?share(w,k,s):S.home===other(s)?0:.55*share(w,k,s),zeal=clamp((100-S.wear)/62,.05,1.4),rush=w.t<8?2.5-w.t*.19:1,f=(sail?.0205:.0245)*zeal*rush+(N.draft||0)*(sail?.0052:.0085)*(S.exempt?.4:1);const m=Math.min(S.pool*f*hold,S.pool);S.pool-=m;raised+=m;if(N.draft)S.wear=clamp(S.wear+.32*N.draft*(S.touchy||1),0,100)}
    if(N.black)raised+=Math.min(N.black.pool*.05,7),N.black.pool*=.95;raised*=.72*(1+able(w,s,'war'));N.depot+=raised;N.raised=raised;
    // weariness: time, losses, prices, and whether the war is being won
    for(const k of mine(w,s)){const S=w.st[k];const lost=(N.lost.m*1+N.recent*.0)/N.all*(sail?62:36),far=share(w,k,s)<.6?.7:0;S.wear=clamp(S.wear+(sail?.36:.3)*(S.touchy||1)+lost+Math.max(0,Math.log(N.price))*(sail?.5:.27)+far-clamp(N.trend,-4,4)*.34-(S.wear-38)*.022,0,100)}
    // a side that must conquer to win cannot sit still for free
    const idle=w.t-(N.moved??0)-2,hurry=w.data.sides[s].hurry||0;if(hurry&&idle>0)mood(w,s,-hurry*Math.min(2.6,.45*idle),'The armies have not moved');
    N.month={lost:N.lost.m};N.lost.m=0;N.trend*=.72;favor(w,s,N.will>62?2.4:N.will>42?2:1.4);tally(w,s);N.house=clamp(N.house+(N.will-N.house)*.09,0,100);
    if(sail){N.ships=Math.min(640,N.ships+3+N.build*4.6*(1+able(w,s,'navy')))}else N.runners=clamp(N.runners+.05-T.lost*.5+able(w,s,'navy')*.05,.12,1);N.trade=T;N.speech=Math.max(0,(N.speech||0)-1)}}
export const share=(w,st,s)=>{let a=0,b=0;const P=board().places;for(const k in P)if(P[k].st===st){b+=P[k].v;if(w.at[k].own===s)a+=P[k].v}return b?a/b:1};
// ---- what a president can do with his favors
export const court=(w,s,st)=>{const S=w.st[st];if(w.nat[s].fav<1)return 0;favor(w,s,-1);mood(w,s,3.5+2*draw('politics'),'The governor was sent for, and heard',st);S.asked=w.t;return 1};
export const press=(w,s,st)=>{const S=w.st[st],n=Math.min(S.pool*.05,14);S.pool-=n;w.nat[s].depot+=n*.8;mood(w,s,-5.5*(S.touchy||1),'More men were demanded',st);S.pressed=w.t;return n*.8};
export const speak=(w,s)=>{const N=w.nat[s];if(N.fav<1)return 0;favor(w,s,-1);const d=(1.7+clamp(N.trend,-1,2)*.5)/(1+(N.speech||0));N.speech=(N.speech||0)+1.6;mood(w,s,Math.max(.2,d),'An address to the country');return 1};
export const lobby=(w,s)=>{if(w.nat[s].fav<1)return 0;favor(w,s,-1);w.nat[s].house=clamp(w.nat[s].house+5+3*draw('politics'),0,100);return 1};
export function appoint(w,s,office,m){const N=w.nat[s],old=N.cab[office],c=old?clamp(Math.round(old.pull*1.2+.6),0,4):0;if(N.fav<c)return 0;favor(w,s,-c);if(old?.pull>1)mood(w,s,-old.pull*.55,`${old.name} was dismissed`);N.house=clamp(N.house+(m.pull-(old?.pull||0))*2.2,0,100);N.cab[office]=m;m.from=w.t;(N.gone??=[]).push(old?.name);return 1}
export const sackCost=o=>o?clamp(Math.round(o.pull*1.2+.6),0,4):0;
// ---- elections
export function rival(w,s,talk){const G=Object.keys(w.P).filter(g=>{const p=w.P[g];return p.side===s&&['bench','army','wounded'].includes(p.at)&&p.votes!==0&&p.rep.press+p.rep.capital*-.45>1.1&&p.rep.capital<.6&&p.rank>=3&&!(p.tr||[]).includes('modest')});
  const g=G.sort((x,y)=>w.P[y].rep.press-w.P[x].rep.press)[0];return g?{name:w.P[g].name,g,peace:.35}:{...w.data.rivals[Math.floor(draw('vote')*w.data.rivals.length)]}}
export function vote(w,s,R){const N=w.nat[s],why=[['how weary the voters are',(N.will-50)*.075],['the course of the war lately',clamp(N.trend,-5,5)*.24],['prices',-Math.log(N.price)*.45],['the rival’s name',R.g?-.35-w.P[R.g].rep.press*.12:0],['a president in office',.5]];const x=why.reduce((n,q)=>n+q[1],0)+swing('vote',.35);return{won:x>0,x,share:clamp(50+x*5.5,30,70),why}}
