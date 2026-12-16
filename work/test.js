const sample={id:'INC-042',service:'Checkout API',signal:'Pool saturated',failed:'Restarting workers only helped for two minutes.',fix:'Release database connections on the timeout path.',proof:'Pool usage fell from 100% to 38% under the same load.'}
const signals=['Pool saturated','Upstream offline','Unknown cause'],names=['Overview','Time machine','Memory universe','Intelligence arena']
function loadRecords(){try{const data=JSON.parse(localStorage.getItem('recall-v1'));return Array.isArray(data)?data.filter(r=>r&&Object.keys(sample).every(k=>typeof r[k]==='string')):[]}catch{return []}}
let page=0,key='',records=loadRecords(),current=sample,signal=signals[0],service=sample.service,selected=0,busy=false
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
async function api(body){
 const r=await fetch('/api/memory',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!r.ok)throw Error(r.status===403?'Connection locked. Check token and server settings.':'Server unavailable or provider error. Check logs before retrying.')
 return r.json()
}
async function login(){
 if(!token.value)return;connect.close();const prior=key;key=token.value;token.value=''
 if(!key)return
 try{records=await api({action:'list'});mode.textContent='Hindsight · live';current=sample;go(1)}
 catch(e){key=prior;note.textContent=e.message}
}
function timeline(r){return [['01  /  Alert',r.service+' · HTTP 503 · '+r.signal],['02  /  Failed attempt',r.failed],['03  /  Resolution',r.fix],['04  /  Verification',r.proof]].map(([k,v],i)=>'<div class=log><small class="'+(i===1?'bad':i===3?'good':'')+'">'+k+'</small><b>'+esc(v)+'</b></div>').join('')}
function options(s){return signals.map(x=>'<option '+(x===s?'selected':'')+'>'+x+'</option>').join('')}
function go(n){
 if(busy)return
 page=n;note.textContent='';scrollTo(0,0)
 tabs.innerHTML=n?names.map((v,i)=>'<button class="'+(n===i?'active':'')+'" onclick="go('+i+')">'+v+'</button>').join(''):''
 if(!n)view.innerHTML='<section id=hero><small>01 &nbsp; / &nbsp; Engineering memory</small><h1>Every failure<br>becomes<br><em>intelligence.</em></h1><p>See what failed last time, what fixed it, and when the same answer could lead you astray.</p><button class=cta onclick="go(1)">Explore incident &nbsp; →</button><br><small>HTTP 503 &nbsp; ─── &nbsp; Checkout API &nbsp; · &nbsp; Demo case</small></section>'
 if(n===1)view.innerHTML='<section><h2>Replay the incident.</h2><div class=split><div class=panel><small>'+esc(current.id)+' / Synthetic example</small>'+timeline(current)+'</div><div><h3>What should the team remember?</h3><p>Review the evidence before retaining this outcome. Failed attempts stay attached to the conditions that produced them.</p><div class=row><button class=cta onclick="retain()">Verify & retain →</button><button onclick="edit()">New / edit</button><button onclick="go(3)">Skip to arena</button></div><div id=editor></div></div></div></section>'
 if(n===2)view.innerHTML='<section class=wide><h2>Memory universe</h2><p>'+records.length+' verified records · Select an incident or a glowing node to replay it.</p>'+records.map((r,i)=>'<button class="record '+(i===selected?'active':'')+'" onclick="selectRecord('+i+')">'+esc(r.id)+'</button>').join('')+(records.length?'<div class=panel>'+timeline(records[selected])+'</div><br><button class=cta onclick="go(3)">Compare a new alert →</button>':'<button onclick="go(1)">Review first incident</button>')+'</section>'
 if(n===3)view.innerHTML='<section><h2>Same error. Same cause?</h2><div class="split panel"><label>Service · HTTP 503<input id=svc oninput="result.innerHTML=''" maxlength=300 value="'+esc(service)+'"></label><label>Observed signal<select id=sig onchange="result.innerHTML=''">'+options(signal)+'</select></label><button class=cta onclick="compare()">Compare responses →</button><button onclick="sig.value=signals[1];compare()">Try upstream outage</button></div><div id=result aria-live=polite></div></section>'
}
function selectRecord(i){selected=i;go(2)}
function edit(){
 editor.innerHTML='<form onsubmit="save(event)">'+['service','signal','failed','fix','proof'].map(k=>'<label>'+k+(k==='signal'?'<select name=signal>'+options(current.signal)+'</select>':'<input required name='+k+' maxlength=300 value="'+esc(current[k])+'">')+'</label>').join('')+'<button>Review as new incident</button></form>'
}
function save(e){e.preventDefault();current={id:'INC-'+Date.now(),...Object.fromEntries(new FormData(e.target))};go(1)}
function lock(b){busy=b;document.querySelectorAll('button,input,select').forEach(x=>x.disabled=b)}
async function retain(){
 if(Object.values(current).some(x=>!x.trim()))return note.textContent='Fill every field first.'
 lock(true);note.textContent='Retaining incident…'
 try{
 if(key)await api({action:'retain',item:current})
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
 result.innerHTML='<div class=split><div class=panel><small>Without memory · baseline</small><h3>Investigate HTTP 503</h3>Check service health, dependency errors and recent changes.</div><div class=panel><small>With memory · '+(key?'Hindsight + rules':'local rules')+'</small><div>'+message+'</div></div></div><small>Advisory only · Human review required</small>'+(response?'<details class=panel><summary>Recall evidence & reflection · '+response.results.length+' facts</summary>'+esc(response.results.map(x=>x.text).join(' • '))+'<p>'+esc(response.reflection||'No reflection')+'</p></details>':'')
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
 if(page===2)records.forEach((r,i)=>{
 let [x,y]=projected[(633+i*419)%points.length];hot.push([x,y]);ctx.fillStyle='#65ffd2';ctx.shadowBlur=18;ctx.shadowColor='#65ffd2';ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#080910';ctx.font='13px monospace';ctx.fillRect(x+11,y-14,ctx.measureText(r.id).width+20,28);ctx.fillStyle='#fff';ctx.font='13px monospace';ctx.fillText(r.id,x+16,y+5)
 })
 requestAnimationFrame(draw)
}
draw()
