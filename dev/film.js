window.roll=async()=>{
 const fps=60,audio=new OfflineAudioContext(2,48000*151,48000);
 let at=0;const offline=new Proxy(audio,{get(t,n){
  if(n==='currentTime')return at;if(n==='state')return 'running';
  let m=t[n];return typeof m==='function'?m.bind(t):m
 }});
 IsleAudio.start(offline);
 const put=async(k,b)=>{
  let r=new FileReader(),s=await new Promise((a,f)=>{r.onload=()=>a(r.result);r.onerror=f;r.readAsDataURL(new Blob(b))});await window.storeBytes(k,s.slice(s.indexOf(',')+1))
 };
 let packets=[],num=0;
 const video=new VideoEncoder({output(chunk){let v=new Uint8Array(chunk.byteLength);chunk.copyTo(v);packets.push(v);num++},error(e){console.log(e.toString())}});
 video.configure({codec:'avc1.64002a',width:1920,height:1080,framerate:fps,bitrate:25500000,hardwareAcceleration:'prefer-software',avc:{format:'annexb'}});
 const tick=async(dt,j)=>{
   while(video.encodeQueueSize>9)await new Promise(resolve=>setTimeout(resolve,6));
   at=j/fps;if(j<96){scene(dt);wall+=dt}else{advance(dt)};if(j%600===0)console.log('Recording',j,at,S.mode,S.kills,S.area);
   const frame=new VideoFrame(screen,{timestamp:Math.round(j*1e6/fps),duration:Math.round(1e6/fps)});
   video.encode(frame,{keyFrame:j%120===0});frame.close();
   if(j%85===84&&packets.length){let out=packets;packets=[];await put(0,out)}
 };
 let frames=0;
 for(;frames<96;frames++)await tick(1/fps,frames);
 init();theatre=scriptedTour();ctrl.begin();
 while(!theatre.next().done&&frames<150*fps){await tick(1/fps,frames++);}
 if(S.mode!=='victory')throw Error('did not finish');
 await video.flush();video.close();if(packets.length)await put(0,packets);
 console.log('frames',frames,num,at,S.mode,S.dodges,S.kills,S.comboBest);
 let snd=await audio.startRendering(),len=frames*800;
 for(let j=0;j<len;j+=240000){let n=Math.min(240000,len-j),raw=new Float32Array(2*n);
  for(let k=0;k<2;k++){let ch=snd.getChannelData(k);for(let i=0;i<n;i++)raw[i*2+k]=ch[i+j]}await put(1,[raw])}
 return {frames,at,screen:S.mode}
}


