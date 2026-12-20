const assert=require('node:assert/strict')
const {test,beforeEach}=require('node:test')

Object.assign(process.env,{
 HINDSIGHT_URL:'https://memory.invalid',HINDSIGHT_KEY:'hindsight-secret',HINDSIGHT_BANK:'test-bank',
 DEMO_TOKEN:'demo-signing-secret',SUPABASE_URL:'https://db.invalid',SUPABASE_SERVICE_KEY:'database-secret',
 GROQ_API_KEY:'groq-secret',GROQ_MODEL:'test-model'
})
const handler=require('./api/memory')
const calls=[]
const rows=new Map()
const item={id:'HIST-TEST-001',service:'Checkout',failed:'Restart',signal:'Pool saturated',proof:'Load test',fix:'Release connections',category:'database',version:'v1',symptoms:['Pool full'],synthetic:true}
function response(data,status=200){return {ok:status>=200&&status<300,status,text:async()=>JSON.stringify(data)}}
function providerFetch(url,options){
 const data=options.body?JSON.parse(options.body):null
 calls.push({url:String(url),options,data})
 const path=String(url)
 if(path.includes('/stats'))return response({bank_id:'test-bank',total_documents:rows.size,total_nodes:0})
 if(path.endsWith('/memories')&&options.method==='POST')return response({success:true,bank_id:'test-bank',items_count:1,async:false})
 if(path.endsWith('/memories/recall'))return response({results:[{id:'fact-1',document_id:item.id,text:'Checkout pool saturated. Release connections.',type:'world',metadata:{episode:item.id}}]})
 if(path.endsWith('/reflect'))return response({text:'DECISION: REUSE\nROOT_CAUSE: Connection leak\nRESPONSE: Supported by HIST-TEST-001.'})
 if(path.includes('groq.com')){
  const input=JSON.parse(data.messages[1].content)
  return response({choices:[{message:{content:`DECISION: ${input.evidence.length?'REUSE':'INVESTIGATE'}\nROOT_CAUSE: Evidence bounded\nRESPONSE: ${input.evidence.length?'Uses HIST-TEST-001':'No evidence supplied'}`}}]})
 }
 if(path.includes('db.invalid/rest/v1/episodes')){
  if(options.method==='POST'){rows.set(data.id,{...data,created_at:'2026-12-18T00:00:00Z'});return response([rows.get(data.id)])}
  const parsed=new URL(path),id=parsed.searchParams.get('id')
  let result=[...rows.values()].sort((a,b)=>b.created_at.localeCompare(a.created_at))
  if(id?.startsWith('eq.'))result=result.filter(row=>row.id===id.slice(3))
  if(parsed.searchParams.get('select')==='id')result=result.map(row=>({id:row.id}))
  return response(result)
 }
 throw Error('Unexpected test URL: '+path)
}
async function invoke(body,options={}){
 const headers={
  'content-type':'application/json',host:'app.test',origin:'https://app.test','sec-fetch-site':'same-origin',
  'x-forwarded-for':options.ip||'198.51.100.10',...(options.cookie?{cookie:options.cookie}:{}),...(options.headers||{})
 }
 const req={headers,method:options.method||'POST',body,socket:{remoteAddress:'127.0.0.1'}}
 if(options.direct)req.hindsight={url:process.env.HINDSIGHT_URL,key:'direct-key',bank:'test-bank',until:Date.now()+1000}
 const res={headers:{},setHeader(name,value){this.headers[name.toLowerCase()]=value},writeHead(status,headers={}){this.status=status;Object.assign(this.headers,headers)},end(text){this.body=JSON.parse(text)}}
 await handler(req,res)
 return res
}
async function connect(){
 const result=await invoke({action:'check'})
 assert.equal(result.status,200)
 return result.headers['set-cookie'].split(';')[0]
}
beforeEach(()=>{
 calls.length=0;rows.clear();handler._limits.clear();global.fetch=providerFetch
})

test('managed check verifies providers and issues only a signed HttpOnly cookie',async()=>{
 const checked=await invoke({action:'check'})
 assert.equal(checked.status,200)
 assert.equal(checked.body.bank,'test-bank')
 assert.equal(checked.body.ledger,true)
 const setCookie=checked.headers['set-cookie']
 assert.match(setCookie,/^__Host-recall_judge=.+; Path=\/; HttpOnly; Secure; SameSite=Strict; Max-Age=1800$/)
 assert.ok(!setCookie.includes(process.env.DEMO_TOKEN))
 assert.ok(!JSON.stringify(checked.body).includes(process.env.HINDSIGHT_KEY))
 const cookie=setCookie.split(';')[0]
 const listed=await invoke({action:'list'},{cookie})
 assert.equal(listed.status,200)
 assert.deepEqual(listed.body,[])
 const tampered=cookie.slice(0,-1)+(cookie.endsWith('A')?'B':'A')
 assert.equal((await invoke({action:'list'},{cookie:tampered})).status,401)
 const expired=handler._sessionToken(process.env.DEMO_TOKEN,Date.now()-1801000)
 assert.equal((await invoke({action:'list'},{cookie:'__Host-recall_judge='+expired})).status,401)
 assert.equal((await invoke({action:'check'},{headers:{origin:'https://attacker.invalid'}})).status,403)
 assert.equal((await invoke({action:'check'},{headers:{'sec-fetch-site':'cross-site'}})).status,403)
 const closed=await invoke({action:'disconnect'},{cookie})
 assert.equal(closed.status,200)
 assert.match(closed.headers['set-cookie'],/Max-Age=0$/)
})

test('retain writes synchronous Hindsight memory and verifies exact Supabase readback',async()=>{
 const cookie=await connect();calls.length=0
 const saved=await invoke({action:'retain',item,scope:'evaluation'},{cookie})
 assert.equal(saved.status,200)
 assert.equal(saved.body.saved,true)
 assert.equal(saved.body.hindsight,true)
 assert.equal(saved.body.supabase,true)
 assert.equal(saved.body.record.id,item.id)
 const retain=calls.find(call=>call.url.endsWith('/memories'))
 assert.equal(retain.data.async,false)
 assert.equal(retain.data.items[0].document_id,item.id)
 assert.deepEqual(retain.data.items[0].tags,['recall-os','synthetic','evaluation'])
 assert.equal(JSON.parse(retain.data.items[0].content).root_cause,undefined)
 assert.equal(rows.get(item.id).fix,item.fix)
 assert.ok(calls.some(call=>call.url.includes('id=eq.HIST-TEST-001')))
 assert.ok(!JSON.stringify(saved.body).includes(process.env.SUPABASE_SERVICE_KEY))
})

test('compare performs real provider contracts and returns measured operation timings',async()=>{
 const cookie=await connect();calls.length=0
 const compared=await invoke({action:'compare',query:'Checkout HTTP 503 Pool saturated v1',scope:'evaluation'},{cookie})
 assert.equal(compared.status,200)
 assert.equal(compared.body.results[0].document_id,item.id)
 assert.match(compared.body.reflection,/DECISION: REUSE/)
 assert.equal(compared.body.comparison.length,2)
 const recall=calls.find(call=>call.url.endsWith('/memories/recall'))
 const reflect=calls.find(call=>call.url.endsWith('/reflect'))
 assert.deepEqual(recall.data.tags,['recall-os','evaluation'])
 assert.equal(recall.data.tags_match,'all_strict')
 assert.deepEqual(reflect.data.tags,['recall-os','evaluation'])
 const groq=calls.filter(call=>call.url.includes('groq.com'))
 assert.equal(groq.length,2)
 assert.equal(groq[0].data.model,'test-model')
 assert.ok(groq.every(call=>call.data.max_tokens===1536 && !('reasoning_effort' in call.data)))
 assert.equal(JSON.parse(groq[0].data.messages[1].content).evidence.length,0)
 assert.equal(JSON.parse(groq[1].data.messages[1].content).evidence.length,1)
 for(const key of ['recallMs','reflectMs','groqWithoutMemoryMs','groqWithMemoryMs','totalMs'])assert.equal(typeof compared.body.timings[key],'number')
})

test('request validation rejects public key submission, bad origins, and malformed input',async()=>{
 assert.equal((await invoke({action:'connect',apiKey:'not-allowed'})).status,400)
 assert.equal((await invoke({action:'check'},{method:'GET'})).status,405)
 assert.equal((await invoke({action:'check'},{headers:{'content-type':'text/plain'}})).status,415)
 assert.equal((await invoke({action:'check'},{headers:{origin:'null'}})).status,403)
 assert.equal((await invoke({action:'unknown'})).status,400)
 assert.equal((await invoke({action:'compare',query:'x',scope:'other'})).status,400)
 assert.equal((await invoke(null)).status,413)
 const cookie=await connect()
 assert.equal((await invoke({action:'compare',query:'x'.repeat(801)},{cookie})).status,400)
 assert.equal((await invoke({action:'retain',item:{}},{cookie})).status,400)
 assert.equal((await invoke({action:'compare',query:''},{cookie})).status,400)
})

test('application limiter returns bounded 429 without invoking providers',async()=>{
 for(let index=0;index<40;index++)assert.equal((await invoke({action:'invalid'},{ip:'203.0.113.40'})).status,400)
 const limited=await invoke({action:'invalid'},{ip:'203.0.113.40'})
 assert.equal(limited.status,429)
 assert.equal(limited.headers['retry-after'],'60')
 assert.equal(calls.length,0)
})

test('provider failures never become simulated success or leak secrets',async()=>{
 global.fetch=async()=>response({message:'secret provider detail'},401)
 const failed=await invoke({action:'check'})
 assert.equal(failed.status,502)
 assert.equal(failed.body.error,'Provider rejected the configured key.')
 assert.ok(!JSON.stringify(failed.body).includes('secret provider detail'))
 global.fetch=providerFetch
 const cookie=await connect()
 global.fetch=async(url,options)=>String(url).includes('groq.com')?response({choices:[{message:{content:''}}]}):providerFetch(url,options)
 const compared=await invoke({action:'compare',query:'Checkout'},{cookie})
 assert.equal(compared.status,502)
 assert.equal(compared.body.reflection,undefined)
})

test('localhost direct sessions never require or issue a managed cookie',async()=>{
 const checked=await invoke({action:'check'},{direct:true})
 assert.equal(checked.status,200)
 assert.equal(checked.body.ledger,false)
 assert.equal(checked.headers['set-cookie'],undefined)
 const compared=await invoke({action:'compare',query:'Checkout'},{direct:true})
 assert.equal(compared.status,200)
 assert.equal(compared.body.comparison,undefined)
 assert.ok(!calls.some(call=>call.url.includes('groq.com')))
})

test('bank validation, encoding, and list contracts remain compatible',async()=>{
 for(const id of ['RECALL OS','MÃ©tier','a'.repeat(192)])assert.ok(handler.validBank(id))
 for(const id of ['','..','a/b','a\nb','Ã©'.repeat(97)])assert.ok(!handler.validBank(id))
 global.fetch=async(path,options)=>{
  assert.equal(options.method,'GET')
  assert.equal(options.body,undefined)
  assert.equal(options.redirect,'error')
  const list=String(path).endsWith('/banks')
  if(!list)assert.ok(String(path).includes('/RECALL%20OS/stats?refresh=true'))
  return response(list?{banks:[{bank_id:'example',name:'RECALL OS',mission:'omit'}]}:{bank_id:'RECALL OS',total_documents:0})
 }
 assert.deepEqual(await handler.listBanks('https://memory.invalid','test'),{banks:[{id:'example',name:'RECALL OS'}]})
 assert.equal((await handler.checkBank('https://memory.invalid','RECALL OS','test')).bank,'RECALL OS')
})

test('GPT-OSS comparison reserves a bounded answer budget for both arms',async()=>{
 const cookie=await connect()
 const previous=process.env.GROQ_MODEL
 try {
  process.env.GROQ_MODEL='openai/gpt-oss-120b'
  calls.length=0
  const result=await invoke({action:'compare',query:'Checkout cancellation leaks a SQL lease'},{cookie})
  assert.equal(result.status,200)
  const requests=calls.filter(call=>call.url.includes('groq.com')).map(call=>call.data)
  assert.equal(requests.length,2)
  for(const data of requests){
   assert.equal(data.reasoning_effort,'low')
   assert.equal(data.max_tokens,1536)
  }
 } finally { process.env.GROQ_MODEL=previous }
})
test('Supabase limited mode survives a Hindsight outage and cannot retain or compare',async()=>{
 const original=process.env.HINDSIGHT_KEY
 delete process.env.HINDSIGHT_KEY
 try{
  const session=await invoke({action:'check',source:'supabase',history:true})
  assert.equal(session.status,200)
  const cookie=session.headers['set-cookie'].split(';')[0]
  assert.equal(handler._validSession(cookie,process.env.DEMO_TOKEN),false)
  assert.equal((await invoke({action:'list'},{cookie})).status,200)
  assert.equal((await invoke({action:'retain',item},{cookie})).status,503)
  process.env.HINDSIGHT_KEY=original
  for(const action of ['retain','compare'])assert.equal((await invoke({action,item,query:'test'},{cookie})).status,401)
  assert.ok(calls.every(c=>c.url.includes('db.invalid')))
 }finally{process.env.HINDSIGHT_KEY=original}
})
test('reuse a signed session and cache only scoped metadata',async()=>{
 const cookie=await connect()
 calls.length=0
 const result=await invoke({action:'check',history:true},{cookie})
 assert.equal(result.status,200)
 assert.deepEqual(result.body.rows,[])
 assert.equal(result.headers['set-cookie'],undefined)
 assert.equal(calls.length,1)
 assert.ok(calls[0].url.includes('db.invalid'))
})
test('context rejects outdated versions, contradictions and preserves negative memory',()=>{
 const first={...item,version:'v3.0.0'}
 const second={...first,id:'X2',fix:'Replace dependency'}
 function gate(list,version){
  const results=list.map(r=>({document_id:r.id,chunk_id:r.id}))
  return handler._contextEvidence('Service: Checkout. Error: HTTP 503. Signal: Pool saturated. Environment: staging. Version: '+version+'. Symptoms: queued',{results,chunks:Object.fromEntries(list.map(r=>[r.id,{text:JSON.stringify(r)}]))},results)
 }
 assert.equal(gate([first],'v4.0.0').hold,'incompatible version')
 assert.equal(gate([first,second],'v3.1.0').hold,'conflicting resolutions')
 assert.equal(gate([first],'v3.0.1').evidence[0].failed,item.failed)
})
test('empty memory skips Reflect and duplicate Groq generation',async()=>{
 const cookie=await connect()
 calls.length=0
 global.fetch=(url,opts)=>String(url).endsWith('/recall')?response({results:[]}):providerFetch(url,opts)
 const result=await invoke({action:'compare',query:'absent'},{cookie})
 assert.equal(result.status,200)
 assert.equal(result.body.timings.shared,true)
 assert.equal(calls.filter(c=>c.url.includes('groq.com')).length,1)
 assert.ok(!calls.some(c=>c.url.endsWith('/reflect')))
})
