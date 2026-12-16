from pathlib import Path
import base64,json
css=Path('theme.css').read_text()
for code,f in [('FONTDATA','michroma.ttf'),('HERODATA','hero.webp'),('SPACEDATA','space.webp')]:
 css=css.replace(code,base64.b64encode(Path(f).read_bytes()).decode())
s=Path('before.html').read_text().replace('</style>',css+'</style>')
hero="""<section id="hero"><div class="bar"><button onclick="go(0)">RECALL OS</button><div class="links"><button onclick="go(0)">Home</button><button onclick="go(1)">Incidents</button><button onclick="go(2)">Universe</button><button onclick="go(3)">Arena</button></div><button class="menu" aria-label="Open menu" onclick="drawer.showModal()">☰</button></div><h1><span>Unleash <i>Intelligence</i></span><span>Through <i>Interaction</i></span></h1><div class="foot"><button onclick="connect.showModal()" id="state"></button><button class="cta" onclick="go(1)">Explore incident <span style="font-family:Arial">→</span></button></div></section>"""
cosmos="""<section class="cosmos"><div class="bar"><button class="orbit" onclick="go(0)">◒ &nbsp; RECALL OS</button><div class="row"><button onclick="go(1)">Time machine</button><button onclick="go(3)">Arena</button><button class="outline" onclick="connect.showModal()">Connection</button></div></div><div class="foot"><div>02 &nbsp; / &nbsp; MEMORY UNIVERSE<h2>REPLAY YOUR<br>INCIDENT HISTORY.</h2></div><button class="arrow" onclick="openArchive()">Scroll to explore</button></div></section>"""
s=s.replace('<main>', '''<dialog id="drawer"><button onclick="drawer.close()">Close ×</button><button onclick="drawer.close();go(1)">Time machine</button><button onclick="drawer.close();go(2)">Memory universe</button><button onclick="drawer.close();go(3)">Intelligence arena</button><button onclick="drawer.close();connect.showModal()">Connection</button></dialog><main>''')
s=s.replace("page=n;note","document.body.className='p'+n;page=n;note")
s=s.replace(next(line for line in s.splitlines() if 'if(!n)view.innerHTML' in line),' if(!n){view.innerHTML='+json.dumps(hero)+';document.getElementById("state").textContent=mode.textContent}')
s=s.replace("if(n===2)view.innerHTML='<section class=wide>",'if(n===2)view.innerHTML='+json.dumps(cosmos)+"+'<section id=archive class=wide>")
s=s.replace("function selectRecord(i){selected=i;go(2)}","function openArchive(){document.getElementById('archive').scrollIntoView({behavior:motion?'smooth':'instant'})}\nfunction selectRecord(i){selected=i;go(2);openArchive()}")
s=s.replace("if(page!==last)", """if(page===0||page===2){
 ctx.globalAlpha=1;hot=[]
 const t=motion?performance.now()*.00019:0
 if(!page){
  const r=Math.max(w,h*1.78)*.114
  for(let j=0;j<36;j++){
   let a=j*2.4+t*.45,b=Math.sin(j*3.8+t)*.6,z=Math.cos(a)*Math.cos(b)
   if(z<0)continue
   ctx.fillStyle='rgba(245,253,255,'+(.22+z*.55)+')'
   ctx.beginPath();ctx.arc(w*.5+r*Math.sin(a)*Math.cos(b),h*.49+r*Math.sin(b),1.1*z,0,7);ctx.fill()
  }
 }else{
 const radius=Math.max(w,h*1.33)*.19
 records.forEach((r,i)=>{
 let a=i*2.4+t+px*.1,x=w*.5+radius*.82*Math.sin(a),y=h*.49+radius*.58*Math.cos(a*1.4)-scrollY
 hot.push([x,y]);ctx.shadowColor='#acfaff';ctx.shadowBlur=15;ctx.fillStyle='#affff4'
 ctx.beginPath();ctx.arc(x,y,6,0,7);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#fff8';ctx.beginPath();ctx.arc(x,y,11+2*Math.sin(t*8),0,7);ctx.stroke()
 })
 }
 requestAnimationFrame(draw);return
 }
 if(page!==last)""")
Path('recall/index.html').write_text(s)
import re
drawer=re.search('<dialog id="drawer">.*?</dialog>',s).group()
s=s.replace(drawer,'').replace('</main>','</main>'+drawer)
s=re.sub(r' if\(page===2\)records.forEach.*?\n \}\)\n','',s,flags=re.S)
Path('recall/index.html').write_text(s)
