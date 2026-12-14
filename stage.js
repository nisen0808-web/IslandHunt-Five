const screen=document.getElementById('screen'),c=screen.getContext('2d',{alpha:false}),VW=1600,VH=900;
const gld='#ffd05d',aqua='#70efff',ivory='#fff8df',coral='#ff7144',dark='#091428',azure='#64bfff';
const randGen=n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
const rr=randGen(459);
const motes=Array.from({length:174},()=>[rr(),rr(),rr(),rr(),rr()]);
const cells={
hunter:[[35,1,218,313,150],[343,16,596,310,470],[671,17,882,312,793],[980,14,1220,312,1094],[14,329,286,625,151],[311,315,607,626,423],[672,384,871,625,786],[977,315,1196,536,1095]],
fight:[[35,630,259,939,155],[316,706,581,936,447],[644,640,908,938,765],[943,648,1254,939,1096],[16,941,222,1254,130],[293,957,603,1239,436],[623,1032,917,1236,798],[979,1015,1206,1253,1090]],
storm:[[26,31,344,312,170],[364,55,704,321,509],[713,53,1086,280,886],[8,344,331,691,163],[308,419,712,691,492],[714,499,1086,667,862]],
mantis:[[10,732,316,1021,170],[344,762,690,1021,518],[702,810,1086,1005,875],[10,1051,321,1401,168],[320,1113,718,1379,509],[704,1215,1086,1364,869]],
drake:[[5,48,355,315,164],[366,60,717,314,528],[724,91,1083,290,890],[5,379,355,673,167],[359,458,715,667,514],[718,512,1086,662,892]],
items:[[17,739,344,1064],[360,748,723,1062],[731,849,1077,1059],[35,1128,313,1426],[366,1111,700,1423],[723,1109,1083,1424]]
};
const groundY=z=>(S?.cave?724:S?.area===0?704:713)+.50*z,dp=z=>1+z*.00117;
const atlas={},zoneArt=['coast','woods','frost','shrine','nest'];
const zoneShift=[56,32,0,0,0,0,0],zoneFloor=[620,625,626,625,632,640,640],zoneHeight=[929,929,792,792,929,929,929];
function mini(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
// Each biome has a separate, stationary choice of horizon and movable ground texture.
function installFiveArt(){
  const land=tex.north;
  const seam=Math.floor(land.height*.5);
  for(const [id,top,bottom] of [['frost',0,seam-2],['shrine',seam+2,land.height]]){
    const q=mini(land.width,bottom-top);
    q.getContext('2d').drawImage(land,0,-top);
    tex[id]=q;
  }
  // Measured contours; the second stag attack and last fox sweep cross the printed grid.
  function sheet(name,img,w,h,rects){
    tex[name]=img;
    cells[name]=rects.map(row=>row.map((v,i)=>Math.round(v*(i%2?img.height/h:img.width/w))))
  }
  sheet('stag',tex.chieftains,1086,1448,[
    [40,3,316,335,171],[375,18,683,336,532],[728,23,1073,316,889],
    [35,349,316,707,181],[331,435,718,699,507],[720,503,1086,690,875]
  ]);
  sheet('fox',tex.chieftains,1086,1448,[
    [27,719,349,1034,149],[375,719,705,1033,510],[726,728,1082,1009,879],
    [36,1067,339,1434,158],[339,1116,716,1428,492],[715,1220,1086,1422,869]
  ]);
  sheet('crab',tex.minions,971,1619,[[0,67,285,312,145],[301,73,624,296,468],[625,78,971,306,814]]);
  sheet('boar',tex.minions,971,1619,[[0,376,294,628,141],[294,378,626,628,455],[627,367,971,614,794]]);
  sheet('weasel',tex.minions,971,1619,[[6,674,302,927,122],[303,723,635,917,438],[636,709,971,890,772]]);
  sheet('bat',tex.minions,971,1619,[[38,972,234,1277,127],[291,952,608,1275,440],[608,1043,971,1272,772]]);
  sheet('lizard',tex.minions,971,1619,[[0,1385,297,1572,135],[297,1386,629,1560,456],[629,1373,971,1569,796]]);
}
installFiveArt();
for(const [name,rows] of Object.entries(cells)){
atlas[name]=rows.map(([l,t,r,b,anchor],i)=>{
let q=mini(r-l,b-t),ctx=q.getContext('2d',{willReadFrequently:true});
ctx.drawImage(tex[name],-l,-t);

let data=ctx.getImageData(0,0,q.width,q.height),px=data.data;
for(let j=0;j<px.length;j+=4){
let a=px[j+3];if(a<(tex[name]===tex.minions||tex[name]===tex.chieftains?78:42)){px[j+3]=0;continue}
const X=l+j/4%q.width,Y=t+Math.floor(j/4/q.width);
if(name==='storm'&&(i===3||i===4)){
const cut=Y<553?334:Math.max(298,334-(Y-553)*.51);
if(i===3?X>=cut:X<cut)px[j+3]=0
}
if(name==='mantis'&&(i===4||i===5)){
const cut=Y<1218?719:704;
if(i===4?X>=cut:X<cut)px[j+3]=0
}
}
ctx.putImageData(data,0,0);
const flash=mini(q.width,q.height),fc=flash.getContext('2d');fc.drawImage(q,0,0);fc.globalCompositeOperation='source-in';fc.fillStyle='#fffcda';fc.fillRect(0,0,q.width,q.height);

const shadeMask=mini(q.width,q.height),mask=shadeMask.getContext('2d');
let base=q.height,top=q.height;
for(let Y=0;Y<q.height;Y++){
let run=0,maxRun=0;
for(let X=0;X<q.width;X++){
let j=(Y*q.width+X)*4;
if(px[j+3]>165){run++;if(run>maxRun)maxRun=run}else run=0
}
if(maxRun>Math.max(3,Math.floor(q.width*.011))){base=Y+1;top=Math.min(top,Y)}
}
mask.drawImage(q,0,0);mask.globalCompositeOperation='source-in';mask.fillStyle='#1e1630';mask.fillRect(0,0,q.width,q.height);
const ax=anchor?anchor-l:q.width*.5;
const pads=[];let left=null,last=null;
for(let X=0;X<q.width;X++){
let hit=false;
for(let Y=base-1;Y>=Math.max(0,base-Math.round(q.height*.046));Y--)if(px[4*(Y*q.width+X)+3]>178){hit=true;break}
if(hit){if(left===null)left=X;last=X}
if(left!==null&&((X-last)>9||X===q.width-1)){
if(last-left>5)pads.push([(left+last)/2-ax,(last-left)*.61]);left=null
}
}
return {q,flash,shadeMask,pads,ax,base,top,w:q.width,h:q.height}
})
}
function poly(list,fill,stroke,w=1){c.beginPath();for(let p of list)c.lineTo(...p);if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function dot(x,y,r,col,sy=r){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,sy,0,0,2*P);c.fill()}
function glow(x,y,r,col,a=1){if(r<1)return;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.save();c.globalAlpha*=cap(a);c.globalCompositeOperation='lighter';dot(x,y,r,g);c.restore()}
function shade(x,y,X,Y,stops){let g=c.createLinearGradient(x,y,X,Y);stops.forEach(([n,v])=>g.addColorStop(n,v));return g}
function fill(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function drop(x,y,w,scale=1){
c.save();c.translate(x,y);c.scale(w,w*.17);let g=c.createRadialGradient(0,0,0,0,0,1);
g.addColorStop(0,'#110d1dcd');g.addColorStop(.45,'#1c122191');g.addColorStop(1,'#11112100');c.globalAlpha*=scale;dot(0,0,1,g);c.restore()
}
function cel(name,i,x,y,scale,face=1,flash=0,opacity=1,gearLook=undefined){
if(name==='hunter'&&i>=8){name='fight';i-=8}const a=atlas[name][i];c.save();c.globalAlpha*=cap(opacity);c.translate(x,y);c.scale(scale*face,scale);c.drawImage(wardrobeCel(name,i,a,gearLook),-a.ax,-a.base);
if(flash>0){c.globalAlpha*=cap(flash);c.drawImage(a.flash,-a.ax,-a.base)}
c.restore()
}
let ctrl,S,pl,camX=1220,camZ=1,camY=0,shake=0,particles=[],shots=[],ghosts=[],labels=[],pausedBefore='live',wall=0;
const keys=new Set();let mute=false,noui=false,handles=[],tipTime=0,zoomFX=0;
function receive(type,...a){
if(type==='fx'){let [id,x,z,h,k,col,size]=a;Sakuga.emit(id,x,groundY(z)-h*dp(z),k,col,size)}
else if(type==='sound')IsleAudio.play(a[0]);
else if(type==='label')labels.push({x:a[1],y:groundY(a[2])-a[3],msg:a[0],col:a[4],big:a[5],age:0});
else if(type==='beam'||type==='breath')shots.push({type,a,age:0});
else if(type==='shake'){shake=Math.max(shake,a[0]);zoomFX=Math.min(.13,.006*a[0])}
else if(type==='ghost')ghosts.push({x:pl.x,y:groundY(pl.z)-pl.air,i:heroPose(),k:pl.face,age:0});
else if(type==='release'){keys.clear();transient.clear()}
else if(type==='gather'){const o=a[0];finds.push({...o,born:S.world});pl.reach=.32;pl.reachSide=sgn(o.x-pl.x)}
else if(type==='track')makeTrack(a[0]);
else if(type==='change'){clearTerrainFX();snapCam();Sakuga.clear();shots=[];labels=[];ghosts=[]}
else if(type==='save')persist();
else if(type==='step'){
Sakuga.step(a[0]);for(let arr of [labels,shots,ghosts])for(let e of arr)e.age+=a[0];
labels=labels.filter(e=>e.age<.91);shots=shots.filter(e=>e.age<.46);ghosts=ghosts.filter(e=>e.age<.25)
}
}
function snapCam(){camX=cap(pl.x+pl.face*175,556,EDGE-556);camZ=1;camY=0;shake=0;zoomFX=0}
function camera(dt){
const b=ctrl.monster(),fin=pl.state==='ultimate'&&S.fin,focus=fin?S.fin.tx:b.x;
const distance=abs(pl.x-focus),fight=fin||ctrl.alive()&&distance<1110;
let tx=fight?mix(pl.x,focus,fin?.46:.388):pl.x+pl.face*123;
let targetZ=!fight?1:mix(1,fin?1.15:b.minor?1.16:1.26,cap((887-distance)/738));
if(fight&&!fin){
  // Keep simultaneous threats visible even when the nearest one changes sides.
  let l=pl.x,r=pl.x;
  for(const e of ctrl.foes()){
    if(e.hp<=0||!e.angry||abs(e.x-pl.x)>840)continue;
    l=Math.min(l,e.x);r=Math.max(r,e.x)
  }
  if(l<pl.x&&r>pl.x){
    tx=mix(pl.x,(l+r)*.5,.88);
    targetZ=Math.min(targetZ,cap(1280/(r-l),1,1.15))
  }
}
if(S.mode==='title'){tx=1303+sin(wall*.47)*36;targetZ=1.095}
camZ=mix(camZ,targetZ,1-Math.exp(-dt*3.6));
const minX=560/camZ;camX=mix(camX,cap(tx,minX,EDGE-minX),1-Math.exp(-dt*6.7));camX=cap(camX,pl.x-518,pl.x+518);
camY=mix(camY,(pl.z*.29-pl.air*.14),1-Math.exp(-dt*4));
shake=Math.max(0,shake-58*dt);zoomFX=mix(zoomFX,0,1-Math.exp(-7*dt));
}
function background(){
let t=S.world,n=S.area,slot=S.sanctum?6:S.cave?5:n,img=S.sanctum?tex.ruins:S.cave?tex.cave:tex[zoneArt[n]];
const h=zoneHeight[slot],w=Math.max(1660,img.width/img.height*h);
const x=cap((VW-w)*.5-(camX-EDGE*.5)*(slot===2||slot===3?.48:.302),VW-w+19,-19),y=Math.min(-1,-12-camY*.18);
c.drawImage(img,x,y-zoneShift[slot],w,h);
if(S.cave){
glow(x+w*.5,445,241,'#4ccdf8',.11+.07*sin(t*2));for(let i=0;i<52;i++){
const [a,b,d,e,f]=motes[i];let px=x+w*a,py=618+b*86+sin(t+e*123)*4;
c.save();c.globalAlpha=.72*cap(.5+sin(t*4+f*125)*.6);dot(px,py,2+7*e,aqua,1);c.restore()
}
}else if(n===0){

c.save();c.globalCompositeOperation='lighter';
for(let i=0;i<166;i++){let [a,b,r,e,f]=motes[i],u=.5+.5*sin(t*(2.1+e*2)+r*42);
let X=x+w*(.15+a*.704),Y=474+b*143+y+sin(t)*.4;
c.globalAlpha=u*u*.63;dot(X+16*sin(t*1.14+r*16),Y,1+e*8,'#ffedd5',.63+f*1.66)
}
for(let i=0;i<5;i++){
c.beginPath();let f=(i/5+t*.11)%1;
for(let k=0;k<=160;k++){let X=k*13-160;
c.lineTo(X,594+f*45+4*sin(X*.012+f*23+t)+1.6*sin(X*.14+t+f*13)+y)
}
c.strokeStyle='#fff5c6';c.lineWidth=1+f*1.7;c.globalAlpha=.36*sin(f*P);c.stroke()
}c.restore();glow(x+.867*w,y+128,248,'#ffca91',.17);

for(let j=0;j<7;j++){let X=((2000+j*49+t*44)%2400)-380,Y=174+j*9+24*sin(j*9+t*.45),fl=sin(t*5+j)*6;
poly([[X-11,Y-fl],[X-5,Y-3],[X,Y],[X+7,Y-4],[X+10,Y-fl],[X+6,Y-1],[X,Y+2],[X-5,Y-1]],'#172536c2')
}
}else{
if(n===1){
for(let i=0;i<4;i++){
c.save();let ax=1180+sin(t*.21)*35+i*81-(camX-1340)*.33;
c.globalCompositeOperation='screen';
poly([[ax,-40],[ax+24,-40],[ax-180,700],[ax-478,700]],shade(0,0,0,705,[[0,'#fff5a826'],[1,'#fff7c000']]));c.restore()
}
}else if(n===2){
  // Distant reflected sunlight travels across the frozen basin.
  c.save();c.globalCompositeOperation='screen';
  for(let i=0;i<52;i++){
    const [a,b,d,e,f]=motes[i],fl=cap((sin(2.7*t*d+f*145)-.81)*5);
    if(!fl)continue;
    c.globalAlpha=.87*fl;
    const X=x+w*(.12+.76*a),Y=y+444+148*b;
    dot(X,Y,3+e*10,ivory,.65+d);
    if(i%3===0)star(X,Y,3+7*d,'#caffff')
  }
  c.restore();
}else if(n===3){
  // Wavering spirit lights, at different depths between the torii.
  for(const [u,v] of [[.073,.306],[.169,.418],[.876,.407],[.965,.423]]){
    glow(x+w*u,y+h*v,86,'#ff793a',.31+sin(t*4.8+u*47)*.08)
  }
  glow(x+w*.5,y+h*.18,259,'#ffcb83',.17+.02*sin(t));
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<18;i++){
    const [a,b,d,e,f]=motes[i],X=x+a*w+sin(t*.74+d*41)*18,Y=501+b*137+sin(t*1.2+f*50)*14;
    const u=.52+.38*cos(t*3+e*128);
    glow(X,Y,17+e*28,i%3?'#ab6fff':'#ff773c',u*.7);
    dot(X,Y,1.7+e,'#ffeeed',1+u*2.8)
  }
  c.restore()
}else{glow(x+w*.364,182,346,'#ff5723',.19+.035*sin(t));fill(0,477,1600,423,shade(0,477,0,900,[[0,'#ad413100'],[1,'#ee330e25']]))}
}
drawFloor(img,slot)
}
function dust(front){
const n=S.cave?0:S.area,t=S.world;
for(let i=front?0:52;i<(front?52:173);i++){
const [a,b,d,e,f]=motes[i],spd=front?1.24:.39;
let x=((a*2240+t*(24+d*68)*spd-camX*spd+8960)%2240)-310;
const falling=n===2||n===3;
let y=((b*1030+t*(falling?(n===2?102:45)+e*75:-9-e*38)*spd+1030000)%1030)-116+sin(t*2+i)*4;
let w=(front?1.7:1.14)*(.3+2.2*d),col=['#fff8cd','#baff97','#f7fdff','#ffc7ec','#ff7637'][n];
if(falling)x+=28*sin(.91*t+f*19);
if(x<-15||x>1615||y<-15||y>915)continue;
c.save();c.globalAlpha=(front?.72:.52)*(.66+.34*sin(t*2+i));
if(n===2){
  if(i%14===0)star(x,y,w*1.65,col);
  else dot(x,y,w*.88,col,w*1.04);
}else if(n===3){
  c.translate(x,y);c.rotate(t*(1.2+d)+i);c.scale(.25+.75*abs(sin(t*1.97+i)),1);
  poly([[-2*w,0],[-w,-w],[w*.4,-w*.83],[2.12*w,.03*w],[1.2*w,.12*w],[1.45*w,w*.54],[.24*w,.89*w],[-w,w*.63]],e>.69?'#ffe1ee':'#f582c4')
}else{
  if(n!==0&&i%4===0)glow(x,y,6*w,col,.32);
  if(i%8===2&&n!==4){c.translate(x,y);c.rotate(t*(.8+d)+i);
    poly([[-3*w,0],[-w,-w],[2.4*w,0],[w,.6*w]],n?'#b5d758':'#ffb445')
  }else dot(x,y,w,col,n===4?w*1.6:w*.73)
}
c.restore()
}
}
function heroPose(){
const p=pl,t=p.stateTime;
switch(p.state){
case 'strike':return p.combo===2?t<.137?12:t<.33?5:12:p.combo===0?t<.06?8:t<.183?10:8:t<.075?9:t<.207?4:10;
case 'dash':return 14;
case 'charge':return 9;case 'hurt':return 13;
case 'heavy':return t<.08?9:t<.15?14:t<.37?11:8;
case 'skill':return t<.18?9:S.config.form===2?5:S.config.form===0?11:4;
case 'ultimate':{
 const f=S.fin?.form??S.config.form;
 if(t<.15)return 9;
 if(t<.255)return f===2?14:7;
 if(t<.52)return [11,4,5,10,11,4][f];
 if(t<.78)return [10,11,14,4,4,8][f];
 return t<1.09?[11,4,5,11,11,4][f]:15
}
}
if(p.air>.4)return 7;if(p.reach>.085&&p.speed<=0)return 15;if(p.speed>0)return [1,2,3,2][Math.floor(p.run)%4];
if(S.mode==='down')return 15;return ctrl.alive()&&S.mode!=='title'&&ctrl.monster().angry?8:0
}
function guardRing(x,y,k,t,ward,front){
 // R projects a pair of orbiting ribbons. Their rear halves pass behind the sprite.
 c.save();c.translate(x,y-118*k);
 const fade=cap(ward*3.4),r=(1+.026*sin(t*9))*k;
 c.globalCompositeOperation='lighter';c.globalAlpha*=fade;
 if(!front){
   c.scale(124*r,145*r);
   let g=c.createRadialGradient(0,0,.18,0,0,1);
   g.addColorStop(0,'#38acff05');g.addColorStop(.86,'#24cef328');g.addColorStop(1,'#77efff87');
   dot(0,0,1,g);c.restore();return
 }
 c.scale(r,r);
 c.strokeStyle='#c5ffffba';c.lineWidth=1.7;c.beginPath();c.ellipse(0,0,124,145,0,0,P*2);c.stroke();
 for(let j=0;j<2;j++){
  c.save();c.rotate((j?1:-1)*.58);
  const phase=(j?P:0)+t*3.77;
  c.lineWidth=2.2;c.strokeStyle='#62f5ffbb';
  c.beginPath();c.ellipse(0,0,133,76,0,phase-1.9,phase);c.stroke();
  const sx=133*cos(phase),sy=76*sin(phase);
  glow(sx,sy,25,'#5ef2ff',.58);
  star(sx,sy,7,'#e4feff');c.restore()
 }
 c.restore()
}
function hero(){
const p=pl,i=heroPose(),t=S.world,y=groundY(p.z),x=p.x,h=p.air,sc=dp(p.z)*.822;
let a=p.state==='charge'?.34+p.hold*.66:p.state==='skill'||p.state==='ultimate'?.88:p.perfect>0?.87:S.mode==='title'?.29:p.sp===100?.39:0;
const col=p.state==='skill'?color[S.config.trait]:p.state==='charge'?'#ffca3d':'#70fffa';
if(p.reach>.085&&i===15)contact('fight',7,x,y,sc,p.reachSide||p.face,h);
else contact(i>7?'fight':'hunter',i%8,x,y,sc,p.face,h);
if(p.ward>0)guardRing(x,y-h,dp(p.z),t,p.ward,false);
if(a)Sakuga.aura(c,x,y-h,235,112,col,a,t,false);
const y1=y+1-h-([1,3].includes(i)?9:0);
cel('hunter',i,x,y1,sc,p.reach>.085&&i===15?p.reachSide:p.face,p.flash*2.8);
if(a)Sakuga.aura(c,x,y-h,231,105,col,a,t,true);
if(p.ward>0)guardRing(x,y-h,dp(p.z),t,p.ward,true);
if(p.state==='charge'){let r=10+p.hold*38;glow(x+p.face*54,y-115-h,r*2,'#ffb632',.7);dot(x+p.face*54,y-115-h,r*.51,'#fffab0')}
}
function foeScale(b){
 const fixed=[1.015,.988,0,0,1.292][b.i];
 if(fixed)return fixed*dp(b.z);
 const sprite=atlas[artMon[b.i]][0];
 return [0,0,335,273,0,103,125,119,116,101][b.i]*dp(b.z)/Math.max(1,sprite.base-sprite.top)
}
function foeHeight(b){
 const a=atlas[artMon[b.i]][0];
 return (a.base-a.top)*foeScale(b)+(b.i===8?68:0)
}
function boss(b){
const n=b.i,y=groundY(b.z),x=b.x,t=S.world;if(b.deadTime>1.07)return;
const small=b.minor,charge=b.state==='tell',attacking=b.state==='attack',running=b.state==='idle'&&abs(b.run-(b.lastRun||0))>.0001;
const broken=b.state==='break'||b.hp<=0,spirit=b.i===8;
let i=small?attacking?2:charge?0:spirit?1+Math.floor(t*6+x*.002)%2:running?Math.floor(t*8+x*.002)%2:0:
 attacking?4:charge?3:broken?5:running?[1,2][Math.floor(b.run*.79)%2]:0;
b.lastRun=b.run;
if(!small&&b.flash>.045&&b.state==='rest')i=5;
let scale=foeScale(b),f=charge?cap(1-b.timer/b.full):0;
if(S.mode==='title'){i=0;scale*=1.13}
const h=foeHeight(b)-(spirit?68:0),w=small?132*dp(b.z):dp(b.z)*[251,244,267,288,319][n];
const alt=broken?0:spirit?58+9*sin(t*5):small?(attacking?15:0):((i===1||i===4&&(b.move==='rush'||b.move==='shade'))?11:0);
const facing=-b.face,frame=artMon[n],Y=y+1-alt,tint=color[small?n-5:n];
const a=charge?.23+.49*f:b.root?.54:b.phase2?.46:S.mode==='title'?.33:0;
c.save();c.globalAlpha*=cap(1-b.deadTime);
contact(frame,i,x,y,scale,facing,alt);
if(a)Sakuga.aura(c,x,Y,h,w,b.root?aqua:tint,a,t,false);
if(!small&&b.move==='shade'&&attacking){
 for(let j=3;j>0;j--){
  const q=Math.min(j*84,abs(x-b.ox));
  if(q<34)continue;
  cel(frame,i,x-b.face*q,Y,scale,facing,.26,.4-j*.09)
 }
}
if(small&&broken){
 c.save();c.translate(x,Y);c.rotate(b.face*Math.min(.81,b.deadTime*2.2));cel(frame,i,0,0,scale,facing,b.flash*6);c.restore()
}else cel(frame,i,x,Y,scale,facing,b.flash*6);
if(b.guard>0)Sakuga.aura(c,x,Y,h*.89,w*1.11,'#b2cbd7',.5,t,true);
if(b.root>0)Sakuga.aura(c,x,Y,h,w*1.08,aqua,.47,t,true);
if(b.scorch>0)Sakuga.aura(c,x,Y,h*.91,w*1.11,'#ff6240',.58,t,true);
if(b.state==='break')for(let j=0;j<3;j++){const a=t*5+j*2*P/3;star(x+cos(a)*(small?34:69),Y-h*(small?.88:.74)+sin(a)*10,small?8:13,gld)}
c.restore()
}
function star(x,y,r,col){poly([[x,y-r],[x+.2*r,y-.18*r],[x+r*.85,y],[x+.17*r,y+.14*r],[x,y+r],[x-.15*r,y+.17*r],[x-.85*r,y],[x-.16*r,y-.16*r]],col)}
function prop(o){
const x=o.x,y=groundY(o.z),t=S.world;
if(o.id===6||o.id===7){
if(o.id===7){if(!S.spring&&!S.mirror){glow(x,y-30,74,aqua,.36);star(x,y-65+sin(t*3)*7,16,ivory)}return}
for(let j=0;j<4;j++){
let u=(t*.55+j*.25)%1;c.save();c.globalAlpha=.91*(1-u);c.lineWidth=3;c.strokeStyle=aqua;
c.beginPath();c.ellipse(x,y,104*u,15*u,0,0,P*2);c.stroke();c.restore()
}
for(let i=0;i<16;i++){
const f=(t*.47+i*.272)%1;
star(x+sin(i*7+t*1.7)*42*f,y-f*101,4*(1-f),ivory)
}
glow(x,y-69,79,aqua,.54);star(x,y-71,17,ivory);return
}
const w=propW(o),a=atlas.items[o.id],k=w/a.w,h=(a.base-a.top)*k;
const selected=ctrl.available()===o;
if(o.done){

pool(x,y,w*.39,w*.066,'#181420',.5);
const h2=o.id===1?.24:o.id===2?.43:.31;
c.save();c.beginPath();const cut=y-h*h2;
c.moveTo(x-w/2,y+6);for(let j=0;j<=32;j++)c.lineTo(x-w/2+j*w/32,cut+sin(j*4.45)*1.7+3.8*sin(j*.46));
c.lineTo(x+w/2,y+6);c.clip();cel('items',o.id,x,y+2,k);c.restore();
if(o.id===1)dot(x,cut+2,w*.061,'#b97940',2.8);
dressing(o,w);return
}
c.save();
const overlap=abs(pl.x-x)<w*.44+38&&pl.z<o.z&&pl.air<h;
if(overlap)c.globalAlpha*=.54;
if(selected){glow(x,y-h*.4,w*.68,'#ffd376',.23)}
cel('items',o.id,x,y+2.6,k);
if(o.id===0){
glow(x,y-w*.26,w*.62,'#ff9424',.44+sin(t*9)*.08);
for(let j=0;j<10;j++){let u=(t*.43+j*.43)%1;dot(x+sin(t*3+j)*17,y-42-u*117,2.1*(1-u),'#ffb13d')}
}else if(o.id!==5&&!selected){

const f=sin(P*cap(((t+o.x*.011)%3.78)/.59));
if(f>.04){let X=x+.135*w,Y=y-.68*h;glow(X,Y,19,'#ffef88',f*.42);star(X,Y,9*f,'#fffdd7')}
}
c.restore();dressing(o,w)
}

const landSheets=[],trails=[],finds=[];
function clearTerrainFX(){trails.length=0;finds.length=0}
function drawFloor(img,n){
const horizon=zoneFloor[n],H=1010-horizon,span=EDGE+960;
if(!landSheets[n]){
const plate=mini(span,H),g=plate.getContext('2d');
const sy=(horizon+12+zoneShift[n])/zoneHeight[n]*img.height;

g.drawImage(img,0,sy,img.width,img.height-sy,0,0,span,H);
const rand=randGen(2345+n*173),palette=[['#fcdb91','#cc8647','#ae6444','#ffebc0'],['#6d9b63','#142d2d','#9cac63','#c2b373'],['#dff8ff','#86accf','#66cfe4','#ffffff'],['#493c6e','#c78ac2','#423e56','#e698c7'],['#311e2c','#88454a','#da7556','#160d1e'],['#53959b','#163152','#79c7ce','#b9e6ea'],['#e6cba6','#b19884','#e2d8c6','#fff2d1']][n];
for(let j=0;j<1020;j++){
const x=rand()*span,y=rand()*H,r=.5+rand()**3*(n===1?10:n===2?11:5),a=rand()-.5;
g.globalAlpha=.13+rand()*.39;g.fillStyle=palette[j%4];g.beginPath();g.ellipse(x,y,r,r*(n===5||n===2?.06:.25+rand()*.27),n===5||n===2?0:a,0,2*P);g.fill()
}
let grad=g.createLinearGradient(0,0,0,67);
grad.addColorStop(0,'#0000');grad.addColorStop(.7,'#000d');grad.addColorStop(1,'#000');
g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.fillStyle=grad;g.fillRect(0,0,span,H);
landSheets[n]=plate
}
c.drawImage(landSheets[n],800-camX-480,horizon-camY);
}
function pool(x,y,w,h,co,opacity=1){
if(w<=0||h<=0)return;
c.save();c.translate(x,y);c.scale(w,h);
const rad=c.createRadialGradient(0,0,0,0,0,1);
rad.addColorStop(0,co+'ff');rad.addColorStop(.5,co+'ae');rad.addColorStop(1,co+'00');
c.globalAlpha*=cap(opacity);dot(0,0,1,rad);c.restore()
}
function contact(sheet,id,x,y,k,dir=1,alt=0){
const r=atlas[sheet][id],item=sheet==='items',span=(item?[.44,.33,.47,.47,.48,.5][id]:.41)*r.w*k;
const alpha=cap(1-alt/195),shade=S.cave?'#082235':S.area===0?'#542736':S.area===1?'#071c1a':S.area===2?'#325d8a':S.area===3?'#282042':'#1c1122';
pool(x-4,y+1,span*(1.16+.38*(1-alpha)),Math.max(7,span*.179),shade,.42*alpha+.1);

c.save();c.translate(x,y);c.globalAlpha*=(S.cave?.23:S.area===1?.18:.27)*alpha;
const dx=S.cave?.06:S.area===1?.20:S.area===2?.275:S.area===3?-.395:S.area===4?.51:.395;
c.transform(k*dir,0,dx*k,-.143*k,0,0);c.drawImage(r.shadeMask,-r.ax,-r.base);c.restore();
if(alt<5){
for(const [a,w] of r.pads){
const half=Math.max(4,w*k);pool(x+dir*a*k,y,half*1.49,Math.max(3.4,half*.12),shade,.83)
}
if(item)pool(x,y+1,span*1.03,6.8,shade,.74)
}
}
function makeTrack(heavy){
const p=pl,x=p.x+(heavy?0:((p.step%2?1:-1)*13-11)*p.face),y=groundY(p.z);
trails.push({x,y,face:p.face,born:S.world,heavy,k:dp(p.z),flip:p.step%2});if(trails.length>42)trails.shift()
}
function drawTracks(){
const n=S.cave?5:S.area,wet=n===5;
for(let i=trails.length-1;i>=0;i--){
const q=trails[i],t=S.world-q.born;
if(t>(wet?.77:4.6)){trails.splice(i,1);continue}
if(abs(q.x-camX)>915)continue;
c.save();c.translate(q.x,q.y);c.scale(q.k*q.face,q.k);
if(wet){
for(let j=0;j<2;j++){
const u=cap((t-j*.093)*1.66);
if(u>0&&u<1){c.globalAlpha=.84*(1-u);c.strokeStyle='#b2fcff';c.lineWidth=2.1-u;c.beginPath();c.ellipse(0,0,9+u*(q.heavy?113:68),3+u*13,0,0,2*P);c.stroke()}
}
}else{
c.globalAlpha=(n===0?.42:.24)*cap(1-t/4.6);c.rotate(q.flip?.085:-.085);
const col=['#a55832','#203025','#4c89b1','#382738','#251627'][n];
dot(4,1,10,col,3.8);dot(-9,0,4.7,col,3.45);dot(4,4,8,'#fff0ab88',.73);
}
if(t<.36)for(let j=0;j<(q.heavy?14:6);j++){
const m=motes[j+21],u=cap(t/(.20+m[0]*.16));if(u>=1)continue;
const x=(m[1]-(q.heavy?.5:1))*(q.heavy?164:78)*u,y=-(m[2]*25+6)*(q.heavy?1.8:1)*sin(u*P);
c.globalAlpha=.76*(1-u);
let size=(1-u*.74)*(1+4*m[4]);if(!wet&&j%3===0)pool(x,y,3*size,1.7*size,n===0?'#ffd996':n===1?'#929364':n===2?'#dcffff':n===3?'#dbb9e2':'#b68484',.55);
else dot(x,y,size,[m[4]>.5?'#ffdfa0':'#ad6139','#97b74a','#eeffff','#f3d3ef','#ba7770','#cbffff'][n],size*.62)
}
c.restore()
}
}
function propW(o){return [151,148,136,86,93,258][o.id]*dp(o.z)}
function propBase(o){
const w=propW(o),x=o.x,y=groundY(o.z);
contact('items',o.id,x,y,w/atlas.items[o.id].w);
if(o.id===0||o.id===4||o.id===2){
c.save();c.globalCompositeOperation='lighter';
pool(x,y-1,w*.83,w*.166,o.id===0?'#ff810d':'#35ffef',o.id===0?.32+.05*sin(S.world*8):.12);c.restore()
}
}
function dressing(o,w){
const x=o.x,y=groundY(o.z),n=S.area;

const colors=[['#c48848','#ffcf87','#f7dfac','#a86a47'],['#213831','#346443','#85a146','#6c853e'],['#81b7d2','#b4e6ff','#daffff','#628db1'],['#402644','#65416a','#da8ec3','#553e66'],['#321d2a','#884748','#5c3642','#311c27']][n];
for(let i=0;i<19;i++){
const [a,b,d,e,f]=motes[(i*7+o.id*5)%motes.length];
const X=x+(a-.5)*w*1.27,Y=y+1+b*w*.045,r=.7+d*3.8;
if(n===1&&i%2===0){
const rise=5+e*14;poly([[X-2,Y],[X-1,Y-rise*.5],[X+rise*(d-.61),Y-rise],[X+1,Y-rise*.52],[X+1,Y]],colors[i%4])
}else{
dot(X,Y+1,r*1.45,'#21132662',r*.54);
poly([[X-r,Y],[X-r*.75,Y-r*f],[X+r*.18,Y-r*1.05],[X+r,Y],[X+r*.3,Y+r*.33]],colors[i%4])
}
}
}
function drawGather(){
for(let i=finds.length-1;i>=0;i--){
const f=finds[i],u=cap((S.world-f.born)/.46);
if(u>=1){finds.splice(i,1);continue}
let tone=['','#ffbb47','#58f6ff','#ffe099','#78ffff'][f.id];
for(let j=0;j<8;j++){
const m=motes[j+48],v=cap(u*1.4-m[0]*.38),w=1-(1-v)*(1-v);
const x=mix(f.x+(m[1]-.5)*65,pl.x,w),y=mix(groundY(f.z)-31-50*m[2],groundY(pl.z)-104-pl.air,w)-sin(P*w)*(32+33*m[3]);
if(v<=0||v>=1)continue;
glow(x,y,19,tone,.51*(1-v));star(x,y,(3+5*m[4])*(1-v*v),ivory)
}
}
}
function warning(b){
if(!b.hp)return;if(b.state!=='tell'&&b.state!=='attack')return;
const n=b.move,d=moveData[n],f=b.state==='tell'?cap(1-b.timer/b.full):1;
const ring=(x,z,w,h)=>{
c.save();c.translate(x,groundY(z));c.scale(1,h*.50/w);
c.lineWidth=4;c.strokeStyle='#ff5b3c';dot(0,0,w,'#ff1f204c');c.stroke();c.lineWidth=6;c.strokeStyle='#fff0bd';dot(0,0,w*(1-f*.94),'#ff90443b');c.stroke();c.restore()
};
if(n==='slam'){ring(b.ox,b.oz,d[4],d[5]);return}
if(n==='eruption'||n==='frost'){
 for(let [x,z] of b.spots){
   ring(x,z,d[4],d[5]);
   if(n==='frost'){
    const y=groundY(z);
    if(b.state==='attack'){
      const v=cap(1-b.timer/b.full),phase=sin(P*v)**.4;
      c.save();c.globalAlpha*=phase*.85;
      for(let i=-3;i<=3;i++){
        const X=x+i*d[4]*.25,H=(1-abs(i)*.16)*(205+36*sin(x+i))*phase;
        const tx=X+28*i;
        poly([[X-22,y],[tx,y-H],[X+25,y],[X,y+7]],'#79caffc9','#edffff',2);
        poly([[X-19,y],[tx,y-H],[X-3,y]],'#def6ff')
      }
      c.restore()
    }else{
      star(x,y-14,16+f*12,'#e4fcff');
      glow(x,y,47+22*f,'#86fdff',.3+f*.36)
    }
   }
 }
 return
}
const X=b.ox,Y=groundY(b.oz),w=(d[4]+defs[b.i].r),h=d[5]*.50;
c.save();c.translate(X,Y);c.scale(b.face,1);
const hot=b.timer<.275||f===1;
fill(0,-h,w,h*2,shade(0,0,w,0,[[0,'#eb2f1714'],[.5,'#ee2a273a'],[1,hot?'#ff342386':'#ed281f44']]));
for(let s of [-1,1]){
fill(0,s*h-2,w,4,'#ee301fca');fill(0,s*h-1,w*f,2,hot?'#fff3c3':'#ffdf90')
}
for(let i=0;i<4;i++){let x=((S.world*160+i*120)%(w-35));poly([[x,-h*.49],[x+19,0],[x,h*.49],[x+8,h*.49],[x+27,0],[x+8,-h*.49]],hot?'#fff6c7bd':'#ff9d6e99')}
c.restore()
}
function shotsDraw(){
for(let sh of shots){let t=sh.age/.46,[x,z,tx,tz,co]=sh.a,y=groundY(z)-106;
c.save();c.globalAlpha*=1-t*t;c.globalCompositeOperation='lighter';
if(sh.type==='beam'){
let ty=groundY(tz)-107,dy=ty-y,dx=tx-x;
c.translate(x,y);c.rotate(Math.atan2(dy,dx));let w=Math.hypot(dx,dy)+85;
for(let i=0;i<14;i++){let a=sin(i*17.3)*44;
poly([[w*t*.74,a*.17],[w*.71,a*(1-t)],[w,a*.62],[w*.6,a*.44]],i%4?co+'63':'#fffaca')}
glow(w-65,0,155*(1-t),co,.63)
}else{
c.translate(x,y);c.scale(tx,1);
for(let j=0;j<74;j++){
let u=(j*.373+t*2)%1,w=u*tz,h=sin(j*452)*u*106+(cos(t*21+j)*17);
glow(w,h,50+u*55,'#ff4b19',.54);poly([[w-95,h],[w,h+23],[w+83,h-3],[w,h-13]],j%3?'#ff572b97':'#ffd440b0')
}
}c.restore()
}
}
function scene(dt){
if(S.mode==='camp'){c.setTransform(1.2,0,0,1.2,0,0);handles=[];Council.draw();return}
if(S.mode==='live'||S.mode==='title')camera(dt);c.setTransform(1.2,0,0,1.2,0,0);c.save();fill(0,0,1600,900,'#06142a');
const z=camZ+zoomFX;
c.translate(800+shake*sin(wall*338.51),555+shake*sin(wall*283.3));c.scale(z,z);c.translate(-800,-555);
if(S.mode==='title'&&tex.poster){
c.restore();c.drawImage(tex.poster,0,0,VW,VH);
for(let j=0;j<33;j++){let [a,b,d,e,f]=motes[j];const t=(b+wall*(.046+.018*e))%1;
c.save();c.globalAlpha=.51*sin(t*P);let x=1660*a-90+t*78,y=932-1000*t+sin(wall+a*14)*16;
if(d>.71)star(x,y,1.6+d*3,'#fffcd8');else dot(x,y,.7+d*3,'#fffddc');c.restore()}
handles=[];opening();return
}
background();dust(false);
c.translate(800-camX,-camY);
handles=[];drawTracks();
const draw=[{z:pl.z,fn:hero}];
for(const b of ctrl.foes()){
 if(b.deadTime>1.07||abs(b.x-camX)>1650)continue;
 warning(b);
 if(abs(b.x-camX)<1140)draw.push({z:b.z,fn:()=>boss(b)})
}
for(const o of ctrl.objects())if(abs(o.x-camX)<1080){
if(o.id>=8){draw.push({z:o.z-.1,fn:()=>Harbor.landmark(o)});continue}
if(!o.done&&o.id<6)propBase(o);
if(!o.done||o.id===1||o.id===2||o.id===4)draw.push({z:o.z-.1,fn:()=>prop(o)})
}
novaWorld(false);
if(S.mirror&&S.echo>0){
const x=S.echoX,y=groundY(S.echoZ);Sakuga.aura(c,x,y,234,151,aqua,.7,S.world,false);
cel('hunter',S.echo>.22?12:5,x,y,.822*dp(S.echoZ),S.echoDir,.42,.78);glow(x,y-133,107,aqua,.23)
}
for(let a of ghosts)cel('hunter',a.i,a.x,a.y,.822,a.k,.68,.42*(1-a.age/.25));
draw.sort((a,b)=>a.z-b.z);for(let a of draw)a.fn();
Bonds.draw();drawGather();shotsDraw();runeFX();Sakuga.draw(c);novaWorld(true);
if(S.mode==='live'&&!noui)floatUI();
c.restore();dust(true);
let v=c.createRadialGradient(813,443,330,813,443,969);v.addColorStop(0,'#06142b00');v.addColorStop(1,'#03101f53');fill(0,0,1600,900,v);
if(pl.flash>0)fill(0,0,VW,VH,'rgba(245,50,12,'+pl.flash*.52+')');
if(S.flash>0)fill(0,0,VW,VH,'rgba(255,255,245,'+S.flash*3.9+')');
novaScreen();
if(!noui||S.mode!=='live')hud();
if(S.cut>0)novaIntro();
if(S.transition>.18)fill(0,0,VW,VH,'rgba(5,10,17,'+cap((S.transition-.18)*1.68)+')')
}


