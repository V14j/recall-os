from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page();p.on('pageerror',lambda e:print(e));p.goto('http://127.0.0.1:3000/')
 for i,(width,height,n) in enumerate([(913,526,0),(1052,774,2),(390,844,0),(390,844,2)]):
  p.set_viewport_size(dict(width=width,height=height));p.evaluate(f'go({n})');p.evaluate('document.fonts.ready');p.wait_for_timeout(650);p.screenshot(path=f'design{i}.jpg')
