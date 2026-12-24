const fs=require('fs')
let all=[],seen=new Set()
function walk(){
let path=[14*Math.floor(Math.random()*8)],budget=1200
function step(i,d,turns){
if(--budget<0||path.length>47)return
if(i%14==13)return path.length>=37&&turns>=13&&path.filter(n=>n%14<7).length>=16&&path.filter(n=>n%14>=7).length>=16
let dirs=[1,-1,14,-14].map(v=>[v,Math.random()+.11*(d==v)]).sort((a,b)=>b[1]-a[1])
for(let [v] of dirs){
let j=i+v
if(j<0||j>=112||Math.abs(j%14-i%14)>1||path.includes(j)||path.some(k=>k!=i&&(Math.abs(k-j)==14||Math.abs(k-j)==1&&Math.floor(k/14)==Math.floor(j/14))))continue
path.push(j)
if(step(j,v,turns+ +(v!=d)))return true
path.pop()
}}
if(step(path[0],1,0)&&!seen.has(path.join())){seen.add(path.join());all.push(path)}
}
for(let k=0;k<20000&&all.length<140;k++)walk()
console.log(all.length,all[0])
fs.writeFileSync('routes.js','const routes='+JSON.stringify(all)+'\n')
