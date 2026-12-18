const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const worker = fs.readFileSync('cloudflare/redesign.js','utf8')
const base = 'https://soliddance.com'
function fixture(data) {
  const origin = {fetch:async()=>Response.json({ok:true,data})}
  const assets = async url=>new Response(fs.readFileSync(url.split('__REVISION__/')[1]))
  return new Function('fetch','SCHOOL','addEventListener',worker+';return {pages,serve}')(assets,origin,()=>{})
}
test('public listings exclude hidden entries without changing the source',async()=>{
  const data={registrations:[{}],notifications:[{}],siteSettings:{partners:[{published:false}]},events:[{published:'false'},{published:true}]}
  const {serve}=fixture(data)
  const res=await serve(new Request(base+'/api/data'))
  assert.equal(res.headers.get('cache-control'),'no-store')
  const out=await res.json()
  assert.equal(out.data.registrations,undefined)
  assert.equal(out.data.notifications,undefined)
  assert.equal(out.data.events.length,1)
  assert.equal(out.data.siteSettings.partners.length,0)
  assert.equal(data.events.length,2)
})
test('closed registration is rejected before a write',async()=>{
  const {serve}=fixture({siteSettings:{registrationClosed:true}})
  const res=await serve(new Request(base+'/api/public-registration',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:'{}'}))
  assert.equal(res.status,403)
  assert.equal((await res.json()).code,'registration_closed')
})
test('all page templates load under the script policy',async()=>{
  const {pages,serve}=fixture({})
  for(const path of pages){
    const res=await serve(new Request(base+'/'+(path==='index'?'':path)))
    assert.equal(res.status,path==='404'?404:200,path)
    const policy=res.headers.get('content-security-policy')
    assert.match(policy,/script-src 'self'/)
    const html=await res.text()
    if(path.startsWith('admin')){
      assert.match(res.headers.get('cache-control'),/no-store/)
      assert.equal(res.headers.get('x-robots-tag'),'noindex')
    }
    assert.match(policy,/script-src-attr 'none'/)
    assert.doesNotMatch(html,/\son\w+\s*=/i)
    for(const [,inline] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){
      if(inline.trim()){
        const hash=require('node:crypto').createHash('sha256').update(inline.replace(/\r\n?/g,'\n')).digest('base64')
        assert.ok(policy.includes('sha256-'+hash),path)
      }
    }
  }
})

test('dashboard controls use external handlers only',()=>{
  for(const file of ['ops','admin','desk-session']){
    assert.doesNotMatch(fs.readFileSync('js/'+file+'.js','utf8'),/\son(?:click|input|error|change|submit)\s*=\s*["']/i)
  }
})
