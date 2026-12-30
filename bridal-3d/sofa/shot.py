# Renders the sofa to photo.png and depth.png. Usage (site running on 5178): python bridal-3d/sofa/shot.py FOLDER [samples] [pixels per unit]
import base64, sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11']); g = b.new_page()
    g.on('console', lambda m: print(m.text[:500]) if m.type == 'error' and '404' not in m.text else None); g.on('pageerror', lambda e: print(e))
    g.goto(f'http://localhost:5178/bridal-3d/sofa/index.html?n={(sys.argv + ["200"] * 2)[2]}&px={sys.argv[3] if len(sys.argv) > 3 else 3}'); g.wait_for_function('document.title=="ready"', timeout=100000)
    for name in ('photo', 'depth'): open(f'{sys.argv[1]}/{name}.png', 'wb').write(base64.b64decode(g.evaluate(f'window.{name}').split(',')[1]))
    b.close()
