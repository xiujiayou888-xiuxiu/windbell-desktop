const allThemes=range(90).map(n=>n+1);
const wrapTheme=i=>((i-1)%allThemes.length+allThemes.length)%allThemes.length+1;
const fresh=[28,30,29,16,20,24,17,22,27,18,25,19,21,26,23],classic=allThemes.slice(0,15);
const themePage=n=>n>=76?1:n>=61?0:n>=46?3:n>=31?2:n>=16?4:5;
const selections=[
 ['万象',allThemes.slice(60,75)],['灵境',allThemes.slice(75,90)],
 ['流光',allThemes.slice(30,45)],['幻境',allThemes.slice(45,60)],['时光',fresh],['经典',classic],
 ['松弛日常',[61,62,63,64,66,67,68,69,70,72,76,79,80,81,82,85,86,87,89,90,34,36,38,37,44,49,52,56,57,60,30,16,17,18,19,21,23,26,6,7,8,10,11,14]],
 ['动漫潮玩',[61,63,64,65,67,71,73,74,75,76,77,78,81,82,83,84,86,88,89,90,31,32,33,35,39,40,42,43,45,46,47,48,53,55,58,28,29,22,24,25,27,1,3,6,7,8,12,13,15]],
 ['专注创作',[62,63,64,65,67,69,73,75,76,78,79,82,84,87,88,90,34,35,38,41,44,49,50,51,54,59,20,28,19,30,14,2,5,4,9,3,11,13]]
];
let collection=0;
const paperSource=['','紫月','金色海岸','星环之城','云水之间','赤焰回旋','盛夏海风','花雨黄昏','暮色篝火','土星日出','深蓝回响','夜色唱片店','棉花糖岛','日落赛道','雪峰晨曦','金鳞破晓',"猫咪和风","雪糕海岸","森林美术馆","夏日光影","玻璃雨夜","北境微光","海岸花火","营火星河","梦幻街角","薄荷晶球","柚香暖池","星月环游","晴空耳语","粉色音浪","无边泳池"];
const controls=['','触边抽屉','磁吸底栏','手势轮盘','玉轴画卷','创作分区','车票选站','折扇选单','像素背包','星图航线','浮动气泡','唱片翻选','玩具收纳盒','换挡操控','专注计时','鎏金令牌',"猫爪切换","甜筒收藏","纸飞机","相册日历","数字调频","水晶灯串","烟花水灯","营地提灯","惊喜扭蛋","掌机卡带","水晶浮盘","旋转星轨","磁吸图标","唱片卡组","呼吸放松"];
const kineticNames=['','动漫沉浸','苹果极简','赛博未来','东方山水','创作工作台','云上车站','樱雨庭院','像素营地','星际航行','深海鲸歌','午夜黑胶','奶油软糖','霓虹漂移','雪岭留白','赤霄龙吟',"午后猫窗","海风冰室","森林来信","旅行相册","雨夜电台","极光木屋","夏日烟火","萤火露营","街角扭蛋","掌机假日","红熊猫温泉","漫游甜星","晴空律动","粉调声场","蔚蓝假日"];
paperSource.push('紫月回眸','蜜桃晴空','蓝调彗星','柠檬海岸','玉兰清风','绯色节拍',
 '云朵耳机','水獭冰橙','郁金香梦','柯基落日','粉色躲猫猫','冰川漫步',
 '翡翠风帆','极光黑沙','晴丘漫游','樱下富士','橘沙假日','天际泳池',
 '琉璃之环','黑金流沙','炽焰花瓣','薄荷阶梯','星尘之树','心动云端');
paperSource.push(...studioWallpapers.map(w=>w.title),...tideCatalog.map(w=>w.title));
paperSource.push('夜渡 · 灯雨金蝶','狐火过桥 · 月下流焰','银甲破晓 · 风起长廊');
controls.push(...tideCatalog.map(w=>w.control));kineticNames.push(...tideCatalog.map(w=>w.name));
const originalWall=i=>tideCatalog[i-31]?.id??i;
const prefKey='shan-hai.time30.v1';
const valid=n=>Number.isInteger(n)&&n>=1&&n<=allThemes.length;
const wallOK=n=>Number.isInteger(n)&&n>0&&n<art.length&&!!paperSource[n];
let saved={};
try{saved=JSON.parse(localStorage.getItem(prefKey)||'{}')||{}}catch{}
const favorites=new Set((Array.isArray(saved.heart)?saved.heart:[]).filter(valid));
const wallHearts=new Set((Array.isArray(saved.wallHearts)?saved.wallHearts:[]).filter(wallOK));
const remembered=range(allThemes.length+1).map(i=>wallOK(saved.mix?.[i])?saved.mix[i]:originalWall(i));
let deckKey=()=>{};
function savePrefs(){
 if(typeof followingChoice!=='undefined'&&followingChoice)return;
 try{localStorage.setItem(prefKey,JSON.stringify({heart:[...favorites],wallHearts:[...wallHearts],mix:remembered,theme:current,motion:motionActive}))}catch{}
}
function heart(id){
 if(favorites.has(id))favorites.delete(id);else favorites.add(id);
 savePrefs();
}
function libArt(i){return `<img loading="lazy" decoding="async" alt="" src="${tiny[remembered[i]]}">${layers[i]?'<img loading="lazy" decoding="async" alt="" class="overlayUI" src="'+layers[i]+'">':''}`}
function library(fav=false,category=themePage(current)){
 closeLayers();menu.className='gallery';menu.hidden=false;setLock(true);
 menu.innerHTML=`<header class="ga-head"><div>${mark(44,'#cdbeff')}<b>风铃岛桌面</b></div>
  <nav><button class="all" aria-pressed="${!fav}">${I('grid',19)}全部主题</button><button class="starred" aria-pressed="${fav}">${I('heart',20)}我的收藏</button><button class="combine">${I('layers',21)}混搭壁纸</button></nav>
  <div><button class="deskback">${I('left',19)}回到桌面</button></div></header>
  <div class="looks">${selections.map(([label,ids],i)=>`<button data-look="${i}">${label}<small>${ids.length}</small></button>`).join('')}<button id="shuffle">${I("star4",17)}随机一套</button></div>
  <div class="ga-list"></div><footer><span></span><span>点缩略图切换桌面　·　点爱心收藏　·　右键配壁纸</span></footer>`;
 const query=s=>menu.querySelector(s);
 function render(){
   const ids=fav?[...favorites]:selections[category][1];
   menu.querySelectorAll('[data-look]').forEach((b,i)=>b.setAttribute('aria-pressed',!fav&&category===i));
   query('.ga-list').scrollTop=0;
   query('.ga-list').innerHTML=ids.map(i=>`<article class="ga-card ${i===current?'here':''}">
     <button data-theme="${i}" class="ga-shot" aria-label="切换至${kineticNames[i]}">
      ${libArt(i)}${i===current?'<span>'+I('tick',15)+'使用中</span>':''}</button>
     <div class="ga-txt"><button data-name="${i}">${kineticNames[i]}</button><span>${controls[i]}</span><button class="ga-heart" aria-label="收藏${kineticNames[i]}" aria-pressed="${favorites.has(i)}" data-fav="${i}">${I('heart',20)}</button></div>
   </article>`).join('')||`<div class="ga-empty">${I('heart',46)}还没有收藏的主题<button class="toAll">查看全部主题</button></div>`;
   query('footer span').textContent=fav?ids.length+' 套收藏':'共 '+allThemes.length+' 套桌面　·　'+selections[category][0]+' '+ids.length+' 套';
   query('.all').setAttribute('aria-pressed',!fav);query('.starred').setAttribute('aria-pressed',fav);
 }
 render();
 menu.onwheel=null;
 menu.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.matches('.deskback'))closeLayers();
    else if(b.dataset.look){category=collection=+b.dataset.look;fav=false;render()}
    else if(b.id==='shuffle'){const set=(fav&&favorites.size?[...favorites]:selections[category][1]).filter(n=>n!==current);if(set.length)changeTheme(set[Math.floor(Math.random()*set.length)])}
    else if(b.matches('.combine'))mix();
    else if(b.matches('.starred,.all,.toAll')){fav=b.matches('.starred');render()}
    else if(b.dataset.fav){const i=+b.dataset.fav;heart(i);if(fav)render();else b.setAttribute('aria-pressed',favorites.has(i))}
    else if(b.dataset.theme||b.dataset.name)changeTheme(+(b.dataset.theme||b.dataset.name),undefined,px(e));
 };
 menu.oncontextmenu=e=>{const a=e.target.closest('[data-theme]');if(a){e.preventDefault();mix(+a.dataset.theme)}};
 deckKey=e=>{if(e.key===' '&&!e.target.closest('button')){e.preventDefault();closeLayers()}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();category=(category+(e.key==='ArrowRight'?1:-1)+selections.length)%selections.length;fav=false;render()}};
 if(!reduced()){
   menu.animate([{opacity:0},{opacity:1}],{duration:200});
   [...menu.querySelectorAll('.ga-card')].forEach((b,i)=>b.animate([{transform:'translateY(21px) scale(.92)',opacity:0},{transform:'none',opacity:1}],{duration:300,delay:Math.min(15,i)*12,easing:'cubic-bezier(.18,.8,.13,1)',fill:'backwards'}));
 }
}
function quickSet(fav=false){
 let tab=themePage(current);
 closeLayers();quick.hidden=false;setLock(true);
 home.setAttribute('aria-expanded','true');home.classList.remove('first');
 quick.innerHTML=`<div class="q-head"><strong>切换桌面</strong><div>
   ${selections.slice(0,6).map(([label],i)=>'<button data-qtab="'+i+'" id="'+['qPrism','qSky','qTide','qDream','qAll','qOld'][i]+'">'+label+'</button>').join('')}
   <button id="qHearts" title="我的收藏" aria-label="我的收藏">${I('heart',17)}</button></div></div>
 <div class="q-cards"></div><div class="q-sep"></div>
 <div class="q-actions"><button id="qGallery">${I('grid',19)}主题库</button><button id="qMix">${I('layers',19)}混搭壁纸</button>${current>=31?'<button id="qBare" title="只看壁纸　C" aria-label="只看壁纸">'+I('photo',20)+'净景</button>':''}<button id="qHelp" title="操作说明　H" aria-label="操作说明">${I('book',19)}</button><button id="qFull" title="全屏　F" aria-label="全屏">${I('expand',20)}</button></div>`;
 function fill(){
    const ids=fav?[...favorites]:selections[tab][1];
    const body=quick.querySelector('.q-cards');
    body.innerHTML=ids.map(n=>`<button class="q-card" data-pick="${n}" aria-pressed="${n===current}" title="${kineticNames[n]} · ${controls[n]}">
       <span>${libArt(n)}${n===current?'<i>'+I('tick',15)+'</i>':''}</span><b>${kineticNames[n]}</b></button>`).join('')||'<div class="q-none">在主题库点爱心，就能把常用桌面放到这里。<button id="qFind">去挑选</button></div>';
    for(const b of quick.querySelectorAll('[data-qtab]'))b.setAttribute('aria-pressed',!fav&&Number(b.dataset.qtab)===tab);
    quick.querySelector('#qHearts').setAttribute('aria-pressed',fav);
    body.scrollTop=0;
 }
 fill();
 if(typeof mountDesktopAction==='function')mountDesktopAction(quick);
 quick.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.pick)changeTheme(+b.dataset.pick,undefined,px(e));
    else if(b.id==='qHearts'||b.hasAttribute('data-qtab')){fav=b.id==='qHearts';if(!fav)tab=+b.dataset.qtab;fill()}
    else if(b.id==='qGallery'||b.id==='qFind')library(false,tab);
    else if(b.id==='qMix')mix();
    else if(b.id==='qBare')bareWallpaper(true);
    else if(b.id==='qHelp')help();
    else if(b.id==='qFull'){closeLayers();fullscreen()}
 };
 if(!reduced())quick.animate([{opacity:0,transform:'scale(.76,.6) translateY(-21px)'},{opacity:1,transform:'none'}],{duration:295,easing:'cubic-bezier(.13,.88,.17,1)'});
}


