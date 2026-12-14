const fs=require('node:fs'),read=f=>fs.readFileSync(f,'utf8').trim();
const parts=['sound','sakuga','tide-field','bonds','expedition','game','stage','nova','rune','hud','wardrobe','locker','council','harbor','sprint','overture','intro','main'];
const atlas={};
for(let n of ['north','minions','chieftains','eyes','prologue','clash','regalia','camp','ruins']){
 const path='art/'+n+'.webp';
 atlas[n]='data:image/webp;base64,'+fs.readFileSync(path).toString('base64')
}
let out=read('shell.html').replace('/*TIDE*/',()=>read('art/tide.json')).replace('/*EXTRA*/',()=>JSON.stringify(atlas)).replace('/*SCRIPTS*/',()=>parts.map(n=>read(n+'.js')).join('\n\n'));
new Function(out.split('<script>')[1].split('</script>')[0]);
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/IslandHunt-Five.html',out);
console.log('Offline HTML',Buffer.byteLength(out),'bytes');


