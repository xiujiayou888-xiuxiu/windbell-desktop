// Local catalogue + native state. Browsing never triggers a download.
const wallStore=new Map(wallList.map(x=>[x.id,{...x,state:'cloud',progress:0}]));
const hasWall=x=>!x||['saved','built','local'].includes(x.state);
const wallPlayable=n=>!nativeMode||hasWall(wallStore.get(n));
function wallSize(bytes){return bytes>=1048576?(bytes/1048576).toFixed(1)+' MB':Math.ceil(bytes/1024)+' KB'}
function wallAction(n){
 const x=wallStore.get(n);
 if(!nativeMode||hasWall(x))return '应用搭配';
 if(x.state==='checking')return '校验中…';
 if(x.state==='fetching')return '取消下载 · '+x.progress+'%';
 if(['invalid','disk','failed'].includes(x.state))return '重新下载';
 return '下载 · '+wallSize(x.bytes);
}
function wallStatus(n){
 const x=wallStore.get(n);
 if(!nativeMode||!x)return '';
 return ({built:'内置',saved:'已下载',local:'本机',checking:'正在校验',cloud:'预览',fetching:'下载中',busy:'请等待上一张下载完成',failed:'连接失败，请重试',invalid:'校验失败，请重试',disk:'写入失败，请检查磁盘空间'})[x.state]||'';
}
function connectWalls(){
 if(!nativeMode)return;
 window.chrome.webview.addEventListener('message',e=>{
  if(e.data?.kind!=='walls')return;
  const changed=[];
  for(const info of e.data.items){
   const x=wallStore.get(info.id);if(!x)continue;
   const before=hasWall(x);
   Object.assign(x,info);
   if(x.state==='saved'&&x.name.endsWith('.webp'))art[x.id]='https://shanhai.invalid/still/'+x.id+'.webp';
   if(!before&&hasWall(x))changed.push(x.id);
  }
  if(changed.includes(picture)&&scene){
   document.body.style.setProperty('--art','url('+wall(picture)+')');
   scene.style.backgroundImage='url('+wall(picture)+')';
   wallpaperLayer(scene,picture);
  }
  document.dispatchEvent(new CustomEvent('wall-status',{detail:changed}));
 });
}
