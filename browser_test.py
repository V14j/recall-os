from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 chromium_path = os.environ.get('PLAYWRIGHT_CHROMIUM_PATH') or pw.chromium.executable_path
 b=pw.chromium.launch(executable_path=chromium_path, args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1280,'height':720});p.on('pageerror',lambda e: print(e))
 p.goto('http://127.0.0.1:3000');p.set_default_timeout(8000)
 def click(s):p.get_by_role('button',name=s).first.click()
 def snap(i):
  p.wait_for_timeout(800);p.screenshot(path=f'check-{i}.png')
 snap(0);click('Explore incident');snap(1);click('Skip to arena');click('Compare responses');assert 'No verified' in p.inner_text('#result')
 click('Incidents');click('Verify & retain');snap(2)
 p.reload();click('Explore incident');click('Skip to arena');click('Compare responses');snap(3);assert 'Release database' in p.inner_text('#result')
 click('Try upstream');snap(4);assert 'Withheld' in p.inner_text('#result')
 click('Incidents');click('New / edit');p.fill('[name=fix]','Other');click('Review as new');click('Verify & retain');click('Compare a new');click('Compare responses');assert 'Conflicting' in p.inner_text('#result')
 p.set_viewport_size({'width':390,'height':844})
 for i in [0,1,2,3]:
  p.evaluate(f'go({i})');assert p.evaluate('document.body.scrollWidth<=innerWidth')
 print('PASS')
