// Run with node dev/gear.cjs from the project root. No art or browser needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(file,'utf8');
// Include the real save codec but stop before the browser starts.
const main=read('main.js'),end=main.indexOf('try{saved=JSON.parse(localStorage.getItem');
assert(end>0,'Check save codec boundary in main.js');
const context=vm.createContext({assert,console});
vm.runInContext([read('game.js'),read('locker.js'),'let S,pl,ctrl,wall=1,handles=[];const IsleAudio={play(){}};',
 main.slice(0,end),'('+tests.toString()+')()'].join('\n'),context);
function tests(){
 const eq=assert.equal,deep=assert.deepEqual,approx=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
 const run=(g,n,...held)=>{const keys=new Set(held);for(let i=0;i<n;i++)g.step(1/120,keys)};
 const row=a=>[4*a,4*a+1,4*a+2,4*a+3];
 const all=Array.from({length:20},(_,i)=>i);
 function fixture(ids=[],area=3){
  const events=[],g=game((...e)=>events.push(e)),s=g.s,p=s.p,b=s.beasts[area];
  g.begin();s.area=area;
  if(ids.length){
   g.press('KeyG');eq(s.mode,'gear');
   for(const id of ids){assert(Gear.acquire(s,id));assert(g.equip(id))}
   g.close();s.drop=null
  }
  Object.assign(p,{x:b.x-140,z:b.z,ki:54,sp:0,hp:88});
  return {g,s,p,b,events}
 }
 function kill({g,s,p},target){
  Object.assign(p,{state:'idle',stateTime:0,stun:0,recover:0,x:target.x-140,z:target.z});
  Object.assign(s,{drop:null,freeze:0,slow:0,showPanel:0});
  target.hp=1;eq(g.monster(),target);g.press('KeyJ');run(g,15);
  eq(target.state,'dead');eq(target.hp,0)
 }
 function save({g,s,p}){
  S=s;pl=p;ctrl=g;persist();assert(validSave(saved));
  return JSON.parse(JSON.stringify(saved))
 }
 function load(data){
  saved=data;const fresh=fixture([],0);
  S=fresh.s;pl=fresh.p;ctrl=fresh.g;assert(restore());return fresh
 }
 eq(Gear.items.length,20);
 deep(Gear.items.map(it=>it.id),all);
 for(const it of Gear.items){eq(it.area,Math.floor(it.id/4));eq(it.slot,it.id%4);assert(it.desc&&it.name&&it.source)}
 {
  // Entire first hunt through inputs, no position, HP, energy or inventory edits.
  const g=game(type=>{if(type==='save')persist()}),s=g.s,p=s.p;
  S=s;pl=p;ctrl=g;g.press('Enter');
  function walkTo(x,z){
   for(let i=0;i<500&&p.x<x-4;i++){
    const keys=['KeyD'];
    if(Math.abs(z-p.z)>4)keys.push(z<p.z?'KeyW':'KeyS');
    run(g,1,...keys)
   }
  }
  walkTo(800,0);g.press('KeyL');run(g,80);eq(s.minorKills,1);
  for(const b of s.packs[0].slice(1,3)){walkTo(b.x-130,b.z);run(g,139,'KeyJ')}
  run(g,34);eq(s.minorKills,3);eq(p.sp,100);deep(saved.gear.bag,[0,1,2]);
  walkTo(2870,7);g.press('KeyQ');run(g,375);eq(s.beasts[0].state,'break');
  g.press('KeyK');run(g,104,'KeyK');run(g,82);
  // 首领血量上调后，一轮必杀加重拳打不完：继续只用按键打到击倒。
  // 连击输出；对方架「坚」或破防时改用蓄力；预警末段闪避。
  for(let i=0,hold=0,b=s.beasts[0];i<12000&&s.kills<1;i++){
   const keys=[],dx=b.x-p.x;
   if(hold>0){hold--;keys.push('KeyK')}
   else if(p.state==='idle'&&p.ki>=18&&(b.guard>0||b.state==='break')&&Math.abs(dx)<300){g.press('KeyK');hold=104;keys.push('KeyK')}
   else{keys.push('KeyJ');if(Math.abs(dx)>210)keys.push(dx>0?'KeyD':'KeyA')}
   if(b.state==='tell'&&b.timer<=.2&&g.danger(b,.13))g.press('Space',new Set(keys));
   run(g,1,...keys);eq(s.mode,'live')
  }
  eq(s.kills,1);deep(saved.gear.bag,row(0));
  g.press('KeyG');Locker.open();
  for(let n=1;n<=4;n++){Locker.key('Digit'+n);Locker.key('Enter')}
  deep(saved.gear.worn,row(0));assert(Gear.set(load(saved).s,0,4));
  console.log('First area input-only L/J/Q/K hunt, gear menu and autosave OK')
 }
 {
  const f=fixture([],0),{s,g,p,events}=f;
  for(let a=0;a<5;a++){
   s.area=a;
   // Kill out of spawn order to verify rewards use defeat count, not slot.
   for(const [n,k] of [2,0,3,1].entries()){
    kill(f,s.packs[a][k]);eq(s.drop?.id,n<3?4*a+n:undefined);
    deep(s.gear.bag,all.slice(0,4*a+Math.min(3,n+1)))
   }
   kill(f,s.beasts[a]);eq(s.drop.id,4*a+3);assert(s.learned[a])
  }
  eq(s.kills,5);eq(s.minorKills,20);deep(s.gear.bag,all);deep(s.gear.fresh,all);
  eq(events.filter(e=>e[0]==='save').length,25);
  const legacy=save(f);delete legacy.gear;
  const old=load(legacy);deep(old.s.gear.bag,all);deep(old.s.gear.fresh,all);
  assert(!old.s.drop);deep(old.s.gear.worn,[-1,-1,-1,-1]);
  g.press('KeyG');for(const id of [0,1,10,11])assert(g.equip(id));g.close();
  const before=save(f).gear;
  Object.assign(p,{x:230,z:29,state:'idle'});Object.assign(s,{area:0,showPanel:0});
  g.press('KeyE');eq(s.mode,'victory');g.press('Enter');eq(s.day,2);
  eq(s.drop,null);eq(p.ki,120);deep(s.gear,before);deep(load(save(f)).s.gear,before);
  kill(f,s.packs[0][1]);eq(s.drop,null);deep(s.gear,before);
  console.log('20 minors, 5 bosses, legacy migration, 2+2 gear and new season OK')
 }
 for(const full of [false,true]){
  const f=fixture([],0),{g,s,p}=f,o=s.items[0].find(o=>o.id===3);
  Object.assign(p,{x:o.x,z:o.z,bread:full?6:1});g.press('KeyE');
  deep(s.gear.bag,[0]);eq(s.drop.id,0);eq(p.bread,full?6:3);
  if(full){eq(o.done,false);p.bread=4;g.press('KeyE');eq(p.bread,6)}
  assert(o.done);const data=save(f);delete data.gear;deep(load(data).s.gear.bag,[0]);
  kill(f,s.packs[0][0]);eq(s.drop,null);deep(s.gear.bag,[0]);
  kill(f,s.packs[0][1]);eq(s.drop.id,1);deep(s.gear.bag,[0,1])
 }
 {
  const f=fixture([],0),{g,s,p}=f;
  assert(Gear.acquire(s,0));assert(!g.equip(0));assert(!Gear.acquire(s,0));
  g.press('KeyG');const time=s.elapsed;run(g,120);eq(s.elapsed,time);
  for(const args of [[1],[0,1],[0,-1],[0,4],[-2],[20],['0'],[1.3],[null]])assert(!g.equip(...args));
  g.seen(0);deep(s.gear.fresh,[]);
  for(const id of [1,4,10,11])assert(Gear.acquire(s,id));
  for(const id of [0,1,10,11])assert(g.equip(id));
  assert(Gear.set(s,0)&&Gear.set(s,2)&&!Gear.set(s,0,4));assert(!g.equip(11));
  assert(g.equip(4));assert(!Gear.set(s,0));deep(s.gear.worn,[4,1,10,11]);
  g.close();g.press('KeyU');assert(g.upgrade(0)&&g.upgrade(0));g.close();
  p.ki=maxKi(s);eq(p.ki,160);
  const raw=save(f),fresh=load(raw);eq(fresh.p.ki,160);eq(fresh.s.talents[0],2);deep(fresh.s.gear,s.gear);
  fresh.s.mirror=true;const mirror=load(save(fresh));eq(mirror.p.ki,80);
  mirror.g.press('KeyG');assert(mirror.g.equip(-1,3));eq(mirror.p.ki,70);mirror.g.close();
  mirror.g.press('KeyU');mirror.g.refund();eq(mirror.p.ki,50);eq(mirror.s.points,2);
  const bad={bag:[0,0,null,2,12,42,-5,'1',2.6],fresh:[0,0,15],worn:[0,2,2,3]};
  deep(Gear.restore(s,bad),{bag:[0,2,12],fresh:[0],worn:[0,-1,2,-1]});
  s.learned[3]=true;Gear.restore(s,undefined);deep(s.gear.bag,[15]);
  console.log('Coast bag, inventory validation, mirror, talents and real save/load OK')
 }
 {
  const f=fixture([],0);save(f);
  Gear.acquire(S,0);ctrl.press('KeyG');Locker.open();deep(S.gear.fresh,[]);
  Locker.key('Enter');eq(S.gear.worn[0],0);
  Locker.key('ArrowDown');Locker.key('Enter');eq(S.gear.worn[0],0);
  Locker.key('ArrowUp');Locker.key('Space');eq(S.gear.worn[0],-1);
  Locker.key('Escape');eq(S.mode,'live')
 }
 {
  const f=fixture([],0);save(f);
  for(let i=0;i<16;i++)Gear.acquire(S,i);
  eq(ctrl.wearSet(1),false);ctrl.press('KeyG');Locker.open();
  for(let k=1;k<=4;k++){Locker.key('Digit'+k);Locker.key('Enter')}
  deep(S.gear.worn,row(3));eq(ctrl.wearSet(4),false);
  Locker.key('ArrowUp');Locker.key('KeyZ');deep(S.gear.worn,row(2));
  assert(!S.gear.fresh.some(n=>row(2).includes(n)));
  eq(ctrl.wearSet(2),false);eq(ctrl.wearSet(-1),false);
  console.log('Slot changes stay in the same set, complete suits use one action')
 }
 // Compare actual player actions to a baseline with identical targets and no gear.
 function attack(ids=[],key='J',opts={}){
  const f=fixture(ids),{p,s,g}=f,b=opts.minor?s.packs[3][0]:f.b;
  Object.assign(p,{x:b.x-140,z:b.z,sp:key==='Q'?100:0});
  Object.assign(b,{state:'rest',angry:true,timer:8,face:opts.rear?1:-1});
  if(opts.kick)Object.assign(p,{combo:1,recover:.5});
  if(opts.break)b.shield=1;
  g.press('Key'+key);
  if(key==='K'&&!opts.short)run(g,103,'KeyK');
  run(g,{J:opts.kick?22:15,K:opts.short?41:25,L:28,Q:183}[key]);
  assert(b.hp<b.max,key+' did not connect');
  return {...f,b,damage:b.max-b.hp,chip:b.armor-b.shield}
 }
 function swipe(ids=[],hp=100,action=''){
  const f=fixture(ids),{p,g,b}=f;
  Object.assign(b,{state:'tell',angry:true,timer:.001,ox:p.x+110,oz:p.z,move:'swipe',face:-1,mark:0});
  p.hp=hp;p.skillCD=3;
  if(action)g.press(action);
  if(action!=='Space')run(g,2);
  return {...f,loss:hp-p.hp}
 }
 function walk(ids=[]){
  const {g,p}=fixture(ids,0);p.x=200;run(g,60,'KeyD');return {dx:p.x-200,food:88-p.food}
 }
 const j=attack(),k=attack([],'K'),q=attack([],'Q'),hurt=swipe(),move=walk();
 const D=hurt.b.dmg; // 首领伤害现在取决于第几个打，不再写死
 eq(j.damage,16);eq(attack([0]).damage,18);eq(hurt.loss,Math.round(D*.91));eq(swipe([1]).loss,Math.round(D*.92*.91));
 approx(walk([2]).dx,move.dx*1.09);approx(attack([3]).p.sp,j.p.sp*1.15);
 eq(k.damage,85);eq(attack([4],'K').damage,99);eq(swipe([5]).loss,Math.round(D*.88*.91));
 approx(walk([6]).food,move.food*.68);
 for(const [ids,healing] of [[[],49],[[7],72]]){
  const {p,g}=fixture(ids);g.press('KeyF');eq(p.hp,88+healing)
 }
 approx(attack([8]).chip,j.chip*1.2);
 for(const [ids,duration,cd] of [[[],3,9],[[9],5,9],[[13],3,7]]){
  const {g,p}=fixture(ids);g.press('KeyR');eq(p.ward,duration);eq(p.wardCD,cd)
 }
 for(const [ids,cd,inv] of [[[],.84,.386],[[10],.84*.88,.386],[[14],.84,.466]]){
  const {g,p}=fixture(ids);g.press('Space');approx(p.cd,cd);approx(p.inv,inv)
 }
 eq(maxKi(fixture([11]).s),120);
 eq(attack([12]).damage,j.damage);eq(attack([12],'J',{rear:true}).damage,20);
 approx(attack([],'L').p.ki-attack([15],'L').p.ki,-4);
 eq(attack([16],'K').damage,104);eq(swipe([17],82).loss,Math.round(D*.77*.91));eq(swipe([17],83).loss,hurt.loss);
 approx(walk([18]).dx,move.dx*1.13);
 eq(q.damage,59);eq(attack([19],'Q').damage,71);
 console.log('20 single-item effects verified with combat and movement controls');
 approx(attack([1,2]).p.ki-j.p.ki,4);
 const kick=attack(row(0),'J',{kick:true}),ordinary=attack([0,1,2],'J',{kick:true});
 eq(ordinary.damage,32);eq(kick.damage,54);assert(kick.b.root>0&&ordinary.b.root===0);
 for(const ids of [[5],[5,6]]){
  const f=fixture(ids);kill(f,f.s.packs[3][0]);eq(f.p.hp,ids.length===2?100:88)
 }
 const block=swipe([4,5,6],100,'KeyR'),heal=swipe(row(1),100,'KeyR');
 eq(block.loss,0);eq(heal.loss,-18);approx(heal.p.ki-block.p.ki,24);
 approx(attack([9,10]).chip,j.chip*1.2);approx(attack(row(2)).chip,j.chip*1.4);
 const frost=attack(row(2),'J',{break:true}),basic=attack([8,9,10],'J',{break:true});
 eq(frost.b.state,'break');assert(frost.b.root>.9);assert(frost.b.weak-basic.b.weak>.99);
 run(frost.g,370);run(basic.g,370);eq(frost.b.state,'break');assert(basic.b.state!=='break');
 for(const [ids,gain,ki] of [[[],24,78],[[12,13],42,78],[row(3),42,100]]){
  const {p}=swipe(ids,100,'Space');eq(p.sp,gain);eq(p.ki,ki)
 }
 eq(attack([17,18]).damage,18);eq(attack([17,18],'J',{minor:true}).damage,j.damage);
 const burn=attack(row(4),'K');
 assert(burn.b.scorch>4.9);eq(attack(row(4),'K',{short:true}).b.scorch,0);eq(attack([16,17,18],'K').b.scorch,0);
 const hp=burn.b.hp;run(burn.g,70);eq(hp-burn.b.hp,10);
 console.log('5 two-piece and 5 four-piece effects verified')
}

