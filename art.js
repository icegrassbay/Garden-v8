const atlas=new Image(),meadow=new Image()
let ready=false
atlas.onload=()=>{ready=true;cache='';deckKey='';scenery();if(typeof renderPicker==='function'&&!$('shade').hidden)renderPicker()}
meadow.onload=()=>{cache=''}
function loadArt(){atlas.src='./friends.png';meadow.src='./garden.jpg'}
function sprite(n,size,y=0,flip=false){
let sx=(n%6)*144,sy=Math.floor(n/6)*144
let w=144,h=144
if(n>=18&&n<24){sy-=5;h=143;if(n==21){sx-=5;w+=7}if(n==20)w-=5;if(n==22)w-=3}
if(n>=12&&n<18){sy+=3;h-=10}
c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
if(flip)c.scale(-1,1)
c.drawImage(atlas,sx,sy,w,h,-size/2,y-size*h/w/2,size,size*h/w)
c.restore()
}
function shadow(x,y,w){oval(x,y,w,w*.27,'#44512135');oval(x,y,w*.73,w*.16,'#59441830')}
function sparkle(x,y,r,color,rot=0){
part(x,y,1,()=>{c.beginPath();for(let j=0;j<8;j++){let a=j*Math.PI/4,q=j%2?r*.31:r;c.lineTo(q*Math.cos(a),q*Math.sin(a))}c.closePath();paint(color)},rot)}
function radial(n,angle,fn){
 for(let i=0;i<n;i++)part(0,0,1,()=>fn(i),angle+i*2*Math.PI/n)
}
function frost(r){
 radial(6,0,()=>{
  line([[0,0],[0,-r]],'#177db8',6)
  line([[-r*.32,-r*.72],[0,-r*.45],[r*.32,-r*.72]],'#affaff',4)
  line([[0,0],[0,-r]],'white',3)
 })
}
function musicNote(size=1,col='#ff7fd0'){
 part(0,0,size,()=>{
  oval(-5,8,9,7,col,'#6b2250',3,-.35)
  line([[2,6],[2,-16],[14,-11]],'#6b2250',7)
  line([[2,6],[2,-16],[14,-11]],'#fff082',3)
  oval(-7,6,3,2,'#fff9')
 })
}
function miniBee(t){
 let wing=Math.sin(t*48)*.4
 for(let a of [-1,1])oval(-2,a*7-5,7,11,'#dffaffd8','#4d2b14',2,a*(.7+wing))
 oval(0,0,14,10,'#ffcf36','#4d2b14',3)
 line([[-3,-8],[-3,8]],'#5e3214',4);line([[3,-9],[3,9]],'#5e3214',4)
 oval(9,-2,2.4,2.8,'#3a1d0d');oval(8.5,-3,1,1,'white')
}
function missile(k,col,t){
 switch(k){
 case 0:ball(0,0,13,'#9bed39','#326621');break
 case 3:
  part(0,0,1,()=>{
   c.beginPath()
   for(let i=0;i<10;i++){let a=i*Math.PI/5,r=i%2?10:22;c.lineTo(r*Math.cos(a),r*Math.sin(a))}
   c.closePath();paint('#ffe746','#ae6219',3);sparkle(0,0,11,'white')
  },t*9);break
 case 5:
  radial(3,t*14,()=>{
   c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(-14,-17,9,-23);c.lineTo(3,-6);c.closePath();paint('#baffdc','#107860',3)
  });oval(0,0,5,5,'#fff');break
 case 6:ball(0,0,17,'#ffa916','#a45810');oval(-19,3,5,5,'#ffca30');break
 case 8:oval(0,0,18,18,'#43cfff93','#2184ce',4);oval(0,0,15,15,null,'white',2);oval(-6,-7,5,4,'white');oval(-20,12,6,6,'#98efff','white',2);break
 case 9:line([[-21,-8],[21,0],[-21,8],[-12,0],[-21,-8]],'#662299',5);paint('#eeaeff');break
 case 14:musicNote(1.25,'#ff79cb');break
 case 15:
  part(0,0,1,()=>{
   oval(0,0,19,15,'#a65a28','#532812',4)
   for(let x of [-8,0,8])oval(x,0,6,9,'#d47f3b','#6b3416',2)
   sparkle(-18,-6,11,'#fff275',t*16)
  },t*10);break
 case 16:
  part(0,0,1,()=>{
   c.beginPath();c.moveTo(-22,-12);c.quadraticCurveTo(18,-18,24,14);c.quadraticCurveTo(2,-2,-22,-12);c.closePath()
   paint('#ffe746','#855512',3.5)
   line([[-12,-8],[12,2]],'#97e849',4)
  },t*22);break
 case 17:miniBee(t);break
 }
}
function impact(k,col,p){
 let fade=1-p,r=12+32*p
 c.globalAlpha=fade
 if(k===1)frost(r)
 else if(k===2){
  oval(0,0,134*p,134*p,'#ff681c30','#ffac28',6)
  radial(9,.25,i=>{let y=-(i%2?85:112)*p;oval(0,y,10+21*fade,13+25*fade,'#ff6321','#ce4218',3);oval(0,y,18*fade,21*fade,'#fff789')})
 }else if(k===6){
  oval(0,0,134*p,134*p,'#ffab193d','#ffc738',5)
  radial(10,0,i=>oval(0,-(i%2?90:123)*p,9*fade+3,16*fade+4,'#ffc32d','#c27112',2))
 }else if(k===7){
  oval(0,0,r,r,null,'#fcff92',4)
  radial(4,0,()=>line([[0,-r-8],[0,-r+12]],'white',4))
 }else if(k===11){
  oval(0,9,r*1.6,r*.72,null,'#caff9f',6)
  radial(6,.3,()=>line([[0,-14],[5,-r],[0,-r-14]],'#225543',4))
 }else if(k===5){
  for(let n of [-1,1])line([[-r*n,r],[r*n,-r]],'#9cffde',5)
 }else if(k===12){
  oval(0,0,r*1.2,r*1.2,'#66f8ff28','#e38cff',5)
  radial(6,p*1.5,i=>sparkle(0,-r*1.1,16*fade,i%2?'#69f7ff':'#ff85f5'))
 }else if(k===13){
  oval(0,0,86*p,86*p,'#c8f8ff25','#9aeaff',4)
  radial(5,p*4,()=>line([[0,-22*p],[18*p,-52*p],[4*p,-74*p]],'#e4fbff',4))
 }else if(k===14){
  oval(0,0,r*1.3,r*1.3,'#ff8fd425','#ffd866',4)
  radial(4,p*2,()=>part(0,-r,fade*.9,()=>musicNote(.7,'#ff94db')))
 }else if(k===15){
  oval(0,0,152*p,152*p,'#ff952432','#ffbf42',7)
  oval(0,0,115*p,115*p,null,'#fff294',4)
  radial(10,.3,i=>{let y=-(i%2?96:134)*p;oval(0,y,12+20*fade,12+20*fade,'#d9782e','#7d3914',3);oval(0,y,15*fade,15*fade,'#ffec7a')})
 }else if(k===16){
  oval(0,0,r*1.2,r*1.2,null,'#ffe855',5)
  radial(6,p*3,()=>line([[0,-r*.6],[10,-r*1.15]],'#a5f54c',4))
 }else if(k===17){
  oval(0,0,r,r,'#ffd7382c','#ffae19',4)
  radial(5,p*2,()=>sparkle(0,-r,12*fade,'#ffea66'))
 }else radial(k===3?5:7,p,i=>{
  let y=-r*(i%2?1:1.3)
  if(k===8||k===9)oval(0,y,8*fade+2,8*fade+2,col+'aa','white',2)
  else if(k===0)oval(0,y,5,10*fade+1,col,'#47872a',2)
  else sparkle(0,y,15*fade,col)
 })
 sparkle(0,0,30*fade,'#fff')
}
function projectile(f){
 let {k,col}=f,t=Math.max(0,1-f.life/(f.span||.34)),x=f.x*100,y=f.y*100-10,dx=f.u*100-x,dy=f.v*100-y
 if(t>=1)return
 c.save()
 if(k===-1){
  part(x,y,1,()=>{
   c.globalAlpha=1-t
   oval(0,0,42+t*34,42+t*34,null,'#8cffff',5)
   radial(10,t*.42,i=>{
    let d=-34-t*(i%2?63:44)
    line([[-6,d],[3,d-16],[6,d+3],[-6,d]],'#258bd5',3);paint('#b5ffff')
   })
  })
 }else if(k===11)melonSmash(x,y,dx,dy,t)
 else if(k===12){
  // 棱镜莲：穿透彩虹激光束
  let length=Math.hypot(dx,dy),alpha=Math.min(1,(1-t)*1.65)
  part(x,y,1,()=>{
   c.globalAlpha=alpha
   line([[16,0],[length,0]],'#cc5cff99',26*(1-t*.35))
   line([[16,0],[length,0]],'#49f2ff',16*(1-t*.3))
   line([[16,0],[length,0]],'#ffffff',7*(1-t*.2))
   for(let i=1;i<=5;i++){
    let px=length*(i/5.5)+(t*50)%28
    if(px<length)sparkle(px,Math.sin(i*3+t*18)*8,12*(1-t*.4),i%2?'#fff':'#ff99ff',t*6+i)
   }
  },Math.atan2(dy,dx))
  part(x+dx,y+dy,1,()=>impact(12,col,t))
 }else if(k===13){
  // 旋风蒲公英：强风吹退
  let length=Math.hypot(dx,dy),q=Math.min(1,t*1.9)
  part(x,y,1,()=>{
   c.globalAlpha=Math.min(1,1.4-1.4*t)
   for(let j of [-1,0,1]){
    let L=length*q*(j?.92:1.05),w=16+34*q
    c.beginPath();c.moveTo(18,j*10)
    c.quadraticCurveTo(L*.55,j*w+Math.sin(t*22+j)*14,L,j*(w+14))
    paint(null,j?'#a5efff':'#ffffff',j?6:9)
   }
   for(let i=0;i<5;i++){
    let p2=(q*1.2-i*.15)
    if(p2>0&&p2<1){
     let sx=p2*length,sy=Math.sin(i*2.1+t*16)*32*p2
     oval(sx,sy,5,5,'#fff','#80dfff',2)
    }
   }
  },Math.atan2(dy,dx))
  if(t>.35)part(x+dx,y+dy,1,()=>impact(13,col,(t-.35)/.65))
 }else if(k===16){
  // 回旋香蕉：椭圆弧线去程+回程
  let length=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)
  let theta=t*Math.PI*2
  let lx=(1-Math.cos(theta))*.5*length
  let ly=Math.sin(theta)*Math.min(72,length*.32)
  part(x,y,1,()=>{
   // 残影弧线
   c.beginPath()
   for(let j=0;j<=8;j++){
    let th=Math.max(0,theta-j*.16)
    let tx=(1-Math.cos(th))*.5*length,ty=Math.sin(th)*Math.min(72,length*.32)
    if(!j)c.moveTo(tx,ty);else c.lineTo(tx,ty)
   }
   paint(null,'#ffe85788',10)
   part(lx,ly,1.35,()=>missile(16,col,t))
  },ang)
  if(t>.42&&t<.65)part(x+dx,y+dy,1,()=>impact(16,col,(t-.42)/.23))
 }else if(k===17){
  // 蜂巢哨塔：弧线追踪小蜜蜂
  let side=(f.side||0)*68,length=Math.hypot(dx,dy)||1
  let nx=-dy/length,ny=dx/length
  let pt=q=>[x+dx*q+nx*side*Math.sin(q*Math.PI),y+dy*q+ny*side*Math.sin(q*Math.PI)-28*Math.sin(q*Math.PI)]
  if(t<.78){
   let q=t/.78,[X,Y]=pt(q),[X0,Y0]=pt(Math.max(0,q-.08))
   for(let j=4;j>0;j--){
    let [px,py]=pt(Math.max(0,q-.07*j))
    c.globalAlpha=.75-j*.15;oval(px,py,5-j*.7,5-j*.7,'#ffe45e')
   }
   c.globalAlpha=1
   part(X,Y,1.15,()=>missile(17,col,t),Math.atan2(Y-Y0,X-X0))
  }else part(x+dx,y+dy,1,()=>impact(17,col,(t-.78)/.22))
 }else if(k===1||k===2||k===5||k===9){
  let length=Math.hypot(dx,dy),q=Math.min(1,t*2.8)
  part(x,y,1,()=>{
   c.globalAlpha=Math.min(1,1.55-1.55*t)
   if(k===1){
    for(let i=1;i<=6;i++){
     let h=Math.min(1,Math.max(0,6*q-i+1))*(i%2?24:37)
     if(!h)continue
     part(length*i/6,0,1,()=>{
      line([[-12,7],[-4,-h],[11,6],[0,14],[-12,7]],'#258ec9',4);paint('#89eaff')
      line([[-4,-h],[0,9],[11,6]],'white',2);paint('#d9ffff')
     },i%2?.35:-.35)
    }
   }else if(k===2){
    for(let j of [-1,0,1]){
     let L=length*q*(j?.88:1),w=22+8*Math.sin(t*25+j)
     c.beginPath();c.moveTo(17,0);c.quadraticCurveTo(L*.6,j*47-w,L,j*34)
     c.quadraticCurveTo(L*.62,j*47+w,17,0);paint('#ff8e19','#ef4218',5)
     line([[19,0],[L*.72,j*31]],'#fff78a',8)
    }
   }else if(k===5){
    let a=length*q
    c.beginPath();c.moveTo(a-46,-42);c.quadraticCurveTo(a+48,0,a-46,42)
    c.quadraticCurveTo(a+7,0,a-46,-42);paint('#b0ffdd','#11845a',3)
    part(a-12,0,1.2,()=>missile(5,col,t))
   }else for(let j of [-1,0,1]){
    let a=length*q,b=j*29*Math.sin(q*Math.PI)
    line([[a-54,b*1.4],[a,b]],'#af48db99',6)
    part(a,b,1,()=>missile(9,col,t),j*.45*Math.cos(q*Math.PI))
   }
  },Math.atan2(dy,dx))
  if(t>.33)part(x+dx,y+dy,1,()=>impact(k,col,(t-.33)/.67))
 }else if(k===10&&f.r){

  let r=f.r*100*(1-(1-t)**3)
  part(x,y+10,1,()=>{
   c.globalAlpha=1-t
   oval(0,0,r,r,'#ffa2201a','#ff7623',13);oval(0,0,r,r,null,'#fff48f',5)
   radial(16,t*.65,()=>oval(0,-r,7,19,'#ffcf34','#ff873c',2,.55))
  })
 }else if(k===4||k===7){
  let pts=[[x,y]]
  if(k===4)for(let i=1;i<8;i++)pts.push([x+dx*i/8+Math.sin(i*20+t*32)*12,y+dy*i/8+Math.cos(i*9+t*32)*12])
  pts.push([x+dx,y+dy]);c.globalAlpha=(1-t)**2
  line(pts,k===4?'#8030dd':'#3f952a',19);line(pts,col,12);line(pts,'white',5)
  part(x+dx,y+dy,1,()=>impact(k,col,t))
 }else if(t<.5){
  let arc=k===15?155:k===6?88:k===3?45:k===14?36:k===8?24:0
  let point=q=>[x+dx*q,y+dy*q-arc*Math.sin(q*Math.PI*(k===8?2:1))]
  let q=t*2,[X,Y]=point(q)
  for(let j=4;j>0;j--){c.globalAlpha=.85-j*.16;line([point(Math.max(0,q-.07*j)),point(Math.max(0,q-.07*(j-1)))],col,18-j*3)}
  c.globalAlpha=1
  part(X,Y,k===15?1.5:k===6?1.65:k===8?1.42:k===3?1.3:1,()=>missile(k,col,t),k===14?Math.sin(t*14)*.25:Math.atan2(dy-arc*Math.PI*Math.cos(q*Math.PI),dx))
 }else part(x+dx,y+dy,1,()=>impact(k,col,2*t-1))
 c.restore()
}
function burst(f){
let p=1-f.life/.85,x=f.x*100,y=f.y*100
for(let j=0;j<9;j++){
let a=j*2.4,r=(j%2?45:68)*p
sparkle(x+Math.cos(a)*r,y+Math.sin(a)*r-40*Math.sin(p*Math.PI),11*(1-p),j%2?'#ffe844':'#fff9c8',p*4)}
if(!f.value)return
let Y=y-15-48*Math.sin(p*2.1)
oval(x-22,Y,14,14,'#ffb215','#a25416',3);oval(x-22,Y,10,10,null,'#ffed75',3)
label('+'+f.value,x+12,Y,24,'#fff586')
}

function portal(t){
 shadow(0,37,47)
 let pulse=Math.sin(t*4)
 part(0,-2,1+.028*pulse,()=>{
 oval(0,0,41,44,grad(-44,88,'#fff1ff','#ef9fff','#8950d8'),'#572676',4)
 oval(0,0,34,37,grad(-36,72,'#371170','#8643eb','#69faff'),'#fff7ff',3)
 radial(3,t*2,()=>{
 c.beginPath();c.moveTo(0,-31);c.bezierCurveTo(38,-15,13,18,0,5);paint(null,'#f6dfffaf',5)
 })
 radial(8,-t*.65,i=>sparkle(0,-39,i%2?5:9,i%2?'white':'#fff898',t))
 })
 for(let a of [-1,1]){leaf(25*a,38,a*.9,.76);flower(32*a,30,.56,a<0?'#ffc0e6':'#fffde9')}
}
function honeyFace(left,t){
 if(left>=11)return face(4,12)
 for(let a of [-1,1]){
  let x=a*12
  if(!left){
   for(let d of [-1,1])line([[x-4,4-4*d],[x+4,4+4*d]],ink,3)
   continue
  }
  line([[x-5*a,-5],[x+5*a,-1]],ink,2.8)
  if(left<=5){
   line([[x+5*a,2],[x-3*a,5],[x+5*a,8]],ink,3.3)
   let y=13+4*Math.sin(t*5+a)
   oval(x+3*a,y,3.6,6,'#49caff','#277ca4',1.4)
   oval(x+2*a,y-2,1.2,2,'white')
  }else{
   oval(x,5,3.7,4.7,ink)
   oval(x-1,3,1.4,1.5,'white')
   oval(x+5*a,11,5,2.5,'#ff8982')
  }
 }
 if(left>0&&left<=5)oval(0,13,5,5+Math.sin(t*5),'#a03b37',ink,2.6)
 else{
  c.beginPath();c.moveTo(-5,14);c.quadraticCurveTo(0,7,5,14);paint(null,ink,3)
 }
}
function honey(t){
 let hit=s.bites[0]?.life||0,q=s.base/15
 shadow(0,38,44)
 part(0,0,1,()=>{
 let y=35-60*q
 box(-36,-29,72,69,21,grad(-29,69,'#fffcefda','#ffeabbc9','#fffee1'),'#8f491f',4)
 c.save();c.clip()
 box(-35,y,70,65,0,grad(y,60,'#ffed55','#ffae0d','#ea6810'))
 if(q)oval(0,y,36,6,'#ffda29','#fff8a0',3,Math.sin(t*4)*.038)
 c.restore()
 box(-32,-36,64,12,6,'#ffcd65','#8b4518',4)
 oval(0,-36,30,6,'#eb7d10','#ffea83',3)
 for(let [x,h] of [[-19,17],[-8,9],[21,23]])box(x-5,-35,10,h,5,'#ffaa0d')
 line([[-28,-10],[-28,6]],'#fff9',5)
 if(hit>.48){for(let a of [-1,1])line([[17*a,0],[10*a,4],[17*a,7]],ink,3);oval(0,10,4,5,ink)}
 else part(0,0,1.12,()=>honeyFace(s.base,t))
 flower(26,-29,.7,'#fffcdb')
 },Math.sin(t*51)*Math.max(0,hit-.39)*.35)
 for(let b of s.bites){
 let p=1-b.life/.74
 part(0,0,1,()=>{c.globalAlpha=Math.min(1,b.life*4)
 radial(7,0,()=>oval(0,-15-38*p,5,8,'#ffb418','#fff29a',2))
 label('−'+b.amount,0,-14-26*p,31,'#fff583','#a54012')})
 }
}
function critter(b,t){
 let z=b.z,a=b.d*8,hop=Math.abs(Math.sin(a)),swing=Math.sin(a),bite=Math.sin((b.bite||0)*7.48)
 let [light,body,dark]=[['#ffcbf9','#cd77ed','#732f86'],['#ffd7ba','#ff6976','#962835'],['#bcfaff','#499af8','#224589'],['#ffa3e0','#9b49c9','#52246d']][z]
 shadow(0,29,33-6*hop)
 for(let side of [-1,1]){
  oval(side*16+swing*side*7,23-7*Math.max(0,side*swing),10,7,body,dark,3,swing*.45)
 }
 part(0,-hop*(z===1?14:z===2?5:9)+6*bite,1,()=>{
 for(let side of [-1,1]){
  let x=side*18+4*Math.sin(a+.4)
  line([[side*10,-19],[x,-35]],dark,3)
  ball(x,-35,5,light,dark)
  if(z===1||z===3)oval(side*27,-1,11,20,'#edffffce',dark,2,side*(.82+.52*Math.sin(t*32)))
  if(z===2)oval(side*28,5,9,15,'#94d6ff',dark,3,side*.35)
 }
 oval(0,0,33,29,grad(-28,58,light,body,dark),dark,3.5)
 oval(3,6,26,20,grad(-14,39,'#fffcf4','#ffdfb3'),dark,2.2)
 for(let side of [-1,1]){
 let x=3+side*11
 oval(3+side*18,12,5,3,'#ff8599')
 if(b.hit>.09||Math.cos(t*3+b.max)>.994)line([[x-4,5],[x,3],[x+4,5]],ink,3)
 else {oval(x,4,5,7,'#392137');oval(x-1,1,2.5,2.6,'white');oval(x+2,7,1,1,'#ffbafa')}
 oval(side*19,-17,5,4,z===1?dark:light)
 }
 if(b.bite||b.hit>.09)oval(3,13,5,3+5*bite,'#85294b',ink,1.8)
 else {line([[-1,12],[3,15],[7,12]],'#632b35',2.7)}
 oval(-8,-21,7,3,'#ffffffbf',null,0,-.3)
 if(z===3){line([[-14,-25],[-17,-40],[-6,-33],[0,-44],[7,-33],[16,-40],[13,-25],[-14,-25]],'#a45825',4);paint('#ffdb46');ball(0,-30,4,'#ff536e','#b94628')}
 if(z===2){part(0,-19,.67,()=>sparkle(0,0,15,'#fff'))}
 },swing*.14+bite*.23)
 if(b.ice>0){oval(0,1,35,33,'#7dfcff46','#caffff',3);part(-22,17,.7,()=>frost(18),t)}
 if(b.sticky>0){for(let x of [-19,-8,16])box(x,-24,9,12+7*Math.cos(x+t*4),5,'#ffb411','#fff191',2)}
 if(b.poison>0)for(let j=0;j<3;j++)oval(24+j*5,12-(t*32+15*j)%46,5,5,'#d077fa','#751793',2)
 if(b.stun>0)for(let j of [-1,1])sparkle(21*j*Math.cos(10*t),-30+j*4,10,'#ffdd36')
 if(b.vuln>0){oval(0,4,37,26,'#ff572222','#ff8a3d',3);line([[-28,-22],[-20,-30],[-12,-22]],'#ff4d2e',4)}
 if(b.wind>0){for(let j of [-1,0,1])line([[-34,j*14],[34,j*14+Math.sin(t*30+j)*6]],'#d6fbffbb',3)}
 if(b.mark>0){oval(24,-28+Math.sin(t*7)*3,8,8,'#ffcf2e','#9e5210',2.5);oval(22,-30+Math.sin(t*7)*3,2.5,2.5,'#fff')}
}
function residue(z,t){
 if(z.life>z.duration)return
 let r=z.r*100,ice=z.k===1,hot=z.k===2||z.k===10,crater=z.k===15
 let col=ice?'#55dfff':hot?'#ff6616':crater?'#e88b35':z.k===6?'#ffae03':'#bd55ed'
 part(z.x*100,z.y*100,1,()=>{
 c.globalAlpha=Math.min(1,z.life*3)
 oval(0,0,r,r,col+'25',col+'88',3)
 radial(ice?5:hot?12:crater?7:8,.4,i=>{
 let q=(t*1.6+i*.37)%1
 part(0,-r*(.4+.46*Math.abs(Math.sin(i*8))),1,()=>{
 if(ice)return part(0,0,.6,()=>frost(16))
 if(hot){
 c.globalAlpha*=1-q*.75
 part(0,-q*18,.78+.22*Math.sin(t*14+i),()=>{
 c.beginPath();c.moveTo(0,-23);c.bezierCurveTo(-1,-10,-18,-1,-7,7);c.bezierCurveTo(8,17,16,-5,0,-23);paint('#ff6018','#ffb120',2)
 oval(0,3,5,8,'#fff479')
 })
 }else if(crater){
 line([[-10,0],[0,-9],[11,3]],'#a8521e',3)
 oval(0,-q*14,5,5,'#ffbf47','#9e4a18',1.5)
 }else{
 oval(0,0,r*.17,r*.1,col+'bb','#fff5bd',2)
 oval(3,-q*19,6-4*q,6-4*q,col,'#fff8',2)
 }
 },-.4-i*2*Math.PI/(ice?5:hot?12:crater?7:8))
 })
 })
}

function melonSmash(x,y,dx,dy,t){
 let hit=.29,q=Math.min(1,t/hit),p=Math.max(0,(t-hit)/(1-hit))
 let handX=x+Math.sign(dx)*21,handY=y+8
 let X=x+dx,Y=y+dy
 let lift=1-q*q+.25*Math.sin(p*Math.PI)
 let hx=X-38*Math.sign(dx)*lift,hy=Y-(Y<110?62:119)*lift
 if(p>0)part(X,Y,1,()=>{
  impact(11,'#bcff61',p)
  oval(0,4,95*p,43*p,null,'#fff69b',7)
  radial(7,.2,i=>sparkle(0,-33-43*p,12*(1-p),i%2?'#fff274':'#fff',p))
 })
 c.globalAlpha=Math.min(1,(1-t)*3)
 if(q<1)for(let i of [-1,0,1])line([[hx+i*26-7,hy-55],[hx+i*26,hy-6]],'#fffbb7aa',6)
 let shaft=[[handX,handY],[hx,hy]]
 line(shaft,'#523227',17);line(shaft,'#eea04c',10);line(shaft,'#ffe290',3)
 part(hx,hy,1-.4*p*p,()=>{
  if(p<.2&&p>0)c.scale(1.13,.83)
  box(-43,-29,86,51,13,grad(-29,51,'#caff87','#56c964','#14975c'),'#15482d',5)
  for(let j of [-1,1]){
   box(j*36-7,-31,14,55,6,'#ffcf4a','#774318',3)
   line([[j*19,-24],[j*14,-4],[j*19,17]],'#188549',6)
  }
  oval(0,-4,14,15,'#ff6961','#fff6ab',3)
  sparkle(0,-4,10,'#fff7be')
  box(-26,-24,51,5,3,'#edffc2')
 },-lift*.68*(Math.sign(dx)||1))
}
