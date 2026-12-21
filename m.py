from playwright.sync_api import sync_playwright
J="""()=>['notesbtn','stobtn','offtop','multiCopyToggle','trbtn'].map(i=>{const e=document.getElementById(i);if(!e)return i+':none';const c=getComputedStyle(e),r=e.getBoundingClientRect(),sv=e.querySelector('svg'),sp=e.querySelector('span');
return i+' vis='+(r.width>0)+' h='+r.height+' fs='+(sp?getComputedStyle(sp).fontSize:'-')+' svg='+(sv?sv.getBoundingClientRect().width:'-')+' pad='+c.paddingLeft}).join('\\n')"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in [(1920,1080),(1440,900),(1280,800),(1024,768),(820,1180),(768,1024)]:
        pg=b.new_context(viewport={'width':w,'height':h}).new_page()
        pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(800);pg.evaluate("go(0,1,null)");pg.wait_for_timeout(800)
        print('==',w);print(pg.evaluate(J))
