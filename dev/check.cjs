const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({assert,console});
vm.runInContext(['tide-field.js','bonds.js','expedition.js','game.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')+'\n('+tests.toString()+')()',context);
function tests(){
const fixture=()=>{let g=game();g.begin();let s=g.s,p=s.p;s.area=3;Object.assign(p,{x:2680,z:8,hp:108,ki:99,counter:4});return {g,p,s,b:s.beasts[3]}};
const run=(g,n,keys=new Set())=>{for(let i=0;i<n;i++)g.step(1/120,keys)};
let casts=0;
for(let form=0;form<6;form++)for(let trait=0;trait<6;trait++)for(let vow=0;vow<3;vow++){
 const {g,s,p,b}=fixture();s.learned.fill(true);s.config={form,trait,vow};
 g.press('KeyL');run(g,1);
 assert.equal(p.state,'skill');assert.equal(p.hp,vow===2?90:108);
 assert.equal(Math.round(p.ki),[69,99,87][vow]);if(vow===1)assert.equal(p.counter,0);
 run(g,42);assert(b.hp<b.max);assert(p.ki>=0);if(trait===1||form===5)assert(p.hp>(vow===2?90:108));
 if(trait===4)assert(b.scorch>0);if(trait===3)assert(b.weak>0);casts++
}
console.log('L casts, all form/trait/vow combinations',casts);
for(let form=0;form<6;form++){
 let {g,p,s,b}=fixture();s.config.form=form;
 p.sp=99;g.press('KeyQ');run(g,2);assert(!s.cut);
 p.sp=100;g.press('KeyQ');run(g,1);assert.equal(s.fin.form,form);assert.equal(p.sp,0);assert(s.cut>1);
 let hits=0,old=b.hp;for(let j=0;j<478;j++){g.step(1/120,new Set());if(b.hp<old)hits++;old=b.hp}
 assert.equal(hits,3);assert.equal(s.cut,0);assert.equal(p.state,'idle')
}
console.log('Q all 6 forms, 3 distinct hits, SP thresholds OK');
{
 const {g,p,s,b}=fixture();g.press('KeyU');assert.equal(s.mode,'talent');assert(g.upgrade(0)&&g.upgrade(0));assert.equal(maxKi(s),140);assert(!g.upgrade(0));assert(!g.upgrade(1));g.refund();g.refund();assert.equal(s.points,2);assert.equal(maxKi(s),100);
 g.upgrade(2);g.upgrade(2);g.close();g.press('KeyR');assert.equal(p.ki,75);assert.equal(p.ward,3);
 function hit(){Object.assign(b,{state:'tell',angry:true,timer:.001,ox:p.x+110,oz:p.z,move:'swipe',face:-1,mark:0});run(g,2)}
 hit();assert.equal(p.hp,108);assert.equal(p.ward,0);p.inv=0;hit();assert.equal(108-p.hp,Math.round(27*.91*.8));
 console.log('U upgrade / cap / refund, R absorbs first hit, passive resistance OK')
}
{
 const {g,p,s,b}=fixture();s.area=0;p.x=230;p.z=29;g.press('KeyE');assert.equal(s.mode,'live');
 s.beasts[4].hp=0;g.press('KeyE');assert.equal(s.mode,'live');
 for(let b of s.beasts)b.hp=0;g.press('KeyE');assert.equal(s.mode,'victory');g.press('Enter');assert.equal(s.day,2);
 assert(s.beasts.every(b=>b.hp>0)&&s.packs.flat().every(b=>b.hp>0));assert.equal(s.kills,0);assert.equal(s.minorKills,0);
 for(const dir of [1,-1])for(let i=0;i<5;i++){let area=s.area;p.x=dir===1?EDGE:0;run(g,1,new Set([dir===1?'KeyD':'KeyA']));assert.equal(s.area,(area+dir+5)%5)}
 console.log('raft blocks early and final-boss-only exit, NG+ and ring traversal both ways OK')
}
{
 const {g,p,s}=fixture();s.area=0;p.x=2140;p.z=-102;g.press('KeyE');assert(s.cave&&!g.alive()&&g.foes().length===0);p.x=2100;p.z=-45;g.press('KeyE');g.bargain(true);assert(s.mirror);assert.equal(maxKi(s),50);
 p.x=EDGE;run(g,1,new Set(['KeyD']));assert(!s.cave&&s.area===1);assert.equal(s.beasts[0].hp,s.beasts[0].max);
 console.log('cave entry, mirror pact and east exit OK')
}
{
 const {g,p,s,b}=fixture();p.hp=1;Object.assign(b,{state:'tell',angry:true,timer:.001,ox:p.x+110,oz:p.z,move:'swipe',face:-1,mark:0});s.packs[3][0].hp=0;run(g,2);assert.equal(s.mode,'down');g.press('Enter');assert.equal(s.mode,'live');assert.equal(p.hp,HEROHP);assert.equal(s.packs[3][0].hp,0);assert(!s.beasts[3].angry);console.log('death / retry keeps defeated minor OK')
}
}

