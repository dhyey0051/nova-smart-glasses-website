(()=>{
const $=id=>document.getElementById(id),file=window.mediaPath=f=>window.embedded?.[f]||f,reel=f=>file('assets/reel/'+f),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const film=$('hudFilm'),fx=$('glitches'),c=fx.getContext('2d'),hero=document.querySelector('.hero'),pix=$('pixels'),pc=pix.getContext('2d'),design=$('object-scene');
film.src=reel('hud.mp4');let playing=false,last=0;
$('hudToggle').onclick=()=>{$('hudToggle').textContent=hero.classList.toggle('quiet')?'Show text':'Hide text'};
window.hudProgress=(p,power)=>{
const on=p>.31&&document.querySelector('.hero-journey').getBoundingClientRect().bottom>0;
if(playing!==on){playing=on;if(on)film.play().catch(()=>{});else film.pause()}
fx.style.opacity=power;hero.style.setProperty('--foot',1-Math.min(1,Math.max(0,(p-.4)*6)));
if(!power||performance.now()-last<54)return;last=performance.now();
let w=fx.width=960,h=fx.height=Math.round(w*hero.clientHeight/hero.clientWidth);
for(let i=0;i<38;i++){let x=Math.random()*w,y=Math.random()*h,a=Math.random()*w*.55,b=1+Math.random()**3*22;c.fillStyle=i%3?'#8c48ff66':'#d5b7ff99';c.fillRect(x,y,a,b);
if(i%2===0){let src=p>.53&&film.readyState>1?film:$('portrait');let sw=src.videoWidth||src.width,sh=src.videoHeight||src.height;c.drawImage(src,0,y/h*sh,sw,b/h*sh,Math.random()*120-60,y,w,b)}}
};
const track=design.parentElement;
function wipe(){
 const s=-track.getBoundingClientRect().top/innerHeight;
 // Both scenes are pinned. Switch layers only behind a fully opaque mosaic.
 const incoming=s>=.5;
 design.style.visibility=incoming?'visible':'hidden';
 hero.style.visibility=incoming?'hidden':'visible';
 hero.inert=incoming;
 if(reduced||s<=0||s>=1){pix.hidden=true;return}
 pix.hidden=false;
 const cell=Math.max(12,innerWidth/90),n=Math.ceil(innerWidth/cell),m=Math.ceil(innerHeight/cell);
 if(pix.width!==n||pix.height!==m){pix.width=n;pix.height=m}
 const colors=['#591bb5','#862dfa','#7335de','#9b5afa','#6932bd'];
 const coverage=Math.min(1,(incoming?1-s:s)/.42);
 pc.clearRect(0,0,n,m);
 for(let y=0;y<m;y++)for(let x=0;x<n;x++){
   const seed=Math.sin(32*x+8.28*y)*48371.29,rand=seed-Math.floor(seed),v=(y+.5)/m;
   if(coverage>=(incoming?v:1-v)*.44+.56*rand){
     pc.fillStyle=colors[Math.floor(rand*5)];pc.fillRect(x,y,1,1)
   }
 }
}
addEventListener('scroll',wipe,{passive:true});addEventListener('resize',wipe);wipe();
const names='Graphite|Sand|Cognac|Porcelain|Smoke|Tiger|Pearl|Carbon|Indigo|Crystal|Graffiti|Lime|Blush|Camo|Neon|Circuit|Arcade|Pixel|Dragon|Racing|Galaxy|Lava|Frost|Gold|Zombie|Hero|Wizard|Space|Pirate|Mafia|Samurai|Dinosaur|Western'.split('|');
const colors='28262b b49b83 95522f d4bda7 908373 b47226 d6c89c 39383a 454499 a491b0 904591 98bd17 dd92b1 537041 e23280 375b66 ed6823 b13968 196446 a92b40 6043a5 b6411d 76badd c99b34 65674a cc3221 53377b 354056 73432e 252329 b34b63 667045 ab6339'.split(' ');
const skinImg=i=>reel('look'+String(i+1).padStart(2,'0')+'.webp'),vid=$('skins'),typed=$('typed');
let auto=!reduced,seen=false,idx=0,loop=0;vid.src=reel('skins.mp4');vid.poster=skinImg(0);
function render(time=vid.currentTime){let t=time*2;idx=Math.min(32,Math.floor(t));let f=t-idx,n=names[idx],len=vid.paused?n.length:Math.ceil(n.length*Math.min(1,f*4.6,(1-f)*5.4));typed.textContent=n.slice(0,len);typed.style.color='#'+colors[idx];$('skinCount').textContent=String(idx+1).padStart(2,'0')+' / 33';}
function animate(){if(vid.paused)return;if(vid.requestVideoFrameCallback){loop=vid.requestVideoFrameCallback((_,f)=>{render(f.mediaTime);animate()})}else{render();loop=requestAnimationFrame(animate)}}
function sync(){if(vid.cancelVideoFrameCallback)vid.cancelVideoFrameCallback(loop);else cancelAnimationFrame(loop);$('playSkin').textContent=auto?'Pause':'Play';if(auto&&seen)vid.play().then(animate).catch(()=>{});else{vid.pause();render()}}
new IntersectionObserver(e=>{seen=e[0].isIntersecting;sync()}).observe(vid);
$('playSkin').onclick=()=>{auto=!auto;sync()};function stepSkin(delta){
 auto=false;
 vid.currentTime=(((idx+delta+names.length)%names.length)+.5)/2;
 sync();
}
$('prevSkin').onclick=()=>stepSkin(-1);
$('nextSkin').onclick=()=>stepSkin(1);
$('graphite').addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return;
 e.preventDefault();stepSkin(e.key==='ArrowLeft'?-1:1);
});
vid.onseeked=()=>render();render();
const photo=$('framePhoto'),frame=$('frame'),finish=$('finish'),tray=$('finishes'),classic=photo.src,portrait=window.NOVA_PORTRAIT,fit=$('frameViews');
let chosen=0,face=false;
function show(){let mode=frame.selectedIndex;
fit.hidden=mode!==0;
$('front').setAttribute('aria-pressed',!face);$('worn').setAttribute('aria-pressed',face);
photo.src=mode===0?(face?portrait.neutral:portrait.tracks.left[32]):mode===1?classic:skinImg(chosen);
photo.alt=frame.value+' / '+finish.textContent;photo.closest('.display').classList.toggle('dark',mode===0);
}
function select(i){chosen=i;let mode=frame.selectedIndex;finish.textContent=mode===2?names[i]:'Graphite';for(let b of tray.children)b.setAttribute('aria-pressed',+b.dataset.i===i);show()}
function refresh(i=0){face=false;let mode=frame.selectedIndex;
$('frameNote').textContent=['The opening portrait frame. A flat brow and softly squared corners.','A rounded lower rim and wider temples, seen in the engineering view.','Choose any of the 33 finishes from the film.'][mode];tray.replaceChildren();
for(let j=0;j<(mode===2?33:1);j++){let b=document.createElement('button');b.dataset.i=j;b.title=names[j];b.setAttribute('aria-label',names[j]);b.style.backgroundColor='#'+colors[j];b.onclick=()=>select(j);tray.append(b)}select(i)}
frame.onchange=()=>refresh();$('worn').textContent='Front';$('front').textContent='Profile';$('worn').onclick=()=>{face=true;show()};$('front').onclick=()=>{face=false;show()};
$('trySkin').onclick=()=>{auto=false;sync();frame.selectedIndex=2;refresh(idx);$('product').scrollIntoView({behavior:reduced?'instant':'smooth'})};
$('saveFrame').onclick=()=>{let a=document.createElement('a');a.href=photo.src;a.download='NOVA-'+frame.value+'-'+finish.textContent+'.webp';a.click()};
$('saveFrame').firstChild.textContent='Save this look ';refresh()
})();

