
const Prism=(()=>{
 const {kit,register}=Tide,{groups,seq,svg,time,pad}=kit;
 const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
 const escapeHtml=s=>String(s).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
 function textAt(el,s){s=String(s);if(el&&el.textContent!==s)el.textContent=s}
 const stamp=(t,n=0)=>new Date(t.getFullYear(),t.getMonth(),t.getDate()+n,12);
 const clock=seconds=>pad(Math.floor(seconds/60))+':'+pad(Math.floor(seconds%60));
 const vector=(w,h,d,cls='')=>svg(w,h,`<g stroke-linejoin="round" stroke-linecap="round">${d}</g>`,cls);
 const marks=(x,y,r,count,hi=5,dim=6)=>seq(i=>`<path d="M${x} ${y-r}v${i%hi?dim:dim+5}" stroke-width="${i%hi?1.2:2.5}" opacity="${i%hi?.49:1}" transform="rotate(${360*i/count} ${x} ${y})"/>`,count);
 const tipKey=(i,html,style='',name='')=>`<button data-g="${i}" title="${name||'切换到'+groups[i]}" aria-label="${name||groups[i]}" style="${style}">${html}</button>`;
 const groupKeys=(cls='',draw=(i,g)=>g)=>`<div class="${cls}">${groups.map((g,i)=>tipKey(i,draw(i,g),'--j:'+i)).join('')}</div>`;
 function onExit(c,f){c.signal.addEventListener('abort',f,{once:true})}
 function wait(c,ms,fn){
   const id=setTimeout(run,ms);
   function remove(){clearTimeout(id);c.signal.removeEventListener('abort',remove)}
   function run(){remove();if(!c.signal.aborted)fn()}
   onExit(c,remove);return remove;
 }
 function fx(c,node,keys,duration=420,easing='cubic-bezier(.17,.82,.24,1)',opts={}){
   if(!node||c.preview||c.signal.aborted||c.api.reduced())return null;
   const a=node.animate(keys,{duration,easing,...opts});
   const stop=()=>a.cancel(),clear=()=>c.signal.removeEventListener('abort',stop);
   a.onfinish=a.oncancel=clear;onExit(c,stop);return a;
 }
 const inside=(e,el)=>{const r=el.getBoundingClientRect();return [clamp((e.clientX-r.x)/r.width),clamp((e.clientY-r.y)/r.height)]};
 const point=(d,el)=>{
   const r=el.getBoundingClientRect(),center=px({clientX:r.x+r.width*.5,clientY:r.y+r.height*.5});
   return Math.atan2(d.y-center.y,d.x-center.x);
 };
 // --stop follows the pointer between detents. The actual application group
 // changes on release, so crossing several stops won't open the wrong app.
 function rail(c,target,step,vertical=false,cycle=false){
   const n=typeof target==='string'?c.q(target):target;
   let start=0;
   const apply=a=>n.style.setProperty('--stop',String(a));
   const at=d=>start+(vertical?d.dy:d.dx)/step;
   c.watch(g=>apply(g));
   c.drag(n,()=>{start=c.group},d=>{
     n.classList.add('p-grab');
     apply(clamp(at(d),0,3));
   },d=>{
     n.classList.remove('p-grab');
     const v=Math.round(at(d)),next=cycle?(v%4+4)%4:clamp(v,0,3);
     apply(next);c.pick(next,v-start);
   });
 }
 // Follow angular displacement across the 0 / 360 degree boundary.
 function roll(c,target,step=90,paint=(n,a)=>n.style.setProperty('--spin',a+'deg')){
   const n=c.q(target);let phi=0,total=0,turn=0;
   c.watch((g,d)=>{
     const steps=(g-turn%4+4)%4;
     turn+=steps>2||(steps===2&&d<0)?steps-4:steps;
     paint(n,turn*step);
   });
   c.drag(n,d=>{phi=point(d,n);total=0},d=>{
     n.classList.add('p-grab');
     const here=point(d,n),diff=here-phi;
     total+=Math.atan2(Math.sin(diff),Math.cos(diff))*180/Math.PI;phi=here;
     paint(n,turn*step+total);
   },d=>{
     n.classList.remove('p-grab');
     const hops=!d.dx&&!d.dy?0:Math.sign(total)*Math.floor(Math.abs(total/step)+.68);
     if(hops){turn+=hops;c.pick(c.group+hops,hops)}
     paint(n,turn*step);
   });
 }
 return {...kit,register,groupKeys,rail,roll,clamp,fx,onExit,textAt,wait,inside,stamp,clock,marks,vector,tipKey,point,escapeHtml};
})();

