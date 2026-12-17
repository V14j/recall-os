from playwright.sync_api import sync_playwright
import os
with sync_playwright() as w:
 chromium_path = os.environ.get('PLAYWRIGHT_CHROMIUM_PATH') or w.chromium.executable_path
 b=w.chromium.launch(executable_path=chromium_path, args=['--no-sandbox'])
 p=b.new_page()
 p.goto('http://127.0.0.1:3000')
 for width,height in [(390,844),(1366,768)]:
  p.set_viewport_size(dict(width=width,height=height))
  p.evaluate('go(1);retain()')
  for page in [0,1,2,3]:
   p.evaluate(f'go({page})')
   assert p.evaluate("""async()=>{for(let i=0;i<32;i++){
    await new Promise(requestAnimationFrame)
    if(document.documentElement.scrollWidth>innerWidth||sky.width!==innerWidth||sky.height!==innerHeight||!document.querySelector('section'))return false
    }return true}""")
 print('256 frame geometry checks passed')
 p.evaluate('go(3)')
 for svc,signal,expected in [('Checkout API','Pool saturated','Matched'),('Checkout API','Upstream offline','Withheld'),('Checkout API','Unknown cause','Withheld'),('Payments','Pool saturated','No verified'),('Shipping','Upstream offline','No verified'),('checkout api ','Pool saturated','Matched')]:
  p.fill('#svc',svc);p.select_option('#sig',signal);p.evaluate('compare()')
  assert expected in p.text_content('#result')
 p.evaluate('setup();advanced.open=true');p.fill('#token','invalid-test');p.evaluate('login()')
 assert 'locked' in p.inner_text('#note')
 assert 'Local rules' in p.text_content('#mode')
 print('Six incident checks and locked connection passed')
