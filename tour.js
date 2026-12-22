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
const places={
 gate:['Main Gate','7:00 AM',0],walk:['Campus Walkway','7:15 AM',0,'Two years. One focused journey.','Campus life','life'],
 garden:['Academic Block','7:20 AM',0,'A campus built for focus.','About Vedanth','about'],
 reception:['Reception','7:25 AM',0,'Welcome to Vedanth','Reception desk','reception'],
 corridor:['Academic Corridor','7:30 AM',0,'Choose a classroom','MPC • IIT-JEE','mpc'],
 mpc:['MPC Classroom','7:30 AM',0,'MPC with IIT-JEE','Explore the board','demo'],
 bipc:['BiPC Classroom','7:30 AM',0,'BiPC with NEET','Explore the board','demo'],
 labs:['Science & Computer Labs','10:30 AM',1,'Learning goes beyond the textbook.','Try a lab','demo'],
 library:['Library','12:15 PM',1,'Every question deserves an answer.','Browse books','library'],
 dining:['Dining Hall','1:00 PM',1,'Comfort beyond the classroom.','Dining at Vedanth','dining'],
 mentoring:['Mentoring Centre','2:00 PM',1,'Time to work through questions.','Open notebook','mentoring'],
 seminar:['Conceptual Seminar Hall','4:30 PM',1,'Where perfection meets excellence.','Use the podium','seminar'],
 hostel:['Illustrative Residential Interior','5:15 PM',2,'A place to study and rest.','Residential life','hostel'],
 sports:['Illustrative Playground','5:30 PM',2,'Growth continues beyond the classroom.','Play a sport','demo'],
 dinner:['Evening Dining','7:00 PM',3,'Dinner on campus','Dining at Vedanth','dining'],
 study:['Supervised Study','8:00 PM',3,'Evening study with associate faculty','Daily timetable','clock'],
 night:['Central Garden','10:00 PM',4,'Now imagine your next two years here.','Apply Now','apply']}
const ids=Object.keys(places),outside=['gate','walk','garden','sports','night'],get=k=>{try{return localStorage.getItem('vedanth.'+k)}catch{}},save=(k,v)=>{try{localStorage.setItem('vedanth.'+k,v)}catch{}}
const prefs=window.prefs={campus:'boys',programme:'mpc',mode:'student',quality:'auto',reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,...JSON.parse(get('prefs')||'{}')}
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),smooth=n=>n*n*(3-2*n),mix=(a,b,t)=>a+(b-a)*t
let renderer,scene,camera,grounds,ready=false,room=null,id='gate',lighting=null,autoScale=1,paused=false,free=false,hidden=false,complete=get('done')==='yes'
let yaw=0,pitch=0,open=0,door=0,entry=1,pose=[],motion=null,view='',dirty=true,t=0,then=0,elapsed=0,menu='',clean,stack=[],progress=get('last')
let sound=false,audio,noise,volume,wheelTime=0,drag,stick=[0,0],keys={},velocity=[0,0]
const cache=new Map()
let clockVisit=null,nearby=''
// Use the same landscape for the views from both sides of the rooms.
// The local room origin stays at (0,0,0) so that viewpoint and collision coordinates coincide.
function stageWorld(inRoom){
 const world=grounds.world
 world.visible=true
 world.rotation.y=inRoom?Math.PI/2:0
 const level=({mpc:5,bipc:5,corridor:5,labs:9,library:13,study:17,hostel:6})[id]||3
 world.position.set(inRoom?21:0,inRoom?-level:0,0)
}
function nearbyLink(){
 let key='',label=''
 if(free){
  const [x,,z]=pose
  if(!room){
   if(z<-35&&Math.abs(x)<9){key='reception';label='Enter reception'}
   else if(z<-26&&x>32){key='dining';label='Visit the dining hall'}
   else if(z<-22&&x<-32){key='seminar';label='Enter the conceptual seminar hall'}
   else if(x>30){key='hostel';label='Visit the illustrative residence'}
   else if(x<-14&&z>-21){key='sports';label='Play a sport'}
   else if(z>-4){key='gate';label='Return to the gate'}
  }else if(z>7.3){key=['mpc','bipc'].includes(id)?'corridor':route()[route().indexOf(id)-1];label='Exit to '+places[key][0]}
  else if(id==='corridor'&&z<.9){key=x>0?'bipc':'mpc';label='Enter '+places[key][0]}
  else if(z<1.8){key='primary';label=places[id][4]}
 }
 const a=key==='primary'||key===id?'primary':'go-'+key
 if(nearby!==a){nearby=a;$('nearby').innerHTML=key?button(a,label,'pill gold'):''}
}
function exterior(key){
 const a=innerWidth/innerHeight
 switch(key){
 case 'gate':return [0,1.65,11.15+Math.max(0,1.46-a)*10.1,0,.053]
 case 'walk':return [0,1.65,-8,0,.24]
 case 'garden':return [7.25,1.65,-21,-.301,.451]
 case 'sports':return [-24,1.65,-2,.28,.095]
 case 'night':return [-5,1.65,-15,.14,.39]
 default:return [0,1.65,6.8,0,0]
 }}
function look(v){return [...v.slice(0,3),Math.atan2(v[3]-v[0],v[2]-v[5]),Math.atan2(v[4]-v[1],Math.hypot(v[3]-v[0],v[5]-v[2]))]}
function resize(){
 if(!renderer)return
 let a=innerWidth/innerHeight
 camera.aspect=a;camera.fov=clamp(53+Math.max(0,1.46-a)*26,48,83);camera.updateProjectionMatrix()
 const q={low:.64,medium:1,high:1.65,auto:autoScale}[prefs.quality]
 renderer.setPixelRatio(Math.min(devicePixelRatio,q,2200/innerWidth));renderer.setSize(innerWidth,innerHeight,false)
 renderer.shadowMap.enabled=prefs.quality!=='low';renderer.shadowMap.needsUpdate=true
 if(id==='gate'&&!motion&&!free)pose=exterior(id)
 dirty=true
}
function light(){
 if(!grounds)return
 grounds.lighting(clockVisit===null?(lighting??places[id][2]):0,!!room);renderer.shadowMap.needsUpdate=true;dirty=true
}
window.applyPrefs=()=>{save('prefs',JSON.stringify(prefs));document.body.classList.toggle('reduced',prefs.reduced);resize();ui()}
function button(a,label,style='pill clear'){return '<button class="'+style+'" data-action="'+a+'">'+label+'</button>'}
const right='<i data-icon="right"></i>'
function route(){
 const seq=ids.slice()
 if(prefs.programme==='bipc')seq.splice(5,2,'bipc','mpc')
 return seq
}
function ui(){
 const first=id==='gate'&&!free,last=id==='night',d=places[id]
 nearbyLink()
 document.querySelector('nav .current')?.classList.remove('current')
 if(first)document.querySelector('.bar nav button').classList.add('current')
 app.classList.toggle('inside',!first)
 $('hero').hidden=!first;$('chapter').hidden=first||hidden;$('tourbar').hidden=first
 $('note').hidden=!first;$('stick').hidden=!free||!(navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches)
 $('scroll').hidden=last||free
 $('scroll').innerHTML=first?'<i data-icon="mouse"></i><span>'+(innerWidth<=700?'Swipe up':'Scroll')+' to begin your journey</span>':'<i data-icon="mouse"></i><span>Scroll to move · Drag to look</span>'
 $('time').innerHTML='<i data-icon="'+(d[2]>=3?'moon':'sun')+'"></i><strong>'+(clockVisit===null?d[1]:clockVisit===0?'5:30 AM':'7:00 AM')+'</strong><small>'+(clockVisit===null?d[0]:schedule[clockVisit][1])+'</small><b style="--progress:'+((route().indexOf(id)+1)*100/ids.length)+'%"></b>'
 $('tourbar').innerHTML=button('prev','<i data-icon="left"></i> Back')+button('free',free?'Guided tour':'Free walk')+button('hide',hidden?'Show details':'Hide details')+button(last?'gate':'skip',last?'Replay':'Skip tour')
 let controls=''
 if(last)controls=button('primary','Apply Now','pill gold')+button('page-visit','Book a Campus Visit')+button('page-programmes','Explore Programmes')+button('gate','Replay Tour')+button('aerial','Aerial View')
 else if(id==='corridor')controls=button('mpc','Enter MPC','pill gold')+button('bipc','Enter BiPC','pill gold')+button('page-programmes','Compare programmes')
 else if(free&&id==='gate')controls=button('next','Enter Campus','pill gold')
 else if(!first){
  let label=id==='garden'?'Enter building':id==='reception'?'Academic floor':id==='study'?'Finish tour':'Continue'
  controls=button('primary',d[4],'pill gold')
  if(room)controls+=button('views','Viewpoints')
  if(['mpc','bipc'].includes(id))controls+=button('corridor','Corridor')
  if(id==='hostel')controls+=button('campus',prefs.campus==='girls'?'Girls’ campus':'Boys’ campus')
  if(id==='walk')controls+=button('page-programmes','Programmes')
  controls+=button('next',label+right)
 }
 let intro=last?'You have experienced a day at Vedanth':room&&view?view:d[0]
 if(prefs.mode==='parent'&&['mpc','bipc','sports','study'].includes(id))controls=button('page-'+(id==='sports'?'life':id==='study'?'mentoring':id),'Parent guide')+controls
 $('chapter').innerHTML='<div class="overline">'+intro+'</div><h2>'+(clockVisit===null?d[3]||'Main gate':clockVisit===0?'Wake up on campus.':'Breakfast in the dining hall.')+'</h2><div class="ctas">'+controls+'</div>'
 icons()
}
function setRoom(name){
 if(room)scene.remove(room.group)
 room=null
 if(outside.includes(name))return
 const key=name==='dinner'?'dining':name
 if(!cache.has(key)){
  if(cache.size>=3){
   const [old,data]=cache.entries().next().value
   data.group.traverse(m=>{if(m.isInstancedMesh)m.dispose();m.geometry?.dispose();if(m.material){m.material.map?.dispose();m.material.dispose()}})
   cache.delete(old)
  }
  cache.set(key,buildRoom(key))
 }
 room=cache.get(key)
 // Stage interiors separately so that exterior walls never intersect the furnished space.
 room.group.position.set(0,0,0);scene.add(room.group)
}
function mount(key){
 id=key;clockVisit=null;setRoom(id);stageWorld(!!room)
 view='';yaw=pitch=0;entry=1;door=0;open=id==='gate'?0:1;pose=exterior(id)
 if(id==='night'){save('done','yes');complete=true}
 if(id!=='gate'){progress=id;save('last',id)}
 light();ui();ambience()
}
function move(duration,fn,finish){
 if(prefs.reduced){fn(1);finish?.();dirty=true;return}
 motion={duration,fn,finish,time:0};app.classList.add('moving');dirty=true
}
function finishMove(){
 if(!motion)return
 const m=motion;motion=null;m.fn(1);app.classList.remove('moving');m.finish?.();$('fade').style.opacity='0';dirty=true
}
function interpolate(a,b,k){
 return a.map((v,i)=>mix(v,i===3?v+Math.atan2(Math.sin(b[i]-v),Math.cos(b[i]-v)):b[i],k))
}
function jump(key,guide=false){
 if(!ids.includes(key))return
 close()
 if(!ready){showPage('home');return}
 while(motion)finishMove()
 paused=free=hidden=false;velocity=[0,0];keys={}
 const a=pose.slice(),b=exterior(key),old=id
 a[3]+=yaw;a[4]+=pitch;yaw=pitch=0
 const pair=old+'-'+key
 if(guide&&pair==='study-night'){
  let changed=false
  move(4200,k=>{
   if(k<.16){$('fade').style.opacity=smooth(k/.16);return}
   if(!changed){mount('night');changed=true}
   const f=smooth(clamp((k-.16)/.84))
   $('fade').style.opacity=1-smooth(clamp((k-.16)/.11))
   pose=interpolate([0,1.65,-41.6,0,.08],b,f)
   pose[0]*=f;pose[4]+=.18*Math.sin(f*Math.PI)
  })
 }else if(guide&&['gate-walk','walk-gate','walk-garden','garden-walk','garden-reception'].includes(pair)){
  const entering=key==='reception',gate=pair.includes('gate')
  if(gate)cue(194,.6,.034,.2)
  if(entering)b.splice(0,5,0,1.65,-47.56,0,0)
  move(gate?3400:entering?3750:2500,k=>{
   const f=smooth(k)
   pose=interpolate(a,b,f)
   if(gate){open=smooth(clamp(((old==='gate'?k:1-k)-.02)*2.5));renderer.shadowMap.needsUpdate=true}
   if(pair==='walk-garden'||pair==='garden-walk'){
    const r=key==='garden'?f:1-f
    pose[0]=7.25*smooth(clamp((r-.5)*2));pose[2]=-8-13*smooth(clamp(r*1.44))
   }
   if(entering){
    pose[0]=a[0]*(1-smooth(clamp(k*2.8)))
    pose[2]=mix(-21,-47.54,smooth(clamp((k-.19)/.81)))
    pose[3]=a[3]*(1-smooth(clamp(k*2.8)))
    pose[4]+=.23*Math.sin(2*Math.PI*k)*Math.max(0,1-k*1.22);door=smooth(clamp((k-.56)*4));$('fade').style.opacity=smooth(clamp((k-.88)*8.4))}
   if(key==='garden')pose[4]+=.085*Math.sin(f*Math.PI)
  },()=>{mount(key);if(entering)enter()})
 }else{
  let changed=false
  move(guide?680:350,k=>{
   $('fade').style.opacity=Math.sin(Math.PI*k)
   if(k>=.5&&!changed){mount(key);changed=true;entry=guide&&room?0:1;if(!entry)pose=[0,1.65,11,0,0]}
  },()=>{if(guide&&room)enter()})
 }
}
function enter(){cue(260,.48,.028,-.2);move(1520,k=>{entry=k;pose=[0,1.65,mix(11,6.8,smooth(k)),0,0]})}
window.goTour=key=>jump(key)
function step(n){
 if(motion||paused||!ready)return
 const key=route()[route().indexOf(id)+n]
 if(key)jump(key,true)
 else if(n<0)jump('gate')
}
function viewpoint(v){
 close();free=false;hidden=false;view=v
 const b=v==='Aerial view'?[-19,38,33,.254,-.56]:v?look(room.views[v]):exterior(id)
 const a=pose.slice();a[3]+=yaw;a[4]+=pitch;pitch=yaw=0
 if(id==='night')move(4100,k=>{pose=interpolate(a,b,smooth(k))},ui)
 else move(520,k=>{$('fade').style.opacity=Math.sin(k*Math.PI);if(k>=.5)pose=b},ui)
}
let samples=0,period=0
function frame(now){
 const delta=Math.min(150,now-(then||now));then=now
 requestAnimationFrame(frame)
 if(!ready||panel.open||paused||document.hidden)return
 if(!prefs.reduced)t+=delta*.001
 if(sound&&now>nextSound){
  if((free&&Math.hypot(...velocity)>.3)||motion&&Math.abs(pose[2]-lastZ)>.04){
   cue(122,.115,.045,.015);nextSound=now+465
  }else if(id==='dinner'||id==='dining'){
   cue(1280+Math.random()*500,.14,.008,Math.random()-.5);nextSound=now+1200+Math.random()*2200
  }
  lastZ=pose[2]
 }
 if(motion){
  motion.time+=delta
  if(motion.time>=motion.duration)finishMove()
  else motion.fn(motion.time/motion.duration)
 }
 if(free&&!motion){walk(Math.min(.06,delta*.001));nearbyLink()}
 if(!dirty&&!motion&&(!free||(!velocity[0]&&!velocity[1]))&&(prefs.reduced||room&&id!=='seminar'||now-elapsed<32))return
 elapsed=now;dirty=false
 camera.position.set(...pose.slice(0,3));camera.rotation.set(pose[4]+pitch,-pose[3]-yaw,0,'YXZ')
 grounds.update(t,open,door,camera);room?.update(t,entry)
 renderer.render(scene,camera)
 if(prefs.quality==='auto'&&!room&&samples<55){
  samples++;period+=delta
  if(samples===55&&period>1925){autoScale=.74;resize()}
 }
}
async function init(){
 ui();document.body.classList.toggle('reduced',prefs.reduced)
 const meter=loader.querySelector('progress')
 try{
  if(!T)throw Error('3D engine unavailable')
  await $('crest').decode()
  window.crest=$('crest')
  meter.value=1
  scene=new T.Scene();camera=new T.PerspectiveCamera(53,1,.052,235)
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
  resize();meter.value=2
  await new Promise(r=>requestAnimationFrame(r))
  grounds=buildGrounds(scene)
  meter.value=3;mount('gate')
  camera.position.set(...pose.slice(0,3));camera.rotation.x=pose[4];grounds.update(0,0,0,camera)
  renderer.render(scene,camera);meter.value=4
  ready=true;loader.hidden=true;requestAnimationFrame(frame)
  if(location.hash)showPage(location.hash.slice(1))
 }catch(e){console.warn(e);fallback()}
}
function fallback(){
 ready=false;loader.hidden=false
 $('loadlabel').innerHTML='3D is unavailable on this device. '+button('retry','Retry')
 loader.querySelector('progress').hidden=true;showPage(Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'home')
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
window.addEventListener('resize',()=>{resize();ui()})
const action=(a,label,on=false)=>button(a,label,'choice'+(on?' on':''))
const initialTitle=document.title
function close(){
 document.title=initialTitle
 if(location.hash)history.replaceState(null,'',location.href.split('#')[0])
 if(menu==='pause')paused=false
 clean?.();clean=null;stack=[];menu='';panel.close();inside.replaceChildren();dirty=true
}
function dialog(key,title,html){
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
function settings(){
 dialog('settings','Tour settings',[
  ['Experience','mode',['student','parent']],['Residential campus','campus',['boys','girls']],['Preferred programme','programme',['mpc','bipc']],['Graphics','quality',['auto','low','medium','high']]
 ].map(([label,prop,opts])=>'<strong>'+label+'</strong><div class="row">'+opts.map(v=>action('set-'+prop+'-'+v,({mpc:'MPC + IIT-JEE',bipc:'BiPC + NEET',boys:'Boys’',girls:'Girls’'})[v]||v[0].toUpperCase()+v.slice(1),v===prefs[prop])).join('')+'</div>').join('')+
 '<strong>Accessibility</strong><div class="row">'+action('reduced','Reduced motion '+(prefs.reduced?'on':'off'),prefs.reduced)+action('page-home','Lightweight site')+action('pause',paused?'Resume tour':'Pause tour')+'</div>'+
 (complete?'<strong>Campus lighting</strong><div class="row">'+['Morning','Afternoon','Golden hour','Evening','Night','Schedule'].map((s,i)=>action('light-'+i,s,(lighting??5)===i)).join('')+'</div>':'')+
 '<p>Scroll, swipe up or down, or use W and S to change stops. Drag to look around. In Free walk, use WASD, the arrow keys or the touch joystick. Press M for the map, E to interact, Enter to continue, Space to pause and Esc to leave an activity.</p><p>The two separate residential campuses use the same illustrative model. Your selection sets your enquiry preference.</p>')
}
function primary(){
 if(motion)return
 if(free&&nearby&&nearby!=='go-'&&nearby!=='primary')return dispatch(nearby)
 if(id==='gate')step(1)
 else if(id==='corridor')jump(prefs.programme,true)
 else if(places[id][5]==='demo'){
  dialog('demo',({sports:'Playground • Illustrative activities',labs:'Laboratory workbench',bipc:'BiPC • Interactive board',mpc:'MPC • Interactive board'})[id])
  clean=startDemo(id,inside)
 }else dispatch(places[id][5])
}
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
function map(){
 if(!ready)return showPage('home')
 dialog('map','Campus map','<div id="mapBox"></div><div class="row" style="margin:12px 0">'+action('zoomout','−')+action('zoomin','+')+'<span id="preview"></span></div><p>Drag to rotate. Gold marks your location. Conceptual 3D campus visualisation based on supplied references. Actual layout and appearance may vary.</p>'+list(ids.map(k=>['go-'+k,places[k][0]])))
 const box=$('mapBox'),c=new T.PerspectiveCamera(44,1,.1,300),v=document.createElement('canvas')
 box.append(v)
 let angle=.26,dist=121,down=null
 const zones=[['gate','Gate',0,6,0],['garden','Academics',0,24,-47],['sports','Sports',-24,2,-10],['dining','Dining',46,10,-46],['seminar','Seminar',-46,10,-47],['hostel','Hostel',48,15,-13]]
 const current=zones.some(z=>z[0]===id)?id:id==='dinner'?'dining':id==='walk'?'gate':'garden'
 const pins=zones.map(([key,label])=>{const btn=document.createElement('button');btn.textContent=label;btn.className=current===key?'here':'';btn.onclick=()=>{choose(key);if(key==='garden')inside.querySelector('.linklist').scrollIntoView({block:'nearest'})};box.append(btn);return btn})
 function choose(k){$('preview').innerHTML=action('go-'+k,'Visit '+places[k][0]+' →',true)}
 choose(id)
 function render(){
  const b=box.getBoundingClientRect(),w=v.width=Math.round(b.width),h=v.height=Math.round(b.height)
  c.aspect=w/h;c.fov=Math.min(91,44/Math.min(1,c.aspect/1.5));c.updateProjectionMatrix()
  c.position.set(Math.sin(angle)*dist*.74,dist*.74,Math.cos(angle)*dist*.74-26);c.lookAt(0,0,-26)
  if(room)room.group.visible=false
  stageWorld(false);grounds.sky.visible=false;scene.background=new T.Color('#c7dcec')
  grounds.lighting(1,false)
  renderer.render(scene,c);v.getContext('2d').drawImage(canvas,0,0,w,h)
  scene.background=null;grounds.sky.visible=true;stageWorld(!!room);if(room)room.group.visible=true;light()
  zones.forEach((z,i)=>{let p=new T.Vector3(...z.slice(2)).project(c)
   pins[i].style.left=clamp((p.x+1)*w/2,40,w-40)+'px';pins[i].style.top=clamp((1-p.y)*h/2,18,h-18)+'px'
  })
 }
 v.onpointerdown=e=>{down=e.clientX;v.setPointerCapture(e.pointerId)}
 v.onpointermove=e=>{if(down!==null){angle+=(e.clientX-down)*.011;down=e.clientX;render()}}
 v.onlostpointercapture=()=>down=null
 box.parentElement.querySelectorAll('[data-action^="zoom"]').forEach(b=>b.onclick=()=>{dist=clamp(dist+(b.dataset.action==='zoomin'?-18:18),78,194);render()})
 render();window.addEventListener('resize',render);clean=()=>window.removeEventListener('resize',render)
}
function dispatch(a){
 if(a.startsWith('page-'))return showPage(a.slice(5))
 if(a.startsWith('go-'))return jump(a.slice(3))
 if(a.startsWith('view-'))return viewpoint(a.slice(5))
 if(a.startsWith('time-')){
  const i=+a.slice(5);jump(schedule[i][2]||prefs.programme);finishMove()
  if(i<2){clockVisit=i;light();ui()}
  return
 }
 if(a.startsWith('light-')){lighting=+a.slice(6);if(lighting===5)lighting=null;light();return settings()}
 if(a.startsWith('set-')){const [,prop,v]=a.split('-');prefs[prop]=v;window.applyPrefs();return settings()}
 switch(a){
 case 'menu':return dialog('menu','Explore Vedanth',list([['gate','Main gate'],['map','Virtual campus tour'],...['about','programmes','life','admissions','career','blog','faq','contact','apply','visit','home'].map(k=>['page-'+k,pages[k]]),['settings','Tour settings'],...(ids.includes(progress)?[['go-'+progress,'Resume at '+places[progress][0]]]:[])]))
 case 'views':return dialog('views','Choose a viewpoint',list(['',...Object.keys(room.views)].map(k=>['view-'+k,k||'Entrance'])))
 case 'aerial':return viewpoint(view?'':'Aerial view')
 case 'campus':case 'settings':return settings()
 case 'clock':return clock()
 case 'map':return map()
 case 'demo':case 'primary':return primary()
 case 'close':return close()
 case 'retry':return location.reload()
 case 'gate':lighting=null;return jump('gate')
 case 'mpc':case 'bipc':if(id==='corridor'){prefs.programme=a;save('prefs',JSON.stringify(prefs))}return jump(a,true)
 case 'corridor':return jump(a,true)
 case 'next':if(paused){paused=false;ui();return}return step(1)
 case 'prev':return step(-1)
 case 'free':free=!free;hidden=free
  if(!free||view){view='';pose=exterior(id);yaw=pitch=0}
  if(free)pose[4]=0
  keys={};velocity=[0,0];dirty=true;ui();return
 case 'hide':hidden=!hidden;ui();return
 case 'skip':return showPage('home')
 case 'pause':if(paused){close();paused=false;return}close();paused=true;if(paused)dialog('pause','Tour paused','<div class="row">'+action('pause','Resume tour',true)+'</div>');return
 case 'reduced':prefs.reduced=!prefs.reduced;window.applyPrefs();return settings()
 case 'sound':return toggleSound()
 default:if(pages[a])return showPage(a)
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
function walk(dt){
 const side=stick[0]+Number(!!keys.d)-Number(!!keys.a),fwd=stick[1]+Number(!!keys.w)-Number(!!keys.s),a=yaw+pose[3]
 const scale=3.6/Math.max(1,Math.hypot(side,fwd))
 velocity=[side*Math.cos(a)+fwd*Math.sin(a),side*Math.sin(a)-fwd*Math.cos(a)].map((v,i)=>{let b=mix(velocity[i],scale*v,dt*10);return Math.abs(b)<.01?0:b})
 const fits=(x,z)=>{
  if(room){if(Math.abs(x)>7.6||Math.abs(z)>8.43)return false}
  else{
   if(Math.abs(x)>52||z>15||z< -41.7||Math.abs(z)<1.48&&(Math.abs(x)>5.39||Math.abs(x)>1.3+4.36*open))return false
   if(grounds.people.some(({p})=>p.visible&&Math.hypot(x-p.position.x,z-p.position.z)<.54))return false
  }
  return !(room||grounds).obstacles.some(([cx,cz,w,d])=>Math.abs(x-cx)<w*.5+.26&&Math.abs(z-cz)<d*.5+.26)
 }
 let x=pose[0]+velocity[0]*dt,z=pose[2]+velocity[1]*dt
 if(fits(x,pose[2]))pose[0]=x
 if(fits(pose[0],z))pose[2]=z
 if(room&&z>8.4&&Math.abs(x)<1.1&&velocity[1]>0)jump(['mpc','bipc'].includes(id)?'corridor':route()[route().indexOf(id)-1],true)
 else if(!room&&z< -41.6&&Math.abs(x)<2)jump('reception',true)
}
function pick(e){
 const ray=new T.Raycaster(),p=new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 ray.setFromCamera(p,camera)
 if(room){const hits=room.picks.flatMap(o=>ray.intersectObject(o.object).map(h=>({...h,action:o.action}))).sort((a,b)=>a.distance-b.distance)
  if(hits.length)dispatch(hits[0].action)
 }else if(id==='gate'&&ray.intersectObjects(grounds.gates,true).length)step(1)
}
canvas.onpointerdown=e=>{if(!ready||motion)return;drag={x:e.clientX,y:e.clientY,yaw,pitch};canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(!drag||motion)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!free&&e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx))return
 yaw=drag.yaw-dx*.004;pitch=clamp(drag.pitch+dy*.003,-1.25,1.1);dirty=true
}
canvas.onpointerup=e=>{
 if(!drag)return
 const dy=e.clientY-drag.y,dx=e.clientX-drag.x
 drag=null
 if(e.pointerType==='touch'&&!free&&Math.abs(dy)>Math.max(48,Math.abs(dx)))step(dy<0?1:-1)
 else if(Math.hypot(dx,dy)<6)pick(e)
}
canvas.onlostpointercapture=()=>drag=null
$('stick').onpointerdown=e=>{$('stick').setPointerCapture(e.pointerId);$('stick').onpointermove(e)}
$('stick').onpointermove=e=>{
 if(!$('stick').hasPointerCapture(e.pointerId))return
 let b=$('stick').getBoundingClientRect();stick=[clamp((e.clientX-b.left-47)/32,-1,1),clamp((b.top+47-e.clientY)/32,-1,1)]
 $('stick').firstChild.style.transform='translate('+stick[0]*31+'px,'+stick[1]*-31+'px)'
}
$('stick').onlostpointercapture=()=>{stick=[0,0];$('stick').firstChild.style.transform=''}
app.onwheel=e=>{if(panel.open||e.ctrlKey||Math.abs(e.deltaY)<4)return
 if(performance.now()-wheelTime>550)step(Math.sign(e.deltaY))
 wheelTime=performance.now()
}
const key=e=>({ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d'})[e.key]||e.key.toLowerCase()
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||panel.open||!ready||e.repeat)return
 const k=key(e)
 if((k==='enter'||k===' ')&&document.activeElement.tagName==='BUTTON')return
 if(free&&['w','a','s','d'].includes(k))keys[k]=true
 else if(['enter','w','d'].includes(k))step(1)
 else if(['s','a'].includes(k))step(-1)
 else if(k==='e')primary()
 else if(k==='m')map()
 else if(k===' ')dispatch('pause')
 else if(k==='escape'&&free)dispatch('free')
 else return
 e.preventDefault()
})
window.addEventListener('keyup',e=>delete keys[key(e)])
window.addEventListener('blur',()=>keys={})
document.addEventListener('visibilitychange',()=>{if(audio&&sound){if(document.hidden)audio.suspend();else audio.resume()}})
init()
})()
