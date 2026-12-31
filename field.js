// The picture at the head of a battle report. k: 0 disaster, 1 setback, 2 victory, 3 triumph. Drawn in code, so it is ours.
window.fieldArt=(cv,{k,own,foe,flag})=>{const dpr=Math.min(3,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight,c=cv.getContext('2d');cv.width=w*dpr;cv.height=h*dpr;
 const back=document.createElement('canvas');back.width=cv.width;back.height=cv.height;const b=back.getContext('2d');b.scale(dpr,dpr);
 let seed=7+k;const rnd=()=>(seed=seed*16807%2147483647)/2147483647; // only the look of the picture, never play
 const SKY=[['#1c1512','#5a2418','#a8452a'],['#5d6468','#868b8a','#b3aea0'],['#7fa0b4','#c9d3c6','#f3e2b4'],['#4f7fa6','#f0b95c','#fbe9b0']][k],HILL=[['#2a1c16','#1a120e'],['#5d6353','#42483b'],['#7f8a5c','#5b6a3f'],['#8b8a4e','#5d6a35']][k];
 const g=b.createLinearGradient(0,0,0,h*.8);SKY.forEach((q,i)=>g.addColorStop(i/2,q));b.fillStyle=g;b.fillRect(0,0,w,h);
 const hx=w*.5,hy=h*.62;if(k==3){b.fillStyle='rgba(255,244,200,.28)';for(let i=0;i<13;i++){const a=Math.PI+i*Math.PI/12-.06;b.beginPath();b.moveTo(hx,hy);b.lineTo(hx+Math.cos(a)*w*1.2,hy+Math.sin(a)*w*1.2);b.lineTo(hx+Math.cos(a+.12)*w*1.2,hy+Math.sin(a+.12)*w*1.2);b.fill()}b.fillStyle='#fff3cd';b.beginPath();b.arc(hx,hy,h*.17,0,7);b.fill()}
 const puff=(x,y,r,s)=>{const q=b.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,s);q.addColorStop(1,s.replace(/[\d.]+\)$/,'0)'));b.fillStyle=q;b.fillRect(x-r,y-r,2*r,2*r)};
 const hill=(y,a,s,f)=>{b.fillStyle=s;b.beginPath();b.moveTo(0,h);for(let x=0;x<=w;x+=6)b.lineTo(x,y+Math.sin(x/w*5+f)*a+Math.sin(x/w*13+f)*a*.25);b.lineTo(w,h);b.fill()};
 hill(h*.62,h*.045,HILL[0],1);
 for(let i=0;i<[16,9,6,5][k];i++)puff(rnd()*w,h*(.45+rnd()*.22),h*(.1+rnd()*.16),k?'rgba(236,230,214,.34)':'rgba(30,20,16,.6)');
 const man=(s,x,y,z,flip)=>{b.save();b.translate(x,y);if(flip)b.scale(-1,1);game.soldier(b,s,0,0,z);b.restore()};
 // the enemy on the far ridge: going in a victory, holding it in a defeat
 for(let i=0;i<[7,5,3,4][k];i++)man(foe,w*(k>1?.72+i*.08:.52+i*.075),h*(.66+rnd()*.02),h/420*(k>1?.6:.8),k<2);
 hill(h*.84,h*.05,HILL[1],3.4);
 const n=[3,5,6,9][k];for(let i=0;i<n;i++)man(own,w*(k?(i+.6)/(n+.2):.1+i*.13),h*(.93+(i%2)*.05),h/420*[1.15,1.3,1.45,1.6][k],!k);
 if(k==1){b.strokeStyle='rgba(230,232,230,.35)';b.lineWidth=1;for(let i=0;i<90;i++){const x=rnd()*w*1.1,y=rnd()*h,l=8+rnd()*10;b.beginPath();b.moveTo(x,y);b.lineTo(x-l*.3,y+l);b.stroke()}}
 if(!k){b.strokeStyle='#120c09';b.lineWidth=h*.014;b.beginPath();b.arc(w*.83,h*.9,h*.07,0,7);b.moveTo(w*.83-h*.07,h*.9);b.lineTo(w*.83+h*.07,h*.9);b.moveTo(w*.83,h*.83);b.lineTo(w*.83,h*.97);b.moveTo(w*.83,h*.9);b.lineTo(w*.97,h*.99);b.stroke()}
 // the flag: streaming, flying, hanging or falling
 const fw=h*[.36,.4,.46,.56][k],fh=fw*2/3,px=w*[.62,.5,.5,.5][k],py=h*[.95,.92,.93,.93][k],len=h*[.55,.68,.72,.8][k],tilt=[.3,0,0,-.03][k],still=matchMedia('(prefers-reduced-motion:reduce)').matches,im=new Image();
 const draw=t=>{c.setTransform(dpr,0,0,dpr,0,0);c.drawImage(back,0,0,w,h);c.save();c.translate(px,py);c.rotate(tilt);c.strokeStyle='#2b1c10';c.lineWidth=Math.max(3,h*.014);c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(0,-len);c.stroke();c.fillStyle='#d9b655';c.beginPath();c.arc(0,-len,h*.013,0,7);c.fill();
  if(k==1){ // no wind: the cloth hangs down the staff in folds, its corner lowest. Built once, then it only stirs.
   if(!draw.still){const q=draw.still=document.createElement('canvas'),z=3,W2=fw*.62*z,H2=fw*1.12*z;q.width=W2;q.height=H2;const g=q.getContext('2d'),n=Math.ceil(W2/2);
     for(let i=0;i<n;i++){const u=i/n,x=u*W2*.86,fold=Math.sin(u*15+.6),y=H2*(.02+.42*Math.pow(u,1.25))+fold*H2*.012;g.setTransform(1,.62,0,1,x,y);g.drawImage(im,u*im.width*.98,0,Math.max(1,im.width/n),im.height,0,0,W2/n*1.05+1,H2*.52*(1-.1*u));g.fillStyle=fold>0?`rgba(255,250,232,${fold*.2})`:`rgba(18,10,6,${-fold*.42})`;g.fillRect(0,0,W2/n*1.05+1,H2*.52*(1-.1*u))}}
   const q=draw.still,sway=still?0:Math.sin(t/1100)*.018;c.save();c.translate(1,-len+h*.02);c.transform(1,0,sway,1,0,0);c.drawImage(q,0,0,q.width/3,q.height/3);c.restore();c.restore();return}
  const N=40,amp=[.05,.02,.045,.06][k]*fw,sag=[.5,0,.05,0][k],limp=[.72,1,1,1][k];for(let i=0;i<N;i++){const u=i/N,x=u*fw*limp,y=-len+h*.02+Math.sin(u*7-t/260)*amp*u+sag*fh*u*u;c.drawImage(im,u*im.width,0,im.width/N,im.height,x,y,fw*limp/N+.7,fh);const s=Math.cos(u*7-t/260)*(k>1?.16:.08)*u;c.fillStyle=s>0?`rgba(255,250,230,${s})`:`rgba(20,10,5,${-s})`;c.fillRect(x,y,fw*limp/N+.7,fh)}c.restore()};
 im.onload=()=>{const t0=performance.now(),go=t=>{if(!cv.isConnected||!cv.offsetParent)return;draw(t-t0);if(!still)requestAnimationFrame(go)};go(t0)};
 im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240" viewBox="0 0 30 20" preserveAspectRatio="none">${flag}</svg>`)};
