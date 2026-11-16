"""Screenshot a built page at desktop and phone widths.
usage: python3 scripts/shots.py <path to index.html> [section id] [output dir]
Scrolly sections: one shot per step. Other sections: one full-page shot."""
import sys
from playwright.sync_api import sync_playwright
html = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/lego-ideas-data-story/dist/index.html'
only = sys.argv[2] if len(sys.argv) > 2 else ''
out = sys.argv[3] if len(sys.argv) > 3 else '/tmp/shots'
import os; os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in [(1280, 800), (390, 800)]:
        pg = b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto('file://' + html + ('?only=' + only if only else ''))
        pg.wait_for_timeout(700)
        n = pg.evaluate("document.querySelectorAll('.step').length")
        if n == 0 or not only:
            pg.screenshot(path=f'{out}/{w}-full.png', full_page=True)
        if only:
            for i in range(n):
                pg.evaluate(f"(()=>{{const s=document.querySelectorAll('.step')[{i}];const r=s.getBoundingClientRect();window.scrollTo(0,window.scrollY+r.top+r.height/2-innerHeight/2)}})()")
                pg.wait_for_timeout(1600)
                pg.screenshot(path=f'{out}/{w}-step{i}.png')
        overflow = pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1")
        print(w, 'steps', n, 'horizontal overflow', overflow, 'errors', errs)
    b.close()
