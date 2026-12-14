// Follow-through cels for the three advanced Nen arts.
function runeFX(){
 const a=S.rune;if(!a||a.form<3)return;
 const age=S.world-a.start;if(age<0||age>.68)return;
 const {x,z,tx,tz,r,co,form}=a,t=cap(age/.68),rise=Math.pow(cap(age/.14),.44);
 const y=groundY(z)-114,ty=groundY(tz);
 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=cap((.68-age)*3.5);
 if(form===3){
  let xx=mix(tx,x+r*166,cap((t-.15)*2.4)),yy=mix(ty-94,y,cap((t-.15)*2.4));
  glow(xx,yy,172,co,.54);
  for(let d of [-1,1]){
   let n=Math.ceil(Math.hypot(xx-x,yy-y)/25)+1;
   for(let i=0;i<n;i++){
    let f=(i+.5)/n,alpha=f*P,dy=d*(93+23*sin(age*15))*sin(alpha);
    c.save();c.translate(mix(x,xx,f),mix(y,yy,f)+dy);c.rotate(Math.atan2(yy-y+d*P*96*cos(alpha),xx-x));
    c.beginPath();c.ellipse(0,0,17,i%2?3:8,0,0,2*P);
    c.lineWidth=6;c.strokeStyle='#412e3d';c.stroke();c.lineWidth=3;c.strokeStyle=i%2?co:'#fff5b5';c.stroke();c.restore()
   }
  }
  for(let i=0;i<3;i++){c.beginPath();c.ellipse(xx,yy+i*22-25,110-44*t,32,i*.39-.39,0,P*2);c.lineWidth=4;c.strokeStyle='#fff3aa';c.stroke()}
 }else if(form===4){
  for(let i=-4;i<=4;i++){
   let u=cap(rise*1.28-abs(i)*.14),h=(i%2===0?205:140)*u*(1-.25*t),base=tx+103*i,Y=ty+(i%2===0?10:-21);
   let tx2=base+18*i+10,h2=Y-h;
   glow(base,Y-h*.44,98,'#4edbff',.42);
   poly([[base-38,Y],[base-44,Y-h*.41],[tx2,h2],[base+37,Y-h*.34],[base+28,Y]],'#7fd5f9b5','#cef9ff',2);
   poly([[tx2,h2],[base-11,Y-28],[base-44,Y-h*.41]],'#eeffffdd');
   poly([[base-11,Y-28],[base+37,Y-h*.34],[tx2,h2]],'#288abec5','#7cfbff',2);
   line(tx2,h2,base-11,Y-28,'#fff',3);
   star(tx2,h2,3+6*(1-t),'#fff')
  }
 }else{
  c.globalCompositeOperation='lighter';glow(x,y,121,'#be60ff',.63);
  for(let i=0;i<7;i++){
   let phase=i*2*P/7+age*6;
   for(let k=0;k<18;k++){
    let f=cap(t*1.45-.014*k-.04*(i%3)),u=(1-f)*.66+.36;
    let angle=f*P*1.67+phase;
    let xx=mix(tx,x,f)+cos(angle)*110*u,yy=mix(ty-108,y,f)+sin(angle)*141*u;
    dot(xx,yy,1+5*(1-k/18),k===0?'#fffcef':i%2?co:'#bb52ff')
   }
  }
 }
 c.restore()
}

