const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path'),url=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
 const ctx=await b.newContext({viewport:{width:1600,height:900},acceptDownloads:true});
 await ctx.setOffline(true);
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const source=fs.readFileSync("dist/IslandHunt-Five.html","utf8");
 await page.goto(url.pathToFileURL(path.resolve('dist/IslandHunt-Five.html')).href);
 const ready=async frame=>{await frame.waitForFunction(()=>!document.querySelector('#load')&&document.querySelector('canvas'),null,{timeout:10000});await page.waitForTimeout(200)};
 await ready(page);
 await page.mouse.click(780,480);await key('Escape');await key('p');await key('NumpadEnter');
 assert.equal(await page.evaluate(()=>localStorage.getItem('wild-isle-five-r1')),null);
 let [dl]=await Promise.all([page.waitForEvent('download',{timeout:5000}),page.keyboard.press('o')]);
 let saved=fs.readFileSync(await dl.path(),'utf8');assert.equal(saved.replaceAll('\r','')===source.replaceAll('\r',''),true);
 console.log('O byte comparison (ignoring line endings) passed');
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('wild-isle-five-r1')));
 async function key(k){await page.keyboard.press(k);await page.waitForTimeout(160)}
 await key('Enter');await key('u');await key('6');await key('4');await key('Escape');await key('n');await key('ArrowRight');await key('Enter');
 let q=await read();assert.equal(q.points,0);assert.equal(q.talents[3],1);assert.equal(q.talents[5],1);assert.equal(q.config.form,2);
 await page.reload();await ready(page);await key('Enter');await key('Escape');await key('Home');
 q=await read();assert.equal(q.points,0);assert.equal(q.config.form,2);
 const before=JSON.stringify(q);await key('t');await page.waitForTimeout(3000);await key('Escape');assert.equal(JSON.stringify(await read()),before);
 console.log('keyboard U/N, reload, home, no demo overwrite passed');
 const half=fs.readFileSync('dev/compact.html','utf8');
 await page.setContent('<body style="margin:0"><iframe style="width:100%;height:100%;border:0" sandbox="allow-scripts"></iframe></body>');
 await page.locator('iframe').evaluate((el,src)=>el.srcdoc=src,half);
 await page.waitForTimeout(750);let frame=page.frames()[1];await ready(frame);
 await page.mouse.click(1435,866);await page.mouse.click(202,780);await key('m');await page.screenshot({path:'dev/sandbox.jpg'});
 console.log('sandbox iframe loaded, pointer click and map, pageerrors',errors);assert.equal(errors.length,0);
}finally{await b.close()}})()

