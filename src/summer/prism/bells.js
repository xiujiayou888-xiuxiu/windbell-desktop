
const PrismBells=(()=>{
 const {read,save}=Tide.kit;
 const stamp='prism.bells',jobs={},dues=read(stamp,{});
 const fire=n=>{
   if(!dues[n])return;
   delete dues[n];save(stamp,dues);
   const el=document.createElement('button');
   el.className='p-alarm';
   el.type='button';
   el.innerHTML=I(n===63?'twilight':'backto',25)+`<span>${n===63?'休息一下，起来走走吧':'雪镇到站了，已到提醒时间'}</span>`+I('close',19);
   el.setAttribute('aria-label',el.textContent+'，点此关闭');el.setAttribute('aria-live','polite');
   el.onclick=()=>el.remove();shell.append(el);
   setTimeout(()=>el.remove(),24000)
 };
 function arm(n,at){
   clearTimeout(jobs[n]);
   if(at){dues[n]=at;jobs[n]=setTimeout(()=>fire(n),Math.max(0,at-Date.now()))}
   else delete dues[n];
   save(stamp,dues);
 }
 for(const n of [63,90])if(dues[n])arm(n,dues[n]>=Date.now()-300000?dues[n]:0);
 return {arm,get:n=>Number(dues[n])||0};
})();

