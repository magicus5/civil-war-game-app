// Where a government can sit. Owns one fact: the capital of each side. Places are judged by what they are, never by name.
export function seats(places,side,war){
  return places.filter(p=>war.allegiance[p.state]===side&&p.control===side&&p.rail)
    .map(p=>{const why=[['its size',Math.log10(p.people)-3],['railroads',.3*p.rail],['works and banks',p.works||0],['distance from the enemy',Math.min(1.5,p.front/200)]];
      if(war.wants===p.state)why.push(['a state to be won over',1]);
      if(p.seat)why.push(['the government is already there',.6]);
      return{id:p.id,score:why.reduce((n,w)=>n+w[1],0),why}}).sort((a,b)=>b.score-a.score);
}
// A capital in a state that is not ours, or that the enemy holds, is no capital: the owner of this fact must choose again.
export const stands=(place,side,war)=>war.allegiance[place.state]===side&&place.control===side;
