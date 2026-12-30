// How far an army can get, and by what road. Knows terrain, railroads and water, and names nobody.
// Works on a coarse grid of the map. Times are in weeks. All speeds are first guesses, to be tuned by play.
window.travel=(()=>{
const C=16,LIMIT=4.25,SPEED={road:62,light:38,rough:.6,rail:390,water:230},BOARD={rail:.3,water:.7},BLOCK=10;
let W,H,X0,Y0,land,rough,rail,water,held,south,mpc;
// paint shapes on a small canvas and read them back as a grid of 0 and 1
const grid=f=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.setTransform(1/C,0,0,1/C,-X0/C,-Y0/C);g.fillStyle=g.strokeStyle='#fff';f(g);const d=g.getImageData(0,0,W,H).data,o=new Uint8Array(W*H);for(let i=0;i<o.length;i++)o[i]=d[i*4+3]>110?1:0;return o};
const cell=(X,Y)=>{const x=Math.floor((X-X0)/C),y=Math.floor((Y-Y0)/C);return x<0||y<0||x>=W||y>=H?-1:y*W+x};
function init(o){X0=o.X0;Y0=o.Y0;W=Math.ceil(o.W/C);H=Math.ceil(o.H/C);const poly=(g,a)=>{g.beginPath();a.forEach((q,i)=>g[i?'lineTo':'moveTo'](...o.px(...q)));g.fill()};
 land=grid(g=>{for(const p of o.land)g.fill(p)});for(const p of o.towns){const i=cell(...p);if(i>=0)land[i]=1}
 rough=grid(g=>o.rough.forEach(a=>poly(g,a)));held=grid(g=>o.held.forEach(a=>poly(g,a)));south=grid(g=>g.fill(o.south));
 rail=grid(g=>{g.lineWidth=C*1.6;g.stroke(o.rail)});water=grid(g=>{g.lineWidth=C*1.3;for(const p of o.rivers)g.stroke(p)});
 // miles across one cell, row by row, because the map stretches toward the north
 mpc=Float32Array.from({length:H},(_,y)=>{const n=Math.PI*(1-2*((Y0+(y+.5)*C)/256+95)/256);return C/256/256*24901/Math.cosh(n)})}
// who can use the rails and rivers here: 1 for the south, 0 for the north
const mine=(i,s)=>s=='C'?south[i]&&!held[i]:!south[i]||held[i];
function reach(a,foes){const N=W*H,T=new Float32Array(N*3).fill(9),from=new Int32Array(N*3).fill(-1),block=new Uint8Array(N),s=a.s;
 for(const f of foes){const x=(f.p[0]-X0)/C,y=(f.p[1]-Y0)/C,r=BLOCK/mpc[Math.max(0,Math.min(H-1,y|0))];for(let v=Math.floor(y-r);v<=y+r;v++)for(let u=Math.floor(x-r);u<=x+r;u++)if(u>=0&&v>=0&&u<W&&v<H&&Math.hypot(u+.5-x,v+.5-y)<=r)block[v*W+u]=1}
 const pace=a.pace||1,foot=(SPEED.road+SPEED.light*Math.max(0,(30-a.k)/30))*pace,train=SPEED.rail*Math.min(1,30/a.k);
 // a plain binary heap of [time, node]
 const ht=[],hn=[];const push=(t,n)=>{let i=ht.length;ht.push(t);hn.push(n);while(i){const p=i-1>>1;if(ht[p]<=t)break;ht[i]=ht[p];hn[i]=hn[p];i=p}ht[i]=t;hn[i]=n};
 const pop=()=>{const n=hn[0],t=ht.pop(),m=hn.pop(),L=ht.length;if(L){let i=0;for(;;){let k=2*i+1;if(k>=L)break;if(k+1<L&&ht[k+1]<ht[k])k++;if(ht[k]>=t)break;ht[i]=ht[k];hn[i]=hn[k];i=k}ht[i]=t;hn[i]=m}return n};
 const go=(n,t,f)=>{if(t<T[n]&&t<LIMIT){T[n]=t;from[n]=f;push(t,n)}};const s0=cell(...a.p);if(s0<0)return null;block[s0]=0;go(s0,0,-1);const done=new Uint8Array(N*3);
 while(ht.length){const n=pop();if(done[n])continue;done[n]=1;const l=n/N|0,i=n-l*N,t=T[n],x=i%W,y=i/W|0;if(block[i])continue;
  if(l==0){if(rail[i]&&mine(i,s))go(N+i,t+BOARD.rail,n);if(s=='U'&&water[i]&&mine(i,s))go(2*N+i,t+BOARD.water,n)}else if(land[i])go(i,t,n);
  for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){if(!u&&!v)continue;const X=x+u,Y=y+v;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X,m=mpc[Y]*(u&&v?1.414:1);
   if(l==0){if(land[j])go(j,t+m/(foot*(rough[j]?SPEED.rough:1)),n);else if(s=='U')go(2*N+j,t+BOARD.water+m/SPEED.water,n)}
   else if(l==1){if(rail[j]&&mine(j,s))go(N+j,t+m/train,n)}
   else if(!land[j]||water[j]&&mine(j,s))go(2*N+j,t+m/SPEED.water,n);else if(land[j])go(j,t+m/foot,n)}}
 const best=X=>land[X]?T[X]:9;
 return{a,
  at(X,Y){const i=cell(X,Y);return i<0?9:best(i)},
  // nearest reachable spot, so a finger slightly off the coast still counts
  near(X,Y){let b=null,d=9e9;const c=cell(X,Y);if(c<0)return null;const x=c%W,y=c/W|0;for(let v=-3;v<4;v++)for(let u=-3;u<4;u++){const i=(y+v)*W+x+u;if(x+u<0||x+u>=W||y+v<0||y+v>=H||best(i)>=9)continue;const q=u*u+v*v;if(q<d){d=q;b=i}}return b==null?null:d==0?[X,Y]:[X0+(b%W+.5)*C,Y0+((b/W|0)+.5)*C]},
  route(X,Y){let n=cell(X,Y);if(n<0||best(n)>=9)return null;const P=[[X,Y]],d=[0,0,0],t=T[n];while(from[n]>=0){const q=from[n],i=n%N,j=q%N;d[n/N|0]+=i==j?0:mpc[i/W|0]*Math.hypot(i%W-j%W,(i/W|0)-(j/W|0));n=q;P.push([X0+(j%W+.5)*C,Y0+((j/W|0)+.5)*C])}P[P.length-1]=[...a.p];P.reverse();
   return{path:P.filter((q,i)=>i%2==0||i==P.length-1),weeks:t,miles:Math.round(d[0]+d[1]+d[2]),road:d[0],rail:d[1],water:d[2]}},
  // dark veil over the map: clear for this week, darker each week, darkest where the army cannot get
  veil(){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),m=g.createImageData(W,H);for(let i=0;i<N;i++){const t=best(i);m.data[i*4]=24;m.data[i*4+1]=17;m.data[i*4+2]=12;m.data[i*4+3]=t<=1?0:t<=2?45:t<=3?80:t<=4?110:155}g.putImageData(m,0,0);return c}}}
// miles from the nearest friendly railroad, river landing or coast (the coast feeds only the north)
function supply(X,Y,s){const c=cell(X,Y);if(c<0)return 99;const x=c%W,y=c/W|0,r=26;let b=1e9;for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){if(x+u<0||x+u>=W||y+v<0||y+v>=H)continue;const i=(y+v)*W+x+u;if(rail[i]&&mine(i,s)||s=='U'&&(!land[i]||water[i]&&mine(i,s)))b=Math.min(b,Math.hypot(u,v))}return Math.round(b*mpc[y])}
return{init,reach,supply,C}})();
