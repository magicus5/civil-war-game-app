// Chance is drawn when it is needed. Each system asks by name, so tests can load one system's dice without touching another's.
let source=()=>Math.random();
export const setDraw=f=>{source=f||(()=>Math.random())};
export const draw=system=>source(system);
export const between=(sys,a,b)=>a+draw(sys)*(b-a);
export const happens=(sys,p)=>draw(sys)<p;
// a bell curve with the given spread
export const swing=(sys,sd)=>sd*(draw(sys)+draw(sys)+draw(sys)+draw(sys)-2)*1.732;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const curve=x=>1/(1+Math.exp(-x));
export const total=l=>l.reduce((n,x)=>n+x[1],0);
