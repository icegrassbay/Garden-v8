import fs from 'node:fs'
const read=n=>fs.readFileSync(n,'utf8')
const gameCode=['routes','game','art','draw','sound','net','ui'].map(n=>read(n+'.js')).join('\n')
const staticPage=read('page.html').replace('/*GAME*/',()=>gameCode)

// 1) Build pure static site for EdgeOne Pages & local Node server (public/ & dist-pages/, zero KV required!)
for(let dir of ['public','dist-pages'])fs.mkdirSync(dir,{recursive:true})
fs.rmSync('dist-pages/edge-functions',{recursive:true,force:true})
fs.writeFileSync('public/index.html',staticPage)
fs.writeFileSync('dist-pages/index.html',staticPage)
for(let asset of ['friends.png','garden.jpg','shot.wav','effects.wav']){
 fs.copyFileSync(asset,'public/'+asset)
 fs.copyFileSync(asset,'dist-pages/'+asset)
}

// 2) Build bundled Worker artifact (worker/index.js & dist/server/index.js)
const data=n=>fs.readFileSync(n).toString('base64')
let page=staticPage
.replace('url(./garden.jpg)','url(data:image/jpeg;base64,'+data('garden.jpg')+')')
.replace("atlas.src='./friends.png';meadow.src='./garden.jpg'", "atlas.src='data:image/png;base64,"+data('friends.png')+"';meadow.src=getComputedStyle(document.body).backgroundImage.slice(5,-2)")
.replace("let r=await fetch('./'+n+'.wav');banks[n]=await ac.decodeAudioData(await r.arrayBuffer())","let samples=n=='shot'?'"+data('shot.wav')+"':'"+data('effects.wav')+"';banks[n]=await ac.decodeAudioData(Uint8Array.from(atob(samples),x=>x.charCodeAt(0)).buffer)")
let src=read('api.js')+'\nconst PAGE='+JSON.stringify(page)+'\nconst FILES={}'
for(let d of ['dist/server','dist/.openai'])fs.mkdirSync(d,{recursive:true})
fs.writeFileSync('worker/index.js',src)
fs.writeFileSync('dist/server/index.js',src)
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
console.log('Built public/ (EdgeOne Pages) and dist/server/index.js (Worker)')
