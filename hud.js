const hei='"Microsoft YaHei","PingFang SC",sans-serif',kai='"KaiTi","STKaiti","SimSun",serif',numface='"Bahnschrift","Arial",sans-serif';
const names=['休息 · 消耗一份干粮','摘取野果','食用蓝菇','打开物资袋','吸收念晶','启动木筏','进入水镜洞庭','触摸水镜','联络营地','进入潮下遗址','点亮石灯','返回海岸'];
let mouseX=-1,mouseY=-1,forgeDraft=null,forgeOpen=false,selected=0,talentIndex=0;
function font(s,x,y,h,col=ivory,align='left',weight=700,f=hei,shadow=1,lean=0){
c.save();c.font=weight+' '+h+'px '+f;c.textAlign=align;c.textBaseline='middle';c.translate(x,y);c.transform(1,0,-lean,1,0,0);
if(shadow){c.shadowColor='#071121c9';c.shadowBlur=shadow*4;c.shadowOffsetY=2*shadow}
c.fillStyle=col;c.fillText(String(s),0,0);c.restore()
}
function line(x,y,a,b,col,w=2){poly([[x,y],[a,b]],null,col,w)}
function slash(x,y,w,h,fill,stroke,l=1,sk=9){poly([[x+sk,y],[x+w,y],[x+w-sk,y+h],[x,y+h]],fill,stroke,l)}
function circle(x,y,r,col,w=1,n=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,-P/2,P*(2*cap(n)-.5));c.stroke()}
function fade(a,b,from,to){fill(0,0,VW,VH,shade(0,a,0,b,[[0,from],[1,to]]))}
function spark(x,y,n,col){c.save();c.translate(x,y);c.rotate(P*.25);fill(-n/2,-n/2,n,n,col);c.restore()}
function field(x,y,w,h){return mouseX>=x&&mouseX<x+w&&mouseY>=y&&mouseY<y+h}
function button(x,y,w,h,title,code,fn,active=true){
const over=field(x,y,w,h);
slash(x-4,y+6,w,h,'#060c18c4');slash(x,y,w,h,active?(over?'#fff5a9':gld):(over?'#27384b':'#071323c7'),active?'#fff1a8':'#e3edf48c',1,14);
font(title,x+26,y+h*.51,h*.4,active?dark:ivory,'left',900,hei,0,.06);
font(code,x+w-27,y+h*.52,h*.26,active?'#725321':gld,'right',700,numface,0);
handles.push({x,y,w,h,fn})
}
function bar(x,y,w,h,rate,col,sk=6){
slash(x,y,w,h,'#07121ce6','#f8f5e486',1,sk);
if(rate>0)slash(x+2,y+2,Math.max(1,(w-4)*cap(rate)),h-4,col,null,1,Math.min(sk-1,(w-4)*rate/2));
}
function stamp(x,y,size){
c.save();c.translate(x,y);c.rotate(-.077);
fill(0,0,size,size*1.71,'#d73a1a');c.lineWidth=2;c.strokeStyle='#fff9d5';c.strokeRect(4,4,size-8,size*1.71-8);
font('猎',size*.5,size*.49,size*.7,ivory,'center',900,kai,0);font('境',size*.5,size*1.18,size*.7,ivory,'center',900,kai,0);c.restore()
}
function opening(){
fill(0,0,1600,900,shade(0,0,959,350,[[0,'#051429da'],[.53,'#0d19295a'],[1,'#00254000']]));
fade(900,668,'#050d1aea','#071b2900');
const X=92;
font('W I L D　 I S L E　　 /　　 潮  痕',X+8,107,19,gld,'left',700,numface);
c.save();c.translate(X,226);c.rotate(-.066);c.transform(1,0,-.16,1,0,0);
for(let j=0;j<3;j++){
let y=j===1?9:0;
font('逆鳞岛'[j],j*142-5,y+6,153,'#0c1529','left',900,kai,2);
font('逆鳞岛'[j],j*142,y,153,'#fffbe6','left',900,kai,0)
}
poly([[7,99],[325,81],[431,85],[30,106]],gld);poly([[37,111],[206,94],[399,95]],'#fffadc');stamp(453,-36,53);
c.restore();
font('穿过五片猎区，带着五枚兽印活着离岛。',X+5,358,23,ivory,'left',600);
button(X,749,278,62,hasSave?'继续狩猎':'开始狩猎','ENTER   ›',()=>startRun(hasSave));
button(X+295,749,211,62,'实战演示','T   ›',reelStart,false);
button(X+519,749,189,62,'重看片头','P  ›',()=>input('KeyP'),false);
if(hasSave)button(X+721,749,191,62,wall<confirmRestart?'确认重开':'重新登岛','R',()=>startRun(false),false);
button(X+(hasSave?925:721),749,208,62,'保存离线版','O',saveGameFile,false);
font(wall<confirmRestart?'再次按 R 会清空本次进度，按 Esc 取消':wall<exportEnd?exportHint:'五域狩猎　 /　六系念能力　 /　五套猎装',X+6,846,17,'#fff3ce','left',600);
font('V  全屏　　B  声音'+(mute?'关':'开'),1512,815,18,'#fff9df','right',500);
font('01 — 05     /     逆 鳞 岛',1512,848,18,gld,'right',700)
}
function mark(x,y,k,col){
c.save();c.translate(x,y);c.strokeStyle=col;c.fillStyle=col;c.lineJoin='round';c.lineCap='round';
const path=(p,w=2.7)=>poly(p,null,col,w);
if(k===0){
for(let n=0;n<4;n++)slash(-17+n*7,-15+abs(n-1)*2,8,14,col,null,0,1.6);
poly([[-18,-1],[9,-1],[9,6],[14,-1],[19,1],[10,14],[-9,14]],col);
line(-10,2,5,4,'#172439',2)
}else if(k===1){
circle(1,0,12,col,2.3);circle(1,0,5,col,2.6);for(let j=0;j<5;j++){c.rotate(P*.4);poly([[-1,-9],[1,-23],[3,-10]],col)}
}else if(k===2){
poly([[-11,-3],[18,-19],[6,0],[21,-5],[-15,20],[-5,4],[-20,8]],col)
}else if(k===3){for(let j=0;j<3;j++){poly([[-20+j*3,-10+j*9],[19+j*2,-14+j*9],[9+j*2,-7+j*9]],col)}}
else if(k===4){for(let i=0;i<4;i++){c.rotate(P/2);path([[0,-6],[9,-14],[0,-23],[-4,-15],[0,-6]])}dot(0,0,4,col)}
else if(k===6){path([[-16,-10],[0,-18],[16,-10],[14,6],[0,19],[-14,6],[-16,-10]]);path([[-8,-1],[0,-6],[8,-1],[0,9],[-8,-1]],2)}
else{path([[-13,-5],[12,-5],[8,12],[-8,12],[-13,-5]]);path([[-6,-10],[-4,-16],[0,-17]]);path([[6,-10],[9,-17]]);line(-6,3,6,3,col,2)}
c.restore()
}
function huntCount(){return S.beasts.filter(b=>b.hp<=0).length}
function huntGoal(){
if(S.sanctum)return '潮下遗址　·　'+(S.field.flags.pearl?'潮珠已入手':'循金光点灯');
if(S.cave)return '沿洞庭向左回海岸，向右进森林';
if(huntCount()===5)return '回到海岸西侧，在木筏旁按 E 离岛';
if(S.beasts[S.area].hp<=0)return '本区已猎获　·　按 M 查看其余猎区';
return '狩猎 '+animals[S.area]+'　'+(S.beasts[S.area].x>pl.x?' ›':' ‹')
}
function attackTray(){
const p=pl,s=S,cfg=s.config;
const ready=cfg.vow===1?p.counter>0:cfg.vow===2?p.hp>18&&p.ki>=12:p.ki>=30;
const data=[
['J','连击',0,0,ivory,'KeyJ',0,true],
['K','蓄力',1,0,gld,'KeyK',0,p.ki>=18],
['L',formNames[cfg.form],2,p.skillCD,color[cfg.trait],'KeyL',Gear.cooldown(s,cfg.vow),ready],
['空格','闪避',3,p.cd,'#abdefe','Space',Gear.dash(s,false),true],
['R',p.ward>0?'护体中':'护体',6,p.wardCD,'#8affe2','KeyR',Gear.ward(s),p.ki>=(p.state==='charge'?42:24)],
['Q',ultNames[cfg.form],4,100-p.sp,'#6ef7ff','KeyQ',100,true]
];
data.forEach(([k,n,sym,t,col,code,max,enabled],i)=>{
const x=1027+i*97,y=805,u=t>0?cap(t/max):0;
const lit=enabled&&!u&&(i===5||i===2&&p.counter>0||field(x-41,y-45,86,101))||i===4&&p.ward>0;
if(lit)glow(x,y,82,col,.36+.078*sin(wall*5));
c.save();c.translate(x,y);c.rotate(-.032);
const points=[[-22,-36],[24,-36],[39,-4],[21,33],[-22,33],[-38,-3],[-22,-36]];
poly(points,lit?'#103345':'#061327db',col,2);
if(u>0){c.save();c.clip();fill(-39,33-70*u,78,70*u,'#000918db');c.restore()}
c.globalAlpha=u>0?.4:enabled?1:.34;mark(1,-3,sym,col);c.globalAlpha=1;
if(p.ward>0&&i===4)font(p.ward.toFixed(1),0,-3,20,'#c2ffdc','center',800,numface);
else if(u>0)font(i===5?Math.floor(p.sp)+'%':t.toFixed(1),0,-3,19,ivory,'center',800,numface);
const keyWidth=i===3?50:29;slash(-keyWidth*.5,21,keyWidth,21,col,null,0,3);
font(k,0,32,15,dark,'center',800,hei,0);font(n,0,61,17,lit?col:ivory,'center',700);c.restore();
handles.push({x:x-43,y:y-42,w:86,h:112,fn:()=>clickSkill(code)})
})
}
function hudTop(){
const s=S,p=pl,b=s.beasts[s.area];
fade(0,181,'#071123bb','#07112300');fade(900,733,'#06111fe6','#06111f00');
slash(44,41,424,96,'#0b1b2bb5',null,1,18);
c.save();c.beginPath();c.moveTo(56,32);c.lineTo(175,32);c.lineTo(149,134);c.lineTo(30,134);c.closePath();c.clip();
if(tex.poster){
const bb=tex.poster;c.save();c.translate(192,0);c.scale(-1,1);
c.drawImage(bb,bb.width*.535,bb.height*.135,bb.width*.337,bb.height*.453,8,25,166,120);c.restore()
}else{fill(28,29,151,109,dark);mark(98,80,4,aqua)}c.restore();line(174,32,148,134,gld,3);
font('猎人',193,49,19);font(Math.ceil(p.hp)+'  /  '+HEROHP,420,49,19,ivory,'right',800,numface);
bar(183,69,250,18,p.hp/HEROHP,p.hp<42?'#ff4f39':'#69f7ba');

bar(175,94,208,12,p.ki/maxKi(s),'#53bfff');font((s.mirror?'镜 ':'气 ')+Math.floor(p.ki)+'/'+maxKi(s),390,101,14,'#e8f7ff');
font('饱食',166,123,15,ivory);bar(208,118,130,9,p.food/100,p.food<20?'#ff5e3c':gld,3);
font(Math.ceil(p.food),346,123,15,p.food<20?'#ff6946':ivory,'left',700,numface);
if(p.ward>0)font('护体 '+p.ward.toFixed(1),390,123,15,'#a7ffe9');
let n=s.area;
if(!s.cave&&b.hp>0&&(b.angry||abs(b.x-p.x)<971)){
let co=color[n],x=800;
font((n===4?'岛主　':'')+animals[n]+(b.phase2?'  ·  狂暴':''),x,41,28,ivory,'center',900,kai);
bar(554,69,498,15,b.hp/b.max,b.phase2?'#ff572e':'#f75c40');
bar(597,92,406,8,b.shield/b.armor,'#ffd363',4);spark(546,76,10,gld);spark(1060,76,10,gld);
let word=b.root>0?'定身':b.state==='break'?'破防　·　伤害提升':b.guard>0?'坚　·　用 K 或 L 击破':b.state==='tell'?moveData[b.move][0]:b.scorch>0?'灼烧':b.i===4&&b.weak<=0&&b.face*(p.x-b.x)>=0?'逆鳞　·　正面减伤':'';
if(word)font(word,800,120,20,b.state==='tell'?'#ffe1aa':co,'center',800)
}else{
font(huntGoal(),800,54,22,ivory,'center',700);
for(let i=0;i<5;i++){
const x=748+i*26; spark(x,92,14,'#071321d0');spark(x,92,11,s.beasts[i].hp<=0?color[i]:'#d5dfea5c');
if(s.beasts[i].hp>0)spark(x,92,8,'#142336')
}
}
font('第 '+s.day+' 猎季　 /　'+(s.sanctum?'潮下遗址':s.cave?'水镜洞庭':'0'+(n+1)+'   '+zoneNames[n])+'　 /　兽印 '+huntCount()+'⁄5',1558,51,20,ivory,'right',700);
let X=1561;
const pending=s.points>0&&s.talents.some(v=>v<2);
for(const [title,key,w,co] of [['Esc 手册','Escape',91],['M 地图','KeyM',80],['N 念能力','KeyN',97],['U 天赋'+(pending?' +'+s.points:''),'KeyU',pending?106:84,pending?gld:ivory],['G 装备'+(s.gear.fresh.length?' ◆':''),'KeyG',s.gear.fresh.length?101:83,s.gear.fresh.length?aqua:ivory]]){
X-=w;const x=X,over=field(x,70,w,41);
slash(x,73,w-3,35,over?'#28364af1':'#061628a3',over?gld:null,1,7);
font(title,x+w*.5-2,90,16,co||ivory,'center',700);
handles.push({x,y:70,w,h:41,fn:()=>input(key)})
}
if(s.streak>1){
font(s.streak,113,297,68,gld,'right',900,numface,1.8,.17);font('连击',120,304,24,ivory,'left',900,kai,1,.12);bar(46,337,118,6,p.chain/1.66,'#ffe16d',2)
}
slash(40,798,193,63,'#061b2dbf','#ead4968c');mark(77,830,5,gld);font('F　干粮  × '+p.bread,112,831,18);
handles.push({x:40,y:798,w:193,h:63,fn:()=>input('KeyF')});
const title=s.config.vow===0?'':vows[s.config.vow]+'  /  ';
font(title+natures[s.config.trait]+' · '+formNames[s.config.form],252,820,24,color[s.config.trait],'left',800,kai);

font(p.counter>0?'反击窗口  '+p.counter.toFixed(1)+' 秒':p.food<15?'饥饿　·　尽快进食':'本区小兽  '+s.packs[n].filter(m=>m.hp<=0).length+' / '+s.packs[n].length+'　　必杀  '+ultNames[s.config.form],253,852,16,ivory);
if(s.notice>0){
let w=Math.max(282,22*s.hint.length+38);c.save();c.globalAlpha=cap(s.notice*3.7);
slash(800-w*.5,718,w,43,'#071423d9');font(s.hint,800,741,19,ivory,'center',600);c.restore()
}else if(s.elapsed<13){
font('WASD 移动　·　J 连击　·　按住 K 破防',775,828,18,ivory,'center',700)
}
attackTray();Bonds.hud();Harbor.hud()
}
function floatUI(){
const s=S,p=pl,b=ctrl.monster(),y=groundY(p.z)-p.air;
let spots=[];
for(const foe of ctrl.foes()){
if(foe.hp<=0||abs(foe.x-camX)>927)continue;
const b=foe,telling=b.state==='tell'&&b.root<=0;
if(!b.minor&&!telling)continue;
const x=b.x,w=b.minor?106:154;
let Y=groundY(b.z)-foeHeight(b)-(b.minor?28:37);
if(abs(x-p.x)<150)Y=Math.min(Y,y-278);
if(b.minor&&abs(x-s.beasts[s.area].x)<225&&s.beasts[s.area].hp>0)Y=Math.min(Y,groundY(s.beasts[s.area].z)-foeHeight(s.beasts[s.area])-40);
for(let i=0;i<5&&spots.some(o=>abs(o.x-x)<(w+o.w)*.5+6&&abs(Y-o.y)<57);i++)Y-=57;
spots.push({x,y:Y,w});
if(b.minor){
const alert=b.angry||b.hp<b.max;
c.save();c.globalAlpha=alert?1:.83;
if(!telling){
slash(x-52,Y-17,104,26,'#081525c9',null,0,5);
font(animals[b.i],x,Y-4,15,alert?ivory:'#dce9ee','center',700)
}
bar(x-51,Y+10,102,8,b.hp/b.max,alert?'#ff724d':'#ffc17e',3);
c.restore()
}
if(telling){
const f=cap(1-b.timer/b.full),a=!b.evaded&&b.timer<=.278&&ctrl.danger(b,.13),h=b.minor?29:39;
if(a)glow(x,Y,61,'#ffca48',.48);
const tY=b.minor?Y-26:Y-20;
slash(x-w/2,tY,w,h,a?'#ffd653':'#2e0c19ed',a?'#fff3cb':'#ff6234');
font(a?'闪避！':moveData[b.move][0],x,tY+h*.5,b.minor?16:20,a?dark:ivory,'center',900,hei,0);
fill(x-w/2+3,tY+h+1,f*(w-6),3,gld)
}
}
if(p.state==='charge'){bar(p.x-61,y-261,126,13,p.hold,gld);if(p.hold>.96)font('满蓄',p.x,y-280,18,gld,'center')}
let o=ctrl.available();
if(o){let x=cap(o.x,camX-457,camX+457),Y=groundY(o.z)-[190,185,148,128,171,311,143,214,205,283,222,260][o.id];
const close=abs(p.x-o.x)<126;
if(close)Y=Math.min(y-285,Y);
const name=o.id===10&&S.field.flags['lamp'+o.key]?'石灯已明':names[o.id],w=name.length*18+77;
if((b.state==='tell'||b.state==='attack')&&abs(b.x-x)<200)x+=sgn(x-b.x)*182;
for(let i=0;i<4&&spots.some(q=>abs(x-q.x)<(w+q.w)*.5+12&&abs(Y-q.y)<58);i++)Y-=60;
x=cap(x,camX-540+w/2,camX+540-w/2);
slash(x-w/2,Y-19,w,40,'#061827ed','#ffe8a7a6');
slash(x-w/2+5,Y-15,38,32,gld,null,1,6);
font('E',x-w/2+24,Y+2,19,dark,'center',900,numface,0);
font(name,x+16,Y+2,17,ivory,'center');
const top=groundY(o.z)-(o.id<6?(atlas.items[o.id].base-atlas.items[o.id].top)*propW(o)/atlas.items[o.id].w:86);
if(!close||abs(p.x-o.x)>83){const y2=Math.max(Y+39,top-12);
line(x,Y+22,o.x,y2,'#ffe7a97f',1.3);spark(o.x,y2,7,gld)}
const anchorX=(x-camX)*(camZ+zoomFX)+800,anchorY=(Y-camY-555)*(camZ+zoomFX)+555;
handles.push({x:anchorX-w*.53,y:anchorY-26,w:w*1.06,h:52,fn:()=>input('KeyE')})
}
if(!o&&p.x<430)font('‹   '+(S.cave?zoneNames[0]:zoneNames[(S.area+4)%5]),camX-420,585,22,ivory,'center');
if(!o&&p.x>EDGE-430)font((S.sanctum?zoneNames[0]:S.cave?zoneNames[1]:zoneNames[(S.area+1)%5])+'   ›',camX+420,585,22,ivory,'center');
for(let t of labels){
const k=t.age/.91;c.save();c.globalAlpha=cap(1.8-1.9*k);let y1=t.y-75*(1-(1-k)**3);
const size=(t.big?37:25)*(1+.19*Math.sin(Math.min(P,k*8)));
font(t.msg,t.x,y1,size,t.col,'center',900,hei,1.35,.13);
c.restore()
}
}
function backdrop(title,sub){
fill(0,0,1600,900,'#031326b0');fill(0,0,1600,900,shade(0,0,1300,900,[[0,'#031023ea'],[1,'#0414288a']]));
stamp(92,69,40);font(title,153,102,55,ivory,'left',900,kai);font(sub,520,111,20,gld,'left',600);
line(90,158,1510,158,'#bcb79569',1);spark(90,158,9,gld)
}
function selectForge(row,i){
const key=['form','trait','vow'][row];
if(row===1&&!S.learned[i])return;
selected=row;forgeDraft[key]=i;IsleAudio.play('click')
}
function commitForge(){
S.config={...forgeDraft};forgeOpen=false;ctrl.close();ctrl.notify('已习得「'+natures[S.config.trait]+' · '+formNames[S.config.form]+'」　按 L 发动');
IsleAudio.play('learn');persist()
}
function forge(){
if(!forgeOpen){forgeDraft={...S.config};selected=0;forgeOpen=true}
const f=forgeDraft;
backdrop('念能力开发','系别决定技能与必杀。兽印来自猎区首领，制约会改变技能的代价。');
const data=[
[forms,['短距突进，重击破防','远距直线念波','闪至敌人身后','拉近目标，短暂定身','召唤范围冰刺','汲取生命和气']],
[natures,['使目标短暂定身','命中恢复生命','额外削减韧性','使目标更易受伤','持续灼烧','不附加兽印效果']],
[vows,['消耗 30 气','极限闪避后 4 秒内免气耗','消耗 18 生命与 12 气']]
];
for(let j=0;j<3;j++){
const yy=219+j*145,labels=data[j][0],w=1430/labels.length;
font(['一　选择系别','二　融入兽印','三　制约与誓约'][j],94,yy-23,20,j===selected?gld:ivory);
for(let i=0;i<labels.length;i++){
let x=92+i*w,is=f[['form','trait','vow'][j]]===i,locked=j===1&&!S.learned[i],hover=field(x,yy,w-12,94);
const col=j===1?color[i]:gld;
slash(x,yy,w-12,94,is?'#254155f7':hover&&!locked?'#264559cc':'#091b30e0',is?col:'#e3ead448',is?2:1);
c.save();c.globalAlpha=locked?.56:1;
font(labels[i]+(j===0?' · '+formNames[i]:''),x+21,yy+29,20,is?col:ivory);
font(locked?'猎获'+animals[i]+'后解锁':data[j][1][i],x+19,yy+65,16,'#dce9ed','left',500);
if(is)spark(x+w-35,yy+27,11,col);
c.restore();
if(!locked)handles.push({x,y:yy,w:w-12,h:94,fn:()=>selectForge(j,i)})
}
}
const col=color[f.trait],x=177;
glow(x,740,162,col,.22);Sakuga.aura(c,x,823,147,82,col,.69,wall,false);
cel('hunter',[11,4,5,7,9,10][f.form],x-6,823,.545,1);
font('L　'+natures[f.trait]+' · '+formNames[f.form],304,704,34,col,'left',900,kai);
font('Q　'+ultNames[f.form],304,757,31,ivory,'left',900,kai);
font(vows[f.vow]+'　 /　冷却 '+(Number(Gear.cooldown(S,f.vow).toFixed(2)))+' 秒　 /　威力 ×'+[1,2.24,1.69][f.vow].toFixed(2),658,708,20,ivory);
font(['突进重击，击碎韧性','直线贯穿，波及后排','突入敌阵，连击路径上的敌人','锁住敌群，将小兽拉向中心','冰封大范围敌人','令目标易伤，恢复 37 生命并回满气'][f.form],658,757,18,'#d1e9ea');
button(1128,696,377,69,'确定并装备','ENTER  ›',commitForge);
font('点击选项或用方向键切换　　Esc 取消',304,818,18,'#e0eff4','left',500)
}
function spendTalent(i){
if(S.mode!=='talent'||!Number.isInteger(i)||i<0||i>=6)return;
talentIndex=i;
if(S.talents[i]<2&&S.points>0)ctrl.upgrade(i)
}
function resetTalents(){if(S.mode==='talent')ctrl.refund()}
function talent(){
backdrop('气的修行','每猎获两只小兽或一只首领可得 1 点。每项可升两级，随时可以重新分配。');
font(S.talents.every(v=>v===2)?'全部满级':'可用点数　'+S.points,1506,109,25,gld,'right');
for(let i=0;i<6;i++){
const x=94+i%3*481,y=215+Math.floor(i/3)*226,w=450,h=200,rank=S.talents[i],co=['#76dfff','#84f6ce','#9cbdff','#ff995d','#ee9cef','#ffda67'][i];
const hot=field(x,y,w,h),focused=i===talentIndex,ready=S.points>0&&rank<2;
slash(x,y,w,h,shade(x,y,x+w,y+h,[[0,focused||hot?'#29465e':'#11283e'],[1,'#071527f0']]),focused?gld:hot?co:'#dfedff57',focused?2.5:1,17);
const cx=x+67,cy=y+65;
glow(cx,cy,84,co,.11+.11*rank);circle(cx,cy,34,co,1.5);
mark(cx,cy,[1,4,6,0,3,2][i],co);
font(talentNames[i],x+121,cy-4,35,ivory,'left',900,kai);
for(let j=0;j<2;j++){spark(x+352+38*j,cy-6,18,co);if(rank<=j)spark(x+352+38*j,cy-6,14,'#0b1b30')}
font('每级　'+talentDesc[i],x+38,y+119,18,'#e4f2fc','left',500);
line(x+36,y+143,x+w-41,y+143,'#bfd8f62e',1);
font('按 '+(i+1)+'　 /　'+rank+' 级',x+38,y+170,17,co);
font(rank===2?'已满级':ready?'升级　＋':'点数不足',x+w-41,y+170,18,ready?gld:'#9aafc3','right');
handles.push({x,y,w,h,fn:()=>spendTalent(i)})
}
font('点击或按 1 – 6 加点　　方向键选择，Enter 升级',97,729,19,ivory);
font('气上限 '+maxKi(S)+(S.mirror?'　·　镜身缔约中':'')+'　　 已投入 '+S.talents.reduce((x,y)=>x+y,0)+' / 12 点',97,780,19,aqua);
button(815,728,321,66,'免费重置','R',resetTalents,false);
button(1160,728,342,66,'返回狩猎','U  ›',ctrl.close)
}
function huntPortrait(n,x,y,w,h,opacity=1){
const a=atlas[artMon[n]][0],k=Math.min(w/a.w,h/Math.max(1,a.base-a.top));
drop(x,y+1,a.w*k*.54,.83*opacity);
cel(artMon[n],0,x+(a.w*.5-a.ax)*k,y,k,-1,0,opacity)
}
function map(){
backdrop('环岛手绘图','沿左右边界走出猎区即可换区。海岸以西直达火口，五区首尾相连。');
font('兽印　'+huntCount()+' / 5',1506,109,24,gld,'right');
for(let n=0;n<5;n++){
const x=90+n*287,w=270,act=!S.cave&&S.area===n,slain=S.beasts[n].hp<=0,pack=S.packs[n];
c.save();c.beginPath();c.rect(x,206,w,475);c.clip();
let im=tex[zoneArt[n]],sw=Math.min(im.width,im.height*w/287);
c.drawImage(im,(im.width-sw)*.5,0,sw,im.height,x,206,w,287);
fill(x,206,w,475,shade(0,206,0,681,[[0,'#07172daf'],[.24,'#09142900'],[.41,'#09142926'],[.60,'#071629'],[1,'#091429fa']]));
font('0'+(n+1),x+19,237,26,ivory,'left',800,numface);
if(act)font('所在猎区',x+w-17,236,17,gld,'right');
huntPortrait(n,x+w*.5,455,246,183,slain?.55:1);
font(zoneNames[n],x+20,488,31,act?gld:ivory,'left',800,kai);
font(animals[n]+'　/　'+natures[n],x+20,535,19,color[n]);
font(slain?'已猎获':'待狩猎',x+20,575,16,slain?aqua:ivory);
font(animals[5+n]+'  '+pack.filter(m=>m.hp<=0).length+'/'+pack.length,x+w-20,575,16,ivory,'right');
const xo=x+24,span=w-48;line(xo,632,xo+span,632,'#f0e6d68b');
for(let o of S.items[n])if(!o.done)spark(xo+o.x/EDGE*span,632,o.id===5?12:8,o.id===6?aqua:gld);
if(!slain)spark(xo+S.beasts[n].x/EDGE*span,632,10,coral);
if(act){let k=xo+pl.x/EDGE*span;poly([[k-7,611],[k+7,611],[k,624]],ivory)}
c.restore();c.strokeStyle=act?gld:'#fff7e355';c.lineWidth=act?3:1;c.strokeRect(x,206,w,475)
}
button(1170,754,337,61,'返回狩猎','M  ›',ctrl.close);
for(let i=0;i<3;i++){spark(103+i*233,744,11,[gld,aqua,coral][i]);font(['补给与设施','水镜洞口','首领位置'][i],123+i*233,744,18)}
font(S.sanctum?'当前位置　潮下遗址　／　靠近金色石灯按 E，左右两端均可返回海岸。':S.cave?'当前位置　水镜洞庭　／　向左回海岸，向右进森林。':'集齐五枚兽印，回到遇难海岸西侧的木筏旁按 E 离岛。',95,801,20)
}
function help(){
backdrop('猎人手册','集齐五枚兽印，回到海岸西侧，在木筏旁按 E 离岛。');
const rows=[
['W A S D','左右移动，上下避开敌人，按 Shift 加速。小兽可以绕开。'],
['J　连击','长按自动出拳并回气。遭遇「坚」时换 K 或 L 击破。'],
['K　蓄力','消耗 18 气，按住约 0.85 秒后松开。打空黄色韧性条可破防。'],
['空格  /  I','按移动方向闪避或用 I 跳起。红色预警变金时闪避可反击。'],
['N  /  L','用 N 搭配系别、兽印和制约，再按 L 发动技能。'],
['U  /  R','U 分配天赋。按 R 消耗 24 气护体，可抵挡一次攻击。'],
['G  /  C','G 换装，C 联络营地接委托、交易和强化。学会共鸣后用 L 命中接 J 或 K。'],
['Q　必杀','连击和极限闪避积攒爆发。满 100 后，靠近敌人释放系别必杀。'],
['E  /  F','按 E 拾取、休息或进入洞庭。按 F 消耗干粮，恢复生命与饱食。'],
['M / B / H / V','地图、声音、隐藏界面、全屏。跨区和猎获时自动记录进度。']
];
for(let j=0;j<rows.length;j++){
let y=202+j*55;font(rows[j][0],101,y,21,gld);font(rows[j][1],294,y,20,ivory,'left',500);
}
if(S.cave){
cel('hunter',5,1284,525,.87,-1,.36);
font('水镜洞庭',1284,591,34,ivory,'center',900,kai);
font('向左回到海岸，向右前往森林。',1284,640,18,gld,'center')
}else{
huntPortrait(S.area,1280,525,394,288);
font(animals[S.area],1280,591,34,ivory,'center',900,kai);
font(['看准扑击，朝它闪过去。','当心连斩第二击。','闪出冰面上的攻击范围。','留意狐影的下一次攻击。','半血后，跳出熔岩。'][S.area],1280,640,18,gld,'center')
}
button(1210,765,288,61,'继续狩猎','ESC  ›',ctrl.close);
button(96,765,200,61,'开发念','N',()=>input('KeyN'),false);
button(314,765,207,61,'气天赋','U',()=>input('KeyU'),false);
button(538,765,201,61,'地图','M',()=>input('KeyM'),false);
button(756,765,203,61,mute?'声音开':'声音关','B',()=>input('KeyB'),false);
button(976,765,217,61,'回到标题','HOME',()=>input('Home'),false)
}
function finish(){
const won=S.mode==='victory';fill(0,0,VW,VH,shade(0,0,1404,0,[[0,'#03101af8'],[1,'#06132645']]));
font(won?'五印归航':'狩猎失败',121,270,93,ivory,'left',900,kai,2,.12);
font(won?'第 '+S.day+' 猎季　/　木筏已经驶离这片海岸':'倒在了「'+S.causes+'」',129,378,25,gld);
font('本季兽印　'+huntCount()+' / 5　　猎获小兽　'+S.minorKills+' / 20　　积分　'+S.score,129,460,22);
font('最长连击　'+S.comboBest+'　　极限闪避　'+S.dodges+'　　装备　'+S.gear.bag.length+' / 20',129,508,22);
font(won?'下个猎季保留装备和念能力，岛上魔兽变强。':'保留装备和已猎获的兽印，从本区重新挑战。',129,581,21);
button(125,687,405,70,won?'下一个猎季':'重新挑战','ENTER  ›',()=>input('Enter'));
if(won)button(556,687,310,70,'留在岛上','ESC',()=>input('Escape'),false)
}
function hud(){
if(S.mode!=='forge')forgeOpen=false;
if(S.mode==='title')opening();
if(S.mode==='live'){hudTop();Locker.toast()}
if(S.mode==='gear')Locker.draw();
if(S.mode==='forge')forge();
if(S.mode==='mirror'){
fade(900,278,'#021120f5','#0715232a');font('镜中人',98,492,66,ivory,'left',900,kai);
font('“把一半的气交给我。从今往后，你出第三脚时，我会替你再踢一脚。”',101,573,26,ivory);
font('缔约后，本轮气量上限减半。也可以饮下泉水，补满生命、饱食和爆发值。只能选一次。',101,640,21,gld);
button(100,726,348,69,'与镜身缔约','1',()=>ctrl.bargain(true));
button(481,726,332,69,'饮下泉水','2',()=>ctrl.bargain(false),false);
button(850,726,254,69,'离开','ESC',ctrl.close,false)
}
if(S.mode==='talent')talent();
if(S.mode==='map')map();
if(S.mode==='help')help();
if(['victory','down'].includes(S.mode))finish()
}




