const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const ctx=await b.newContext({viewport:{width:1600,height:900}});
  await ctx.setOffline(true);
  const previous=process.argv[2];assert(previous,'Pass the path to the previous five-zone release');
  const source=fs.readFileSync(previous,'utf8');
  const f='dev/before.html';
  fs.writeFileSync(f,source.replace('requestAnimationFrame(cycle);',()=>`
   init();ctrl.begin();theatre=scriptedTour();let at=0;
   while(at++<12000&&!theatre.next().done){
    advance(1/60,true);
    if(S.kills===4&&S.mode==='live'&&S.area===4&&!S.cut)break;
   }
   theatre=null;persist();window.ready=true;
  `));
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  const file=n=>url.pathToFileURL(path.resolve(n)).href;
  const key=async k=>{await page.keyboard.press(k);await page.waitForTimeout(150)};
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('wild-isle-five-r1')));
  const ready=async()=>{await page.waitForFunction(()=>!document.querySelector('#load')&&document.querySelector('canvas'));await page.waitForTimeout(360)};
  const shot=n=>page.screenshot({path:'dev/'+n+'.jpg',quality:94});
  await page.goto(file(f));await page.waitForFunction(()=>window.ready);const old=await read();
  console.log('Original save',old.kills,old.minorKills,old.area,old.gear);
  assert.equal(old.kills,4);assert.equal(old.field,undefined);if(old.gear)assert.equal(old.gear.bag.length,16);
  await page.addInitScript(()=>{
   window.started=[];let real=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer?.duration>17)window.started.push([this.buffer.duration,args[1],this.context.state]);return real.apply(this,args)};
  });
  await page.goto(file("dist/IslandHunt-Five.html"));await ready();
  let readOP=()=>page.evaluate(()=>localStorage.getItem("wild-isle-five-op01"));
  assert.equal(await readOP(),null);await page.mouse.click(795,465);await page.waitForTimeout(620);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.waitForTimeout(300);
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await page.waitForTimeout(480);
  const audio=await page.evaluate(()=>window.started);console.log('OP track',audio);
  assert.equal(audio.length,2);assert.equal(audio[0][2],'running');assert(audio[1][1]>audio[0][1]);
  await key('Escape');assert.deepEqual(await read(),old);assert.equal(await readOP(),'1');
  await key('p');await page.waitForTimeout(250);await key('Enter');assert.deepEqual(await read(),old);
  await key('Enter');let m=await read();assert.equal(m.gear.bag.length,16);assert.equal(m.field.shards,32);assert.equal(m.field.coins,24+4*(12+14+16+18)+55+65+75+85);
  for(const k of ['kills','area','day','minorKills','config','learned','talents','points','score'])assert.deepEqual(m[k],old[k],k);
  await key("g");await shot("upgrade");
  for(let i=1;i<=4;i++){await key(String(i));await key('Enter')}
  assert.deepEqual((await read()).gear.worn,[12,13,14,15]);await shot('moon');
  await key("Escape");await page.reload();await ready();await key('Enter');await key('g');await shot('returned');
  assert.deepEqual((await read()).gear.worn,[12,13,14,15]);console.log('4-zone save imported, equipped Moon gear, reloaded');
  await page.mouse.click(172,572);await page.waitForTimeout(160);
  assert.deepEqual((await read()).gear.worn,[8,9,10,11]);await key('ArrowDown');await key('z');
  assert.deepEqual((await read()).gear.worn,[12,13,14,15]);await page.mouse.click(1153,797);await page.waitForTimeout(160);
  assert.equal((await read()).gear.worn.filter(i=>i<0).length,1);
  await page.mouse.click(1153,797);await page.waitForTimeout(160);
  assert.deepEqual((await read()).gear.worn,[12,13,14,15]);
  console.log('click passed');assert.deepEqual(errors,[]);
 }finally{await b.close()}
})()



