const cap=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const P=Math.PI,abs=Math.abs,sin=Math.sin,cos=Math.cos,sgn=x=>x<0?-1:1;
const zoneNames=['遇难海岸','古兽之森','霜瀑峡谷','月影神社','赤霞火口'];
const animals=['雷鬃兽','食念花螳','霜角灵鹿','夜尾妖狐','焰冠王','椰甲蟹','苔牙豚','雪貂','夜蝠','熔蜥'],artMon=['storm','mantis','stag','fox','drake','crab','boar','weasel','bat','lizard'];
const color=['#79ebff','#ff93ca','#a3cfff','#c399ff','#ff844d','#ffe188'];
const forms=['强化系','放出系','变化系','操作系','具现化系','特质系'],formNames=['碎山拳','贯星波','瞬身袭','缚心链','冰棘阵','影噬'];
const ultNames=['陨星崩拳','天穹裂光','雷影千闪','千锁莲华','万象冰葬','黑曜蚀日'];
const natures=['雷缚','汲生','凝霜','蚀影','余烬','无相'],vows=['自由','见切','献血'];
const talentNames=['气海','回流','坚','练','瞬步','沸腾'],talentDesc=['气上限 +20','每秒回气 +1.6','受到伤害 −10%','技能伤害 +12%','闪避冷却 −15%','爆发积累 +25%'];
// Gear IDs are stable across seasons. Each row is a hunting ground, each column a slot.
const Gear=(()=>{
 const slots=['护手','猎装','猎靴','吊坠'];
 const sets=[
 {name:'雷潮',color:'#63e8ff',two:'普通连击每击额外回复 4 气',four:'三连踢引雷，额外伤害并定身'},
 {name:'苔牙',color:'#a8ea83',two:'击倒敌人恢复 12 生命',four:'成功格挡回复 18 生命和 24 气'},
 {name:'霜角',color:'#9acdff',two:'所有攻击削韧提高 20%',four:'破防时延长破防 1 秒并冻结'},
 {name:'月影',color:'#df9dff',two:'极限闪避额外获得 18 爆发',four:'极限闪避额外回复 40 气'},
 {name:'焰冠',color:'#ff9061',two:'对首领的伤害提高 12%',four:'蓄力重拳命中后灼烧 5 秒'}
 ];
 const desc=['连击伤害 +12%','受到伤害 −8%','移动速度 +9%','爆发积累 +15%',
  '重拳伤害 +16%','受到伤害 −12%','饱食消耗 −32%','干粮额外回复 23 生命',
  '削韧 +20%','护体持续时间 +2 秒','闪避冷却 −12%','气上限 +20',
  '背击伤害 +22%','护体冷却 −2 秒','闪避无敌 +0.08 秒','念技能耗气 −15%',
  '重拳伤害 +22%','半血以下受到伤害 −23%','移动速度 +13%','必杀伤害 +20%'];
 const items=desc.map((d,id)=>{
  const area=id>>2,slot=id%4;
  return {id,area,slot,desc:d,name:sets[area].name+slots[slot],source:slot===3?'击败「'+animals[area]+'」':id===0?'海岸物资袋或击败椰甲蟹':zoneNames[area]+' · 击败 '+(slot+1)+' 只'+animals[5+area]}
 });
 const empty=()=>({bag:[],worn:[-1,-1,-1,-1],fresh:[]});
 function acquire(s,id,quiet=false){
  if(!Number.isInteger(id)||!items[id]||s.gear.bag.includes(id))return false;
  s.gear.bag.push(id);s.gear.fresh.push(id);
  if(!quiet)s.drop={id,t:3};return true
 }
 function restore(s,old){
  const g=s.gear=empty(),valid=n=>Number.isInteger(n)&&!!items[n];
  if(Array.isArray(old?.bag))g.bag=[...new Set(old.bag.filter(valid))];
  if(Array.isArray(old?.fresh))g.fresh=[...new Set(old.fresh.filter(id=>g.bag.includes(id)))];
  if(Array.isArray(old?.worn))g.worn=g.worn.map((_,slot)=>{
   const id=old.worn[slot];return valid(id)&&g.bag.includes(id)&&id%4===slot?id:-1
  });
  for(let a=0;a<5;a++){
   const n=s.packs[a].filter(b=>b.hp<=0).length;
   for(let j=0;j<Math.min(3,n);j++)acquire(s,4*a+j,true);
   if(s.learned[a]||s.beasts[a].hp<=0)acquire(s,4*a+3,true)
  }
  if(s.items[0].some(o=>o.id===3&&o.done))acquire(s,0,true);
  return g
 }
 const has=(s,id)=>s.gear?.worn[id%4]===id;
 const count=(s,a)=>s.gear?.worn.reduce((v,n)=>v+ +(n>=0&&(n>>2)===a),0)||0;
 const set=(s,a,n=2)=>count(s,a)>=n;
 const cooldown=()=>.55;
 const cost=(s,vow)=>Math.round([30,0,30][vow]*(has(s,15)?.85:1));
 const dash=(s,perfect)=>(perfect?.403:.84)*(1-.15*s.talents[4])*(has(s,10)?.88:1);
 const ward=s=>has(s,13)?7:9;
 function icon(id,x,y,size){
  const art=tex.regalia,scale=art.width/1122;
  const borders=[[0,278],[301,549],[555,850],[860,1122]],rows=[[0,276],[280,554],[559,830],[834,1109],[1111,1402]];
  let [left,right]=borders[id%4],[top,bottom]=rows[id>>2];
  const dx=right-left,dy=bottom-top,z=size/Math.max(dx,dy);
  c.drawImage(art,left*scale,top*scale,dx*scale,dy*scale,x-dx*z/2,y-dy*z/2,dx*z,dy*z)
 }
 return {slots,sets,items,icon,empty,acquire,restore,has,count,set,cooldown,cost,dash,ward}
})();
const maxKi=s=>(100+20*s.talents[0]+(Gear.has(s,11)?20:0))*(s.mirror?.5:1);
const EDGE=4200,HEROHP=165;
const clampX=x=>cap(x,0,EDGE),clampZ=z=>cap(z,-110,110);
const defs=[
{max:475,r:129,dmg:21,speed:255,poise:105,sight:810,moves:['rush','swipe','rush','slam']},
{max:875,r:101,dmg:23,speed:325,poise:125,sight:830,moves:['hook','double','rush','hook','slam']},
{max:1230,r:128,dmg:25,speed:274,poise:150,sight:859,moves:['frost','rush','slam','frost','swipe']},
{max:1570,r:115,dmg:27,speed:365,poise:176,sight:896,moves:['shade','double','swipe','shade','slam']},
{max:2120,r:175,dmg:30,speed:253,poise:230,sight:950,moves:['flame','slam','rush','double','eruption']},
{max:62,r:66,dmg:9,speed:177,poise:39,sight:435,moves:['swipe']},
{max:94,r:76,dmg:11,speed:224,poise:48,sight:445,moves:['rush','swipe']},
{max:108,r:62,dmg:11,speed:303,poise:45,sight:482,moves:['swipe','rush']},
{max:125,r:56,dmg:12,speed:274,poise:54,sight:499,moves:['swipe','double']},
{max:151,r:75,dmg:14,speed:243,poise:62,sight:513,moves:['swipe','slam']}
];
const moveData={
rush:['疾扑',.97,.38,.99,730,54,1.08],swipe:['扫爪',.66,.2,1.06,217,67,.91],
slam:['震地',1.16,.31,1.29,330,92,1.13],hook:['花镰',1.01,.23,.93,541,46,1.06],
double:['二连斩',.72,.18,.64,280,65,.79],flame:['灼息',1.31,.48,1.04,775,58,1.17],
shade:['双影扑',.91,.30,1.17,580,54,.87],frost:['霜瀑',1.09,.34,1.24,155,64,1.06],
eruption:['熔岩涌',1.21,.38,1.55,185,78,1.24]
};
// 强度曲线：第几个打，就用第几档。[首领, 小兽] × [生命, 伤害, 韧性]
const tiers=[
 {max:[1300,2200,3100,4000,5000],dmg:[21,23,25,27,30],poise:[105,125,150,176,230]},
 {max:[62,94,108,125,151],dmg:[9,11,11,12,14],poise:[39,48,45,54,62]}
],SEASON=.2;
function enemy(i,day,slot=-1,rank=0){
const d=defs[i],tier=tiers[i>=5?1:0],r=Math.max(0,Math.min(4,rank|0)),poise=tier.poise[r],hp=Math.round(tier.max[r]*(1+SEASON*(day-1)));
let minor=i>=5,home=minor?[1050,1480,2020,3650][slot]:3100,hz=minor?[28,-53,58,-31][slot]:[7,-21,0,8,0][i];
return {x:home,z:hz,home,hz,slot,minor,vx:0,face:-1,i,hp,max:hp,rank:r,dmg:tier.dmg[r],shield:Math.round(poise*(1+.32*(day-1))),armor:Math.round(poise*(1+.32*(day-1))),phase2:false,angry:false,state:'idle',timer:minor?.42:.86,move:'',turn:0,flash:0,run:0,age:0,scorch:0,poison:0,root:0,mark:0,deadTime:0,history:[],weak:0,track:0,guard:0,pulse:0,post:0}
}
const newPack=(area,day,rank=0)=>[0,1,2,3].map(k=>enemy(5+area,day,k,rank));
function resources(day){
return [
[[5,230,29],[0,492,-71],[3,765,-30],[1,1775,72],[4,2490,-20],[6,2140,-102],[2,3920,38]],
[[1,255,41],[2,471,-35],[6,777,-102],[0,1230,84],[2,2080,81],[4,2450,-45],[3,3840,31]],
[[0,345,-34],[1,558,50],[4,1400,-54],[2,1920,67],[3,2460,-61],[4,3810,52]],
[[2,290,39],[1,612,-48],[3,1150,72],[0,1790,-62],[4,2510,34],[2,3930,-66]],
[[4,284,-32],[0,639,76],[3,1510,-38],[2,2150,62],[4,2570,-43],[1,3890,10]]
].map((row,i)=>row.map(([id,x,z],j)=>({id,x,z,done:false,key:i*10+j})))
}
function game(sink=()=>{}){
const reflection={...enemy(1,1),hp:0,state:'dead',deadTime:4};
let s={gear:Gear.empty(),drop:null,cave:false,mirror:false,spring:false,echo:0,echoX:0,echoZ:0,echoDir:1,gate:[{id:7,x:2100,z:-45,done:false}],mode:'title',area:0,day:1,elapsed:0,world:0,freeze:0,slow:0,cut:0,transition:0,ending:false,
p:{x:550,z:2,ward:0,wardCD:0,face:1,hp:HEROHP,ki:78,sp:22,bread:1,food:88,air:0,vy:0,run:0,speed:0,state:'idle',stateTime:0,
stun:0,inv:0,cd:0,skillCD:0,combo:0,chain:0,series:0,hit:0,dx:0,dz:0,step:0,counter:0,perfect:0,recover:0,hold:0,flash:0,pending:'',window:0},
beasts:zoneNames.map((_,i)=>enemy(i,1)),packs:zoneNames.map((_,i)=>newPack(i,1)),items:resources(1),config:{form:1,trait:5,vow:0},learned:[false,false,false,false,false,true],talents:[0,0,0,0,0,0],points:2,minorKills:0,fin:null,kills:0,comboBest:0,dodges:0,score:0,rest:0,hint:'',notice:0,log:[],tab:0,map:false,flash:0,aim:null,streak:0,mod:0,showPanel:0,spend:0,first:1,firstSkill:true,causes:'',hard:0,lastDrop:0,away:0};
const p=s.p,foes=()=>s.cave?[]:[s.beasts[s.area],...s.packs[s.area]];
const distTo=b=>Math.hypot(p.x-b.x,2*(p.z-b.z));
function monster(){
 if(s.cave)return reflection;
 let best=s.beasts[s.area],dist=Infinity;
 for(let b of foes())if(b.hp>0){let d=distTo(b)-defs[b.i].r*.4;if(d<dist){dist=d;best=b}}
 return best
}
const alive=()=>monster().hp>0;
const gainSP=amount=>p.sp=cap(p.sp+amount*(1+s.talents[5]*.25)*(Gear.has(s,3)?1.15:1),0,100);
function upgrade(i){
 if(s.mode!=='talent'||!(Number.isInteger(i)&&i>=0&&i<6)||!s.points||s.talents[i]>=2)return false;
 s.points--;s.talents[i]++;audio('learn');emit('save');return true
}
function refund(){
 if(s.mode!=='talent')return;
 s.points+=s.talents.reduce((a,b)=>a+b,0);s.talents.fill(0);p.ki=Math.min(maxKi(s),p.ki);emit('save');audio('click')
}
const rank=()=>Math.min(4,s.kills);
function renew(i=s.area){
 if(s.beasts[i].hp>0)s.beasts[i]=enemy(i,s.day,-1,rank());
 s.packs[i]=s.packs[i].map((b,k)=>b.hp>0?enemy(i+5,s.day,k,rank()):b)
}
const emit=(type,...a)=>{if(type==='release'){p.pending='';p.window=0}sink(type,...a)},audio=name=>emit('sound',name),fx=(type,x,z,height,dir=1,col=color[5],size=1)=>emit('fx',type,x,z,height,dir,col,size);
const num=(text,x,z,h,c,large=false)=>emit('label',String(text),x,z,h,c,large);
const notify=(msg,len=2.6)=>{s.hint=msg;s.notice=len};
// 首领连续被定身时，每次时长递减 25%，最低剩 25%；6 秒不被定身恢复一层
function bind(b,t){
 if(b.minor){b.root=Math.max(b.root,t);return}
 const k=Math.max(.25,1-.25*(b.tough||0));
 b.root=Math.max(b.root,t*k);b.tough=(b.tough||0)+1;b.toughT=6
}
function effect(a,n,co=color[5],size=1,h=100){fx(n,a.x,a.z,h,a.face,co,size)}
function seen(id){
 const idx=s.gear.fresh.indexOf(id);
 if(s.mode==='gear'&&idx>=0){s.gear.fresh.splice(idx,1);emit('save')}
}
function wearSet(area){
 if(s.mode!=='gear'||!Number.isInteger(area)||!Gear.sets[area])return false;
 const ids=[0,1,2,3].map(k=>area*4+k);
 if(!ids.every(id=>s.gear.bag.includes(id))||Gear.set(s,area,4))return false;
 s.gear.worn=ids;s.gear.fresh=s.gear.fresh.filter(id=>!ids.includes(id));
 p.ki=Math.min(p.ki,maxKi(s));audio('learn');emit('save');return true
}
function equip(id,slot=id%4){
 if(s.mode!=='gear'||!Number.isInteger(slot)||slot<0||slot>3||!Number.isInteger(id))return false;
 if(id!==-1&&(!Gear.items[id]||!s.gear.bag.includes(id)||id%4!==slot))return false;
 if(s.gear.worn[slot]===id)return false;
 s.gear.worn[slot]=id;s.gear.fresh=s.gear.fresh.filter(n=>n!==id);
 p.ki=Math.min(p.ki,maxKi(s));
 audio(id===-1?'click':'learn');emit('save');return true
}
function begin(){s.mode='live';s.first=1;s.showPanel=0;audio('click');notify('走近背包按 E 取护手　·　G 装备　·　U 天赋',3.35)}
function close(){s.mode='live';s.notice=0;emit('release');audio('click')}
function award(){
 if(s.points+s.talents.reduce((a,b)=>a+b,0)<12){s.points++;return true}
 const add=Math.min(15,HEROHP-p.hp);p.hp+=add;if(add>0)num('修行圆满　生命 +'+Math.round(add),p.x,p.z,241,'#a6ffba');return false
}
function learn(i){
const got=p.bread<6;s.learned[i]=true;Gear.acquire(s,i*4+3);s.kills++;for(let a=0;a<5;a++)if(a!==s.area)renew(a);award();s.score+=(i+1)*450*s.day;
p.bread=Math.min(6,p.bread+1);p.ki=maxKi(s);gainSP(18);
s.log.push({i,day:s.day,at:Math.round(s.elapsed)});s.showPanel=1.14;s.lastDrop=i;
if(s.config.trait===5)s.config.trait=i;
notify('猎获「'+natures[i]+'」兽印'+(got?'　　干粮 +1':'　　干粮已满'),1.2);audio('loot');emit('save')
}
function fall(b){
b.hp=0;b.state='dead';b.timer=0;b.deadTime=0;b.scorch=0;
b.angry=false;
if(Gear.set(s,1)){p.hp=Math.min(HEROHP,p.hp+12);effect(p,'heal','#b8ff8c',.6)}
if(b.minor){
 const taken=s.packs[s.area].filter(v=>v.hp===0).length;
 if(taken<=3)Gear.acquire(s,4*s.area+taken-1);
 s.minorKills++;s.score+=65*s.day;gainSP(10);p.ki=Math.min(maxKi(s),p.ki+9);p.food=Math.min(100,p.food+6);
 let bonus=s.minorKills%2===0;
 if(bonus)bonus=award();
 if(s.minorKills%3===0&&p.bread<6){p.bread++;num('干粮 +1',b.x,b.z,124,'#ffe284')}
 if(bonus)notify('天赋点 +1　·　按 U 分配',1.68);
 effect(b,'ko',color[b.i-5],.56,48);audio('loot');emit('save');return
}
s.slow=.48;s.freeze=.104;emit('shake',15);effect(b,'ko',color[b.i],1.45);
learn(b.i)
}
function scoreHit(base,breakDM,kind,dir=p.face,extra=false,b=monster()){
const d=defs[b.i];if(b.hp<=0)return;
const crit=b.state==='break'||b.weak>0,heavy=kind!=='J';
let scale=(crit?1.48:1);
if(kind==='J'&&Gear.has(s,0))scale*=1.12;
if(kind==='K')scale*=Gear.has(s,16)?1.22:Gear.has(s,4)?1.16:1;
if(kind==='Q'&&Gear.has(s,19))scale*=1.2;
if(Gear.has(s,12)&&b.face*(p.x-b.x)<0)scale*=1.22;
if(!b.minor&&Gear.set(s,4))scale*=1.12;
if(kind==='L'||kind==='Q')scale*=1+s.talents[3]*.12;
if(kind==='J'&&b.guard>0){b.guard=2.62;audio('parry');effect(b,'guard','#c2e9ff',.55);return}
if(Gear.set(s,0,4)&&kind==='J'&&p.combo===2&&!p.dive){
 scale*=1.65;bind(b,.5);fx('lightning',b.x,b.z,96,dir,'#71e9ff',1.15);audio('bolt')
}
if(Gear.set(s,4,4)&&kind==='K'&&p.hold>=.94){b.scorch=5.05;b.poison=.36;fx('burst',b.x,b.z,96,dir,'#ff774a',1.05)}
const armored=b.i===4&&!crit&&b.face*(p.x-b.x)>=0;
if(armored&&kind!=='echo'&&kind!=='Q')scale*=kind==='K'?.65:.31;
const dmg=Math.max(1,Math.round(base*scale));b.hp-=dmg;b.flash=.116;b.angry=true;
s.streak++;s.comboBest=Math.max(s.comboBest,s.streak);p.chain=1.66;
p.ki=cap(p.ki+(kind==='J'?(Gear.set(s,0)?14:10):kind==='K'?5:0),0,maxKi(s));
gainSP(kind==='Q'?0:kind==='J'?7:12);
if(kind==='J'&&!b.minor){
b.history.push(kind);if(b.history.length>=5&&b.guard<=0&&b.state!=='break'){
b.guard=2.88;b.history=[];num('坚　·　改用蓄力',b.x,b.z,294,'#fed8ae');audio('parry')
}
}else if(kind!=='echo'){b.history=[];b.guard=0}
if(b.state!=='break'){
b.shield-=breakDM*(1+(Gear.set(s,2)?.2:0)+(Gear.has(s,8)?.2:0))*(b.guard>0?.11:1);
if(b.shield<=0){
b.state='break';b.timer=b.i===4?1.72:2.35;b.weak=b.timer;b.guard=0;b.root=0;b.mark=0;if(Gear.set(s,2,4)){bind(b,1);b.weak+=1;fx('smash',b.x,b.z,0,dir,'#96edff',.98)}
audio('smash');s.slow=.24;effect(b,'crack',color[5],1.3,4);num('破 防',b.x,b.z,290,color[5],true)
}
}
if(b.state!=='attack'&&kind!=='Q')b.vx+=dir*(heavy?204:65);
const hx=b.x-dir*(d.r*.69);
fx(heavy?'burst':'hit',hx,b.z,115,dir,kind==='L'?color[s.config.trait]:color[5],kind==='Q'?1.68:heavy?.86:.64);
num(dmg,hx,b.z,198+(s.streak%3)*24,crit?'#fff06b':heavy?'#ffd994':'#ffffff',crit||heavy);
if(!extra){
s.freeze=kind==='Q'?.12:heavy?.057:.029;emit('shake',kind==='Q'?16:heavy?9:4.5);audio('impact')
}
if(b.hp<=0)fall(b);
else if(s.mirror&&kind==='J'&&p.combo===2&&!p.dive){s.echo=.39;s.echoX=b.x+dir*(d.r+67);s.echoZ=b.z;s.echoDir=-dir}
}
function aim(a=p){
let b=monster();if(b.hp>0&&abs(b.x-a.x)>14)a.face=sgn(b.x-a.x)
}
function near(range,depth,frontal=true){
let b=monster(),dx=b.x-p.x;
return alive()&&abs(dx)<range+defs[b.i].r&&abs(p.z-b.z)<depth&&(!frontal||dx*p.face>-28)
}
const reach=[375,980,740,765,650,586],depth=[106,90,205,158,218,137];
function guard(){
 if(p.stun>0||p.state==='ultimate')return;
 if(p.wardCD>0){notify('护体冷却中',.8);return}
 if(p.ki<24+(p.state==='charge'?18:0)){notify('护体需要 24 气',1);return}
 p.ki-=24;p.ward=Gear.has(s,9)?5:3;p.wardCD=Gear.ward(s);effect(p,'parry','#79f6ff',.98);audio('ward')
}
function useSkill(){
let b=monster(),c=s.config;
if(!alive()){notify('这里已经安全了');return}
if(!s.learned[c.trait]||!forms[c.form]||!vows[c.vow]){notify('无法使用尚未领悟的能力');return}
if(p.skillCD>0){notify('「发」冷却中',.68);return}
if(c.vow===1&&p.counter<=0){notify('见切制约　·　极限闪避后 4 秒内才能发动',1.38);return}
if(c.vow===2&&p.hp<=24){notify('献血需要保留至少 25 点生命',1.1);return}
let cost=Gear.cost(s,c.vow);
if(p.ki<cost){notify('气不足　·　用连击回气',1);return}
if(!near(reach[c.form],depth[c.form],false)){notify('超出射程　·　稍微靠近，或对准纵深',1.2);return}
aim();p.ki-=cost;if(c.vow===2)p.hp-=24;
p.spell={...c,target:b};p.skillCD=Gear.cooldown(s,c.vow);p.state='skill';p.stateTime=0;p.hit=0;p.inv=.34;
if(c.vow===1)p.counter=0;
p.stun=0;audio('charge');effect(p,'charge',color[c.trait],1.13);
num(natures[c.trait]+'·'+formNames[c.form],p.x,p.z,241,color[c.trait],true)
}
function cast(){
 const c=p.spell,b=c.target.hp>0?c.target:monster(),d=defs[b.i],r=p.face;
 if(b.hp<=0)return;
 if(abs(b.x-p.x)>reach[c.form]+d.r+104||abs(b.z-p.z)>depth[c.form]+42){notify('目标离开了攻击范围',1);return}
 const form=c.form,co=c.trait===5?['#ffbe61','#73efff','#a59aff','#ffc853','#79ecff','#e59cff'][form]:color[c.trait],mul=[1,3,1.45][c.vow];
 let x=p.x,z=p.z,tx=b.x,tz=b.z,dx=b.x-p.x;
 const targets=[b,...foes().filter(v=>v!==b&&v.hp>0&&(
 form===1?(v.x-x)*r>=0&&abs(v.x-x)<1110&&abs(v.z-z)<108:
 form===2?(v.x-x)*r>=0&&abs(v.x-x)<abs(dx)+150:
 form===4?abs(v.x-tx)<480:
 form===0?abs(v.x-tx)<253&&abs(v.z-tz)<97:
 form===3?abs(v.x-tx)<340:abs(v.x-x)<348))];
 if(form===0){
  p.x=clampX(x+r*Math.min(266,Math.max(0,abs(dx)-d.r-65)));p.z=mix(z,b.z,.66);
  fx('smash',b.x,b.z,0,r,co,1.3);audio('smash')
 }else if(form===1){
  const end=targets.reduce((a,v)=>(v.x-a.x)*r>0?v:a,b);emit('beam',x,z,end.x+r*89,end.z,co);audio('bolt')
 }else if(form===2){
  emit('ghost');fx('dash',x,z,92,r,co,1.15);p.x=clampX(tx+r*(d.r+52));p.z=tz;aim();p.inv=.53;
  emit('beam',x,z,p.x,p.z,co);audio('bolt')
 }else if(form===3){
  emit('beam',x,z,tx,tz,co);audio('parry')
 }else if(form===4){
  for(let j=-2;j<=2;j++)fx('smash',tx+j*130,tz,2,r,co,.72);audio('smash')
 }else{emit('beam',tx,tz,x,z,co);effect(p,'heal',co,.92);audio('bolt');p.ki=Math.min(maxKi(s),p.ki+17)}
 s.rune={form,x,z,tx,tz,co,r,start:s.world};
 const dmg=Math.round([88,67,75,57,64,53][form]*mul);
 let heal=(c.trait===1?Math.ceil(dmg*(c.vow===2?.08:.34)):0)+(form===5?16:0);
 if(heal>0){
  const value=Math.min(Math.ceil(HEROHP-p.hp),heal);p.hp=Math.min(HEROHP,p.hp+value);
  effect(p,'heal',co,.83);if(value)num('+'+value,p.x,p.z,181,'#92ffc8')
 }
 for(let v of targets){
  if(form===3){
   v.x=clampX(mix(v.x,x+r*(defs[v.i].r+60),v.minor?1:.78));v.z=mix(v.z,z,.87);
   if(v.state!=='break'){v.state='idle';v.timer=.25;bind(v,v.i===4?.52:1.34);v.vx=0}
  }
  if(form===4&&v.minor)v.root=1.12;
  if(c.trait===0){bind(v,v.i===4?.53:1.28);fx('lightning',v.x,v.z,96,r,co,1.22)}
  if(c.trait===3)v.weak=Math.max(v.weak,2.3);
  if(c.trait===4){v.scorch=5.05;v.poison=.39}
  const edge=c.trait<5&&v.i===(c.trait+1)%5;
  if(edge&&v===b)num('克 制',v.x,v.z,330,color[c.trait]);
  scoreHit(dmg*(v===b?1:.83)*(edge?1.15:1),([87,39,47,54,66,38][form]+(c.trait===2?49:0))*mul*(edge?1.5:1),'L',r,v!==b,v)
 }
}
function ultimate(){
 if(!alive()||!near(980,224,false)){notify('需要接近魔兽才能解放念力',1.06);return}
 if(p.sp<100){notify('连击和极限闪避可积攒爆发值',1.14);return}
 const b=monster();aim();p.sp=0;p.inv=1.34;s.cut=1.18;p.state='ultimate';p.stateTime=0;p.hit=0;
 s.fin={...s.config,face:p.face,x:p.x,z:p.z,tx:b.x,tz:b.z,target:b};
 audio('nova'+s.fin.form);emit('release')
}
function unleash(n){
 const {form:f,tx,tz,x,face:r,target}=s.fin,final=n===2;
 if(!n&&(f===0||f===2)){emit('ghost');p.x=clampX(tx-r*105);p.z=tz}
 const victims=foes().filter(v=>v.hp>0&&(v===target||abs(v.x-tx)<[358,370,580,713,835,600][f]||((f===1||f===2)&&(v.x-x)*r>0&&abs(v.x-x)<1170)));
 for(let v of victims){
  v.root=Math.max(v.root,final?(f===3?1.94:f===4?1.22:.32):.43);
  if(f===3&&v.minor)v.x=clampX(mix(v.x,tx,.46));
  if(f===5)v.weak=2.5;
  scoreHit([350,310,320,276,283,200][f]*[.19,.25,.56][n]*(v===target?1:.86),[56,62,93][n]*(f===0?1.35:1),'Q',r,true,v)
 }
 if(f===5&&final){p.hp=Math.min(HEROHP,p.hp+37);p.ki=maxKi(s);effect(p,'heal','#eb9dff',1)}
 s.freeze=Math.max(s.freeze,final?.106:.048);emit('shake',final?17:7);audio(final?'burst':'kick');
 if(final){s.flash=.09;s.slow=.30}
}
function dodge(keys){
if(p.cd>0||p.stun>.16||p.state==='ultimate')return;
let b=foes().find(v=>v.hp>0&&v.state==='tell'&&!v.evaded&&v.root<=0&&v.timer<=.278&&danger(v,.13))||monster(),dx=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),dz=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));
const perfect=alive()&&b.state==='tell'&&!b.evaded&&b.root<=0&&b.timer<=.278&&danger(b,.13);
if(!dz&&!dx)dx=p.face;
if(perfect){
b.evaded=true;p.counter=4.04;p.perfect=.53;p.ki=cap(p.ki+24,0,maxKi(s));gainSP(Gear.set(s,3)?42:24);if(Gear.set(s,3,4))p.ki=cap(p.ki+40,0,maxKi(s));
b.weak=1.84;s.slow=.53;s.dodges++;effect(p,'parry','#7efffc',1.28);audio('parry');
num('极 限 闪 避',p.x,p.z,242,'#88fff5',true)
}
p.dx=dx;p.dz=dz;if(dx)p.face=sgn(dx);p.inv=Gear.has(s,14)?.466:.386;p.cd=Gear.dash(s,perfect);p.state='dash';p.stun=0;p.stateTime=0;p.hold=0;p.pending='';
fx('dash',p.x,p.z,64,p.face,'#ffecab',.86);emit('ghost');audio('dodge')
}
function startJ(){
if(p.air>55){
aim();p.dive=1;p.combo=2;p.recover=0;p.state='strike';p.stateTime=0;p.hit=0;p.vy=Math.min(p.vy,-620);
audio('kick');return
}
p.dive=0;
aim();p.combo=p.recover>0?(p.combo+1)%3:0;p.recover=.78;p.state='strike';p.stateTime=0;p.hit=0;
if(near(270,88))p.z=mix(p.z,monster().z,.36);
audio(p.combo===2?'kick':'punch')
}
function startK(){
if(p.ki<18){notify('蓄力需要 18 气，用普通攻击回气',.94);return}
p.state='charge';p.hold=0;p.stateTime=0;p.hit=0;aim();effect(p,'charge','#ffdd72',.83);audio('charge')
}
function eat(){
if(!p.bread){notify('没干粮了，找果丛或猎取魔兽');return}
if(p.hp>=HEROHP&&p.food>95){notify('还不饿，不必消耗干粮',1);return}
if(p.stun>0||s.spend>0){notify('喘口气再吃',.64);return}
p.bread--;s.spend=4;p.hp=cap(p.hp+(Gear.has(s,7)?72:49),0,HEROHP);p.food=cap(p.food+40,0,100);audio('heal');effect(p,'heal','#abff97',1);
notify('吃下干粮　恢复生命　·　饱腹时回气更快',1.33)
}
const objects=()=>s.cave?s.gate:s.items[s.area];
function available(){
if(p.air>0||p.stun>0||s.mode!=='live'||s.showPanel>0||s.cut>0||p.state==='ultimate')return;
let pick,closest=1;
for(const o of objects()){
if(o.done||o.id===7&&(s.spring||s.mirror))continue;
const dx=(p.x-o.x)/[139,125,126,116,119,166,114,147][o.id],dz=(p.z-o.z)/[86,81,79,80,80,94,75,94][o.id];
const d=dx*dx+dz*dz;
if(d<=closest){closest=d;pick=o}
}
return pick
}
function interact(){
if(p.air>0){notify('落地后再互动',.83);return}
let o=available();if(!o){notify('走近物品，按 E 拾取或使用',1.08);return}
switch(o.id){
case 6:changePath(true,s.area);return;
case 7:if(s.mirror||s.spring){notify('水镜已经沉寂　·　两侧可离开');return} s.mode='mirror';emit('release');audio('learn');return;
case 5:
if(s.beasts.some(b=>b.hp>0)){notify('离岛需要五枚兽印　·　尚缺 '+s.beasts.filter(b=>b.hp>0).length+' 枚，按 M 查看',3);return}
s.mode='victory';s.ending=true;emit('release');audio('win');emit('save');return;
case 0:
if(monster().angry&&alive()&&abs(monster().x-p.x)<635){notify('先摆脱魔兽，再靠近营火');return}
if(!p.bread){notify('停下来休息需要一份干粮');return}
if(p.hp===HEROHP&&p.ki>=(maxKi(s)-1)&&p.food>96){notify('状态很好，先留着干粮');return}
p.bread--;p.hp=HEROHP;p.ki=maxKi(s);p.food=100;notify('营火休息　生命、气和饱食度全满');effect(p,'heal','#ffcc66');audio('camp');emit('save');return;
case 1: case 3:
if(o.id===3&&s.area===0&&Gear.acquire(s,0)){if(p.bread>=6){audio('loot');emit('save');return}}
if(p.bread>=6){notify('干粮已满');return}
let old=p.bread;p.bread=Math.min(6,p.bread+(o.id===1?1:2));notify((o.id===3?'物资袋':'野果')+'　干粮 +'+(p.bread-old),1.62);break;
case 2:{
const hp=HEROHP-p.hp,food=100-p.food;
if(hp<.5&&food<1){notify('状态已满，蓝菇可以留着',1.42);return}
const regen=Math.min(hp,65),sat=Math.min(food,20);p.hp+=regen;p.food+=sat;
notify('蓝菇'+(regen>=.5?'　生命 +'+Math.round(regen):'')+(sat>=.5?'　饱食 +'+Math.round(sat):''),1.62);break
}
case 4:{
const k=maxKi(s),sp=Math.min(100-p.sp,43);
if(p.ki>=k&&sp<=0){notify('气和爆发值都已满',1.32);return}
p.ki=k;p.sp+=sp;notify('念晶　气已回满'+(sp?'　爆发值 +'+Math.round(sp):''),1.65);break
}
}
o.done=true;emit('gather',o);audio(['camp','fruit','mushroom','supply','crystal'][o.id]);emit('save')
}
function bargain(contract){
if(s.mode!=='mirror'||s.spring||s.mirror)return;
if(contract){s.mirror=true;p.ki=Math.min(maxKi(s),p.ki);notify('念兽 · 镜身　每次三连踢命中后，镜身从背后追击',4)}
else{s.spring=true;p.hp=HEROHP;p.food=100;p.sp=100;p.ki=maxKi(s);notify('饮下镜泉　生命、饱食度与爆发值全满')}
s.mode='live';effect(p,'heal','#91fffa',1.56);audio('learn');emit('release');emit('save')
}
function changePath(inside,bank){
if(inside)renew();s.rune=null;
s.cave=inside;s.area=bank;s.echo=0;s.streak=0;
Object.assign(p,{x:inside?(bank?3640:565):(bank?777:2140),z:inside?0:-57,face:bank?-1:1,air:0,vy:0,pending:'',state:'idle',inv:.76,hold:0});
s.transition=.68;emit('change');emit('save');notify(inside?'水镜洞庭　·　走近铜镜，按 E 触碰':zoneNames[bank],2.7)
}
function travel(dir){
if(s.cave){changePath(false,dir>0?1:0);return}
const retreat=foes().some(b=>b.hp>0&&b.hp<b.max);s.echo=0;s.rune=null;
renew();s.area=(s.area+dir+5)%5;p.x=dir>0?98:EDGE-98;p.inv=.6;p.face=dir;p.state='idle';p.pending='';p.dx=p.dz=p.vy=p.air=0;
s.transition=.55;s.streak=0;emit('change');const key=(s.area+4)%5,edge=s.beasts[s.area].hp>0&&s.learned[key];
notify(zoneNames[s.area]+'　·　'+(retreat?'撤退后，原猎区魔兽已恢复':s.beasts[s.area].hp>0?'发现'+animals[s.area]+'的气息'+(edge?'　·　「'+natures[key]+'」兽印克制它':''):'已狩猎'),edge?3.2:2.3);
emit('save')
}
function press(k,keys=new Set()){
if(s.mode==='title'){if(k==='Enter'||k==='Space')begin();return}
if(s.mode==='victory'&&k==='Enter'){
s.drop=null;s.day++;s.mirror=s.spring=s.cave=false;s.echo=p.sp=0;s.ending=false;s.beasts=zoneNames.map((_,i)=>enemy(i,s.day));s.packs=zoneNames.map((_,i)=>newPack(i,s.day));s.kills=0;s.minorKills=0;s.log=[];s.rune=null;p.ward=p.wardCD=0;s.items=resources(s.day);
s.area=0;Object.assign(p,{state:'idle',stateTime:0,air:0,vy:0,stun:0,cd:0,skillCD:0,pending:'',hold:0,inv:0,dx:0,dz:0,flash:0,counter:0,chain:0});
s.spend=s.streak=s.showPanel=0;
p.hp=HEROHP;p.food=100;p.ki=maxKi(s);p.bread=Math.max(1,p.bread);p.x=550;p.z=0;p.face=1;close();emit('change');notify('新一轮狩猎　·　魔兽更强了',2.7);return
}
if(s.mode==='down'&&k==='Enter'){
s.drop=null;s.cave=false;s.echo=0;Object.assign(p,{sp:0,hp:HEROHP,ki:Math.min(maxKi(s),86),food:72,inv:1.1,bread:Math.max(p.bread,1),x:355,z:0,face:1,state:'idle',stun:0,pending:'',hold:0,air:0,vy:0,cd:0,skillCD:0,perfect:0,flash:0});
renew();p.ward=p.wardCD=0;s.rune=null;s.spend=0;s.transition=.69;s.freeze=s.cut=s.slow=0;s.streak=0;
close();emit('change');notify('重新挑战　·　保留已领悟的念能力',2.1);return
}
if(s.mode==='gear'){if(k==='Escape'||k==='KeyG')close();return}
if(s.mode==='help'&&k==='KeyG'&&!s.cut&&p.state!=='ultimate'){s.mode='gear';emit('release');return}
if(['help','forge','map','talent'].includes(s.mode)){
if(k==='KeyU'){if(s.mode==='talent')close();else s.mode='talent';return}
if(k==='Escape'||k==='Enter'||s.mode==='map'&&k==='KeyM'||s.mode==='forge'&&k==='KeyN')close();
else if(k==='KeyM')s.mode='map';else if(k==='KeyN')s.mode='forge';return
}
if(s.mode!=='live')return;
if(s.cut>0||p.state==='ultimate'){if(k==='Escape'){s.mode='help';emit('release')}return}
if(k==='KeyG'){s.mode='gear';emit('release');return}
if(s.showPanel>0&&k!=='Escape')return;
if(k==='Escape'||k==='KeyM'||k==='KeyN'){s.mode=k==='KeyM'?'map':k==='KeyN'?'forge':'help';s.showPanel=0;emit('release');return}
if(k==='KeyU'){s.mode='talent';emit('release');return}
if(k==='KeyR')guard();
if(k==='KeyE'&&p.stun<=0)interact();if(k==='KeyF')eat();
if(k==='Space')dodge(keys);
if(k==='KeyI'&&p.air<=0&&p.stun<=0){p.air=.05;p.vy=754;effect(p,'jump',color[5],.78,2);audio('jump')}
if(['KeyJ','KeyK','KeyL','KeyQ'].includes(k)){p.pending=k;p.window=.3}
}
function action(dt,keys){
p.stateTime+=dt;if(p.reach>0)p.reach=Math.max(0,p.reach-dt);
for(let k of ['stun','inv','cd','skillCD','chain','counter','recover','flash','window','perfect','ward','wardCD'])p[k]=Math.max(0,p[k]-dt);
if(!p.chain)s.streak=0;if(p.window<=0)p.pending='';
if(p.air>0){p.vy-=2060*dt;p.air+=p.vy*dt;if(p.air<=0){p.air=0;emit('track',true);audio(s.cave?'landWater':['landSand','landGrass','landRock','landRock','landRock'][s.area])}}
if(p.stun>0){p.x=clampX(p.x-p.face*dt*295);return}
if(p.state==='hurt')p.state='idle';
const t0=p.stateTime;
let dx=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),dz=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));
if(p.pending&&p.pending!=='KeyJ'&&p.hit&&!p.dive&&(p.state==='strike'&&t0>(p.combo===2?.21:.14)||p.state==='heavy'&&t0>.3&&p.pending!=='KeyK')){
const k=p.pending;
if(k==='KeyK'?p.ki>=18:k==='KeyL'?p.skillCD<=0&&alive():p.sp>=100&&alive()){p.state='idle';p.hold=0}
}
if(p.state==='idle'){
const cmd=p.pending;p.pending='';
if(cmd==='KeyL')useSkill();else if(cmd==='KeyQ')ultimate();else if(cmd==='KeyK')startK();else if(cmd==='KeyJ'||keys.has('KeyJ'))startJ()
}
let t=p.stateTime,v=0,w=0;
switch(p.state){
case 'idle':
const speedBoot=Gear.has(s,18)?1.13:Gear.has(s,2)?1.09:1;
v=dx*(keys.has('ShiftLeft')?578:422)*speedBoot;w=dz*241*speedBoot;if(v)p.face=sgn(v);
if(v||w){p.run+=dt*(v?14:10);if(Math.floor(p.run/2)!==p.step&&!p.air){p.step=Math.floor(p.run/2);emit('track',false);audio(s.cave?'stepWater':['stepSand','stepGrass','stepRock','stepRock','stepRock'][s.area])}}
break;
case 'strike':{
const end=[.246,.28,.435][p.combo],kick=p.combo===2;
if(t<.122&&(!near(76,100)||abs(monster().x-p.x)>240))v=p.face*(kick?902:643);
if(t>(kick?.159:.095)&&!p.hit){
p.hit=1;fx(kick?'kick':'punch',p.x+p.face*105,p.z,120,p.face,'#ffe08b',kick?.99:.73);
if(p.dive){if(near(196,84))scoreHit(34,24,'J')}
else if(near(kick?181:146,76))scoreHit([16,18,29][p.combo],kick?15:7,'J')
}
if(t>end){p.state='idle';p.dive=0}break
}
case 'dash':
if(t<=dt+.00001&&p.air<=0)emit('track',true);
if(t<.238){v=1440*p.dx*(1.2-2*t);w=750*p.dz;if(Math.floor(t*28)>Math.floor((t-dt)*28))emit('ghost')}
if(t>.294){p.state='idle';aim()}break;
case 'charge':
p.hold=cap(t/.84);v=dx*110;w=dz*132;
if((!keys.has('KeyK')&&t>.13)||t>1.12){p.ki-=18;aim();p.state='heavy';p.stateTime=0;p.hit=0;audio('smash');if(p.hold>.94)p.inv=.305}
break;
case 'heavy':
if(t<.179&&!near(88,103))v=p.face*1420;
if(t>.17&&!p.hit){p.hit=1;fx('punch',p.x+p.face*120,p.z,120,p.face,'#ffcf57',1.28);
for(let v of foes())if(v.hp>0&&abs(p.z-v.z)<105&&(v.x-p.x)*p.face>-44&&abs(v.x-p.x)<228+defs[v.i].r)scoreHit(33+52*p.hold,39+58*p.hold,'K',p.face,false,v)
}if(t>.48){p.hold=0;p.state='idle'}break;
case 'skill':if(t>.215&&!p.hit){p.hit=1;cast()}if(t>.51)p.state='idle';break;
case 'ultimate':
 if(p.hit<3&&t>=[.26,.52,.81][p.hit])unleash(p.hit++);
 if(t>1.2)p.state='idle';break
}
p.speed=abs(v)+abs(w);p.x+=v*dt;p.z=clampZ(p.z+w*dt);
if((p.x<0||p.x>EDGE)&&p.state==='idle'&&!s.showPanel)travel(p.x<0?-1:1);
p.x=clampX(p.x)
}
function danger(b,pad=0){
const d=defs[b.i],dist=p.x-b.ox,delta=abs(p.z-b.oz),m=b.move;
if(!m)return false;
const a=moveData[m],deep=a[5]+pad*90;
if(m==='slam')return abs(dist)<a[4]+pad*220&&delta<deep&&p.air<69;
if((m==='eruption'||m==='frost'))return b.spots.some(([x,z])=>abs(x-p.x)<a[4]+pad*190&&abs(p.z-z)<deep)&&p.air<69;
return dist*b.face>-38&&dist*b.face<a[4]+d.r+pad*200&&delta<deep
}
function damage(b){
const ground=b.move==='slam'||b.move==='frost'||b.move==='eruption',rolling=ground&&p.state==='dash';
if(p.inv>0&&!rolling||b.evaded||b.mark||!danger(b))return;
b.mark=1;if(p.state==='dash'&&!ground)return;
if(rolling)notify('地面招躲不掉　·　跳起，或冲出范围',1.7);
if(p.ward>0){
 p.ward=0;p.inv=.57;gainSP(16);if(Gear.set(s,1,4)){
 p.hp=Math.min(HEROHP,p.hp+18);p.ki=Math.min(maxKi(s),p.ki+24);effect(p,'heal','#baff8d',1)
}b.weak=Math.max(b.weak,1.2);audio('parry');effect(p,'parry','#93fffa',1.24);num('护体 · 格挡',p.x,p.z,218,'#affffa',true);return
}
const a=moveData[b.move],d=defs[b.i],dmg=Math.round((b.dmg||d.dmg)*(Gear.has(s,1)?.92:Gear.has(s,5)?.88:Gear.has(s,17)&&p.hp<HEROHP*.5?.77:1)*(1-.1*s.talents[2])*a[6]*(b.phase2?1.12:1)*(1+(s.day-1)*.08));
p.hp=Math.max(0,p.hp-dmg);p.face=sgn(b.x-p.x);p.stun=.259;p.flash=.21;p.inv=.48;
p.state='hurt';p.hold=0;p.chain=0;s.streak=0;
if(b.i===1)p.ki=Math.max(0,p.ki-13);
effect(p,'hit','#ff5843',1.15);audio('hurt');num('−'+dmg,p.x,p.z,210,'#ff7759',true);s.freeze=.075;emit('shake',12);
if(!p.hp)die(animals[b.i]+' · '+a[0])
}
function die(msg){s.mode='down';s.causes=msg;audio('fail');emit('release')}
function tell(b,m,echo=false){
const a=moveData[m];b.state='tell';b.move=m;b.ox=b.x;b.oz=b.z;b.face=sgn(p.x-b.x);
b.mark=0;b.evaded=false;b.full=b.timer=echo?.46:a[1]*(b.phase2?.83:1)*Math.max(.77,1-.055*(s.day-1));b.echo=echo;
if((m==='eruption'||m==='frost'))b.spots=[[p.x,p.z],[p.x-458,p.z>0?-77:73],[p.x+458,p.z>0?-77:73]];
if(!echo)audio(b.minor?'snarl':'roar');effect(b,'roar',color[b.i%5],m==='flame'?1.44:.73,150)
}
function ai(dt,b){
const d=defs[b.i];b.age+=dt;
if(b.hp<=0){b.deadTime+=dt;return}
const dx=p.x-b.x,dz=p.z-b.z,dist=abs(dx),dir=sgn(dx);
for(let k of ['guard','weak','flash'])b[k]=Math.max(0,b[k]-dt);
if(b.toughT>0&&(b.toughT-=dt)<=0){b.tough=Math.max(0,b.tough-1);b.toughT=b.tough?6:0}
if(b.scorch>0){b.scorch-=dt;b.poison-=dt;if(b.poison<=0){b.hp-=10;num(10,b.x,b.z,177,'#ff8c43');b.poison=.77;if(b.hp<=0){fall(b);return}}}
if(b.i===4&&b.hp<=b.max*.5&&!b.phase2&&p.state!=='ultimate'){
b.phase2=true;b.root=b.weak=0;b.shield=b.armor;b.guard=0;
notify('逆鳞再生　·　跳起躲开熔岩，或冲出红圈',3);tell(b,'eruption');return
}
if(b.root>0){b.root=Math.max(0,b.root-dt);return}
b.timer-=dt;
if(['idle','rest','break'].includes(b.state))b.x=cap(b.x+b.vx*dt,57,EDGE-57);b.vx*=Math.exp(-10*dt);
if(dist<d.sight)b.angry=true;
if(b.angry&&b.minor&&dist>911&&b.state==='idle'){b.angry=false;b.timer=.44}
if(!b.angry){
 if(!b.minor){b.face=dir;return}
 const target=b.home+135*sin(b.age*1.09+b.slot*1.7),delta=target-b.x;
 if(abs(delta)>2.2){b.face=sgn(delta);b.x+=cap(delta,-dt*122,dt*122);b.run+=dt*7}
 b.z=clampZ(mix(b.z,b.hz+15*sin(b.age*1.47+b.slot),dt*3));return
}
if(b.state==='break'){if(b.timer<=0){b.state='idle';b.timer=.12;b.shield=b.armor}return}
if(b.state==='idle'){
b.face=dir;if(b.i===4&&b.turn===0&&b.timer<=0&&b.pulse===0){b.pulse=1;notify('逆鳞挡住正面攻击　·　绕到身后，或按住 K 破防',3.3)}
if(b.i===1&&b.turn===0&&b.timer<=0&&b.pulse===0){b.pulse=1;notify('食念花螳会吸走你的气　·　上下移动，避开花镰',2.9)}
if(!b.pulse&&b.i===2){b.pulse=1;notify('霜瀑会在脚下凝结　·　按 I 跳起避开',2.3)}
if(!b.pulse&&b.i===3){b.pulse=1;notify('夜尾妖狐会折返追击　·　留一次闪避',2.3)}
let m=d.moves[b.turn%d.moves.length];if(b.phase2)m=['eruption','rush','flame','double','slam'][b.turn%5];
if(!b.minor&&dist>600&&!['flame','eruption','frost','shade'].includes(m))m='rush';
let range=Math.min(658,moveData[m][4]+d.r*.6);
if(dist>range||dist<d.r*.61||abs(dz)>24){
if(dist>range||dist<d.r*.61)b.x=cap(b.x+dt*(dist<d.r*.61?-1:1)*dir*d.speed,57,EDGE-57);
b.z=clampZ(b.z+cap(dz,-185*dt,185*dt));b.run+=dt*12
}
if(b.timer<=0&&dist<=range&&abs(dz)<33){b.turn++;tell(b,m)}
}else if(b.state==='tell'){
if(b.timer<=0){
b.state='attack';b.full=b.timer=moveData[b.move][2];const r=b.face;
let ground=b.move==='slam'||(b.move==='eruption'||b.move==='frost');
if((b.move==='eruption'||b.move==='frost')){for(let [x,z]of b.spots)fx('smash',x,z,2,r,b.move==='frost'?'#80edff':'#ff733f',1.2)}
else if(b.move==='flame')emit('breath',b.x,b.z,r,moveData.flame[4]+d.r);
else fx(ground?'smash':'claw',b.x+r*(ground?0:d.r*.83),b.z,ground?3:104,r,color[b.i%5],ground?1.63:1.14);
audio(ground?'smash':'kick');emit('shake',ground?9:4);
if(!['rush','shade'].includes(b.move))damage(b)
}
}else if(b.state==='attack'){
if(b.move==='rush'||b.move==='shade'){
b.x=cap(b.ox+b.face*(1-b.timer/b.full)*moveData[b.move][4],68,EDGE-68);
if(abs(p.x-b.x)<d.r+56)damage(b)
}else damage(b);
if(b.timer<=0){
if((b.move==='double'||b.move==='shade')&&!b.echo)tell(b,b.move,true);
else{b.state='rest';b.timer=moveData[b.move][3]*(b.phase2?.77:1)}
}
}else if(b.state==='rest'&&b.timer<=0){b.state='idle';b.timer=.14}
}
function step(dt,keys){
if(s.mode==='title'){s.world+=dt;return}
if(s.mode!=='live')return;
if(s.cut>0){s.cut=Math.max(0,s.cut-dt);return}
if(s.freeze>0){s.freeze=Math.max(0,s.freeze-dt);return}
s.slow=Math.max(0,s.slow-dt);if(s.slow)dt*=.46;
s.world+=dt;s.elapsed+=dt;
if(s.drop&&(s.drop.t-=dt)<=0)s.drop=null;
for(const k of ['transition','flash','notice','spend'])s[k]=Math.max(0,s[k]-dt);
if(s.showPanel>0&&p.state!=='ultimate'&&(s.showPanel-=dt)<=0){s.showPanel=0;s.mode='forge';s.firstSkill=false;emit('release');audio('learn');return}
if(!s.showPanel){
p.food=Math.max(0,p.food-dt*(Gear.has(s,6)?.68:1)*(p.speed>0?.61:.42)*(s.area===4?1.19:1));
}
p.ki=cap(p.ki+dt*(2.2+s.talents[1]*1.6)*(p.food>=60?1.6:1),0,maxKi(s));
if(s.echo>0&&(s.echo-=dt)<=0&&alive()){
fx('kick',s.echoX+s.echoDir*102,s.echoZ,117,s.echoDir,'#82ffea',1.22);
if(abs(monster().x-s.echoX)<defs[monster().i].r+164&&abs(monster().z-s.echoZ)<93){scoreHit(43,37,'echo',s.echoDir);audio('kick')}
}
action(dt,keys);
if(s.mode==='live'&&!s.cut){
 const local=foes();
 for(let b of local){
  if(s.mode!=='live')break;
  if((s.showPanel>0||p.state==='ultimate')&&b.hp>0){b.flash=Math.max(0,b.flash-dt);continue}
  ai(dt,b)
 }
 for(let b of local)if(b.minor&&b.hp>0&&b.state==='idle'&&b.angry&&p.state!=='ultimate'){
  for(let v of local)if(v!==b&&v.hp>0&&abs(v.z-b.z)<54&&abs(v.x-b.x)<defs[v.i].r+defs[b.i].r+23){
   b.x=cap(b.x+sgn(b.x-v.x)*dt*235,65,EDGE-65);
   b.z=clampZ(b.z+sgn(b.z-v.z)*90*dt)
  }
 }
}
emit('step',dt)
}
return {s,begin,step,press,equip,wearSet,seen,upgrade,refund,foes,monster,available,objects,danger,notify,close,alive,bargain}
}



