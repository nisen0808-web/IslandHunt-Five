// Run node dev/expedition.cjs in the project root. No network, graphics or real save files.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(file,'utf8');
const main=read('main.js');
// Keep the real menu, input dispatcher, game simulation, save codec and title recovery.
// Stub the browser, rendering and sound. Deliver controller save/release events immediately.
const host=`
 let S,pl,ctrl,wall=0,handles=[],ghosts=[],shots=[],labels=[],noui,mute=false;
 const keys=new Set(),clearTerrainFX=()=>{},snapCam=()=>{},Sakuga={clear(){}},IsleAudio={play(){},start(){},update(){}};
 const screen={},addEventListener=()=>{},document={addEventListener},Intro={auto(){},active(){return false}},requestAnimationFrame=()=>{};
 const store=new Map();
 let writes=0;
 const localStorage={getItem:k=>store.get(k)??null,setItem(k,v){store.set(k,v);writes++}};
 function receive(type){
  if(type==='save')persist();
  if(type==='release'){keys.clear();transient.clear()}
 }
`;
const sources=['tide-field.js','bonds.js','expedition.js','game.js','hud.js','locker.js','council.js'].map(read);
vm.runInNewContext([...sources,host,main,'('+tests.toString()+')()'].join('\n'),{assert,console});
function tests(){
 const eq=assert.equal,deep=assert.deepEqual;
 const readSave=()=>JSON.parse(localStorage.getItem(SAVEID));
 const inventory=()=>[S.field.coins,S.field.shards,pl.bread];
 const tap=(...cmds)=>cmds.forEach(input);
 function start(data=null){
  store.clear();
  if(data)localStorage.setItem(SAVEID,JSON.stringify(data));
  saved=readSave();hasSave=validSave(saved);
  eq(hasSave,!!data);init();tap('Enter');eq(S.mode,data?.won?'victory':'live')
 }
 function reload(){
  const raw=readSave();assert(raw&&raw.field);
  start(raw);deep(S.field,raw.field);deep(S.gear,raw.gear);eq(pl.bread,raw.p.bread);
  assert(!S.bondFX)
 }
 function tick(n,...held){
  const keys=new Set(held);
  for(let i=0;i<n;i++)ctrl.step(1/120,keys)
 }
 function camp(){tap('KeyC');eq(S.mode,'camp')}
 function back(){tap('Escape');eq(S.mode,'live')}
 function order(id,ok=true){
  const before=JSON.stringify([S.field,pl.bread]),last=writes;
  eq(ctrl.camp(id).ok,ok,id);eq(writes-last,ok?1:0,'save count for '+id);
  if(ok){deep(readSave().field,S.field);eq(readSave().p.bread,pl.bread)}
  else eq(JSON.stringify([S.field,pl.bread]),before,'failed order changed state: '+id)
 }
 function use(x,z,id){
  Object.assign(pl,{x,z});eq(ctrl.available()?.id,id,'interaction at '+x+', '+z);
  tap('KeyE')
 }
 function edge(right){
  pl.x=right?EDGE:0;tick(1,right?'KeyD':'KeyA')
 }
 {
  // No edits to equipment, HP, positions or inventory. Drive the camp and the temple using keys.
  function walk(x,z){
   for(let t=0;t<1300&&S.mode==='live';t++){
    const keys=[];
    if(Math.abs(x-pl.x)>4)keys.push(x<pl.x?'KeyA':'KeyD');
    if(Math.abs(z-pl.z)>4)keys.push(z<pl.z?'KeyW':'KeyS');
    if(!keys.length)return;
    tick(1,...keys)
   }
   assert.fail('Unable to reach '+x+', '+z+' from '+pl.x+', '+pl.z)
  }
  start();tap('KeyC','ArrowDown','Enter','KeyC');eq(S.field.choices.signal,'chart');
  walk(800,0);tap('KeyL');tick(80);eq(S.minorKills,1);
  const crab=S.packs[0][1];walk(crab.x-130,crab.z);tick(139,'KeyJ');tick(58);
  eq(S.minorKills,2);camp();tap('Enter','Digit3','Enter','Escape');eq(S.field.ranks[0],1);
  tap('KeyG','Digit1','Enter','Escape');eq(S.gear.worn[0],0);
  walk(1350,-92);tap('KeyE');assert(S.sanctum);
  for(const [x,z] of [[2130,-41],[1120,12],[3160,21]]){walk(x,z);tap('KeyE')}
  eq(readSave().field.flags.pearl,true);walk(3900,0);tap('KeyE');assert(!S.sanctum&&!S.cave);
  console.log('Input only: L/J hunt, hand in, forge, equip, enter, light all lamps, leave ruins OK')
 }
 {
  // Run the existing five-zone controller tour without enabling theatre save suppression.
  start();camp();tap('Enter');
  for(let i=1;i<=4;i++)tap('ArrowDown','Enter');
  eq(Object.keys(S.field.quests).length,5);
  back();const run=scriptedTour();let frames=0;
  while(frames<15000&&!run.next().done){advance(1/60,true);frames++}
  eq(S.mode,'victory');eq(S.kills,5);eq(S.minorKills,20);
  back();camp();tap('Enter');
  // The unlocked temple information row appears between the coast and forest.
  tap('ArrowDown');for(let i=1;i<=4;i++)tap('ArrowDown','Enter');
  reload();for(const quest of Object.values(S.field.quests))eq(quest.paid,true);
  deep(inventory().slice(0,2),[24+320+375+400,20+20+20]);
  console.log('Full HP tour with tern and all five paid missions in',frames,'frames OK')
 }
 // Fast encounter fixtures: place the hunter beside a one-HP target and let J kill it.
 // No direct calls to loot, quest progress or save functions inside combat.
 function defeat(target){
  eq(S.mode,'live');
  Object.assign(pl,{state:'idle',stateTime:0,stun:0,recover:0,chain:0,x:target.x-140,z:target.z});
  Object.assign(S,{freeze:0,slow:0,showPanel:0});
  target.hp=1;eq(ctrl.monster(),target);
  const before=writes;tap('KeyJ');tick(16);
  eq(target.hp,0);eq(target.state,'dead');eq(writes,before+1);deep(readSave().field,S.field);
  if(target.minor)tick(44);
  else{tick(260);eq(S.mode,'forge');back()}
 }
 {
  start();deep(inventory(),[24,0,1]);order('supply',false);
  use(350,-99,8);eq(S.mode,'camp');const elapsed=S.elapsed;tick(240,'KeyD');eq(S.elapsed,elapsed);
  order('sell',false);order('ally',false);order('up0',false);
  tap('Digit2','ArrowDown','Enter');deep(inventory(),[6,1,1]);
  order('supply',false);order('shard',false);order('sell');order('supply');deep(inventory(),[2,0,2]);
  order('sell',false);order('unknown',false);reload();deep(inventory(),[2,0,2]);
  pl.bread=0;camp();order('rescue',false);order('chart');order('rescue',false);
  pl.bread=6;order('supply',false);eq(pl.bread,6);
  console.log('Camp distance, pause, keyboard trade, cost checks, full inventory and failed orders OK')
 }
 {
  start();use(765,-30,3);camp();
  order('up0',false); // 24 coins but no crystal.
  order('shard');order('up0',false); // A crystal but only 6 coins.
  deep(inventory(),[6,1,3]);deep(S.field.ranks,{});
  const old=readSave();
  old.field.ranks={0:99,1:2};old.field.ally='unknown';old.sanctum=true;
  start(old);deep(S.field.ranks,{});eq(S.field.ally,'');eq(S.sanctum,false);
  const original=readSave(),count=writes;
  reelStart();camp();tap('Enter');eq(S.field.ally,'tern');reelStop();
  deep(readSave(),original);eq(writes,count);
  console.log('Insufficient forge materials or coins, invalid ranks and ally, demo isolation OK')
 }
 for(const branch of ['rescue','chart']){
  const help=branch==='rescue',sequence=help?[0,2,1]:[1,0,2];
  start();use(1350,-92,undefined);assert(!S.cave);
  camp();if(!help)tap('ArrowDown');tap('Enter');
  eq(S.field.choices.signal,branch);eq(S.field.ally,help?'tern':'');
  eq(Bonds.info(S).unlocked,!help);deep(inventory(),help?[24,0,0]:[54,0,1]);
  deep(S.field.quests.shore0,{goal:2,count:0,paid:false});
  order(help?'chart':'rescue',false);order(branch,false);order('shore0',false);
  back();defeat(S.packs[0][1]);eq(S.field.quests.shore0.count,1);reload();
  defeat(S.packs[0][0]);eq(S.field.quests.shore0.count,2);
  camp();order('shore0');order('shore0',false);
  deep(inventory(),help?[88,4,0]:[118,4,1]);eq(S.field.flags.pass,true);
  deep(S.field.allies,['tern']);eq(S.field.ally,'tern');deep(S.field.skills,['resonance']);
  reload();tick(1);assert(S.bondFX.bird);
  camp();tap('Digit4','Enter');eq(S.field.ally,'');eq(readSave().field.ally,'');
  back();tick(1);assert(!S.bondFX?.bird);reload();eq(S.field.ally,'');
  camp();order('ally');eq(S.field.ally,'tern');order('shore0',false);back();
  const enter=()=>{
   use(1350,-92,9);assert(S.sanctum&&S.cave);eq(S.area,0);eq(ctrl.foes().length,0);
   eq(readSave().sanctum,true);eq(ctrl.objects().filter(o=>o.id===10).length,3)
  };
  const coast=()=>{assert(!S.sanctum&&!S.cave);eq(S.area,0);eq(pl.x,1350);eq(readSave().sanctum,false)};
  const lamp=k=>use([1120,2130,3160][k],[12,-41,21][k],10);
  const initial=inventory();
  enter();const count=writes;lamp(sequence[1]);eq(writes,count);
  eq(Expedition.next(S),sequence[0]);lamp(sequence[0]);reload();assert(S.sanctum&&S.cave);
  eq(Expedition.next(S),sequence[1]);use(278,9,11);coast();
  enter();lamp(sequence[0]);eq(Expedition.next(S),sequence[1]);lamp(sequence[1]);
  use(3900,0,11);coast();enter();eq(Expedition.next(S),sequence[2]);
  deep(inventory(),initial);lamp(sequence[2]);eq(S.field.flags.pearl,true);eq(Expedition.next(S),-1);
  reload();for(const k of sequence)lamp(k);
  deep(inventory(),[initial[0]+60,initial[1]+6,initial[2]]);
  edge(false);coast();enter();edge(true);coast();
  use(2140,-102,6);assert(S.cave&&!S.sanctum);use(2100,-45,7);eq(S.mode,'mirror');
  tap('Digit1');assert(S.mirror);edge(true);eq(S.area,1);assert(!S.sanctum&&!S.cave);
  console.log(branch,'choice, partner recall, temple order',sequence,'saved lamps, doors, edges, mirror cave OK')
 }
 {
  start();camp();order('chart');order('shore1');order('shore3');back();
  for(let i=0;i<5;i++){
   eq(S.area,i);const job='shore'+i;
   for(const k of [3,0,2,1])defeat(S.packs[i][k]);
   defeat(S.beasts[i]);
   camp();
   if(i===2||i===4){eq(S.field.quests[job],undefined);order(job)}
   const n=i?3:2;
   deep(S.field.quests[job],{goal:n,count:n,paid:false});
   const [coins,shards,bread]=inventory();order(job);
   deep(inventory(),[coins+40+20*i,shards+2+i,bread]);order(job,false);
   reload();camp();order(job,false);back();edge(true)
  }
  eq(S.area,0);eq(S.kills,5);eq(S.minorKills,20);eq(S.gear.bag.length,20);
  deep(inventory(),[54+320+375+400,20+20+20,6]);
  camp();
  for(let level=1;level<=3;level++){
   const [coins,shards,bread]=inventory();order('up0');
   deep(inventory(),[coins-level*20,shards-level,bread]);eq(S.field.ranks[0],level)
  }
  order('up0',false);order('up20',false);back();
  const dummy=enemy(0,1);eq(Bonds.strike(S,dummy,'J',1).scale,1);
  tap('KeyG','Digit1');assert(ctrl.equip(0));back();reload();
  eq(Bonds.strike(S,dummy,'J',1).scale,1.15);
  const prior=readSave();use(230,29,5);eq(S.mode,'victory');reload();tap('Enter');
  eq(S.day,2);eq(S.kills,0);eq(S.minorKills,0);deep(S.field,prior.field);deep(S.gear,prior.gear);
  reload();eq(S.day,2);camp();for(let a=0;a<5;a++)order('shore'+a,false);back();
  defeat(S.packs[0][0]);eq(S.field.coins,prior.field.coins+12);eq(S.field.quests.shore0.paid,true);
  console.log('20 minors and 5 bosses, late enrollment, payouts once, forge cost + cap and new season OK');
  const old=JSON.parse(JSON.stringify(prior));delete old.field;delete old.sanctum;
  start(old);deep(S.gear,old.gear);deep(inventory(),[24+320+375,40,6]);
  camp();order('rescue');deep(S.field.quests.shore0,{goal:2,count:2,paid:false});
  order('shore0');reload();deep(inventory(),[24+320+375+40,42,5]);
  camp();order('shore0',false);back();
  delete old.gear;start(old);eq(S.gear.bag.length,20);deep(S.gear.worn,[-1,-1,-1,-1]);
  deep(inventory(),[24+320+375,40,6]);reload();deep(inventory(),[24+320+375,40,6]);
  const wallet=inventory(); Expedition.restore(S,undefined); Expedition.restore(S,undefined); deep(inventory(),wallet);
  camp(); order('chart');order('shore0');back();reload();eq(S.field.choices.signal,'chart');eq(S.field.quests.shore0.paid,true);
  const v1=inventory();reload();deep(inventory(),v1);eq(S.field.choices.signal,'chart');eq(S.field.quests.shore0.paid,true);
  console.log('Same non-v1 input migrated twice, v1 choice and paid flag across saves OK');
  console.log('Legacy saves with and without gear, current-season compensation and repeated reload OK')
 }
 {
  start();camp();order('chart');back();
  const a=S.field.coins,b=S.field.shards;
  defeat(S.packs[0][0]);reload();
  eq(S.packs[0][0].hp,0);eq(S.field.quests.shore0.count,1);eq(S.field.coins,a+12);eq(S.field.shards,b+1);
  defeat(S.packs[0][1]);reload();camp();order('shore0');back();reload();eq(S.field.flags.pass,true);
  console.log('Exit after a single kill before opening camp: death, quest count and drops restore together OK');
  for(const [coins,shards,expected] of [[999999,0,[0,1]],[2,999999,[12,0]],[999997,0,[2,1]],[999999,999999,[0,0]]]){
   start();Object.assign(S.field,{coins,shards});defeat(S.packs[0][0]);
   deep([S.field.coins-coins,S.field.shards-shards],expected);
   deep([S.pay?.coins||0,S.pay?.shards||0],expected);reload();deep([S.field.coins-coins,S.field.shards-shards],expected)
  }
  console.log('Full coins, full shards, partial credit and both full: actual gains match popups and saves OK')
 }
}

