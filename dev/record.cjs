const fs=require('fs');
module.exports=async page=>{
 const output=['dev/cut.264','dev/score.raw'].map(n=>fs.createWriteStream(n));
 try{await page.exposeFunction('storeBytes',async(which,s)=>{const buf=Buffer.from(s,'base64');await new Promise((res,rej)=>output[which].write(buf,e=>e?rej(e):res()))});console.log(await page.evaluate(()=>window.roll()))}
 finally{output.forEach(k=>k.end())}
}
