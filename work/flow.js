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
