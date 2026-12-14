const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({console,assert});
vm.runInContext(['tide-field.js','bonds.js','expedition.js','game.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')+'\n('+coverage.toString()+')()',ctx);
function coverage(){
 const step=(g,frames=1)=>{for(let i=0;i<frames;i++)g.step(1/120,new Set())};
 const make=(idx=0,rank=0)=>{
  const g=game(),s=g.s,p=s.p;g.begin();g.press('KeyU');
  for(let i=0;i<rank;i++)assert(g.upgrade(idx));
  g.close();return {g,s,p,b:s.beasts[0]}
 };
 const near=(g)=>{Object.assign(g.s.p,{x:2775,z:7,ki:72,sp:0})};
 const cast=(idx,rank,trait=5)=>{
  const a=make(idx,rank);const {s,p,g,b}=a;
  near(g);s.packs[0][3].x=4040;s.packs[0][3].home=4040;s.learned.fill(true);s.config={form:1,vow:0,trait};
  g.press('KeyL');step(g,28);assert(b.hp<b.max);
  return {...a,dmg:b.max-b.hp,chip:b.armor-b.shield}
 };
 const approx=(x,y,e=1e-6)=>assert(Math.abs(x-y)<e, x+' != '+y);
 for(let rank of [0,1,2]){
  const k=make(1,rank);k.p.ki=0;step(k.g,120);approx(k.p.ki,5.2+2.6*rank);
  const a=cast(3,rank);assert.equal(a.dmg,Math.round(67*1.575*(1+rank*.12)));
  const dash=make(4,rank);dash.g.press('Space');approx(dash.p.cd,.84*(1-.15*rank));
  let sp=cast(5,rank).p.sp;approx(sp,12*(1+.25*rank));
  console.log('Talent rank',rank,'ki/sec',k.p.ki.toFixed(1),'L damage',a.dmg,'dash CD',dash.p.cd.toFixed(3),'SP',sp);
 }
 const pair=make();near(pair.g);pair.s.learned.fill(true);pair.g.press('KeyL');step(pair.g,28);assert.equal(pair.p.sp,34);assert.equal(pair.s.minorKills,1);assert(pair.b.hp<pair.b.max);console.log('L through boss and rear minor +34 SP confirmed');
 const plain=cast(3,0,5),bind=cast(3,0,0),ice=cast(3,0,2);
 assert(plain.b.root===0&&plain.b.weak===0&&plain.b.scorch===0);
 assert(bind.b.root>0);approx(ice.chip-plain.chip,49);
 console.log('Trait checks: unmarked / lightning duration / extra ice poise',plain.chip,bind.b.root,ice.chip-plain.chip);
 const {g,s,p}=make();let total=0;
 for(let i=0;i<zoneNames.length;i++){
  s.area=i;const pack=s.packs[i];
  assert.equal(pack.length,4);
  const positions=pack.map(m=>m.x);
  assert.equal(new Set(positions).size,4);
  assert(pack.every(m=>m.minor&&m.i===i+5&&m.hp===m.max));
  p.x=4;step(g,90);assert(pack.every((m,j)=>Math.abs(m.x-positions[j])>2&&!m.angry));
  let first=pack[0];p.x=first.x-390;p.z=first.z;
  let before=first.x;step(g,30);if(first.move==="rush")step(g,127);assert(first.angry&&first.x<before);
  console.log('area',i+1,zoneNames[i],animals[i+5],positions.join(','),'patrol x4, chase verified');
  total+=pack.length
 }
 assert.equal(total,20);
 console.log('total minors',total,'boss count',s.beasts.length);
 const a=make(),c=a.g;c.press('KeyU');c.refund();
 assert.equal(a.s.points,2);c.close();
 const mob=a.s.packs[0][0];Object.assign(mob,{state:'tell',timer:.17,full:.66,move:'swipe',face:-1,ox:a.p.x+120,oz:a.p.z,root:.65,angry:true});
 c.press('Space');assert.equal(a.s.dodges,0);
 console.log('no perfect dodge reward from a rooted enemy');
}

