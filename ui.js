let me=0,room='',token='',stamp=0,connected=false,lastSeen=0,seq=0,ack=0,queue=[],round=0,ended=false,busy=false,sound=true,ac,notice='',until=0,ver=0,lastV=-1,cloudRoom=null,netMode=''
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
const towerTips={
 0:'发射高频率豌豆弹，造价便宜，适合前期过渡与持续补伤。',
 1:'喷射寒冰晶刺并在落点留下冰霜区域，大幅减速经过的小虫。',
 2:'喷出烈焰在目标附近爆炸并持续灼烧，同时高效清理周围障碍。',
 3:'每次同时发射三颗星星攻击最多 3 个目标，清理小虫群表现出色。',
 4:'释放连锁闪电在最多 3 个小虫之间跳跃传导，中后期群伤利器。',
 5:'超高速旋转飞刃，射程虽短但极快攻速在弯道处爆发极强。',
 6:'抛射大范围蜜糖浆，群体黏滞减速并附带范围清障伤害。',
 7:'超远距离高额单体狙击，专克厚血甲虫与首领（清障较慢）。',
 8:'一次发射两枚弹性水泡同时攻击最多 2 个目标，性价比高。',
 9:'发射毒刺使小虫长时间持续中毒掉血，等级越高毒效越久。',
 10:'自动对周围一整圈所有敌人与障碍施放烈焰灼烧，适合拐角。',
 11:'近战西瓜重锤砸击，造成高额重伤并短暂眩晕阻止小虫前进。',
 12:'【新】发射穿透彩虹激光，贯穿整条直线上的敌人和障碍，对护盾造成 2.2 倍伤害！',
 13:'【新】吹出范围狂风，伤害路径与落点附近小虫并将其沿路击退，拖延战线！',
 14:'【新】发射双目标音符，并为周围 1.85 格内所有友方炮塔提供攻速 +22%/+34%/+48% 与伤害光环！',
 15:'【新】超远射程抛射松果榴弹，大范围爆炸清障并施加「破甲易伤」，令敌人受到伤害 +35%！',
 16:'【新】掷出回旋叶镖，沿弧线往返两次穿透路径上的所有敌人和障碍，群怪克星！',
 17:'【新】派出 2/3/4 只追踪小蜜蜂自动追击敌人并打上赏金标记，击杀额外掉落金币！'
}
function hint(t){notice=t;until=performance.now()+2200}
function closeBox(){$('shade').hidden=true;$('dialog').classList.remove('wide')}
function modal(title,html,buttons,wide=false){hideMenu();$('shade').hidden=false;$('dialog').classList.toggle('wide',!!wide);$('dialog').innerHTML='<h2>'+title+'</h2>'+html;for(let [name,fn] of buttons){let b=document.createElement('button');b.textContent=name;b.onclick=()=>{closeBox();fn?.()};$('dialog').append(b)}}
function reset(customDeck=null){hideMenu();s=fresh(!!room,customDeck);pick=-1;round++;ended=false;closeBox();cloudRoom?.pushNow()}
function send(...args){if(me){queue.push([++seq,round,...args]);if(queue.length>32)queue.shift();cloudRoom?.pushNow()}else{action(0,...args);cloudRoom?.pushNow()}cue(args[0])}
function stop(t){if(cloudRoom){cloudRoom.close();cloudRoom=null}room='';connected=false;netMode='';modal(t,'',[['返回单人游戏',()=>location.replace(location.pathname)]])}
function packet(){return {s,ack,round,ver:++ver}}
function handleIncoming(d){
if(!d||d.ver==lastV)return
lastV=d.ver;lastSeen=performance.now()
if(!connected){connected=true;hint(netMode==='p2p'?'好友已连接（P2P 直连）':'好友已连接（云中继）');closeBox()}
if(me){
if(round!=d.round){pick=-1;ended=false;closeBox()}
round=d.round;s=d.s;stamp=performance.now();ack=d.ack;seq=Math.max(seq,ack);queue=queue.filter(a=>a[0]>ack)
}else{
let changed=false
for(let [n,r,a,i,k] of d.queue||[])if(Number.isSafeInteger(n)&&n>ack){if(r==round&&['target','up','plant','sell','go','pause','speed','deck'].includes(a)){action(1,a,i,k);changed=true}ack=n}
if(changed)cloudRoom?.pushNow()
}
}
function startRoom(){
if(cloudRoom){cloudRoom.close();cloudRoom=null}
lastV=-1;connected=false;netMode=''
cloudRoom=new CloudRoom(room,!!me,token,{
 getOutgoing:()=>me?{queue,ver:++ver}:packet(),
 onConnect:m=>{netMode=m;lastSeen=performance.now();if(!connected){connected=true;hint(m==='p2p'?'好友已连接（P2P 直连）':'好友已连接（云中继）');closeBox()}},
 onPacket:(d,via)=>{if(!netMode)netMode=via;handleIncoming(d)},
 onDisconnect:()=>{connected=false;if(!me)s.pause=true;hint('连接波动，等待好友重连…')},
 onError:msg=>stop(msg)
})
}
function share(){
modal('邀请好友一起守花园','<p>你负责左半区，好友负责右半区。<br>把下方链接发给好友（免 KV 云端 P2P 联机，国内直连可玩），请保持本页在前台。</p><input id="link" readonly><p>每人 4 种炮塔（开战前可点「选塔」自由更换），共享 15 份蜂蜜</p>',[['复制邀请链接',async()=>{try{await navigator.clipboard.writeText(location.href.split('#')[0]+'#join='+room);hint('链接已复制，发给好友即可')}catch{share();$('link').select();document.execCommand('copy')}}],['查看地图'],['退出房间',leave]])
$('link').value=location.href.split('#')[0]+'#join='+room;$('link').onclick=e=>e.target.select()
}
function leave(){if(cloudRoom){cloudRoom.close();cloudRoom=null}location.replace(location.pathname);if(!location.hash)location.reload()}
async function create(){if(location.protocol=='file:')return modal('联机需要部署或启动服务','<p>请通过在线网址或本地服务打开本页面后再邀请好友。</p>',[['知道了']]);
if(busy)return;busy=true;room=uid();token=uid();reset();startRoom();share();hint('房间已创建，把链接发给好友即可联机');busy=false}
$('invite').onclick=()=>room?me?modal('双人合作 · 右半区','<p>好友负责左侧，你负责右侧。</p>',[['继续'],['退出房间',leave]]):share():s.wave||s.towers.length?modal('新建双人房间','<p>当前单人进度将重置。</p>',[['创建房间',create],['取消']]):create()
$('pause').onclick=()=>send('pause')
$('speed').onclick=()=>send('speed')
$('sound').onclick=()=>{sound=!sound;if(ac)mixer.gain.value=sound?volume:0;if(sound&&ac)unlock();cue('select');$('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 8h5l6-5v18l-6-5H2z"/><path fill="none" stroke="currentColor" stroke-width="2.4" d="'+(sound?'M16 7q5 5 0 10M19 4q8 8 0 16':'M16 8l7 8M16 16l7-8')+'"/></svg>'}
sound=false;$('sound').onclick()
$('go').onclick=()=>{if(s.pause)send('pause');else if(room&&!connected){if(!me)share()}else send('go')}
$('shuffle').onclick=()=>modal('重新抽取','<p>将重置进度，随机生成新路线、障碍和 4 种炮塔。</p>',[['换一局',()=>reset()],['取消']])
$('help').onclick=()=>modal('守住蜂蜜 · 18 种炮塔','<p>先选炮塔，再点空地建造。点击障碍让射程内的己方炮塔集火，再点取消。打碎障碍得金币、开新地块，备战时也能攻击，点已建炮塔升级或出售。小虫咬走 1 份蜂蜜，首领咬走 5 份，守住 10 波即获胜。</p><p><b>新增 6 种特色炮塔：</b>棱镜莲（穿透破盾）、旋风蒲公英（击退狂风）、铃兰乐手（攻速+伤害光环）、松果迫击炮（超远破甲易伤）、回旋香蕉（往返两次穿透）、蜂巢哨塔（追踪蜂群+赏金金币）。点击下方「选塔」可随时查看图鉴或自选 4 种出战！</p><p>远程双人合作：点「邀请好友」生成链接发给对方，左右分区独立金币与 4 张塔卡，开战前双方都可自选炮塔。</p><details><summary>查看全部 18 种炮塔</summary>'+types.map(([n,v,d],i)=>(i>=12?'【新】':'')+n+' · '+d+' · '+v).join('<br>')+'</details>',[['知道了']])

let pickerSel=[],pickerFocus=12
function canSwapNow(){
 return s.phase=='prep'&&s.wave===0&&!s.towers.some(t=>!s.duo||+(t.i%14>=7)==me)
}
function renderPicker(){
 let box=$('dialog')
 if(!box.querySelector('.pgrid'))return
 let canSwap=canSwapNow()
 let [fn,fv,fd]=types[pickerFocus]
 box.querySelector('.pdesc').innerHTML='<b>'+fn+'</b>（'+fv+' 金币 · '+fd+' · '+towerStats(pickerFocus)+'）<br>'+(towerTips[pickerFocus]||'')
 box.querySelector('.pcount').textContent='已选 '+pickerSel.length+' / 4 种炮塔'+(canSwap?'（开战前可直接替换当前手牌）':me?'（战斗开始后无法更换手牌）':'（可点下方按钮用所选炮塔开新局）')
 let grid=box.querySelector('.pgrid')
 grid.innerHTML=''
 for(let k=0;k<types.length;k++){
  let [n,v,d]=types[k],el=document.createElement('div')
  el.className='pitem'+(pickerSel.includes(k)?' on':'')
  el.innerHTML=(k>=12?'<span class="tag-new">新</span>':'')+'<canvas width="140" height="140"></canvas><div class="pi"><span class="pn">'+n+'</span><span class="pt">'+d+'</span><span class="pc">🪙 '+v+'</span></div>'
  el.onclick=()=>{
   cue('select');pickerFocus=k
   if(pickerSel.includes(k))pickerSel=pickerSel.filter(x=>x!==k)
   else if(pickerSel.length<4)pickerSel.push(k)
   else hint('最多选择 4 种炮塔，先点掉一个再选')
   renderPicker()
  }
  grid.append(el)
  context(el.querySelector('canvas'));part(70,74,1.34,()=>tower(k))
 }
 let applyBtn=box.querySelector('#p-apply')
 if(applyBtn)applyBtn.disabled=pickerSel.length!==4
 let newBtn=box.querySelector('#p-new')
 if(newBtn)newBtn.disabled=pickerSel.length!==4
}
function openPicker(){
 pickerSel=s.deck[me].slice()
 pickerFocus=pickerSel.find(k=>k>=12)??12
 let canSwap=canSwapNow()
 hideMenu();$('shade').hidden=false;$('dialog').classList.add('wide')
 $('dialog').innerHTML='<h2>炮塔图鉴 & 自选出战（共 18 种）</h2><div class="pcount" style="font-size:14px;color:#854a1c;margin-bottom:6px"></div><div class="pdesc"></div><div class="pgrid"></div><div class="pacts"></div>'
 let acts=$('dialog').querySelector('.pacts')
 function addBtn(labelText,id,cls,fn){
  let b=document.createElement('button');b.textContent=labelText;if(id)b.id=id;if(cls)b.className=cls
  b.onclick=fn;acts.append(b)
 }
 if(canSwap)addBtn('应用这 4 种炮塔','p-apply','green',()=>{if(pickerSel.length===4){send('deck',0,pickerSel.slice());pick=-1;closeBox();hint('已切换为自选炮塔！')}})
 if(!me)addBtn(canSwap?'用所选换新地图':'用这 4 种开新局','p-new',canSwap?'':'green',()=>{if(pickerSel.length===4){reset(pickerSel.slice());hint('已用自选炮塔开启新局！')}})
 addBtn('体验新炮塔组合','', '',()=>{pickerSel=mix([12,13,14,15,16,17]).slice(0,4);pickerFocus=pickerSel[0];cue('select');renderPicker()})
 addBtn('随机 4 种','', '',()=>{pickerSel=dealDecks()[0];pickerFocus=pickerSel[0];cue('select');renderPicker()})
 addBtn('关闭','', '',closeBox)
 renderPicker()
}
$('picker').onclick=openPicker

let menuAt=-1
function hideMenu(){menuAt=-1;$('menu').hidden=true}
function showMenu(i,buy){
let m=$('menu'),{x,y}=pos(i);cue("select");menuAt=i;m.hidden=false;m.innerHTML=''
m.style.left=Math.max(21,Math.min(79,100*x/14))+'%'
m.style.top=(y>2.75?y-.6:y+.6)*12.5+'%'
m.style.transform=y>2.75?'translate(-50%,-100%)':'translate(-50%,0)'
for(let k of s.deck[me]){
let [n,v,d]=types[k],b=document.createElement('button')
b.title=n+' · '+d+' · '+towerStats(k);b.setAttribute('aria-label',n+' '+v)
b.innerHTML='<canvas width="150" height="150"></canvas><span class="cost"><i class="coin"></i>'+v+'</span>'
b.disabled=s.cash[me]<v
b.onclick=()=>{hideMenu();buy('plant',v,k)}
m.append(b);context(b.firstChild);part(75,78,1.47,()=>tower(k))
}}
document.onpointerdown=e=>{if(!$('menu').contains(e.target))hideMenu()}
function towerStats(k,l=1){
 let extra=''
 if(k===12)extra=' · 直线穿透+2.2×破盾'
 else if(k===13)extra=' · 击退小虫'
 else if(k===14)extra=' · 光环攻速+'+[22,34,48][l-1]+'%'
 else if(k===15)extra=' · 破甲易伤+35%'
 else if(k===16)extra=' · 往返两次伤害'
 else if(k===17)extra=' · '+(l+1)+'只追踪蜂+赏金'
 return '射程 '+Number(towerRange(k,l).toFixed(2))+' 格 · 每 '+types[k][6]+' 秒攻击'+extra
}
function choose(k){pick=pick==k?-1:k;cue('select')}
function cell(e){let b=field.getBoundingClientRect();return Math.floor((e.clientX-b.x-field.clientLeft)/field.clientWidth*14)+14*Math.floor((e.clientY-b.y-field.clientTop)/field.clientHeight*8)}
field.onpointermove=e=>hover=cell(e);field.onpointerleave=()=>hover=-1
field.onclick=e=>{
let i=cell(e);hover=-1
if(s.pause)return hint('请先继续游戏')
if(s.duo&&+(i%14>=7)!=me)return hint('这里是队友的区域')
if(s.path.includes(i))return hint('小径上不能建塔')
let t=s.towers.find(v=>v.i==i)
function buy(a,v,k){if(s.cash[me]<v)return hint('金币不足');send(a,i,k)}
if(t){let [n,v,d]=types[t.k],aura=towerAura(t);modal(n+' · '+t.l+' 级','<p>'+d+(t.k===7?' · 清障较慢':'')+(aura.lvl?' · ♪ 铃兰鼓舞中':'')+'<br>'+towerStats(t.k,t.l)+'</p>',[...(t.l<3?[['升级 −'+v*t.l,()=>buy('up',v*t.l)]]:[]),['出售 +'+Math.floor(t.cost*.75),()=>send('sell',i)],['取消']])}

else if(s.obs[i]){
let o=s.objects[s.obs[i]]
if(s.aim[me]!=s.obs[i]&&!s.towers.some(t=>(!s.duo||+(t.i%14>=7)==me)&&inRange(t,o)))return hint('射程不足 · 先在附近的空地建塔')
send('target',i);pick=-1
}
else if(pick<0)showMenu(i,buy)
else buy('plant',types[pick][1],pick)
}
let deckKey=''
function hud(){
let deck=s.deck[me]
if(deckKey!=deck.join()){deckKey=deck.join();$('cards').innerHTML=''
for(let k of deck){let [n,v,d]=types[k],b=document.createElement('button');b.className='card';b.innerHTML='<canvas width="160" height="160"></canvas><span>'+n+'<small>'+d+'</small><span class="cost"><i class="coin"></i>'+v+'</span></span>';b.onclick=()=>choose(k);$('cards').append(b);context(b.firstChild);part(80,84,1.58,()=>tower(k))}}
Array.from($('cards').children).forEach((b,i)=>b.classList.toggle('selected',deck[i]==pick))
function set(id,t){if($(id).textContent!=t)$(id).textContent=t}
set('hp',s.base);set('gold',s.cash[me]);set('wave',s.wave);set('speed',s.speed+'×');set('pause',s.pause?'▶':'Ⅱ')
if(room)set('invite',connected?(me?'● 右区'+(netMode==='p2p'?'·P2P':'·云'):'● 左区'+(netMode==='p2p'?'·P2P':'·云')):me?'连接中…':'邀请链接')
$('shuffle').disabled=!!me
$('go').disabled=!s.pause&&(s.phase!='prep'||s.wave>0||s.ready[me])
set('go',s.pause?'▶ 继续':s.phase=='fight'?'战斗中':s.countdown>0?'下一波 '+Math.ceil(s.countdown)+' 秒':s.ready[me]?'等待队友':room?!connected?'等待好友':'✓ 准备':'▶ 开始防守')
set('hint',performance.now()<until?notice:room&&!connected?'等待连接 · 房主请保持网页打开':pick>=0?types[pick][0]+' · '+towerStats(pick)+' · 点击空地建造':(room?(me?'右区 · ':'左区 · '):'')+'点击空地选塔　·　点「选塔」查看18种炮塔　·　点障碍集火开地')
if(!ended&&['win','lose'].includes(s.phase)){ended=true;modal(s.phase=='win'?'守卫成功！':'蜂蜜被吃光了','<p>第 '+s.wave+' 波 · 剩余蜂蜜 '+s.base+'</p>',me?[['等待房主重开'],['退出',leave]]:[['再来一局',()=>reset()],['查看战场']])}}
let prev=performance.now(),lastShot=0
function frame(now){let dt=Math.min((now-prev)/1000,.18)*s.speed;prev=now
if(room&&connected&&now-lastSeen>14000){connected=false;if(!me)s.pause=true}
if(!me&&(!room||connected)){while(dt>0){tick(Math.min(dt,.033));dt-=.033}}
audioFrame(now)
hud();draw();requestAnimationFrame(frame)}
scenery();loadArt()
if(/^#join=[0-9a-f]{32}$/.test(location.hash)){me=1;room=location.hash.slice(6);token=sessionStorage[room]??=uid();modal('正在加入花园…','<p>正在通过云端信令建立双人连接</p>',[['退出',leave]]);startRoom()}
requestAnimationFrame(frame)
