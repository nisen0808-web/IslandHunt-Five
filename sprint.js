// Side tracking shot. All tracks are sampled at local film time so a skip,
// replay, or late frame cannot leave particles or input in the live game.
function sprintShot(t){
  c.save();
  t=cap(t,0,3.5);
  const smooth=u=>(u=cap(u),u*u*(3-2*u));
  const wrap=(v,n)=>v-Math.floor(v/n)*n;
  const push=smooth((t-.16)/2.46), plant=smooth((t-2.45)/.17);
  const charge=smooth((t-2.50)/.22), lift=cap((t-2.75)/.75);
  const burst=smooth(lift*6), rise=lift*.55+lift*lift*.45;
  const pace=u=>Math.min(u,2.5)+.086*(1-Math.exp(-Math.max(0,u-2.5)*11.63));
  const track=pace(t)+rise*.28;
  const floor=671, stride=6, step=Math.floor(t*stride), phase=t*stride-step;
  const lead=u=>330+365*smooth(u/2.49)+54*smooth((u-2.45)/.17);
  const scale=1.39+.14*push+.34*rise;
  const bob=sin(P*phase)*(1-plant)*17;
  // Ease off just as the fist turns into the lens. The final acceleration
  // clears the top of the frame immediately before the cut.
  const extend=smooth((lift-.29)*6);
  const hx=lead(t)+488*rise,hy=floor-bob-350*lift-955*lift**7+125*extend;
  const pose=t<2.5?1+Math.floor(phase*3):t<2.75?6:lift<.36?7:11;
  const zoom=1+.125*push+.095*charge+.17*burst;
  const shake=18*Math.exp(-lift*10)*sin(lift*62);
  c.translate(800,450+shake+136*rise+38*burst+3*sin(19*t));
  c.scale(zoom,zoom);
  c.rotate(-.013*plant-.16*burst);
  c.translate(-800,-450);

  // Keep the horizon almost stationary. Wet sand and palm shadows race by
  // on the nearer plane while reflections break up along the waterline.
  const far=24+329*track;
  c.drawImage(tex.coast,-far,-228,2652,1150);
  const sand=1572*track, span=2652;
  for(let j=Math.floor((sand-300)/span);j*span-sand<1950;j++){
    c.save();
    c.translate(j*span-sand+(j%2?span:0),0);
    if(j%2)c.scale(-1,1);
    c.drawImage(tex.coast,0,312,948,99,0,636,span+1,292);
    c.restore();
  }
  const edge=x=>706+12*sin(.009*x+7*track)+7*cos(.027*x+16*track);
  function wash(){
    c.beginPath();c.moveTo(-260,584);c.lineTo(1860,584);
    for(let x=1860;x>=-260;x-=10)c.lineTo(x,edge(x));
    c.closePath();
  }
  wash();
  c.fillStyle=shade(0,584,0,714,[[0,'#70f5ff00'],[.43,'#37cdcfc4'],[.8,'#a0f6e9b9'],[1,'#faffffdc']]);
  c.fill();
  c.beginPath();for(let x=1860;x>=-260;x-=10)c.lineTo(x,edge(x));
  c.strokeStyle='#fffcd897';c.lineWidth=3;c.stroke();
  function streak(x,y,w,h,col){
    poly([[x-w,y],[x,y-h],[x+w*.28,y],[x,y+h]],col);
  }
  function star(x,y,r){
    streak(x,y,r*1.6,r*.12,'#fffef1');
    poly([[x-r*.17,y],[x,y-r],[x+r*.17,y],[x,y+r]],'#fffef1');
  }
  for(let i=0;i<152;i++){
    let [a,b,d,e,k]=motes[i], x=wrap(a*2100-track*(380+1320*b*b),2100)-250;
    let y=446+b*238+3*sin(t*8+k*26);
    const pulse=.5+.5*sin(t*8+27*e);
    streak(x,y,(.22+b)*d*(26+48*pulse),.5+pulse*2,'#ecffffa1');
    if(pulse>.8&&k>.53)star(x,y,(pulse-.8)*(28+d*42));
    x=wrap(a*2100-sand,2100)-250;
    if(i%2)streak(x,edge(x)-11*k,9+e*25,1.1+2*d,'#fffef4df');
    else streak(x,736+b*161,44+d*135,1+k*3,d>.47?'#fff5c67d':'#ae621e46');
  }
  glow(1300-120*track,175,585,'#fffad0',.39);

  function frond(x,y,size,angle,col){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
    const curve=u=>-87*u+163*u*u;
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(260,-45,520,76);
    c.quadraticCurveTo(260,-28,0,14);c.fillStyle=col;c.fill();
    for(let i=0;i<19;i++){
      const u=i/19,xx=u*520,yy=curve(u),h=(1-u*.81)*(1+.12*sin(i*31))*190;
      for(let side of [-1,1]){
        const tip=yy+h*(side===1?1:-.51)+28*u+sin(11*t-i*.69)*7;
        c.beginPath();c.moveTo(xx,yy+5);
        c.quadraticCurveTo(xx+68,yy+side*h*.22,xx+h*.52+53,tip);
        c.quadraticCurveTo(xx+51,yy+side*h*.47,xx-12,yy+5);
        c.closePath();c.fill();
      }
    }
    c.restore();
  }
  const palm=wrap(1310-2390*track,3340)-980-1570*lift;
  c.save();c.translate(0,753);c.scale(1,.42);c.globalAlpha=.18;
  frond(palm,0,1.68,.16,'#213847');c.restore();
  drop(hx-58,floor+4,246,cap(1-lift*4)*.86);
  // Reflection and contact shadows share the cel's actual foot anchors.
  if(!lift){
    c.save();wash();c.clip();c.translate(0,floor);c.scale(1,-.42);
    cel('hunter',pose,hx,hy-floor,scale,1,0,.135,null);c.restore();
    for(let [dx,r] of atlas.hunter[pose].pads)
      drop(hx+dx*scale,floor+1,scale*r*1.43,1-bob/25);
  }

  // Ballistic spray follows each plant in world coordinates. The two passes
  // straddle the feet, with a second, taller fan at takeoff.
  function splash(age,x,seed,power,front){
    if(age<0||age>.56)return;
    const life=age/.56;
    c.save();c.translate(x,floor+(front?6:-3));c.scale(power,power);
    c.globalAlpha*=1-life;
    if(!front){
      c.strokeStyle='#fbffff';c.lineWidth=3;
      c.beginPath();c.ellipse(0,0,27+life*175,4+life*19,0,0,2*P);c.stroke();
    }
    for(let i=front?1:0;i<46;i+=2){
      const [a,b,d,e,k]=motes[(i+seed*17)%motes.length];
      const dx=(a-.71)*520,dy=145+495*b;
      const xx=(d-.5)*67+age*dx,yy=age*(1060*age-dy);
      if(yy>8)continue;
      const col=i%5===0?'#ffdf96':k>.33?'#fffef3':'#77edf9';
      if(age<.19&&i%3===0){
        c.beginPath();c.moveTo(xx-dx*age,0);
        c.quadraticCurveTo(xx-.42*dx*age,yy*.84,xx,yy);
        c.quadraticCurveTo(xx-.63*dx*age+17,yy*.56,xx-dx*age+26,0);
        c.fillStyle=col;c.fill();
      }
      dot(xx,yy,1.7+4.5*e,col,2+5.8*e);
    }
    c.restore();
  }
  function spray(front){
    for(let j=Math.min(15,step);j>=Math.max(0,step-3);j--){
      const u=j/stride;
      splash(t-u,lead(u)+(j===15?29:98)-1572*(track-pace(u)),j,1,front);
    }
    splash(t-2.75,735-1572*(track-pace(2.75)),16,2.75,front);
  }
  spray(false);
  const energy=charge*(1-smooth((lift-.4)*2));
  if(energy){
    glow(hx,hy-144,360,'#62eaff',energy*.92);
    c.save();c.globalAlpha*=energy;
    for(let i=0;i<32;i++){
      const [a,b,d,k]=motes[i];
      const u=wrap(a+3*t,1), x=hx+(b-.53)*420-44*u;
      const y=hy-465*u+76*lift;
      poly([[x,y],[x+18,y+73*d],[x+8+78*lift,y+180*d]],i%3?'#c9ffffc9':'#70edff');
      if(k>.75)star(x,y,10+16*k);
    }
    c.restore();
  }
  if(lift){
    c.save();c.translate(hx,hy-170);c.rotate(-.37*extend);
    for(let i=1;i<=3;i++)
      cel('hunter',pose,-103*i,170+66*i,scale,1,.81,.23/i,null);
    cel('hunter',pose,0,170,scale,1,.75*(1-burst),1,null);
    if(pose===11){
      const x=137*scale,y=170-201*scale;
      glow(x,y,178,'#20cbff',.78);glow(x,y,83,'#deffff',.94);
      star(x,y,77+16*sin(t*76));
      c.translate(x,y);c.rotate(9*t);
      for(let n=0;n<3;n++){
        c.rotate(P*2/3);c.beginPath();c.moveTo(4,-103);
        c.bezierCurveTo(79,-98,116,-38,90,31);
        c.bezierCurveTo(126,-25,96,-115,4,-103);
        c.fillStyle=n===1?'#36deff':'#f4ffff';c.fill();
      }
    }
    c.restore();
  }else cel('hunter',pose,hx,hy,scale,1,.13*charge,1,null);
  spray(true);

  // Near-camera accents sweep in the opposite direction to the jump.
  c.save();
  c.translate(800,450);c.rotate(-.84*burst);
  for(let i=0;i<74;i++){
    const [a,b,d,k,e]=motes[i],x=wrap(a*2640-track*3860-rise*3740,2640)-1320;
    const y=(b>.5?1:-1)*(100+710*d);
    if(Math.abs(y)<254&&Math.abs(x)<455)continue;
    streak(x,y,90+340*k,1+e*3,k>.2?'#ffffff81':'#00325842');
  }
  c.restore();
  for(let i=0;i<12;i++){
    const [a,b,d,e]=motes[90+i],x=wrap(2370*a-track*(2540+1130*d),2370)-350;
    const y=130+681*b+sin(t*9+d*25)*79;
    if(abs(x-hx)<240&&abs(y-hy+200)<230)continue;
    c.save();c.translate(x,y);c.rotate(.4*sin(t*13+43*e));
    const w=18+40*d,h=w*.29*cos(t*14+a*8);
    c.beginPath();c.moveTo(-w,h*.42);
    c.quadraticCurveTo(-w*.18,-h*1.56,w,-h*.28);
    c.quadraticCurveTo(0,h*1.66,-w,h*.42);
    c.fillStyle=e>.5?'#37662e':'#91c440';c.fill();
    c.beginPath();c.moveTo(-w,h*.42);
    c.quadraticCurveTo(-w*.18,-h*1.56,w,-h*.28);
    c.quadraticCurveTo(0,-h*.33,-w,h*.42);
    c.fillStyle=e>.5?'#688e3e':'#cbeb68';c.fill();
    c.restore();
  }
  if(palm<1780&&palm>-755)frond(palm,5,1.27,-.055+.06*sin(8*t),'#082d36');
  if(lift&&lift<.13)fill(-350,-300,2300,1600,'rgba(218,255,255,'+(.68*(1-lift/.13))+')');
  c.restore();
}
