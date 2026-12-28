(()=>{
'use strict';
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const $=s=>document.querySelector(s),hero=$('.hero'),track=$('.design-track'),pixel=$('#pixels');
const nodes=[];
function split(el){
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const parts=[];while(walker.nextNode())parts.push(walker.currentNode);
 let index=0;
 for(const node of parts){
  if(!node.textContent.trim())continue;
  const frag=document.createDocumentFragment();
  for(const token of node.textContent.match(/\s+|\S+/gu)||[]){
   if(/^\s+$/.test(token)){frag.append(token);continue}
   const word=document.createElement('span');word.className='type-word';
   for(const ch of Array.from(token)){
    const glyph=document.createElement('span');glyph.className='type-glyph';glyph.style.setProperty('--glyph',Math.min(index++,45));glyph.textContent=ch;word.append(glyph);
   }
   frag.append(word)
  }
  node.replaceWith(frag)
 }
 return index;
}
function register(selector,gate,delay=0){
 document.querySelectorAll(selector).forEach(el=>{
  const count=split(el);if(!count)return;
  el.dataset.type='waiting';el.style.setProperty('--delay',delay+'ms');nodes.push({el,gate,count,played:false})
 })
}
const rectVisible=el=>{let r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight*.94&&getComputedStyle(el).visibility==='visible'};
const vars=n=>Number(hero.style.getPropertyValue(n)||0);
const heroGate=()=>vars('--hero-copy')>.6&&getComputedStyle(hero).visibility==='visible';
const hudGate=()=>vars('--pov-copy')>.84&&getComputedStyle(hero).visibility==='visible'&&!hero.classList.contains('quiet');
const objectGate=()=>pixel.hidden&&getComputedStyle($('.manifesto')).visibility==='visible';
register('.hero-type h1',heroGate);register('.hero-type .intro',heroGate,180);
register('.hudType h2',hudGate);
register('.manifesto-title h2',objectGate);register('.manifesto-copy p',objectGate,100);
register('.config h2',()=>true);
function tick(){
 for(const n of nodes){
  const ready=n.gate()&&rectVisible(n.el);
  if(ready&&!n.played){
   n.played=true;n.el.dataset.type='playing';const t=660+Math.min(n.count,46)*23+Number.parseInt(n.el.style.getPropertyValue('--delay')||0);
   setTimeout(()=>{if(n.played)n.el.dataset.type='done'},t)
  }else if(!ready&&n.played){
   // Replay only when returning to the section, never while the text is already visible.
   const r=n.el.getBoundingClientRect();
   if(!n.gate()||r.bottom<0||r.top>innerHeight){n.played=false;n.el.dataset.type='waiting'}
  }
 }
 requestAnimationFrame(tick)
}
function dynamic(el){
 if(!el)return;
 let animation;
 const replay=()=>{animation?.cancel();animation=el.animate([{clipPath:'inset(0 100% 0 0)',opacity:.2,transform:'translateY(9px)'},{clipPath:'inset(0 0% 0 0)',opacity:1,transform:'translateY(0)'}],{duration:520,easing:'cubic-bezier(.16,.84,.25,1)'})}
 new MutationObserver(replay).observe(el,{childList:true,characterData:true,subtree:true})
}
dynamic($('#stageTitle'));dynamic($('#stageText'));
const title=$('.studio h2');if(title){const txt=title.firstChild;if(txt?.nodeType===3){const s=document.createElement('span');s.className='studio-lead';s.textContent=txt.textContent;txt.replaceWith(s);s.style.cssText='font:inherit;letter-spacing:inherit;display:inline;width:auto;text-shadow:none';register('.studio-lead',()=>true)}}
requestAnimationFrame(tick)
})();

(()=>{const link='a[href="#design"]',track=document.querySelector('.design-track');const jump=()=>window.scrollTo({top:Math.round(track.getBoundingClientRect().top+scrollY+innerHeight+1),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.querySelectorAll(link).forEach(a=>a.addEventListener('click',e=>{e.preventDefault();history.pushState(null,'','#design');jump()}));window.addEventListener('hashchange',()=>{if(location.hash==='#design')jump()});if(location.hash==='#design')window.addEventListener('load',jump,{once:true})})();
