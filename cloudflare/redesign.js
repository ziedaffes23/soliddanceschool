const source = 'https://raw.githubusercontent.com/ziedaffes23/soliddanceschool/__REVISION__/'
const origin = 'https://solid-dance-school.ziedaffes678.workers.dev'
const pages = new Set(['index','contact','cours','evenements','galerie','horaires-tarifs','la-salle','nouvelles','professeurs','partenaires','videos','admin/partners','404','admin','admin/index','admin/classes','admin/events','admin/gallery','admin/hero','admin/leads','admin/login','admin/news','admin/packs','admin/pages','admin/payments','admin/registrations','admin/schedules','admin/settings','admin/students','admin/teachers','admin/videos'])
const mime = {txt:'text/plain; charset=utf-8',xml:'application/xml; charset=utf-8',css:'text/css',js:'application/javascript',html:'text/html',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml'}
const documentPolicy = "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'"
// Only authorize the scripts in the trusted, revision-pinned page templates.
async function pagePolicy(html,admin) {
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  const hashes = await Promise.all(scripts.filter(m=>m[1].trim()).map(async m=>{
    const bytes = new TextEncoder().encode(m[1].replace(/\r\n?/g,'\n'))
    const digest = await crypto.subtle.digest('SHA-256',bytes)
    return "'sha256-"+btoa(String.fromCharCode(...new Uint8Array(digest)))+"'"
  }))
  const attrs = admin ? "'unsafe-inline'" : "'none'"
  return documentPolicy+"; script-src 'self' "+hashes.join(' ')+"; script-src-attr "+attrs
}
async function publicContent() {
  const response=await SCHOOL.fetch(origin+'/api/data')
  if(!response.ok)return videoError(503)
  const {data:payload}=await response.json()
  if(!payload?.siteSettings)return videoError(503)
  const keys=['hero','classes','teachers','schedules','events','news','videos','gallery','siteSettings','packs','translations','pages']
  const data=Object.fromEntries(keys.filter(key=>Object.hasOwn(payload,key)).map(key=>[key,payload[key]]))
  const published=row=>row && !['false','0','no','off'].includes(String(row.published).trim().toLowerCase())
  for(const key of ['classes','teachers','events','news','videos','gallery','packs','schedules']){
    if(Array.isArray(data[key]))data[key]=data[key].filter(published)
  }
  const settings=data.siteSettings
  if(Array.isArray(settings.partners))settings.partners=settings.partners.filter(row=>row?.published===true)
  return Response.json({ok:true,data},{headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
}
async function serve(request) {
  const url = new URL(request.url)
  if(url.pathname==='/api/school-image'||url.pathname.startsWith('/school-images/'))return schoolImage(request,url)
  if(url.pathname.startsWith('/api/hero-video'))return uploadBanner(request,url)
  if(url.pathname.startsWith('/media/'))return playBanner(request,url)
  if(url.pathname.startsWith('/api/')) {
    if(url.pathname==='/api/data' && url.searchParams.get('scope')!=='admin' && request.method==='GET')return publicContent()
    if(url.pathname==='/api/public-registration'){
      if(request.method!=='POST'||request.headers.get('Origin')!==url.origin)return videoError(403)
      if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return videoError(415)
      const state=await SCHOOL.fetch(origin+'/api/data',{headers:{'Cache-Control':'no-cache'}})
      if(!state.ok)return videoError(503)
      const {data}=await state.json()
      if(!data?.siteSettings)return videoError(503)
      if(data.siteSettings.registrationClosed===true)return Response.json({ok:false,code:'registration_closed'},{status:403})
      return SCHOOL.fetch(request)
    }
    const accountRoute=/^\/api\/(session|login|logout|change-password|password-reset\/(?:request|confirm)|admin-users(?:\/[\w-]+)?|data)$/.test(url.pathname)
    if(!accountRoute)return Response.json({error:'Aperçu en lecture seule.'},{status:403})
    if(!['GET','HEAD'].includes(request.method) && request.headers.get('Origin')!==url.origin)
      return Response.json({error:'Origine non autorisée.'},{status:403})
    const upstream=await SCHOOL.fetch(request)
    const result=new Response(upstream.body,upstream)
    result.headers.set('Cache-Control','private, no-store')
    return result
  }
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
  const pathname=url.pathname.replace(/^\/partners(?=\/|\.html$|$)/,'/partenaires')
  const path=pathname.slice(1).replace(/\/$/,'').replace(/\.html$/,'') || 'index'
  const discovery = path === 'robots.txt' || path === 'sitemap.xml'
  if (discovery || (pages.has(path) && !path.startsWith('admin') && path !== '404')) {
    const preferred = path === 'index' ? '/' : '/' + path
    if (url.hostname === 'www.soliddance.com' || url.pathname !== preferred) {
      return Response.redirect('https://soliddance.com' + preferred + url.search, 301)
    }
  }
  let file=pages.has(path)?(path==='admin'?'admin/index':path)+'.html':path
  if(!discovery&&!pages.has(path)&&! /^(assets|css|js)\/[\w.-]+\.(js|css|png|jpg|svg)$/.test(file))return new Response('Page introuvable',{status:404})
  const options={cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':1800,'400-599':-1}}}
  const response=await fetch(source+file,options)
  if(!response.ok){
    const missing=response.status===404
    return new Response(missing?'Page introuvable':'Site temporairement indisponible.',{
      status:missing?404:503,headers:{'Cache-Control':'no-store'}
    })
  }
  const headers=new Headers({
    'Content-Type':mime[file.split('.').pop()],
    'X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'strict-origin-when-cross-origin',
    'Permissions-Policy':'camera=(), microphone=()',
    'Cache-Control':path.startsWith('admin')?'private, no-store':'public, max-age=180',
  })
  if(path.startsWith('admin') || path==='404')headers.set('X-Robots-Tag','noindex')
  if(file.endsWith('.html')){
    let html=await response.text()
    // Hide the pending recovery UI until the school mailbox is verified.
    if(path==='admin/login'||path==='admin/settings'){
      html=html.replace(/<a\b[^>]*href="\/admin\/login\?recovery[^"]*"[^>]*>[^<]*<\/a>/g,'')
    }
    headers.set('Content-Security-Policy',await pagePolicy(html,path.startsWith('admin')))
    if(path.startsWith('admin'))headers.set('Referrer-Policy','no-referrer')
    headers.set('X-Frame-Options','SAMEORIGIN')
    return new Response(request.method==='HEAD'?null:html,{headers,status:path==='404'?404:200})
  }
  return new Response(request.method==='HEAD'?null:response.body,{headers,status:path==='404'?404:200})
}
// Bound only to the redesign Worker. Never store binary media in school data.
const chunkSize=8*1024*1024
const videoError=status=>Response.json({ok:false},{status})
async function schoolImage(request,url) {
  if (url.pathname === '/api/school-image') {
    if (request.method !== 'POST' || request.headers.get('Origin') !== url.origin) return videoError(403)
    const session = await SCHOOL.fetch(origin+'/api/session',{headers:{Cookie:request.headers.get('cookie') || ''}})
    const user = session.ok && (await session.json()).user
    if (!user || user.role !== 'admin' || user.mustChange) return videoError(403)
    const size = Number(request.headers.get('content-length'))
    if (!size || size > 5000000) return videoError(413)
    const bytes = new Uint8Array(await request.arrayBuffer())
    const signature = new TextDecoder().decode(bytes.subarray(0,12))
    let type
    if (signature.startsWith('RIFF') && signature.endsWith('WEBP')) type = 'image/webp'
    else if (bytes[0] === 137 && signature.slice(1,4) === 'PNG') type = 'image/png'
    if (bytes.byteLength !== size) return videoError(400)
    if (!type || type !== request.headers.get('content-type')) return videoError(415)
    const id = crypto.randomUUID()
    await VIDEO.put('school-image:'+id,bytes,{metadata:{type}})
    return Response.json({url:'https://soliddance.com/school-images/'+id})
  }
  const id = url.pathname.slice('/school-images/'.length)
  if (!['GET','HEAD'].includes(request.method) || !/^[a-f0-9-]{36}$/.test(id)) return videoError(404)
  const {value,metadata} = await VIDEO.getWithMetadata('school-image:'+id,'arrayBuffer')
  if (!value) return videoError(404)
  return new Response(request.method === 'HEAD' ? null : value,{headers:{
    'Content-Type':metadata.type,'X-Content-Type-Options':'nosniff',
    'Cache-Control':'public, max-age=31536000, immutable'
  }})
}

async function uploadBanner(request,url){
  if(request.method!=='POST'||request.headers.get('origin')!==url.origin)return videoError(403)
  const session=await SCHOOL.fetch(origin+'/api/session',{headers:{Cookie:request.headers.get('cookie')||''}})
  const user=session.ok?(await session.json()).user:null
  if(!user)return videoError(401)
  if(user.mustChange||user.role!=='admin')return videoError(403)
  const length=Number(request.headers.get('content-length'))
  if(!length||length>chunkSize)return videoError(413)
  const part=url.pathname==='/api/hero-video/part'
  if(!part&&length>16384)return videoError(413)
  const data=part?Object.fromEntries(url.searchParams):await request.json().catch(()=>null)
  if(!data)return videoError(400)
  if(url.pathname==='/api/hero-video'){
    if(!Number.isInteger(data.size)||data.size<12||data.size>500000000||!['mp4','webm'].includes(data.ext))return videoError(400)
    return Response.json({token:crypto.randomUUID()+'.'+data.size+'.'+data.ext,chunk:chunkSize})
  }
  const token=String(data.token)
  if(!/^[a-f0-9-]{36}\.\d{1,9}\.(mp4|webm)$/.test(token))return videoError(400)
  const [,bytes,ext]=token.split('.')
  const size=Number(bytes),count=Math.ceil(size/chunkSize)
  if(size<12||size>500000000)return videoError(400)
  if(part){
    const n=Number(data.n)
    if(!Number.isInteger(n)||n<1||n>count||length!==Math.min(chunkSize,size-(n-1)*chunkSize))return videoError(400)
    const body=new Uint8Array(await request.arrayBuffer())
    if(n===1){
      const valid=ext==='webm'?body.slice(0,4).join(',')==='26,69,223,163':String.fromCharCode(...body.slice(4,8))==='ftyp'
      if(!valid)return videoError(415)
    }
    if(body.byteLength!==length)return videoError(400)
    if(await VIDEO.get(token+':published'))return videoError(409)
    await VIDEO.put(token+':'+n,body,{metadata:{bytes:body.byteLength}})
    return Response.json({n,bytes:body.byteLength})
  }
  if(url.pathname==='/api/hero-video/cancel'){
    if(await VIDEO.get(token+':published'))return videoError(409)
    for(let n=1;n<=count;n++)await VIDEO.delete(token+':'+n)
    return Response.json({ok:true})
  }
  if(url.pathname!=='/api/hero-video/complete'||!Array.isArray(data.parts)||data.parts.length!==count||
     !data.parts.every((p,i)=>p?.n===i+1&&p.bytes===Math.min(chunkSize,size-i*chunkSize)))return videoError(400)
  const published=await VIDEO.get(token+':published')
  if(published)return Response.json({path:'/media/'+published})
  for(const part of data.parts){
    const {value,metadata}=await VIDEO.getWithMetadata(token+':'+part.n,'stream')
    if(!value)return videoError(409)
    if(metadata?.bytes!==part.bytes){
      // Uploads started before chunk metadata was added still need a length check.
      const actual=(await new Response(value).arrayBuffer()).byteLength
      if(actual!==part.bytes)return videoError(409)
    }else{
      await value.cancel()
    }
  }
  const id=token.split('.')[0]+'.'+ext
  await VIDEO.put('video:'+id,JSON.stringify({token,size,ext}))
  await VIDEO.put(token+':published',id)
  return Response.json({path:'/media/'+id})
}

async function playBanner(request,url){
  const id=url.pathname.slice(7)
  if(!['GET','HEAD'].includes(request.method)||!/^[a-f0-9-]{36}\.(mp4|webm)$/.test(id))return videoError(404)
  const quality=url.searchParams.get('quality')
  const variant=['mobile','desktop'].includes(quality)
    ? await VIDEO.get('quality:'+id+':'+quality,'json')
    : null
  const meta=variant||await VIDEO.get('video:'+id,'json')
  if(!meta)return videoError(404)
  const {size,token,ext}=meta
  const headers=new Headers({'Content-Type':'video/'+ext,'Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff','Cache-Control':'public,max-age=31536000,immutable'})
  let start=0,end=size-1
  const range=request.headers.get('Range')
  if(range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(range)
    if(m){
      start=m[1]?Number(m[1]):Math.max(size-Number(m[2]),0)
      if(m[1]&&m[2])end=Math.min(end,Number(m[2]))
    }
    if(!m||(!m[1]&&!m[2])||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end){
      headers.set('Content-Range','bytes */'+size)
      headers.set('Cache-Control','no-store')
      return new Response(null,{status:416,headers})
    }
    headers.set('Content-Range','bytes '+start+'-'+end+'/'+size)
  }
  const length=end-start+1
  headers.set('Content-Length',String(length))
  const options={status:range?206:200,headers}
  if(request.method==='HEAD')return new Response(null,options)
  const stream=new FixedLengthStream(length)
  const writer=stream.writable.getWriter()
  async function pump(){
    for(let i=Math.floor(start/chunkSize);i<=Math.floor(end/chunkSize);i++){
      const chunk=await VIDEO.get(token+':'+(i+1),'stream')
      if(!chunk)throw Error('Video unavailable')
      const reader=chunk.getReader()
      let offset=i*chunkSize
      try{
        while(offset<=end){
          const {done,value}=await reader.read()
          if(done)break
          const next=offset+value.byteLength
          if(next>start)await writer.write(value.subarray(Math.max(0,start-offset),end-offset+1))
          offset=next
        }
      }finally{await reader.cancel().catch(()=>{})}
    }
    await writer.close()
  }
  pump().catch(err=>writer.abort(err).catch(()=>{}))
  return new Response(stream.readable,options)
}

addEventListener('fetch', event=>event.respondWith(serve(event.request).catch(()=>{
  const path=new URL(event.request.url).pathname
  const options={status:503,headers:{'Cache-Control':'no-store'}}
  return path.startsWith('/api/')
    ? Response.json({ok:false,error:'Service temporairement indisponible.'},options)
    : new Response('Service temporairement indisponible.',options)
})))
