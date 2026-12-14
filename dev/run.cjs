const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),url=require('url');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--autoplay-policy=no-user-gesture-required']});try{
const test=process.argv[2]||'screen';let p=await b.newPage({viewport:{width:['film','introfilm'].includes(test)?1920:1280,height:['film','introfilm'].includes(test)?1080:720}});
let error=false;p.on('pageerror',e=>{error=true;console.log('error',e.message,e.stack?.slice(0,450));process.exitCode=1});p.on('console',m=>console.log(m.text()));
let file='dist/IslandHunt-Five.html';
if(test!=='screen'){
 let code=fs.readFileSync(file,'utf8');file='dev/'+test+'.html';
 fs.writeFileSync(file,code.replace('Intro.auto();','').replace('requestAnimationFrame(cycle);',()=>fs.readFileSync('dev/'+test+'.js','utf8')))
}
await p.context().setOffline(true);
await p.goto(url.pathToFileURL(path.resolve(file)).href);await p.waitForFunction(()=>!document.getElementById('load'),{},{timeout:18000});
console.log(await p.locator('body').innerText());const shot=async n=>{await p.waitForTimeout(150);await p.screenshot({path:'dev/'+n+'.jpg',quality:91})};
if(test==='screen'){
 await shot('intro');await p.keyboard.press('Escape');await shot('title');await p.keyboard.press('Enter');await shot('start');await p.waitForTimeout(1200);await shot('wind');await p.keyboard.press('Space');await p.keyboard.down('j');await p.waitForTimeout(960);await p.keyboard.up('j');await shot('hunt');await p.keyboard.press('n');await shot('forge');await p.keyboard.press('Escape');await p.keyboard.press('m');await shot('chart');return
}
if(['film','introfilm'].includes(test)){await require('./record.cjs')(p);return}
await p.exposeFunction("snap",(name,b)=>fs.writeFileSync("dev/"+name+".jpg",Buffer.from(b,"base64")));for(let n of process.argv.slice(3)){await p.evaluate(n=>window.pose(n),n);await shot(n)}
}finally{await b.close()}})()

