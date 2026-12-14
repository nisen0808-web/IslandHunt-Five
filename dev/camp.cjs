// Play the assembled public file in a fresh offline browser context.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  for(const route of ['chart','rescue']){
   const ctx=await b.newContext({viewport:{width:1600,height:900}});await ctx.setOffline(true);
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   const key=async k=>{await p.keyboard.press(k);await p.waitForTimeout(140)};
   const ready=()=>p.waitForFunction(()=>document.querySelector('#screen')&&!document.querySelector('#load'));
   const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('wild-isle-five-r1')));
   await p.goto(pathToFileURL(path.resolve('dist/IslandHunt-Five.html')).href);await ready();
   await key('Escape');await key('Enter');await key('c');
   if(route==='chart')await key('ArrowDown');
   else await p.screenshot({path:'dev/camp.jpg',quality:93});
   await p.mouse.click(930,805);await p.waitForTimeout(200);
   const a=await read();assert.equal(a.field.choices.signal,route);
   assert.equal(a.field.ally,route==='rescue'?'tern':'');
   assert.equal(a.p.bread,route==='rescue'?0:1);
   await key('2');await key('Enter');let x=await read();
   assert.equal(x.p.bread,a.p.bread+1);assert.equal(x.field.coins,a.field.coins-12);
   await key('3');await key('4');await key('1');await key('Escape');await p.reload();await ready();
   await key('Enter');await key('c');await key('2');await key('ArrowDown');await key('Enter');
   let y=await read();assert.equal(y.field.choices.signal,route);
   assert.equal(y.field.shards,route==='chart'?1:0);
   assert.equal(y.field.coins,route==='chart'?24:12);
   assert.deepEqual(errors,[]);
   console.log('Camp HTML, mouse selection, tabs, purchases and reload OK:',route);await ctx.close()
  }
 }finally{await b.close()}
})()
