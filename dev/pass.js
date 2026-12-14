window.pose=async n=>{
 if(n!=='trip')return;
 let fin=[],seen=new Set(),drawn=0,modes=new Set(),poses=new Set(),minions=0,chief=0;
 let prev='',dump=(name)=>{if(seen.has(name))return;seen.add(name);console.log('SHOT',name,Math.round(j/60*100)/100);return window.snap(name,screen.toDataURL('image/jpeg',.89).split(',')[1])};
 let j=0;
 init();ctrl.begin();theatre=scriptedTour();
 for(;j<12000;j++){
 if(theatre.next().done)break;
 advance(1/60,true);let b=ctrl.monster(),a=S.area;
 let grab=null;
 if(pl.state==='ultimate'){
  const id=S.fin.form;
  if(S.cut>.85&&S.cut<.88){if(prev!=='q'+id)console.log('special',id,Math.round(j/60*100)/100);prev='q'+id;poses.add(id);grab='eye'+id}
  if(!S.cut&&pl.stateTime>.86&&pl.stateTime<.94)grab='fx'+id;
 }else if(!S.cave&&S.mode==='live'){
  prev='';if(!b.minor&&b.hp>0&&b.state==='tell')grab='tell'+a;
  if(b.minor&&b.hp>0&&b.angry)grab='wild'+a;
  if(S.rune&&S.world-S.rune.start>.24&&S.world-S.rune.start<.36)grab='skill'+S.rune.form;
 }else if(S.cave&&S.mode==='live'){if(pl.x>1710)grab='cavern'}
 else grab=S.mode;
 if(j%13===0||grab&&!seen.has(grab)){scene(1/60);drawn++;if(grab&&!seen.has(grab))await dump(grab)}
 if(S.minorKills!==minions||S.kills!==chief){minions=S.minorKills;chief=S.kills;console.log('KO',j/60,a,minions,chief,pl.hp)}
 if(!Number.isFinite(pl.hp+pl.ki+pl.sp+pl.x+pl.z)||pl.ki<0||pl.ki>maxKi(S)||pl.sp>100)throw Error('health or resource error');
 modes.add(S.mode)
 }
 console.log('RUN',j,drawn,S.mode,S.kills,S.minorKills,S.dodges,'Q',[...poses].join(','),[...modes].join(','));
 if(j>=12000||S.mode!=='victory'||S.kills!==5||S.minorKills!==20||poses.size<6)throw Error('tour failed');
}
