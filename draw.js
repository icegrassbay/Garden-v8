const $=id=>document.getElementById(id),field=$('field'),bg=document.createElement('canvas')
bg.width=1680;bg.height=960
let c,ink='#54351e',cache='',hover=-1,pick=-1
function part(x,y,scale,fn,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);fn();c.restore()}
function paint(fill,edge,w=3){if(fill){c.fillStyle=fill;c.fill()}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}}
function oval(x,y,a,b,f,e,w,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,7);paint(f,e,w)}
function box(x,y,w,h,r,f,e,l){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,e,l)}
function line(points,color,w){c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));paint(null,color,w)}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function label(t,x,y,size,fill='white',stroke=ink){c.font='1000 '+size+'px "Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=size/5;c.strokeStyle=stroke;c.strokeText(t,x,y);c.fillStyle=fill;c.fillText(t,x,y)}
function ball(x,y,r,f,e=ink){oval(x,y,r,r,grad(y-r,r*2,'#fff9',f,f),e,3.6);oval(x-r*.36,y-r*.48,r*.25,r*.14,'#fff9',null,0,-.55)}
function face(y=0,w=12){for(let a of [-1,1]){oval(a*w,y,3.6,5,ink);oval(a*w-1,y-2,1.5,1.6,'white');oval(a*(w+6),y+6,5,2.6,'#ff786993')}c.beginPath();c.arc(0,y+2,4,0,Math.PI);paint(null,ink,2.6)}
function leaf(x,y,r,s=1){part(x,y,s,()=>{oval(0,-14,10,19,grad(-30,32,'#c3f44b','#4eb742'),'#3c782b',2.6);line([[0,0],[0,-19]],'#408f30',2)},r)}
function flower(x,y,size,color){part(x,y,size,()=>{for(let i=0;i<5;i++)part(0,0,1,()=>oval(0,-10,7.7,9,color,'#ad732c66',1.6),i*1.256);oval(0,0,7,7,'#ffbb29','#e1901b',2)})}
function bee(){if(ready)return sprite(23,79);for(let a of [-1,1])oval(-19,a*15-10,13,21,'#d9faff',ink,4,a*.8);oval(-11,0,25,23,'#744122',ink,4);oval(-9,0,15,23,'#ffbc29');for(let a of [-1,1]){line([[12,-15],[12+14*a,-33]],ink,4);oval(12+14*a,-33,4,4,ink)}ball(13,0,26,'#ffcf36');part(13,0,1,()=>face(0,10))}
function tower(k,level=0,angle=-.6){
if(ready){
shadow(0,32,39)
let size=level?91+level*3:95
sprite(towerSprite(k),size,-3,Math.cos(angle)<0)
if(level){box(-9*level,26,18*level,17,8,'#623711ee');label('★'.repeat(level),0,34,16,'#ffe95b')}
return}
let color=types[k][3]
oval(0,29,41,12,'#23461642')
oval(0,21,36,17,'#a8642c',ink,4);oval(0,15,36,16,'#ffce75',ink,3)
for(let a of [-1,1])leaf(a*5,19,a*1.27,1.12)
part(0,-7,1,()=>{
if([0,2,5,7,8,11].includes(k))part(0,0,1,()=>{box(3,-12,41,24,7,color,ink,4);box(32,-16,13,32,5,color,ink,4);line([[36,-9],[40,-9]],'white',3)},angle)
if(k==1||k==10)for(let i=0;i<8;i++)part(0,0,1,()=>oval(0,-26,10,13,color,ink,3),i*.7854)
if([0,2,5,7,11].includes(k)){leaf(0,-19,-.85,.78);leaf(0,-20,.52,.72)}
if(k==3){c.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5,r=i%2?24:42;c.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}c.closePath();paint('#ffda36',ink,4)}
else if(k==4){box(-21,-8,42,38,14,'#ffe8b4',ink,4);oval(0,-14,37,22,color,ink,4);oval(-15,-20,8,6,'white');oval(10,-23,6,5,'white')}
else if(k==6){box(-26,-21,52,48,15,'#ff902e',ink,4);box(-30,-24,60,16,7,'#ffda46',ink,4)}
else{if(k==9)for(let i=0;i<10;i++)part(0,0,1,()=>box(-4,-36,8,15,4,'#fef0ad',ink,2),i*.628)
ball(0,0,k==10||k==1?22:28,k==10?'#ffdc42':k==1?'#baf7ff':color)}
face(k==4?11:3)
})
if(level)label('★'.repeat(level),0,30,17,'#fff14c')
}

function crate(x,y,sz){
part(x,y,sz,()=>{
box(-36,-35,72,72,9,'#df882a','#96542a',4)
for(let i of [-20,0,20])box(i-10,-30,20,58,2,'#ffbd55','#dc8a28',2)
box(-33,-32,66,64,6,null,'#ffe3a0',7)
line([[-26,25],[26,-25]],'#b67435',14);line([[-27,23],[25,-27]],'#ffe3a0',10)
for(let x of [-27,27])for(let y of [-26,26])oval(x,y,2,2,'#ac6934')})
}
function obstacle(n){
if(ready&&n<8){shadow(0,31,38);sprite([0,12,13,14,15,12,16,17][n],n==5?76:86,0,n==5);return}
if(ready&&n==8){shadow(0,31,81);box(-78,4,156,35,9,'#c58341','#905627',4);for(let j of [-1,1,0])part(j*54,j?0:-9,1,()=>sprite(12,j?78:83,0,j==1));return}

if(n>=8){
oval(0,26,91,17,'#618c284a')
if(n==9){
box(-93,-40,186,82,16,'#c0b375','#9c985c',3)
box(-87,-36,174,72,15,grad(-36,72,'#22bbe1','#75ebff'),'#e6f7c1',4)
for(let x of [-52,-20,46])line([[x,-17],[x+17,-17]],'#fff9',4)
for(let [x,y] of [[-45,13],[27,4],[56,16]])oval(x,y,20,10,'#89d741','#40964b',2)
flower(31,-5,.9,'#ff9ec8')
}else if(n==8){
box(-87,2,174,34,7,'#c77938','#965529',4)
for(let x=-74;x<=74;x+=25)box(x-11,5,22,26,3,'#ffa95c','#b9672f',2)
for(let x of [-65,-32,0,32,65]){leaf(x,7,-.72);leaf(x,8,.65);flower(x,x%2?-20:-12,1.12,x%2?'#ff90b6':'#fff9bf')}
}else{
for(let a of [-1,1]){part(51*a,0,1,()=>obstacle(4));leaf(a*13,7,a*.56)}
flower(0,4,.86,'#f8a7fc')
}return}
if(n==6){crate(0,0,1);return}
if(n==7){
oval(0,29,40,12,'#44672755')
oval(0,-4,35,32,null,'#2988a9',8)
box(-25,-18,50,53,12,grad(-18,53,'#bafaff','#50cdf5','#39a0db'),'#357bac',3)
oval(0,-17,26,9,'#2682af','#aaf4ff',5)
line([[-15,-5],[-13,17]],'#cffcff',4)
leaf(3,-18,.62,.9);flower(-8,-27,.73,'#fff6c9');return}

oval(0,30,42,12,'#44672755')
if(n==1||n==5){
for(let j of [-1,1,0]){let x=j*22,y=j?8:-10;oval(x,y,24,25,grad(y-25,49,'#bcf85b','#65bb32','#38893b'),'#39782b',3);oval(x-7,y-12,7,4,'#dbff8599')}
flower(-17,7,.7,n==1?'#fff8e3':'#ff89aa');flower(14,-9,.52,'#fffcd8')
if(n==5)for(let x of [-31,2,30])ball(x,17,8,'#ff6147','#8f4422')
}
if(n==2){for(let [x,y,r] of [[9,4,31],[-20,19,19],[26,25,13]]){box(x-r,y-r,r*2,r*1.65,r*.55,grad(y-r,r*1.6,'#f2efcb','#b5bba3','#828e86'),'#586351',3);oval(x-r*.28,y-r*.66,r*.29,r*.12,'#fff9')}}
if(n==3){for(let j of [1,-1])part(j*14,j==1?-6:15,j==1?1:.73,()=>{box(-13,-3,26,37,10,'#ffe5ad',ink,3);oval(0,-6,29,21,'#ff6950','#883c26',3);oval(-9,-13,8,6,'#fff2cf');oval(13,-8,5,5,'#fff2cf')},j*.2)}
if(n==4){leaf(7,-4,.85,1.28);box(-31,-10,62,44,10,grad(-10,45,'#ffb560','#af5b26'),'#794221',4);for(let x of [-20,0,20])line([[x,0],[x-2,23]],'#93471e',3);oval(0,-10,33,19,'#ffce7b','#8b4f22',4);oval(0,-10,21,11,null,'#d9873c',3);oval(0,-10,9,5,null,'#d9873c',2)}
}
function context(el){c=el.getContext('2d');c.lineCap=c.lineJoin='round'}
function scenery(){
context($('logo'));c.clearRect(0,0,160,140);part(76,77,1.82,bee,-.23)
}
function landscape(){
context(bg);c.setTransform(1.2,0,0,1.2,0,0)
let seed=s.seed,random=()=>((seed=seed*16807%2147483647)/2147483647)
box(0,0,1400,800,0,grad(0,800,'#9fd73b','#d0f54a','#9bd436'))
for(let i=0;i<112;i++){
let x=i%14*100,y=Math.floor(i/14)*100
for(let j=0;j<4;j++){let a=x+random()*90,b=y+random()*90;line([[a-4,b],[a,b+5],[a+4,b-2]],'#74ad384a',3)}
if(random()<.24)flower(x+14,y+16,.39,random()>.5?'#fff5d7':'#ffbaca')
}
if(meadow.naturalWidth)c.drawImage(meadow,80,55,meadow.naturalWidth-160,meadow.naturalHeight-110,0,0,1400,800)
for(let [expand,fill,offset] of [[6,'#9f873b',5],[5,'#d2a552',0],[2,'#fff2bc',0],[0,'#f9dfa2',0]])
for(let i of s.path){let {x,y}=pos(i);box(x*100-50-expand,y*100-50-expand+offset,100+2*expand,100+2*expand,14,fill)}
s.path.forEach((i,j)=>{let {x,y}=pos(i);part(x*100,y*100,1,()=>{
box(-49,-49,98,98,13,'#dca448','#ce963e',2)
box(-48,-49,96,94,12,'#fff9cc')
box(-46,-44,92,87,11,grad(-44,87,'#fff3b8','#ffdf96'))
if(random()<.23)line([[-45,-21],[-31,-13],[-34,-8],[-21,-2]],'#dcaa595e',2)
for(let h=0;h<5;h++)oval(random()*76-38,random()*76-38,random()*5+1,3,'#e7c07e77')
if(j&&j%3==1&&j<s.path.length-1){let a=pos(s.path[j+1]);part(0,0,1,()=>line([[-6,-14],[8,0],[-6,14]],'#dfa55299',8),Math.atan2(a.y-y,a.x-x))}
})})

for(let {i,n,pair} of Object.values(s.objects)){let {x,y}=pos(i);part(x*100+(pair?50:0),y*100,pair?.99:1.02,()=>obstacle(n))}

if(s.duo){box(me?0:700,0,700,800,0,'#12425123');for(let y=0;y<800;y+=32){if(s.path.includes(14*Math.floor(y/100)+6)&&s.path.includes(14*Math.floor(y/100)+7))continue;box(693,y,14,31,6,'#ce7a36','#995425',2);oval(700,y+4,7,4,'#ffcc75','#ae6c31',1)}for(let j of [0,1]){box(610+90*j,0,90,32,7,j?'#258bce':'#eb8332');label(j==me?'我方':'队友',655+90*j,16,20)}}
}
function draw(){
let key=[s.seed,Object.keys(s.obs).length,me,s.duo].join()
if(key!=cache){landscape();cache=key}
context(field);c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);c.scale(1.2,1.2)

let lead=me&&!s.pause?Math.min(.35,(performance.now()-stamp)/1000)*s.speed:0
let time=s.clock+lead
if(menuAt>=0){let a=pos(menuAt);oval(a.x*100,a.y*100,40,31,'#fff8bd44','#fff8bd',4)}
for(let [id,o] of Object.entries(s.objects)){
let aim=s.aim.includes(+id)
if(!aim&&o.hp==o.max)continue
let {x,y}=pos(o.i);part(x*100+(o.pair?50:0),y*100,1,()=>{
box(-36,27,72,10,5,'#673921');box(-33,29,66*o.hp/o.max,6,3,'#ffb82d')
if(aim)part(0,-10+4*Math.sin(time*6),1,()=>{
for(let r of [28,19,10])oval(0,0,r,r,r==19?'white':'#ff5265','white',2)
for(let j=0;j<4;j++)part(0,0,1,()=>line([[0,-22],[0,-35]],'#c82741',5),j*Math.PI/2)
})})}
if(hover>=0&&(pick>=0||s.towers.some(t=>t.i===hover))&&(!s.duo||+(hover%14>=7)==me)&&!s.path.includes(hover)){
let {x,y}=pos(hover),t=s.towers.find(v=>v.i==hover),k=t?.k??pick
part(x*100,y*100,1,()=>{if(k>=0&&!s.obs[hover]){oval(0,0,towerRange(k,t?.l)*100,towerRange(k,t?.l)*100,'#fffce333','#fffbe1',3);if(k===14)oval(0,0,AURA_RANGE*100,AURA_RANGE*100,'#ff8fd422','#ff9ee0',4)}box(-47,-47,94,94,13,'#fff6','#ffffd0',5);if(!t&&!s.obs[hover]&&k>=0){c.globalAlpha=.72;tower(k)}})}
for(let z of s.zones||[])residue(z,time)
// 绘制铃兰乐手的攻速/攻击光环与连线
for(let t of s.towers){
 if(t.k!==14)continue
 let r=AURA_RANGE*100,pulse=1+.025*Math.sin(time*4+t.i)
 part(t.x*100,t.y*100,1,()=>{
  oval(0,0,r*pulse,r*pulse,'#ff8fd416','#ffaae277',3)
 })
 for(let b of s.towers){
  if(b.k!==14&&dist(t,b)<=AURA_RANGE){
   line([[t.x*100,t.y*100],[b.x*100,b.y*100]],'#ffd87555',4)
  }
 }
}
let start=pos(s.path[0]),end=pos(s.path.at(-1))
part(start.x*100,start.y*100,1,()=>portal(time))
for(let t of s.towers){
 let angle=t.angle??-.6,dx=Math.cos(angle),dy=Math.sin(angle),age=types[t.k][6]-t.cd+lead
 let kick=Math.max(0,1-age/.28)**2,wind=Math.max(0,1-Math.abs(t.cd-lead-.065)/.065)
 let idle=Math.sin(time*3.8+t.i),bounce=Math.sin(Math.min(1,age/.33)*Math.PI)
 let buffed=towerAura(t).lvl>0
 part(t.x*100,t.y*100,1,()=>{
 shadow(0,32,38)
 part(-12*dx*kick,2*idle-11*dy*kick-8*bounce+4*wind,1,()=>{
 c.scale(1+.11*kick+.06*wind-.03*idle,1-.1*kick-.07*wind+.035*idle)
 sprite(towerSprite(t.k),94+t.l*3,-3,dx<0)
 },idle*.063+dy*Math.sign(dx)*.19-dx*kick*.21)
 if(kick)part(dx*36,dy*36-8,kick,()=>sparkle(0,0,24,'#fffccb',age*5))
 if(buffed)part(27,-28+Math.sin(time*6+t.i)*4,.65,()=>musicNote(.8,'#ff94db'))
 box(-9*t.l,26,18*t.l,17,8,'#623711ee');label('★'.repeat(t.l),0,34,16,'#ffe95b')
 })
}
for(let i=0;i<17;i++){let x=(i*263+time*8)%1400,y=400+380*Math.sin(i*32+time*.19);sparkle(x,y,Math.max(0,6*Math.sin(i+time*2)),'#fffed0cc')}
for(let b of s.bugs){
let d=Math.min(s.path.length-1.62,b.d+(b.stun>0?0:lead*b.v*(b.slow>0?.49:1))),a=locate(b,d)
let next=pos(s.path[Math.floor(d)+1]),pop=Math.min(1,.12+2*d),lunge=Math.sin((b.bite||0)*7.48)*18
part(a.x*100+Math.sign(next.x-a.x)*lunge,a.y*100+Math.sign(next.y-a.y)*lunge,(b.z===3?1.24:1.04)*pop,()=>{
 part(0,0,1,()=>{if(next.x<a.x)c.scale(-1,1);critter({...b,d},time)},(1-pop)*-2)
 if(b.shield>0){
  let r=43+2*Math.sin(time*5+d)
  oval(0,-3,r,r,'#35ceff30','#1686d8',4)
  oval(0,-3,r-3,r-3,null,'#aefaff',2)
  oval(-20,-30,10,4,'#ffffffe0',null,0,-.6)
  sparkle(31,-27,8,'white',time)
 }
 let bar=a.y<.8?34:-50-10*Math.abs(Math.sin(d*8))
 if(b.shield>0){box(-27,bar-7,54,7,3,'#17598c');box(-26,bar-6,52*b.shield/b.shieldMax,5,2,'#56efff')}
 box(-27,bar,54,7,4,ink);box(-26,bar+1,52*b.hp/b.max,5,3,b.slow>0?'cyan':'#7fe634')
})}
part(end.x*100,end.y*100,1,()=>honey(time))
for(let f of s.fx)projectile(me&&!s.pause?{...f,life:f.life-(performance.now()-stamp)*s.speed/1000}:f)
for(let f of s.drops)burst(f)
if(s.pause){box(0,0,1400,800,0,'#13392388');label('已暂停',700,400,72)}
}
