(()=>{
'use strict'
const $=id=>document.getElementById(id), app=$('app'),canvas=$('scene'),panel=$('panel'),inside=$('inside'),loader=$('loader'), T=window.THREE
const paths={
 right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7 7-7-7 7-7',external:'M5 19 19 5M6 5h13v13',close:'M5 5l14 14M19 5 5 19',menu:'M3 7h18M3 12h18M3 17h18',
 mouse:'M5 8a7 7 0 1 1 14 0v8a7 7 0 1 1-14 0zM12 6v4',map:'M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3zM8 2v17M16 5v17',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M20 20l-1.5-1.5M20 4l-1.5 1.5M4 20l1.5-1.5',
 moon:'M20 16A10 10 0 0 1 8 3a10 10 0 1 0 12 13Z',
 mute:'M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6',sound:'M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18 5q7 7 0 14',
 settings:'M4 6h9m4 0h3M4 12h3m4 0h9M4 18h9m4 0h3M17 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0M11 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0'}
function icons(){document.querySelectorAll('i[data-icon]:empty').forEach(i=>i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[i.dataset.icon]+'"/></svg>')}
icons()
const pages={home:'Academy guide',about:'About Vedanth',programmes:'Programmes',mpc:'MPC with IIT-JEE',bipc:'BiPC with NEET',life:'Campus life',admissions:'Admissions',apply:'Apply now',visit:'Book a campus visit',career:'Career guidance',blog:'Blog',contact:'Contact us',faq:'Frequently asked questions',reception:'Reception',library:'Reading room',mentoring:'Mentor notebook',seminar:'Podium presentation',hostel:'Residential life',dining:'Dining hall'}

const get=k=>{try{return localStorage.getItem('v360.'+k)}catch{}},save=(k,v)=>{try{localStorage.setItem('v360.'+k,v)}catch{}}
const prefs=window.prefs={campus:'boys',programme:'mpc',mode:'student',quality:'auto',reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,...JSON.parse(get('prefs')||'{}')}
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),right='<i data-icon="right"></i>'
const yawDiff=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
let menu='',clean=null,stack=[],ready=false,dirty=true,paused=false,renderer,scene,camera,world,p,pathTo
let autoScale=1,started=false,t=0,last=0,keys={},drag=null,stick=[0,0],velocity=[0,0],wheel=0
let sound=false,audio,noise,volume,room=null,id='gate',clockVisit=null,stage=0,angleMode=false
let target=null,path=[],approach='',guided=false,delay=0,stuck=0,want=null,aim=null
let hint='',stamp=0,near='',context='',locationKey='',trackKey='',liftKey='',boarding=false
let pointWalk=null,lookLock=0,mode='day',nextFrame=0,stageKey='',walkTime=0
function button(a,label,style='pill clear'){return '<button class="'+style+'" data-action="'+a+'">'+label+'</button>'}
const action=(a,label,on=false)=>button(a,label,'choice'+(on?' on':''))
const initialTitle=document.title
function close(){
 document.title=initialTitle
 if(location.hash)history.replaceState(null,'',location.href.split('#')[0])
 if(menu==='pause')paused=false
 clean?.();clean=null;stack=[];menu='';panel.close();inside.replaceChildren();dirty=true
}
function dialog(key,title,html){
 keys={};velocity=[0,0];stick=[0,0];wheel=0
 if($('objectHint'))$('objectHint').hidden=true
 if(menu&&key!==menu)stack.push(menu)
 document.title=title+' | Vedanth IIT & NEET Academy'
 clean?.();clean=null;menu=key
 $('dialogTitle').textContent=title
 $('back').hidden=!stack.length
 inside.innerHTML=html?'<div class="sheet">'+html+'</div>':''
 if(!panel.open)panel.showModal()
 panel.scrollTop=0;panel.querySelector('[data-action=close]').focus({preventScroll:true})
 icons()
}
function showPage(key){
 if(!Object.hasOwn(pages,key))return
 if(location.hash!=='#'+key)history.replaceState(null,'','#'+key)
 dialog(key,pages[key]);window.info(key,inside)
 if(!ready)inside.querySelectorAll('[data-tour]').forEach(b=>b.hidden=true)
 panel.scrollTop=0
}
window.showPage=showPage
window.addEventListener('hashchange',()=>{if(location.hash)showPage(location.hash.slice(1));else close()})
const list=arr=>'<div class="linklist">'+arr.map(([a,text])=>button(a,text+right,'')).join('')+'</div>'
const schedule=[['5:30 AM','Wake up','hostel',5.5],['7:00 – 7:30 AM','Breakfast','dining',7],['7:30 AM – 1:00 PM','Teaching classes',null,7.5],['1:00 – 2:00 PM','Lunch','dining',13],['2:00 – 5:30 PM','Working session with senior faculty','mentoring',14],['5:30 – 6:30 PM','Snacks and sports','sports',17.5],['7:00 – 8:00 PM','Dinner','dinner',19],['8:00 – 10:00 PM','Working session with associate faculty','study',20]]
function clock(){
 if(!ready)return showPage('hostel')
 dialog('clock','A day at Vedanth','<canvas id="clockFace" width="512" height="512" aria-label="Drag to choose a time, or use the schedule below"></canvas><div class="row" style="justify-content:center;margin-top:20px" id="event"></div>'+list(schedule.map(([time,label],i)=>['time-'+i,'<span><strong>'+time+'</strong><br>'+label+'</span>']))+'<p>Sunday is reserved for revision and examinations.</p>')
 const c=$('clockFace'),dial=new T.Scene(),lens=new T.PerspectiveCamera(35,1,.1,10)
 const gfx=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true})
 gfx.setSize(512,512,false);lens.position.z=3.55
 const face=new T.Group();dial.add(face)
 const light=new T.DirectionalLight(0xfff5de,2.2);light.position.set(-3,4,6);dial.add(light,new T.HemisphereLight(0xfff7f0,0x8995af,1.85))
 const gold=new T.MeshStandardMaterial({color:0xeebf67,metalness:.36,roughness:.34})
 function add(g,m,z){
  const obj=new T.Mesh(g,m);obj.position.z=z;face.add(obj);return obj
 }
 const plate=document.createElement('canvas');plate.width=plate.height=768
 const g=plate.getContext('2d');g.translate(384,384);g.scale(1.5,1.5)
 const grad=g.createRadialGradient(-55,-95,20,0,0,260)
 grad.addColorStop(0,'#274269');grad.addColorStop(1,'#091a33')
 g.fillStyle=grad;g.fillRect(-256,-256,512,512)
 g.fillStyle='#ffdf9c';g.textAlign='center'
 for(let j=1;j<=60;j++){
  const a=j*Math.PI/30
  g.save();g.rotate(a);g.fillRect(-1,-242,j%5?2:4,j%5?10:18);g.restore()
  if(j%5===0){g.font='500 32px Inter';g.fillText(j/5,Math.sin(a)*192,-Math.cos(a)*192+11)}
 }
 g.font='600 22px Georgia';g.fillText('VEDANTH',0,-83)
 const dialMap=new T.CanvasTexture(plate);dialMap.colorSpace=T.SRGBColorSpace
 add(new T.CylinderGeometry(1,.98,.18,96),gold,-.1).rotation.x=Math.PI/2
 add(new T.TorusGeometry(.97,.04,12,96),gold,0)
 add(new T.CircleGeometry(.933,96),new T.MeshBasicMaterial({map:dialMap}),0)
 function hand(len,w,z){const geo=new T.BoxGeometry(w,len,.024);geo.translate(0,len/2-.095,0);return add(geo,gold,z)}
 const short=hand(.55,.047,.036),long=hand(.82,.026,.079)
 add(new T.SphereGeometry(.058,24,12),gold,.099)
 function draw(i){
  let h=schedule[i][3];short.rotation.z=-h*Math.PI/6;long.rotation.z=-h*2*Math.PI
  face.rotation.x=-.16;face.rotation.y=.155*Math.sin(h/3);gfx.render(dial,lens)
  $('event').innerHTML=button('time-'+i,schedule[i][0]+' · '+schedule[i][1]+right,'pill gold');icons()
 }
 clean=()=>{face.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});dialMap.dispose();gfx.dispose();gfx.forceContextLoss()}
 function dragClock(e){
  const b=c.getBoundingClientRect(),a=Math.atan2(e.clientX-b.x-b.width/2,b.y+b.height/2-e.clientY)
  let best=0;for(let j=1;j<8;j++)if(Math.cos(a-schedule[j][3]*Math.PI/6)>Math.cos(a-schedule[best][3]*Math.PI/6))best=j
  draw(best)
 }
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);dragClock(e)};c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))dragClock(e)}
 const index=schedule.findIndex(s=>s[2]===id||!s[2]&&['mpc','bipc'].includes(id))
 draw(clockVisit??(index>=0?index:id==='night'?7:1))
}
let lastZ=0,nextSound=0
function cue(frequency,duration,gain,pan){
 if(!sound||!audio)return
 const now=audio.currentTime,o=audio.createOscillator(),v=audio.createGain(),stereo=audio.createStereoPanner()
 stereo.pan.value=pan
 o.frequency.value=frequency;o.frequency.exponentialRampToValueAtTime(frequency*.66,now+duration)
 v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(gain,now+.012);v.gain.exponentialRampToValueAtTime(.0001,now+duration)
 o.connect(v).connect(stereo).connect(audio.destination);o.start();o.stop(now+duration+.01)
}
function ambience(){
 if(!audio)return
 noise.frequency.setTargetAtTime(room?430:1150,audio.currentTime,.25)
 volume.gain.setTargetAtTime(!sound?0:id==='library'?.012:room?.033:.063,audio.currentTime,.26)
}
function toggleSound(){
 if(!audio){
  audio=new AudioContext();noise=audio.createBiquadFilter();volume=audio.createGain()
  let src=audio.createBufferSource(),b=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate)
  b.getChannelData(0).forEach((_,i,a)=>a[i]=Math.random()*2-1);src.buffer=b;src.loop=true
  noise.type='lowpass';volume.gain.value=0;src.connect(noise).connect(volume).connect(audio.destination);src.start()
  setInterval(()=>{
   if(!sound||room||document.hidden||paused||panel.open)return
   const now=audio.currentTime,o=audio.createOscillator(),v=audio.createGain()
   o.frequency.value=1720+Math.random()*640;o.frequency.exponentialRampToValueAtTime(3050,now+.095)
   v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(.016,now+.04);v.gain.exponentialRampToValueAtTime(.0001,now+.16)
   o.connect(v).connect(audio.destination);o.start();o.stop(now+.2)
  },3500)
 }
 audio.resume();sound=!sound;ambience();$('sound').setAttribute('aria-label',sound?'Mute sound':'Enable sound');$('sound').innerHTML='<i data-icon="'+(sound?'sound':'mute')+'"></i>';icons()
}
const morning=['7:15 AM','1:00 PM','5:30 PM','7:00 PM','10:00 PM']
const sceneNames=['Morning','Afternoon','Golden hour','Evening','Night']
const contextName={sports:'Play a sport',mpc:'Explore the board',bipc:'Explore the board',labs:'Use the lab',library:'Read a book',dining:'Dining at Vedanth',mentoring:'Open mentor notebook',hostel:'Residential life',study:'Daily schedule',seminar:'Start presentation',reception:'Admissions desk'}
const reception={x:0,z:-.69,level:0,title:'Reception'}
const gate={x:0,z:56,level:0,title:'Main gate'}
const playing={x:-24,z:39,level:0,title:'Playground'}
function tip(message,duration=3400){
 $('notice').textContent=message;$('notice').classList.add('on')
 clearTimeout(stamp);stamp=setTimeout(()=>$('notice').classList.remove('on'),duration)
}
function settings(){
 dialog('settings','Explore your way',[
  ['Experience','mode',['student','parent']],['Residential campus','campus',['boys','girls']],['Preferred programme','programme',['mpc','bipc']],['Graphics','quality',['auto','low','medium','high']]
 ].map(([label,prop,opts])=>'<strong>'+label+'</strong><div class="row">'+opts.map(v=>action('set-'+prop+'-'+v,({mpc:'MPC + IIT-JEE',bipc:'BiPC + NEET',boys:'Boys’',girls:'Girls’'})[v]||v[0].toUpperCase()+v.slice(1),v===prefs[prop])).join('')+'</div>').join('')+
 '<strong>Light on campus</strong><div class="row">'+sceneNames.map((s,i)=>action('light-'+i,s,i===stage)).join('')+'</div>'+
 '<strong>Motion & access</strong><div class="row">'+action('reduced','Reduced motion '+(prefs.reduced?'on':'off'),prefs.reduced)+action('page-home','Lightweight guide')+action('controls','Walking controls')+'</div>'+
 '<p>This is an illustrative layout. The two separate residential campuses share the same walkable model. Your choice sets the contact and enquiry preference.</p>')
}
function controls(){dialog('controls','Walking controls',
 '<strong>Look around</strong><p>Drag in any direction. Keep dragging to turn a full circle. Use the left and right arrow keys to turn, or choose Look around for a slow panorama.</p>'+
 '<strong>Walk anywhere</strong><p>Move the joystick or use WASD. Hold Shift to move faster. Scroll to walk forwards and backwards. Tap a clear floor area for a short walk. You can take over a guided walk at any time.</p>'+
 '<strong>Between floors</strong><p>Go up the left staircase, cross at the landing and climb the second flight. Come down the opposite way. Alternatively, step into the lift and select your floor. Doors slide open automatically.</p>'+
 '<strong>Explore</strong><p>Tap the objects in a room or press E to interact. Open the directory with M to follow a walking route. Press Escape to stop walking or close a panel.</p>'+
 '<div class="row">'+action('map','Campus directory',true)+action('pan','Look around')+action('close','Return to campus')+'</div>')
}
function map(){
 if(!ready)return showPage('home')
 dialog('map','Campus directory')
 clean=openPlan(inside,{...p,floors:world.floors,target,route:requestRoute,stop:()=>{close();stop()}})
}
function requestRoute(dest){
 if(!ready)return showPage('home')
 if(world.ride){close();return tip('Choose a destination after the lift stops.')}
 want=dest
 if(dest.level!==p.level&&world.stair===null&&!world.insideLift()){
  dialog('access','How would you like to get there?',
   '<p>'+dest.title+' · '+(dest.level?'Floor '+dest.level:'Ground floor')+'</p><div class="row">'+action('by-stairs','Take the stairs',true)+action('by-lift','Use the lift',true)+'</div><p>The guide walks with you from where you are. Drag to look around, or move the joystick to take over.</p>')
 }else startRoute(dest,world.stair!==null?'stairs':'lift')
}
function guideTo(key){
 if(!ready)return showPage('home')
 const k=key==='dinner'?'dining':key
 let dest=({gate,walk:reception,garden:reception,reception,sports:playing,night:gate,corridor:{x:0,z:-3,level:1,title:'Academic floor'}})[k]
 if(!dest)dest=world.floors.flat().find(v=>v.id===k&&(k!=='study'||v.title==='Study Hall')&&(k!=='mpc'&&k!=='bipc'||!v.variant))
 if(dest)requestRoute({level:dest.level,x:dest.x,z:dest.z,title:dest.title})
}
window.goTour=guideTo
function start(){
 if(started)return
 started=true;app.classList.add('inside')
 $('hero').hidden=$('note').hidden=$('scroll').hidden=true
 $('walker').hidden=$('stick').hidden=false
 $('help').innerHTML=button('pan','360° <span class="wide">Look around</span>')+button('controls','?','circle')
 dirty=true;resize()
}
function stop(){
 target=null;path=[];guided=false;pointWalk=null;angleMode=false;aim=null;stuck=0;velocity=[0,0];wheel=0;trackKey='';dirty=true
 $('track').hidden=true
}
function startRoute(dest,via='lift'){
 close();start();stop();lookLock=0
 target=dest;approach=via;path=pathTo(dest,via)
 if(dest.title==='Reception'&&p.z>0&&dest.z<0){path=path.filter(a=>a.z>0);path.push({x:0,z:-.69})}
 guided=true;delay=0;keys={}
 updateHUD()
}
function selectFloor(n){
 if(!world.travel(n))return
 stop();keys={};cue(798,.45,.045,0);boarding=true
}
function arrive(){
 const d=target;stop()
 if(!d)return
 aim=d.title==='Corridor'||d.z===-3&&d.x===4?{yaw:d.x<0?Math.PI/2:-Math.PI/2,pitch:0}:d.x===-24?{yaw:0,pitch:-.08}:d.z>0?{yaw:0,pitch:.11}:{yaw:0,pitch:d.title==='Reception'?innerWidth<700?.09:.02:0}
 if(world.entry?.id==='hostel')tip('Tap the beds, lamps or wardrobe doors to use them.',4600)
 else if(world.entry?.id==='wash')tip('Tap a basin to run the water.',3500)
 else if(d.title==='Reception')tip('Drag to look around  ·  Walk with the joystick or WASD',4300)
 else if(d.title==='Lift')tip('Select a floor on the lift panel.',4200)
 else tip('You’ve reached '+d.title)
}
function step(dt){
 if(world.ride){velocity=[0,0];return}
 if(boarding){boarding=false;cue(908,.39,.044,0);if(!guided){aim={yaw:Math.PI,pitch:0};tip('Doors open · Walk out into '+world.levels[p.level])}}
 if(angleMode&&!drag)p.yaw+=dt*.235
 if(aim&&!drag){
  const a=yawDiff(p.yaw,aim.yaw),b=aim.pitch-p.pitch
  p.yaw+=a*Math.min(1,dt*5.8);p.pitch+=b*Math.min(1,dt*5.8)
  if(Math.abs(a)+Math.abs(b)<.007)aim=null
  dirty=true
 }
 let dx=0,dz=0
 const waypoint=guided?path[0]:pointWalk
 if(waypoint){
  const ax=waypoint.x-p.x,az=waypoint.z-p.z,dist=Math.hypot(ax,az)
  if(dist<.115){
   if(pointWalk){pointWalk=null;return}
   if(waypoint.lift!==undefined&&p.level!==waypoint.lift){
    if(world.travel(waypoint.lift)){boarding=true;cue(750,.38,.043,0)}
    return
   }
   path.shift();if(!path.length)arrive();return
  }
  const a=Math.atan2(ax,-az),d=yawDiff(p.yaw,a)
  const focus=guided&&!drag&&performance.now()>lookLock
  if(focus){
   p.yaw+=d*Math.min(1,dt*5)
   const desired=waypoint.stair?(waypoint.stair>0?.12:-.36):p.z>13?.22:p.z>6?.09:0
   p.pitch+=(desired-p.pitch)*Math.min(1,dt*3.6)
  }
  const speed=(waypoint.stair?3.55:world.entry||pointWalk?3.8:p.z>7?8.3:5.4)*(prefs.reduced?.65:1)
  const stride=focus&&Math.abs(d)>1.13?0:Math.min(dist,dt*speed*clamp(dist*.86,.43,1))
  dx=ax/dist*stride;dz=az/dist*stride
 }else{
  const lateral=stick[0]+Number(!!keys.d)-Number(!!keys.a)
  const toward=stick[1]+Number(!!keys.w)-Number(!!keys.s)+clamp(wheel,-1,1)
  wheel*=Math.exp(-5*dt);if(Math.abs(wheel)<.025)wheel=0
  const a=p.yaw,scale=(keys.shift?6:3.45)/Math.max(1,Math.hypot(lateral,toward))
  const vx=(lateral*Math.cos(a)+toward*Math.sin(a))*scale,vz=(lateral*Math.sin(a)-toward*Math.cos(a))*scale
  velocity[0]+=(vx-velocity[0])*Math.min(1,dt*14);velocity[1]+=(vz-velocity[1])*Math.min(1,dt*14)
  if(Math.abs(velocity[0])+Math.abs(velocity[1])<.012)velocity=[0,0]
  dx=velocity[0]*dt;dz=velocity[1]*dt
 }
 if(keys.left||keys.right){p.yaw+=((keys.right?1:0)-(keys.left?1:0))*dt*1.83;dirty=true}
 if(waypoint||angleMode||aim)dirty=true
 if(!dx&&!dz)return
 const travel=world.shift(dx,dz)
 if(waypoint&&travel<.001)stuck+=dt
 else stuck=0
 if(stuck>1.2){stop();tip('Path blocked. Walk around the obstacle or choose another route.')}
 if(travel){dirty=true;walkTime+=travel;if(walkTime>.94){walkTime=0;cue(111,.097,.028,-.12)}}
}

function updateHUD(){
 const loc=world.location(),entry=world.entry
 const key=[loc,p.level,stage,clockVisit,started].join('/')
 if(key!==locationKey){
  locationKey=key
  room=p.z<0;id=entry?.id||(loc==='Playground'?'sports':loc==='Reception'?'reception':'')
  $('where').textContent=loc
  $('floor').textContent=world.ride?'↕':p.z>0?'◎':p.level||'G'
  const time=clockVisit===null?morning[stage]:['5:30 AM','7:00 AM','7:30 AM','1:00 PM','2:00 PM','5:30 PM','7:00 PM','8:00 PM'][clockVisit]
  $('time').innerHTML='<i data-icon="'+(stage>2?'moon':'sun')+'"></i><strong>'+time+'</strong><small>'+(started?'Daily routine':'Main Gate')+'</small>'
  ambience();icons()
 }
 if(!started)return
 let labels='',state=[world.ride?.to,world.insideLift(),p.level,Math.round(world.car),guided].join(':')
 if(liftKey!==state){
  liftKey=state
  $('carpanel').hidden=!world.insideLift()
  if(world.insideLift()){
   if(world.ride)labels='<strong>Lift &nbsp; '+(Math.round(world.car)||'G')+' &nbsp; '+(world.ride.from<world.ride.to?'↑':'↓')+' &nbsp; '+world.levels[world.ride.to]+'</strong>'
   else if(!guided)labels='<details><summary>Floors</summary><div>'+world.levels.map((name,i)=>'<button data-action="floor-'+i+'" '+(i===p.level?'disabled':'')+'><b>'+(i||'G')+'</b>'+name+'</button>').reverse().join('')+'</div></details>'+button('exitlift','Walk out','exit')
   $('carpanel').hidden=!labels
   $('carpanel').innerHTML=labels
  }
 }
 const signature=[guided,target?.title,approach,angleMode].join('/')
 if(trackKey!==signature){
  trackKey=signature
  $('track').hidden=!guided&&!angleMode
  $('track').innerHTML=(angleMode?'360° panorama':'Walking to '+(target?.title||''))+' '+button('stop','Stop','halt')
 }
 const kind=world.insideLift()||guided||world.ride?'':entry?entry.id:loc==='Reception'?'lobby':id==='sports'?'sports':world.stair!==null?'stairs':''
 const nearKey=kind+'-'+entry?.temp+'-'+prefs.mode
 if(nearKey!==near){
  near=nearKey
  let html=''
  if(kind==='lobby')html=button('page-reception','Reception desk')+button('map','Find a room '+right,'pill gold')
  else if(kind==='stairs')html='<span>Follow the steps around the landing</span>'
  else if(kind==='sports')html=button('primary','Play a sport','pill gold')
  else if(entry&&kind){
   if(contextName[kind])html+=button('primary',contextName[kind],'pill gold')
   if(kind==='mpc'||kind==='bipc')html+=button('page-'+kind,prefs.mode==='parent'?'Parent guide':'Programme')
   if(kind!=='wash')html+=button('ac','❄ &nbsp; AC '+(entry.temp===null?'off':entry.temp+'°C'))
   html+=button('exitroom','Exit room')
  }
  $('nearby').innerHTML=html;icons()
 }
}
function setStage(n){stage=n;world.setLight(n);renderer.shadowMap.needsUpdate=true;dirty=true}
function primary(){
 if(!ready)return
 const r=world.entry
 if(['mpc','bipc','labs','sports'].includes(id)){
  dialog('demo',id==='sports'?'Playground • Illustrative activities':r.title)
  clean=startDemo(id,inside)
  if(id==='labs')inside.querySelectorAll('.vd-tabs button')[r.variant]?.click()
 }else if(id==='study')clock()
 else if(id==='reception'&&r)showPage('admissions')
 else if(pages[id])showPage(id)
 else if(!started)startRoute(reception)
 else map()
}
function ac(){
 const r=world.entry
 if(!r)return
 dialog('ac','Air conditioning','<strong>'+r.title+'</strong><p>Try the room controls. The temperature changes on the wall displays in the virtual room.</p><div class="row">'+[18,20,22,23,24,26].map(n=>action('temp-'+n,n+'°C',n===r.temp)).join('')+action('temp-off','Off',r.temp===null)+'</div>')
}
function interact(hit){
 const r=world.entry
 if(hit.action==='floor')return selectFloor(hit.floor)
 if(hit.action==='academics')return guideTo('corridor')
 if(hit.action==='dining'||hit.action==='hostel')return guideTo(hit.action)
 if(hit.action==='reception')return showPage('reception')
 if(hit.action==='ac')return ac()
 if(hit.action==='wardrobe'){tip(r.model.toggleWardrobe(hit.object)?'Wardrobe open':'Wardrobe closed');dirty=true;return}
 if(hit.action==='desk'){tip(r.model.toggleLamp(hit.object)?'Reading lamp on':'Reading lamp off');dirty=true;return}
 if(hit.action==='bed'||hit.action==='tap'){
  const on=r.model.toggleObject(hit.object);animateTo=performance.now()+(hit.action==='tap'?4800:900);dirty=true
  return tip(hit.action==='tap'?(on?'Tap running':'Tap turned off'):(on?'Blanket folded':'Blanket spread'),1500)
 }
 primary()
}
function dispatch(a){
 if(a.startsWith('page-'))return showPage(a.slice(5))
 if(a.startsWith('floor-'))return selectFloor(+a.slice(6))
 if(a.startsWith('by-'))return startRoute(want,a.slice(3))
 if(a.startsWith('time-')){
  const i=clockVisit=+a.slice(5);setStage([0,0,0,1,1,2,3,3][i])
  return guideTo(schedule[i][2]||prefs.programme)
 }
 if(a.startsWith('light-')){clockVisit=null;setStage(+a.slice(6));close();tip(sceneNames[stage]+' lighting');return}
 if(a.startsWith('set-')){const [,prop,v]=a.split('-');prefs[prop]=v;window.applyPrefs();return settings()}
 if(a.startsWith('temp-')){
  const v=a.slice(5),r=world.entry;r.temp=v==='off'?null:Number(v)
  r.model.setAC(r.temp);close();tip(r.temp?'AC set to '+r.temp+'°C':'AC switched off');return
 }
 switch(a){
 case 'menu':return dialog('menu','Explore Vedanth',list([['map','Campus directory'],['controls','Walking controls'],['gate','Walk to the gate'],['next','Walk to reception'],['pan','360° panorama'],['clock','Daily schedule'],...['about','programmes','life','admissions','career','blog','faq','contact','apply','visit','home'].map(k=>['page-'+k,pages[k]]),['settings','Tour settings']]))
 case 'controls':return controls()
 case 'stop':stop();return
 case 'pan':close();start();stop();angleMode=true;return
 case 'map':return map()
 case 'clock':return clock()
 case 'settings':return settings()
 case 'reduced':prefs.reduced=!prefs.reduced;window.applyPrefs();return settings()
 case 'sound':return toggleSound()
 case 'gate':if(!started){close();return}return requestRoute(gate)
 case 'next':return requestRoute(reception)
 case 'exitlift':return startRoute({level:p.level,x:4,z:-3,title:world.levels[p.level]})
 case 'exitroom':if(world.entry)return startRoute({level:p.level,x:world.entry.x,z:-3,title:'Corridor'});return
 case 'close':return close()
 case 'retry':return location.reload()
 case 'ac':return ac()
 case 'primary':case 'demo':return primary()
 }
}
$('back').onclick=()=>{const a=stack.pop();menu='';dispatch(pages[a]?'page-'+a:a)}
// Chrome can suppress a synthetic click just after a tour swipe. Handle taps on
// the fixed tour controls here, leaving links, forms and scrolling panels native.
let tapStart
app.addEventListener('touchstart',e=>{
 const point=e.touches[0],button=e.target.closest('button')
 tapStart=button&&e.touches.length===1?{button,x:point.clientX,y:point.clientY}:null
},{passive:true})
app.addEventListener('touchend',e=>{
 const start=tapStart,point=e.changedTouches[0]
 tapStart=null
 if(!start||!e.cancelable||!start.button.isConnected||Math.hypot(start.x-point.clientX,start.y-point.clientY)>12)return
 e.preventDefault()
 start.button.click()
},{passive:false})
document.addEventListener('click',e=>{
 if(e.target.closest('.vi-guide'))return
 const b=e.target.closest('button')
 if(b?.dataset.action)dispatch(b.dataset.action)
 else if(b?.dataset.page)showPage(b.dataset.page)
 else if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
})
panel.oncancel=e=>{e.preventDefault();close()}

function resize(){
 if(!renderer)return
 const a=innerWidth/innerHeight
 camera.aspect=a
 const q={low:.65,medium:1,high:1.55,auto:autoScale}[prefs.quality]
 renderer.setPixelRatio(Math.min(devicePixelRatio,q,2160/innerWidth))
 renderer.setSize(innerWidth,innerHeight,false)
 renderer.shadowMap.enabled=prefs.quality!=='low';renderer.shadowMap.needsUpdate=true
 if(!started&&p)p.z=48+10.65+Math.max(0,1.46-a)*10.1
 dirty=true
}
window.applyPrefs=()=>{save('prefs',JSON.stringify(prefs));document.body.classList.toggle('reduced',prefs.reduced);resize()}
function aimCamera(){
 const a=camera.aspect,k=started?clamp((54-p.z)/29):0
 const start=clamp(56+Math.max(0,1.46-a)*26,48,83)
 const inside=clamp(68+Math.max(0,1.44-a)*35,68,104)
 camera.fov=start*(1-k)+inside*k
 camera.updateProjectionMatrix()
 camera.position.set(p.x,1.65+p.y,p.z)
 camera.rotation.set(p.pitch,-p.yaw,0,'YXZ')
}
let lastShadow='',count=0,slow=0,animateTo=0
function frame(now){
 requestAnimationFrame(frame)
 const dt=clamp((now-last)*.001,.001,.093);last=now
 if(!ready||panel.open||document.hidden)return
 if(!prefs.reduced)t+=dt
 if(started)step(dt)
 const anim=world.tick(dt,t)
 updateHUD()
 const shade=world.indoor+'-'+Math.round(world.opening*8)
 if(shade!==lastShadow){lastShadow=shade;renderer.shadowMap.needsUpdate=true;dirty=true}
 if(now>animateTo&&!dirty&&!anim&&!world.ride&&(prefs.reduced||world.indoor&&id!=='seminar'||now<nextFrame))return
 dirty=false;nextFrame=now+32
 aimCamera()
 renderer.render(scene,camera)
 if(prefs.quality==='auto'&&count++<62&&dt>.047&&++slow===22){autoScale=.75;resize()}
}
async function init(){
 const meter=loader.querySelector('progress')
 try{
  if(!T)throw Error('3D engine unavailable')
  await $('crest').decode();window.crest=$('crest')
  meter.value=1
  scene=new T.Scene();camera=new T.PerspectiveCamera(53,1,.044,235)
  renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
  resize();meter.value=2
  await new Promise(r=>requestAnimationFrame(r))
  world=makeCampus(scene,camera);p=world.pos;pathTo=makeRoutes(world)
  resize();setStage(0);meter.value=3
  aimCamera();world.tick(.01,0)
  renderer.render(scene,camera);meter.value=4
  ready=true;loader.hidden=true;requestAnimationFrame(frame)
  $('scroll').innerHTML='<i data-icon="mouse"></i><span>Scroll or walk to begin</span>';icons()
  if(location.hash)showPage(location.hash.slice(1))
 }catch(e){console.warn(e);fallback()}
}
function fallback(){
 ready=false;loader.hidden=false
 $('loadlabel').innerHTML='3D is unavailable on this device. '+button('retry','Retry')
 loader.querySelector('progress').hidden=true;showPage(Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'home')
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
window.addEventListener('resize',resize)
function takeOver(){
 if(!ready||world.ride)return
 objectHint.hidden=true;start()
 if(guided||angleMode||aim||pointWalk)stop()
 dirty=true
}
function rayAt(x,y){
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),camera)
 return ray
}
function tap(e){
 if(!started)return startRoute(reception)
 if(world.ride)return
 const ray=rayAt(e.clientX,e.clientY),hit=world.pick(ray)
 if(hit)return interact(hit)
 if(world.stair!==null||world.insideLift()&&ray.ray.direction.z<0)return
 if(!world.entry&&p.z<.5&&p.z>-7.6&&ray.ray.direction.z<-.01){
  const v=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),8),new T.Vector3())
  if(v&&v.distanceTo(camera.position)<17&&v.y>=p.y&&v.y<p.y+4.4){
   if(Math.abs(v.x-4)<1.9)return startRoute({level:p.level,x:4,z:-10.03,title:'Lift'})
   if(v.x< -1.64&&v.x> -7.14){
    const l=p.level===4||p.level>0&&v.x> -4.25?p.level-1:p.level+1
    return startRoute({level:l,x:0,z:-2.6,title:world.levels[l]},'stairs')
   }
   const r=world.floors[p.level].find(r=>Math.abs(r.x-v.x)<1.58)
   if(r)return requestRoute({level:p.level,x:r.x,z:-11,title:r.title})
  }
 }
 const pt=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-p.y),new T.Vector3())
 if(pt&&Math.hypot(pt.x-p.x,pt.z-p.z)<18){takeOver();pointWalk={x:pt.x,z:pt.z}}
}
canvas.onpointerdown=e=>{
 objectHint.hidden=true
 if(!ready||drag)return
 drag={x:e.clientX,y:e.clientY,a:p.yaw,b:p.pitch,id:e.pointerId}
 canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(!drag&&ready&&!world.ride&&e.pointerType==='mouse'){
  const hit=world.pick(rayAt(e.clientX,e.clientY))
  canvas.style.cursor=hit?'pointer':'grab'
  const text=hit&&({academics:'Academic floor',dining:'Walk to dining hall',hostel:'Walk to hostel',floor:'Select floor',tap:'Run water',bed:'Fold or spread blanket',ac:'Adjust AC',wardrobe:'Slide wardrobe',desk:'Reading lamp',primary:contextName[id],reception:'Reception desk'})[hit.action]
  const over=$('objectHint')
  if(!over)return
  over.hidden=!text;over.textContent=text||'';over.style.left=Math.min(innerWidth-177,e.clientX+15)+'px';over.style.top=Math.max(8,e.clientY-40)+'px'
 }
 if(!drag||e.pointerId!==drag.id)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.abs(dx)+Math.abs(dy)<4)return
 if(!started&&e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx))return
 const coeff=e.pointerType==='touch'?.008:.0048
 p.yaw=drag.a-dx*coeff;p.pitch=clamp(drag.b+dy*coeff,-1.42,1.42)
 aim=null;angleMode=false;lookLock=performance.now()+1550;dirty=true
}
canvas.onpointerup=e=>{
 if(!drag||e.pointerId!==drag.id)return
 const dy=e.clientY-drag.y,dx=e.clientX-drag.x;drag=null
 if(!started&&e.pointerType==='touch'&&dy<-36)return startRoute(reception)
 if(Math.hypot(dx,dy)<6)tap(e)
}
canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null}
const objectHint=document.createElement('div')
objectHint.id='objectHint';objectHint.hidden=true;app.append(objectHint)
canvas.onpointerleave=()=>objectHint.hidden=true
const joystick=$('stick')
joystick.onpointerdown=e=>{takeOver();joystick.setPointerCapture(e.pointerId);joystick.onpointermove(e)}
joystick.onpointermove=e=>{
 if(!joystick.hasPointerCapture(e.pointerId))return
 const b=joystick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
 const dist=Math.max(29,Math.hypot(x,y))
 stick=[x/dist,-y/dist]
 joystick.lastElementChild.style.transform='translate('+stick[0]*28+'px,'+stick[1]*-28+'px)'
}
joystick.onlostpointercapture=()=>{stick=[0,0];joystick.lastElementChild.style.transform=''}
app.onwheel=e=>{
 if(!ready||panel.open||e.ctrlKey||!e.deltaY)return
 takeOver();wheel=clamp(wheel+e.deltaY*.019,-3,3)
}
const key=e=>({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'left',ArrowRight:'right'})[e.key]||e.key.toLowerCase()
window.addEventListener('keydown',e=>{
 if(!ready||panel.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 const k=key(e)
 if((k==='enter'||k===' ')&&document.activeElement.tagName==='BUTTON')return
 if(world.insideLift()&&/^[01234]$/.test(k)){selectFloor(+k);return}
 if(['w','a','s','d','left','right','shift'].includes(k)){takeOver();keys[k]=true}
 else if(k==='m')map()
 else if(k==='e'||k==='enter'){
  const hit=world.pick(rayAt(innerWidth/2,innerHeight/2))
  if(hit)interact(hit);else primary()
 }else if(k==='escape')stop()
 else if(k==='?')controls()
 else return
 e.preventDefault()
})
window.addEventListener('keyup',e=>delete keys[key(e)])
window.addEventListener('blur',()=>{keys={};stick=[0,0]})
document.addEventListener('visibilitychange',()=>{if(audio&&sound){if(document.hidden)audio.suspend();else audio.resume()}})
document.body.classList.toggle('reduced',prefs.reduced)
init()
})()


