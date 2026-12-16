from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':375,'height':740})
 p.set_default_timeout(12000)
 p.goto('http://127.0.0.1:'+sys.argv[1]+'/')
 p.click('#provider');p.fill('#bankId','RECALL OS');p.fill('#cloudKey','invalid-test-only')
 for btn in ['#bankForm .cta','#findBanks']:
  p.click(btn);p.wait_for_function("!document.querySelector('#findBanks').disabled")
  print(p.inner_text('#feedback'));assert p.input_value('#cloudKey')=='invalid-test-only'
  assert 'Provider rejected' in p.inner_text('#feedback')
 p.click('#connect button');assert not p.input_value('#cloudKey')
 print('PASS')
