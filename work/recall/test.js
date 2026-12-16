const assert=require('node:assert/strict')
Object.assign(process.env,{HINDSIGHT_URL:'https://memory.invalid',DEMO_TOKEN:'demo',SUPABASE_URL:'https://db.invalid',SUPABASE_SERVICE_KEY:'test'})
const handler=require('./api/memory')
const calls=[]
global.fetch=async(url,opt)=>{
 const data=opt.body&&JSON.parse(opt.body)
 calls.push({url,data})
 return {ok:true,text:async()=>JSON.stringify(url.includes('groq.com')?{choices:[{message:{content:'summary'}}]}:url.endsWith('/recall')?{results:[{document_id:'42'}]}:url.endsWith('/reflect')?{text:'Pool saturated'}:{success:true})}
}
async function run(body,token='demo'){
 const res={writeHead(n){this.status=n},setHeader(){},end(s){this.body=JSON.parse(s)}}
 await handler({headers:{authorization:'Bearer '+token},method:'POST',body},res)
 return res
}
require('node:test')('provider contracts and failures',async()=>{
 assert.equal((await run({},'wrong')).status,403)
 assert.equal((await run({action:'retain',item:{}})).status,400)
 assert.equal(calls.length,0)
 const item={id:'42',service:'checkout',failed:'restart',signal:'Pool saturated',proof:'load test',fix:'release'}
 assert.equal((await run({action:'retain',item})).status,200)
 assert.equal(calls[0].data.items[0].document_id,'42')
 assert.deepEqual(calls[1].data,item)
 const result=await run({action:'compare',query:'checkout'})
 assert.equal(result.body.results[0].document_id,'42')
 assert.equal(result.body.reflection,'Pool saturated')
 process.env.GROQ_API_KEY='test'
 const combined=await run({action:'compare',query:'checkout'})
 assert.deepEqual(combined.body.comparison,['summary','summary'])
 assert.equal(JSON.parse(calls.at(-2).data.messages[1].content).evidence.length,0)
 assert.equal(JSON.parse(calls.at(-1).data.messages[1].content).evidence.length,1)
 global.fetch=async()=>({ok:false,status:500})
 assert.equal((await run({action:'compare',query:'checkout'})).status,502)
})
require('node:test')('bank validation sends no GET body and rejects invalid credentials',async()=>{
 global.fetch=async(path,options)=>{
  assert.equal(options.method,'GET')
  assert.equal(options.body,undefined)
  assert.equal(options.redirect,'error')
  return {ok:false,status:401}
 }
 await assert.rejects(handler.checkBank('https://memory.invalid','example','bad'),{status:401})
})
require('node:test')('Bank IDs with spaces and Unicode are encoded as one URL segment',async()=>{
 for(const id of ['RECALL OS','Métier','a'.repeat(192)])assert.ok(handler.validBank(id))
 for(const id of ['','..','a/b','a\nb','é'.repeat(97)])assert.ok(!handler.validBank(id))
 global.fetch=async(path,options)=>{
  assert.equal(options.method,'GET')
  const list=path.endsWith('/banks')
  if(!list)assert.ok(path.endsWith('/RECALL%20OS/stats'))
  return {ok:true,text:async()=>JSON.stringify(list?{banks:[{bank_id:'example',name:'RECALL OS',mission:'omit'}]}:{bank_id:'RECALL OS',total_documents:0})}
 }
 assert.deepEqual(await handler.listBanks('https://memory.invalid','test'),{banks:[{id:'example',name:'RECALL OS'}]})
 assert.equal((await handler.checkBank('https://memory.invalid','RECALL OS','test')).bank,'RECALL OS')
})
