using System;
using System.IO;
using System.Linq;
using System.Drawing;
using System.Diagnostics;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
partial class MainWindow {
 async Task Picture(string filename){
  await Task.Delay(450);
  using(Stream shot=File.Create(filename+".png"))
    await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,shot);
 }
 void Verify(bool ok,string message){
  if(!ok)throw new InvalidOperationException(message);
  Entry.Trace("OK "+message);
 }
 async Task EdgeState(string side,bool left){
  await RequirePage("document.body.dataset.edge==='"+side+"'&&device.compact&&!wg.hidden&&!deskMovie.running&&document.querySelectorAll('.wg-pins [data-open]').length===8&&document.querySelector('.wg-pins').offsetHeight>1","抽屉 "+side);
  await Task.Delay(400);
  Verify(Visible&&edgeMode&&edgeSide==(left?-1:1),"native frame "+side);
  await RequirePage("(()=>{let b=wg.getBoundingClientRect();return Math.abs(b.width-innerWidth)<5&&Math.abs(b.height-innerHeight)<5&&Array.from(wg.querySelectorAll('button')).filter(el=>el.offsetWidth>0).every(el=>{let s=el.getBoundingClientRect();return s.left>=-1&&s.top>=-1&&s.right<=innerWidth+1&&s.bottom<=innerHeight+1&&el.contains(document.elementFromPoint(s.x+s.width/2,s.y+s.height/2))})})()","抽屉可点击区域越界 "+side);
  await Picture("frame-"+side);
 }
 // Run in an empty working directory. Only this opt-in check downloads originals.
 async Task CheckGallery(){
  await RequirePage("wallStore.size===148&&wallStore.get(86).state==='built'&&!locked","壁纸清单未就绪",15000);
  await core.ExecuteScriptAsync("closeLayers();motionActive=true;remembered[61]=86;changeTheme(61);used()");
  await RequirePage("current===61&&!locked&&deskMovie?.position>.1","内置原片播放",15000);
  foreach(int id in new[]{146,147,148}){
   var x=library[id];
   await core.ExecuteScriptAsync("mix();box('[data-pack=\"3\"]').click();box('[data-paper=\""+id+"\"]').click();used()");
   await RequirePage("box('.dk-bg').naturalWidth>0&&box('#wm-name').textContent===paperSource["+id+"]&&wallStore.get("+id+").state!=='checking'","预览 "+id,12000);
   if(x.State=="cloud"){
    await RequirePage("!previewMovie&&box('#tryNow').textContent.startsWith('下载')","不自动下载 "+id);
    await core.ExecuteScriptAsync("box('#tryNow').click()");
    await RequirePage("['saved','failed','disk','invalid'].includes(wallStore.get("+id+").state)","等待下载 "+id,100000);
   }
   Verify(x.State=="saved"&&x.Valid(x.Cached),"原片 "+id+" "+x.State);
   await RequirePage("previewMovie?.id==="+id+"&&previewMovie.node.videoWidth===3840&&previewMovie.position>.05","动态预览 "+id,15000);
   await core.ExecuteScriptAsync("box('#tryNow').click();used()");
   await RequirePage("picture==="+id+"&&deskMovie?.running&&deskMovie.node.videoWidth===3840&&deskMovie.node.videoHeight===2160&&deskMovie.position>.15&&remembered[current]===picture","应用动态壁纸 "+id,15000);
   Entry.Trace("GALLERY "+id+" 4K OK");
  }
 }
 async Task CheckInstalledShell(){
  if(!Entry.Test)return;
  Verify(films.Count==65&&films.Values.All(path=>Path.GetFullPath(path).StartsWith(AppDomain.CurrentDomain.BaseDirectory,StringComparison.OrdinalIgnoreCase)),"65 media slots");
  Verify(AppDomain.CurrentDomain.GetAssemblies().Count(a=>a.GetName().Name.StartsWith("Microsoft.Web.WebView2.")&&string.Equals(Path.GetDirectoryName(a.Location),AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\'),StringComparison.OrdinalIgnoreCase))==2,"local WebView2 SDK");
  var area=new Rectangle(-1920,0,1920,1080);
  var l=new Point(-1920,424);var r=new Point(-1,460);
  Verify(EdgeDwell.Side(area,l,true,false)==-1&&EdgeDwell.Side(area,r,true,false)==1&&EdgeDwell.Side(area,r,false,false)==0&&EdgeDwell.Side(area,r,true,true)==0&&EdgeDwell.Side(area,new Point(-1,0),true,false)==0&&EdgeDwell.Side(area,new Point(0,300),true,false)==0,"edge limits and exclusion");
  await core.ExecuteScriptAsync("closeLayers();motionActive=true;remembered[61]=86;changeTheme(61);used()");
  await RequirePage("current===61&&deskMovie.position>.2&&deskMovie.running","动态背景计时");
  ((ToolStripMenuItem)trayList.Items[1]).PerformClick();
  await RequirePage("!quick.hidden&&quick.querySelectorAll('[data-pick]').length===15&&!!box('#qDesktop')","托盘快切");
  await Task.Delay(425);
  await RequirePage("Array.from(quick.querySelectorAll('.q-actions button')).every(b=>{let a=b.getBoundingClientRect(),r=quick.getBoundingClientRect();return a.right<r.right&&b.scrollWidth<=b.clientWidth+1&&b.contains(document.elementFromPoint(a.x+a.width*.5,a.y+a.height*.5))})","快切底边遮挡");
  await Picture("frame-quick");
  await core.ExecuteScriptAsync("box('#qDesktop').click()");
  await RequirePage("document.documentElement.hasAttribute('data-parked')&&!deskMovie.running","收起暂停壁纸");
  Verify(edgeMode&&!Visible&&!dwell.Enabled,"park without desktop input in check");
  Reveal(-1,area,l);
  await EdgeState("left",true);
  await core.ExecuteScriptAsync("wq('#wg-pin').click()");
  await RequirePage("wq('#wg-pin').getAttribute('aria-pressed')==='true'","抽屉固定");
  Verify(TopMost&&edgePinned,"pin left");
  await core.ExecuteScriptAsync("wq('#showApps').click()");
  await RequirePage("!pageW.hidden&&pageW.querySelectorAll('[data-select]').length===device.available.length&&pageW.querySelector('div').getBoundingClientRect().bottom<=innerHeight+2","全部应用");
  await Picture("frame-list");
  await core.ExecuteScriptAsync("wq('#wg-back').click();wq('.wg-pins [data-open]').click()");
  await Task.Delay(250);
  Verify(Visible&&edgePinned&&edgeSide<0,"pinned launch stays");
  await core.ExecuteScriptAsync("wq('#wg-close').click()");
  await RequirePage("wg.hidden&&!device.compact&&document.documentElement.hasAttribute('data-parked')","左侧关闭");
  Verify(!Visible&&!TopMost&&edgeMode,"unpin on close");
  Reveal(1,area,r);
  await EdgeState("right",false);
  await core.ExecuteScriptAsync("wq('#wg-add').click()");
  await RequirePage("pageW.dataset.route==='catalog'&&wq('[data-put=group]')?.offsetWidth>0","右抽屉组件库");
  await Picture("frame-add");
  await core.ExecuteScriptAsync("wq('[data-put=group]').click()");
  await RequirePage("device.compact&&!wg.hidden&&wq('[data-put=group]').classList.contains('active')","右抽屉单独添加");
  await core.ExecuteScriptAsync("wq('#wg-add').click()");
  await core.ExecuteScriptAsync("wq('#floatMode').click()");
  await RequirePage("!device.compact&&!document.documentElement.hasAttribute('data-parked')&&deskMovie.running&&!locked&&!document.body.dataset.edge","回到风铃岛桌面");
  Verify(Visible&&!edgeMode&&FormBorderStyle==FormBorderStyle.Sizable,"restore geometry");
  ((ToolStripMenuItem)trayList.Items[2]).PerformClick();
  await RequirePage("!menu.hidden&&menu.querySelector('#wallMotion')","托盘壁纸库");
  await Picture("frame-library");
  ((ToolStripMenuItem)trayList.Items[3]).PerformClick();
  await RequirePage("!wg.hidden&&device.compact","托盘小窗");
  await Task.Delay(300);
  Verify(compact,"compact form");
  OpenMain("help");
  await RequirePage("!guide.hidden&&!device.compact&&guide.textContent.includes('按 T')","托盘查看提示");
  await Picture("frame-help");
  await core.ExecuteScriptAsync("closeLayers();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'t',bubbles:true}))");
  await RequirePage("document.documentElement.hasAttribute('data-parked')&&!deskMovie.running","T 收起");
  Reveal(-1,area,l);
  await RequirePage("device.compact&&document.body.dataset.edge==='left'","第二次展开");
  await core.ExecuteScriptAsync("wq('.wg-pins [data-open]').click()");
  await RequirePage("wg.hidden&&!device.compact&&document.documentElement.hasAttribute('data-parked')","启动后自动收起");
  Verify(!Visible&&edgeMode,"launch retract");
  int before=activateCount;
  using(var proc=Process.Start(new ProcessStartInfo(Application.ExecutablePath,"--check-signal"){UseShellExecute=false,WindowStyle=ProcessWindowStyle.Hidden,CreateNoWindow=true})){
   if(!proc.WaitForExit(9000)||proc.ExitCode!=0)throw new InvalidOperationException("second process did not exit");
  }
  await RequirePage("!document.documentElement.hasAttribute('data-parked')&&deskMovie.running&&wg.hidden&&!device.compact","重复启动恢复");
  Verify(Visible&&activateCount==before+1&&!edgeMode,"single instance activation");
  await core.ExecuteScriptAsync("remembered[1]=97;changeTheme(1);used()");
  await RequirePage("picture===97&&current===1&&deskMovie.running","第一套布局与动态背景");
  await core.ExecuteScriptAsync("flipMotion()");
  await RequirePage("!deskMovie.running","暂停动态背景");
  await core.ExecuteScriptAsync("flipMotion();remembered[7]=7;changeTheme(7);used()");
  await RequirePage("picture===7&&!locked&&scene.querySelectorAll('video').length===0&&(wallPlayable(7)?deskMovie.running&&!wallStore.get(7).name.endsWith('.mp4'):!deskMovie)","离线预览与已缓存背景");
  await core.ExecuteScriptAsync("mix();box('[data-paper=\\\"119\\\"]').click()");
  await RequirePage("box('.dk-bg').naturalWidth>0&&box('#tryNow').textContent===wallAction(119)&&(wallPlayable(119)||(!previewMovie&&box('#tryNow').textContent.startsWith('下载')))","内嵌预览图和按需下载按钮");
  await core.ExecuteScriptAsync("closeLayers();changeTheme(31,86);used()");
  await RequirePage("current===31&&!locked&&deskMovie?.running&&deskMovie.node.videoWidth>0","内置海边列车");
  await CheckAppLibrary();
  Entry.Trace("INSTALLED SHELL OK");
 }
}

