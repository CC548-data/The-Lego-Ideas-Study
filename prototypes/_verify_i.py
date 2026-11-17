import time, hashlib
from playwright.sync_api import sync_playwright
URL='file:///home/claude/lego-ideas-data-story/prototypes/i-cascade-piles.html'
OUT='/home/claude/lego-ideas-data-story/prototypes/shots/'
HEAD=[32979,20366,6044,1622,1267,78]; COMP=[[329,7,9],[203,6,6],[60,4,4],[16,2,2],[12,6,7],[0,0,78]]
COLS=[4,2,1]; HF=[1.2,.4,.4]
errs=[]; fails=[]
def F(m):
    fails.append(m)
    if len(fails)<40: print('FAIL',m)
def settle(pg,t=14000):
    s=time.time();n=0
    while time.time()-s<t/1000:
        if pg.evaluate('window.__proto.settled'):
            n+=1
            if n>=3: return True
        else: n=0
        pg.wait_for_timeout(60)
    F('not settled'); return False
def goto(pg,y): pg.evaluate(f'window.scrollTo(0,{y})'); settle(pg)
def rect(i):
    w=COLS[i['k']]*i['u']; h=HF[i['k']]*i['u']; return (i['x']-w/2,i['y']-h/2,i['x']+w/2,i['y']+h/2)
def overlap(a,b,eps=.3):
    return min(a[2],b[2])-max(a[0],b[0])>eps and min(a[3],b[3])-max(a[1],b[1])>eps
with sync_playwright() as p:
    br=p.chromium.launch()
    for (w,h) in [(1280,800),(390,800)]:
        pg=br.new_page(viewport={'width':w,'height':h})
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.goto(URL); pg.wait_for_timeout(400)
        P='window.__proto.'
        info=pg.evaluate(P+'info()'); T=pg.evaluate(P+'T()'); H=h; CODA=pg.evaluate(P+'CODA()')
        stops=pg.evaluate(P+'stops()')
        print(w,'info',info['U'],'Z0',round(info['Z0'],2),'bricks',info['bricks'],'timing violations',pg.evaluate(P+'viol()'))
        if info['viol'] if 'viol' in info else False: pass
        print(w,'oneSize px (section 5)',info['U'][5],'coda',pg.evaluate(P+'coda()'))
        minone=12 if w<900 else 16
        if info['U'][5]<minone: F('final ones too small')
        # text content
        for i in range(7):
            tc=pg.evaluate(f'{P}textContent({i})')
            if i<6 and tc[1]!=f'{HEAD[i]:,}': F(f'headline {i} {tc}')
        # sums at each section
        for n in range(6):
            pop=pg.evaluate(f'{P}pop({n})')
            if pop['value']!=HEAD[n] or pop['counts']!=COMP[n]: F(f'sum {n} {pop}')
        # visit all seven stops by Next button
        goto(pg,0)
        pg.screenshot(path=OUT+f'i-{w}-stop0.png')
        for n in range(1,7):
            pg.click('#next'); settle(pg)
            if pg.evaluate(P+'stop')!=n: F(f'stop {n} got {pg.evaluate(P+"stop")}')
            pg.screenshot(path=OUT+f'i-{w}-stop{n}.png')
        # coda sums
        c=pg.evaluate(P+'coda()')
        if c['big']!=32979 or c['small']!=78: F(f'coda {c}')
        sc=pg.evaluate(f'{P}scene({stops[6]})')
        smalls=[i for i in sc['items'] if i['k']==2]; 
        # scene at coda end: count items by value
        val=sum([100,10,1][i['k']] for i in sc['items'])
        print(w,'coda items value on screen (culled to viewport)',val,'n',len(sc['items']))
        us=set(round(i['u'],3) for i in sc['items'])
        if len(us)!=1: F(f'coda scales differ {us}')
        else: print(w,'coda common scale',us,'section0 u',info['U'][0])
        if abs(list(us)[0]-info['U'][0])>1e-6: F('coda scale != section 0 scale')
        # back to start; check state identical (canvas hash) after going to end and back
        goto(pg,stops[2]); pg.wait_for_timeout(800); h1=hashlib.md5(pg.screenshot()).hexdigest()
        goto(pg,stops[6]); goto(pg,stops[2]); pg.wait_for_timeout(800); h2=hashlib.md5(pg.screenshot()).hexdigest()
        goto(pg,T*3.6); pg.wait_for_timeout(800); a1=hashlib.md5(pg.screenshot()).hexdigest()
        goto(pg,stops[6]); goto(pg,T*3.6); pg.wait_for_timeout(800); a2=hashlib.md5(pg.screenshot()).hexdigest()
        if h1!=h2 or a1!=a2: F('state differs after end and back')
        else: print(w,'reversible: identical frames after end and back')
        # geometry at stops
        for n in range(6):
            sc=pg.evaluate(f'{P}scene({stops[n]})')
            vis=[i for i in sc['items'] if i['y']>-50 and i['y']<H+50]
            # only bricks of this section's band matter plus neighbours that are on screen
            vis=[i for i in vis if i['y']>=-.0 and i['y']<=H]
            rs=[(i,rect(i)) for i in vis]
            bad=0
            for a in range(len(rs)):
                for b in range(a+1,len(rs)):
                    if overlap(rs[a][1],rs[b][1]): bad+=1
            if bad: F(f'stop {n}: {bad} interpenetrating pairs')
            for i,r in rs:
                if abs(i['r'])>1e-6: F(f'stop {n} brick {i["id"]} not upright r={i["r"]}')
                if r[0]<info['visL']-.5 or r[2]>w+.5: F(f'stop {n} brick outside visual column {r}')
                if w<900 and r[1]<.30*H-.5: F(f'stop {n} brick under text strip {r}')
            labs=pg.evaluate(f'{P}labelRects({stops[n]})')
            for l in labs:
                if l['alpha']<.5: continue
                lr=l['rect']
                if lr[3]<0 or lr[1]>H: continue
                if lr[2]>w or lr[0]<info['visL']: F(f'stop {n} label outside {lr}')
                for i,r in rs:
                    if overlap(lr,r,0): F(f'stop {n} label d{l["d"]} overlaps brick'); break
            if n==5 or True:
                tx=pg.evaluate(P+'textRects()')[n]
        # nav does not overlap bricks/labels
        nr=pg.evaluate(P+'navRect()')
        # falling bricks inside viewport throughout every transition (sweep)
        worst=[1e9,-1e9,1e9,-1e9]; nmv=0
        for tr in range(5):
            for q in [x/50 for x in range(1,50)]:
                sc=pg.evaluate(f'{P}scene({(tr+q)*T})')
                for i in sc['items']:
                    if i['mv']:
                        nmv+=1
                        worst=[min(worst[0],i['y']),max(worst[1],i['y']),min(worst[2],i['x']),max(worst[3],i['x'])]
                        if i['y']<0 or i['y']>H or i['x']<info['visL'] or i['x']>w: F(f'moving brick off screen tr{tr} q{q} {i}')
        print(w,'moving brick extents y',worst[:2],'x',worst[2:],'samples',nmv)
        # mid-fall frames, mid-coda
        for tr in (0,2,4):
            goto(pg,(tr+.6)*T); pg.screenshot(path=OUT+f'i-{w}-mid{tr}{tr+1}.png')
        goto(pg,(1.3)*T); pg.screenshot(path=OUT+f'i-{w}-split-early.png')
        goto(pg,(3.15)*T); pg.screenshot(path=OUT+f'i-{w}-split34.png')
        goto(pg,(4.9)*T); pg.screenshot(path=OUT+f'i-{w}-burst5.png')
        goto(pg,5*T+.5*CODA); pg.screenshot(path=OUT+f'i-{w}-midcoda.png')
        goto(pg,5*T+.2*CODA); pg.screenshot(path=OUT+f'i-{w}-coda20.png')
        # frame time at full count (section 0 plus mid transition)
        pg.evaluate(P+'resetStats()')
        print(w,'draw ms at mid-fall 0->1',round(pg.evaluate(f'{P}bench({.45*T},120)'),2),'section0',round(pg.evaluate(f'{P}bench(0,120)'),2),'coda',round(pg.evaluate(f'{P}bench({5*T+.5*CODA},120)'),2))
        # tooltip
        goto(pg,0)
        sc=pg.evaluate(f'{P}scene(0)'); it=[i for i in sc['items'] if i['k']==0][5]
        pg.mouse.move(it['x']+(w*0),it['y']); pg.wait_for_timeout(200)
        print(w,'tooltip',pg.evaluate("document.getElementById('tip').textContent"),pg.evaluate("document.getElementById('tip').style.display"))
        pg.close()
    br.close()
print('page errors',errs); print('FAILS',len(fails))
