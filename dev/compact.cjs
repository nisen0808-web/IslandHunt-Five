const fs=require('fs'),sharp=require('sharp'),read=n=>fs.readFileSync(n,'utf8'),head=read('shell.html');
const unpack=new Function(head.slice(head.indexOf('function basis()'),head.indexOf('const gameSource'))+'\nreturn unpack')();
const base=JSON.parse(read('art/tide.json')),content=read('dist/IslandHunt-Five.html');
const res={Key:[1056,41],land:[894,38],story:[1100,47],wild:[840,44],king:[860,44],north:[1520,42],eyes:[1100,45],minions:[564,43],chieftains:[826,45],prologue:[940,45],clash:[1152,47],regalia:[900,50],camp:[1170,54],ruins:[1452,51]};
(async()=>{
 const blobs={};let bytes=0;
 for(let [tag,[wid,q]] of Object.entries(res)){
  let im;
  if(base[tag]){
   const {pixels,w,h}=unpack(base[tag]);im=sharp(Buffer.from(pixels),{raw:{width:w,height:h,channels:4}});
   if(tag==='Key'||tag==='land')im=im.removeAlpha()
  }else im=sharp('art/'+tag+'.png');
  let sz=Math.round(wid*(+process.argv[2]||1)),quality=q+(+process.argv[3]||0);
  let buf=await im.resize(sz).avif({quality,effort:5,chromaSubsampling:'4:2:0'}).toBuffer();console.log(tag,buf.length);
  blobs[tag]=buf.toString('base64');bytes+=buf.length
 }
 let html=content.slice(0,content.indexOf('function basis()'))+content.slice(content.indexOf('const gameSource'),content.indexOf('const bank='))+
 'const tex={},status=document.getElementById("load"),bank='+JSON.stringify(blobs)+';\n'+
 `async function pic(key){
   const raw=Uint8Array.from(atob(bank[key]),c=>c.charCodeAt(0));
   let blob=new Blob([raw],{type:"image/avif"});
   try{return await createImageBitmap(blob)}catch{
    let im=new Image();im.src='data:image/avif;base64,'+bank[key];await im.decode();return im
   }
 }\n`+content.slice(content.indexOf('function plate('),content.indexOf('function readTex('))+
 content.slice(content.indexOf('function sliceTex('),content.indexOf('const addons=')).replace('readTex(bank[tag])','await pic(tag)').replace('tex.hunter=tex.fight=im','tex.hunter=tex.fight=sliceTex(im,0,0,im.width,im.height,1254,1254)')+
 'await Promise.all(Object.keys(bank).map(async k=>{tex[k]=await pic(k)}));\n'+content.slice(content.indexOf('status.remove();'));
 fs.writeFileSync('dev/compact.html',html);console.log('all bytes',bytes,Buffer.byteLength(html))
})()


