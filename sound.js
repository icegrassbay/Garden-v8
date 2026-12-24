const banks={},heard=new Set()
let mixer,started=false,priorPhase='',priorWave=0,priorBase=15,impactAt=0,lastKill=0,volume=.7
async function unlock(){
if(!sound)return
try{
if(!ac){
ac=new AudioContext()
mixer=ac.createGain();mixer.gain.value=volume
let limit=ac.createDynamicsCompressor();limit.threshold.value=-15;limit.ratio.value=5;limit.attack.value=.004;limit.release.value=.17
mixer.connect(limit);limit.connect(ac.destination)
}
if(ac.state=='suspended')await ac.resume()
if(!started){
started=true
await Promise.all(['effects','shot'].map(async n=>{let r=await fetch('./'+n+'.wav');banks[n]=await ac.decodeAudioData(await r.arrayBuffer())}))
cue('select')
}
}catch{started=false}
}
document.addEventListener('pointerdown',unlock)
function clip(name,at,len,rate,vol,delay=0,pan=0,cut=12000){
if(!ac||!sound||!banks[name]||ac.state!='running')return
let t=ac.currentTime+delay,player=ac.createBufferSource(),amp=ac.createGain(),filter=ac.createBiquadFilter(),stereo=ac.createStereoPanner()
player.buffer=banks[name];player.playbackRate.value=rate
filter.frequency.value=cut;stereo.pan.value=pan
amp.gain.setValueAtTime(.0001,t)
amp.gain.exponentialRampToValueAtTime(vol,t+.005)
amp.gain.setValueAtTime(vol,t+len*.58)
amp.gain.exponentialRampToValueAtTime(.0001,t+len)
player.connect(filter);filter.connect(amp);amp.connect(stereo);stereo.connect(mixer)
player.start(t,at);player.stop(t+len+.01)
}
function cue(name,p=0){
let fx=(...a)=>clip('effects',...a),thud=(...a)=>clip('shot',.19,...a)
switch(name){
case 'select':fx(5.137,.135,1.45,.38);break
case 'plant':thud(.22,.88,.72);fx(5.135,.45,1.14,.68,.04);break
case 'up':fx(.52,.72,1.3,.55);fx(5.31,.56,1.36,.44,.18);break
case 'sell':fx(1.05,.58,1.24,.5);break
case 'target':thud(.16,1.75,.5);break
case 'clear':fx(.49,.4,.85,.61,0,p);fx(1.04,.94,1.13,.77,.17,p);break
case 'defeat':thud(.35,.53,.82);fx(.48,.76,.61,.43,.14);break
case 'win':fx(5.14,.65,1.02,.64);fx(.38,1.76,1.06,.9,.29);break
case 'start':fx(5.135,.54,.73,.71);break
case 'hurt':thud(.38,.55,.66);break
case 'pop':fx(5.155,.23,1.52,.33,0,p);break
default:thud(.13,1.6,.32)
}}
function fire(f){
let k=f.k,pan=(f.x-7)*.089,v=.36+Math.random()*.08,rate=[1.37,1.68,.73,1.43,1.24,1.8,.97,.85,1.19,1.03,1.51,.62,1.62,1.12,1.76,.58,1.48,1.55][k]*(.95+.1*Math.random())
clip('shot',.19,.25,rate,v,0,pan)
if([0,6,8,9,16,17].includes(k))clip('effects',5.14,.22,rate*.87,v*.52,.008,pan)
if([1,3,5,10,13,14].includes(k))clip('effects',.64,.22,rate,v*.37,.025,pan)
if([4,7,12].includes(k))clip('effects',5.24,.28,rate*1.45,v*.5,0,pan)
if([2,11,15].includes(k))clip('shot',.2,.42,.52,v*.9,.03,pan,1550)
if(ac&&ac.currentTime>impactAt){impactAt=ac.currentTime+.19;clip('effects',.83,.14,rate*.9,.17,.14/s.speed,pan,3200)}
}
function audioFrame(now){
if(!sound||s.pause)return
if(s.wave>priorWave)cue('start')
if(s.base<priorBase)cue('hurt')
if(s.phase!=priorPhase&&priorPhase=='fight')cue(s.phase=='lose'?'defeat':s.phase=='win'?'win':'sell')
priorWave=s.wave;priorPhase=s.phase;priorBase=s.base
for(let f of s.fx.concat(s.drops)){
if(heard.has(f.uid))continue
heard.add(f.uid);if(heard.size>300)heard.delete(heard.values().next().value)
if(f.k===-1)cue("pop",(f.x-7)*.08)
else if(f.value!=null){if(f.value)cue('clear',(f.x-7)*.08);else if(now-lastKill>170){cue('pop',(f.x-7)*.08);lastKill=now}}
else if(now-lastShot>88){fire(f);lastShot=now}
}
}
