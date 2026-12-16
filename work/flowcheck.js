const sample={id:'INC-042',service:'Checkout API',signal:'Pool saturated',failed:'Restarting workers only helped for two minutes.',fix:'Release database connections on the timeout path.',proof:'Pool usage fell from 100% to 38% under the same load.'}
const signals=['Pool saturated','Upstream offline','Unknown cause'],names=['Overview','Time machine','Memory universe','Intelligence arena']
function loadRecords(){try{const data=JSON.parse(localStorage.getItem('recall-v1'));return Array.isArray(data)?data.filter(r=>r&&Object.keys(sample).every(k=>typeof r[k]==='string')):[]}catch{return []}}
let page=0,key='',records=loadRecords(),current=sample,signal=signals[0],service=sample.service,selected=0,busy=false
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let connectedBank='',ledger=false
async function requestMemory(body,auth){
 if(location.protocol==='file:')throw Error('Open the running app at http://127.0.0.1:3000/ to connect.')
 const r=await fetch('/api/memory',{method:'POST',headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},body:JSON.stringify(body)})
 const data=await r.json()
 if(!r.ok)throw Error(data.error||'Unable to reach Hindsight.')
 return data
}
function api(body){return requestMemory(body,key)}
function setup(){
 feedback.textContent=''
 const local=['localhost','127.0.0.1'].includes(location.hostname)&&location.protocol.startsWith('http')
 connectionInfo.textContent=key?'Connected to '+connectedBank+'. '+(ledger?'Supabase ledger enabled.':'Verified records are linked in this tab. Hindsight retains cloud memories after disconnecting.'):(local?'Local demo is active. Connecting reads the selected bank. Only Verify & retain writes an incident.':'Open the local server at http://127.0.0.1:3000/ for private key setup. Run npm start in the project folder first.')
 bankForm.hidden=!local||!!key
 advanced.hidden=!!key||location.protocol==='file:'
 leave.textContent=key?'Disconnect and use local demo':'Continue in local demo'
 connect.showModal()
}
connect.addEventListener('close',()=>{cloudKey.value='';token.value=''})
async function login(direct=false){
 if(busy)return
 const auth=token.value.trim(),secret=cloudKey.value.trim(),bank=bankId.value.trim()
 token.value='';cloudKey.value=''
 if(!direct&&!auth){feedback.textContent='Enter the server demo token.';return}
 lock(true);feedback.textContent='Checking bank access…'
 try{
 const info=direct?await requestMemory({action:'connect',bank,apiKey:secret}):await requestMemory({action:'check'},auth)
 const nextKey=direct?info.session:auth
 if(!nextKey||!info.bank)throw Error('Bank access could not be confirmed.')
 const rows=info.ledger?await requestMemory({action:'list'},nextKey):[]
 key=nextKey;ledger=!!info.ledger;connectedBank=info.bank
 records=rows;selected=0;current=sample;service=sample.service;signal=sample.signal
 mode.textContent='Hindsight · '+connectedBank
 connect.close();lock(false);go(1)
 note.textContent='Bank verified · '+info.documents+' documents. Review the incident before sending it to Hindsight.'
 }catch(e){feedback.textContent=e.message;note.textContent=e.message}
 finally{lock(false)}
}
bankForm.onsubmit=e=>{e.preventDefault();login(true)}
connect.addEventListener('cancel',e=>{if(busy)e.preventDefault()})
async function offline(){
 if(key)await api({action:'disconnect'}).catch(()=>{})
 key='';ledger=false;connectedBank='';records=loadRecords();selected=0;current=sample;service=sample.service;signal=sample.signal
 mode.textContent='Local rules · synthetic data'
 connect.close();go(page)
}
function navigation(n){
 const items=['Home','Incidents','Universe','Arena']
 const links=items.map((x,i)=>'<button class="'+(i===n?'active':'')+'" onclick="drawer.close();go('+i+')">'+x+'</button>').join('')
 document.getElementById('top').innerHTML='<button class=brand onclick="go(0)">RECALL OS</button><div class=links>'+links+'</div><button id=provider class="'+(key?'live':'')+'" onclick="setup()">'+(key?'Hindsight connected':'Connect Hindsight')+'</button><button class=menu aria-label="Open menu" onclick="drawer.showModal()">☰</button>'
 drawer.innerHTML='<button onclick="drawer.close()">Close ×</button>'+links
}
function timeline(r){return [['01  /  Alert',r.service+' · HTTP 503 · '+r.signal],['02  /  Failed attempt',r.failed],['03  /  Resolution',r.fix],['04  /  Verification',r.proof]].map(([k,v],i)=>'<div class=log><small class="'+(i===1?'bad':i===3?'good':'')+'">'+k+'</small><b>'+esc(v)+'</b></div>').join('')}
function options(s){return signals.map(x=>'<option '+(x===s?'selected':'')+'>'+x+'</option>').join('')}
function go(n){
 if(busy)return
 document.body.className='p'+n;page=n;navigation(n);note.textContent='';scrollTo(0,0)
 tabs.innerHTML=n?names.map((v,i)=>'<button class="'+(n===i?'active':'')+'" onclick="go('+i+')">'+v+'</button>').join(''):''
 if(!n){view.innerHTML="<section id=\"hero\"><div class=\"bar\"><button onclick=\"go(0)\">RECALL OS</button><div class=\"links\"><button onclick=\"go(0)\">Home</button><button onclick=\"go(1)\">Incidents</button><button onclick=\"go(2)\">Universe</button><button onclick=\"go(3)\">Arena</button></div><button class=\"menu\" aria-label=\"Open menu\" onclick=\"drawer.showModal()\">\u2630</button></div><h1><span>Unleash <i>Intelligence</i></span><span>Through <i>Interaction</i></span></h1><div class=\"foot\"><button onclick=\"setup()\" id=\"state\"></button><button class=\"cta\" onclick=\"go(1)\">Explore incident <span style=\"font-family:Arial\">\u2192</span></button></div></section>";document.getElementById("state").textContent=key?'Hindsight connected':'Local demo · synthetic data'}
 if(n===1)view.innerHTML='<section><div class=stage><small>01 &nbsp; / &nbsp; Incident replay &nbsp; · &nbsp; '+esc(mode.textContent)+'</small><h2>Replay the incident.</h2><p>'+esc(current.service)+' is returning HTTP 503. Which response actually restored service?</p></div><div class=split><div class=panel><small>'+esc(current.id)+' / '+(current.id===sample.id?'Synthetic example':'Review required')+'</small>'+timeline(current)+'</div><div class=panel><small>Human review</small><h3>Keep the failed attempt, too.</h3><p>Verify the fix, then test whether it applies to the next alert. A matching error code alone is not enough.</p><p>'+(key?'Retain sends this record to Hindsight bank <b>'+esc(connectedBank)+'</b>. Use synthetic data only.':'Local demo · Saves in this browser only. Connect Hindsight above to store this incident in the cloud.')+'</p><div class=row><button class=cta onclick="retain()">Verify & retain →</button><button onclick="edit()">New / edit</button><button onclick="go(3)">Skip to arena</button></div><div id=editor></div></div></div></section>'
 if(n===2)view.innerHTML="<section class=\"cosmos\"><div class=\"bar\"><button class=\"orbit\" onclick=\"go(0)\">\u25d2 &nbsp; RECALL OS</button><div class=\"row\"><button onclick=\"go(1)\">Time machine</button><button onclick=\"go(3)\">Arena</button><button class=\"outline\" onclick=\"setup()\">Connection</button></div></div><div class=\"foot\"><div>02 &nbsp; / &nbsp; MEMORY UNIVERSE<h2>REPLAY YOUR<br>INCIDENT HISTORY.</h2></div><button class=\"arrow\" onclick=\"openArchive()\">Inspect records</button><button class=cta onclick=\"go(3)\">Compare alert →</button></div></section>"+'<section id=archive class=wide><h2>Memory universe</h2><p>'+records.length+' verified records · Select a record to replay it. Only verified incidents are eligible for reuse.</p>'+records.map((r,i)=>'<button class="record '+(i===selected?'active':'')+'" onclick="selectRecord('+i+')">'+esc(r.id)+'</button>').join('')+(records.length?'<div class=panel>'+timeline(records[selected])+'</div><br><button class=cta onclick="go(3)">Compare a new alert →</button>':'<button onclick="go(1)">Review first incident</button>')+'</section>'
 if(n===3)view.innerHTML='<section><div class=stage><small>03 &nbsp; / &nbsp; Intelligence arena &nbsp; · &nbsp; '+esc(mode.textContent)+'</small><h2>Same error. Same cause?</h2><p>Compare the original signal, then try an upstream outage. Watch when the previous fix is withheld.</p></div><div class="split panel"><label>Service · HTTP 503<input id=svc oninput="result.replaceChildren()" maxlength=300 value="'+esc(service)+'"></label><label>Observed signal<select id=sig onchange="result.replaceChildren()">'+options(signal)+'</select></label><button class=cta onclick="compare()">Compare responses →</button><button onclick="sig.value=signals[1];compare()">Try upstream outage</button></div><div id=result aria-live=polite></div></section>'
}
function openArchive(){document.getElementById('archive').scrollIntoView({behavior:motion?'smooth':'instant'})}
function selectRecord(i){selected=i;go(2);openArchive()}
function edit(){
 editor.innerHTML='<form onsubmit="save(event)">'+['service','signal','failed','fix','proof'].map(k=>'<label>'+k+(k==='signal'?'<select name=signal>'+options(current.signal)+'</select>':'<textarea required name='+k+' maxlength=300 rows=4>'+esc(current[k])+'</textarea>')+'</label>').join('')+'<button>Review as new incident</button></form>'
}
function save(e){e.preventDefault();current={id:'INC-'+Date.now(),...Object.fromEntries(new FormData(e.target))};go(1)}
function lock(b){busy=b;document.querySelectorAll('button,input,select,textarea').forEach(x=>x.disabled=b)}
async function retain(){
 if(Object.values(current).some(x=>!x.trim()))return note.textContent='Fill every field first.'
 lock(true);note.textContent='Retaining incident…'
 try{
 if(key){const saved=await api({action:'retain',item:current});if(!saved.saved)throw Error('Retention was not confirmed.')}
 const next=[current,...records.filter(x=>x.id!==current.id)]
 if(!key)localStorage.setItem('recall-v1',JSON.stringify(next))
 records=next;service=current.service;signal=current.signal;selected=0;lock(false);go(2);note.textContent='Retained '+current.id+' · '+(key?'Hindsight':'this browser')
 }catch(e){note.textContent=e.message}finally{lock(false)}
}
async function compare(){
 service=svc.value.trim();signal=sig.value
 if(!service){result.innerHTML='';note.textContent='Enter a service.';return}
 lock(true);note.textContent='Checking evidence…';result.innerHTML=''
 try{
 const query=service+' HTTP 503, '+signal
 const response=key?await api({action:'compare',query}):null
 const candidates=records.filter(r=>r.service.toLowerCase()===service.toLowerCase()&&(!key||response.results.some(x=>x.document_id===r.id||x.metadata?.episode===r.id)))
 const matches=candidates.filter(r=>r.signal===signal&&signal!==signals[2])
 const match=matches[0], conflict=new Set(matches.map(r=>r.fix)).size>1
 let message=conflict?'Conflicting resolutions. Request human review.':match?'<small class=good>Matched '+esc(match.id)+'</small><h3>'+esc(match.fix)+'</h3><span class=bad>Failed previously</span> · '+esc(match.failed)+'<p>'+esc(match.proof)+'</p>':candidates.length?'Withheld · The signal differs or is unknown. '+esc(candidates[0].id)+' cannot justify reusing its fix.':'No verified evidence linked to this service. Investigate first.'
 result.innerHTML='<div class=split><div class=panel><small>Without memory · fixed baseline</small><h3>Investigate HTTP 503</h3>Check service health, dependency errors and recent changes.</div><div class=panel><small>With memory · '+(key?'Hindsight + rules':'local rules')+'</small><div>'+message+'</div></div></div><small>Advisory only · Human review required</small>'+(response?'<details open class=panel><summary>Hindsight Recall · '+response.results.length+' facts</summary>'+response.results.map(x=>'<article><small>'+esc(x.document_id||x.metadata?.episode||'Unlinked fact')+'</small><div>'+esc(x.text)+'</div></article>').join('')+'<h3>Hindsight Reflect</h3><div>'+esc(response.reflection||'Skipped because no facts were recalled.')+'</div></details>':'')
 if(response?.comparison)result.innerHTML+='<h3>Same model · evidence comparison</h3><div class=split>'+response.comparison.map((t,i)=>'<div class=panel><small>'+(i?'With recalled facts':'Without facts')+'</small><p>'+esc(t)+'</p></div>').join('')+'</div>'
 note.textContent=''
 }catch(e){note.textContent=e.message}finally{lock(false)}
}
go(0)
const ctx=sky.getContext('2d'),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
let points=[],edges=[],hot=[],angle=0,px=0,spread=0,last=-1
for(let i=0;i<1450;i++){
 const y=1-2*i/1450,r=Math.sqrt(1-y*y),t=i*2.399963
 points.push([Math.cos(t)*r,y,Math.sin(t)*r])
 if(i>=55)edges.push([i,i-55],[i,i-34])
}
onpointermove=e=>px=e.clientX/innerWidth-.5
addEventListener('click',e=>{if(page!==2||e.target.closest('button'))return;hot.forEach(([x,y],i)=>{if(Math.hypot(x-e.clientX,y-e.clientY)<19)selectRecord(i)})})
function draw(){
 const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2)
 if(sky.width!==Math.floor(w*d)||sky.height!==Math.floor(h*d)){sky.width=w*d;sky.height=h*d;ctx.setTransform(d,0,0,d,0,0)}
 ctx.clearRect(0,0,w,h)
 if(page===1||page===3){requestAnimationFrame(draw);return}
 if(page===0||page===2){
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
 if(page!==last){spread=motion?1:0;last=page}
 spread*=.94
 const cx=w*(w<800?.71:.74),cy=h*.53,R=Math.min(w*.219,h*.34)*(w<800?1.65:1)
 ctx.globalAlpha=page===1||page===3?.22:1
 let g=ctx.createRadialGradient(cx,cy,0,cx,cy,R*1.65)
 g.addColorStop(0,'#211445');g.addColorStop(.57,'#422284');g.addColorStop(.72,'#211442');g.addColorStop(1,'#090912')
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 ctx.fillStyle='#a595db88'
 for(let i=1;i<420;i++)ctx.fillRect((i*721.67)%w,(i*i*7.318)%h,i%3?1:2,1)
 angle+=motion?.0025:0
 const a=angle+px*.5,c=Math.cos(a),s=Math.sin(a)
 const projected=points.map(([x,y,z],i)=>{
 let X=x*c-z*s,Z=x*s+z*c,Y=y*.92+Z*.39
 Z=Z*.92-y*.39
 let f=R*(1+spread*(i%15)/9)/(1-Z*.26)
 return [cx+(X*.94-Y*.34)*f,cy+(X*.34+Y*.94)*f,Z]
 })
 ctx.lineWidth=.7
 for(let j=0;j<3;j++){
 ctx.strokeStyle=['#9570ff23','#bc97ff50','#d7c6ff8a'][j];ctx.beginPath()
 for(const [i,k] of edges){let [x,y,z]=projected[i];if((z<0?0:z<.6?1:2)!==j)continue;ctx.moveTo(x,y);ctx.lineTo(projected[k][0],projected[k][1])}ctx.stroke()
 }
 projected.forEach(([x,y,z],i)=>{let size=(1.45+z)*(i%29?1:2);ctx.fillStyle=z<0?'#b399fe80':'#f1eaff';ctx.fillRect(x,y,size,size)})
 for(let i=0;i<3;i++){ctx.beginPath();ctx.strokeStyle='#bda7ff66';ctx.ellipse(cx,cy,R*(1.21+i*.12),R*(.28+i*.13),-.55+i*.14,0,7);ctx.stroke()}
 hot=[]
 requestAnimationFrame(draw)
}
draw()
