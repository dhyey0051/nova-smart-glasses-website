(()=>{
"use strict";
const journey=document.querySelector('.hero-journey'),hero=journey.querySelector('.hero'),canvas=document.getElementById('portrait'),ctx=canvas.getContext('2d',{alpha:false}),grain=document.getElementById('film-grain'),gctx=grain.getContext('2d'),pov=journey.querySelector('.lens-pov'),phase=document.getElementById('hero-phase');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=(x,a,b)=>{let p=clamp((x-a)/(b-a));return p*p*(3-2*p)},lerp=(a,b,t)=>a+(b-a)*t;
const data=window.NOVA_PORTRAIT||{},tracks=data.tracks||{},neutral=new Image(),cache=new Map(),pending=new Map();
neutral.src=data.neutral||'assets/portrait.webp';let lastImage=null;let tx=0,ty=0,gx=0,gy=0,amount=0,dir='right',p=0,lastNoise=0;
const sourceW=data.width||1280,sourceH=data.height||720,lensU=data.lens?.[0]||.57,lensV=data.lens?.[1]||.40;
function load(d,i){const arr=tracks[d];if(!arr?.length)return; i=clamp(Math.round(i),0,arr.length-1);const key=d+':'+i;if(cache.has(key)||pending.has(key))return;const im=new Image();pending.set(key,im);im.onload=()=>{pending.delete(key);cache.set(key,im);while(cache.size>48)cache.delete(cache.keys().next().value)};im.onerror=()=>pending.delete(key);im.src=arr[i]}
function get(d,i){const arr=tracks[d];if(!arr?.length)return neutral;const key=d+':'+i;let im=cache.get(key);if(im){cache.delete(key);cache.set(key,im);return im}
 let best=-1,dist=Infinity;for(const k of cache.keys()){const [a,b]=k.split(':');if(a!==d)continue;let diff=Math.abs(Number(b)-i);if(diff<dist){best=Number(b);dist=diff}}return best>=0?cache.get(d+':'+best):neutral}
function prepare(d,i){const arr=tracks[d];if(!arr?.length)return;load(d,i);for(let k=1;k<=8;k++){load(d,i+k);load(d,i-k)}for(const key of Object.keys(tracks))if(key!==d){load(key,0);load(key,1)}}
for(const k of Object.keys(tracks)){for(let i of [0,1,2,3,5,8])load(k,i)}
function pointer(x,y){if(reduce||p>.1)return;const r=hero.getBoundingClientRect();tx=clamp((x/r.width-.5)*2,-1,1);ty=clamp(((y-r.top)/r.height-.5)*2,-1,1)}
window.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')pointer(e.clientX,e.clientY)},{passive:true});hero.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')pointer(e.clientX,e.clientY)},{passive:true});
document.addEventListener('pointerleave',()=>{tx=ty=0});window.addEventListener('blur',()=>{tx=ty=0});
grain.width=1000;grain.height=563;let noise=gctx.createImageData(grain.width,grain.height),noise32=new Uint32Array(noise.data.buffer);
function drawNoise(now,strength){if(strength<.006||now-lastNoise<72)return;lastNoise=now;for(let i=0;i<noise32.length;i++){let k=Math.random()*256|0;noise32[i]=0xff000000|k<<16|k<<8|k}gctx.putImageData(noise,0,0)}
function tick(now){
 const r=journey.getBoundingClientRect(),w=hero.clientWidth,h=hero.clientHeight;p=clamp(-r.top/Math.max(1,journey.offsetHeight-h-innerHeight));if(r.bottom<0||r.top>innerHeight){requestAnimationFrame(tick);return}
 const active=p<.10&&!reduce;gx+=((active?tx:0)-gx)*.14;gy+=((active?ty:0)-gy)*.14;
 const dirX=gx<0?'left':'right',dirY=gy<0?'up':'down';let targetDir=Math.abs(gx)>=Math.abs(gy)*.9?dirX:dirY;if(Math.abs(Math.abs(gx)-Math.abs(gy))<.15 && (dir===dirX||dir===dirY))targetDir=dir;
 const targetAmount=active?clamp(Math.max(Math.abs(gx),Math.abs(gy))*1.24):0;
 // A directional switch passes through exactly the same neutral pose. Nothing is warped.
 let dest=targetDir===dir?targetAmount:0;amount+=(dest-amount)*(dest===0?.22:.15);if(amount<.018){amount=0;if(active)dir=targetDir} 
 const arr=tracks[dir]||[],frame=Math.round(amount*(arr.length-1));let im=neutral;
 if(amount>.015&&arr.length){prepare(dir,frame);im=get(dir,frame)}else if(active&&arr.length){load(dir,0);im=get(dir,0)}
 if(p>.155)im=neutral;if(im?.complete&&im.naturalWidth)lastImage=im;
 const dpr=Math.min(2,devicePixelRatio||1),cw=Math.round(w*dpr),ch=Math.round(h*dpr);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
 const zoomT=reduce?0:smooth(p,.12,.53),z=Math.exp(zoomT*Math.log(27)),mob=w<801;
 // On mobile the portrait is deliberately positioned lower; for desktop it fills frame.
 const base=mob?Math.max(w/sourceW,h*.72/sourceH):Math.max(w/sourceW,h/sourceH),bw=sourceW*base,bh=sourceH*base;
 const bx=(w-bw)*.5,by=mob?h-bh:(h-bh)*.5;
 const initX=bx+bw*lensU,initY=by+bh*lensV,centerT=smooth(p,.10,.34),lx=lerp(initX,w*.5,centerT),ly=lerp(initY,h*.5,centerT);
 const dw=bw*z,dh=bh*z,dx=lx-dw*lensU,dy=ly-dh*lensV;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#151719';ctx.fillRect(0,0,w,h);if(lastImage)ctx.drawImage(lastImage,dx,dy,dw,dh);
 const copy=1-smooth(p,.075,.22),orb=smooth(p,.10,.18)*(1-smooth(p,.35,.46)),aperture=smooth(p,.385,.60),reach=Math.hypot(Math.max(lx,w-lx),Math.max(ly,h-ly)),pr=p>.385?lerp(dw*.0035,reach*1.04,aperture):0,povCopy=smooth(p,.57,.69),grainPower=reduce?0:.78*smooth(p,.12,.34)*(1-smooth(p,.60,.665));
 let vars={'--hero-copy':copy,'--gaze-x':(gx*22)+'px','--gaze-y':(gy*22)+'px','--line-opacity':.6*(1-smooth(p,.14,.32)),'--lens-x':lx+'px','--lens-y':ly+'px','--orb-size':clamp(dw*.025,100,Math.max(w,h)*1.25)+'px','--orb-rotation':(p*150+now/1100%360)+'deg','--orb-opacity':orb,'--portal-radius':pr+'px','--portal-r':(pr*2)+'px','--edge-opacity':p>.385?(1-smooth(p,.53,.61))*.48:0,'--pov-visible':p>.385?'visible':'hidden','--pov-copy':povCopy,'--pov-y':(30*(1-povCopy))+'px','--pov-scale':1.11-.11*aperture,'--grain-opacity':grainPower};
 for(const [k,v] of Object.entries(vars))hero.style.setProperty(k,v);journey.querySelector('.hero-type').style.pointerEvents=copy>.5?'auto':'none';pov.style.pointerEvents=povCopy>.7?'auto':'none';pov.inert=povCopy<.7;
 const title=p<.15?'01 / LIVE PORTRAIT':p<.66?'02 / THROUGH THE OPTICS':'03 / THROUGH YOUR EYES';if(title!==phase.textContent)phase.textContent=title;
 drawNoise(now,grainPower);window.hudProgress?.(p,grainPower);requestAnimationFrame(tick)
}
requestAnimationFrame(tick);
const preview=document.querySelector('.link-preview'),previewImg=document.getElementById('preview-image'),previewTitle=document.getElementById('preview-title'),previewKicker=document.getElementById('preview-kicker'),productSrc=document.querySelector('#framePhoto').src,povSrc=getComputedStyle(document.querySelector('.pov-photo')).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
const links={design:[productSrc,'DESIGN','The object'],inside:[window.NOVA_FRAMES?.at(-1)||productSrc,'ENGINEERING','Inside NOVA'],experience:[povSrc||productSrc,'EXPERIENCE','Through the lens']};
for(const a of document.querySelectorAll('[data-preview]')){const show=()=>{let [src,k,t]=links[a.dataset.preview];previewImg.src=src;previewKicker.textContent='NOVA / '+k;previewTitle.textContent=t;preview.classList.add('active')};const hide=()=>preview.classList.remove('active');a.addEventListener('mouseenter',show);a.addEventListener('focus',show);a.addEventListener('mouseleave',hide);a.addEventListener('blur',hide);a.addEventListener('click',hide)}
})();
