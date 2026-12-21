from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (320,360,375,390,430):
        pg=b.new_context(viewport={'width':w,'height':800},is_mobile=True,has_touch=True).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(1500)
        pg.evaluate("document.getElementById('hgreet').textContent='Buon pomeriggio';fitGreet()")
        print(w,pg.evaluate("(()=>{const g=document.getElementById('hgreet');return g.getBoundingClientRect().height+' fs='+getComputedStyle(g).fontSize})()"),errs)
