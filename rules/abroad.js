// Foreign powers, dealings between the two sides, and the peace table.
import{draw,happens,clamp,between,swing,curve,total}from'./chance.js';
import{board,spot,say,other}from'./board.js';
import{shock}from'./turns.js';
import{mood,favor,field,ledger,ports,share}from'./home.js';
// tilt runs from -100 (warm to the side with the navy) to 100 (warm to the other)
export function sway(w,p,d,why){const P=w.pow[p];if(!d)return;P.tilt=clamp(P.tilt+d,-100,100);ledger(P,w,d,why,10)}
export function near(w,d,why){w.deal=clamp(w.deal+d,0,100);w.dealLed??=[];w.dealLed.unshift([w.t,d,why]);w.dealLed.length=Math.min(10,w.dealLed.length)}
// how the war looks from outside. Positive means the breakaway side is winning its case.
export function outlook(w){const o=other(w.sailor),kept=Object.keys(board().places).filter(k=>spot(k).own===o),v=kept.reduce((n,k)=>n+spot(k).v,0),h=kept.reduce((n,k)=>n+(w.at[k].own===o?spot(k).v:0),0),taken=Object.keys(board().places).filter(k=>spot(k).own===w.sailor&&w.at[k].own===o).reduce((n,k)=>n+spot(k).v,0);
  return[['land held',(h/v-.82)*95+taken*2.4],['the last battles',(w.nat[o].trend-w.nat[w.sailor].trend)*4.2],['will at home',(w.nat[o].will-w.nat[w.sailor].will)*.45],['armies in the field',14*Math.log(field(w,o)*1.9/Math.max(1,field(w,w.sailor)))]]}
export const recognitionOdds=(w,p)=>{const P=w.pow[p];if(!P.canRecognize||P.recog)return{x:-9,p:0,why:[]};const why=[['its own leaning',P.tilt*.055],['how the war looks',total(outlook(w))*.045],['want of cotton',(P.cotton||0)*.014],['the slavery question',w.free?-2.1:0],['fear of war with the Union',-1.1],['unwilling to act first',P.waits&&!w.pow[P.waits]?.recog?-1.7:0],['how rarely such steps are taken',-6.2],['the fall of a capital',2.6*shock(w,w.sailor)-2*shock(w,other(w.sailor))],['the war is still young',-Math.max(0,14-w.t)*.35]];const x=total(why);return{x,p:curve(x),why}};
export function monthAbroad(w,tell){const o=other(w.sailor),T=w.nat[o].trade||{got:.5};for(const p in w.pow){const P=w.pow[p];P.busy={};
    if(P.mills){const sold=(w.nat[o].cotton??1)*T.got;P.cotton=clamp((P.cotton||0)+(w.t<7?1.5:w.t<24?6.5*(1-sold*.9)-1:-2.2+3*(1-sold)),0,100);if(P.cotton>50&&w.t<30)sway(w,p,.5,'Idle cotton mills')}
    const look=total(outlook(w));P.tilt=clamp(P.tilt+(P.rest-P.tilt)*.035+(P.canRecognize?look*.022:0),-100,100);
    const R=recognitionOdds(w,p);if(R.p&&happens('abroad',R.p*.5)){P.recog=1;const n=w.data.powers[p].name;tell(w,'*','abroad',`${n} has recognized the ${w.data.sides[o].name} as an independent nation.`,null,1);mood(w,o,10,n+' recognized our independence');mood(w,w.sailor,-7,n+' recognized the enemy');w.nat[o].loan=(w.nat[o].loan||0)+5;w.nat[o].cottonOpen=1;w.nat[w.sailor].ships*=.86}}
  w.deal=clamp(w.deal+(40-w.deal)*.03,0,100)}
// one act a month with each power
export function act(w,s,p,id){const P=w.pow[p],o=other(s),A=w.data.acts[p].find(a=>a.id===id),dir=s===w.sailor?-1:1,N=w.nat[s];if(P.busy?.[s]||N.fav<(A.cost||0)||A.can&&!A.can(w,s))return null;(P.busy??={})[s]=1;favor(w,s,-(A.cost||0));
  const skill=((N.cab.state?.skill||5)-5)*.05,ok=draw('abroad')<clamp((A.p??.65)+skill+(P.tilt*dir)*.003,.05,.95);const out=A.go(w,s,ok,{sway:(d,why)=>sway(w,p,d*dir,why),mood:(d,why)=>mood(w,s,d,why),near:(d,why)=>near(w,d,why),N,P});return{ok,text:out}}
// ---- the peace table. Each term is worth something to each side; a side signs when the whole is better than what it expects from more war.
export const position=(w,s)=>{const o=other(w.sailor),v=total(outlook(w)),will=w.nat[s].will;const lean=s===o?v:-v;return{x:lean*.8+(will-48)*.75,why:[['how the war stands',lean*.8],['its people’s will to go on',(will-48)*.75]]}};
export function weigh(w,s,terms,med){const T=w.data.terms,why=[];let x=0;for(const t of T){const v=t.worth(w,s,terms[t.id]);if(Math.abs(v)>.5)why.push([t.label(terms[t.id]),v]);x+=v}
  const pos=position(w,s),ask=pos.x;x-=ask;why.push(['what it expects from fighting on',-ask]);if(med&&w.pow[med]){const h=6+Math.abs(w.pow[med].tilt)*.02;x+=h;why.push([w.data.powers[med].name+' at the table',h])}const f=9*shock(w,s)-4*shock(w,other(s));if(f)why.push([f>0?'its capital has fallen':'it holds the other side’s capital',f]);x+=f;const c=w.deal*.12-4;x+=c;why.push(['trust between the sides',c]);return{x,p:curve(x/7),why:why.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))}}
export function offer(w,by,terms,med){const o=other(by),W=weigh(w,o,terms,med),yes=draw('peace')<W.p;w.talked=w.t;if(yes){w.over={how:'treaty',terms,med,by,t:w.t};return{yes,W}}near(w,W.p>.25?3:-4,'An offer of peace refused');if(!terms.apart===(by===w.sailor))mood(w,by,-1.2,'An offer of peace was refused');return{yes,W}}
