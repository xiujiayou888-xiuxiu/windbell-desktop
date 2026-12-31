const mark=(s=32,color='#c5a6ff')=>`<svg viewBox="0 0 56 50" width="${s}" height="${s}" xmlns="http://www.w3.org/2000/svg" fill="${color}"><circle cx="38" cy="10" r="5"/><path d="M3 34.5 19.5 8.2Q23 3 26.1 8.2L36 24.7c-3.8 3.7-7.3 4.4-11.7 3L20 20.2 13 32z"/><path d="m52.6 31.8-9.4-15.6C36.1 27 30.1 32.4 21 33.5 13 34.4 7 35.2 1 40.6c14.9-4.7 20 .5 32.6-3.4 7-2.2 10.4-6.2 19-5.4Z"/><path d="M12.3 44c17.3-3.7 26.6-10.7 42.7-7.3-17.5 1.6-23.5 10.2-42.7 7.3"/></svg>`
Object.assign(icons,{
 pin:'<path d="m14 3 7 7-2.3 1.2-3 3.2-.8 4-9.3-9.3 4-.8 3.2-3zM3 21l6.8-6.8"/>',
 photo:'<rect x="2.5" y="3.5" width="19" height="17" rx="3"/><circle cx="8.5" cy="9" r="1.9"/><path d="m4 19 5.5-5 3.2 2.9 5-6 3.5 4"/>',
 tune:'<path d="M3 7h8m4 0h6M3 17h4m4 0h10"/><circle cx="13" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>',
 heart:'<path d="M20 5c-2-2-5.5-2.7-8 1C9.4 2.5 5.7 2.9 3.8 5c-2.5 2.6-2.2 6.5 1.3 10l6.9 6 7-6c3.6-3.5 3.7-7.3 1-10Z"/>',
 right:'<path d="m9 6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
 backto:'<path d="M3 10a9.2 9.2 0 1 1 2 8M3 4v6h6M12 7v5l3 2"/>',
 full:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
 tick:'<path d="m4.5 12 4.7 5 10.5-11" stroke-width="2.5"/>',
 layers:'<path d="m12 2 10 5-10 5L2 7 12 2Zm-10 10 10 5 10-5M2 17l10 5 10-5"/>',
 dash:'<path d="M4 12h16"/>',max:'<rect x="4.5" y="4.5" width="15" height="15" rx="1.2"/>',
 layout:'<rect x="2" y="3.5" width="20" height="17" rx="2.6"/><path d="M8 4v16M8 10h14"/>',
 both:'<rect x="2" y="4" width="20" height="16" rx="2.6"/><path d="M7 4v16M17 4v16"/>',
 star4:'<path d="M12 0C12 6 17 12 24 12 17 12 12 17 12 24 12 17 7 12 0 12 7 12 12 6 12 0Z" fill="currentColor" stroke="none"/>',
 expand:'<path d="M8.5 3H3v5.5M21 8.5V3h-5.5m0 18H21v-5.5M3 15.5V21h5.5"/>',
 reset:'<path d="M3 9a9 9 0 1 1 1.8 8.6M3 3v6h6"/>',
 pencil:'<path d="m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1 1-6Zm10-10 5 5M4 15l5 5"/>',
 cut:'<path d="M8 8l13 12M8 16 21 4"/><circle cx="5.5" cy="6" r="3.2"/><circle cx="5.5" cy="18" r="3.2"/>',
 grid9:'<g stroke="none" fill="currentColor">'+[4,12,20].flatMap(x=>[4,12,20].map(y=>'<rect x="'+(x-2.5)+'" y="'+(y-2.5)+'" width="5" height="5" rx="1.2"/>')).join('')+'</g>',
 play:'<path d="M6 4v16l14-8Z" fill="currentColor" stroke="none"/>',
 drive:'<path d="M6 4h12l4 11v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-3ZM2 15h20m-4 2.5h.2"/>',
 settings:'<path d="M10 2h4l.8 2.6 2 1.1 2.6-.5 2 3.4-1.8 2v2.8l1.8 2-2 3.4-2.6-.5-2 1.1L14 22h-4l-.8-2.6-2-1.1-2.6.5-2-3.4 1.8-2v-2.8l-1.8-2 2-3.4 2.6.5 2-1.1L10 2Z"/><circle cx="12" cy="12" r="3.6"/>',
 twilight:'<path d="M20.5 15A9.1 9.1 0 0 1 9 3.5 9.1 9.1 0 1 0 20.5 15ZM18 3v6m-3-3h6"/>',
 mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
 four:'<path d="M5 4h5v6H4V5q0-1 1-1Zm9 0h5q1 0 1 1v5h-6V4ZM4 14h6v6H5q-1 0-1-1Zm10 0h6v5q0 1-1 1h-5Z" fill="currentColor" stroke="none"/>'
});
const I=icon;
const nicks={1:'爱奇艺',2:'AI 工作室',4:'抖音',5:'豆包',6:'飞书',8:'即梦 AI',9:'剪映',10:'万兴脑图',11:'网易云音乐',12:'微信',13:'WorkBuddy',14:'影刀',16:'图像编辑',18:'Antigravity',19:'CC Switch',20:'ChatGPT',21:'Clash Verge',22:'Claude',24:'用量统计',25:'DeepSeek',26:'Docker',27:'EV 录屏',28:'GitHub',29:'Chrome',31:'Grok',32:'ima',33:'LibTV',35:'Obsidian',37:'QQ',39:'UU 远程',40:'WPS',41:'ZCode',42:'哔哩哔哩',44:'腾讯视频',bin:'回收站',files:'文件',pc:'此电脑',folder:'素材库',apps:'应用库',codex:'Codex',brand:'山海桌面'};
const ico=id=>`<span class="ico i${id}">${id=='apps'?I('grid9',26):id=='codex'?I('codex',40):id=='brand'?mark(32):`<img src="../${typeof id=='number'?'icons/':''}${id}.png">`}</span>`;
const item=id=>`<div class="item">${ico(id)}<span>${nicks[id]}</span></div>`;
const stat=(t='09:41')=>`<div class="stat">${I('wifi',19)}${I('volume',18)}${I('battery',24)}${t?`<b>${t}</b>`:''}</div>`;
const themes=['应用主界面','动漫沉浸','苹果极简','赛博未来','东方山水','创作工作台'];
const wallpapers=['','anime','coast','city','orient','work'];
const wall=id=>'../sh-'+wallpapers[id]+'.png';
const barids=[12,29,20,9,35,11];
const div=(cl,body)=>`<div class="${cl}">${body}</div>`;
const range=n=>Array.from({length:n},(_,k)=>k);
const pointer=`<svg width="24" height="27" viewBox="0 0 24 27" class="pointer"><path d="M3 2.2v20l5.2-5.1 3.5 7.6 3.8-1.6-3.6-7.7H19z" fill="#11121a" stroke="white" stroke-linejoin="round" stroke-width="1.55"/></svg>`;
