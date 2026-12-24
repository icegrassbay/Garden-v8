export default {async fetch(req,env){
const url=new URL(req.url), reply=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}})
if(Object.hasOwn(FILES,url.pathname)){
let [type,data]=FILES[url.pathname]
return new Response(Uint8Array.from(atob(data),v=>v.charCodeAt(0)),{headers:{'content-type':type,'cache-control':'public, max-age=3600'}})}
if(url.pathname!='/play')return new Response(PAGE,{headers:{'content-type':'text/html;charset=utf-8','Cache-Control':'no-store'}})
if(req.method!='POST'||req.headers.get('content-type')!='application/json'||+req.headers.get('content-length')>60000)return reply({},400)
let {id,key,act,data}=await req.json(),db=env.BUCKET
if(![id,key].every(x=>typeof x=='string'&&/^[a-f0-9]{32}$/.test(x)))return reply({},400)
async function read(k){let o=await db.get(id+k);if(o&&Date.now()-o.uploaded.getTime()<3600000)return o.json()}
function put(k,v,newOnly){return db.put(id+k,JSON.stringify(v),newOnly?{onlyIf:{etagDoesNotMatch:'*'}}:undefined)}
if(act=='create')return reply({ok:!!await put('h',{key,data},true)})
if(act=='host'){
let [owner,g]=await Promise.all([read('h'),read('g')])
if(owner?.key!==key)return reply({error:'房间已过期'})
await put('h',{key,data})
return reply({data:g?.data})
}
let [h,g]=await Promise.all([read('h'),read('g')])
if(!h)return reply({error:'房间已过期或链接无效'})
if(g&&g.key!==key)return reply({error:'这个房间已满'})
if(!await put('g',{key,data},!g))return reply({error:'这个房间已满'})
return reply({data:h.data})
}}

