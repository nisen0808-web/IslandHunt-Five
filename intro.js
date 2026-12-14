// Opening sequence. Its clock and sound are independent of the playthrough.
const Intro=(()=>{
 const keySeen='wild-isle-five-op01',duration=18,baseLook=[-1,-1,-1,-1];
 let live=false,t=0,paused=false,last=0,ctx=null,sounding=false,token=0;
 const ease=v=>{let p=cap(v);return p*p*(3-2*p)};
 const wash=(alpha,tint='#ffffff')=>{if(alpha<=0)return;c.save();c.globalAlpha*=cap(alpha);fill(0,0,1600,900,tint);c.restore()};
 const fract=x=>x-Math.floor(x);
 function plateAt(im,x0,y0,w,h,zoom=1,focus=.5,cy=.5){
  const k=Math.max(1600/w,784/h)*zoom;
  c.drawImage(im,x0,y0,w,h,(1600-w*k)*focus,58+(784-h*k)*cy,w*k,h*k)
 }
 function tag(text,n,x,y,side='left'){
  c.save();c.globalAlpha*=cap(5*n)*cap(5*(1-n));const d=side==='left'?1:-1;
  c.translate(x-54*d*(1-ease(4*n)),y);
  line(0,-42,52*d,-42,gld,4);font(text,0,0,40,ivory,side,900,kai,2.1,.09);c.restore()
 }
 function storm(u){
  const a=u/3.1,flash=cap(1-abs(u-1.71)*9)+.43*cap(1-abs(u-1.92)*15);
  c.save();c.translate(800,450);c.rotate(.015*sin(u*3.2)-.022);c.translate(-800+flash*6*sin(96*u),-450+flash*7*cos(58*u));
  const im=tex.prologue;
  plateAt(im,2,3,im.width-4,im.height/2-6,1.1+.26*a,.68,.48);
  wash(.14+.14*cos(u*3),'#000d25');c.restore();
  // Wind-driven spray and rain in two distinct depths.
  for(let j=0;j<174;j++){
   let [v,b,k,m,d]=motes[j],z=d**3;
   let x=fract(v-u*(.37+z*.59))*1830-100,y=fract(b+u*(1.11+z*.93))*1080-65;
   let h=19+61*z;
   line(x,y,x-.53*h,y+h,z>.6?'#e6f3ff88':'#e7f6ff4a',.8+z*1.8);
   let life=fract(u*.93+m);
   x=v*720-183+life*(72+339*k);
   y=500-139*v+152*m-life*595*k+life*life*361;
   c.save();c.globalAlpha*=sin(P*life)*.8;dot(x,y,1+5*d,'#c8edff',1+2.7*z);c.restore()
  }
  glow(846,233,460,'#a3cfff',.11+flash*.73);
  wash(flash*.54,'#e4f6ff');wash(1-cap(u*2.5),'#030a17');
  fade(825,561,'#03091bb5','#101b3200');
  tag('风暴吞没了最后一艘船。',a,120,698);
  wash(ease((u-2.81)/.3),'#fffbec')
 }
 function sunrise(u){
  let n=u/2.9,im=tex.prologue;
  plateAt(im,2,im.height/2+3,im.width-4,im.height/2-6,1.14-.128*ease(n),.75,.47);
  c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<90;j++){
   const [a,b,k,d,f]=motes[j];let x=160+890*a+16*sin(b*28+u*4),y=529+b*154;
   c.globalAlpha=.7*Math.max(0,sin(d*21+u*4.5))**4;
   dot(x,y,2+11*k,'#fffacd',.5+1.26*f)
  }
  for(let j=0;j<47;j++){
   const [a,b,k,d,f]=motes[j];c.globalAlpha=.7*sin(P*fract(d+u*.38));
   dot(1720*a-145+u*58,857-768*b-u*58,k*3.4,'#ffedac')
  }
  c.restore();
  for(let j=0;j<6;j++){
   const x=441+u*127+j*54,y=230+sin(j*8.1)*39-u*14+6*sin(u*3+j),amp=sin(j*2.8+u*8)*6;
   const z=.85+.3*sin(j*3.8);
   c.save();c.translate(x,y);c.scale(z,z);c.strokeStyle='#f2f7ff';c.lineWidth=2;c.beginPath();
   c.moveTo(-14,amp);c.quadraticCurveTo(-5,-5,0,1);c.quadraticCurveTo(7,-5,14,amp);c.stroke();c.restore()
  }
  glow(134,238,364,'#ffdf77',.25+.065*sin(4*u));
  fade(827,580,'#061126a0','#14202000');
  tag('想回家，就得拿到五枚兽印。',n,117,705);
  wash(1-ease(u/.54),'#fffbec');
  if(n>.89){
   let a=(n-.89)*11;
   for(let j=0;j<8;j++){const x=1800-a*1970+j*56;poly([[x+330,20],[x+727,20],[x+123,888],[x-300,888]],j===7?'#faf0b8':'#07101d')}
  }
 }
 function rays(t,x,y,tone,total=80){
  c.save();c.translate(x,y);
  for(let j=0;j<total;j++){
   const [q,a,b,d,m]=motes[j],ang=q*P*2,r=275+670*fract(a+t*(1.8+d)),L=100+540*b;
   c.save();c.rotate(ang);c.globalAlpha=(.15+.44*m)*cap((r-275)/213);
   poly([[r,0],[r+L,(j%5?2:7)*d],[r+L,-4*d]],j%3?tone:'#ffffff');c.restore()
  }
  c.restore()
 }
 function challenge(t){
  const i=Math.floor(t),u=fract(t),d=[1,-1,1,-1][i],z=.88+.14*u;
  const m=artMon[i],co=color[i],off=1-ease(u*3.1),k=u<.2?0:u<.43?3:u<.84?4:2;
  const power=cap((u-.42)*6)*cap((.98-u)*4),hit=cap(1-abs(u-.46)*14);
  c.save();c.translate(800+8*hit*sin(32*u),450+7*hit*cos(47*u));c.scale(d,1);c.translate(-800,-450);
  const im=tex[zoneArt[i]];
  plateAt(im,0,0,im.width,im.height,1.19+.09*u,.21+u*.22,.52);
  wash(.31,'#05162f');glow(946,484,656,co,.21);
  const b=1115+370*off-207*ease((u-.36)/.35),y=733,hi=485*z+22;
  let sc=hi/(atlas[m][0].base-atlas[m][0].top);
  drop(b,y,372);
  cel(m,k,b,y,sc,1,hit*.26);
  let xp=480-330*off+165*ease((u-.23)/.3),yp=y-95*sin(P*cap((u-.1)/.75));
  drop(xp,y,188,.81);
  const pose=u<.17?3:u<.28?6:u<.4?7:u<.65?[11,5,10,4][i]:u<.82?14:8;
  const outfit=[0,1,2,3].map(s=>i*4+s);
  for(let k=2;k>0&&u>.25&&u<.65;k--)cel('hunter',pose,xp-k*78,yp,1.23,1,.15,.11,outfit);
  cel('hunter',pose,xp,yp,1.23,1,0,1,outfit);
  const cy=465;
  if(power>0){
   c.save();c.globalAlpha=power;glow(804,cy,245,co,.78);star(804,cy,58+hit*92,ivory);
   for(let j=0;j<69;j++){
    let [q,a,b,d,f]=motes[j],ang=q*P*2,r=(u-.375)*(164+a*1026),x=804+cos(ang)*r,y=cy+sin(ang)*r+((u-.48)**2)*182;
    line(x,y,x+cos(ang)*(6+d*78),y+sin(ang)*(6+d*78),j%2?co:ivory,1+f*4)
   }
   circle(804,cy,(u-.38)*865,ivory,2.5);
   c.restore()
  }
  rays(u,804,cy,co);c.restore();
  c.save();c.globalAlpha*=cap(u*9)*cap((1-u)*7);
  const x=d===1?107:1490,al=d===1?'left':'right';
  font('0'+(i+1)+'   /   '+zoneNames[i],x,179,24,ivory,al,900,hei,2);
  font(animals[i],x,249,77,co,al,900,kai,2,.12);c.restore();
  wash(hit*.32);wash(.54*(1-cap(u*10)),co)
 }

 function stare(u){
  let n=u/1.3;
  const im=tex.eyes;
  c.save();c.translate(800,450);c.rotate(-.08+.07*n);c.translate(-800,-450);
  plateAt(im,0,0,im.width,im.height,1.24-.07*ease(n)+.64*n**5,.45+.19*n,.51);
  c.restore();
  for(let j=0;j<63;j++){
   const [a,b,d,k,e]=motes[j],y=88+b*749;
   const x=1914*fract(a+u*(1.53+d))-320;
   if(abs(y-460)>158)line(x,y,x+390*k,y-38*k,j%2?'#eaffffa0':'#7aefffa1',e*5+1)
  }
  glow(873,402,536,aqua,.15+.28*n);
  wash(.86*(1-cap(u*5)),'#010510');wash(ease((u-.98)/.32),'#d9ffff')
 }
 function duel(u){
  const n=u/3.2,impact=1-ease(u/.69),im=tex.clash;
  c.save();c.translate(impact*19*sin(71*u),impact*15*cos(62*u));
  plateAt(im,0,0,im.width,im.height,1.01+impact*.92+.08*n,.59,.48);
  c.restore();
  let x=942,y=478;
  glow(x,y,372,'#fffde3',.24+.28*impact+.08*sin(u*11));
  c.save();c.globalCompositeOperation='lighter';
  c.globalAlpha=impact;rays(u,x,y,ivory,130);c.globalAlpha=1;
  for(let j=0;j<137;j++){
   let [q,a,b,d,f]=motes[j],theta=q*P*2,age=fract(a+u*(.44+.84*d)),r=25+age*(427+569*b);
   const dx=cos(theta),dy=sin(theta),xx=x+r*dx,yy=y+r*dy-166*age*age;
   c.globalAlpha=sin(P*age)*(.43+.47*d);
   line(xx,yy,xx+(7+34*f)*dx,yy+(7+34*f)*(dy-.31*age),dx<0?'#65dfff':'#ff8842',1+3*d);
   if(j%8===0)star(xx,yy,3+9*f,ivory)
  }
  c.restore();wash(1-ease(u/.29),'#eaffff');
  if(u>.5){
   let reveal=ease((u-.5)/.44);
   c.save();c.globalAlpha=reveal;
   fade(846,463,'#020816f2','#03091800');
   c.translate(800,677+24*(1-reveal));const sc=1+.36*(1-reveal);c.scale(sc,sc);
   font('逆鳞岛',-22,0,128,'#40171c','center',900,kai,3,.15);
   font('逆鳞岛',-19,-7,128,ivory,'center',900,kai,2,.15);stamp(185,-62,50);
   line(-204,82,-120,82,gld,2);line(120,82,204,82,gld,2);
   font('潮 痕  ·  五 域 篇',0,82,24,gld,'center',900,hei,1);c.restore()
  }
  wash(ease((u-2.9)/.30),'#030711')
 }
 function draw(time,clean=false){
  c.save();c.setTransform(1.2,0,0,1.2,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  fill(0,0,1600,900,'#030711');
  if(time<3.1)storm(time);
  else if(time<6)sunrise(time-3.1);
  else if(time<9.5)sprintShot(time-6);
  else if(time<13.5)challenge(time-9.5);
  else if(time<14.8)stare(time-13.5);
  else duel(time-14.8);
  fill(0,0,1600,64,'#030711');fill(0,836,1600,64,'#030711');
  if(!clean){
   fill(0,834,1600,2,'#1c2737');fill(0,834,1600*cap(time/duration),2,gld);
   for(let j=0;j<5;j++){
    let h=sounding?6+abs(sin(8*time+j*.94))*16:5;
    fill(49+6*j,868-h*.5,3,h,gld)
   }
   font(sounding?'声音已开    /    B 静音':'点击画面开启声音    /    B',98,868,19,ivory,'left',600,hei,0);
   font('跳过片头     Enter  /  Esc    〉',1555,868,20,field(1250,818,350,82)?gld:ivory,'right',700,hei,0)
  }
  c.restore()
 }
 function silence(){token++;Overture.stop();sounding=false}
 function sound(){
  if(paused||!live)return;
  const id=++token;
  try{
   ctx??=new (window.AudioContext||window.webkitAudioContext)();
   sounding=true;
   ctx.resume().then(()=>{
    if(token===id&&live&&!paused)Overture.play(ctx,t)
   }).catch(()=>{if(token===id)sounding=false})
  }catch{sounding=false}
 }
 function begin(withAudio=false){
  if(live||S.mode!=='title')return;
  live=true;t=last=0;paused=!!document.hidden;handles=[];confirmRestart=-1;
  keys.clear();transient.clear();draw(0);
  try{Overture.prepare()}catch{}
  if(withAudio&&!mute)sound()
 }
 function auto(){
  let seen=false;
  try{seen=localStorage.getItem(keySeen)==='1'}catch{}
  if(!seen)begin()
 }
 function finish(){
  if(!live)return;
  silence();live=false;paused=false;last=prior=0;handles=[];keys.clear();transient.clear();
  try{localStorage.setItem(keySeen,'1')}catch{}
 }
 function frame(now){
  if(paused)return;
  if(last)t+=Math.max(0,now-last)/1000;
  last=now;
  if(t>=duration){finish();return}
  draw(t)
 }
 function key(k){
  if(['Escape','Enter','Space'].includes(k))finish();
  else if(k==='KeyB'){if(sounding)silence();else sound()}
 }
 function click(x,y){
  if(x>=1250&&y>=818){finish();return}
  if(!sounding)sound();else if(y>=818&&x<420)silence()
 }
 function pause(){
  if(!live||paused)return;
  paused=true;last=0;token++;Overture.stop()
 }
 function resume(){
  if(!live||!paused||document.hidden)return;
  paused=false;last=0;if(sounding)sound()
 }
 return {active:()=>live,begin,auto,frame,key,click,pause,resume,draw}
})();
