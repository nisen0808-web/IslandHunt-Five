const SAVEID='wild-isle-five-r1';
let hasSave=false,saved=null,prior=0,transient=new Map(),theatre=null,reelClock=0,hiddenWatch=false,saveAt=0;
const islandKeys=['cave','mirror','spring','area','day','elapsed','world','items','config','learned','log','kills','minorKills','talents','points','dodges','comboBest','score','spend','beasts','packs','lastDrop','firstSkill','gate','gear'];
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
Gear.restore(S,r.gear);
pl.x=clampX(pl.x);pl.z=clampZ(pl.z);pl.ki=cap(pl.ki,0,maxKi(S));pl.inv=1;
saveAt=S.elapsed+10;
return true
}
try{saved=JSON.parse(localStorage.getItem(SAVEID));hasSave=validSave(saved)}catch{}
// 读不出来的旧档先另存一份，避免玩家点「开始」后被新进度直接覆盖
let brokenSave=false;
try{const raw=localStorage.getItem(SAVEID);if(raw&&!hasSave){brokenSave=true;localStorage.setItem(SAVEID+'-bak',raw)}}catch{}
init();
let confirmRestart=-1;
function startRun(resume){
if(!resume&&hasSave&&wall>confirmRestart){confirmRestart=wall+3;return}
confirmRestart=-1;init();const resumed=resume&&restore(),won=resumed&&saved.won;
snapCam();try{IsleAudio.start()}catch{mute=true}ctrl.begin();
if(resumed){
if(won){S.mode='victory';S.ending=true}
else if(!saved.gear&&S.gear.bag.length){ctrl.notify('已补发 '+S.gear.bag.length+' 件装备　·　按 G 查看',3.2);persist()}
else ctrl.notify('继续狩猎　·　'+(S.cave?'水镜洞庭':zoneNames[S.area]),1.65)
}else persist();
prior=0
}
let exportHint=brokenSave?'旧存档无法读取，已另存一份备份，不会被新进度覆盖。':'',exportEnd=brokenSave?9:0;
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
if(S.mode!==before){keys.clear();transient.clear();handles=[];forgeOpen=false;noui=false;if(S.mode==='gear')Locker.open()}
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
function vDown(k){
if(Intro.active()){Intro.key(k);return}
if(theatre){if(k==='Escape')reelStop();return}
if(S.mode==='live')keys.add(k);input(k)
}
function vUp(k){keys.delete(k);transient.delete(k)}
const padHeld=new Set();let padLive=null,padWait=false;
function padPoll(){
let gp=null;
try{gp=[...(navigator.getGamepads?.()||[])].find(g=>g&&g.connected&&g.buttons.length>9)}catch{}
if(!gp){if(padHeld.size){for(const k of padHeld)vUp(k);padHeld.clear()}return}
const b=i=>!!gp.buttons[i]?.pressed,lx=gp.axes[0]||0,ly=gp.axes[1]||0;
const live=S.mode==='live'&&!Intro.active()&&!theatre,want=new Set();
const any=gp.buttons.some(v=>v.pressed)||abs(lx)>.4||abs(ly)>.4;
// 进出菜单时先等所有键松开，免得战斗里按着的键在菜单里被当成确认
if(live!==padLive){padLive=live;padWait=true;for(const k of padHeld)vUp(k);padHeld.clear()}
if(padWait){if(any)return;padWait=false}
if(live){
if(lx<-.4)want.add('KeyA');if(lx>.4)want.add('KeyD');if(ly<-.4)want.add('KeyW');if(ly>.4)want.add('KeyS');
const map=[[0,'KeyJ'],[2,'KeyK'],[1,'Space'],[3,'KeyI'],[5,'KeyL'],[7,'KeyQ'],[4,'KeyR'],[6,'ShiftLeft'],[12,'KeyE'],[13,'KeyF'],[14,'KeyG'],[15,'KeyN'],[8,'KeyM'],[9,'Escape'],[10,'KeyU']];
for(const [i,k] of map)if(b(i))want.add(k)
}else{
if(b(14)||lx<-.5)want.add('ArrowLeft');if(b(15)||lx>.5)want.add('ArrowRight');if(b(12)||ly<-.5)want.add('ArrowUp');if(b(13)||ly>.5)want.add('ArrowDown');
if(b(0)||b(9))want.add('Enter');if(b(1))want.add('Escape');if(b(2))want.add('KeyZ')
}
for(const k of want)if(!padHeld.has(k)){padHeld.add(k);vDown(k)}
for(const k of [...padHeld])if(!want.has(k)){padHeld.delete(k);vUp(k)}
}
const touchUI=(()=>{
const css=document.createElement('style');
css.textContent='#tp{position:fixed;inset:0;z-index:5;pointer-events:none;display:none;touch-action:none}#tp.on{display:block}#tp.off .tb,#tp.off #ts{display:none}'+
'.tb{position:absolute;pointer-events:auto;border-radius:50%;border:2px solid #ffe7a8aa;background:#0b1b2a88;color:#fff3cf;font:700 4.4vmin "Microsoft YaHei","PingFang SC",sans-serif;display:flex;align-items:center;justify-content:center;touch-action:none;-webkit-tap-highlight-color:transparent}'+
'.tb.dn{background:#ffd654aa;color:#0b1b2a}#ts{position:absolute;left:0;bottom:0;width:42vw;height:66vh;pointer-events:auto;touch-action:none}'+
'#tk{position:absolute;width:22vmin;height:22vmin;margin:-11vmin 0 0 -11vmin;border-radius:50%;border:2px solid #ffe7a877;background:#0b1b2a55;display:none}#tn{position:absolute;left:50%;top:50%;width:9vmin;height:9vmin;margin:-4.5vmin 0 0 -4.5vmin;border-radius:50%;background:#ffe7a8aa}'+
'#rot{position:fixed;inset:0;z-index:9;display:none;align-items:center;justify-content:center;background:#050e18f2;color:#ffe7a8;font:700 20px "Microsoft YaHei","PingFang SC",sans-serif;letter-spacing:3px;text-align:center;padding:24px}@media (orientation:portrait) and (pointer:coarse){#rot{display:flex}}';
document.head.appendChild(css);
const root=document.createElement('div');root.id='tp';
const zone=document.createElement('div');zone.id='ts';
const base=document.createElement('div');base.id='tk';const nub=document.createElement('div');nub.id='tn';base.appendChild(nub);zone.appendChild(base);root.appendChild(zone);
const rot=document.createElement('div');rot.id='rot';rot.textContent='请把设备横过来游玩';
for(const [k,label,r,bm,size] of [['KeyJ','击',5,6,16],['Space','闪',24,4,12],['KeyK','蓄',22,19,12],['KeyL','念',6,25,12],['KeyQ','必',8,40,10],['KeyI','跳',39,4,10],['KeyR','护',36,17,10],['KeyE','取',22,34,9],['KeyF','食',34,30,9]]){
const el=document.createElement('div');el.className='tb';el.textContent=label;
el.style.cssText='right:'+r+'vmin;bottom:'+bm+'vmin;width:'+size+'vmin;height:'+size+'vmin';
const up=e=>{e.preventDefault();el.classList.remove('dn');vUp(k)};
el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch{}el.classList.add('dn');vDown(k)});
el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
root.appendChild(el)
}
// 左半屏任意位置按下即出现摇杆；推到外圈算奔跑
let sid=null,ox=0,oy=0;const dirs=new Set();
const apply=want=>{for(const k of want)if(!dirs.has(k)){dirs.add(k);vDown(k)}for(const k of [...dirs])if(!want.has(k)){dirs.delete(k);vUp(k)}};
const move=e=>{
if(e.pointerId!==sid)return;e.preventDefault();
const R=Math.min(innerWidth,innerHeight)*.11,dx=e.clientX-ox,dy=e.clientY-oy,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/R),want=new Set();
nub.style.transform='translate('+dx/d*k*R+'px,'+dy/d*k*R+'px)';
if(d>R*.28){if(dx/d>.38)want.add('KeyD');if(dx/d<-.38)want.add('KeyA');if(dy/d>.5)want.add('KeyS');if(dy/d<-.5)want.add('KeyW');if(k>.86)want.add('ShiftLeft')}
apply(want)
};
const end=e=>{if(e.pointerId!==sid)return;sid=null;base.style.display='none';nub.style.transform='';apply(new Set())};
zone.addEventListener('pointerdown',e=>{if(sid!==null)return;e.preventDefault();sid=e.pointerId;ox=e.clientX;oy=e.clientY;try{zone.setPointerCapture(sid)}catch{}base.style.left=ox+'px';base.style.top=oy-zone.getBoundingClientRect().top+'px';base.style.display='block'});
zone.addEventListener('pointermove',move);zone.addEventListener('pointerup',end);zone.addEventListener('pointercancel',end);
document.body.appendChild(root);document.body.appendChild(rot);
const show=()=>root.classList.add('on');
try{if(matchMedia('(pointer:coarse)').matches)show()}catch{}
addEventListener('touchstart',show,{once:true,passive:true});
return {sync(live){root.classList.toggle('off',!live);if(!live&&dirs.size)apply(new Set())}}
})();
function advance(dt,skipDraw=false){
wall+=dt;
for(let [k,t] of transient){if(t<=dt){keys.delete(k);transient.delete(k)}else transient.set(k,t-dt)}
const count=Math.ceil(dt*90);
for(let j=0;j<count;j++)ctrl.step(dt/count,keys);
const combat=S.mode==='live'&&ctrl.foes().some(b=>b.hp>0&&b.angry&&abs(b.x-pl.x)<1030);
if(!theatre&&S.mode==='live'&&!combat&&pl.state==='idle'&&S.elapsed>=saveAt)persist();
IsleAudio.update(S.area,combat,mute,['help','map','forge','mirror','talent','gear'].includes(S.mode));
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
padPoll();touchUI.sync(S.mode==='live'&&!Intro.active()&&!theatre);
if(Intro.active())Intro.frame(t);else if(theatre)project(dt);else advance(dt);requestAnimationFrame(cycle)
}
Intro.auto();
requestAnimationFrame(cycle);




