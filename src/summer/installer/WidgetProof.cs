using System;
using System.Linq;
using System.Threading.Tasks;
using System.Globalization;
partial class MainWindow {
 // Each run uses a private profile and checks outbound requests without sending
 // text, touching the real clipboard, writing notes or changing any audio state.
 async Task CheckAppLibrary(){
   if(!Entry.Test)return;
   await core.ExecuteScriptAsync(@"(()=>{
     localStorage.removeItem(prefKey+'.desktop.widgets.1.local.tasks');
     window.widgetPassed=[];
     window.widgetValues={};
     chrome.webview.addEventListener('message',e=>{
      const d=e.data;
      if(d.kind==='service')widgetValues[d.service]=d.data;
      if(d.kind==='launch')widgetPassed.push(d.id+':'+String(d.ok));
     });
     window.wPut=k=>{showWidgets();wq('#wg-add').click();wq('[data-put='+k+']').click()};
     window.wClear=()=>{localStorage.setItem(prefKey+'.desktop.widgets.1',JSON.stringify({items:[]}));dispatchEvent(new StorageEvent('storage',{key:prefKey+'.desktop.widgets.1'}))};
     window.wTile=k=>document.querySelector('#ds-layer [data-kind='+k+']');
     window.wPress=(k,op)=>wTile(k).querySelector('[data-do='+op+']').click();
     window.wInput=(k,field,value)=>{const inp=wTile(k).querySelector('[data-field='+field+']');inp.value=value;inp.dispatchEvent(new Event('input',{bubbles:true}))};
     wClear();showWidgets();wq('#wg-add').click();
   })()");
   await RequirePage("wg.querySelectorAll('[data-put]').length===33&&wg.querySelectorAll('[data-preview]').length===32","组件数量错误");
   await core.ExecuteScriptAsync("wq('[data-preview=month]').click()");
   await RequirePage("!!wq('.ph-demo .ph-calendar')&&wq('[data-confirm]').offsetWidth>0","预览没有显示");
   await Picture("frame-preview");
   await core.ExecuteScriptAsync("wq('[data-size=mini]').click();wq('[data-set=skin-desk]').click();wq('[data-confirm]').click()");
   await RequirePage("wg.hidden&&wTile('month').classList.contains('ds-mini')&&wTile('month').dataset.palette.includes('desk')","预览和添加的外观不一致");
   await core.ExecuteScriptAsync("wClear();['tasks','jot','month','zones','search','group'].forEach(wPut);wInput('tasks','draft','整理素材');wPress('tasks','add');wInput('tasks','draft','确认拍摄时间');wPress('tasks','add');wInput('jot','draft','傍晚去拍一组逆光的镜头。');wInput('search','query','镜头与色彩');used()");
   await RequirePage("wTile('tasks').querySelectorAll('.ph-check').length===2&&wTile('search').querySelectorAll('.ph-picker button').length>=1","添加清单或应用选择器失败");
   await Picture("frame-widgets");
   await core.ExecuteScriptAsync("wPress('month','schedule');wPress('jot','note');wPress('search','go');wPress('tasks','copy')");
   await Task.Delay(200);
   var keys=new[]{"tasks","jot","month","search","photos","slides","imagine","clips","frames","sizes","marker","palette","films","calc","zones","writer","sheet","repo","volume","traffic","battery","places","convert","looks"};
   for(int first=0;first<keys.Length;first+=6){
     string group=json.Serialize(keys.Skip(first).Take(6).ToArray());
     await core.ExecuteScriptAsync("wClear();"+group+".forEach(wPut)");
     await RequirePage(group+".every(k=>wTile(k)?.offsetWidth>220&&wTile(k).querySelector('.ph-body')?.childElementCount>0)","桌面控件创建失败");
     if(first==6){
        await RequirePage("Array.isArray(widgetValues.clips)","剪映索引访问失败",12000);
        Entry.Trace("CUTS count "+await core.ExecuteScriptAsync("widgetValues.clips.length"));
        await core.ExecuteScriptAsync("wTile('clips').querySelector('.ph-clip')?.click();wInput('frames','frame','450');wPress('frames','copy');wPress('palette','rgb');wPress('marker','run');wPress('marker','mark');wPress('marker','run');wPress('marker','export')");
     }
     if(first==12){
        await core.ExecuteScriptAsync("for(const b of ['7','×','9','='])wTile('calc').querySelector('[data-do=\"key:'+b+'\"]').click();wInput('sheet','cells','7 8 9');wPress('sheet','send')");
        await RequirePage("wTile('calc').querySelector('.ph-result b').textContent==='63'&&wTile('sheet').textContent.includes('合计  24')","本地计算不正确");
     }
     if(first==18){
        await RequirePage("widgetValues.battery?.level>=-1&&widgetValues.volume?.level>=0&&widgetValues.traffic&&(widgetValues.traffic.down>=0||!widgetValues.traffic.online)","系统服务未就绪",12500);
        await core.ExecuteScriptAsync("wPress('volume','mute');wPress('traffic','unit');wPress('battery','reload');wTile('places').querySelector('button').click()");
        await Task.Delay(180);Entry.Trace("NATIVE SERVICES battery volume network OK");
     }
     await core.ExecuteScriptAsync("window.widgetExpected="+group+".filter(k=>k!=='looks').map(k=>wTile(k).querySelector('.ds-chip').dataset.app).filter(id=>device.available.includes(id));widgetPassed=[];for(const k of "+group+")if(k!=='looks'&&widgetExpected.includes(wTile(k).querySelector('.ds-chip').dataset.app))wTile(k).querySelector('.ds-chip').click()");
     await RequirePage("widgetExpected.length===widgetPassed.length&&widgetExpected.every((id,i)=>widgetPassed[i]===id+':true')","应用图标与本机目标不匹配");
     Entry.Trace("APP IDS "+await core.ExecuteScriptAsync("widgetPassed"));
   }
   await core.ExecuteScriptAsync("wTile('looks').querySelector('.ds-chip').click()");
   await RequirePage("!menu.hidden","风铃岛换装入口");
   await core.ExecuteScriptAsync("closeLayers();wClear();wPut('music');wPut('group');used()");
   await RequirePage("wTile('music')?.offsetWidth>0&&wTile('group')?.querySelectorAll('.ds-pins button').length===8","测试完毕时恢复两排");
   if(await core.ExecuteScriptAsync("device.music.status==='ready'")=="true"){
      await core.ExecuteScriptAsync("wTile('music').querySelector('.ds-track').click()");
      await RequirePage("wTile('music').classList.contains('lp-open')&&wTile('music').querySelector('.ds-track strong').textContent===(device.music.title||'系统媒体')","播放器标题及面板同步");
      await Task.Delay(1900);
      Entry.Trace("AUTO PANEL "+await core.ExecuteScriptAsync("[device.music.player,wTile('music').querySelector('.lp-inner').dataset.source]"));
      if(await core.ExecuteScriptAsync("wTile('music').querySelector('.lp-inner').dataset.source!=='netease'")=="true")await Picture("frame-music");
      await core.ExecuteScriptAsync("wTile('music').querySelector('[data-listen=fold]').click()");
   }
   if(await core.ExecuteScriptAsync("device.music.player==='11'")=="true"){
     for(int i=0;i<25&&await core.ExecuteScriptAsync("shell.dataset.artwork==='ready'")!="true";i++)await Task.Delay(500);
     Entry.Trace("ARTWORK REACHED PAGE "+await core.ExecuteScriptAsync("shell.dataset.artwork==='ready'&&[document.querySelector('.wg-disc i'),wTile('music').querySelector('.ds-vinyl i')].every(e=>getComputedStyle(e).backgroundImage.includes('data:image/jpeg'))"));
   }
   // A saved music tile can straddle either edge. Simulate those positions
   // in the private profile and hit-test the real icons under the pointer.
   await core.ExecuteScriptAsync("wClear();wPut('music');changeTheme(1,86);used()");
   await RequirePage("current===1&&deskMovie?.position>.2&&deskMovie.running&&!locked","抽屉测试壁纸没有播放",12000);
   await Task.Delay(500);
   foreach(var side in new[]{"aurL","aurR"}){
     var x=side=="aurL"?"150":"1130";
     string script="window.drawerProbe=scene.querySelector('."+side+"');let mk=prefKey+'.desktop.widgets.1';let v=JSON.parse(localStorage.getItem(mk));v.items[0].home=current;v.items[0].x="+x+";v.items[0].y=156;localStorage.setItem(mk,JSON.stringify(v));dispatchEvent(new StorageEvent('storage',{key:mk}));drawerProbe.querySelector('.rune').click();";
     await core.ExecuteScriptAsync("(()=>{"+script+"})()");
     await Task.Delay(770);
     Entry.Trace("Drawer and music bounds "+await core.ExecuteScriptAsync("[wTile('music'),drawerProbe.querySelector('.aurApp')].map(el=>{const b=el.getBoundingClientRect();return [b.x,b.y,b.width,b.height]})"));
     await RequirePage(@"(()=>{
       const r=wTile('music').getBoundingClientRect();let checked=0;
       for(const b of drawerProbe.querySelectorAll('.aurApp')){
         const z=b.getBoundingClientRect(),x=z.x+z.width*.5,y=z.y+z.height*.5;
         if(z.width&&x>r.x&&x<r.right&&y>r.y&&y<r.bottom){
           if(!b.contains(document.elementFromPoint(x,y)))return false;checked++;
         }
       }return checked>0
     })()","抽屉按钮被挡住 "+side,2400);
     await Picture("frame-"+side);
     await core.ExecuteScriptAsync("drawerProbe.querySelector('.runeHead button:last-child').click()");
     await Task.Delay(346);
     await RequirePage("(()=>{let b=wTile('music').querySelector('.ds-track'),r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()","收回后音乐卡不可用");
   }
   Entry.Trace("DRAWER L/R cover and music restore OK");
   Entry.Trace("WIDGET LIBRARY 33 types / 24 interactive, previews, native targets and services OK");
 }
 async Task CheckDesktopInput(MainWindow page){
   if(!Entry.Test||!DesktopApp.PlaneTest||!page.host.Interactive)return;
   await page.core.ExecuteScriptAsync("showWidgets();wq('#wg-add').click();wq('[data-put=tasks]').click();used()");
   await page.RequirePage("!!box('#ds-layer [data-kind=tasks] input')&&!locked","桌面待办没有添加");
   await Task.Delay(260);
   Verify(await NativeClick(page,"#ds-layer [data-kind=tasks] input"),"desktop input hit");
   await page.RequirePage("document.activeElement===box('#ds-layer [data-kind=tasks] input')","未取得桌面输入焦点");
   if(lastTestChild==IntPtr.Zero||!IsChild(page.Handle,lastTestChild))throw new InvalidOperationException("No test input child");
   await TestKeyInput(page);
   await page.RequirePage("box('#ds-layer [data-kind=tasks] input').value==='桌面测试'","无法输入桌面待办");
   Verify(await NativeClick(page,"#ds-layer [data-kind=tasks] [data-do=add]"),"desktop add");
   await page.RequirePage("box('#ds-layer .ph-check')!==null","桌面待办未添加");
   Verify(await NativeClick(page,"#ds-layer .ph-check"),"desktop checkmark");
   await page.RequirePage("box('#ds-layer .ph-check.done')!==null","桌面待办未勾选");
   await RequirePage("box('#ds-layer .ph-check.done')!==null","未同步勾选");
   await page.core.ExecuteScriptAsync("showWidgets();wq('#wg-add').click();wq('[data-put=tasks]').click();wq('#wg-close').click();used()");
   Entry.Trace("KEY INPUT, ADD, TOGGLE, SYNC OK");
 }
 [System.Runtime.InteropServices.DllImport("user32.dll")]static extern IntPtr GetFocus();
 async Task TestKeyInput(MainWindow page){
   if(!Entry.Test||!DesktopApp.PlaneTest||!page.host.Interactive)return;
   IntPtr input=GetFocus();
   if(input==IntPtr.Zero||!IsChild(page.Handle,input)||!DesktopHost.ClassName(input).StartsWith("Chrome_",StringComparison.Ordinal))throw new InvalidOperationException("Desktop editor did not have keyboard focus");
   foreach(char ch in "桌面测试"){
     if(input!=GetFocus()||!IsChild(page.Handle,input))throw new InvalidOperationException("Desktop input focus changed");
     PostMessage(input,0x102,new IntPtr((int)ch),new IntPtr(1));
   }
   await Task.Delay(230);
   Entry.Trace("INPUT WINDOW "+DesktopHost.ClassName(input)+" native focus="+page.view.ContainsFocus);
 }
 IntPtr lastTestChild;
}
