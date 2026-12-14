// The cel atlas is 1254x1254 in both editions. Regions track the clothes, not the
// screen position. The jewel sits at each pose's scarf knot, not at a fixed height.
// Data: vest and scarf windows; boots; two forearm axes; knot and its tilt.
const wardrobeCel=(()=>{
 const frames=[
 [[105,76,188,160],[37,60,177,124],[[92,263,129,310],[157,263,213,308]],[[104,132,138,156],[194,130,182,154]],[162,94,.28]],
 [[447,81,534,169],[365,61,532,120],[[345,199,402,260],[524,256,590,307]],[[437,111,420,149],[536,146,562,123]],[519,111,.47]],
 [[751,85,835,175],[672,80,843,136],[[705,189,756,248],[734,267,804,313]],[[794,151,841,154]],[832,120,.34]],
 [[1084,81,1165,167],[994,66,1169,122],[[984,242,1036,310],[1123,216,1182,286]],[[1083,119,1068,150],[1181,132,1205,111]],[1160,109,.53]],
 [[99,392,180,486],[18,369,169,434],[[17,570,71,622],[212,569,275,621]],[[93,448,120,433],[223,410,264,408]],[145,420,-.1]],
 [[373,383,468,469],[316,365,435,418],[[398,570,441,621],[549,371,604,420]],[[372,446,396,439],[467,411,467,385]],[416,403,.17]],
 [[724,450,809,526],[676,427,813,492],[[718,572,758,625],[771,567,844,622]],[[797,511,817,482],[842,503,855,478]],[804,470,.3]],
 [[1051,365,1137,446],[979,335,1140,411],[[1061,468,1129,535]],[[1042,401,1017,426]],[1131,401,.47]],
 [[105,699,178,786],[37,680,170,741],[[39,884,88,937],[194,884,255,935]],[[114,752,141,731],[195,747,198,720]],[155,728,.02]],
 [[415,758,514,838],[364,719,534,811],[[320,876,377,928],[501,884,570,934]],[[446,775,443,808]],[521,799,.26]],
 [[725,703,801,789],[658,679,800,744],[[645,883,697,937],[830,881,896,935]],[[737,753,769,746],[852,724,890,719]],[783,729,.15]],
 [[1055,707,1146,792],[979,673,1134,736],[[946,877,999,936],[1170,880,1237,936]],[[1052,753,1061,766],[1199,727,1238,728]],[1103,723,.55]],
 [[97,999,161,1103],[19,985,159,1045],[[91,1200,153,1251],[153,1095,197,1161]],[[95,1056,126,1048],[184,1034,191,1008]],[144,1023,.19]],
 [[347,1022,455,1103],[295,1014,409,1114],[[453,1177,526,1238],[534,1088,600,1148]],[[360,1092,369,1128],[448,1027,480,1014]],[400,1027,-.8]],
 [[751,1082,842,1141],[685,1035,851,1136],[[626,1175,679,1235],[765,1166,821,1222]],[[763,1090,721,1105]],[843,1120,.92]],
 [[1024,1073,1122,1177],[978,1054,1136,1127],[[1005,1184,1047,1244],[1105,1190,1175,1247]],[[1101,1188,1121,1228],[1150,1184,1165,1190]],[1122,1113,.31]]
 ];
 // Dyed mid-tones, reflection, contrasting sash, two metal tones and cut stone.
 const dyes=[
 ['112951','106798','32bbc9','25ffff','6ce1fa','d4ffff','08cce8'],
 ['172b2a','296046','79ab4e','d0e35c','dfa656','ffeeb1','b4eb57'],
 ['24456a','5584b7','b4edff','f5ffff','c6dcff','ffffff','47c7ff'],
 ['221738','49346e','8c55ba','ee65b9','ff96b8','ffe1a3','f550c8'],
 ['351925','6e2535','de4625','ff9d26','ffbc49','fff0a1','ff5017']
 ].map(row=>row.map(h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4),16)]));
 // Lower envelope of each face: preserve mouths even on the four shout poses.
 const chins=[
  [134,64,163,77,182,80],[505,82,527,97,547,102],[810,77,835,99,865,103],[1138,76,1166,100,1195,107],
  [128,389,154,405,178,405],[394,373,418,390,441,393],[796,444,818,469,854,473],[1114,366,1141,390,1175,394],
  [134,693,153,710,178,712],[514,775,526,785,556,797],[773,700,794,717,813,717],[1118,705,1138,717,1166,721],
  [121,992,144,1010,162,1014],[345,1016,375,1023,396,1017],[845,1096,862,1116,890,1126],[1111,1088,1130,1102,1168,1121]
 ];
 const cache=new WeakMap(),rgb=v=>'rgb('+v.join(',')+')';
 const inside=(x,y,v)=>x>=v[0]&&y>=v[1]&&x<=v[2]&&y<=v[3];
 // Material ramp preserves painted folds, reflected edge-light and dark ink.
 const ramps=dyes.map(d=>[
   [d[0],d[1],d[2],d[5]],
   [d[0],d[1],d[2],d[5]],
   [d[0],d[1],d[2],d[4]],
   [d[0],d[1],d[3],d[5]],
   [d[0],d[1],d[4],d[5]]
 ].map(stops=>Array.from({length:256},(_,j)=>{
   const f=j/85,i=Math.min(2,f|0);
   return stops[i].map((v,k)=>v+(stops[i+1][k]-v)*(f-i))
 })));
 function segment(x,y,a){
  const u=a[2]-a[0],v=a[3]-a[1],l2=u*u+v*v,t=((x-a[0])*u+(y-a[1])*v)/l2;
  if(t<-.09||t>1.35)return -1;
  const f=t>1?1:t,dx=x-a[0]-f*u,dy=y-a[1]-f*v;
  return dx*dx+dy*dy<(t<.58?100:135)?t:-1
 }
 function prepare(a,pose,ox,oy){
  const ctx=a.q.getContext('2d'),w=a.q.width,h=a.q.height,src=ctx.getImageData(0,0,w,h),px=src.data;
  const [l,ly,m,my,rimX,rimY]=chins[frames.indexOf(pose)];
  const [jacket,scarf,boots,hands]=pose,mask=new Uint8Array(w*h),values=new Uint8ClampedArray(w*h),alpha=new Uint8ClampedArray(w*h);
  for(let j=0;j<w*h;j++){
   let p=j*4;if(px[p+3]<90)continue;
   const x=ox+j%w,y=oy+(j/w|0),r=px[p],g=px[p+1],b=px[p+2],light=(r+g+b)/3;
   if(x>=l&&x<=rimX&&y<=(x<m?ly+(my-ly)*(x-l)/(m-l):my+(rimY-my)*(x-m)/(rimX-m)))continue;
   const red=r>45&&r>g*1.40&&r>b*1.14&&g-b<18&&r<229;
   if(red&&inside(x,y,scarf)){
    mask[j]=4;values[j]=r*1.31-54;alpha[j]=Math.min(250,(r-g)*4.8);continue
   }
   if(red&&(inside(x,y,boots[0])||boots[1]&&inside(x,y,boots[1]))){
    mask[j]=3;values[j]=r*1.2-32;alpha[j]=Math.min(244,(r-g)*4.9);continue
   }
   if(inside(x,y,jacket)&&r>73&&r>=g*.9&&b<g*.61&&g>r*.48&&g-b>30){
    mask[j]=2;values[j]=(r+g)*.55-56;alpha[j]=Math.min(246,(g-b)*3);continue
   }
   if(light<22||r-g>19||g-b>18||r-b>22)continue;
   for(let k=0;k<hands.length;k++){
    let t=segment(x,y,hands[k]);
    if(t<0)continue;
    const trim=light>92&&((t>.03&&t<.14)||(t>.47&&t<.56));
    mask[j]=trim?5:1;values[j]=trim?light*.76+37:light<93?light*2.6-48:light*.86-17;
    alpha[j]=light<95?196:236;break
   }
  }
  // Precompute the painted boundaries of the highlights. Only opaque pixels are dyed.
  const lists=[[],[],[],[]];
  for(let j=0;j<w*h;j++){
   const slot=mask[j];if(!slot)continue;
   const rim=slot===2||slot===3;
   if(rim&&Number(!!mask[j-1])+Number(!!mask[j+1])+Number(!!mask[j-w])+Number(!!mask[j+w])<2)continue;
   if(rim&&values[j]>75&&(!mask[j-w]||!mask[j-1]||(!mask[j-2]&&mask[j-1])||(!mask[j-w*2]&&mask[j-w]))&&mask[j+1]&&mask[j+w]){
    mask[j]=slot===2?6:7;values[j]=values[j]*.67+73
   }
   lists[(slot>=5?slot-4:slot)-1].push((j<<12)|(mask[j]<<8)|values[j])
  }
  return {src,parts:lists.map(v=>new Uint32Array(v)),alpha,active:new Map()}
 }
 function brooch(ctx,pose,ox,oy,tone){
  let [x,y,angle]=pose[4],d=dyes[tone];ctx.save();ctx.translate(x-ox,y-oy);ctx.rotate(angle);
  const gem=(r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(.76*r,0);ctx.lineTo(0,r);ctx.lineTo(-.76*r,0);ctx.closePath();ctx.fill()};
  ctx.globalCompositeOperation='source-atop';gem(10,'#25152c');gem(8.6,rgb(d[4]));gem(6.4,rgb(d[0]));gem(5,rgb(d[6]));
  ctx.fillStyle='#fffddc';ctx.beginPath();ctx.moveTo(-3,-1);ctx.lineTo(.1,-4);ctx.lineTo(.1,.6);ctx.fill();ctx.restore()
 }
 return function(name,i,a,look){
  if(name!=='hunter'&&name!=='fight')return a.q;
  const slots=look===undefined?S?.gear?.worn:look;
  if(!slots)return a.q;
  let key=0;
  for(let j=0;j<4;j++)if(Number.isInteger(slots[j])&&slots[j]>=0&&slots[j]<20)key|=((slots[j]>>2)+1)<<(j*3);
  if(!key)return a.q;
  const pose=frames[name==='fight'?i+8:i],[ox,oy]=cells[name][i];
  let entry=cache.get(a);
  if(!entry){entry=prepare(a,pose,ox,oy);cache.set(a,entry)}
  if(entry.active.has(key))return entry.active.get(key);
  const {parts,src,alpha}=entry;
  let out;
  // Two retained looks per cel: equipped and hovered. A third reuses the oldest surface.
  if(entry.active.size>=2){const first=entry.active.keys().next().value;out=entry.active.get(first);entry.active.delete(first)}
  else out=mini(a.q.width,a.q.height);
  const ctx=out.getContext('2d'),next=ctx.createImageData(src.width,src.height),px=next.data;px.set(src.data);
  for(let j=0;j<4;j++){
   let set=((key>>(j*3))&7)-1;if(set<0)continue;
   const lut=ramps[set];
   for(const item of parts[j]){
    let id=item>>>12,idx=id<<2,bucket=(item>>>8)&15,k=alpha[id]/255;
    let value=item&255;
    if(bucket===2&&set>=3)value=Math.round(value*(set===3?.74:.76));
    const target=lut[bucket>4?4:bucket-1][value];
    for(let t=0;t<3;t++)px[idx+t]+=(target[t]-px[idx+t])*k
   }
  }
  ctx.putImageData(next,0,0);
  if(key>>9)brooch(ctx,pose,ox,oy,(key>>9)-1);
  entry.active.set(key,out);
  return out
 }
})();

// Compile one neutral preview during idle time to warm the pigment tables before the first try-on.
if(typeof requestIdleCallback==='function'){
 requestIdleCallback(()=>{
  if(typeof atlas!=='undefined'&&atlas.hunter?.[0])wardrobeCel('hunter',0,atlas.hunter[0],[0,1,2,3])
 })
}

