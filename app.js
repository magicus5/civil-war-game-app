// Installing and updating. A new version found when the game opens is used at once; one that arrives during play waits for a tap or the next start.
(()=>{if(!('serviceWorker'in navigator))return;const sw=navigator.serviceWorker,had=!!sw.controller,t0=Date.now();let touched=false,going=false;
addEventListener('pointerdown',()=>touched=true,{once:true,capture:true});navigator.storage?.persist?.();
sw.addEventListener('controllerchange',()=>{if(had&&!going){going=true;location.reload()}});
const bar=w=>{if(document.getElementById('newver'))return;const d=document.createElement('div');d.id='newver';d.setAttribute('role','status');const s=document.createElement('span'),b=document.createElement('button'),n=document.createElement('button');s.textContent='A new version is ready.';b.textContent='Use it now';n.textContent='Later';b.onclick=()=>w.postMessage('go');n.onclick=()=>d.remove();d.append(s,b,n);document.body.append(d)};
const ready=w=>{if(!had)return;!touched&&Date.now()-t0<20000?w.postMessage('go'):bar(w)};
const watch=w=>w&&w.addEventListener('statechange',()=>{if(w.state=='installed'&&sw.controller)ready(w)});
sw.register('sw.js',{updateViaCache:'none'}).then(r=>{if(r.waiting&&sw.controller)ready(r.waiting);watch(r.installing);r.addEventListener('updatefound',()=>watch(r.installing));let last=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>6e5){last=Date.now();r.update().catch(()=>{})}})}).catch(()=>{});
})();
