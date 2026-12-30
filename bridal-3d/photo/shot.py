# python shot.py FOLDER WIDTH HEIGHT DPR out.png=yaw,pitch ...   (radians) renders the built preview to transparent PNGs
import sys, pathlib
from playwright.sync_api import sync_playwright
w, h, dpr = map(int, sys.argv[2:5])
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    page = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=dpr)
    page.on('console', lambda m: print(m.type, m.text) if 'GPU stall' not in m.text else None)
    page.on('pageerror', lambda e: print('PAGEERROR', e))
    page.goto(pathlib.Path(sys.argv[1], 'preview', 'index.html').resolve().as_uri() + '?still')
    page.add_style_tag(content='body{background:none!important}#stage{width:100vw!important}')
    page.wait_for_selector('#stage[data-ready]', timeout=20000)
    for a in sys.argv[5:]:
        out, v = a.split('='); url = page.evaluate(f'(shoot({v}),document.querySelector("canvas").toDataURL())')
        import base64; pathlib.Path(out).write_bytes(base64.b64decode(url.split(',')[1]))
    b.close()
