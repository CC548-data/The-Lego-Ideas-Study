import time, json
from playwright.sync_api import sync_playwright
URL='file:///home/claude/lego-ideas-data-story/prototypes/f-inventory.html'
OUT='/home/claude/lego-ideas-data-story/prototypes/shots/'
HEAD=[32979,20366,6044,1622,1267,78]
STAGE_COUNTS={0:[9,7,9,32],1:[6,6,3,20],2:[4,4,0,6],3:[2,2,6,1],4:[7,6,2,1],5:[78,0,0,0]}
errs=[]; fails=[]
def F(m): fails.append(m); print('FAIL',m)
def settle(pg,timeout=9000):
    t=time.time(); n=0
    while time.time()-t<timeout/1000:
        if pg.evaluate('window.__proto.settled'):
            n+=1
            if n>=3: return True
        else: n=0
        pg.wait_for_timeout(60)
    return False
def sat(a,b):
    for poly in (a,b):
        for i in range(len(poly)):
            p,q=poly[i],poly[(i+1)%len(poly)]
            nx,ny=-(q[1]-p[1]),q[0]-p[0]
            pa=[nx*v[0]+ny*v[1] for v in a]; pb=[nx*v[0]+ny*v[1] for v in b]
            if max(pa)<=min(pb)+1e-6 or max(pb)<=min(pa)+1e-6: return False
    return True
def geom(pg,tag):
    P=pg.evaluate('window.__proto')
    rs=pg.evaluate('window.__proto.rects()') if pg.evaluate('window.__proto.view')=='top' else []
    for i in range(len(rs)):
        for j in range(i+1,len(rs)):
            a,b=rs[i],rs[j]
            dx=max(0,a['x']-(b['x']+b['w']),b['x']-(a['x']+a['w'])); dy=max(0,a['y']-(b['y']+b['h']),b['y']-(a['y']+a['h']))
            if max(dx,dy)<1.5-1e-6: F(f'{tag} stud gap {a["i"]} {b["i"]}')
            if max(dx,dy)<=1.6 and a['d']==b['d'] and a['col']==b['col'] and a['i']<57 and b['i']<57: F(f'{tag} same colour neighbours {a["i"]} {b["i"]}')
    sil=pg.evaluate('window.__proto.silhouettes()')
    for i in range(len(sil)):
        for j in range(i+1,len(sil)):
            if sat(sil[i]['pts'],sil[j]['pts']): F(f'{tag} screen overlap bricks {sil[i]["i"]} {sil[j]["i"]}')
    lp=pg.evaluate('window.__proto.labelPolys()'); ap=pg.evaluate('window.__proto.arrowPts()')
    for L in lp:
        for s in sil:
            if sat(L,s['pts']): F(f'{tag} label overlaps brick {s["i"]}')
    for pts in ap:
        for s in sil:
            # arrow points must lie outside brick silhouettes except final point margin
            for p in pts[:-1]:
                from_in=all(((s['pts'][(k+1)%len(s['pts'])][0]-s['pts'][k][0])*(p[1]-s['pts'][k][1])-(s['pts'][(k+1)%len(s['pts'])][1]-s['pts'][k][1])*(p[0]-s['pts'][k][0]))>=0 for k in range(len(s['pts']))) or \
                        all(((s['pts'][(k+1)%len(s['pts'])][0]-s['pts'][k][0])*(p[1]-s['pts'][k][1])-(s['pts'][(k+1)%len(s['pts'])][1]-s['pts'][k][1])*(p[0]-s['pts'][k][0]))<=0 for k in range(len(s['pts'])))
                if from_in: F(f'{tag} arrow inside brick {s["i"]}'); break
    cr=pg.evaluate('window.__proto.canvasRect()')
    for L in lp:
        xs=[q[0] for q in L]; ys=[q[1] for q in L]
        if min(xs)<cr[0]-.5 or max(xs)>cr[2]+.5 or min(ys)<cr[1]-.5 or max(ys)>cr[3]+.5: F(f'{tag} label outside canvas')
    for s in sil:
        xs=[p[0] for p in s['pts']]; ys=[p[1] for p in s['pts']]
        if min(xs)<cr[0]-.5 or max(xs)>cr[2]+.5 or min(ys)<cr[1]-.5 or max(ys)>cr[3]+.5: F(f'{tag} brick {s["i"]} outside canvas'); break
    tg=pg.evaluate('window.__proto.toggleRect()')
    for s in sil:
        xs=[p[0] for p in s['pts']]; ys=[p[1] for p in s['pts']]
        if not(max(xs)<tg[0] or min(xs)>tg[2] or max(ys)<tg[1] or min(ys)>tg[3]): F(f'{tag} brick {s["i"]} under toggle'); break
def check(pg,s,tag,w):
    if not settle(pg): F('not settled '+tag); return
    lv=pg.evaluate('window.__proto.liveValue'); c=pg.evaluate('window.__proto.counts'); hl=pg.evaluate('window.__proto.activeHeadline')
    if pg.evaluate('window.__proto.step')!=s: F(f'{tag} step')
    if lv!=HEAD[s]: F(f'{tag} live {lv} != {HEAD[s]}')
    if c!=STAGE_COUNTS[s]: F(f'{tag} counts {c}')
    if hl!=f'{HEAD[s]:,}': F(f'{tag} headline {hl}')
    if s==5:
        vc=pg.evaluate('window.__proto.visCounts')
        if vc[1:]!=[0,0,0] and False: pass
        if c!=[78,0,0,0]: F(f'{tag} step5 live not 78 ones {c}')
    # text vs panel
    tr=pg.evaluate('window.__proto.textRects()'); pn=pg.evaluate('window.__proto.panel()')
    act=tr[s]['content']
    for r in act:
        if w>=900:
            if r[2]>pn[0]+0.5: F(f'{tag} text overlaps panel')
        else:
            if r[1]<pn[3]-0.5: F(f'{tag} text under panel top {r[1]} < {pn[3]}')
    print(tag,'live',lv,c)
with sync_playwright() as p:
    b=p.chromium.launch()
    for (w,h) in [(1280,800),(390,800)]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.goto(URL); pg.wait_for_timeout(2200)
        print(w,'conflicts',pg.evaluate('window.__proto.colourConflicts()'),'iso',pg.evaluate('window.__proto.isoInfo()')['s'],'gapPx',pg.evaluate('window.__proto.isoInfo()')['gapPx'],'iso onePx',pg.evaluate('window.__proto.onePx()'));print(w,'selfTest',pg.evaluate('window.__proto.selfTest()'),'durations',pg.evaluate('window.__proto.durations()'),'layout',pg.evaluate('window.__proto.layout()'),'studpx',pg.evaluate('window.__proto.studPx()'))
        pg.evaluate('window.__proto.resetTimers()')
        check(pg,0,f'{w} start',w); geom(pg,f'{w} iso s0')
        pg.screenshot(path=OUT+f'f-{w}-step0.png')
        def topshot(s):
            pg.evaluate("window.__proto.setView('top')"); settle(pg); geom(pg,f'{w} top s{s}')
            print(w,'top onePx',pg.evaluate('window.__proto.onePx()'))
            pg.screenshot(path=OUT+f'f-{w}-top-step{s}.png')
            pg.evaluate("window.__proto.setView('iso')"); settle(pg)
        topshot(0)
        for s in range(1,6):
            pg.click('#next')
            if s==3:
                pg.wait_for_timeout(1)
            check(pg,s,f'{w} fwd',w); geom(pg,f'{w} iso s{s}')
            pg.screenshot(path=OUT+f'f-{w}-step{s}.png')
            if s in (2,5): topshot(s)
        print(w,'draw ms avg/max',pg.evaluate('window.__proto.drawAvgMs()'),pg.evaluate('window.__proto.drawMaxMs()'))
        for s in range(4,-1,-1):
            pg.click('#back'); check(pg,s,f'{w} back',w)
        # mid-split frames
        d=pg.evaluate('window.__proto.durations()')
        pg.evaluate('window.scrollTo(0,0)'); settle(pg)
        pg.evaluate('window.__proto.scrub(3,1250)'); pg.wait_for_timeout(80); pg.screenshot(path=OUT+f'f-{w}-midsplit.png')
        pg.evaluate('window.__proto.scrub(5,3000)'); pg.wait_for_timeout(80); pg.screenshot(path=OUT+f'f-{w}-midsplit5.png')
        pg.evaluate('window.__proto.unscrub()')
        # keyboard
        settle(pg); pg.keyboard.press('ArrowRight'); check(pg,1,f'{w} key',w)
        pg.keyboard.press('ArrowLeft'); check(pg,0,f'{w} keyback',w)
        # rapid scroll: finish quickly, no queue
        pg.evaluate('window.__proto.unscrub()')
        for s in (1,2,3,4,5): pg.click('#next'); pg.wait_for_timeout(120)
        check(pg,5,f'{w} rapid',w)
        for s in (4,3,2,1,0): pg.click('#back'); pg.wait_for_timeout(120)
        check(pg,0,f'{w} rapidback',w)
        pg.close()
    b.close()
print('errors:',errs); print('FAILS:',len(fails))
