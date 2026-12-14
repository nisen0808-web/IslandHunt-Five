// Field companion and timed follow-ups. Combat clocks live outside saved progression.
const Bonds=(()=>{
 const windowSec=2.4;
 const styles=[
  ['崩潮','伤害 +65% · 削韧 +50%','#ffc74e'],
  ['炽星','灼烧 3 秒','#59e9ff'],
  ['雷驰','刷新闪避 · 伤害 +35%','#b5a2ff'],
  ['断链','削韧 +100% · 虚弱 2 秒','#ffab43'],
  ['凝海','定身 1.6 秒 · 回 10 气','#83fdff'],
  ['回生','恢复 16 生命和 10 气','#f692ff']
 ];
 const plain=Object.freeze({scale:1,poise:1});
 const trained=s=>s.field?.skills?.includes('resonance')===true;
 function rank(s,slot){
  const id=s.gear?.worn?.[slot],level=s.field?.ranks?.[id];
  return Number.isInteger(id)&&id>=0&&id%4===slot&&Number.isInteger(level)&&level>0?Math.min(level,3):0
 }
 const guard=s=>1-.04*rank(s,1);
 function reset(s){s.bondFX=null}
 function state(s){
  const f=s.bondFX;
  if(f&&f.area===s.area&&f.cave===s.cave&&f.day===s.day)return f;
  return s.bondFX={area:s.area,cave:s.cave,day:s.day,ttl:0,form:0,flash:null,bird:null}
 }
 function info(s){
  const unlocked=trained(s),seconds=unlocked?s.bondFX?.ttl||0:0;
  const index=seconds>0?s.bondFX.form:s.config.form,skill=styles[index]||styles[0];
  return {unlocked,ready:seconds>0,seconds,title:skill[0],desc:skill[1]}
 }
 function strike(s,b,kind,dir){
  if(kind==='ally'||b.hp<=0||!s.field)return plain;
  let scale=1+.05*rank(s,0)+.04*rank(s,3),poise=1+.06*rank(s,2);
  if(!trained(s))return {scale,poise};
  const f=state(s),p=s.p;
  if(kind==='L'){
   // All targets of the same cast share one follow-up. Switching schools cannot reroll it.
   f.form=p.spell?.form??s.config.form;
   f.ttl=windowSec
  }else if(f.ttl>0&&(kind==='J'||kind==='K')){
   f.ttl=0;
   const form=f.form;
   let ki=s.field.flags?.pearl===true?8:0;
   switch(form){
    case 0:scale*=1.65;poise*=1.5;break;
    case 1:
     if(!(b.scorch>0))b.poison=.36;
     b.scorch=Math.max(b.scorch,3);break;
    case 2:p.cd=0;scale*=1.35;break;
    case 3:poise*=2;b.weak=Math.max(b.weak,2);break;
    case 4:b.root=Math.max(b.root,1.6);ki+=10;break;
    case 5:p.hp=Math.min(HEROHP,p.hp+16);ki+=10;break
   }
   p.ki=Math.min(maxKi(s),p.ki+ki);
   f.flash={time:0,form,x:b.x,z:b.z,h:b.minor?(b.i===8?119:55):138,dir}
  }
  return {scale,poise}
 }
 const flySec=.38;
 function spawn(p){
  return {x:p.x-p.face*146,z:p.z,h:320,face:p.face,tilt:0,beat:0,cd:1,
   dash:0,recover:0,target:null,tail:[]}
 }
 function step(s,dt,foes,hit){
  const tern=s.field?.ally==='tern';
  if(!s.bondFX&&!tern)return;
  if(s.mode!=='live'||s.cut>0||!(dt>0))return;
  const f=state(s),p=s.p;
  if(f.ttl>0)f.ttl=Math.max(0,f.ttl-dt);
  if(f.flash&&(f.flash.time+=dt)>.72)f.flash=null;
  if(!tern){f.bird=null;return}
  const a=f.bird??(f.bird=spawn(p));
  const near=b=>b.hp>0&&b.angry&&Math.hypot(b.x-p.x,1.6*(b.z-p.z))<=660;
  const safe=s.cave||s.showPanel>0||p.state==='ultimate'||p.hp<=0;
  a.beat+=dt*(a.target?7:p.speed>200?14:17);
  a.cd=Math.max(0,a.cd-dt);
  a.recover=Math.max(0,a.recover-dt);
  if(a.target&&(safe||!foes.includes(a.target)||!near(a.target))){
   a.target=null;a.dash=0;a.cd=.84
  }
  if(!safe&&!a.target&&!a.cd){
   let best=Infinity;
   for(const b of foes){
    const d=Math.hypot(b.x-p.x,1.6*(b.z-p.z));
    if(near(b)&&d<best){best=d;a.target=b}
   }
   if(a.target){
    a.ox=a.x;a.oz=a.z;a.oh=a.h;a.face=sgn(a.target.x-a.x);
    a.dash=0;a.tail.length=0
   }
  }
  const t=s.world;
  if(a.target){
   const b=a.target,k=cap((a.dash+=dt)/flySec);
   const v=k*(.38+.62*k);
   const h=b.minor?(b.i===8?117:56):128;
   a.x=mix(a.ox,b.x,v);a.z=mix(a.oz,b.z,v);a.h=mix(a.oh,h,v)+66*sin(k*P);
   a.tilt=.77*sin(k*1.9)-.21;
   if(k>=1){
    a.target=null;a.cd=3.35;a.recover=.34;
    a.ox=a.x;a.oh=a.h;
    hit(21,16,'ally',a.face,true,b)
   }
  }else if(a.recover>0){
   const v=1-a.recover/.34;
   a.x=a.ox+a.face*(1-(1-v)**3)*124;
   a.h=mix(a.oh,325,1-(1-v)**2);
   a.tilt=-.78*sin(v*P)
  }else{
   const x=p.x-p.face*151+22*sin(t*2.18);
   const h=311+14*sin(t*3.1)+6*sin(a.beat)+p.air*.35;
   const z=clampZ(p.z-26+11*cos(t*2));
   const m=1-Math.exp(-dt*6.8);
   if(abs(x-a.x)>75)a.face=sgn(x-a.x);else a.face=p.face;
   a.x=mix(a.x,x,m);a.z=mix(a.z,z,m);
   a.h=mix(a.h,h,m);a.tilt=mix(a.tilt,.08*sin(t*3),m)
  }
  for(const r of a.tail)r.age+=dt;
  while(a.tail.length&&a.tail[0].age>.19)a.tail.shift();
  if(a.target||a.recover>0)a.tail.push({x:a.x,z:a.z,h:a.h,age:0})
 }

 // Feather groups fan along a moving wrist. The leading edge, coverts and flight
 // feathers have distinct spans and lag, so the underside shows on a downstroke.
 function wing(a,far){
  const beat=a.beat-(far?.17:0);
  const dive=cap(a.dash/flySec)*Number(!!a.target);
  const lift=sin(beat),tip=sin(beat-.55);
  const span=1-.42*dive;
  const up=lift>-.12;
  const dark=far?'#142851':'#092951';
  const shoulder=[-3,0],joint=[(far?15:6)-8*dive,-9-lift*24*span];
  const end=[(far?19:-29)-40*dive,-7-(lift*25+tip*33)*span];
  const folded=[-23-9*dive,3-18*lift*span];
  poly([shoulder,joint,end,folded],dark,dark,3.7);
  for(let k=5;k>=0;k--){
   const t=k/6,x=mix(end[0],folded[0]-9,t)-8*sin(t*P);
   const y=mix(end[1],folded[1],t)+4*sin(t*P)*sgn(-tip);
   const x0=mix(joint[0],-9,t),y0=mix(joint[1],0,t);
   const dx=x-x0,dy=y-y0;
   const w=4.3/Math.max(1,Math.hypot(dx,dy)),nx=-dy*w,ny=dx*w;
   poly([[x0+nx,y0+ny],[x0+nx+.48*dx,y0+ny+.48*dy],[x,y],
    [x0-nx+.69*dx,y0-ny+.69*dy],[x0-nx,y0-ny]],
    far?'#235180':up?(k%2?'#1151af':'#2576cb'):(k%2?'#77c4e3':'#cfedfa'),dark,1.2)
  }
  const cover=[shoulder,joint,[mix(joint[0],end[0],.68),mix(joint[1],end[1],.68)],
   [joint[0]-9,joint[1]+(up?-5:5)],[folded[0]-1,folded[1]],[-14,0]];
  poly(cover,far?'#3d8dba':up?'#0eabe3':'#b3f7ff',dark,1.4);
  line(...shoulder,...joint,far?'#51e9ec':'#e3ffff',2.2);
  if(!far)line(...joint,mix(joint[0],end[0],.67),mix(joint[1],end[1],.67),'#6fffff',2)
 }
 function tern(a){
  const d=dp(a.z),g=groundY(a.z);
  const x=a.x,y=g-d*a.h,k=d*(a.target?1.22:1.05);
  const dive=!!(a.target||a.recover);
  pool(x+16,g+2,53*d,7*d,'#18253c',.09+.22*cap(1-a.h/310));
  for(let i=1;i<a.tail.length;i++){
   const m=a.tail[i-1],n=a.tail[i],u=cap(1-m.age/.19);
   const y1=groundY(m.z)-m.h*dp(m.z),y2=groundY(n.z)-n.h*dp(n.z);
   c.save();c.globalAlpha*=u;
   line(m.x,y1,n.x,y2,'#009ef590',u*26);
   line(m.x,y1,n.x,y2,'#69ffff',u*10);
   line(m.x,y1,n.x,y2,'#f9fffb',u*4);
   if(i%4===0)star(n.x,y2-14-90*n.age,5*u,'#b7feff');
   c.restore()
  }
  c.save();c.translate(x,y);c.scale(k*a.face,k);c.rotate(a.tilt);
  c.lineJoin='round';c.lineCap='round';
  const ink='#0c2548',t=a.beat*.31;
  if(dive)glow(0,0,82,'#48dbff',.6);
  for(const side of [1,-1]){
   const y0=side*(11+6*sin(t))-(dive?2:5)*cos(t);
   const x0=-57+6*side+5*sin(t);
   poly([[-15,-5],[x0,y0],[-34,side*2],[-20,5]],side>0?'#48dcec':'#227acb',ink,2);
   line(-23,-2,x0+8,y0*.76,'#a4ffff',1.6)
  }
  wing(a,true);
  c.beginPath();c.moveTo(-29,-4);
  c.bezierCurveTo(-17,-9,2,-16,16,-9);
  c.bezierCurveTo(31,-1,12,15,-4,11);
  c.bezierCurveTo(-15,9,-21,3,-29,-4);
  c.fillStyle='#137aca';c.fill();c.strokeStyle=ink;c.lineWidth=2.5;c.stroke();
  c.beginPath();c.moveTo(-22,1);c.quadraticCurveTo(-5,5,16,-6);
  c.quadraticCurveTo(23,9,1,10);c.quadraticCurveTo(-11,9,-22,1);
  c.fillStyle='#fffadd';c.fill();
  poly([[19,-10],[37,-4],[20,-1]],'#ff9a2a',ink,1.8);
  poly([[21,-9],[34,-5],[24,-6]],'#ffed96');
  dot(15,-6,11.5,ink,11);dot(15,-6,9.5,'#1ac4d5',9);
  poly([[19,-13],[5,-20],[9,-14],[-3,-17],[7,-8]],'#0aadc5',ink,1.4);
  poly([[23,-4],[13,-7],[1,-4],[12,-1],[12,4],[19,4],[23,-1]],'#ffffed');
  poly([[8,-12],[20,-8],[24,-8],[21,-3],[15,-3]],ink);
  dot(18.6,-6.1,2.2,'#ffbc36',2.7);dot(19,-6,1.1,ink,1.9);dot(18,-7,.85,'#fff');
  // Ochre band, fluttering ends and a glass bead beneath the collar.
  poly([[5,1],[-21,6+4*sin(t*3)],[-12,8],[-26,13+4*sin(t*3)],[6,6]],'#fa6f22',ink,1.4);
  poly([[5,-1],[18,3],[14,7],[5,4]],'#ffb132',ink,1.3);
  dot(12,7,3.9,ink);dot(12,7,2.8,'#65fff8');dot(11,6,1,'#fff');
  wing(a,false);
  c.restore()
 }

 function release(q){
  const t=cap(q.time/.72),u=1-(1-t)**3,co=styles[q.form][2];
  const r=26+u*134,h=q.h*dp(q.z);
  c.save();c.translate(q.x,groundY(q.z)-h);c.scale(q.dir,1);
  c.globalAlpha*=cap((1-t)*1.9);
  c.lineJoin='round';glow(0,0,r*1.23,co,.75*(1-t));
  c.save();c.scale(1,.84);circle(0,0,r,co,1+(1-u)*7);c.restore();
  if(q.form===4){
   for(let i=-2;i<=2;i++){
    const x=i*58,y=h+5,h1=u*(235-30*abs(i));
    poly([[x-38,y],[x+20*i,y-h1],[x+31,y]],'#97ecffbd',co,2);
    poly([[x-13,y],[x+20*i,y-h1],[x+5,y-h1*.3]],'#ffffffea')
   }
  }else if(q.form===3){
   for(let j=0;j<3;j++){
    c.save();c.rotate(-.6+j*P/3);
    for(let k=-5;k<=5;k++){
     const x=k*36*u;
     poly([[x-25,0],[x,-10],[x+25,0],[x,10],[x-25,0]],null,'#9d4b0b',7);
     poly([[x-25,0],[x,-10],[x+25,0],[x,10],[x-25,0]],null,k%2?co:ivory,4)
    }
    c.restore()
   }
  }else if(q.form===2){
   for(let j=0;j<5;j++){
    c.save();c.rotate(j*P*.4+.4);
    const points=[[0,0],[r*.46,-16+12*sin(j+t*45)],[r*.54,8],[r*1.22,-18]];
    poly(points,null,co,8);poly(points,null,'#fff8ff',3);c.restore()
   }
  }else if(q.form===0){
   c.save();c.translate(0,h);c.scale(1,.24);circle(0,0,r*1.46,co,10);circle(0,0,r*1.29,ivory,3);c.restore()
  }else{
   for(let j=0;j<3;j++){
    c.save();c.rotate(2.09*j+u*(q.form===1?2.65:-2.65));
    c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r*.5,-1.22*r,r*.88,-r,r,.09*r);
    c.bezierCurveTo(r*.5,-r*.75,-r*.5,-r*.61,-r,0);c.fillStyle=co;c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
    c.restore()
   }
  }
  for(let j=0;j<31;j++){
   const theta=j*2.4+q.form*.6,v=(q.form===5?1-u:u)*(.45+(j*51%37)/26)*137;
   const x=cos(theta)*v,y=sin(theta)*v*.75;
   if(j%3===0)star(x,y,9*(1-t),ivory);
   else line(x,y,x*1.4,y*1.4,j%2?co:ivory,3*(1-t))
  }
  c.restore()
 }
 function draw(){
  const f=S.bondFX;
  if(!f||S.mode==='title'||S.cut>0||S.p.state==='ultimate')return;
  if(f.bird&&S.field?.ally==='tern')tern(f.bird);
  if(f.flash)release(f.flash)
 }
 function hud(){
  if(!S.bondFX||S.cut>0||S.p.state==='ultimate')return;
  const v=info(S),q=S.bondFX.flash;
  if(!v.ready&&!q)return;
  const form=v.ready?S.bondFX.form:q.form,co=styles[form][2];
  c.save();
  if(S.notice>0)c.translate(cap(800+S.hint.length*11+34-990,0,375),0);
  const rate=cap(v.ready?v.seconds/windowSec:1-q.time/.72);
  if(!v.ready)c.globalAlpha*=cap(rate*3);
  slash(990,715,171,36,'#041426ed',co,1.2,7);
  fill(993,748,160*rate,3,co);
  font(v.ready?'J / K  连携  '+v.seconds.toFixed(1):'共 鸣  ·  '+styles[form][0],1075,733,18,v.ready?ivory:co,'center',800,hei,0);
  c.restore()
 }
 return {reset,step,strike,guard,info,draw,hud}
})();

