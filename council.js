// The camp keeps a cursor, not a second inventory. The controller rechecks every order.
const Council=(()=>{
 const left=686,right=1528,width=right-left,pageSize=4;
 const pale='#cddde6',gold='#ffda78',sea='#74f2e1',ink='#0b1c30',soft='#a2b6c9';
 let tab=0,cursor=0,reply=null,since=0,moved=0;
 const paragraphs=new Map();
 const view=()=>Expedition.view(S);
 const entries=v=>v.tabs[tab]?.rows||[];
 function open(){
  const v=view();
  tab=cap(v.focus||0,0,v.tabs.length-1);
  cursor=0;reply=null;moved=wall;handles=[];paragraphs.clear()
 }
 function close(){
  if(S.mode!=='camp')return;
  handles=[];reply=null;paragraphs.clear();ctrl.close()
 }
 function choose(t,i){
  if(S.mode!=='camp')return;
  tab=t;cursor=i;moved=wall;reply=null;handles=[];
  IsleAudio.play('click')
 }
 function apply(id){
  if(S.mode!=='camp')return;
  const row=entries(view())[cursor];
  if(!row||id!==row.id||!row.enabled)return;
  handles=[];reply=ctrl.camp(id);since=wall;
  if(S.mode!=='camp')return;
  const rows=entries(view()),at=rows.findIndex(r=>r.id===id);
  cursor=at<0?Math.min(cursor,Math.max(0,rows.length-1)):at
 }
 function key(k){
  if(S.mode!=='camp')return;
  if(k==='KeyC'||k==='Escape')return close();
  const v=view(),n=v.tabs.length,rows=entries(v),count=rows.length;
  if(k==='ArrowRight'||k==='ArrowLeft')return choose((tab+(k==='ArrowRight'?1:n-1))%n,0);
  if(/^(Digit|Numpad)[1-4]$/.test(k)){
   const t=Number(k.slice(-1))-1;
   if(t<n)choose(t,0);
   return
  }
  if(!count)return;
  if(k==='ArrowDown'||k==='ArrowUp')choose(tab,(cursor+(k==='ArrowDown'?1:count-1))%count);
  if(k==='Enter'||k==='Space')apply(rows[cursor]?.id)
 }

 function fit(s,x,y,h,w,col,align='left',weight=700,face=hei,shadow=0,lean=0){
  if(!s)return;
  c.font=weight+' '+h+'px '+face;
  const size=h*Math.min(1,w/Math.max(1,c.measureText(s).width));
  font(s,x,y,size,col,align,weight,face,shadow,lean)
 }
 // Wrap short dialogue without leaving punctuation at the start of a line.
 function wrap(s,h,w,rows,weight){
  let body=[];
  for(let size=h;size>=14;size--){
   c.font=weight+' '+size+'px '+hei;
   body=[];let line='',len=0;
   for(const ch of s){
    const adv=c.measureText(ch).width;
    if(ch==='\n'||(line&&len+adv>w&&!/[，。！？…、」』”）]/.test(ch))){
     body.push(line);line='';len=0
    }
    if(ch!=='\n'){line+=ch;len+=adv}
   }
   if(line)body.push(line);
   h=size;
   if(body.length<=rows)break
  }
  if(body.length>rows){body.length=rows;body[rows-1]=body[rows-1].slice(0,-1)+'…'}
  return {body,h}
 }
 function prose(s,x,y,h,w,rows,leading,col,weight=500){
  if(!s)return;
  const key=[w,h,rows,weight,s].join('|');
  if(!paragraphs.has(key)){
   if(paragraphs.size>=32)paragraphs.clear();
   paragraphs.set(key,wrap(s,h,w,rows,weight))
  }
  const lines=paragraphs.get(key);
  lines.body.forEach((v,i)=>fit(v,x,y+i*leading,lines.h,w,col,'left',weight,hei,1))
 }
 function campArt(){
  const im=tex.camp||tex.coast;
  if(im){
   const k=Math.max(1600/im.width,900/im.height);
   c.drawImage(im,(1600-im.width*k)/2,(900-im.height*k)/2,im.width*k,im.height*k)
  }else fill(0,0,1600,900,ink);
  fill(0,0,1600,900,shade(0,0,135,257,[[0,'#041324ef'],[.68,'#0612224e'],[1,'#11223b00']]));
  fill(0,430,1600,470,shade(0,430,0,900,[[0,'#04102100'],[.60,'#020f22bd'],[1,'#030d1bf9']]));
  fill(0,0,1600,900,shade(446,100,1300,240,[[0,'#03101a00'],[.31,'#04152edb'],[.64,'#061428eb'],[1,'#08172df5']]));
  for(let i=0;i<37;i++){
   const v=(wall*(.07+i%4*.012)+i*.3169)%1;
   const x=(i*211)%672+18*sin(v*7+i),y=760-v*(196+(i*103)%560);
   c.save();c.globalAlpha=.72*sin(P*v);
   if(i%3===0)glow(x,y,9,'#ffb85c',.57);
   dot(x,y,.68+i%5*.46,'#ffe5a2');c.restore()
  }
 }
 function coin(x,y){
  glow(x,y,32,'#ffb942',.26);
  dot(x,y,14,'#764715');circle(x,y,13,gold,2);
  circle(x,y,10,'#dea248',1.5);
  poly([[x,y-9],[x-6,y+2],[x,y+8],[x+6,y+2]],'#ffdc7b');
  poly([[x,y-9],[x,y+1],[x-6,y+2]],'#fff6c8');
  poly([[x,y],[x,y+8],[x+6,y+2]],'#d7852d');
  star(x+8,y-9,4,ivory)
 }
 function crystal(x,y){
  glow(x,y,27,'#33dfea',.34);
  c.save();c.translate(x,y);c.rotate(.27);
  poly([[0,-17],[11,-4],[8,9],[0,16],[-9,8],[-11,-5]],'#2a78b3','#b4ffff',1.3);
  poly([[0,-17],[-4,0],[-11,-5]],'#e0ffff');
  poly([[0,-17],[7,-4],[-4,0]],'#74fdfa');
  poly([[-4,0],[7,-4],[0,16]],'#49cded');
  poly([[-4,0],[0,16],[-9,8],[-11,-5]],'#96fbff');c.restore()
 }
 function guide(v){
  stamp(67,57,40);
  fit(v.heading||'猎人营地',125,90,55,435,ivory,'left',900,kai,2,.06);
  spark(87,154,8,gold);line(99,154,132,154,gold,2);
  fit(v.area,147,154,21,397,gold,'left',700,hei,2);
  const fresh=reply?.message&&wall-since<3.6;
  const co=!fresh?gold:reply.ok?sea:'#ffa784';
  const name=fresh?(reply.ok?'已完成':'暂未完成'):v.speaker;
  c.font='900 30px '+kai;
  const sw=Math.min(278,Math.max(101,c.measureText(name).width+38));
  slash(57,639,sw,46,co,null,0,10);
  fit(name,57+sw/2,663,30,sw-24,ink,'center',900,kai,0,.07);
  line(61+sw,682,598,682,co+'90',1.5);spark(599,682,6,co);
  prose(fresh?reply.message:v.quote,68,727,24,542,3,37,fresh?co:ivory,600);
  font('← →   切换栏目　　 ↑ ↓   选择　　 Enter   确认',68,858,17,pale,'left',600);
  if(fresh){
   const u=cap((wall-since)/3.6);
   line(72,824,72+517*(1-u),824,co,2)
  }
 }
 function header(v){
  const cell=width/v.tabs.length;
  font('H U N T E R    /    0'+(tab+1),left+6,55,17,gold,'left',800,numface,0);
  const money=(x,label,value,col,draw)=>{
   draw(x,55);font(label,x+24,55,18,pale,'left',700,hei,0);
   fit(String(value),x+154,55,28,83,col,'right',800,numface)
  };
  money(1148,'猎币',v.coins,gold,coin);money(1368,'晶片',v.shards,sea,crystal);
  line(1334,40,1334,68,'#bacde755',1);
  line(left,148,right,148,'#f6dd926b',1);
  v.tabs.forEach((item,t)=>{
   const x=left+t*cell,y=90,on=t===tab,hover=field(x,y,cell,59);
   if(on||hover)slash(x,y,cell,58,on?gold:'#49607860',null,0,12);
   if(!on&&t!==tab-1&&t!==v.tabs.length-1)line(x+cell,103,x+cell-7,137,'#d4ecff40',1);
   font(String(t+1),x+29,y+31,21,on?'#86601c':gold,'left',900,numface,0,.08);
   fit(item.name,x+cell/2+13,y+29,25,cell-77,on?ink:ivory,'center',900,hei,0,.05);
   if(on)poly([[x+cell/2-11,147],[x+cell/2+11,147],[x+cell/2,155]],gold);
   handles.push({x,y,w:cell,h:59,fn:()=>choose(t,0)})
  })
 }
 function badge(k,x,y,col){
  c.save();c.translate(x,y);c.lineCap=c.lineJoin='round';
  const trace=list=>poly(list,null,col,2.4);
  if(k===0){
   trace([[-13,13],[-13,-16],[5,-16],[12,-8],[12,16],[-13,16],[-13,12]]);
   trace([[5,-15],[5,-8],[11,-8]]);
   for(let i=0;i<3;i++)trace([[-7,-3+i*6],[i===2?0:6,-3+i*6]])
  }else if(k===1){
   trace([[-15,-6],[14,-6],[7,-13]]);trace([[15,6],[-14,6],[-7,13]])
  }else if(k===2){
   trace([[-14,-3],[14,-3],[9,5],[4,7],[4,11],[9,15],[-9,15],[-5,11],[-5,6],[-14,-3]]);
   trace([[-9,-11],[4,-17],[9,-9],[-5,-5],[-9,-11]])
  }else{
   trace([[-15,-14],[0,1],[16,-14],[10,3],[1,8],[-4,15],[-5,6],[-11,1],[-15,-14]]);
   trace([[-11,-2],[0,5],[11,-3]])
  }
  c.restore()
 }
 function row(item,i,y){
  const x=left,w=width,on=cursor===i,hover=field(x,y,w,80);
  if(on){
   const pulse=1-cap((wall-moved)*6);
   slash(x-7,y,w+12,79,shade(x,y,right,y,[[0,'#fff2ba'],[.59,'#ffdb7a'],[1,'#edb948']]),'#ffedb8',1,15);
   poly([[x-12,y+39],[x-26-pulse*9,y+28],[x-26-pulse*9,y+50]],gold);
   slash(x-1,y+3,14,73,'#a6561f',null,0,12);
   slash(x+17,y+4,128,2,'#fff8de',null,0,2)
  }else{
   if(hover)slash(x,y,w,80,'#bdd8ff25',null,0,12);
   line(x+10,y+80,right-9,y+80,'#c3dfff35',1)
  }
  if(Number.isInteger(item.icon)&&item.icon>=0&&item.icon<20){
   if(on)dot(x+52,y+39,33,'#0b1933ae');
   Gear.icon(item.icon,x+52,y+39,62)
  }else badge(tab,x+50,y+39,on?ink:item.enabled?gold:soft);
  fit(item.title,x+96,y+25,24,469,on?ink:item.enabled?ivory:pale,'left',900);
  fit(item.sub,x+96,y+56,18,486,on?'#493b29':soft,'left',600);
  fit(item.tag,right-41,y+39,20,208,on?'#533713':item.enabled?sea:soft,'right',800);
  if(item.enabled)spark(right-21,y+39,7,on?ink:gold);
  handles.push({x,y,w,h:80,fn:()=>choose(tab,i)})
 }
 function list(v){
  const t=v.tabs[tab],rows=t.rows,start=Math.floor(cursor/pageSize)*pageSize;
  const page=start/pageSize,pages=Math.ceil(rows.length/pageSize);
  fit(t.title,left+4,199,39,pages>1?625:width-12,ivory,'left',900,kai,1,.04);
  fit(t.desc,left+7,245,20,width-16,pale,'left',500);
  if(pages>1){
   font((page+1)+'  /  '+pages,right-82,200,18,gold,'center',700,numface,0);
   for(let dir of [-1,1]){
    const x=right-82+dir*62;
    if(field(x-23,176,46,48))slash(x-23,176,46,48,'#daeaff31');
    poly([[x-4*dir,192],[x+4*dir,200],[x-4*dir,208]],null,gold,2.7);
    handles.push({x:x-23,y:176,w:46,h:48,fn:()=>choose(tab,(page+dir+pages)%pages*pageSize)})
   }
  }
  line(left+9,275,right-9,275,'#e1f0ff60',1);
  for(let i=start;i<Math.min(rows.length,start+pageSize);i++)row(rows[i],i,279+(i-start)*82);
  const selected=rows[cursor];
  if(!selected)font('暂时没有可选项目',left+width/2,420,24,soft,'center');
  if(selected){
   const y=Math.max(440,279+Math.min(pageSize,rows.length-start)*82+37);
   spark(left+18,y,10,gold);
   prose(selected.detail,left+41,y,21,width-55,3,33,ivory,500)
  }
  const x=left+4,y=771,w=width-267,h=68,enabled=selected?.enabled;
  slash(x-4,y+6,w,h,'#030c1aac');
  slash(x,y,w,h,enabled?(field(x,y,w,h)?'#fff2a8':gld):'#2a3c50',enabled?'#ffebb4':'#64788d',1,15);
  fit(selected?.action||'暂不可用',x+34,y+35,27,w-147,enabled?ink:soft,'left',900,hei,0,.06);
  if(enabled){
   font('ENTER   ›',x+w-34,y+35,19,'#715022','right',800,numface,0);
   handles.push({x,y,w,h,fn:()=>apply(selected.id)})
  }
  button(right-238,y,238,h,'返回','C  /  ESC',close,false)
 }
 function draw(){
  const v=view();
  if(tab>=v.tabs.length)tab=0;
  cursor=cap(cursor,0,Math.max(0,entries(v).length-1));
  c.save();campArt();header(v);guide(v);list(v);c.restore()
 }
 return {draw,key,open}
})();
