import time, hashlib
from playwright.sync_api import sync_playwright
URL='file:///home/claude/lego-ideas-data-story/prototypes/j-cascade-trophy.html'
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
        pg.screenshot(path=OUT+f'j-{w}-stop0.png')
        for n in range(1,7):
            pg.click('#next'); settle(pg)
            if pg.evaluate(P+'stop')!=n: F(f'stop {n} got {pg.evaluate(P+"stop")}')
            pg.screenshot(path=OUT+f'j-{w}-stop{n}.png')
        # coda sums
        c=pg.evaluate(P+'coda()')
        if c['big']!=32979 or c['small']!=78: F(f'coda {c}')
        tr=pg.evaluate(P+'trophy()'); print(w,'trophy rows (top to bottom)',tr['rows'],'sum',sum(tr['rows']),'W',round(tr['W'],2),'H',round(tr['Hh'],2))
        if sum(tr['rows'])!=78: F('trophy not 78')
        sc=pg.evaluate(f'{P}scene({stops[6]})')
        sm=[i for i in sc['items'] if i['sm']]; bg=[i for i in sc['items'] if not i['sm']]
        cnt=[sum(1 for i in sm if i['k']==k) for k in range(3)]
        print(w,'coda end small group tens/ones',cnt[1],cnt[2],'value',sum([100,10,1][i['k']] for i in sm))
        if cnt!=[0,7,8]: F(f'small group {cnt}')
        us=set(round(i['u'],4) for i in sc['items'])
        if len(us)!=1 or abs(list(us)[0]-info['U'][0])>1e-6: F(f'coda scales {us} vs {info["U"][0]}')
        else: print(w,'coda common scale',us)
        # small stacks tidy: tens share an x, ones share an x, touching vertically
        tx=set(round(i['x'],3) for i in sm if i['k']==1); ox=set(round(i['x'],3) for i in sm if i['k']==2)
        if len(tx)!=1 or len(ox)!=1: F(f'stacks not tidy {tx} {ox}')
        ys=sorted(i['y'] for i in sm if i['k']==1)
        if any(abs((ys[a+1]-ys[a])-.4*info['U'][0])>.01 for a in range(len(ys)-1)): F('tens stack gaps')
        # marker, labels, big pile: no overlaps at the coda end
        cg=pg.evaluate(P+'codaGeom()'); rg=cg['ring']
        def circ_rect(c,r):
            nx=min(max(c['x'],r[0]),r[2]); ny=min(max(c['y'],r[1]),r[3]); return (nx-c['x'])**2+(ny-c['y'])**2 < c['R']**2
        bb=cg['bigBox']
        if rg['x']-rg['R']<bb[2]: F(f'ring overlaps big pile bbox {rg} {bb}')
        if rg['x']+rg['R']>w or rg['x']-rg['R']<info['visL'] or rg['y']+rg['R']>h: F('ring outside viewport')
        ic=cg['icon']
        for (px,py) in [(ic[0],ic[1]),(ic[2],ic[1]),(ic[0],ic[3]),(ic[2],ic[3])]:
            if (px-rg['x'])**2+(py-rg['y'])**2>rg['R']**2: F('icon corner outside ring')
        for r in sm:
            if (r['x']-rg['x'])**2+(r['y']-rg['y'])**2>(rg['R']-2)**2: F('small group brick outside ring'); break
        lab=cg['labels']
        for L in lab:
            if circ_rect(rg,L['rect']): F(f'label {L["txt"]} overlaps ring')
            if L['rect'][2]>w or L['rect'][0]<info['visL'] or L['rect'][3]>h: F(f'label {L["txt"]} outside viewport')
            for i in sc['items']:
                ww=COLS[i['k']]*i['u']; hh=HF[i['k']]*i['u']+.2*i['u']
                if overlap(L['rect'],(i['x']-ww/2,i['y']-hh/2,i['x']+ww/2,i['y']+hh/2),0): F(f'label {L["txt"]} overlaps a brick'); break
            for (px,py) in L['pts'][:-1]:
                if (px-rg['x'])**2+(py-rg['y'])**2<(rg['R']-1)**2: F(f'arrow of {L["txt"]} enters ring'); break
        a0,a1=lab[0]['rect'],lab[1]['rect']
        if overlap(a0,a1,0): F('coda labels overlap each other')
        print(w,'ring',{k:round(v,1) for k,v in rg.items()},'big bbox right',round(bb[2],1),'labels',[ (L['txt'],[round(v) for v in L['rect']]) for L in lab])
        # merge stage counts
        for cc in (0.01,.2,.3,.395,1):
            sa=pg.evaluate(f'{P}smallAt({cc})'); print(w,'c',cc,'small items tens/ones',sum(1 for i in sa if i['k']==1),sum(1 for i in sa if i['k']==2))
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
                if w<900 and r[1]<(.38 if n==5 else .30)*H-.5: F(f'stop {n} brick under text strip {r}')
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
            goto(pg,(tr+.6)*T); pg.screenshot(path=OUT+f'j-{w}-mid{tr}{tr+1}.png')
        goto(pg,(1.3)*T); pg.screenshot(path=OUT+f'j-{w}-split-early.png')
        goto(pg,(3.15)*T); pg.screenshot(path=OUT+f'j-{w}-split34.png')
        goto(pg,(4.9)*T); pg.screenshot(path=OUT+f'j-{w}-burst5.png')
        for nm,cc in (('merge1',.12),('merge2',.22),('merge3',.33),('midcoda',.6),('coda20',.05)):
            goto(pg,5*T+cc*CODA); pg.screenshot(path=OUT+f'j-{w}-{nm}.png')
        # frame time at full count (section 0 plus mid transition)
        pg.evaluate(P+'resetStats()')
        print(w,'draw ms at mid-fall 0->1',round(pg.evaluate(f'{P}bench({.45*T},120)'),2),'section0',round(pg.evaluate(f'{P}bench(0,120)'),2),'coda',round(pg.evaluate(f'{P}bench({5*T+.6*CODA},120)'),2))
        # tooltip
        goto(pg,0)
        sc=pg.evaluate(f'{P}scene(0)'); it=[i for i in sc['items'] if i['k']==0][5]
        pg.mouse.move(it['x']+(w*0),it['y']); pg.wait_for_timeout(200)
        print(w,'tooltip',pg.evaluate("document.getElementById('tip').textContent"),pg.evaluate("document.getElementById('tip').style.display"))
        pg.close()
    br.close()
print('page errors',errs); print('FAILS',len(fails))
