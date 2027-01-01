"""Functional regression with offline bridge. No real documents, playback or launches."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, sys
here=Path(__file__).resolve().parents[1]
res=here/'qa'/(sys.argv[1] if len(sys.argv)>1 else 'cards-a')
res.mkdir(parents=True,exist_ok=True)
exe=os.getenv('CHROMIUM')
data=(here/'src/summer/installer/build'/'app.html').read_bytes()
mark=b"location.origin==='https://shanhai.invalid'"
assert data.count(mark)==1
test=res/'cards.html'
test.write_bytes(data.replace(mark,b"location.protocol==='file:'"))
del data
with sync_playwright() as pl:
    browser=pl.chromium.launch(headless=True,executable_path=exe,args=['--disable-background-networking','--disable-extensions','--disable-sync','--mute-audio'])
    page=browser.new_page(viewport={'width':1600,'height':1000},device_scale_factor=1,service_workers='block')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)[:190]))
    page.set_default_timeout(3900)
    page.context.set_offline(True)
    page.add_init_script('''window.chrome=window.chrome||{};
    window.chrome.webview=new EventTarget();window.nativeCalls=[];
    chrome.webview.postMessage=d=>nativeCalls.push(d);
    window.send=d=>chrome.webview.dispatchEvent(new MessageEvent('message',{data:d}));
    window.sendBind=gap=>send({kind:'binding',applied:true,input:true,layer:true,gap});''')
    ev=page.evaluate
    wait=page.wait_for_timeout
    click=lambda q:page.locator(q).first.click()
    def capture(name):
        wait(225);page.screenshot(path=res/(name+'.png'),timeout=7500)
    def init():
        page.goto(test.as_uri()+'#7',wait_until='domcontentloaded',timeout=58000)
        page.wait_for_function("typeof scene!=='undefined'&&!!scene&&current===7&&!locked",timeout=15000)
        ev("""()=>{motionActive=true;liveSync();used();home.classList.remove('first');sendBind([0,0,0,0]);send({kind:'walls',items:[{id:7,state:'local'}]});send({kind:'hello',available:widgetMap.map(String)});send({kind:'music',status:'idle'})}""")
        wait(330)
    def menu():
        if ev('wg.hidden'): click('#widgetKey')
        if ev("pageW.hidden||pageW.dataset.route!=='catalog'"):click('#wg-add')
    def add(key):
        menu();click('[data-put="'+key+'"]')
        if key=='link':click('[data-pick-app="12"]')
        assert ev('wg.hidden'), key
        wait(170)
    def action(kind,cmd):
        click('[data-kind="'+kind+'"] [data-act="options"]')
        click('#ds-pop [data-set="'+cmd+'"]')
    def check(q,msg):
        i=ev('nativeCalls.length');click(q);wait(60)
        calls=ev("i=>nativeCalls.slice(i).filter(c=>/^(open|media):/.test(c))",i)
        assert calls==[msg],(q,calls,msg)
    def state():return ev("JSON.parse(localStorage.getItem(prefKey+'.desktop.widgets.1'))")
    def coords():return ev("""()=>[...document.querySelectorAll('.ds-card')].map(e=>[e.dataset.tile,parseFloat(e.style.left),parseFloat(e.style.top),e.offsetWidth,e.offsetHeight])""")
    def overlap(pos):
        return [(a,b) for i,a in enumerate(pos) for b in pos[i+1:] if a[1]<b[1]+b[3] and b[1]<a[1]+a[3] and a[2]<b[2]+b[4] and b[2]<a[2]+a[4]]
    try:
        init()
        check('[data-system=pc]','open:pc')
        check('[data-system=bin]','open:bin')
        ev("send({kind:'economy',covered:true,battery:true})")
        wait(115)
        assert ev("motionActive&&!deskMovie.running&&deskPower.battery&&nativeCalls.includes('feeds:0')"),ev("nativeCalls.slice(-6)")
        ev("send({kind:'economy',covered:false,battery:false})")
        wait(95)
        assert ev("motionActive&&deskMovie.running")
        ev("()=>{flipMotion();send({kind:'economy',covered:true});send({kind:'economy',covered:false})}")
        assert ev("!motionActive&&!deskMovie.running")
        ev("flipMotion()")
        ev("quickSet()")
        page.select_option('#qPower','eco')
        assert ev("deskPower.mode==='eco'&&localStorage.getItem(powerKey)==='eco'")
        ev("()=>{deskPower.idle=true;liveSync()}")
        assert ev("!deskMovie.running&&motionActive")
        page.mouse.move(120,130)
        wait(100)
        assert ev("deskMovie.running")
        page.select_option('#qPower','quality')
        assert ev("frameBudget(7)===15")
        page.select_option('#qPower','smart')
        ev("()=>{closeLayers();library();closeLayers()}")
        assert ev("!menu.childElementCount&&!quick.childElementCount")
        print('system links / auto pause / manual pause OK',flush=True)
        ev("""()=>{send({kind:'walls',items:wallList.filter(x=>x.baked).map(x=>({id:x.id,state:'built'}))});mix()}""")
        wait(300)
        assert ev("!nativeCalls.some(x=>x.startsWith('wall:'))&&wallList.length===148")
        click('[data-pack="3"]')
        assert ev("liveChoices.length===103&&new Set(liveChoices).size===103&&liveChoices.slice(0,3).join()==='146,147,148'")
        click('[data-wgroup="1"]')
        for ident, label in [(146,'夜渡'),(147,'狐火过桥'),(148,'银甲破晓')]:
            click(f'[data-paper="{ident}"]')
            assert ev(f"!previewMovie && movieIds.includes({ident}) && box('#wm-name').textContent.includes('{label}') && box('#tryNow').textContent.startsWith('下载')")
        assert ev("!nativeCalls.some(x=>x.startsWith('wall:'))")
        click('#onDevice')
        assert ev("menu.querySelectorAll('[data-paper]').length===4")
        click('[data-pack="6"]')
        click('[data-paper="119"]')
        assert ev("!previewMovie&&box('#tryNow').textContent.startsWith('下载')")
        capture('wall-preview')
        click('#tryNow')
        assert ev("nativeCalls.at(-1)==='wall:119'")
        ev("send({kind:'walls',items:[{id:119,state:'fetching',progress:56}]})")
        assert ev("box('#tryNow').textContent.includes('56%')")
        click('#tryNow')
        assert ev("nativeCalls.at(-1)==='wall:-119'")
        ev("send({kind:'walls',items:[{id:119,state:'invalid'}]})")
        assert ev("box('#tryNow').textContent==='重新下载'")
        click('[data-paper="118"]')
        ev("send({kind:'walls',items:[{id:119,state:'saved'}]})")
        assert ev("!previewMovie&&box('[data-paper=\\\"118\\\"]').getAttribute('aria-pressed')==='true'")
        click('[data-paper="119"]')
        assert ev("previewMovie?.id===119&&box('#tryNow').textContent==='应用搭配'")
        ev("closeLayers()")
        print('PASS offline previews, local filter, progress, cancel, retry, late completion',flush=True)
        ev("""()=>{window.track=(title,player,running,t,meta=true)=>send({kind:'music',status:'ready',title,artist:'测试艺术家',player,transport:true,playing:running,play:true,prev:true,next:true,fraction:t/100,position:meta?t:null,duration:meta?100:0,nativeWords:player==='11',wordsVisible:false});track('状态校验 A','11',true,17)}""")
        island=page.locator('#wb-island')
        wi=lambda s:island.locator(s)
        wi('.wi-head').click()
        assert wi('[type=date],[data-plan]').count()==0
        wait(1050)
        check('#wb-island [data-wi=play]','media:play')
        wi('[data-wi=settings]').click()
        assert not wi('[data-setting=windows]').is_checked() and not wi('[data-setting=preview]').is_checked()
        wi('[data-setting=windows]').click()
        def notice():
            ev("()=>send({kind:'island',status:'ok',rows:['wechat','qq'].map(group=>({group,name:group==='qq'?'QQ':'微信',stamp:Date.now(),text:'合成通知预览'}))})")
        notice()
        assert '合成通知预览' not in island.text_content()
        wi('[data-setting=qq]').click()
        wi('[data-setting=preview]').click()
        notice()
        assert wi('.wi-stream>div').count()==1 and '合成通知预览' in wi('.wi-brief').inner_text()
        capture('prefs')
        wi('[data-wi=settings]').click()
        wi('[data-wi=clear]').click()
        assert '合成通知预览' not in island.text_content()
        wi('[data-wi=start]').click()
        assert '专注中' in wi('.wi-brief').inner_text()
        wi('[data-wi=reset]').click()
        wi('.wi-head').click()
        print('PASS notifications filter, preview, focus, music, no calendar in island',flush=True)
        add('month')
        cal=page.locator('#ds-layer [data-kind=month]')
        cal.locator('[data-do=plan]').click()
        p=cal.locator('#wb-agenda')
        ui=lambda s:p.locator(s)
        clickPlan=lambda k:ui('[data-plan="'+k+'"]').first.click()
        title=ui('input[type=text]')
        ui('input[type=time]').fill('23:58')
        title.fill('傍晚去海边散步')
        title.press('Enter')
        assert '23:58' in ui('.wi-list').inner_text()
        clickPlan('task');title.fill('整理明天的照片');title.press('Enter')
        assert ui('.wi-list>div').count()==2
        capture('calendar')
        ui('input[type=date]').fill('2090-01-03')
        assert ui('.wi-list>div').count()==0
        clickPlan('today');clickPlan('edit')
        title.fill('出发去海边');title.press('Enter')
        clickPlan('check')
        assert ui('.wi-list .wi-done').count()==1
        clickPlan('back')
        assert cal.locator('.ph-calendar .has-plan').count()==1
        add('tasks')
        assert page.locator('#ds-layer .ph-check.done').count()==1
        click('#ds-layer .ph-check')
        cal.locator('[data-do=plan]').click()
        assert ui('.wi-list .wi-done').count()==0 and '出发去海边' in ui('.wi-list').inner_text()
        clickPlan('back')
        other='1' if ev('new Date().getDate()')!=1 else '2'
        cal.locator('.ph-calendar [data-do="day:'+other+'"]').click()
        assert ui('input[type=date]').input_value().endswith('-0'+other)
        clickPlan('task');title.fill('月初安排');title.press('Enter')
        page.goto('about:blank')
        init()
        wi('.wi-head').click()
        wi('[data-wi=settings]').click()
        assert not wi('[data-setting=qq]').is_checked() and wi('[data-setting=windows]').is_checked()
        assert '合成通知预览' not in island.text_content()
        wi('.wi-head').click()
        cal.locator('[data-do=plan]').click()
        assert '出发去海边' in ui('.wi-list').inner_text()
        clickPlan('remove');clickPlan('remove')
        assert '出发去海边' not in ui('.wi-list').inner_text()
        action('month','size')
        wait(240)
        capture('compact')
        assert p.is_visible()
        assert p.evaluate("el=>el.scrollHeight<=el.clientHeight+1")
        print('PASS events, tasks, cross-week, edit, save, restore, delete, compact')
        page.goto('about:blank')
        init()
        ev("()=>send({kind:'music',status:'ready',title:'测试曲目',artist:'测试艺术家',player:'11',play:true,playing:true,position:15,duration:100,nativeWords:true})")
        page.emulate_media(reduced_motion='reduce')
        for n in range(1,91):
            ev("n=>{closeLayers();changeTheme(n);used()}",n)
            page.wait_for_function("n => current===n&&!locked&&scene.isConnected&&!box('#ds-layer').hidden",arg=n,timeout=6500)
            wait(118)
            check('[data-system=pc]','open:pc')
            check('[data-system=bin]','open:bin')
            result=ev("""()=>{
              const player=box('#ds-layer [data-kind=music]'),track=player.querySelector('.ds-track'),island=box('#wb-island');
              const sys=box('#system-pair').getBoundingClientRect();
              const near=Array.from(document.querySelectorAll('#scene button,#scene [data-slot],.ds-card,#desk-time,#wb-island')).filter(b=>{const r=b.getBoundingClientRect();return r.width>5&&r.height>5&&r.left<sys.right&&r.right>sys.left&&r.top<sys.bottom&&r.bottom>sys.top&&b.checkVisibility({opacityProperty:true,visibilityProperty:true})}).map(b=>b.id||b.className);
              if(near.length)throw Error(JSON.stringify({current,near}));
              track.click();
              const panel=player.querySelector('.lp-inner'),r=panel.getBoundingClientRect(),w=island.getBoundingClientRect();
              const open=panel.offsetHeight>0&&r.bottom<=1002&&!panel.querySelector('.lp-row,.lp-sync,[data-listen=import],input[type=file]')&&!/导入|开桌面歌词|收起/.test(panel.innerText);
              panel.querySelector('.lp-position').click();
              const closed=panel.hidden;
              const overlap=Array.from(scene.querySelectorAll('button,[data-slot],[role=button]')).filter(b=>{const r=b.getBoundingClientRect();return r.width>5&&r.width<460&&r.height>5&&r.height<200&&r.top<70&&10<r.bottom&&r.left<970&&630<r.right&&b.checkVisibility({opacityProperty:true,visibilityProperty:true})}).map(b=>[b.className,Math.round(b.getBoundingClientRect().top),Math.round(b.getBoundingClientRect().bottom),Math.round(b.getBoundingClientRect().left)]);
              return {open,closed,island:w.width>0,overlap}
            }""")
            if not all(result[k] for k in ('open','closed','island')) or result['overlap']: print('CHECK',n,result,flush=True)
            assert result['open'] and result['closed'] and result['island'] and not result['overlap'],(n,result)
            assert not errors,(n,errors)
        print('90 themes tested',flush=True)
        assert not errors,errors
    except BaseException:
        print('ERROR',errors,flush=True);capture('failure');raise
    finally:browser.close()
