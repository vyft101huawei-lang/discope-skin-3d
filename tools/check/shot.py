#!/usr/bin/env python3
"""tools/check/shot.py — открыть скин в настольном браузере с подставным мостом и выполнить шаги.

  python3 tools/check/shot.py '<query>' WxH '<json шагов>' [webkit] [x1|x3] [nogl] [no3d] [nobridge]

  query   — строка запроса для подставного моста, например '?demo=online&ign=1'
  WxH     — размер окна в точках, например 390x844
  шаги    — список: ["js", код] ["wait", мс] ["settle"] ["check", имя] ["shot", имя] ["clip", имя, x, y, w, h]
            ["zones", имя] — напечатать области касания деталей 3D-машины
            ["click", селектор] ["ttap", x, y] ["ztap", зона] ["ctap", x, y] ["cdbl", x, y] ["cdrag", x0, y0, x1, y1] ["drag", ...]
            (ctap, cdbl, cdrag — только Chromium). Полное описание шагов — docs/testing.md
  webkit  — движок WebKit (ближе к iPhone, быстрее); по умолчанию Chromium с программным WebGL
  nogl    — WebGL выключен: проверка запасной плоской схемы
  Папка скина: переменная окружения SKIN_DIR (по умолчанию ./skin). Снимки: tools/check/shots/.
  Это проверка в настольном браузере. Она не заменяет проверку на телефоне.
"""
import sys, json, asyncio, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
SKIN = os.path.abspath(os.environ.get('SKIN_DIR') or os.path.join(REPO, 'skin'))
SHOTS = os.environ.get('SHOTS_DIR') or os.path.join(HERE, 'shots')
os.makedirs(SHOTS, exist_ok=True)
CEN="(function(){var rc=C3.cv.getBoundingClientRect(),a={};for(var y=Math.max(0,rc.top);y<Math.min(innerHeight,rc.bottom);y+=6)for(var x=rc.left;x<rc.right;x+=6){if(document.elementFromPoint(x,y)!==C3.cv)continue;var q=car3dPoint(x,y),r=car3dFind(q.x,q.y),k=r.zone||(r.wheel?'wheel_'+r.wheel:'');if(!k)continue;var o=a[k]||(a[k]=[]);o.push([x,y]);}var s={};for(var k in a){var l=a[k],cx=0,cy=0;l.forEach(function(p){cx+=p[0];cy+=p[1];});cx/=l.length;cy/=l.length;var b=l[0],bd=1e9;l.forEach(function(p){var d=(p[0]-cx)*(p[0]-cx)+(p[1]-cy)*(p[1]-cy);if(d<bd){bd=d;b=p;}});s[k]=[Math.round(b[0]),Math.round(b[1]),l.length];}return JSON.stringify(s);})()"
async def main():
    q, size, steps = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
    w,h = map(int,size.split('x'))
    async with async_playwright() as p:
        b = await (p.webkit.launch() if 'webkit' in sys.argv else p.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']))
        c = await b.new_context(viewport={'width':w,'height':h}, device_scale_factor=3 if 'x3' in sys.argv else 1 if 'x1' in sys.argv else 2, has_touch=True, is_mobile=True)
        pg = await c.new_page(); logs=[]
        pg.on('console', lambda m: logs.append(m.type+': '+m.text)); pg.on('pageerror', lambda e: logs.append('PAGEERR: '+str(e)))
        if 'nobridge' not in sys.argv: await pg.add_init_script(path=os.path.join(HERE, 'bridge-demo.js'))
        if 'nogl' in sys.argv: await pg.add_init_script(script='HTMLCanvasElement.prototype.getContext=function(){return null}')
        await pg.goto('file://' + SKIN + '/index.html' + q)
        try: await pg.wait_for_function("window.__s3ready===true", timeout=(1500 if 'no3d' in sys.argv else 90000))
        except Exception as e: logs.append('timeout '+str(e)[:80])
        await pg.wait_for_timeout(2500)
        for s in steps:
            if s[0]=='js':
                r = await pg.evaluate(s[1])
                if r is not None: print('js>', json.dumps(r, ensure_ascii=False)[:9000])
            elif s[0]=='wait': await pg.wait_for_timeout(s[1])
            elif s[0]=='sleep': await asyncio.sleep(s[1]/1000)
            elif s[0]=='settle':
                await pg.wait_for_timeout(400)
                try: await pg.wait_for_function('!S3D.info.busy && !car3dMoving()', timeout=120000)
                except Exception as e: logs.append('settle timeout')
                await pg.wait_for_timeout(700)
            elif s[0]=='check':
                r = await pg.evaluate(open(os.path.join(HERE, 'check.js'), encoding='utf8').read())
                if r: print('CHECK', s[1], json.dumps(r, ensure_ascii=False))
            elif s[0]=='shot': await pg.screenshot(path=os.path.join(SHOTS, '%s.png' % s[1]))
            elif s[0]=='clip': await pg.screenshot(path=os.path.join(SHOTS, '%s.png' % s[1]), clip={'x':s[2],'y':s[3],'width':s[4],'height':s[5]})
            elif s[0]=='click':
                try: await pg.click(s[1], timeout=6000)
                except Exception as e: logs.append('CLICK FAIL '+s[1]+' '+str(e)[:900])
            elif s[0]=='cdbl':
                cdp = await c.new_cdp_session(pg); fs=[]
                tp = lambda x,y: [{'x':x,'y':y,'id':1,'radiusX':8,'radiusY':8,'force':1}]
                for n,(x,y) in enumerate([(s[1],s[2]),(s[1]+(s[3] if len(s)>3 else 0),s[2]+(s[4] if len(s)>4 else 0))]):
                    fs.append(asyncio.ensure_future(cdp.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':tp(x,y)}))); await asyncio.sleep(0.05)
                    fs.append(asyncio.ensure_future(cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]}))); await asyncio.sleep(0.13)
                await asyncio.gather(*fs); await cdp.detach()
            elif s[0] in ('ctap','cdrag'):
                cdp = await c.new_cdp_session(pg)
                tp = lambda x,y: [{'x':x,'y':y,'id':1,'radiusX':8,'radiusY':8,'force':1}]
                x0,y0 = s[1],s[2]
                if s[0]=='ctap':
                    # без ожидания ответа страницы: события уходят с настоящими интервалами, даже если кадр рисуется долго
                    fs=[asyncio.ensure_future(cdp.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':tp(x0,y0)}))]
                    await asyncio.sleep(0.04)
                    if len(s)>4:
                        fs.append(asyncio.ensure_future(cdp.send('Input.dispatchTouchEvent', {'type':'touchMove','touchPoints':tp(x0+s[3],y0+s[4])}))); await asyncio.sleep(0.03)
                    fs.append(asyncio.ensure_future(cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})))
                    await asyncio.gather(*fs); await cdp.detach(); continue
                else:
                    x1,y1 = s[3],s[4]
                    await cdp.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':tp(x0,y0)})
                    for i in range(1,13):
                        await cdp.send('Input.dispatchTouchEvent', {'type':'touchMove','touchPoints':tp(x0+(x1-x0)*i/12, y0+(y1-y0)*i/12)}); await pg.wait_for_timeout(30)
                    await pg.wait_for_timeout(250)
                await cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
                await cdp.detach()
            elif s[0]=='ztap':   # касание в середину области детали (для сценариев; совпадение области с картинкой проверяется отдельно, наложением)
                r = json.loads(await pg.evaluate(CEN)); q = r.get(s[1])
                if not q: logs.append('ZTAP no zone '+s[1]+' in '+str(list(r)))
                else:
                    print('ztap', s[1], q); await pg.touchscreen.tap(q[0],q[1])
            elif s[0]=='zones':
                print('ZONES', s[1], await pg.evaluate(CEN))
            elif s[0]=='ttap': await pg.touchscreen.tap(s[1],s[2])
            elif s[0]=='tap':
                await pg.mouse.move(s[1],s[2]); await pg.mouse.down(); await pg.wait_for_timeout(60); await pg.mouse.up()
            elif s[0]=='dragmid':
                x0,y0,x1,y1 = s[1:5]
                await pg.mouse.move(x0,y0); await pg.mouse.down()
                for i in range(1,13): await pg.mouse.move(x0+(x1-x0)*i/12, y0+(y1-y0)*i/12); await pg.wait_for_timeout(30)
                await pg.wait_for_timeout(500)
                if len(s)>6: await pg.evaluate(s[6]); await pg.wait_for_timeout(300)
                await pg.screenshot(path=os.path.join(SHOTS, '%s.png' % s[5])); await pg.mouse.up()
            elif s[0]=='drag':
                x0,y0,x1,y1 = s[1:5]
                await pg.mouse.move(x0,y0); await pg.mouse.down()
                for i in range(1,13): await pg.mouse.move(x0+(x1-x0)*i/12, y0+(y1-y0)*i/12); await pg.wait_for_timeout(30)
                await pg.wait_for_timeout(300); await pg.mouse.up()
        e = await pg.evaluate('typeof ERRS!=="undefined"?ERRS:[]')
        if e: print('ERRS', json.dumps(e, ensure_ascii=False)[:3000])
        print('\n'.join(logs[:20]))
        await b.close()
asyncio.run(main())
