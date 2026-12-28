(()=>{
const canvas=document.getElementById('pov-stream'),ctx=canvas.getContext('2d'),section=canvas.parentElement,btn=document.getElementById('stream-control'),strip=document.createElement('canvas'),paint=strip.getContext('2d');
const sources=['reel/1','pov/walking','reel/2','reel/0','pov/cycling','reel/3'].map(f=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.loop=true;v.preload='auto';v.src=mediaPath('assets/'+f+'.mp4');v.onloadeddata=queue;return v});
let running=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=false,offset=0,t0=0,id=0,w,h,dpr,band,tiles=[],paths=[],length=0,period;
function layout(){
w=section.clientWidth;h=section.clientHeight;dpr=Math.min(1.55,devicePixelRatio);canvas.width=w*dpr;canvas.height=h*dpr;
const mobile=w<780;band=mobile?Math.min(.205*w,100):Math.min(.117*w,.159*h,225);
const curves=mobile?[
[-.25,.32,.24,.30,.91,.36,.82,.54],[.82,.54,.78,.68,.19,.71,.19,.57],[.19,.57,.19,.44,.83,.37,1.25,.37]
]:[[-.18,.14,.19,.115,.38,.18,.493,.43],[.493,.43,.608,.685,.53,.862,.401,.804],[.401,.804,.274,.747,.348,.503,.586,.359],[.586,.359,.715,.281,.89,.217,1.18,.248]];
let pts=[],s=0;
for(let [a,b,c,d,e,f,g,k] of curves)for(let i=pts.length?1:0;i<=260;i++){
let t=i/260,u=1-t,x=w*(a*u**3+3*c*u*u*t+3*e*u*t*t+g*t**3),y=h*(b*u**3+3*d*u*u*t+3*f*u*t*t+k*t**3),q=pts.at(-1);
if(q)s+=Math.hypot(x-q.x,y-q.y);pts.push({x,y,s})}
length=s;let j=1;tiles=[];
for(let l=0;l<s;l+=3){while(j<pts.length-1&&pts[j].s<l)j++;let a=pts[j-1],b=pts[j],t=(l-a.s)/(b.s-a.s),r=Math.atan2(b.y-a.y,b.x-a.x);tiles.push({x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y),r,l,nx:-Math.sin(r),ny:Math.cos(r)})}
const mid=tiles.findIndex(v=>v.l>pts[mobile?260:520].s);
function edge(list,d){const p=new Path2D();list.forEach(({x,y,nx,ny},i)=>p[i?'lineTo':'moveTo'](x+nx*d,y+ny*d));return p}
paths=[tiles.slice(0,mid+3),tiles.slice(mid)].map(list=>{let p=edge(list,-band/2);for(let i=list.length-1;i>=0;i--){let a=list[i];p.lineTo(a.x+a.nx*band/2,a.y+a.ny*band/2)}p.closePath();return {list,p,rails:[-1,1].map(k=>edge(list,k*(band/2+Math.max(7,band*.073))))}});
period=0;for(let v of sources){v.startAt=period;v.span= Math.round(band*(([sources[1],sources[4]].includes(v)?1.55:.87)));period+=v.span}
strip.width=period+20;strip.height=Math.ceil(band*1.45);queue()
}
function queue(){if(!id&&visible)id=requestAnimationFrame(draw)}
function draw(t){
id=0;if(!visible)return;if(running&&t-t0<24){queue();return}
if(running)offset+=Math.min(t-t0,70)*Math.max(.071,w*.000055);t0=t;
let first=sources.find(v=>v.readyState>=2);if(!first){queue();return}
for(let v of sources){let source=v.readyState>=2?v:first,sw=source.videoWidth,sh=source.videoHeight,scale=Math.max(v.span/sw,band/sh),cw=v.span/scale,ch=band/scale;paint.drawImage(source,(sw-cw)/2,(sh-ch)/2,cw,ch,v.startAt,0,v.span,strip.height)}
paint.drawImage(strip,0,0,20,strip.height,period,0,20,strip.height);
ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
for(let {list,p,rails} of paths){
ctx.save();ctx.fillStyle='#292533';ctx.shadowColor=list[0].l===0?'#1509262a':'transparent';ctx.shadowBlur=band*.13;ctx.shadowOffsetY=band*.045;ctx.fill(p);ctx.restore();
ctx.save();ctx.clip(p);
for(let {x,y,r,l} of list){
let u=((l-offset)%period+period)%period;let a=Math.cos(r)*dpr,b=Math.sin(r)*dpr;ctx.setTransform(a,b,-b,a,x*dpr,y*dpr);ctx.drawImage(strip,u,0,8,strip.height,-4,-band*.51,8.2,band*1.02)}
ctx.restore();ctx.lineCap='round';
rails.forEach((path,i)=>{ctx.save();ctx.strokeStyle='#8235ec';ctx.lineWidth=Math.max(2,band*.018);ctx.setLineDash([band*1.18,band*.25,band*.06,band*.36]);ctx.lineDashOffset=list[0].l-offset*(i?1.38:1.15)+i*band;ctx.stroke(path);ctx.restore()})
}
if(running)queue()
}
function sync(){btn.textContent=running?'Pause motion':'Play motion';btn.setAttribute('aria-label',btn.textContent);for(let v of sources){if(running&&visible)v.play().catch(()=>{});else v.pause()}queue()}
btn.onclick=()=>{running=!running;sync()};layout();new ResizeObserver(layout).observe(section);new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()}).observe(section)
})();

