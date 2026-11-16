import sys
from playwright.sync_api import sync_playwright
out='/tmp/shots'
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in [(1280,800),(390,800)]:
        pg=b.new_page(viewport={'width':w,'height':h})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('file:///home/claude/lego-ideas-data-story/dist/index.html'); pg.wait_for_timeout(600)
        pg.screenshot(path=f'{out}/{w}-hero.png')
        n=pg.evaluate("document.querySelectorAll('.step').length")
        for i in range(n):
            pg.evaluate(f"(()=>{{const s=document.querySelectorAll('.step')[{i}];const r=s.getBoundingClientRect();window.scrollTo(0,window.scrollY+r.top+r.height/2-innerHeight/2)}})()")
            pg.wait_for_timeout(1500)
            pg.screenshot(path=f'{out}/{w}-step{i}.png')
        print(w,'errors',errs)
    b.close()
