from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as w:
 chromium_path = os.environ.get('PLAYWRIGHT_CHROMIUM_PATH') or w.chromium.executable_path
 b=w.chromium.launch(executable_path=chromium_path, args=['--no-sandbox'])
 p=b.new_page(reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto('http://127.0.0.1:3000')
 p.evaluate('go(1);retain()')
 for width,height in [(320,568),(360,800),(390,844),(430,932),(768,1024),(844,390),(912,1368),(1024,768),(1366,768),(1920,1080)]:
  p.set_viewport_size(dict(width=width,height=height))
  for idx,cmd in enumerate(['go(0)','go(1)','edit()','go(2)','go(3);compare()','connect.showModal()']):
   p.evaluate(cmd)
   bad=p.evaluate("""()=>[...document.querySelectorAll('body, button, input,textarea,select, h1,h2,h3, label, p, .panel, nav, header, dialog')].filter(x=>x.clientWidth&&(x.scrollWidth>x.clientWidth+2||x.getBoundingClientRect().right>innerWidth+2||x.getBoundingClientRect().left<0)).map(x=>x.tagName+' '+x.className)""")
   if bad:errors.append([width,idx,bad])
   if width in [320,390,1024,1366] and idx in [0,4]:p.screenshot(path=f'layout-{width}-{idx}.png',full_page=True)
   if idx==5:p.evaluate('connect.close()')
 print('60 layout checks',errors)
 assert not errors
 for case in ['Unknown cause','Upstream offline','Pool saturated']:
  p.select_option('#sig',case);p.evaluate('compare()')
  assert ('Withheld' if case!='Pool saturated' else 'Matched') in p.text_content('#result')
 p.fill('#svc','Billing');assert p.text_content('#result')==''
 p.evaluate('compare()');assert 'No verified' in p.text_content('#result')
 p.fill('#svc',' ');p.evaluate('compare()');assert 'Enter a service' in p.inner_text('#note')
 p.evaluate("localStorage.setItem('recall-v1','{bad')");p.reload();assert p.locator('#hero').count()
 print('PASS')
