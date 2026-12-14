// Inventory cursor is transient. All mutations pass through the game controller.
const Locker=(()=>{
 let slot=0,area=0,stampAt=-100,flashId=-1;
 const have=id=>S.gear.bag.includes(id),isNew=id=>S.gear.fresh.includes(id);
 const which=()=>area*4+slot;
 const labelFor=i=>Gear.items[i].name+(S.field?.ranks[i]?'  +'+S.field.ranks[i]:'');
 const effectFor=i=>{
  const n=S.field?.ranks[i]||0,k=i%4;
  return Gear.items[i].desc+(n?'　'+['攻击','减伤','削韧','攻击'][k]+' +'+(n*[5,4,6,4][k])+'%':'')
 };
 const count=(outfit,a)=>outfit.filter(i=>i>=0&&Math.floor(i/4)===a).length;
 const tone=id=>Gear.sets[Math.floor(id/4)].color;
 const ink='#0b192b',dim='#b0c3d5',muted='#809ab5';
 function focus(id,silent=false){
  if(!Number.isInteger(id)||id<0||id>19)return;
  area=Math.floor(id/4);slot=id%4;
  if(isNew(id))ctrl.seen(id);
  if(!silent)IsleAudio.play('click')
 }
 function chooseSlot(k){
  const worn=S.gear.worn[k],unread=S.gear.fresh.filter(n=>n%4===k);
  focus(have(4*area+k)?4*area+k:unread.length?unread[unread.length-1]:worn>=0?worn:S.gear.bag.find(n=>n%4===k)??(4*area+k))
 }
 function open(){
  stampAt=-100;flashId=-1;
  const g=S.gear;
  const recent=g.fresh[g.fresh.length-1]??(S.drop?.t>0?S.drop.id:null);
  focus(recent??g.worn.find(x=>x>=0)??g.bag[0]??(4*S.area),true)
 }
 function toggle(){
  if(S.mode!=='gear'||!have(which()))return;
  const id=which(),before=S.gear.worn[slot];
  if(before===id)ctrl.equip(-1,slot);else ctrl.equip(id);
  if(before!==S.gear.worn[slot]){stampAt=wall;flashId=id}
 }
 function suit(){
  if(ctrl.wearSet(area)){stampAt=wall;flashId=which()}
 }
 function key(k){
  if(S.mode!=='gear')return;
  if(k==='Escape'||k==='KeyG'){handles=[];ctrl.close();return}
  if(k==='ArrowLeft'||k==='ArrowRight')chooseSlot((slot+(k==='ArrowLeft'?3:1))%4);
  else if(k==='ArrowUp'||k==='ArrowDown')focus(((area+(k==='ArrowUp'?4:1))%5)*4+slot);
  else if(/^(Digit|Numpad)[1-4]$/.test(k))chooseSlot(+k.slice(-1)-1);
  else if(k==='Enter'||k==='Space')toggle();
  if(k==='KeyZ')suit()
 }
 function fit(label,x,y,size,width,col=ivory,align='left',weight=700,f=hei){
  c.save();c.font=weight+' '+size+'px '+f;
  const len=c.measureText(label).width;c.restore();
  font(label,x,y,len>width?size*width/len:size,col,align,weight,f)
 }
 function lock(x,y,co){
  c.save();c.lineWidth=2.3;c.strokeStyle=co;
  c.beginPath();c.arc(x,y-2,5,P,2*P);c.stroke();fill(x-7,y-2,14,10,co);dot(x,y+2,1.65,ink);c.restore()
 }
 function empty(x,y,k){
  c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';c.globalAlpha=.54;
  const p=a=>poly(a,null,dim,2.2);
  if(k===0){
   p([[-13,21],[-13,8],[-22,-2],[-22,-10],[-17,-10],[-12,-4],[-13,-16],[-7,-17],[-7,-22],[-2,-22],[-1,-18],[5,-19],[7,-14],[13,-15],[15,-3],[10,9],[10,21],[-13,21]]);
   p([[-12,10],[10,10]]);p([[-11,16],[9,16]])
  }else if(k===1){
   p([[-19,20],[-16,0],[-23,-7],[-17,-19],[-8,-22],[0,-10],[8,-22],[17,-19],[23,-7],[16,0],[19,20],[-19,20]]);
   p([[0,-10],[0,20]]);p([[-18,13],[18,13]])
  }else if(k===2){
   p([[-21,16],[-19,-19],[2,-19],[2,0],[12,7],[21,9],[23,18],[-21,18],[-21,16]]);
   p([[-19,12],[22,12]]);p([[-17,-12],[0,-12]]);p([[-10,-5],[0,-5]])
  }else{
   p([[-17,-22],[0,-7],[17,-22]]);p([[0,-7],[13,5],[0,22],[-13,5],[0,-7]]);p([[0,1],[5,6],[0,12],[-5,6],[0,1]])
  }
  c.restore()
 }
 function portrait(id,owned,wearing){
  const co=tone(id),set=Gear.sets[area],look=S.gear.worn.slice();
  look[slot]=id;
  const img=tex[zoneArt[area]];
  c.save();
  slash(81,183,547,445,'#0b192b',null,0,23);c.clip();
  if(img){
   const sw=Math.min(img.width,img.height*1.24);
   c.globalAlpha=.53;c.drawImage(img,(img.width-sw)/2,0,sw,img.height,81,183,547,445);c.globalAlpha=1
  }
  fill(81,183,547,445,shade(0,183,0,628,[[0,'#061424af'],[.48,'#0b203233'],[1,'#08101fd9']]));
  glow(353,405,287,co,.23);
  c.save();c.translate(352,399);c.rotate(wall*.036);c.globalAlpha=.3;
  circle(0,0,184,co,1.4);circle(0,0,200,ivory,1);
  for(let k=0;k<48;k++){c.rotate(P/24);line(0,-193,0,k%4?-197:-205,ivory,k%4?1:2.4)}
  c.restore();
  const x=378,y=597;
  Sakuga.aura(c,x,y,365,148,co,.37+.03*sin(wall*2),wall,false);
  drop(x,y,140);drop(x-71,y,46);drop(x+74,y,47);
  cel('hunter',0,x,y,1.27,1,0,1,look);
  for(let j=0;j<19;j++){
   let u=(j*.387+wall*(.075+.013*(j%4)))%1;
   c.save();c.globalAlpha=.85*sin(u*P);
   star(102+(j*143.7)%475+12*sin(u*6),620-u*425,1.7+(j%3),j%2?co:ivory);c.restore()
  }
  const fx=cap(1-(wall-stampAt)*2);
  if(fx&&id===flashId){glow(363,588,272*fx,co,.42*fx);line(87,605-fx*420,611,605-fx*420,co,2*fx)}
  c.restore();
  slash(81,183,547,445,null,'#e3faff33',1,23);
  slash(89,197,141,34,'#071526dc',null,1,8);
  font(wearing?'当前穿戴':owned?'试穿预览':'未获得 · 预览',160,215,16,wearing?gld:ivory,'center');
  line(590,209,590,267,co,2);
  fit(set.name,576,225,25,123,co,'right',900,kai);
  font(zoneNames[area],577,254,15,ivory,'right')
 }
 function slots(){
  const g=S.gear;
  font('当前穿戴',92,655,22,ivory,'left',800);
  const active=Gear.sets.map((s,i)=>[s.name,count(g.worn,i)]).filter(r=>r[1]>1);
  const label=active.length?active.map(([n,k])=>n+' '+(k>=4?'四':'两')+'件套').join('　'):'已装备  '+g.worn.filter(i=>i>=0).length+' / 4';
  fit(label,612,655,17,324,active.length?gld:dim,'right');
  for(let k=0;k<4;k++){
   const x=82+k*137,y=683,w=129,h=147,id=g.worn[k],on=k===slot,hover=field(x,y,w,h),owned=id>=0;
   const co=owned?tone(id):dim;
   slash(x,y,w,h,on?'#254154':hover?'#20374b':'#0a1a2bdd',on?gld:hover?ivory:owned?co+'9a':'#e2f1ff40',on?2.5:1,10);
   if(on)poly([[x+10,y],[x+w,y],[x+w-1,y+4],[x+10,y+4]],gld);
   slash(x+14,y+13,22,21,on?gld:'#35546e',null,1,3);
   font(k+1,x+25,y+24,15,on?ink:ivory,'center',900,numface,0);
   font(Gear.slots[k],x+67,y+24,17,on?gld:ivory,'center');
   if(g.fresh.some(n=>n%4===k)){glow(x+w-19,y+24,17,coral,.37);spark(x+w-19,y+24,9,coral)}
   if(owned){glow(x+65,y+76,61,co,.14);Gear.icon(id,x+63,y+77,71)}
   else empty(x+64,y+76,k);
   fit(owned?labelFor(id):'未装备',x+62,y+126,16,110,owned?co:muted,'center');
   handles.push({x,y,w,h,fn:()=>chooseSlot(k)})
  }
 }
 function collection(){
  const g=S.gear;
  font(Gear.slots[slot],672,202,31,ivory,'left',900,kai);
  font('已获得   '+g.bag.filter(id=>id%4===slot).length+' / 5',995,203,17,gld,'right');
  for(let a=0;a<5;a++){
   const id=a*4+slot,item=Gear.items[id],owned=have(id),on=a===area,worn=g.worn[slot]===id;
   const x=660,y=238+a*120,w=348,h=111,co=tone(id),hover=field(x,y,w,h);
   slash(x,y,w,h,on?'#22394f':hover?'#193349':'#071526d9',on?gld:hover?ivory:'#d0eaff35',on?2.5:1,12);
   if(on)poly([[x+w+4,y+43],[x+w+15,y+55],[x+w+1,y+67]],gld);
   c.save();c.globalAlpha=owned?1:on?.74:.43;
   poly([[x+13,y+4],[x+18,y+4],[x+7,y+h-4],[x+2,y+h-4]],co);
   glow(x+65,y+57,65,co,on?.28:.15);Gear.icon(id,x+63,y+55,85);c.restore();
   fit(labelFor(id),x+123,y+38,23,183,owned||on?ivory:'#9caebc');
   font(zoneNames[a],x+123,y+76,16,owned||on?co:muted);
   if(worn){
    slash(x+243,y+61,80,27,'#eecd7922',gld,1,5);
    font('穿戴中',x+283,y+75,15,gld,'center')
   }else if(!owned)lock(x+302,y+74,on?dim:muted);
   else if(isNew(id)){
    spark(x+261,y+74,8,coral);font('新获',x+286,y+75,15,gld,'center')
   }
   handles.push({x,y,w,h,fn:()=>focus(id)})
  }
 }
 function details(id,owned,wearing){
  const worn=S.gear.worn,old=worn[slot],item=Gear.items[id],set=Gear.sets[area],co=set.color;
  const before=count(worn,area),next=before+(wearing?-1:1),other=old>=0&&!wearing?Math.floor(old/4):area;
  const total=count(worn,other);
  const loss=old>=0&&(total===2||total===4);
  slash(1037,183,486,551,shade(1040,185,1480,727,[[0,'#182f45ef'],[1,'#071423fc']]),'#d1fff745',1,18);
  glow(1137,266,115,co,.18);Gear.icon(id,1130,267,128);
  fit(labelFor(id),1210,249,33,282,ivory,'left',900,kai);
  fit(set.name+'套装　/　'+Gear.slots[slot],1211,294,18,280,co);
  fit(item.source,1079,357,17,409,owned?dim:gld);
  line(1078,383,1487,383,'#bfd7e44d',1);
  font('当前',1078,418,17,dim);
  fit(old<0?'未装备':effectFor(old),1153,418,20,332,old<0?muted:ivory);
  font(wearing?'卸下':owned?'穿戴':'试穿',1078,463,17,wearing?coral:co);
  fit(wearing?'移除该部位加成':effectFor(id),1153,463,21,332,wearing?'#ffb498':co);
  line(1078,498,1487,498,'#bfd7e44d',1);
  fit(set.name+'套装',1078,535,25,214,ivory,'left',900,kai);
  font(before+' / 4    →    '+next+' / 4',1486,535,18,wearing?'#ffae8b':co,'right');
  for(let j=0;j<2;j++){
   const need=j?4:2,y=583+49*j,active=before>=need,after=next>=need;
   const tone=active!==after?after?co:'#ffac8e':active?gld:muted;
   slash(1076,y-14,67,29,active||after?tone+'1f':'#ffffff08',tone,1,5);
   font(need+' 件',1109,y+1,16,tone,'center',800);
   fit(j?set.four:set.two,1154,y+1,18,331,active||after?tone:dim)
  }
  let hint=wearing?'再次按 Enter 可重新穿戴':owned?'穿戴后立即生效':'猎获对应魔兽后可以穿戴';
  if(owned&&loss)hint='将失去「'+Gear.sets[other].name+'」'+total+' 件套效果';
  else if(owned&&!wearing&&(next===2||next===4))hint='将激活「'+set.name+'」'+next+' 件套效果';
  else if(!owned)hint='仅供试穿，未获得的装备没有加成';
  fit(hint,1078,692,17,409,owned&&loss?'#ffab84':owned?gld:dim);
  if(owned)button(1031,765,282,64,wearing?'卸下装备':'穿戴装备','ENTER',toggle);
  else{
   slash(1031,765,282,64,'#25374bf5','#92a6bb55',1,14);
   lock(1103,797,muted);font('尚未获得',1190,798,21,muted,'center')
  }
  button(1329,765,191,64,'返回','G / ESC',()=>key('KeyG'),false)
 }
 function draw(){
  c.save();
  const id=which(),owned=have(id),wearing=id===S.gear.worn[slot];
  backdrop('猎人装备','← →  切换部位　　 ↑ ↓  选择装备　　 Enter  穿戴或卸下');
  font('收集　'+S.gear.bag.length+' / 20',1508,106,24,gld,'right',800);
  portrait(id,owned,wearing);slots();collection();details(id,owned,wearing);
  if(count(S.gear.worn,area)<4&&[0,1,2,3].every(k=>have(area*4+k))){
   const x=101,y=550,w=173,h=44;
   slash(x,y,w,h,field(x,y,w,h)?'#354853':'#071526e6',gld,1.4,9);
   font('穿齐'+Gear.sets[area].name,x+18,y+22,20,ivory,'left',800);
   font('Z',x+w-25,y+22,19,gld,'right',900,numface);
   handles.push({x,y,w,h,fn:suit})
  }
  c.restore()
 }
 function toast(){
  const d=S.drop;if(!d||d.t<=0||S.cut>0||S.mode!=='live'||!Gear.items[d.id])return;
  const item=Gear.items[d.id],co=tone(d.id),acc=cap((3-d.t)*5),w=316,h=84,y=139,x=1557-w+74*(1-acc)**3;
  c.save();c.globalAlpha=cap(d.t*3.4)*acc;
  slash(x,y,w,h,field(x,y,w,h)?'#203a50f9':'#071526eb',co,1.4,12);
  glow(x+49,y+40,48,co,.3);Gear.icon(d.id,x+49,y+42,65);
  font('获得装备',x+97,y+24,15,gld);
  fit(labelFor(d.id),x+97,y+55,24,167,ivory,'left',900,kai);
  slash(x+254,y+23,39,37,gld,null,1,5);
  font('G',x+274,y+42,22,ink,'center',900,numface,0);
  c.restore();handles.push({x,y,w,h,fn:()=>input('KeyG')})
 }
 return {open,key,draw,toast}
})();



