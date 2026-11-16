import sys, time
from playwright.sync_api import sync_playwright
URL='file:///home/claude/lego-ideas-data-story/prototypes/d-cascade.html'
HEAD=[32979,20366,6044,1622,1267,78]
OUT='/home/claude/lego-ideas-data-story/prototypes/shots/'
errs=[]
def settle(pg,timeout=6000):
    t=time.time()
    ok=0
    while time.time()-t<timeout/1000:
        if pg.evaluate('window.__proto.settled'): 
            ok+=1
            if ok>=3: return True
        else: ok=0
        pg.wait_for_timeout(60)
    return False
def check(pg,s,tag):
    assert settle(pg),'not settled '+tag
    st=pg.evaluate('window.__proto.step'); lv=pg.evaluate('window.__proto.liveValue()'); hl=pg.evaluate('window.__proto.headline()')
    c=pg.evaluate('window.__proto.liveCounts()')
    assert st==s,(tag,st,s)
    assert lv==HEAD[s],(tag,'live',lv,HEAD[s],c)
    assert hl==f'{HEAD[s]:,}',(tag,'headline',hl)
    print(tag,'step',s,'live',lv,c,'headline',hl)
with sync_playwright() as p:
    b=p.chromium.launch()
    for (w,h) in [(1280,800),(390,800)]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.goto(URL); pg.wait_for_timeout(400)
        check(pg,0,f'{w} start')
        pg.screenshot(path=OUT+f'd-{w}-step0.png')
        pg.evaluate('window.__proto.resetStats()')
        for s in range(1,6):
            if s==2 or s==4:
                pass
            pg.click('#next'); 
            # mid-transition capture
            if s in (4,5):
                pg.wait_for_timeout(250)
                pg.screenshot(path=OUT+f'd-{w}-mid{s}.png')
            check(pg,s,f'{w} fwd')
            pg.screenshot(path=OUT+f'd-{w}-step{s}.png')
        print('frame ms avg/max (smooth scroll draws):',pg.evaluate('window.__proto.drawAvgMs'),pg.evaluate('window.__proto.drawMaxMs'),'bench',pg.evaluate('window.__proto.bench(200)'),'bricks',pg.evaluate('window.__proto.bricks'),'oneSize',pg.evaluate('window.__proto.oneSize()'))
        for s in range(4,-1,-1):
            pg.click('#back'); check(pg,s,f'{w} back')
        pg.screenshot(path=OUT+f'd-{w}-back0.png')
        # deterministic split frames
        for name,pp in [('split34a',3.12),('split34b',3.27),('split45a',4.12),('split45b',4.27),('burst5',4.94),('fall01',0.55),('fall34',3.7)]:
            pg.evaluate(f'window.scrollTo(0,{pp}*window.innerHeight)')
            settle(pg)
            pg.screenshot(path=OUT+f'd-{w}-{name}.png')
        # keyboard
        pg.evaluate('window.scrollTo(0,0)'); settle(pg)
        pg.keyboard.press('ArrowRight'); check(pg,1,f'{w} key')
        pg.keyboard.press('ArrowLeft'); check(pg,0,f'{w} key back')
        pg.close()
    b.close()
print('errors:',errs)
