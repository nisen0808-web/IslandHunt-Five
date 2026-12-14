// The expedition is content. Only the TideField module owns the transaction rules.
const Expedition=(()=>{
 const F=TideField, id=i=>'shore'+i;
 const jobs=['失散的信鸟','林中回声','雪线的脚印','月下的翅影','熔岩蜕鳞'];
 const payout=i=>({coins:40+20*i,shards:2+i,...(!i?{skills:['resonance'],allies:['tern'],flags:{pass:true}}:{})});
 const gifts=(s,i,minor)=>minor?{coins:12+2*i,shards:1}:{coins:55+10*i,shards:4};
 function init(){
  return F.trade(F.restore(),{},{coins:24}).state
 }
 function restore(s,raw){
  s.field=raw?.v===1?F.restore(raw):init();
  const f=s.field;
  for(const k of Object.keys(f.ranks))if(!s.gear.bag.includes(+k)||f.ranks[k]>3)delete f.ranks[k];
  if(raw?.v!==1)for(let i=0;i<5;i++){
   for(const b of s.packs[i])if(b.hp===0)s.field=F.trade(s.field,{},gifts(s,i,true)).state;
   if(s.beasts[i].hp===0)s.field=F.trade(s.field,{},gifts(s,i,false)).state;
  }
  s.sanctum=!!(s.cave&&s.sanctum&&s.field.flags.pass&&s.area===0)
 }
 function drop(s,b){
  const a=b.minor?b.i-5:b.i;
  if(!Number.isInteger(a)||a<0||a>=5)return;
  const loot=gifts(s,a,b.minor);
  // A full wallet must not throw away material drops (or advertise phantom receipts).
  for(const k of ['coins','shards'])loot[k]=Math.min(loot[k],999999-s.field[k]);
  const r=F.trade(s.field,{},loot);
  if(r.ok)s.field=r.state;
  if(b.minor)s.field=F.progress(s.field,id(a)).state;
  s.pay=r.ok&&(loot.coins||loot.shards)?{...loot,t:2.4}:null
 }
 function take(s,index){
  const f=s.field,tag=id(index);
  if(!f.choices.signal||f.quests[tag])return f;
  const n=s.packs[index].filter(b=>b.hp===0).length;
  const enrolled=F.accept(f,tag,index?3:2).state;
  return n?F.progress(enrolled,tag,n).state:enrolled
 }
 function objects(s){
  if(s.sanctum)return [{id:11,x:278,z:9},{id:11,x:3900,z:0},...[1120,2130,3160].map((x,i)=>({id:10,x,key:i,z:[12,-41,21][i]}))];
  if(s.area!==0)return [];
  const list=[{id:8,x:350,z:-99}];
  if(s.field.flags.pass)list.push({id:9,x:1350,z:-92});
  return list
 }
 const steps=s=>s.field.choices.signal==='rescue'?[0,2,1]:[1,0,2];
 const lit=s=>[0,1,2].filter(i=>s.field.flags['lamp'+i]).length;
 const next=s=>steps(s)[lit(s)]??-1;
 function light(s,k){
  if(!s.sanctum||!s.field.flags.pass||s.field.flags.pearl)return {ok:false,message:'三灯已明　·　潮珠与你同在'};
  const i=next(s),goal=['西','中','东'];
  if(k!==i)return {ok:false,message:'光正指向'+goal[i]+'面的石灯　·　靠近金光按 E'};
  const done=lit(s)===2;
  const r=F.trade(s.field,{},done?{flags:{['lamp'+i]:true,pearl:true},coins:60,shards:6}:{flags:{['lamp'+i]:true}});
  if(r.ok)s.field=r.state;
  return {ok:r.ok,message:!r.ok?'先用掉一部分库存再来':done?'获得潮珠　·　共鸣回气 +8　·　猎币 +60　晶片 +6':'石灯 '+lit(s)+' / 3　·　去往'+goal[next(s)]+'面的金光'}
 }
 function view(s){
  const f=s.field,signal=f.choices.signal,ready=!!signal,partner=f.allies.includes('tern'),bird=f.ally==='tern',res=f.skills.includes('resonance');
  const jobsList=[],shop=[],forge=[],bond=[];
  const row=(id,title,sub,tag,enabled,action,detail,icon=-1)=>({id,title,sub,tag,enabled,action,detail,icon});
  let quote='风暴一过，我的海燕就飞不动了。你肯分它一口干粮吗？';
  if(!signal){
   jobsList.push(row('rescue','分给海燕一份干粮','招募海燕「青翎」 · 立即出战','干粮 ×1',s.p.bread>0,'喂给它','青翎会俯冲追击已警觉的魔兽。完成海岸委托再学共鸣。两条路线只能选一条。'));
   jobsList.push(row('chart','先学念，出海找信标','解锁六系共鸣 · 预支 30 猎币','免费',true,'学共鸣','用 L 命中后，2.4 秒内接 J 或 K 打出共鸣。完成海岸委托后可以招募青翎。两条路线只能选一条。'));
  }else{
   quote=f.flags.pearl?'潮珠选中了你。下次打出共鸣时，注意看你的气。':f.flags.pass?'听见石灯响了吗？在海岸营火右边，越过第一只椰甲蟹，沿水边找那道金色的门。':signal==='rescue'?'青翎认得你的气味了。只要附近的魔兽盯上你，它就会俯冲追击。':'先用念技打中它，再用拳头追上去。每个系的共鸣都不一样。';
   for(let a=0;a<5;a++){
    const q=f.quests[id(a)],paid=q?.paid,complete=q&&q.count===q.goal;
    const prize=payout(a),note=q?paid?'已交付':complete?'可交付':q.count+' / '+q.goal:'可接取';
    const need=a?3:2;
    jobsList.push(row(id(a),jobs[a],zoneNames[a]+' · 击败 '+need+' 只'+animals[5+a],note,!paid&&(!q||complete),!q?'接受委托':paid?'已领取':complete?'领取报酬':'进行中',
     a?'报酬为 '+prize.coins+' 猎币、'+prize.shards+' 晶片。接取时计入本季已击倒的目标，前往相应猎区完成。':'报酬为 40 猎币、2 晶片、潮下遗址入口，补齐青翎和六系共鸣。接取前的本季猎获也算。'))
   }
   if(f.flags.pass)jobsList.splice(1,0,row('ruins','潮下遗址','遇难海岸 · 第一只椰甲蟹与第二只之间',f.flags.pearl?'已取得潮珠':lit(s)+' / 3',false,'实地探索','到海岸水边的金色石门按 E。依次点亮三座石灯，获得潮珠，之后每次共鸣额外回 8 气。'))
  }
  shop.push(row('supply','航海干粮','随身 '+s.p.bread+' / 6 · 恢复生命和饱食','12 猎币',f.coins>=12&&s.p.bread<6,'购买','按 F 食用。干粮上限为 6 份，休息和喂食海燕也会消耗干粮。'));
  shop.push(row('shard','魔兽晶片','从商队换取 1 枚强化素材','18 猎币',f.coins>=18,'购买','每只小兽额外掉落 1 枚晶片，首领掉落 4 枚，可用于强化已收集的装备。'));
  shop.push(row('sell','出售晶片','交给商队 1 枚晶片 · 收入 8 猎币','1 晶片',f.shards>0,'出售','晶片也可以留给锻造师，用来强化不同部位的猎装。'));
  let bag=[...new Set([...s.gear.worn.filter(i=>i>=0),...s.gear.bag])];
  for(const k of bag){
   const i=k%4,n=f.ranks[k]||0,a=n+1,m=price(n),step=[5,4,6,4][i];
   const effect=['攻击','减伤','削韧','攻击'][i];
   forge.push(row('up'+k,Gear.items[k].name+'  +'+n,(s.gear.worn[i]===k?'穿戴中':'在背包')+'  ·  '+effect+' +'+n*step+'%',n===3?'已满阶':m.coins+'币 '+m.shards+'晶片',n<3&&f.coins>=m.coins&&f.shards>=m.shards,n===3?'满阶':'强化',
    n===3?'已达最高阶。穿戴后生效，卸下或换季会保留强化。':'消耗 '+m.coins+' 猎币和 '+m.shards+' 晶片，'+effect+'加成提升至 '+(step*a)+'%。强化只跟随这件装备。',k))
  }
  if(!forge.length)forge.push(row('none','还没有可强化的装备','走近海岸背包，按 E 拾取护手','未解锁',false,'等待装备','小兽掉落护手、猎装与猎靴，击败首领可以拿到吊坠。',0));
  const info=Bonds.info(s);
  bond.push(row('ally','青翎  ·  海燕','警觉目标进入范围时，自动俯冲追击',bird?'并肩作战':partner?'待命':'未结伴',partner,bird?'召回':'出战',partner?'俯冲造成伤害并削韧，不会主动惊动远处魔兽。可随时召回。':'选择喂海燕，或完成失散的信鸟委托即可结伴。'));
  bond.push(row('res',info.title+'  ·  '+forms[s.config.form],'念技 L 命中，2.4 秒内用 J 或 K 追击',res?'已习得':'未习得',false,'自动触发',res?info.desc+'。按 N 切换系别时，共鸣也会改变。':'选择先学念，或完成海岸委托即可解锁六种共鸣。'));
  bond.push(row('pearl','遗物  ·  潮珠','每次共鸣成功，额外回复 8 气',f.flags.pearl?'已激活':'未获得',false,'被动生效','在潮下遗址找到三座石灯，追随金色光芒，按 E 点亮。'));
  return {speaker:'绘图师  ·  澪',quote,coins:f.coins,shards:f.shards,area:s.sanctum?'潮下遗址':s.cave?'水镜洞庭':zoneNames[s.area],heading:'猎人营地',focus:0,
   tabs:[{name:'委托',title:ready?'猎区委托簿':'海燕捎来的信',desc:ready?'可同时接受多份委托，完成后按 C 交付。':'选择一条路线。完成第一份委托后可以补齐另一项能力。',rows:jobsList},
    {name:'交易',title:'潮汐商队',desc:'用狩猎获得的猎币和晶片换取补给。',rows:shop},
    {name:'锻造',title:'猎装工坊',desc:'每件装备最多强化三次，穿戴后生效。',rows:forge},
    {name:'伙伴与念',title:'同行者与共鸣',desc:'按 N 切换念系，查看当前共鸣与遗物。',rows:bond}]}
 }
 const price=n=>({coins:20*(n+1),shards:n+1});
 function apply(s,k){
  const f=s.field,option=view(s).tabs.flatMap(t=>t.rows).find(r=>r.id===k);
  if(!option?.enabled)return {ok:false,message:'条件未满足或已领取'};
  let r,msg,bread=0;
  if(k==='rescue'||k==='chart'){
   const help=k==='rescue';
   r=F.choose(f,'signal',k,help?{allies:['tern']}:{skills:['resonance'],coins:30});
   if(r.ok){
    if(help){r=F.deploy(r.state,'tern');bread=-1}
    r.state=take({...s,field:r.state},0)
   }
   msg=(help?'青翎已出战':'已习得共鸣，获得 30 猎币')+' · 已接受海岸委托'
  }else if(/^shore[0-4]$/.test(k)){
   const i=+k.slice(-1);
   if(!f.quests[k]){r={ok:true,state:take(s,i)};msg='已接受「'+jobs[i]+'」'}
   else{
    r=F.claim(f,k,payout(i));
    if(!i&&r.ok&&f.choices.signal==='chart')r=F.deploy(r.state,'tern');
    msg=i?'已收下 '+payout(i).coins+' 猎币和 '+payout(i).shards+' 晶片':'遗址已开 · 青翎和共鸣均已解锁'
   }
  }else if(k==='supply'){r=F.trade(f,{coins:12},{});bread=1;msg='补给已送到 · 干粮 +1'}
  else if(k==='shard'){r=F.trade(f,{coins:18},{shards:1});msg='获得 1 枚晶片'}
  else if(k==='sell'){r=F.trade(f,{shards:1},{coins:8});msg='卖出晶片 · 猎币 +8'}
  else if(/^up\d+$/.test(k)){
   const item=k.slice(2);r=F.upgrade(f,item,price(f.ranks[item]||0));msg=Gear.items[item].name+' 强化至 +'+r.state.ranks[item]
  }else if(k==='ally'){r=F.deploy(f,f.ally?'':'tern');msg=f.ally?'青翎已回到营地':'青翎已出战'}
  if(!r?.ok)return {ok:false,message:'交易未完成，物资没有变化'};
  s.p.bread+=bread;s.field=r.state;return {ok:true,message:msg}
 }
 function hint(s){
  const f=s.field;
  if(s.sanctum)return f.flags.pearl?'潮珠在手 · 两端可回海岸':'循金光点灯 '+lit(s)+'/3 · '+['往西','中央','往东'][next(s)];
  if(!f.choices.signal)return '澪的来信 · 选择同行方式';
  const q=f.quests[id(s.area)];
  if(q&&!q.paid)return q.count>=q.goal?'委托完成 · 领取报酬':animals[5+s.area]+'  '+q.count+' / '+q.goal+'   '+jobs[s.area];
  if(s.area===0&&f.flags.pass&&!f.flags.pearl)return '潮下遗址 · 寻找海岸金色石门';
  return !q?'新委托 · '+jobs[s.area]:'猎币 '+f.coins+'   晶片 '+f.shards
 }
 return {init,restore,objects,drop,light,next,view,apply,hint}
})();
