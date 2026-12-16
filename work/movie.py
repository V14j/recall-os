from playwright.sync_api import sync_playwright
import subprocess
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1440,'height':960})
 p.goto('http://127.0.0.1:3000')
 out=subprocess.Popen('ffmpeg -loglevel error -y -f image2pipe -framerate 6 -i - -vf fps=24 -pix_fmt yuv420p -threads 3 -preset veryfast -movflags +faststart output/Walkthrough.mp4'.split(),stdin=subprocess.PIPE)
 p.set_default_timeout(5000)
 for i in range(360):
  if i in (40,103,148,183,218,283):
   p.get_by_text({40:'Explore incident',103:'Skip to arena',148:'Time machine',183:'Verify & retain',218:'Compare a new',283:'Try upstream'}[i]).first.click()
  if i in (114,230):p.get_by_text('Compare responses').click()
  p.mouse.move(1200,910)
  out.stdin.write(p.screenshot(type='jpeg',quality=90))
 out.stdin.close();out.wait()
