const http=require('node:http'),fs=require('node:fs'),handler=require('./api/memory')
const {randomUUID}=require('node:crypto')
const sessions=new Map()
const port=Number(process.env.PORT||3000)
const hosts=new Set(['127.0.0.1:'+port,'localhost:'+port])
function send(res,status,data){
 res.writeHead(status,{'Content-Type':'application/json'})
 res.end(JSON.stringify(data))
}
setInterval(()=>{for(const [id,s] of sessions)if(s.until<Date.now())sessions.delete(id)},30000).unref()
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Referrer-Policy','no-referrer')
 if(!hosts.has(req.headers.host))return send(res,403,{error:'Use localhost.'})
 const path=req.url.split('?')[0]
 if(path==='/'||path==='/index.html'){
  res.setHeader('Content-Type','text/html; charset=utf-8')
  return res.end(fs.readFileSync(__dirname+'/index.html'))
 }
 if(path!=='/api/memory')return send(res,404,{})
 if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')return send(res,403,{error:'Use the local RECALL OS website.'})
 try{
  let body=''
  for await(const chunk of req.setEncoding('utf8')){body+=chunk;if(body.length>12000)return send(res,413,{error:'Request too large.'})}
  req.body=JSON.parse(body)
  const {action,bank,apiKey}=req.body
  if(action==='connect'||action==='banks'){
   if(typeof apiKey!=='string'||!/^[!-~]{1,1024}$/.test(apiKey))
    return send(res,400,{error:'Enter a Hindsight Cloud API key without spaces or line breaks.'})
   const url='https://api.hindsight.ai'
   if(action==='banks')return send(res,200,await handler.listBanks(url,apiKey))
   if(!handler.validBank(bank))return send(res,400,{error:'Check the bank ID. Spaces are allowed. Avoid slashes and control characters and use up to 192 UTF-8 bytes.'})
   const check=await handler.checkBank(url,bank,apiKey)
   const id=randomUUID()
   sessions.set(id,{url,bank,key:apiKey,until:Date.now()+3600000})
   return send(res,200,{session:id,...check})
  }
  const id=req.headers.authorization?.slice(7)
  if(action==='disconnect'){sessions.delete(id);return send(res,200,{closed:true})}
  const session=sessions.get(id)
  if(!session||session.until<=Date.now())return send(res,403,{error:'Local Hindsight session locked or expired. Connect again.'})
  req.hindsight=session
  await handler(req,res)
 }catch(e){send(res,502,{error:handler.message(e)})}
}).listen(port,'127.0.0.1')
