from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(reduced_motion='reduce');p.set_default_timeout(4000)
 p.on('pageerror',lambda e: print(e,flush=True))
 p.goto('http://127.0.0.1:'+sys.argv[1]+'/')
 p.evaluate('document.fonts.ready')
 def grab(i):
  p.screenshot(path=f'step{i}.jpg')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 def click(s):p.get_by_role('button',name=s).first.click()
 for j,w in enumerate([1280,375]):
  p.set_viewport_size({'width':w,'height':820})
  p.reload();p.evaluate('document.fonts.ready');grab(10*j)
  click('Connect Hindsight');grab(10*j+1);click('Close')
  click('Explore incident');grab(10*j+2);click('Verify & retain');grab(10*j+3)
  click('Compare alert');click('Compare responses');grab(10*j+4);assert 'Matched' in p.text_content('#result')
  click('Try upstream');assert 'Withheld' in p.text_content('#result')
 print('PASS')
