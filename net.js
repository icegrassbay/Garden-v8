// 免 KV 云端联机引擎：WebRTC P2P 直连（国内 STUN）+ 443 端口 WSS 信令 + EMQX 国内 MQTT 冗余/兜底
const ICE_SERVERS=[
 {urls:'stun:stun.miwifi.com:3478'},
 {urls:'stun:stun.qq.com:3478'},
 {urls:'stun:stun.chat.bilibili.com:3478'},
 {urls:'stun:stun.cloudflare.com:3478'},
 {urls:'stun:stun.l.google.com:19302'}
]
const MQTT_URLS=[
 'wss://broker-cn.emqx.io:8084/mqtt',
 'wss://broker.emqx.io:8084/mqtt'
]

function mqttEncStr(str){
 let b=new TextEncoder().encode(str)
 return [b.length>>8,b.length&255,...b]
}
function mqttEncLen(n){
 let o=[]
 do{let d=n%128;n=Math.floor(n/128);if(n>0)d|=128;o.push(d)}while(n>0)
 return o
}
function mqttConnectPkt(cid){
 let b=[...mqttEncStr('MQTT'),4,2,0,30,...mqttEncStr(cid)]
 return new Uint8Array([0x10,...mqttEncLen(b.length),...b])
}
function mqttSubPkt(pid,topic){
 let b=[pid>>8,pid&255,...mqttEncStr(topic),0]
 return new Uint8Array([0x82,...mqttEncLen(b.length),...b])
}
function mqttPubPkt(topic,text){
 let pl=new TextEncoder().encode(text),b=[...mqttEncStr(topic),...pl]
 return new Uint8Array([0x30,...mqttEncLen(b.length),...b])
}
function mqttParsePub(buf){
 let u=new Uint8Array(buf),type=u[0]>>4
 if(type!==3)return null
 let idx=1,mult=1,rem=0,b
 do{b=u[idx++];rem+=(b&127)*mult;mult*=128}while(b&128)
 let tlen=(u[idx]<<8)|u[idx+1];idx+=2
 let topic=new TextDecoder().decode(u.slice(idx,idx+tlen));idx+=tlen
 if((u[0]&6)!==0)idx+=2
 let payload=new TextDecoder().decode(u.slice(idx,idx+rem-tlen-2-((u[0]&6)?2:0)))
 return {topic,payload}
}

class CloudRoom{
 constructor(roomId,isGuest,myKey,hooks){
  this.roomId=roomId
  this.isGuest=isGuest
  this.myKey=myKey
  this.hooks=hooks
  this.closed=false
  this.seen=new Set()
  this.sigTopic='gv8sig_'+roomId
  this.mqttTopic='garden-v8/r/'+roomId
  this.ntfyWs=null
  this.mqttWs=null
  this.mqttReady=false
  this.mqttPing=0
  this.pc=null
  this.dc=null
  this.guestKey=''
  this.mode=''
  this.helloTimer=0
  this.fallbackTimer=0
  this.sendTimer=0
  this.reconnectTimer=0
  this.ntfyOpen=false
  this.initSignaling()
 }

 initSignaling(){
  this.openNtfy()
  this.openMqtt(0)
  if(this.isGuest){
   this.sendHello()
   this.helloTimer=setInterval(()=>{
    if(!this.closed&&!this.isConnected())this.sendHello()
   },3200)
  }
 }

 isConnected(){
  return (this.dc&&this.dc.readyState==='open')||this.mode==='mqtt'
 }

 openNtfy(){
  if(this.closed)return
  try{
   let ws=new WebSocket('wss://ntfy.sh/'+this.sigTopic+'/ws?since=15s')
   this.ntfyWs=ws
   ws.onopen=()=>{
    this.ntfyOpen=true
    if(this.isGuest&&!this.isConnected())this.sendHello()
   }
   ws.onmessage=ev=>{
    try{
     let m=JSON.parse(ev.data)
     if(m.event==='message'&&m.message)this.onSignalRaw(m.message)
    }catch{}
   }
   ws.onclose=()=>{
    this.ntfyOpen=false
    if(!this.closed&&!this.isConnected()){
     clearTimeout(this.reconnectTimer)
     this.reconnectTimer=setTimeout(()=>this.openNtfy(),2500)
    }
   }
   ws.onerror=()=>{try{ws.close()}catch{}}
  }catch{}
 }

 openMqtt(idx){
  if(this.closed||idx>=MQTT_URLS.length)return
  try{
   let ws=new WebSocket(MQTT_URLS[idx],['mqtt'])
   ws.binaryType='arraybuffer'
   this.mqttWs=ws
   let ok=false
   let guard=setTimeout(()=>{if(!ok){try{ws.close()}catch{}}},4500)
   ws.onopen=()=>{
    ws.send(mqttConnectPkt('gv8_'+this.myKey.slice(0,10)+'_'+Math.random().toString(16).slice(2,6)))
   }
   ws.onmessage=ev=>{
    let u=new Uint8Array(ev.data),t=u[0]>>4
    if(t===2&&u[3]===0){
     ok=true;clearTimeout(guard)
     ws.send(mqttSubPkt(1,this.mqttTopic+'/#'))
    }else if(t===9){
     this.mqttReady=true
     clearInterval(this.mqttPing)
     this.mqttPing=setInterval(()=>{if(ws.readyState===1)ws.send(new Uint8Array([0xc0,0]))},20000)
     if(this.isGuest&&!this.isConnected())this.sendHello()
    }else if(t===3){
     let pub=mqttParsePub(ev.data)
     if(!pub)return
     if(pub.topic.endsWith('/sig'))this.onSignalRaw(pub.payload)
     else if(pub.topic.endsWith('/data'))this.onDataRaw(pub.payload,'mqtt')
    }
   }
   ws.onerror=()=>{clearTimeout(guard);try{ws.close()}catch{}}
   ws.onclose=()=>{
    clearTimeout(guard);clearInterval(this.mqttPing)
    this.mqttReady=false
    if(!this.closed&&!ok)this.openMqtt(idx+1)
   }
  }catch{this.openMqtt(idx+1)}
 }

 sendSignal(obj){
  if(this.closed)return
  let msg={...obj,mid:this.myKey.slice(0,6)+'_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,6)}
  this.seen.add(msg.mid)
  let raw=JSON.stringify(msg)
  // 1) Publish via 443-port ntfy.sh (universally passes firewalls/China networks)
  fetch('https://ntfy.sh/'+this.sigTopic,{method:'POST',mode:'no-cors',body:raw}).catch(()=>{})
  // 2) Also publish via EMQX China MQTT if connected
  if(this.mqttReady&&this.mqttWs&&this.mqttWs.readyState===1){
   try{this.mqttWs.send(mqttPubPkt(this.mqttTopic+'/sig',raw))}catch{}
  }
 }

 sendHello(){
  this.sendSignal({from:'g',t:'hello',key:this.myKey})
 }

 onSignalRaw(raw){
  if(this.closed)return
  let msg
  try{msg=JSON.parse(raw)}catch{return}
  if(!msg||!msg.t||(msg.mid&&this.seen.has(msg.mid)))return
  if(msg.mid){this.seen.add(msg.mid);if(this.seen.size>200)this.seen.clear()}
  if(!this.isGuest&&msg.from==='g'){
   if(msg.t==='hello'){
    if(this.guestKey&&this.guestKey!==msg.key&&this.isConnected()){
     this.sendSignal({from:'h',t:'full',to:msg.key})
     return
    }
    this.guestKey=msg.key
    this.startHostRTC(msg.key)
   }else if(msg.t==='answer'&&msg.key===this.guestKey&&this.pc){
    this.pc.setRemoteDescription(msg.sdp).catch(()=>{})
   }else if(msg.t==='ice'&&msg.key===this.guestKey&&this.pc&&msg.c){
    this.pc.addIceCandidate(msg.c).catch(()=>{})
   }
  }else if(this.isGuest&&msg.from==='h'){
   if(msg.to&&msg.to!==this.myKey)return
   if(msg.t==='full'){
    this.hooks.onError?.('这个房间已满')
    this.close()
    return
   }
   if(msg.t==='offer'){
    this.startGuestRTC(msg.sdp)
   }else if(msg.t==='ice'&&this.pc&&msg.c){
    this.pc.addIceCandidate(msg.c).catch(()=>{})
   }
  }
 }

 waitIceGather(pc,ms=1100){
  return new Promise(resolve=>{
   if(pc.iceGatheringState==='complete')return resolve()
   let done=false
   const fin=()=>{if(!done){done=true;clearTimeout(tm);resolve()}}
   const tm=setTimeout(fin,ms)
   pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete')fin()})
  })
 }

 resetPC(){
  clearTimeout(this.fallbackTimer)
  if(this.dc){try{this.dc.close()}catch{};this.dc=null}
  if(this.pc){try{this.pc.close()}catch{};this.pc=null}
 }

 async startHostRTC(guestKey){
  this.resetPC()
  let pc=new RTCPeerConnection({iceServers:ICE_SERVERS})
  this.pc=pc
  let sentOffer=false
  pc.onicecandidate=e=>{
   if(e.candidate&&sentOffer)this.sendSignal({from:'h',t:'ice',to:guestKey,c:e.candidate})
  }
  pc.oniceconnectionstatechange=()=>{
   if(['failed','disconnected'].includes(pc.iceConnectionState)&&this.mqttReady){
    this.activateMqttRelay()
   }
  }
  let dc=pc.createDataChannel('garden',{ordered:true})
  this.bindDC(dc)
  try{
   let offer=await pc.createOffer()
   await pc.setLocalDescription(offer)
   await this.waitIceGather(pc,1100)
   if(this.closed||this.pc!==pc)return
   sentOffer=true
   this.sendSignal({from:'h',t:'offer',to:guestKey,sdp:pc.localDescription})
   // If strict NAT blocks P2P after 6s and MQTT is ready, switch smoothly to MQTT relay
   this.fallbackTimer=setTimeout(()=>{
    if(!this.closed&&(!this.dc||this.dc.readyState!=='open')&&this.mqttReady){
     this.activateMqttRelay()
    }
   },6000)
  }catch{
   if(this.mqttReady)this.activateMqttRelay()
  }
 }

 async startGuestRTC(remoteSdp){
  this.resetPC()
  let pc=new RTCPeerConnection({iceServers:ICE_SERVERS})
  this.pc=pc
  let sentAnswer=false
  pc.onicecandidate=e=>{
   if(e.candidate&&sentAnswer)this.sendSignal({from:'g',t:'ice',key:this.myKey,c:e.candidate})
  }
  pc.ondatachannel=e=>this.bindDC(e.channel)
  pc.oniceconnectionstatechange=()=>{
   if(['failed','disconnected'].includes(pc.iceConnectionState)&&this.mqttReady){
    this.activateMqttRelay()
   }
  }
  try{
   await pc.setRemoteDescription(remoteSdp)
   let ans=await pc.createAnswer()
   await pc.setLocalDescription(ans)
   await this.waitIceGather(pc,1100)
   if(this.closed||this.pc!==pc)return
   sentAnswer=true
   this.sendSignal({from:'g',t:'answer',key:this.myKey,sdp:pc.localDescription})
   this.fallbackTimer=setTimeout(()=>{
    if(!this.closed&&(!this.dc||this.dc.readyState!=='open')&&this.mqttReady){
     this.activateMqttRelay()
    }
   },6000)
  }catch{
   if(this.mqttReady)this.activateMqttRelay()
  }
 }

 bindDC(dc){
  this.dc=dc
  dc.onopen=()=>{
   clearTimeout(this.fallbackTimer)
   clearInterval(this.helloTimer)
   this.mode='p2p'
   this.hooks.onConnect?.('p2p')
   this.pushNow()
   this.startSendLoop()
  }
  dc.onmessage=ev=>this.onDataRaw(ev.data,'p2p')
  dc.onclose=()=>{
   if(this.closed)return
   if(this.mode==='p2p')this.hooks.onDisconnect?.()
  }
 }

 activateMqttRelay(){
  if(this.closed||this.mode==='p2p')return
  clearInterval(this.helloTimer)
  this.mode='mqtt'
  this.hooks.onConnect?.('mqtt')
  this.pushNow()
  this.startSendLoop()
 }

 startSendLoop(){
  clearTimeout(this.sendTimer)
  const loop=()=>{
   if(this.closed)return
   this.pushNow()
   let delay=this.mode==='p2p'?(s.phase==='fight'?95:240):(s.phase==='fight'?160:380)
   this.sendTimer=setTimeout(loop,delay)
  }
  this.sendTimer=setTimeout(loop,110)
 }

 pushNow(){
  if(this.closed)return
  let payload=this.hooks.getOutgoing?.()
  if(!payload)return
  let raw=JSON.stringify({from:this.isGuest?'g':'h',k:this.myKey,d:payload})
  if(this.dc&&this.dc.readyState==='open'){
   if(this.dc.bufferedAmount<262144){try{this.dc.send(raw)}catch{}}
  }else if(this.mode==='mqtt'&&this.mqttReady&&this.mqttWs&&this.mqttWs.readyState===1){
   try{this.mqttWs.send(mqttPubPkt(this.mqttTopic+'/data',raw))}catch{}
  }
 }

 onDataRaw(raw,via){
  if(this.closed)return
  let msg
  try{msg=JSON.parse(raw)}catch{return}
  if(!msg||msg.k===this.myKey)return
  if(!this.isGuest&&msg.from!=='g')return
  if(this.isGuest&&msg.from!=='h')return
  if(via==='mqtt'&&!this.mode)this.activateMqttRelay()
  this.hooks.onPacket?.(msg.d,via)
 }

 close(){
  this.closed=true
  clearInterval(this.helloTimer)
  clearInterval(this.mqttPing)
  clearTimeout(this.fallbackTimer)
  clearTimeout(this.sendTimer)
  clearTimeout(this.reconnectTimer)
  this.resetPC()
  if(this.ntfyWs){try{this.ntfyWs.close()}catch{};this.ntfyWs=null}
  if(this.mqttWs){try{this.mqttWs.close()}catch{};this.mqttWs=null}
 }
}
