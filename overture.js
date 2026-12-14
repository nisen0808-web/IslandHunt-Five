// "Breakwater" · 18 seconds · 120 BPM, double-time pulse.
// Render a single stereo cue so resuming at any film frame also restores reverb tails.
const Overture=(()=>{
'use strict';
const sr=32000, duration=18, N=sr*duration;
let track=null,current=null,pcm=null;
function prepare(){
 if(track)return;
 const {sin,exp,min,max,abs,tanh,sqrt}=Math,tau=2*Math.PI,rate=n=>2**(n/12);
 let seed=0x51ced5a;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648)-1;
 const L=new Float32Array(N),R=new Float32Array(N),send=new Float32Array(N);
 const inst={};
 function patch(name,note,len,fn){
  const s=new Float32Array(Math.ceil(len*sr)),w=tau*440*rate(note-69);
  for(let j=0;j<s.length;j++){const t=j/sr;s[j]=fn(w*t,t,j)}
  inst[name]={s,note};
 }
 function note(id,key,time,len,amp,pan=0,attack=.003,rel=.045,wet=.16){
  const {s,note:base}=inst[id],step=rate(key-base),start=Math.round(time*sr);
  const count=min(Math.round(len*sr),Math.floor((s.length-1)/step),N-start);
  const a=1/max(1,sr*attack),r=1/max(1,sr*rel);
  const left=amp*sqrt(.5-.5*pan),right=amp*sqrt(.5+.5*pan);
  for(let j=0;j<count;j++){
   const x=j*step,i=x|0,v=(s[i]+(s[i+1]-s[i])*(x-i))*min(1,j*a,(count-j)*r);
   const k=start+j;L[k]+=left*v;R[k]+=right*v;send[k]+=amp*v*wet
  }
 }
 // Bowed unison with three independent vibratos and a subdued rosiny attack.
 const bow=x=>sin(x)+.44*sin(2*x+.8)+.28*sin(3*x)+.22*sin(4*x)+.13*sin(5*x)+.08*sin(8*x);
 let breath=0,skin=0,wire=0,air=0,pick=0,cab=0;
 patch('strings',60,3.5,(x,t)=>{
  const a=.242*sin(34*t),b=.19*sin(31*t+1.4),c=.27*sin(36*t+.32);
  const scratch=rand()*(.025+.12*exp(-48*t));
  return .245*(bow(x*.9961+a)+bow(x*1.0032+b+.53)+bow(x+c+.95)+scratch)
 });
 patch('reed',74,2.4,(x,t)=>{
  breath+=.29*(rand()-breath);
  const a=x+1.36*exp(-38*t)+min(t*2.95,1)*(.48*sin(33*t)+.16*sin(12*t));
  return (.78+.038*sin(31*t))*(sin(a)+.27*sin(2*a)+.085*sin(3*a)+(.155+.65*exp(-27*t))*breath)
 });
 patch('harp',67,3.1,(x,t)=>{
  const a=x-.39*exp(-68*t);
  return (.45*sin(a)+.29*sin(a*1.003))*exp(-2.7*t)+.29*sin(2.007*a)*exp(-4.7*t)
   +(.31*sin(3.014*a)+.21*sin(5.05*a)+.16*sin(7.061*a))*exp(-9*t)+rand()*.22*exp(-197*t)
 });
 patch('chime',76,4.5,(x,t)=>.66*sin(x)*exp(-1.89*t)+.37*sin(2.002*x)*exp(-2.75*t)
  +.18*sin(3.08*x)*exp(-4.8*t)+.13*sin(5.12*x)*exp(-7.9*t));
 patch('bass',38,2.75,(x,t)=>{
  const a=x-.4*exp(-78*t);
  return tanh(1.34*sin(a)+(.5*sin(2*a)+.33*sin(3*a)+.25*sin(4*a))*exp(-9*t))*exp(-1.86*t)
 });
 patch('guitar',50,1.6,(x,t)=>{
  const a=x-.57*exp(-45*t);
  const chord=sin(a)+.68*sin(a*1.499)+.34*sin(a*2.01)+.29*sin(3.002*a)+.24*sin(5*a);
  pick+=.47*(tanh((2.25*chord+.39*rand()*exp(-68*t))*exp(-3*t))-pick);
  cab+=.44*(pick-cab);return cab*exp(-1.87*t)
 });
 patch('deep',60,2.4,(_,t)=>{
  skin+=.22*(rand()-skin);
  const a=tau*(53*t-1.39*exp(-55*t)-1.64*exp(-9*t));
  return sin(a)*exp(-6.4*t)+.33*sin(1.644*a)*exp(-10*t)+skin*1.62*exp(-55*t)
 });
 patch('back',60,.56,(_,t)=>{
  wire+=.78*(rand()-wire);
  const a=tau*(184*t-.48*exp(-41*t));
  return (.68*sin(a)+.29*sin(1.576*a))*exp(-23*t)+wire*.92*exp(-14*t)
 });
 patch('sheet',60,3.4,(x,t)=>{
  const s=rand(),hp=s-air;air=s;
  return (.64*hp+.14*sin(14.4*x)+.073*sin(19.93*x)+.088*sin(23.58*x))*exp(-2.55*t)
 });
 // Per-channel band-limited washes, with a fast crashing edge or a slow reversed swell.
 function spray(start,len,peak,low,high,amp,pan=0){
  const begin=Math.round(start*sr),size=min(N-begin,Math.floor(sr*len));
  for(let c=0;c<2;c++){
   const out=c?R:L,scale=amp*sqrt(.5+(c?.5:-.5)*pan);
   let a=0,b=0;
   for(let j=0;j<size;j++){
    const t=j/size,k=t<peak?t/peak:(1-t)/(1-peak),s=rand();
    a+=(s-a)*high;b+=(a-b)*low;
    out[begin+j]+=(a-b)*scale*k*k
   }
  }
 }
 const drum=(t,k=60,v=.38,p=0)=>note('deep',k,t,1.55,v,p,.0006,.13,.19);
 const crack=(t,v=.28,p=.15)=>note('back',60,t,.45,v,p,.0004,.08,.26);
 const shine=(t,v=.125,k=55)=>note('sheet',k,t,2.55,v,-.22,.001,.5,.15);
 const pluck=(n,t,v,p)=>note('harp',n,t,1.5,v,p,.001,.33,.32);
 function harmony(t,ch,len,v,a=.08){
  ch.forEach((n,i)=>note('strings',n,t+.008*i,len,v,[-.3,-.78,.68,-.54,.52][i],a,.32,.31))
 }
 function lead(n,t,len,v){
  note('reed',n,t,len+.054,v,.085,.015,.067,.28);
  note('strings',n-12,t+.009,len+.078,v*.78,-.28,.039,.094,.19);
 }
 // 0.00 — water, rain, and a flash of lightning.
 spray(0,4.7,.27,.003,.122,.32);
 spray(0,3.7,.14,.24,.73,.117,-.22);
 spray(.39,2.11,.56,.01,.37,.22,.56);
 harmony(.025,[38,45,57,65,76],3.42,.082,.85);
 for(let [i,k] of [74,81,79].entries())note('chime',k,.32+i*.393,2.21,.125,-.44+i*.35,.008,.44,.68);
 drum(1.70,55,.58);drum(1.77,47,.32,.26);drum(2.01,51,.23,-.39);
 spray(1.672,.39,.086,.06,.86,.38);
 spray(1.675,2.01,.035,.001,.036,1.71);
 spray(2.1,1.24,.769,.12,.57,.21);
 // 3.10 — sunrise. D minor motif against the raised sixth and suspended fourth.
 const first=[[46,53,57,62,65],[48,55,60,64,67],[50,57,62,65,69]];
 first.forEach((ch,i)=>{
  const t=3.06+i*.98;
  harmony(t,ch,1.4,.09,.26);
  [1,3,2,4].forEach((q,k)=>pluck(ch[q]+12,t+k*.25,.178-k*.014,k%2?.48:-.51))
 });
 shine(3.1,.103,49);
 [[74,3.12,.33],[77,3.5,.23],[81,3.75,.63],[79,4.49,.29],[76,4.78,.23],[74,5,.66]].forEach(([n,t,l])=>lead(n,t,l,.177));
 [4.996,5.36,5.505,5.75,5.875].forEach((t,i)=>drum(t,68-i*2,.16+i*.043,i%2?.29:-.36));
 spray(5.03,1.22,.77,.145,.63,.29);
 // 6.00 — run. Interlocking eighths and a short breath before the jump.
 const chords=[
  [38,57,62,65,69],[34,53,57,62,65],[41,53,60,65,69],[36,55,60,64,67],
  [31,53,58,62,67],[34,53,57,62,65],[36,55,60,64,67],[33,52,55,61,64]
 ];
 const melody=[
  [74,0,77,81,0,0,79,77],[74,0,77,81,0,82,81,77],
  [72,0,77,79,81,0,84,0],[79,0,76,0],
  [79,0,82,81,0,79,77,74],[77,0,74,0,70,0,72,74],
  [76,0,79,81,0,84,0,79],[81,0,76,0,73,0,0,-1]
 ];
 chords.forEach((ch,j)=>{
  const t=6+j-(j>3?.5:0),line=melody[j],root=ch[0],accent=j>=4;
  harmony(t,ch.slice(1),line.length*.125+.18,.098,.066);
  if(!j||j===2)shine(t,.143);
  line.forEach((pitch,k)=>{
   const b=t+.125*k;
   if(pitch>0){
    let length=1;while(line[k+length]===0)length++;
    lead(pitch,b,length*.125,.204);
    if(k===0||length>=3)pluck(pitch-12,b,.152,.36)
   }
   if(!(k%2)||k===3){
    note('bass',root+(k===6?12:0),b,.24,k===0?.262:.185,0,.002,.047,.068);
    const dur=k===0?.335:k===3?.232:.118;
    for(let d of [-1,1])note('guitar',root+12+d*.04,b+(d+1)*.007,dur,k===0?.116:.079,d*.73,.003,.044,.13)
   }
   if(!k||k===3||k===5&&accent||k===7&&!accent)drum(b,k===0?62:65,k===0?.352:.241);
   if(k===2||k===6)crack(b+.007,k===2?.287:.256);
   note('sheet',62+k%3,b,k===1?.137:.075,k%2?.082:.049,k%2?-.48:.31,.001,.066,.066)
  })
 });
 spray(5.915,.5,.36,.026,.62,.24,-.37);
 spray(8.262,1.26,.784,.047,.46,.285,.45);
 // 9.50 — four monsters. A different accent and stereo position per cut.
 [9.5,10.5,11.5,12.5].forEach((t,i)=>{
  const p=i%2?.46:-.46;
  spray(t-.21,.39,.47,.07,.72,.325,p);
  drum(t+.011,55-i,.403,-p*.43);crack(t+.01,.262,p);
  shine(t,.145,58-i*2);
  note('chime',[79,82,84,85][i],t+.016,.96,.156,-p,.002,.37,.37);
  spray(t,.59,.064,.004,.058,.77,-p)
 });
 // 13.50 — eyes. Silence after the heartbeat makes room for the final chord.
 drum(13.517,57,.236);drum(13.707,52,.193);
 note('chime',81,13.51,1.27,.218,0,.006,.27,.45);
 for(let i=0;i<6;i++)pluck([57,61,64,69,73,76][i],14.04+i*.08,.08+.012*i,.58-i*.21);
 spray(13.963,.777,.928,.18,.84,.35);
 // 14.80 — the crest resolves from Dsus to D major.
 const stamp=14.8;
 drum(stamp,55,.658);drum(stamp+.106,50,.343,.26);crack(stamp,.31);shine(stamp,.21,50);
 spray(stamp,1.78,.022,.001,.078,.83);
 note('bass',38,stamp,2.4,.25,0,.005,.75);
 harmony(stamp,[38,45,57,62,69],3.12,.148,.037);
 harmony(stamp,[55,67],.946,.124,.112);
 harmony(stamp+.779,[54,66],2.162,.119,.17);
 [62,69,74,81,86].forEach((pitch,i)=>{
  note('chime',pitch,stamp+i*.076,2.59,.17,-.52+i*.26,.003,.61,.49);
  pluck(pitch-12,stamp+.023+i*.076,.157,.37-i*.19)
 });
 lead(81,15.011,.498,.132);lead(78,15.566,.39,.139);lead(74,15.955,1.39,.168);
 // Diffuse the send through four damped, unequal delays and remove subsonic drift.
 for(let i=0;i<4;i++){
  const size=Math.round(sr*[.059,.0773,.1019,.1461][i]),v=new Float32Array(size);
  let u=0;
  for(let k=0,j=0;k<N;k++){
   const x=v[j];u+=.47*(x-u);v[j]=send[k]+.47*u;
   L[k]+=x*(i%2?.084:.256);R[k]+=x*(i%2?.266:.072);
   if(++j===size)j=0
  }
 }
 for(let ch of [L,R]){
  let drift=0;
  for(let j=0;j<N;j++){
   drift+=.00435*(ch[j]-drift);
   ch[j]=.849*tanh((ch[j]-drift)*1.116)*min(1,j/(sr*.055),(N-j)/(sr*.84))
  }
 }
 track=[L,R]
}
function stop(){
 if(!current)return;
 const {source,mix,ctx}=current;current=null;
 try{
  const now=ctx.currentTime;
  mix.gain.cancelScheduledValues(now);
  mix.gain.setTargetAtTime(0,now,.012);
  source.stop(now+.067)
 }catch{}
}
function play(ctx,offsetSeconds=0){
 stop();
 if(!ctx||ctx.state==='closed'||offsetSeconds>=duration)return;
 prepare();
 if(!pcm){
  pcm=ctx.createBuffer(2,N,sr);
  pcm.getChannelData(0).set(track[0]);pcm.getChannelData(1).set(track[1])
 }
 const source=ctx.createBufferSource(),mix=ctx.createGain(),now=ctx.currentTime;
 source.buffer=pcm;source.connect(mix);mix.connect(ctx.destination);
 mix.gain.setValueAtTime(0,now);mix.gain.linearRampToValueAtTime(1,now+.013);
 source.onended=()=>{source.disconnect();mix.disconnect();if(current?.source===source)current=null};
 current={source,mix,ctx};
 source.start(now,Math.max(0,offsetSeconds));
 return now
}
return {play,stop,prepare};
})();
