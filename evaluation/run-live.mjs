import {readFile,writeFile} from 'node:fs/promises'
import {performance} from 'node:perf_hooks'
import {fileURLToPath} from 'node:url'

const datasetUrl=new URL('./dataset.json',import.meta.url)
const outputUrl=new URL('./live-raw.json',import.meta.url)
const dataset=JSON.parse(await readFile(datasetUrl,'utf8'))
const target=new URL(process.env.RECALL_OS_URL||'https://dist-lake-psi-56.vercel.app')
if(target.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(target.hostname))throw Error('Evaluation requires HTTPS outside localhost.')
const endpoint=new URL('/api/memory',target)
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const round=ms=>Math.round(ms*10)/10

class ProductionClient{
 constructor(){this.cookie='';this.requests=[]}
 async call(action,body={},retry=true){
  const started=performance.now()
  const response=await fetch(endpoint,{method:'POST',redirect:'error',headers:{Accept:'application/json','Content-Type':'application/json',Origin:target.origin,'Sec-Fetch-Site':'same-origin',...(this.cookie?{Cookie:this.cookie}:{})},body:JSON.stringify({action,...body}),signal:AbortSignal.timeout(100000)})
  const httpMs=round(performance.now()-started)
  const setCookie=response.headers.get('set-cookie')
  if(setCookie){const match=setCookie.match(/^__Host-recall_judge=([^;]*)/);if(match)this.cookie=`__Host-recall_judge=${match[1]}`}
  const text=await response.text()
  let data
  try{data=JSON.parse(text)}catch{throw Error(`HTTP ${response.status}: non-JSON API response`)}
  this.requests.push({action,status:response.status,httpMs})
  if(response.status===429&&retry){await sleep(61000);return this.call(action,body,false)}
  if(!response.ok)throw Error(`${action} failed with HTTP ${response.status}: ${data.error||'Unknown API error'}`)
  return {data,httpMs}
 }
}

function historicalItem(incident){
 return {id:incident.id,service:incident.service,signal:incident.signal,failed:incident.failed_attempt,fix:incident.verified_fix,proof:incident.verification_proof,category:incident.category,environment:incident.environment,version:incident.version,error:incident.error,root_cause:incident.root_cause,timestamp:incident.timestamp,symptoms:incident.symptoms,synthetic:true}
}
function heldOutQuery(incident){
 const query=`Synthetic evaluation incident ${incident.id}. Service: ${incident.service}. Error: ${incident.error}. Signal: ${incident.signal}. Environment: ${incident.environment}. Version: ${incident.version}. Symptoms: ${incident.symptoms.join('; ')}. Decide whether any retained historical fix is justified for this exact context.`
 if(query.length>800)throw Error(`Query too long for ${incident.id}: ${query.length}`)
 return query
}
function assertComparison(result,label,{requireEvidence=false}={}){
 const {data}=result
 if(!Array.isArray(data.results))throw Error(`${label}: Recall results missing`)
 if(typeof data.reflection!=='string'&&data.reflection!==null)throw Error(`${label}: invalid Reflect response`)
 if(data.results.length&&(!data.reflection||!data.reflection.trim()))throw Error(`${label}: Reflect missing despite recalled evidence`)
 if(!Array.isArray(data.comparison)||data.comparison.length!==2||data.comparison.some(text=>typeof text!=='string'||!text.trim()))throw Error(`${label}: both Groq responses are required`)
 if(!data.timings||['recallMs','groqWithoutMemoryMs','groqWithMemoryMs','totalMs'].some(key=>typeof data.timings[key]!=='number'))throw Error(`${label}: measured timings missing`)
 if(requireEvidence&&!data.results.some(result=>typeof result.document_id==='string'&&result.document_id.startsWith('HIST-')))throw Error(`${label}: Recall did not link a historical document ID`)
 if(requireEvidence&&!data.reflection)throw Error(`${label}: Reflect did not run for the evidence smoke test`)
}

const raw={
 metadata:{description:'Raw RECALL OS production integration responses; not scored accuracy results',startedAt:new Date().toISOString(),target:target.origin,datasetVersion:dataset.metadata.version,rubricVersion:'binary-context-v1',heldOutRetained:false},
 historical:[],heldOut:[],persistence:null,integrationSmoke:null,completedAt:null
}
async function checkpoint(){await writeFile(outputUrl,JSON.stringify(raw,null,2)+'\n')}

try{
 const client=new ProductionClient()
 const checked=await client.call('check')
 if(!checked.data.bank||checked.data.ledger!==true)throw Error('Production check did not verify both Hindsight and Supabase')
 raw.connection={...checked.data,httpMs:checked.httpMs}
 console.log(`Verified production Hindsight bank and Supabase (${checked.httpMs} ms).`)

 for(const incident of dataset.historical_incidents){
  const result=await client.call('retain',{item:historicalItem(incident),scope:'evaluation'})
  if(!result.data.saved||!result.data.hindsight||!result.data.supabase||result.data.record?.id!==incident.id)throw Error(`${incident.id}: Retain/readback was not confirmed`)
  raw.historical.push({id:incident.id,httpMs:result.httpMs,response:result.data})
  console.log(`Retained and read back ${incident.id} (${result.httpMs} ms).`)
  await checkpoint()
 }

 const fresh=new ProductionClient()
 await fresh.call('check')
 const listed=await fresh.call('list')
 if(!Array.isArray(listed.data))throw Error('Fresh-session Supabase list failed')
 const byId=new Map(listed.data.map(row=>[row.id,row]))
 for(const incident of dataset.historical_incidents){
  const expected=historicalItem(incident),actual=byId.get(incident.id)
  if(!actual)throw Error(`${incident.id}: missing from fresh-session Supabase list`)
  for(const key of ['id','service','signal','failed','fix','proof'])if(actual[key]!==expected[key])throw Error(`${incident.id}: Supabase mismatch in ${key}`)
 }
 const heldOutIds=dataset.held_out_incidents.map(incident=>incident.id)
 const unexpectedHeldOut=heldOutIds.filter(id=>byId.has(id))
 if(unexpectedHeldOut.length)throw Error(`Held-out incidents were unexpectedly retained: ${unexpectedHeldOut.join(', ')}`)
 raw.persistence={verifiedHistoricalIds:dataset.historical_incidents.map(incident=>incident.id),unexpectedHeldOut,rowCount:listed.data.length,httpMs:listed.httpMs,freshSession:true}
 console.log(`Fresh-session Supabase verification passed for all 12 historical rows; no held-out rows found.`)
 await checkpoint()

 const smokeQuery='Payment Gateway HTTP 503 Pool saturated prod-us-east-1 v2.3.1. Connection pool exhausted and request latency above 30 seconds. Find directly related historical evidence.'
 const smoke=await client.call('compare',{query:smokeQuery,scope:'evaluation'})
 assertComparison(smoke,'Hindsight integration smoke',{requireEvidence:true})
 raw.integrationSmoke={query:smokeQuery,httpMs:smoke.httpMs,...smoke.data}
 console.log(`Live Recall, Reflect, and both Groq smoke responses verified (${smoke.httpMs} ms).`)
 await checkpoint()

 for(const incident of dataset.held_out_incidents){
  const query=heldOutQuery(incident)
  const result=await client.call('compare',{query,scope:'evaluation'})
  assertComparison(result,incident.id)
  raw.heldOut.push({id:incident.id,type:incident.type,groundTruthRootCause:incident.ground_truth_root_cause,groundTruthFix:incident.ground_truth_fix,expectedBehavior:incident.expected_behavior,query,httpMs:result.httpMs,...result.data})
  console.log(`Captured ${incident.id}: ${result.data.results.length} recalled facts, ${result.httpMs} ms.`)
  await checkpoint()
 }
 raw.completedAt=new Date().toISOString()
 raw.requestLog=[...client.requests,...fresh.requests]
 await checkpoint()
 console.log(`Raw live evaluation complete: ${raw.historical.length} historical + ${raw.heldOut.length} held-out. Accuracy has not been scored yet.`)
}catch(error){
 raw.failure={message:error.message,at:new Date().toISOString()}
 await checkpoint()
 console.error(error.message)
 console.error(`Partial raw evidence saved to ${fileURLToPath(outputUrl)}. No measured accuracy will be inferred from incomplete results.`)
 process.exitCode=1
}
