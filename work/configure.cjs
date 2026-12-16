const fs=require('node:fs'),http=require('node:http'),crypto=require('node:crypto')
const host='127.0.0.1:3137',nonce=crypto.randomUUID()
const form=`<!DOCTYPE html><meta charset=utf-8><title>RECALL OS · Private setup</title><style>body{background:#0d1016;color:#f1f4fc;font:16px/1.45 system-ui;max-width:580px;margin:5vh auto;padding:18px}input,button{box-sizing:border-box;width:100%;font:inherit;border:1px solid #425067;border-radius:8px;padding:10px;background:#18202d;color:white;margin:5px 0 15px}button{background:#d8ebfe;color:#111}p{color:#becadb}</style><h2>RECALL OS · Cloud setup</h2><p>Use a dedicated test bank and project. Credentials stay in an owner-only file on this cloud computer, outside the website and ZIP. Saving does not test the connection.</p><form method=post autocomplete=off>
<input type=hidden name=nonce value="${nonce}">
<label>Hindsight Cloud API base URL<input type=url name=HINDSIGHT_URL required placeholder="https://…"></label>
<label>Hindsight bank ID<input name=HINDSIGHT_BANK value=recall-demo required pattern="[A-Za-z0-9_\\-]+"></label>
<label>Hindsight API key<input name=HINDSIGHT_KEY type=password required autocomplete=new-password></label>
<label>Dedicated Supabase project URL<input type=url name=SUPABASE_URL required placeholder="https://project-ref.supabase.co"></label>
<label>Supabase secret or service_role key<input name=SUPABASE_SERVICE_KEY type=password autocomplete=new-password required></label>
<button>Save privately</button></form>`
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'")
 res.setHeader('Content-Type','text/html;charset=utf-8')
 if(req.headers.host!==host||req.url!=='/')return res.end('Unavailable')
 if(req.method==='GET')return res.end(form)
 if(req.method!=='POST'||req.headers.origin!=='http://'+host)return res.end('Invalid request')
 let b=''
 for await (const c of req){b+=c;if(b.length>12000)return res.end('Request too long')}
 const x=new URLSearchParams(b)
 if(x.get('nonce')!==nonce)return res.end('Refresh and try again')
 const data={DEMO_TOKEN:crypto.randomBytes(32).toString('hex')}
 for(const k of ['HINDSIGHT_URL','HINDSIGHT_BANK','HINDSIGHT_KEY','SUPABASE_URL','SUPABASE_SERVICE_KEY']){
 let v=(x.get(k)||'').trim()
 if(k.endsWith('_URL'))v=v.replace(/\/+$/,'')
 if(!v||/[\s"'#]/.test(v)||k.endsWith('_URL')&&!/^https:\/\/[a-z0-9.-]+$/i.test(v)||k==='SUPABASE_URL'&&!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(v)||k==='HINDSIGHT_BANK'&&!/^[\w-]+$/.test(v))return res.end('Check '+k+' and go back. Use base URLs without paths.')
 data[k]=v
 }
 try{fs.writeFileSync(__dirname+'/private-cloud.env',Object.entries(data).map(([k,v])=>k+'='+v).join('\n')+'\n',{mode:0o600,flag:'wx'})}catch{return res.end('Unable to save. Existing files have been preserved.')}
 res.end('<h2>Saved privately. Return to the chat and say “Cloud ready”.</h2>');server.close()
})
server.listen(3137,'127.0.0.1')
