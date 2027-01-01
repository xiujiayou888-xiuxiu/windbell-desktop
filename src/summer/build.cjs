const fs=require('fs'),p=require('path');
process.chdir(p.resolve(__dirname,'../atlas'));
const get=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const out=p.resolve(__dirname,'installer/build');
fs.mkdirSync(out,{recursive:true});
const assets=p.resolve(__dirname,'../../assets');
const studio=require('./studio.json'),tides=[...require('./tides/catalog.json'),...require('./prism/catalog.json')];
const library=require('./wallpapers/catalog.json');
const movies=Object.fromEntries(tides.map(t=>[t.id,t.file]));
fs.writeFileSync(p.join(out,'manifest.json'),JSON.stringify(movies));
const movieIds=[],customIds=[],lib={},layers=[''],art=[''],tiny=[''];
const svg=body=>'data:image/svg+xml;base64,'+Buffer.from(body).toString('base64');
const scene=body=>svg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000">'+body+'</svg>');
function landscape(id) {
 const tone=tides.find(t=>t.id===id)?.tone||studio[id-55]?.[3];
 const night=tone?tone.includes('dark'):[1,3,5,8,9,10,11,13,15,20,21,22,23,27,31,33,44,48,50,53].includes(id);
 const hue=(id*43+210)%360, x=480+id*173%850,y=220+id*47%238;
 const color=(h,s,l)=>'hsl('+h+','+s+'%,'+l+'%)';
 const top=color(hue,58,night?11:48),mid=color(hue+22,72,night?39:78),end=color(hue+84,86,night?74:93);
 let body='<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="'+top+'"/><stop offset=".45" stop-color="'+mid+'"/><stop offset=".7" stop-color="'+end+'"/><stop offset="1" stop-color="'+top+'"/></linearGradient><radialGradient id="a"><stop stop-color="#fff4bb" stop-opacity=".65"/><stop offset="1" stop-color="#fff4bb" stop-opacity="0"/></radialGradient></defs><path fill="url(#g)" d="M0 0H1600V1000H0Z"/>';
 body+='<circle cx="'+x+'" cy="'+y+'" r="350" fill="url(#a)"/><circle cx="'+x+'" cy="'+y+'" r="'+(66+id%73)+'" fill="#fff8df"/>';
 for(let j=0;j<6;j++){
   let d='M0 1000';
   for(let k=0;k<=80;k++){
    const height=560+j*70+90*Math.sin(id*.73+j*2.1+k*.07)+28*Math.sin(k*.27+j)+11*Math.cos(k*.57+id);
    d+=' L'+k*20+' '+Math.round(height);
   }
   body+='<path fill="'+color(hue+j*4,42,night?38-j*6:77-j*9)+'" opacity=".84" d="'+d+' V1000Z"/>';
 }
 return scene(body);
}
function badge(name,key){
 const hue=[...String(key)].reduce((a,b)=>a*31+b.charCodeAt(0),0)%360;
 const text=Array.from(name)[0].toUpperCase();
 return svg('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" rx="21" fill="hsl('+hue+',52%,42%)"/><text x="40" y="55" text-anchor="middle" fill="white" font-family="Segoe UI, Microsoft YaHei, sans-serif" font-size="42" font-weight="bold">'+text+'</text></svg>');
}
const labels={1:'爱奇艺',2:'AI',3:'电脑管家',4:'抖音',5:'豆包',6:'飞书',8:'即梦',9:'剪映',10:'万兴脑图',11:'网易云音乐',12:'微信',13:'WorkBuddy',14:'影刀',15:'加速器',16:'图像编辑',17:'任务管理',18:'Antigravity',19:'CC Switch',20:'ChatGPT',21:'Clash Verge',22:'Claude',24:'用量统计',25:'DeepSeek',26:'Docker Desktop',27:'EV录屏',28:'GitHub Desktop',29:'Google Chrome',30:'AI 助手',31:'Grok',32:'ima',33:'LibTV',34:'Muse',35:'Obsidian',36:'OPPO 互联',37:'QQ',38:'动态桌面',39:'UU 远程',40:'WPS Office',41:'ZCode',42:'哔哩哔哩',43:'游戏中心',44:'腾讯视频'};
const links=Object.entries(labels).map(([id,name])=>({id:Number(id),name:name+'.lnk'}));
fs.writeFileSync(p.join(out,'links.json'),JSON.stringify(links));
for(const [key,name] of Object.entries({...labels,bin:'回',files:'文',pc:'PC',folder:'图'}))lib[key]=badge(name,key);
for(let i=1;i<=library.length;i++){
 const image=p.join(assets,i+'.webp'),video=p.join(assets,i+'.mp4');
 if(fs.existsSync(image))customIds.push(i);
 art[i]=fs.existsSync(image)?'data:image/webp;base64,'+fs.readFileSync(image).toString('base64'):landscape(i);
 const preview=p.join(__dirname,'wallpapers',i+'.webp');
 const item=library.find(row=>row.id===i);
 if(!item||!fs.existsSync(preview))throw Error('Missing wallpaper '+i);
 if(!fs.existsSync(image))art[i]='data:image/webp;base64,'+fs.readFileSync(preview).toString('base64');
 if(!customIds.includes(i))customIds.push(i);
 if(item.name.endsWith('.mp4')&&!fs.existsSync(video))movieIds.push(i);
 tiny[i]=art[i];
 if(i<=90)layers[i]=scene('');
 if(fs.existsSync(video)){
  const name=movies[i]?p.join(i>=116?'万象新作':'流光新作',movies[i]):({1:'紫月',57:'赤霞临风',58:'红伞夜雨',59:'银发月潮',85:'海风回眸'})[i]+'.mp4';
  if(!movies[i]&&![1,57,58,59,85].includes(i))throw Error('Unsupported video slot '+i);
  if(!fs.statSync(video).size||fs.statSync(video).size>160000000)throw Error('Empty or oversized video '+i);
  const dest=p.join(out,'App','动态壁纸',name);
  fs.mkdirSync(p.dirname(dest),{recursive:true});fs.copyFileSync(video,dest);movieIds.push(i);
 }
}


let js=get('../ui.js')+'\n'+get('../layout.js');
js+=get('../sh/shared.js').replace(/const wall=id=>.*?;/,'const wall=id=>art[id];').replace(/src="\.\.\/\$\{typeof id[^"]+"/,'src="${lib[id]}"').replace('const nicks={','const nicks={3:"电脑管家",15:"加速器",17:"任务管理",30:"AI 助手",34:"Muse",36:"OPPO 互联",38:"动态桌面",43:"游戏中心",');
// A transparent mark for the round quick-switch button, using the same SVG as the .ico.
const windbell=get('../summer/installer/island.svg').replace(/<path id="tile"[^>]*\/>/,'').replace('0 0 128 128','13 5 104 113');
lib.windbell='data:image/svg+xml;base64,'+Buffer.from(windbell).toString('base64');
js=js.replace(/^const mark=.*$/m,'const mark=(s=32)=>\x60<svg viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true"><image width="100" height="100" href="${lib.windbell}"/></svg>\x60;');
let css=['base','first','second','more'].map(f=>get('../sh/'+f+'.css')).join('\n').replace(/url\(\.\.\/sh-orient.png\)/g,'var(--paper)');
const parts=[
  "../kinetic/anime",
  "../kinetic/cyber",
  "../kinetic/coast",
  "../kinetic/ink",
  "../kinetic/studio",
  "day",
  "dark",
  "mode",
  "dragon",
  "cozy",
  "slow",
  "play",
  "../summer/air",
  "../summer/mixer",
  "../summer/library",
  "../summer/shell",
  "../summer/widgets",
  "../summer/tides/frame",
  "../summer/tides/journey",
  "../summer/tides/story",
  "../summer/tides/portrait",
  "../summer/tides/craft",
  "../summer/tides/cosmos",
  "../summer/prism/tools",
  "../summer/prism/bells",
  "../summer/prism/fields",
  "../summer/prism/seaside",
  "../summer/prism/flight",
  "../summer/prism/seasons",
  "../summer/prism/prisms",
  "../summer/prism/play"
];
js+='\n;const tideCatalog='+JSON.stringify(tides)+';\n';
js+='\n;const studioWallpapers='+JSON.stringify(studio.map(([i,title,color,tone])=>({title,color,tone})))+';\n';
for(const live of ['iris','petslive','voyage','lightshow','coral','mint','collection','garden','live']){
 const script='../summer/'+live+'.js';
 js+='\n;\n'+get(script);
}
for(const f of parts){
 js+='\n;\n'+get(f+'.js');css+='\n'+get(f+'.css').replace(/url\(\.\.\/sh-orient.png\)/g,'var(--paper)')
}

js=js.replace("folder:'素材库'","folder:'图片'");
{
 js+='\n;'+get('../summer/installer/desktop.js');
 css+='\n'+get('../summer/installer/desktop.css');
 const extensions={"todo":"Microsoft To Do","paint":"画图","calc":"计算器","alarms":"时钟","photos":"照片","voice":"录音机","audio":"声音设置","word":"Word","excel":"Excel","ppt":"PowerPoint","edge":"Edge","blender":"Blender","explorer":"文件资源管理器","network":"网络设置","power":"电源与电池"};
 for(const [id,name] of Object.entries(extensions))lib[id]=badge(name,id);
 const extraMap='Object.assign(nicks,'+JSON.stringify(extensions)+');widgetMap.push(...'+JSON.stringify(Object.keys(extensions))+');';
 if(!js.includes('let pins=[12,29,20,'))throw Error('Pin loader changed');
 js=js.replace('let pins=[12,29,20,',extraMap+'\nlet pins=[12,29,20,');
 js+='\n;'+get('../summer/installer/agenda.js')+'\n;'+get('../summer/installer/listening.js');
 js+='\n;'+get('../summer/installer/phone.js');
 js+='\n;'+get('../summer/installer/inline.js')+'\n;'+get('../summer/installer/adaptive.js');
 js+='\n;'+get('../summer/installer/studio.js')+'\n;'+get('../summer/installer/cards.js');
 css+='\n'+get('../summer/installer/cards.css')+'\n'+get('../summer/installer/listening.css')+'\n'+get('../summer/installer/phone.css')+'\n'+get('../summer/installer/adaptive.css')+'\n'+get('../summer/installer/studio.css')+'\n'+get('../summer/installer/inline.css')+'\n'+get('../summer/installer/player.css')+'\n'+get('../summer/installer/agenda.css');
}
js+='\n;const wallList='+JSON.stringify(require('./wallpapers/catalog.json'))+';\n'+get('../summer/installer/wall-store.js')+'\n;connectWalls();';
js+='\n;'+get('../summer/prism/start.js');
js=js.replaceAll('山海','风铃岛').replaceAll('山形','风铃');
if(!js.includes('href="${lib.windbell}"'))throw Error('Missing windbell mark');
new Function(js);
const html='<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>风铃岛桌面 · 时光 · 90 套桌面与小组件</title><style>'+css+'</style></head><body><main id="desk"></main><script>const movieIds='+JSON.stringify(movieIds)+',customIds='+JSON.stringify(customIds)+';const art='+JSON.stringify(art)+',tiny='+JSON.stringify(tiny)+',lib='+JSON.stringify(lib)+',layers='+JSON.stringify(layers)+';\n'+js+'</script></body></html>';

fs.writeFileSync(p.join(out,'app.html'),html);console.log('Embedded UI',Buffer.byteLength(html));
