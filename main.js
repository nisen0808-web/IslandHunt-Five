const SAVEID='wild-isle-five-r1';
let hasSave=false,saved=null,prior=0,transient=new Map(),theatre=null,reelClock=0,hiddenWatch=false,saveAt=0;
const islandKeys=['cave','mirror','spring','area','day','elapsed','world','items','config','learned','log','kills','minorKills','talents','points','dodges','comboBest','score','spend','beasts','packs','lastDrop','firstSkill','gate','gear','field','sanctum'];
const hunterKeys=['x','z','face','hp','food','bread','ki','sp','skillCD','cd','ward','wardCD','counter'];
function validSave(r){
const num=Number.isFinite,validFoe=(b,i)=>b&&b.i===i&&num(b.hp)&&b.hp>=0&&b.hp<=b.max&&num(b.x)&&num(b.z)&&Array.isArray(b.history)&&(!b.move||moveData[b.move]);
return !!(r?.p&&r.p.hp>0&&r.p.hp<=HEROHP&&hunterKeys.every(k=>num(r.p[k]))&&r.config&&zoneNames[r.area]&&
Number.isInteger(r.day)&&r.day>=1&&num(r.elapsed)&&Array.isArray(r.log)&&Number.isInteger(r.points)&&r.points>=0&&
Array.isArray(r.talents)&&r.talents.length===6&&r.talents.every(t=>Number.isInteger(t)&&t>=0&&t<=2)&&
Array.isArray(r.learned)&&r.learned.length===natures.length&&r.learned[r.config.trait]&&vows[r.config.vow]&&forms[r.config.form]&&
zoneNames.every((_,i)=>Array.isArray(r.items?.[i])&&validFoe(r.beasts?.[i],i)&&Array.isArray(r.packs?.[i])&&r.packs[i].length===4&&r.packs[i].every(b=>validFoe(b,i+5))))
}
function persist(){
if(theatre||!S||S.mode==='title'||S.mode==='down'||pl.hp<=0)return;
const data={p:{},won:S.mode==='victory'};
for(const k of islandKeys)data[k]=S[k];
for(const k of hunterKeys)data.p[k]=pl[k];
const raw=JSON.stringify(data);
saved=JSON.parse(raw);hasSave=true;saveAt=S.elapsed+10;
try{localStorage.setItem(SAVEID,raw)}catch{}
}
function init(){
ctrl=game(receive);S=ctrl.s;pl=S.p;keys.clear();transient.clear();handles=[];forgeOpen=false;talentIndex=0;noui=false;saveAt=10;
clearTerrainFX();snapCam();ghosts=[];shots=[];labels=[];Sakuga.clear()
}
function restore(){
if(!validSave(saved))return false;
const r=JSON.parse(JSON.stringify(saved));
for(const k of islandKeys)if(k in r)S[k]=r[k];
for(const k of hunterKeys)pl[k]=r.p[k];
Gear.restore(S,r.gear);Expedition.restore(S,r.field);
pl.x=clampX(pl.x);pl.z=clampZ(pl.z);pl.ki=cap(pl.ki,0,maxKi(S));pl.inv=1;
saveAt=S.elapsed+10;
return true
}
try{saved=JSON.parse(localStorage.getItem(SAVEID));hasSave=validSave(saved)}catch{}
init();
let confirmRestart=-1;
function startRun(resume){
if(!resume&&hasSave&&wall>confirmRestart){confirmRestart=wall+3;return}
confirmRestart=-1;init();const resumed=resume&&restore(),won=resumed&&saved.won;
snapCam();try{IsleAudio.start()}catch{mute=true}ctrl.begin();
if(resumed){
const migrate=saved.field?.v!==1;
if(won){S.mode='victory';S.ending=true}
else if(!saved.gear&&S.gear.bag.length){ctrl.notify('已补发 '+S.gear.bag.length+' 件装备　·　按 G 查看',3.2)}
else if(migrate)ctrl.notify('猎人营地已开放　·　按 C 查看委托与补给',3);
else ctrl.notify('继续狩猎　·　'+(S.sanctum?'潮下遗址':S.cave?'水镜洞庭':zoneNames[S.area]),1.65)
if(migrate||!saved.gear)persist()
}else persist();
prior=0
}
let exportHint='',exportEnd=0;
function saveGameFile(){
try{
if(!gameSource)throw Error('script');
const data=new Blob([gameHeader,gameSource,'</scr'+'ipt></body></html>'],{type:'text/html;charset=utf-8'});
const url=URL.createObjectURL(data),link=document.createElement('a');
link.href=url;link.download='IslandHunt-Five.html';document.body.appendChild(link);link.click();link.remove();
setTimeout(()=>URL.revokeObjectURL(url),30000);
exportHint='若浏览器未下载，可以在本页继续游玩。'
}catch{exportHint='当前视图不支持下载，可以在本页继续游玩。'}
exportEnd=wall+4
}
function input(k){
if(k==='KeyB'){mute=!mute;return}
if(S.mode==='title'&&k==='KeyP'){Intro.begin(true);return}
if(S.mode==='camp'){Council.key(k);return}
if(S.mode==='gear'){Locker.key(k);return}
if(S.mode==='title'&&k==='KeyO'){saveGameFile();return}
if(S.mode==='help'&&k==='Home'){persist();reelStop();return}
if(S.mode==='title'&&k==='KeyT'){reelStart();return}
if(k==='Escape'&&S.mode==='title'){confirmRestart=-1;return}
if(k==='KeyH'&&S.mode==='live'){noui=!noui;handles=[];return}
if(S.mode==='title'){if(k==='Space'||k==='Enter'||k==='KeyR')startRun(hasSave&&k!=='KeyR');return}
if(k==='Escape'&&S.mode==='victory'){S.ending=false;ctrl.close();persist();return}
if(S.mode==='mirror'){if(k==='Digit1')ctrl.bargain(true);if(k==='Digit2')ctrl.bargain(false);if(k==='Escape')ctrl.close();return}
if(S.mode==='talent'){
if(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown'){
talentIndex=(talentIndex+(k==='ArrowLeft'?5:k==='ArrowRight'?1:3))%6;IsleAudio.play('click');return
}
if(k==='Enter'){spendTalent(talentIndex);return}
if(/^(Digit|Numpad)[1-6]$/.test(k)){talentIndex=Number(k.slice(-1))-1;spendTalent(talentIndex);return}
if(k==='KeyR'){resetTalents();return}
if(k==='KeyU'||k==='Escape'){ctrl.close();return}
}
if(S.mode==='forge'){
if(k==='Enter'||k==='KeyN'){if(forgeDraft&&forgeOpen)commitForge();return}
if(k.startsWith('Arrow')&&forgeOpen){
if(k==='ArrowUp'||k==='ArrowDown')selected=(selected+(k==='ArrowUp'?2:1))%3;
else{
const limit=[forms.length,natures.length,vows.length][selected],step=k==='ArrowLeft'?-1:1;
let i=forgeDraft[['form','trait','vow'][selected]];
for(let j=0;j<limit;j++){i=(i+limit+step)%limit;if(selected!==1||S.learned[i]){selectForge(selected,i);break}}
}
return
}
}
const before=S.mode;ctrl.press(k,keys);
if(before==='down'&&S.mode==='live'||before==='victory'&&S.mode==='live')persist();
if(S.mode!==before){keys.clear();transient.clear();handles=[];forgeOpen=false;noui=false;if(S.mode==='gear')Locker.open();if(S.mode==='camp')Council.open()}
}
function clickSkill(k){if(S.mode!=='live')return;keys.add(k);input(k);transient.set(k,k==='KeyK'?.94:.13)}
addEventListener('keydown',e=>{
if(e.altKey||e.metaKey||e.ctrlKey)return;
if(e.code==='KeyV'&&!e.repeat){if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});else document.documentElement?.requestFullscreen?.().catch(()=>{});return}
let k=e.code==='ShiftRight'?'ShiftLeft':e.code==='NumpadEnter'?'Enter':e.code;if(['Home','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Tab'].includes(k))e.preventDefault();
if(e.repeat)return;
if(Intro.active()){Intro.key(k);return}
if(theatre){if(e.code==='Escape'||e.code==='KeyT')reelStop();if(e.code==='KeyB')mute=!mute;return}
if(S.mode==='live')keys.add(k);input(k)
});
addEventListener('keyup',e=>{const k=e.code==='ShiftRight'?'ShiftLeft':e.code;if(k!=='ShiftLeft'||!e.shiftKey)keys.delete(k);transient.delete(k)});
const pointer=e=>{
let r=screen.getBoundingClientRect();mouseX=(e.clientX-r.left)*VW/r.width;mouseY=(e.clientY-r.top)*VH/r.height;
screen.style.cursor=handles.some(b=>field(b.x,b.y,b.w,b.h))?'pointer':'default'
};
screen.onpointermove=pointer;
screen.onpointerdown=e=>{
pointer(e);screen.focus();if(Intro.active()){Intro.click(mouseX,mouseY);return}if(theatre){reelStop();return}if(e.button===2){clickSkill('Space');return}
const hit=handles.find(o=>field(o.x,o.y,o.w,o.h));
if(hit){hit.fn();return}
if(S.mode==='title'){if(confirmRestart<=wall)startRun(hasSave);return}
if(S.mode==='live'){keys.add('KeyJ');input('KeyJ')}
};
addEventListener('pointerup',()=>keys.delete('KeyJ'));screen.oncontextmenu=e=>e.preventDefault();
addEventListener('focus',()=>{hiddenWatch=false;prior=0;Intro.resume()});
function blurGame(){
if(Intro.active()){Intro.pause();return}
if(theatre){hiddenWatch=true;prior=0;IsleAudio.update(S.area,false,mute,true);return}
keys.clear();transient.clear();pl.pending='';pl.window=0;
if(S.mode==='live'){S.mode='help';noui=false}prior=0;persist();
IsleAudio.update(S.area,false,mute,true)
}
addEventListener('blur',blurGame);
addEventListener('pagehide',persist);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blurGame();else {hiddenWatch=false;Intro.resume()}});
function advance(dt,skipDraw=false){
wall+=dt;
for(let [k,t] of transient){if(t<=dt){keys.delete(k);transient.delete(k)}else transient.set(k,t-dt)}
const count=Math.ceil(dt*90);
for(let j=0;j<count;j++)ctrl.step(dt/count,keys);
const combat=S.mode==='live'&&ctrl.foes().some(b=>b.hp>0&&b.angry&&abs(b.x-pl.x)<1030);
if(!theatre&&S.mode==='live'&&!combat&&pl.state==='idle'&&S.elapsed>=saveAt)persist();
IsleAudio.update(S.area,combat,mute,['help','map','forge','mirror','talent','gear','camp'].includes(S.mode));
if(!skipDraw)scene(dt)
}

function reelStart(){
init();confirmRestart=-1;theatre=scriptedTour();reelClock=0;hiddenWatch=false;prior=0;
try{IsleAudio.start()}catch{mute=true}
ctrl.begin()
}
function reelStop(){theatre=null;init();hiddenWatch=false;prior=0;confirmRestart=-1}
function* scriptedTour(){
function* send(ticks,down=[],tap=[]){
for(let j=0;j<ticks;j++){
keys.clear();for(const key of down)keys.add(key);
if(!j)for(const key of tap)input(key);
yield 1
}
}
function* walk(x,z){
const a=S.area,h=S.cave;
for(let j=0;j<650&&S.mode==='live'&&a===S.area&&h===S.cave;j++){
const dx=x-pl.x,dz=z-pl.z,k=[];
if(abs(dx)<13&&abs(dz)<7&&pl.state==='idle')break;
if(abs(dx)>12)k.push(dx>0?'KeyD':'KeyA','ShiftLeft');
if(abs(dz)>6)k.push(dz>0?'KeyS':'KeyW');
yield* send(1,k)
}
}
function* train(){
yield* send(36,[],['KeyU']);
if(S.mode!=='talent')return;
while(S.points>0){
const pick=[5,3,5,3,4,2,1,2,4,0,1,0].find(i=>S.talents[i]<2);
if(pick==null)break;
const before=S.points;
yield* send(20,[],['Digit'+(pick+1)]);
if(before===S.points)break
}
yield* send(20);yield* send(14,[],['KeyU'])
}
function* equip(form,trait){
if(S.mode!=='forge')yield* send(1,[],['KeyN']);
if(S.mode!=='forge')return;
yield* send(28);
if(!forgeOpen){forgeDraft={...S.config};selected=0;forgeOpen=true}
selectForge(0,form);yield* send(21);
selectForge(1,trait);yield* send(29);
yield* send(16,[],['Enter'])
}
function* hunt(area){
let tries=0,finale=false;
for(let j=0;j<60*100&&area===S.area;j++){
if(S.mode==='down'){
if(++tries>2)return;
yield* send(66);yield* send(36,[],['Enter']);continue
}
if(S.mode==='forge'){
yield* equip([0,2,3,4,5][area],area);
if(area===0||area===2)yield* train();
continue
}
if(S.mode!=='live')return;
if(S.showPanel>0||S.freeze>0||S.cut>0||pl.state==='ultimate'){yield* send(1);continue}
if(!ctrl.alive())return;
const b=ctrl.monster(),k=[],tap=[],dx=b.x-pl.x,dz=b.z-pl.z,r=abs(dx);
if(!finale&&area===4&&!b.minor&&b.hp<b.max*.64&&pl.state==='idle'){
finale=true;yield* equip(5,3);continue
}
if((pl.hp<103||pl.food<46)&&pl.bread&&S.spend<=0)tap.push('KeyF');
const warning=ctrl.foes().find(e=>e.hp>0&&e.state==='tell'&&e.timer<.22&&e.root<=0&&ctrl.danger(e,.10));
if(warning&&pl.cd<=0&&pl.stun<=.16){
k.push(warning.x<pl.x?'KeyA':'KeyD');tap.push('Space')
}else if(pl.state==='charge'){if(pl.hold<.999)k.push('KeyK')}
else if(pl.state==='idle'){
if(pl.sp>=100&&r<614&&!b.minor&&b.hp>75)tap.push('KeyQ');
else if(pl.wardCD<=0&&pl.ki>=56&&r<390&&(!b.minor||area===0)&&!pl.ward&&j%3===0)tap.push('KeyR');
else if(pl.skillCD<=0&&r<(S.config.form===0?347:530)&&abs(dz)<54&&pl.ki>=30&&j%2===0)tap.push('KeyL');
else if(abs(dz)>43)k.push(dz>0?'KeyS':'KeyW');
else if(b.state==='tell'&&b.timer<.43&&ctrl.danger(b,.06)&&pl.cd<=0){}
else if(r>defs[b.i].r+128)k.push(dx>0?'KeyD':'KeyA','ShiftLeft');
else if((b.guard>0||b.shield<54&&b.shield>0||b.i===4)&&pl.ki>=18&&(b.state!=='tell'||b.timer>.87)){tap.push('KeyK');k.push('KeyK')}
else k.push('KeyJ')
}
yield* send(1,k,tap)
}
}
yield* send(55);yield* train();
for(let i=0;i<zoneNames.length;i++){
if(S.area!==i||S.cave)return;
yield* hunt(i);if(S.mode!=='live'||S.beasts[i].hp>0)return;
if(i===0){
yield* send(68,[],['KeyM']);yield* send(8,[],['KeyM']);
const cave=S.items[i].find(o=>o.id===6);
if(cave){
yield* walk(cave.x,cave.z);yield* send(24,[],['KeyE']);
if(S.cave){
yield* walk(S.gate[0].x,S.gate[0].z);yield* send(99,[],['KeyE']);yield* send(36,[],['Digit1'])
}
}
}
yield* walk(EDGE+100,26)
}
yield* walk(230,29);yield* send(213,[],['KeyE'])
}
function project(dt){
if(hiddenWatch)return;
reelClock+=dt;
while(reelClock>=1/60){
reelClock-=1/60;
if(theatre.next().done){reelStop();return}
advance(1/60,true)
}
scene(dt);
c.save();slash(684,139,232,35,'#0b1b2add','#ffdd8099',1,10);font('实战演示    ·    Esc 退出',800,157,17,gld,'center',700,hei,0);c.restore()
}
function cycle(t){
let dt=prior?cap((t-prior)*.001,0,.08):1/60;prior=t;
if(Intro.active())Intro.frame(t);else if(theatre)project(dt);else advance(dt);requestAnimationFrame(cycle)
}
Intro.auto();
requestAnimationFrame(cycle);





