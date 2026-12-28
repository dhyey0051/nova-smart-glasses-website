(()=>{"use strict";
const sec=document.querySelector('.engineering'),title=document.getElementById('stageTitle'),desc=document.getElementById('stageText'),callouts=document.getElementById('callouts');
const phrases=[['Nothing unnecessary.','The same frame, from the exterior to its internal technology.'],['Precision, uncovered.','The optical, electronic and mechanical pieces reveal their construction.'],['Made whole again.','Scroll back to explore the sequence again.']];
const object=document.querySelector(".object-reveal"),hero=document.querySelector(".hero");let focus='',lastP=0,smooth=0,target=0,stage=-1;
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)};
function status(){let hp=clamp(scrollY/hero.offsetHeight);hero.style.setProperty("--hero-y",hp*65+"px");hero.style.setProperty("--hero-scale",1+hp*.12);let ob=clamp(-object.getBoundingClientRect().top/Math.max(1,object.offsetHeight-innerHeight));object.style.setProperty("--object-scale",1.02+ob*.42);object.style.setProperty("--object-copy",1-ob*.58);let p=clamp(-sec.getBoundingClientRect().top/(sec.offsetHeight-innerHeight));if(Math.abs(p-lastP)>.0015){focus='';document.querySelectorAll('.callout').forEach(x=>x.classList.remove('active'))}lastP=p;target=(p<.48?ease((p-.13)/.31):1-ease((p-.58)/.33));smooth+=(target-smooth)*.11;if(Math.abs(smooth-target)<.001)smooth=target;let st=p<.23?0:p<.78?1:2;if(st!==stage){stage=st;title.textContent=phrases[st][0];desc.textContent=phrases[st][1];document.querySelectorAll('[data-stage]').forEach(x=>x.setAttribute('aria-current',Number(x.dataset.stage)===st?'true':'false'))}callouts.classList.toggle('shown',smooth>.92);callouts.querySelectorAll('button').forEach(b=>{b.tabIndex=smooth>.92?0:-1});window.NovaModel?.update({explosion:smooth,progress:p,focus});requestAnimationFrame(status)}
requestAnimationFrame(status);
sec.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return;
 e.preventDefault();
 const next=Math.max(0,Math.min(2,stage+(e.key==='ArrowLeft'?-1:1)));
 const btn=sec.querySelector('[data-stage="'+next+'"]');
 if(e.target.id!=='gl')btn.focus({preventScroll:true});
 btn.click();
});

document.querySelectorAll('[data-stage]').forEach(b=>b.addEventListener('click',()=>{let p=[.04,.51,.97][Number(b.dataset.stage)];window.scrollTo({top:sec.offsetTop+(sec.offsetHeight-innerHeight)*p,behavior:'smooth'})}));

document.querySelectorAll('.callout').forEach(b=>b.addEventListener('click',()=>{focus=focus===b.dataset.group?'':b.dataset.group;document.querySelectorAll('.callout').forEach(x=>x.classList.toggle('active',x.dataset.group===focus))}));
document.querySelector('.menu').addEventListener('click',e=>{let nav=document.querySelector('header nav'),open=nav.classList.toggle('open');e.currentTarget.textContent=open?'Close ×':'Menu +';e.currentTarget.setAttribute('aria-expanded',open)});
document.querySelectorAll('header nav a').forEach(a=>a.addEventListener('click',()=>{document.querySelector('header nav').classList.remove('open');document.querySelector('.menu').textContent='Menu +';document.querySelector('.menu').setAttribute('aria-expanded','false')}));
})();




