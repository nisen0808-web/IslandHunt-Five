// Run with node dev/sim.cjs from the project root. No art or browser needed.
// 平衡模拟：让按键机器人按不同流派、不同熟练度去打五个首领，统计胜率、用时和掉血。
// 机器人只通过 press / step 这两个入口操作，和玩家按键走的是同一条路径。
// 用法：node dev/sim.cjs [每组场数，默认 24] [首领生命倍率，默认 1]
// 第二个参数用来试「如果把首领血量改成 N 倍会怎样」，不改游戏本身。
const fs=require('node:fs'),vm=require('node:vm');
const N=Number(process.argv[2])||24,HPX=Number(process.argv[3])||1;
const context=vm.createContext({console,N,HPX});
vm.runInContext(fs.readFileSync('game.js','utf8')+'\n('+sim.toString()+')()',context);

function sim(){
 const DT=1/120,LIMIT=300;
 // 可复现的随机数：同一组参数每次跑出来的结果一样
 const rng=seed=>()=>{seed=(seed+0x6d2b79f5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

 // 流派：系别 form、兽印 trait（-1 表示用手头最新的）、制约 vow、想穿的套装所在猎区
 const builds={
  '无装备·自由':{form:1,vow:0,set:-1},
  '雷潮四件·自由':{form:1,vow:0,set:0},
  '焰冠四件·自由':{form:1,vow:0,set:4},
  '月影四件·见切':{form:1,vow:1,set:3},
  '苔牙四件·献血':{form:1,vow:2,set:1},
 };
 // 熟练度：极限闪避成功率、完全没反应的概率
 const skills={'普通':{perfect:.25,miss:.2},'熟练':{perfect:.75,miss:.05}};

 function fight(area,day,build,skill,seed,fullKit){
  const g=game(),s=g.s,p=s.p,rand=rng(seed);
  g.begin();
  // 按正常流程走到这个首领时应有的进度：前面的兽印、天赋点、干粮
  for(let i=0;i<area;i++)s.learned[i]=true;
  if(fullKit){s.learned.fill(true)}
  let pts=fullKit?12:Math.min(12,4+3*area);
  for(const i of [5,3,5,3,4,2,1,2,4,0,1,0]){if(!pts)break;if(s.talents[i]<2){s.talents[i]++;pts--}}
  s.points=0;p.bread=3;
  const b0=build.set;
  if(b0>=0&&(fullKit||b0<=area)){s.gear.bag=[0,1,2,3].map(k=>b0*4+k);s.gear.worn=[...s.gear.bag]}
  const trait=area>0||fullKit?(fullKit?0:area-1):5;
  s.config={form:build.form,trait,vow:build.vow};
  s.day=day;s.area=area;s.kills=area;s.beasts[area]=enemy(area,day,-1,area);
  for(const m of s.packs[area]){m.hp=0;m.state='dead';m.deadTime=9}
  const boss=s.beasts[area];boss.hp=boss.max=Math.round(boss.max*HPX);
  p.x=boss.x-520;p.z=boss.z;p.ki=maxKi(s);p.hp=HEROHP;s.showPanel=0;s.notice=0;
  let t=0,lost=0,lastHp=p.hp,perfects=0,hits=0,holdK=0,plan=null,planFor=null;
  const d=defs[boss.i];
  while(t<LIMIT&&boss.hp>0&&s.mode==='live'){
   const keys=new Set(),dx=boss.x-p.x,dist=Math.abs(dx);
   // 防守：每次预警决定一次「这回按得准不准」
   if(boss.state==='tell'){
    const id=boss.turn+'/'+(boss.echo?1:0)+'/'+boss.full;
    if(planFor!==id){planFor=id;const r=rand();plan=r<skill.miss?null:r<skill.miss+skill.perfect?.2:.36+rand()*.1}
    const ground=boss.move==='slam'||boss.move==='frost'||boss.move==='eruption';
    if(plan!==null&&ground&&plan>.3){
     if(boss.timer<=.3&&p.air<=0&&p.stun<=0){g.press('KeyI',keys);plan=null}
    }else if(plan!==null&&boss.timer<=plan&&p.cd<=0&&p.state!=='dash'&&g.danger(boss,.13)){
     const before=s.dodges;g.press('Space',keys);if(s.dodges>before)perfects++;plan=null
    }
   }
   // 进攻
   const threatened=boss.state==='tell'&&boss.timer<.5||boss.state==='attack';
   if(p.state==='idle'&&p.stun<=0&&!threatened){
    if(p.hp<70&&p.bread>0&&s.spend<=0)g.press('KeyF',keys);
    const inL=dist<900;
    if(p.sp>=100&&dist<900)g.press('KeyQ',keys);
    else if(p.skillCD<=0&&inL&&(build.vow!==1||p.counter>0)&&(build.vow!==2||p.hp>60)&&p.ki>=Gear.cost(s,build.vow)+(build.vow?0:18))g.press('KeyL',keys);
    else if(dist<230+d.r){
     // 逆鳞正面、对方架「坚」、破防时用蓄力；其余用连击回气
     const wantK=p.ki>=18&&(boss.guard>0||boss.state==='break'||boss.i===4&&boss.weak<=0&&p.ki>40);
     if(wantK&&holdK<=0){g.press('KeyK',keys);holdK=.9}
    }
   }
   if(holdK>0){holdK-=DT;keys.add('KeyK')}
   else if(p.state==='idle'||p.state==='strike'){
    if(dist>150+d.r*.7){keys.add(dx>0?'KeyD':'KeyA');if(dist>420)keys.add('ShiftLeft')}
    else keys.add('KeyJ');
    const dz=boss.z-p.z;if(Math.abs(dz)>18)keys.add(dz>0?'KeyS':'KeyW')
   }
   g.step(DT,keys);t+=DT;
   if(p.hp<lastHp-.5){lost+=lastHp-p.hp;hits++}
   lastHp=p.hp
  }
  return {win:boss.hp<=0&&p.hp>0,time:t,lost,perfects,hits,left:Math.max(0,boss.hp)/boss.max}
 }

 function batch(area,day,build,skill,fullKit=false){
  let w=0,time=0,lost=0,perf=0,left=0;
  for(let i=0;i<N;i++){
   const r=fight(area,day,build,skill,1000*area+97*day+i*7919+13,fullKit);
   if(r.win){w++;time+=r.time}
   lost+=r.lost;perf+=r.perfects;left+=r.left
  }
  return {win:w/N,time:w?time/w:null,lost:lost/N,perf:perf/N,left:left/N}
 }
 const pct=v=>(v*100).toFixed(0).padStart(3)+'%',sec=v=>v===null?'  —  ':v.toFixed(1).padStart(5),num=v=>v.toFixed(0).padStart(4);

 console.log((HPX!==1?'【假设】首领生命 ×'+HPX+'。':'')+'每组 '+N+' 场。用时只统计打赢的场次；掉血是整场累计（含吃干粮回上来的部分）。\n');

 // 一、第一猎季，按正常进度打到每个首领时的表现
 console.log('## 一、第一猎季：各流派打五个首领（胜率 / 用时秒 / 掉血）');
 for(const [sn,skill] of Object.entries(skills)){
  console.log('\n'+sn+'玩家');
  console.log('流派'.padEnd(14)+animals.slice(0,5).map(a=>a.padEnd(15)).join(''));
  for(const [bn,build] of Object.entries(builds)){
   let line=bn.padEnd(14);
   for(let a=0;a<5;a++){const r=batch(a,1,build,skill);line+=(pct(r.win)+' '+sec(r.time)+' '+num(r.lost)).padEnd(17)}
   console.log(line)
  }
 }

 // 二、极限闪避的回报：同一个人、同一套装备，只改变闪避成功率
 console.log('\n## 二、极限闪避成功率对结果的影响（打夜尾妖狐，第一猎季）');
 console.log('成功率    无装备·自由              月影四件·见切');
 for(const q of [0,.25,.5,.75,1]){
  const sk={perfect:q*.95,miss:.05},a=batch(3,1,builds['无装备·自由'],sk),b=batch(3,1,builds['月影四件·见切'],sk);
  console.log(pct(q)+'     '+(pct(a.win)+' '+sec(a.time)+'s 掉血'+num(a.lost)).padEnd(26)+pct(b.win)+' '+sec(b.time)+'s 掉血'+num(b.lost)+'  每场极限闪避 '+b.perf.toFixed(1))
 }

 // 三、多周目：满天赋、全兽印、穿焰冠四件的熟练玩家，逐季打
 console.log('\n## 三、多周目成长曲线（熟练玩家，满天赋全兽印，焰冠四件）');
 console.log('猎季  '+animals.slice(0,5).map(a=>a.padEnd(17)).join(''));
 for(let day=1;day<=6;day++){
  let line=('第'+day+'季').padEnd(6);
  for(let a=0;a<5;a++){const r=batch(a,day,builds['焰冠四件·自由'],skills['熟练'],true);line+=(pct(r.win)+' '+sec(r.time)+' '+num(r.lost)).padEnd(19)}
  console.log(line)
 }
 console.log('\n## 四、多周目：普通玩家，同样的配置');
 console.log('猎季  '+animals.slice(0,5).map(a=>a.padEnd(17)).join(''));
 for(let day=1;day<=4;day++){
  let line=('第'+day+'季').padEnd(6);
  for(let a=0;a<5;a++){const r=batch(a,day,builds['焰冠四件·自由'],skills['普通'],true);line+=(pct(r.win)+' '+sec(r.time)+' '+num(r.lost)).padEnd(19)}
  console.log(line)
 }
}
