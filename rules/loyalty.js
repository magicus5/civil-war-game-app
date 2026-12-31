// Who stands where. Owns two facts: a state's allegiance and a person's side.
// Reads records and names nobody; tools/check-names.py enforces that. Scores are in "logit" units: +1 is a strong push.
export const chance=x=>1/(1+Math.exp(-x));
const sum=a=>a.reduce((n,x)=>n+x,0);

// How strongly an undecided state is pulled out of the Union now, with the reasons, so that advice and reports can use them.
export function pull(state,war){
  const why=[['its own leaning',state.leaning]];
  for(const[k,v]of Object.entries(state.moved||{}))if(war.acts[k])why.push([k,v*war.acts[k]]);
  const near=state.borders.map(b=>war.allegiance[b]);
  const gone=near.filter(a=>a==='south').length,stayed=near.filter(a=>a==='union').length;
  if(gone)why.push(['neighbors that have left',.35*gone]);
  if(stayed)why.push(['neighbors that have stayed',-.35*stayed]);
  if(war.promised===state.id)why.push(['the capital promised to it',.8]);
  return{x:sum(why.map(w=>w[1])),why};
}
export function vote(state,war,draw=Math.random){const p=pull(state,war);return{to:draw()<chance(p.x)?'south':'union',chance:chance(p.x),why:p.why}}

// Which side a person takes, or neither. Asked when the war opens, when his home state decides, when he is offered a post
// by the other side, and when he is captured. Every tie is a weight on the record; the ties are the same for everyone.
export function lean(person,war){
  const t=person.ties,at=s=>({south:1,union:-1})[war.allegiance[s]]||0;
  const why=[['his state',(t.home||0)*at(person.home)]];
  if(person.family)why.push(['his family’s state',(t.family||0)*at(person.family)]);
  if(t.union)why.push(['the Union and his oath',-t.union]);
  if(t.south)why.push(['the Southern cause',t.south]);
  return{x:sum(why.map(w=>w[1])),why};
}
export function side(person,war,draw=Math.random){
  const{x,why}=lean(person,war),out=.12*Math.exp(-Math.abs(x)/2),r=draw(); // a torn man may sit the war out
  return{to:r<out?'neither':draw()<chance(1.6*x)?'south':'union',chance:chance(1.6*x),why};
}
// A man already serving changes sides only if his ties now point hard the other way. Almost nobody does.
export const wavers=(person,war,now)=>{const{x}=lean(person,war);return now==='south'?x<-2.5:x>2.5};
