// Run with node dev/feel.cjs from the project root. No art or browser needed.
// 手感相关：空中下踢、取消后摇、输入缓冲。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({assert,console});
vm.runInContext(fs.readFileSync('game.js','utf8')+'\n('+tests.toString()+')()',context);
function tests(){
 const DT=1/120,none=new Set();
 function setup(){
  const g=game();g.begin();
  const s=g.s,p=s.p,b=g.foes()[1];
  // 把一只小兽钉在主角面前，免得它走动或出招干扰计时
  p.x=b.x-150;p.z=b.z;p.face=1;b.root=30;b.shield=1e9;s.showPanel=0;
  return {g,s,p,b}
 }
 const run=(g,sec,keys=none)=>{for(let i=0;i<Math.round(sec/DT);i++)g.step(DT,keys)};

 // 1. 空中下踢：伤害 34，落地后状态复位
 {
  const {g,s,p,b}=setup(),hp=b.hp;
  g.press('KeyI');run(g,.14);assert(p.air>55,'jump should be airborne');
  g.press('KeyJ');run(g,.02);assert.equal(p.state,'strike');assert.equal(p.dive,1);
  run(g,.6);
  assert.equal(hp-b.hp,34,'dive kick damage');
  assert.equal(p.state,'idle');assert.equal(p.dive,0);assert.equal(p.air,0);
  console.log('dive kick: 34 damage, lands and resets OK');
 }
 // 2. 下踢不算三连踢第三段：雷潮四件不引雷
 {
  const {g,s,p,b}=setup(),hp=b.hp;
  s.gear.bag=[0,1,2,3];s.gear.worn=[0,1,2,3];
  g.press('KeyI');run(g,.14);g.press('KeyJ');run(g,.6);
  assert.equal(hp-b.hp,Math.round(34*1.12),'only the glove bonus applies');
  console.log('dive kick does not trigger the four-piece lightning OK');
 }
 // 3. 取消后摇：连击出手后缓冲的 L 直接接上，比等收招快
 {
  const {g,s,p,b}=setup();
  g.press('KeyJ');run(g,.12);assert.equal(p.state,'strike');assert.equal(p.hit,1);
  // 命中有 0.029 秒顿帧，所以多给几帧；不取消的话此刻仍在收招
  g.press('KeyL');run(g,.08);
  assert.equal(p.state,'skill','L should cancel the punch recovery');
  console.log('J → L cancels the punch recovery OK');
 }
 // 4. 放不出来就不取消：技能冷却中，连击照常收招
 {
  const {g,s,p,b}=setup();
  p.skillCD=3;
  g.press('KeyJ');run(g,.12);g.press('KeyL');run(g,.06);
  assert.equal(p.state,'strike','no free cancel while the skill is on cooldown');
  console.log('no cancel while the skill is on cooldown OK');
 }
 // 5. 气不够时 K 不取消；气够时在踢击出手后取消进蓄力
 {
  let {g,s,p,b}=setup();
  p.combo=1;p.recover=.5;g.press('KeyJ');run(g,.02);assert.equal(p.combo,2);
  run(g,.2);p.ki=5;g.press('KeyK');run(g,.04); // 命中会回气，所以临按键前再把气压低
  assert.equal(p.state,'strike','no cancel without ki');
  ({g,s,p,b}=setup());
  p.combo=1;p.recover=.5;g.press('KeyJ');run(g,.22);
  g.press('KeyK');run(g,.07,new Set(['KeyK']));
  assert.equal(p.state,'charge','K should cancel the kick recovery');
  console.log('kick → K cancel needs 18 ki OK');
 }
 // 6. 输入缓冲 0.3 秒：收招前 0.28 秒按下的 L 仍然生效
 {
  const {g,s,p,b}=setup();
  p.skillCD=.2;
  g.press('KeyJ');run(g,.02);g.press('KeyL');run(g,.26);
  assert.equal(p.state,'skill','buffered L fires once the cooldown ends');
  console.log('0.3s input buffer OK');
 }
}
