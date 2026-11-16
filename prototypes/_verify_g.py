import time, json, sys
from playwright.sync_api import sync_playwright
URL='file:///home/claude/lego-ideas-data-story/prototypes/g-cascade-inventory.html'
OUT='/home/claude/lego-ideas-data-story/prototypes/shots/'
HEAD=[32979,20366,6044,1622,1267,78]
COMPD=[[9,7,9,32],[6,6,3,20],[4,4,0,6],[2,2,6,1],[7,6,2,1],[8,7,0,0]]
errs=[]; fails=[]; notes=[]
def F(m):
    fails.append(m)
    if len(fails)<60: print('FAIL',m)
P='window.__proto.'
def ev(pg,e): return pg.evaluate(e)
def settle(pg,timeout=9000):
    t=time.time(); n=0
    while time.time()-t<timeout/1000:
        if pg.evaluate(P+'settled'):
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
def in_poly(p,s):
    sg=0
    for k in range(len(s)):
        a,b=s[k],s[(k+1)%len(s)]
        c=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])
        if c<0: sg|=1
        elif c>0: sg|=2
    return sg!=3
def bbox(pts):
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]; return min(xs),min(ys),max(xs),max(ys)
def onscreen(b,W,H):
    x0,y0,x1,y1=bbox(b['pts']); return x1>0 and x0<W and y1>0 and y0<H
def scroll_to(pg,y):
    pg.evaluate(f'window.scrollTo(0,{y})')
    if not settle(pg): F(f'not settled at {y}')
def check_rest(pg,u,tag,w,H,box):
    """geometry checks at a settled state u (both views)"""
    for view,L in (('top',0),('iso',1)):
        sn=pg.evaluate(f'{P}snapshot({u},{L})')
        vis=[b for b in sn if onscreen(b,w,H)]
        for i in range(len(vis)):
            for j in range(i+1,len(vis)):
                if sat(vis[i]['pts'],vis[j]['pts']): F(f'{tag} {view} overlap bricks {vis[i]["id"]}/{vis[j]["id"]} d{vis[i]["d"]},{vis[j]["d"]}')
        for b in vis:
            if not b['rest']: F(f'{tag} {view} brick {b["id"]} not at rest (k={b["k"]})')
            x0,y0,x1,y1=bbox(b['pts'])
            if x0<box['cvLeft']-.5 or x1>w+.5 or y0<-.5 or y1>H+.5:
                # allow bricks of neighbouring sections that are legitimately off-screen
                if y0>=0 and y1<=H: F(f'{tag} {view} brick {b["id"]} outside canvas')
            if box['phone'] and y0<0.30*H-0.5 and y1>0 and y0>=-1: F(f'{tag} {view} brick {b["id"]} under text strip y0={y0:.1f}')
        lr=pg.evaluate(f'{P}labelRects({u},{L})')
        for lb in lr:
            if lb['alpha']<.5: continue
            rect=lb['rect']; lx0,ly0,lx1,ly1=bbox(rect)
            if ly1<0 or ly0>H: continue
            if lx1>w+.5 or lx0<box['cvLeft']-.5: F(f'{tag} {view} label n{lb["n"]} d{lb["d"]} outside canvas')
            for b in vis:
                if sat(rect,b['pts']): F(f'{tag} {view} label n{lb["n"]} d{lb["d"]} overlaps brick {b["id"]}')
                for ar in lb['arrows']:
                    if ar['alpha']<.5: continue
                    for p in ar['pts'][:-1]:
                        if in_poly(p,b['pts']): F(f'{tag} {view} arrow n{lb["n"]} d{lb["d"]} inside brick {b["id"]}'); break
        # min px of ones in final
def run(pg,w):
    H=800
    box=pg.evaluate(P+'box()')
    PITCH=pg.evaluate(P+'pitch()'); TAIL=pg.evaluate(P+'tail()')
    print(w,'build ms',pg.evaluate(P+'buildMs'),'bricks',pg.evaluate(P+'natoms()'))
    print(w,'pitch px per stud',json.dumps(pg.evaluate(P+'pitchPx()')))
    print(w,'fits',pg.evaluate(P+'fits()'),'viol',pg.evaluate(P+'violations()'))
    print(w,'colour conflicts s0',pg.evaluate(P+'colourConflicts()'))
    onep=pg.evaluate(P+'onePx()'); print(w,'one px',onep)
    minpx=16 if w>=900 else 12
    if onep['iso']<minpx or onep['top']<minpx: F(f'{w} final ones below min {minpx}: {onep}')
    # model assertions
    pops=pg.evaluate(P+'pops()')
    for n in range(6):
        if pops[n]['value']!=HEAD[n] or pops[n]['counts']!=COMPD[n]: F(f'{w} pop {n} {pops[n]}')
    arr=pg.evaluate(P+'arrivals()')
    for n in range(1,6):
        c=[0,0,0,0]
        for a in arr:
            if a['n']==n-1: c[a['d']]+=1
        if c!=COMPD[n]: F(f'{w} arrivals into {n}: {c} != {COMPD[n]}')
    pg.evaluate(P+'selfTest()')
    # static rest-state geometry
    for n in range(6): check_rest(pg,n,f'{w} rest s{n}',w,H,box)
    check_rest(pg,5+TAIL/PITCH,f'{w} rest end',w,H,box)
    # text vs bricks
    tr=pg.evaluate(P+'textRects()')
    pg.evaluate('window.scrollTo(0,0)'); settle(pg)
    for n in range(6):
        scroll_to(pg,n*PITCH)
        r=pg.evaluate(P+'textRects()')[n]['content']
        for c in r:
            if w>=900:
                if c[2]>box['cvLeft']+.5: F(f'{w} s{n} text overlaps canvas column {c}')
            else:
                if c[3]>0.30*H+.5: F(f'{w} s{n} text taller than strip {c}')
        hl=pg.evaluate(f'{P}headline({n})')
        if hl!=f'{HEAD[n]:,}': F(f'{w} headline {n} {hl}')
        pg.screenshot(path=OUT+f'g-{w}-step{n}.png')
        if n in (0,5):
            pg.evaluate(P+"setView('top')"); settle(pg)
            sn=pg.evaluate(f'{P}snapshot({n},0)')
            pg.screenshot(path=OUT+f'g-{w}-top-step{n}.png')
            pg.evaluate(P+"setView('iso')"); settle(pg)
    # mid-transition frames
    for n in (0,2,4):
        for pp,tag in ((.25,'p25'),(.6,'p60')):
            scroll_to(pg,(n+pp)*PITCH)
            pg.screenshot(path=OUT+f'g-{w}-t{n}{n+1}-{tag}.png')
    # in-viewport check of every falling brick across the whole scroll (both views)
    nfr=0; worst={}
    u=0.0
    while u<=5.0001:
        for L in (0,1):
            sn=pg.evaluate(f'{P}snapshot({u},{L})')
            for b in sn:
                if not b['fly']: continue
                x0,y0,x1,y1=bbox(b['pts']); nfr+=1
                if x0<box['cvLeft']-.5 or x1>w+.5 or y0<-.5 or y1>H+.5:
                    key=(round(u,2)//1,L)
                    F(f'{w} u={u:.3f} L{L} flying brick {b["id"]} outside viewport bbox=({x0:.0f},{y0:.0f},{x1:.0f},{y1:.0f})')
        u+=0.01
    print(w,'flying-brick samples checked',nfr)
    # end of page: exactly 78 ones
    scroll_to(pg,5*PITCH+TAIL)
    sn=pg.evaluate(f'{P}snapshot({5+TAIL/PITCH},1)')
    s5=[b for b in sn if b['sec']==5]
    if len(s5)!=78 or any(b['d']!=0 or not b['rest'] for b in s5): F(f'{w} section 5 final: {len(s5)} bricks, d={sorted(set(b["d"] for b in s5))}')
    cols={}
    for b in s5: cols[b['col']]=cols.get(b['col'],0)+1
    print(w,'final colour spread',cols)
    pg.screenshot(path=OUT+f'g-{w}-step5-final.png')
    # reversibility: drawn snapshots before/after a round trip
    probes=[0,.1,.3,.5,.8,1,1.45,2.25,2.6,3.3,4.2,4.7,5,5.2]
    def grab():
        out={}
        for u in probes:
            scroll_to(pg,u*PITCH); out[u]=pg.evaluate(P+'drawn()')
        return out
    pg.evaluate('window.scrollTo(0,0)'); settle(pg)
    A=grab()
    pg.evaluate(f'window.scrollTo(0,{5*PITCH+TAIL})'); settle(pg)
    pg.evaluate('window.scrollTo(0,0)'); settle(pg)
    # also go via a jump to the middle and back
    B=grab()
    for u in probes:
        if A[u]!=B[u]: F(f'{w} state differs after round trip at u={u}')
    # reverse order visit too
    for u in reversed(probes):
        scroll_to(pg,u*PITCH)
        if pg.evaluate(P+'drawn()')!=A[u]: F(f'{w} state differs when arriving from below at u={u}')
    # nav buttons: 2.4 s smooth
    pg.evaluate('window.scrollTo(0,0)'); settle(pg)
    pg.click('#next'); pg.wait_for_timeout(1200)
    y=pg.evaluate('window.scrollY');
    if not (0.2*PITCH<y<0.9*PITCH): F(f'{w} next button mid-scroll y={y}')
    pg.wait_for_timeout(1700); settle(pg)
    y=pg.evaluate('window.scrollY')
    if abs(y-PITCH)>2: F(f'{w} next button end y={y} vs {PITCH}')
    pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(3000); settle(pg)
    if abs(pg.evaluate('window.scrollY'))>2: F(f'{w} arrow left end')
    # hover tooltip
    pg.evaluate('window.scrollTo(0,0)'); settle(pg)
    sn=pg.evaluate(f'{P}snapshot(0,1)')
    b=[b for b in sn if b['d']==3][0]
    pg.mouse.move(b['cx'],b['cy']); pg.wait_for_timeout(200)
    tip=pg.evaluate("document.getElementById('tip').textContent")
    if tip!='1,000 ideas': F(f'{w} tooltip {tip!r}')
    pg.screenshot(path=OUT+f'g-{w}-hover.png')
    # draw time
    pg.mouse.move(2,2)
    print(w,'bench ms/frame (full render, scroll sweep)',round(pg.evaluate(P+'bench(300)'),2))
    pg.evaluate(P+'resetStats()')
    for k in range(40):
        pg.evaluate(f'window.scrollTo(0,{(0.5+k*0.12)*PITCH})'); pg.wait_for_timeout(30)
    settle(pg)
    print(w,'live draw ms avg/max',round(pg.evaluate(P+'drawAvgMs()'),2),round(pg.evaluate(P+'drawMaxMs()'),2))
with sync_playwright() as p:
    b=p.chromium.launch()
    for (w,h) in [(1280,800),(390,800)]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.goto(URL); pg.wait_for_timeout(500)
        run(pg,w)
        pg.close()
    # reduced motion
    ctx=b.new_context(viewport={'width':1280,'height':800},reduced_motion='reduce'); pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(400)
    PITCH=pg.evaluate(P+'pitch()')
    pg.evaluate(f'window.scrollTo(0,{0.5*PITCH})'); pg.wait_for_timeout(300)
    sn=pg.evaluate(P+'drawn()'); fl=[s for s in sn if s.endswith(',1')]
    if fl: F('reduced motion: flying bricks drawn at u=0.5')
    pg.evaluate(f'window.scrollTo(0,{1.3*PITCH})'); pg.wait_for_timeout(300)
    if any(s.endswith(',1') for s in pg.evaluate(P+'drawn()')): F('reduced motion: flying bricks at 1.3')
    pg.screenshot(path=OUT+'g-1280-reduced.png')
    ctx.close()
    b.close()
print('page errors:',errs)
print('FAILS:',len(fails))
