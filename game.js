// 名称、价格、特性、颜色、射程（格）、伤害、攻击间隔（秒）、可选清障伤害
const types=[
['豌豆射手',80,'快速连射','#87d94d',2.45,16,.4],
['冰晶花',100,'冰冻减速','#60dfff',2.85,25,1.05],
['火爆椒',140,'范围爆炸','#ff6446',2.5,35,1.45],
['星星果',120,'三重射击','#ffce43',2.25,14,.78],
['闪电菇',150,'连锁闪电','#bb88ff',2.6,25,1.12],
['飞镖草',90,'疾速飞刃','#54e5ae',1.85,11,.22],
['蜜糖罐',120,'群体黏滞','#ffad27',2.15,20,1.2],
['狙击竹',160,'远程狙击','#9bdc63',3.35,62,2.15,36],
['泡泡鱼',100,'双发水弹','#58baff',2.35,17,.68],
['毒刺球',110,'持续中毒','#c290ec',2.95,16,.9],
['太阳花',130,'环形灼烧','#ff9344',1.65,18,.72],
['重锤瓜',140,'重击眩晕','#51d993',1.55,57,1.32],
['棱镜莲',150,'穿透破盾','#4ff3ff',2.95,30,1.15,28],
['旋风蒲公英',130,'击退狂风','#90e4ff',2.35,17,1.35,22],
['铃兰乐手',130,'光环鼓舞','#ff8fd4',2.15,14,.95,18],
['松果迫击炮',170,'超远破甲','#f09b4b',4.1,42,2.1,44],
['回旋香蕉',120,'往返穿透','#ffe042',2.75,16,.92,24],
['蜂巢哨塔',150,'追踪蜂群','#ffbc2e',3.55,13,1.08,24]]
const towerSprite=k=>k<12?k:12+k
const AURA_RANGE=1.85
const rand=n=>Math.floor(Math.random()*n), mix=a=>{for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const pos=i=>({x:i%14+.5,y:Math.floor(i/14)+.5}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function segDist(px,py,ax,ay,bx,by){
 let dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy
 if(!l2)return Math.hypot(px-ax,py-ay)
 let t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l2))
 return Math.hypot(px-(ax+dx*t),py-(ay+dy*t))
}
function validDeck(arr){
 return Array.isArray(arr)&&arr.length===4&&new Set(arr).size===4&&arr.every(k=>Number.isInteger(k)&&k>=0&&k<types.length)
}
function dealDecks(custom0=null){
 let singles=mix([0,1,5,7,9,11]),groups=mix([2,3,4,6,8,10]),freshNew=mix([12,13,14,15,16,17])
 let d0
 if(validDeck(custom0)){
  d0=custom0.slice()
  singles=singles.filter(k=>!d0.includes(k))
  groups=groups.filter(k=>!d0.includes(k))
  freshNew=freshNew.filter(k=>!d0.includes(k))
 }else{
  let s0=singles.shift(),g0=groups.shift(),n0=freshNew.shift()
  let rest0=mix([...singles,...groups,...freshNew])
  let w0=rest0[0]
  d0=mix([s0,g0,n0,w0])
  singles=singles.filter(k=>k!==w0)
  groups=groups.filter(k=>k!==w0)
  freshNew=freshNew.filter(k=>k!==w0)
 }
 let s1=singles.shift(),g1=groups.shift(),n1=freshNew.shift()
 let rest1=mix([...singles,...groups,...freshNew])
 let d1=mix([s1,g1,n1,rest1[0]].filter(x=>x!=null))
 while(d1.length<4){let c=rand(types.length);if(!d1.includes(c)&&!d0.includes(c))d1.push(c)}
 return [d0,d1]
}
function fresh(duo=false,customDeck=null){
let path=routes[rand(routes.length)].slice()
if(rand(2))path=path.reverse().map(i=>i+13-2*(i%14))
if(rand(2))path=path.map(i=>i%14+14*(7-Math.floor(i/14)))
let obs={},deck=dealDecks(customDeck),objects={}
for(let p of [0,1]){
let cells=mix(Array.from({length:112},(_,i)=>i).filter(i=>!path.includes(i)&&+(i%14>=7)==p))
let spots=cells.filter(i=>path.some(j=>dist(pos(i),pos(j))==1)),open=[]
for(let n=0;n<3;n++){
let best=spots.sort((a,b)=>score(b)-score(a))[0]
function score(i){return Math.min(4,...open.map(j=>dist(pos(i),pos(j))))+.18*path.filter(j=>dist(pos(i),pos(j))<1.9).length}
open.push(best);spots.splice(spots.indexOf(best),1)
}
for(let i of cells){
if(open.includes(i)||obs[i])continue
let pair=i%7!=6&&cells.includes(i+1)&&!open.includes(i+1)&&!obs[i+1]&&rand(5)<3
let n=pair?8+rand(3):1+rand(7),hp=pair?420:165+rand(4)*30
obs[i]=i+1;if(pair)obs[i+1]=i+1
objects[i+1]={i,n,hp,max:hp,pair:!!pair}
}}
return {serial:0,seed:rand(99999),duo,path,obs,objects,aim:[0,0],drops:[],deck,cash:[duo?400:650,400],base:15,wave:0,towers:[],bugs:[],fx:[],zones:[],bites:[],phase:'prep',speed:1,pause:false,clock:0,ready:[false,false]}
}
let s=fresh()
function startWave(){
s.phase='fight';s.wave++;s.left=7+s.wave*2;s.next=0;s.ready=[false,false];s.countdown=0
}
function action(p,a,i,k){
if(['win','lose'].includes(s.phase))return
if(a=='pause'){s.pause=!s.pause;return}
if(a=='speed'){s.speed=s.speed==1?2:1;return}
if(a=='deck'&&s.phase=='prep'&&s.wave===0&&validDeck(k)){
 let hasBuilt=s.towers.some(t=>!s.duo||+(t.i%14>=7)==p)
 if(!hasBuilt){s.deck[p]=k.slice();s.ready[p]=false}
 return
}
if(s.pause)return
if(a=='go'&&s.phase=='prep'&&s.wave===0){
s.ready[p]=true
if(s.ready[0]&&(!s.duo||s.ready[1]))startWave()
return
}
if(!Number.isInteger(i)||i<0||i>=112||s.path.includes(i)||s.duo&&+(i%14>=7)!=p)return
let t=s.towers.find(b=>b.i==i),money=c=>{if(s.cash[p]<c)return false;s.cash[p]-=c;return true}
if(s.obs[i]){if(a=="target")s.aim[p]=s.aim[p]==s.obs[i]?0:s.obs[i];return}
if(t){
if(a=='sell'){s.cash[p]+=Math.floor(t.cost*.75);s.towers.splice(s.towers.indexOf(t),1)}
if(a=='up'&&t.l<3&&money(types[t.k][1]*t.l)){t.cost+=types[t.k][1]*t.l;t.l++}
}else if(a=='plant'&&s.deck[p].includes(k)&&money(types[k][1]))s.towers.push({...pos(i),i,k,l:1,cost:types[k][1],cd:0})
}
function locate(b,d=b.d){let j=Math.floor(d),a=pos(s.path[j]),c=pos(s.path[j+1]??s.path[j]);return{x:a.x+(c.x-a.x)*(d-j),y:a.y+(c.y-a.y)*(d-j)}}
function pay(v){s.cash[0]+=v;if(s.duo)s.cash[1]+=v}
function targetPoint(t,o){
let a=pos(o.i),b=pos(o.i+1)
return o.pair&&dist(t,b)<dist(t,a)?b:a
}
function towerRange(k,l=1){return types[k][4]+.22*(l-1)}
function towerAura(t){
 if(!t||t.k===14)return {spd:1,dmg:1,lvl:0}
 let lvl=0
 for(let b of s.towers){
  if(b.k===14&&b!==t&&dist(t,b)<=AURA_RANGE)lvl=Math.max(lvl,b.l)
 }
 return {spd:[1,1.22,1.34,1.48][lvl],dmg:[1,1.1,1.18,1.28][lvl],lvl}
}
function inRange(t,o){return dist(t,targetPoint(t,o))<=towerRange(t.k,t.l)}
function chip(id,o,damage,owner){
 o.hp-=damage
 if(o.hp>0)return
 let value=o.pair?28:12
 s.cash[owner]+=value
 s.aim=s.aim.map(a=>a==id?0:a)
 s.drops.push({uid:s.seed+"."+ ++s.serial,...pos(o.i),value,life:.85})
 delete s.obs[o.i];if(o.pair)delete s.obs[o.i+1];delete s.objects[id]
}
function hurtBug(b,amount,antiShield=false){
 if(b.hp<=0)return
 if(b.vuln>0)amount*=1.35
 if(b.shield>0){
  let mult=antiShield?2.2:1,needed=b.shield/mult
  if(amount>=needed){
   b.shield=0;amount-=needed
   s.fx.push({uid:s.seed+"."+ ++s.serial,k:-1,x:b.x,y:b.y,u:b.x,v:b.y,life:.38,span:.38})
  }else{
   b.shield-=amount*mult;amount=0
  }
 }
 b.hp-=amount
}
function tick(dt){
if(s.pause)return
s.fx=s.fx.filter(f=>(f.life-=dt)>0)
s.drops=s.drops.filter(f=>(f.life-=dt)>0)
if(s.phase!='fight'&&s.phase!='prep')return
if(s.phase=='prep'&&s.wave>0&&(s.countdown-=dt/s.speed)<=0)startWave()
s.clock+=dt
s.zones=s.zones.filter(z=>(z.life-=dt)>0)
s.bites=s.bites.filter(z=>(z.life-=dt)>0)
if(s.left&& (s.next-=dt)<=0){
let w=s.wave,boss=s.left==1&&w%4==0,z=boss?3:s.left%5==0?2:s.left%3==0?1:0,hp=Math.round((42+19*w+4.7*w*w)*(1+.025*Math.max(0,w-2))*[1,.72,1.65,5][z])
let shield=!boss&&w>=3&&Math.random()<.12+.025*(w-3)?Math.ceil(hp*.30):0
s.bugs.push({...pos(s.path[0]),shield,shieldMax:shield,z,hp,max:hp,d:0,v:(1.22+.095*w)*[1,1.53,.78,.67][z],slow:0,stun:0,poison:0,vuln:0,wind:0,windCd:0,mark:0})
s.left--;s.next=.87-.042*w
}
for(let t of s.towers){
let aura=towerAura(t)
if((t.cd-=dt*aura.spd)>0)continue
let k=t.k,[,,,col,,h,c,chipDamage=Math.max(h,24*c)]=types[k],reach=towerRange(k,t.l),list=s.bugs.filter(b=>b.hp>0&&dist(t,b)<=reach).sort((a,b)=>b.d-a.d),f=list[0]
let owner=s.duo?+(t.i%14>=7):0,id=s.aim[owner],o=s.objects[id]
let locked=o&&inRange(t,o),ring=k===10,splash=k===2||k===6||k===15
let radius=ring?reach:k===15?1.52:1.34
let aim=locked?targetPoint(t,o):f
if(!aim&&ring){
 let near=Object.values(s.objects).find(obj=>inRange(t,obj))
 if(near)aim=targetPoint(t,near)
}
if(!aim)continue
t.cd=c;t.angle=Math.atan2(aim.y-t.y,aim.x-t.x)
let center=ring?t:aim,power=[1,1.93,3.45][t.l-1]*aura.dmg
let from=t
function fire(a,extra={}){
 let span=[.34,.52,.48,.46,.34,.32,.58,.34,.53,.38,.44,.56,.42,.5,.44,.66,.64,.56][k]
 s.fx.push({uid:s.seed+"."+ ++s.serial,x:from.x,y:from.y,u:a.x,v:a.y,col,k,span,life:span,r:ring?reach:0,...extra})
}
if(k===12){
 // 棱镜莲：直线穿透激光 + 2.2×破盾
 let endPt={x:t.x+Math.cos(t.angle)*reach,y:t.y+Math.sin(t.angle)*reach}
 fire(endPt)
 for(let b of list){
  if(segDist(b.x,b.y,t.x,t.y,endPt.x,endPt.y)<=.56){hurtBug(b,h*power,true);b.hit=.21}
 }
 for(let [key,obj] of Object.entries(s.objects)){
  let pt=targetPoint(t,obj)
  if(segDist(pt.x,pt.y,t.x,t.y,endPt.x,endPt.y)<=.56)chip(key,obj,chipDamage*power,owner)
 }
 continue
}
if(k===13){
 // 旋风蒲公英：强风吹退沿路敌人
 fire(aim)
 for(let b of list){
  if(dist(b,aim)<=.88||segDist(b.x,b.y,t.x,t.y,aim.x,aim.y)<=.62){
   hurtBug(b,h*power);b.hit=.21
   if((b.windCd||0)<=0){
    let push=b.z===3?.22:.55+.14*(t.l-1)
    b.d=Math.max(0,b.d-push);Object.assign(b,locate(b))
    b.wind=.45;b.windCd=1.45
   }
  }
 }
 if(locked)chip(id,o,chipDamage*power,owner)
 else{
  for(let [key,obj] of Object.entries(s.objects)){
   let pt=targetPoint(t,obj)
   if(dist(pt,aim)<=.78)chip(key,obj,chipDamage*power*.55,owner)
  }
 }
 continue
}
if(k===16){
 // 回旋香蕉：去程+回程往返穿透路径上的敌人和障碍
 let len=Math.min(reach,Math.max(1.45,dist(t,aim)+.45))
 let apex={x:t.x+Math.cos(t.angle)*len,y:t.y+Math.sin(t.angle)*len}
 fire(apex)
 for(let b of list){
  if(segDist(b.x,b.y,t.x,t.y,apex.x,apex.y)<=.64){hurtBug(b,h*2*power);b.hit=.21}
 }
 for(let [key,obj] of Object.entries(s.objects)){
  let pt=targetPoint(t,obj)
  if(segDist(pt.x,pt.y,t.x,t.y,apex.x,apex.y)<=.6)chip(key,obj,chipDamage*power,owner)
 }
 continue
}
if(k===17){
 // 蜂巢哨塔：派出多只追踪蜜蜂，标记赏金
 let count=t.l+1
 if(locked){
  chip(id,o,chipDamage*power,owner)
  for(let n=0;n<count;n++)fire(aim,{side:(n-(count-1)/2)*1.1})
 }else{
  for(let n=0;n<count;n++){
   let b=list[n%list.length]
   hurtBug(b,h*power);b.hit=.21;b.mark=Math.max(b.mark||0,4.2)
   fire(b,{side:(n-(count-1)/2)*1.15})
  }
 }
 continue
}
let targets=ring?list:splash?s.bugs.filter(b=>b.hp>0&&dist(b,center)<=radius):locked?[]:list.slice(0,k==3||k==4?3:k==8||k==14?2:1)
if(ring||splash){
 for(let [key,obj] of Object.entries(s.objects)){
  if(dist(center,targetPoint(center,obj))<=radius)
   chip(key,obj,chipDamage*power,owner)
 }
}else if(locked)chip(id,o,chipDamage*power,owner)
if(locked||ring||splash)fire(aim)
for(let b of targets){
 hurtBug(b,h*power);b.hit=.21
 if(k==1)b.ice=2.1
 if(k==6)b.sticky=1.55
 if(k==9)b.poison=2.4*t.l
 if(k==11)b.stun=.32
 if(k==15)b.vuln=Math.max(b.vuln||0,3.6+.6*(t.l-1))
 if(!ring&&!splash)fire(b)
 if(k===4)from=b
}
if([1,2,6,9,10,15].includes(k)){
 let duration=ring?.7:k===1?1.25:k===6?1.55:k===15?.95:1.1
 s.zones.push({x:center.x,y:center.y,k,r:ring||splash?radius:.48,life:duration+(ring?0:k===15?.33:.17),duration})
}
}
if(s.phase!='fight')return
s.bugs=s.bugs.filter(b=>{
for(let key of ['ice','sticky','hit','stun','poison','vuln','wind','windCd','mark'])if(b[key]>0)b[key]=Math.max(0,b[key]-dt)
let hot=false
for(let z of s.zones){
 if(z.life>z.duration||dist(b,z)>z.r)continue
 if(z.k===2||z.k===10)hot=true
 if(z.k===6)b.sticky=Math.max(b.sticky||0,.23)
 if(z.k===1)b.ice=Math.max(b.ice||0,.23)
 if(z.k===9)b.poison=Math.max(b.poison,.23)
 if(z.k===15)b.vuln=Math.max(b.vuln||0,.35)
}
b.slow=Math.max(b.ice||0,b.sticky||0)
if(hot)hurtBug(b,dt*5)
if(b.poison>0)hurtBug(b,dt*24)
if(b.hp<=0){
 let bounty=b.mark>0?(s.duo?4:6):0
 s.drops.push({uid:s.seed+"."+ ++s.serial,x:b.x,y:b.y,life:.85,value:bounty})
 pay((s.duo?7:12)+(b.z==3?60:0)+bounty)
 return false
}
let end=s.path.length-1.62
if(b.d>=end){
 if(b.stun<=0)b.bite=(b.bite||0)+dt
 if(b.bite>=.42){
  let amount=Math.min(s.base,b.z===3?5:1)
  s.base-=amount
  if(amount)s.bites.push({amount,life:.74})
  return false
 }
}else b.d=Math.min(end,b.d+dt*b.v*(b.stun>0?0:b.slow>0?.49:1))
Object.assign(b,locate(b));return true})
if(!s.base)s.phase='lose'
else if(!s.left&&!s.bugs.length){s.phase=s.wave==10?'win':'prep';s.countdown=s.wave==10?0:3;pay(s.duo?53:90)}
}
