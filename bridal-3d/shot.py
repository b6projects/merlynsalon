# python shot.py WIDTH HEIGHT DPR out.png=yaw,dist,y[,x] ...   one page load, many views, transparent PNGs
import sys, pathlib
from playwright.sync_api import sync_playwright
w, h, dpr = map(int, sys.argv[1:4])
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    page = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=dpr)
    page.on('console', lambda m: print(m.type, m.text) if 'GPU stall' not in m.text else None)
    page.on('pageerror', lambda e: print('PAGEERROR', e))
    page.goto(pathlib.Path(__file__).with_name('preview').joinpath('index.html').as_uri() + f'?still&dpr={dpr}')
    page.add_style_tag(content='body{background:none!important}#stage{width:100vw!important}')
    page.wait_for_selector('#stage[data-ready]', timeout=60000)
    for a in sys.argv[4:]:
        out, v = a.split('='); page.evaluate(f'shoot({v})'); page.wait_for_timeout(250); page.screenshot(path=out, omit_background=True)
    print('build ms', page.evaluate('buildMs'), page.evaluate('WebGLRenderingContext && (()=>{const g=document.createElement("canvas").getContext("webgl");const e=g.getExtension("WEBGL_debug_renderer_info");return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()'))
    b.close()
