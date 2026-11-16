import time, json
from playwright.sync_api import sync_playwright
URL='file:///home/claude/lego-ideas-data-story/prototypes/h-cascade-inventory.html'
OUT='/home/claude/lego-ideas-data-story/prototypes/shots/'
HEAD=[32979,20366,6044,1622,1267,78]
COMPD=[[9,7,329],[6,6,203],[4,4,60],[2,2,16],[7,6,12],[8,7,0]]
fails=[];errs=[]
def F(m):
    fails.append(m)
    if len(fails)<40: print('FAIL',m)
P='window.__proto.'
def settle(pg,t=12000):
    s=time.time();n=0
    while time.time()-s<t/1000:
        if pg.evaluate(P+'settled'):
            n+=1
            if n>=3:return True
        else:n=0
        pg.wait_for_timeout(60)
    F('not settled');return False
def go(pg,y):
    pg.evaluate(f'window.scrollTo(0,{y})');settle(pg)
def sat(a,b):
    for poly in (a,b):
        for i in range(len(poly)):
            p,q=poly[i],poly[(i+1)%len(poly)];nx,ny=-(q[1]-p[1]),q[0]-p[0]
            pa=[nx*v[0]+ny*v[1] for v in a];pb=[nx*v[0]+ny*v[1] for v in b]
            if max(pa)<=min(pb)+1e-6 or max(pb)<=min(pa)+1e-6:return False
    return True
def bb(pts):
    xs=[p[0] for p in pts];ys=[p[1] for p in pts];return min(xs),min(ys),max(xs),max(ys)
def run(pg,w):
    H=800;pitch=pg.evaluate(P+'pitch()');tail=pg.evaluate(P+'tail()');cpx=pg.evaluate(P+'codaPx()')
    box=pg.evaluate(P+'box()');cvl=box['cvLeft']
    print(w,'build ms',round(pg.evaluate(P+'buildMs')),'viol',pg.evaluate(P+'violations()'),'fits',pg.evaluate(P+'fits()'))
    print(w,'pitch',pg.evaluate(P+'pitchPx()'),'coda',pg.evaluate(P+'codaInfo()'))
    pg.evaluate(P+'selfTest()')
    pops=pg.evaluate(P+'pops()')
    for n in range(6):
        if pops[n]['value']!=HEAD[n] or pops[n]['counts']!=COMPD[n]:F(f'{w} pop {n} {pops[n]}')
    arr=pg.evaluate(P+'arrivals()')
    for n in range(1,6):
        c=[0,0,0]
        for a in arr:
            if a['n']==n-1:c[a['d']]+=1
        if c!=COMPD[n]:F(f'{w} arrivals {n} {c}')
    stops=pg.evaluate(P+'stops()');print(w,'stops',len(stops))
    one=pg.evaluate(P+'onePx()');mn=16 if w>=900 else 12
    if min(one['iso'],one['top'])<mn:F(f'{w} ones px {one}')
    # stops
    for i,y in enumerate(stops):
        go(pg,y);pg.screenshot(path=OUT+f'h-{w}-stop{i}.png')
        u=pg.evaluate(P+'u');
        for L in (0,1):
            sn=pg.evaluate(f'{P}snapshot({u},{L})')
            vis=[b for b in sn if b['pts'] and bb(b['pts'])[2]>cvl and bb(b['pts'])[0]<w and bb(b['pts'])[3]>0 and bb(b['pts'])[1]<H and b.get('alpha',1)>.95]
            for b in vis:
                if not b['rest']:F(f'{w} stop{i} L{L} brick {b["id"]} not at rest')
            for a in range(len(vis)):
                for c in range(a+1,len(vis)):
                    if sat(vis[a]['pts'],vis[c]['pts']):F(f'{w} stop{i} L{L} overlap {vis[a]["id"]}/{vis[c]["id"]}');break
            for lr in pg.evaluate(f'{P}labelRects({u},{L})'):
                if lr['alpha']<.5:continue
                for b in vis:
                    if sat(lr['rect'],b['pts']):F(f'{w} stop{i} L{L} label n{lr["n"]} d{lr["d"]} hits brick {b["id"]}')
        tr=pg.evaluate(P+'textRects()')
        for n,t in enumerate(tr):
            if n==min(i,5) or (i==6 and n==5):
                for c in t['content']:
                    if w>=900 and c[2]>cvl+.5:F(f'{w} text overlaps canvas')
                    if w<900 and c[3]>.30*H+.5:F(f'{w} text taller than strip')
        if i==5:
            sn=pg.evaluate(f'{P}snapshot({u},1)');s5=[b for b in sn if b['sec']==5 and not b.get('copy')]
            if len(s5)!=78 or any(b['d']!=0 for b in s5):F(f'{w} final {len(s5)}')
            print(w,'final colours',{c:sum(1 for b in s5 if b['col']==c) for c in range(5)})
        if i==6:
            for L in (0,1):
                sn=pg.evaluate(f'{P}snapshot({u},{L})')
                big=[b for b in sn if b.get('copy')];sm=[b for b in sn if b['sec']==5 and not b.get('copy')]
                val=sum([1,10,100][b['d']] for b in big)
                if val!=32979:F(f'{w} coda big {val}')
                if len(sm)!=78 or any(b['d']!=0 for b in sm):F(f'{w} coda small {len(sm)}')
                if abs(big[0]['s']-sm[0]['s'])>1e-6:F(f'{w} coda scale {big[0]["s"]} {sm[0]["s"]}')
                allb=big+sm
                for a in range(len(allb)):
                    for c in range(a+1,len(allb)):
                        if sat(allb[a]['pts'],allb[c]['pts']):F(f'{w} coda overlap L{L}');break
                    else: continue
                    break
    # mid frames
    for n in (0,2,4):
        go(pg,(n+.6)*pitch);pg.screenshot(path=OUT+f'h-{w}-t{n}{n+1}-p60.png')
        go(pg,(n+.3)*pitch);pg.screenshot(path=OUT+f'h-{w}-t{n}{n+1}-p30.png')
    go(pg,5*pitch+tail+.5*cpx);pg.screenshot(path=OUT+f'h-{w}-coda-mid.png')
    # in-viewport check for every flyer across the whole scroll, both views
    nf=0;u=0.0
    while u<=5.0001:
        for L in (0,1):
            for b in pg.evaluate(f'{P}snapshot({u},{L})'):
                if not b['fly']:continue
                x0,y0,x1,y1=bb(b['pts']);nf+=1
                if x0<cvl-.5 or x1>w+.5 or y0<-.5 or y1>H+.5:
                    if w>=900 or y0>=0: F(f'{w} u={u:.2f} L{L} flyer {b["id"]} outside viewport')
        u+=0.02
    print(w,'flyer samples',nf)
    # reversibility
    probes=[0,.2,.5,.9,1,1.4,2.6,3.3,4.2,4.8,5,5.2,5.353,5.6,6.06]
    def grab():
        o={}
        for p in probes:
            go(pg,p*pitch);o[p]=pg.evaluate(P+'drawn()')
        return o
    A=grab()
    go(pg,0);B=None
    # scroll through end and back
    go(pg,stops[-1]);
    B=grab()
    for p in probes:
        if A[p]!=B[p]:F(f'{w} state differs at u={p}')
    # timing
    pg.evaluate(P+'resetStats()')
    for p in (0,.3,.6,1.2,3.3,4.3):
        go(pg,p*pitch)
        print(w,'bench u',p,round(pg.evaluate(P+'bench(30)'),2),'ms')
    print(w,'fly max in-flight count',max(sum(1 for b in pg.evaluate(f'{P}snapshot({p},1)') if b['fly']) for p in (.2,.3,.4)))
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (1280,390):
        pg=b.new_page(viewport={'width':w,'height':800})
        pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.goto(URL);pg.wait_for_timeout(500);run(pg,w);pg.close()
    b.close()
print('page errors',errs);print('FAILS',len(fails))
