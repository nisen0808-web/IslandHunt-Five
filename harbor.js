// World-space stations are registered in the same depth queue as the hunter.
const Harbor=(()=>{
 function landmark(o){
  const x=o.x,y=groundY(o.z),t=S.world,k=dp(o.z);
  c.save();c.translate(x,y);c.scale(k,k);
  const slab=(w,h,y,col,edge='#23303b')=>{
   poly([[-w/2,y],[-w/2+7,y-h],[w/2-7,y-h],[w/2,y]],col,edge,2);
   line(-w/2+8,y-h+2,w/2-8,y-h+2,'#fff1b095',3);
   line(-w/2+5,y-3,w/2-5,y-3,'#201c328a',4)
  };
  drop(0,0,o.id===8?82:125);
  if(o.id===8){
   // Brass signal mast and wind ribbon next to the first campfire.
   for(let n=-1;n<=1;n+=2)line(n*30,1,0,-124,'#694128',2);
   line(-1,-158,-1,2,'#423036',11);line(-2,-159,-2,0,'#e3ab59',5);
   for(let i=0;i<6;i++)line(-8,-13-5*i,8,-15-5*i,'#dbaf72',3);
   slab(57,16,1,'#956345');
   const a=sin(t*6);
   poly([[4,-159],[41,-151],[95,-160+a*7],[82,-143+a*6],[92,-123+a*6],[44,-116],[4,-122]],'#ca3925','#53272a',2);
   line(4,-154,41,-146,'#ffb95c',2);line(41,-146,90,-155+a*7,'#ffb95c',2);
   star(34,-136,13,ivory);dot(0,-165,8,gld);
   slash(-48,-110,96,44,'#433031','#e4b260',2,5);
   font('营地',0,-88,23,ivory,'center',900,kai);c.restore();return
  }
  const door=o.id!==10,lit=S.field.flags['lamp'+o.key],on=door||o.key===Expedition.next(S);
  const col=on?'#ffcf55':lit?'#76ffde':'#90a5b6';
  const height=door?201:137;
  if(on||lit){
   glow(0,-height,door?171:130,col,.32+.13*sin(3*t));
   for(let j=0;j<18;j++){
    const u=(j/18+t*(.19+.04*(j%4)))%1;
    c.globalAlpha=sin(u*P);
    star(sin(j*22+u*4)*(door?65:48),-20-u*(height+80),2.4+j%4,col)
   }
   c.globalAlpha=1
  }
  slab(door?178:122,14,3,'#7c8492');slab(door?161:103,13,-9,'#b6b5b0');
  if(door){
   c.save();c.scale(.77,1);circle(0,-116,102,'#162c44',19);circle(0,-116,103,'#5e898c',13);
   circle(0,-116,105,gld,2.3);circle(0,-116,95,'#fff6b2',3);
   let gr=c.createRadialGradient(0,-119,0,0,-116,98);gr.addColorStop(0,'#32dcd552');gr.addColorStop(1,'#173961e8');
   dot(0,-116,94,gr);
   for(let j=0;j<12;j++){
    c.save();c.translate(0,-116);c.rotate(P*j/6);
    spark(0,-103,j%3?8:16,'#ffe4a1');c.restore()
   }
   c.restore();
   for(const d of [-1,1]){
    c.save();c.translate(d*66,0);slab(38,93,-18,'#508084');slab(47,16,-94,'#d49b47');
    line(-7,-87,-7,-28,'#b0e6cf',3);line(6,-87,6,-28,'#193f51',4);c.restore()
   }
   star(0,-123,29+4*sin(3*t),ivory);
   font(o.id===9?'潮下遗址':'遇难海岸',0,-254,23,gld,'center',900,kai,1.6)
  }else{
   slab(73,52,-20,'#41636f');slab(86,15,-71,'#d59c57');
   line(-18,-59,-18,-25,'#94bec3',3);line(18,-59,18,-25,'#1b4850',3);
   dot(0,-121,39,'#1d4252',35);dot(0,-122,34,'#6a9394',32);
   dot(0,-123,29,'#142b40');circle(0,-123,26,col,1.6);
   if(on||lit){glow(0,-123,48,col,.81);star(0,-123,23+4*sin(t*5),ivory)}
   else spark(0,-122,17,col);
   slab(98,14,-153,'#c89346');slab(61,15,-164,'#43717b');dot(0,-182,9,col);
   if(on)font('◆',0,-210+sin(t*4)*5,24,gld,'center',800,hei,2)
  }
  c.restore()
 }
 function hud(){
  const hover=field(45,151,351,44),bright=S.sanctum||!S.field.choices.signal;
  slash(45,151,351,42,hover?'#264258f5':'#071628d9',bright?gld:'#c4daea80',1.3,10);
  slash(50,155,92,34,gld,null,1,8);
  font('C  营地',95,172,17,dark,'center',900,hei,0);
  font(Expedition.hint(S),151,172,15.5,bright?gld:ivory,'left',700,hei,0);
  handles.push({x:45,y:151,w:351,h:44,fn:()=>input('KeyC')});
  if(S.pay?.t>0){
   c.save();c.globalAlpha=cap(S.pay.t*3);
   font('猎币 +'+S.pay.coins+'     晶片 +'+S.pay.shards,62,218,18,gld,'left',800,hei,2);c.restore()
  }
  if(S.sanctum&&Expedition.next(S)>=0){
   const d=[1120,2130,3160][Expedition.next(S)]-pl.x;
   if(abs(d)>240)font(d>0?'石灯　›':'‹　石灯',d>0?1460:136,434,31,gld,'center',900,kai,2)
  }
 }
 return {landmark,hud}
})();
