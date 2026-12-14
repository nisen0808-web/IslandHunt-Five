// Run node dev/bonds.cjs from the project root. Exercise pure rules and real combat hooks.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=['tide-field.js','bonds.js','expedition.js','game.js'].map(n=>fs.readFileSync(n,'utf8')).join('\n');
vm.runInNewContext(src+'\n('+cases.toString()+')()',{assert,console});
if(process.argv.includes('--matrix'))vm.runInNewContext(src+'\n('+matrix.toString()+')()',{assert,console});
function cases(){
 const eq=assert.equal;
 const close=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' != '+b);
 const tick=(g,n,...held)=>{const keys=new Set(held);for(let i=0;i<n;i++)g.step(1/120,keys)};
 function fresh(form=0){
  const g=game(),s=g.s,p=s.p,b=s.beasts[0];
  g.begin();p.x=b.x-154;p.z=b.z;p.hp=70;p.ki=51;p.sp=0;
  Object.assign(b,{state:'rest',timer:50,angry:true});
  s.config.form=form;
  s.field.skills=['resonance'];
  return {g,s,p,b}
 }
 for(let i=0;i<6;i++){
  const {s,b,p}=fresh(i);
  p.cd=.78;
  s.field.flags.pearl=true;
  Bonds.strike(s,b,'L',1);eq(Bonds.info(s).ready,true);
  const title=Bonds.info(s).title;
  s.config.form=(i+1)%6;
  for(const k of ['echo','Q','ally'])Bonds.strike(s,b,k,1);
  eq(Bonds.info(s).title,title);eq(Bonds.info(s).ready,true);
  const r=Bonds.strike(s,b,i%2?'K':'J',1);
  eq(Bonds.info(s).ready,false);eq(s.bondFX.flash.form,i);
  close(p.ki,i<4?59:69);
  switch(i){
   case 0:close(r.scale,1.65);close(r.poise,1.5);break;
   case 1:close(b.scorch,3);assert(b.poison>0);break;
   case 2:close(p.cd,0);close(r.scale,1.35);break;
   case 3:close(r.poise,2);close(b.weak,2);break;
   case 4:close(b.root,1.6);break;
   case 5:close(p.hp,86);break
  }
  const ki=p.ki;
  close(Bonds.strike(s,b,'K',1).scale,1);
  close(p.ki,ki)
 }
 {
  const {s,b,p}=fresh(5);
  s.field.skills=[];Bonds.strike(s,b,'L',1);eq(Bonds.info(s).ready,false);
  s.field.skills=['resonance'];s.field.flags.pearl=true;s.mirror=true;
  p.ki=maxKi(s)-3;p.hp=HEROHP-7;
  Bonds.strike(s,b,'L',1);Bonds.strike(s,b,'J',1);
  eq(p.hp,HEROHP);eq(p.ki,maxKi(s));
  Bonds.strike(s,b,'L',1);s.mode='gear';
  Bonds.step(s,3,[b]);assert(Bonds.info(s).ready);
  s.mode='live';Bonds.step(s,2.41,[b]);assert(!Bonds.info(s).ready);
  Bonds.strike(s,b,'L',1);Bonds.reset(s);assert(!Bonds.info(s).ready)
 }
 console.log('All six resonance effects, pearl, one-shot use, pause, reset and caps OK');
 {
  const {s,b}=fresh();
  s.field.ranks={0:2,1:3,2:1,3:3};s.gear.worn=[0,1,2,3];
  const r=Bonds.strike(s,b,'J',1);
  close(r.scale,1.22);close(r.poise,1.06);close(Bonds.guard(s),.88);
  s.gear.worn=[4,-1,14,15];
  close(Bonds.strike(s,b,'J',1).scale,1);
  close(Bonds.guard(s),1);
  close(Bonds.strike(s,b,'J',1).poise,1)
 }
 {
  const {s,b}=fresh(),hits=[];
  const run=n=>{for(let j=0;j<n;j++){s.world+=1/120;Bonds.step(s,1/120,[b],(...args)=>hits.push(args))}};
  s.field.ally='tern';b.angry=false;run(245);eq(hits.length,0);
  b.angry=true;b.x=s.p.x+900;run(80);eq(hits.length,0);
  b.x=s.p.x+140;run(18);assert(s.bondFX.bird.target);
  b.hp=0;run(70);eq(hits.length,0);assert(!s.bondFX.bird.target);
  b.hp=100;b.angry=true;run(100);eq(hits.length,1);
  eq(hits[0][2],'ally');eq(hits[0][5],b);
  s.p.state='ultimate';run(600);eq(hits.length,1);
  s.p.state='idle';s.field.ally='';run(600);
  eq(hits.length,1);assert(!s.bondFX.bird)
 }
 console.log('Equipped ranks only, sea tern range, no idle aggro, dive cancellation and recall OK');
 {
  function shot(level){
   const {g,s,b,p}=fresh();
   s.gear.worn=[0,5,10,15];s.gear.bag=[...s.gear.worn];
   for(const id of s.gear.worn)s.field.ranks[id]=level;
   g.press('KeyJ');tick(g,18);
   const hp=b.hp,shield=b.shield;
   Object.assign(b,{state:'attack',move:'swipe',ox:b.x,oz:p.z,face:-1,timer:.12,mark:0});
   p.inv=0;s.freeze=0;tick(g,1);
   return [b.max-hp,b.armor-shield,70-p.hp]
  }
  const a=shot(0),b=shot(3);
  assert(a[0]>0&&b[0]>a[0]&&b[1]>a[1]&&b[2]>0&&b[2]<a[2]);
  console.log('Real combat ranks 0 -> 3 (damage, poise, received)',a,b)
 }
 {
  const {g,s,b}=fresh(3);
  g.press('KeyL');tick(g,96);
  assert(Bonds.info(s).ready);b.guard=2;
  g.press('KeyJ');tick(g,45);assert(Bonds.info(s).ready);
  g.press('KeyK');tick(g,54);assert(!Bonds.info(s).ready);
  eq(s.bondFX.flash.form,3)
 }
 {
  const {s,g,b,p}=fresh();
  s.config.vow=1;p.counter=0;
  g.press('KeyL');tick(g,50);
  eq(b.hp,b.max);assert(!Bonds.info(s).ready);
  p.counter=2;g.press('KeyL');tick(g,77);assert(Bonds.info(s).ready);
  eq(p.counter,0);g.press('KeyJ');tick(g,45);assert(!Bonds.info(s).ready);
  eq(s.bondFX.flash.form,0);
  const h=fresh(1);h.s.config.vow=2;
  h.g.press('KeyL');tick(h.g,32);eq(h.p.hp,52);assert(Bonds.info(h.s).ready)
 }
 {
  const {s,g,b,p}=fresh();
  s.field.ally='tern';s.field.allies=['tern'];
  b.history=['J','J'];b.guard=4;
  tick(g,177);eq(b.hp,b.max-21);eq(p.sp,0);eq(s.streak,0);
  eq(b.history.length,2);assert(b.guard>0);
  b.hp=1;tick(g,470);
  eq(b.state,'dead');eq(s.kills,1);assert(s.gear.bag.includes(3));
  tick(g,300);eq(s.kills,1)
 }
 console.log('Real skill, both vows, ally damage and boss reward once with guard and combo intact OK')
}
// Each encounter begins in range, with trained abilities and an open counter window.
function matrix(){
 let tested=0,fulfilled=0;
 for(let area=0;area<5;area++)for(let form=0;form<6;form++)for(let trait=0;trait<6;trait++)for(let vow=0;vow<3;vow++){
  const g=game();g.begin();
  const s=g.s,p=s.p,b=s.beasts[area];
  s.area=area;s.config={form,trait,vow};s.learned[trait]=true;
  s.field.skills=['resonance'];s.field.ally='tern';s.field.allies=['tern'];s.field.flags.pearl=true;
  s.field.ranks={0:2,5:2,10:2,15:2};s.gear.worn=[0,5,10,15];
  Object.assign(p,{x:b.x-150,z:b.z,hp:95,ki:90,counter:2});
  Object.assign(b,{state:'rest',timer:2.5,angry:true});
  const keys=new Set(['KeyJ']);
  g.press('KeyL');
  let ready=false,flashed=false;
  for(let i=0;i<330;i++){
   g.step(1/90,keys);
   ready ||= Bonds.info(s).ready;
   flashed ||= !!s.bondFX?.flash;
   assert(Number.isFinite(b.hp+b.shield+p.ki+p.hp+p.x+p.z));
   assert(p.hp>=0&&p.hp<=HEROHP&&p.ki>=0&&p.ki<=maxKi(s)&&b.hp>=0);
  }
  if(flashed)fulfilled++;
  if(!ready)throw Error('No L for '+[area,form,trait,vow].join('/'));
  if(!flashed)throw Error('No J resonance for '+[area,form,trait,vow].join('/'));
  tested++
 }
 assert.equal(tested,540);
 console.log('Simulated combat complete, ready',tested,'J resonance',fulfilled)
}
