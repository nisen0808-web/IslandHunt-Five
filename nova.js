// Three beats of the finishing move share the combat clock. No particles persist after a cut.
const NovaFX = (()=>{
const palettes=[
 ['#ffb22d','#f44417','#ffe887','#290d15'],
 ['#23ccff','#1354fb','#a3ffff','#071744'],
 ['#9873ff','#5121e3','#78fbff','#160745'],
 ['#ff648b','#cb144e','#ffdc79','#3b0828'],
 ['#6de8ff','#1285e5','#d3fff9','#022b46'],
 ['#c579ff','#6e22cf','#ffc5f5','#100522']
];
const rnd=randGen(6662),dots=Array.from({length:126},()=>[rnd(),rnd(),rnd(),rnd(),rnd()]);
const ease=p=>1-(1-cap(p))**3,windowed=(p,a,b)=>cap((p-a)/(b-a)),tau=2*P;
function start(x,y,opacity=1,angle=0){
 c.save();c.translate(x,y);if(angle)c.rotate(angle);c.globalAlpha*=cap(opacity)
}
function end(){c.restore()}
function stroke(col,w){
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function paint(col){c.fillStyle=col;c.fill()}
function ray(x,y,a,r,l,w,col){
 let u=cos(a),v=sin(a);x+=r*u;y+=r*v;
 c.beginPath();c.moveTo(x-v*w,y+u*w);c.lineTo(x+u*l,y+v*l);c.lineTo(x+v*w,y-u*w);paint(col)
}
function glint(x,y,r,a,col){
 start(x,y,1,a);
 for(let i=0;i<4;i++){
  let L=r*(i%2?.45:1);
  c.beginPath();c.moveTo(L,0);c.quadraticCurveTo(0,0,0,L*.117);c.lineTo(-r*.026,0);c.lineTo(0,-L*.117);c.quadraticCurveTo(0,0,L,0);paint(col);c.rotate(P/2)
 }
 end()
}
// Tapered strokes along an elliptical orbit, depth sorted around the sprites.
function curl(r,h,a,len,w,col,tilt=0){
 start(0,0,1,tilt);
 c.beginPath();c.ellipse(0,0,r,h,0,a,a+len);
 for(let i=24;i>=0;i--){
  let p=i/24,k=a+p*len,d=1-w/r*sin(p*P);
  c.lineTo(r*d*cos(k),h*d*sin(k))
 }
 paint(col);end()
}
function banner(){
 if(!S.fin||S.cut<=0)return;
 const f=S.fin.form,[hue,deep,edge,ink]=palettes[f],t=cap(1-S.cut/1.18),k=ease(t*6)*ease((1-t)*6),H=205*k;
 start(800,445,1,-.083);
 fill(-940,-560,1880,1120,'rgba(1,6,21,'+(.69*k)+')');
 start(0,0);
 c.beginPath();c.rect(-900,-H,1800,H*2);c.clip();
 const im=tex.eyes||tex.poster;
 if(im){
  const w=im.width,h=im.height,move=63*(t-.5)-132*(1-ease(t*4));
  if(tex.eyes){
   let s=Math.max(1800/w,428/h)*(1+.08*t);
   c.drawImage(im,-w*s*.5+move,-h*s*.5-64,w*s,h*s)
  }else{
   c.scale(-1,1);c.drawImage(im,w*.405,h*.127,w*.545,h*.407,-990+t*145,-418,1970,827);c.scale(-1,1)
  }
 }
 fill(-890,-210,1780,420,shade(-880,0,880,0,[[0,ink+'da'],[.24,ink+'00'],[.62,ink+'00'],[1,ink+'e3']]));
 fill(-890,-210,1780,420,shade(0,-205,0,205,[[0,deep+'61'],[.26,deep+'00'],[.73,ink+'00'],[1,ink+'84']]));
 for(let [i,j,d,l,r] of dots){
  let dir=r>.53?1:-1,p=(i+t*(.5+d))%1;
  let x=dir*(910-p*305),y=(j-.5)*428;
  ray(x,y,dir<0?0:P,0,46+240*l,1+d*d*7,d<.5?ink+'ae':hue+'7c');
  if(r>.77)ray(x,y+4,0,0,l*170,1,'#fffaf2cc')
 }
 end();
 start(0,0,k);
 for(let s of [-1,1]){
  fill(-880,s*H-3,1760,6,shade(-830,0,830,0,[[0,deep],[.33,edge],[.52,'#ffffff'],[1,hue]]));
  fill(-880,s*(H+10),1760,1.5,edge);
  let x=s*(1020-2350*t);
  glow(x,s*H,145,hue,.65);glint(x,s*H,242,0,'#ffffff')
 }
 end();
 const show=ease((t-.09)*5.7)*ease((1-t)*7);
 if(show>0){
  start(414+270*(1-show),202,show,-.03);
  c.beginPath();c.moveTo(-435,-10);c.bezierCurveTo(-171,-103,180,-101,545,-82);
  c.lineTo(550,96);c.quadraticCurveTo(39,63,-402,99);c.lineTo(-284,56);c.lineTo(-446,64);c.lineTo(-294,4);paint('#040916f2');
  for(let i=0;i<45;i++){
   let [a,b,d,l]=dots[i],y=91*(i%2?1:-1)+a*40-20;
   ray(511,y,P+(i%2?-.026:.034),0,380+460*b,1+7*d,l>.83?hue:ink)
  }
  const title=ultNames[f];
  start(0,9,show);c.transform(1,0,-.20,1,0,0);c.font='900 139px '+kai;
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=10;c.strokeStyle='#040817';c.strokeText(title,0,0);
  c.fillStyle=deep;c.fillText(title,2,5);
  c.fillStyle=shade(0,-55,0,70,[[0,'#ffffff'],[.52,'#fffdef'],[.92,edge],[1,hue]]);c.fillText(title,0,0);
  end();
  start(-249,-103,1,.017);
  poly([[-15,-22],[162,-22],[147,21],[-29,21]],ink,hue,2);
  font(forms[f].split('').join(' '),66,1,27,'#ffffff','center',900,kai,0,.1);
  poly([[169,-22],[262,-22],[247,21],[153,21]],edge);
  font('绝 式',207,1,26,ink,'center',900,kai,0,.1);
  end();
  ray(305,80,P-.025,0,741,5,hue);ray(-251,89,-.02,0,530,2,'#ffffff');
  glint(-337+674*ease((t-.18)*1.9),86,90,-.04,'#ffffff');end()
 }
 end()
}

// A single expanding contact point makes the hit readable within each different effect.
function impact(v){
 let {p,final,hue,deep,edge,beat}=v;
 if(p<0||p>=1)return;
 const a=1-p*p,k=ease(p),s=final?1.32:.79;
 start(0,0,a);c.scale(s,s);
 for(let i=0;i<(final?60:29);i++){
  let [r,b,d,e,l]=dots[i+17],q=r*tau+beat*2,t=(.32+.68*b)*k;
  let x=cos(q)*t*398,y=sin(q)*t*312+83*p*p;
  if(i%5===0)glint(x,y,5+d*27,-.33,edge);
  else ray(x,y,q,0,3+(1-p)*e*76,1.2+d*3,l>.33?edge:hue)
 }
 if(p<.67){
  let h=1-p/.67;
  start(0,0,h);
  glow(0,0,168*h+76,hue,.87);
  for(let i=0;i<13;i++){
   let [b,d,l]=dots[i+beat*4],q=i*2.4+beat*5;
   ray(0,0,q,0,h*(54+155*d),2+h*b*17,l<.23?hue:edge);
   ray(0,0,q,0,h*(34+125*d),1+h*b*7,'#ffffff')
  }
  dot(0,0,41*h,'#ffffff');glint(0,0,310*h,-.073,'#ffffff');end()
 }
 end()
}
function meteor(v){
 let {t,p,beat,final,front,hue,deep,edge}=v;
 if(!front){
  // Coiling columns of fire rise out of the cracked ground.
  let f=ease((t-.67)*6);
  start(0,125,f);glow(0,0,388,deep,.65);
  for(let i=0;i<17;i++){
   let [a,b,d,e]=dots[i+20],x=(a-.5)*575,y=ease((t-.73-b*.08)*5),tip=x*(1.28+d*.77);
   let h=-(190+b*470)*y;
   c.beginPath();c.moveTo(x-36,0);c.bezierCurveTo(x-24,h*.43,tip-34,h*.54,tip,h);
   c.quadraticCurveTo(tip-14,h*.63,x+91*d,h*.32);c.lineTo(x+(d-.5)*25,h*.46);c.quadraticCurveTo(x+55,h*.12,x+46,0);
   paint(shade(0,0,0,h||1,[[0,edge],[.26,hue],[.59,deep+'d3'],[1,deep+'00']]));
   let X=x*1.36*y,Y=-(152+b*350)*y+122*y*y;
   start(X,Y,1,10*d+3*t);poly([[-6,-12],[9,-9],[12,0],[3,18],[-8,8]],'#341222',hue,2);end()
  }
  end()
 }
 if(p<0)return;
 const k=ease(p),s=final?1.35:.93,R=47+k*352;
 start(0,0,1-p*p);c.scale(s,s);
 if(!front){
  for(let i=0;i<22;i++){
   let [b,d]=dots[i];ray(0,0,i*2.4+beat,3,52+(58+318*b)*k,4+14*d,deep+'da');
   ray(0,0,i*2.4+beat,3,33+(58+301*b)*k,3+9*d,hue)
  }
 }else{
  start(0,123/s);
  for(let i=0;i<13;i++){
   let [b,d,e]=dots[i+12],x=cos(i*2.4)*R,y=sin(i*2.4)*R*.22;
   const path=[[0,0],[x*.45,y*.41],[x*.45+41*b-19,y*.43+13*e],[x*.78,y*.82],[x*.78-24*d,y*.78],[x*1.14,y*1.16]];
   poly(path,null,'#431320',6*(1-p)+1);poly(path,null,edge,2.4*(1-p)+1)
  }
  curl(R,R*.19,.2,P,19,edge);curl(R*1.18,R*.24,-2,3.8,12,hue);end()
 }
 for(let i=0;i<3;i++){
  let x=R*(1-i*.15),a=front?.06:3.2,l=2.87-i*.29,o=(beat===1?.38:-.46)+i*.14;
  curl(x,x*.55,a,l,44-i*11,deep,o);curl(x-4,x*.55-2,a,l,28-i*7,hue,o);
  curl(x,x*.55,a+.2,l*.79,7,'#fffed5',o)
 }
 end()
}
function beam(v){
 let {ox,oy,t,p,front,hue,deep,edge}=v;
 const L=Math.max(54,Math.hypot(ox,oy)),charge=ease(t*4),surge=p<0?0:1-ease(p);
 start(ox,oy,1,Math.atan2(-oy,-ox));
 const length=L+800;
 let w=charge*(18+surge*25+ease((t-.74)*11)*40)*(1-windowed(t,1,1.2));
 if(!front){
  const outer=shade(0,-w*2.7,0,w*2.7,[[0,deep+'00'],[.29,deep+'96'],[.5,hue],[.72,deep+'96'],[1,deep+'00']]);
  fill(-14,-w*2.7,length,w*5.4,outer);
  for(let i=0;i<45;i++){
   let [a,b,d,l]=dots[i],y=(b-.5)*w*4;
   ray((a+t*.97)%1*length,y,(b-.5)*.12,0,30+l*249,1+5*d,i%3?edge:hue)
  }
 }
 if(front){
  let r=w*(.42+surge*.15);
  c.beginPath();c.moveTo(0,-r);c.lineTo(length,-r*1.66);c.lineTo(length,r*1.66);c.lineTo(0,r);
  paint(shade(0,-r*1.3,0,r*1.3,[[0,hue],[.32,edge],[.48,'#ffffff'],[.7,'#ffffff'],[1,hue]]));
  for(let i=0;i<7;i++){
   let x=((t*1.6+i/7)%1)*length,u=i%2?1:-1,j=w*(.9+.25*sin(i*3.3+t*15));
   start(x,0,1);c.beginPath();c.moveTo(-93,0);
   c.bezierCurveTo(-114,j*u,-63,j*u*1.57,176,j*u*.68);
   c.bezierCurveTo(-52,j*u*1.32,-112,j*u,-93,0);
   paint(i%2?hue:edge);end()
  }
 }
 for(let i=0;i<3;i++){
  let q=(i/3+t*1.22)%1,h=42*charge+w*(1.24+q)+q*94;
  start(q*length,0,(1-q*.8)*charge);
  curl(h*.32,h,front?-P/2:P/2,P*.91,5+q*6,hue);
  curl(h*.31,h*.96,front?-P/2:P/2,P*.89,2+q*3,'#edffff');end()
 }
 if(front){
  glow(0,0,106+w,hue,.73);dot(0,0,w*.78,'#ffffff');glint(0,0,57+w*.92,t*3,edge)
 }
 end()
}
function bolt(x,y,X,Y,seed,col,edge,w){
 const ax=X-x,ay=Y-y,L=Math.hypot(ax,ay)||1;
 const forks=[];c.beginPath();c.moveTo(x,y);
 for(let i=1;i<19;i++){
  let p=i/19,[a,b,d]=dots[(seed+i)%126],k=(b-.5)*Math.min(107,L*.16)*sin(P*p);
  let A=x+p*ax+k*ay/L,B=y+p*ay-k*ax/L;
  c.lineTo(A,B);
  if(a>.75){
   let U=(b>.5?1:-1)*Math.min(.1*L,80)/L,V=(.13+.11*d)*Math.min(1,740/L);
   let m=A+ax*V+ay*U,n=B+ay*V-ax*U;
   forks.push([[A,B],[A*.7+m*.3+d*16,B*.7+n*.3-b*13],[A*.57+m*.43-15*d,B*.57+n*.43+8],[m,n]])
  }
 }
 c.lineTo(X,Y);stroke(col+'76',w*4.3);stroke(col,w*1.8);stroke(edge,w)
 for(let path of forks){poly(path,null,col,w*.71);poly(path,null,edge,w*.33)}
}
function thunder(v){
 const {t,beat,p,final,front,hue,edge,ox,oy}=v;
 if(!front){
  bolt(ox,oy,0,0,Math.floor(t*12),hue,edge,2);
  for(let i=0;i<3;i++){
   const q=t-[.26,.52,.81][i];
   if(q<-.22||q>.34)continue;
   let a=[-.39,.47,-.045][i],k=windowed(q,-.22,.24);
   let x=(k-.48)*781,y=x*sin(a)-50;
   start(0,0,sin(k*P));
   bolt(-640,-640*sin(a),640,640*sin(a),i*17+Math.floor(t*10),hue,edge,4);
   cel('hunter',14,x,y+125,.793,1,.81,.36);end()
  }
 }
 if(p<0)return;
 start(0,0,1-p*p);
 if(!front&&final){
  for(let i=-2;i<=2;i++)bolt(159*i,-904,75*i,126,4*i+Math.floor(t*19),hue,'#ffffff',i===0?11:4)
 }
 if(front){
  for(let i=0;i<(final?6:2);i++){
   const a=[-.37,.61,-.89,.87,.26,-.03][(i+beat)%6];
   start(0,0,1,a);
   const R=410+120*ease(p),y=(i-1)*24;
   for(let [w,col] of [[35,hue+'9c'],[17,edge],[6,'#ffffff']]){
    c.beginPath();c.moveTo(-R,y+80);c.quadraticCurveTo(-35,y-104-w,R,y+38);
    c.quadraticCurveTo(-25,y-104+w,-R,y+80);paint(col)
   }
   if(i%3===0)bolt(-R*.7,y+50,R,y+40,i*15+Math.floor(p*4),hue,edge,1.7);
   end()
  }
 }
 end()
}
function chain(x,y,a,b,slack,k){
 let count=Math.ceil(Math.hypot(a-x,b-y)/24);
 for(let i=0;i<=count*k;i++){
  let q=i/count,z=y+(b-y)*q+slack*sin(q*P),w=i%2?3:9;
  start(x+(a-x)*q,z,1,Math.atan2(b-y+P*slack*cos(q*P),a-x));
  c.beginPath();c.ellipse(0,0,16,w,0,0,tau);
  stroke('#73152d',7);stroke('#ffb04e',4.5);
  c.beginPath();c.ellipse(0,-1,16,w,0,-3.6,-.25);stroke('#ffffcd',2);
  end()
 }
}
function lotus(v){
 let {t,p,front,ox,oy,hue,deep,edge}=v;
 let bloom=ease((t-.64)*4.2),k=ease(t*3.1);
 if(!front){
  chain(ox,oy,0,0,139*(1-k)-44,k);
  start(0,85,ease((t-.28)*4.5));
  for(let i=0;i<13;i++){
   let a=(i-6)*(.093+.125*bloom),L=(i%2?390:485)*(.33+.67*bloom);
   start(0,0,.91,a);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-39,-84,-122,-L*.64,0,-L);
   c.bezierCurveTo(73,-L*.67,84,-81,0,0);
   paint(shade(0,0,0,-L,[[0,'#7d0c56'],[.65,deep+'ba'],[.86,hue+'aa'],[1,'#ffe8bf']]));stroke('#ffb688',2.5);
   c.beginPath();c.moveTo(0,-L);c.quadraticCurveTo(-48,-L*.72,0,0);c.quadraticCurveTo(-17,-L*.72,0,-L);paint('#fff4c0b5');end()
  }
  end()
 }
 const slack=1-ease((t-.15)*2.2);
 start(0,0,1-windowed(t,.84,1.1));
 for(let i=0;i<4;i++){
  let a=[-.54,.49,-1.12,1.23][i];
  const r=front?238:720;
  let j=ease((t-i*.094)*4-.08);
  if(j<=0)continue;
  start(0,0,j,a);
  let q=(i%2?1:-1)*(i*21-15);
  if(front)chain(-r,q,r,q-30,55*slack+9,j);
  else{
   chain(-r,q,-238,q,161*slack+19,j);
   chain(r,q-30,238,q-30,-108*slack-16,j);
   for(let side of [-1,1]){
    start(side*r,q-(side===1?30:0),1,side<0?P:0);
    poly([[0,0],[23,-12],[72,0],[23,12]],deep,edge,2);
    poly([[12,0],[21,-5],[67,0],[21,5]],edge);
    glint(8,0,36+8*sin(12*t+i),.13,edge);end()
   }
  }
  end()
 }
 end();
 if(front){
  for(let i=0;i<48;i++){
   let [a,b,d,e,g]=dots[i],q=windowed(t,.34+b*.42,1.26);
   if(q<=0)continue;
   let x=(a-.5)*ease(q)*1175,y=-sin(q*2.56)*d*565+g*181;
   start(x,y,sin(q*P),e*P+q*7);c.scale(.48+g,.48+g);
   c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(-5,-10,15,-3);c.quadraticCurveTo(6,8,-13,0);paint(g>.5?edge:hue);end()
  }
 }
}
function ice(v){
 let {t,p,front,hue,edge,deep}=v;
 let q=ease((t-.805)*3.1);
 start(0,122,ease(t*3.8));
 if(!front){
  for(let i=1;i<4;i++)curl(420-i*35,71-i*7,t*4+i,4.4,11,edge);
  start(0,-188,.57,t*1.3);let h=357*ease(t*2.8);
  for(let i=0;i<6;i++){
   let a=h*.63,b=h*.24;
   poly([[0,0],[0,-h]],null,edge,5);poly([[-b,-a-b],[0,-a],[b,-a-b]],null,edge,3);
   poly([[-b*.64,-a-b*1.1],[0,-a-b*.46],[b*.64,-a-b*1.1]],null,hue,3);
   c.rotate(P/3)
  }
  end()
 }
 for(let i=0;i<(front?8:13);i++){
  let [a,b,d,e]=dots[i+4],j=i-(front?3.5:6);
  let u=ease((t-.136-abs(j)*.041-b*.097)*6.1);
  if(!u)continue;
  let w=(17+29*d)*u,h=(front?56+abs(j)*28:244+272*e)*(1+q*.27)*u;
  start(j*(front?54:39)+14*a,b*(front?37:-24),front?.91:1,j*.111+(a-.5)*.24);
  let A=[-w,-h*.68],B=[w*.36,-h],C=[w,-h*.56],D=[-w*.68,0],E=[w*.66,0],F=[w*.08,-h*.47];
  poly([D,A,B,C,E],shade(0,0,0,-h,[[0,deep],[.55,hue],[1,'#fbffff']]),edge,2.2);
  poly([D,A,F,[0,-3]],'#0571bf92');poly([A,B,F],'#c3ffff');poly([B,C,F],'#edffff');poly([C,F,[0,-3],E],'#93ffef6b');
  poly([B,F,[0,-10]],null,edge,2);
  if(d>.59)glint(B[0],B[1],22+21*sin(t*9+i),-.21,'#ffffff');
  end()
 }
 if(front){
  for(let i=0;i<46;i++){
   let [a,b,d,e]=dots[i],h=ease((t-.62-b*.24)*2.7);
   if(h<=0)continue;
   start((a-.5)*1144*h,-h*682*d+52*h*h,h,h*4+a*9);
   poly([[-9,-5],[0,-10-e*24],[6,4],[-6,16]],edge);poly([[-9,-5],[0,-10-e*24],[-6,16]],hue);end()
  }
 }
 end()
}
function eclipse(v){
 let {t,p,front,hue,edge,deep}=v;
 let grow=ease(t*2.1),collapse=ease((t-.68)*7),blast=ease((t-.81)*3.6);
 let r=(201*grow-157*collapse+301*blast),y=-146*(1-collapse)-71*blast;
 if(r<1)return;
 start(0,y);
 if(!front){
  glow(0,0,r*1.64,hue,.79);
  for(let i=0;i<20;i++){
   let [a,b,d,e]=dots[i+43],q=t*(d+2)+a*tau;
   curl(r*(1.12+b*.83),r*(.85+d*.31),q,1.46*e+1.4,1+6*d,i%3?hue:edge,-.34)
  }
  dot(0,0,r+13,deep);dot(0,0,r+5,edge);dot(0,0,r,'#080315');
  dot(0,0,r*.94,'#040311');
  for(let i=0;i<95;i++){
   let [a,b,d]=dots[i],q=t*2.74+a*tau,l=(b+2.3-t*1.62)%1;
   let R=r*(.82+l*l*2.9);
   ray(0,0,q,R,9+94*d,1+d*2,i%3?hue:edge)
  }
  glint(-r*.73,-r*.68,r*.66,-.27,'#fff3fe')
 }
 start(0,0,1,-.22);
 for(let i=0;i<9;i++){
  let [a,b,d]=dots[i],w=r*(1.46+.93*b),h=r*(.24+d*.32);
  let cut=(a+.98*t)%1;
  curl(w,h,(front?0:P)+cut*.43,P-.53,5+16*d,i%3===1?edge:i%3?deep:hue)
 }
 end();
 if(front&&blast>0){
  start(0,0,1-blast*.66,-.18);
  let w=773*blast;
  for(let [h,col] of [[64,hue+'ae'],[39,edge],[30,'#090721'],[21,'#02000c']]){
   c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(0,-h*2,w,0);c.quadraticCurveTo(0,h*2,-w,0);paint(col)
  }
  end()
 }
 end()
}
const effects=[meteor,beam,thunder,lotus,ice,eclipse];
function active(){return !!(S.fin&&S.cut<=0&&pl.state==='ultimate'&&pl.stateTime<1.2)}
function world(front){
 if(!active())return;
 let f=S.fin,t=pl.stateTime,face=f.face||1,sc=dp(f.tz),x=f.tx,y=groundY(f.tz)-125*sc;
 let ox=Math.min(-73,(pl.x-x)*face/sc+83),oy=(groundY(pl.z)-pl.air-127*dp(pl.z)-y)/sc;
 let [hue,deep,edge,ink]=palettes[f.form],beat=t<.52?0:t<.81?1:2,final=beat===2;
 let p=(t-[.26,.52,.81][beat])/[.26,.29,.39][beat];
 const alpha=1-windowed(t,.976,1.2);
 start(x,y,alpha);c.scale(face*sc,sc);
 if(!front){
  start(0,0,.36+(f.form===5?.30:.09)*ease(t*4));fill(-2510,-1530,5020,2640,ink);end();
  glow(ox,oy,147,hue,.51);glow(0,0,301,deep,.24)
 }
 if(front&&t<.28){
  let k=ease(t*3.6);
  start(ox,oy,1-k*k);
  for(let i=0;i<22;i++){
   let [a,b,d]=dots[i],q=a*tau;
   ray(0,0,q,22+(1-k)*d*275,14+b*84,1+b*3,i%3?hue:edge)
  }
  glint(0,0,k*153,t*7,edge);end()
 }
 let v={t,p,beat,final,front,hue,deep,edge,ox,oy};
 effects[f.form](v);
 if(front)impact(v);
 end()
}
function frame(){
 if(!active())return;
 let t=pl.stateTime,k=1-windowed(t,.91,1.2),f=S.fin,[hue,deep,edge,ink]=palettes[f.form];
 start(0,0,k);
 let x=cap(800+(f.tx-camX)*(camZ+zoomFX),140,1460),y=cap(groundY(f.tz)-camY-108,295,746);
 for(let i=0;i<92;i++){
  let [a,b,d,e]=dots[i],X=i%2?a*1670-32:(i%4?-18:1618),Y=i%2?(i%4===1?-25:925):b*942-21;
  let l=(d+t*1.6)%1;
  ray(X,Y,Math.atan2(y-Y,x-X),0,Math.hypot(x-X,y-Y)*(.11+l*.34),.8+4*e,i%3?ink+'a5':edge+'86')
 }
 let h=41*k;fill(0,0,1600,h,'#03050d');fill(0,900-h,1600,h,'#03050d');
 end()
}
return {banner,world,frame}
})();
function novaIntro(){NovaFX.banner()}
function novaWorld(front){NovaFX.world(front)}
function novaScreen(){NovaFX.frame()}
